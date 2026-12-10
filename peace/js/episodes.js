/* 다음 컷은 너야: 4화 내용. 등장인물과 학교는 모두 가상입니다. */
const C = (id, x, expr, o = {}) => ({ id, x, expr, ...o });

const EPISODES_BASE = [
  /* ================= 1화 ================= */
  {
    id: 'ep1', no: 1, title: '그냥 장난이었어', sub: '장난과 폭력 사이의 선', color: '#ff6b5b', word: '멈추고', badge: '공감',
    notes: [
      { t: '장난과 폭력의 기준', b: '기준은 내 의도가 아니라 상대가 어떻게 느끼는지예요. 상대가 싫어하는데 계속하면 장난이 아니라 폭력이 될 수 있어요.' },
      { t: '이런 신호를 봐요', b: '상대가 웃지 않거나 자리를 피할 때, "하지 마"라고 할 때, 여럿이 한 명에게 몰릴 때, 같은 일이 반복될 때는 멈춰요.' },
    ],
    high: [{ t: '심화: 법이 말하는 학교폭력', b: '학교폭력예방법은 학생을 대상으로 한 폭행, 협박, 명예훼손과 모욕, 따돌림, 사이버 따돌림 등으로 몸과 마음, 재산에 피해를 주는 행위를 학교폭력으로 봐요. "장난이었다"는 말로 책임이 사라지지 않아요.' }],
    opening: [
      { bg: 'classroom', cast: [C('taeo', 22, 'smirk'), C('jiu', 52, 'sad'), C('minjae', 80, 'happy', { flip: true })], say: [{ x: 24, y: 6, t: '야 거북이~ 오늘도 꼴찌냐? ㅋㅋ' }], sfx: [{ x: 74, y: 8, t: '킥킥' }] },
      { bg: 'classroom', h: 200, cast: [C('jiu', 50, 'worried', { s: 1.25 })], say: [{ x: 76, y: 14, t: '아, 하하...', kind: 'small' }], cap: '지우는 웃는 척했다. 벌써 일주일째다.' },
      { bg: 'blank', h: 190, cast: [C('haram', 50, 'worried', { s: 1.2 })], cap: '나는 그냥 장난이라고 생각했다. 정말 그럴까?' },
    ],
    rounds: [
      {
        type: 'lens', title: '속마음 돋보기',
        intro: '인물을 눌러 겉으로 한 말 뒤에 숨은 속마음을 확인하세요. 모두 확인하면 질문이 나와요.',
        scenes: [
          {
            bg: 'classroom',
            people: [
              { id: 'taeo', expr: 'smirk', say: '그냥 장난이잖아~', think: '다들 웃으니까 괜찮겠지.' },
              { id: 'jiu', expr: 'calm', say: '아, 하하...', think: '그만했으면 좋겠어. 내일 학교 오기 싫다.', hurt: true },
              { id: 'minjae', expr: 'happy', say: 'ㅋㅋㅋ', think: '나도 웃어야 다음에 안 찍히겠지.' },
            ],
            reasons: [
              { t: '상대가 싫어하는데 계속해요', ok: true }, { t: '여럿이 한 명을 놀려요', ok: true },
              { t: '일주일째 반복되고 있어요', ok: true }, { t: '지우도 웃었으니 괜찮아요', ok: false },
            ],
          },
          {
            bg: 'hallway',
            people: [
              { id: 'seoyeon', expr: 'smirk', say: '지우 프사 봤어? ㅋㅋ', think: '나도 놀림 받을까 봐 먼저 말하는 거야.' },
              { id: 'jiu', expr: 'sad', say: '...', think: '사진 내려야 하나. 아무도 내 편이 없어.', hurt: true },
              { id: 'taeo', expr: 'happy', say: '그거 캡처해서 올리자', think: '재밌잖아. 별일 아니야.' },
            ],
            reasons: [
              { t: '허락 없이 사진을 퍼뜨리려 해요', ok: true }, { t: '없는 데서 놀림거리로 만들어요', ok: true },
              { t: '지우가 대답을 안 해서 그래요', ok: false }, { t: '웃기니까 괜찮아요', ok: false },
            ],
          },
        ],
      },
      {
        type: 'rewrite', title: '말풍선 고쳐 쓰기',
        intro: '날카로운 말풍선을 따뜻한 말로 다시 써요. 낱말 카드를 눌러 말풍선에 넣고, 온도계를 따뜻하게 채우세요.',
        prompts: [
          { who: 'taeo', sit: '체육 시간에 지우가 늦게 들어왔어요.', orig: '야 거북이, 또 꼴찌냐?', tiles: [['천천히 와도 괜찮아', 2], ['거북이', -3], ['같이 가자', 2], ['또 꼴찌냐', -3], ['오늘 힘들었어?', 2], ['ㅋㅋ', -1]], best: '천천히 와도 괜찮아. 같이 가자.' },
          { who: 'seoyeon', sit: '지우가 새 옷을 입고 왔어요.', orig: '그 옷 뭐야? 진짜 촌스럽다', tiles: [['새 옷이네', 1], ['촌스럽다', -3], ['잘 어울린다', 2], ['어디서 샀냐 ㅋ', -2], ['나는 이런 색도 좋아', 2], ['뭐야 그게', -2]], best: '새 옷이네! 잘 어울린다.' },
          { who: 'minjae', sit: '모둠을 정하는데 지우가 혼자 남았어요.', orig: '너 같은 애랑은 조 하기 싫어', tiles: [['우리 조로 와', 2], ['너 같은 애', -3], ['같이 하자', 2], ['싫어', -3], ['네가 잘하는 거 알려 줘', 2], ['어쩔 수 없지 뭐', -1]], best: '우리 조로 와. 같이 하자.' },
        ],
      },
      {
        type: 'nextcut', title: '다음 컷은 너야',
        intro: '다음 컷은 네가 정해요. 고르는 대로 이야기가 그려져요.',
        start: 'n1',
        nodes: {
          n1: { cut: { bg: 'classroom', cast: [C('taeo', 25, 'smirk'), C('jiu', 55, 'sad'), C('haram', 84, 'worried', { flip: true, tag: 1 })], say: [{ x: 27, y: 6, t: '거북아 내 가방도 들어 줘 ㅋㅋ' }] }, text: '태오가 또 지우를 놀린다. 다들 웃는다. 너는?',
            choices: [
              { t: '"그만해. 지우 싫어하잖아." 하고 말한다', good: true, go: 'n2a' },
              { t: '쉬는 시간에 지우에게 "괜찮아?" 하고 묻는다', good: true, go: 'n2c' },
              { t: '분위기 깨기 싫어서 같이 웃는다', good: false, go: 'n2b' },
            ] },
          n2a: { cut: { bg: 'classroom', cast: [C('taeo', 30, 'shock'), C('haram', 72, 'brave', { flip: true })], say: [{ x: 30, y: 6, t: '아... 장난이었는데.' }] }, text: '태오가 멈칫한다. 다음 말은?',
            choices: [
              { t: '"장난도 상대가 싫으면 멈춰야 해."', good: true, go: 'endS' },
              { t: '"너 쌤한테 다 이를 거야!" 하고 소리친다', good: false, go: 'endB' },
            ] },
          n2b: { cut: { bg: 'classroom', h: 210, cast: [C('jiu', 50, 'cry', { s: 1.2 })], cap: '그날 이후 지우는 점심을 혼자 먹었다.' }, text: '이대로 괜찮을까?',
            choices: [
              { t: '지금이라도 지우에게 다가가 말을 건다', good: true, go: 'endB' },
              { t: '나와 상관없는 일이라고 생각한다', good: false, go: 'endC' },
            ] },
          n2c: { cut: { bg: 'hallway', cast: [C('jiu', 34, 'worried'), C('haram', 68, 'calm', { flip: true })], say: [{ x: 34, y: 6, t: '사실... 좀 힘들어.' }] }, text: '지우가 속마음을 꺼냈다.',
            choices: [
              { t: '"같이 선생님께 말씀드릴까? 내가 옆에 있을게."', good: true, go: 'endS' },
              { t: '"그냥 참아. 곧 지나갈 거야."', good: false, go: 'endB' },
            ] },
        },
        endings: {
          endS: { grade: 'S', title: '교실이 조금 따뜻해졌다', cut: { bg: 'classroom', cast: [C('jiu', 30, 'happy'), C('haram', 56, 'happy'), C('taeo', 82, 'sad', { flip: true })], cap: '한 사람이 멈추자 웃음이 멈췄다. 지우는 다시 고개를 들었다.' } },
          endB: { grade: 'B', title: '늦었지만 아직 끝나지 않았다', cut: { bg: 'classroom', cast: [C('jiu', 40, 'worried'), C('haram', 66, 'worried', { flip: true })], cap: '말이 서툴렀지만, 지우 곁에 누군가 있다는 것만은 전해졌다.' } },
          endC: { grade: 'C', title: '아무도 멈추지 않았다', cut: { bg: 'classroom', cast: [C('jiu', 50, 'cry')], cap: '웃음소리 속에서 지우의 자리만 점점 비어 갔다. 다시 해 보면 다른 컷을 그릴 수 있어요.' } },
        },
      },
    ],
  },

  /* ================= 2화 ================= */
  {
    id: 'ep2', no: 2, title: '단톡방의 밤', sub: '사이버폭력과 증거 남기기', color: '#4c6ef5', word: '기록하고', badge: '기록',
    notes: [
      { t: '단톡방도 교실이에요', b: '한 명만 빼고 방을 만들거나, 일부러 답을 안 하거나, 초대한 뒤 다 같이 나가 버리거나, 사진을 허락 없이 올리는 것도 사이버 따돌림이 될 수 있어요.' },
      { t: '증거는 이렇게', b: '날짜, 보낸 사람, 내용이 모두 보이게 캡처해요. 증거는 퍼뜨리지 말고 보호자나 선생님께만 보여 줘요.' },
    ],
    high: [{ t: '심화: 사진과 딥페이크', b: '허락 없이 사진을 퍼뜨리거나 얼굴을 합성한 영상을 만드는 것도 학교폭력이 될 수 있어요. 성적인 합성물은 만들거나 퍼뜨리는 것은 물론, 알면서 갖고 있거나 보기만 해도 처벌받아요.' }],
    opening: [
      { bg: 'night', cast: [C('haram', 50, 'worried', { phone: true, s: 1.2 })], sfx: [{ x: 70, y: 14, t: '띠링 띠링', r: 8 }], cap: '밤 11시 40분. 우리 반 단톡방이 시끄럽다.' },
      { bg: 'night', h: 200, cast: [C('jiu', 50, 'cry', { phone: true, s: 1.15 })], cap: '같은 시각, 지우도 그 단톡방을 보고 있었다.' },
    ],
    rounds: [
      {
        type: 'groupchat', title: '단톡방 실시간 대응',
        intro: '단톡방에 메시지가 올라와요. 문제가 되는 메시지가 보이면 알맞은 행동 카드를 눌러요. 괜찮은 메시지에는 아무것도 하지 않아도 돼요.',
        room: '2반 단톡방 (24)',
        cards: [
          { id: 'capture', t: '캡처해 두기', d: '날짜와 함께 증거 남기기' },
          { id: 'support', t: '지우 편 들기', d: '"그만해, 지우 싫어해"' },
          { id: 'tell', t: '어른에게 알리기', d: '보호자, 선생님, 117' },
          { id: 'laugh', t: 'ㅋㅋ 따라 치기', d: '분위기 맞추기' },
        ],
        messages: [
          { who: 'seoyeon', t: '내일 수행평가 몇 시까지지?', ok: [] },
          { who: 'taeo', t: '야 이거 봐 ㅋㅋㅋ (지우 몰래 찍은 사진)', ok: ['capture', 'support', 'tell'], why: '허락 없이 찍은 사진을 올리는 것은 사이버폭력이에요.' },
          { who: 'minjae', t: 'ㅋㅋㅋ 표정 뭐냐', ok: ['support', 'capture'], why: '함께 비웃는 것도 따돌림에 가담하는 거예요.' },
          { who: 'extra', t: '내일 체육복 입고 와야 함', ok: [] },
          { who: 'taeo', t: '지우는 이 방에서 빼자 ㅋㅋ', ok: ['support', 'tell'], why: '한 명만 빼는 것은 사이버 따돌림이에요.' },
          { who: 'system', t: '태오님이 지우님을 내보냈습니다.', ok: ['capture', 'tell'], why: '내보낸 기록도 중요한 증거예요.' },
          { who: 'seoyeon', t: '나 숙제 다 했다~', ok: [] },
          { who: 'minjae', t: '내일 지우 반응 보자 ㅋㅋ', ok: ['tell', 'support', 'capture'], why: '다음 괴롭힘을 예고하고 있어요. 어른에게 알려요.' },
        ],
      },
      {
        type: 'crop', title: '증거 캡처 만들기',
        intro: '선생님께 보여 줄 캡처를 만들어요. 캡처할 부분의 첫 줄과 마지막 줄을 차례로 누르세요. 날짜, 보낸 사람, 문제 메시지가 모두 들어가야 해요.',
        rows: [
          { k: 'date', t: '2026년 11월 18일 화요일', need: true },
          { who: '서연', time: '23:38', t: '내일 수행평가 몇 시까지지?' },
          { who: '태오', time: '23:40', t: '야 이거 봐 ㅋㅋㅋ (사진)', need: true },
          { who: '민재', time: '23:41', t: 'ㅋㅋㅋ 표정 뭐냐', need: true },
          { who: '태오', time: '23:42', t: '지우는 이 방에서 빼자 ㅋㅋ', need: true },
          { k: 'sys', time: '23:42', t: '태오님이 지우님을 내보냈습니다.', need: true },
          { who: '서연', time: '23:50', t: '나 숙제 다 했다~' },
        ],
        after: {
          q: '이 캡처를 어떻게 할까요?',
          opts: [
            { t: '보호자나 선생님께만 보여 준다', ok: true, why: '증거는 도와줄 어른에게만 전해요.' },
            { t: '단톡방에 다시 올려서 태오를 망신 준다', ok: false, why: '퍼뜨리면 또 다른 피해가 생기고 맞대응이 될 수 있어요.' },
            { t: '다른 반 친구들에게 보내 소문낸다', ok: false, why: '지우의 사진이 더 퍼지게 돼요.' },
          ],
        },
      },
      {
        type: 'nextcut', title: '다음 컷은 너야', intro: '지우에게서 개인 메시지가 왔어요. 다음 컷은 네가 정해요.', start: 'n1',
        nodes: {
          n1: { cut: { bg: 'night', cast: [C('haram', 50, 'shock', { phone: true, s: 1.15 })], say: [{ x: 50, y: 6, t: '[지우] 나 내일 학교 가기 싫어', kind: 'chat' }] }, text: '어떻게 답할까?',
            choices: [
              { t: '"무슨 일 있어? 내가 들을게."', good: true, go: 'n2a' },
              { t: '읽고 답하지 않는다', good: false, go: 'n2b' },
              { t: '"ㅋㅋ 단톡 봤어?"', good: false, go: 'n2b' },
            ] },
          n2a: { cut: { bg: 'night', cast: [C('jiu', 50, 'cry', { phone: true, s: 1.15 })], say: [{ x: 50, y: 6, t: '[지우] 단톡방 일 때문에... 너무 창피해', kind: 'chat' }] }, text: '지우가 털어놓았다.',
            choices: [
              { t: '"캡처 같이 정리해서 내일 선생님께 가자."', good: true, go: 'endS' },
              { t: '"걔네한테 똑같이 욕해 주자!"', good: false, go: 'endB' },
            ] },
          n2b: { cut: { bg: 'classroom', h: 210, cast: [C('haram', 70, 'worried', { flip: true })], cap: '다음 날 아침, 지우의 자리가 비어 있었다.' }, text: '이제 어떻게 할까?',
            choices: [
              { t: '지금이라도 "괜찮아?" 하고 연락한다', good: true, go: 'endB' },
              { t: '단톡방 분위기에 맞춘다', good: false, go: 'endC' },
            ] },
        },
        endings: {
          endS: { grade: 'S', title: '증거는 지우를 지켰다', cut: { bg: 'counsel', cast: [C('jiu', 30, 'calm'), C('haram', 55, 'brave'), C('teacher', 80, 'calm', { flip: true })], cap: '선생님은 캡처를 보고 바로 움직였다. 사진은 내려갔고, 지우는 혼자가 아니었다.' } },
          endB: { grade: 'B', title: '마음은 전해졌지만', cut: { bg: 'night', cast: [C('haram', 50, 'worried', { phone: true })], cap: '맞대응이나 늦은 연락은 상처를 다 막지 못했다. 그래도 아직 할 수 있는 일이 있다.' } },
          endC: { grade: 'C', title: '단톡방은 계속 시끄러웠다', cut: { bg: 'night', cast: [C('jiu', 50, 'cry')], cap: '아무도 기록하지 않았고, 아무도 알리지 않았다. 다시 해 보면 다른 컷을 그릴 수 있어요.' } },
        },
      },
    ],
  },

  /* ================= 3화 ================= */
  {
    id: 'ep3', no: 3, title: '복도의 구경꾼', sub: '구경꾼에서 방어자로', color: '#12b886', word: '함께하고', badge: '용기',
    notes: [
      { t: '구경꾼 효과', b: '보는 사람이 많을수록 "누군가 하겠지" 하고 아무도 나서지 않기 쉬워요. 그 "누군가"가 내가 되면 돼요.' },
      { t: '도움을 주는 5가지 방법', b: '주의 돌리기, 도움 요청하기, 기록하기, 나중에 위로하기, 직접 말하기. 정답은 하나가 아니에요. 나에게 안전한 방법을 골라요.' },
    ],
    high: [{ t: '심화: 구경도 영향을 줘요', b: '법에서 가해학생은 학교폭력을 직접 한 학생뿐 아니라 그 행위에 가담한 학생도 포함해요. 옆에서 부추기거나 영상을 찍어 퍼뜨리는 것도 가담이 될 수 있어요.' }],
    opening: [
      { bg: 'hallway', cast: [C('taeo', 30, 'smirk'), C('jiu', 56, 'worried'), C('extra', 80, 'calm', { s: .8, flip: true }), C('extra', 92, 'calm', { s: .75, flip: true })], say: [{ x: 30, y: 6, t: '가방 찾고 싶으면 따라와 봐~' }], sfx: [{ x: 76, y: 12, t: '웅성웅성' }] },
      { bg: 'hallway', h: 200, cast: [C('haram', 50, 'worried', { s: 1.2 })], cap: '복도에 열 명도 넘게 있었다. 다들 보기만 했다. 나도.' },
    ],
    rounds: [
      {
        type: 'crowd', title: '용기 전파',
        intro: '복도에 구경꾼 12명이 있어요. 네 행동이 다른 친구들의 용기를 깨워요. 세 번의 선택으로 몇 명이나 함께하게 될까요?',
        turns: [
          { q: '지금 할 수 있는 첫 행동은?', opts: [
            { t: '"지우야! 선생님이 교무실로 오래!" 하고 부른다', tag: '주의 돌리기', v: 4 },
            { t: '"그만해, 가방 돌려줘." 하고 말한다', tag: '직접 말하기', v: 3 },
            { t: '휴대폰으로 찍어서 단톡에 올린다', tag: '구경', v: -3 },
            { t: '못 본 척 지나간다', tag: '구경', v: -2 },
          ] },
          { q: '태오가 멈추지 않는다. 다음은?', opts: [
            { t: '근처 선생님께 바로 알린다', tag: '도움 요청', v: 4 },
            { t: '옆 친구들에게 "같이 말하자" 한다', tag: '함께하기', v: 3 },
            { t: '태오 가방을 똑같이 빼앗는다', tag: '보복', v: -3 },
            { t: '"나랑 상관없어."', tag: '구경', v: -2 },
          ] },
          { q: '일이 끝난 뒤에는?', opts: [
            { t: '지우에게 "괜찮아? 네 잘못 아니야." 하고 말한다', tag: '나중에 위로', v: 4 },
            { t: '본 일을 날짜와 함께 적어 둔다', tag: '기록하기', v: 3 },
            { t: '"너도 좀 바뀌어 봐." 하고 말한다', tag: '피해자 탓', v: -3 },
            { t: '없던 일처럼 행동한다', tag: '구경', v: -2 },
          ] },
        ],
      },
      {
        type: 'memory', title: '5가지 도움 카드 짝 맞추기',
        intro: '카드를 두 장씩 뒤집어 도움 방법과 알맞은 행동의 짝을 찾아요. 적게 뒤집을수록 좋아요.',
        pairs: [
          ['주의 돌리기', '"지우야, 같이 매점 가자!"'],
          ['도움 요청하기', '선생님께 바로 알리기'],
          ['기록하기', '날짜와 함께 캡처해 두고 퍼뜨리지 않기'],
          ['나중에 위로하기', '"괜찮아? 네 잘못 아니야."'],
          ['직접 말하기', '"그만해. 걔 싫어하잖아."'],
        ],
      },
      {
        type: 'nextcut', title: '다음 컷은 너야', intro: '다음 날 교실. 다음 컷은 네가 정해요.', start: 'n1',
        nodes: {
          n1: { cut: { bg: 'classroom', cast: [C('taeo', 22, 'smirk'), C('jiu', 48, 'sad'), C('seoyeon', 76, 'worried', { flip: true })], say: [{ x: 76, y: 6, t: '(하람아, 우리 어떡하지?)', kind: 'think' }] }, text: '태오가 또 지우 자리로 간다. 서연이가 눈짓을 보낸다.',
            choices: [
              { t: '서연이와 함께 지우 옆자리에 가서 앉는다', good: true, go: 'n2a' },
              { t: '혼자 태오에게 가서 멱살을 잡는다', good: false, go: 'n2b' },
              { t: '모른 척 휴대폰을 본다', good: false, go: 'n2c' },
            ] },
          n2a: { cut: { bg: 'classroom', cast: [C('jiu', 30, 'calm'), C('haram', 55, 'brave'), C('seoyeon', 80, 'brave', { flip: true })], say: [{ x: 55, y: 6, t: '지우야, 우리랑 같이 하자.' }] }, text: '태오가 머쓱하게 서 있다.',
            choices: [
              { t: '"태오야, 너도 같이 할래? 대신 놀리는 건 그만."', good: true, go: 'endS' },
              { t: '"저리 가. 너랑은 안 놀아."', good: false, go: 'endB' },
            ] },
          n2b: { cut: { bg: 'classroom', cast: [C('taeo', 35, 'angry'), C('haram', 65, 'angry', { flip: true })], sfx: [{ x: 50, y: 10, t: '쾅!' }], cap: '싸움이 났다. 이번엔 내가 학교폭력 사안의 당사자가 될 수도 있다.' }, text: '이제 어떻게 할까?',
            choices: [
              { t: '손을 놓고 선생님께 상황을 알린다', good: true, go: 'endB' },
              { t: '끝까지 맞선다', good: false, go: 'endC' },
            ] },
          n2c: { cut: { bg: 'classroom', h: 210, cast: [C('jiu', 50, 'cry', { s: 1.2 })], cap: '오늘도 아무도 지우 편에 서지 않았다.' }, text: '쉬는 시간이 끝나 간다.',
            choices: [
              { t: '수업이 끝나고 지우에게 먼저 말을 건다', good: true, go: 'endB' },
              { t: '내일도 모른 척한다', good: false, go: 'endC' },
            ] },
        },
        endings: {
          endS: { grade: 'S', title: '한 명이 둘이 되고, 둘이 반이 되었다', cut: { bg: 'classroom', cast: [C('seoyeon', 18, 'happy'), C('jiu', 40, 'happy'), C('haram', 62, 'happy'), C('taeo', 84, 'calm', { flip: true })], cap: '함께 선 친구가 늘자 놀림은 설 자리를 잃었다.' } },
          endB: { grade: 'B', title: '용기는 있었지만', cut: { bg: 'classroom', cast: [C('haram', 50, 'worried')], cap: '편을 가르거나 주먹을 쓰는 대신, 함께하고 알리는 방법이 더 안전하다.' } },
          endC: { grade: 'C', title: '복도는 오늘도 조용했다', cut: { bg: 'hallway', cast: [C('jiu', 50, 'cry')], cap: '싸움이나 침묵은 지우를 지키지 못했다. 다시 해 보면 다른 컷을 그릴 수 있어요.' } },
        },
      },
    ],
  },

  /* ================= 4화 ================= */
  {
    id: 'ep4', no: 4, title: '도움을 부르는 길', sub: '알리기와 관계 회복', color: '#f59f00', word: '알린다', badge: '연결',
    notes: [
      { t: '도움을 요청할 곳', b: '담임 선생님, 상담 선생님(Wee클래스), 보호자에게 알려요. 117 학교폭력 신고센터는 24시간 전화 117, 문자 #0117로 신고와 상담을 받아요. 지금 위험하면 112.' },
      { t: '알리는 건 고자질이 아니에요', b: '알리는 것은 친구를 지키고 더 큰 피해를 막는 일이에요. 신고한 학생에게 접촉하거나 보복하는 것을 막는 조치도 있어요.' },
      { t: '진짜 사과', b: '변명 없이 잘못을 인정하고, 상대의 마음을 헤아리고, 다시 하지 않겠다고 약속해요. 사과를 받을지는 상대가 정해요.' },
    ],
    high: [{ t: '심화: 학교폭력 기록과 진로', b: '가해학생 조치는 학교생활기록부에 기록돼요. 2026학년도 대입부터는 수시와 정시 모든 전형에 반영되고, 전학 조치 기록은 졸업 뒤 4년까지 남아요.' }],
    opening: [
      { bg: 'counsel', cast: [C('haram', 35, 'worried'), C('teacher', 72, 'calm', { flip: true })], say: [{ x: 72, y: 6, t: '하람아, 무슨 일 있니?' }] },
      { bg: 'blank', h: 190, cast: [C('haram', 50, 'brave', { s: 1.2 })], cap: '말해야 할까. 고자질쟁이가 되는 건 아닐까.' },
    ],
    rounds: [
      {
        type: 'route', title: '도움 길찾기',
        intro: '상황에 맞는 도움 장소까지 길을 이어요. 내 위치에서 시작해 옆 칸을 차례로 누르면 길이 그려져요.',
        map: [
          'S..#..',
          '.#..O.',
          '..#...',
          'W...#P',
          '.#H...',
          '..#.T.',
        ],
        places: { O: { t: '교무실', d: '담임 선생님' }, W: { t: '상담실', d: 'Wee클래스' }, H: { t: '집', d: '보호자' }, T: { t: '117', d: '신고센터 전화, 문자' }, P: { t: '112', d: '긴급 신고' } },
        cases: [
          { t: '운동장에서 형들이 돈을 내놓으라며 위협하고 있어요. 지금 위험해요.', ok: ['P', 'O'], why: '지금 위험하면 112나 바로 가까운 선생님이에요.' },
          { t: '몇 주째 단톡방에서 놀림을 받고 있어요.', ok: ['O', 'T', 'H'], why: '선생님, 보호자, 117 모두 도와줄 수 있어요.' },
          { t: '친구가 괴롭힘당하는 걸 봤는데 보복이 무서워요.', ok: ['T', 'O', 'W'], why: '117이나 선생님께 알리면 신고한 사람도 보호받아요.' },
          { t: '요즘 마음이 너무 힘들고 잠이 안 와요.', ok: ['W', 'H'], why: '상담 선생님과 보호자에게 마음을 털어놓아요.' },
        ],
      },
      {
        type: 'apology', title: '진짜 사과 저울',
        intro: '태오가 사과를 준비하고 있어요. 문장 카드를 골라 진짜 사과 쪽이나 핑계 쪽 접시에 올려요.',
        items: [
          { t: '네가 많이 싫었을 텐데 미안해.', real: true },
          { t: '장난이었는데 왜 그렇게 예민해?', real: false },
          { t: '내 잘못이야. 변명하지 않을게.', real: true },
          { t: '미안하다고 했잖아. 됐지?', real: false },
          { t: '다시는 그러지 않을게.', real: true },
          { t: '너도 잘못한 거 있잖아.', real: false },
          { t: '네 마음이 풀릴 때까지 기다릴게.', real: true },
          { t: '선생님이 사과하래서 하는 거야.', real: false },
        ],
      },
      {
        type: 'nextcut', title: '다음 컷은 너야', intro: '마지막 컷. 다음 컷은 네가 정해요.', start: 'n1',
        nodes: {
          n1: { cut: { bg: 'counsel', cast: [C('haram', 30, 'worried'), C('teacher', 72, 'calm', { flip: true })], say: [{ x: 72, y: 6, t: '천천히 말해도 돼.' }] }, text: '선생님 앞에 섰다. 어떻게 말할까?',
            choices: [
              { t: '본 일과 캡처를 있는 그대로 말씀드린다', good: true, go: 'n2a' },
              { t: '"아니에요, 별일 없어요." 하고 나온다', good: false, go: 'n2b' },
            ] },
          n2a: { cut: { bg: 'counsel', cast: [C('jiu', 22, 'calm'), C('teacher', 50, 'calm'), C('taeo', 78, 'sad', { flip: true })], say: [{ x: 50, y: 6, t: '서로 이야기해 볼까?' }] }, text: '선생님이 회복을 위한 대화 자리를 만들었다. 지우는 무엇이 필요할까?',
            choices: [
              { t: '지우가 원하는 만큼만 말하고, 결정은 지우가 하게 돕는다', good: true, go: 'endS' },
              { t: '빨리 화해하라고 지우를 재촉한다', good: false, go: 'endB' },
            ] },
          n2b: { cut: { bg: 'hallway', h: 210, cast: [C('haram', 50, 'worried', { s: 1.15 })], cap: '말하지 못한 마음이 계속 걸렸다.' }, text: '다시 용기를 낼까?',
            choices: [
              { t: '117에 문자로 상담을 먼저 해 본다', good: true, go: 'endB' },
              { t: '그냥 잊기로 한다', good: false, go: 'endC' },
            ] },
        },
        endings: {
          endS: { grade: 'S', title: '다음 컷은, 우리 반 모두의 것', cut: { bg: 'classroom', cast: [C('seoyeon', 16, 'happy'), C('jiu', 36, 'happy'), C('haram', 58, 'happy'), C('taeo', 80, 'calm', { flip: true })], cap: '알렸기 때문에 멈출 수 있었고, 존중했기 때문에 다시 시작할 수 있었다.' } },
          endB: { grade: 'B', title: '천천히, 그래도 앞으로', cut: { bg: 'counsel', cast: [C('haram', 50, 'calm')], cap: '회복은 재촉한다고 빨라지지 않는다. 그래도 알리기 시작한 순간부터 길이 생겼다.' } },
          endC: { grade: 'C', title: '말하지 못한 컷', cut: { bg: 'night', cast: [C('haram', 50, 'sad')], cap: '혼자 품은 비밀은 무거웠다. 다시 해 보면 다른 컷을 그릴 수 있어요.' } },
        },
      },
    ],
  },
];

