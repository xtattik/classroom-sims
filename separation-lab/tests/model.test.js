// node separation-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const { jar, apply, has } = M, near = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);
const mixtures = [...M.MISSIONS.map(m => m.start), ...Object.values(M.TRY).flat(), ...M.PICK.map(p => p.parts), jar('iron', 'sand', 'salt', 'water'), jar('oil', 'salt', 'water', 'clay')];
const run = (start, ...tools) => M.runPlan(start, tools).jars;

test('mass is conserved, except for water that evaporates', () => mixtures.forEach(p => Object.keys(M.TOOLS).forEach(t => {
  const out = apply(t, p).out.reduce((s, o) => s + M.total(o.parts), 0), added = t === 'water' && !has(p, 'water') ? 100 : 0;
  const gone = t === 'evaporate' && !has(p, 'ethanol') ? (p.water || 0) + (p.plasma || 0) : 0; near(out, M.total(p) + added - gone);
})));
test('every result has a note, and techniques that do nothing leave the jar alone', () => mixtures.forEach(p => Object.keys(M.TOOLS).forEach(t => { const r = apply(t, p); assert(r.note.length > 10); assert(!/undefined|NaN/.test(r.note + r.out.map(o => M.describe(o.parts)))); if (r.status === 'none') assert.strictEqual(r.out[0].parts, p); })));
test('a filter catches sand but not dissolved salt', () => { const [a, b] = apply('filter', jar('sand', 'salt', 'water')).out; assert.deepStrictEqual(M.keys(a.parts), ['sand']); assert.deepStrictEqual(M.keys(b.parts).sort(), ['salt', 'water']); assert.strictEqual(apply('filter', jar('salt', 'water')).fail, 'through'); });
test('things that go wrong: gravel tears paper, solids block the tap, ethanol near a flame, dough', () => {
  assert.strictEqual(apply('filter', jar('gravel', 'water')).fail, 'tear'); assert.strictEqual(apply('funnel', jar('oil', 'water', 'sand')).fail, 'block');
  assert.strictEqual(apply('evaporate', jar('ethanol', 'water')).fail, 'stop'); assert(has(apply('water', jar('rice', 'flour')).out[0].parts, 'dough'));
});
test('every mission can be done perfectly', () => M.MISSIONS.forEach(m => { const s = M.solve(m, [m.start], 7); assert(s, m.title); console.log('  ', m.n, m.title + ':', s.map(x => x.tool).join(' > ')); }));
test('missions get longer from level to level', () => { const avg = l => { const a = M.MISSIONS.filter(m => m.level === l).map(m => M.solve(m, [m.start], 7).length); return a.reduce((x, y) => x + y) / a.length; }; assert(avg(0) < avg(1) && avg(1) < avg(3) && avg(2) < avg(3)); });
test('order matters: the same tools in a worse order lose stars', () => {
  const stars = (i, ...t) => { const m = M.MISSIONS[i - 1]; return M.check(m, run(m.start, ...t)).stars; };
  assert.strictEqual(stars(4, 'magnet', 'water', 'filter', 'evaporate'), 3); assert.strictEqual(stars(4, 'water', 'filter', 'magnet', 'evaporate'), 2);
  assert(stars(3, 'water', 'evaporate', 'filter') < 2); assert(stars(5, 'funnel', 'filter') < 3); assert.strictEqual(stars(1, 'sieve', 'magnet'), 3); assert.strictEqual(stars(1, 'magnet', 'sieve'), 3);
});
test('decanting works, but costs a star when there is salt', () => { const m = M.MISSIONS[2]; let j = apply('water', m.start).out[0].parts; const [liq, sand] = apply('decant', j).out.map(o => o.parts); assert.strictEqual(M.check(m, [apply('evaporate', liq).out[0].parts, apply('evaporate', sand).out[0].parts]).stars, 2); });
test('evaporating loses the water', () => { const g = M.grade('water', jar('salt', 'water'), [apply('evaporate', jar('salt', 'water')).out[0].parts]); assert.strictEqual(g.level, 'no'); assert(/air/.test(g.why)); });
test('ink: filter, then concentrate, then chromatography', () => {
  const p = jar('red', 'blue', 'sand', 'water'); assert.strictEqual(apply('chroma', p).fail, 'smear'); const f = apply('filter', p).out[1].parts; assert.strictEqual(apply('chroma', f).fail, 'faint');
  assert.deepStrictEqual(apply('chroma', apply('evaporate', f).out[0].parts).found, ['red', 'blue']);
});
test('Explore: each technique has a jar that works and a jar that doesn’t', () => Object.entries(M.TRY).forEach(([t, js]) => { const u = js.map(j => M.useful(t, j)); assert(u.includes(true) && u.includes(false), t + u); }));
test('Pick one: only the right technique does the job', () => M.PICK.forEach(q => { assert(q.opts.includes(q.right)); q.opts.forEach(o => { const r = apply(o, q.parts); if (o === q.right) assert(r.status === 'ok', q.job); else assert(r.status !== 'ok' || o === 'evaporate', q.job + o); }); }));
test('Does order matter? plans: the marked answer is the real one', () => M.PLANS.forEach(p => {
  assert.deepStrictEqual([...p.a].sort(), [...p.b].sort()); const s = k => M.check({ want: p.want, start: p.start }, M.runPlan(p.start, p[k]).jars).stars, a = s('a'), b = s('b');
  assert.strictEqual(a === 3 && b === 3 ? 'both' : a === 3 ? 'a' : 'b', p.right, `${p.title} ${a} ${b}`);
}));
test('missions: one right answer to each question', () => M.MISSIONS.forEach(m => { assert(m.why[1][m.why[2]]); assert(m.want.every(k => has(m.start, k))); }));
test('surprise mixtures are always possible', () => { let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 60; i++) { const m = M.surprise(rnd); assert(m && m.best >= 3); } });
console.log(n + ' tests passed');
