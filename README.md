# WAIRUA

Simulador divulgativo de cómo perciben el mundo perro, gato, ave, pez, caballo, serpiente y abeja.

## Cómo abrirlo
- Doble clic en `index.html` (Chrome o Edge recomendados).
- Si se añaden fotos nuevas en `assets/img/`, ejecutar `python tools/embed-images.py` para incrustarlas
  (los navegadores no dejan procesar con WebGL imágenes abiertas desde una carpeta local).

## Estructura
- `js/data.js` datos y textos por especie, con fuentes.
- `js/engine.js` motor WebGL: dicromacia (Machado 2009), agudeza, luz, agua, UV ilustrativo, abeja, térmico.
- `js/hero.js` animación de portada. `js/lab.js` simulador. `js/atlas.js` atlas educativo.
- `js/audio.js` oído (filtros por especie y espectro). `js/smell.js` olfato (representación visual).
- Sin dependencias ni compilación. Fuentes Archivo y Literata incluidas (licencia SIL OFL).
