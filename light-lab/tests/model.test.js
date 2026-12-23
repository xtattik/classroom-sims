const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('each dye absorbs most at its peak and roughly linearly at low concentration', () => {
  for (const [k, d] of Object.entries(M.DYES)) {
    assert.ok(M.absorbance(k, 5, d.peak) > M.absorbance(k, 5, d.peak + 40), k);
    assert.ok(Math.abs(M.absorbance(k, 4, d.peak) - 2 * M.absorbance(k, 2, d.peak)) < 1e-9, k);
  }
});

test('standards stay linear; the icing dye is too strong until diluted', () => {
  for (const s of M.SAMPLES) assert.ok(M.DYES[s.dye].k * M.standardsFor(s.dye)[4] <= 1.35, s.key);
  const icing = M.SAMPLES[1], top = M.standardsFor(icing.dye)[4];
  assert.ok(icing.conc[0] > top);
  assert.ok(icing.conc[1] / 25 < top && icing.conc[1] / 5 > top);
});

test('dilution volumes follow c1v1 = c2v2', () => assert.deepStrictEqual(M.TARGETS.map(M.stockVolume), [2, 4, 6, 8, 10]));

test('a lamp only measures its own element', () => {
  assert.ok(M.aas('Pb', 'Pb', 20) > 0.2);
  assert.ok(M.aas('Pb', 'Cu', 20) < 0.01);
});
