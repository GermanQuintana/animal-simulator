/* WAIRUA · escena de prueba generada por código.
   Se usa si las fotos de muestra no están disponibles. Pensada para mostrar
   contrastes de color: pelotas roja, azul y amarilla sobre césped, flores y cielo. */
(function () {
  'use strict';
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function garden(w = 1600, h = 1000) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const r = rng(7);
    // cielo
    const sky = g.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, '#5b8fd6'); sky.addColorStop(1, '#bcd7ef');
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.52);
    // árboles lejanos
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = h * 0.42 + r() * 40, rad = 40 + r() * 90;
      g.fillStyle = `hsl(${95 + r() * 40}, ${30 + r() * 25}%, ${22 + r() * 14}%)`;
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    // césped
    const grass = g.createLinearGradient(0, h * 0.45, 0, h);
    grass.addColorStop(0, '#5f9a35'); grass.addColorStop(1, '#2f6b1e');
    g.fillStyle = grass; g.fillRect(0, h * 0.48, w, h * 0.52);
    for (let i = 0; i < 9000; i++) {
      const x = r() * w, y = h * 0.48 + r() * h * 0.52;
      const len = 4 + (y / h) * 18;
      g.strokeStyle = `hsl(${85 + r() * 35}, ${45 + r() * 30}%, ${20 + r() * 30}%)`;
      g.lineWidth = 1 + (y / h) * 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - len); g.stroke();
    }
    // flores
    const petals = ['#d6202a', '#f2c418', '#f4f1ea', '#7d3fc4', '#e8579a', '#f07d16', '#3a62d8'];
    for (let i = 0; i < 260; i++) {
      const y = h * 0.52 + Math.pow(r(), 0.8) * h * 0.46;
      const x = r() * w, s = 3 + (y / h) * 13;
      g.fillStyle = petals[Math.floor(r() * petals.length)];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        g.beginPath(); g.arc(x + Math.cos(a) * s * 0.7, y + Math.sin(a) * s * 0.7, s * 0.6, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = '#f5d33a'; g.beginPath(); g.arc(x, y, s * 0.35, 0, Math.PI * 2); g.fill();
    }
    // pelotas
    function ball(x, y, rad, col, hi) {
      g.fillStyle = 'rgba(0,0,0,0.28)';
      g.beginPath(); g.ellipse(x + rad * 0.2, y + rad * 0.92, rad * 1.05, rad * 0.28, 0, 0, Math.PI * 2); g.fill();
      const gr = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad);
      gr.addColorStop(0, hi); gr.addColorStop(0.35, col); gr.addColorStop(1, '#1a0d08');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    ball(w * 0.30, h * 0.80, 70, '#d41f1f', '#ff8a7a');
    ball(w * 0.56, h * 0.72, 52, '#2453d4', '#9db8ff');
    ball(w * 0.76, h * 0.86, 62, '#e8c612', '#fff2a0');
    return c;
  }

  window.WAIRUA = window.WAIRUA || {};
  WAIRUA.makeGarden = garden;
})();
