const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('the diagram reads back what was plotted', () => { M.STARS.forEach(([, T, L]) => { const q = M.at(M.X(T), M.Y(L)); near(q.T, T); near(q.L, L); }); });
test('sizes from the notes', () => { near(M.radius(3500, 1e5), 868, 0.05); near(M.radius(25000, 0.025), 0.0085, 0.05); near(M.radius(3500, 1e4), 275); });
test('lifetimes from the notes', () => { near(M.main(1).life, 1e10); near(M.main(0.5).life, 5e10); near(M.main(2).life, 2e9); near(M.main(10).life, 3.3e7, 0.02); });
test('Wien and spectral classes', () => { near(M.WIEN / 830e-9, 3492); assert.equal(M.cls(4200)[0], 'K'); assert.equal(M.cls(5800)[0], 'G'); near(M.peak(9900), 293); let best = 0, w = 0; for (let n = 200; n < 1500; n++) { const p = M.planck(n, 5800); if (p > best) { best = p; w = n; } } near(w, 500, 0.01); });
test('redshift', () => { near(M.shift(656.3, 0.051 * 3e8), 689.8, 0.001); });
