const t = require('node:test'), A = require('node:assert'), K = require('../ksp.js');
const near = (a, b, p) => A.ok(Math.abs(a - b) <= Math.abs(b) * (p || 0.01), `${a} vs ${b}`);
t('solubilities match the worked examples on the site', () => {
  [['agcl', 1.33e-5, 1.91e-3], ['caco3', 5.80e-5, 5.80e-3], ['baso4', 1.04e-5, 2.43e-3], ['pbi2', 1.35e-3, 0.62], ['caoh2', 1.08e-2, 0.80], ['mgoh2', 1.12e-4, 6.5e-3]].forEach(([id, s, g]) => { const x = K.SALT[id]; near(K.solubility(x), s); near(K.solubility(x) * x.MM, g, 0.015); });
});
t('mixing questions match the worked examples on the site', () => {
  const go = (id, ...m) => K.Q(K.SALT[id], ...K.mix(...m));
  near(go('agcl', 2e-4, 50, 2e-4, 50), 1e-8); near(go('pbcl2', 0.002, 50, 0.02, 50), 1e-7); near(go('caso4', 0.04, 25, 0.02, 75), 1.5e-4);
});
t('after settling, Q equals Ksp if there is solid, and ions are conserved', () => {
  K.LIST.forEach(s => { const u = K.solubility(s); [[5, 5, 0], [0.1, 0.1, 0], [20, 0.5, 0], [1, 1, 3], [0, 0, 5], [0, 0, 0.4], [0.2, 9, 2]].forEach(([c, a, z]) => {
    const r = K.settle(s, c * u, a * u, z * u); if (r.x > 1e-9 * u) near(K.Q(s, r.c, r.a), s.K, 1e-6); else A.ok(K.Q(s, r.c, r.a) <= s.K * 1.0001);
    near(r.c + s.p * r.x, (c + s.p * z) * u, 1e-9); near(r.a + s.q * r.x, (a + s.q * z) * u, 1e-9); A.ok(r.x >= 0 && r.c >= 0 && r.a >= 0); }); });
});
t('numbers can be typed in the usual ways', () => {
  ['1.33e-5', '1.33x10^-5', '1.33 × 10⁻⁵', '1.33*10^-5', '0.0000133', '1.33 x 10-5', '1.33E-5', '1.33×10^(-5)', '1.33 x 10^−5 mol/L'].forEach(x => near(K.parse(x) || 0, 1.33e-5, 1e-9));
  near(K.parse('10^-8'), 1e-8); near(K.parse('.5'), 0.5); near(K.parse('10'), 10); near(K.parse('0.10'), 0.1); ['', 'abc', '1.2.3', 'x', '1e'].forEach(x => A.equal(K.parse(x), null)); A.equal(K.parse(K.sci(3.36e-9, 3)), 3.36e-9); A.equal(K.sci(0.02, 2), '0.020'); A.equal(K.sci(0.0010, 2), '0.0010');
});
t('every question accepts its own answers, as printed, and gives a hint for common slips', () => {
  for (const kind of ['sol', 'ksp', 'mix']) for (const lv of [1, 2]) for (let i = 0; i < 300; i++) {
    const q = K.question(kind, lv), P = (v, n) => K.parse(K.sci(v, n || 3)), three = lv === 2;
    if (kind === 'sol') { A.equal(K.check(q, 's', [P(q.sol)]), ''); A.equal(K.check(q, 'g', [P(P(q.sol) * q.s.MM)]), ''); A.match(K.check(q, 's', [q.s.K / 2]), /root/); if (three) A.match(K.check(q, 's', [Math.cbrt(q.s.K)]), /Divide by 4/); }
    if (kind === 'ksp') { const m = P(q.g / q.s.MM); A.equal(K.check(q, 'mol', [m]), ''); A.equal(K.check(q, 'ions', [q.s.p * m, q.s.q * m]), ''); A.equal(K.check(q, 'K', [P(K.Q(q.s, P(q.c), P(q.a)))]), ''); if (three) { A.match(K.check(q, 'ions', [m, m]), /two/); A.match(K.check(q, 'K', [q.c * q.a]), /power/); } }
    if (kind === 'mix') { A.equal(K.check(q, 'mix', [P(q.c), P(q.a)]), ''); A.equal(K.check(q, 'Q', [P(q.Q, 2)]), ''); A.match(K.check(q, 'mix', [q.cA, q.cB]), /bottle/); A.equal(q.yes, K.settle(q.s, q.c, q.a).x > 0); if (three) { A.match(K.check(q, 'Q', [q.c * q.a]), /power/); if (Math.abs(4 * (q.s.q === 2 ? q.a : q.c) - 1) > 0.1) A.match(K.check(q, 'Q', [q.Q * 4]), /double/); } }
  }
});
