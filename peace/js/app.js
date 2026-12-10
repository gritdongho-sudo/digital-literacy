/* 다음 컷은 너야: 화면 흐름 */
const KEY = 'peace-v1';
const app = document.getElementById('app');
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
let state = load() || { student: null, results: {}, pending: [], cert: null };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 불가 기기 */ } };
const online = () => typeof CONFIG !== 'undefined' && !!CONFIG.APPS_SCRIPT_URL;
const studentKey = s => [s.school, s.grade, s.cls, s.num, s.name].join('|');
const L = () => SCHOOL_LEVELS[(state.student && state.student.level) || 2];
applySchoolLevel((state.student && state.student.level) || 2);
let run = null, timers = [];

async function api(action, data) {
  const res = await fetch(CONFIG.APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action, ...data }) });
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || '요청 실패');
  return j;
}
async function flush() {
  if (!online() || !state.pending.length) return;
  const rest = [];
  for (const p of state.pending) { try { await api('peace', p); } catch (e) { rest.push(p); } }
  state.pending = rest; save();
}

function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }
function show(html, { back = null, prog = null } = {}) {
  clearTimers();
  document.querySelectorAll('.fx-word').forEach(x => x.remove());
  app.innerHTML = html;
  const b = document.getElementById('nav-back');
  b.hidden = !back; b.onclick = back;
  const p = document.getElementById('prog');
  p.hidden = prog === null;
  if (prog !== null) { p.querySelector('i').style.transform = `scaleX(${prog})`; p.setAttribute('aria-valuenow', Math.round(prog * 100)); }
  header();
  window.scrollTo(0, 0);
  revealCuts(app);
  app.focus({ preventScroll: true });
}
function header() {
  const s = state.student, w = document.getElementById('who');
  w.textContent = s ? `${s.name} | ${L().name}` : '';
  const done = EPISODES.filter(e => state.results[e.id]).length;
  document.getElementById('badges').innerHTML = s ? EPISODES.map(e => `<i class="${state.results[e.id] ? 'on' : ''}" style="--c:${e.color}" title="${e.badge} 배지"></i>`).join('') + `<span class="sr-only">배지 ${done}개</span>` : '';
}

