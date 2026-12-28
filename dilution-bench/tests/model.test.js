const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= (tol || 1e-9), `${a} is not ${b}`);

test('dilution keeps the moles: c1V1 = n = c2V2', () => {
  for (const [c1, v1, v2] of [[1, 10, 100], [0.5, 25, 250], [2, 62.5, 250], [0.2, 5, 500]]) near(M.moles(c1, v1), M.moles(M.dilute(c1, v1, v2), v2));
  near(M.stockNeeded(2, 0.5, 250), 62.5);
});

test('steps multiply, and the percentage uncertainties add', () => {
  const s = [[10, 100], [10, 100], [10, 100]], c = M.chain(1, s);
  near(c[2].c2, 0.001); near(M.factor(s), 1000); near(M.uncertainty(s), 0.9);
  near(M.uncertainty([[0.1, 100]]), 10.1);
});

test('three significant figures', () => {
  assert.deepStrictEqual([1, 0.1, 0.01, 0.001, 0.00625, 62.5, 250, 0].map(M.fmt), ['1.00', '0.100', '0.0100', '0.00100', '0.00625', '62.5', '250', '0']);
});

function answers(m) {
  const one = m.pipettes.flatMap(p => m.flasks.map(f => [p, f]));
  const two = one.flatMap(a => one.map(b => [a, b]));
  const three = two.flatMap(a => one.map(b => [...a, b]));
  return [...one.map(a => [a]), ...two, ...three].filter(s => M.check(m, s).ok);
}

test('every mission can be done, and teaches what it says', () => {
  const by = Object.fromEntries(M.MISSIONS.map(m => [m.key, answers(m)]));
  for (const k of Object.keys(by)) assert.ok(by[k].length, k + ' has no answer');
  assert.ok(by.kit.every(s => s.length >= 2), 'two pipettes should force two steps');
  assert.ok(by.tiny.every(s => s.length === 3), 'under 1% should need three steps');
  assert.ok(by.odd.every(s => s.length >= 2));
  assert.ok(by.one.every(s => s.length === 1));
});

test('a slip stays in one flask from the stock, and carries on down a chain', () => {
  const off = (m, k) => M.series(m, k).map(x => !M.same(x.real, x.want));
  assert.deepStrictEqual(off('stock', -1), [false, false, false, false]);
  assert.deepStrictEqual(off('chain', -1), [false, false, false, false]);
  assert.deepStrictEqual(off('stock', 1), [false, true, false, false]);
  assert.deepStrictEqual(off('chain', 1), [false, true, true, true]);
  assert.deepStrictEqual([0, 1, 2, 3].map(i => M.takeFor('stock', i)).map(v => +v.toFixed(6)), [40, 30, 20, 10]);
});
