/* WAIRUA · olfato: interpretación visual de plumas de olor.
   No representa concentraciones reales; muestra la idea de que el olor es un
   rastro que se mueve, se mezcla y envejece. */
(function () {
  'use strict';
  const W = window.WAIRUA;
  // intensidad relativa de la representación (divulgativa)
  const POWER = { human: 0.12, dog: 1, horse: 0.85, cat: 0.65, fish: 0.55, bird: 0.3 };

  function noise(x, y, t) {
    return Math.sin(x * 2.1 + t * 0.6) * Math.cos(y * 1.7 - t * 0.4) + Math.sin((x + y) * 3.3 + t * 0.9) * 0.5;
  }

  class Smell {
    constructor(canvas) {
      this.c = canvas; this.g = canvas.getContext('2d');
      this.parts = []; this.sources = [{ x: 0.22, y: 0.8 }, { x: 0.6, y: 0.72 }, { x: 0.78, y: 0.5 }];
      this.on = false; this.species = 'dog'; this.split = 0.5; this.t = 0;
    }
    resize(w, h) { this.c.width = w; this.c.height = h; }
    addSource(x, y) { this.sources.push({ x, y }); if (this.sources.length > 6) this.sources.shift(); }
    step(dt) {
      if (!this.on) { if (this.parts.length) { this.parts = []; this.g.clearRect(0, 0, this.c.width, this.c.height); } return; }
      this.t += dt;
      const p = this.parts;
      this.sources.forEach(s => {
        for (let i = 0; i < 4; i++) p.push({ x: s.x + (Math.random() - 0.5) * 0.01, y: s.y + (Math.random() - 0.5) * 0.01, age: 0, life: 4 + Math.random() * 5, hue: Math.random() });
      });
      const wind = { x: 0.018, y: -0.006 };
      for (let i = p.length - 1; i >= 0; i--) {
        const q = p[i];
        const n1 = noise(q.x * 6, q.y * 6, this.t), n2 = noise(q.y * 6 + 9, q.x * 6 - 4, this.t);
        q.x += (wind.x + n1 * 0.02) * dt;
        q.y += (wind.y + n2 * 0.02) * dt;
        q.age += dt;
        if (q.age > q.life) p.splice(i, 1);
      }
      if (p.length > 2600) p.splice(0, p.length - 2600);
    }
    draw(target, split) {
      const g = target || this.g, w = this.c.width, h = this.c.height;
      if (!target) g.clearRect(0, 0, w, h);
      if (!this.on) return;
      const sx = (split ?? this.split) * w;
      const drawSide = (power, x0, x1) => {
        if (power <= 0 || x1 <= x0) return;
        g.save();
        g.beginPath(); g.rect(x0, 0, x1 - x0, h); g.clip();
        g.globalCompositeOperation = 'screen';
        this.parts.forEach(q => {
          const k = q.age / q.life;
          const a = Math.sin(Math.PI * k) * 0.22 * power;
          const r = (6 + k * 38) * (w / 1400);
          const col = q.hue < 0.5 ? '232,176,96' : '214,120,82';
          const grd = g.createRadialGradient(q.x * w, q.y * h, 0, q.x * w, q.y * h, r);
          grd.addColorStop(0, `rgba(${col},${a})`);
          grd.addColorStop(1, `rgba(${col},0)`);
          g.fillStyle = grd;
          g.beginPath(); g.arc(q.x * w, q.y * h, r, 0, Math.PI * 2); g.fill();
        });
        g.restore();
      };
      drawSide(POWER.human, 0, sx);
      drawSide(POWER[this.species] ?? 0.5, sx, w);
    }
  }
  W.Smell = Smell;
})();
