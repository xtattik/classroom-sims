const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, e) => assert.ok(Math.abs(a - b) < (e || 1e-9), `${a} is not ${b}`);

test('equal and opposite pulses cancel where they fully overlap', () => {
  for (let x = 0; x <= 10; x += 0.5) near(M.pulse(x, 5, 1, 2) + M.pulse(x, 5, -1, 2), 0);
});
test('whole wavelengths of path difference give a maximum, halves a minimum', () => {
  near(M.combined(5, 4, 0.5), 2);
  near(M.combined(3.75, 3, 0.5), 0, 1e-9);
  near(M.combined(5, 4, 0.5, true), 0, 1e-9);
});
test('harmonics and the worked example from the Year 11 page', () => {
  near(M.harmonic(1, 286, 0.65), 220);
  near(M.harmonic(2, 286, 0.65), 440);
  near(M.response(440, 286, 0.65).size, 1);
  assert.strictEqual(M.response(440, 286, 0.65).n, 2);
  assert.ok(M.response(330, 286, 0.65).size < 0.01);
});
test('beat frequency is the difference', () => near(M.beat(440, 436), 4));
