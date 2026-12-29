const test = require('node:test'), assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not within ${t} of ${b}`);

test('ethanol and water: boiling point and vapour are richer in ethanol', () => {
  near(M.boil(0), 100, 0.01); near(M.boil(1), 78.3, 0.01);
  for (const x of [0.05, 0.2, 0.5, 0.8]) assert.ok(M.vapour(x) > x, `vapour at ${x}`);
});
test('a column gives richer distillate at a lower top temperature', () => {
  const a = M.top(0.2, 1), b = M.top(0.2, 4), c = M.top(0.2, 12);
  assert.ok(a.y < b.y && b.y < c.y && c.y < 0.895);
  assert.ok(a.T > b.T && b.T >= c.T);
});
test('runs keep the books: what leaves the flask turns up in the receivers', () => {
  for (const n of [1, 4, 12]) {
    const r = M.run(0.2, n);
    assert.strictEqual(r.length, 95);
    const got = M.average(r, 0, 40) * 40 + r[40].x * 60;
    near(got, 20, 1e-6);
    r.slice(1).forEach((row, i) => { assert.ok(row.T >= r[i].T - 0.2 || row.T > 79, 'temperature does not fall away'); assert.ok(row.x <= r[i].x + 1e-9); });
  }
  const tall = M.run(0.2, 12), none = M.run(0.2, 1);
  assert.ok(M.average(tall, 0, 20) > 0.8, 'tall column, first cut');
  assert.ok(M.average(none, 0, 20) < 0.6, 'simple distillation, first cut');
  assert.ok(tall[40].T > 95 && tall[10].T < 80, 'sharp step with a tall column');
});
test('each molecule leaves the tower at its own outlet', () => {
  M.OIL.forEach(m => assert.strictEqual(M.outlet(m.boil), m.cut, m.name));
});
test('the practical: skipping the rinse or the drying makes the sand too heavy', () => {
  const good = M.practical(10, 0.6, { rinse: true, dry: true }), damp = M.practical(10, 0.6, { rinse: true, dry: false }), unrinsed = M.practical(10, 0.6, { rinse: false, dry: true });
  near(good.sand, 6, 0.05); near(good.salt, 4, 0.05);
  assert.ok(damp.sand > good.sand + 1); assert.ok(unrinsed.sand > good.sand + 0.3 && unrinsed.salt < good.salt - 0.3);
});
