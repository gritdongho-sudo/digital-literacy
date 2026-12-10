/* 웹툰 그림 키트: 표정이 바뀌는 캐릭터와 컷 배경 (모두 SVG로 직접 그림) */
const INK = '#1d1d1f';
const CAST = {
  haram: { name: '하람', hair: 'short', hairC: '#2b2b2e', skin: '#ffe3cc', top: '#3a4a6b', tag: '나' },
  jiu: { name: '지우', hair: 'bob', hairC: '#4a3426', skin: '#ffe6d3', top: '#3a4a6b' },
  taeo: { name: '태오', hair: 'spiky', hairC: '#1d1d1f', skin: '#f6d6b8', top: '#3a4a6b' },
  seoyeon: { name: '서연', hair: 'pony', hairC: '#2b2b2e', skin: '#ffe3cc', top: '#3a4a6b' },
  minjae: { name: '민재', hair: 'cap', hairC: '#5b4a3a', skin: '#f3d2b3', top: '#3a4a6b' },
  teacher: { name: '담임 선생님', hair: 'long', hairC: '#3b2f2a', skin: '#ffe3cc', top: '#8a9a7b', glasses: true, adult: true },
  extra: { name: '친구', hair: 'short', hairC: '#555', skin: '#eee', top: '#9aa3b5' },
};

function hairPath(kind, c) {
  switch (kind) {
    case 'bob': return `<path d="M18 48 C14 14 86 10 82 48 L84 70 C78 74 74 60 74 50 C60 40 40 40 26 50 C26 62 22 74 16 70 Z" fill="${c}"/>`;
    case 'spiky': return `<path d="M20 44 L22 22 L32 30 L36 14 L46 26 L54 10 L60 26 L70 14 L72 30 L82 24 L80 46 C66 34 34 34 20 44 Z" fill="${c}"/>`;
    case 'pony': return `<path d="M20 46 C16 12 84 12 80 46 C68 32 34 32 20 46 Z" fill="${c}"/><path d="M78 30 C98 34 96 62 86 74 C90 58 86 44 76 40 Z" fill="${c}"/>`;
    case 'cap': return `<path d="M18 40 C18 14 82 14 82 40 Z" fill="#e8553f"/><path d="M14 40 H70 C66 46 22 46 14 40 Z" fill="#b83a28"/>`;
    case 'long': return `<path d="M16 50 C10 8 90 8 84 50 L88 96 C80 100 76 80 76 56 C60 36 40 36 24 56 C24 80 20 100 12 96 Z" fill="${c}"/>`;
    default: return `<path d="M19 46 C16 16 84 14 81 46 C70 34 50 30 40 36 C34 32 26 38 19 46 Z" fill="${c}"/>`;
  }
}

