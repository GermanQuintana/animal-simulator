/* WAIRUA · curvas de sensibilidad espectral (plantilla A1 de Govardovskii et al. 2000) */
(function () {
  'use strict';
  function alpha(l, lmax) {
    const x = lmax / l;
    const a = 0.8795 + 0.0459 * Math.exp(-Math.pow(lmax - 300, 2) / 11940);
    return 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (0.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + 0.674);
  }
  function beta(l, lmax) {
    const lb = 189 + 0.315 * lmax;
    const bb = -40.5 + 0.195 * lmax;
    return 0.26 * Math.exp(-Math.pow((l - lb) / bb, 2));
  }
  function sens(l, lmax) { return alpha(l, lmax) + beta(l, lmax); }

  /** Color sRGB aproximado de una longitud de onda (para pintar el espectro) */
  function wl2rgb(w) {
    let r = 0, g = 0, b = 0;
    if (w >= 380 && w < 440) { r = -(w - 440) / 60; b = 1; }
    else if (w < 490) { g = (w - 440) / 50; b = 1; }
    else if (w < 510) { g = 1; b = -(w - 510) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; }
    else if (w < 645) { r = 1; g = -(w - 645) / 65; }
    else if (w <= 700) { r = 1; }
    let f = 1;
    if (w < 420) f = 0.3 + 0.7 * (w - 380) / 40; else if (w > 650) f = 0.3 + 0.7 * (700 - w) / 50;
    if (w < 380) return [0, 0, 0];
    return [r, g, b].map(v => Math.round(255 * Math.pow(Math.max(0, v * f), 0.8)));
  }

  window.WAIRUA = window.WAIRUA || {};
  WAIRUA.spectra = { sens, wl2rgb, MIN: 300, MAX: 700 };
})();
