const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('every block and odd shape can be named from its density', () => {
  for (const b of M.BLOCKS) assert.strictEqual(M.nearest(M.blockMass(b) / M.blockVolume(b)), b.m);
  for (const o of M.ODD) assert.strictEqual(M.nearest(M.oddMass(o) / o.v), o.m, o.name);
});
test('there are objects for both displacement methods', () => {
  assert.ok(M.ODD.some(o => o.v > M.FITS_CYLINDER));
  assert.ok(M.ODD.some(o => o.v <= M.FITS_CYLINDER));
});
test('every odd shape sinks in every liquid', () => {
  for (const o of M.ODD) for (const l of Object.values(M.LIQUIDS)) assert.ok(M.rho(o.m) > l.rho);
});
test('a boat uses exactly its material', () => {
  const b = M.boat('aluminium', 10, 6, 3), t = b.t;
  const used = 10 * 6 * 3 - (10 - 2 * t) * (6 - 2 * t) * (3 - t);
  assert.ok(Math.abs(used - 20) < 1e-6);
});
test('a solid lump sinks but a boat of the same metal floats', () => {
  assert.ok(M.sinks('steel', M.boat('steel', 2, 2, 2), 0, 'fresh'));
  const big = M.boat('steel', 14, 8, 4);
  assert.ok(!M.sinks('steel', big, 0, 'fresh'));
  assert.ok(Math.abs(M.maxCargo('steel', big, 'fresh') - (448 - 158)) < 1e-6);
});
test('sea water carries more', () => {
  const b = M.boat('aluminium', 12, 8, 4);
  assert.ok(M.maxCargo('aluminium', b, 'sea') > M.maxCargo('aluminium', b, 'fresh'));
});
test('walls never get impossibly thin', () => {
  assert.ok(M.boat('aluminium', 20, 12, 8).t > 0.02);
});
