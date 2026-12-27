// node wave-properties/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const w = { A: 4, L: 4, T: 2 };

test('the wave moves to the right at wavelength over period', () => {
  for (const x of [0.3, 1.7, 5]) assert.ok(Math.abs(M.y(w, x, 0.4) - M.y(w, x + M.speed(w) * 0.25, 0.65)) < 1e-9);
});
test('compressions are where the graph crosses zero going down, one wavelength apart', () => {
  const c = M.crossings(w, 0.3, 12, true);
  c.forEach(x => assert.ok(M.squash(w, x, 0.3) > 0.9 * (2 * Math.PI * w.A / w.L)));
  assert.ok(Math.abs(c[1] - c[0] - w.L) < 0.02);
  M.crossings(w, 0.3, 12, false).forEach(x => assert.ok(M.squash(w, x, 0.3) < 0));
});
test('a particle goes up where the snapshot slopes down (wave moving right)', () => {
  for (let x = 0.1; x < 8; x += 0.37) {
    const d = M.direction(w, x, 0), s = M.slope(w, x, 0);
    if (d !== 'still') assert.strictEqual(d, s < 0 ? 'up' : 'down', String(x));
  }
});
console.log(n, 'tests passed');
