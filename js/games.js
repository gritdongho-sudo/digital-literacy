/* ---------- 공통 도구 ---------- */
const SFX = (() => {
  let ac, muted = false;
  try { muted = localStorage.getItem('dl-mute') === '1'; } catch (e) { /* 저장소 없음 */ }
  const tone = (f, d, type = 'sine', when = 0, vol = 0.12) => {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) { /* 소리 재생 불가 환경 */ }
  };
  const buzz = p => { if (!muted && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* 진동 미지원 */ } } };
  return {
    good() { tone(660, 0.12); tone(990, 0.18, 'sine', 0.09); buzz(12); },
    bad() { tone(180, 0.28, 'square', 0, 0.06); buzz([30, 40, 30]); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.12)); },
    tick() { tone(520, 0.05, 'sine', 0, 0.04); },
    toggle() { muted = !muted; try { localStorage.setItem('dl-mute', muted ? '1' : '0'); } catch (e) { /* */ } return muted; },
    get muted() { return muted; },
  };
})();

const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function confetti(n = 90) {
  const colors = ['#2f6fed', '#13a37a', '#ef7d22', '#8a4fd8', '#ffcf3f', '#ff5c8a'];
  const box = document.createElement('div');
  box.className = 'confetti';
  box.innerHTML = Array.from({ length: n }, () =>
    `<i style="left:${Math.random() * 100}%;background:${colors[Math.floor(Math.random() * colors.length)]};animation-delay:${Math.random() * 0.6}s;animation-duration:${1.8 + Math.random() * 1.4}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3800);
}

function toast(el, html, kind = '') {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const t = document.createElement('div');
  t.className = 'toast ' + kind;
  t.setAttribute('role', 'status');
  t.innerHTML = html;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2700);
}

const hearts = (n, max) => `<span class="sr-only">남은 하트 ${n}개</span>` + Array.from({ length: max }, (_, i) => `<span class="heart ${i < n ? '' : 'lost'}" aria-hidden="true"></span>`).join('');

// 선택형 질문 (여러 게임에서 마무리 질문으로 사용)
function askChoice(box, q, options, answer, explain, cb) {
  box.innerHTML = `<h4 class="q-text">${q}</h4><div class="options">${options.map((o, i) => `<button class="opt" data-i="${i}"><span class="mark"></span>${o}</button>`).join('')}</div><div class="fb-slot" aria-live="polite"></div>`;
  box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.i), ok = i === answer;
    box.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (Number(x.dataset.i) === answer) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    ok ? (SFX.good(), FX.good(b)) : (SFX.bad(), FX.bad(b), FX.shake(b));
    box.querySelector('.fb-slot').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? '정답!' : '아쉬워요!'}</b><p>${explain}</p></div>`;
    cb(ok);
  });
}


/* ---------- 손맛 효과: 파편, 떠오르는 글자, 흔들림, 누름 물결 ---------- */
const FX = (() => {
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function burst(x, y, { color = '#12a36a', n = 12, text = '' } = {}) {
    if (calm()) return;
    const box = document.createElement('div');
    box.className = 'fx-burst';
    box.style.left = x + 'px'; box.style.top = y + 'px';
    let html = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = 36 + Math.random() * 38;
      html += `<i style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;background:${i % 3 ? color : '#ffd23f'}"></i>`;
    }
    if (text) html += `<b style="color:${color}">${text}</b>`;
    box.innerHTML = html;
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 900);
  }
  function miss(x, y) {
    if (calm()) return;
    const m = document.createElement('div');
    m.className = 'fx-miss'; m.textContent = 'X';
    m.style.left = x + 'px'; m.style.top = y + 'px';
    document.body.appendChild(m);
    setTimeout(() => m.remove(), 800);
  }
  function shake(el) {
    if (calm() || !el) return;
    el.classList.remove('fx-shake'); void el.offsetWidth; el.classList.add('fx-shake');
  }
  function bounce(el) {
    if (calm() || !el) return;
    el.classList.remove('fx-bounce'); void el.offsetWidth; el.classList.add('fx-bounce');
  }
  // 요소를 다른 부모로 옮길 때 날아가듯 보이게 (FLIP)
  function fly(el, move) {
    const a = el.getBoundingClientRect();
    move();
    if (calm() || !el.animate) return;
    const b = el.getBoundingClientRect();
    el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(1.06)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }
  const good = (el, text = '+1') => { const [x, y] = center(el); burst(x, y, { text }); };
  const bad = el => { const [x, y] = center(el); miss(x, y); };
  // 누를 때 물결
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest('.btn, .opt, .chip, .dz-card, .part, .blank, .reply');
    if (!t || t.disabled || calm()) return;
    const r = t.getBoundingClientRect(), w = document.createElement('span');
    w.className = 'fx-ripple';
    w.style.left = (e.clientX - r.left) + 'px'; w.style.top = (e.clientY - r.top) + 'px';
    t.appendChild(w);
    setTimeout(() => w.remove(), 500);
  }, { passive: true });
  return { burst, miss, shake, bounce, fly, good, bad, center };
})();

/* ---------- 라운드 게임들 ----------
   각 게임은 (round, el, ctx)를 받고, 끝나면 ctx.done({score, max, wrong}, outroHtml)을 호출합니다. */