/* ---------------- 표지 ---------------- */
function renderCover() {
  const s = state.student || {};
  show(`
    <section class="cover">
      <div class="cover-art" aria-hidden="true">
        ${['taeo', 'jiu', 'haram', 'seoyeon', 'minjae'].map((id, i) => `<div class="cv cv${i}">${person(id, ['smirk', 'worried', 'brave', 'calm', 'happy'][i])}</div>`).join('')}
        <b class="sfx cv-sfx">두근</b>
      </div>
      <p class="kicker">학교폭력 예방 인터랙티브 웹툰</p>
      <h1 class="title">다음 컷은<br><em>너야</em></h1>
      <p class="lead">우리 반 이야기, 결말은 정해져 있지 않아요. 네가 고르는 대로 다음 컷이 그려져요.</p>
      <a class="scroll-down" href="#eps">연재 목록 보기</a>
    </section>

    <section class="eps-preview" id="eps">
      <h2 class="sec-title">총 4화 연재</h2>
      <ol class="ep-list">${EPISODES.map(e => `
        <li class="ep-card" style="--c:${e.color}">
          <div class="ep-thumb">${panel({ ...e.opening[0], h: 130 })}</div>
          <div class="ep-meta"><span class="ep-no">${e.no}화</span><b>${e.title}</b><small>${e.sub}</small>
          <span class="ep-games">${e.rounds.map(r => r.title).join(', ')}</span></div>
        </li>`).join('')}</ol>
    </section>

    <section class="join" id="join">
      <h2 class="sec-title">독자 등록</h2>
      <form id="reg" class="reg" novalidate>
        <label>학교<input name="school" required maxlength="30" value="${esc(s.school || '')}" placeholder="예: 가상중학교" autocomplete="organization"></label>
        <div class="reg-row">
          <label>학년<input name="grade" required inputmode="numeric" maxlength="1" value="${esc(s.grade || '')}"></label>
          <label>반<input name="cls" required inputmode="numeric" maxlength="2" value="${esc(s.cls || '')}"></label>
          <label>번호<input name="num" required inputmode="numeric" maxlength="2" value="${esc(s.num || '')}"></label>
        </div>
        <label>이름<input name="name" required maxlength="10" value="${esc(s.name || '')}" autocomplete="name"></label>
        <fieldset class="lv"><legend>학교급</legend>${[1, 2, 3].map(l => `<label><input type="radio" name="level" value="${l}" ${(s.level || 2) === l ? 'checked' : ''}><span><b>${SCHOOL_LEVELS[l].name}</b><small>${SCHOOL_LEVELS[l].desc}</small></span></label>`).join('')}</fieldset>
        <p class="note">이야기 속 인물과 학교는 모두 가상이에요. 결과는 선생님 기록으로 전달돼요.</p>
        <p class="err" id="regerr" role="alert"></p>
        <button class="btn primary big" type="submit">${state.student ? '이어서 보기' : '1화 보러 가기'}</button>
      </form>
    </section>`);
  document.getElementById('reg').onsubmit = e => {
    e.preventDefault();
    const f = e.target, v = Object.fromEntries(new FormData(f));
    const bad = ['school', 'grade', 'cls', 'num', 'name'].find(k => !String(v[k] || '').trim());
    if (bad) { document.getElementById('regerr').textContent = '빈칸을 모두 채워 주세요.'; f[bad].focus(); return; }
    const next = { school: v.school.trim(), grade: v.grade.trim(), cls: v.cls.trim(), num: v.num.trim(), name: v.name.trim(), level: Number(v.level) || 2 };
    if (state.student && (studentKey(state.student) !== studentKey(next) || state.student.level !== next.level)) { state.results = {}; state.cert = null; }
    state.student = next; applySchoolLevel(next.level); save();
    renderList();
  };
}

/* ---------------- 연재 목록 ---------------- */
function renderList() {
  if (!state.student) return renderCover();
  const done = EPISODES.filter(e => state.results[e.id]).length;
  show(`
    <section class="list">
      <h1 class="page-title">연재 목록</h1>
      <p class="lead small">아무 화부터 봐도 돼요. 4화를 모두 보면 <b>우리 반 평화 약속</b>이 열려요.</p>
      <ol class="ep-list big">${EPISODES.map(e => {
        const r = state.results[e.id];
        return `<li><button type="button" class="ep-card go" data-ep="${e.id}" style="--c:${e.color}">
          <div class="ep-thumb">${panel({ ...e.opening[0], h: 140 })}</div>
          <div class="ep-meta"><span class="ep-no">${e.no}화</span><b>${e.title}</b><small>${e.sub}</small>
            ${r ? `<span class="ep-done">다 봤어요 | 결말 ${r.ending || '-'} | 약속 단어 "${e.word}"</span>` : '<span class="ep-new">NEW</span>'}</div>
        </button></li>`;
      }).join('')}</ol>
      <button type="button" class="finale-card ${done === 4 ? 'open' : ''}" id="finale" ${done === 4 ? '' : 'disabled'}>
        <b>우리 반 평화 약속</b><span>${done === 4 ? '모은 약속 단어로 약속을 완성하고 용기 증서를 받아요' : `${done} / 4화 완료. 4화를 모두 보면 열려요`}</span>
      </button>
    </section>`, { back: renderCover, prog: done / 4 });
  app.querySelectorAll('.ep-card.go').forEach(b => b.onclick = () => startEpisode(b.dataset.ep));
  if (done === 4) document.getElementById('finale').onclick = renderFinale;
}

