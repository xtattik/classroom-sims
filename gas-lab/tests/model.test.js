const test = require('node:test'), assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not within ${t} of ${b}`);

test('one mole at STP is 22.71 L and the three forms of PV = nRT agree', () => {
  near(M.Vm, 22.71, 0.01);
  const P = M.pressure(0.5, 300, 10);
  near(M.volume(0.5, 300, P), 10, 1e-9); near(M.moles(P, 10, 300), 0.5, 1e-9);
});
test('the simulated readings follow the gas laws within their scatter', () => {
  for (let v = 20; v <= 60; v += 4) near(M.boyle(v) * v / (101.3 * 40), 1, 0.01);
  for (const c of [0, 20, 40, 60, 80]) { near(M.flask(c) / M.kelvin(c) / (101.3 / 293.15), 1, 0.006); near(M.charles(c) / M.kelvin(c) / (30 / 293.15), 1, 0.008); }
});
test('the straight line through flask readings reaches zero near absolute zero', () => {
  const { m, b } = M.fit([0, 20, 40, 60, 80].map(c => [c, M.flask(c)]));
  near(-b / m, -273, 15);
  const k = M.fit([[1, 3], [2, 5], [3, 7]]); near(k.m, 2, 1e-9); near(k.b, 1, 1e-9);
});