/* ================= 학교급 맞춤 ================= */
const SCHOOL_LEVELS = {
  1: { name: '초등', desc: '쉬운 말, 넉넉한 시간', minPledge: 8, chatSec: 9 },
  2: { name: '중등', desc: '기본 이야기와 문항', minPledge: 10, chatSec: 7 },
  3: { name: '고등', desc: '심화 노트: 법, 기록, 디지털 성범죄', minPledge: 20, chatSec: 5 },
};
const LEVEL_COUNTS = {
  1: { lens: 1, rewrite: 2, groupchat: 6, memory: 4, route: 2, apology: 6 },
  2: { lens: 2, rewrite: 3, groupchat: 8, memory: 5, route: 3, apology: 8 },
  3: { lens: 2, rewrite: 3, groupchat: 8, memory: 5, route: 4, apology: 8 },
};
const LEVEL_TEXT = {
  1: [['수행평가', '숙제'], ['사이버 따돌림이에요', '온라인 따돌림이에요'], ['학교폭력 사안의 당사자', '싸움의 당사자']],
  2: [], 3: [],
};
const PLEDGE = '장난이 상처가 되면 [0], 단톡방에서 본 일은 [1], 혼자 두지 않고 [2], 힘들 땐 꼭 [3].';

const deepClone = v => Array.isArray(v) ? v.map(deepClone) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deepClone(x)])) : v;
const mapStrings = (v, f) => typeof v === 'string' ? f(v) : Array.isArray(v) ? v.map(x => mapStrings(x, f)) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mapStrings(x, f)])) : v;
const EPISODES = [];
function applySchoolLevel(lv) {
  lv = SCHOOL_LEVELS[lv] ? Number(lv) : 2;
  const n = LEVEL_COUNTS[lv], sw = LEVEL_TEXT[lv];
  const eps = EPISODES_BASE.map(e => mapStrings(deepClone(e), t => sw.reduce((a, [x, y]) => a.split(x).join(y), t)));
  eps.forEach(e => {
    if (lv === 3) e.notes = e.notes.concat(e.high);
    e.rounds.forEach(r => {
      const k = { lens: 'scenes', rewrite: 'prompts', groupchat: 'messages', memory: 'pairs', route: 'cases', apology: 'items' }[r.type];
      if (k && n[r.type]) r[k] = r[k].slice(0, n[r.type]);
    });
  });
  EPISODES.splice(0, EPISODES.length, ...eps);
  return lv;
}
applySchoolLevel(2);
