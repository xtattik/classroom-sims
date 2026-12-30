// node lab-setup/tests/model.test.js
const assert = require('assert'), K = require('../kit.js'), M = require('../model.js'), S = require('../setups.js');
let n = 0; const test = (name, f) => { try { f(); n++; } catch (e) { console.error('FAIL ' + name); throw e; } };
const near = (a, b, d) => assert(Math.abs(a - b) <= (d || 0.5), a + ' is not near ' + b);
const drop = (s, t, x, y, e) => { e = Object.assign({}, e); const v = e.v; delete e.v; return M.settle(s, M.add(s, t, v, x, y, e)); };

test('every item builds in every size, with a label point and sane bounds', () => {
  Object.keys(K.KIT).forEach(t => (K.KIT[t].v || [0]).forEach((_, v) => { const g = K.geom({ t, v, p: {} }); assert(g.parts.length && g.tag && g.box[2] > g.box[0] && g.box[3] > g.box[1], t); assert(K.defaultName({ t, v, p: {} })); assert(K.CATS.includes(K.KIT[t].cat), t); }));
});
test('containers can hold what they say they hold', () => {
  Object.keys(K.KIT).forEach(t => (K.KIT[t].v || [0]).forEach((_, v) => { const g = K.geom({ t, v, p: {} }); if (g.inner) assert(K.volumeTo(g.inner, 1e5) >= g.cap * 0.99, t + v + ' ' + K.volumeTo(g.inner, 1e5)); }));
  [['volumetric', 0, 100], ['volumetric', 1, 250]].forEach(([t, v, ml]) => near(K.geom({ t, v }).cap, ml, ml * 0.04));
});
test('volume and height agree, and marks sit at their volumes', () => {
  const g = K.geom({ t: 'beaker', v: 4 }); near(K.volumeTo(g.inner, K.heightFor(g.inner, 137)), 137, 0.1);
  g.marks3.forEach(m => near(K.volumeTo(g.inner, m.y), +m.s, 0.1));
});
test('heating stack: mat, tripod, gauze, beaker, burner', () => {
  const s = M.fresh(), mat = drop(s, 'heatmat', 0, 40), tri = drop(s, 'tripod', 4, 60), gz = drop(s, 'gauze', 6, 240), b = drop(s, 'beaker', -7, 300, { v: 4, p: { vol: 100 } }), bun = drop(s, 'bunsen', 5, 30);
  assert.deepStrictEqual([tri.on, gz.on, b.on, bun.on], [mat.id, tri.id, gz.id, mat.id]); near(tri.y, 6); near(gz.y, 212); near(b.y, 215); near(b.x, 4); near(bun.x, 4); near(bun.y, 6);
  assert(!M.checks(s).some(c => !/^Optional/.test(c.text)), JSON.stringify(M.checks(s)));
  M.moveBy(s, mat, 50, 0); near(b.x, 54); near(bun.x, 54);
});
test('checks point out missing gauze, missing mat, sealed heating and a loose round flask', () => {
  let s = M.fresh(); drop(s, 'tripod', 0, 10); drop(s, 'beaker', 0, 260); drop(s, 'bunsen', 0, 5); let t = M.checks(s).map(c => c.text).join(' '); assert(/gauze/.test(t) && /heat mat/.test(t));
  s = M.fresh(); drop(s, 'heatmat', 0, 5); drop(s, 'tripod', 0, 10); drop(s, 'gauze', 0, 220); const f = drop(s, 'conical', 0, 240, { v: 2 }); drop(s, 'bung', 0, 360, { v: 0 }); drop(s, 'bunsen', 0, 12); assert(/solid stopper/.test(M.checks(s).map(c => c.text).join(' ')));
  s = M.fresh(); drop(s, 'round', 0, 0); assert(/round-bottom/.test(M.checks(s)[0].text));
});
test('clamp slides on a stand, stretches to a flask and holds it', () => {
  const s = M.fresh(), st = drop(s, 'stand', 0, 0), r = drop(s, 'round', 140, 0, { v: 1 }), c = drop(s, 'clamp', 10, 118);
  assert.strictEqual(c.on, st.id); near(M.toWorld(c, K.geom(c).jaw[0], 0)[0], 140); assert.strictEqual(r.on, c.id); assert(!M.checks(s).some(q => /round-bottom/.test(q.text)));
  M.moveBy(s, c, 0, 50); near(r.y, 50);
});
test('funnel rests in a ring and in a flask at the right height', () => {
  const s = M.fresh(); drop(s, 'stand', 0, 0); const ring = drop(s, 'ring', 0, 250), f = drop(s, 'funnel', 112, 200); assert.strictEqual(f.on, ring.id); near(f.x, 110);
  const fl = drop(s, 'conical', 400, 0, { v: 2 }), g = drop(s, 'funnel', 402, 120); assert.strictEqual(g.on, fl.id); const m = K.geom(fl).mouths[0]; near(K.radiusAt(K.geom(g).outer, m.y - (g.y - fl.y)), m.r);
});
test('test tubes drop into rack holes', () => { const s = M.fresh(), r = drop(s, 'rack', 0, 0), t = drop(s, 'testtube', 20, 40, { v: 1 }); assert.strictEqual(t.on, r.id); near(t.x, 17); near(t.y, 12); });
test('bungs take the size of the neck, and a thermometer passes through a holed bung', () => {
  const s = M.fresh(), f = drop(s, 'conical', 0, 0, { v: 2 }), b = drop(s, 'bung', 4, 150, { v: 1 }), t = drop(s, 'thermometer', 3, 30); assert.strictEqual(b.on, f.id); near(b.p.r, K.geom(f).mouths[0].r, 0.1); assert.strictEqual(t.on, b.id); near(t.x, 0, 1.5); assert(t.y > 1);
});
test('stirring rod leans inside a beaker without going through it', () => {
  const s = M.fresh(), b = drop(s, 'beaker', 0, 0, { v: 4 }), r = drop(s, 'stirrer', -5, 30), g = K.geom(b); assert.strictEqual(r.on, b.id); assert(r.rot !== 0);
  for (let y = 0; y <= 200; y += 5) { const p = M.toWorld(r, 0, y); if (p[1] < g.box[3] - 3) assert(Math.abs(p[0]) <= K.radiusAt(g.outer, p[1]) + 1, 'rod outside at ' + y + ': ' + p); }
});
test('masses hang from a spring, and trolleys tilt on a ramp', () => {
  const s = M.fresh(); drop(s, 'stand', 0, 0); drop(s, 'clamp', 0, 500); const sp = drop(s, 'spring', 112, 380), c = drop(s, 'carrier', 114, 285); assert(sp.on); assert.strictEqual(c.on, sp.id);
  const r = drop(s, 'ramp', 900, 0, { p: { angle: 20 } }), t = drop(s, 'trolley', 900, 300); assert.strictEqual(t.on, r.id); near(t.rot, 20); t.x += 900; t.on = null; M.settle(s, t); near(t.rot, 0); near(t.y, 0);
});
test('tilted liquid stays level and keeps its amount', () => {
  const it = { id: 1, t: 'testtube', v: 1, x: 0, y: 0, rot: 45, p: { vol: 12 } }, l = M.liquid(it), up = M.liquid(Object.assign({}, it, { rot: 0 })); const A = p => Math.abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
  near(A(l.poly), A(up.poly), 2); assert(l.poly.every(p => p[1] <= l.level + 1e-6));
});
test('tubing snaps to ports and lets go when an item is deleted', () => {
  const s = M.fresh(), b = drop(s, 'bunsen', 0, 0), l = M.add(s, 'tube', 0, -200, 10); const p = M.port(s, b.id, 'gas'); assert(M.snapEnd(s, l, 'b', p.x + 5, p.y)); assert.strictEqual(l.b.it, b.id); M.remove(s, b.id); near(l.b.x, p.x); assert.strictEqual(l.b.it, undefined);
});
test('a clamp arm can be made longer and carries what it holds, also when flipped', () => {
  [false, true].forEach(flip => { const s = M.fresh(); drop(s, 'stand', 0, 0); const d = flip ? -1 : 1, c = drop(s, 'clamp', 0, 400); if (flip) { c.flip = true; } const b = drop(s, 'burette', 112 * d, 130); assert.strictEqual(b.on, c.id); const x = b.x;
    M.setReach(s, c, 200); near(c.p.reach, 200); near(b.x, x + 90 * d, 3); M.setReach(s, c, 9999); near(c.p.reach, 300); M.setReach(s, c, 0); assert(c.p.reach >= 35 && c.p.reach < 90); });
  const s = M.fresh(); drop(s, 'stand', 0, 0); const r = drop(s, 'ring', 0, 200), f = drop(s, 'funnel', 110, 260); assert.strictEqual(f.on, r.id); M.setReach(s, r, 180); near(f.x, 180, 2);
});
test('every ready-made setup builds with no warnings and nothing below the bench', () => {
  Object.keys(S).forEach(k => { const s = S[k][2](); assert(s.items.length > 2, k); assert.deepStrictEqual(M.checks(s), [], k); s.items.forEach(i => assert(M.bounds(i)[1] > -1, k + ' ' + i.t + ' ' + M.bounds(i)[1])); s.links.forEach(l => M.linkPath(s, l).forEach(p => assert(p.every(Number.isFinite), k))); });
});
console.log(n + ' tests passed');
