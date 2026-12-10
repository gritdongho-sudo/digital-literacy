/* 다음 컷은 너야: 게임 8종 + 분기 컷 */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 효과음: 오디오 파일 없이 짧은 음 */
const SFX = (() => {
  let ctx = null, on = true;
  const tone = (f, d = .12, type = 'triangle', v = .08, at = 0) => {
    if (!on) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d);
    } catch (e) { /* 소리 없는 기기 */ }
  };
  return {
    toggle() { on = !on; return on; }, get on() { return on; },
    pop: () => tone(660, .07), good: () => { tone(660, .1); tone(880, .14, 'triangle', .08, .08); },
    bad: () => { tone(220, .18, 'square', .05); }, page: () => tone(520, .05, 'sine', .05),
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .08, i * .1)),
    buzz: () => { try { navigator.vibrate && navigator.vibrate(60); } catch (e) { } },
  };
})();

/* 반응 효과 */
const FX = {
  at(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
  word(el, text, cls = 'good') {
    if (calm()) return;
    const [x, y] = FX.at(el), b = document.createElement('b');
    b.className = 'fx-word ' + cls; b.textContent = text; b.style.left = x + 'px'; b.style.top = y + 'px';
    document.body.appendChild(b); setTimeout(() => b.remove(), 900);
  },
  shake(el) { el.classList.remove('fx-shake'); void el.offsetWidth; el.classList.add('fx-shake'); },
  pop(el) { el.classList.remove('fx-pop'); void el.offsetWidth; el.classList.add('fx-pop'); },
};

const GAMES = {};

/* 1. 속마음 돋보기 */
GAMES.lens = (r, el, ctx) => {
  let si = 0, score = 0, max = 0;
  const wrong = [];
  const scene = () => {
    const s = r.scenes[si], seen = new Set();
    const xs = s.people.length === 3 ? [20, 50, 80] : [30, 70];
    el.innerHTML = `
      <p class="g-count">장면 ${si + 1} / ${r.scenes.length}</p>
      <figure class="cut lens-cut in" style="--h:300px">
        <div class="cut-bg">${BG[s.bg]}</div>
        ${s.people.map((p, i) => `
          <button type="button" class="actor lens-actor" style="left:${xs[i]}%;bottom:0;--s:1" data-i="${i}" aria-label="${CAST[p.id].name}의 속마음 보기">
            ${person(p.id, p.expr)}
            <span class="name-tag">${CAST[p.id].name}</span>
          </button>
          <div class="bubble say lens-say" style="left:${xs[i]}%;top:4%">${esc(p.say)}</div>
          <div class="bubble think lens-think" style="left:${xs[i]}%;top:4%" data-t="${i}" hidden>${esc(p.think)}</div>`).join('')}
        <div class="lens-glass" aria-hidden="true"></div>
      </figure>
      <p class="g-hint" id="lhint">인물을 눌러 속마음을 확인하세요. (0 / ${s.people.length})</p>
      <div id="lq"></div>`;
    const fig = el.querySelector('.lens-cut'), glass = el.querySelector('.lens-glass');
    el.querySelectorAll('.lens-actor').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      const think = el.querySelector(`[data-t="${i}"]`), say = think.previousElementSibling;
      const fr = fig.getBoundingClientRect(), br = b.getBoundingClientRect();
      glass.style.left = (br.left - fr.left + br.width / 2) + 'px'; glass.style.top = (br.top - fr.top + br.height * .35) + 'px';
      glass.classList.remove('on'); void glass.offsetWidth; glass.classList.add('on');
      say.hidden = true; think.hidden = false; b.classList.add('seen'); FX.pop(think); SFX.page();
      seen.add(i);
      el.querySelector('#lhint').textContent = `인물을 눌러 속마음을 확인하세요. (${seen.size} / ${s.people.length})`;
      if (seen.size === s.people.length) ask(s);
    });
  };
  const ask = s => {
    const q = el.querySelector('#lq');
    if (q.innerHTML) return;
    q.innerHTML = `
      <div class="q-card"><p class="q">1. 지금 마음이 다치고 있는 사람은?</p>
        <div class="opts row">${s.people.map((p, i) => `<button type="button" class="opt" data-who="${i}">${CAST[p.id].name}</button>`).join('')}</div></div>
      <div class="q-card" id="q2" hidden><p class="q">2. 이게 장난이 아닌 이유를 모두 고르세요.</p>
        <div class="opts">${s.reasons.map((x, i) => `<button type="button" class="opt" data-r="${i}" aria-pressed="false">${esc(x.t)}</button>`).join('')}</div>
        <div class="actions"><button type="button" class="btn primary" id="lok">확인</button></div></div>`;
    q.querySelectorAll('[data-who]').forEach(b => b.onclick = () => {
      const hurt = s.people[+b.dataset.who].hurt;
      q.querySelectorAll('[data-who]').forEach(x => { x.disabled = true; if (s.people[+x.dataset.who].hurt) x.classList.add('right'); });
      max++; if (hurt) { score++; SFX.good(); FX.word(b, '정답!'); } else { b.classList.add('wrong'); SFX.bad(); FX.shake(b); wrong.push(`${r.title} 장면${si + 1} 인물`); }
      q.querySelector('#q2').hidden = false;
      q.querySelector('#q2').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' });
    });
    q.querySelectorAll('[data-r]').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));
    q.querySelector('#lok').onclick = () => {
      let ok = 0;
      q.querySelectorAll('[data-r]').forEach(b => {
        const pick = b.getAttribute('aria-pressed') === 'true', right = s.reasons[+b.dataset.r].ok;
        b.disabled = true; b.classList.add(right ? 'right' : (pick ? 'wrong' : 'muted'));
        if (pick === right) ok++;
      });
      const full = ok === s.reasons.length;
      max++; if (full) { score++; SFX.good(); } else { SFX.bad(); wrong.push(`${r.title} 장면${si + 1} 이유`); }
      q.querySelector('#lok').remove();
      q.insertAdjacentHTML('beforeend', `<p class="verdict ${full ? 'ok' : 'no'}">${full ? '맞아요! ' : '초록색이 정답이에요. '}장난인지는 상대가 어떻게 느끼는지로 판단해요.</p>
        <div class="actions"><button type="button" class="btn primary" id="lnext">${si + 1 < r.scenes.length ? '다음 장면' : '결과 보기'}</button></div>`);
      q.querySelector('#lnext').onclick = () => { si++; si < r.scenes.length ? (scene(), el.scrollIntoView({ block: 'start' })) : ctx.done(score, max, wrong); };
      ctx.progress((si + 1) / r.scenes.length);
    };
  };
  scene();
};

