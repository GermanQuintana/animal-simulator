/* WAIRUA · imágenes de ejemplo.
   Si existe assets/img/embedded.js (generado con tools/embed-images.py) las
   imágenes van incrustadas y la web funciona abriendo index.html con doble clic.
   Si no, se cargan desde assets/img/ (requiere servidor local) y, si fallan,
   se usa la escena generada por código. */
window.WAIRUA = window.WAIRUA || {};
WAIRUA.SAMPLES = [
  { id: 'garden', label: 'Jardín', file: 'assets/img/garden.jpg', species: 'dog' },
  { id: 'ball', label: 'Pelota', file: 'assets/img/ball.jpg', species: 'dog' },
  { id: 'dog', label: 'Perro', file: 'assets/img/dog.jpg', species: 'dog' },
  { id: 'cat', label: 'Gato', file: 'assets/img/cat.jpg', species: 'cat' },
  { id: 'bird', label: 'Martín pescador', file: 'assets/img/bird.jpg', species: 'bird' },
  { id: 'fish', label: 'Arrecife', file: 'assets/img/fish.jpg', species: 'fish' }
];
WAIRUA.EMBEDDED = WAIRUA.EMBEDDED || {};

WAIRUA.loadSample = function (sample) {
  return new Promise((resolve) => {
    const fallback = () => resolve(WAIRUA.makeGarden());
    const src = WAIRUA.EMBEDDED[sample.id] || (location.protocol !== 'file:' ? sample.file : null);
    if (!src) return fallback();
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = fallback;
    img.src = src;
  });
};

/* Abre una foto del usuario ya reducida al tamaño de trabajo.
   En móviles Android las fotos de 50 a 200 Mpx ocupan cientos de MB al
   descomprimirse; createImageBitmap con redimensionado lo evita. */
WAIRUA.readPhoto = function (file, maxSide) {
  const viaImg = () => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('decode'));
    img.src = URL.createObjectURL(file);
  });
  if (!window.createImageBitmap) return viaImg();
  return createImageBitmap(file, { imageOrientation: 'from-image' })
    .then(full => {
      const k = Math.min(1, maxSide / Math.max(full.width, full.height));
      if (k >= 1) return full;
      const w = Math.round(full.width * k), h = Math.round(full.height * k);
      return createImageBitmap(full, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' })
        .then(small => { full.close(); return small; });
    })
    .catch(viaImg);
};

/* Tamaño de trabajo: menor en móviles para no agotar la memoria del navegador. */
WAIRUA.workSize = function (desktop) {
  return matchMedia('(max-width: 900px)').matches ? Math.round(desktop * 0.75) : desktop;
};

/* Si el navegador del móvil descarta la página mientras está abierta la galería,
   al volver se recarga sola. Se marca en el historial (no se guarda nada en el
   dispositivo) para poder explicarlo en vez de no hacer nada. */
WAIRUA.markPicking = function (on) {
  try { history.replaceState(Object.assign({}, history.state, { wairuaPicking: on ? Date.now() : 0 }), ''); } catch (e) {}
};
WAIRUA.reloadedWhilePicking = function () {
  const t = history.state && history.state.wairuaPicking;
  return !!t && Date.now() - t < 10 * 60 * 1000;
};
