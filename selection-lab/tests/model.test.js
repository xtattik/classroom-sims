const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const many = rules => { const f = [], b = [], early = [], late = []; for (let q = 1; q <= 12; q++) { const w = M.toads(rules, M.seeded(q * 991)); for (let i = 0; i < 25; i++) M.step(w); f.push(M.legsAt(w, 'front')); b.push(M.legsAt(w, 'back')); early.push(w.front[8] - w.front[0]); late.push(w.front[25] - w.front[17]); } return { f, b, early: M.mean(early), late: M.mean(late) }; };
test('the front gets longer legs and speeds up, only with variation and inheritance', () => {
  const r = many({ vary: true, inherit: true }); assert.ok(M.mean(r.f) - M.mean(r.b) > 4); assert.ok(r.late > 1.6 * r.early);
  const n = many({ vary: true, inherit: false }); assert.ok(Math.abs(M.mean(n.f) - M.mean(n.b)) < 1.5); assert.ok(n.late < 1.35 * n.early);
  const v = many({ vary: false, inherit: true }); v.f.concat(v.b).forEach(x => assert.strictEqual(x, M.LEG));
});
test('pressure shifts every case, and clones never change', () => {
  for (const k in M.CASES) for (const s of [1, 2, 3, 4, 5]) {
    const p = M.population(k, M.seeded(s)), a = M.mean(p.list); for (let i = 0; i < 8; i++) M.select(p, true); assert.ok(M.mean(p.list) > a + 8, `${k} ${s}`); assert.strictEqual(p.list.length, M.N);
    const c = M.population(k, M.seeded(s), true), b = c.list[0]; for (let i = 0; i < 8; i++) M.select(c, true); assert.ok(c.list.every(t => t === b));
  }
});
const play = s => { const g = M.fresh(); for (const c of s) M.season(g, { a: 'a', b: 'b', h: 'hand', n: 'none' }[c]); return g; };
test('one spray fails fast, swapping lasts longer, mixing methods can win', () => {
  assert.ok(play('aaaaaaaaaaaa').n <= 6); assert.ok(play('abababababab').n > play('aaaaaaaaaaaa').n + 2); assert.ok(!play('abababababab').win);
  assert.ok(play('ahbabhababhab'.slice(0, 12)).win || play('abhabhabhabb').win || play('abhabhabhaba').win); assert.ok(!play('nnnnnnnnnnnn').win);
});
