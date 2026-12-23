const assert = require('assert');
const M = require('../model.js');
const { STEPS, CASES } = require('../cases.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const changes = (p, gens) => SEEDS.map(s => M.change(M.run(p, gens, M.seeded(s))));

test('birds on dark rock make the population darker, and on sand paler', () => {
  assert(changes({}, 15).every(c => c > 0.2));
  assert(changes({ habitat: 'sand' }, 15).every(c => c < -0.2));
});
test('with no birds there is no steady direction', () => {
  const c = changes({ birds: 'none' }, 15), mean = c.reduce((a, b) => a + b, 0) / c.length;
  assert(Math.abs(mean) < 0.04); assert(c.filter(v => Math.abs(v) < 0.18).length > 55);
});
test('no variation means no change, until mutations supply some', () => {
  assert(changes({ start: 'same' }, 15).every(c => c === 0));
  assert(changes({ start: 'same', mutate: true }, 40).every(c => c > 0.3));
});
test('a dark population on new sand gets paler', () => assert(changes({ start: 'dark', habitat: 'sand' }, 15).every(c => c < -0.2)));
test('population size stays the same, and no beetle ever changes shade', () => {
  const s = M.create({}, M.seeded(3)), before = s.beetles.map(M.shade), kept = [...s.beetles];
  M.step(s); assert.strictEqual(s.beetles.length, s.p.size); assert.deepStrictEqual(kept.map(M.shade), before);
});
test('birds catch the number asked for, with no repeats', () => {
  const s = M.create({}, M.seeded(4)), e = M.hunt(s.beetles, 0.9, 40, s.rng);
  assert.strictEqual(new Set(e.map(b => b.id)).size, 40); assert(M.average(e) < M.average(s.beetles));
});
const islands = (p, seed) => { const s = M.createIslands(p, M.seeded(seed)); let widest = 0; while (!M.islandsDone(s)) { M.stepIslands(s); widest = Math.max(widest, M.gap(s)); } return { s, widest }; };
test('only a long time apart gives two species', () => SEEDS.slice(0, 20).forEach(i => {
  assert(!M.twoSpecies(islands({ plan: 'never' }, i).s));
  const short = islands({ plan: 'short' }, i); assert(!M.twoSpecies(short.s) && short.widest > 0.4 && M.gap(short.s) < 0.35);
  const long = islands({ plan: 'long' }, i).s; assert(M.twoSpecies(long) && M.gap(long) > 0.5);
}));
test('long isolation on the same ground: two species that still look alike', () => SEEDS.slice(0, 20).forEach(i => {
  const s = islands({ plan: 'long', east: 'sand' }, i).s; assert(M.twoSpecies(s) && M.gap(s) < 0.2);
}));
test('every real case has five steps with one valid answer, and answers are spread out', () => {
  const tally = [0, 0, 0];
  CASES.forEach(c => { assert.strictEqual(c.steps.length, STEPS.length); c.steps.forEach(q => { assert.strictEqual(q.options.length, 3); assert(q.options[q.right] && q.hint); tally[q.right]++; }); });
  assert(Math.max(...tally) <= 9, String(tally));
});
console.log(n, 'tests passed');