/* ---------------- 한 화 ---------------- */
function startEpisode(id) {
  const ep = EPISODES.find(e => e.id === id);
  run = { ep, ri: 0, scores: [], startedAt: Date.now(), ending: null, path: [] };
  show(`
    <section class="episode" style="--c:${ep.color}">
      <header class="ep-head"><span class="ep-no">${ep.no}화</span><h1>${ep.title}</h1><p>${ep.sub}</p></header>
      ${strip(ep.opening)}
      <h2 class="sec-title small">작가 노트</h2>
      <div class="notes">${ep.notes.map((n, i) => `<article class="note-card${n.t.startsWith('심화') ? ' deep' : ''}"><b>${esc(n.t)}</b><p>${esc(n.b)}</p></article>`).join('')}</div>
      <div class="actions center"><button type="button" class="btn primary big" id="go">첫 번째 게임 시작</button></div>
    </section>`, { back: confirmLeave, prog: 0 });
  document.getElementById('go').onclick = () => renderRound();
}
function confirmLeave() {
  if (!run || confirm('이번 화를 그만 보고 목록으로 갈까요? 이번 화 진행은 저장되지 않아요.')) { clearTimers(); run = null; renderList(); }
}

function renderRound() {
  const ep = run.ep, r = ep.rounds[run.ri];
  const base = run.ri / ep.rounds.length, span = 1 / ep.rounds.length;
  show(`
    <section class="episode" style="--c:${ep.color}">
      <div class="round-top"><span class="ep-no">${ep.no}화 | 게임 ${run.ri + 1} / ${ep.rounds.length}</span><h1>${esc(r.title)}</h1></div>
      <p class="intro">${esc(r.intro)}</p>
      <div class="game" id="game"></div>
    </section>`, { back: confirmLeave, prog: base });
  const ctx = {
    L: L(),
    timeout: (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; },
    interval: (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; },
    clear: clearTimers,
    progress: f => { const p = document.querySelector('#prog i'); if (p) p.style.transform = `scaleX(${base + span * Math.min(1, f)})`; },
    done: (score, max, wrong = [], line = '', extra = {}) => {
      clearTimers();
      run.scores.push({ type: r.type, title: r.title, score, max, wrong });
      if (extra.ending) { run.ending = extra.ending; run.path = extra.path; }
      roundResult(r, score, max, line);
    },
  };
  GAMES[r.type](r, document.getElementById('game'), ctx);
}

function roundResult(r, score, max, line) {
  const ep = run.ep, last = run.ri + 1 >= ep.rounds.length;
  const pct = max ? score / max : 1;
  const face = pct >= .8 ? 'happy' : pct >= .5 ? 'calm' : 'worried';
  show(`
    <section class="episode" style="--c:${ep.color}">
      <div class="result">
        <div class="result-face">${person('haram', face)}</div>
        <div class="bubble say big-b">${pct >= .8 ? '좋아, 잘 해냈어!' : pct >= .5 ? '반은 넘었어. 다음엔 더 잘할 수 있어!' : '어려웠지? 해설을 다시 보면 도움이 될 거야.'}</div>
        <p class="score"><b>${score}</b> / ${max}</p>
        ${line ? `<p class="line">${esc(line)}</p>` : ''}
      </div>
      <div class="actions center"><button type="button" class="btn primary big" id="nx">${last ? '이번 화 다짐 쓰기' : '다음 게임'}</button></div>
    </section>`, { back: confirmLeave, prog: (run.ri + 1) / ep.rounds.length });
  if (pct >= .8) SFX.win();
  document.getElementById('nx').onclick = () => { run.ri++; last ? renderPledge() : renderRound(); };
}

