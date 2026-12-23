const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('atoms, environments, hydrogen counts and formulas agree', () => {
  for (const [k, m] of Object.entries(M.C)) {
    const count = re => Number((m.formula.match(re) || [0, 0])[1] || 1);
    assert.strictEqual(Object.values(m.h).reduce((s, v) => s + v[1], 0), count(/H(\d*)/), k);
    assert.strictEqual(m.atoms.filter(a => a[3]).length, count(/C(\d*)/), k);
    assert.deepStrictEqual([...new Set(m.atoms.map(a => a[3]).filter(Boolean))].sort(), Object.keys(m.c), k);
    assert.deepStrictEqual([...new Set(m.atoms.map(a => a[4]).filter(Boolean))].sort(), Object.keys(m.h), k);
  }
});

test('shifts sit in the data table ranges', () => {
  for (const [k, m] of Object.entries(M.C)) for (const d of Object.values(m.c)) assert.ok(M.C_TABLE.some(([, a, b]) => d >= a && d <= b), `${k} ${d}`);
});

test('n + 1 rule gives Pascal ratios', () => {
  assert.deepStrictEqual(M.pascal(0), [1]);
  assert.deepStrictEqual(M.pascal(3), [1, 3, 3, 1]);
  assert.deepStrictEqual(M.pascal(6), [1, 6, 15, 20, 15, 6, 1]);
});

test('mystery answers are among their options', () => {
  for (const m of M.MYSTERIES) assert.ok(m.options.includes(m.key) && m.options.every(o => M.C[o]));
});
