// node balance-breaker/tests/rules.test.js
const test = require('node:test'), assert = require('node:assert'), R = require('../rules.js');
const eq = t => R.parse(t), after = (t, m, cut) => { const r = R.apply(eq(t), m, cut); return r.eq ? R.text(r.eq) : r.why; };
const sets = f => { for (let set = 1; set <= 60; set++) f(set); };

test('reads and writes equations', () => {
  for (const t of ['3x + 5 = 17', '−x = 4', 'x/3 − 2 = 5', '2x/3 = 6', '3(x − 2) + 4 = 2x + 1', '0 = −3', '−2x + 1 = 7']) assert.equal(R.text(eq(t)), t);
  assert.equal(R.text(eq('12 = 3x')), '12 = 3x'); assert.equal(R.text(eq('3*x+2+1=x+x')), '3x + 3 = 2x');
  for (const t of ['', '3x', '3x+=4', 'y=4', '3x=', 'x=1=2', '2x5=3', 'x/0=2']) assert.equal(eq(t), null, t);
});
test('moves do the same thing to both sides', () => {
  assert.equal(after('3x + 5 = 17', ['-', 5]), '3x = 12'); assert.equal(after('3x = 12', ['/', 3]), 'x = 4'); assert.equal(after('x + 2 = 6', ['-', 5]), 'x − 3 = 1');
  assert.equal(after('5x + 2 = 2x + 14', ['-', 2, 'x']), '3x + 2 = 14'); assert.equal(after('x/3 + 2 = 5', ['*', 3]), 'x + 6 = 15'); assert.equal(after('2x/3 = 6', ['/', 2]), 'x/3 = 3');
  assert.equal(after('3(x + 2) = 18', ['/', 3]), 'x + 2 = 6'); assert.equal(after('3(x + 2) = 18', ['open']), '3x + 6 = 18'); assert.equal(after('−x = 5', ['*', -1]), 'x = −5');
  assert.match(after('3x + 5 = 17', ['/', 3]), /5 loose weights/); assert.match(after('3x = 12', ['/', 2]), /3 boxes/); assert.equal(after('x = 6', ['/', 3], true), 'x/3 = 2'); assert.match(after('3x = 12', ['-', 0]), /isn’t 0/);
});
test('any legal move keeps the answer the same', () => {
  const r = R.random('moves'), n = (a, b) => a + Math.floor(r() * (b - a + 1)); let done = 0;
  for (let i = 0; i < 4000; i++) { const p = R.puzzles(n(1, 6), n(1, 20))[n(0, 5)], m = [['+', n(1, 9)], ['-', n(1, 9)], ['-', n(1, 4), 'x'], ['*', n(-3, 4)], ['/', n(-4, 5)], ['open']][n(0, 5)], e = R.apply(p.eq, m).eq; if (e) { done++; assert.equal(R.root(e), p.x, `${R.text(p.eq)} ${m}`); } }
  assert.ok(done > 1500);
});
test('every puzzle can be freed in its number of moves, and its box holds a whole number', () => sets(set => {
  for (let l = 1; l <= 6; l++) { const ps = R.puzzles(l, set); assert.equal(ps.length, 6); for (const p of ps) {
    const s = R.solution(p.eq); assert.equal(s.length, p.par); assert.ok(Number.isInteger(p.x)); assert.ok(R.solved(s[p.par - 1].eq)); assert.equal(R.value(p.eq.l, p.x), R.value(p.eq.r, p.x));
    if (l < 3) assert.ok(p.x > 0 && p.eq.l.b >= 0 && p.eq.r.b >= 0); if (l < 5) assert.ok(!p.eq.l.n || !p.eq.r.n); } }
}));
// The one known shortcut: 3(x + 3) + 2 = 32, take 11 so the bags' 9 is cancelled, then share. The page praises it.
test('no other shortcut beats the target', () => { // try every amount, not only the sensible ones
  const all = []; for (let a = 1; a <= 30; a++) all.push(['+', a], ['-', a]); for (let a = 1; a <= 12; a++) all.push(['+', a, 'x'], ['-', a, 'x'], ['*', a], ['/', a], ['*', -a], ['/', -a]); all.push(['open']);
  const reach = (e, n) => R.solved(e) || (n > 0 && all.some(m => { const r = R.apply(e, m); return r.eq && reach(r.eq, n - 1); }));
  for (let l = 1; l <= 6; l++) for (const set of [1, 2, 3]) for (const p of R.puzzles(l, set)) { const mixed = [p.eq.l, p.eq.r].some(s => s.k && s.b); assert.ok(!reach(p.eq, p.par - (mixed ? 2 : 1)), R.text(p.eq)); }
  assert.equal(after('3(x + 3) + 2 = 32', ['-', 11]), '3(x + 3) − 9 = 21'); assert.equal(after('3(x + 3) - 9 = 21', ['/', 3]), 'x = 7');
});
test('find the break: the marked line is the first one that is wrong', () => { const kinds = {}; sets(set => {
  for (let l = 1; l <= 3; l++) { const ps = R.spot(l, set); assert.equal(ps.length, 6); assert.equal(ps.filter(p => !p.broken).length, 1);
    for (const p of ps) { const L = p.lines, last = L[L.length - 1].eq; assert.ok(R.solved(last)); assert.ok(L.length <= 6);
      L.forEach((s, i) => { if (!i) return; const right = R.apply(L[i - 1].eq, s.m).eq; if (i === p.broken) { assert.ok(!right || !R.same(right, s.eq)); assert.ok(R.same(right, p.fixed)); assert.notEqual(R.value(s.eq.l, p.x), R.value(s.eq.r, p.x)); } else assert.ok(R.same(right, s.eq)); });
      if (!p.broken) { assert.equal(R.root(last), p.x); continue; }
      kinds[p.kind] = (kinds[p.kind] || 0) + 1; assert.notEqual(R.root(last), p.x); assert.equal(new Set(p.choices).size, 3);
      const fits = R.slips(p.prev, L[p.broken].m).filter(s => s.eq && R.same(s.eq, L[p.broken].eq)).map(s => s.say); assert.deepEqual(p.choices.filter(c => fits.includes(c)), [p.choices[p.answer]]); } }
  }); console.log(kinds); for (const k of ['one', 'opp', 'part', 'bag']) assert.ok(kinds[k] > 10, k); });
test('sets repeat, and stars drop for extra moves and hints', () => {
  assert.deepEqual(R.puzzles(5, 7), R.puzzles(5, 7)); assert.notDeepEqual(R.puzzles(5, 7), R.puzzles(5, 8));
  assert.equal(R.stars({}), 3); assert.equal(R.stars({ extra: 1 }), 2); assert.equal(R.stars({ hints: 4 }), 1); assert.equal(R.stars({ shown: true }), 1);
});
test('odd equations are recognised', () => { assert.equal(R.root(eq('2x + 1 = 2x + 1')), null); assert.equal(R.distance(eq('3x = 10')), null); assert.equal(R.distance(eq('−x + 3 = 1')), 2); });
