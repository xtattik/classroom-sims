const assert = require('assert');
const M = require('../model.js');
const { GENES, HOSTS, JOBS } = require('../jobs.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

test('every cutting site reads the same on both strands', () => Object.values(M.ENZYMES).forEach(e => {
  assert.strictEqual([...M.complement(e.site)].reverse().join(''), e.site); assert.strictEqual(e.top + e.bottom, e.site.length);
}));
test('each enzyme treats the human DNA differently', () => {
  assert.deepStrictEqual(['eco', 'bam', 'pst'].map(k => M.sites(M.HUMAN, k).length), [2, 1, 1]);
  assert.deepStrictEqual(['eco', 'bam', 'pst'].map(M.geneAfter), ['free', 'attached', 'broken']);
});
test('the gene starts with ATG, ends with a stop and is in whole codons', () => {
  assert(M.GENE.startsWith('ATG') && M.GENE.endsWith('TAG')); assert.strictEqual(M.GENE.length % 3, 0);
  for (let i = 3; i < M.GENE.length - 3; i += 3) assert(!['TAG', 'TAA', 'TGA'].includes(M.GENE.slice(i, i + 3)));
});
test('cut pieces add up to the whole strand, with four loose bases at each cut', () => ['eco', 'bam', 'pst'].forEach(k => {
  const p = M.digest(M.HUMAN, k);
  assert.strictEqual(p.reduce((s, q) => s + q.b - q.a, 0), M.HUMAN.length); assert.strictEqual(p.reduce((s, q) => s + q.d - q.c, 0), M.HUMAN.length);
  p.slice(1).forEach(q => assert.strictEqual(Math.abs(q.a - q.c), 4));
}));
test('ends match only when the same enzyme is used', () => ['eco', 'bam', 'pst'].forEach(a => ['eco', 'bam', 'pst'].forEach(b => assert.strictEqual(M.endsMatch(a, b), a === b))));
test('only PstI cuts the resistance gene', () => assert.deepStrictEqual(['eco', 'bam', 'pst'].map(M.breaksResistance), [false, false, true]));
test('the right choices make lots of insulin', () => assert.deepStrictEqual(M.outcome({}), { tube: 'gene', plate: 'colonies', tank: 'lots' }));
test('every fault stops good insulin production and looks different from the others', () => {
  const seen = Object.values(M.FAULTS).map(f => M.outcome(f.set));
  assert(seen.every(o => o.tank !== 'lots'));
  assert.strictEqual(new Set(seen.map(o => JSON.stringify(o))).size, seen.length);
});
test('a plasmid cut in its resistance gene gives no colonies', () => assert.strictEqual(M.outcome({ gene: 'pst', plasmid: 'pst' }).plate, 'none'));
test('ordering accepts either cut first, and catches a step that is too early', () => {
  const rest = ['join', 'enter', 'select', 'grow', 'collect'];
  assert.strictEqual(M.firstTooEarly(['gene', 'ring', ...rest]), -1); assert.strictEqual(M.firstTooEarly(['ring', 'gene', ...rest]), -1);
  assert.strictEqual(M.firstTooEarly(['gene', 'join', 'ring', 'enter', 'select', 'grow', 'collect']), 1);
  Object.keys(M.STEPS).forEach(k => assert(!M.STEPS[k].needs.length || M.WHY[k], k));
});
test('one cell becomes about a billion in 10 hours at 37 °C, and does not grow if too cold or hot', () => {
  assert(M.cells(10, 'warm') > 1e9 && M.cells(10, 'warm') < 1.1e9); assert.strictEqual(M.cells(10, 'cold'), 1); assert.strictEqual(M.cells(10, 'hot'), 1);
});
test('every job has a listed gene and host, and one right answer', () => JOBS.forEach(j => { assert(GENES[j.gene] && HOSTS[j.host] && j.ask[j.right], j.name); }));
console.log(n + ' tests passed');