/* 위험 신호 낱말이 보이면 도움 안내를 띄움 (막지 않음) */
const HELP_WORDS = ['맞고', '맞았', '때려', '때리', '괴롭힘 당', '괴롭혀', '죽고', '죽을', '자살', '협박', '왕따', '따돌림 당', '무서워', '도와줘', '살기 싫', '돈 뺏'];
const needsHelp = t => HELP_WORDS.some(w => t.replace(/\s+/g, ' ').includes(w));

function renderPledge() {
  const ep = run.ep, min = L().minPledge;
  show(`
    <section class="episode" style="--c:${ep.color}">
      <div class="round-top"><span class="ep-no">${ep.no}화 마무리</span><h1>나의 다짐 한 줄</h1></div>
      <p class="intro">${ep.no}화를 보고, 내일 교실에서 실천할 다짐을 한 줄로 써요. (${min}자 이상)</p>
      <div class="pledge-box">
        <textarea id="pl" rows="3" maxlength="200" placeholder="예: 친구가 싫다고 하면 바로 멈출게."></textarea>
        <p class="note">이 글은 선생님이 보는 기록에 함께 남아요.</p>
        <div id="help"></div>
        <div class="actions center"><button type="button" class="btn primary big" id="plok" disabled>${ep.badge} 배지 받기</button></div>
      </div>
    </section>`, { back: confirmLeave, prog: 1 });
  const ta = document.getElementById('pl'), ok = document.getElementById('plok'), help = document.getElementById('help');
  ta.oninput = () => {
    ok.disabled = ta.value.trim().length < min;
    help.innerHTML = needsHelp(ta.value) ? helpCard() : '';
  };
  ok.onclick = () => finishEpisode(ta.value.trim());
}
const helpCard = () => `<div class="help-card" role="note"><b>혹시 지금 힘든 일이 있나요?</b><p>혼자 견디지 않아도 돼요. 담임 선생님이나 상담 선생님(Wee클래스), 보호자에게 이야기해요. 117 학교폭력 신고센터는 24시간 전화 <a href="tel:117">117</a>, 문자 <a href="sms:%230117">#0117</a>로 도와줘요. 지금 위험하면 <a href="tel:112">112</a>.</p></div>`;

function finishEpisode(pledge) {
  const ep = run.ep, s = state.student;
  const score = run.scores.reduce((a, x) => a + x.score, 0), max = run.scores.reduce((a, x) => a + x.max, 0);
  state.results[ep.id] = { score, max, ending: run.ending, pledge, at: Date.now(), seconds: Math.round((Date.now() - run.startedAt) / 1000) };
  if (online()) state.pending.push({
    key: studentKey(s), school: s.school, grade: s.grade, cls: s.cls, num: s.num, name: s.name, level: L().name,
    episode: `${ep.no}화 ${ep.title}`, score, total: max, seconds: state.results[ep.id].seconds, ending: run.ending || '',
    wrong: run.scores.flatMap(x => x.wrong).join(', '), pledge,
  });
  save(); flush();
  const done = EPISODES.filter(e => state.results[e.id]).length;
  show(`
    <section class="episode" style="--c:${ep.color}">
      <div class="badge-get">
        <div class="badge-big" style="--c:${ep.color}"><b>${ep.badge}</b><span>배지</span></div>
        <h1>${ep.no}화 완료!</h1>
        <p>약속 단어 <b class="word">${ep.word}</b>를 얻었어요.</p>
        <p class="small">${done} / 4화 완료${done === 4 ? '. 우리 반 평화 약속이 열렸어요!' : ''}</p>
      </div>
      <div class="actions center">
        <button type="button" class="btn ghost" data-feedback>의견 보내기</button>
        <button type="button" class="btn primary big" id="tolist">${done === 4 ? '평화 약속 완성하러 가기' : '연재 목록으로'}</button>
      </div>
    </section>`, { prog: 1 });
  SFX.win();
  run = null;
  document.getElementById('tolist').onclick = done === 4 ? renderFinale : renderList;
}

