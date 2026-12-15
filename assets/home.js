(() => {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('#toggle');
  const opened = () => toggle.getAttribute('aria-expanded') === 'true';
  function changeMenu(show, restore = false) {
    toggle.setAttribute('aria-expanded', String(show));
    toggle.textContent = show ? '닫기' : '메뉴';
    if (show) menu.querySelector('a').focus({preventScroll:true});
    else if (restore) toggle.focus({preventScroll:true});
  }
  toggle.onclick = () => changeMenu(!opened(), opened());
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && opened()) changeMenu(false, true);
  });
  document.addEventListener('click', e => {
    if (opened() && e.target !== toggle) changeMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (opened() && !menu.contains(e.target) && e.target !== toggle) changeMenu(false);
  });
  menu.addEventListener('click', e => {
    if (e.target.hash) {
      changeMenu(false);
      document.querySelector(e.target.hash).focus({preventScroll:true});
    }
  });
  const tabs = [...document.querySelectorAll('.switcher button')];
  const question = document.querySelector('#question');
  const start = document.querySelector('#start');
  let index = 0;
  function select(n) {
    index = (n + tabs.length) % tabs.length;
    tabs.forEach((tab,i) => tab.setAttribute('aria-pressed',i === index));
    const {title,question:copy,url} = tabs[index].dataset;
    question.hidden = !copy;
    question.textContent = copy;
    start.textContent = title;
    start.href = url;
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = e => {
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      select(i + (e.key === 'ArrowRight' ? 1 : -1));
      tabs[index].focus();
    };
  });
  const pitch = document.querySelector('.pitch');
  let origin;
  pitch.ontouchstart = e => origin = e.touches[0];
  pitch.ontouchend = e => {
    const t = e.changedTouches[0], dx = t.clientX - origin.clientX;
    if (Math.abs(dx) > Math.max(50,Math.abs(t.clientY-origin.clientY)*2)) select(index + (dx<0 ? 1 : -1));
  };
  const flip = document.querySelector('#flip'), reverse = document.querySelector('#bioBack');
  function turn(show) {
    flip.hidden = show;
    reverse.hidden = !show;
    flip.setAttribute('aria-expanded',show);
    (show ? reverse.querySelector('button') : flip).focus({preventScroll:true});
  }
  flip.onclick = () => turn(true);
  document.querySelector('#front').onclick = () => turn(false);
  const cards = [...document.querySelectorAll('.choice a:first-child')];
  cards.forEach((a,i) => a.parentElement.onclick = () => {
    try { sessionStorage.setItem('lastCard',i); } catch {}
  });
  window.addEventListener('pageshow', () => {
    try {
      const row = cards[sessionStorage.getItem('lastCard')];
      sessionStorage.removeItem('lastCard');
      if (row && location.hash === "#projects") requestAnimationFrame(() => {
        row.focus({preventScroll:true});
        row.scrollIntoView({block:"nearest",behavior:"instant"});
      });
    } catch {}
  });
})();
