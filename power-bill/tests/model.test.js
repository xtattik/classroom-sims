const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const near = (a, b, tol) => assert(Math.abs(a - b) <= tol, `${a} is not close to ${b}`);
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const H = M.home(), cost = h => M.total(h) * M.PRICE;

test('energy = power × time for every appliance, at every slider setting', () => M.APPLIANCES.forEach(a => a.kinds.forEach(k => { for (let v = a.min; v <= a.max; v += a.step) { const h = M.home(); h[a.id] = { n: v, kind: k.id }; near(M.energy(h, a), k.watts / 1000 * v * (k.per || a.per), 1e-9); M.slots(h, a).forEach(([s, e]) => assert(s >= 0 && e <= 24 + 1e-9)); } })));
test('running times of one appliance never overlap', () => M.APPLIANCES.forEach(a => { const h = M.home(); h[a.id].n = a.max; const s = M.slots(h, a).sort((x, y) => x[0] - y[0]); for (let i = 1; i < s.length; i++) assert(s[i][0] >= s[i - 1][1] - 1e-9, a.id); }));
test('the power graph adds up to the energy', () => { let e = 0; const dt = 1 / 600; for (let t = dt / 2; t < 24; t += dt) M.APPLIANCES.forEach(a => e += M.powerAt(H, a, t) * dt / 1000); near(e, M.total(H), 0.02); });
test('the meter never runs backwards and ends at the total', () => { let last = 0; for (let t = 0; t <= 24; t += 0.1) { const e = M.total(H, t); assert(e >= last - 1e-9); last = e; } near(M.total(H, 24), M.total(H), 1e-9); });
test('the three biggest are the ones that make heat', () => assert.deepStrictEqual(M.ranked(H).slice(0, 3).map(r => r.a.id), ['heater', 'shower', 'dryer']));
test('a day costs about $8, and the holiday home uses only the fridge and standby', () => { near(cost(H), 8.3, 0.1); assert.deepStrictEqual(M.ranked(M.away()).filter(r => r.kwh > 0).map(r => r.a.id).sort(), ['fridge', 'standby']); });
test('hot water: 0.21 kWh a minute', () => near(M.energy(H, M.find('shower')), 32 * 0.21, 1e-9));
test('the challenge needs exactly two changes, and one is always the heater', () => {
  const opts = M.APPLIANCES.map(a => { const list = []; a.kinds.forEach(k => { for (let v = Math.max(a.min, a.floor); v <= a.max; v += a.step) if (v !== H[a.id].n || k.id !== H[a.id].kind) list.push({ n: v, kind: k.id }); }); return [a.id, list]; });
  const best = opts.map(([id, l]) => [id, Math.min(...l.map(o => cost(Object.assign(M.home(), { [id]: o }))))]); best.forEach(([, c]) => assert(c > M.TARGET));
  const wins = []; best.forEach(([i, ci], x) => best.slice(x + 1).forEach(([j, cj]) => { if (ci + cj - cost(H) <= M.TARGET) wins.push([i, j]); }));
  assert(wins.length >= 2); wins.forEach(w => assert(w.includes('heater'), w.join()));
});
test('shop answers are right after 10 years, and not close', () => M.SHOPS.forEach(s => { const p = M.PAIRS[s.pair], a = M.owned(p.a, p, s.use, M.PRICE, 10), b = M.owned(p.b, p, s.use, M.PRICE, 10); assert.strictEqual(a < b ? 'a' : 'b', s.right); assert(Math.abs(a - b) > 100); }));
test('payback is where the two lines cross', () => Object.values(M.PAIRS).forEach(p => p.uses.forEach(u => { const y = M.payback(p, u, 0.33); near(M.owned(p.a, p, u, 0.33, y), M.owned(p.b, p, u, 0.33, y), 1e-6); })));
test('every question is right and tidy, 300 times each', () => { const r = rng(4); M.QUESTIONS.forEach(make => { for (let i = 0; i < 300; i++) { const q = make(r); assert(q.answer > 0 && q.work.includes('<b>') && !/NaN|undefined/.test(q.story + q.tip + q.work + q.facts)); const shown = +q.work.match(/<b>\$?([\d.]+)/)[1]; near(shown, q.answer, q.tol); } }); });
console.log(`${n} passed`);
