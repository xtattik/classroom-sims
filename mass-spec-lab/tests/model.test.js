const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('every spectrum has one base peak of 100 and its molecular ion at the molar mass', () => {
  const A = { C: 12, H: 1, O: 16, Cl: 35, Br: 79 };
  for (const [k, c] of Object.entries(M.C)) {
    assert.strictEqual(c.peaks.filter(p => p[1] === 100).length, 1, k);
    const mass = [...c.formula.matchAll(/(Cl|Br|C|H|O)(\d*)/g)].reduce((s, m) => s + A[m[1]] * (+m[2] || 1), 0);
    assert.strictEqual(mass, c.mass, k);
    assert.ok(M.abundance(k, c.mass) > 0, k);
    assert.ok(c.peaks.every(p => p[0] <= c.mass + 2), k);
  }
});

test('the field lets through the matching m/z only; lighter ions bend more', () => {
  const B = M.fieldFor(43);
  assert.ok(M.hits(43, B));
  assert.ok(!M.hits(45, B));
  assert.ok(M.radiusRatio(15, B) < 1 && M.radiusRatio(58, B) > 1);
  assert.ok(M.passing(2) < 10 && M.passing(10) >= 120);
});

test('isotope patterns match the textbook ratios', () => {
  assert.deepStrictEqual(M.pattern(['Cl']), [100, 32]);
  assert.deepStrictEqual(M.pattern(['Br']), [100, 97]);
  assert.deepStrictEqual(M.pattern(['Cl', 'Cl']), [100, 64, 10]);
  assert.deepStrictEqual(M.pattern(['Br', 'Br']), [51, 100, 49]);
});

test('reading rounds: the lost mass is a real gap in the spectrum and in the choices', () => {
  for (const r of M.READ) {
    const c = M.get(r.key), piece = M.LOSSES[c.mass - r.lost];
    assert.ok(M.abundance(r.key, r.lost) > 0, r.key);
    assert.ok(r.choices.includes(piece), r.key + ' ' + piece);
  }
});

test('mysteries: the answer is offered, its clue peaks exist and options share a molar mass', () => {
  for (const m of M.MYSTERIES) {
    assert.ok(m.options.includes(m.key));
    m.clue.forEach(mz => assert.ok(M.abundance(m.key, mz) > 0, m.key));
    assert.ok(m.options.every(o => Math.abs(M.get(o).mass - M.get(m.key).mass) <= 2), m.key);
  }
});

test('pollutant calibration recovers the concentration, and sites fall either side of the guideline', () => {
  const half = () => 0.5;
  const slope = M.fitThroughOrigin(M.STANDARDS.map(c => [c, M.ratio('benzene', c, half)]));
  assert.ok(Math.abs(M.ratio('benzene', 4.5, half) / slope - 4.5) < 0.1);
  assert.ok(M.newSample(0, () => 0).conc.benzene > 1);
  assert.ok(M.newSample(1, () => 0.999).conc.benzene < 1);
});
