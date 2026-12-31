// node price-wars/tests/rules.test.js
const test = require('node:test'), assert = require('node:assert'), R = require('../rules.js');

test('cards change the price on the tag now, to the nearest cent', () => {
  assert.equal(R.end(10000, ['p20', 'p-20']), 9600); assert.equal(R.end(10000, ['p-50', 'p-50']), 2500); assert.equal(R.end(10000, ['d-10', 'p-10']), 8100); assert.equal(R.end(10000, ['p-10', 'd-10']), 8000);
  assert.equal(R.apply(1010, 'p-15'), 859); assert.equal(R.apply(500, 'd-10'), 0); assert.equal(R.end(10000, Array(10).fill('p-10')), 3488);
  assert.equal(R.money(4550), '$45.50'); assert.equal(R.money(123400), '$1,234'); assert.equal(R.money(-8000), '−$80');
});
test('price questions: one right answer, three different real slips', () => {
  for (const level of [1, 2, 3]) for (const c of R.DECK[level]) for (const p of [2400, 4000, 5940, 8000, 10000, 12000, 16745, 20000]) {
    const q = R.priceQuestion(p, c, 8000, R.random(c + p)), v = q.options.map(o => o.v);
    assert.equal(q.options.filter(o => o.ok).length, 1); assert.equal(new Set(v).size, v.length); assert.ok(v.length === 4 || !R.isPct(c), `${c} ${p}`); assert.ok(v.length >= 3);
    for (const o of q.options) { assert.equal(!!o.ok, o.v === R.apply(p, c)); assert.equal(R.reply(q, o.v).ok, !!o.ok); if (!o.ok) assert.ok(R.reply(q, o.v).why.length > 20); }
    assert.ok(q.work.includes(R.money(q.to)));
  }
});
test('profit: cheaper shop, ties, losses and budgets', () => {
  const it = { cost: 4800, budget: 10000 };
  assert.deepEqual(R.profit(it, 7200, 6400), [0, 16000]); assert.deepEqual(R.profit(it, 6400, 6400), [8000, 8000]); assert.deepEqual(R.profit(it, 4000, 6400), [-8000, 0]); assert.deepEqual(R.profit(it, 10001, 12000), [0, 0]); assert.deepEqual(R.profit(it, 10000, 12000), [52000, 0]);
});
test('the look-ahead agrees with checking every line of play', () => {
  const full = st => { if (!st.left[st.who]) { const p = R.profit(st.it, ...st.price); return p[0] - p[1]; } const l = R.moves(st).map(m => full(R.play(st, m))); return st.who ? Math.min(...l) : Math.max(...l); };
  for (let s = 0; s < 25; s++) { const r = R.random(s), it = R.stock(3, 1, s)[0], hand = [R.fill(3, r, []), R.fill(3, r, [])], st = { it, price: [it.start, it.start], hand, left: [2, 2], who: s % 2 }; assert.equal(R.search(st, 9), full(st)); }
});
test('hands always mix cards that lower and raise', () => { for (let s = 0; s < 200; s++) for (const l of [1, 2, 3]) { const h = R.fill(l, R.random(s), []); assert.equal(h.length, 5); assert.equal(new Set(h).size, 5); const d = h.filter(c => R.val(c) < 0).length; assert.ok(d >= 2 && d <= 3); } });
test('Hit the Price: exact targets, fewest cards is right', () => {
  for (const level of [1, 2, 3, 4]) for (let set = 1; set <= 60; set++) { const l = R.hit(level, set); assert.equal(l.length, R.RUN); assert.deepEqual(l, R.hit(level, set));
    for (const p of l) { assert.equal(R.end(p.start, p.way), p.target); assert.equal(p.best, R.HIT[level].k); assert.ok(p.way.every(c => p.cards.includes(c))); assert.equal(new Set(p.cards).size, p.cards.length); assert.ok(!R.routes(p.start, p.target, p.cards).some(w => w.length < p.best)); } }
});
test('Undo the Sale: the answer checks out and no wrong option also works', () => {
  for (const level of [1, 2, 3]) for (let set = 1; set <= 100; set++) for (const u of R.undo(level, set)) {
    assert.equal(u.options.length, 4); assert.equal(u.options.filter(o => o.ok).length, 1); assert.equal(R.end(u.was, u.cards), u.now); assert.ok(!/undefined|NaN/.test(JSON.stringify(u)));
    for (const o of u.options) { const good = u.kind === 'card' ? R.apply(u.now, o.v) === u.was : R.end(o.v, u.cards) === u.now; assert.equal(good, !!o.ok, JSON.stringify(u)); }
  }
});
test('Best Deal: two of each answer, and the answer is right', () => {
  for (const level of [1, 2, 3]) for (let set = 1; set <= 100; set++) { const l = R.deals(level, set); assert.deepEqual(l.map(d => d.answer).sort(), [0, 0, 1, 1, 2, 2]);
    for (const d of l) { const [a, b] = d.shops.map(s => R.end(s.start, s.cards)); assert.equal(d.answer, a === b ? 2 : a < b ? 0 : 1); } }
});