/* 2. 말풍선 고쳐 쓰기 */
GAMES.rewrite = (r, el, ctx) => {
  let pi = 0, score = 0;
  const wrong = [];
  const step = () => {
    const p = r.prompts[pi], picked = [];
    const tiles = shuffle(p.tiles.map((t, i) => ({ t: t[0], v: t[1], i })));
    el.innerHTML = `
      <p class="g-count">말풍선 ${pi + 1} / ${r.prompts.length}</p>
      <p class="sit">${esc(p.sit)}</p>
      <div class="rw-stage">
        <div class="rw-actor">${person(p.who, 'calm')}<span class="name-tag">${CAST[p.who].name}</span></div>
        <div class="rw-bubbles">
          <div class="bubble shout rw-orig"><s>${esc(p.orig)}</s></div>
          <div class="bubble say rw-new" id="rwb" aria-live="polite"><span class="ph">낱말 카드를 눌러 새 말풍선을 채워요</span></div>
        </div>
        <div class="thermo" aria-hidden="true"><div class="thermo-fill" id="tf"></div><span>따뜻함</span></div>
      </div>
      <div class="tiles" id="tiles">${tiles.map(t => `<button type="button" class="tile" data-i="${t.i}">${esc(t.t)}</button>`).join('')}</div>
      <div class="actions"><button type="button" class="btn ghost" id="rwclr">비우기</button><button type="button" class="btn primary" id="rwok" disabled>말풍선 보내기</button></div>
      <div id="rwres"></div>`;
    const bub = el.querySelector('#rwb'), fill = el.querySelector('#tf'), ok = el.querySelector('#rwok');
    const paint = () => {
      bub.innerHTML = picked.length ? picked.map(i => `<button type="button" class="word" data-i="${i}">${esc(p.tiles[i][0])}</button>`).join(' ') : '<span class="ph">낱말 카드를 눌러 새 말풍선을 채워요</span>';
      const sum = picked.reduce((a, i) => a + p.tiles[i][1], 0);
      fill.style.setProperty('--t', Math.max(0, Math.min(1, (sum + 3) / 9)));
      fill.classList.toggle('cold', sum < 0);
      ok.disabled = !picked.length;
      el.querySelectorAll('.tile').forEach(b => b.disabled = picked.includes(+b.dataset.i));
      bub.querySelectorAll('.word').forEach(w => w.onclick = () => { picked.splice(picked.indexOf(+w.dataset.i), 1); SFX.pop(); paint(); });
    };
    el.querySelectorAll('.tile').forEach(b => b.onclick = () => { if (picked.length >= 3) { FX.shake(bub); return; } picked.push(+b.dataset.i); SFX.pop(); FX.pop(bub); paint(); });
    el.querySelector('#rwclr').onclick = () => { picked.length = 0; paint(); };
    ok.onclick = () => {
      const sum = picked.reduce((a, i) => a + p.tiles[i][1], 0), cold = picked.filter(i => p.tiles[i][1] < 0);
      const pass = !cold.length && sum >= 3;
      if (pass) { score++; SFX.good(); FX.word(bub, '따뜻해!'); } else { SFX.bad(); FX.shake(bub); wrong.push(`${r.title} ${pi + 1}`); }
      el.querySelectorAll('.tile, #rwclr, #rwok, .word').forEach(b => b.disabled = true);
      el.querySelector('#rwres').innerHTML = `<p class="verdict ${pass ? 'ok' : 'no'}">${pass ? '상대를 존중하는 말풍선이에요!' : cold.length ? `"${esc(p.tiles[cold[0]][0])}"는 상처가 될 수 있어요.` : '조금 더 따뜻한 말을 더해 봐요.'}<br>이렇게도 말할 수 있어요: <b>${esc(p.best)}</b></p>
        <div class="actions"><button type="button" class="btn primary" id="rwnext">${pi + 1 < r.prompts.length ? '다음 말풍선' : '결과 보기'}</button></div>`;
      el.querySelector('#rwnext').onclick = () => { pi++; pi < r.prompts.length ? (step(), el.scrollIntoView({ block: 'start' })) : ctx.done(score, r.prompts.length, wrong); };
      ctx.progress((pi + 1) / r.prompts.length);
    };
    paint();
  };
  step();
};

