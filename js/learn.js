/* WAIRUA · Aprende: anatomía y fisiología de los sentidos.
   Cuatro piezas pequeñas e interactivas: el ojo por dentro, daltonismo,
   la cóclea y avances médicos verificados. */
(function () {
  'use strict';
  const W = window.WAIRUA;
  const S = W.SPECIES;
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  const fmtHz = f => f >= 1000 ? nf.format(f >= 10000 ? Math.round(f / 1000) : Math.round(f / 100) / 10) + ' kHz' : Math.round(f) + ' Hz';

  /* =====================================================================
     1 · EL OJO POR DENTRO
     ===================================================================== */
  const EYE_SP = ['human', 'dog', 'cat', 'horse', 'bird'];
  const PARTS = {
    cornea: {
      name: 'Córnea',
      all: 'La lente fija del ojo: aporta cerca de dos tercios del enfoque. Transparente porque no tiene vasos sanguíneos.',
      human: 'Unos 11,5 mm de diámetro. Muy curvada, enfoca con nitidez sobre la fóvea.',
      dog: 'Proporcionalmente más grande que la nuestra: entra más luz a costa de algo de nitidez.',
      cat: 'Enorme para el tamaño del ojo. Es una de las claves de su visión con poca luz.',
      horse: 'El caballo tiene el ojo más grande de los mamíferos terrestres; su córnea es ovalada, más ancha que alta.',
      bird: 'En las aves, la córnea también cambia de curvatura al enfocar, algo que nosotros no podemos hacer.'
    },
    pupil: {
      name: 'Pupila',
      all: 'Regula la luz que entra, como el diafragma de una cámara.',
      human: 'Redonda. Su área cambia unas 15 veces entre la oscuridad y el sol.',
      dog: 'Redonda y amplia. Prioriza captar luz sobre la profundidad de campo.',
      cat: 'Una rendija vertical que puede cambiar su área unas 135 veces: cerrada al sol, casi todo el iris abierto de noche. Las rendijas verticales son típicas de cazadores al acecho que viven cerca del suelo.',
      horse: 'Horizontal y alargada. Amplía la imagen nítida del horizonte y el suelo para vigilar depredadores mientras pasta.',
      bird: 'Redonda, pero su iris tiene músculo estriado: la ajusta muy deprisa, casi a voluntad.'
    },
    lens: {
      name: 'Cristalino',
      all: 'La lente que cambia de forma para enfocar de lejos a cerca (acomodación).',
      human: 'De joven acomoda mucho; con la edad pierde elasticidad y aparece la presbicia.',
      dog: 'Acomoda poco: lo que está a menos de 30 a 50 cm lo ve borroso. Por eso olfatea lo que tiene delante.',
      cat: 'También acomoda poco. De muy cerca se guía por los bigotes más que por la vista.',
      horse: 'Acomodación limitada. Mueve la cabeza para colocar lo que mira en la parte más nítida de la retina.',
      bird: 'Acomoda muy rápido. Un martín pescador pasa de enfocar en el aire a enfocar bajo el agua.'
    },
    retina: {
      name: 'Retina',
      all: 'La capa sensible: conos para el color y la luz de día, bastones para la penumbra.',
      human: 'Tiene fóvea, una pequeña fosa llena de conos donde la imagen es más nítida. Tres tipos de cono.',
      dog: 'Sin fóvea. Domina el bastón y la zona más nítida es una franja horizontal (estría visual). Dos tipos de cono.',
      cat: 'Una zona central sin fóvea, rodeada de muchísimos bastones. Dos tipos de cono, con pocos conos para el rojo-verde.',
      horse: 'Una estría visual horizontal muy marcada: ve nítido a lo largo del horizonte. Dos tipos de cono.',
      bird: 'Cuatro tipos de cono, uno sensible al ultravioleta, cada uno con una gotita de aceite coloreada que afina el color. Muchas rapaces tienen dos fóveas.'
    },
    tapetum: {
      name: 'Tapetum lucidum',
      all: 'Una capa reflectante detrás de la retina: devuelve la luz que no se absorbió y da a los fotorreceptores una segunda oportunidad. Es el brillo de los ojos en una foto con flash.',
      human: 'No tenemos tapetum. Por eso nuestros ojos salen rojos con flash, no verdes o amarillos.',
      dog: 'Sí. A cambio de ver mejor de noche pierde algo de nitidez por la luz que rebota.',
      cat: 'Sí, muy desarrollado. Le basta una fracción de la luz que necesitamos nosotros para ver.',
      horse: 'Sí, de tipo fibroso. Le ayuda en el crepúsculo, aunque se adapta despacio a los cambios bruscos de luz.',
      bird: 'La mayoría de aves no lo tienen. Las rapaces nocturnas compensan con ojos enormes y muchos bastones.'
    },
    nerve: {
      name: 'Nervio óptico',
      all: 'Lleva la imagen al cerebro. Donde sale no hay fotorreceptores: es el punto ciego que todos tenemos.',
      human: 'Nuestra retina se nutre de vasos que la recorren por encima.',
      dog: 'En el fondo de ojo del perro el disco óptico es fácil de ver, rodeado por el tapetum.',
      cat: 'Su disco óptico es pequeño y redondo, sin mielina, y suele verse oscuro sobre el tapetum.',
      horse: 'Disco óptico ovalado y horizontal, a juego con su estría visual.',
      bird: 'Junto al nervio sale el pecten: un peine de vasos que se adentra en el ojo y nutre una retina sin vasos propios, más limpia para ver.'
    }
  };
  const HOT = { cornea: [62, 111], pupil: [76, 150], lens: [110, 188], retina: [300, 82], tapetum: [298, 215], nerve: [338, 160] };

  function pupilSVG(id) {
    const iris = { human: '#6b5236', dog: '#7a4f22', cat: '#a7a23a', horse: '#4a2f1d', bird: '#c8902b' }[id];
    const pupil = {
      human: '<circle cx="40" cy="40" r="11"/>',
      dog: '<circle cx="40" cy="40" r="14"/>',
      cat: '<ellipse cx="40" cy="40" rx="4" ry="20"/>',
      horse: '<rect x="20" y="33" width="40" height="14" rx="7"/>',
      bird: '<circle cx="40" cy="40" r="10"/>'
    }[id];
    return `<svg viewBox="0 0 80 80" class="pupil-svg" aria-hidden="true"><circle cx="40" cy="40" r="30" fill="${iris}"/><g fill="#020305">${pupil}</g><circle cx="33" cy="32" r="3" fill="#fff" opacity=".7"/></svg>`;
  }

  function eyeSVG(id, active) {
    const tap = ['dog', 'cat', 'horse'].includes(id);
    const tapCol = { dog: '#3fb7a0', cat: '#c9d94a', horse: '#4f8fc9' }[id];
    const fovea = id === 'human' || id === 'bird';
    const pupilGap = id === 'cat' ? 10 : id === 'horse' ? 14 : 18;
    const hs = Object.keys(HOT).map(k => {
      const [x, y] = HOT[k];
      return `<g class="hot${k === active ? ' is-on' : ''}" data-part="${k}" tabindex="0" role="button" aria-label="${PARTS[k].name}">
        <circle cx="${x}" cy="${y}" r="13" class="hot-halo"/><circle cx="${x}" cy="${y}" r="5" class="hot-dot"/></g>`;
    }).join('');
    return `<svg viewBox="0 0 380 300" class="eye-svg" role="group" aria-label="Corte del ojo">
      <defs>
        <radialGradient id="vit" cx="55%" cy="50%" r="60%"><stop offset="0" stop-color="#16202e"/><stop offset="1" stop-color="#0c131d"/></radialGradient>
      </defs>
      <!-- esclera -->
      <circle cx="200" cy="150" r="130" fill="url(#vit)" stroke="#2a3546" stroke-width="10"/>
      <!-- retina -->
      <path d="M 120 48 A 130 130 0 1 1 120 252" fill="none" stroke="var(--sp)" stroke-width="4" opacity=".85"/>
      ${tap ? `<path d="M 230 26 A 126 126 0 0 1 322 112" fill="none" stroke="${tapCol}" stroke-width="7" opacity=".85" class="tap-arc"/>
               <path d="M 230 26 A 126 126 0 0 1 322 112" fill="none" stroke="${tapCol}" stroke-width="16" opacity=".18"/>` : ''}
      ${fovea ? `<path d="M 326 134 q 6 6 0 12" fill="none" stroke="var(--sp)" stroke-width="4"/>` : ''}
      ${id === 'bird' ? `<path d="M 318 160 l -38 -14 l 6 8 l -10 -2 l 7 8 l -11 0 l 8 7 l -10 3 l 46 4 z" fill="#8a3b52" opacity=".9" class="pecten"/>` : ''}
      <!-- nervio óptico -->
      <path d="M 326 150 L 372 140 L 372 180 L 326 170 Z" fill="#3a4658"/>
      <!-- córnea -->
      <path d="M 88 72 Q 18 150 88 228" fill="none" stroke="#9fd8ec" stroke-width="4" opacity=".75"/>
      <!-- iris y pupila -->
      <line x1="76" y1="78" x2="76" y2="${150 - pupilGap}" stroke="#7a5c3a" stroke-width="6"/>
      <line x1="76" y1="${150 + pupilGap}" x2="76" y2="222" stroke="#7a5c3a" stroke-width="6"/>
      <!-- cristalino -->
      <ellipse cx="104" cy="150" rx="${id === 'bird' ? 16 : 20}" ry="${id === 'bird' ? 40 : 46}" fill="#cfe7f3" opacity=".22" stroke="#cfe7f3" stroke-opacity=".5"/>
      <!-- rayo de luz -->
      <path d="M 0 132 L 104 136 L 326 ${fovea ? 140 : 150}" class="ray"/>
      <path d="M 0 168 L 104 164 L 326 ${fovea ? 140 : 150}" class="ray"/>
      ${hs}
    </svg>`;
  }

  function initEye() {
    const host = $('eyeModule');
    if (!host) return;
    let sp = 'dog', part = 'tapetum';
    function render() {
      const s = S[sp], p = PARTS[part];
      host.style.setProperty('--sp', s.color);
      host.innerHTML = `
        <div class="eye-stage">
          <div class="chip-row" role="tablist" aria-label="Especie">${EYE_SP.map(id => `<button type="button" role="tab" class="chip" data-sp="${id}" aria-selected="${id === sp}" style="--sp:${S[id].color}">${S[id].name}</button>`).join('')}</div>
          ${eyeSVG(sp, part)}
          <p class="eye-hint">Toca un punto del corte.</p>
        </div>
        <div class="eye-info">
          <div class="eye-parts" role="tablist" aria-label="Estructura">${Object.keys(PARTS).map(k => `<button type="button" role="tab" data-part="${k}" aria-selected="${k === part}">${PARTS[k].name}</button>`).join('')}</div>
          <div class="eye-card" aria-live="polite">
            <div class="eye-card-head">
              <h3>${p.name}</h3>
              ${part === 'pupil' ? pupilSVG(sp) : ''}
            </div>
            <p class="eye-all">${p.all}</p>
            <p class="eye-sp"><b style="color:var(--sp)">${s.name}.</b> ${p[sp]}</p>
          </div>
        </div>`;
      host.querySelectorAll('[data-sp]').forEach(b => b.addEventListener('click', () => { sp = b.dataset.sp; render(); host.querySelector(`[data-sp="${sp}"]`).focus(); }));
      host.querySelectorAll('[data-part]').forEach(b => {
        const pick = () => { part = b.dataset.part; render(); const f = host.querySelector(`.eye-parts [data-part="${part}"]`); f && f.focus({ preventScroll: true }); };
        b.addEventListener('click', pick);
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
    }
    render();
  }


  /* =====================================================================
     1b · EL OÍDO POR DENTRO (perro, gato y humano)
     ===================================================================== */
  const EAR_SP = ['dog', 'cat', 'human'];
  const EPARTS = {
    pinna: {
      name: 'Pabellón',
      all: 'Recoge el sonido y lo canaliza. Su forma también ayuda a saber de dónde viene.',
      dog: 'Lo mueven decenas de músculos. Las orejas caídas recogen peor el sonido y ventilan peor el conducto, uno de los motivos de que ciertas razas tengan más otitis.',
      cat: 'Muy móvil: cada oreja gira por separado, casi media vuelta, para localizar un ratón entre la hierba.',
      human: 'Apenas lo movemos. Compensamos girando la cabeza.'
    },
    canal: {
      name: 'Conducto auditivo',
      all: 'Lleva el sonido hasta el tímpano y amplifica algunas frecuencias.',
      dog: 'Tiene forma de L: un tramo vertical y otro horizontal. Por eso al explorar con el otoscopio hay que tirar de la oreja hacia fuera, y por eso la cera y la humedad se acumulan en el codo.',
      cat: 'También en forma de L, más corto y ancho que en muchos perros. Las otitis son menos frecuentes; si aparecen, los ácaros son una causa típica en gatos jóvenes.',
      human: 'Casi recto y corto, de unos 2,5 cm. Por eso vemos el tímpano con facilidad.'
    },
    drum: {
      name: 'Tímpano',
      all: 'Una membrana fina que vibra con el sonido. Tiene una parte tensa, que vibra, y una flácida, más arriba.',
      dog: 'En una otitis crónica puede romperse sin que se note. Antes de poner gotas en el oído conviene comprobar que está íntegro.',
      cat: 'Igual que en el perro, se valora siempre en la otoscopia antes de limpiar o medicar.',
      human: 'Es lo que se perfora en una otitis media aguda con supuración.'
    },
    ossicles: {
      name: 'Huesecillos',
      all: 'Martillo, yunque y estribo: los huesos más pequeños del cuerpo. Concentran la vibración del tímpano sobre la ventana oval, una superficie mucho menor, para empujar el líquido del oído interno.',
      dog: 'La misma cadena que la nuestra, en miniatura.',
      cat: 'La misma cadena, muy ligera, lo que favorece la transmisión de los agudos.',
      human: 'El estribo mide unos 3 mm.'
    },
    bulla: {
      name: 'Bulla timpánica',
      all: 'La cavidad ósea del oído medio, llena de aire. En perros y gatos es una cámara grande y redondeada.',
      dog: 'Si se llena de pus o tejido (otitis media), se ve en radiografía o TAC. A veces hay que abrirla quirúrgicamente.',
      cat: 'Está dividida en dos compartimentos por un tabique óseo. Junto a ella pasan fibras simpáticas: por eso una otitis media en el gato puede causar síndrome de Horner (párpado caído, pupila pequeña).',
      human: 'En nosotros el oído medio es una caja pequeña, comunicada con las celdas de la mastoides.'
    },
    tube: {
      name: 'Trompa auditiva',
      all: 'Comunica el oído medio con la faringe e iguala la presión a ambos lados del tímpano.',
      dog: 'Por aquí pueden ascender infecciones desde la faringe hasta el oído medio.',
      cat: 'De su mucosa nacen los pólipos nasofaríngeos de los gatos jóvenes: pueden crecer hacia el oído o hacia la faringe y causar ruidos respiratorios, otitis o cabeza ladeada.',
      human: 'Es la que se «destapa» al tragar en un avión.'
    },
    cochlea: {
      name: 'Cóclea',
      all: 'El caracol del oído interno. Sus células ciliadas convierten la vibración en señales nerviosas, cada frecuencia en un punto distinto.',
      dog: 'Unas tres vueltas y cuarto. Llega a unos 45 kHz. Es donde degeneran las células en la sordera congénita ligada al color blanco y en la sordera por la edad.',
      cat: 'Unas tres vueltas. Llega a unos 85 kHz, de los rangos más amplios entre los mamíferos.',
      human: 'Unas dos vueltas y media, hasta unos 20 kHz.'
    },
    vestib: {
      name: 'Vestíbulo',
      all: 'Tres conductos semicirculares y dos sacos con «piedrecitas» (otolitos) que informan del giro, la gravedad y la aceleración. Es el sentido del equilibrio.',
      dog: 'Si se afecta aparece el síndrome vestibular: cabeza ladeada, marcha en círculos, movimientos rápidos de los ojos (nistagmo). En perros mayores suele ser idiopático y mejorar en días.',
      cat: 'Es el que le permite caer de pie: el reflejo de enderezamiento empieza en el vestíbulo.',
      human: 'Cuando falla, sentimos vértigo.'
    }
  };
  const EHOT = { pinna: [70, 48], canal: [86, 150], drum: [168, 206], ossicles: [196, 186], bulla: [200, 252], tube: [148, 282], cochlea: [266, 214], vestib: [262, 160] };

  // espiral de la cóclea con las vueltas de cada especie
  function cochSpiral(id) {
    const turns = { dog: 3.25, cat: 3, human: 2.5 }[id] || 2.5, cx = 268, cy = 216, r0 = 28, r1 = 4, N = 160;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = Math.PI + t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t;
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1);
    }
    return d;
  }

  function earSVG(id, active) {
    const human = id === 'human';
    const cat = id === 'cat';
    // pabellón y conducto: en L (perro, gato) o recto (humano)
    const pinna = human
      ? '<path d="M 70 186 C 64 150, 30 148, 26 182 C 22 216, 40 246, 62 236 C 74 230, 76 214, 70 206 Z" class="ear-pinna"/>'
      : cat ? '<path d="M 58 18 L 104 104 L 50 112 Z" class="ear-pinna"/>'
            : '<path d="M 40 10 C 96 0, 118 60, 104 108 L 54 112 C 46 80, 30 40, 40 10 Z" class="ear-pinna"/>';
    const canal = human
      ? '<path d="M 70 196 L 160 200" class="ear-canal"/>'
      : `<path d="M 80 110 L ${cat ? 86 : 82} 196 Q 86 208 104 206 L 160 206" class="ear-canal"/>`;
    const hs = Object.keys(EHOT).map(k => {
      let [x, y] = EHOT[k];
      if (human && k === 'canal') { x = 112; y = 198; }
      if (human && k === 'pinna') { x = 44; y = 190; }
      if (human && k === 'bulla') { x = 216; y = 212; }
      if (human && k === 'tube') { x = 160; y = 268; }
      return `<g class="hot${k === active ? ' is-on' : ''}" data-part="${k}" tabindex="0" role="button" aria-label="${EPARTS[k].name}">
        <circle cx="${x}" cy="${y}" r="13" class="hot-halo"/><circle cx="${x}" cy="${y}" r="5" class="hot-dot"/></g>`;
    }).join('');
    return `<svg viewBox="0 0 340 310" class="eye-svg ear-svg" role="group" aria-label="Corte del oído">
      <rect x="0" y="0" width="340" height="310" fill="none"/>
      <!-- hueso temporal -->
      <path d="M 150 120 Q 250 96 320 130 L 330 300 L 120 300 Q 130 200 150 120 Z" fill="#111a27" stroke="#2a3546"/>
      ${pinna}
      ${canal}
      <!-- tímpano -->
      <line x1="166" y1="190" x2="170" y2="222" stroke="#e9eef6" stroke-width="3" stroke-linecap="round"/>
      <!-- oído medio / bulla -->
      ${human
        ? '<rect x="172" y="176" width="52" height="46" rx="10" class="ear-bulla"/>'
        : `<ellipse cx="204" cy="238" rx="44" ry="${cat ? 50 : 42}" class="ear-bulla"/>
           ${cat ? '<path d="M 168 246 Q 204 226 246 250" class="ear-septum"/>' : ''}`}
      <!-- huesecillos -->
      <path d="M 170 204 L 186 186 L 200 188 L 210 196 L 222 196" class="ear-ossicles"/>
      <!-- trompa auditiva -->
      <path d="M ${human ? 190 : 178} ${human ? 222 : 270} Q 150 288 112 300" class="ear-tube"/>
      <!-- vestíbulo y canales semicirculares -->
      <g class="ear-vestib">
        <ellipse cx="248" cy="150" rx="16" ry="22"/><ellipse cx="272" cy="146" rx="22" ry="14"/><ellipse cx="262" cy="166" rx="12" ry="18"/>
      </g>
      <!-- cóclea -->
      <path d="${cochSpiral(id)}" class="ear-coch"/>
      <!-- nervio -->
      <path d="M 290 190 L 330 176" class="ear-nerve"/>
      <!-- ondas de sonido -->
      ${human ? '' : '<g class="ear-waves"><path d="M 20 60 q 10 10 0 20"/><path d="M 8 52 q 16 18 0 36"/></g>'}
      ${hs}
    </svg>`;
  }

  function initEar() {
    const host = $('earModule');
    if (!host) return;
    let sp = 'dog', part = 'canal';
    function render() {
      const s = S[sp], p = EPARTS[part];
      host.style.setProperty('--sp', s.color);
      host.innerHTML = `
        <div class="eye-stage">
          <div class="chip-row" role="tablist" aria-label="Especie">${EAR_SP.map(id => `<button type="button" role="tab" class="chip" data-sp="${id}" aria-selected="${id === sp}" style="--sp:${S[id].color}">${S[id].name}</button>`).join('')}</div>
          ${earSVG(sp, part)}
          <p class="eye-hint">Esquema, no a escala. Toca un punto del corte.</p>
        </div>
        <div class="eye-info">
          <div class="eye-parts" role="tablist" aria-label="Estructura">${Object.keys(EPARTS).map(k => `<button type="button" role="tab" data-part="${k}" aria-selected="${k === part}">${EPARTS[k].name}</button>`).join('')}</div>
          <div class="eye-card" aria-live="polite">
            <div class="eye-card-head"><h3>${p.name}</h3></div>
            <p class="eye-all">${p.all}</p>
            <p class="eye-sp"><b style="color:var(--sp)">${s.name}.</b> ${p[sp]}</p>
          </div>
        </div>`;
      host.querySelectorAll('[data-sp]').forEach(b => b.addEventListener('click', () => { sp = b.dataset.sp; render(); host.querySelector(`[data-sp="${sp}"]`).focus(); }));
      host.querySelectorAll('[data-part]').forEach(b => {
        const pick = () => { part = b.dataset.part; render(); const f = host.querySelector(`.eye-parts [data-part="${part}"]`); f && f.focus({ preventScroll: true }); };
        b.addEventListener('click', pick);
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
    }
    render();
  }

  /* =====================================================================
     2 · DALTONISMO
     Matrices de Machado, Oliveira y Fernandes (2009), severidad 1,0,
     aplicadas en RGB lineal.
     ===================================================================== */
  const CVD = {
    normal: { label: 'Visión típica', m: null, note: 'Tres tipos de cono: rojo, verde y azul.' },
    protan: { label: 'Protanopía', m: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998], note: 'Falta el cono L (rojo). Los rojos se ven oscuros y se confunden con verdes y marrones.' },
    deutan: { label: 'Deuteranopía', m: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881], note: 'Falta el cono M (verde). Es lo más parecido a la visión del color de un perro, que solo tiene dos conos, aunque el perro además ve menos nítido.', dog: true },
    tritan: { label: 'Tritanopía', m: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900], note: 'Falta el cono S (azul). Muy rara. Confunde azules con verdes y amarillos con rosas.' },
    achro: { label: 'Acromatopsia', m: 'gray', note: 'Sin conos funcionales: solo bastones. Sin color, con molestias a la luz y poca agudeza. Muy rara.' }
  };
  const toLin = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; toLin[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const toSrgb = v => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); };

  function applyCVD(src, dst, mode) {
    const g = dst.getContext('2d');
    g.drawImage(src, 0, 0, dst.width, dst.height);
    const m = CVD[mode].m;
    if (!m) return;
    const im = g.getImageData(0, 0, dst.width, dst.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = toLin[d[i]], gg = toLin[d[i + 1]], b = toLin[d[i + 2]];
      if (m === 'gray') { const y = toSrgb(0.2126 * r + 0.7152 * gg + 0.0722 * b); d[i] = d[i + 1] = d[i + 2] = y; continue; }
      d[i] = toSrgb(m[0] * r + m[1] * gg + m[2] * b);
      d[i + 1] = toSrgb(m[3] * r + m[4] * gg + m[5] * b);
      d[i + 2] = toSrgb(m[6] * r + m[7] * gg + m[8] * b);
    }
    g.putImageData(im, 0, 0);
  }

  // lámina de puntos al estilo de las pruebas de color, generada por código
  function makePlate(num, size = 520) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d');
    const mask = document.createElement('canvas'); mask.width = mask.height = size;
    const mg = mask.getContext('2d');
    mg.fillStyle = '#000'; mg.font = `800 ${size * 0.5}px Archivo, Arial, sans-serif`;
    mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillText(String(num), size / 2, size / 2 + size * 0.02);
    const md = mg.getImageData(0, 0, size, size).data;
    const inside = (x, y) => md[(Math.round(y) * size + Math.round(x)) * 4 + 3] > 100;
    const fig = ['#d98c55', '#e39a5f', '#cf7f4d', '#e8a26a', '#d4874f'];
    const bg = ['#94a85c', '#a3b066', '#8a9e55', '#9fae63', '#b0b56b', '#869a52'];
    let seed = num * 9301 + 49297;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    g.fillStyle = '#0b111b'; g.fillRect(0, 0, size, size);
    const R = size / 2 - 4, dots = [];
    for (let t = 0; t < 22000 && dots.length < 1500; t++) {
      const r = 3 + rnd() * rnd() * 11;
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * (R - r);
      const x = size / 2 + Math.cos(a) * d, y = size / 2 + Math.sin(a) * d;
      let ok = true;
      for (let k = 0; k < dots.length; k++) { const q = dots[k]; const dx = q[0] - x, dy = q[1] - y; if (dx * dx + dy * dy < (q[2] + r + 1.2) ** 2) { ok = false; break; } }
      if (!ok) continue;
      dots.push([x, y, r]);
      const pal = inside(x, y) ? fig : bg;
      g.fillStyle = pal[Math.floor(rnd() * pal.length)];
      g.globalAlpha = 0.82 + rnd() * 0.18;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  function initCVD() {
    const host = $('cvdModule');
    if (!host) return;
    const NUMS = [74, 29, 45, 8, 57, 16, 3, 96];
    let n = 0, mode = 'normal', view = 'plate', reveal = false;
    let plate = null, photo = W.makeGarden(900, 560);
    if (W.loadSample) W.loadSample(W.SAMPLES[0]).then(img => { photo = img; if (view === 'photo') draw(); });
    host.innerHTML = `
      <div class="cvd-stage">
        <div class="chip-row" role="tablist" aria-label="Qué mirar">
          <button type="button" role="tab" class="chip" data-view="plate" aria-selected="true">Lámina de puntos</button>
          <button type="button" role="tab" class="chip" data-view="photo" aria-selected="false">Fotografía</button>
        </div>
        <canvas class="cvd-canvas" width="520" height="520" aria-label="Imagen de prueba"></canvas>
        <div class="cvd-actions">
          <button type="button" class="btn btn-ghost" data-act="reveal">Ver el número</button>
          <button type="button" class="btn btn-ghost" data-act="next">Otra lámina</button>
          <span class="cvd-answer" aria-live="polite"></span>
        </div>
      </div>
      <div class="cvd-side">
        <div class="cvd-modes" role="radiogroup" aria-label="Tipo de visión">
          ${Object.keys(CVD).map(k => `<button type="button" role="radio" data-mode="${k}" aria-checked="${k === mode}">${CVD[k].label}${CVD[k].dog ? '<span>como un perro</span>' : ''}</button>`).join('')}
        </div>
        <p class="cvd-note" aria-live="polite"></p>
        <div class="stat">
          <p><b>8 %</b> de los hombres y <b>0,5 %</b> de las mujeres de ascendencia norte-europea tienen algún defecto rojo-verde. Los genes de los conos rojo y verde están en el cromosoma X: por eso es mucho más frecuente en hombres.</p>
          <p class="links"><a href="https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness" target="_blank" rel="noopener">National Eye Institute</a><a href="https://medlineplus.gov/genetics/condition/color-vision-deficiency" target="_blank" rel="noopener">MedlinePlus Genetics</a></p>
        </div>
        <p class="fig-note">Simulación con las matrices de Machado y col. (2009). Las láminas son ilustrativas, no sirven para diagnosticar.</p>
      </div>`;
    const cv = host.querySelector('.cvd-canvas');
    const ans = host.querySelector('.cvd-answer');
    function draw() {
      if (view === 'plate') {
        plate = plate || makePlate(NUMS[n]);
        cv.width = cv.height = 520;
        applyCVD(plate, cv, mode);
      } else {
        const w = photo.naturalWidth || photo.width, h = photo.naturalHeight || photo.height;
        cv.width = 780; cv.height = Math.round(780 * h / w);
        applyCVD(photo, cv, mode);
      }
      cv.classList.toggle('is-photo', view === 'photo');
      host.querySelector('.cvd-note').textContent = CVD[mode].note;
      host.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === mode ? 'true' : 'false'));
      host.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-selected', b.dataset.view === view ? 'true' : 'false'));
      host.querySelector('.cvd-actions').style.visibility = view === 'plate' ? 'visible' : 'hidden';
      ans.textContent = reveal ? `Es un ${NUMS[n]}. Con deuteranopía o protanopía cuesta mucho verlo.` : '';
    }
    host.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; draw(); }));
    host.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { view = b.dataset.view; draw(); }));
    host.querySelector('[data-act="reveal"]').addEventListener('click', () => { reveal = true; draw(); });
    host.querySelector('[data-act="next"]').addEventListener('click', () => { n = (n + 1) % NUMS.length; plate = null; reveal = false; draw(); });
    // la lámina necesita la fuente cargada para dibujar bien el número
    (document.fonts ? document.fonts.load('800 100px Archivo') : Promise.resolve()).then(() => { plate = null; draw(); });
    draw();
  }

  /* =====================================================================
     3 · LA CÓCLEA
     Función de Greenwood (1990) para la cóclea humana:
     f = 165,4 · (10^(2,1·x) − 0,88), x = distancia relativa desde el vértice.
     ===================================================================== */
  function initCochlea() {
    const host = $('cochModule');
    if (!host) return;
    const LO = 10, HI = 100000;
    const ids = ['human', ...W.ORDER];
    let f = 4000, osc = null;
    const greenX = fr => Math.log10(fr / 165.4 + 0.88) / 2.1; // 0 vértice, 1 base

    // espiral de dos vueltas y media, de la base (fuera) al vértice (dentro)
    const cx = 170, cy = 165, turns = 2.5, r0 = 140, r1 = 22, N = 240;
    let d = '';
    const pt = t => { const a = -Math.PI / 2 + t * turns * Math.PI * 2; const r = r0 + (r1 - r0) * t; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    for (let i = 0; i <= N; i++) { const [x, y] = pt(i / N); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    let ticks = '';
    [100, 1000, 10000].forEach(fr => {
      const [x, y] = pt(1 - greenX(fr));
      ticks += `<circle cx="${x}" cy="${y}" r="2.5" class="coch-tick"/><text x="${x + 6}" y="${y - 6}" class="axis">${fmtHz(fr)}</text>`;
    });
    const [bx, by] = pt(0);

    host.innerHTML = `
      <div class="coch-stage">
        <svg viewBox="0 -6 340 336" class="coch-svg" role="img" aria-label="Cóclea humana desenrollada en espiral, con la posición de la frecuencia elegida">
          <defs><linearGradient id="cochGrad" x1="0" x2="1"><stop offset="0" stop-color="#1fd1e8"/><stop offset="1" stop-color="#2f6fd6"/></linearGradient></defs>
          <path d="${d}" class="coch-path-bg"/>
          <path d="${d}" class="coch-path" id="cochPath"/>
          ${ticks}
          <text x="${bx + 14}" y="${by - 12}" class="axis">base: agudos</text>
          <text x="${cx - 6}" y="${cy + 4}" class="axis" text-anchor="end">vértice: graves</text>
          <g id="cochMark"><circle r="16" class="coch-halo"/><circle r="6" class="coch-dot"/></g>
        </svg>
      </div>
      <div class="coch-side">
        <div class="coch-freq"><output id="cochOut">4 kHz</output><span id="cochWhere"></span></div>
        <input type="range" id="cochRange" min="0" max="1000" step="1" aria-label="Frecuencia" />
        <div class="coch-scale"><span>10 Hz</span><span>100 Hz</span><span>1 kHz</span><span>10 kHz</span><span>100 kHz</span></div>
        <div class="coch-actions">
          <button type="button" class="btn btn-primary" id="cochPlay">Escuchar el tono</button>
          <span class="ctrl-hint" id="cochHint"></span>
        </div>
        <ul class="coch-list" id="cochList">${ids.map(id => `<li data-id="${id}" style="--sp:${S[id].color}"><b>${S[id].name}</b><i><s></s></i><span>${fmtHz(S[id].hearing.min)} a ${fmtHz(S[id].hearing.max)}</span></li>`).join('')}</ul>
        <p class="fig-note">Dentro de la cóclea unas 3.500 células ciliadas internas convierten la vibración en señal nerviosa. Si falla una sola proteína de su sinapsis, la otoferlina, el oído no transmite nada: es la sordera que hoy trata la primera terapia génica aprobada (ver «Devolver un sentido»).</p>
      </div>`;

    const range = host.querySelector('#cochRange');
    const toF = v => Math.pow(10, Math.log10(LO) + v / 1000 * (Math.log10(HI) - Math.log10(LO)));
    const toV = fr => Math.round((Math.log10(fr) - Math.log10(LO)) / (Math.log10(HI) - Math.log10(LO)) * 1000);
    range.value = toV(f);
    const path = host.querySelector('#cochPath');
    const L = path.getTotalLength();
    const lis = Array.from(host.querySelectorAll('.coch-list li'));
    lis.forEach(li => {
      const h = S[li.dataset.id].hearing, s = li.querySelector('s');
      s.style.left = (toV(h.min) / 10) + '%'; s.style.width = ((toV(h.max) - toV(h.min)) / 10) + '%';
    });

    function update() {
      const out = host.querySelector('#cochOut'), where = host.querySelector('#cochWhere');
      out.textContent = fmtHz(f);
      const mark = host.querySelector('#cochMark');
      host.style.setProperty('--pos', (toV(f) / 10) + '%');
      if (f >= 20 && f <= 20000) {
        const x = Math.max(0, Math.min(1, greenX(f)));
        const p = path.getPointAtLength((1 - x) * L);
        mark.setAttribute('transform', `translate(${p.x} ${p.y})`); mark.style.opacity = 1;
        path.style.strokeDasharray = `${(1 - x) * L} ${L}`;
        where.textContent = `vibra a ${nf.format((1 - x) * 35)} mm de la base`;
      } else {
        mark.style.opacity = 0; path.style.strokeDasharray = `0 ${L}`;
        where.textContent = f > 20000 ? 'más agudo de lo que nuestra cóclea registra' : 'más grave de lo que oímos: lo notamos como vibración';
      }
      lis.forEach(li => { const h = S[li.dataset.id].hearing; li.classList.toggle('is-on', f >= h.min && f <= h.max); });
      const btn = host.querySelector('#cochPlay'), hint = host.querySelector('#cochHint');
      const playable = f >= 20 && f <= 20000;
      btn.disabled = !playable;
      hint.textContent = !playable ? 'Tus altavoces no pueden reproducirlo.' : f > 15000 ? 'Por encima de 15 kHz muchos adultos ya no lo oyen.' : 'Volumen bajo, un segundo.';
    }
    range.addEventListener('input', () => { f = toF(+range.value); update(); });
    host.querySelector('#cochPlay').addEventListener('click', () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = (initCochlea._ac = initCochlea._ac || new AC());
      if (ac.state === 'suspended') ac.resume();
      if (osc) try { osc.stop(); } catch (e) { /* ya parado */ }
      osc = ac.createOscillator(); const g = ac.createGain();
      osc.type = 'sine'; osc.frequency.value = f;
      const t = ac.currentTime;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.05);
      g.gain.setValueAtTime(0.12, t + 0.9); g.gain.linearRampToValueAtTime(0, t + 1.1);
      osc.connect(g).connect(ac.destination); osc.start(t); osc.stop(t + 1.15);
    });
    update();
  }

  /* =====================================================================
     4 · FRONTERAS (estado verificado a diciembre de 2026)
     ===================================================================== */
  const FRONT = [
    {
      sense: 'Oído', status: 'Aprobada', tone: 'ok',
      title: 'Terapia génica para una sordera hereditaria',
      sub: 'Otarmeni (lunsotogene parvec), Regeneron',
      body: 'Una sola inyección en la cóclea lleva una copia sana del gen OTOF a las células ciliadas internas. Está indicada en sordera profunda por variantes en ambas copias de OTOF. La FDA le dio aprobación acelerada el 23 de abril de 2026: es la primera terapia génica para una sordera genética. En el ensayo CHORD, el 80 % de los niños tratados alcanzó umbrales de 70 dB o mejores a las 24 semanas. La EMA la está evaluando.',
      links: [['Nota de Regeneron', 'https://investor.regeneron.com/news-releases/news-release-details/otarmenitm-lunsotogene-parvec-cwha-approved-fda-first-and-only'], ['Resumen en AJMC', 'https://www.ajmc.com/view/lunsotogene-parvec-becomes-first-fda-approved-gene-therapy-for-otof-related-hearing-loss']]
    },
    {
      sense: 'Vista', status: 'Aprobada', tone: 'ok',
      title: 'Empezó en perros: terapia génica para una ceguera congénita',
      sub: 'Luxturna (voretigene neparvovec), gen RPE65',
      body: 'En 2001, un equipo devolvió la visión a perros Briard nacidos ciegos por una mutación en RPE65. Aquel trabajo veterinario abrió el camino a Luxturna, aprobada por la FDA en 2017 y por la EMA en 2018 para personas con la misma alteración: la primera terapia génica aprobada para una enfermedad hereditaria del ojo.',
      links: [['Acland y col., Nature Genetics 2001', 'https://pubmed.ncbi.nlm.nih.gov/11326284/'], ['Universidad de Florida (2001)', 'https://archive.news.ufl.edu/articles/2001/04/in-gene-therapy-first-scientists-restore-vision-to-dogs-born-blind.html']]
    },
    {
      sense: 'Vista', status: 'Marcado CE', tone: 'mid',
      title: 'Un chip bajo la retina',
      sub: 'PRIMA, Science Corporation',
      body: 'Un implante inalámbrico de 2 × 2 mm sustituye a los fotorreceptores perdidos en la atrofia geográfica de la degeneración macular. Unas gafas con cámara proyectan la imagen en infrarrojo cercano y el chip la convierte en estímulos eléctricos. En el ensayo publicado en NEJM (38 pacientes), la mayoría ganó agudeza y pudo volver a leer, aunque la visión es en blanco y negro y limitada. Obtuvo el marcado CE en julio de 2026; en EE. UU. aún no está aprobado.',
      links: [['Holz y col., NEJM', 'https://pubmed.ncbi.nlm.nih.gov/41124203/'], ['Marcado CE (touchOPHTHALMOLOGY)', 'https://touchophthalmology.com/insight/prima-retinal-implant-receives-ce-mark-for-vision-restoration-in-geographic-atrophy/']]
    },
    {
      sense: 'Vista', status: 'Sin datos en humanos', tone: 'wait',
      title: 'Ver sin ojos: un implante en la corteza visual',
      sub: 'Blindsight, Neuralink',
      body: 'Propone estimular directamente la corteza visual para producir imágenes, incluso en personas sin ojos o sin nervio óptico. La FDA le concedió en septiembre de 2024 la designación de dispositivo innovador, que agiliza la revisión pero no es una aprobación. A finales de 2026 no hay resultados publicados en personas. Una promesa interesante, todavía sin datos.',
      links: [['Estado del programa (XenoSpectrum, nov. 2026)', 'https://xenospectrum.com/en/neuralink-blindsight-vision-trial-record/']]
    }
  ];

  function initFront() {
    const host = $('frontModule');
    if (!host) return;
    host.innerHTML = FRONT.map(c => `
      <article class="front-card">
        <div class="front-meta"><span class="badge badge-${c.tone}">${c.status}</span><span>${c.sense}</span></div>
        <h3>${c.title}</h3>
        <p class="front-sub">${c.sub}</p>
        <p class="front-body">${c.body}</p>
        <p class="links">${c.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</p>
      </article>`).join('');
  }

  /* =====================================================================
     NAVEGACIÓN HORIZONTAL ENTRE TEMAS
     ===================================================================== */
  function initSlider() {
    const zone = $('aprende-zona');
    if (!zone) return;
    const slides = Array.from(zone.querySelectorAll('.learn-slide'));
    const tabs = Array.from(zone.querySelectorAll('.learn-tabs [role="tab"]'));
    const track = zone.querySelector('.learn-track');
    let cur = 0, lastX = 0;
    function show(i, focusTab) {
      cur = (i + slides.length) % slides.length;
      track.style.transform = `translateX(${-cur * 100}%)`;
      slides.forEach((s, k) => { const on = k === cur; s.classList.toggle('is-active', on); s.inert = !on; s.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); t.tabIndex = k === cur ? 0 : -1; });
      if (focusTab) tabs[cur].focus();
    }
    tabs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    zone.querySelector('.learn-tabs').addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, true); }
    });
    zone.querySelectorAll('.arrow-btn').forEach(b => b.addEventListener('click', () => show(cur + Number(b.dataset.dir))));
    // flechas del teclado cuando la zona está en pantalla
    window.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || (t.getAttribute && t.getAttribute('role') === 'slider')) || zone.contains(t) && t.closest('.learn-tabs')) return;
      const r = zone.getBoundingClientRect();
      if (Math.abs(r.top) > window.innerHeight * 0.3) return;
      e.preventDefault(); show(cur + (e.key === 'ArrowRight' ? 1 : -1));
    });
    // deslizamiento horizontal con el panel táctil o el dedo
    zone.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) < 20 || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.5) return;
      e.preventDefault();
      const now = performance.now(); const gap = now - lastX; lastX = now;
      if (gap < 300) return;
      show(cur + (e.deltaX > 0 ? 1 : -1));
    }, { passive: false });
    let tx = null, ty = null;
    zone.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    zone.addEventListener('touchend', e => {
      if (tx == null) return;
      const dx = tx - e.changedTouches[0].clientX, dy = ty - e.changedTouches[0].clientY; tx = null;
      if (e.target.closest('input, .split-handle')) return;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx > 0 ? 1 : -1));
    });
    // enlaces a un tema concreto (#daltonismo, #coclea…)
    const byId = id => slides.findIndex(s => s.id === id);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const k = byId(a.getAttribute('href').slice(1));
      if (k >= 0) show(k);
    });
    show(Math.max(0, byId(location.hash.slice(1))));
    W.learn = { show };
  }

  initEye();
  initEar();
  initCVD();
  initCochlea();
  initFront();
  initSlider();
})();
