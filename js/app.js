const STORE_KEY = 'dl-progress-v1';
const LEVELS = { 1: SCHOOL_LEVELS[1].name, 2: SCHOOL_LEVELS[2].name, 3: SCHOOL_LEVELS[3].name };
const minReflect = () => SCHOOL_LEVELS[(state.student && state.student.level) || 2].minReflect;
const app = document.getElementById('app');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl2br = s => esc(s).replace(/\n/g, '<br>');
const online = () => !!CONFIG.APPS_SCRIPT_URL;
const aiOn = () => online() && CONFIG.AI_ENABLED;
const fmtDate = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;

let state = load() || { student: null, results: {}, cert: null, pending: [] };
applySchoolLevel((state.student && state.student.level) || 2);
let run = null;

function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; } }
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 저장소 사용 불가 환경 */ } }

function studentKey(s) { return [s.school, s.grade, s.cls, s.num, s.name].map(v => String(v).trim()).join('|'); }
const XP_PER_LV = 150;
const lvOf = xp => Math.floor((xp || 0) / XP_PER_LV) + 1;
const GENRE = { swipe: '판단', conveyor: '타이밍', rhythm: '타이밍', hunt: '찾기', imagesearch: '수사', axislab: '실험', bins: '퍼즐', password: '실험', settings: '설정', arcade: '아케이드', story: '채팅', url: '퍼즐', order: '퍼즐', decision: '결정' };
function addXp(n) {
  const before = lvOf(state.xp);
  state.xp = (state.xp || 0) + n;
  save();
  header();
  if (lvOf(state.xp) > before) levelUp(lvOf(state.xp));
}
function levelUp(lv) {
  const o = document.createElement('div');
  o.className = 'levelup';
  o.innerHTML = `<div class="lu-card">${ART.mascot(80)}<b>레벨 업!</b><span>Lv.${lv}</span></div>`;
  document.body.appendChild(o);
  SFX.win(); confetti(120);
  o.onclick = () => o.remove();
  setTimeout(() => o.remove(), 2200);
}
function splash(r, idx, total, color) {
  const o = document.createElement('div');
  o.className = 'splash';
  o.style.setProperty('--c', color);
  o.style.setProperty('--cs', MISSIONS.find(x => x.color === color)?.deep || color);
  o.innerHTML = `<div class="sp-band"><span class="sp-tag">라운드 ${idx} / ${total}</span><b>${r.title}</b><em>${GENRE[r.type] || '게임'}</em></div>`;
  document.body.appendChild(o);
  SFX.tick();
  const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 300); };
  o.onclick = close;
  setTimeout(close, 1500);
}
const allDone = () => MISSIONS.every(m => state.results[m.id]);

async function api(action, data) {
  const res = await fetch(CONFIG.APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action, ...data }) });
  if (!res.ok) throw new Error('서버 응답 오류 (' + res.status + ')');
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || '요청에 실패했습니다');
  return j;
}

async function flushPending() {
  if (!online() || !state.pending.length) return;
  const rest = [];
  for (const p of state.pending) {
    try { await api('log', p); } catch (e) { rest.push(p); }
  }
  state.pending = rest;
  save();
}

/* 의견 보내기: 시트 '의견' 탭에 쌓이고 만든 선생님 메일로도 전달 (연결 전에는 메일 앱) */
const FB_TYPES = ['오류 신고', '좋았던 점', '개선 제안', '기타'];
function feedbackWhere() {
  if (run && run.m) return `${run.m.title} ${run.ri < run.m.rounds.length ? `라운드 ${run.ri + 1} (${run.m.rounds[run.ri].title})` : '마무리'}`;
  const h = app.querySelector('h1, h2');
  return h ? h.textContent.trim().slice(0, 60) : '첫 화면';
}
function openFeedback() {
  const where = feedbackWhere();
  let d = document.getElementById('fb');
  if (!d) { d = document.createElement('dialog'); d.id = 'fb'; d.className = 'fb'; d.setAttribute('aria-labelledby', 'fb-title'); document.body.appendChild(d); }
  d.innerHTML = `<form class="fb-form" novalidate>
    <h2 id="fb-title">의견 보내기</h2>
    <p class="hint">오류, 좋았던 점, 바라는 점을 알려 주세요. 만든 선생님께 바로 전달돼요.</p>
    <fieldset class="fb-type"><legend>어떤 의견인가요?</legend>
      ${FB_TYPES.map((t, i) => `<label><input type="radio" name="type" value="${t}"${i === 0 ? ' checked' : ''}><span>${t}</span></label>`).join('')}
    </fieldset>
    <label class="fb-field"><span>내용</span><textarea name="text" rows="5" maxlength="1000" placeholder="예: 문자 방어전에서 차단 버튼이 안 눌려요."></textarea></label>
    <label class="fb-field"><span>답장 받을 이메일 (선택)</span><input name="contact" type="email" maxlength="100" placeholder="선생님이라면 남겨 주세요" autocomplete="email"></label>
    <p class="hint small">학생은 이름, 전화번호 같은 개인정보를 쓰지 마세요. 지금 보던 화면(${esc(where)})은 함께 전달돼요.</p>
    <input name="website" class="fb-hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p id="fb-msg" class="hint" role="status"></p>
    <div class="actions center"><button type="button" class="btn ghost" id="fb-close">닫기</button><button type="submit" class="btn primary" id="fb-send">보내기</button></div>
  </form>`;
  const f = d.querySelector('form'), msg = d.querySelector('#fb-msg'), send = d.querySelector('#fb-send');
  d.querySelector('#fb-close').onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };
  f.onsubmit = async e => {
    e.preventDefault();
    const text = f.text.value.trim();
    if (text.length < 5) { msg.textContent = '내용을 5자 이상 써 주세요.'; f.text.focus(); return; }
    if (f.website.value) { d.close(); return; }
    const s = state.student || {};
    const data = { type: f.type.value, text, contact: f.contact.value.trim(), where, level: LEVELS[s.level] || '', who: s.school ? `${s.school} ${s.grade}학년` : '', device: navigator.userAgent.slice(0, 160) };
    if (!online()) {
      const body = `[${data.type}] ${data.where}\n\n${data.text}\n\n답장: ${data.contact || '-'}\n${data.who} ${data.level}`;
      location.href = `mailto:${CONFIG.FEEDBACK_EMAIL}?subject=${encodeURIComponent('[디지털 섬 탐험대 의견] ' + data.type)}&body=${encodeURIComponent(body)}`;
      msg.textContent = '메일 앱이 열리면 보내기를 눌러 주세요.';
      return;
    }
    send.disabled = true; msg.textContent = '보내는 중...';
    try {
      await api('feedback', data);
      msg.textContent = '보냈어요! 의견 고마워요.'; SFX.good();
      setTimeout(() => d.open && d.close(), 1400);
    } catch (err) {
      msg.textContent = '보내지 못했어요. 잠시 뒤 다시 시도하거나 ' + CONFIG.FEEDBACK_EMAIL + ' 로 메일을 보내 주세요.';
      send.disabled = false;
    }
  };
  d.showModal();
  f.text.focus();
}
document.addEventListener('click', e => { if (e.target.closest('[data-feedback]')) openFeedback(); });

function header() {
  const s = state.student;
  document.getElementById('who').innerHTML = s
    ? `${esc(s.name)} <span>${esc(s.school)} ${esc(s.grade)}학년 ${esc(s.cls)}반 | ${LEVELS[s.level]}</span>`
    : '';
  const xp = state.xp || 0, pill = document.getElementById('xp');
  pill.hidden = !s;
  pill.innerHTML = `<b>Lv.${lvOf(xp)}</b><div class="xp-bar"><div style="transform:scaleX(${(xp % XP_PER_LV) / XP_PER_LV})"></div></div>`;
}

