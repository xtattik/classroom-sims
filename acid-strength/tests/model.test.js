const t = require('node:test'), A = require('node:assert'), M = require('../acid.js');
const near = (a, b, d) => A.ok(Math.abs(a - b) <= d, `${a} vs ${b}`);
t('strong and weak acids match the site', () => { near(M.acid('hcl', 0.1).pH, 1, 0.001); near(M.acid('hcl', 0.001).pH, 3, 0.001); const e = M.acid('ethanoic', 0.1); near(e.pH, 2.88, 0.01); near(1 / e.f, 75, 1.5); near(M.acid('ethanoic', 0.001).f, 0.13, 0.007); near(M.acid('ethanoic', 0.01).pH - e.pH, 0.5, 0.02); });
t('the ten practical solutions match the answers on the site', () => { const w = { hcl: 1, hno3: 1, eth: 2.9, nh4cl: 5.1, nacl: 7, nahco3: 8.3, naeth: 8.9, nh3: 11.1, naoh: 13 }; M.SOLN.forEach(s => { if (w[s.id]) near(s.pH, w[s.id], 0.05); }); const c = M.SOLN.find(s => s.id === 'cit').pH; A.ok(c > 2 && c < 2.2, c); });
t('buffers match the site and the Henderson–Hasselbalch equation', () => {
  near(M.buffer('ethanoic', 0.1, 0).pH, 4.74, 0.01); near(M.buffer('ethanoic', 0.1, 1).pH, 4.65, 0.02); near(M.buffer('ethanoic', 0.1, -1).pH, 4.83, 0.02); near(M.buffer('phosphate', 0.1, 0).pH, 7.21, 0.01); near(M.buffer('ammonium', 0.1, 0).pH, 9.26, 0.01);
  near(M.buffer('ethanoic', 0.05, 0.1, 50).pH, 4.71, 0.01); A.ok(M.buffer('ethanoic', 0.1, 12).pH < 2); near(M.water(0), 7, 0.001); near(M.water(1), 2, 0.01); near(M.water(-1), 12, 0.01);
  ['ethanoic', 'phosphate', 'ammonium'].forEach(b => { let last = 99; for (let v = -15; v <= 15; v++) { const p = M.buffer(b, 0.1, v).pH; A.ok(p < last); last = p; } });
});
t('half-neutralised ethanoic acid has pH = pKa', () => { near(M.partB(12.5), 4.745, 0.01); near(M.partB(0), 2.88, 0.01); A.ok(M.partB(25) > 8.5); });