const GAMES = {
  /* 스와이프 판정 */
  swipe(r, el, ctx) {
    const cards = r.cards, limit = [0, 0, 18, 12][ctx.level];
    let i = 0, score = 0, combo = 0, locked = false, left = 0;
    const wrong = [];
    el.innerHTML = `
      <div class="hud"><span>카드 <b id="sw-i">1</b> / ${cards.length}</span><span class="combo" id="sw-combo"></span><span>점수 <b id="sw-s">0</b></span></div>
      ${limit ? '<div class="timer"><div id="sw-t"></div></div>' : ''}
      <div class="swipe-zone">
        <div class="swipe-hint left">의심돼요</div>
        <div class="swipe-stack" id="sw-stack"></div>
        <div class="swipe-hint right">믿을 만해요</div>
      </div>
      <div class="swipe-btns"><button class="btn doubt big" id="sw-doubt">의심돼요</button><button class="btn trust big" id="sw-trust">믿을 만해요</button></div>
      <div id="sw-fb" aria-live="polite"></div>`;
    const stack = el.querySelector('#sw-stack'), fb = el.querySelector('#sw-fb');

    const show = () => {
      locked = false;
      fb.innerHTML = '';
      el.querySelector('#sw-i').textContent = i + 1;
      stack.innerHTML = (cards[i + 1] ? '<div class="swipe-card under blank" aria-hidden="true"></div>' : '') + `<div class="swipe-card top" id="sw-card">${cards[i].html}</div>`;
      const card = stack.querySelector('#sw-card');
      let sx = null, dx = 0;
      card.onpointerdown = e => { if (locked) return; sx = e.clientX; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; };
      card.onpointermove = e => {
        if (sx === null) return;
        dx = e.clientX - sx;
        card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        card.dataset.lean = dx > 40 ? 'trust' : dx < -40 ? 'doubt' : '';
      };
      card.onpointerup = () => {
        if (sx === null) return;
        sx = null; card.style.transition = '';
        if (Math.abs(dx) > 90) decide(dx > 0 ? 'trust' : 'doubt');
        else { card.style.transform = ''; card.dataset.lean = ''; }
        dx = 0;
      };
      if (limit) {
        left = limit;
        const bar = el.querySelector('#sw-t');
        bar.style.transform = 'scaleX(1)';
        ctx.clearTimers();
        ctx.interval(() => {
          left -= 0.1;
          bar.style.transform = `scaleX(${Math.max(0, left / limit)})`;
          if (left <= 0) decide('timeout');
        }, 100);
      }
    };

    const decide = choice => {
      if (locked) return;
      locked = true;
      ctx.clearTimers();
      const c = cards[i], ok = choice === c.answer;
      const card = stack.querySelector('#sw-card');
      card.style.transform = `translateX(${choice === 'trust' ? 600 : -600}px) rotate(${choice === 'trust' ? 25 : -25}deg)`;
      card.style.opacity = '0';
      stack.querySelector('.under')?.remove();
      const at = i;
      ctx.timeout(() => { if (i !== at) return; stack.innerHTML = `<div class="swipe-done ${ok ? 'ok' : 'no'}"><b>${ok ? '정답!' : '아쉬워요!'}</b><span>아래 해설을 읽고 "다음 카드"를 누르세요</span></div>`; }, 300);
      if (ok) { score++; combo++; SFX.good(); } else { combo = 0; wrong.push(c.id); SFX.bad(); }
      ctx.progress((i + 1) / cards.length);
      el.querySelector('#sw-s').textContent = score;
      el.querySelector('#sw-combo').textContent = combo >= 2 ? `${combo} 콤보!` : '';
      fb.innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${choice === 'timeout' ? '시간 초과!' : ok ? '정답!' : '아쉬워요!'}</b> 이 카드는 <b>${c.answer === 'trust' ? '믿을 만해요' : '의심해야 해요'}</b>.<p>${c.explain}</p>
        <div class="actions"><button class="btn primary" id="sw-next">${i + 1 < cards.length ? '다음 카드' : '결과 보기'}</button></div></div>`;
      fb.querySelector('#sw-next').onclick = () => { i++; i < cards.length ? show() : ctx.done({ score, max: cards.length, wrong }); };
    };
    el.querySelector('#sw-doubt').onclick = () => decide('doubt');
    el.querySelector('#sw-trust').onclick = () => decide('trust');
    ctx.listen(document, 'keydown', e => { if (e.key === 'ArrowLeft') decide('doubt'); if (e.key === 'ArrowRight') decide('trust'); });
    show();
  },

  /* 숨은 단서 찾기 */
  hunt(r, el, ctx) {
    const ids = Object.keys(r.targets), max = r.lives || 3;
    const found = new Set(), missed = new Set();
    let lives = max, over = false;
    el.innerHTML = `
      <div class="hud"><span>찾은 단서 <b id="h-n">0</b> / ${ids.length}</span><span class="hearts" id="h-l">${hearts(lives, max)}</span></div>
      <div class="hunt-scene ${/scene-(svg|photo)/.test(r.scene) ? 'wide' : ''}" id="h-scene">${r.scene}</div>${/scene-(svg|photo)/.test(r.scene) ? '<p class="pan-hint">그림을 옆으로 밀면 나머지 부분이 보여요</p>' : ''}
      <div class="notes"><b>수사 노트</b><ol id="h-list"><li class="empty">단서를 찾으면 여기에 기록돼요.</li></ol></div>
      <div class="actions"><button class="btn ghost" id="h-give">더 못 찾겠어요 (정답 보기)</button></div>`;
    const scene = el.querySelector('#h-scene'), list = el.querySelector('#h-list');

    const mark = (s, cls) => {
      s.classList.add(cls);
      if (s instanceof SVGGraphicsElement) {
        const b = s.getBBox(), ring = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        ring.setAttribute('x', b.x - 6); ring.setAttribute('y', b.y - 6);
        ring.setAttribute('width', b.width + 12); ring.setAttribute('height', b.height + 12);
        ring.setAttribute('rx', 10); ring.setAttribute('class', 'ring ' + cls);
        s.appendChild(ring);
      }
    };
    const note = (id, text, cls) => {
      list.querySelector('.empty')?.remove();
      list.insertAdjacentHTML('beforeend', `<li class="${cls}">${text}</li>`);
    };
    const finish = () => {
      if (over) return;
      over = true;
      ids.filter(id => !found.has(id)).forEach(id => {
        const s = scene.querySelector(`.spot[data-id="${id}"]`);
        if (s) mark(s, 'missed');
        note(id, `<b>놓친 단서</b> ${r.targets[id]}`, 'missed');
      });
      el.querySelector('#h-give').remove();
      ctx.done({ score: found.size, max: ids.length, wrong: ids.filter(id => !found.has(id)) }, r.outro);
    };
    // 그림 요소는 빈틈까지 누를 수 있도록 투명한 터치 영역을 깔아 줌
    scene.querySelectorAll('g.spot').forEach(g => {
      const b = g.getBBox(), hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      hit.setAttribute('x', b.x - 4); hit.setAttribute('y', b.y - 4);
      hit.setAttribute('width', b.width + 8); hit.setAttribute('height', b.height + 8);
      hit.setAttribute('fill', 'transparent');
      g.insertBefore(hit, g.firstChild);
    });
    scene.querySelectorAll('.spot').forEach(s => s.addEventListener('click', e => {
      e.stopPropagation();
      if (over) return;
      const id = s.dataset.id;
      if (r.targets[id]) {
        if (found.has(id)) return;
        found.add(id); mark(s, 'found'); SFX.good(); FX.burst(e.clientX, e.clientY, { text: '단서!' });
        note(id, r.targets[id], 'found');
        el.querySelector('#h-n').textContent = found.size;
        ctx.progress(found.size / ids.length);
        toast(el, `단서 발견! (${found.size}/${ids.length})`, 'ok');
        if (found.size === ids.length) finish();
      } else if (r.decoys && r.decoys[id]) {
        if (missed.has(id)) return;
        missed.add(id); mark(s, 'miss'); SFX.bad(); FX.miss(e.clientX, e.clientY); FX.shake(scene);
        lives--;
        el.querySelector('#h-l').innerHTML = hearts(lives, max);
        FX.bounce(el.querySelector('#h-l'));
        toast(el, r.decoys[id], 'no');
        if (lives <= 0) { toast(el, '하트를 모두 잃었어요. 남은 단서를 공개할게요.', 'no'); finish(); }
      }
    }));
    el.querySelector('#h-give').onclick = finish;
  },

  /* 사진 역검색 */
  imagesearch(r, el, ctx) {
    let picked = false, ran = false;
    el.innerHTML = `
      <div class="is-wrap">
        <div class="is-post">${r.post}<div class="is-photo" id="is-photo" draggable="true" title="끌어서 검색기에 놓기">${r.photo()}</div></div>
        <div class="is-engine" id="is-engine"><div class="lens"></div><b>사진 검색기</b><p>사진을 여기에 놓으세요</p></div>
      </div>
      <div id="is-res"></div><div id="is-q"></div>`;
    const photo = el.querySelector('#is-photo'), eng = el.querySelector('#is-engine');
    photo.onclick = () => { picked = !picked; photo.classList.toggle('picked', picked); eng.classList.toggle('ready', picked); };
    photo.ondragstart = e => e.dataTransfer.setData('text/plain', 'photo');
    eng.ondragover = e => { e.preventDefault(); eng.classList.add('ready'); };
    eng.ondragleave = () => eng.classList.remove('ready');
    eng.ondrop = e => { e.preventDefault(); run(); };
    eng.onclick = () => { if (picked) run(); else toast(el, '먼저 사진을 누르거나 끌어 오세요.', ''); };
    const run = () => {
      if (ran) return;
      ran = true;
      photo.classList.remove('picked');
      photo.classList.add('scanned');
      eng.classList.add('scanning');
      eng.innerHTML = `<div class="mini">${r.photo()}</div><b>검색 중...</b><div class="scanbar"></div>`;
      ctx.timeout(() => {
        eng.classList.remove('scanning');
        eng.innerHTML = `<b>같은 사진 ${r.results.length}건 발견</b>`;
        el.querySelector('#is-res').innerHTML = `<div class="results">${r.results.map((x, i) => `
          <div class="result ${i === 0 ? 'oldest' : ''}"><div class="thumb">${r.photo()}</div><div><b>${x.date}</b><span>${x.where}</span><em>${x.note}</em></div></div>`).join('')}</div>`;
        SFX.tick();
        askChoice(el.querySelector('#is-q'), r.q, r.options, r.answer, r.explain, ok => ctx.done({ score: ok ? 1 : 0, max: 1, wrong: ok ? [] : ['photo'] }));
      }, 1600);
    };
  },

  /* 그래프 축 실험 */
  axislab(r, el, ctx) {
    const top = 100;
    let unlocked = false;
    el.innerHTML = `
      <div class="axislab">
        <div class="chart-title">${r.chartTitle}</div>
        <div class="chart-box"><div class="axis"><span>${top}</span><span id="ax-min">${r.start}</span></div><div class="bars" id="ax-bars"></div></div>
        <label class="slider">세로축 시작값: <b id="ax-v">${r.start}</b><input type="range" id="ax-r" min="0" max="${r.start}" step="1" value="${r.start}"></label>
        <p class="ratio" id="ax-ratio"></p>
      </div>
      <div id="ax-q"></div>`;
    const draw = min => {
      el.querySelector('#ax-min').textContent = min;
      el.querySelector('#ax-v').textContent = min;
      el.querySelector('#ax-bars').innerHTML = r.bars.map((b, i) => `<div class="bar-col"><div class="bar c${i}" style="height:${((b.v - min) / (top - min)) * 100}%"><span>${b.v}</span></div><em>${b.label}</em></div>`).join('');
      const [a, b] = r.bars.map(x => x.v - min);
      el.querySelector('#ax-ratio').innerHTML = `지금 그래프에서 "${r.bars[1].label}" 막대는 "${r.bars[0].label}"보다 <b>${(b / a).toFixed(1)}배</b> 길어 보여요.`;
    };
    draw(r.start);
    el.querySelector('#ax-r').oninput = e => {
      const v = Number(e.target.value);
      draw(v);
      if (v <= 5 && !unlocked) {
        unlocked = true;
        SFX.good();
        toast(el, '0에서 시작하니 진짜 차이가 보여요!', 'ok');
        askChoice(el.querySelector('#ax-q'), r.q, r.options, r.answer, r.explain, ok => ctx.done({ score: ok ? 1 : 0, max: 1, wrong: ok ? [] : ['graph'] }));
      }
    };
  },

  /* 분류 보드 (탭 또는 드래그) */
  bins(r, el, ctx) {
    const place = {};
    let sel = null;
    el.innerHTML = `
      ${r.context || ''}
      <p class="hint center">카드를 누른 뒤 칸을 누르세요. 끌어다 놓아도 돼요.</p>
      <div class="chips" id="b-pool">${shuffle(r.items).map(it => `<button class="chip" draggable="true" data-id="${it.id}">${it.text}</button>`).join('')}</div>
      <div class="bins">${r.bins.map(b => `<div class="bin" data-bin="${b.id}"><div class="bin-label">${b.label}</div><div class="bin-items"></div></div>`).join('')}</div>
      <div class="actions center"><button class="btn primary big" id="b-check" disabled>채점하기</button></div>
      <div id="b-fb" aria-live="polite"></div>`;
    const pool = el.querySelector('#b-pool'), check = el.querySelector('#b-check');
    let locked = false;
    const move = (chip, binEl) => {
      if (locked) return;
      if (binEl) { FX.fly(chip, () => binEl.querySelector('.bin-items').appendChild(chip)); place[chip.dataset.id] = binEl.dataset.bin; FX.bounce(binEl); }
      else { FX.fly(chip, () => pool.appendChild(chip)); delete place[chip.dataset.id]; }
      chip.classList.remove('sel'); sel = null; SFX.tick();
      check.disabled = Object.keys(place).length !== r.items.length;
      ctx.progress(Object.keys(place).length / r.items.length * .9);
      el.querySelectorAll('.bin').forEach(b => b.classList.remove('hot'));
    };
    el.querySelectorAll('.chip').forEach(c => {
      c.onclick = e => {
        e.stopPropagation();
        if (locked) return;
        if (sel === c) { c.classList.remove('sel'); sel = null; el.querySelectorAll('.bin').forEach(b => b.classList.remove('hot')); return; }
        if (sel && c.closest('.bin')) { move(sel, c.closest('.bin')); return; }
        sel?.classList.remove('sel');
        sel = c; c.classList.add('sel');
        el.querySelectorAll('.bin').forEach(b => b.classList.add('hot'));
      };
      c.ondragstart = e => { sel = c; e.dataTransfer.setData('text/plain', c.dataset.id); };
    });
    el.querySelectorAll('.bin').forEach(b => {
      b.onclick = () => { if (sel) move(sel, b); };
      b.ondragover = e => { e.preventDefault(); b.classList.add('hot'); };
      b.ondragleave = () => b.classList.remove('hot');
      b.ondrop = e => { e.preventDefault(); if (sel) move(sel, b); };
    });
    pool.onclick = () => { if (sel && sel.parentElement !== pool) move(sel, null); };
    pool.ondragover = e => e.preventDefault();
    pool.ondrop = e => { e.preventDefault(); if (sel) move(sel, null); };
    check.onclick = () => {
      locked = true;
      let score = 0;
      const wrong = [];
      r.items.forEach(it => {
        const chip = el.querySelector(`.chip[data-id="${it.id}"]`), ok = place[it.id] === it.bin;
        chip.classList.add(ok ? 'right' : 'wrong');
        chip.style.animationDelay = (r.items.indexOf(it) * 0.07) + 's';
        chip.disabled = true;
        if (ok) score++; else wrong.push(it.id);
      });
      score === r.items.length ? SFX.good() : SFX.bad();
      check.remove();
      el.querySelector('#b-fb').innerHTML = `<div class="explain-list">${r.items.map(it => `
        <div class="${place[it.id] === it.bin ? 'ok' : 'no'}"><b>${it.text}</b>: ${r.bins.find(b => b.id === it.bin).label}<p>${it.explain}</p></div>`).join('')}</div>`;
      ctx.done({ score, max: r.items.length, wrong }, r.outro);
    };
  },

  /* 비밀번호 실험실 */
  password(r, el, ctx) {
    let tried = false;
    el.innerHTML = `
      <div class="pw-lab">
        <div class="persona"><b>하늘이 정보 (해커도 알고 있어요)</b><ul>${r.persona.facts.map(f => `<li>${f}</li>`).join('')}</ul></div>
        <div class="pw-main">
          <label>새 비밀번호 만들기<input id="pw" type="text" autocomplete="off" spellcheck="false" maxlength="40" placeholder="예: 문장형으로 길게 만들어 보세요"></label>
          <div class="meter"><div id="pw-bar"></div></div>
          <p class="pw-time">강도: <b id="pw-lv">-</b> | 예상 해킹 시간: <b id="pw-t">-</b></p>
          <ul class="checks" id="pw-checks"></ul>
          <p class="hint">실제 사이트는 한글 비밀번호를 지원하지 않는 경우가 많아요. 영어 단어 여러 개를 엉뚱하게 이어 보세요.</p>
          <div class="actions left"><button class="btn primary" id="pw-go" disabled>해커 추측 공격 시작</button><button class="btn" id="pw-done" hidden>이 비밀번호로 확정</button></div>
        </div>
      </div>
      <div class="terminal" id="pw-term" hidden></div>`;
    const inp = el.querySelector('#pw');
    const analyze = pw => {
      const low = pw.toLowerCase(), len = [...pw].length;
      const personal = r.personal.filter(w => low.includes(w.toLowerCase()));
      const common = r.common.filter(w => low.includes(w));
      const classes = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9가-힣\s]/, /[가-힣]/].filter(x => x.test(pw)).length;
      let s = (len >= 8) + (len >= 12) + (len >= 16) + (classes >= 3);
      if (len < 8) s = 0;
      if (personal.length || common.length) s = Math.min(s, 1);
      const checks = [
        { ok: len >= 12, t: '12자 이상' },
        { ok: len > 0 && !personal.length, t: personal.length ? `하늘이 정보 포함: ${personal.join(', ')}` : '하늘이의 개인정보 없음' },
        { ok: classes >= 3, t: '문자 종류 3가지 이상 (대문자, 소문자, 숫자, 기호)' },
        { ok: len > 0 && !common.length, t: common.length ? `흔한 패턴 포함: ${common.join(', ')}` : '흔한 패턴(1234, password 등) 없음' },
      ];
      return { s, checks, personal, common };
    };
    const upd = () => {
      const a = analyze(inp.value);
      const lv = ['매우 약함', '약함', '보통', '강함', '매우 강함'], tm = ['1초도 안 걸려요', '몇 분이면 충분해요', '며칠 정도', '수십 년 이상', '수백 년 이상'];
      const bar = el.querySelector('#pw-bar');
      bar.style.transform = `scaleX(${inp.value ? (a.s + 1) / 5 : 0})`;
      bar.className = 'lv' + a.s;
      el.querySelector('#pw-lv').textContent = inp.value ? lv[a.s] : '-';
      el.querySelector('#pw-t').textContent = inp.value ? tm[a.s] : '-';
      el.querySelector('#pw-checks').innerHTML = a.checks.map(c => `<li class="${c.ok ? 'ok' : ''}">${c.t}</li>`).join('');
      el.querySelector('#pw-go').disabled = !inp.value;
      return a;
    };
    inp.oninput = upd;
    upd();
    el.querySelector('#pw-go').onclick = () => {
      const a = upd(), term = el.querySelector('#pw-term'), pw = inp.value;
      const cracked = a.personal.length || a.common.length || a.s <= 1;
      const guesses = [...r.guesses];
      if (cracked) guesses.splice(4, 0, pw);
      term.hidden = false; term.innerHTML = '<div>&gt; 해커봇: 하늘이 정보로 비밀번호 추측 시작...</div>';
      el.querySelector('#pw-go').disabled = true;
      let k = 0;
      ctx.clearTimers();
      ctx.interval(() => {
        const g = guesses[k++];
        const hit = g === pw;
        term.insertAdjacentHTML('beforeend', `<div class="${hit ? 'hit' : ''}">&gt; 시도 ${k}: ${g.replace(/</g, '&lt;')} ... ${hit ? '성공! 계정 탈취' : '실패'}</div>`);
        term.scrollTop = term.scrollHeight;
        if (hit || k >= guesses.length) {
          ctx.clearTimers();
          if (hit) { SFX.bad(); term.insertAdjacentHTML('beforeend', '<div class="hit">&gt; 비밀번호가 뚫렸어요! 개인정보나 흔한 패턴을 빼고 더 길게 만들어 보세요.</div>'); }
          else { SFX.good(); term.insertAdjacentHTML('beforeend', `<div class="safe">&gt; 추측 공격 방어 성공! 이 비밀번호를 무작위로 맞히려면 ${el.querySelector('#pw-t').textContent}.</div>`); }
          tried = true;
          el.querySelector('#pw-go').disabled = false;
          el.querySelector('#pw-go').textContent = '다시 공격해 보기';
          el.querySelector('#pw-done').hidden = false;
        }
      }, 220);
    };
    el.querySelector('#pw-done').onclick = () => {
      if (!tried) return;
      const a = analyze(inp.value), score = a.checks.filter(c => c.ok).length;
      inp.disabled = true;
      el.querySelector('.pw-main .actions').remove();
      ctx.done({ score, max: 4, wrong: a.checks.map((c, i) => c.ok ? null : 'pw' + (i + 1)).filter(Boolean) },
        '좋은 비밀번호는 길고, 나와 관련 없고, 사이트마다 달라요. 여기에 입력한 비밀번호는 저장되지 않아요.');
    };
  },

  /* 설정 스위치 */
  settings(r, el, ctx) {
    const st = {};
    r.items.forEach(it => { st[it.id] = it.start; });
    el.innerHTML = `
      ${ART.phoneShell(`<div class="settings"><div class="set-head">설정 및 개인정보</div>
        ${r.items.map(it => `<div class="set-row" data-id="${it.id}"><span>${it.label}</span><button class="switch ${it.start ? 'on' : ''}" aria-pressed="${it.start}" aria-label="${it.label}"></button></div>`).join('')}
        <button class="btn primary" id="set-save">저장</button></div>`)}
      <div id="set-fb" aria-live="polite"></div>`;
    el.querySelectorAll('.set-row').forEach(row => {
      const sw = row.querySelector('.switch'), id = row.dataset.id;
      const flip = () => { if (sw.disabled) return; st[id] = !st[id]; sw.classList.toggle('on', st[id]); sw.setAttribute('aria-pressed', st[id]); SFX.tick(); };
      sw.onclick = e => { e.stopPropagation(); flip(); };
      row.onclick = flip;
    });
    el.querySelector('#set-save').onclick = () => {
      let score = 0;
      const wrong = [];
      r.items.forEach(it => {
        const ok = st[it.id] === it.safe, row = el.querySelector(`.set-row[data-id="${it.id}"]`);
        row.classList.add(ok ? 'right' : 'wrong');
        row.querySelector('.switch').disabled = true;
        ok ? score++ : wrong.push(it.id);
      });
      score === r.items.length ? SFX.good() : SFX.bad();
      el.querySelector('#set-save').remove();
      el.querySelector('#set-fb').innerHTML = `<div class="explain-list">${r.items.map(it => `<div class="${st[it.id] === it.safe ? 'ok' : 'no'}"><b>${it.label}: ${it.safe ? '켜기' : '끄기'}</b><p>${it.explain}</p></div>`).join('')}</div>`;
      ctx.done({ score, max: r.items.length, wrong });
    };
  },

  /* 타이밍: 가짜뉴스 도장 컨베이어 */
  conveyor(r, el, ctx) {
    const items = r.items, speed = [0, 120, 160, 210][ctx.level];
    const cardW = Math.round(Math.min(230, Math.max(150, (el.clientWidth || 600) * 0.44))), gap = cardW + 100;
    const res = {};
    let x0 = 0, last = 0, running = false, score = 0, speedUp = 1;
    el.innerHTML = `
      <div class="hud"><span>처리 <b id="cv-n">0</b> / ${items.length}</span><span class="combo" id="cv-msg"></span><span>점수 <b id="cv-s">0</b></span></div>
      <div class="belt" id="cv-belt">
        <div class="belt-zone"><span>도장 구역</span></div>
        <div class="belt-track" id="cv-track">${items.map((it, i) => `
          <div class="belt-card" data-i="${i}" style="width:${cardW}px"><em>${it.src}</em><b>${it.text}</b><div class="stamp"></div></div>`).join('')}</div>
        <div class="belt-floor"></div>
      </div>
      <div class="actions center"><button class="btn primary big" id="cv-start">컨베이어 작동!</button><button class="btn stamp-btn big" id="cv-hit" disabled>가짜 도장 쾅! <kbd>Space</kbd></button></div>
      <div id="cv-fb" aria-live="polite"></div>`;
    const belt = el.querySelector('#cv-belt'), cards = [...el.querySelectorAll('.belt-card')];
    const zone = () => { const z = belt.querySelector('.belt-zone'); return [z.offsetLeft, z.offsetLeft + z.offsetWidth]; };
    const xOf = i => x0 + i * gap;
    const msg = (t, kind) => { const m = el.querySelector('#cv-msg'); m.textContent = t; m.className = 'combo ' + kind; };
    const settle = (i, outcome) => {
      if (res[i]) return;
      res[i] = outcome;
      const ok = outcome === 'hit' || outcome === 'pass';
      if (ok) score++;
      cards[i].classList.add(outcome);
      el.querySelector('#cv-s').textContent = score;
      el.querySelector('#cv-n').textContent = Object.keys(res).length;
      ctx.progress(Object.keys(res).length / items.length);
      if (outcome === 'miss') { msg('가짜를 놓쳤어요!', 'bad'); SFX.bad(); FX.shake(belt); }
      speedUp *= 1.05;
      if (outcome === 'pass') { msg('진짜 뉴스 통과', 'good'); }
    };
    const frame = () => {
      const now = performance.now(), dt = (now - last) / 1000;
      last = now;
      x0 -= speed * speedUp * dt;
      const [zl] = zone();
      cards.forEach((c, i) => {
        const x = xOf(i);
        c.style.transform = `translateX(${x}px)`;
        if (!res[i] && x + cardW / 2 < zl - 10) settle(i, items[i].fake ? 'miss' : 'pass');
      });
      if (Object.keys(res).length === items.length) end();
    };
    const hit = () => {
      if (!running) return;
      const [zl, zr] = zone();
      const i = cards.findIndex((c, k) => !res[k] && xOf(k) + cardW / 2 > zl && xOf(k) + cardW / 2 < zr);
      belt.classList.remove('thump'); void belt.offsetWidth; belt.classList.add('thump');
      if (i < 0) { msg('헛도장!', 'bad'); SFX.tick(); return; }
      cards[i].querySelector('.stamp').textContent = '가짜';
      if (items[i].fake) { settle(i, 'hit'); msg('정확해요! 쾅!', 'good'); SFX.good(); FX.good(cards[i], '쾅!'); }
      else { settle(i, 'wrongstamp'); msg('앗, 진짜 뉴스에 찍었어요', 'bad'); SFX.bad(); FX.bad(cards[i]); FX.shake(belt); }
    };
    const end = () => {
      running = false;
      ctx.clearTimers();
      el.querySelector('#cv-hit').disabled = true;
      const label = { hit: '도장 성공', pass: '통과 성공', miss: '가짜를 놓침', wrongstamp: '진짜에 도장' };
      el.querySelector('#cv-fb').innerHTML = `<h4>뉴스 복습</h4><div class="explain-list">${items.map((it, i) => `
        <div class="${res[i] === 'hit' || res[i] === 'pass' ? 'ok' : 'no'}"><b>[${it.fake ? '가짜' : '진짜'}] ${it.text}</b> (${label[res[i]]})<p>${it.explain}</p></div>`).join('')}</div>`;
      ctx.done({ score, max: items.length, wrong: items.map((it, i) => (res[i] === 'hit' || res[i] === 'pass') ? null : it.id).filter(Boolean) });
    };
    el.querySelector('#cv-start').onclick = e => {
      e.target.remove();
      x0 = belt.clientWidth + 20;
      cards.forEach((c, i) => { c.style.transform = `translateX(${xOf(i)}px)`; });
      el.querySelector('#cv-hit').disabled = false;
      running = true;
      last = performance.now();
      ctx.interval(frame, 16);
    };
    el.querySelector('#cv-hit').onclick = hit;
    ctx.listen(document, 'keydown', e => { if (e.code === 'Space' && running) { e.preventDefault(); hit(); } });
  },

  /* 타이밍: 리듬 판정 */
  rhythm(r, el, ctx) {
    const notes = shuffle(r.notes), travel = [0, 4.2, 3.4, 2.6][ctx.level], every = [0, 1.9, 1.6, 1.25][ctx.level];
    const H = 380, LINE = 320, WIN = 0.5, PERFECT = 0.16;
    const res = {};
    let t0 = 0, running = false, score = 0, perfect = 0, combo = 0, best = 0;
    el.innerHTML = `
      <div class="hud"><span>판정 <b id="rh-n">0</b> / ${notes.length}</span><span class="combo" id="rh-c"></span><span>점수 <b id="rh-s">0</b></span></div>
      <div class="rhythm" style="height:${H}px">
        <div class="rh-lane"></div>
        <div class="rh-line" style="top:${LINE}px"></div>
        ${notes.map((n, i) => `<div class="rh-note" data-i="${i}">${n.text}</div>`).join('')}
        <div class="rh-judge" id="rh-j"></div>
        <div class="rh-count" id="rh-cd"></div>
      </div>
      <div class="rh-btns">
        <button class="btn rh-a big" data-v="a" disabled>${r.labels[0]} <kbd>←</kbd></button>
        <button class="btn rh-b big" data-v="b" disabled>${r.labels[1]} <kbd>→</kbd></button>
      </div>
      <div class="actions center"><button class="btn primary big" id="rh-start">시작!</button></div>
      <div id="rh-fb" aria-live="polite"></div>`;
    const els = [...el.querySelectorAll('.rh-note')], judge = el.querySelector('#rh-j');
    const hitT = i => 1 + i * every + travel;
    const pop = (t, kind) => { judge.textContent = t; judge.className = 'rh-judge show ' + kind; };
    const settle = (i, kind) => {
      res[i] = kind;
      const ok = kind === 'perfect' || kind === 'good';
      if (ok) { score++; combo++; best = Math.max(best, combo); if (kind === 'perfect') perfect++; SFX.good(); }
      else { combo = 0; SFX.bad(); }
      els[i].classList.add(ok ? 'done-ok' : 'done-no');
      const lane = el.querySelector('.rhythm');
      lane.classList.remove('beat-good', 'beat-bad'); void lane.offsetWidth; lane.classList.add(ok ? 'beat-good' : 'beat-bad');
      if (ok) { const lr = el.querySelector('.rh-line').getBoundingClientRect(); FX.burst(lr.left + lr.width / 2, lr.top, { n: kind === 'perfect' ? 16 : 9, color: kind === 'perfect' ? '#ffd23f' : '#4dffa0' }); }
      pop({ perfect: '완벽!', good: '좋아!', wrong: '반대예요!', miss: '놓침' }[kind], ok ? 'good' : 'bad');
      el.querySelector('#rh-s').textContent = score;
      el.querySelector('#rh-n').textContent = Object.keys(res).length;
      ctx.progress(Object.keys(res).length / notes.length);
      el.querySelector('#rh-c').textContent = combo >= 3 ? `${combo} 콤보!` : '';
    };
    const frame = () => {
      const t = (performance.now() - t0) / 1000;
      els.forEach((n, i) => {
        const y = LINE - ((hitT(i) - t) / travel) * LINE;
        n.style.transform = `translate(-50%, ${y - 24}px)`;
        n.style.opacity = y < -60 || res[i] ? (res[i] ? 0.25 : 0) : 1;
        if (!res[i] && t > hitT(i) + WIN) settle(i, 'miss');
      });
      if (Object.keys(res).length === notes.length) end();
    };
    const press = v => {
      if (!running) return;
      const t = (performance.now() - t0) / 1000;
      el.querySelector(`.rh-btns [data-v="${v}"]`).classList.add('pressed');
      ctx.timeout(() => el.querySelector(`.rh-btns [data-v="${v}"]`)?.classList.remove('pressed'), 120);
      const i = notes.findIndex((n, k) => !res[k] && Math.abs(t - hitT(k)) <= WIN);
      if (i < 0) { pop('너무 빨라요', 'bad'); return; }
      if (notes[i].answer !== v) return settle(i, 'wrong');
      settle(i, Math.abs(t - hitT(i)) <= PERFECT ? 'perfect' : 'good');
    };
    const end = () => {
      running = false;
      ctx.clearTimers();
      el.querySelectorAll('.rh-btns .btn').forEach(b => b.disabled = true);
      el.querySelector('#rh-fb').innerHTML = `
        <div class="rh-summary"><div><b>${perfect}</b><span>완벽</span></div><div><b>${score - perfect}</b><span>좋아</span></div><div><b>${notes.length - score}</b><span>놓침/반대</span></div><div><b>${best}</b><span>최대 콤보</span></div></div>
        <div class="explain-list">${notes.map((n, i) => `<div class="${res[i] === 'perfect' || res[i] === 'good' ? 'ok' : 'no'}"><b>${n.text}</b>: ${r.labels[n.answer === 'a' ? 0 : 1]}<p>${n.explain}</p></div>`).join('')}</div>`;
      ctx.done({ score, max: notes.length, wrong: notes.filter((n, i) => !(res[i] === 'perfect' || res[i] === 'good')).map(n => n.id) }, r.outro);
    };
    el.querySelectorAll('.rh-btns .btn').forEach(b => b.onclick = () => press(b.dataset.v));
    ctx.listen(document, 'keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); press('a'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); press('b'); }
    });
    el.querySelector('#rh-start').onclick = e => {
      e.target.closest('.actions').remove();
      const cd = el.querySelector('#rh-cd');
      let n = 3;
      cd.textContent = n; SFX.tick();
      ctx.interval(() => {
        n--;
        if (n > 0) { cd.textContent = n; SFX.tick(); return; }
        ctx.clearTimers();
        cd.textContent = '';
        el.querySelectorAll('.rh-btns .btn').forEach(b => b.disabled = false);
        running = true;
        t0 = performance.now();
        ctx.interval(frame, 16);
      }, 700);
    };
  },

  /* 의사결정 시나리오: 선택이 게이지와 다음 장면, 엔딩을 바꿉니다 */
  decision(r, el, ctx) {
    const m = {};
    r.meters.forEach(x => { m[x.id] = x.start; });
    const path = [];
    let node = r.start, step = 0;
    const total = r.steps || 4;
    el.innerHTML = `
      <div class="dz">
        <div class="dz-stage" id="dz-stage">
          <div class="dz-meters">${r.meters.map(x => `
            <div class="dz-meter" data-id="${x.id}"><span class="dz-ml">${x.label}</span>
              <div class="dz-bar"><div style="transform:scaleX(${x.start / 100});--mc:${x.color}"></div></div><b>${x.start}</b><i class="dz-delta"></i></div>`).join('')}</div>
          <div class="dz-scene" id="dz-scene"></div>
        </div>
        <div class="dz-choices" id="dz-choices"></div>
        <div id="dz-after" aria-live="polite"></div>
      </div>`;
    Sea.mount(el.querySelector('#dz-stage'), r.palette || {});
    const stage = el.querySelector('#dz-stage'), scene = el.querySelector('#dz-scene'), box = el.querySelector('#dz-choices'), after = el.querySelector('#dz-after');
    const clamp = v => Math.max(0, Math.min(100, v));

    const setMeter = (id, d) => {
      m[id] = clamp(m[id] + d);
      const row = el.querySelector(`.dz-meter[data-id="${id}"]`);
      row.querySelector('.dz-bar div').style.transform = `scaleX(${m[id] / 100})`;
      row.querySelector('b').textContent = m[id];
      const de = row.querySelector('.dz-delta');
      de.textContent = (d > 0 ? '+' : '') + d;
      de.className = 'dz-delta show ' + (d > 0 ? 'up' : 'down');
      row.classList.remove('bump'); void row.offsetWidth; row.classList.add('bump');
    };

    const show = () => {
      const n = r.nodes[node];
      scene.innerHTML = `
        <div class="dz-chapter">결정 ${step + 1} / ${total}</div>
        <div class="dz-speaker"><div class="dz-face" style="background:${n.color || '#ffd23f'}">${n.who ? n.who[0] : '!'}</div><b>${n.who || '상황'}</b></div>
        <p class="dz-text">${n.text}</p>`;
      scene.classList.remove('enter'); void scene.offsetWidth; scene.classList.add('enter');
      box.innerHTML = n.choices.map((c, i) => `
        <button class="dz-card" data-i="${i}" style="--d:${i * 0.08}s"><span class="dz-key">${'ABC'[i]}</span><span class="dz-ct">${c.text}</span></button>`).join('');
      box.querySelectorAll('.dz-card').forEach(b => b.onclick = () => choose(n, n.choices[Number(b.dataset.i)], b));
      after.innerHTML = '';
    };

    const choose = (n, c, card) => {
      box.querySelectorAll('.dz-card').forEach(b => { b.disabled = true; if (b !== card) b.classList.add('dim'); });
      card.classList.add('picked', c.tag);
      c.tag === 'good' ? FX.good(card, '현명!') : c.tag === 'bad' ? FX.bad(card) : null;
      Object.entries(c.effects || {}).forEach(([id, d], k) => ctx.timeout(() => setMeter(id, d), 150 + k * 180));
      c.tag === 'good' ? SFX.good() : c.tag === 'bad' ? SFX.bad() : SFX.tick();
      stage.classList.remove('flash-good', 'flash-bad');
      void stage.offsetWidth;
      stage.classList.add(c.tag === 'good' ? 'flash-good' : c.tag === 'bad' ? 'flash-bad' : 'flash-mid');
      path.push({ q: n.text, c: c.text, tag: c.tag, why: c.why });
      ctx.progress(Math.min(1, path.length / total));
      const chips = Object.entries(c.effects || {}).map(([id, d]) => `<span class="${d > 0 ? 'up' : 'down'}">${r.meters.find(x => x.id === id).label} ${d > 0 ? '+' : ''}${d}</span>`).join('');
      after.innerHTML = `
        <div class="dz-result ${c.tag}">
          <b>${{ good: '현명한 선택!', mid: '아쉬운 선택', bad: '위험한 선택!' }[c.tag]}</b>
          <p>${c.result}</p><div class="dz-chips">${chips}</div><p class="dz-why">${c.why}</p>
          <div class="actions"><button class="btn primary big" id="dz-next">${c.next ? '다음 장면' : '엔딩 보기'}</button></div>
        </div>`;
      after.querySelector('#dz-next').onclick = () => {
        step++;
        if (c.next) { node = c.next; show(); stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else end();
      };
    };

    const end = () => {
      const avg = Math.round(r.meters.reduce((a, x) => a + m[x.id], 0) / r.meters.length);
      const e = r.endings.find(x => avg >= x.min) || r.endings[r.endings.length - 1];
      const good = path.filter(p => p.tag === 'good').length;
      e.rank === 'S' || e.rank === 'A' ? (SFX.win(), confetti()) : SFX.bad();
      box.innerHTML = '';
      after.innerHTML = '';
      scene.innerHTML = `
        <div class="dz-ending rank-${e.rank}">
          <div class="dz-rank"><span>${e.rank}</span></div>
          <div><small>엔딩</small><h3>${e.title}</h3><p>${e.text}</p><p class="dz-avg">게이지 평균 ${avg}점, 현명한 선택 ${good} / ${path.length}</p></div>
        </div>`;
      after.innerHTML = `<h4>나의 선택 돌아보기</h4><div class="explain-list">${path.map((p, i) => `
        <div class="${p.tag === 'good' ? 'ok' : 'no'}"><b>결정 ${i + 1}: ${p.c}</b><p>${p.why}</p></div>`).join('')}</div>`;
      ctx.done({ score: good, max: path.length, wrong: path.map((p, i) => p.tag === 'good' ? null : 'd' + (i + 1)).filter(Boolean) });
    };
    show();
  },

  /* 문자 방어 아케이드 */
  arcade(r, el, ctx) {
    const msgs = shuffle(r.messages), limit = [0, 15, 11, 7][ctx.level], max = r.lives || 3;
    let i = 0, lives = max, score = 0, combo = 0, left = 0, locked = true;
    const log = [];
    el.innerHTML = `
      <div class="arcade">
        ${ART.phoneShell(`
          <div class="ar-hud"><span class="hearts" id="ar-l">${hearts(lives, max)}</span><span>방어 <b id="ar-s">0</b></span><span class="combo" id="ar-c"></span></div>
          <div class="timer"><div id="ar-t"></div></div>
          <div class="ar-screen" id="ar-screen"><div class="ar-ready"><b>준비됐나요?</b><p>문자 ${msgs.length}통이 도착해요</p><button class="btn primary big" id="ar-start">시작!</button></div></div>
          <div class="ar-btns"><button class="btn safe big" id="ar-safe" disabled>안전</button><button class="btn block big" id="ar-block" disabled>차단·신고</button></div>`)}
      </div>
      <div id="ar-fb" aria-live="polite"></div>`;
    const screen = el.querySelector('#ar-screen'), fb = el.querySelector('#ar-fb'), bar = el.querySelector('#ar-t');
    const btns = [el.querySelector('#ar-safe'), el.querySelector('#ar-block')];
    const showMsg = () => {
      const m = msgs[i];
      locked = false;
      btns.forEach(b => b.disabled = false);
      FX.bounce(el.querySelector('.phone-shell'));
      screen.innerHTML = `<div class="ar-count">${i + 1} / ${msgs.length}</div><div class="ar-msg"><div class="sms-head"><div class="sms-av">${m.from[0]}</div><b>${m.from}</b></div><div class="bubble">${linkify(m.text)}</div></div>`;
      SFX.tick();
      left = limit;
      bar.style.transform = 'scaleX(1)';
      ctx.clearTimers();
      ctx.interval(() => {
        left -= 0.1;
        bar.style.transform = `scaleX(${Math.max(0, left / limit)})`;
        if (left <= 0) decide('timeout');
      }, 100);
    };
    const next = () => {
      i++;
      if (i >= msgs.length || lives <= 0) return end();
      showMsg();
    };
    const decide = choice => {
      if (locked) return;
      locked = true;
      ctx.clearTimers();
      btns.forEach(b => b.disabled = true);
      const m = msgs[i], ok = choice === m.answer;
      log.push({ m, choice, ok });
      ctx.progress(log.length / msgs.length);
      const msgEl = screen.querySelector('.ar-msg');
      if (ok) {
        score++; combo++; SFX.good();
        FX.good(btns[choice === 'safe' ? 0 : 1], m.answer === 'block' ? '차단!' : '안전!');
        msgEl.classList.add(m.answer === 'block' ? 'blocked' : 'safe');
        el.querySelector('#ar-s').textContent = score;
        el.querySelector('#ar-c').textContent = combo >= 3 ? `${combo} 콤보!` : '';
        ctx.timeout(next, 650);
      } else {
        combo = 0; lives--; SFX.bad(); FX.shake(el.querySelector('.phone-shell'));
        el.querySelector('#ar-c').textContent = '';
        el.querySelector('#ar-l').innerHTML = hearts(lives, max);
        msgEl.classList.add('shake');
        fb.innerHTML = `<div class="feedback no"><b>${choice === 'timeout' ? '시간 초과!' : '앗, 뚫렸어요!'}</b> 이 문자는 <b>${m.answer === 'block' ? '차단·신고' : '안전'}</b>이 정답이에요.<p>${m.explain}</p><div class="actions"><button class="btn primary" id="ar-go">${lives > 0 ? '계속' : '결과 보기'}</button></div></div>`;
        fb.querySelector('#ar-go').onclick = () => { fb.innerHTML = ''; next(); };
      }
    };
    const end = () => {
      ctx.clearTimers();
      screen.innerHTML = `<div class="ar-ready"><b>${lives > 0 ? '방어 완료!' : '게임 오버'}</b><p>${score} / ${msgs.length} 통 정확히 처리</p></div>`;
      const answered = new Set(log.map(x => x.m.id));
      fb.innerHTML = `<h4>문자 복습</h4><div class="explain-list">${msgs.map(m => {
        const l = log.find(x => x.m.id === m.id);
        return `<div class="${l && l.ok ? 'ok' : 'no'}"><b>[${m.answer === 'block' ? '차단' : '안전'}] ${m.from}</b> ${m.text}<p>${m.explain}${l ? '' : ' (도착 전에 게임 종료)'}</p></div>`;
      }).join('')}</div>`;
      ctx.done({ score, max: msgs.length, wrong: msgs.filter(m => !answered.has(m.id) || !log.find(x => x.m.id === m.id).ok).map(m => m.id) });
    };
    btns[0].onclick = () => decide('safe');
    btns[1].onclick = () => decide('block');
    el.querySelector('#ar-start').onclick = showMsg;
    if (!limit) el.querySelector('.arcade .timer').style.visibility = 'hidden';
  },

  /* 사칭 채팅 시뮬레이션 */
  story(r, el, ctx) {
    let step = 0, good = 0;
    const wrong = [];
    el.innerHTML = `
      ${ART.phoneShell(`<div class="chat-head"><span class="ch-back">${ART.icon('chev')}</span><div class="avatar">?</div><b>${r.contact}</b></div><div class="chat-log" id="st-log"><div class="day-chip">오늘</div></div><div class="chat-choices" id="st-ch"></div>`)}
      <div id="st-end"></div>`;
    const log = el.querySelector('#st-log'), ch = el.querySelector('#st-ch');
    const add = (who, text) => {
      log.insertAdjacentHTML('beforeend', who === 'me' ? `<div class="cm me"><span class="rc">1</span>${text}</div>` : `<div class="cm them">${text}</div>`);
      log.scrollTop = log.scrollHeight;
    };
    const say = (lines, then) => {
      let k = 0;
      const typing = () => {
        if (k >= lines.length) return then();
        log.insertAdjacentHTML('beforeend', '<div class="cm them typing"><i></i><i></i><i></i></div>');
        log.scrollTop = log.scrollHeight;
        ctx.timeout(() => { log.querySelector('.typing')?.remove(); add('them', lines[k++]); SFX.tick(); ctx.timeout(typing, 250); }, 700);
      };
      typing();
    };
    const ask = () => {
      const s = r.steps[step];
      say(s.them, () => {
        ch.innerHTML = s.choices.map((c, i) => `<button class="btn reply" data-i="${i}">${c.text}</button>`).join('');
        ch.querySelectorAll('.reply').forEach(b => b.onclick = () => {
          const c = s.choices[Number(b.dataset.i)];
          ch.innerHTML = '';
          add('me', c.text);
          const shell = el.querySelector('.phone-shell');
          shell.classList.remove('glow-good', 'glow-bad'); void shell.offsetWidth; shell.classList.add(c.good ? 'glow-good' : 'glow-bad');
          if (c.good) { good++; SFX.good(); } else { wrong.push('step' + (step + 1)); SFX.bad(); FX.shake(shell); }
          ctx.progress((step + 1) / r.steps.length);
          log.insertAdjacentHTML('beforeend', `<div class="coach ${c.good ? 'ok' : 'no'}">${ART.mascot(28)}<span>${c.note}</span></div>`);
          log.scrollTop = log.scrollHeight;
          ctx.timeout(() => say(c.reply, () => {
            step++;
            if (step < r.steps.length) ctx.timeout(ask, 500);
            else end();
          }), 900);
        });
        log.scrollTop = log.scrollHeight;
      });
    };
    const end = () => {
      const win = good === r.steps.length;
      win ? SFX.win() : SFX.bad();
      el.querySelector('#st-end').innerHTML = `<div class="ending ${win ? 'win' : 'lose'}"><b>${win ? '해피 엔딩' : '배드 엔딩'}</b><p>${win ? r.win : r.lose}</p></div>`;
      ctx.done({ score: good, max: r.steps.length, wrong });
    };
    ask();
  },

  /* URL 해부 */
  url(r, el, ctx) {
    let k = 0, score = 0;
    const wrong = [];
    el.innerHTML = `<div class="url-lab"><div class="hud"><span>주소 <b id="u-i">1</b> / ${r.items.length}</span><span>공식 주소: <code>${r.official}</code></span></div><div id="u-box"></div></div>`;
    const box = el.querySelector('#u-box');
    const show = () => {
      const it = r.items[k];
      let miss = false;
      el.querySelector('#u-i').textContent = k + 1;
      box.innerHTML = `
        <div class="addr-bar"><span class="lock"></span>${it.parts.map((p, i) => `<button class="part" data-i="${i}">${p}</button>`).join('')}</div>
        <p class="u-step">1단계: 이 주소의 <b>진짜 주인</b> 부분을 누르세요. <span class="hint">(https:// 는 빼고, 처음 나오는 / 앞까지를 맨 뒤에서부터 읽어요)</span></p><div id="u-2"></div>`;
      box.querySelectorAll('.part').forEach(b => b.onclick = () => {
        const ok = Number(b.dataset.i) === it.owner;
        box.querySelectorAll('.part').forEach(x => { x.disabled = true; if (Number(x.dataset.i) === it.owner) x.classList.add('owner'); });
        if (!ok) { b.classList.add('wrong'); miss = true; SFX.bad(); FX.bad(b); } else { score++; SFX.good(); FX.good(b, '찾았다!'); }
        box.querySelector('.addr-bar').classList.add('focus');
        box.querySelector('.u-step').innerHTML = `진짜 주인은 <b>${it.parts[it.owner].replace(/^\.|\.$/g, '')}</b> ${ok ? '맞혔어요!' : '이에요.'}`;
        box.querySelector('#u-2').innerHTML = `<p class="u-step">2단계: 공식 새봄은행 사이트일까요?</p><div class="actions left"><button class="btn" data-v="1">공식 사이트예요</button><button class="btn" data-v="0">가짜예요</button></div><div class="u-fb"></div>`;
        box.querySelectorAll('[data-v]').forEach(v => v.onclick = () => {
          const ok2 = (v.dataset.v === '1') === it.isOfficial;
          box.querySelectorAll('[data-v]').forEach(x => x.disabled = true);
          ok2 ? (score++, SFX.good(), FX.good(v)) : (miss = true, SFX.bad(), FX.bad(v));
          box.querySelector('.addr-bar').insertAdjacentHTML('beforeend', `<span class="url-stamp ${it.isOfficial ? 'real' : 'fake'}">${it.isOfficial ? '공식' : '가짜'}</span>`);
          if (miss) wrong.push(it.id);
          ctx.progress((k + 1) / r.items.length);
          box.querySelector('.u-fb').innerHTML = `<div class="feedback ${ok2 ? 'ok' : 'no'}"><b>${it.isOfficial ? '공식 사이트' : '가짜 사이트'}</b><p>${it.explain}</p><div class="actions"><button class="btn primary" id="u-next">${k + 1 < r.items.length ? '다음 주소' : '결과 보기'}</button></div></div>`;
          box.querySelector('#u-next').onclick = () => { k++; k < r.items.length ? show() : (box.querySelector('#u-next').remove(), ctx.done({ score, max: r.items.length * 2, wrong })); };
        });
      });
    };
    show();
  },

  /* 순서 쌓기 */
  order(r, el, ctx) {
    const cards = shuffle([...r.steps.map(t => ({ t, ok: true })), ...r.distractors.map(d => ({ t: d.text, ok: false, why: d.why }))]);
    const seq = [];
    el.innerHTML = `
      <div class="order">
        <div class="slots" id="o-slots">${r.steps.map((_, i) => `<div class="slot" data-i="${i}"><span>${i + 1}</span><em></em></div>`).join('')}</div>
        <div class="chips" id="o-pool">${cards.map((c, i) => `<button class="chip" data-i="${i}">${c.t}</button>`).join('')}</div>
        <div class="actions center"><button class="btn ghost" id="o-reset">다시 놓기</button><button class="btn primary big" id="o-check" disabled>확인</button></div>
        <div id="o-fb" aria-live="polite"></div>
      </div>`;
    const render = () => {
      el.querySelectorAll('.slot').forEach((s, i) => { s.querySelector('em').textContent = seq[i] !== undefined ? cards[seq[i]].t : ''; s.classList.toggle('filled', seq[i] !== undefined); });
      el.querySelectorAll('#o-pool .chip').forEach(c => { c.disabled = seq.includes(Number(c.dataset.i)); });
      el.querySelector('#o-check').disabled = seq.length !== r.steps.length;
    };
    el.querySelectorAll('#o-pool .chip').forEach(c => c.onclick = () => { if (seq.length < r.steps.length) { seq.push(Number(c.dataset.i)); SFX.tick(); render(); } });
    el.querySelector('#o-reset').onclick = () => { seq.length = 0; render(); };
    el.querySelector('#o-check').onclick = () => {
      const picked = seq.map(i => cards[i]);
      const score = picked.filter(c => c.ok).length;
      const exact = picked.every((c, i) => c.t === r.steps[i]);
      el.querySelectorAll('.slot').forEach((s, i) => s.classList.add(picked[i].ok ? 'right' : 'wrong'));
      el.querySelector('#o-pool').remove();
      el.querySelector('.order .actions').remove();
      score === r.steps.length ? SFX.good() : SFX.bad();
      el.querySelector('#o-fb').innerHTML = `
        <div class="feedback ${score === r.steps.length ? 'ok' : 'no'}"><b>${exact ? '완벽한 순서예요!' : score === r.steps.length ? '해야 할 일을 모두 골랐어요!' : '하면 안 되는 행동이 섞여 있어요.'}</b>
        ${picked.filter(c => !c.ok).map(c => `<p>"${c.t}": ${c.why}</p>`).join('')}
        <p><b>추천 순서</b>: ${r.steps.map((s, i) => `${i + 1}. ${s}`).join(' / ')}</p><p>${r.explain}</p></div>`;
      ctx.done({ score, max: r.steps.length, wrong: picked.filter(c => !c.ok).map((c, i) => 'x' + i) });
    };
    render();
  },
};

/* ---------- 복습 보드게임: 해커봇과 대결 ---------- */
const BOARD = {
  size: 24,
  ladders: { 3: [8, '2단계 인증 설정! 8번으로 점프'], 11: [16, '팩트체크 성공! 16번으로 점프'] },
  snakes: { 17: [9, '피싱 링크를 눌렀다! 9번으로 미끄럼'], 22: [14, '비밀번호 유출! 14번으로 미끄럼'] },
  events: [2, 5, 7, 10, 13, 15, 19, 21],

  render(el) {
    const B = this;
    const pos = { me: 0, bot: 0 };
    const deck = shuffle(BOARD_CARDS);
    let di = 0, busy = false, over = false;
    const timers = [];
    const wait = ms => new Promise(res => timers.push(setTimeout(res, ms)));

    const cellOf = n => {
      const r = Math.floor((n - 1) / 6), c = (n - 1) % 6;
      return { row: 4 - r, col: r % 2 === 0 ? c + 1 : 6 - c };
    };
    const label = n => B.ladders[n] ? `<em class="lad">사다리 ${B.ladders[n][0]}번으로</em>` : B.snakes[n] ? `<em class="snk">미끄럼 ${B.snakes[n][0]}번으로</em>` : B.events.includes(n) ? '<em class="evt">OX 카드</em>' : n === B.size ? '<em class="goal">도착</em>' : '';

    el.innerHTML = `
      <div class="board-head">
        <h1>복습 보드게임: 해커봇을 이겨라!</h1>
        <p>주사위를 굴려 먼저 ${B.size}번 칸에 도착하면 승리! OX 카드를 맞히면 2칸 앞으로, 틀리면 2칸 뒤로 가요.</p>
      </div>
      <div class="board-wrap">
        <div class="board" id="bd">${Array.from({ length: B.size }, (_, k) => {
          const n = k + 1, c = cellOf(n);
          return `<div class="cell ${B.events.includes(n) ? 'event' : ''} ${B.ladders[n] ? 'ladder' : ''} ${B.snakes[n] ? 'snake' : ''} ${n === B.size ? 'goalcell' : ''}" style="grid-row:${c.row};grid-column:${c.col}" data-n="${n}"><span>${n}</span>${label(n)}<div class="tokens"></div></div>`;
        }).join('')}</div>
        <div class="board-side">
          <div class="players"><div class="pl me">${ART.mascot(34)}<b>나</b><span id="bd-me">출발</span></div><div class="pl bot"><div class="bot-face">봇</div><b>해커봇</b><span id="bd-bot">출발</span></div></div>
          <div class="dice" id="bd-dice">?</div>
          <button class="btn primary big" id="bd-roll">주사위 굴리기</button>
          <div class="bd-card" id="bd-card"></div>
          <div class="bd-log" id="bd-log"></div>
        </div>
      </div>`;

    const logEl = el.querySelector('#bd-log');
    const log = t => { logEl.insertAdjacentHTML('afterbegin', `<p>${t}</p>`); };
    const draw = () => {
      el.querySelectorAll('.tokens').forEach(t => t.innerHTML = '');
      ['me', 'bot'].forEach(who => {
        if (pos[who] < 1) return;
        el.querySelector(`.cell[data-n="${pos[who]}"] .tokens`).insertAdjacentHTML('beforeend', who === 'me' ? `<div class="tok me">${ART.mascot(30)}</div>` : '<div class="tok bot">봇</div>');
      });
      el.querySelector('#bd-me').textContent = pos.me ? pos.me + '번 칸' : '출발';
      el.querySelector('#bd-bot').textContent = pos.bot ? pos.bot + '번 칸' : '출발';
    };
    const rollDice = async () => {
      const d = el.querySelector('#bd-dice');
      d.classList.add('rolling');
      for (let k = 0; k < 8; k++) { d.textContent = 1 + Math.floor(Math.random() * 6); SFX.tick(); await wait(70); }
      const v = 1 + Math.floor(Math.random() * 6);
      d.textContent = v; d.classList.remove('rolling');
      return v;
    };
    const step = async (who, to) => {
      const dir = to > pos[who] ? 1 : -1;
      while (pos[who] !== to) { pos[who] += dir; draw(); await wait(170); }
    };
    const special = async who => {
      const n = pos[who], name = who === 'me' ? '나' : '해커봇';
      const hit = B.ladders[n] || B.snakes[n];
      if (hit) {
        await wait(250);
        log(`${name}: ${hit[1]}`);
        B.ladders[n] ? SFX.good() : SFX.bad();
        pos[who] = hit[0]; draw();
        el.querySelector(`.cell[data-n="${hit[0]}"]`).classList.add('flash');
        await wait(500);
      }
    };
    const oxCard = () => new Promise(res => {
      const c = deck[di++ % deck.length], box = el.querySelector('#bd-card');
      box.innerHTML = `<b>OX 카드</b><p>${c.q}</p><div class="ox"><button class="btn o" data-v="1">O</button><button class="btn x" data-v="0">X</button></div>`;
      box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
        const ok = (b.dataset.v === '1') === c.a;
        ok ? SFX.good() : SFX.bad();
        box.innerHTML = `<b class="${ok ? 'okc' : 'noc'}">${ok ? '정답! 2칸 앞으로' : `틀렸어요. 정답은 ${c.a ? 'O' : 'X'}. 2칸 뒤로`}</b><p>${c.q}</p>`;
        res(ok);
      });
    });
    const win = who => {
      over = true;
      el.querySelector('#bd-roll').disabled = true;
      if (who === 'me') { SFX.win(); confetti(); }
      else SFX.bad();
      el.querySelector('#bd-card').innerHTML = `<b class="${who === 'me' ? 'okc' : 'noc'}">${who === 'me' ? '승리! 해커봇을 물리쳤어요!' : '해커봇 승리... 다시 도전해 보세요!'}</b><div class="actions center"><button class="btn primary" id="bd-again">다시 하기</button></div>`;
      el.querySelector('#bd-again').onclick = () => { const stop = B.render(el); setBack(() => { stop(); renderMap(); }); };
    };
    const turn = async () => {
      if (busy || over) return;
      busy = true;
      el.querySelector('#bd-roll').disabled = true;
      el.querySelector('#bd-card').innerHTML = '';
      const v = await rollDice();
      log(`나: 주사위 ${v}`);
      await step('me', Math.min(B.size, pos.me + v));
      await special('me');
      if (pos.me >= B.size) return win('me');
      if (B.events.includes(pos.me)) {
        const ok = await oxCard();
        await wait(400);
        await step('me', Math.max(0, Math.min(B.size, pos.me + (ok ? 2 : -2))));
        await special('me');
        if (pos.me >= B.size) return win('me');
      }
      await wait(600);
      const bv = await rollDice();
      log(`해커봇: 주사위 ${bv}`);
      await step('bot', Math.min(B.size, pos.bot + bv));
      await special('bot');
      if (pos.bot >= B.size) return win('bot');
      busy = false;
      el.querySelector('#bd-roll').disabled = false;
    };
    el.querySelector('#bd-roll').onclick = turn;
    draw();
    return () => { timers.forEach(clearTimeout); over = true; };
  },
};
