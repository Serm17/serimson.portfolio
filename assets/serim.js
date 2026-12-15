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
  const pendulum = pass.querySelector('.pendulum');
  let start, dragged, initialPull, pull, lastMove, velocity, swing;

  function settle(distance, speed) {
    swing?.cancel();
    if (motion.matches || !distance || !pendulum?.animate) return;
    const strength = Math.min(1, distance / pass.offsetHeight * .8 + Math.abs(speed) * .18);
    const amplitude = 1.4 + 5.6 * strength;
    // Damped rotation around the strap, independent of the upward return.
    const frames = Array.from({length: 91}, (_, i) => {
      const t = i / 90;
      const angle = -amplitude * Math.sin(5 * Math.PI * t) * Math.exp(-3.4 * t) * (1 - t * t);
      return {transform: 'rotate(' + angle + 'deg)'};
    });
    swing = pendulum.animate(frames, {duration: 1550, easing: 'linear'});
  }
  function display(open) {
    pass.setAttribute('aria-pressed', String(open));
    pass.style.setProperty('--pull', open ? 'calc(68% + min(16vh, 150px))' : '0px');
  }
  function syncMotion(){
    swing?.cancel();
    pass.classList.remove('drag');
    display(false);
  }
  syncMotion();
  motion.addEventListener('change', syncMotion);
  pass.onpointerdown = e => {
    if (e.button || pass.disabled || !e.isPrimary) return;
    swing?.cancel();
    // Pick up from the current position, even during a return transition.
    const y = new DOMMatrixReadOnly(getComputedStyle(pass).transform).m42;
    initialPull = pull = Math.max(0, y + pass.getBoundingClientRect().height * .68);
    lastMove = e.timeStamp;
    velocity = 0;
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
    const next = Math.max(0, Math.min(initialPull + delta, pass.offsetHeight * .68 + innerHeight * .34));
    velocity = .6 * velocity + .4 * (next - pull) / Math.max(5, e.timeStamp - lastMove);
    lastMove = e.timeStamp;
    pull = next;
    pass.style.setProperty('--pull', pull + 'px');
  };
  pass.onlostpointercapture = e => {
    start = undefined;
    pass.classList.remove('drag');
    if (dragged) {
      display(false);
      settle(pull, velocity * Math.exp(-Math.max(0, e.timeStamp - lastMove) / 80));
    }
  };
  pass.onclick = e => {
    if (dragged && e.detail) return;
    const closing = pass.getAttribute('aria-pressed') === 'true';
    display(!closing);
    if (closing) settle(pass.offsetHeight * .8, 0);
  };
})();
