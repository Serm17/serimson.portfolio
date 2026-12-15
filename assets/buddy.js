(() => {
  const films = [
  [
    "극한직업 (2019)",
    "액션 코미디",
    111,
    "잠복 수사보다 바빠진 치킨집",
    "처음부터 끝까지 억지 감동 코드나 지루한 구간 없이 쉴 새 없이 치고 빠지는 대사와 앙상블이 일품입니다."
  ],
  [
    "육사오(6/45) (2022)",
    "코미디",
    113,
    "군사분계선을 넘은 당첨 복권",
    "자극적인 악역이나 폭력 없이, 순수하게 돈 앞에서 쩔쩔매는 캐릭터들의 귀여운 티키타카가 마음 편한 웃음을 줍니다."
  ],
  [
    "핸섬가이즈 (2024)",
    "공포 코미디",
    101,
    "오해가 꼬리를 무는 전원생활",
    "무서운 장르의 외피를 썼지만 실제로는 오해가 오해를 낳는 슬랩스틱과 착각계 코미디의 정수를 보여줍니다."
  ],
  [
    "정직한 후보 (2020)",
    "코미디",
    104,
    "거짓말을 못 하게 된 정치인",
    "라미란 배우의 원맨쇼에 가까운 속사포 대사 덕분에 빵빵 터지다가, 후반부에는 가족과의 관계와 사람 냄새 나는 진심이 전해지며 기분 좋게 뭉클해집니다."
  ],
  [
    "인턴 (2015)",
    "코미디 드라마",
    121,
    "세대를 넘어선 직장 동료의 우정",
    "악역도 갈등도 자극적이지 않아 머리 비우고 보기 딱 좋습니다. 세대를 넘어 서로의 부족함을 채워주는 두 사람의 우정이 잔잔한 웃음과 깊은 위로를 줍니다."
  ],
  [
    "언터처블: 1%의 우정 (2011)",
    "코미디 드라마",
    112,
    "거침없는 농담으로 가까워지는 두 사람",
    "동정 대신 거침없는 농담을 주고받는 두 사람의 유머 감각이 정말 유쾌하고, 영화가 끝날 때쯤엔 삶에 대한 따뜻한 애정이 차오릅니다."
  ]
];
  const $ = selector => document.querySelector('#try '+selector);
  const log = $('#historyLog'), options = $('#options'), input = $('#message');
  const modes = [...document.querySelectorAll('.modes button')];
  const next = 'CineVerse 기획과정 살펴보기';
  const labels = [['머리 비우고 웃고 싶어','조금 뭉클했으면 좋겠어'],['코미디','드라마','공포 코미디']];
  const dialog = $('dialog');
  const first = log.querySelector('.reply');
  let previous = [];
  function add(parent,type,text,style='') {
    const el = document.createElement(type);
    el.textContent = text;
    el.className = style;
    parent.append(el);
    return el;
  }
  function update() {
    $('.line button').disabled = !input.value.trim();
    for (const opt of options.children) opt.setAttribute('aria-pressed',opt.textContent === input.value);
  }
  function fill(text) {
    input.value = text;
    update();
    input.focus({preventScroll:true});
  }
  function choose(i) {
    modes.forEach((m,j) => m.setAttribute('aria-pressed',i===j));
    options.replaceChildren();
    for (const text of labels[i]) add(options,'button',text).onclick = () => fill(text);
    log.append(options);
    if (input.value === next || labels.flat().includes(input.value)) input.value = '';
    update();
    log.scrollTop = log.scrollHeight;
  }
  modes.forEach((b,i) => b.onclick = () => choose(i));
  input.oninput = update;
  $('#partner').onclick = () => input.focus();
  $('#info').onclick = e => {
    const guide = $('#guide');
    guide.hidden = !guide.hidden;
    e.target.setAttribute('aria-expanded',!guide.hidden);
    e.target.textContent = guide.hidden ? '＋' : '−';
  };
  $('#reset').onclick = () => {
    log.replaceChildren(log.firstElementChild,first);
    previous = [];
    input.value = '';
    choose(0);
  };
  function recommend(q) {
    const hour = q.match(/(\d+)\s*시간/), minute = q.match(/(\d+)\s*분/);
    const limit = Number(hour?.[1]||0)*60 + Number(minute?.[1]||0);
    let list;
    if (/공포|무서운/.test(q)) list = [2];
    else if (/드라마/.test(q)) list = [4,5];
    else if (/뭉클|감동|위로|따뜻|울고|슬퍼/.test(q)) list = [3,4,5];
    else if (/웃|코미디|재미|가볍|유쾌|재밌/.test(q)) list = [0,1,2];
    else if (limit || /짧/.test(q)) list = previous.length ? previous : [0,1,2,3,4,5];
    else return null;
    previous = list;
    if (limit) return list.filter(i => films[i][2] <= limit);
    if (/짧/.test(q)) return [list.reduce((a,b) => films[a][2]<films[b][2]?a:b)];
    return list;
  }
  function movie(parent,i) {
    const [title,genre,minutes,tag,reason] = films[i];
    const card = add(parent,'button','','film');
    add(card,'strong',title);
    add(card,'small',genre+' · '+minutes+'분');
    add(card,'span',tag);
    card.onclick = () => {
      $('#filmTitle').textContent = title;
      $('dialog small').textContent = genre+' · '+minutes+'분';
      $('dialog p').textContent = reason;
      dialog.showModal();
    };
  }
  $('#composer').onsubmit = e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    if (q === next) { location.assign('/project-03.html'); return; }
    const list = recommend(q);
    options.remove();
    add(log,'div',q,'mine');
    add(log,'small','시네버디');
    const text = !list ? '기분이나 장르를 골라 주세요. 상영시간은 “110분 이내”처럼 입력해 주세요.' :
      !list.length ? '이 조건에 맞는 작품이 없어요. 시간을 늘리거나 다른 기분을 골라 보세요.' :
      list.length === 3 && list[0] === 0 ? '가볍게 웃을 수 있는 세 편을 골랐어요.' :
      list.length === 3 && list[0] === 3 ? '마음이 따뜻해지는 세 편을 골랐어요.' :
      '이런 영화는 어때요? 제목을 누르면 추천 이유를 볼 수 있어요.';
    add(log,'div',text,'reply');
    if (list?.length) {
      const group = add(log,'div','','movies');
      list.forEach(i => movie(group,i));
      fill(next);
      input.select();
    } else {
      input.value = '';
      choose(0);
    }
    log.scrollTop = log.scrollHeight;
  };
  choose(0);
})();
