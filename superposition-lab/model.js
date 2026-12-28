// Superposition Bench: the physics. Displacements simply add.
(function (root) {
  'use strict';
  // a smooth pulse of height h and half-width w centred at c
  const pulse = (x, c, h, w) => (Math.abs(x - c) < w ? h * 0.5 * (1 + Math.cos(Math.PI * (x - c) / w)) : 0);
  // path difference in wavelengths -> how big the combined amplitude is, as a fraction of one source (0 to 2)
  const combined = (d1, d2, lambda, opposite) => Math.abs(2 * Math.cos(Math.PI * (d1 - d2) / lambda + (opposite ? Math.PI / 2 : 0)));
  const speed = (tension, mu) => Math.sqrt(tension / mu);
  const harmonic = (n, v, L) => n * v / (2 * L);
  // how strongly a string fixed at both ends answers a driver at frequency f: sharp peaks at the harmonics
  const response = (f, v, L, width) => {
    const f1 = v / (2 * L), w = width || 0.9, n = Math.max(1, Math.round(f / f1)), off = f - n * f1;
    return { n, size: 1 / (1 + (off / w) * (off / w)), off };
  };
  const beat = (f1, f2) => Math.abs(f1 - f2);
  const api = { pulse, combined, speed, harmonic, response, beat };
  if (typeof module !== 'undefined') module.exports = api; else root.SuperModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
