const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const none = { channel: false, carrier: false, pump: false, atp: true };

test('who can cross an empty membrane', () => {
  assert.strictEqual(M.routes('o2', none).passive, 'lipid');
  assert.strictEqual(M.routes('co2', none).passive, 'lipid');
  ['glucose', 'na', 'protein'].forEach(k => assert.strictEqual(M.routes(k, none).passive, null, k));
});
test('proteins open routes, and pumping needs ATP', () => {
  assert.strictEqual(M.routes('glucose', { ...none, carrier: true }).passive, 'carrier');
  assert.strictEqual(M.routes('na', { ...none, channel: true }).passive, 'channel');
  assert.strictEqual(M.routes('na', { ...none, pump: true }).active, true);
  assert.strictEqual(M.routes('na', { ...none, pump: true, atp: false }).active, false);
  assert.strictEqual(M.routes('glucose', { ...none, pump: true }).active, false);
});
test('diffusion keeps rising, carriers fill up', () => {
  assert.strictEqual(M.diffusionRate(64), 2 * M.diffusionRate(32));
  assert.ok(M.facilitatedRate(64) < 1.15 * M.facilitatedRate(32));
  assert.ok(M.facilitatedRate(64) < 20);
  assert.strictEqual(M.facilitatedRate(16, 2), 2 * M.facilitatedRate(16, 1));
});
test('potato gains mass below its own concentration and loses it above', () => {
  assert.ok(M.soak(0, 0.28, () => 0.5).change > 8);
  assert.ok(M.soak(0.6, 0.28, () => 0.5).change < -8);
  assert.strictEqual(M.soak(0.3, 0.3, () => 0.5).change, 0);
  assert.strictEqual(M.soak(0, 0.25, () => 0.5).mass, 4.42);
});
