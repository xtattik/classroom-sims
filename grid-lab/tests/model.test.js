const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol, m) => assert(Math.abs(a - b) <= tol, `${m || ''} ${a} is not close to ${b}`);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const FLEETS = [{ coal: 1200 }, { gas: 1100 }, { solar: 2000, wind: 1000 }, { solar: 1200, wind: 1200, battery: 300, gas: 600 }, { nuclear: 900, solar: 900, battery: 600 }, { coal: 600, solar: 1500, battery: 500, gas: 200 }, {}];
const KEYS = Object.keys(M.SOURCES);
// Average over the year of the share of full power that solar and wind make.
const share = f => Object.keys(M.DAYS).reduce((a, d) => { let s = 0; for (let t = 0; t < 24; t += 0.25) s += f(d, t) / 96; return a + M.WEIGHT[d] * s; }, 0);

test('each source costs what CSIRO GenCost 2026-27 says when it is used normally', () => {
  const cost = (k, cf) => M.SOURCES[k].day / (24 * cf) + M.SOURCES[k].run;
  const range = { solar: [53, 89, cost('solar', share(M.sunShare))], wind: [80, 133, cost('wind', share(M.windShare))], coal: [119, 200, cost('coal', 0.85)], nuclear: [191, 312, cost('nuclear', 0.85)], gas: [266, 323, cost('gas', 0.2)] };
  for (const k in range) assert(range[k][2] >= range[k][0] && range[k][2] <= range[k][1], `${k} ${range[k][2]}`);
});
test('battery cost matches $480 per kWh over 20 years at 7%', () => { const r = 0.07, a = r / (1 - Math.pow(1 + r, -20)); near(480 * 1000 * M.HOURS * a / 365, M.SOURCES.battery.day, 10); });
test('demand and weather are sensible all day', () => { for (const d in M.DAYS) for (let t = 0; t < 24; t += 0.1) { assert(M.demand(d, t) > 500 && M.demand(d, t) < 1230); for (const f of [M.sunShare, M.windShare]) assert(f(d, t) >= 0 && f(d, t) <= 1); } });
test('a planned day balances at every step and stays inside every limit', () => {
  for (const f0 of FLEETS) for (const d in M.DAYS) {
    const f = Object.assign({ hydro: M.HYDRO.mw }, f0), r = M.runDay(f0, d);
    for (let i = 0; i < 96; i++) {
      const made = KEYS.reduce((a, k) => a + r[k][i], 0); near(made + r.short[i], r.demand[i] + r.charge[i] + r.waste[i], 0.01, d + JSON.stringify(f0));
      KEYS.forEach(k => assert(r[k][i] >= -1e-6 && r[k][i] <= (f[k] || 0) + 1e-6, k)); assert(r.level[i] >= -1e-6 && r.level[i] <= (f.battery || 0) * M.HOURS + 1e-6);
      if (f.coal) assert(r.coal[i] >= f.coal * M.SOURCES.coal.min - 1e-6);
    }
    assert(r.total.made.hydro <= M.HYDRO.mwh + 1);
    if (f.battery) { const put = r.charge.reduce((a, b) => a + b, 0) * M.DT; near(r.total.made.battery, put * M.EFF, 5, 'battery'); }
  }
});
test('the computer balances every level', () => M.LEVELS.forEach(L => { const s = M.startRun(L); while (!s.done) M.step(s, M.pilot(s), 0.02); assert(s.ok / s.time > 0.98, `${L.name} ${s.ok / s.time}`); }));
test('storage matters in levels 3 and 4', () => M.LEVELS.slice(2).forEach(L => { const s = M.startRun(L); while (!s.done) M.step(s, M.pilot(s), 0.02); assert(s.made.battery > 400, `${L.name} ${s.made.battery}`); assert(s.soc < s.f.battery * M.HOURS * 0.5, `${L.name} ${s.soc}`); }));
test('a day run by hand conserves energy', () => M.LEVELS.forEach(L => { const s = M.startRun(L), r = rng(3), c = {}; let k = 0, bal = 0; while (!s.done) { if (k++ % 40 === 0) Object.assign(c, { coal: 700 * r(), gas: 500 * r(), hydro: 200 * r(), battery: 600 * r() - 300 }); const t0 = s.t; M.step(s, c, 0.02); const w = s.now; bal = w.coal + w.gas + w.hydro + w.battery + w.solar + w.wind - w.demand; near(bal, w.raw - w.waste, 1e-6); assert(s.water >= -1e-6 && s.soc >= -1e-6 && s.soc <= (s.f.battery || 0) * M.HOURS + 1e-6); assert(s.t > t0); } near(s.t, 24, 1e-9); }));
// A careful student: moves the sliders about twice an hour in steps of 20 MW, and looks only a little ahead.
const student = (L, every) => { const s = M.startRun(L); let c = M.pilot(s), next = 0; while (!s.done) { if (s.time >= next) { next += every; const a = M.pilot(Object.assign({}, s, { t: Math.min(23.9, s.t + every / 2) })); for (const k in a) c[k] = Math.round(a[k] / 20) * 20; } M.step(s, c, 0.02); } return s.ok / s.time; };
test('a careful student can reach the goal on every level', () => M.LEVELS.forEach(L => assert(student(L, 0.5) >= L.goal / 100, `${L.name} ${student(L, 0.5)}`)));
test('doing nothing fails every level', () => M.LEVELS.forEach(L => { const s = M.startRun(L), c = { coal: L.coal0, gas: s.gas }; while (!s.done) M.step(s, c, 0.02); assert(s.ok / s.time < 0.9, L.name + s.ok / s.time); }));
test('every planning goal can be met, and the first plan meets none', () => {
  const mix = M.testPlan({ solar: 1200, wind: 1200, battery: 300, gas: 600 }); assert(mix.ok && mix.cost < 145 && mix.co2 < 150);
  const last = M.testPlan({ solar: 1200, wind: 2000, battery: 300, gas: 600 }); assert(last.ok && last.co2 < 60 && last.cost > mix.cost);
  assert(!M.testPlan({ coal: 700, gas: 200, solar: 300 }).ok); assert(M.testPlan({ nuclear: 900, solar: 900, battery: 600 }).ok);
});
test('the results quoted in Predict and test are right', () => {
  const g = (f, d) => M.runDay(f, d || 'ordinary'), at7 = r => r.gas[76];
  const a = g({ solar: 1000, gas: 1000 }), b = g({ solar: 2000, gas: 1000 }), c = g({ solar: 2000, gas: 1000, battery: 600 }), d = g({ solar: 2000, gas: 1000, battery: 600 }, 'still');
  near(at7(a), at7(b), 5); assert(b.total.waste > 1000); assert(at7(c) < at7(b) - 150); assert(at7(d) > at7(c) + 150 && Math.min(...d.gas) > 0); [a, b, c, d].forEach(r => assert.strictEqual(r.total.hours, 0));
  assert.strictEqual(g({ coal: 700, gas: 300 }).total.hours, 0); assert(g({ solar: 700, gas: 300 }).total.hours > 15);
  const [s, m, k] = [{ solar: 1600, gas: 1100 }, { solar: 1200, wind: 1200, battery: 300, gas: 600 }, { coal: 1200 }].map(M.testPlan); [s, m, k].forEach(r => assert(r.ok)); assert(m.cost < s.cost - 5 && m.cost < k.cost - 5);
});
test('every question is right and tidy, 300 times each', () => { const r = rng(5); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) { const q = make(r); assert(q.answer > 0 && Number.isFinite(q.answer)); assert(!/NaN|undefined/.test(JSON.stringify(q))); assert(q.work.includes(M.num(q.answer)), q.work); } }); });
console.log(`${n} passed`);
