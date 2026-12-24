const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const cells = Object.keys(M.CELLS), sets = [['animal'], ['plant'], ['plant', 'animal'], ['fungus'], ['bacterium'], cells];

test('the science table: who has what', () => {
  const who = p => cells.filter(c => M.has(c, p));
  assert.deepStrictEqual(who('membrane'), cells); assert.deepStrictEqual(who('cytoplasm'), cells); assert.deepStrictEqual(who('ribosome'), cells);
  assert.deepStrictEqual(who('nucleus'), ['animal', 'plant', 'fungus']); assert.deepStrictEqual(who('mitochondria'), ['animal', 'plant', 'fungus']);
  assert.deepStrictEqual(who('wall'), ['plant', 'fungus', 'bacterium']); assert.deepStrictEqual(who('chloroplast'), ['plant']); assert.deepStrictEqual(who('dna'), ['bacterium']);
});
test('every part is complete', () => Object.entries(M.PARTS).forEach(([k, p]) => { ['name', 'job', 'like', 'stop', 'look'].forEach(f => assert(p[f], k + f)); assert.strictEqual(p.jobs.length, 2); assert.strictEqual(p.clues.length, 2); }));
test('job and clue questions never give away the name', () => Object.entries(M.PARTS).forEach(([k, p]) => { const words = { membrane: ['membrane'], wall: ['wall'], er: ['endoplasmic', ' ER'], dna: ['loop'] }[k] || [(p.one || p.name.split(' ')[0]).toLowerCase()]; [...p.jobs, ...p.clues].forEach(t => words.forEach(w => assert(!t.toLowerCase().includes(w.toLowerCase()), `${k}: ${t}`))); }));
test('core parts leave out the extra ones', () => { assert(!M.partsOf('animal', false).includes('golgi')); assert(M.partsOf('animal', true).includes('golgi')); });
test('builds: every needed part belongs, every other tray piece bounces with a reason', () => M.BUILDS.forEach(b => {
  const tray = b.ext ? M.TRAY.ext : M.TRAY.core; b.need.forEach(p => { assert(tray.includes(p)); assert(M.has(b.cell, M.drawnAs(p))); });
  tray.filter(p => !b.need.includes(p)).forEach(p => { const r = M.tryPart(b, ['membrane'], p); assert(!r.ok && r.why && r.why.length > 15, `${b.cell} ${p}`); });
  assert.deepStrictEqual(Object.keys(b.no).sort(), tray.filter(p => !b.need.includes(p)).sort());
}));
test('builds: a membrane must come before the contents', () => { const b = M.BUILDS[0]; assert(M.tryPart(b, [], 'nucleus').early); assert(M.tryPart(b, [], 'membrane').ok); assert(M.tryPart(b, ['membrane'], 'nucleus').ok); assert(!M.tryPart(b, ['membrane'], 'membrane').ok); });
test('builds can be finished', () => M.BUILDS.forEach(b => { const placed = []; ['membrane', ...b.need.filter(p => p !== 'membrane')].forEach(p => { assert(M.tryPart(b, placed, p).ok); placed.push(p); }); assert(M.builtAll(b, placed)); }));
test('mystery cells: one best piece of evidence, and a reply for each other choice', () => M.MYSTERY.forEach(m => { assert(m.opts.includes(m.cell)); assert.strictEqual(m.ev.filter(e => e[1]).length, 1); m.ev.filter(e => !e[1]).forEach(e => assert(e[2])); }));
test('specialised cells: each is the answer once, with one right reason', () => { assert.deepStrictEqual(M.JOBS.filter(j => j.cell).map(j => j.cell).sort(), Object.keys(M.SPECIAL).sort()); M.JOBS.forEach(j => { assert.strictEqual(j.why.filter(w => w[1]).length, 1); j.why.filter(w => !w[1]).forEach(w => assert(w[2])); }); });
test('quizzes: 10 fair questions for every level and mix of cells', () => { const r = rng(4); [1, 2, 3, 4].forEach(level => sets.forEach(set => [false, true].forEach(extra => { for (let k = 0; k < 60; k++) {
  const list = M.makeQuiz(level, set, extra, r), all = new Set(set.flatMap(c => M.partsOf(c, extra))); assert.strictEqual(list.length, M.COUNT);
  list.forEach((q, i) => { assert(set.includes(q.cell)); assert(M.partsOf(q.cell, extra).includes(q.part)); assert(q.text && !q.text.includes('undefined')); if (i) assert.notStrictEqual(q.part, list[i - 1].part);
    if (q.type === 'name') { assert.strictEqual(q.choices.length, 4); assert.strictEqual(new Set(q.choices).size, 4); assert(q.choices.includes(q.part)); }
    if (level === 4) { if (/plant|tree|leaf/i.test(q.text)) assert.strictEqual(q.cell, 'plant'); if (/muscle|gland|blood/i.test(q.text)) assert.strictEqual(q.cell, 'animal'); } });
  if (all.size <= 10) assert.strictEqual(new Set(list.map(q => q.part)).size, all.size);
} }))); });
test('scoring: accuracy counts for more than speed', () => {
  assert.strictEqual(M.points(1, 1, 0, true), 150); assert.strictEqual(M.points(1, 1, 60, true), 100); assert.strictEqual(M.points(1, 2, 0, true), 50); assert.strictEqual(M.points(1, 0, 0, true), 0); assert.strictEqual(M.points(3, 1, 0, false), 100);
  [1, 2, 3, 4].forEach(l => { assert(M.points(l, 1, 999, true) > M.points(l, 2, 0, true)); let last = 51; for (let s = 0; s < 40; s++) { const b = M.speedBonus(l, s); assert(b <= last && b >= 0); last = b; } });
  assert.strictEqual(M.maxScore(true), 1500); assert.strictEqual(M.maxScore(false), 1000);
});
test('best scores are kept apart for each mix of settings, whatever order the cells were picked in', () => { const k = o => M.scoreKey({ level: 1, cells: ['plant', 'animal'], extra: false, clock: true, ...o }); assert.strictEqual(k(), k({ cells: ['animal', 'plant'] })); assert.strictEqual(new Set([k(), k({ level: 2 }), k({ extra: true }), k({ clock: false }), k({ cells: ['plant'] })]).size, 5); });
console.log(`${n} tests passed`);
