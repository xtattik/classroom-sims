// node energy-hunt/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const scenes = Object.keys(M.SCENES);
const each = (key, fn) => { const T = M.SCENES[key].time; for (let i = 0; i <= 2000; i++) fn(T * i / 2000); };
const count = (list, f) => list.filter(f).length;

test('there are always 20 blocks, and the amounts add up to 1', () => scenes.forEach(k => each(k, t => {
  const b = M.blocks(k, t), q = M.SCENES[k].at(t); assert.strictEqual(b.length, 20); assert(b.every(x => M.FORMS[x.form] && x.place)); assert(Math.abs(q.G + q.K + q.E + q.heat - 1) < 1e-9); assert(q.G >= 0 && q.K >= -1e-9 && q.E >= 0);
})));
test('a heat block never comes back', () => scenes.forEach(k => { const last = {}; each(k, t => ['self', 'floor', 'air'].forEach(p => { const c = count(M.blocks(k, t), b => b.place === p); assert(c >= (last[p] || 0), `${k} ${p} ${t}`); last[p] = c; })); }));
test('everything ends as heat, shared as the page says', () => scenes.forEach(k => { const s = M.SCENES[k], b = M.blocks(k, s.time); ['self', 'floor', 'air'].forEach(p => assert.strictEqual(count(b, x => x.place === p), s.share[p] || 0)); }));
test('every scene starts with 20 blocks of one form', () => scenes.forEach(k => assert(M.blocks(k, 0).every(b => b.form === M.SCENES[k].start))));
test('the ball bounces to the measured height', () => { const up = M.SEGS.filter(s => s.kind === 'rise'); assert(Math.abs(M.SCENES.ball.at(up[0].t + up[0].d - 1e-6).y * 92 - 46.6) < 0.01); assert(Math.abs(up[1].e - up[0].e ** 2) < 1e-9); });
test('heat camera and air detector together find everything, one alone may not', () => {
  const seen = (k, on) => count(M.found(k, M.SCENES[k].time, on), b => b.seen);
  scenes.forEach(k => { assert.strictEqual(seen(k, ['heat', 'air']), 20); assert.strictEqual(seen(k, ['mic']), 0); });
  assert.strictEqual(seen('ball', ['heat']), 18); assert.strictEqual(seen('pendulum', ['heat']), 3); assert.strictEqual(seen('pendulum', ['air']), 17); assert.strictEqual(seen('box', ['heat']), 20);
});
test('boundaries: ball 14, ball and floor 18, room always 20', () => { const end = M.SCENES.ball.time; assert.strictEqual(M.inside('ball', end).length, 14); assert.strictEqual(M.inside('floor', end).length, 18); each('ball', t => assert.strictEqual(M.inside('room', t).length, 20)); });
test('chains can be made from their cards, with a hint for every step', () => M.CHAINS.forEach(c => { assert(c.chain.every(f => c.cards.includes(f))); assert.strictEqual(c.hints.length, c.chain.length); assert.strictEqual(M.checkChain(c, c.chain), -1); assert.strictEqual(M.checkChain(c, []), 0); }));

const combos = (() => { const o = []; M.ALL.forEach(a => M.ALL.forEach(b => M.ALL.forEach(c => o.push([a, b, c])))); return o; })();
test('machine: no block is made or lost in any of the 2160 machines', () => combos.forEach(p => { for (let h = 1; h <= M.TOP; h++) {
  const r = M.run(h, p); let left = 0; r.st.forEach(s => { left += s.heat + (s.kept || 0) + (s.sound || 0); }); assert.strictEqual(left, r.total, JSON.stringify([h, p, r])); assert.strictEqual(r.rings, r.stopped === -1);
  r.st.slice(1).forEach(s => { if (!s.never) assert.strictEqual(s.in + s.store, s.out + s.heat + (s.kept || 0) + (s.sound || 0)); });
} }));
test('machine: a higher start never makes it worse', () => combos.forEach(p => { let rang = false; for (let h = 1; h <= M.TOP; h++) { const r = M.run(h, p).rings; assert(!(rang && !r)); rang = r; } }));
test('brief 1 has exactly one answer', () => { const b = M.BRIEFS[0]; assert.deepStrictEqual(b.choose.filter(k => M.run(b.height, [b.parts[0], k, b.parts[2]]).rings), ['spring']); });
test('brief 2 fails at first, then one change can fix it in more than one way', () => {
  const b = M.BRIEFS[1]; assert(!M.run(b.height, b.parts).rings); const fixes = []; [0, 1, 2].forEach(i => M.ALL.forEach(k => { if (k === b.parts[i]) return; const p = [...b.parts]; p[i] = k; if (M.run(b.height, p).rings) fixes.push([i, k]); }));
  assert(fixes.some(f => f[1] === 'smooth')); assert(fixes.some(f => M.PARTS[f[1]].kind === 'store')); assert(fixes.length >= 3); for (let h = 1; h <= M.TOP; h++) assert(!M.run(h, b.parts).rings, 'height alone must not fix it');
});
test('brief 3 can be done, and needs a spring or a motor', () => { const b = M.BRIEFS[2], ok = combos.filter(p => b.done(M.run(b.height, p), { parts: p })); assert(ok.length > 5); assert(ok.every(p => p.includes('spring') || p.includes('motor'))); });
test('brief 4: one block is the lowest start, and only some machines manage it', () => { const b = M.BRIEFS[3], ok = combos.filter(p => p[1] === 'carpet' && p[0] !== p[2] && b.choose.includes(p[0]) && b.choose.includes(p[2])); const best = ok.filter(p => M.run(b.best, p).rings); assert(best.length > 0 && best.length < ok.length / 2); assert(best.every(p => M.PARTS[p[2]].kind === 'store')); });
test('Sun chains: answers exist, four reach sunlight and two do not', () => { M.SUN.forEach(s => { s.links.forEach(l => { assert(l[1][l[2]]); assert(M.FORMS[l[3]]); }); assert.strictEqual(s.links.at(-1)[3] === 'L', s.sun); assert(s.sun || s.end); }); assert.strictEqual(M.SUN.filter(s => s.sun).length, 4); });
console.log(`${n} tests passed`);
