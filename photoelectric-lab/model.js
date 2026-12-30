// Photoelectric Lab model. Energies in electron volts, wavelengths in nanometres, frequencies in hertz.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.PhotoModel = m; })(this, function () {
  'use strict';
  const h = 6.626e-34, c = 3.00e8, e = 1.602e-19, me = 9.109e-31;
  // Work functions as used in the notes.
  const METALS = { cs: ['Caesium', 2.1], na: ['Sodium', 2.28], ca: ['Calcium', 2.9], zn: ['Zinc', 4.3] };
  const freq = nm => c / (nm * 1e-9), photonJ = nm => h * freq(nm), photon = nm => photonJ(nm) / e, photonF = f => h * f / e;
  const kmax = (E, phi) => Math.max(0, E - phi), speed = K => Math.sqrt(2 * K * e / me), threshold = phi => phi * e / h, perSecond = (P, nm) => P / photonJ(nm);
  // Current (0 to 1 for each unit of brightness) at voltage V. It is zero once V is as negative as the stopping voltage.
  function current(V, E, phi, n) { const K = kmax(E, phi); if (E <= phi) return 0; const x = Math.min(1, Math.max(0, (V + K) / (K + 0.8))); return n * (1 - (1 - x) ** 2); }
  // Straight line of best fit.
  function fit(pts) { const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n; let a = 0, b = 0; pts.forEach(([x, y]) => { a += (x - mx) * (y - my); b += (x - mx) ** 2; }); return { m: a / b, c: my - a / b * mx }; }
  function rgb(nm) { if (nm < 400) return [170, 120, 255]; let r = 0, g = 0, b = 0; if (nm < 440) { r = 0.3 + (440 - nm) / 170; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; r = 0.15; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else { r = 1; g = 0.12; b = 0.1; } return [r, g, b].map(v => Math.round(255 * Math.pow(v, 0.8))); }
  const css = (nm, k) => { const q = rgb(nm); return `rgba(${q[0]},${q[1]},${q[2]},${k === undefined ? 1 : k})`; };
  const LINES = [365, 405, 436, 546, 577];
  return { h, c, e, me, METALS, freq, photon, photonJ, photonF, kmax, speed, threshold, perSecond, current, fit, css, LINES };
});
