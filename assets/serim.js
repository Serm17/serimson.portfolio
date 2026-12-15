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
  let x = 0, y = 0, frame, grab, dragged = false;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

  function bounds() {
    const rect = pass.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    const left = rect.left - x;
    return {w, h, min: Math.max(-1.25 * w, 12 - left),
      max: Math.min(1.25 * w, document.documentElement.clientWidth - left - w * 1.21 - 10),
      bottom: h * .68 + innerHeight * .34};
  }

  function place(dx, dy, limits) {
    x = clamp(dx, limits.min, Math.max(0, limits.max));
    y = dy;
    const tilt = -11 * x / Math.max(1, limits.w);
    pass.style.setProperty('--side', x + 'px');
    pass.style.setProperty('--pull', y + 'px');
    pass.style.setProperty('--tilt', tilt + 'deg');
    pass.style.setProperty('--lean', tilt * .7 + 'deg');
  }

  function moveTo(open, vx = 0, vy = 0) {
    cancelAnimationFrame(frame);
    pass.setAttribute('aria-pressed', String(open));
    const limits = bounds();
    const target = open ? limits.h * .68 + Math.min(innerHeight * .16, 150) : 0;
    const x0 = x, y0 = y;
    if (motion.matches || !limits.w) return place(0, target, limits);

    // Couple the vertical recoil and damped lateral motion on the same clock.
    const strength = Math.min(1, y0 / limits.h + Math.abs(vy) * .12);
    const impulse = Math.abs(vx) > .14
      ? clamp(vx * 95, -limits.w * .33, limits.w * .33)
      : (x0 > 0 ? -1 : 1) * limits.w * .27 * strength;
    const start = performance.now();
    const duration = open ? .45 : 1.65;
    function step(now) {
      const t = Math.max(0, (now - start) / 1000);
      if (t >= duration) return place(0, target, limits);
      if (open) {
        const remaining = (1 - t / duration) ** 3;
        place(x0 * remaining, target + (y0 - target) * remaining, limits);
      } else {
        const u = Math.min(1, t / .92);
        const lift = 1 - u * u * (3 - 2 * u);
        const phase = 2 * Math.PI * t / .72;
        const decay = Math.exp(-2.5 * t) * (1 - (t / duration) ** 2);
        const side = (x0 * Math.cos(phase) + impulse * Math.sin(phase)) * decay;
        const right = Math.max(1, limits.max);
        const swing = x0 < 0 && side > 0 ? right * Math.tanh(side / right) : side;
        place(swing, y0 * lift, limits);
      }
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  pass.onpointerdown = e => {
    if (e.button || !e.isPrimary || grab) return;
    cancelAnimationFrame(frame);
    dragged = false;
    grab = {id:e.pointerId, sx:e.clientX, sy:e.clientY, x, y,
      time:e.timeStamp, vx:0, vy:0, limits:bounds()};
    pass.setPointerCapture(e.pointerId);
  };
  pass.onpointermove = e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.sx, dy = e.clientY - grab.sy;
    if (!dragged && Math.hypot(dx, dy) < 4) return;
    cancelAnimationFrame(frame);
    dragged = true;
    pass.classList.add('drag');
    const dt = Math.max(5, e.timeStamp - grab.time);
    const prevX = x, prevY = y;
    place(grab.x + dx, clamp(grab.y + dy, 0, grab.limits.bottom), grab.limits);
    grab.vx = .5 * (grab.vx + (x - prevX) / dt);
    grab.vy = .5 * (grab.vy + (y - prevY) / dt);
    grab.time = e.timeStamp;
  };
  pass.onlostpointercapture = e => {
    if (!grab || e.pointerId !== grab.id) return;
    const freshness = Math.exp(-Math.max(0, e.timeStamp - grab.time) / 80);
    pass.classList.remove('drag');
    if (dragged) moveTo(false, grab.vx * freshness, grab.vy * freshness);
    grab = null;
  };
  pass.onclick = e => {
    if (!dragged || !e.detail) moveTo(pass.getAttribute('aria-pressed') !== 'true');
  };
  function reset() {
    cancelAnimationFrame(frame);
    grab = null;
    pass.classList.remove('drag');
    pass.setAttribute('aria-pressed', 'false');
    place(0, 0, bounds());
  }
  motion.addEventListener('change', reset);
  window.addEventListener('resize', reset);
})();
