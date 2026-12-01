// 바다 셰이더 배경 (WebGL2). 지원하지 않으면 CSS 배경이 그대로 보입니다.
const Sea = (() => {
  const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
  const FRAG = `#version 300 es
precision mediump float;
uniform vec2 res; uniform float t; uniform vec3 deep; uniform vec3 shallow;
out vec4 o;
float wave(vec2 q, float k){ return sin(q.x + sin(q.y * 1.3 + k) * 1.2) * cos(q.y * 0.9 + sin(q.x * 0.7 - k * 0.8)); }
void main(){
  vec2 uv = gl_FragCoord.xy / res.y;
  vec2 q = uv * 5.0 + vec2(t * 0.05, t * 0.03);
  float a = wave(q, t * 0.6);
  float b = wave(q * 1.7 + 3.1, -t * 0.45);
  float c = wave(q * 0.6 - 1.7, t * 0.3);
  float ridge = pow(1.0 - abs(a + b) * 0.5, 7.0) + 0.5 * pow(1.0 - abs(b + c) * 0.5, 9.0);
  float g = gl_FragCoord.y / res.y;
  vec3 col = mix(deep, shallow, smoothstep(0.0, 1.0, g * 0.8 + 0.15));
  col += ridge * 0.28 * vec3(0.9, 0.98, 1.0);
  col += 0.04 * sin(uv.x * 40.0 + t) * vec3(0.0, 0.1, 0.15) * (1.0 - g);
  o = vec4(col, 1.0);
}`;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function mount(host, opts = {}) {
    const canvas = document.createElement('canvas');
    canvas.className = 'sea-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'res'), uT = gl.getUniformLocation(prog, 't');
    gl.uniform3fv(gl.getUniformLocation(prog, 'deep'), hex(opts.deep || '#1f8fd6'));
    gl.uniform3fv(gl.getUniformLocation(prog, 'shallow'), hex(opts.shallow || '#6fd3f7'));
    host.prepend(canvas);

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const size = () => {
      const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(uRes, w, h); }
    };
    let visible = true, raf = 0;
    const start = performance.now() - Math.random() * 20000;
    const draw = () => {
      if (!canvas.isConnected) { stop(); return; }
      size();
      gl.uniform1f(uT, (performance.now() - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(draw); else raf = 0;
    };
    const stop = () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', wake); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
    const wake = () => { if (!raf && visible && !document.hidden && canvas.isConnected) draw(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    io.observe(host);
    const ro = new ResizeObserver(() => { if (!raf && canvas.isConnected) draw(); });
    ro.observe(host);
    document.addEventListener('visibilitychange', wake);
    draw();
  }
  return { mount };
})();
