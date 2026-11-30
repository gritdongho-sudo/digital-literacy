const STORE_KEY = 'dl-progress-v1';
const LEVELS = { 1: '기초', 2: '표준', 3: '도전' };
const MIN_REFLECT = 20;
const app = document.getElementById('app');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl2br = s => esc(s).replace(/\n/g, '<br>');
const online = () => !!CONFIG.APPS_SCRIPT_URL;
const aiOn = () => online() && CONFIG.AI_ENABLED;
const fmtDate = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;

let state = load() || { student: null, results: {}, cert: null, pending: [] };
let run = null;

function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; } }
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* 저장소 사용 불가 환경 */ } }

function studentKey(s) { return [s.school, s.grade, s.cls, s.num, s.name].map(v => String(v).trim()).join('|'); }
const allDone = () => MISSIONS.every(m => state.results[m.id]);
const questionsFor = m => m.quiz.map((q, i) => ({ ...q, qid: `${m.id}-${i + 1}` })).filter(q => q.level <= state.student.level);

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

function header() {
  const s = state.student;
  document.getElementById('who').innerHTML = s
    ? `${esc(s.name)} <span>${esc(s.school)} ${esc(s.grade)}학년 ${esc(s.cls)}반 | ${LEVELS[s.level]}</span>`
    : '';
}

function show(html) {
  app.innerHTML = html;
  header();
  window.scrollTo(0, 0);
}

/* ---------- 1. 시작 ---------- */
function renderStart() {
  const s = state.student || {};
  show(`
    <section class="hero">
      <p class="eyebrow">스스로 배우는 체험형 학습</p>
      <h1>디지털 세상에서<br>나를 지키는 4가지 힘</h1>
      <p>가짜뉴스, 개인정보, 피싱, AI. 직접 체험하며 배우고, 4가지를 모두 마치면 이수증을 받을 수 있어요.</p>
    </section>
    <form id="startForm" class="panel form">
      <h2>학습자 정보</h2>
      <div class="grid2">
        <label>학교<input name="school" required maxlength="30" value="${esc(s.school)}" placeholder="예: 가상중학교"></label>
        <label>이름<input name="name" required maxlength="20" value="${esc(s.name)}" placeholder="이수증에 표시됩니다"></label>
      </div>
      <div class="grid3">
        <label>학년<input name="grade" required type="number" min="1" max="6" value="${esc(s.grade)}"></label>
        <label>반<input name="cls" required type="number" min="1" max="30" value="${esc(s.cls)}"></label>
        <label>번호<input name="num" required type="number" min="1" max="60" value="${esc(s.num)}"></label>
      </div>
      <h2>난이도</h2>
      <div class="levels">
        ${[1, 2, 3].map(l => `
          <label class="level"><input type="radio" name="level" value="${l}" ${(s.level || 2) === l ? 'checked' : ''}>
            <b>${LEVELS[l]}</b><span>${['미션별 4문제, 처음 배우는 친구', '미션별 6문제, 기본기 다지기', '미션별 8문제, 심화 사례까지'][l - 1]}</span></label>`).join('')}
      </div>
      <p class="hint">입력한 정보는 학습 결과 확인과 이수증 발급에만 사용됩니다.${online() ? '' : ' (현재 체험 모드: 결과가 서버로 전송되지 않습니다)'}</p>
      <button class="btn primary big" type="submit">시작하기</button>
    </form>`);
  document.getElementById('startForm').onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const next = { school: f.school.trim(), name: f.name.trim(), grade: f.grade, cls: f.cls, num: f.num, level: Number(f.level) };
    if (state.student && studentKey(state.student) !== studentKey(next)) {
      state.results = {}; state.cert = null;
    }
    state.student = next;
    save();
    renderMap();
  };
}