function show(html, opts = {}) {
  document.querySelectorAll('.toast, .fx-burst, .fx-miss').forEach(t => t.remove());
  app.innerHTML = html;
  header();
  document.getElementById('site-footer').hidden = !opts.footer;
  setBack(opts.back || null);
  setProgress(opts.progress || null);
  window.scrollTo(0, 0);
}

/* ---------- 뒤로 가기 (화면 버튼, 휴대폰 뒤로 제스처, 브라우저 뒤로 버튼 공통) ---------- */
let backHandler = null;
function setBack(fn) {
  backHandler = fn;
  document.getElementById('nav-back').hidden = !fn;
}
document.getElementById('nav-back').onclick = () => backHandler && backHandler();
try { history.pushState({ dl: 1 }, ''); } catch (e) { /* 기록 API 사용 불가 */ }
window.addEventListener('popstate', () => {
  if (!backHandler) return;
  try { history.pushState({ dl: 1 }, ''); } catch (e) { /* */ }
  backHandler();
});
const toMap = () => { leaveRun(); renderMap(); };
const leaveMission = () => { if (confirm('섬 탐험을 멈추고 지도로 돌아갈까요? 이 섬에서 진행한 내용은 저장되지 않아요.')) toMap(); };

/* ---------- 진행 상태바 ---------- */
function setProgress(mode) {
  const el = document.getElementById('progress');
  if (!mode || !state.student) { el.hidden = true; return; }
  el.hidden = false;
  if (mode === 'journey') {
    const done = MISSIONS.filter(m => state.results[m.id]).length + (state.treasure ? 1 : 0);
    el.className = 'progressbar journey';
    el.innerHTML = `<span class="pb-label">보물 여정 <b>${done} / 5</b></span>
      <ol class="pb-segs">${MISSIONS.map(m => `<li class="${state.results[m.id] ? 'done' : ''}" style="--c:${m.color};--cs:${m.deep}"><span data-s="${m.no}">${m.title}</span></li>`).join('')}<li class="treasure-seg ${state.treasure ? 'done' : ''}"><span data-s="보물">보물 상자</span></li></ol>`;
    return;
  }
  el.className = 'progressbar mission';
  el.style.setProperty('--c', mode.m.color);
  el.style.setProperty('--cs', mode.m.deep);
  el.innerHTML = `<span class="pb-label">${mode.m.title} <b id="pb-step"></b></span>
    <div class="pb-track" role="progressbar" aria-label="섬 진행률" aria-valuemin="0" aria-valuemax="100" id="pb-track"><div class="pb-fill" id="pb-fill"></div>${Array.from({ length: mode.total - 1 }, (_, i) => `<i style="left:${(i + 1) / mode.total * 100}%"></i>`).join('')}</div>
    <span class="pb-pct" id="pb-pct"></span>`;
  updateProgress(mode.at, mode.label);
}
function updateProgress(at, label) {
  if (!run) return;
  const total = run.m.rounds.length + 2, p = Math.max(0, Math.min(1, at / total));
  const fill = document.getElementById('pb-fill');
  if (!fill) return;
  fill.style.transform = `scaleX(${p})`;
  document.getElementById('pb-pct').textContent = Math.round(p * 100) + '%';
  document.getElementById('pb-track').setAttribute('aria-valuenow', Math.round(p * 100));
  if (label) document.getElementById('pb-step').textContent = label;
}
const missionProgress = (at, label) => ({ m: run.m, total: run.m.rounds.length + 2, at, label });

/* ---------- 1. 시작 ---------- */
function renderStart() {
  const s = state.student || {};
  const lv = s.level || 2;
  show(`
    <section class="landing-hero" id="lh">
      <div class="lh-copy">
        <h1>디지털 섬<br>탐험대</h1>
        <p>가짜뉴스, 개인정보, 피싱, AI. 네 섬에 숨은 보물지도 조각과 비밀번호 힌트를 게임으로 찾아내고, 보물 상자를 열어 보세요.</p>
        <a class="btn light big" href="#ticket">탑승권 받기</a>
      </div>
      <div class="lh-islands" aria-hidden="true">
        ${MISSIONS.map((m, i) => `<div class="lh-isl i${i}">${ART.island(m.id, m.color)}</div>`).join('')}
        <div class="lh-boat">${ART.mascot(84)}</div>
      </div>
      <a class="scroll-cue" href="#voyage" aria-label="아래로 내려서 뱃길 보기"><span>아래로 내려보세요</span><i aria-hidden="true"></i></a>
      <svg class="wave-edge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q75 0 150 30 T300 30 T450 30 T600 30 T750 30 T900 30 T1050 30 T1200 30 V60 H0 Z"/></svg>
    </section>

    <section class="voyage" id="voyage" aria-labelledby="voyage-title">
      <div class="voyage__pin">
        <div class="vg-head">
          <h2 id="voyage-title" class="sec-title">보물까지 가는 뱃길</h2>
          <p class="vg-readout" aria-live="off">찾은 지도 조각 <b class="vg-count">0</b> / 4</p>
        </div>
        <div class="vg-map">
          <svg class="vg-svg" viewBox="0 0 1000 560" role="img" aria-label="출발 섬에서 네 섬을 지나 보물섬까지 이어지는 뱃길">
            <path class="vg-ghost" d="${VOYAGE.legs.join(' ')}"/>
            ${VOYAGE.legs.map(d => `<path class="vg-leg" pathLength="1" d="${d}"/>`).join('')}
            <g class="vg-rider"><path d="M-16 0 h32 l-6 9 h-20 z" fill="#c7772f" stroke="#1f1b4d" stroke-width="2.5" stroke-linejoin="round"/><path d="M-1 -2 v-22 l15 18 z" fill="#fff" stroke="#1f1b4d" stroke-width="2.5" stroke-linejoin="round"/></g>
          </svg>
          ${VOYAGE.stops.map((pt, i) => `<div class="vg-isl ${i === 0 ? 'on' : ''}" style="left:${pt[0] / 10}%;top:${pt[1] / 5.6}%">${ART.island(i === 0 ? 'start' : i === 5 ? 'goal' : MISSIONS[i - 1].id, i === 0 ? '#7bd389' : i === 5 ? '#ffd23f' : MISSIONS[i - 1].color)}</div>`).join('')}
          <div class="vg-x" style="left:${VOYAGE.stops[5][0] / 10}%;top:${VOYAGE.stops[5][1] / 5.6}%" aria-hidden="true">X</div>
        </div>
        <div class="vg-step" aria-live="polite"><h3 class="vg-title"></h3><p class="vg-body"></p><ul class="game-tags vg-tags"></ul></div>
        <ol class="vg-bars" aria-hidden="true">${VOYAGE.legs.map(() => '<li></li>').join('')}</ol>
      </div>
    </section>

    <section class="how reveal">
      <h2 class="sec-title">한 섬은 이렇게 진행돼요</h2>
      <ol class="how-steps">
        <li><b>비법 카드</b><span>카드를 뒤집으며 핵심 개념을 먼저 익혀요.</span></li>
        <li><b>게임 라운드</b><span>타이밍, 퍼즐, 채팅 게임 4판에 도전해요.</span></li>
        <li><b>생각 정리</b><span>배운 것을 내 생활과 연결해 글로 써요.</span></li>
        <li><b>지도 조각과 힌트</b><span>섬을 마치면 보물지도 조각과 비밀번호 힌트 한 단어를 얻어요.</span></li>
      </ol>
    </section>

    <section class="ticket-wrap" id="ticket">
      <form id="startForm" class="ticket">
        <div class="tk-main">
          <h2>탑승권 발급</h2>
          <p class="hint">디지털 섬행 배에 오를 탐험대원 정보를 적어 주세요.</p>
          <div class="grid2">
            <label>학교<input name="school" required maxlength="30" value="${esc(s.school)}" placeholder="예: 가상중학교"></label>
            <label>이름<input name="name" required maxlength="20" value="${esc(s.name)}" placeholder="이수증에 표시돼요"></label>
          </div>
          <div class="grid3">
            <label>학년<input name="grade" required type="number" min="1" max="6" value="${esc(s.grade)}"></label>
            <label>반<input name="cls" required type="number" min="1" max="30" value="${esc(s.cls)}"></label>
            <label>번호<input name="num" required type="number" min="1" max="60" value="${esc(s.num)}"></label>
          </div>
          <fieldset class="levels"><legend>학교급</legend>
            ${[1, 2, 3].map(l => `
              <label class="level"><input type="radio" name="level" value="${l}" ${lv === l ? 'checked' : ''}>
                <b>${LEVELS[l]}</b><span>${SCHOOL_LEVELS[l].desc}</span></label>`).join('')}
          </fieldset>
          <p class="hint">입력한 정보는 학습 결과 확인과 이수증 발급에만 사용돼요.${online() ? '' : ' 지금은 체험 모드라 결과가 서버로 전송되지 않아요.'}</p>
        </div>
        <div class="tk-stub">
          <div class="tk-perf" aria-hidden="true"></div>
          <span class="tk-label">탑승객</span><b id="tk-name">${esc(s.name) || '이름'}</b>
          <span class="tk-label">출발</span><b id="tk-from">${esc(s.school) || '우리 학교'}</b>
          <span class="tk-label">도착</span><b>디지털 섬 4곳</b>
          <span class="tk-label">과정</span><b id="tk-lv">${LEVELS[lv]}</b>
          <div class="barcode" aria-hidden="true"></div>
          <button class="btn primary big" type="submit">탑승하기</button>
        </div>
      </form>
    </section>`, { footer: true, back: state.student ? renderMap : null, progress: state.student ? 'journey' : null });
  Sea.mount(document.getElementById('lh'), { deep: '#1d7fcf', shallow: '#7fdcf8' });
  const form = document.getElementById('startForm');
  const sync = () => {
    document.getElementById('tk-name').textContent = form.name.value.trim() || '이름';
    document.getElementById('tk-from').textContent = form.school.value.trim() || '우리 학교';
    document.getElementById('tk-lv').textContent = LEVELS[form.level.value];
  };
  form.oninput = sync;
  app.querySelector('.lh-copy a').onclick = e => { e.preventDefault(); document.getElementById('ticket').scrollIntoView({ behavior: 'smooth' }); form.school.focus({ preventScroll: true }); };
  revealOnScroll();
  parallax(document.getElementById('lh'));
  timeline(app.querySelector('.how'));
  voyage(document.getElementById('voyage'));
  form.onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const next = { school: f.school.trim(), name: f.name.trim(), grade: f.grade, cls: f.cls, num: f.num, level: Number(f.level) };
    if (state.student && (studentKey(state.student) !== studentKey(next) || state.student.level !== next.level)) {
      state.results = {}; state.cert = null;
    }
    state.student = next;
    applySchoolLevel(next.level); setSpell();
    save();
    renderMap();
  };
}