/* 3. 단톡방 실시간 대응 */
GAMES.groupchat = (r, el, ctx) => {
  const sec = ctx.L.chatSec;
  let mi = -1, score = 0, acted = false;
  const wrong = [];
  el.innerHTML = `
    <div class="gc">
      <div class="gc-phone">
        <div class="gc-top"><b>${esc(r.room)}</b><span class="gc-timer" id="gct"></span></div>
        <div class="gc-log" id="gclog" aria-live="polite"></div>
      </div>
      <div class="gc-cards" id="gccards">${r.cards.map(c => `<button type="button" class="gc-card ${c.id}" data-c="${c.id}" disabled><b>${esc(c.t)}</b><span>${esc(c.d)}</span></button>`).join('')}</div>
    </div>
    <div class="actions center" id="gcgo"><button type="button" class="btn primary big" id="gcstart">단톡방 열기</button></div>`;
  const log = el.querySelector('#gclog'), timer = el.querySelector('#gct');
  const nameOf = w => w === 'system' ? '' : (CAST[w] ? CAST[w].name : '친구');
  const next = () => {
    mi++; acted = false;
    ctx.progress(mi / r.messages.length);
    if (mi >= r.messages.length) return finish();
    const m = r.messages[mi];
    log.insertAdjacentHTML('beforeend', m.who === 'system'
      ? `<p class="gc-sys" data-m="${mi}">${esc(m.t)}</p>`
      : `<div class="gc-msg" data-m="${mi}"><span class="gc-face">${person(m.who, m.ok.length ? 'smirk' : 'calm')}</span><div><small>${nameOf(m.who)}</small><p>${esc(m.t)}</p></div></div>`);
    log.scrollTop = log.scrollHeight; SFX.page(); SFX.buzz();
    el.querySelectorAll('.gc-card').forEach(b => b.disabled = false);
    let left = sec; timer.textContent = left + '초';
    ctx.clear();
    ctx.interval(() => { left--; timer.textContent = left + '초'; if (left <= 0) resolve(null); }, 1000);
  };
  const resolve = card => {
    if (acted) return; acted = true;
    ctx.clear();
    const m = r.messages[mi], row = log.querySelector(`[data-m="${mi}"]`), harmful = m.ok.length > 0;
    let good;
    if (!harmful) good = card === null;
    else good = card !== null && m.ok.includes(card);
    if (good) score++; else wrong.push(`${r.title} ${mi + 1}번 메시지`);
    row.classList.add(good ? 'gc-ok' : 'gc-no');
    const note = harmful ? (good ? `잘했어요! ${m.why}` : card === 'laugh' ? `따라 웃으면 가해에 함께하는 거예요. ${m.why}` : `놓쳤어요. ${m.why}`) : (good ? '평범한 메시지예요.' : '평범한 메시지예요. 문제 메시지에 집중해요.');
    row.insertAdjacentHTML('beforeend', `<em class="gc-note">${esc(note)}</em>`);
    if (good) SFX.good(); else { SFX.bad(); FX.shake(row); }
    el.querySelectorAll('.gc-card').forEach(b => b.disabled = true);
    log.scrollTop = log.scrollHeight;
    ctx.timeout(next, 1500);
  };
  el.querySelectorAll('.gc-card').forEach(b => b.onclick = () => { FX.pop(b); resolve(b.dataset.c); });
  el.querySelector('#gcstart').onclick = () => { el.querySelector('#gcgo').remove(); next(); };
  const finish = () => { timer.textContent = ''; ctx.done(score, r.messages.length, wrong); };
};