/* ---------- 2. 미션 맵 ---------- */
function renderMap() {
  const done = MISSIONS.filter(m => state.results[m.id]).length;
  show(`
    <section class="map-head">
      <div>
        <h1>체험 미션</h1>
        <p>원하는 순서로 4가지 미션을 모두 완료하세요.</p>
      </div>
      <div class="progress-ring"><b>${done}</b>/4</div>
    </section>
    <div class="bar"><div style="width:${done * 25}%"></div></div>
    ${allDone() ? `
      <section class="complete-banner">
        <div><h2>모든 체험 완료!</h2><p>4가지 디지털 리터러시 미션을 모두 마쳤어요.</p></div>
        <button class="btn light big" data-act="cert">이수증 받기</button>
      </section>` : ''}
    <section class="missions">
      ${MISSIONS.map(m => {
        const r = state.results[m.id];
        return `
        <article class="mission-card ${r ? 'done' : ''}" style="--c:${m.color}">
          <div class="mc-no">${m.no}</div>
          <h3>${m.title}</h3>
          <p>${m.subtitle}</p>
          <div class="mc-foot">
            ${r ? `<span class="badge">완료 ${r.score}/${r.total}</span>` : `<span class="badge todo">미완료</span>`}
            <button class="btn ${r ? 'ghost' : 'primary'}" data-go="${m.id}">${r ? '다시 하기' : '시작'}</button>
          </div>
        </article>`;
      }).join('')}
    </section>
    <div class="foot-actions">
      <button class="btn ghost small" data-act="edit">학습자 정보 수정</button>
      <button class="btn ghost small" data-act="reset">처음부터 다시</button>
    </div>`);
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => startMission(b.dataset.go));
  app.querySelector('[data-act="edit"]').onclick = renderStart;
  app.querySelector('[data-act="reset"]').onclick = () => {
    if (!confirm('모든 진행 기록을 지우고 처음부터 시작할까요?')) return;
    state = { student: null, results: {}, cert: null, pending: [] };
    save();
    renderStart();
  };
  const c = app.querySelector('[data-act="cert"]');
  if (c) c.onclick = renderCert;
}

/* ---------- 3. 미션 진행 ---------- */
function startMission(id) {
  const m = MISSIONS.find(x => x.id === id);
  run = { m, qs: questionsFor(m), qi: 0, results: [], startedAt: Date.now(), reflection: '', feedback: '' };
  renderLearn();
}

function missionHead(stepIdx) {
  const steps = ['배우기', '실습', '생각 정리'];
  return `
    <div class="mission-head" style="--c:${run.m.color}">
      <button class="link" data-act="back">미션 목록</button>
      <div class="mh-title"><span>${run.m.no}</span>${run.m.title}</div>
      <ol class="steps">${steps.map((s, i) => `<li class="${i === stepIdx ? 'on' : i < stepIdx ? 'past' : ''}">${s}</li>`).join('')}</ol>
    </div>`;
}

function bindBack() {
  app.querySelector('[data-act="back"]').onclick = () => {
    if (confirm('미션을 중단하고 목록으로 갈까요? 이 미션의 진행 내용은 저장되지 않습니다.')) renderMap();
  };
}