/* ---------------- 평화 약속 + 용기 증서 ---------------- */
function renderFinale() {
  const words = EPISODES.map(e => e.word), tiles = shuffle(words);
  const parts = PLEDGE.split(/\[(\d)\]/);
  show(`
    <section class="finale">
      <h1 class="page-title">우리 반 평화 약속</h1>
      <p class="lead small">4화에서 모은 약속 단어를 알맞은 빈칸에 넣어 약속을 완성해요. 단어를 누르면 다음 빈칸에 들어가요.</p>
      <p class="pledge-line">${parts.map((p, i) => i % 2 ? `<button type="button" class="blank" data-i="${p}" aria-label="${+p + 1}번째 빈칸"></button>` : esc(p)).join('')}</p>
      <div class="tiles" id="ftiles">${tiles.map(w => `<button type="button" class="tile" data-w="${w}">${w}</button>`).join('')}</div>
      <p class="g-hint" id="fmsg" role="status"></p>
      <div class="actions center"><button type="button" class="btn primary big" id="fok" disabled>약속 완성</button></div>
    </section>`, { back: renderList, prog: 1 });
  const blanks = [...app.querySelectorAll('.blank')], fill = {};
  const paint = () => {
    blanks.forEach(b => { b.textContent = fill[b.dataset.i] || ''; b.classList.toggle('filled', !!fill[b.dataset.i]); b.classList.remove('wrong'); });
    app.querySelectorAll('#ftiles .tile').forEach(t => t.disabled = Object.values(fill).includes(t.dataset.w));
    document.getElementById('fok').disabled = Object.keys(fill).length < 4;
  };
  app.querySelectorAll('#ftiles .tile').forEach(t => t.onclick = () => { const b = blanks.find(x => !fill[x.dataset.i]); if (!b) return; fill[b.dataset.i] = t.dataset.w; SFX.pop(); paint(); });
  blanks.forEach(b => b.onclick = () => { delete fill[b.dataset.i]; paint(); });
  document.getElementById('fok').onclick = () => {
    const wrongs = blanks.filter(b => fill[b.dataset.i] !== words[+b.dataset.i]);
    if (wrongs.length) { wrongs.forEach(b => { b.classList.add('wrong'); FX.shake(b); }); SFX.bad(); document.getElementById('fmsg').textContent = '빨간 칸을 다시 생각해 봐요. 각 화의 이야기를 떠올려 봐요.'; return; }
    SFX.win();
    state.cert = state.cert || { no: 'P-' + Date.now().toString(36).toUpperCase().slice(-6), at: Date.now() };
    save();
    renderCert();
  };
  paint();
}

function renderCert() {
  const s = state.student, c = state.cert;
  const d = new Date(c.at), date = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
  const text = PLEDGE.replace(/\[(\d)\]/g, (_, i) => `<u>${EPISODES[+i].word}</u>`);
  show(`
    <section class="cert-wrap">
      <article class="cert" id="cert">
        <div class="cert-top"><span>용기 증서</span><small>번호 ${c.no}</small></div>
        <div class="cert-cast" aria-hidden="true">${['jiu', 'haram', 'seoyeon', 'taeo'].map(id => person(id, 'happy')).join('')}</div>
        <h1>${esc(s.name)}</h1>
        <p class="cert-who">${esc(s.school)} ${esc(s.grade)}학년 ${esc(s.cls)}반 ${esc(s.num)}번 | ${L().name}</p>
        <p class="cert-body">위 학생은 학교폭력 예방 인터랙티브 웹툰 「다음 컷은 너야」 4화를 모두 보고, 친구를 지키는 용기 있는 선택을 연습했기에 이 증서를 드립니다.</p>
        <div class="cert-badges">${EPISODES.map(e => `<div style="--c:${e.color}"><b>${e.badge}</b><small>${e.no}화 결말 ${state.results[e.id] ? state.results[e.id].ending || '-' : '-'}</small></div>`).join('')}</div>
        <blockquote class="cert-pledge"><small>우리 반 평화 약속</small>${text}</blockquote>
        <p class="cert-date">${date}</p>
      </article>
      <div class="actions center no-print">
        <button type="button" class="btn primary big" id="print">인쇄하거나 PDF로 저장</button>
        <button type="button" class="btn ghost" id="tl">연재 목록</button>
      </div>
      <p class="note center no-print">인쇄 창에서 "PDF로 저장"을 고르면 파일로 받을 수 있어요.</p>
    </section>`, { back: renderList, prog: 1 });
  document.getElementById('print').onclick = () => window.print();
  document.getElementById('tl').onclick = renderList;
}

