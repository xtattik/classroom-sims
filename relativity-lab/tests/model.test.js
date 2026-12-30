const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('worked examples from the notes', () => { near(M.slow(10, 0.8), 16.67); near(M.slow(2, 0.95), 6.4); near(M.short(120, 0.6), 96); near(M.momentum(9.109e-31, 0.9), 5.6e-22, 0.02); near(M.momentum(1.673e-27, 0.99), 3.5e-18, 0.02); });
test('muons', () => { near(M.muonFalls(0.998, false), 0.66, 0.01); near(M.muonFalls(0.998, true), 10.4, 0.01); near(M.short(10, 0.998), 0.63, 0.01); });
test('the flash meets the rear wall first, and both observers agree at rest', () => { const f = M.flash(10, 0.6); assert.ok(f.rear < f.front); near(f.front - f.rear, M.gamma(0.6) * 0.6 * 10); const s = M.flash(10, 0); assert.equal(s.rear, s.front); });
test('no push reaches the speed of light', () => { assert.ok(M.speedOf(1000) < 1); near(M.speedOf(M.gamma(0.99) * 0.99), 0.99, 1e-6); });
