const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('the prac metals give the series on the site', () => {
  assert.ok(M.reacts('Mg', 'Zn') && M.reacts('Mg', 'Fe') && M.reacts('Mg', 'Cu'));
  assert.ok(M.reacts('Zn', 'Fe') && M.reacts('Zn', 'Cu') && !M.reacts('Zn', 'Mg'));
  assert.ok(M.reacts('Fe', 'Cu') && !M.reacts('Fe', 'Zn'));
  assert.ok(!['Mg', 'Zn', 'Fe'].some(i => M.reacts('Cu', i)) && M.reacts('Cu', 'Ag'));
  for (const m of Object.keys(M.METALS)) assert.strictEqual(M.ACID[m] > 0, M.rank(m) < M.rank('H'), m);
});

test('electrons balance and the net equations are written correctly', () => {
  assert.deepStrictEqual(M.balance('Al', 'Cu'), { metal: 2, ion: 3, electrons: 6 });
  assert.deepStrictEqual(M.balance('Cu', 'Ag'), { metal: 1, ion: 2, electrons: 2 });
  assert.strictEqual(M.net('Cu', 'Ag'), 'Cu(s) + 2Ag⁺(aq) → Cu²⁺(aq) + 2Ag(s)');
  assert.strictEqual(M.net('Al', 'Cu'), '2Al(s) + 3Cu²⁺(aq) → 2Al³⁺(aq) + 3Cu(s)');
});

test('observations match what reacts', () => {
  for (const m of Object.keys(M.METALS)) for (const i of Object.keys(M.IONS)) assert.strictEqual(M.observe(m, i).react, M.reacts(m, i), m + i);
  assert.ok(M.observe('Mg', 'water').react && !M.observe('Cu', 'acid').react);
});