const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealOnScroll() {
  const els = app.querySelectorAll('.reveal');
  if (reduceMotion() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2 });
  els.forEach(e => io.observe(e));
}

/* 06 타임라인 확장: 내릴수록 단계 사이 선이 이어지고, 선이 닿은 단계가 켜짐 */
function timeline(sec) {
  const steps = [...sec.querySelectorAll('.how-steps li')];
  if (reduceMotion()) { sec.style.setProperty('--tl', 1); steps.forEach(li => li.classList.add('lit')); return; }
  let raf = 0;
  const draw = () => {
    raf = 0;
    if (!sec.isConnected) return window.removeEventListener('scroll', onScroll);
    const r = sec.getBoundingClientRect(), vh = innerHeight;
    const p = clamp01((vh * 0.85 - r.top) / (r.height + vh * 0.25));
    sec.style.setProperty('--tl', p.toFixed(3));
    steps.forEach((li, i) => li.classList.toggle('lit', p >= i / steps.length + 0.02));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
  window.addEventListener('scroll', onScroll, { passive: true });
  draw();
}

/* 03 맨 위로 버튼: 화면 두 장 넘게 내려가면 나타남 */
(() => {
  const b = document.createElement('button');
  b.className = 'to-top no-print'; b.type = 'button'; b.setAttribute('aria-label', '맨 위로 가기');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>맨 위로</span>';
  b.onclick = () => window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  document.body.appendChild(b);
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; b.classList.toggle('show', scrollY > innerHeight * 1.6); }); }, { passive: true });
})();

