const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, e) => assert.ok(Math.abs(a - b) < (e || 1e-9), `${a} is not ${b}`);

test('twice as far is a quarter of the intensity, three times is a ninth', () => {
  near(M.intensity(100, 2), M.intensity(100, 1) / 4);
  near(M.intensity(100, 3), M.intensity(100, 1) / 9);
});
test('a beam falls off more slowly than a point source', () => assert.ok(M.beam(100, 2) / M.beam(100, 1) > 0.25));
test('the ambulance from the Year 11 page', () => near(M.doppler(700, 30, 0), 767.7, 0.1));
test('pass-by is high before, the true pitch heard from the closest point, low after', () => {
  assert.ok(M.passBy(-4, 30, 15, 600).f > 640);
  near(M.passBy(15 / 340, 30, 15, 600).f, 600, 0.01);
  assert.ok(M.passBy(4, 30, 15, 600).f < 560);
});