// 표정: calm, happy, sad, angry, worried, smirk, shock, cry, brave
function facePath(e) {
  const eye = (x) => ({
    happy: `<path d="M${x - 5} 56 Q${x} 50 ${x + 5} 56" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    smirk: `<path d="M${x - 5} 55 H${x + 5}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    shock: `<circle cx="${x}" cy="55" r="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="55" r="1.6" fill="${INK}"/>`,
  }[e] || `<ellipse cx="${x}" cy="55" rx="3.2" ry="4.2" fill="${INK}"/>`);
  const brows = {
    sad: `<path d="M30 49 L42 45 M70 49 L58 45" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    cry: `<path d="M30 49 L42 45 M70 49 L58 45" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    worried: `<path d="M30 47 Q36 43 42 47 M58 47 Q64 43 70 47" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    angry: `<path d="M30 45 L42 50 M70 45 L58 50" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
    brave: `<path d="M30 47 L42 49 M70 47 L58 49" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
    smirk: `<path d="M30 48 L42 48 M58 45 L70 47" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  }[e] || '';
  const mouth = {
    happy: `<path d="M40 68 Q50 78 60 68" stroke="${INK}" stroke-width="3" fill="#ff8f8f" stroke-linecap="round"/>`,
    sad: `<path d="M42 72 Q50 66 58 72" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cry: `<path d="M42 73 Q50 65 58 73" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    angry: `<path d="M41 72 Q50 66 59 72" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    worried: `<path d="M41 71 Q45 67 50 71 Q55 75 59 70" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    smirk: `<path d="M42 70 Q54 74 60 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    shock: `<ellipse cx="50" cy="71" rx="5" ry="6" fill="${INK}"/>`,
    brave: `<path d="M42 70 H58" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
  }[e] || `<path d="M44 70 Q50 73 56 70" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const extra = {
    cry: `<path d="M34 60 Q32 70 35 74 Q38 70 36 60 Z M66 60 Q68 70 65 74 Q62 70 64 60 Z" fill="#7cc7ff"/>`,
    worried: `<path d="M80 34 Q86 42 82 46 Q76 44 80 34 Z" fill="#7cc7ff" stroke="${INK}" stroke-width="1.5"/>`,
    angry: `<path d="M74 22 l6 0 m-3 -3 l0 6 M80 28 l5 -5" stroke="#ff5a4e" stroke-width="3" stroke-linecap="round"/>`,
  }[e] || '';
  return brows + eye(39) + eye(61) + mouth + extra;
}

// 캐릭터 한 명 (viewBox 100x150)
function person(id, expr = 'calm', opts = {}) {
  const c = CAST[id] || CAST.extra;
  const top = opts.top || c.top;
  const phone = opts.phone ? `<rect x="58" y="104" width="16" height="26" rx="3" fill="${INK}"/><rect x="60" y="107" width="12" height="18" rx="1.5" fill="#9fe3ff"/><circle cx="62" cy="112" r="6" fill="${c.skin}" stroke="${INK}" stroke-width="2.5"/>` : '';
  return `<svg class="person" viewBox="0 0 100 150" aria-hidden="true">
    ${c.hair === 'long' || c.hair === 'bob' ? '' : ''}
    <path d="M18 150 C18 110 26 96 50 96 C74 96 82 110 82 150 Z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${c.adult ? `<path d="M40 98 L50 120 L60 98" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` : `<path d="M40 97 L50 112 L60 97" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M47 112 L50 128 L53 112 Z" fill="#c8484b"/>`}
    ${opts.tag ? `<rect x="60" y="118" width="16" height="7" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` : ''}
    <rect x="44" y="82" width="12" height="16" fill="${c.skin}" stroke="${INK}" stroke-width="2.5"/>
    ${c.hair === 'long' ? hairPath('long', c.hairC) : ''}
    <ellipse cx="50" cy="56" rx="31" ry="32" fill="${c.skin}" stroke="${INK}" stroke-width="3"/>
    ${c.hair === 'long' ? `<path d="M19 46 C16 16 84 14 81 46 C66 30 40 28 19 46 Z" fill="${c.hairC}"/>` : hairPath(c.hair, c.hairC)}
    ${facePath(expr)}
    ${c.glasses ? `<g fill="none" stroke="${INK}" stroke-width="2.4"><circle cx="39" cy="55" r="8"/><circle cx="61" cy="55" r="8"/><path d="M47 55 H53"/></g>` : ''}
    ${opts.blush ? `<ellipse cx="30" cy="66" rx="6" ry="3" fill="#ff9a9a" opacity=".6"/><ellipse cx="70" cy="66" rx="6" ry="3" fill="#ff9a9a" opacity=".6"/>` : ''}
    ${phone}
  </svg>`;
}

// 컷 배경
const BG = {
  classroom: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#f3f1ec"/><rect x="40" y="26" width="200" height="86" fill="#3f5a4b" stroke="${INK}" stroke-width="3"/><path d="M60 56 h60 M60 72 h100 M60 88 h40" stroke="#dfe9e2" stroke-width="3" opacity=".6"/><rect x="270" y="22" width="100" height="110" fill="#dff3fb" stroke="${INK}" stroke-width="3"/><path d="M320 22 V132 M270 77 H370" stroke="${INK}" stroke-width="3"/><rect y="170" width="400" height="70" fill="#d9cdb8"/><path d="M0 170 H400" stroke="${INK}" stroke-width="3"/></svg>`,
  hallway: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#efede8"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 50 + 4}" y="40" width="44" height="120" fill="#c9d4e3" stroke="${INK}" stroke-width="2.5"/><path d="M${i * 50 + 12} 60 h28 M${i * 50 + 12} 66 h28" stroke="${INK}" stroke-width="1.5"/>`).join('')}<rect y="160" width="400" height="80" fill="#cfc6b6"/><path d="M0 160 H400" stroke="${INK}" stroke-width="3"/></svg>`,
  night: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#2a2f45"/><rect x="250" y="30" width="110" height="90" fill="#1b2035" stroke="#0e1120" stroke-width="3"/><circle cx="320" cy="62" r="14" fill="#ffe9a8"/><rect y="170" width="400" height="70" fill="#3b3550"/><rect x="40" y="150" width="200" height="16" fill="#6b5a4a"/></svg>`,
  counsel: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#f4efe6"/><rect x="30" y="30" width="110" height="80" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M48 52 h70 M48 68 h50" stroke="#9cc9b8" stroke-width="5" stroke-linecap="round"/><circle cx="330" cy="70" r="34" fill="#cfead9" stroke="${INK}" stroke-width="3"/><path d="M330 104 V150" stroke="${INK}" stroke-width="4"/><rect y="170" width="400" height="70" fill="#e5dccb"/></svg>`,
  yard: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#d8eef7"/><rect x="0" y="110" width="400" height="130" fill="#e6d3a8"/><rect x="250" y="40" width="130" height="80" fill="#efe9dd" stroke="${INK}" stroke-width="3"/><path d="M270 60 h20 M300 60 h20 M330 60 h20 M270 84 h20 M300 84 h20 M330 84 h20" stroke="${INK}" stroke-width="6"/><path d="M30 110 V60 M80 110 V60 M30 60 H80" stroke="${INK}" stroke-width="4" fill="none"/></svg>`,
  blank: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><rect width="400" height="240" fill="#f7f5f0"/></svg>`,
};

/* 컷 한 칸: {bg, h, cast:[{id,x,y,s,expr,flip,phone}], say:[{x,y,t,kind,tail}], sfx:[{x,y,t,r}], cap} (x,y는 %) */
function panel(p) {
  const h = p.h || 230;
  return `<figure class="cut${p.cls ? ' ' + p.cls : ''}" style="--h:${h}px">
    <div class="cut-bg">${BG[p.bg || 'blank']}</div>
    ${(p.cast || []).map(c => `<div class="actor${c.flip ? ' flip' : ''}${c.dim ? ' dim' : ''}" style="left:${c.x}%;bottom:${c.y || 0}%;--s:${c.s || 1}" data-who="${c.id}">${person(c.id, c.expr, c)}</div>`).join('')}
    ${(p.say || []).map(b => `<div class="bubble ${b.kind || 'say'}${b.tail ? ' t-' + b.tail : ''}" style="left:${b.x}%;top:${b.y}%">${b.t}</div>`).join('')}
    ${(p.sfx || []).map(s => `<b class="sfx" style="left:${s.x}%;top:${s.y}%;--r:${s.r || -8}deg">${s.t}</b>`).join('')}
    ${p.cap ? `<figcaption class="cap">${p.cap}</figcaption>` : ''}
  </figure>`;
}
const strip = cuts => `<div class="strip">${cuts.map(panel).join('')}</div>`;
