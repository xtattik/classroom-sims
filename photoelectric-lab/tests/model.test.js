const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('notes: 400 nm on sodium', () => { near(M.photon(400), 3.10); const K = M.kmax(M.photon(400), 2.28); near(K, 0.82, 0.02); near(M.speed(K), 5.4e5, 0.02); });
test('notes: 300 nm on calcium stops at 1.2 V', () => near(M.kmax(M.photon(300), 2.9), 1.24, 0.02));
test('notes: photons per second at 1.0 mW', () => { near(M.perSecond(1e-3, 450), 2.3e15, 0.02); near(M.perSecond(1e-3, 650), 3.3e15, 0.02); });
test('no current below the threshold, however bright', () => assert.equal(M.current(2, M.photon(650), 2.28, 10), 0));
test('brightness changes the current but not the stopping voltage', () => { const E = M.photon(400), K = M.kmax(E, 2.28); for (const n of [1, 10]) { assert.equal(M.current(-K - 0.001, E, 2.28, n), 0); assert.ok(M.current(-K + 0.05, E, 2.28, n) > 0); } near(M.current(2, E, 2.28, 10), 10 * M.current(2, E, 2.28, 1)); });
test('gradient of the graph gives Planck’s constant', () => { const f = M.fit(M.LINES.map(nm => [M.freq(nm), M.kmax(M.photon(nm), 2.1)])); near(f.m * M.e, M.h, 1e-6); near(-f.c, 2.1, 1e-6); });
