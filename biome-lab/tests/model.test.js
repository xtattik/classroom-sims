// Run with: node biome-lab/tests/model.test.js
const assert = require('assert'), M = require('../model.js'), C = require('../cases.js');
let n = 0; const test = (name, f) => { f(); n++; console.log('ok', name); };

test('the 12 boxes grow the biomes on the Stage 4 page', () => {
  const row = t => M.RAINS.map(r => M.box(t, r.k).biome);
  assert.deepEqual(row('hot'), ['desert', 'savanna', 'tropical']); assert.deepEqual(row('mild'), ['grassland', 'forest', 'wetforest']);
  assert.deepEqual(row('cold'), ['taiga', 'taiga', 'taiga']); assert.deepEqual(row('freezing'), ['tundra', 'tundra', 'tundra']);
});
test('every plant wins somewhere and loses somewhere', () => {
  M.PLANTS.forEach(p => { const all = M.TEMPS.flatMap(t => M.RAINS.map(r => M.box(t.k, r.k).res[p.k])); assert(all.includes('lives'), p.k); assert(all.some(x => x !== 'lives'), p.k); });
});
test('nothing grows in inland Antarctica', () => { assert.equal(M.biomeOf({}), 'ice'); });
test('real climates give the plants that really grow there', () => {
  const want = { alice: 'desert', katoomba: 'forest', cooma: 'grassland', queenstown: 'wetforest', thredbo: 'tundra', fairbanks: 'taiga', cairns: 'tropical', darwin: 'savanna' };
  Object.entries(want).forEach(([k, b]) => assert.equal(M.climateOf(M.PLACES[k]).biome, b, k));
  M.GRAPHS.forEach(g => assert(g.options.includes(want[g.id]), g.id));
});
test('Darwin’s long dry season is what keeps tall forest out', () => {
  const d = M.PLACES.darwin; assert.equal(M.climateOf(d).res.gum, 'season'); assert.equal(M.biomeOf(M.grow('hot', M.total(d), 58.93 * d.avg, 0)), 'forest'); assert.equal(M.dryMonths(M.PLACES.cairns), 0); assert.equal(M.dryMonths(d), 4);
});
test('yearly totals match the Bureau of Meteorology to within 1%', () => {
  Object.entries({ alice: 283.4, katoomba: 1413.8, cooma: 534.8, queenstown: 2404.7, cairns: 2019.1, darwin: 1732.4, fairbanks: 296 }).forEach(([k, v]) => assert(Math.abs(M.total(M.PLACES[k]) / v - 1) < 0.013, k + ' ' + M.total(M.PLACES[k])));
});
test('staying in one spot all day fails, except for the hibernating possum', () => {
  Object.entries(M.HABITATS).forEach(([id, a]) => Object.keys(a.spots).forEach(s => { const r = M.day(id, Array(6).fill(s)); assert.equal(r.ok, id === 'possum' && s === 'rocks', `${id} ${s} ${r.issue}`); }));
});
test('each animal has a sensible day that works', () => {
  assert(M.day('mouse', ['open', 'open', 'burrow', 'burrow', 'burrow', 'open']).ok); assert(M.day('koala', ['leaves', 'leaves', 'leaves', 'trunk', 'trunk', 'leaves']).ok);
  assert.equal(M.day('mouse', ['open', 'open', 'open', 'burrow', 'burrow', 'open']).issue, 'hot'); assert.equal(M.day('mouse', Array(6).fill('burrow')).issue, 'hungry'); assert.equal(M.day('koala', Array(6).fill('leaves')).issue, 'thirsty');
});
test('higher rocks spend longer out of the water', () => { const h = M.SPOTS.map(s => s.out); console.log('   hours out:', h.join(', ')); for (let i = 1; i < 4; i++) assert(h[i] < h[i - 1]); assert(h[0] < 24 && h[3] > 0); });
test('three hoops keep the pattern', () => {
  for (let k = 0; k < 200; k++) { const a = M.SPOTS.map((_, i) => M.average([0, 1, 2].map(() => M.hoop(i, Math.random)))); assert(a[0].periwinkle > a[1].periwinkle && a[1].barnacle > a[2].barnacle && a[2].worm > a[3].worm && a[3].cunjevoi > a[2].cunjevoi); }
});
test('every question has one right answer that exists, and they are spread out', () => {
  const spread = [0, 0, 0, 0];
  C.SWAPS.forEach(s => { assert(s.predict[s.right]); assert(s.fixes[s.fix]); spread[s.right]++; s.predict.forEach((o, i) => i === s.right || assert(o[1], s.title)); s.fixes.forEach((o, i) => i === s.fix || assert(o[1], s.title)); });
  assert(Math.max(...spread) <= 3);
  C.MYSTERY.forEach(m => { assert(C.HOMES[m.home]); assert(m.places.includes(m.home)); m.places.forEach(p => p === m.home || assert(m.no[p], m.name + p)); assert(m.features.length >= 3); m.features.forEach(f => assert(f.options[f.right] && f.hint)); });
});
console.log(n + ' tests passed');
