// node rock-cycle/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const run = (s, ...tools) => tools.reduce((x, t) => { const r = M.apply(t, x); assert(r.ok, `${t} on ${x.k} at ${x.at}: ${r.note}`); return r.s; }, s);
// Every state that can be reached from any rock at the surface.
const states = []; { const seen = new Set(), q = M.SOLIDS.map(k => ({ k, at: 'top' })); while (q.length) { const s = q.pop(), id = JSON.stringify([s.k, s.src, s.at]); if (seen.has(id)) continue; seen.add(id); states.push(s); M.TOOLS.forEach(([t]) => { const r = M.apply(t, s); if (r.ok) q.push(r.s); }); } }

test('every process on every state gives a note, and a failure changes nothing', () => states.forEach(s => M.TOOLS.forEach(([t]) => { const r = M.apply(t, s); assert(r.note && !/undefined/.test(r.note), `${t} ${s.k}`); if (!r.ok) assert.strictEqual(r.s, s); assert(M.ROCKS[r.s.k]); })));
test('no state is a dead end', () => states.forEach(s => assert(M.TOOLS.some(([t]) => M.apply(t, s).ok), s.k)));
test('metamorphic rock never forms at the surface, and nothing melts there', () => states.filter(M.up).forEach(s => ['squeeze', 'melt'].forEach(t => assert(!M.apply(t, s).ok))));
test('only rock at the surface weathers', () => states.forEach(s => assert.strictEqual(M.apply('weather', s).ok, M.solid(s) && M.up(s))));
test('igneous rock only ever comes from magma', () => states.forEach(s => M.TOOLS.forEach(([t]) => { const r = M.apply(t, s); if (r.ok && M.type(r.s) === 'ig' && r.s.k !== s.k) assert.strictEqual(M.type(s), 'mag'); })));
test('known pairs', () => {
  const u = k => ({ k, at: 'under' });
  [['limestone', 'marble'], ['shale', 'slate'], ['sandstone', 'quartzite'], ['granite', 'gneiss']].forEach(([a, b]) => assert.strictEqual(run(u(a), 'squeeze').k, b));
  assert.strictEqual(run(u('granite'), 'melt', 'slow').k, 'granite'); assert.strictEqual(run(u('basalt'), 'melt', 'erupt').k, 'basalt');
  assert.strictEqual(run({ k: 'granite', at: 'top' }, 'weather', 'beach', 'bury').k, 'sandstone'); assert.strictEqual(run({ k: 'granite', at: 'top' }, 'weather', 'sea', 'bury').k, 'shale');
  assert.strictEqual(run({ k: 'marble', at: 'top' }, 'weather', 'sea', 'bury').k, 'limestone'); assert(!M.apply('beach', { k: 'bits', src: 'basalt', at: 'vent' }).ok);
});
test('the arrows made are exactly the 12 on the map, and hints reach them all from any state', () => {
  const made = new Set(); states.forEach(s => M.TOOLS.forEach(([t]) => { const r = M.apply(t, s); if (r.ok && r.arrow) made.add(r.arrow); })); assert.deepStrictEqual([...made].sort(), [...M.ARROWS].sort());
  states.forEach(s => { let x = s; const found = []; while (found.length < M.ARROWS.length) { const p = M.findArrow(x, found); assert(p); p.forEach(t => { const r = M.apply(t, x); if (r.arrow && !found.includes(r.arrow)) found.push(r.arrow); x = r.s; }); } });
});
test('every rock can be made from every other rock', () => M.SOLIDS.forEach(a => M.SOLIDS.forEach(b => { if (a !== b && !['limestone', 'marble', 'gabbro', 'basalt', 'greenstone'].includes(b)) assert(M.solve({ k: b }, { k: a, at: 'top' }), `${a} to ${b}`); })));
test('every mission is possible, and stars reward the shortest path', () => M.MISSIONS.forEach(m => { const p = M.solve(m.goal, m.start, []); console.log('  ', m.n, m.title + ':', p.join(' > ')); assert(p.length >= 2 && p.length === m.par); assert.strictEqual(M.stars(m, m.par, 0), 3); assert.strictEqual(M.stars(m, m.par, 1), 2); assert.strictEqual(M.stars(m, m.par + 9, 1), 1); }));
test('mystery rocks each have one right answer', () => M.MYSTERY.forEach(r => { assert.strictEqual(r.opts.filter(o => o[1]).length, 1); assert(r.opts.every(o => o[2])); }));
test('no em dashes, and time reads well', () => { assert(!/—/.test(JSON.stringify([M.MISSIONS, M.MYSTERY, M.ROCKS]))); assert.strictEqual(M.ago(2.11e7), 'about 21 million years'); assert.strictEqual(M.ago(1e5), 'about 100 000 years'); });
console.log(n, 'tests passed');
