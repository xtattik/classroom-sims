const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);

test('molar masses match the worked examples on the site', () => {
  near(M.byId('H2O').mm, 18.02, 0.001);
  near(M.byId('chalk').mm, 100.09, 0.001);
  near(M.byId('NaCl').mm, 58.44, 0.001);
  near(M.byId('sugar').mm, 342.30, 0.02);
  near(M.molarMass({ Ca: 1, O: 2, H: 2 }), 74.10, 0.01);
  near(M.molarMass(M.BUILD.find(b => b.id === 'MgNO32').parts), 148.33, 0.01);
  near(M.molarMass(M.BUILD.find(b => b.id === 'NH42CO3').parts), 96.09, 0.01);
  near(M.molarMass(M.BUILD.find(b => b.id === 'Al2SO43').parts), 342.2, 0.1);
});

test('mass, moles and particles go both ways', () => {
  near(M.moles(36.04, 18.02), 2, 1e-9);
  near(M.massOf(0.5, 12.01), 6.005, 1e-9);
  near(M.particles(2) / 1e23, 12.044, 1e-9);
});

test('a scoop is accepted only when it is close to the target', () => {
  assert.ok(M.closeEnough(12.0, 12.01));
  assert.ok(M.closeEnough(1.2, 1.201));
  assert.ok(!M.closeEnough(12.2, 12.01));
  assert.ok(!M.closeEnough(1.3, 1.201));
  assert.ok(M.closeEnough(342, 342.3));
});

test('one mole of every substance fits in its dish or cylinder', () => {
  for (const s of M.SUBSTANCES) assert.ok(M.volume(s.mm, s) <= M.capacity(s), s.id);
});
