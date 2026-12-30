const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t = 0.01) => assert.ok(Math.abs(a - b) <= Math.abs(b) * t, `${a} is not ${b}`);
test('decays change A and Z as in the notes', () => { assert.deepEqual(M.after(238, 92, 'alpha'), { A: 234, Z: 90 }); assert.deepEqual(M.after(14, 6, 'minus'), { A: 14, Z: 7 }); assert.deepEqual(M.after(18, 9, 'plus'), { A: 18, Z: 8 }); assert.deepEqual(M.after(99, 43, 'gamma'), { A: 99, Z: 43 }); });
test('decay constants from the notes', () => { near(M.lambda(5730 * 3.156e7), 3.83e-12); near(M.lambda(6 * 3600), 3.2e-5); near(M.LN2 / 2.3e-5 / 3600, 8.4); });
test('amount left', () => { near(80 * M.left(24, 8), 10); near(80 * M.left(20, 8), 14.1); });
test('a big sample halves on time', () => { let s = 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const q = M.sample(20000, 0.1, r); near(M.halfTime(q), 6.93, 0.03); near(M.remaining(q, 13.86), 5000, 0.05); });
test('an edge proton touches only a few, however big the clump', () => { [[56, 26], [208, 82], [238, 92]].forEach(([A, Z]) => { const c = M.clump(A, Z); assert.equal(c.filter(q => q.p).length, Z); assert.ok(M.touching(c, A - 1).length <= 6 && M.touching(c, A - 1).length >= 1); }); });
