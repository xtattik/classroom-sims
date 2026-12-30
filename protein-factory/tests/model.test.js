const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
test('codon table', () => { for (const [c, a] of Object.entries({ AUG: 'Met', UUU: 'Phe', UGG: 'Trp', UAA: 'STOP', UAG: 'STOP', UGA: 'STOP', GAG: 'Glu', GUG: 'Val', AAG: 'Lys', CCU: 'Pro', AUA: 'Ile', AGA: 'Arg', AGC: 'Ser', GGG: 'Gly', CAU: 'His' })) assert.equal(M.amino(c), a, c); const n = {}; for (const a of 'UCAG') for (const b of 'UCAG') for (const c of 'UCAG') n[M.amino(a + b + c)] = (n[M.amino(a + b + c)] || 0) + 1; assert.equal(Object.keys(n).length, 21); assert.equal(n.STOP, 3); assert.equal(n.Leu, 6); assert.equal(n.Met, 1); });
test('beta-globin start', () => { const t = M.translate(M.CODING); assert.deepEqual(t.chain, ['Met', 'Val', 'His', 'Leu', 'Thr', 'Pro', 'Glu', 'Glu', 'Lys']); assert.ok(t.stopped); });
test('transcribing the template gives the mRNA', () => { assert.equal([...M.template(M.CODING)].map(b => M.RNA[b]).join(''), M.mrna(M.CODING)); assert.equal(M.anticodon('AUG'), 'UAC'); });
test('mutations', () => {
  assert.equal(M.effect(M.CODING, 'swap', 19, 'T'), 'missense'); assert.equal(M.translate(M.change(M.CODING, 'swap', 19, 'T')).chain[6], 'Val');
  assert.equal(M.effect(M.CODING, 'swap', 20, 'A'), 'silent'); assert.equal(M.effect(M.CODING, 'swap', 18, 'T'), 'nonsense'); assert.equal(M.effect(M.CODING, 'insert', 6, 'A'), 'frameshift');
  assert.equal(M.effect(M.CODING, 'delete', 6), 'frameshift'); assert.equal(M.effect(M.CODING, 'swap', 1, 'C'), 'start'); assert.equal(M.effect(M.CODING, 'swap', 27, 'C'), 'stoplost'); assert.equal(M.effect(M.CODING, 'swap', 4, 'T'), 'same');
});
