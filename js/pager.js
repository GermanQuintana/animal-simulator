/* WAIRUA · navegación por zonas a pantalla completa.
   Un gesto de rueda, una tecla o un deslizamiento llevan a la zona siguiente o anterior.
   Los paneles con desplazamiento propio (texto largo, ajustes) se desplazan primero.
   En pantallas pequeñas o bajas se usa el desplazamiento normal. */
(function () {
  'use strict';
  const zones = Array.from(document.querySelectorAll('.zone'));
  const dots = document.getElementById('zoneDots');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mq = window.matchMedia('(min-width: 900px) and (min-height: 600px)');
  let idx = 0, busy = false, lastWheel = 0;

  // puntos de navegación
  zones.forEach((z, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', z.dataset.zone || ('Sección ' + (i + 1)));
    b.innerHTML = `<span>${z.dataset.zone || ''}</span>`;
    b.addEventListener('click', () => go(i));
    dots.appendChild(b);
  });
  const setDots = () => dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === idx ? 'true' : 'false'));

  function enabled() { return mq.matches; }
  document.documentElement.classList.toggle('paged', enabled());
  mq.addEventListener('change', () => { document.documentElement.classList.toggle('paged', enabled()); if (enabled()) go(nearest(), true); });

  function nearest() {
    let best = 0, d = Infinity;
    zones.forEach((z, i) => { const dd = Math.abs(z.getBoundingClientRect().top); if (dd < d) { d = dd; best = i; } });
    return best;
  }

  function go(i, instant) {
    i = Math.max(0, Math.min(zones.length - 1, i));
    idx = i; setDots();
    const top = zones[i].offsetTop;
    if (!enabled()) { zones[i].scrollIntoView({ behavior: reduce || instant ? 'auto' : 'smooth' }); return; }
    busy = true;
    window.scrollTo({ top, behavior: reduce || instant ? 'auto' : 'smooth' });
    const t0 = performance.now();
    (function settle() {
      if (Math.abs(window.scrollY - top) < 2 || performance.now() - t0 > 1200) { busy = false; return; }
      requestAnimationFrame(settle);
    })();
  }

  // ¿puede el elemento bajo el puntero desplazarse en esa dirección?
  function scrollableAncestor(el, dy) {
    while (el && el !== document.body) {
      if (el.nodeType === 1) {
        const cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return el;
          if (dy < 0 && el.scrollTop > 0) return el;
        }
      }
      el = el.parentNode;
    }
    return null;
  }

  window.addEventListener('wheel', e => {
    if (!enabled() || e.ctrlKey) return;
    if (scrollableAncestor(e.target, e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    const gap = now - lastWheel; lastWheel = now;
    if (busy || Math.abs(e.deltaY) < 4) return;
    if (gap < 180) return; // eventos seguidos = inercia del mismo gesto
    go(idx + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  window.addEventListener('keydown', e => {
    if (!enabled()) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const next = ['PageDown', 'ArrowDown', ' '].includes(e.key);
    const prev = ['PageUp', 'ArrowUp'].includes(e.key);
    if (!next && !prev) return;
    if (t && t.getAttribute && t.getAttribute('role') === 'slider') return;
    if (scrollableAncestor(document.activeElement, next ? 1 : -1)) return;
    e.preventDefault();
    if (!busy) go(idx + (next ? 1 : -1));
  });

  let ty = null;
  window.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', e => {
    if (!enabled() || ty == null) return;
    const dy = ty - e.changedTouches[0].clientY; ty = null;
    if (Math.abs(dy) > 60 && !scrollableAncestor(e.target, dy)) go(idx + (dy > 0 ? 1 : -1));
  });

  // enlaces internos
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.querySelector(a.getAttribute('href'));
    const z = target && target.closest('.zone');
    if (!z) return;
    e.preventDefault();
    go(zones.indexOf(z));
    history.replaceState(null, '', a.getAttribute('href'));
  });

  window.addEventListener('resize', () => { if (enabled() && !busy) go(idx, true); });
  window.addEventListener('scroll', () => { if (!busy) { const n = nearest(); if (n !== idx) { idx = n; setDots(); } } }, { passive: true });

  if (location.hash) { const t = document.querySelector(location.hash); const z = t && t.closest('.zone'); if (z) idx = zones.indexOf(z); }
  setDots();
  requestAnimationFrame(() => go(idx, true));
  window.WAIRUA = window.WAIRUA || {};
  WAIRUA.pager = { go, zones };
})();
