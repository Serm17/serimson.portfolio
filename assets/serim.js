(() => {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('#toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const back = document.querySelector('a[href="/#projects"]');
  const from = document.referrer && new URL(document.referrer);
  if (back && from && from.origin === location.origin) {
    const path = location.pathname.startsWith('/CineVerse/') ? '/project-03.html' : location.pathname;
    if (['/', '/index.html'].includes(from.pathname) || from.pathname.startsWith('/CineVerse/')) {
      back.addEventListener('click', () => {
        try { sessionStorage.setItem('returnToWork', path); } catch {}
      });
    }
  }
  if (!menu) return;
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
  window.addEventListener('pageshow', () => {
    let path;
    try {
      path = sessionStorage.getItem('returnToWork');
      sessionStorage.removeItem('returnToWork');
    } catch {}
    const row = [...document.querySelectorAll('.work')].find(a => a.pathname === path);
    if (location.hash === '#projects' && row && from && from.origin === location.origin) {
      requestAnimationFrame(() => {
        row.focus({preventScroll:true});
        row.scrollIntoView({block:'center',behavior:'instant'});
      });
    }
  });
  const pass = document.querySelector('.pass');
  let start, dragged, initialPull;
  function display(open) {
    pass.setAttribute('aria-pressed', String(open));
    pass.style.setProperty('--pull', open ? 'calc(68% + min(16vh, 150px))' : '0px');
  }
  function syncMotion(){
    pass.classList.remove('drag');
    display(false);
  }
  syncMotion();
  motion.addEventListener('change', syncMotion);
  pass.onpointerdown = e => {
    if (e.button || pass.disabled || !e.isPrimary) return;
    initialPull = pass.getAttribute('aria-pressed') === 'true'
      ? pass.offsetHeight * .68 + Math.min(innerHeight * .16, 150) : 0;
    start = e.clientY;
    dragged = false;
    pass.setPointerCapture(e.pointerId);
  };
  pass.onpointermove = e => {
    if (start === undefined || !pass.hasPointerCapture(e.pointerId)) return;
    const delta = e.clientY - start;
    if (Math.abs(delta) < 4 && !dragged) return;
    dragged = true;
    pass.classList.add('drag');
    pass.style.setProperty('--pull', Math.max(0,Math.min(initialPull + delta,pass.offsetHeight*.68 + innerHeight*.34)) + 'px');
  };
  pass.onlostpointercapture = () => {
    start = undefined;
    pass.classList.remove('drag');
    if (dragged) display(false);
  };
  pass.onclick = e => {
    if (!dragged || !e.detail) display(pass.getAttribute('aria-pressed') !== 'true');
  };
})();
