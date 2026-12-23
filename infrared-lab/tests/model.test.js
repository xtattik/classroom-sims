const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

const RANGE = { 'O–H (alcohol)': [3230, 3550], 'O–H (acid)': [2500, 3300], 'N–H': [3150, 3500], 'C–H': [2700, 3320], 'C≡C or C≡N': [2100, 2300], 'C=O': [1670, 1750], 'C=C': [1620, 1680], 'C–O': [1000, 1300] };

test('every labelled band sits inside its data table range', () => {
  for (const [k, c] of Object.entries(M.C)) for (const [w, , , bond] of c.bands) {
    if (bond) assert.ok(w >= RANGE[bond][0] && w <= RANGE[bond][1], `${k} ${bond} ${w}`);
  }
});

test('stronger bonds and lighter atoms vibrate at higher wavenumber', () => {
  assert.ok(M.wavenumber('C≡C') > M.wavenumber('C=C') && M.wavenumber('C=C') > M.wavenumber('C–C'));
  assert.ok(M.wavenumber('C–H') > M.wavenumber('C–C'));
  assert.ok(Math.abs(M.wavenumber('C=O') - 1720) < 25);
});

test('clicking a dip finds its band and the baseline finds nothing', () => {
  assert.strictEqual(M.bandAt('propanone', 1712)[3], 'C=O');
  assert.strictEqual(M.bandAt('ethanol', 3300)[3], 'O–H (alcohol)');
  assert.strictEqual(M.bandAt('propanone', 2300), null);
});

test('each mystery has distinguishing bands that exist in the answer', () => {
  for (const m of M.MYSTERIES) {
    assert.ok(m.options.includes(m.key));
    for (const w of m.at) assert.ok(M.C[m.key].bands.some(b => b[0] === w), `${m.key} ${w}`);
  }
});

test('distilling gives the aldehyde; long reflux gives the acid', () => {
  assert.strictEqual(M.mainPart(M.reaction('distil', 8)), 'ethanal');
  assert.strictEqual(M.mainPart(M.reaction('reflux', 30)), 'ethanoic');
  const p = M.reaction('reflux', 30);
  assert.ok(p[0][1] + p[1][1] < 0.05);
  assert.strictEqual(M.mainPart(M.reaction('reflux', 2)), 'ethanol');
});
