const test = require('node:test');
const assert = require('node:assert');
const N = require('../nerves.js');

test('ruler drop: distance and time convert both ways', () => {
  assert.ok(Math.abs(N.timeFromDrop(20) - 0.202) < 0.001);
  assert.ok(Math.abs(N.dropAfter(N.timeFromDrop(33)) - 33) < 1e-9);
});

test('knee-jerk skips the interneuron, the others use it', () => {
  assert.ok(!N.pathOf('knee').includes('inter'));
  assert.ok(N.pathOf('hot').includes('inter'));
  for (const k in N.SCENARIOS) for (const p of N.pathOf(k)) assert.ok(N.SCENARIOS[k].steps[p], k + ' ' + p);
});

test('damage changes what moves and what is felt', () => {
  assert.deepStrictEqual(N.outcome('none'), { reflex: true, feels: true, choose: true });
  assert.deepStrictEqual(N.outcome('sensory'), { reflex: false, feels: false, choose: true });
  assert.deepStrictEqual(N.outcome('motor'), { reflex: false, feels: true, choose: false });
  assert.deepStrictEqual(N.outcome('cord'), { reflex: true, feels: false, choose: false });
});
