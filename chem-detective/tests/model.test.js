const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('every case in a large sample is solvable within its limits', () => {
  for (const ctx of Object.keys(M.CONTEXTS)) for (let seed = 1; seed <= 150; seed++) {
    const c = M.newCase(ctx, seed), best = M.cheapest(c);
    assert.ok(best, ctx + seed);
    assert.ok(c.suspects.includes(c.answer) && new Set(c.suspects).size === 7);
    assert.ok(M.judge(c, best.tests, c.answer).sound, ctx + seed);
  }
});

test('the same case number gives the same case', () => assert.deepStrictEqual(M.newCase('legal', 42), M.newCase('legal', 42)));

test('running every test at once is not affordable', () => {
  for (const ctx of Object.keys(M.CONTEXTS)) {
    const c = M.newCase(ctx, 7), all = M.spent(Object.keys(M.TESTS));
    assert.ok(all.cost > c.budget, ctx);
  }
});

test('a guess with no evidence is never sound', () => {
  const c = M.newCase('business', 3), j = M.judge(c, [], c.answer);
  assert.ok(j.correct && !j.sound);
});

test('court cases need two instruments and a reserve', () => {
  const c = M.newCase('legal', 5), j = M.judge(c, ['h1'], c.answer);
  assert.ok(!j.sound);
});
