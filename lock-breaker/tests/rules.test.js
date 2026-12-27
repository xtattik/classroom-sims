const R = require('../rules.js'), assert = require('assert');
let n = 0; const test = (name, fn) => { const t = Date.now(); fn(); n++; console.log(`ok ${name} (${Date.now() - t} ms)`); };
const without = (l, ...x) => l.filter(i => !x.includes(i));

test('factors, primes and links', () => {
  assert.deepStrictEqual(R.factors(24), [1, 2, 3, 4, 6, 8, 12, 24]);
  assert.deepStrictEqual(R.range(30).filter(R.isPrime), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  assert(R.linked(3, 12) && R.linked(12, 3) && !R.linked(8, 12) && !R.linked(5, 5));
  assert.strictEqual(R.divide(24, 5), '24 ÷ 5 = 4 remainder 4');
});
test('surprise boards repeat, keep 1 and leave a game to play', () => {
  for (const size of [12, 20, 30, 50]) for (let c = 1; c < 300; c++) {
    const b = R.surprise(size, c);
    assert.deepStrictEqual(b, R.surprise(size, c)); assert(b.includes(1) && b.length === size - Math.round(size / 6));
    assert(R.canTake(b).length > 3 && R.next(b, 0).length > 1);
  }
});
test('Raid from 1 to 30: 25 is the best opening, and 29 beats 30', () => {
  const r = R.rank(R.range(30)), v = k => r.find(x => x.n === k).value;
  assert.deepStrictEqual([r[0].n, r[0].value, v(29), v(30), v(24)], [25, 17, 10, -20, -21]);
});
// Slow, simple versions of the same games, to check the fast ones.
const slowRaid = b => { const o = R.canTake(b).map(k => k - R.sum(R.left(b, k)) - slowRaid(without(b, k, ...R.left(b, k)))); return o.length ? Math.max(...o) : 0; };
const slowSolo = b => { const o = R.canTake(b).map(k => k + slowSolo(without(b, k, ...R.left(b, k)))); return o.length ? Math.max(...o) : 0; };
const slowWins = (b, at) => R.next(b, at).some(w => !slowWins(without(b, w), w));
test('Raid values match a slow search', () => { for (let s = 2; s <= 13; s++) assert.strictEqual(R.rank(R.range(s))[0].value, slowRaid(R.range(s))); });
test('solo best scores match a slow search, and the fast one for big boards', () => {
  R.ALARM.forEach(l => { if (l.size <= 12) assert.strictEqual(slowSolo(R.range(l.size)), l.best); assert.strictEqual(R.rank(R.range(l.size), true)[0].value, l.best); });
});
test('Chain: winning moves match a slow search from every start', () => {
  for (let s = 4; s <= 12; s++) for (const at of [0, ...R.range(s)]) {
    const b = without(R.range(s), at);
    assert.deepStrictEqual(R.winning(b, at), R.next(b, at).filter(w => !slowWins(without(b, w), w)), `${s} ${at}`);
  }
  for (let c = 1; c < 40; c++) { const b = R.surprise(12, c); assert.deepStrictEqual(R.winning(b, 0), R.next(b, 0).filter(w => !slowWins(without(b, w), w))); }
});
test('Chain: 28 has no winning even opening, and 30 has all but 22 and 26', () => {
  assert.deepStrictEqual(R.winning(R.range(28), 0), []);
  assert.deepStrictEqual(R.next(R.range(30), 0).filter(x => !R.winning(R.range(30), 0).includes(x)), [22, 26]);
});
test('longest chains: the small ones checked by trying every chain', () => {
  const longest = (b, at) => Math.max(0, ...(at ? R.next(b, at) : b).map(w => 1 + longest(without(b, w), w)));
  R.LONGEST.filter(l => l.size <= 15).forEach(l => assert.strictEqual(longest(R.range(l.size), 0), l.best));
  const known = { 20: [7, 14, 2, 8, 16, 4, 12, 6, 18, 9, 3, 15, 5, 10, 20, 1, 11], 30: [11, 22, 1, 13, 26, 2, 14, 28, 7, 21, 3, 27, 9, 18, 6, 12, 24, 8, 16, 4, 20, 10, 30, 15, 5, 25] };
  Object.entries(known).forEach(([s, c]) => { assert.strictEqual(new Set(c).size, R.LONGEST.find(l => l.size === +s).best); c.slice(1).forEach((x, i) => assert(R.linked(x, c[i]))); });
});

// Play whole games between computer players, taking turns to start. Returns how many each one wins.
function raids(a, b, size, games) {
  const won = [0, 0], rnd = R.seeded(size);
  for (let g = 0; g < games; g++) {
    let board = g < 2 ? R.range(size) : R.surprise(size, g), who = g % 2; const s = [0, 0];
    while (R.canTake(board).length) { const k = R.chooseRaid(board, [a, b][who], rnd), f = R.left(board, k); assert(f.length); s[who] += k; s[1 - who] += R.sum(f); board = without(board, k, ...f); who = 1 - who; }
    if (s[0] !== s[1]) won[s[0] > s[1] ? 0 : 1]++;
  }
  return won;
}
function chains(a, b, size, games) {
  const won = [0, 0], rnd = R.seeded(size);
  for (let g = 0; g < games; g++) {
    let board = g < 20 ? R.range(size) : R.surprise(size, g), who = g % 2, at = 0;
    while (R.next(board, at).length) { const w = R.chooseChain(board, at, [a, b][who], rnd); assert(R.next(board, at).includes(w)); board = without(board, w); at = w; who = 1 - who; }
    won[1 - who]++;
  }
  return won;
}
test('Raid levels get harder', () => {
  for (const size of [12, 20, 30]) { const em = raids('medium', 'easy', size, 40), mh = raids('hard', 'medium', size, 24); console.log('  ', size, 'medium v easy', em, 'hard v medium', mh); assert(em[0] > em[1] * 2 && mh[0] >= mh[1]); }
});
test('Chain levels get harder', () => {
  for (const size of [20, 30, 50]) { const em = chains('medium', 'easy', size, 60), mh = chains('hard', 'medium', size, 40); console.log('  ', size, 'medium v easy', em, 'hard v medium', mh); assert(em[0] > em[1] && mh[0] > mh[1]); }
});
test('stars', () => {
  assert.deepStrictEqual([R.alarmStars(40, 15, 40), R.alarmStars(37, 18, 40), R.alarmStars(28, 27, 40), R.alarmStars(27, 28, 40)], [3, 2, 1, 0]);
  R.LONGEST.forEach(l => assert(R.chainStars(l.best, l.best) === 3 && R.chainStars(l.best - 1, l.best) === 2));
});
console.log(n + ' passed');
