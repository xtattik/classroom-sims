// Star Lab model: the H-R diagram, main sequence stars, starlight.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.StarModel = m; })(this, function () {
  'use strict';
  const WIEN = 2.898e-3, C = 3.00e8, U = 931.5, lg = Math.log10;
  // Where a star goes on the picture. Temperature runs backwards.
  const X = T => 100 + (lg(40000) - lg(T)) / (lg(40000) - lg(2500)) * 500, Y = L => 90 + (6 - lg(L)) / 10 * 450;
  const at = (x, y) => ({ T: 10 ** (lg(40000) - (x - 100) / 500 * (lg(40000) - lg(2500))), L: 10 ** (6 - (y - 90) / 450 * 10) });
  const CLASS = [['O', 30000, 'blue'], ['B', 10000, 'blue-white'], ['A', 7500, 'white'], ['F', 6000, 'yellow-white'], ['G', 5200, 'yellow'], ['K', 3700, 'orange'], ['M', 0, 'red']];
  const cls = T => CLASS.find(c => T >= c[1]);
  const radius = (T, L) => Math.sqrt(L) * (5800 / T) ** 2;
  // Main sequence: mass, luminosity, surface temperature (from the table in the notes).
  const MS = [[0.12, 0.0017, 3050], [0.5, 0.1, 3800], [1, 1, 5800], [2, 10, 9000], [10, 3000, 25000], [20, 36000, 33000]];
  function main(m) { let i = 1; while (i < MS.length - 1 && m > MS[i][0]) i++; const a = MS[i - 1], b = MS[i], u = (lg(m) - lg(a[0])) / (lg(b[0]) - lg(a[0])), mix = k => 10 ** (lg(a[k]) + (lg(b[k]) - lg(a[k])) * u); return { M: m, L: mix(1), T: mix(2), life: 1e10 * m / mix(1) }; }
  const peak = T => WIEN / T * 1e9; // nm
  const planck = (nm, T) => { const x = 1.4388e7 / (nm * T); return 1 / (nm ** 5 * (Math.exp(Math.min(x, 700)) - 1)); };
  const shift = (nm, v) => nm * (1 + v / C); // slow speeds only
  // Rough colour of a star.
  function rgb(T) { const k = [[2500, 255, 96, 50], [3700, 255, 150, 84], [5200, 255, 214, 140], [6000, 255, 238, 190], [7500, 255, 252, 242], [10000, 214, 228, 255], [30000, 150, 180, 255], [40000, 140, 170, 255]]; let i = 1; while (i < k.length - 1 && T > k[i][0]) i++; const a = k[i - 1], b = k[i], u = Math.max(0, Math.min(1, (T - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(j => Math.round(a[j] + (b[j] - a[j]) * u)); }
  const STARS = [['The Sun', 5800, 1, 'ms'], ['Sirius A', 9900, 25, 'ms'], ['Betelgeuse', 3500, 100000, 'sg'], ['Sirius B', 25000, 0.025, 'wd'], ['Arcturus', 4300, 170, 'rg'], ['Proxima Centauri', 3050, 0.0017, 'ms'], ['Rigel', 12100, 120000, 'sg'], ['Aldebaran', 3900, 440, 'rg']];
  return { WIEN, C, U, X, Y, at, CLASS, cls, radius, MS, main, peak, planck, shift, rgb, STARS };
});
