const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('double slit: bright where d sin(th) is a whole number of wavelengths, dark halfway', () => { const l = 600e-9, d = 0.2e-3; for (const m of [0, 1, 2]) near(M.bright(M.angle(m, l, d), l, d, 0, 2), 1, 1e-6); for (const m of [0.5, 1.5]) assert.ok(M.bright(M.angle(m, l, d), l, d, 0, 2) < 1e-6); });
test('more slits: same places, narrower lines', () => { const l = 600e-9, d = 1e-5, t = M.angle(1.1, l, d); near(M.bright(M.angle(1, l, d), l, d, 0, 10), 1, 1e-6); assert.ok(M.bright(t, l, d, 0, 10) < 0.1 * M.bright(t, l, d, 0, 2)); });
test('grating orders', () => { assert.equal(M.topOrder(532e-9, M.spacing(600)), 3); assert.equal(M.topOrder(650e-9, M.spacing(300)), 5); near(M.angle(1, 532e-9, M.spacing(300)) * M.DEG, 9.18); });
test('every order up to the top one has a real angle, even when d ÷ λ is a whole number', () => { for (const n of [100, 200, 300, 500, 600, 1200]) for (let nm = 400; nm <= 700; nm++) { const d = M.spacing(n), top = M.topOrder(nm * 1e-9, d); assert.ok(M.angle(top, nm * 1e-9, d) >= 0, `${n} ${nm}`); assert.ok(Number.isNaN(M.angle(top + 1, nm * 1e-9, d))); } });
test('Malus example from the notes: 8, 4, 1', () => { const f = M.filters(8, [0, 60]); near(f[0], 4); near(f[1], 1); });
test('crossed filters block; one in between lets an eighth through', () => { assert.ok(M.filters(8, [0, 90])[1] < 1e-9); near(M.filters(8, [0, 45, 90])[2], 1); });
