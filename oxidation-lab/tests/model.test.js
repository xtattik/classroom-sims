const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

const ox = (f, el, given) => M.solve(f, el, given).x;

test('reads formulas with brackets and charges', () => {
  assert.deepStrictEqual(M.parse('Fe2(SO4)3'), { counts: { Fe: 2, S: 3, O: 12 }, charge: 0 });
  assert.deepStrictEqual(M.parse('Cr2O7^2-'), { counts: { Cr: 2, O: 7 }, charge: -2 });
  assert.strictEqual(M.parse('NH4^+').charge, 1);
  assert.strictEqual(M.pretty('Cr2O7^2-'), 'Cr₂O₇²⁻');
  assert.strictEqual(M.pretty('NH4^+'), 'NH₄⁺');
});

test('elements and simple ions: the score is protons minus electrons', () => M.SIMPLE.forEach(s => assert.strictEqual(ox(s.f, M.elementOf(s.f)), s.z - s.e, s.f)));

test('each rule example and try-it has one answer', () => {
  const want = { zero: 0, ion: -2, f: 2, metal: -1, h: -1, o: -1, sum: 4 };
  M.RULES.forEach(r => { M.solve(r.example, r.el); assert.strictEqual(ox(r.tryIt, r.tryEl), want[r.key], r.key); });
});

test('work it out', () => assert.deepStrictEqual(M.WORK.map(([f, el]) => ox(f, el)), [4, -3, 6, 6, -3, 5, 7, 6]));

test('the states on every ladder climb in order', () => {
  const want = { Fe: [0, 2, 3], Cu: [0, 1, 2], Mn: [0, 2, 4, 6, 7], Cr: [0, 2, 3, 6, 6], S: [-2, 0, 4, 6], N: [-3, -2, 0, 1, 2, 3, 4, 5], Cl: [-1, 0, 1, 3, 5, 7] };
  Object.keys(want).forEach(el => assert.deepStrictEqual(M.LADDERS[el].rungs.map(r => ox(r[0], el)), want[el], el));
});

test('harder cases', () => assert.deepStrictEqual(M.HARD.map(h => +ox(h.f, h.el, h.given).toFixed(2)), [3, -1, -1, 2, 2, 2.67, -3]));

test('redox: the states move the way the answers say', () => {
  const moves = M.REDOX.map(r => r.moves.map(([el, a, b]) => [ox(a, el), ox(b, el)]));
  assert.deepStrictEqual(moves, [
    [[0, 2], [1, 0], [-1, -1]], [[3, 0], [2, 4]], [[0, 1], [0, -1]], [[1, 1], [-1, -1], [1, 1], [-2, -2]],
    [[-4, 4], [0, -2]], [[2, 3], [7, 2]], [[0, -1], [0, 1]],
  ]);
  M.REDOX.forEach(r => assert.strictEqual(r.options.filter(o => o[1]).length, 1, r.title));
});

test('writes the equation to solve', () => {
  assert.strictEqual(M.equation(M.solve('Fe2O3', 'Fe')), '2x + 3(−2) = 0');
  assert.strictEqual(M.equation(M.solve('SO4^2-', 'S')), 'x + 4(−2) = −2');
});
