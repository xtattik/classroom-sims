// Run with: node climate-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) < tol, `${msg}: ${a} != ${b}`);
let n = 0;
function t(name, fn) { fn(); n++; console.log('ok', name); }

t('before industry (280 ppm) Earth settles at 14 degC; no greenhouse gases gives -18 degC', () => {
  close(M.settledTemp(280), 14, 1e-9, '280');
  assert.strictEqual(M.settledTemp(424, true), -18);
});
t('doubling CO2 adds the climate sensitivity (3 degC)', () => {
  close(M.settledTemp(560) - M.settledTemp(280), 3, 1e-9, 'double');
  close(M.settledTemp(1120) - M.settledTemp(560), 3, 1e-9, 'double again');
});
t('the air absorbs more of the surface heat as the surface gets warmer, and none at -18 degC', () => {
  close(M.absorbed(-18), 0, 0.01, 'no ghg');
  assert.ok(M.absorbed(14) > 0.7 && M.absorbed(14) < 0.8);
  assert.ok(M.absorbed(17) > M.absorbed(14));
});
t('sectors add up to 57 Gt a year now', () => {
  close(M.SECTORS.reduce((a, s) => a + s.now, 0), 57, 1e-9, 'total');
  const r = M.project({})[0];
  close(r.emissions, 57, 1e-9, 'first row'); close(r.warming, M.START_WARMING, 1e-9, 'start');
});
t('no cuts: 57 Gt a year to 2100 adds 0.45 degC per 1000 Gt', () => {
  const rows = M.project({});
  const last = rows[rows.length - 1];
  assert.strictEqual(last.year, 2100);
  close(last.warming, 1.3 + 0.45 * 57 * 76 / 1000, 1e-9, 'warming');
  assert.ok(last.ppm > 600 && last.ppm < 640, 'ppm ' + last.ppm);
});
t('cuts ramp to the target year, then hold', () => {
  const s = M.SECTORS.find(x => x.id === 'electricity');
  close(M.sectorEmissions(s, 1, 2024, 2050), 15, 1e-9, 'start');
  close(M.sectorEmissions(s, 1, 2037, 2050), 7.5, 1e-9, 'halfway');
  close(M.sectorEmissions(s, 1, 2050, 2050), 0, 1e-9, 'target');
  close(M.sectorEmissions(s, 1, 2080, 2050), 0, 1e-9, 'held');
  const f = M.SECTORS.find(x => x.id === 'forests');
  close(M.sectorEmissions(f, 1, 2050, 2050), -4, 1e-9, 'trees take CO2 in');
});
t('everything cut: warming stops rising once emissions are near zero; earlier cuts stop it lower', () => {
  const all = Object.fromEntries(M.SECTORS.map(s => [s.id, 1]));
  const w = y => M.project({ cuts: all, targetYear: y });
  const r2035 = w(2035), r2050 = w(2050), r2070 = w(2070);
  const end = rows => rows[rows.length - 1].warming;
  assert.ok(end(r2035) < end(r2050) && end(r2050) < end(r2070));
  assert.ok(end(r2050) - r2050[2060 - 2024].warming < 0.05, 'nearly flat after 2060');
  assert.ok(end(r2050) < 2 && end(r2050) > 1.5, 'net zero by 2050 lands between 1.5 and 2: ' + end(r2050));
});
console.log(n + ' tests passed');
