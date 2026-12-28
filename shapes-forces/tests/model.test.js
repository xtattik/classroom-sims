const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);

test('pairs pushed apart settle into the VSEPR shapes', () => {
  const settle = (b, l) => M.relax(M.flat(b + l), M.weightsFor(b, l), 140).at(-1);
  const between = (p, i, j) => M.angle(p[i], p[j]);
  near(between(settle(2, 0), 0, 1), 180, 1);
  near(between(settle(3, 0), 0, 1), 120, 1);
  near(between(settle(4, 0), 0, 1), 109.5, 1);
  near(between(settle(3, 1), 0, 1), 107, 0.6);
  near(between(settle(2, 2), 0, 1), 104.5, 0.6);
  assert.ok(between(settle(2, 1), 0, 1) < 120);
});

test('every molecule has a shape, a complete dot diagram and the right polarity', () => {
  const polar = ['NF3', 'PCl3', 'NH3', 'H2O', 'H2S', 'OF2', 'HCN', 'CH2O', 'SO2', 'CH3Cl', 'H3O'];
  for (const m of M.MOLECULES) {
    assert.ok(M.shapeOf(m), m.id);
    const e = M.electrons(m);
    assert.strictEqual(e.drawn, e.valence, m.id + ' dot diagram');
    assert.strictEqual(M.dipole(m).polar, polar.includes(m.id), m.id + ' polarity');
  }
});

test('forces follow from the structure', () => {
  for (const s of M.SUBSTANCES) {
    assert.ok(s.mp < s.bp, s.id);
    if (s.hbond) assert.ok(s.polar && s.atoms.H && (s.atoms.N || s.atoms.O || s.atoms.F), s.id);
  }
  assert.strictEqual(M.electronCount(M.substance('pentane')), M.electronCount(M.substance('neopentane')));
  assert.strictEqual(M.phase(M.substance('H2O'), 25), 'liquid');
  assert.deepStrictEqual(['Cl2', 'Br2', 'I2'].map(id => M.phase(M.substance(id), 25)), ['gas', 'liquid', 'solid']);
});

test('the predictor pairs differ and their first reason is the one kept', () => {
  for (const p of M.PAIRS) {
    assert.ok(Math.abs(M.substance(p.a).bp - M.substance(p.b).bp) > 8, p.title);
    assert.strictEqual(p.why.length, 3);
    assert.ok([p.a, p.b].includes(M.higher(p)));
  }
});
