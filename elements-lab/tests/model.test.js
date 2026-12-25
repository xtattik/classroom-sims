// node elements-lab/tests/model.test.js
const assert = require('assert'), M = require('../model.js');
let n = 0; const test = (name, fn) => { fn(); n++; console.log('ok', name); };
let s = 5; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;

test('every picture’s answer agrees with its own atoms', () => M.LEVELS.forEach((l, i) => ['element', 'compound', 'mixture'].forEach(a => l[a].forEach(pic => assert.strictEqual(M.classify(M.particles(pic, rand)), a, `level ${i + 1} ${M.nameOf(pic)}`)))));
test('each set has two of every answer', () => { for (let k = 0; k < 200; k++) for (let l = 0; l < 4; l++) { const c = {}; M.set(l, rand).forEach(p => { c[p.answer] = (c[p.answer] || 0) + 1; }); assert.deepStrictEqual([c.element, c.compound, c.mixture], [2, 2, 2]); } });
test('alloys are mixtures, repeating patterns are compounds', () => { assert.strictEqual(M.classify(M.block('bronze', 9, 6, rand)), 'mixture'); assert.strictEqual(M.classify(M.block('FeS', 8, 5)), 'compound'); assert.strictEqual(M.signature(M.block('NaCl', 8, 5)[0]), 'ClNa'); });
const draw = (...ps) => { const atoms = [], joins = []; ps.forEach(p => { const b = atoms.length; [...p].forEach((e, i) => { atoms.push([e, 0, 0]); if (i) joins.push([b, b + i]); }); }); return [atoms, joins]; };
test('drawings are marked on their atoms and joins', () => {
  const yes = { el: ['OO', 'OO'], co: ['OHH', 'OHH'], ee: ['OO', 'NN', 'O'], ec: ['OO', 'OHH'], cc: ['OHH', 'COO'] };
  M.TASKS.forEach(t => Object.entries(yes).forEach(([k, d]) => assert.strictEqual(M.mark(t.key, ...draw(...d)).ok, t.key === k, `${t.key} with ${k}`)));
  assert(!M.mark('el', ...draw('O', 'O')).ok); assert(!M.mark('co', ...draw('OHH')).ok, 'one particle is not enough'); assert(!M.mark('co', ...draw('OHH', 'OH')).ok, 'two recipes');
  assert(M.mark('co', ...draw('OHH', 'OHH')).real); assert(M.mark('co', ...draw('COO', 'COO')).real); assert(!M.mark('co', ...draw('OCCN', 'OCCN')).real); assert(/an element and a compound/.test(M.mark('cc', ...draw('OO', 'OHH')).why));
});
test('exactly one model fits each iron and sulfur sample', () => {
  const all = [{ atoms: 'iron' }, { atoms: 'sulfur' }]; for (const order of ['patches', 'even']) for (const join of ['no', 'yes']) all.push({ atoms: 'both', order, join });
  const fit = M.SAMPLES.map(k => all.filter(c => M.judge(k, c).ok)); assert(fit.every(f => f.length === 1)); assert.deepStrictEqual(fit[2][0], { atoms: 'both', order: 'patches', join: 'no' }); assert.deepStrictEqual(fit[3][0], { atoms: 'both', order: 'even', join: 'yes' });
});
test('burning hydrogen keeps every atom', () => { for (let h = 0; h <= 12; h++) for (let o = 0; o <= 6; o++) { const r = M.burn(h, o); assert.strictEqual(2 * h, 2 * r.water + 2 * r.h); assert.strictEqual(2 * o, r.water + 2 * r.o); assert(r.h < 2 || r.o === 0); } });
test('the evidence never rules out the right answer, and the budget is enough', () => {
  const T = Object.keys(M.MT); M.MYSTERY.forEach(m => { let best = 'open'; for (let b = 0; b < 32; b++) { const pick = T.filter((_, i) => b >> i & 1), e = M.evidence(m, pick); assert(e.left.includes(m.answer), m.key + pick); if (e.best) assert.strictEqual(e.best, m.answer); if (pick.length <= M.BUDGET && e.level !== 'open' && best !== 'sure') best = e.level; } assert.strictEqual(best, m.answer === 'element' ? 'likely' : 'sure', m.key); });
});
console.log(`${n} tests pass`);
