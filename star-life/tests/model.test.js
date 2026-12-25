// node star-life/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('more massive stars live shorter lives', () => { const k = Object.keys(M.STARS); for (let i = 1; i < k.length; i++) { assert(M.STARS[k[i]].mass > M.STARS[k[i - 1]].mass); assert(M.STARS[k[i]].years < M.STARS[k[i - 1]].years); } });
test('only stars above about 8 Suns explode', () => Object.keys(M.STARS).forEach(k => assert.strictEqual(M.explodes(k), M.STARS[k].mass > 8)));
test('every life has five named stages and ends with what is left', () => Object.values(M.STARS).forEach(s => { assert.strictEqual(s.stages.length, 5); s.stages.forEach(q => assert(M.STAGES[q])); assert.strictEqual(s.stages[4], s.end); }));
test('the "if the Sun lived for 80 years" table is right', () => { assert.strictEqual(Math.round(M.humanDays('sun') / 365.25), 80); assert(Math.abs(M.humanDays('big') - 29) < 1); assert(M.humanDays('huge') > 7 && M.humanDays('huge') < 14); });
test('both stories use the photo, and share only the nebula', () => { M.STORY.flat().forEach(k => assert(M.PHOTO.includes(k))); assert.deepStrictEqual(M.STORY[0].filter(k => M.STORY[1].includes(k)), ['cloud']); assert.strictEqual(new Set(M.STORY.flat()).size, M.PHOTO.length); assert.strictEqual(M.PHOTO.length - M.STORY[0].length, 4); });
test('less light escapes closer in, half at 1.5, and none from inside', () => {
  const got = Object.values(M.SPOTS).map(s => M.torch(s.r).filter(r => r.escapes).length);
  for (let i = 1; i < got.length; i++) assert(got[i] < got[i - 1], got.join()); assert.strictEqual(got[2], 12); assert(got[3] > 0); assert.strictEqual(got[4], 0); console.log('   rays that escape:', got.join(', '));
});
test('rays match the known escape cone', () => [1.2, 2, 3, 6].forEach(r => { // sin(a) = (3 sqrt 3 / 2) sqrt(1 - 1/r) / r
  const s = Math.asin(Math.min(1, 1.5 * Math.sqrt(3) * Math.sqrt(1 - 1 / r) / r)), edge = r > 1.5 ? Math.PI - s : s; assert(M.ray(r, edge - 0.03).escapes, `${r} out`); assert(!M.ray(r, edge + 0.03).escapes, `${r} in`); }));
test('a black hole with the mass of the Sun is about 6 km wide', () => assert(Math.abs(M.horizonWidth(1) - M.WIDTH.hole) < 0.2));
console.log(`${n} tests passed`);
