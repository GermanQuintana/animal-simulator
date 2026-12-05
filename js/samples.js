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
