const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const mid = () => 0.5;
const good = { cup: 'foam', lid: true, stir: true };

test('extrapolating a good run recovers the accepted enthalpy closely', () => {
  const e = M.extrapolate(M.curve(57100 * 0.05, 100, good, mid));
  assert.ok(M.percentError(M.dH(M.q(100, e.dT), 0.05), -57.1) < 3, String(e.dT));
});

test('endothermic solids cool the water', () => {
  const s = M.SOLIDS.NH4NO3, pts = M.curve(-s.dH * 1000 * s.grams / s.M, 100 + s.grams, good, mid);
  assert.ok(M.extrapolate(pts).dT < -4);
});

test('a lid, a foam cup and stirring each reduce the error from the peak reading', () => {
  const err = s => { const p = M.curve(57100 * 0.05, 100, s, mid); return M.percentError(M.dH(M.q(100, Math.max(...p.map(v => v[1])) - p[0][1]), 0.05), -57.1); };
  const base = { cup: 'metal', lid: false, stir: false };
  for (const better of [{ cup: 'foam' }, { lid: true }, { stir: true }]) assert.ok(err(Object.assign({}, base, better)) < err(base), JSON.stringify(better));
  assert.ok(err(good) < 7);
});
