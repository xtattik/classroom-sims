const M = require('../model.js'), assert = require('assert');
let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const all = (a, b, c) => Object.keys(a).flatMap(cover => Object.keys(b).flatMap(rain => Object.keys(c).map(day => ({ cover, rain, day }))));

test('every process can be reached and every move leads somewhere', () => {
  const moves = Object.values(M.PLACES).flatMap(p => p.moves);
  moves.forEach(m => assert(M.PLACES[m[2]]));
  Object.keys(M.PROCESSES).forEach(k => assert(moves.some(m => m[1] === k), k));
});
test('100 drops always add to 100', () => all(M.COVERS, M.RAINS, M.DAYS).forEach(o => {
  const s = Object.values(M.split(o)); assert.strictEqual(s.reduce((a, b) => a + b), 100); assert(s.every(v => v >= 0));
}));
test('cities shed more water and bush soaks more', () => all(M.COVERS, M.RAINS, M.DAYS).forEach(o => {
  const city = M.split(Object.assign({}, o, { cover: 'city' })), bush = M.split(Object.assign({}, o, { cover: 'bush' }));
  assert(city.runoff > bush.runoff && bush.ground > city.ground);
}));
test('every rain challenge can be met', () => M.CHALLENGES.forEach(c => assert(all(M.COVERS, M.RAINS, M.DAYS).some(o => c.met(o, M.split(o))), c.key)));
const plans = Array.from({ length: 16 }, (_, i) => ({ restrict: !!(i & 1), recycle: !!(i & 2), bore: !!(i & 4), desal: !!(i & 8) }));
test('doing nothing, or one cheap measure, runs the town dry', () => ['', 'restrict', 'bore'].forEach(k => assert(!M.works(k ? { [k]: true } : {}), k)));
test('there is more than one plan that works inside the budget', () => {
  const good = plans.filter(M.works); assert(good.length >= 3, good.length);
  console.log('   ', good.map(p => Object.keys(p).filter(k => p[k]).join('+')).join(', '));
});
test('every place has six outcomes and can be reached from another place', () => {
  const places = Object.keys(M.NAMES);
  places.forEach(k => { assert.strictEqual(M.ROLLS[k].length, 6, k); M.ROLLS[k].forEach(r => assert(M.NAMES[r[0]])); assert(places.some(j => j !== k && M.ROLLS[j].some(r => r[0] === k)), k); });
});
test('a roll moves the drop and records each place once', () => {
  let p = M.roll(M.player('a'), 1); assert.strictEqual(p.at, 'ocean'); p = M.roll(p, 1); p = M.roll(p, 1);
  assert.deepStrictEqual(p.seen, ['cloud', 'ocean']); assert.strictEqual(p.log.length, 3);
});
test('winners: first to all, or most places at the turn limit', () => {
  const full = { seen: Object.keys(M.NAMES), log: [] }, some = { seen: ['cloud'], log: [{}] };
  assert.deepStrictEqual(M.winners([some, full], 0), [1]); assert.strictEqual(M.winners([some], 0), null);
  assert.strictEqual(M.winners([some, full], 1), null); assert.deepStrictEqual(M.winners([some, some], 1), [0, 1]);
});
test('a race to all nine places finishes in a lesson', () => {
  let seed = 7; const die = () => 1 + Math.floor((seed = (seed * 48271) % 2147483647) / 2147483647 * 6);
  const turns = Array.from({ length: 3000 }, () => { let p = M.player('a'), t = 0; while (p.seen.length < 9) { p = M.roll(p, die()); t++; } return t; }).sort((a, b) => a - b);
  const seen = limit => { let s = 0; for (let i = 0; i < 3000; i++) { let p = M.player('a'); for (let t = 0; t < limit; t++) p = M.roll(p, die()); s += p.seen.length; } return (s / 3000).toFixed(1); };
  console.log('    turns to see all: median', turns[1500], '9 in 10 within', turns[2700], '| places after 10/15/20:', seen(10), seen(15), seen(20));
  assert(turns[1500] < 45);
});
console.log(n + ' tests passed');
