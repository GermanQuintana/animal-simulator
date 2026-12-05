/* WAIRUA · atlas sensorial: por especie o por sentido */
(function () {
  'use strict';
  const W = window.WAIRUA;
  const S = W.SPECIES;
  const ORDER = W.ORDER;
  const $ = id => document.getElementById(id);
  const nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
  const fmtHz = f => f >= 1000 ? nf.format(f / 1000) + ' kHz' : nf.format(f) + ' Hz';
  const SENSES = [['vista', 'Vista'], ['oido', 'Oído'], ['olfato', 'Olfato']];

  // ---------- gráficos SVG ----------
  function spectrumSVG(id, opts = {}) {
    const w = opts.w || 320, h = opts.h || 140, pad = 4, base = h - 18;
    const sp = S[id];
    const path = lm => {
      let d = '';
      for (let l = 300; l <= 700; l += 4) {
        const x = pad + (l - 300) / 400 * (w - pad * 2);
        const y = base - 6 - W.spectra.sens(l, lm) * (base - 16);
        d += (l === 300 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      return d;
    };
    let stops = '';
    for (let l = 380; l <= 700; l += 20) {
      const [r, g, b] = W.spectra.wl2rgb(l);
      stops += `<stop offset="${((l - 300) / 400 * 100).toFixed(1)}%" stop-color="rgb(${r},${g},${b})"/>`;
    }
    const gid = 'g' + id + Math.random().toString(36).slice(2, 7);
    const human = id !== 'human' && opts.ghost !== false
      ? S.human.vision.cones.map(lm => `<path d="${path(lm)}" class="curve-ghost"/>`).join('') : '';
    const curves = sp.vision.cones.map(lm => `<path d="${path(lm)}" class="curve" style="stroke:${sp.color}"/>`).join('');
    const peaks = sp.vision.cones.map((lm, i) => {
      const x = pad + (lm - 300) / 400 * (w - pad * 2);
      return `<text x="${x.toFixed(1)}" y="11" class="peak" text-anchor="middle">${lm}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${w} ${h}" class="spec-svg" role="img" aria-label="Sensibilidad espectral de ${sp.name}: picos en ${sp.vision.cones.join(', ')} nanómetros">
      <defs><linearGradient id="${gid}">
        <stop offset="0%" stop-color="#2a2533"/><stop offset="19%" stop-color="#3b3150"/>${stops}
      </linearGradient></defs>
      <rect x="${pad}" y="${base}" width="${w - pad * 2}" height="6" fill="url(#${gid})"/>
      <line x1="${pad + 80 / 400 * (w - pad * 2)}" y1="16" x2="${pad + 80 / 400 * (w - pad * 2)}" y2="${base + 6}" class="uv-line"/>
      ${human}${curves}${peaks}
      <text x="${pad}" y="${h - 1}" class="axis">300</text>
      <text x="${pad + 80 / 400 * (w - pad * 2) + 4}" y="${h - 1}" class="axis">380 nm, límite humano</text>
      <text x="${w - pad}" y="${h - 1}" class="axis" text-anchor="end">700</text>
    </svg>`;
  }

  function barsSVG(rows, { max, unit, log, w = 640, rowH = 34 } = {}) {
    const h = rows.length * rowH + 8, labelW = 96, bh = Math.round(rowH * 0.42), ty = Math.round(rowH / 2) + 4, by = Math.round((rowH - bh) / 2);
    const sc = v => log ? Math.log10(v) / Math.log10(max) : v / max;
    return `<svg viewBox="0 0 ${w} ${h}" class="bars-svg" role="img">` + rows.map((r, i) => {
      const y = i * rowH + 6;
      const sp = S[r.id];
      if (r.value == null) {
        return `<text x="0" y="${y + ty}" class="bar-label">${sp.name}</text>
          <text x="${labelW}" y="${y + ty}" class="bar-na">sin dato comparable</text>`;
      }
      const bw = Math.max(2, sc(r.value) * (w - labelW - 120));
      return `<text x="0" y="${y + ty}" class="bar-label">${sp.name}</text>
        <rect x="${labelW}" y="${y + by}" width="${bw.toFixed(1)}" height="${bh}" fill="${r.id === 'human' ? 'var(--bone)' : sp.color}" ${r.id === 'human' ? 'opacity=".55"' : ''}/>
        <text x="${labelW + bw + 8}" y="${y + ty}" class="bar-value">${r.text || nf.format(r.value) + (unit ? ' ' + unit : '')}</text>`;
    }).join('') + `</svg>`;
  }

  function rangeSVG(w = 760) {
    const ids = ['human', ...ORDER];
    const rowH = 44, top = 8, labelW = 96, valW = 150, h = ids.length * rowH + top + 26;
    const lo = 10, hi = 100000, right = w - valW;
    const X = f => labelW + (Math.log10(f) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (right - labelW - 10);
    const hx0 = X(20), hx1 = X(20000);
    let s = `<svg viewBox="0 0 ${w} ${h}" class="bars-svg" role="img" aria-label="Rangos auditivos en escala logarítmica">
      <rect x="${hx0}" y="0" width="${hx1 - hx0}" height="${h - 24}" class="human-band"/>`;
    [10, 100, 1000, 10000, 100000].forEach(f => {
      s += `<line x1="${X(f)}" y1="0" x2="${X(f)}" y2="${h - 24}" class="grid"/>
        <text x="${X(f)}" y="${h - 8}" class="axis" text-anchor="${f === 10 ? 'start' : 'middle'}">${fmtHz(f)}</text>`;
    });
    ids.forEach((id, i) => {
      const sp = S[id], y = top + i * rowH;
      const x0 = X(sp.hearing.min), x1 = X(sp.hearing.max);
      s += `<text x="0" y="${y + 24}" class="bar-label">${sp.name}</text>
        <rect x="${x0}" y="${y + 12}" width="${x1 - x0}" height="18" fill="${id === 'human' ? 'var(--bone)' : sp.color}" ${id === 'human' ? 'opacity=".55"' : ''}/>
        <text x="${w}" y="${y + 24}" class="bar-value" text-anchor="end">${fmtHz(sp.hearing.min)} a ${fmtHz(sp.hearing.max)}</text>`;
    });
    return s + '</svg>';
  }

  function fovSVG(id) {
    const sp = S[id], v = sp.vision;
    if (!v.fov) return '';
    const r = 54, cx = 64, cy = 64;
    const arc = (deg, rr) => {
      const a0 = (-90 - deg / 2) * Math.PI / 180, a1 = (-90 + deg / 2) * Math.PI / 180;
      const large = deg > 180 ? 1 : 0;
      return `M${cx} ${cy} L${cx + rr * Math.cos(a0)} ${cy + rr * Math.sin(a0)} A${rr} ${rr} 0 ${large} 1 ${cx + rr * Math.cos(a1)} ${cy + rr * Math.sin(a1)} Z`;
    };
    return `<figure class="fov">
      <svg viewBox="0 0 128 128" role="img" aria-label="${sp.name}: campo visual de unos ${v.fov} grados${v.binocular ? `, ${v.binocular} binoculares` : ''}">
        <circle cx="${cx}" cy="${cy}" r="${r}" class="fov-ring"/>
        <path d="${arc(v.fov, r)}" fill="${id === 'human' ? 'var(--bone)' : sp.color}" opacity=".28"/>
        ${v.binocular ? `<path d="${arc(v.binocular, r)}" fill="${id === 'human' ? 'var(--bone)' : sp.color}" opacity=".75"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="5" class="fov-head"/>
      </svg>
      <figcaption><b>${sp.name}</b> ≈${v.fov}°${v.binocular ? `, binocular ≈${v.binocular}°` : ''}</figcaption>
    </figure>`;
  }

  function heatTrailSVG() {
    const iron = t => {
      const c = v => Math.round(255 * Math.max(0, Math.min(1, v)));
      return `rgb(${c(1.6 * t - 0.15)},${c(2 * t * t - 0.35)},${c(0.5 * Math.sin(t * Math.PI * 1.4))})`;
    };
    let steps = '';
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 30, y = 70 + Math.sin(i * 0.9) * 14 + (i % 2 ? 9 : -9);
      const t = 0.18 + (i / 8) * 0.72;
      steps += `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="${iron(t)}" opacity="${0.35 + i / 12}"><title>hace ${Math.round((8 - i) * 7.5)} s</title></ellipse>`;
    }
    return `<figure class="trail-fig">
      <svg viewBox="0 0 330 120" role="img" aria-label="Rastro térmico de unas pisadas: las más recientes brillan más">
        <rect width="330" height="120" rx="10" fill="#120a24"/>
        ${steps}
        <circle cx="306" cy="66" r="16" fill="${iron(0.98)}"/>
        <text x="20" y="112" class="axis">hace un minuto</text>
        <text x="312" y="112" class="axis" text-anchor="end">ahora</text>
      </svg>
      <figcaption>Ejemplo ilustrativo: las huellas de un ratón se enfrían con el tiempo. En el simulador, pasa el ratón por la imagen con la serpiente seleccionada para dejar tu propio rastro.</figcaption>
    </figure>`;
  }

  // ---------- vista por especie ----------
  const viewSp = $('atlasSpecies');
  let curSp = 'dog', curTab = 'vista';
  function renderSpecies() {
    const sp = S[curSp];
    viewSp.style.setProperty('--sp', sp.color);
    const nav = ORDER.map(id => `<button type="button" role="tab" data-sp="${id}" aria-selected="${id === curSp}" style="--sp:${S[id].color}">${S[id].name}</button>`).join('');
    const tabs = SENSES.map(([k, label]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${k === curTab}">${label}<span>${sp.senses[k].title}</span></button>`).join('');
    const se = sp.senses[curTab];
    viewSp.innerHTML = `
      <div class="sp-nav" role="tablist" aria-label="Especie">${nav}</div>
      <div class="ficha">
        <div class="ficha-left">
          <h3 class="sp-name">${sp.name}</h3>
          <p class="sp-latin"><i>${sp.latin}</i>. ${sp.vision.type}</p>
          <p class="sp-summary">${sp.summary}</p>
          <a class="btn btn-ghost" href="#laboratorio" data-try="${sp.id}">Ver una foto como ${['snake', 'bee'].includes(sp.id) ? 'una' : 'un'} ${sp.name.toLowerCase()}</a>
          <div class="sp-figure">
            ${spectrumSVG(curSp, { w: 420, h: 150 })}
            <p class="fig-note">Sensibilidad de sus fotorreceptores (color) frente a los humanos (gris).</p>
          </div>
        </div>
        <div class="ficha-right">
          <div class="sense-tabs" role="tablist" aria-label="Sentido">${tabs}</div>
          <article class="sense-pane" role="tabpanel">
            <h4>${se.title}</h4>
            ${se.body.map(p => `<p>${p}</p>`).join('')}
            ${se.figure === 'heatTrail' ? heatTrailSVG() : ''}
            <aside class="behaviour"><h5>Qué cambia en su conducta</h5><p>${se.behaviour}</p></aside>
          </article>
        </div>
      </div>`;
    viewSp.querySelectorAll('.sp-nav button').forEach(b => b.addEventListener('click', () => { curSp = b.dataset.sp; renderSpecies(); }));
    viewSp.querySelectorAll('.sense-tabs button').forEach(b => b.addEventListener('click', () => { curTab = b.dataset.tab; renderSpecies(); viewSp.querySelector(`[data-tab="${curTab}"]`).focus(); }));
    viewSp.querySelector('[data-try]').addEventListener('click', () => W.lab && W.lab.setSpecies(curSp));
  }

  // ---------- vista por sentido: un bloque cada vez ----------
  const viewSe = $('atlasSense');
  let curSense = 'vista';
  const curPart = { vista: 0, oido: 0, olfato: 0 };
  const ALL = ['human', ...ORDER];
  const notes = k => `<div class="sense-notes">${ORDER.map(id => `<div><h4 style="color:${S[id].color}">${S[id].name}</h4><p>${S[id].senses[k].behaviour}</p></div>`).join('')}</div>`;
  const PARTS = {
    vista: [
      ['Color', 'Qué parte del espectro capta cada uno', 'Cada curva es un tipo de fotorreceptor. Más curvas no significa sin más «ver más colores», pero sí distinguir mezclas que para otros son idénticas. A la izquierda de la línea discontinua está el ultravioleta, invisible para nosotros.',
        () => `<div class="spec-grid">${ALL.map(id => `<figure><figcaption><b>${S[id].name}</b> ${S[id].vision.type}</figcaption>${spectrumSVG(id, { w: 300, h: 150, ghost: id !== 'human' })}</figure>`).join('')}</div>`],
      ['Agudeza', 'Agudeza visual', 'Ciclos por grado: cuántas líneas alternas distingue en un grado de campo visual. Las rapaces superan los 100; un perro ve a unos seis metros lo que nosotros a veinte.',
        () => barsSVG(ALL.map(id => ({ id, value: S[id].vision.acuity })), { max: 60, unit: 'c/°', rowH: 46 })],
      ['Campo visual', 'Campo visual visto desde arriba', 'En claro, el campo total; en intenso, la zona binocular, donde ven con los dos ojos a la vez y calculan mejor la distancia. Las presas ganan campo; los cazadores, profundidad.',
        () => `<div class="fov-grid">${ALL.map(fovSVG).join('')}</div>`],
      ['Parpadeo', 'Frecuencia de fusión del parpadeo', 'Por encima de este valor, una luz que parpadea se percibe continua. Un fluorescente puede parecerle una luz estroboscópica a un animal más rápido que nosotros.',
        () => barsSVG(ALL.map(id => ({ id, value: S[id].vision.flicker, text: S[id].vision.flicker ? '≈' + S[id].vision.flicker + ' Hz' : null })), { max: 220, rowH: 46 })]
    ],
    oido: [
      ['Rango', 'Rango auditivo', 'Escala logarítmica. La banda clara marca lo que oímos los humanos. Perro, gato y caballo entran de lleno en el ultrasonido; aves, peces y serpientes viven en frecuencias bajas y medias.', () => rangeSVG()],
      ['En la conducta', 'Qué cambia en su conducta', 'Lo que oyen explica reacciones que a nosotros nos parecen sin motivo.', () => notes('oido')]
    ],
    olfato: [
      ['Genes', 'Genes de receptores olfativos funcionales', 'Una medida del repertorio de olores que puede reconocer una especie, no de su sensibilidad.',
        () => barsSVG(ALL.map(id => ({ id, value: S[id].smell.orGenes, text: S[id].smell.orGenes ? '≈' + nf.format(S[id].smell.orGenes) : null })), { max: 1100, rowH: 46 })],
      ['Epitelio', 'Superficie del epitelio olfativo', 'El perro detecta concentraciones miles de veces menores que nosotros gracias, sobre todo, a esta superficie y a cómo mueve el aire al olfatear.',
        () => barsSVG(['human', 'dog', 'cat'].map(id => ({ id, value: S[id].smell.epithelium, text: '≈' + S[id].smell.epithelium + ' cm²' })), { max: 180, rowH: 56 })],
      ['En la conducta', 'Qué cambia en su conducta', 'El olfato ordena su mundo social: quién pasó, cuándo y en qué estado.', () => notes('olfato')]
    ]
  };
  function renderSense() {
    const nav = SENSES.map(([k, l]) => `<button type="button" role="tab" data-se="${k}" aria-selected="${k === curSense}">${l}</button>`).join('');
    const parts = PARTS[curSense], i = curPart[curSense], [, title, lede, fig] = parts[i];
    const sub = parts.map(([l], j) => `<button type="button" role="tab" data-part="${j}" aria-selected="${j === i}">${l}</button>`).join('');
    viewSe.innerHTML = `
      <div class="se-bar"><div class="se-nav" role="tablist" aria-label="Sentido">${nav}</div>
        <div class="part-nav" role="tablist" aria-label="Apartado">${sub}</div></div>
      <div class="sense-block" role="tabpanel">
        <div class="sb-text"><h3>${title}</h3><p class="block-lede">${lede}</p></div>
        <div class="sb-fig">${fig()}</div>
      </div>`;
    viewSe.querySelectorAll('.se-nav button').forEach(b => b.addEventListener('click', () => { curSense = b.dataset.se; renderSense(); viewSe.querySelector(`[data-se="${curSense}"]`).focus(); }));
    viewSe.querySelectorAll('.part-nav button').forEach(b => b.addEventListener('click', () => { curPart[curSense] = +b.dataset.part; renderSense(); viewSe.querySelector(`[data-part="${b.dataset.part}"]`).focus(); }));
  }

  // ---------- conmutador ----------
  document.querySelectorAll('.atlas-switch button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.atlas-switch button').forEach(x => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    viewSp.hidden = b.dataset.view !== 'species';
    viewSe.hidden = b.dataset.view !== 'sense';
  }));

  renderSpecies();
  renderSense();
  $('sources').innerHTML = W.SOURCES.map(s => `<li>${s}</li>`).join('');
})();
