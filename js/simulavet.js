/* WAIRUA · SimulaVet
   Apoyo para la consulta: la misma escena vista por un perro o gato sano y por
   uno con una patología ocular o auditiva frecuente. Son aproximaciones
   divulgativas, no una medida del déficit de un paciente concreto. */
(function () {
  'use strict';
  const W = window.WAIRUA;
  const S = W.SPECIES;
  const $ = id => document.getElementById(id);
  const canvas = $('vetCanvas');
  if (!canvas) return;
  let engine;
  try { engine = new W.SenseEngine(canvas); } catch (e) { $('vetStage').innerHTML = '<p class="stage-error">SimulaVet necesita WebGL.</p>'; return; }

  const STAGES3 = ['inicial', 'avanzada', 'final'];
  const stageName = v => v < 0.34 ? STAGES3[0] : v < 0.75 ? STAGES3[1] : STAGES3[2];

  /* ---------- patologías ---------- */
  const VISION = {
    cataract: {
      name: 'Cataratas', type: 1, sev: true, blur: s => 0.5 + 22 * s * s,
      what: 'El cristalino, la lente del ojo, pierde transparencia. La imagen se vuelve lechosa y sin contraste, y en la fase final solo distingue luz y sombra.',
      home: 'Choca con objetos fuera de sitio, duda en escaleras o con poca luz, no sigue la pelota. Se ve el ojo blanquecino.',
      help: 'Si la retina está sana, se puede operar (facoemulsificación) y recuperar la visión. Conviene valorar la retina antes.',
      dog: 'En el perro diabético son muy frecuentes: la mitad tiene cataratas a los 170 días del diagnóstico y el 75 % al año. Pueden completarse en días.',
      cat: 'En el gato son menos frecuentes y suelen ser secundarias a una uveítis.'
    },
    sclerosis: {
      name: 'Esclerosis nuclear', type: 2, sev: false, fixed: 0.6, blur: () => 1.2,
      what: 'Cambio normal con la edad, desde los 6 o 7 años: el centro del cristalino se compacta y se ve azul grisáceo. Se confunde con cataratas, pero apenas afecta a la visión.',
      home: 'Casi nada. Quizá le cueste algo más enfocar de cerca.',
      help: 'No necesita tratamiento. En la revisión se distingue de una catarata con la luz del oftalmoscopio: el reflejo del fondo de ojo se sigue viendo.'
    },
    glaucoma: {
      name: 'Glaucoma', type: 3, sev: true, blur: s => 4 * s,
      what: 'Sube la presión dentro del ojo y daña la retina y el nervio óptico. La pérdida de campo que mostramos es aproximada: en animales no se puede medir como en personas.',
      home: 'Ojo rojo, córnea azulada, pupila dilatada, lagrimeo; entorna el ojo o se lo frota. Duele.',
      help: 'Es una urgencia: hay que medir la presión ocular cuanto antes, porque la visión puede perderse en horas o pocos días.',
      dog: 'En el perro es frecuente el glaucoma primario en razas predispuestas, como cocker, basset hound, shiba o husky siberiano. Si un ojo lo sufre, el otro está en riesgo.',
      cat: 'En el gato suele ser secundario a uveítis o tumores y avanza despacio, con pocos signos.'
    },
    detachment: {
      name: 'Desprendimiento de retina', type: 4, sev: true, blur: () => 0,
      what: 'La retina se separa de su base y deja de funcionar en esa zona. Si se despega entera, ese ojo no ve.',
      home: 'Pupilas muy dilatadas que no se cierran con la luz, desorientación o ceguera brusca. A veces se nota un reflejo extraño en el ojo.',
      help: 'Si se trata pronto la causa, la retina puede volver a pegarse y recuperar parte de la visión.',
      dog: 'En el perro puede deberse a hipertensión, inflamación, traumatismos o malformaciones hereditarias.',
      cat: 'En el gato mayor la causa más habitual es la hipertensión arterial, a menudo por enfermedad renal o hipertiroidismo. Por eso se mide la tensión en las revisiones.'
    },
    pra: {
      name: 'Atrofia progresiva de retina', type: 5, sev: true, light: true, blur: s => 2 * s,
      what: 'Enfermedad hereditaria: los fotorreceptores mueren poco a poco. Primero fallan los bastones y aparece la ceguera nocturna; después, los conos. Baja la luz ambiente para verlo.',
      home: 'Al principio duda de noche o en sitios oscuros; meses después, también de día. Pupilas dilatadas y ojos que brillan más.',
      help: 'No duele y no tiene cura. Hay test genéticos para muchas razas que permiten evitarla en la cría. Ayuda no mover los muebles, dejar luces nocturnas y guiarle con la voz.',
      dog: 'Descrita en decenas de razas; la forma prcd es de las más extendidas.',
      cat: 'En el gato se conoce sobre todo en abisinios y somalíes.'
    }
  };
  const HEARING = {
    uni: {
      name: 'Sordera congénita en un oído', ears: [1, 0], sev: false,
      what: 'Ligada a la pigmentación blanca (genes piebald y merle): sin melanocitos, el oído interno degenera a las 3 o 4 semanas de vida. Es permanente.',
      home: 'Oye, pero le cuesta saber de dónde viene el sonido. A menudo pasa desapercibida en casa. Escúchalo con auriculares.',
      help: 'Solo se confirma con la prueba BAER, a partir de las 5 semanas. Importa para la cría: los afectados de un oído transmiten la sordera.',
      dog: 'En dálmatas, cerca del 30 % es sordo de uno o ambos oídos, con 2 o 3 unilaterales por cada bilateral.',
      cat: 'En gatos blancos es sordo de uno o ambos oídos el 17 % sin ojos azules, el 40 % con uno azul y el 85 % con los dos azules.'
    },
    bi: {
      name: 'Sordera congénita en los dos oídos', ears: [0, 0], sev: false,
      what: 'El mismo origen, en ambos oídos. El cachorro o gatito no oye nada, aunque sigue notando vibraciones del suelo.',
      home: 'No acude a su nombre ni al timbre, se sobresalta si le tocan dormido, puede vocalizar muy fuerte. Los hermanos de camada suelen notarlo antes que nadie.',
      help: 'Vive bien con adaptaciones: señas de mano, una luz para llamarle, despertarle con suavidad y pasear con correa.',
      dog: 'En dálmatas, alrededor del 8 al 10 % es sordo de ambos oídos.',
      cat: 'Muy frecuente en gatos blancos de ojos azules.'
    },
    presby: {
      name: 'Pérdida auditiva por la edad', ears: [1, 1], sev: true,
      what: 'Con los años se pierden primero los agudos, porque mueren las células ciliadas de la base de la cóclea. Después la pérdida avanza hacia los graves.',
      home: 'Deja de acudir al silbido o a sonidos agudos pero sigue oyendo palmadas o pasos. Duerme más profundo y se sobresalta al despertar.',
      help: 'Señas de mano, vibraciones (pisar fuerte), luces. Revisar los oídos para descartar una otitis que la empeore.'
    },
    otitis: {
      name: 'Otitis (sordera de conducción)', ears: [1, 1], sev: true,
      what: 'Inflamación, cera o pus en el conducto o el oído medio impiden que el sonido llegue bien al oído interno. Todo suena más bajo y apagado.',
      home: 'Sacude la cabeza, se rasca, mal olor, ladea la cabeza, parece que «no hace caso».',
      help: 'Suele mejorar con el tratamiento de la otitis y su causa. Si es crónica, puede dejar secuelas.'
    }
  };

  const st = { sp: 'dog', sense: 'vista', cond: 'cataract', hcond: 'uni', sev: 0.55, light: 1, split: 0.5 };

  /* ---------- controles ---------- */
  $('vetSpecies').innerHTML = ['dog', 'cat'].map(id => `<button type="button" role="tab" class="chip" data-vsp="${id}" style="--sp:${S[id].color}">${S[id].name}</button>`).join('');
  $('vetSense').innerHTML = [['vista', 'Vista'], ['oido', 'Oído']].map(([k, l]) => `<button type="button" role="tab" class="chip chip-plain" data-vse="${k}">${l}</button>`).join('');
  $('vetSounds').innerHTML = `
    <div class="vet-sound-row">${[['bell', 'Timbre'], ['whistle', 'Silbido'], ['kibble', 'Bolsa de pienso']].map(([k, l], i) => `<button type="button" class="chip chip-plain" data-snd="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>
    <div class="vet-play">
      <button type="button" class="btn btn-ghost" data-play="healthy">Oír sano</button>
      <button type="button" class="btn btn-primary" data-play="patho">Oír con la patología</button>
    </div>`;
  let sound = 'bell';

  function renderConds() {
    const list = st.sense === 'vista' ? VISION : HEARING;
    const cur = st.sense === 'vista' ? st.cond : st.hcond;
    $('vetConds').innerHTML = Object.keys(list).map(k => `<button type="button" role="radio" data-cond="${k}" aria-checked="${k === cur}">${list[k].name}</button>`).join('');
    $('vetConds').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      if (!b.isConnected) return;
      if (st.sense === 'vista') st.cond = b.dataset.cond; else st.hcond = b.dataset.cond;
      update();
    }));
  }

  function info(c) {
    const extra = c[st.sp];
    return `<h3>${c.name}</h3>
      <p class="vet-what">${c.what}</p>
      <dl>
        <dt>Qué notará la familia</dt><dd>${c.home}</dd>
        <dt>Cómo ayudar</dt><dd>${c.help}</dd>
        ${extra ? `<dt>En el ${S[st.sp].name.toLowerCase()}</dt><dd>${extra}</dd>` : ''}
      </dl>`;
  }

  function update() {
    const vis = st.sense === 'vista';
    const c = vis ? VISION[st.cond] : HEARING[st.hcond];
    $('vetStage').style.setProperty('--sp', S[st.sp].color);
    document.querySelectorAll('[data-vsp]').forEach(b => b.setAttribute('aria-selected', b.dataset.vsp === st.sp ? 'true' : 'false'));
    document.querySelectorAll('[data-vse]').forEach(b => b.setAttribute('aria-selected', b.dataset.vse === st.sense ? 'true' : 'false'));
    renderConds();
    $('vetSevCtrl').hidden = !c.sev;
    $('vetSevOut').textContent = stageName(st.sev);
    $('vetLightCtrl').hidden = !vis;
    $('vetLightOut').textContent = st.light > 0.7 ? 'día' : st.light > 0.3 ? 'atardecer' : 'noche';
    $('vetSounds').hidden = vis;
    $('vetEars').hidden = vis;
    $('vetSplit').hidden = !vis;
    $('vetInfo').innerHTML = info(c);
    $('vetTagL').textContent = `${S[st.sp].name} sano`;
    $('vetTagR').textContent = 'Con ' + c.name.charAt(0).toLowerCase() + c.name.slice(1).split(' (')[0];
    if (!vis) drawEars(c);
    draw();
  }

  /* ---------- imagen ---------- */
  function draw() {
    if (!engine.source) return;
    const base = W.SenseEngine.configFor(S[st.sp]);
    const c = VISION[st.cond];
    if (!c) return;
    const sev = c.sev ? st.sev : c.fixed;
    const sick = Object.assign({}, base, { extraBlur: c.blur(sev), patho: { type: c.type, sev } });
    engine.render(sick, { light: st.light, sceneDeg: 16, depth: 3, split: st.sense === 'vista' ? st.split : 0, left: base });
  }
  function useSource(el) {
    engine.setSource(el, W.workSize(1400));
    $('vetStage').style.setProperty('--ar', (canvas.width / canvas.height).toFixed(4));
    draw();
  }
  W.loadSample(W.SAMPLES.find(s => s.id === 'garden')).then(useSource);
  $('vetFile').addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    W.markPicking(false);
    e.target.value = '';
    if (!f || W.fileKind(f) !== 'image') return;
    W.readPhoto(f, W.workSize(1400)).then(useSource).catch(() => {});
  });
  $('vetFile').addEventListener('click', () => W.markPicking(true));

  // línea de comparación
  const handle = $('vetSplit'), stageEl = $('vetStage');
  function setSplit(v) {
    st.split = Math.max(0.02, Math.min(0.98, v));
    handle.style.left = (st.split * 100) + '%';
    handle.setAttribute('aria-valuenow', Math.round(st.split * 100));
    draw();
  }
  let drag = false;
  stageEl.addEventListener('pointerdown', e => { if (st.sense !== 'vista') return; drag = true; stageEl.setPointerCapture(e.pointerId); const r = stageEl.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width); });
  stageEl.addEventListener('pointermove', e => { if (!drag) return; const r = stageEl.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width); });
  stageEl.addEventListener('pointerup', () => { drag = false; });
  handle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { setSplit(st.split - 0.05); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setSplit(st.split + 0.05); e.preventDefault(); }
  });

  /* ---------- oído: audiograma simplificado ---------- */
  function hearingState(c) {
    const h = S[st.sp].hearing;
    const s = st.sev;
    let hi = h.max, lo = h.min, db = 0;
    if (st.hcond === 'presby') hi = Math.pow(10, Math.log10(h.max) - s * (Math.log10(h.max) - Math.log10(1500)));
    if (st.hcond === 'presby') db = Math.round(s * 20);
    if (st.hcond === 'otitis') db = Math.round(10 + s * 30);
    return { lo, hi, db, ears: c.ears, max: h.max, min: h.min };
  }
  function drawEars(c) {
    const hs = hearingState(c);
    const X = f => ((Math.log10(f) - 1) / 4 * 100).toFixed(2) + '%';
    const fmt = f => f >= 1000 ? Math.round(f / 1000) + ' kHz' : Math.round(f) + ' Hz';
    const row = (label, on) => `<div class="ear-row">
        <b>${label}</b>
        <div class="ear-track">
          <i class="ear-normal" style="left:${X(hs.min)};width:calc(${X(hs.max)} - ${X(hs.min)})"></i>
          ${on ? `<i class="ear-now" style="left:${X(hs.lo)};width:calc(${X(hs.hi)} - ${X(hs.lo)});opacity:${1 - hs.db / 60}"></i>` : ''}
        </div>
        <span>${on ? `${fmt(hs.lo)} a ${fmt(hs.hi)}${hs.db ? `, −${hs.db} dB` : ''}` : 'sin respuesta'}</span>
      </div>`;
    $('vetEars').innerHTML = `
      <div class="ears-box">
        <p class="ears-title">Lo que oye cada oído</p>
        ${row('Izquierdo', hs.ears[0])}
        ${row('Derecho', hs.ears[1])}
        <div class="ear-axis"><span>10 Hz</span><span>100 Hz</span><span>1 kHz</span><span>10 kHz</span><span>100 kHz</span></div>
        <p class="ears-legend"><i class="ear-normal"></i> rango de un ${S[st.sp].name.toLowerCase()} sano <i class="ear-now"></i> con la patología</p>
        <p class="ears-note">Esquema orientativo. En la clínica, la audición se mide con la prueba BAER, que registra la respuesta del nervio y del tronco del encéfalo al sonido.</p>
      </div>`;
  }

  /* ---------- oído: sonidos sintetizados ---------- */
  let ac = null, playing = [];
  function ctx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = ac || new AC();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function buildSound(a, out, t) {
    const tone = (f, at, dur, g0) => {
      [1, 2, 3, 4.2].forEach((h, i) => {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.value = f * h; o.type = 'sine';
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(g0 / (i + 1.4), at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g).connect(out); o.start(at); o.stop(at + dur + 0.05); playing.push(o);
      });
    };
    if (sound === 'bell') { tone(659, t, 1.2, 0.35); tone(523, t + 0.55, 1.5, 0.35); }
    if (sound === 'whistle') {
      [0, 0.75].forEach(d => {
        const o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(2600, t + d); o.frequency.linearRampToValueAtTime(4200, t + d + 0.5);
        lfo.frequency.value = 7; lg.gain.value = 60; lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.25, t + d + 0.05); g.gain.setValueAtTime(0.25, t + d + 0.45); g.gain.linearRampToValueAtTime(0, t + d + 0.6);
        o.connect(g).connect(out); o.start(t + d); o.stop(t + d + 0.65); lfo.start(t + d); lfo.stop(t + d + 0.65); playing.push(o, lfo);
      });
    }
    if (sound === 'kibble') {
      const len = Math.floor(a.sampleRate * 1.6), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let k = 0; k < 26; k++) {
        const s0 = Math.floor((0.05 + Math.random() * 1.4) * a.sampleRate), n = Math.floor(a.sampleRate * (0.01 + Math.random() * 0.03)), amp = 0.3 + Math.random() * 0.5;
        for (let i = 0; i < n && s0 + i < len; i++) d[s0 + i] += (Math.random() * 2 - 1) * amp * Math.exp(-i / (n / 4));
      }
      const src = a.createBufferSource(), hp = a.createBiquadFilter();
      src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 1800;
      src.connect(hp).connect(out); src.start(t); playing.push(src);
    }
  }
  function play(withPatho) {
    const a = ctx(); if (!a) return;
    playing.forEach(n => { try { n.stop(); } catch (e) { /* ya parado */ } }); playing = [];
    const c = HEARING[st.hcond], hs = hearingState(c);
    const master = a.createGain(); master.gain.value = 0.8;
    let node = master;
    if (withPatho) {
      const lp = a.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.value = st.hcond === 'otitis' ? 2200 - st.sev * 1200 : Math.min(20000, hs.hi);
      lp.Q.value = 0.5;
      const g = a.createGain(); g.gain.value = Math.pow(10, -hs.db / 20);
      const lr = c.ears;
      if (!lr[0] && !lr[1]) g.gain.value = 0;
      const pan = a.createStereoPanner ? a.createStereoPanner() : null;
      master.connect(lp).connect(g);
      node = g;
      if (pan) { pan.pan.value = lr[0] && !lr[1] ? -1 : !lr[0] && lr[1] ? 1 : 0; node.connect(pan); node = pan; }
    }
    node.connect(a.destination);
    buildSound(a, master, a.currentTime + 0.05);
  }
  document.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => {
    sound = b.dataset.snd;
    document.querySelectorAll('[data-snd]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  }));
  document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => play(b.dataset.play === 'patho')));

  /* ---------- eventos ---------- */
  document.querySelectorAll('[data-vsp]').forEach(b => b.addEventListener('click', () => { st.sp = b.dataset.vsp; update(); }));
  document.querySelectorAll('[data-vse]').forEach(b => b.addEventListener('click', () => { st.sense = b.dataset.vse; update(); }));
  $('vetSev').addEventListener('input', e => { st.sev = e.target.value / 100; $('vetSevOut').textContent = stageName(st.sev); if (st.sense === 'vista') draw(); else drawEars(HEARING[st.hcond]); });
  $('vetLight').addEventListener('input', e => { st.light = Math.max(0.04, e.target.value / 100); $('vetLightOut').textContent = st.light > 0.7 ? 'día' : st.light > 0.3 ? 'atardecer' : 'noche'; draw(); });
  window.addEventListener('resize', draw);
  update();
})();
