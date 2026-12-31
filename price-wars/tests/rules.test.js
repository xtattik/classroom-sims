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
test('race prices: whole dollars, never below $1, and four different answers', () => {
  assert.equal(R.apply(7300, 'p-15', 100), 6200); assert.equal(R.apply(500, 'd-10', 100), 100);
  for (const level of [1, 2, 3]) for (const c of R.DECK[level]) for (let p = 100; p <= 25000; p += 700) {
    const q = R.priceQuestion(p, c, 10000, R.random(c + p), 100), v = q.options.map(o => o.v); assert.equal(v.length, 4, `${c} ${p}`); assert.equal(new Set(v).size, 4);
    for (const x of v) assert.ok(x > 0 && x % 100 === 0); assert.ok(R.reply(q, q.to).ok); assert.ok(R.reply(q, q.raw).ok); assert.ok(q.work.includes(R.money(q.to)));
  }
});
test('race shoppers: the cheaper shop sells to all of them, and an odd one out picks a side', () => {
  const it = R.raceItem(3); assert.deepEqual(R.serve(it, 8000, 9000, 3, 0), { sold: [3, 0], p: [9000, 0] }); assert.deepEqual(R.serve(it, 8000, 8000, 3, 1), { sold: [1, 2], p: [3000, 6000] });
  assert.deepEqual(R.serve(it, 9000, 4000, 5, 0).p, [0, -5000]); assert.deepEqual(R.serve(it, 12600, 13000, 5, 0).p, [0, 0]);
  assert.ok(R.raceOver([50000, 0], 500) && R.raceOver([0, -25000], 500) && !R.raceOver([49999, -24999], 500)); assert.deepEqual([9, 10, 11, 14, 15, 20].map(R.rushDue), [false, true, false, false, true, true]);
});
test('race: the chance of shoppers on each coming turn matches playing it out', () => {
  for (const since of [0, 3, 5]) { const w = R.arrivals(since, 8), hit = Array(8).fill(0), r = R.random(since), n = 40000; for (let i = 0; i < n; i++) { let k = R.between(1, 6 - since, r) - 1; while (k < 8) { hit[k]++; k += R.between(1, 6, r); } } w.forEach((x, k) => assert.ok(Math.abs(x - hit[k] / n) < 0.012, `${since} ${k} ${x} ${hit[k] / n}`)); }
});
test('race: games are a fair length, and most reach the target', () => {
  const rounds = []; let reached = 0; const N = 80;
  for (let seed = 0; seed < N; seed++) {
    const r = R.random(`t${seed}`), it = R.raceItem(seed); let st = { it, price: [it.start, it.start], hand: [R.fill(1, r, []), R.fill(1, r, [])], left: [1e6, 1e6], who: seed % 2 }, since = 0, next = R.between(1, 6, r), bank = [0, 0], turns = 0, rush = false;
    while (!R.raceOver(bank, 500) && turns < 200) {
      const w = st.who; st = R.play(st, R.raceChoose(st, since, 'medium', r)); if (st.hand[w].length < 5) st.hand[w] = [...st.hand[w], R.deal(1, r, st.hand[w])]; turns++; since++; if (turns % 2 === 0 && R.rushDue(turns / 2)) rush = true;
      if (since >= next) { const s = R.serve(it, ...st.price, rush ? R.between(10, 15, r) : R.between(1, 5, r), 0); rush = false; bank = bank.map((b, k) => b + s.p[k]); st.price = st.price.map((p, k) => (s.sold[k] ? it.start : p)); since = 0; next = R.between(1, 6, r); }
    }
    rounds.push(turns / 2); if (Math.max(...bank) >= 50000) reached++;
  }
  rounds.sort((a, b) => a - b); console.log('rounds', rounds[8], rounds[40], rounds[71], 'reached', reached); assert.ok(rounds[40] >= 8 && rounds[40] <= 16); assert.ok(reached / N > 0.7);
});