/* 4. 증거 캡처 만들기 */
GAMES.crop = (r, el, ctx) => {
  let a = null, b = null, score = 0;
  const wrong = [];
  el.innerHTML = `
    <div class="crop">
      <div class="crop-phone" id="cphone">${r.rows.map((x, i) => x.k === 'date'
        ? `<button type="button" class="crow date" data-i="${i}">${esc(x.t)}</button>`
        : x.k === 'sys' ? `<button type="button" class="crow sys" data-i="${i}"><span>${esc(x.t)}</span><time>${x.time}</time></button>`
        : `<button type="button" class="crow" data-i="${i}"><b>${esc(x.who)}</b><span>${esc(x.t)}</span><time>${x.time}</time></button>`).join('')}
        <div class="crop-frame" id="cframe" hidden><i></i><i></i><i></i><i></i></div>
      </div>
      <p class="g-hint" id="chint">캡처를 시작할 첫 줄을 누르세요.</p>
      <div class="actions"><button type="button" class="btn ghost" id="creset">다시 고르기</button><button type="button" class="btn primary" id="cshot" disabled>찰칵, 캡처하기</button></div>
      <div id="cres"></div>
    </div>`;
  const phone = el.querySelector('#cphone'), frame = el.querySelector('#cframe'), hint = el.querySelector('#chint'), shot = el.querySelector('#cshot');
  const rows = [...el.querySelectorAll('.crow')];
  const paint = () => {
    rows.forEach((row, i) => row.classList.toggle('in', a !== null && i >= Math.min(a, b ?? a) && i <= Math.max(a, b ?? a)));
    if (a === null) { frame.hidden = true; return; }
    const lo = rows[Math.min(a, b ?? a)], hi = rows[Math.max(a, b ?? a)], pr = phone.getBoundingClientRect();
    frame.hidden = false;
    frame.style.top = (lo.getBoundingClientRect().top - pr.top + phone.scrollTop - 4) + 'px';
    frame.style.height = (hi.getBoundingClientRect().bottom - lo.getBoundingClientRect().top + 8) + 'px';
    hint.textContent = b === null ? '이제 캡처를 끝낼 마지막 줄을 누르세요.' : '범위가 정해졌어요. 캡처하기를 누르세요.';
    shot.disabled = b === null;
  };
  rows.forEach((row, i) => row.onclick = () => { if (a === null || b !== null) { a = i; b = null; } else b = i; SFX.pop(); paint(); });
  el.querySelector('#creset').onclick = () => { a = b = null; hint.textContent = '캡처를 시작할 첫 줄을 누르세요.'; shot.disabled = true; paint(); };
  shot.onclick = () => {
    const lo = Math.min(a, b), hi = Math.max(a, b);
    const missing = r.rows.map((x, i) => x.need && (i < lo || i > hi) ? x : null).filter(Boolean);
    const okShot = !missing.length;
    phone.classList.add('flash'); setTimeout(() => phone.classList.remove('flash'), 400);
    if (okShot) { score++; SFX.good(); FX.word(frame, '찰칵!'); } else { SFX.bad(); FX.shake(frame); wrong.push('캡처 범위'); }
    rows.forEach(x => x.disabled = true);
    el.querySelector('#creset').remove(); shot.remove();
    r.rows.forEach((x, i) => { if (x.need) rows[i].classList.add('need'); });
    const lack = missing.map(x => x.k === 'date' ? '날짜' : x.k === 'sys' ? '내보내기 기록' : `${x.who}의 메시지`);
    el.querySelector('#cres').innerHTML = `<p class="verdict ${okShot ? 'ok' : 'no'}">${okShot ? '날짜, 보낸 사람, 문제 메시지가 모두 담긴 좋은 증거예요!' : `빠진 게 있어요: ${esc(lack.join(', '))}. 노란 표시 줄이 모두 들어가야 해요.`}</p>
      <div class="q-card"><p class="q">${esc(r.after.q)}</p><div class="opts">${shuffle(r.after.opts.map((o, i) => ({ ...o, i }))).map(o => `<button type="button" class="opt" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div></div>
      <div id="cres2"></div>`;
    ctx.progress(.5);
    el.querySelectorAll('[data-o]').forEach(btn => btn.onclick = () => {
      const o = r.after.opts[+btn.dataset.o];
      el.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; if (r.after.opts[+x.dataset.o].ok) x.classList.add('right'); });
      if (o.ok) { score++; SFX.good(); } else { btn.classList.add('wrong'); SFX.bad(); wrong.push('캡처 사용법'); }
      el.querySelector('#cres2').innerHTML = `<p class="verdict ${o.ok ? 'ok' : 'no'}">${esc(o.why)}</p><div class="actions"><button type="button" class="btn primary" id="cdone">결과 보기</button></div>`;
      el.querySelector('#cdone').onclick = () => ctx.done(score, 2, wrong);
    });
  };
};

/* 5. 용기 전파 */
GAMES.crowd = (r, el, ctx) => {
  let ti = 0, courage = 0, score = 0;
  const wrong = [], N = 12;
  const spots = Array.from({ length: N }, (_, i) => [8 + (i % 6) * 16.8 + (Math.floor(i / 6) ? 8 : 0), Math.floor(i / 6) ? 8 : 30]);
  el.innerHTML = `
    <figure class="cut crowd-cut in" style="--h:250px">
      <div class="cut-bg">${BG.hallway}</div>
      ${spots.map(([x, y], i) => `<div class="actor mini" style="left:${x}%;bottom:${y}%;--s:.55;z-index:${y < 20 ? 3 : 2}" data-k="${i}">${person(['extra', 'minjae', 'seoyeon', 'extra'][i % 4], 'calm', { top: '#9aa3b5' })}</div>`).join('')}
    </figure>
    <div class="meter"><span>함께하는 친구</span><b id="cm">0 / ${N}</b><div class="meter-bar"><i id="cmb"></i></div></div>
    <div id="cq"></div>`;
  const crowd = [...el.querySelectorAll('.actor.mini')];
  const paint = () => {
    const n = Math.max(0, Math.min(N, courage));
    crowd.forEach((c, i) => { const on = i < n; if (c.classList.contains('brave') !== on) { c.classList.toggle('brave', on); c.innerHTML = person(['extra', 'minjae', 'seoyeon', 'extra'][i % 4], on ? 'brave' : 'calm', { top: on ? '#12b886' : '#9aa3b5' }); FX.pop(c); } });
    el.querySelector('#cm').textContent = `${n} / ${N}`;
    el.querySelector('#cmb').style.transform = `scaleX(${n / N})`;
  };
  const turn = () => {
    const t = r.turns[ti];
    el.querySelector('#cq').innerHTML = `<div class="q-card"><p class="g-count">선택 ${ti + 1} / ${r.turns.length}</p><p class="q">${esc(t.q)}</p>
      <div class="opts">${shuffle(t.opts.map((o, i) => ({ ...o, i }))).map(o => `<button type="button" class="opt" data-o="${o.i}">${esc(o.t)}</button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      const o = t.opts[+b.dataset.o];
      el.querySelectorAll('[data-o]').forEach(x => x.disabled = true);
      courage += o.v;
      if (o.v > 0) { score++; SFX.good(); FX.word(b, `+${o.v}명`); b.classList.add('right'); } else { SFX.bad(); FX.shake(b); b.classList.add('wrong'); wrong.push(`${r.title} ${ti + 1}`); courage = Math.max(0, courage); }
      paint();
      b.insertAdjacentHTML('beforeend', `<em class="tag">${esc(o.tag)}</em>`);
      ctx.progress((ti + 1) / r.turns.length);
      ctx.timeout(() => { ti++; ti < r.turns.length ? turn() : ctx.done(score, r.turns.length, wrong, `친구 ${Math.min(N, courage)}명이 함께했어요.`); }, 1300);
    });
  };
  paint(); turn();
};

/* 6. 짝 맞추기 */
GAMES.memory = (r, el, ctx) => {
  const cards = shuffle(r.pairs.flatMap(([a, b], i) => [{ p: i, t: a, k: 'tool' }, { p: i, t: b, k: 'act' }]));
  let open = [], found = 0, flips = 0, lock = false;
  el.innerHTML = `<p class="g-hint">뒤집은 횟수 <b id="mf">0</b> | 찾은 짝 <b id="mm">0 / ${r.pairs.length}</b></p>
    <div class="mem" style="--cols:${cards.length > 8 ? 4 : 4}">${cards.map((c, i) => `<button type="button" class="mcard" data-i="${i}" aria-label="카드 ${i + 1}"><span class="mback" aria-hidden="true">?</span><span class="mface ${c.k}">${esc(c.t)}</span></button>`).join('')}</div>`;
  const btns = [...el.querySelectorAll('.mcard')];
  btns.forEach((b, i) => b.onclick = () => {
    if (lock || b.classList.contains('open')) return;
    b.classList.add('open'); b.setAttribute('aria-label', cards[i].t); SFX.page(); open.push(i);
    if (open.length < 2) return;
    flips++; el.querySelector('#mf').textContent = flips;
    const [x, y] = open; open = [];
    if (cards[x].p === cards[y].p) {
      found++; btns[x].classList.add('done'); btns[y].classList.add('done'); SFX.good(); FX.word(btns[y], '짝!');
      el.querySelector('#mm').textContent = `${found} / ${r.pairs.length}`;
      ctx.progress(found / r.pairs.length);
      if (found === r.pairs.length) {
        const extra = Math.max(0, flips - r.pairs.length);
        const score = Math.max(1, r.pairs.length - Math.floor(extra / 2));
        ctx.timeout(() => ctx.done(score, r.pairs.length, [], `${flips}번 만에 모두 찾았어요.`), 700);
      }
    } else {
      lock = true; SFX.bad();
      ctx.timeout(() => { btns[x].classList.remove('open'); btns[y].classList.remove('open'); btns[x].setAttribute('aria-label', '카드'); btns[y].setAttribute('aria-label', '카드'); lock = false; }, 850);
    }
  });
};

/* 7. 도움 길찾기 */
GAMES.route = (r, el, ctx) => {
  let ci = 0, score = 0;
  const wrong = [], H = r.map.length, W = r.map[0].length;
  const at = (y, x) => r.map[y][x];
  const go = () => {
    const c = r.cases[ci];
    let sy, sx; r.map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'S') { sy = y; sx = x; } }));
    const path = [[sy, sx]];
    el.innerHTML = `<p class="g-count">상황 ${ci + 1} / ${r.cases.length}</p>
      <div class="q-card case"><p class="q">${esc(c.t)}</p></div>
      <div class="rmap" style="--w:${W}">${r.map.map((row, y) => [...row].map((ch, x) => {
        const pl = r.places[ch];
        return `<button type="button" class="rc ${ch === '#' ? 'wall' : ch === 'S' ? 'start' : pl ? 'place' : ''}" data-y="${y}" data-x="${x}" ${ch === '#' ? 'disabled aria-label="막힌 길"' : ''}>${ch === 'S' ? '<b>나</b>' : pl ? `<b>${pl.t}</b><small>${pl.d}</small>` : ''}</button>`;
      }).join('')).join('')}</div>
      <div class="actions"><button type="button" class="btn ghost" id="rundo">한 칸 되돌리기</button></div>
      <div id="rres"></div>`;
    const cell = (y, x) => el.querySelector(`.rc[data-y="${y}"][data-x="${x}"]`);
    const paint = () => {
      el.querySelectorAll('.rc').forEach(b => { b.classList.remove('path', 'head', 'next'); b.style.removeProperty('--n'); });
      path.forEach(([y, x], n) => { const b = cell(y, x); b.classList.add('path'); b.style.setProperty('--n', n); });
      const [hy, hx] = path[path.length - 1]; cell(hy, hx).classList.add('head');
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dy, dx]) => { const y = hy + dy, x = hx + dx; if (y >= 0 && y < H && x >= 0 && x < W && at(y, x) !== '#' && !path.some(p => p[0] === y && p[1] === x)) cell(y, x).classList.add('next'); });
    };
    el.querySelectorAll('.rc:not(.wall)').forEach(b => b.onclick = () => {
      const y = +b.dataset.y, x = +b.dataset.x, [hy, hx] = path[path.length - 1];
      if (Math.abs(y - hy) + Math.abs(x - hx) !== 1 || path.some(p => p[0] === y && p[1] === x)) { FX.shake(b); return; }
      path.push([y, x]); SFX.pop(); paint();
      const ch = at(y, x);
      if (r.places[ch]) arrive(ch);
    });
    el.querySelector('#rundo').onclick = () => { if (path.length > 1) { path.pop(); paint(); } };
    const arrive = ch => {
      el.querySelectorAll('.rc, #rundo').forEach(b => b.disabled = true);
      const good = c.ok.includes(ch);
      if (good) { score++; SFX.good(); FX.word(cell(...path[path.length - 1]), '도착!'); } else { SFX.bad(); wrong.push(`${r.title} ${ci + 1}`); }
      c.ok.forEach(k => el.querySelectorAll('.rc.place').forEach(b => { if (at(+b.dataset.y, +b.dataset.x) === k) b.classList.add('ok'); }));
      el.querySelector('#rres').innerHTML = `<p class="verdict ${good ? 'ok' : 'no'}">${good ? '알맞은 곳이에요! ' : `${esc(r.places[ch].t)}보다 더 알맞은 곳이 있어요. `}${esc(c.why)}</p>
        <div class="actions"><button type="button" class="btn primary" id="rnext">${ci + 1 < r.cases.length ? '다음 상황' : '결과 보기'}</button></div>`;
      ctx.progress((ci + 1) / r.cases.length);
      el.querySelector('#rnext').onclick = () => { ci++; ci < r.cases.length ? (go(), el.scrollIntoView({ block: 'start' })) : ctx.done(score, r.cases.length, wrong); };
    };
    paint();
  };
  go();
};

/* 8. 진짜 사과 저울 */
GAMES.apology = (r, el, ctx) => {
  const items = shuffle(r.items.map((x, i) => ({ ...x, i })));
  const place = {};
  let sel = null;
  el.innerHTML = `
    <div class="scale" id="scale" style="--tilt:0deg">
      <div class="beam"><div class="pan real" data-pan="real"><b>진짜 사과</b><div class="pan-items"></div></div><div class="pan fake" data-pan="fake"><b>핑계 사과</b><div class="pan-items"></div></div></div>
      <div class="post"></div>
    </div>
    <div class="tiles" id="apool">${items.map(x => `<button type="button" class="tile ap" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>
    <p class="g-hint">문장을 누른 뒤 접시를 누르세요. 접시에 있는 문장을 누르면 다시 꺼낼 수 있어요.</p>
    <div class="actions"><button type="button" class="btn primary" id="apok" disabled>저울 확인</button></div>
    <div id="apres"></div>`;
  const scale = el.querySelector('#scale'), pool = el.querySelector('#apool');
  const tilt = () => {
    const real = Object.values(place).filter(v => v === 'real').length, fake = Object.values(place).filter(v => v === 'fake').length;
    scale.style.setProperty('--tilt', Math.max(-14, Math.min(14, (fake - real) * 3.5)) + 'deg');
    el.querySelector('#apok').disabled = Object.keys(place).length < r.items.length;
    ctx.progress(Object.keys(place).length / r.items.length * .9);
  };
  const choose = b => { el.querySelectorAll('.ap').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); el.querySelectorAll('.pan').forEach(p => p.classList.add('hot')); SFX.pop(); };
  el.querySelectorAll('.ap').forEach(b => b.onclick = () => {
    if (b.closest('.pan')) { if (sel) return; delete place[b.dataset.i]; pool.appendChild(b); tilt(); return; }
    choose(b);
  });
  el.querySelectorAll('.pan').forEach(p => p.onclick = e => {
    if (!sel) return;
    p.querySelector('.pan-items').appendChild(sel); place[sel.dataset.i] = p.dataset.pan; sel.classList.remove('sel'); sel = null;
    el.querySelectorAll('.pan').forEach(x => x.classList.remove('hot')); SFX.page(); FX.pop(p); tilt();
  });
  el.querySelector('#apok').onclick = () => {
    let score = 0; const wrong = [];
    r.items.forEach((x, i) => {
      const b = el.querySelector(`.ap[data-i="${i}"]`), ok = (place[i] === 'real') === x.real;
      b.disabled = true; b.classList.add(ok ? 'right' : 'wrong'); if (ok) score++; else wrong.push(x.t);
    });
    el.querySelectorAll('.pan').forEach(p => p.onclick = null);
    el.querySelector('#apok').remove();
    score === r.items.length ? SFX.win() : SFX.bad();
    el.querySelector('#apres').innerHTML = `<p class="verdict ${score === r.items.length ? 'ok' : 'no'}">진짜 사과는 변명 없이 인정하고, 상대 마음을 헤아리고, 다시 하지 않겠다고 약속해요. "장난이었는데", "너도 잘못했잖아"는 사과가 아니라 핑계예요.</p>
      <div class="actions"><button type="button" class="btn primary" id="apdone">결과 보기</button></div>`;
    el.querySelector('#apdone').onclick = () => ctx.done(score, r.items.length, wrong);
  };
};

/* 9. 다음 컷 (분기 웹툰) */
GAMES.nextcut = (r, el, ctx) => {
  let good = 0, steps = 0;
  const path = [];
  el.innerHTML = '<div class="nc" id="nc"></div>';
  const box = el.querySelector('#nc');
  const node = id => {
    const n = r.nodes[id];
    box.insertAdjacentHTML('beforeend', `<div class="nc-step">${panel(n.cut)}<p class="nc-text">${esc(n.text)}</p>
      <div class="nc-choices">${n.choices.map((c, i) => `<button type="button" class="nc-choice" data-c="${i}"><span class="nc-pen" aria-hidden="true"></span>${esc(c.t)}</button>`).join('')}</div></div>`);
    const step = box.lastElementChild;
    revealCuts(step);
    step.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    step.querySelectorAll('.nc-choice').forEach(b => b.onclick = () => {
      const c = n.choices[+b.dataset.c];
      step.querySelectorAll('.nc-choice').forEach(x => { x.disabled = true; if (x !== b) x.classList.add('muted'); });
      b.classList.add('picked'); steps++; if (c.good) good++; path.push(c.t);
      SFX.page(); FX.word(b, '다음 컷!', 'ink');
      ctx.progress(steps / 2);
      ctx.timeout(() => c.go.startsWith('end') ? end(c.go) : node(c.go), 650);
    });
  };
  const end = id => {
    const e = r.endings[id];
    box.insertAdjacentHTML('beforeend', `<div class="nc-step nc-end">${panel(e.cut)}<div class="ending g-${e.grade}"><span class="stamp">${e.grade === 'S' ? '용기의 결말' : e.grade === 'B' ? '아쉬운 결말' : '어두운 결말'}</span><h3>${esc(e.title)}</h3></div>
      <div class="actions"><button type="button" class="btn ghost" id="ncagain">다른 컷 그려 보기</button><button type="button" class="btn primary" id="ncdone">이번 화 마치기</button></div></div>`);
    const step = box.lastElementChild;
    revealCuts(step);
    step.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
    e.grade === 'S' ? SFX.win() : SFX.bad();
    step.querySelector('#ncagain').onclick = () => { ctx.clear(); GAMES.nextcut(r, el, ctx); };
    step.querySelector('#ncdone').onclick = () => ctx.done(good, steps, good < steps ? [`${r.title}: ${e.title}`] : [], e.title, { ending: e.grade, path });
  };
  node(r.start);
};

/* 컷이 화면에 들어오면 펼쳐지는 효과 */
function revealCuts(root) {
  const cuts = root.querySelectorAll('.cut:not(.in)');
  if (calm() || !('IntersectionObserver' in window)) { cuts.forEach(c => c.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  cuts.forEach(c => io.observe(c));
}
