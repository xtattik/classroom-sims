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
console.log(n + ' tests passed');
