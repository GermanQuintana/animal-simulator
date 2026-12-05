/* WAIRUA · animación de portada: la misma escena recorrida por otros ojos */
(function () {
  'use strict';
  const W = window.WAIRUA;
  const S = W.SPECIES;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const STAGES = [
    { sp: 'human', fact: 'Tres conos: 420, 530 y 560 nm', env: { light: 1 } },
    { sp: 'dog', fact: 'Dos conos: 429 y 555 nm. El rojo y el verde se confunden', env: { light: 1 } },
    { sp: 'cat', fact: 'Al anochecer, necesita unas seis veces menos luz que tú', env: { light: 0.22 } },
    { sp: 'bird', fact: 'Cuatro conos, uno ultravioleta (capa UV ilustrativa)', env: { light: 1, uv: 1 } },
    { sp: 'fish', fact: 'A cuatro metros de profundidad, el agua ya ha absorbido el rojo', env: { light: 1, depth: 4 } },
    { sp: 'horse', fact: 'Casi 350° de campo visual y dos puntos ciegos', env: { light: 1 } },
    { sp: 'bee', fact: 'Ve el ultravioleta pero no el rojo: las amapolas se apagan', env: { light: 1 } }
  ].filter(s => S[s.sp]);

  const HOLD = 2600, SWEEP = 1100;
  const canvas = document.getElementById('heroCanvas');
  const specCanvas = document.getElementById('heroSpectrum');
  const elSpecies = document.getElementById('heroSpecies');
  const elFact = document.getElementById('heroFact');
  const word = document.querySelector('.hero-word');
  if (!canvas) return;

  let engine;
  try { engine = new W.SenseEngine(canvas); } catch (e) { canvas.remove(); return; }

  const cfg = id => W.SenseEngine.configFor(S[id]);
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // ---------- espectro inferior ----------
  const sctx = specCanvas.getContext('2d');
  function sizeSpec() {
    const r = specCanvas.getBoundingClientRect();
    const d = Math.min(2, window.devicePixelRatio || 1);
    specCanvas.width = Math.max(1, r.width * d); specCanvas.height = Math.max(1, r.height * d);
  }
  function curvesFor(id) {
    const cones = S[id].vision.cones;
    return cones.map(lm => {
      const arr = [];
      for (let l = 300; l <= 700; l += 4) arr.push(W.spectra.sens(l, lm));
      return arr;
    });
  }
  function blendCurves(a, b, t) {
    const n = Math.max(a.length, b.length), out = [];
    for (let i = 0; i < n; i++) {
      const ca = a[i] || a[a.length - 1].map(() => 0), cb = b[i] || b[b.length - 1].map(() => 0);
      out.push(ca.map((v, k) => v + (cb[k] - v) * t));
    }
    return out;
  }
  function drawSpectrum(curves, color, reveal) {
    const w = specCanvas.width, h = specCanvas.height;
    sctx.clearRect(0, 0, w, h);
    const band = Math.round(h * 0.16);
    const y0 = h - band;
    // banda espectral
    for (let x = 0; x < w * reveal; x++) {
      const l = 300 + (x / w) * 400;
      if (l < 380) {
        sctx.fillStyle = ((x >> 2) % 2) ? 'rgba(154,127,214,0.28)' : 'rgba(154,127,214,0.12)';
      } else {
        const [r, g, b] = W.spectra.wl2rgb(l);
        sctx.fillStyle = `rgb(${r},${g},${b})`;
      }
      sctx.fillRect(x, y0, 1, band);
    }
    // curvas
    const top = h * 0.06, ch = y0 - top - h * 0.06;
    sctx.lineWidth = Math.max(1.5, h / 70);
    curves.forEach(c => {
      sctx.beginPath();
      c.forEach((v, i) => {
        const x = (i / (c.length - 1)) * w;
        if (x > w * reveal) return;
        const y = y0 - h * 0.04 - v * ch;
        i ? sctx.lineTo(x, y) : sctx.moveTo(x, y);
      });
      sctx.strokeStyle = color;
      sctx.stroke();
    });
  }

  // ---------- secuencia ----------
  let idx = 0, phaseStart = 0, sweeping = false, running = false, raf = 0;
  let curCurves = curvesFor(STAGES[0].sp);
  const t0 = performance.now();

  function setCaption(i) {
    const st = STAGES[i];
    elSpecies.textContent = S[st.sp].name;
    elFact.textContent = st.fact;
    elSpecies.style.color = st.sp === 'human' ? '' : S[st.sp].color;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const intro = Math.min(1, (now - t0) / 2200);
    if (word) word.style.fontStretch = (62 + ease(intro) * 50) + '%';

    const st = STAGES[idx];
    const next = STAGES[(idx + 1) % STAGES.length];
    const el = now - phaseStart;
    let split = 0, left = cfg(st.sp), right = cfg(st.sp), env = Object.assign({ sceneDeg: 14 }, st.env);
    let curves = curvesFor(st.sp);
    let color = st.sp === 'human' ? '#e9eef6' : S[st.sp].color;

    if (el > HOLD) {
      const t = Math.min(1, (el - HOLD) / SWEEP);
      const e = ease(t);
      if (!sweeping) { sweeping = true; setCaption((idx + 1) % STAGES.length); }
      split = 1 - e;
      right = cfg(next.sp);
      env = Object.assign({ sceneDeg: 14 }, next.env);
      curves = blendCurves(curvesFor(st.sp), curvesFor(next.sp), e);
      color = next.sp === 'human' ? '#e9eef6' : S[next.sp].color;
      if (t >= 1) { idx = (idx + 1) % STAGES.length; phaseStart = now; sweeping = false; split = 0; }
    }
    if (split >= 0.999) engine.render(left, Object.assign(env, { split: 0 }));
    else if (split <= 0.001) engine.render(right, Object.assign(env, { split: 0 }));
    else engine.render(right, Object.assign(env, { split, left }));
    drawSpectrum(curves, color, Math.min(1, (now - t0) / 1400));
    curCurves = curves;
  }

  function start() { if (!running) { running = true; phaseStart = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  sizeSpec();
  window.addEventListener('resize', sizeSpec);

  const heroSample = W.SAMPLES.find(s => s.id === 'garden') || W.SAMPLES[0];
  W.loadSample(heroSample).then(src => {
    engine.setSource(src, 1800);
    canvas.classList.add('is-ready');
    setCaption(0);
    if (reduce) {
      engine.render(cfg('dog'), { split: 0.5, left: cfg('human'), sceneDeg: 14, light: 1 });
      setCaption(1);
      if (word) word.style.fontStretch = '112%';
      drawSpectrum(curvesFor('dog'), S.dog.color, 1);
      return;
    }
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop()), { threshold: 0.05 });
    io.observe(canvas);
  });
})();
