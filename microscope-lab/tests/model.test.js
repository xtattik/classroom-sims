const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

test('magnification multiplies, and the circle shrinks to match', () => { assert.deepStrictEqual(M.POWERS.map(M.total), [40, 100, 400]); assert.deepStrictEqual(M.POWERS.map(M.field), [4.5, 1.8, 0.45]); });
test('from below, coarse finds the picture with x4 and fine makes it sharp', () => {
  let z = M.BOTTOM, seen = false; for (let i = 0; i < 40 && !seen; i++) { z = M.turn(4, z, 'coarse', 1).z; seen = M.visible(4, z); } assert(seen);
  while (Math.abs(z) > 0.2) z = M.turn(4, z, 'coarse', z > 0 ? -1 : 1).z; assert(!M.sharp(4, z), 'coarse alone must not be quite sharp');
  let k = 0; while (!M.sharp(4, z) && k++ < 40) z = M.turn(4, z, 'fine', z > 0 ? -1 : 1).z; assert(k < 15);
});
test('the picture is hidden at both ends of the stage', () => [M.TOP, M.BOTTOM].forEach(z => assert(!M.visible(4, z))));
test('changing lens leaves it a little blurry, and a few fine clicks fix it', () => { [[4, 10], [10, 40]].forEach(([a, b]) => { let z = M.LENSES[a].focus, k = 0; assert(!M.sharp(b, z)); while (!M.sharp(b, z)) { z = M.turn(b, z, 'fine', z > M.LENSES[b].focus ? -1 : 1).z; assert(++k < 12); } assert(k >= 2); }); });
test('only x40 can hit the slide, and never within two dozen fine clicks', () => {
  [4, 10].forEach(o => { let z = 0; for (let i = 0; i < 20; i++) { const r = M.turn(o, z, 'coarse', 1); z = r.z; assert(!r.crash); } assert.strictEqual(z, M.TOP); });
  let z = 0.03, hit = 0; for (let i = 0; i < 2; i++) { const r = M.turn(40, z, 'coarse', 1); z = r.z; hit += r.crash; } assert.strictEqual(hit, 1);
  z = 0.03; for (let i = 0; i < 24; i++) { const r = M.turn(40, z, 'fine', 1); z = r.z; assert(!r.crash); }
});
test('stronger lenses need more light', () => { assert(M.lightOk(4, 2) && M.lightOk(10, 3) && M.lightOk(40, 5)); assert(!M.lightOk(40, 2) && M.glare(40, 2) < 0); assert(!M.lightOk(4, 5) && M.glare(4, 5) > 0); });
test('cells in a row meet without gaps, and brickAt finds the right one', () => { const r = rng(3); [M.ONION, M.WEED].forEach(K => { for (let i = 0; i < 400; i++) { const x = (r() - 0.5) * 6, y = (r() - 0.5) * 6, b = M.brickAt(K, x, y); assert(x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1); assert.strictEqual(b.x1, M.brick(K, b.r, b.i + 1).x0); assert(b.x1 - b.x0 > K.L * 0.5); } }); });
test('every onion nucleus is inside its own cell, and clicking it finds it', () => { for (let r = -15; r < 15; r++) for (let i = -6; i < 6; i++) { const b = M.brick(M.ONION, r, i), q = M.onionNucleus(r, i); assert(q.x - q.r > b.x0 && q.x + q.r < b.x1 && q.y - q.r > b.y0 && q.y + q.r < b.y1); const at = M.whatIsAt('onion', q.x, q.y, 0, 0); assert(at[0] === 'nucleus' || at[0] === 'bubble'); } });
test('cheek cells: nucleus inside, sizes realistic, some empty space', () => { let cells = 0, gaps = 0; for (let r = -10; r < 10; r++) for (let i = -10; i < 10; i++) { const c = M.cheekCell(r, i); if (!c) { gaps++; continue; } cells++; assert(Math.hypot(c.nx - c.x, c.ny - c.y) + c.nr < c.R * 0.8); assert(c.R * 2 > 0.045 && c.R * 2 < 0.08); } assert(cells > 200 && gaps > 60); });
test('chloroplasts stay inside their cell as they drift', () => { for (let t = 0; t < 200; t += 7) for (let k = 0; k < M.GREENS; k++) { const b = M.brick(M.WEED, 2, 1), p = M.chloroplast(2, 1, k, t); assert(p.x > b.x0 && p.x < b.x1 && p.y > b.y0 && p.y < b.y1); } });
test('pond creatures stay where the slide can reach', () => M.CREATURES.forEach((_, k) => { for (let t = 0; t < 300; t += 3) { const c = M.creature(k, t); assert(Math.abs(c.x) < 2.5 && Math.abs(c.y) < 2.5); if (!M.whatIsAt('pond', c.x, c.y, 0, t).includes('bubble')) assert(M.whatIsAt('pond', c.x, c.y, 0, t).includes('creature')); } }));
test('there is an onion bubble within reach, and a plain cell is not a bubble', () => { const b = M.BUBBLES.onion[0]; assert.deepStrictEqual(M.whatIsAt('onion', b[0], b[1], 0, 0), ['bubble']); assert(!M.whatIsAt('onion', 0, 0, 0, 0).includes('bubble')); });
test('exactly one way to make each slide well', () => Object.keys(M.SAMPLES).forEach(s => { let ok = 0; ['thin', 'thick'].forEach(cut => ['none', 'water', 'iodine'].forEach(drop => ['slow', 'flat', 'none'].forEach(cover => { if (!M.slideProblems(s, { cut, drop, cover }).length) { ok++; assert(cut === 'thin' && drop === M.SAMPLES[s].want && cover === 'slow'); } }))); assert.strictEqual(ok, 1); }));
test('questions: 200 of each have a sensible answer that the working states', () => { const r = rng(9); M.QUESTIONS.forEach(make => { for (let i = 0; i < 200; i++) { const q = make(r); assert(q.answer > 0 && q.ask && q.story && q.tip && q.unit); assert(q.work.includes(String(+q.answer.toFixed(4)))); } }); });
test('rounding to two decimal places is accepted for the cell sizes', () => { const r = rng(2); for (let i = 0; i < 50; i++) { const q = M.QUESTIONS[3](r); assert(Math.abs(+q.answer.toFixed(2) - q.answer) <= q.tol); } });
test('every part has a name and a job that does not give the name away', () => M.PARTS.forEach(p => { p.name.split(' ').filter(w => !['lenses', 'focus'].includes(w)).forEach(w => assert(!p.job.toLowerCase().includes(w), p.name)); }));
console.log(`${n} passed`);
