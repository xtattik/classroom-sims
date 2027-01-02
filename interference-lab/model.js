// Interference Lab model. SI units. Angles in radians unless a name ends in Deg.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.InterferenceModel = m; })(this, function () {
  'use strict';
  const PI = Math.PI, DEG = 180 / PI, sinc2 = x => (Math.abs(x) < 1e-9 ? 1 : (Math.sin(x) / x) ** 2);
  // Brightness from 0 to 1 at angle th for n slits, spacing d, each a wide.
  function bright(th, lam, d, a, n) {
    const s = Math.sin(th), b = PI * d * s / lam, e = a ? sinc2(PI * a * s / lam) : 1; if (n === 1) return e;
    const k = Math.sin(b); return e * (Math.abs(k) < 1e-9 ? 1 : (Math.sin(n * b) / (n * k)) ** 2);
  }
  const angle = (m, lam, d) => { const s = m * lam / d; return s > 1 + 1e-9 ? NaN : Math.asin(Math.min(1, s)); }, place = (m, lam, d, L) => L * Math.tan(angle(m, lam, d)), topOrder = (lam, d) => Math.floor(d / lam + 1e-9), spacing = n => 1e-3 / n;
  const malus = (I, deg) => I * Math.cos(deg / DEG) ** 2;
  // Unpolarised light of brightness I through filters set at these angles (degrees).
  const filters = (I, list) => { const out = []; list.forEach((a, i) => { out.push(i ? malus(out[i - 1], a - list[i - 1]) : I / 2); }); return out; };
  // An sRGB colour for a wavelength in nanometres.
  function rgb(nm) { let r = 0, g = 0, b = 0; if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1; const f = nm < 420 ? 0.45 + 0.55 * (nm - 380) / 40 : nm > 680 ? 0.6 + 0.4 * (750 - nm) / 70 : 1; return [r, g, b].map(v => Math.round(255 * Math.pow(Math.max(0, v * f), 0.8))); }
  const css = (nm, k) => { const c = rgb(nm); return `rgba(${c[0]},${c[1]},${c[2]},${k === undefined ? 1 : k})`; };
  // Virtual prac set-ups
  const PRAC = { d: 0.25e-3, L: 2.00, lam: 650e-9, n: 300, Lg: 1.00, lamG: 532e-9 };
  return { PI, DEG, bright, angle, place, topOrder, spacing, malus, filters, rgb, css, PRAC };
});
