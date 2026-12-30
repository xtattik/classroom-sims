const test = require('node:test'), A = require('node:assert'), M = require('../mol.js');
const sets = () => { const o = {}; for (let n = 1; n <= 8; n++) { o['alkane' + n] = M.alkanes(n); if (n > 1) { o['alkene' + n] = M.multi(n, 2); o['alkyne' + n] = M.multi(n, 3); } o['alcohol' + n] = M.alcohols(n); o['chloro' + n] = M.halo(n, ['Cl']); o['acid' + n] = M.acids(n); if (n > 1) o['ester' + n] = M.esters(n); } o.dihalo = M.halo(3, ['Cl', 'Cl']); o.mixed = M.halo(4, ['Br', 'Cl']); o.mixed6 = M.halo(6, ['Br', 'F']); return o; };
const S = sets();
test('isomer counts match the published ones', () => {
  const c = k => [1, 2, 3, 4, 5, 6, 7, 8].map(n => (S[k + n] || []).length);
  A.deepEqual(c('alkane'), [1, 1, 1, 2, 3, 5, 9, 18]);
  A.deepEqual(c('alkene'), [0, 1, 1, 3, 5, 13, 27, 66]);
  A.deepEqual(c('alkyne'), [0, 1, 1, 2, 3, 7, 14, 32]);
  A.deepEqual(c('alcohol'), [1, 1, 2, 4, 8, 17, 39, 89]);
  A.deepEqual(c('chloro'), [1, 1, 2, 4, 8, 17, 39, 89]);
  A.deepEqual(c('acid'), [1, 1, 1, 2, 4, 8, 17, 39]);
  A.deepEqual(c('ester').slice(0, 5), [0, 1, 2, 4, 9]);
  A.equal(S.dihalo.length, 4);
});
test('every isomer gets its own name, and the name reads back to the same molecule', () => {
  let n = 0;
  for (const k in S) { const names = new Map(); S[k].forEach(m => { const d = M.describe(m); A.ok(d.name, k + ' ' + d.why); A.ok(!names.has(d.name), `${k}: ${d.name} twice`); names.set(d.name, 1); const r = M.read(d.name); A.ok(r.mol, `${d.name}: ${r.err}`); A.equal(M.canon(r.mol), M.canon(m), d.name); n++; }); }
  console.log('names checked', n);
});
test('names on the site', () => {
  for (const s of ['2-methylpentane', '4-methylpent-2-ene', '2-bromobutane', '1,2-dichloroethane', 'chloromethane', '2,4-dimethylhexane', '3-bromo-2-methylpentane', '3-methylhex-1-ene', '2,2-dimethylbutane', '4-methylpent-2-yne', '2-methylpropene', '1,1-dichloropropane', 'propan-2-ol', '2-methylpropan-2-ol', 'ethanol', 'propanone', 'ethanal', '2-methylbutanoic acid', 'ethyl propanoate', 'methyl ethanoate', 'ethane-1,2-diol', 'chloroethane', '3-ethyl-2-methylpentane', 'propan-2-yl ethanoate', '2-methylpropyl ethanoate', '2-(propan-2-yl)pent-1-ene', 'cis-but-2-ene', 'trans-but-2-ene', 'propene', 'dichloromethane', '2-chloroethanol']) {
    const r = M.read(s); A.ok(r.mol, s + ': ' + r.err); A.equal(M.describe(r.mol).name, s);
  }
});
test('a name from the wrong end is the same molecule with a better name', () => {
  for (const [w, g] of [['3,5-dimethylhexane', '2,4-dimethylhexane'], ['2-ethylbutane', '3-methylpentane'], ['3-bromobutane', '2-bromobutane'], ['2-butene', 'but-2-ene'], ['1-propanol', 'propan-1-ol'], ['2-methylbut-3-ene', '3-methylbut-1-ene'], ['2-ethyl-3-methylpentane', '3,4-dimethylhexane'], ['3-methyl-4-bromopentane', '2-bromo-3-methylpentane']]) { const r = M.read(w); A.ok(r.mol, w + r.err); A.equal(M.describe(r.mol).name, g); }
});
test('impossible names are refused', () => { for (const s of ['2,2,2-trimethylpropane', '5-methylbutane', '2-dimethylpentane', '2,3-methylpentane', 'butan-1-one', 'ethyl', 'banana', 'methylpentane', 'butene', 'pentanol']) A.ok(M.read(s).err, s); });
test('condensed and molecular formulas', () => {
  for (const [n, c, f] of [['2-methylbutane', 'CH₃CH(CH₃)CH₂CH₃', 'C₅H₁₂'], ['2,2-dimethylbutane', 'CH₃C(CH₃)₂CH₂CH₃', 'C₆H₁₄'], ['but-1-ene', 'CH₂=CHCH₂CH₃', 'C₄H₈'], ['propan-2-ol', 'CH₃CH(OH)CH₃', 'C₃H₈O'], ['ethanol', 'CH₃CH₂OH', 'C₂H₆O'], ['ethanoic acid', 'CH₃COOH', 'C₂H₄O₂'], ['methanoic acid', 'HCOOH', 'CH₂O₂'], ['ethyl ethanoate', 'CH₃COOCH₂CH₃', 'C₄H₈O₂'], ['methyl methanoate', 'HCOOCH₃', 'C₂H₄O₂'], ['propan-2-yl ethanoate', 'CH₃COOCH(CH₃)CH₃', 'C₅H₁₀O₂'], ['propanone', 'CH₃COCH₃', 'C₃H₆O'], ['ethanal', 'CH₃CHO', 'C₂H₄O'], ['2-bromobutane', 'CH₃CHBrCH₂CH₃', 'C₄H₉Br'], ['but-2-yne', 'CH₃C≡CCH₃', 'C₄H₆'], ['2-methylbutanoic acid', 'CH₃CH₂CH(CH₃)COOH', 'C₅H₁₀O₂'], ['methanol', 'CH₃OH', 'CH₄O'], ['methane', 'CH₄', 'CH₄'], ['1,2-dichloroethane', 'CH₂ClCH₂Cl', 'C₂H₄Cl₂'], ['ethane-1,2-diol', 'CH₂OHCH₂OH', 'C₂H₆O₂']]) { const m = M.read(n).mol; A.equal(M.condensed(m), c, n); A.equal(M.formula(m), f, n); }
});
test('cis and trans', () => {
  const g = n => M.describe(M.read(n).mol).geo;
  A.equal(g('but-2-ene'), 'cis'); A.equal(g('but-1-ene'), ''); A.equal(g('2-methylbut-2-ene'), ''); A.equal(g('3-methylpent-2-ene'), 'ez');
  A.equal(M.withGeo(M.multi(4, 2)).length, 4); A.equal(M.withGeo(M.multi(5, 2)).length, 6);
});
test('drawings are never crowded', () => {
  let worst = 9, seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const k in S) S[k].forEach(m => { const s = M.skeleton(m); if (s.gap < worst) worst = s.gap; A.ok(s.gap > 0.45, k + ' ' + M.describe(m).name + ' ' + s.gap);
    const p = M.place(m, 0, rnd, 11, 5); if (p) { const q = new Set(p.atoms.map(a => a.x + ',' + a.y)); A.equal(q.size, p.atoms.length); p.bonds.forEach(b => A.equal(Math.abs(p.atoms[b.a].x - p.atoms[b.b].x) + Math.abs(p.atoms[b.a].y - p.atoms[b.b].y), 1)); } else console.log('no grid', M.describe(m).name); });
  console.log('closest', worst);
});