function parallax(hero) {
  if (reduceMotion()) return;
  const onScroll = () => {
    if (!hero.isConnected) return window.removeEventListener('scroll', onScroll);
    hero.style.setProperty('--sy', Math.min(window.scrollY, 500));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}


/* ---------- 스크롤 엔진 (Scrolltide AI Studio 방식: rAF 하나, 섹션마다 진행률을 읽어 스타일을 씀) ---------- */
const clamp01 = v => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp01((v - a) / (b - a));
const easeOutCubic = t => 1 - (1 - t) ** 3;
const Scroll = (() => {
  const subs = new Set();
  let raf = 0;
  const loop = () => { subs.forEach(fn => fn()); raf = subs.size ? requestAnimationFrame(loop) : 0; };
  return {
    // 고정된(sticky) 무대가 화면에 있는 동안, 진행률이 바뀔 때만 render(p) 실행
    drive(section, render) {
      let last = -1;
      const fn = () => {
        if (!section.isConnected) { subs.delete(fn); return; }
        const r = section.getBoundingClientRect(), vh = innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        const p = clamp01(-r.top / Math.max(1, r.height - vh));
        if (Math.abs(p - last) < 0.00005) return;
        last = p;
        render(p);
      };
      subs.add(fn);
      if (!raf) raf = requestAnimationFrame(loop);
    },
  };
})();

// 0.06 ~ 0.92 구간에서 뱃길 다섯 구간이 차례로 그려짐 (출발, 섬 4개, 보물섬)
const VOYAGE = {
  stops: [[80, 455], [245, 170], [445, 405], [640, 150], [815, 395], [925, 150]],
  window: [0.06, 0.92],
};
VOYAGE.legs = VOYAGE.stops.slice(1).map((p, i) => {
  const q = VOYAGE.stops[i], dx = (p[0] - q[0]) * 0.55;
  return `M${q[0]} ${q[1]} C${q[0] + dx} ${q[1]} ${p[0] - dx} ${p[1]} ${p[0]} ${p[1]}`;
});

function voyage(stage) {
  if (!stage) return;
  const legs = [...stage.querySelectorAll('.vg-leg')], isl = [...stage.querySelectorAll('.vg-isl')];
  const rider = stage.querySelector('.vg-rider'), count = stage.querySelector('.vg-count');
  const bars = [...stage.querySelectorAll('.vg-bars li')], x = stage.querySelector('.vg-x');
  const title = stage.querySelector('.vg-title'), body = stage.querySelector('.vg-body'), tags = stage.querySelector('.vg-tags');
  const STEPS = [
    ...MISSIONS.map(m => ({ t: `${m.no} ${m.title}`, b: m.subtitle + '. 이 섬에서 보물지도 조각과 비밀번호 힌트 한 단어를 찾아요.', g: m.rounds.map(r => r.title) })),
    { t: '보물섬', b: '지도 조각 4장을 맞추면 X 표시가 나타나요. 힌트 단어로 비밀 주문을 완성하면 보물 상자가 열려요.', g: ['보물지도 맞추기', '비밀 주문', '보물 증서'] },
  ];
  let current = -1;
  Scroll.drive(stage, p => {
    const u = range(p, ...VOYAGE.window) * legs.length;
    const active = Math.min(legs.length - 1, Math.max(0, Math.floor(u)));
    let reached = 0;
    legs.forEach((path, i) => {
      const k = easeOutCubic(clamp01(u - i));
      path.style.strokeDashoffset = String(1 - k);
      if (i === active) {
        const pt = path.getPointAtLength(path.getTotalLength() * k);
        rider.setAttribute('transform', `translate(${pt.x} ${pt.y - 6})`);
      }
      const on = k > 0.97;
      isl[i + 1].classList.toggle('on', on);
      bars[i].classList.toggle('on', i <= active);
      if (on && i < 4) reached++;
    });
    count.textContent = reached;
    x.classList.toggle('on', u >= legs.length - 0.03);
    if (active !== current) {
      current = active;
      const st = STEPS[active];
      title.textContent = st.t;
      body.textContent = st.b;
      tags.innerHTML = st.g.map(g => `<li>${g}</li>`).join('');
    }
  });
}

/* ---------- 2. 탐험 지도 ---------- */
const STATIONS = [{ x: 75, y: 360 }, { x: 235, y: 150 }, { x: 420, y: 330 }, { x: 610, y: 140 }, { x: 790, y: 330 }, { x: 910, y: 150 }];
const ROUTE = STATIONS.map((p, i) => { if (!i) return `M${p.x} ${p.y}`; const q = STATIONS[i - 1], d = (p.x - q.x) / 2; return `C${q.x + d} ${q.y} ${p.x - d} ${p.y} ${p.x} ${p.y}`; }).join(' ');
const starsOf = r => (r.score / r.total >= 0.9 ? 3 : r.score / r.total >= 0.6 ? 2 : 1);
const starHtml = n => `<span class="stars">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;

function renderMap() {
  const done = MISSIONS.filter(m => state.results[m.id]).length;
  const stars = MISSIONS.reduce((a, m) => a + (state.results[m.id] ? starsOf(state.results[m.id]) : 0), 0);
  const msg = done === 0 ? `안녕, ${esc(state.student.name)}! 나는 안내자 디리야. 4개의 섬을 원하는 순서로 탐험해 봐!`
    : done < 4 ? `보물지도 조각 ${done}개 발견! 남은 조각도 찾아보자!` : state.treasure ? '보물을 찾았어! 보물 증서를 챙겨 가자!' : '지도 조각을 모두 모았어! 보물섬에서 상자를 열어 보자!';
  const tokenAt = STATIONS[done === 4 ? 5 : done];
  show(`
    <section class="hub-top">
      <div class="guide">${ART.mascot(72)}<div class="speech">${msg}</div></div>
      <div class="stats"><div><b>${done}</b>/4<span>찾은 지도 조각</span></div><div><b>${stars}</b>/12<span>모은 별</span></div></div>
    </section>
    <section class="worldmap">
      <svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
        <path d="${ROUTE}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 16" stroke-linecap="round" opacity=".9"/>
      </svg>
      <div class="station start" style="left:7.5%;top:${360 / 4.6}%">${ART.island('start', '#7bd389')}<div class="plate">출발</div></div>
      ${MISSIONS.map((m, i) => {
        const s = STATIONS[i + 1], r = state.results[m.id];
        return `<button class="station ${r ? 'done' : ''}" style="left:${s.x / 10}%;top:${s.y / 4.6}%;--c:${m.color};--cs:${m.deep}" data-go="${m.id}" aria-label="${m.title} 시작">
          ${ART.island(m.id, m.color)}<div class="plate"><b>${m.title}</b>${r ? starHtml(starsOf(r)) : ''}</div></button>`;
      }).join('')}
      <button class="station goal ${allDone() ? 'open' : ''}" style="left:91%;top:${150 / 4.6}%" data-act="treasure" ${allDone() ? '' : 'disabled'} aria-label="보물섬">${ART.island('goal', '#ffd23f')}<div class="plate">${allDone() ? (state.treasure ? '보물 증서' : '보물 상자 열기') : '보물섬'}</div></button>
      <div class="token" style="left:${tokenAt.x / 10}%;top:${tokenAt.y / 4.6}%">${ART.mascot(48)}</div>
    </section>
    ${allDone() ? `
      <section class="complete-banner">
        <div><h2>${state.treasure ? '보물을 찾았어요!' : '보물지도 완성!'}</h2><p>${state.treasure ? '보물 상자 속 보물 증서(이수증)를 받아 가세요.' : '지도 조각 4개와 비밀번호 힌트 4개가 모였어요.'}</p></div>
        <button class="btn light big" data-act="treasure">${state.treasure ? '보물 증서 받기' : '보물 찾으러 가기'}</button>
      </section>` : ''}
    <section class="missions">
      ${MISSIONS.map(m => {
        const r = state.results[m.id];
        return `
        <article class="mission-card ${r ? 'done' : ''}" style="--c:${m.color};--cs:${m.deep}">
          <div class="mc-no">${m.no}</div>
          <h3>${m.title}</h3>
          <p>${m.subtitle}<br><small>${m.rounds.map(x => x.title).join(' / ')}</small></p>
          <div class="mc-foot">
            ${r ? `<span class="badge">${m.badge} ${starHtml(starsOf(r))}</span>` : '<span class="badge todo">미완료</span>'}
            <button class="btn ${r ? 'ghost' : 'primary'}" data-go="${m.id}">${r ? '다시 하기' : '출발'}</button>
          </div>
        </article>`;
      }).join('')}
    </section>
    <section class="collection">
      <h2>보물지도 조각</h2>
      <p class="hint">섬마다 지도 조각 한 장과 비밀번호 힌트 한 단어가 숨어 있어요. 4조각을 모으면 보물 위치가 드러나요.</p>
      <div class="col-grid">${MISSIONS.map(m => state.results[m.id]
        ? `<div class="col-cell"><button class="col-slot open" data-art="${m.id}" style="--c:${m.color};--cs:${m.deep}"><img src="assets/cards/${m.id}.webp" alt="${m.title} 보물지도 조각" loading="lazy"></button><p class="col-clue">힌트: <b>${m.clue.word}</b></p></div>`
        : `<div class="col-slot locked" style="--c:${m.color};--cs:${m.deep}"><span>No. ${m.no}</span><b>?</b><em>${m.title}</em></div>`).join('')}</div>
    </section>
    <section class="bonus">
      <div><h3>해커봇과 복습 보드게임 대결</h3><p>주사위를 굴리고 OX 카드를 맞히며 먼저 도착하세요. 언제든 할 수 있어요.</p></div>
      <button class="btn big" data-act="board">보드게임 하기</button>
    </section>
    <div class="foot-actions">
      <button class="btn ghost small" data-act="edit">학습자 정보 수정</button>
      <button class="btn ghost small" data-act="reset">처음부터 다시</button>
    </div>`, { footer: true, progress: 'journey' });
  Sea.mount(app.querySelector('.worldmap'));
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => startMission(b.dataset.go));
  app.querySelectorAll('[data-act="treasure"]').forEach(b => b.onclick = () => state.treasure ? renderCert() : renderTreasure());
  app.querySelectorAll('[data-art]').forEach(b => b.onclick = () => openArt(b.dataset.art));
  app.querySelector('[data-act="board"]').onclick = () => { app.innerHTML = ''; window.scrollTo(0, 0); const stop = BOARD.render(app); setBack(() => { stop(); renderMap(); }); setProgress('journey'); document.getElementById('site-footer').hidden = true; };
  app.querySelector('[data-act="edit"]').onclick = renderStart;
  app.querySelector('[data-act="reset"]').onclick = () => {
    if (!confirm('모든 진행 기록을 지우고 처음부터 시작할까요?')) return;
    state = { student: null, results: {}, cert: null, pending: [] };
    save();
    renderStart();
  };
}

/* ---------- 3. 미션 진행 ---------- */
function makeCtx(onDone) {
  const timers = [], intervals = [], listeners = [];
  return {
    level: state.student.level,
    timeout(fn, ms) { timers.push(setTimeout(fn, ms)); },
    interval(fn, ms) { intervals.push(setInterval(fn, ms)); },
    clearTimers() { intervals.splice(0).forEach(clearInterval); },
    listen(t, type, fn) { t.addEventListener(type, fn); listeners.push([t, type, fn]); },
    cleanup() { timers.splice(0).forEach(clearTimeout); intervals.splice(0).forEach(clearInterval); listeners.splice(0).forEach(([t, ty, f]) => t.removeEventListener(ty, f)); },
    progress: f => updateProgress(run.ri + 1 + Math.max(0, Math.min(1, f))),
    done: onDone,
  };
}

function startMission(id) {
  const m = MISSIONS.find(x => x.id === id);
  run = { m, ri: 0, results: [], startedAt: Date.now(), reflection: '', feedback: '', ctx: null };
  renderBriefing();
}

function leaveRun() { run?.ctx?.cleanup(); }

function missionHead(active) {
  const steps = ['브리핑', ...run.m.rounds.map((_, i) => `R${i + 1}`), '생각 정리'];
  return `
    <div class="mission-head" style="--c:${run.m.color};--cs:${run.m.deep}">
      <div class="mh-title"><span>${run.m.no}</span>${run.m.title}</div>
      ${active > 0 ? '<button class="btn small ghost" data-act="cards">비법 카드 보기</button>' : ''}
      <ol class="steps">${steps.map((s, i) => `<li class="${i === active ? 'on' : i < active ? 'past' : ''}">${s}</li>`).join('')}</ol>
    </div>`;
}

function bindBack() {
  const b = app.querySelector('[data-act="cards"]');
  if (b) b.onclick = showCards;
}

function showCards() {
  const m = run.m, o = document.createElement('div');
  o.className = 'lightbox cards-box';
  o.innerHTML = `<div class="cards-sheet" role="dialog" aria-label="비법 카드" style="--c:${m.color};--cs:${m.deep}">
    <div class="cs-head"><h2>${m.title} 비법 카드</h2><button class="btn small" id="cs-close">닫기</button></div>
    ${m.cards.map((c, i) => `<article><b>${i + 1}. ${c.t}</b><p>${c.b}</p></article>`).join('')}</div>`;
  const close = () => o.remove();
  o.onclick = e => { if (e.target === o) close(); };
  document.body.appendChild(o);
  o.querySelector('#cs-close').onclick = close;
  o.querySelector('#cs-close').focus();
}

function renderBriefing() {
  const m = run.m;
  const flipped = new Set();
  show(`
    ${missionHead(0)}
    <section class="briefing" style="--c:${m.color};--cs:${m.deep}">
      <div class="guide">${ART.mascot(72)}<div class="speech">${m.intro}</div></div>
      <h3 class="center">비법 카드를 눌러 모두 뒤집어 보세요</h3>
      <div class="flip-grid">${m.cards.map((c, i) => `
        <button class="flip" data-i="${i}"><div class="flip-in">
          <div class="face front"><span>비법 ${i + 1}</span><b>${c.t}</b><em>눌러서 뒤집기</em></div>
          <div class="face back"><b>${c.t}</b><p>${c.b}</p></div>
        </div></button>`).join('')}</div>
      <div class="round-list">${m.rounds.map((r, i) => `<div><span>${i + 1}</span>${r.title}</div>`).join('')}</div>
    </section>
    ${aiOn() ? `
      <section class="panel tutor">
        <h3>AI 튜터에게 질문하기</h3>
        <p class="hint">이 주제에서 궁금한 점을 물어보세요. AI 답변도 틀릴 수 있으니 확인하는 습관을 가져요.</p>
        <div class="tutor-row"><input id="tutorQ" maxlength="300" aria-label="AI 튜터에게 할 질문" placeholder="예: 단축 URL은 왜 위험해요?"><button class="btn" id="tutorBtn">질문</button></div>
        <div id="tutorA" class="ai-box" hidden></div>
      </section>` : ''}
    <div class="actions center"><button class="btn primary big" id="go" disabled>비법 카드를 모두 뒤집으면 시작할 수 있어요</button></div>`, { back: leaveMission, progress: missionProgress(0, '브리핑') });
  bindBack();
  const go = document.getElementById('go');
  app.querySelectorAll('.flip').forEach(f => f.onclick = () => {
    f.classList.toggle('on');
    flipped.add(f.dataset.i);
    SFX.tick();
    if (flipped.size === m.cards.length && go.disabled) { go.disabled = false; go.textContent = '첫 라운드 시작'; SFX.good(); }
  });
  go.onclick = () => renderRound();
  if (aiOn()) {
    const btn = document.getElementById('tutorBtn'), inp = document.getElementById('tutorQ'), out = document.getElementById('tutorA');
    const ask = async () => {
      const text = inp.value.trim();
      if (!text) return;
      btn.disabled = true; out.hidden = false; out.innerHTML = '<span class="loading">AI가 답변을 준비하고 있어요...</span>';
      try {
        const j = await api('ai', { mode: 'tutor', mission: m.id, level: LEVELS[state.student.level], text, key: studentKey(state.student) });
        out.innerHTML = `<p class="ai-q">Q. ${esc(text)}</p>${nl2br(j.text)}`;
      } catch (e) {
        out.innerHTML = `<span class="err">${esc(e.message)}</span>`;
      }
      btn.disabled = false;
    };
    btn.onclick = ask;
    inp.onkeydown = e => { if (e.key === 'Enter') ask(); };
  }
}

function renderRound() {
  const m = run.m, r = m.rounds[run.ri], last = run.ri + 1 === m.rounds.length;
  leaveRun();
  show(`
    ${missionHead(run.ri + 1)}
    <section class="panel round" style="--c:${m.color};--cs:${m.deep}">
      <div class="round-top"><h2>${r.title}</h2></div>
      <div class="guide small">${ART.mascot(44)}<div class="speech">${r.intro}</div></div>
      ${r.glossary ? `<details class="glossary" open><summary>용어 풀이</summary><dl>${r.glossary.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></details>` : ''}
      <div class="game" id="game"></div>
      <div id="round-res"></div>
    </section>`, { back: leaveMission, progress: missionProgress(run.ri + 1, `라운드 ${run.ri + 1} / ${m.rounds.length}`) });
  bindBack();
  splash(r, run.ri + 1, m.rounds.length, m.color);
  const game = document.getElementById('game');
  run.ctx = makeCtx((res, outro) => {
    run.ctx.clearTimers();
    run.results.push({ ...res, round: run.ri });
    updateProgress(run.ri + 2);
    const st = res.score / res.max >= 0.9 ? 3 : res.score / res.max >= 0.6 ? 2 : 1;
    const gain = Math.round((res.score / res.max) * 50) + (st === 3 ? 20 : 0);
    st === 3 ? SFX.win() : SFX.good();
    document.getElementById('round-res').innerHTML = `
      <div class="round-result">
        ${outro ? `<div class="guide small">${ART.mascot(40)}<div class="speech">${outro}</div></div>` : ''}
        <div class="rr-row"><span class="stars pop">${[1, 2, 3].map(k => `<i class="${k <= st ? 'on' : ''}" style="animation-delay:${k * 0.18}s"></i>`).join('')}</span><b>${res.score} / ${res.max}</b><span class="xp-gain">+${gain} XP</span><button class="btn primary big" id="nextRound">${last ? '생각 정리하러 가기' : `다음 라운드`}</button></div>
      </div>`;
    setTimeout(() => addXp(gain), 700);
    document.getElementById('nextRound').onclick = () => { run.ri++; last ? renderReflect() : renderRound(); };
    document.getElementById('round-res').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  GAMES[r.type](r, game, run.ctx);
}

function renderReflect() {
  const m = run.m;
  leaveRun();
  show(`
    ${missionHead(m.rounds.length + 1)}
    <section class="panel reflect" style="--c:${m.color};--cs:${m.deep}">
      <div class="guide small">${ART.mascot(44)}<div class="speech">마지막 단계! 오늘 배운 걸 내 생활에 연결해 보자.</div></div>
      <h3 id="ref-q">${m.reflect.q}</h3>
      <textarea id="ref" aria-labelledby="ref-q" maxlength="1000" placeholder="${minReflect()}자 이상 써 주세요.">${esc(run.reflection)}</textarea>
      <div class="ref-meta"><span id="cnt">0</span>자 / 최소 ${minReflect()}자</div>
      <div class="actions left">
        ${aiOn() ? '<button class="btn" id="aiFb" disabled>AI 피드백 받기</button>' : '<button class="btn" id="selfCheck" disabled>스스로 점검하기</button>'}
      </div>
      <div id="fbBox"></div>
      <div class="actions"><button class="btn primary big" id="finish" disabled>미션 완료</button></div>
    </section>`, { back: leaveMission, progress: missionProgress(m.rounds.length + 1, '생각 정리') });
  bindBack();

  const ta = document.getElementById('ref'), cnt = document.getElementById('cnt');
  const fin = document.getElementById('finish'), box = document.getElementById('fbBox');
  const helper = document.getElementById('aiFb') || document.getElementById('selfCheck');
  const upd = () => {
    run.reflection = ta.value;
    const len = ta.value.trim().length;
    cnt.textContent = len;
    fin.disabled = helper.disabled = len < minReflect();
  };
  ta.oninput = upd;
  upd();

  const checklist = () => `<div class="check-box"><b>스스로 점검해 보세요</b><ul>${m.reflect.checklist.map(c => `<li>${c}</li>`).join('')}</ul></div>`;
  if (run.feedback) box.innerHTML = `<div class="ai-box">${nl2br(run.feedback)}</div>`;

  helper.onclick = async () => {
    if (!aiOn()) { box.innerHTML = checklist(); return; }
    helper.disabled = true;
    box.innerHTML = '<div class="ai-box"><span class="loading">AI가 내 생각을 읽고 있어요...</span></div>';
    try {
      const j = await api('ai', { mode: 'feedback', mission: m.id, level: LEVELS[state.student.level], text: ta.value.trim(), key: studentKey(state.student) });
      run.feedback = j.text;
      box.innerHTML = `<div class="ai-box"><span class="chat-tag">AI 피드백</span>${nl2br(j.text)}<p class="hint">피드백을 참고해 내용을 고쳐 써도 좋아요.</p></div>`;
    } catch (e) {
      box.innerHTML = `<div class="ai-box"><span class="err">AI 피드백을 받지 못했어요: ${esc(e.message)}</span></div>` + checklist();
    }
    helper.disabled = false;
  };
  fin.onclick = finishMission;
}

async function finishMission() {
  const m = run.m;
  const score = run.results.reduce((a, r) => a + r.score, 0);
  const total = run.results.reduce((a, r) => a + r.max, 0);
  const s = state.student;
  const result = {
    score, total,
    wrong: run.results.flatMap(r => r.wrong.map(w => `${m.id}-R${r.round + 1}-${w}`)),
    seconds: Math.round((Date.now() - run.startedAt) / 1000),
    completedAt: new Date().toISOString(),
  };
  state.results[m.id] = result;
  if (online()) {
    state.pending.push({
      key: studentKey(s), school: s.school, grade: s.grade, cls: s.cls, num: s.num, name: s.name, level: LEVELS[s.level],
      mission: m.id, missionTitle: m.title, score, total, seconds: result.seconds, wrong: result.wrong.join(', '),
      reflection: run.reflection.trim(), feedback: run.feedback,
    });
  }
  save();
  renderClear(result);
  flushPending();
}

function openArt(id) {
  const m = MISSIONS.find(x => x.id === id);
  const o = document.createElement('div');
  o.className = 'lightbox';
  o.innerHTML = `<figure><img src="assets/cards/${id}.png" alt="${m.title} 보물지도 조각"><figcaption>No. ${m.no} ${m.title} | ${m.badge}<a href="assets/cards/${id}.png" download="보물지도조각_${m.title}.png">이미지 저장</a></figcaption></figure>`;
  o.onclick = e => { if (e.target.tagName !== 'A') o.remove(); };
  document.body.appendChild(o);
}

function renderClear(r) {
  const m = run.m;
  const remain = MISSIONS.filter(x => !state.results[x.id]).length;
  const st = starsOf(r);
  show(`
    <section class="panel clear" style="--c:${m.color};--cs:${m.deep}">
      <button class="art-card reveal-card" id="artCard" style="--c:${m.color};--cs:${m.deep}" aria-label="보물지도 조각 뒤집기">
        <div class="ac-in">
          <div class="ac-back"><span>군도 색인</span><b>No. ${m.no}</b><em>눌러서 지도 조각 확인</em></div>
          <img class="ac-front" src="assets/cards/${m.id}.webp" alt="${m.title} 보물지도 조각">
        </div>
      </button>
      <h1>보물지도 조각을 찾았어요!</h1>
      <div class="clue-card" style="--c:${m.color};--cs:${m.deep}"><span>비밀번호 힌트</span><p>${m.clue.hint.replace('____', `<b>${m.clue.word}</b>`)}</p><small>${m.badge} 배지도 함께 받았어요</small></div>
      ${starHtml(st)}
      <div class="score"><b>${r.score}</b> / ${r.total}점</div>
      <div class="round-scores">${run.results.map(x => `<div><span>${m.rounds[x.round].title}</span><b>${x.score}/${x.max}</b></div>`).join('')}</div>
      <p class="hint">${remain ? `남은 지도 조각 ${remain}개` : '지도 조각 4개를 모두 모았어요! 보물을 찾으러 가요.'}</p>
      <div class="actions center">
        <button class="btn ghost" id="again">이 미션 다시 하기</button>
        <button class="btn ghost" type="button" data-feedback>의견 보내기</button>
        <button class="btn primary big" id="toMap">${remain ? '지도로 돌아가기' : '보물 찾으러 가기'}</button>
      </div>
    </section>`, { back: toMap, progress: 'journey' });
  SFX.win();
  confetti();
  const card = document.getElementById('artCard');
  card.onclick = () => { card.classList.add('on'); SFX.good(); };
  setTimeout(() => card.classList.add('on'), 1400);
  document.getElementById('again').onclick = () => startMission(m.id);
  document.getElementById('toMap').onclick = remain ? renderMap : renderTreasure;
}



/* ---------- 5. 보물 찾기 ---------- */
// 2x2 보물지도 위 섬 중심과 X (조각 그림 800x1000 좌표)
const MAP_PTS = [[213, 213], [613, 213], [213, 713], [613, 713]];
const MAP_X = [404, 486];
const MAP_ROUTE = `M${MAP_PTS[0]} C 400 160, 480 200, ${MAP_PTS[1]} S 300 520, ${MAP_PTS[2]} S 560 800, ${MAP_PTS[3]} S 520 520, ${MAP_X}`;
let SPELL = [];
const setSpell = () => { SPELL = MISSIONS.slice().sort((a, b) => ['phishing', 'news', 'footprint', 'ai'].indexOf(a.id) - ['phishing', 'news', 'footprint', 'ai'].indexOf(b.id)); };
setSpell();

function renderTreasure() {
  if (!allDone()) return renderMap();
  const placed = [null, null, null, null];
  const tiles = shuffle(MISSIONS.map(m => m.clue.word));
  const X = MAP_X, route = MAP_ROUTE;
  // 퍼즐: slot i 에 놓인 조각 번호 order[i], 뒤집힘 flip[i]. 정답은 order[i] === i && !flip[i]
  let order, flip;
  do {
    order = shuffle([0, 1, 2, 3]);
    flip = order.map(() => Math.random() < 0.5);
  } while (order.filter((j, i) => j === i && !flip[i]).length > 1);
  let sel = -1, solved = false;
  const cell = j => `<img src="assets/cards/${MISSIONS[j].id}.webp" alt="" draggable="false">
    <svg class="tcut" viewBox="${(j % 2) * 400} ${Math.floor(j / 2) * 500} 400 500" aria-hidden="true"><path d="${route}"/></svg>`;
  show(`
    <section class="treasure">
      <h1 class="t-title">찾은 지도 조각 4장을 맞춰 보자</h1>
      <div class="tmap-wrap">
        <div>
          <p class="t-how">조각을 눌러 고르고 다른 조각을 누르면 <b>자리가 바뀌어요</b>. 고른 조각을 한 번 더 누르면 <b>거꾸로 뒤집혀요</b>. 빨간 점선이 끊기지 않게 이어 보세요.</p>
          <div class="tmap puzzle" id="tmap" role="group" aria-label="보물지도 퍼즐">
            ${order.map((j, i) => `<button type="button" class="tcell" data-slot="${i}"></button>`).join('')}
            <svg class="troute" viewBox="0 0 800 1000" aria-hidden="true">
              <path d="${route}" pathLength="1"/>
              <g class="tx" transform="translate(${X})"><path d="M-26 -26 L26 26 M26 -26 L-26 26"/></g>
            </svg>
            <div class="tfound" style="left:${X[0] / 8}%;top:${X[1] / 10}%" aria-hidden="true">${ART.chest()}</div>
          </div>
          <p class="t-count" id="tcount" role="status"></p>
        </div>
        <div class="tside">
          <div id="tlock" class="tlock" hidden>
            <h2>보물 상자의 비밀 주문</h2>
            <p class="hint">지도 조각과 함께 얻은 힌트 단어를 알맞은 빈칸에 넣으세요. 단어를 누르면 다음 빈칸으로 들어가요.</p>
            <ol class="spell">${SPELL.map((m, i) => `<li>${m.clue.hint.replace('____', `<button class="blank" data-i="${i}" aria-label="${i + 1}번째 빈칸"></button>`)}</li>`).join('')}</ol>
            <div class="chips" id="tiles">${tiles.map(w => `<button class="chip" data-w="${w}">${w}</button>`).join('')}</div>
            <div class="actions center"><button class="btn primary big" id="open" disabled>상자 열기</button></div>
            <p id="tmsg" class="hint center" role="status"></p>
          </div>
          <div class="chest-wrap" id="chest" hidden>${ART.chest()}</div>
        </div>
      </div>
      <div id="treward"></div>
    </section>`, { footer: true, back: toMap, progress: 'journey' });
  const lock = document.getElementById('tlock'), tmap = document.getElementById('tmap'), count = document.getElementById('tcount');
  const cells = [...tmap.querySelectorAll('.tcell')];
  const paint = () => {
    cells.forEach((c, i) => {
      const j = order[i];
      if (c.dataset.j !== String(j)) { c.innerHTML = cell(j); c.dataset.j = j; }
      c.classList.toggle('flipped', flip[i]);
      c.classList.toggle('sel', sel === i);
      c.classList.toggle('fit', j === i && !flip[i]);
      c.setAttribute('aria-label', `${MISSIONS[j].title} 조각${flip[i] ? ', 뒤집힘' : ''}${sel === i ? ', 선택됨' : ''}`);
    });
    const ok = order.filter((j, i) => j === i && !flip[i]).length;
    count.textContent = `제자리에 맞은 조각 ${ok} / 4`;
    if (ok === 4) win();
  };
  const win = () => {
    solved = true; sel = -1;
    tmap.classList.add('solved'); SFX.good();
    tmap.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    document.querySelector('.t-title').textContent = '지도가 이어졌다!';
    count.textContent = '뱃길이 모이는 곳을 봐!';
    setTimeout(() => { tmap.classList.add('drawn'); SFX.tick(); }, reduceMotion() ? 0 : 500);
    setTimeout(() => {
      tmap.classList.add('found'); SFX.win();
      const r = tmap.querySelector('.tfound').getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, { color: '#ffd23f', n: 18, text: '보물 발견!' });
      document.querySelector('.t-title').textContent = 'X 표시에서 보물 상자를 찾았어!';
    }, reduceMotion() ? 0 : 2000);
    setTimeout(() => {
      document.getElementById('chest').hidden = false; lock.hidden = false;
      count.textContent = '';
      lock.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    }, reduceMotion() ? 0 : 3200);
  };
  cells.forEach((c, i) => c.onclick = () => {
    if (solved) return;
    if (sel === i) { flip[i] = !flip[i]; SFX.tick(); }
    else if (sel < 0) { sel = i; SFX.tick(); paint(); return; }
    else {
      const a = sel;
      [order[a], order[i]] = [order[i], order[a]]; [flip[a], flip[i]] = [flip[i], flip[a]];
      const from = [cells[a].getBoundingClientRect(), cells[i].getBoundingClientRect()];
      sel = -1; paint();
      [[cells[i], from[0]], [cells[a], from[1]]].forEach(([el, f]) => {
        const t = el.getBoundingClientRect();
        if (!reduceMotion()) el.animate([{ transform: `translate(${f.left - t.left}px, ${f.top - t.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.34, 1.4, .64, 1)' });
      });
      SFX.tick(); return;
    }
    sel = -1; paint();
  });
  paint();

  const blanks = [...app.querySelectorAll('.blank')], open = document.getElementById('open');
  const sync = () => {
    blanks.forEach((b, i) => { b.textContent = placed[i] || ''; b.classList.toggle('filled', !!placed[i]); b.classList.remove('wrong'); });
    app.querySelectorAll('#tiles .chip').forEach(c => { c.disabled = placed.includes(c.dataset.w); });
    open.disabled = placed.includes(null);
  };
  app.querySelectorAll('#tiles .chip').forEach(c => c.onclick = () => {
    const k = placed.indexOf(null);
    if (k < 0) return;
    placed[k] = c.dataset.w; SFX.tick(); sync();
  });
  blanks.forEach((b, i) => b.onclick = () => { placed[i] = null; sync(); });
  open.onclick = () => {
    const wrong = SPELL.map((m, i) => placed[i] !== m.clue.word);
    const msg = document.getElementById('tmsg');
    if (wrong.some(Boolean)) {
      SFX.bad();
      blanks.forEach((b, i) => b.classList.toggle('wrong', wrong[i]));
      document.getElementById('chest').classList.remove('shake'); void document.getElementById('chest').offsetWidth;
      document.getElementById('chest').classList.add('shake');
      msg.textContent = `${wrong.filter(Boolean).length}칸이 맞지 않아요. 빨간 칸을 눌러 빼고, 문장의 뜻에 맞는 단어를 다시 넣어 보세요.`;
      return;
    }
    state.treasure = true; save();
    lock.hidden = true;
    document.getElementById('chest').classList.add('open');
    SFX.win(); confetti(140);
    document.querySelector('.t-title').textContent = '보물을 찾았어요!';
    document.getElementById('treward').innerHTML = `
      <div class="reward">
        <h2>보물: 디지털 리터러시 4가지 힘</h2>
        <p class="spell-done">"${SPELL.map(m => m.clue.hint.replace('____', m.clue.word)).join(', ')}"</p>
        <div class="powers">${SPELL.map(m => `<div style="--c:${m.color};--cs:${m.deep}"><b>${m.clue.word.replace(/고$|라$/, '')}는 힘</b><span>${m.title}</span></div>`).join('')}</div>
        <p class="hint">이 주문처럼 짧은 단어 여러 개를 이은 긴 문장은 기억하기 쉬우면서 맞히기 어려워요. 강한 비밀번호를 만드는 원리와 같아요. 단, 여기 나온 주문을 실제 비밀번호로 쓰지는 마세요!</p>
        <div class="actions center"><button class="btn light big" id="toCert">보물 증서(이수증) 받기</button></div>
      </div>`;
    document.getElementById('toCert').onclick = renderCert;
    document.getElementById('treward').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  sync();
}

