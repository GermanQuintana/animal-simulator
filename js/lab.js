/* WAIRUA · simulador: entrada de imagen/vídeo, controles, comparación y exportación */
(function () {
  'use strict';
  const W = window.WAIRUA;
  const S = W.SPECIES;
  const $ = id => document.getElementById(id);

  const canvas = $('labCanvas');
  const stage = $('stage');
  let engine;
  try { engine = new W.SenseEngine(canvas); }
  catch (e) {
    stage.innerHTML = '<p class="stage-error">Este navegador no permite WebGL, que el simulador necesita. Prueba con una versión reciente de Chrome, Edge, Firefox o Safari.</p>';
    return;
  }
  const smell = new W.Smell($('smellCanvas'));

  const state = {
    species: 'dog', split: 0.5, compare: true, light: 1, sceneDeg: 16, depth: 3,
    snell: false, uv: true, heatDecay: 0.981, video: null, dirty: true, recording: null, sourceName: 'jardin'
  };

  // ---------- especies ----------
  const tabs = $('speciesTabs');
  W.ORDER.forEach(id => {
    const b = document.createElement('button');
    b.type = 'button'; b.role = 'tab'; b.dataset.sp = id;
    b.style.setProperty('--sp', S[id].color);
    b.innerHTML = `<span class="tab-name">${S[id].name}</span><span class="tab-type">${S[id].vision.type}</span>`;
    b.addEventListener('click', () => setSpecies(id));
    tabs.appendChild(b);
  });

  const earTabs = $('escuchaSpecies');
  if (earTabs) {
    earTabs.innerHTML = W.ORDER.map(id => `<button type="button" role="tab" class="chip" data-sp="${id}" style="--sp:${S[id].color}">${S[id].name}</button>`).join('');
    earTabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setSpecies(b.dataset.sp)));
  }

  function setSpecies(id) {
    state.species = id;
    if (earTabs) earTabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.sp === id ? 'true' : 'false'));
    const sp = S[id];
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.sp === id ? 'true' : 'false'));
    document.documentElement.style.setProperty('--sp', sp.color);
    $('panelSpecies').textContent = sp.name;
    $('panelSummary').textContent = sp.summary;
    $('splitTagRight').textContent = sp.name;
    document.querySelectorAll('[data-only]').forEach(el => { el.hidden = el.dataset.only !== id; });
    smell.species = id;
    W.Hearing.setSpecies(id);
    const note = { snake: 'Las serpientes oyen sobre todo vibraciones del suelo a través de la mandíbula.', bee: 'Las abejas no oyen como nosotros: sus antenas detectan el movimiento del aire a corta distancia.', fish: 'El pez dorado oye a través de la vejiga natatoria y siente el agua con la línea lateral.' }[id];
    $('hearingNote').textContent = note || 'Rango audible comparado. Con un vídeo con sonido verás su espectro en directo. La zona rayada queda fuera de lo que graba un micrófono normal.';
    if (id === 'snake') engine.clearHeat();
    state.dirty = true;
  }

  // ---------- fuentes ----------
  function useSource(el, name) {
    if (state.video && state.video !== el) { state.video.pause(); }
    state.video = el instanceof HTMLVideoElement ? el : null;
    state.sourceName = name || 'imagen';
    engine.setSource(el, W.workSize(1600));
    engine.clearHeat();
    smell.resize(canvas.width, canvas.height);
    stage.style.setProperty('--ar', (canvas.width / canvas.height).toFixed(4));
    $('videoCtrl').hidden = !state.video;
    $('recVid').hidden = !state.video;
    $('exportNote').textContent = state.video ? 'La grabación incluye el sonido filtrado y termina al pulsar de nuevo o al acabar el vídeo.' : '';
    state.dirty = true;
  }

  const samplesEl = $('samples');
  W.SAMPLES.forEach((smp, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sample'; b.title = smp.label;
    b.setAttribute('aria-label', 'Ejemplo: ' + smp.label);
    const thumb = W.EMBEDDED[smp.id];
    b.innerHTML = thumb ? `<img src="${thumb}" alt="">` : `<span>${smp.label}</span>`;
    b.addEventListener('click', () => {
      samplesEl.querySelectorAll('.sample').forEach(x => x.classList.toggle('is-active', x === b));
      W.loadSample(smp).then(src => { useSource(src, smp.id); if (smp.species && smp.species !== state.species && i > 1) setSpecies(smp.species); });
    });
    samplesEl.appendChild(b);
    if (!thumb && i > 0) b.hidden = true; // sin fotos solo queda la escena generada
  });

  function loadFile(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const base = file.name.replace(/\.[^.]+$/, '');
    /* Algunas galerías de Android entregan el archivo sin tipo: se deduce por la extensión. */
    const kind = W.fileKind(file);
    if (kind === 'video') {
      const v = document.createElement('video');
      v.src = url; v.loop = true; v.playsInline = true; v.crossOrigin = 'anonymous';
      v.addEventListener('loadeddata', () => {
        useSource(v, base);
        W.Hearing.attach(v); W.Hearing.resume(); applyVolume();
        v.play().catch(() => {});
        $('playBtn').textContent = 'Pausar';
      }, { once: true });
      v.addEventListener('ended', () => stopRecording());
    } else if (kind === 'image') {
      URL.revokeObjectURL(url);
      upStatus('Abriendo la foto…');
      W.readPhoto(file, W.workSize(1600), upStatus)
        .then(src => { useSource(src, base); upStatus(''); })
        .catch(() => upStatus('No se pudo abrir esa foto. Prueba con otra o envíala como JPG.', true));
    } else {
      upStatus('Ese archivo no es una imagen ni un vídeo. Prueba con JPG, PNG, WEBP, MP4 o WEBM.', true);
    }
    samplesEl.querySelectorAll('.sample').forEach(x => x.classList.remove('is-active'));
  }
  function upStatus(msg, err) {
    const el = $('uploadStatus'); if (!el) return;
    el.textContent = msg; el.hidden = !msg; el.classList.toggle('is-error', !!err);
  }
  $('fileInput').addEventListener('click', () => W.markPicking(true));
  $('fileInput').addEventListener('change', e => { W.markPicking(false); loadFile(e.target.files[0]); e.target.value = ''; });
  if (W.reloadedWhilePicking()) {
    W.markPicking(false);
    upStatus('Tu navegador recargó la página mientras elegías la foto, normalmente por falta de memoria. Cierra otras pestañas y vuelve a intentarlo.', true);
  }

  const drop = $('drop');
  ['dragenter', 'dragover'].forEach(t => stage.addEventListener(t, e => { e.preventDefault(); drop.hidden = false; }));
  ['dragleave', 'drop'].forEach(t => stage.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || e.target === drop) drop.hidden = true; }));
  stage.addEventListener('drop', e => loadFile(e.dataTransfer.files[0]));

  $('playBtn').addEventListener('click', () => {
    const v = state.video; if (!v) return;
    W.Hearing.resume();
    if (v.paused) { v.play(); $('playBtn').textContent = 'Pausar'; } else { v.pause(); $('playBtn').textContent = 'Reproducir'; }
  });

  const fmtT = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  function applyVolume() {
    const v = $('volume').value / 100, muted = $('muteBtn').getAttribute('aria-pressed') === 'true';
    W.Hearing.setVolume(v, muted);
  }
  $('volume').addEventListener('input', () => { $('muteBtn').setAttribute('aria-pressed', 'false'); $('muteBtn').textContent = 'Silenciar'; applyVolume(); });
  $('muteBtn').addEventListener('click', () => {
    const m = $('muteBtn').getAttribute('aria-pressed') !== 'true';
    $('muteBtn').setAttribute('aria-pressed', String(m));
    $('muteBtn').textContent = m ? 'Activar sonido' : 'Silenciar';
    applyVolume();
  });
  let seeking = false;
  $('seek').addEventListener('input', e => {
    const v = state.video; if (!v || !v.duration) return;
    seeking = true; v.currentTime = (e.target.value / 1000) * v.duration;
  });
  $('seek').addEventListener('change', () => { seeking = false; });
  function updateTime() {
    const v = state.video; if (!v || !v.duration) return;
    if (!seeking) $('seek').value = Math.round(v.currentTime / v.duration * 1000);
    $('vTime').textContent = `${fmtT(v.currentTime)} / ${fmtT(v.duration)}`;
  }

  // ejemplos de sonido fuera de nuestro rango
  const exEl = $('soundExamples');
  W.Hearing.EXAMPLES.forEach(ex => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'example';
    b.innerHTML = `<b>${ex.label}</b><span>${ex.who}</span>`;
    b.addEventListener('click', () => W.Hearing.playExample(ex));
    exEl.appendChild(b);
  });

  // ---------- comparación ----------
  const handle = $('splitHandle');
  function setSplit(v) {
    state.split = Math.min(1, Math.max(0, v));
    handle.style.left = (state.split * 100) + '%';
    handle.setAttribute('aria-valuenow', Math.round(state.split * 100));
    state.dirty = true;
  }
  let dragging = false, downAt = null;
  stage.addEventListener('pointerdown', e => {
    downAt = { x: e.clientX, y: e.clientY, onHandle: e.target.closest('.split-handle') };
    if (state.compare && downAt.onHandle) { dragging = true; stage.setPointerCapture(e.pointerId); }
  });
  stage.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    if (dragging) { setSplit((e.clientX - r.left) / r.width); return; }
    if (state.species === 'snake' && !smell.on) {
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (!state.compare || x >= state.split) engine.brush = { x, y, strength: e.buttons ? 0.5 : 0.3 };
    }
  });
  stage.addEventListener('pointerup', e => {
    const r = canvas.getBoundingClientRect();
    const moved = downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 4;
    if (!dragging && !moved && smell.on) {
      smell.addSource((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    } else if (!dragging && !moved && state.compare && !downAt.onHandle) {
      setSplit((e.clientX - r.left) / r.width);
    }
    dragging = false; downAt = null;
  });
  handle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { setSplit(state.split - 0.05); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setSplit(state.split + 0.05); e.preventDefault(); }
  });

  // ---------- controles ----------
  const bind = (id, fn) => $(id).addEventListener('input', e => { fn(e.target); state.dirty = true; });
  bind('light', t => {
    state.light = t.value / 100;
    $('lightOut').textContent = state.light > 0.8 ? 'Día' : state.light > 0.45 ? 'Atardecer' : state.light > 0.15 ? 'Crepúsculo' : 'Noche';
  });
  bind('dist', t => {
    state.sceneDeg = +t.value;
    $('distOut').textContent = state.sceneDeg < 12 ? 'cerca' : state.sceneDeg < 24 ? 'media' : 'lejos';
  });
  bind('depth', t => { state.depth = +t.value; $('depthOut').textContent = String(state.depth).replace('.', ',') + ' m'; });
  bind('snell', t => { state.snell = t.checked; });
  bind('trail', t => {
    const v = +t.value;
    state.heatDecay = 0.96 + (v / 100) * 0.0385;
    $('trailOut').textContent = v < 25 ? 'corta' : v < 70 ? 'media' : 'larga';
  });
  bind('uv', t => { state.uv = t.checked; });
  bind('compare', t => { state.compare = t.checked; handle.hidden = !t.checked; });
  bind('earFilter', t => W.Hearing.setEnabled(t.checked));
  bind('smell', t => { smell.on = t.checked; stage.classList.toggle('is-smelling', t.checked); });

  // ---------- render ----------
  function env() {
    return {
      light: state.light, sceneDeg: state.sceneDeg, depth: state.depth,
      uv: state.uv ? 1 : 0, snell: state.snell && state.species === 'fish',
      split: state.compare ? state.split : 0, heatDecay: state.heatDecay
    };
  }
  let last = performance.now(), visible = true;
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; })).observe(stage);
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible && !state.recording) return;
    const live = state.video && !state.video.paused;
    const nightNoise = state.light < 0.99;
    if (state.video) updateTime();
    if (state.dirty || live || nightNoise || state.species === 'snake') {
      engine.render(W.SenseEngine.configFor(S[state.species]), env());
      state.dirty = false;
    }
    smell.split = state.compare ? state.split : 0;
    smell.step(dt); smell.draw();
    if (state.recording) composite(state.recording.canvas);
  }

  // ---------- exportación ----------
  function composite(out) {
    out.width = canvas.width; out.height = canvas.height;
    const g = out.getContext('2d');
    g.drawImage(canvas, 0, 0);
    if (smell.on) g.drawImage($('smellCanvas'), 0, 0);
    const w = out.width, h = out.height, k = w / 1200;
    const split = state.compare ? state.split : 0;
    g.font = `600 ${Math.round(18 * k)}px Archivo, sans-serif`;
    g.textBaseline = 'bottom';
    const label = (txt, x, align) => {
      g.textAlign = align;
      g.fillStyle = 'rgba(6,9,15,0.6)';
      const tw = g.measureText(txt).width, pad = 10 * k;
      const bx = align === 'left' ? x : x - tw - pad * 2;
      g.fillRect(bx, h - 46 * k, tw + pad * 2, 32 * k);
      g.fillStyle = '#e9eef6';
      g.fillText(txt, align === 'left' ? x + pad : x - pad, h - 20 * k);
    };
    if (split > 0.02) {
      g.fillStyle = '#e9eef6';
      g.fillRect(split * w - k, 0, 2 * k, h);
      label('Humano', 16 * k, 'left');
    }
    label(`${S[state.species].name}, simulación WAIRUA`, w - 16 * k, 'right');
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const slug = () => `wairua-${state.species}-${state.sourceName}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-');

  $('saveImg').addEventListener('click', () => {
    engine.render(W.SenseEngine.configFor(S[state.species]), env());
    const out = document.createElement('canvas');
    composite(out);
    out.toBlob(b => { if (b) download(b, slug() + '.png'); else $('exportNote').textContent = 'No se pudo generar la imagen. Si abriste la web desde una carpeta, prueba con una de tus fotos.'; }, 'image/png');
  });

  function stopRecording() {
    const r = state.recording; if (!r) return;
    r.rec.stop();
  }
  $('recVid').addEventListener('click', () => {
    if (state.recording) { stopRecording(); return; }
    if (!window.MediaRecorder) { $('exportNote').textContent = 'Este navegador no permite grabar vídeo. Prueba con Chrome o Edge.'; return; }
    const out = document.createElement('canvas');
    composite(out);
    const stream = out.captureStream(30);
    const a = W.Hearing.stream();
    if (a) a.getAudioTracks().forEach(t => stream.addTrack(t));
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 8e6 } : undefined);
    const chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const type = rec.mimeType || 'video/webm';
      download(new Blob(chunks, { type }), slug() + (type.includes('mp4') ? '.mp4' : '.webm'));
      state.recording = null;
      $('recVid').textContent = 'Grabar vídeo';
      $('recVid').classList.remove('is-rec');
    };
    state.recording = { rec, canvas: out };
    state.video.currentTime = 0; state.video.play(); W.Hearing.resume();
    rec.start(250);
    $('recVid').textContent = 'Detener y descargar';
    $('recVid').classList.add('is-rec');
  });

  // ---------- inicio ----------
  W.Hearing.init($('spectro'));
  setSpecies('dog');
  setSplit(0.5);
  const first = samplesEl.querySelector('.sample');
  if (first) first.click();
  requestAnimationFrame(loop);

  W.lab = { setSpecies };
})();
