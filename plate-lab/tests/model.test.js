// node plate-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js'), D = require('../data.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, e) => assert(Math.abs(a - b) <= (e || 1e-6), `${a} is not ${b}`), Ps = [0, 0.1, 0.2, 0.35, 0.5, 0.75, 1], pairOf = { ridge: 'oo', arc: 'oo', trench: 'oc' };

test('1 cm per year is 10 km per million years', () => { near(M.km(1, 1), 10); near(M.km(2.5, 1), 25); });
test('every combination has a result, except pulling apart with mixed crust', () => { assert.strictEqual(M.cells().length, 8); assert.strictEqual(M.outcome('apart', 'oc'), null); M.cells().forEach(([m, p]) => assert(M.SCENES[M.outcome(m, p)])); });
test('volcanoes only where a gap opens or a plate sinks', () => Object.entries(M.SCENES).forEach(([k, s]) => assert.strictEqual(s.magma === 'Yes', s.form === 'gap' || s.form === 'sink', k)));
test('heights are real numbers at every time', () => Object.keys(M.SCENES).forEach(k => Ps.forEach(p => { for (let x = 0; x <= M.W; x += 12) for (const z of [0, 0.5, 1]) assert(Math.abs(M.height(k, p, x, z, pairOf[k] || 'cc')) < 200, k); })));
test('the ridge is higher than the old sea floor, and still under water', () => { assert(M.base('ridge', 1, M.C + 15) > M.base('ridge', 1, 20) + 15); assert(M.base('ridge', 1, M.C + 15) < 0); });
test('a rift starts as land, then the sea comes in', () => { assert(M.base('rift', 0, M.C) > 0); assert(M.base('rift', 1, M.C) < 0); assert(M.base('rift', 1, 30) > 0); });
test('the trench is the lowest part of the sea floor', () => ['trench', 'arc'].forEach(k => { const h = []; for (let x = 0; x <= M.W; x += 4) h.push([M.base(k, 1, x), x]); const low = h.sort((a, b) => a[0] - b[0])[0]; near(low[1], M.TRENCH, 12); }));
test('volcanic islands start under the sea and end above it', () => { const top = p => { const v = M.vents('arc', p)[1]; return M.height('arc', p, v.x, v.z, 'oo'); }; assert(top(0) < 0, top(0)); assert(top(1) > 25, top(1)); });
test('the crash turns sea floor into the highest place', () => { assert(M.base('mountain', 0, M.C) < 0); const h = []; for (let x = 0; x <= M.W; x += 4) h.push(M.base('mountain', 1, x)); near(Math.max(...h), M.base('mountain', 1, M.C), 1); assert(M.base('mountain', 1, M.C) > M.base('trench', 1, M.ARC)); assert(M.crust('mountain', 1, M.C) > 2 * M.crust('mountain', 0, 30)); });
test('the plate slides down as far as it has moved', () => near(M.slabTip('trench', 1) - M.slabTip('trench', 0), M.moved('trench', 1)));
test('earthquake depths: deep only where a plate sinks', () => { const max = k => Math.max(...M.pattern(k, 90).map(q => q[1])); assert(max('sink') > 500 && max('sink') <= 700); assert(max('ridge') < 30 && max('slide') < 30 && max('rift') < 30 && max('mountain') <= 70); });
test('each mystery place matches its scene, and its clues are different', () => M.PLACES.forEach(p => { assert(M.ANSWERS.some(a => a[0] === p.answer)); if (p.scene) { const f = M.SCENES[p.scene].form; assert.strictEqual({ gap: 'apart', sink: 'sink', crumple: 'crumple', grind: 'past' }[f], p.answer); assert.strictEqual(p.volc.length > 0, M.SCENES[p.scene].magma === 'Yes'); } else assert.strictEqual(p.answer, 'none'); }));
test('stars: two clues and right first time gets 3', () => { assert.strictEqual(M.stars(1, 0), 3); assert.strictEqual(M.stars(2, 0), 3); assert.strictEqual(M.stars(3, 0), 2); assert.strictEqual(M.stars(4, 3), 1); });
test('sums are right', () => { for (let i = 0; i < 40; i++) { const [a, b, f, t] = M.SUMS.map(q => q(Math.random)); near(a.answer, 7 * a.time); near(b.answer, 0.025 * b.time); near(f.answer, 0.03 * f.time); near(t.answer * 25, t.speed * t.time); } });
test('map data: most strong earthquakes are near a plate edge', () => {
  const pts = []; Object.values(D.boundaries).flat().forEach(l => { for (let i = 0; i < l.length - 2; i += 2) { const k = Math.ceil(Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1])) || 1; for (let j = 0; j <= k; j++) pts.push([l[i] + (l[i + 2] - l[i]) * j / k, l[i + 1] + (l[i + 3] - l[i + 1]) * j / k]); } });
  let hit = 0, all = 0; for (let i = 0; i < D.quakes.length; i += 2) { all++; const c = Math.cos(D.quakes[i + 1] * Math.PI / 180); if (pts.some(b => Math.hypot((b[0] - D.quakes[i]) * c, b[1] - D.quakes[i + 1]) < 4)) hit++; } assert(hit / all > 0.9, hit / all);
});
console.log(`${n} tests passed`);
