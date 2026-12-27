const test = require('node:test'), assert = require('node:assert'), B = require('../model.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
test('every block obeys F = ma, pushed and pulled, with friction and an opposing force', () => {
  for (const masses of [[2, 1], [1, 3, 5], [4, 4, 4]]) for (const F of [0, 20, 60]) for (const R of [0, 10]) for (const mu of [0, 0.2, 0.4]) {
    const s = B.solve({ masses, F, R, mu }); if (!s.moves) continue;
    const dir = Math.sign(F - R);
    masses.forEach((m, i) => {
      const n = masses.length, f = dir * mu * m * B.g;
      const pushNet = (i ? s.links[i - 1].push : F) - (i < n - 1 ? s.links[i].push : R) - f;
      const pullNet = (i < n - 1 ? s.links[i].pull : F) - (i ? s.links[i - 1].pull : R) - f;
      near(pushNet, m * s.a); near(pullNet, m * s.a);
    });
  }
});
test('friction on the same floor does not change the force passed along', () => {
  near(B.solve({ masses: [2, 1], F: 30 }).links[0].push, 10);
  near(B.solve({ masses: [2, 1], F: 30, mu: 0.4 }).links[0].push, 10);
  near(B.solve({ masses: [2, 1], F: 30, R: 12 }).links[0].push, 18);
});
test('friction can hold the blocks still', () => {
  const s = B.solve({ masses: [5, 5], F: 20, mu: 0.4 }); assert.equal(s.moves, false); assert.equal(s.a, 0); assert.equal(s.links[0], null);
});