/* ---------------- 의견 보내기 (디지털 섬과 같은 시트 '의견' 탭) ---------------- */
function openFeedback() {
  let d = document.getElementById('fb');
  if (!d) { d = document.createElement('dialog'); d.id = 'fb'; d.className = 'fb'; document.body.appendChild(d); }
  const where = run ? `다음 컷은 너야 ${run.ep.no}화` : '다음 컷은 너야';
  d.innerHTML = `<form class="fb-form" novalidate><h2>의견 보내기</h2><p class="note">오류, 좋았던 점, 바라는 점을 알려 주세요. 만든 선생님께 바로 전달돼요.</p>
    <div class="fb-type">${['오류 신고', '좋았던 점', '개선 제안', '기타'].map((t, i) => `<label><input type="radio" name="type" value="${t}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
    <textarea name="text" rows="4" maxlength="1000" placeholder="내용을 써 주세요" aria-label="의견 내용"></textarea>
    <input name="contact" type="email" maxlength="100" placeholder="답장 받을 이메일 (선택)" aria-label="답장 받을 이메일">
    <p class="note">학생은 이름, 전화번호 같은 개인정보를 쓰지 마세요.</p><p id="fbm" class="note" role="status"></p>
    <div class="actions center"><button type="button" class="btn ghost" id="fbx">닫기</button><button class="btn primary" id="fbs">보내기</button></div></form>`;
  const f = d.querySelector('form'), m = d.querySelector('#fbm');
  d.querySelector('#fbx').onclick = () => d.close();
  f.onsubmit = async e => {
    e.preventDefault();
    const text = f.text.value.trim();
    if (text.length < 5) { m.textContent = '내용을 5자 이상 써 주세요.'; return; }
    const data = { type: f.type.value, text, contact: f.contact.value.trim(), where, level: state.student ? L().name : '', who: state.student ? `${state.student.school} ${state.student.grade}학년` : '', device: navigator.userAgent.slice(0, 160) };
    if (!online()) { location.href = `mailto:${CONFIG.FEEDBACK_EMAIL}?subject=${encodeURIComponent('[다음 컷은 너야 의견] ' + data.type)}&body=${encodeURIComponent(text)}`; return; }
    d.querySelector('#fbs').disabled = true; m.textContent = '보내는 중...';
    try { await api('feedback', data); m.textContent = '보냈어요! 고마워요.'; setTimeout(() => d.open && d.close(), 1300); }
    catch (err) { m.textContent = '보내지 못했어요. 잠시 뒤 다시 시도해 주세요.'; d.querySelector('#fbs').disabled = false; }
  };
  d.showModal();
}
document.addEventListener('click', e => { if (e.target.closest('[data-feedback]')) openFeedback(); });

document.getElementById('mute').onclick = e => { const on = SFX.toggle(); e.currentTarget.textContent = on ? '소리 켜짐' : '소리 꺼짐'; e.currentTarget.setAttribute('aria-pressed', String(!on)); };
document.getElementById('home').onclick = e => { e.preventDefault(); if (run && !confirm('이번 화 진행이 저장되지 않아요. 처음 화면으로 갈까요?')) return; run = null; renderCover(); };
flush();
state.student ? renderList() : renderCover();
