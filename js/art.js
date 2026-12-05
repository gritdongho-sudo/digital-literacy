// 직접 그린 SVG 일러스트. class="spot" data-id 요소는 게임에서 클릭 대상이 됩니다.

/* 애니메이션 그림 장면: 그림 위에 % 좌표로 누르는 곳과 한글 글자를 얹음 */
const pct = ([x, y, w, h]) => `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
const photoScene = (src, alt, spots, overlays = '') => `<div class="scene-photo"><img src="${src}" alt="${alt}" draggable="false">${overlays}${Object.entries(spots).map(([id, box]) => `<button type="button" class="spot" data-id="${id}" style="${pct(box)}" aria-label="그림 속 살펴볼 곳"></button>`).join('')}</div>`;
const tag = (box, cls, html) => `<span class="ov ${cls}" style="${pct(box)}" aria-hidden="true">${html}</span>`;
const ART_CLOCK13 = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#fdfcf6" stroke="#2c3b33" stroke-width="5"/>${[12,1,2,13,4,5,6,7,8,9,10,11].map((n,i)=>{const a=(i*30-90)*Math.PI/180;return `<text x="${50+36*Math.cos(a)}" y="${50+36*Math.sin(a)+5}" font-size="14" text-anchor="middle" font-family="Georgia,serif" fill="#2c3b33">${n}</text>`}).join('')}<g stroke="#2c3b33" stroke-linecap="round"><line x1="50" y1="50" x2="50" y2="24" stroke-width="4"/><line x1="50" y1="50" x2="70" y2="58" stroke-width="3"/><line x1="50" y1="50" x2="30" y2="66" stroke-width="2"/></g><circle cx="50" cy="50" r="3" fill="#2c3b33"/></svg>`;

