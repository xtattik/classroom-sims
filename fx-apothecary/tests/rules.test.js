// node fx-apothecary/tests/rules.test.js
const test = require('node:test'), assert = require('node:assert'), R = require('../rules.js');
const every = (mode, f) => { for (let level = 1; level <= 4; level++) for (let set = 1; set <= 60; set++) R.orders(mode, level, set).forEach(o => f(o, level)); };

test('machines run in order, and the order matters', () => {
  assert.deepEqual(R.trace([['*', 3], ['+', 5]], 3).vals, [3, 9, 14]); assert.equal(R.trace([['+', 5], ['*', 3]], 3).out, 24);
  assert.deepEqual(R.trace([['+', 1], ['/', 2]], 4), { vals: [4, 5], jam: 1, out: null });
  assert.equal(Object.is(R.apply(['*', -2], 0), -0), false);
});
test('undoing finds every number that could have gone in', () => {
  assert.deepEqual(R.undo(['sq'], 9), [3, -3]); assert.deepEqual(R.undo(['sq'], 8), []); assert.deepEqual(R.undo(['*', 3], 10), []);
  assert.deepEqual(R.backwards([['*', 2], ['+', 3]], 17), [[7], [14], [17]]);
});
test('algebra matches the machines', () => {
  const last = o => R.algebra(o).pop();
  assert.equal(last([['*', 3], ['+', 5]]), '3x + 5'); assert.equal(last([['+', 5], ['*', 3]]), '3(x + 5)'); assert.equal(last([['+', 5], ['/', 2], ['-', 1]]), '(x + 5) ÷ 2 − 1');
  assert.equal(last([['sq'], ['*', 3]]), '3x²'); assert.equal(last([['*', 3], ['sq']]), '(3x)²'); assert.equal(last([['*', -2], ['-', 4]]), '−2x − 4'); assert.equal(last([['/', 2], ['*', 3]]), '3 × (x ÷ 2)');
  // Work each rule out as real arithmetic for many machine lists and compare
  const r = R.random('algebra'), kinds = ['+', '-', '*', '/', 'sq'];
  for (let i = 0; i < 3000; i++) {
    const ops = Array.from({ length: 1 + Math.floor(r() * 4) }, () => { const k = kinds[Math.floor(r() * 5)]; return k === 'sq' ? ['sq'] : [k, k === '*' && r() < 0.4 ? -3 : 2 + Math.floor(r() * 7)]; });
    let js = last(ops).replace(/−/g, '-').replace(/÷/g, '/').replace(/×/g, '*').replace(/²/g, '**2').replace(/(\d)(?=[x(])/g, '$1*').replace(/x/g, '(7)');
    let want = 7; ops.forEach(m => { want = R.raw(m, want); });
    assert.ok(Math.abs(Function(`return ${js}`)() - want) <= 1e-9 * Math.max(1, Math.abs(want)), `${last(ops)} for ${JSON.stringify(ops)}`);
  }
});
test('every brew order has one shortest answer, and it really is the shortest', () => every('brew', o => {
  const w = R.ways(o.starts, o.shelf).filter(v => v.out === o.target), m = Math.min(...w.map(v => v.seq.length));
  assert.equal(m, o.best); assert.equal(w.filter(v => v.seq.length === m).length, 1); assert.equal(R.trace(o.answer.seq.map(i => o.shelf[i]), o.answer.x).out, o.target);
  assert.ok(o.answer.seq.length < o.shelf.length);
}));
test('levels bring in the right ideas', () => {
  every('brew', (o, l) => { if (l === 1) assert.ok(R.trace(o.answer.seq.map(i => o.shelf[i]), o.answer.x).out > 0); if (l === 4) assert.ok(o.answer.seq.some(i => o.shelf[i][0] === 'sq')); });
  every('back', (o, l) => assert.equal(o.answers.length, l === 4 ? 2 : 1));
});
test('every backwards order can be solved, and no other whole number works', () => every('back', o => {
  const found = []; for (let x = -2000; x <= 2000; x++) if (R.trace(o.ops, x).out === o.target) found.push(x);
  assert.deepEqual(found.reverse(), o.answers);
}));
test('mystery rules never jam, and equal rules count as equal', () => {
  every('mystery', o => { for (let x = -R.LIMIT; x <= R.LIMIT; x++) assert.equal(R.trace(o.ops, x).jam, -1); });
  assert.equal(R.differs([['*', 3], ['+', 6]], [['+', 2], ['*', 3]]), null); assert.equal(R.differs([['+', 3]], [['-', -3]]), null); assert.notEqual(R.differs([['+', 6]], [['*', 3]]), null);
  // TRY is long enough to separate any two rules a student can build
  const k = []; for (let n = 1; n <= 12; n++) k.push(['+', n], ['-', n], ['*', n], ['*', -n]); k.push(['sq']);
  const rules = k.flatMap(a => k.map(b => [a, b])), seen = new Map();
  rules.forEach(o => { const key = [0, 1, 2, -1, 3, -2, 5, 10, -5, 4, -3, 7].map(x => R.trace(o, x).out).join(); const full = Array.from({ length: 41 }, (_, i) => R.trace(o, i - 20).out).join(); if (seen.has(key)) assert.equal(seen.get(key), full); seen.set(key, full); });
});
test('the same set number gives the same orders', () => { assert.deepEqual(R.orders('shop', 2, 7), R.orders('shop', 2, 7)); assert.notDeepEqual(R.orders('shop', 2, 7), R.orders('shop', 2, 8)); });
test('stars', () => { assert.equal(R.stars({ tries: 1 }), 3); assert.equal(R.stars({ tries: 9, extra: 1, hints: 2 }), 1); assert.equal(R.testStars(3, 3, 0), 3); assert.equal(R.testStars(4, 3, 0), 2); });
