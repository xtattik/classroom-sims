// node trust-your-gut/tests/rules.test.js
const test = require('node:test'), assert = require('node:assert'), R = require('../rules.js');
const near = (a, b, d = 1e-9) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`), p = (f, a) => R.event(f, a).p;

test('exact chances match known answers', () => {
  near(p('least', { n: 4, face: 'six' }), 671 / 1296); near(p('snake', { n: 24 }), 0.4914038761, 1e-9); near(p('match', { n: 5 }), 1 - 720 / 7776); near(p('half', { n: 10 }), 252 / 1024);
  near(p('pair', { n: 5 }), 1 - 1287 * 1024 / 2598960, 1e-9); near(p('suits', { n: 4 }), 13 ** 4 / 270725); near(p('top', { n: 2, t: 5 }), 20 / 36); near(p('mostly', { n: 100 }), 0.0284439668, 1e-9);
});
test('runs match a count of every possible sequence', () => { for (const n of [4, 6, 10, 14]) for (const k of [3, 4, 5]) if (n >= k) { let c = 0; for (let i = 0; i < 2 ** n; i++) if (new RegExp(`(.)\\1{${k - 1}}`).test(i.toString(2).padStart(n, '0'))) c++; near(R.run(n, k), c / 2 ** n); } });
test('every simulation agrees with its exact chance', () => {
  const all = [...R.EVENTS.map(e => ({ ...e, id: e.key })), ...R.CLASSICS.flatMap(c => c.tracks.map(t => ({ ...t, id: c.id })))];
  for (const e of all) { const r = R.random(e.id), n = /snap|beside/.test(e.id) ? 12000 : 6000; let h = 0; for (let i = 0; i < n; i++) if (e.sim(r).hit) h++; near(h / n, e.p, 4.2 * Math.sqrt(e.p * (1 - e.p) / n) + 1e-9); }
});
test('every event has its words and picture, and the picture agrees', () => {
  for (const e of [...R.EVENTS, ...R.CLASSICS]) { for (const k of ['why', 'trap']) assert.ok(e[k] && !/undefined|NaN/.test(e[k]), `${e.key || e.id} ${k}`); assert.ok(e.pic); }
  for (const e of R.EVENTS) { assert.ok(e.why.includes(R.pct(e.p)), `${e.key}: ${e.why}`); if (e.pic.kind === 'grid') near(e.pic.on.filter(Boolean).length / 36, e.p); else near(e.pic.list.find(b => b[2])[1], e.p); }
});
test('questions: right answers, real gaps, honest traps, no repeats', () => {
  for (const level of [1, 2, 3]) for (let set = 1; set <= 150; set++) for (const mode of ['doors', 'odds', 'risk', 'show']) {
    const l = R.questions(mode, level, set); assert.equal(l.length, R.TURNS[mode]);
    for (const q of l) {
      if (q.type === 'doors') { const [a, b] = q.events; assert.ok(Math.abs(a.p - b.p) >= 0.05 - 1e-9); assert.equal(q.answer, a.p > b.p ? 0 : 1); assert.equal(q.gut !== q.answer, q.trap); assert.notEqual(a.fam, b.fam); }
      if (q.type === 'risk') { const e = q.events[0]; near(q.average, e.p * q.win + (1 - e.p) * q.lose); assert.equal(q.answer, q.average > q.bank ? 1 : 0); assert.ok(Math.abs(q.average - q.bank) >= 6 && q.bank > q.lose && q.bank < q.win); }
    }
    if (mode === 'doors') assert.equal(new Set(l.map(q => q.events.map(e => e.key).sort().join())).size, l.length);
    if (mode === 'odds') assert.equal(new Set(l.map(q => q.events[0].key)).size, l.length);
  }
});
test('the gut is right often enough that “always pick the strange one” fails', () => { let t = 0, n = 0; for (let s = 1; s < 100; s++) R.questions('doors', 2, s).forEach(q => { n++; if (q.trap) t++; }); near(t / n, 2 / 3, 0.01); });
test('the same set gives the same show', () => { const f = s => JSON.stringify(R.questions('show', 2, s).map(q => [q.type, q.id, q.bank, (q.events || []).map(e => e.key)])); assert.equal(f(7), f(7)); assert.notEqual(f(7), f(8)); });
test('closeness points', () => { assert.equal(R.closeness(52, 671 / 1296), 100); assert.equal(R.closeness(62, 671 / 1296), 60); assert.equal(R.closeness(0, 0.9), 0); });