const ART = {
  mascot: (size = 64) => `
    <svg class="mascot" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="50" cy="58" rx="34" ry="36" fill="#5b6cff" stroke="#1f1b4d" stroke-width="3"/>
      <path d="M22 30 L30 14 L40 28 Z M78 30 L70 14 L60 28 Z" fill="#5b6cff"/>
      <ellipse cx="50" cy="66" rx="22" ry="22" fill="#e9ecff"/>
      <circle cx="37" cy="44" r="13" fill="#fff"/><circle cx="63" cy="44" r="13" fill="#fff"/>
      <circle cx="39" cy="45" r="6" fill="#1b2233"/><circle cx="61" cy="45" r="6" fill="#1b2233"/>
      <circle cx="41" cy="43" r="2" fill="#fff"/><circle cx="63" cy="43" r="2" fill="#fff"/>
      <path d="M46 55 L54 55 L50 61 Z" fill="#ffb02e"/>
      <rect x="24" y="36" width="52" height="4" rx="2" fill="#1b2233" opacity=".0"/>
      <path d="M30 92 L36 84 M70 92 L64 84" stroke="#ffb02e" stroke-width="4" stroke-linecap="round"/>
    </svg>`,

  // 발자국 미션: 공부 인증 셀카 속 방
  room: () => photoScene('img/room.jpg', '하늘이의 공부 인증 사진', {
    station: [8, 18, 24, 22], birthday: [41, 1, 14, 34], password: [42, 38, 9, 12], parcel: [0, 77, 24, 23], nametag: [71, 59, 11, 11],
    poster: [55, 0, 18, 34], clock: [80, 0, 13, 19], plant: [24, 48, 7, 12],
  }, tag([13, 24, 16, 6], 'ov-sign', '햇살역 2번 출구') + tag([44.5, 19, 9, 10], 'ov-bday', '<i></i>내 생일!') + tag([43.5, 41.5, 6.5, 6], 'ov-note', '비번<br>sky0312')
     + tag([3, 81, 17, 9], 'ov-label', '받는 분: 김하늘<br>햇살아파트 102동 1204호') + tag([73, 63, 8, 4], 'ov-name', '김하늘')),
  roomOld: () => `
    <svg viewBox="0 0 800 480" class="scene-svg" role="img" aria-label="하늘이의 방 사진">
      <rect width="800" height="480" fill="#f3e6d3"/>
      <rect y="360" width="800" height="120" fill="#c99b6d"/>
      <g class="spot" data-id="station">
        <rect x="40" y="40" width="220" height="170" rx="6" fill="#bfe3ff" stroke="#8a6a4a" stroke-width="8"/>
        <rect x="60" y="120" width="50" height="86" fill="#9fb4c9"/><rect x="120" y="95" width="60" height="111" fill="#8aa0b8"/><rect x="190" y="130" width="50" height="76" fill="#a8bccf"/>
        <rect x="95" y="62" width="110" height="30" rx="4" fill="#2e7d4f"/>
        <text x="150" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">햇살역</text>
        <line x1="150" y1="40" x2="150" y2="210" stroke="#8a6a4a" stroke-width="5"/>
      </g>
      <g class="spot" data-id="birthday">
        <rect x="300" y="50" width="110" height="120" rx="4" fill="#fff" stroke="#d3c3ad" stroke-width="2"/>
        <rect x="300" y="50" width="110" height="26" rx="4" fill="#e0473c"/>
        <text x="355" y="69" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">3월</text>
        <g fill="#888" font-size="11">${[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4, 5, 6].map(c => `<text x="${310 + c * 14}" y="${94 + r * 16}">${r * 7 + c + 1 <= 31 ? r * 7 + c + 1 : ''}</text>`).join('')).join('')}</g>
        <circle cx="371" cy="106" r="10" fill="none" stroke="#e0473c" stroke-width="2.5"/>
        <text x="355" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="#e0473c">내 생일!</text>
      </g>
      <g class="spot" data-id="poster">
        <rect x="450" y="45" width="120" height="150" rx="4" fill="#24204a"/>
        <circle cx="490" cy="100" r="22" fill="#ffb02e"/><circle cx="535" cy="150" r="14" fill="#7cc6ff"/><circle cx="540" cy="80" r="8" fill="#ff7b9c"/>
        <text x="510" y="185" text-anchor="middle" font-size="12" fill="#fff">우주 탐험</text>
      </g>
      <g class="spot" data-id="clock">
        <circle cx="680" cy="100" r="44" fill="#fff" stroke="#555" stroke-width="5"/>
        <line x1="680" y1="100" x2="680" y2="72" stroke="#333" stroke-width="4"/><line x1="680" y1="100" x2="702" y2="110" stroke="#333" stroke-width="4"/>
      </g>
      <rect x="430" y="290" width="360" height="22" fill="#8a5a33"/>
      <rect x="450" y="312" width="16" height="110" fill="#7a4e2c"/><rect x="755" y="312" width="16" height="110" fill="#7a4e2c"/>
      <g class="spot" data-id="password">
        <rect x="470" y="190" width="150" height="100" rx="6" fill="#333"/>
        <rect x="478" y="198" width="134" height="80" fill="#5d8bd6"/>
        <rect x="585" y="205" width="56" height="48" fill="#fff27a" transform="rotate(8 613 229)"/>
        <text x="613" y="225" text-anchor="middle" font-size="10" fill="#333" transform="rotate(8 613 229)">비번</text>
        <text x="613" y="242" text-anchor="middle" font-size="11" font-weight="700" fill="#333" transform="rotate(8 613 229)">sky0312</text>
      </g>
      <g class="spot" data-id="parcel">
        <rect x="660" y="215" width="110" height="75" fill="#d4a26a" stroke="#a87943" stroke-width="2"/>
        <rect x="670" y="228" width="90" height="48" fill="#fff"/>
        <text x="675" y="243" font-size="9" fill="#333">받는 분: 김하늘</text>
        <text x="675" y="257" font-size="9" fill="#333">햇살아파트 103동</text>
        <text x="675" y="270" font-size="9" fill="#333">1204호</text>
      </g>
      <g class="spot" data-id="plant">
        <rect x="40" y="340" width="60" height="60" rx="6" fill="#c0603a"/>
        <ellipse cx="70" cy="320" rx="34" ry="30" fill="#3f9b5c"/><ellipse cx="55" cy="300" rx="16" ry="22" fill="#4fb36d"/>
      </g>
      <g>
        <rect x="200" y="300" width="200" height="180" rx="80" fill="#253a6b"/>
        <rect x="285" y="300" width="30" height="70" fill="#fff"/>
        <path d="M290 300 L300 340 L310 300 Z" fill="#c33"/>
        <circle cx="300" cy="245" r="62" fill="#ffd9b8"/>
        <path d="M238 240 Q240 170 300 172 Q362 170 362 240 Q350 200 300 200 Q250 200 238 240 Z" fill="#3a2a22"/>
        <circle cx="278" cy="250" r="6" fill="#222"/><circle cx="322" cy="250" r="6" fill="#222"/>
        <path d="M285 275 Q300 288 315 275" stroke="#c0504d" stroke-width="4" fill="none" stroke-linecap="round"/>
        <rect x="380" y="250" width="42" height="74" rx="8" fill="#222" transform="rotate(12 401 287)"/>
        <path d="M350 360 Q390 330 395 300" stroke="#253a6b" stroke-width="30" fill="none" stroke-linecap="round"/>
      </g>
      <g class="spot" data-id="nametag">
        <rect x="222" y="360" width="62" height="24" rx="3" fill="#fff" stroke="#999"/>
        <text x="253" y="377" text-anchor="middle" font-size="12" font-weight="700" fill="#253a6b">김하늘</text>
        <text x="253" y="398" text-anchor="middle" font-size="9" fill="#cfd8ff">가상중</text>
      </g>
      <g class="spot" data-id="cat" transform="translate(30 165)">
        <ellipse cx="560" cy="270" rx="26" ry="20" fill="#f2f2f2" stroke="#ccc"/>
        <circle cx="560" cy="245" r="17" fill="#f2f2f2" stroke="#ccc"/>
        <path d="M546 236 L548 222 L556 232 Z M574 236 L572 222 L564 232 Z" fill="#f2f2f2" stroke="#ccc"/>
        <circle cx="554" cy="245" r="2.5"/><circle cx="566" cy="245" r="2.5"/>
      </g>
    </svg>`,

  // 뉴스 미션: 홍수 사진 (맥락 조작)
  flood: () => `<img class="scene-img" src="img/flood.jpg" alt="차가 반쯤 잠긴 홍수 난 거리" draggable="false">`,
  floodOld: () => `
    <svg viewBox="0 0 400 240" class="photo-svg" role="img" aria-label="물에 잠긴 거리 사진">
      <rect width="400" height="240" fill="#8fa3b3"/>
      <rect x="10" y="40" width="80" height="140" fill="#6e7f8f"/><rect x="100" y="70" width="70" height="110" fill="#7d8e9e"/>
      <rect x="290" y="30" width="100" height="150" fill="#66788a"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${22 + (i % 2) * 34}" y="${60 + Math.floor(i / 2) * 40}" width="20" height="24" fill="#cfe0ec"/>`).join('')}
      <rect y="150" width="400" height="90" fill="#7b6a4c" opacity=".9"/>
      <path d="M0 160 Q50 150 100 160 T200 160 T300 160 T400 160 V240 H0 Z" fill="#8a7650"/>
      <rect x="160" y="140" width="110" height="34" rx="12" fill="#c0392b"/>
      <rect x="178" y="126" width="72" height="22" rx="8" fill="#a83226"/>
      <rect x="185" y="130" width="25" height="14" fill="#cfe0ec"/><rect x="215" y="130" width="25" height="14" fill="#cfe0ec"/>
      ${Array.from({ length: 30 }, (_, i) => `<line x1="${(i * 37) % 400}" y1="${(i * 23) % 140}" x2="${(i * 37) % 400 - 6}" y2="${(i * 23) % 140 + 14}" stroke="#dfe8ef" stroke-width="1.5" opacity=".7"/>`).join('')}
    </svg>`,

  // 뉴스 미션: 기사 자료 사진(관련 없는 일반 사진)
  classroom: () => `<img class="scene-img" src="img/classroom.jpg" alt="교실에서 스마트폰을 보는 학생들" draggable="false">`,
  classroomOld: () => `
    <svg viewBox="0 0 400 200" class="photo-svg" role="img" aria-label="교실에서 휴대폰을 보는 학생들">
      <rect width="400" height="200" fill="#e8eef5"/>
      <rect x="20" y="20" width="160" height="70" fill="#2f5a3b"/>
      <rect y="150" width="400" height="50" fill="#c9a77c"/>
      ${[70, 170, 270, 350].map((x, i) => `
        <circle cx="${x}" cy="${105 - (i % 2) * 6}" r="20" fill="#ffd9b8"/>
        <path d="M${x - 22} ${102 - (i % 2) * 6} Q${x} ${70 - (i % 2) * 6} ${x + 22} ${102 - (i % 2) * 6}" fill="${['#3a2a22', '#222', '#6b3e26', '#2b2b2b'][i]}"/>
        <rect x="${x - 26}" y="${125 - (i % 2) * 6}" width="52" height="40" rx="14" fill="${['#253a6b', '#3b5998', '#253a6b', '#4a6fa5'][i]}"/>
        <rect x="${x - 8}" y="${128 - (i % 2) * 6}" width="16" height="22" rx="3" fill="#222"/>`).join('')}
    </svg>`,

  // AI 미션: AI가 만든 공원 그림 (오류 찾기)
  aiPark: () => photoScene('img/park.jpg', 'AI가 만든 공원 풍경', {
    hand: [16, 27, 13, 16], sign: [1, 46, 18, 17], clock: [56, 10, 13, 22], bench: [73, 57, 27, 33],
    tree: [80, 8, 20, 45], cloud: [40, 0, 18, 12], bird: [69, 1, 12, 11], dog: [64, 57, 10, 15], lamp: [7, 3, 9, 40],
  }, tag([57.5, 15, 10, 15], 'ov-clock', ART_CLOCK13)),
  aiParkOld: () => `
    <svg viewBox="0 0 800 480" class="scene-svg" role="img" aria-label="AI가 만든 공원 그림">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#e6f6ff"/></linearGradient></defs>
      <rect width="800" height="480" fill="url(#sky)"/>
      <rect y="330" width="800" height="150" fill="#7cc576"/>
      <g class="spot" data-id="cloud"><ellipse cx="140" cy="80" rx="60" ry="24" fill="#fff"/><ellipse cx="180" cy="66" rx="40" ry="22" fill="#fff"/></g>
      <g class="spot" data-id="bird"><path d="M560 70 q12 -12 24 0 q12 -12 24 0" stroke="#333" stroke-width="3" fill="none"/></g>
      <g class="spot" data-id="tree">
        <rect x="70" y="230" width="26" height="110" fill="#7a4e2c"/>
        <circle cx="83" cy="210" r="60" fill="#3f9b5c"/><circle cx="50" cy="240" r="34" fill="#4fb36d"/><circle cx="118" cy="236" r="34" fill="#4fb36d"/>
      </g>
      <g class="spot" data-id="clock">
        <rect x="640" y="120" width="70" height="230" fill="#c9b79c"/>
        <path d="M630 120 L675 70 L720 120 Z" fill="#a0522d"/>
        <circle cx="675" cy="165" r="30" fill="#fff" stroke="#555" stroke-width="4"/>
        <text x="675" y="149" text-anchor="middle" font-size="11" font-weight="700">13</text>
        <text x="696" y="170" text-anchor="middle" font-size="11" font-weight="700">7</text>
        <text x="675" y="191" text-anchor="middle" font-size="11" font-weight="700">2</text>
        <text x="653" y="170" text-anchor="middle" font-size="11" font-weight="700">9</text>
        <line x1="675" y1="165" x2="675" y2="146" stroke="#222" stroke-width="3"/><line x1="675" y1="165" x2="690" y2="160" stroke="#222" stroke-width="3"/><line x1="675" y1="165" x2="662" y2="176" stroke="#222" stroke-width="3"/>
      </g>
      <g class="spot" data-id="sign">
        <rect x="200" y="250" width="10" height="100" fill="#7a4e2c"/>
        <rect x="150" y="215" width="150" height="50" rx="6" fill="#fff8e1" stroke="#7a4e2c" stroke-width="3"/>
        <text x="225" y="236" text-anchor="middle" font-size="15" font-weight="700" fill="#5a4214">가상공웡</text>
        <text x="225" y="255" text-anchor="middle" font-size="12" fill="#5a4214">ㄴㅗㄹ이티 입구ㅇ</text>
      </g>
      <g class="spot" data-id="bench">
        <rect x="300" y="330" width="160" height="16" rx="4" fill="#a0522d"/>
        <rect x="300" y="300" width="160" height="12" rx="4" fill="#a0522d"/>
        <rect x="310" y="346" width="10" height="40" fill="#555"/><rect x="440" y="346" width="10" height="18" fill="#555"/>
        <rect x="372" y="346" width="10" height="40" fill="#555"/>
      </g>
      <g>
        <circle cx="540" cy="210" r="34" fill="#ffd9b8"/>
        <path d="M506 205 Q510 165 540 168 Q572 166 574 205 Q560 185 540 186 Q520 186 506 205 Z" fill="#3a2a22"/>
        <circle cx="528" cy="212" r="4"/><circle cx="552" cy="212" r="4"/>
        <path d="M530 226 Q540 234 550 226" stroke="#c0504d" stroke-width="3" fill="none"/>
        <rect x="510" y="244" width="60" height="90" rx="20" fill="#ff7b5c"/>
        <rect x="514" y="330" width="18" height="60" fill="#334"/><rect x="548" y="330" width="18" height="60" fill="#334"/>
        <path d="M566 262 L605 222" stroke="#ff7b5c" stroke-width="16" stroke-linecap="round"/>
      </g>
      <g class="spot" data-id="hand">
        <circle cx="612" cy="210" r="14" fill="#ffd9b8"/>
        ${[-50, -25, 0, 25, 50, 75].map(a => `<rect x="608" y="178" width="7" height="22" rx="3.5" fill="#ffd9b8" transform="rotate(${a} 612 210)"/>`).join('')}
      </g>
      <g class="spot" data-id="dog">
        <ellipse cx="250" cy="390" rx="36" ry="20" fill="#d9a066"/><circle cx="286" cy="372" r="16" fill="#d9a066"/>
        <ellipse cx="294" cy="362" rx="6" ry="10" fill="#a8743f"/><circle cx="290" cy="370" r="2.5"/>
        <rect x="226" y="400" width="7" height="20" fill="#d9a066"/><rect x="262" y="400" width="7" height="20" fill="#d9a066"/>
      </g>
      <g class="spot" data-id="lamp">
        <rect x="740" y="200" width="8" height="160" fill="#444"/><rect x="726" y="180" width="36" height="24" rx="4" fill="#ffe27a" stroke="#444" stroke-width="3"/>
      </g>
    </svg>`,


  // 지도용 섬 일러스트
  island: (kind, color) => {
    const icons = {
      news: `<g transform="translate(58 18)"><rect x="0" y="6" width="44" height="34" rx="3" fill="#fff" stroke="#1f1b4d" stroke-width="3"/><rect x="5" y="11" width="16" height="12" fill="${color}"/><path d="M25 13h14M25 19h14M5 28h34M5 34h26" stroke="#1f1b4d" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="4" r="9" fill="#ffd23f" stroke="#1f1b4d" stroke-width="3"/><path d="M44 8l7 7" stroke="#1f1b4d" stroke-width="4" stroke-linecap="round"/></g>`,
      footprint: `<g transform="translate(60 14)" fill="${color}" stroke="#1f1b4d" stroke-width="3"><ellipse cx="12" cy="28" rx="9" ry="13"/><circle cx="6" cy="10" r="3.5"/><circle cx="13" cy="8" r="3.5"/><circle cx="20" cy="11" r="3"/><ellipse cx="34" cy="20" rx="9" ry="13"/><circle cx="28" cy="2" r="3.5"/><circle cx="35" cy="0" r="3.5"/><circle cx="42" cy="3" r="3"/></g>`,
      phishing: `<g transform="translate(62 10)"><rect x="0" y="4" width="30" height="46" rx="6" fill="#fff" stroke="#1f1b4d" stroke-width="3"/><rect x="5" y="12" width="20" height="10" rx="3" fill="${color}"/><path d="M42 0v24a8 8 0 1 1-16 0" fill="none" stroke="#1f1b4d" stroke-width="4" stroke-linecap="round"/><path d="M26 24l-4-5" stroke="#1f1b4d" stroke-width="4" stroke-linecap="round"/></g>`,
      ai: `<g transform="translate(60 12)"><path d="M22 0v8" stroke="#1f1b4d" stroke-width="3"/><circle cx="22" cy="0" r="4" fill="#ffd23f" stroke="#1f1b4d" stroke-width="2.5"/><rect x="2" y="8" width="40" height="32" rx="9" fill="#fff" stroke="#1f1b4d" stroke-width="3"/><circle cx="15" cy="23" r="5" fill="${color}"/><circle cx="29" cy="23" r="5" fill="${color}"/><path d="M15 33h14" stroke="#1f1b4d" stroke-width="3" stroke-linecap="round"/></g>`,
      start: `<g transform="translate(66 6)"><path d="M6 4v46" stroke="#1f1b4d" stroke-width="4" stroke-linecap="round"/><path d="M8 6h26l-7 9 7 9H8z" fill="#ff4f6d" stroke="#1f1b4d" stroke-width="3" stroke-linejoin="round"/></g>`,
      goal: `<g transform="translate(56 14)"><rect x="0" y="16" width="48" height="28" rx="4" fill="#c7772f" stroke="#1f1b4d" stroke-width="3"/><path d="M0 22q24-26 48 0" fill="#e0913f" stroke="#1f1b4d" stroke-width="3"/><rect x="20" y="20" width="8" height="10" rx="2" fill="#ffd23f" stroke="#1f1b4d" stroke-width="2.5"/><path d="M0 30h48" stroke="#1f1b4d" stroke-width="3"/></g>`,
    };
    return `<svg viewBox="0 0 160 110" class="island" aria-hidden="true">
      <ellipse cx="80" cy="84" rx="74" ry="22" fill="#bdeefe" opacity=".9"/>
      <ellipse cx="80" cy="80" rx="62" ry="19" fill="#f6d58e" stroke="#1f1b4d" stroke-width="3"/>
      <path d="M26 76q8-26 54-28q46 2 54 28q-54 12-108 0z" fill="${color}" stroke="#1f1b4d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M40 70q40 8 80 0" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
      ${icons[kind]}
    </svg>`;
  },

  // 한 가지 선 굵기의 작은 아이콘
  icon: name => {
    const d = {
      heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
      comment: 'M5 5h14v10H9l-4 4z',
      share: 'M12 4v11M7 9l5-5 5 5M5 14v5h14v-5',
      more: 'M6 12h.01M12 12h.01M18 12h.01',
      chev: 'M15 5l-7 7 7 7',
      signal: 'M5 18v-2M9 18v-5M13 18v-8M17 18V7',
    }[name];
    return `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  },

  chest: () => `
    <svg viewBox="0 0 240 210" class="chest" role="img" aria-label="보물 상자">
      <circle class="glow" cx="120" cy="104" r="92" fill="#ffd23f"/>
      <g class="loot">
        <circle cx="92" cy="100" r="15" fill="#ffd23f" stroke="#1f1b4d" stroke-width="3"/>
        <circle cx="120" cy="92" r="15" fill="#ffd23f" stroke="#1f1b4d" stroke-width="3"/>
        <circle cx="148" cy="100" r="15" fill="#ffd23f" stroke="#1f1b4d" stroke-width="3"/>
        <rect x="104" y="72" width="32" height="22" rx="4" fill="#fff" stroke="#1f1b4d" stroke-width="3"/>
        <path d="M110 80h20M110 86h14" stroke="#1f1b4d" stroke-width="2.5" stroke-linecap="round"/>
      </g>
      <rect x="40" y="104" width="160" height="84" rx="10" fill="#c7772f" stroke="#1f1b4d" stroke-width="4"/>
      <rect x="40" y="128" width="160" height="12" fill="#a85f22" stroke="#1f1b4d" stroke-width="3"/>
      <rect x="106" y="120" width="28" height="34" rx="6" fill="#ffd23f" stroke="#1f1b4d" stroke-width="3"/>
      <circle cx="120" cy="134" r="4" fill="#1f1b4d"/><path d="M120 136v8" stroke="#1f1b4d" stroke-width="3" stroke-linecap="round"/>
      <g class="lid">
        <path d="M40 106 Q40 56 120 56 Q200 56 200 106 Z" fill="#e0913f" stroke="#1f1b4d" stroke-width="4" stroke-linejoin="round"/>
        <path d="M70 62v44M170 62v44" stroke="#1f1b4d" stroke-width="3"/>
      </g>
    </svg>`,

  phoneShell: inner => `<div class="phone-shell"><div class="phone-status" aria-hidden="true"><span>9:41</span><span class="ps-right">${ART.icon('signal')}<i class="battery"></i></span></div><div class="phone-notch"></div>${inner}<div class="phone-home" aria-hidden="true"></div></div>`,
};

// 문자 속 주소를 실제 문자 앱처럼 링크 모양으로 표시
const linkify = text => text.replace(/([a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)+\/[A-Za-z0-9\/_-]*)/g, '<u class="lnk">$1</u>');
