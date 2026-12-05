/* WAIRUA · oído: rangos audibles, espectro en directo y filtrado por especie */
(function () {
  'use strict';
  const W = window.WAIRUA;
  const S = W.SPECIES;
  const FMIN = 10, FMAX = 100000;

  // Filtros orientativos: corte en los límites audibles y énfasis en la zona de máxima sensibilidad
  const EQ = {
    human: [],
    dog: [{ type: 'peaking', f: 8000, g: 4, q: 0.8 }],
    cat: [{ type: 'peaking', f: 9000, g: 5, q: 0.7 }],
    bird: [{ type: 'peaking', f: 2500, g: 6, q: 0.9 }],
    fish: [{ type: 'peaking', f: 500, g: 4, q: 0.8 }],
    horse: [{ type: 'peaking', f: 6000, g: 3, q: 0.8 }]
  };

  const H = {
    ctx: null, src: null, nodes: [], analyser: null, dest: null, video: null,
    species: 'dog', enabled: true, volume: 0.8, muted: false, highlight: null, canvas: null, g: null, data: null, raf: 0
  };

  const x = (f, w, pad) => pad + (Math.log10(f) - Math.log10(FMIN)) / (Math.log10(FMAX) - Math.log10(FMIN)) * (w - pad * 2);
  const fmt = f => f >= 1000 ? (f / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' kHz' : Math.round(f) + ' Hz';

  function ensureCtx() {
    if (H.ctx) return H.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    H.ctx = new AC();
    H.analyser = H.ctx.createAnalyser();
    H.analyser.fftSize = 4096;
    H.analyser.smoothingTimeConstant = 0.78;
    H.data = new Uint8Array(H.analyser.frequencyBinCount);
    H.dest = H.ctx.createMediaStreamDestination();
    H.gain = H.ctx.createGain();
    H.gain.gain.value = H.volume;
    H.gain.connect(H.ctx.destination);
    H.gain.connect(H.dest);
    return H.ctx;
  }

  function rebuild() {
    if (!H.src) return;
    const ctx = H.ctx;
    H.src.disconnect();
    H.nodes.forEach(n => n.disconnect());
    H.nodes = [];
    let last = H.src;
    const sp = S[H.species];
    if (H.enabled && sp && H.species !== 'human') {
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = sp.hearing.min; hp.Q.value = 0.9;
      H.nodes.push(hp);
      if (sp.hearing.max < 20000) {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = sp.hearing.max; lp.Q.value = 0.9;
        const lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = sp.hearing.max; lp2.Q.value = 0.7;
        H.nodes.push(lp, lp2);
      }
      (EQ[H.species] || []).forEach(e => {
        const b = ctx.createBiquadFilter(); b.type = e.type; b.frequency.value = e.f; b.gain.value = e.g; b.Q.value = e.q;
        H.nodes.push(b);
      });
    }
    H.nodes.forEach(n => { last.connect(n); last = n; });
    last.connect(H.analyser);
    last.connect(H.gain);
  }

  H.attach = function (video) {
    if (!ensureCtx()) return;
    if (H.video === video) return;
    H.video = video;
    try {
      H.src = H.ctx.createMediaElementSource(video);
      rebuild();
    } catch (e) { console.warn('[WAIRUA] audio', e); }
  };
  H.detach = function () { H.video = null; };
  H.resume = function () { if (H.ctx && H.ctx.state === 'suspended') H.ctx.resume(); };
  H.setSpecies = function (id) { H.species = id; rebuild(); H.drawStatic(); };
  H.setEnabled = function (on) { H.enabled = on; rebuild(); };
  H.setVolume = function (v, muted) {
    H.volume = v; H.muted = !!muted;
    const g = H.muted ? 0 : v;
    if (H.gain) H.gain.gain.setTargetAtTime(g, H.ctx.currentTime, 0.02);
    else if (H.video) H.video.volume = g;
  };

  // ---------- ejemplos fuera de nuestro rango (transpuestos) ----------
  H.EXAMPLES = [
    { id: 'mouse', label: 'Ultrasonidos de un ratón', lo: 40000, hi: 90000, factor: 8, who: 'Los oye el gato; el perro y el caballo, en parte' },
    { id: 'whistle', label: 'Silbato para perros', lo: 23000, hi: 54000, factor: 8, who: 'Lo oyen el perro y el gato; tú no' },
    { id: 'elephant', label: 'Llamada grave de un elefante', lo: 14, hi: 35, factor: 8, who: 'Infrasonido: viaja kilómetros' },
    { id: 'storm', label: 'Infrasonido de tormentas y oleaje', lo: 0.5, hi: 10, factor: 16, who: 'Las palomas lo detectan y podrían usarlo para orientarse' }
  ];
  function noiseBuffer(ctx, secs) {
    const b = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  H.playExample = function (ex) {
    const ctx = ensureCtx(); if (!ctx) return;
    H.resume();
    const t = ctx.currentTime + 0.05, out = ctx.createGain();
    out.gain.value = 0.0001;
    out.connect(ctx.destination);
    const vol = (H.muted ? 0 : H.volume) * 0.5 + 0.05;
    let dur = 1.6;
    if (ex.id === 'mouse') {
      for (let k = 0; k < 7; k++) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + k * 0.18;
        o.frequency.setValueAtTime(78000 / ex.factor, t0);
        o.frequency.exponentialRampToValueAtTime(52000 / ex.factor, t0 + 0.07);
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
        o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 0.1);
      }
      dur = 1.3;
    } else if (ex.id === 'whistle') {
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.frequency.value = 35000 / ex.factor; lfo.frequency.value = 5; lg.gain.value = 40;
      lfo.connect(lg); lg.connect(o.frequency);
      o.connect(out); o.start(t); lfo.start(t); o.stop(t + 1.4); lfo.stop(t + 1.4);
      out.gain.exponentialRampToValueAtTime(vol * 0.6, t + 0.05); out.gain.setValueAtTime(vol * 0.6, t + 1.25); out.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    } else if (ex.id === 'elephant') {
      [18, 36, 54].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(f * ex.factor, t); o.frequency.linearRampToValueAtTime(f * ex.factor * 0.88, t + 2);
        g.gain.value = [1, 0.5, 0.25][i]; o.connect(g); g.connect(out); o.start(t); o.stop(t + 2.2);
      });
      out.gain.exponentialRampToValueAtTime(vol, t + 0.4); out.gain.setValueAtTime(vol, t + 1.6); out.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      dur = 2.3;
    } else {
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter();
      src.buffer = noiseBuffer(ctx, 3); lp.type = 'lowpass'; lp.frequency.value = ex.hi * ex.factor;
      src.connect(lp); lp.connect(out); src.start(t); src.stop(t + 3);
      out.gain.exponentialRampToValueAtTime(vol * 1.4, t + 0.8); out.gain.setValueAtTime(vol * 1.4, t + 2.2); out.gain.exponentialRampToValueAtTime(0.0001, t + 3);
      dur = 3;
    }
    H.highlight = { ex, until: performance.now() + dur * 1000 + 1500 };
    draw(false);
    setTimeout(() => draw(false), dur * 1000 + 1600);
  };

  H.stream = function () { return H.dest ? H.dest.stream : null; };

  // ---------- dibujo ----------
  function size() {
    const r = H.canvas.getBoundingClientRect();
    const d = Math.min(2, window.devicePixelRatio || 1);
    H.canvas.width = Math.max(1, r.width * d); H.canvas.height = Math.max(1, r.height * d);
    H.dpr = d;
  }

  function draw(live) {
    const c = H.canvas, g = H.g, d = H.dpr || 1;
    const w = c.width, h = c.height, pad = 14 * d;
    g.clearRect(0, 0, w, h);
    const css = getComputedStyle(document.documentElement);
    const line = css.getPropertyValue('--line').trim() || '#34302a';
    const ash = css.getPropertyValue('--ash').trim() || '#9a9387';
    const bone = css.getPropertyValue('--bone').trim() || '#e9e3d7';
    g.font = `${11 * d}px Archivo, sans-serif`;
    g.textBaseline = 'middle';

    const axisY = h - 18 * d;
    // límite de grabación
    const nyq = H.ctx ? H.ctx.sampleRate / 2 : 22050;
    const xn = x(nyq, w, pad);
    g.save();
    g.beginPath(); g.rect(xn, 0, w - xn - pad, axisY); g.clip();
    g.strokeStyle = line; g.lineWidth = 1 * d;
    for (let i = -h; i < w; i += 7 * d) { g.beginPath(); g.moveTo(i, axisY); g.lineTo(i + axisY, 0); g.stroke(); }
    g.restore();

    // ejes
    g.fillStyle = ash; g.strokeStyle = line; g.lineWidth = 1;
    [10, 100, 1000, 10000, 100000].forEach(f => {
      const xx = x(f, w, pad);
      g.beginPath(); g.moveTo(xx, 4 * d); g.lineTo(xx, axisY); g.stroke();
      g.textAlign = f === 10 ? 'left' : f === 100000 ? 'right' : 'center';
      g.fillText(fmt(f), xx, h - 8 * d);
    });

    // espectro en directo
    if (live && H.analyser) {
      H.analyser.getByteFrequencyData(H.data);
      const binHz = H.ctx.sampleRate / H.analyser.fftSize;
      const sp = S[H.species];
      g.beginPath();
      g.moveTo(x(FMIN, w, pad), axisY);
      for (let i = 1; i < H.data.length; i++) {
        const f = i * binHz; if (f < FMIN) continue;
        const v = H.data[i] / 255;
        g.lineTo(x(f, w, pad), axisY - v * (axisY - 40 * d));
      }
      g.lineTo(xn, axisY); g.closePath();
      g.fillStyle = (sp && sp.color ? sp.color : bone) + '55';
      g.fill();
    }

    // ejemplo resaltado
    const hl = H.highlight && performance.now() < H.highlight.until ? H.highlight.ex : null;
    if (hl) {
      const a = x(Math.max(FMIN, hl.lo), w, pad), b = x(Math.min(FMAX, hl.hi), w, pad);
      g.fillStyle = 'rgba(31,209,232,0.18)';
      g.fillRect(a, 0, Math.max(3 * d, b - a), axisY);
      g.fillStyle = '#1fd1e8';
      g.textAlign = b > w * 0.6 ? 'right' : 'left';
      const lbl = `${hl.label}: ${fmt(hl.lo)} a ${fmt(hl.hi)}. Se reproduce con la frecuencia ${hl.lo >= 20000 ? 'dividida' : 'multiplicada'} por ${hl.factor}`;
      g.fillText(lbl, b > w * 0.6 ? b - 6 * d : a + 6 * d, axisY - 12 * d);
    }

    // barras de rango: etiqueta encima, alineada con el inicio de la barra
    const rows = [['human', 'Humano'], [H.species, S[H.species] ? S[H.species].name : '']];
    if (H.species === 'human') rows.pop();
    g.font = `600 ${13 * d}px Archivo, sans-serif`;
    rows.forEach(([id, label], i) => {
      const sp = S[id]; if (!sp) return;
      const y = 30 * d + i * 40 * d;
      const x0 = x(sp.hearing.min, w, pad), x1 = x(sp.hearing.max, w, pad);
      g.fillStyle = id === 'human' ? bone : sp.color;
      g.globalAlpha = id === 'human' ? 0.55 : 1;
      g.fillRect(x0, y, x1 - x0, 8 * d);
      g.globalAlpha = 1;
      g.textAlign = 'left';
      g.fillStyle = id === 'human' ? bone : sp.color;
      g.fillText(`${label}  ${fmt(sp.hearing.min)} a ${fmt(sp.hearing.max)}`, x0, y - 10 * d);
    });
    if (!live && !hl) {
      g.font = `${12 * d}px Archivo, sans-serif`;
      g.fillStyle = ash; g.textAlign = 'center';
      g.fillText('Reproduce un vídeo con sonido en el simulador y aquí verás su espectro en directo.', x(300, w, pad), axisY - 30 * d);
    }
  }

  H.drawStatic = function () { if (H.canvas) draw(false); };
  function loop() {
    H.raf = requestAnimationFrame(loop);
    if (H.video && !H.video.paused) draw(true);
  }

  H.init = function (canvas) {
    H.canvas = canvas; H.g = canvas.getContext('2d');
    size(); draw(false);
    window.addEventListener('resize', () => { size(); draw(false); });
    loop();
  };

  W.Hearing = H;
})();
