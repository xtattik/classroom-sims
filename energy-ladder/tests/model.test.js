const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('hydrogen lines from the notes', () => { near(M.line(3, 2), 656, 0.002); near(M.line(4, 2), 486, 0.002); near(M.line(2, 1), 121.5, 0.002); near(M.line(5, 3), 1280, 0.005); });
test('level gaps agree with the formula to a few per cent (the levels are rounded)', () => { for (let a = 1; a < 6; a++) for (let b = a + 1; b <= 6; b++) near(M.h * M.c / (M.gap(a, b) * M.e) * 1e9, M.line(a, b), 0.045); });
test('a photon must match a gap, or be big enough to free the electron', () => { assert.deepEqual(M.hit(1, 11), {}); assert.deepEqual(M.hit(1, 10.2), { up: 2 }); assert.deepEqual(M.hit(1, 12.1), { up: 3 }); near(M.hit(1, 14.6).free, 1); });
test('de Broglie examples from the notes', () => { near(M.deBroglie(M.me, 2e6), 3.6e-10, 0.02); near(M.deBroglie(0.16, 40), 1e-34, 0.05); near(2 * Math.PI * 5.29e-11 / M.deBroglie(M.me, 2.19e6), 1); });
test('only whole numbers of waves survive', () => { near(M.survives(3, 12), 1, 1e-6); assert.ok(M.survives(2.5, 12) < 1e-6); });