function renderLearn() {
  const m = run.m;
  show(`
    ${missionHead(0)}
    <section class="learn" style="--c:${m.color}">
      ${m.learn.map((c, i) => `<article class="learn-card"><span>${i + 1}</span><h3>${c.t}</h3><p>${c.b}</p></article>`).join('')}
    </section>
    ${aiOn() ? `
      <section class="panel tutor">
        <h3>AI 튜터에게 질문하기</h3>
        <p class="hint">이 주제에서 궁금한 점을 물어보세요. AI 답변도 틀릴 수 있으니 확인하는 습관을 가져요.</p>
        <div class="tutor-row">
          <input id="tutorQ" maxlength="300" placeholder="예: 단축 URL은 왜 위험해요?">
          <button class="btn" id="tutorBtn">질문</button>
        </div>
        <div id="tutorA" class="ai-box" hidden></div>
      </section>` : ''}
    <div class="actions"><button class="btn primary big" id="toQuiz">실습 시작 (${run.qs.length}문제)</button></div>`);
  bindBack();
  document.getElementById('toQuiz').onclick = renderQuestion;
  if (aiOn()) {
    const btn = document.getElementById('tutorBtn'), inp = document.getElementById('tutorQ'), out = document.getElementById('tutorA');
    const ask = async () => {
      const text = inp.value.trim();
      if (!text) return;
      btn.disabled = true; out.hidden = false; out.innerHTML = '<span class="loading">AI가 답변을 준비하고 있어요...</span>';
      try {
        const j = await api('ai', { mode: 'tutor', mission: m.id, text, key: studentKey(state.student) });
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

function renderQuestion() {
  const q = run.qs[run.qi];
  const n = run.qs.length;
  const typeHint = { choice: '하나를 고르세요', multi: '해당하는 것을 모두 고르세요', hotspot: '화면 속 해당 부분을 모두 눌러 선택하세요' }[q.type];
  show(`
    ${missionHead(1)}
    <section class="panel quiz" style="--c:${run.m.color}">
      <div class="q-top"><span>문제 ${run.qi + 1} / ${n}</span><span class="lv">${LEVELS[q.level]}</span></div>
      <div class="bar thin"><div style="width:${(run.qi / n) * 100}%"></div></div>
      ${q.scene ? `<div class="scene">${q.scene}</div>` : ''}
      <h3 class="q-text">${q.q}</h3>
      <p class="hint">${typeHint}</p>
      ${q.options ? `<div class="options ${q.type}">${q.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="mark"></span>${o}</button>`).join('')}</div>` : `<p class="found">선택한 부분: <b id="foundN">0</b>개</p>`}
      <div id="fb"></div>
      <div class="actions"><button class="btn primary" id="check" disabled>확인</button></div>
    </section>`);
  bindBack();

  const check = document.getElementById('check');
  const picks = new Set();
  const refresh = () => {
    check.disabled = picks.size === 0;
    const f = document.getElementById('foundN');
    if (f) f.textContent = picks.size;
  };

  if (q.type === 'hotspot') {
    app.querySelectorAll('.hs').forEach(h => h.onclick = () => {
      if (check.dataset.locked) return;
      const id = h.dataset.hs;
      picks.has(id) ? picks.delete(id) : picks.add(id);
      h.classList.toggle('on');
      refresh();
    });
  } else {
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (check.dataset.locked) return;
      const i = Number(b.dataset.i);
      if (q.type === 'choice') {
        picks.clear();
        app.querySelectorAll('.opt').forEach(x => x.classList.remove('on'));
      }
      picks.has(i) && q.type === 'multi' ? picks.delete(i) : picks.add(i);
      b.classList.toggle('on', picks.has(i));
      refresh();
    });
  }

  check.onclick = () => {
    if (check.dataset.locked) return next();
    check.dataset.locked = '1';
    const ans = new Set(Array.isArray(q.answer) ? q.answer : [q.answer]);
    const correct = ans.size === picks.size && [...ans].every(a => picks.has(a));
    run.results.push({ qid: q.qid, correct });

    if (q.type === 'hotspot') {
      app.querySelectorAll('.hs').forEach(h => {
        const id = h.dataset.hs;
        if (ans.has(id)) h.classList.add('right');
        else if (picks.has(id)) h.classList.add('wrong');
      });
    } else {
      app.querySelectorAll('.opt').forEach(b => {
        const i = Number(b.dataset.i);
        if (ans.has(i)) b.classList.add('right');
        else if (picks.has(i)) b.classList.add('wrong');
        b.disabled = true;
      });
    }
    document.getElementById('fb').innerHTML = `
      <div class="feedback ${correct ? 'ok' : 'no'}">
        <b>${correct ? '정답이에요!' : '아쉬워요. 초록색으로 표시된 것이 정답이에요.'}</b>
        <p>${q.explain}</p>
      </div>`;
    check.disabled = false;
    check.textContent = run.qi + 1 < run.qs.length ? '다음 문제' : '생각 정리하러 가기';
  };

  function next() {
    run.qi++;
    run.qi < run.qs.length ? renderQuestion() : renderReflect();
  }
}

function renderReflect() {
  const m = run.m;
  show(`
    ${missionHead(2)}
    <section class="panel reflect" style="--c:${m.color}">
      <h3>${m.reflect.q}</h3>
      <textarea id="ref" maxlength="1000" placeholder="${MIN_REFLECT}자 이상 써 주세요.">${esc(run.reflection)}</textarea>
      <div class="ref-meta"><span id="cnt">0</span>자 / 최소 ${MIN_REFLECT}자</div>
      <div class="actions left">
        ${aiOn() ? `<button class="btn" id="aiFb" disabled>AI 피드백 받기</button>` : `<button class="btn" id="selfCheck" disabled>스스로 점검하기</button>`}
      </div>
      <div id="fbBox"></div>
      <div class="actions"><button class="btn primary big" id="finish" disabled>미션 완료</button></div>
    </section>`);
  bindBack();

  const ta = document.getElementById('ref'), cnt = document.getElementById('cnt');
  const fin = document.getElementById('finish'), box = document.getElementById('fbBox');
  const helper = document.getElementById('aiFb') || document.getElementById('selfCheck');
  const upd = () => {
    run.reflection = ta.value;
    const len = ta.value.trim().length;
    cnt.textContent = len;
    fin.disabled = helper.disabled = len < MIN_REFLECT;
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
      const j = await api('ai', { mode: 'feedback', mission: m.id, text: ta.value.trim(), key: studentKey(state.student) });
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
  const score = run.results.filter(r => r.correct).length;
  const total = run.results.length;
  const s = state.student;
  const result = {
    score, total,
    wrong: run.results.filter(r => !r.correct).map(r => r.qid),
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
  renderSummary(result);
  flushPending();
}

function renderSummary(r) {
  const m = run.m;
  const remain = MISSIONS.filter(x => !state.results[x.id]).length;
  show(`
    <section class="panel summary" style="--c:${m.color}">
      <p class="eyebrow">${m.no} 미션 완료</p>
      <h1>${m.title}</h1>
      <div class="score"><b>${r.score}</b> / ${r.total}</div>
      <p>${r.score === r.total ? '완벽해요! 모든 문제를 맞혔어요.' : r.score / r.total >= 0.6 ? '잘했어요! 틀린 문제의 해설을 다시 떠올려 보세요.' : '다시 도전하면 더 잘할 수 있어요. 배우기 카드를 한 번 더 읽어 보세요.'}</p>
      <p class="hint">${remain ? `남은 미션 ${remain}개` : '4가지 미션을 모두 완료했어요! 이수증을 받아 보세요.'}</p>
      <div class="actions center">
        <button class="btn ghost" id="again">이 미션 다시 하기</button>
        <button class="btn primary big" id="toMap">${remain ? '미션 목록으로' : '이수증 받기'}</button>
      </div>
    </section>`);
  document.getElementById('again').onclick = () => startMission(m.id);
  document.getElementById('toMap').onclick = remain ? renderMap : renderCert;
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
  show(`<section class="panel"><p class="loading">이수증을 준비하고 있어요...</p></section>`);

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
      <button class="link" id="back">미션 목록</button>
      <h1>이수를 축하합니다!</h1>
      ${notice}
    </div>
    <div class="cert-wrap">
      <article class="certificate">
        <div class="cert-inner">
          <p class="cert-no">이수번호 ${esc(c.no)}</p>
          <h2>${esc(CONFIG.CERT_TITLE)}</h2>
          <p class="cert-name">${esc(s.name)}</p>
          <p class="cert-belong">${esc(s.school)} ${esc(s.grade)}학년 ${esc(s.cls)}반 ${esc(s.num)}번</p>
          <p class="cert-body">위 학생은 디지털 리터러시 체험 학습의 4개 영역을 모두 성실히 이수하여<br>디지털 세상에서 스스로를 지키는 역량을 길렀기에 이 증서를 드립니다.</p>
          <table class="cert-table">
            <tr>${MISSIONS.map(m => `<th>${m.title}</th>`).join('')}<th>난이도</th></tr>
            <tr>${MISSIONS.map(m => `<td>${state.results[m.id].score} / ${state.results[m.id].total}</td>`).join('')}<td>${LEVELS[s.level]}</td></tr>
          </table>
          <p class="cert-date">${fmtDate(new Date(c.issuedAt))}</p>
          <p class="cert-issuer">${esc(CONFIG.ISSUER)}</p>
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
        <input type="email" name="email" required maxlength="100" placeholder="받을 이메일 주소">
        <label class="consent"><input type="checkbox" name="agree" required> 이수증 발송을 위해 이메일 주소를 사용하는 데 동의합니다. (주소는 저장하지 않습니다)</label>
        <button class="btn" type="submit">이메일로 보내기</button>
        <p id="mailMsg" class="hint"></p>
      </form>` : ''}
    </section>`);
  document.getElementById('back').onclick = renderMap;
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
document.getElementById('home').onclick = e => { e.preventDefault(); state.student ? renderMap() : renderStart(); };
flushPending();
state.student ? renderMap() : renderStart();