/* ---------- 4. 이수증 ---------- */
function localCertNo() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `DL-${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function certPayload(extra) {
  const s = state.student;
  return {
    key: studentKey(s), school: s.school, grade: s.grade, cls: s.cls, num: s.num, name: s.name, level: LEVELS[s.level],
    results: MISSIONS.map(m => ({ id: m.id, title: m.title, score: state.results[m.id].score, total: state.results[m.id].total })),
    ...extra,
  };
}

async function renderCert() {
  if (!allDone()) return renderMap();
  show(`<section class="panel"><p class="loading">이수증을 준비하고 있어요...</p></section>`, { back: toMap, progress: 'journey' });

  if (!state.cert) state.cert = { no: localCertNo(), issuedAt: new Date().toISOString(), synced: false };
  let notice = '';
  if (online() && !state.cert.synced) {
    try {
      await flushPending();
      const j = await api('certificate', certPayload({ certNo: state.cert.no }));
      state.cert = { no: j.certNo, issuedAt: j.issuedAt || state.cert.issuedAt, synced: true };
    } catch (e) {
      notice = `<p class="err">이수 기록을 서버에 저장하지 못했어요 (${esc(e.message)}). 인터넷 연결을 확인하고 다시 열어 주세요.</p>`;
    }
  }
  save();

  const s = state.student, c = state.cert;
  const total = MISSIONS.reduce((a, m) => a + state.results[m.id].total, 0);
  const score = MISSIONS.reduce((a, m) => a + state.results[m.id].score, 0);
  show(`
    <div class="cert-actions no-print">
      <h1>보물 증서를 받았어요!</h1>
      ${notice}
    </div>
    <div class="cert-wrap">
      <article class="certificate" aria-label="보물 증서">
        <div class="ct-frame">
          <div class="ct-map" aria-hidden="true">
            ${MISSIONS.map(m => `<img src="assets/cards/${m.id}.webp" alt="">`).join('')}
            <svg viewBox="0 0 800 1000"><path class="ct-route" d="${MAP_ROUTE}"/><path class="ct-x" transform="translate(${MAP_X})" d="M-26 -26 L26 26 M26 -26 L-26 26"/></svg>
          </div>
          <div class="ct-body">
            <div class="ct-head"><span class="ct-brand">디지털 섬 탐험대</span><span class="ct-no">증서 번호 ${esc(c.no)}</span></div>
            <h2 class="ct-title">보물 증서</h2>
            <p class="ct-name">${esc(s.name)}</p>
            <p class="ct-belong">${esc(s.school)} ${esc(s.grade)}학년 ${esc(s.cls)}반 ${esc(s.num)}번 탐험대원</p>
            <p class="ct-text">위 탐험대원은 네 섬에서 보물지도 조각을 모두 찾고 비밀 주문을 완성하여, 디지털 세상에서 나를 지키는 네 가지 힘을 손에 넣었기에 이 증서를 드립니다.</p>
            <p class="ct-spell">${SPELL.map(m => `<span>${m.clue.hint.replace('____', `<b>${m.clue.word}</b>`)}</span>`).join(', ')}</p>
            <ul class="ct-powers">${SPELL.map(m => `<li style="--cs:${m.deep}"><b>${m.clue.word.replace(/고$|라$/, '')}는 힘</b><span>${m.title} ${state.results[m.id].score}/${state.results[m.id].total}</span></li>`).join('')}</ul>
            <div class="ct-foot">
              <div><span>${fmtDate(new Date(c.issuedAt))}</span><b>${esc(CONFIG.ISSUER)}</b><span>${LEVELS[s.level]} 과정 | 총점 ${score} / ${total}</span></div>
              <svg class="ct-seal" viewBox="0 0 120 120" aria-hidden="true">
                <defs><path id="sealpath" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0"/></defs>
                <circle cx="60" cy="60" r="56" fill="none" stroke="#d6284a" stroke-width="3"/>
                <circle cx="60" cy="60" r="33" fill="none" stroke="#d6284a" stroke-width="2"/>
                <text font-size="13" fill="#d6284a" font-weight="700"><textPath href="#sealpath" textLength="262" lengthAdjust="spacing">디지털 섬 탐험대 보물 인증</textPath></text>
                <path d="M47 47 L73 73 M73 47 L47 73" stroke="#d6284a" stroke-width="6" stroke-linecap="round"/>
              </svg>
            </div>
          </div>
        </div>
      </article>
    </div>
    <section class="panel no-print cert-tools">
      <div>
        <h3>PDF로 저장하거나 인쇄하기</h3>
        <p class="hint">인쇄 창에서 대상을 "PDF로 저장"으로 고르면 파일로 저장돼요. (총점 ${score}/${total})</p>
        <button class="btn primary" id="print">인쇄 / PDF 저장</button>
      </div>
      ${online() ? `
      <form id="mailForm">
        <h3>이메일로 받기</h3>
        <input type="email" name="email" aria-label="이수증 받을 이메일 주소" required maxlength="100" placeholder="받을 이메일 주소">
        <label class="consent"><input type="checkbox" name="agree" required> 이수증 발송을 위해 이메일 주소를 사용하는 데 동의합니다. (주소는 저장하지 않습니다)</label>
        <button class="btn" type="submit">이메일로 보내기</button>
        <p id="mailMsg" class="hint"></p>
      </form>` : ''}
    </section>`, { back: toMap, progress: 'journey' });
  const fitCert = () => {
    const wrap = app.querySelector('.cert-wrap'), cert = app.querySelector('.certificate');
    if (!wrap || !cert) return window.removeEventListener('resize', fitCert);
    cert.style.zoom = Math.min(1, wrap.clientWidth / 760);
  };
  fitCert();
  window.addEventListener('resize', fitCert);
  document.getElementById('print').onclick = () => window.print();

  const form = document.getElementById('mailForm');
  if (form) form.onsubmit = async e => {
    e.preventDefault();
    const btn = form.querySelector('button'), msg = document.getElementById('mailMsg');
    btn.disabled = true; msg.textContent = '보내는 중...';
    try {
      await api('certificate', certPayload({ certNo: c.no, email: form.email.value.trim() }));
      msg.textContent = '이메일을 보냈어요. 받은편지함(또는 스팸함)을 확인해 보세요.';
      msg.className = 'hint ok';
    } catch (err) {
      msg.textContent = '보내지 못했어요: ' + err.message;
      msg.className = 'err';
    }
    btn.disabled = false;
  };
}

/* ---------- 시작 ---------- */
document.getElementById('ft-islands').innerHTML = MISSIONS.map(m => `<li><button class="ft-link" data-go="${m.id}" style="--c:${m.color};--cs:${m.deep}">${m.title}</button></li>`).join('');
document.querySelector('.ft-mascot').innerHTML = ART.mascot(90);
document.getElementById('ft-islands').onclick = e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  if (state.student) startMission(b.dataset.go);
  else document.getElementById('ticket')?.scrollIntoView({ behavior: 'smooth' });
};
document.getElementById('home').onclick = e => { e.preventDefault(); leaveRun(); state.student ? renderMap() : renderStart(); };
const muteBtn = document.getElementById('mute');
const muteLabel = () => { muteBtn.textContent = SFX.muted ? '소리 꺼짐' : '소리 켜짐'; };
muteBtn.onclick = () => { SFX.toggle(); muteLabel(); };
muteLabel();
flushPending();
state.student ? renderMap() : renderStart();
