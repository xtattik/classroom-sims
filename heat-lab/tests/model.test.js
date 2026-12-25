// node heat-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js'), F = require('../fluid.js'), H = require('../house.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const last = a => a[a.length - 1];
const D = (wall, gap, foil, lid) => ({ wall, gap, foil, lid });

test('each block cools only the thermometer it should', () => {
  assert.deepStrictEqual(M.BLOCKS.map(b => M.drops(b).join()), ['rod', 'above', 'side', 'above']);
  M.BLOCKS.forEach(b => Object.keys(M.RISE).filter(k => !M.drops(b).includes(k)).forEach(k => assert.strictEqual(M.probe(k, { [b]: true }).T, M.probe(k).T)));
});
test('the thermometer above still gets radiation when the warm air is gone', () => { const a = M.probe('above', { fan: true }); assert(a.T > M.ROOM + 10); assert.strictEqual(a.radiation, M.probe('side').radiation); });
test('with everything blocked, very little heat arrives at the rod and the side', () => { const all = { wood: 1, fan: 1, screen: 1, noair: 1 }; assert(M.probe('rod', all).T < 28 && M.probe('side', all).T < 24); });
test('rods: copper just beats aluminium, then steel; glass and wood keep every pin', () => {
  const r = Object.fromEntries(Object.keys(M.MATS).map(k => { const x = M.rod(k); x.step(1200); return [k, x]; }));
  r.copper.drops.forEach((t, i) => { assert(t && r.aluminium.drops[i] > t); assert(r.aluminium.drops[i] < t * 1.6); });
  assert(r.steel.drops[0] > r.aluminium.drops[0] * 4 && r.steel.drops[3] === null);
  ['glass', 'wood'].forEach(k => assert(r[k].drops.every(t => t === null)));
  Object.values(r).forEach(x => x.T.forEach((t, i) => { assert(t >= M.ROOM - 1e-6 && t <= M.HOT); if (i) assert(t <= x.T[i - 1] + 1e-6, 'heat only goes from hot to cool'); }));
});
test('stepping a rod in small or big steps gives the same answer', () => { const a = M.rod('steel'), b = M.rod('steel'); a.step(300); for (let i = 0; i < 300; i++) b.step(1); assert(Math.abs(a.at(0.05) - b.at(0.05)) < 0.2); });
test('touch: metal feels cooler than wood at 22 °C and hotter at 45 °C', () => { assert(M.touch('steel', 22) < 24 && M.touch('wood', 22) > 29); assert(M.touch('steel', 45) > 43 && M.touch('wood', 45) < 37); });
test('cans: black warms and cools fastest, shiny slowest; white is slow in the sun but cools like black', () => {
  const sun = k => last(M.can(k, 22, true, 40)), cool = k => last(M.can(k, 80, false, 40));
  assert(sun('black') > sun('shiny') + 7 && sun('black') > sun('white') + 6); assert(cool('black') < cool('shiny') - 10); assert(cool('white') - cool('black') < 2);
});
test('a ball with no air still cools, but slower', () => { const a = last(M.ball(200, true, 30)), v = last(M.ball(200, false, 30)); assert(v < 140 && a < v - 20); });
test('nothing cools below the room', () => { ['shiny', 'black', 'white'].forEach(k => assert(last(M.can(k, 80, false, 3000)) >= M.ROOM - 0.01)); assert(last(M.ball(200, true, 2000)) >= M.ROOM - 0.01); });
test('the three cups match the sample results in the Stage 4 workbook', () => { const book = { wool: [60, 56, 53, 50, 48], foil: [60, 54, 50, 46, 43], nothing: [60, 52, 46, 41, 37] }; Object.keys(book).forEach(k => { const c = M.cup(k, 20); book[k].forEach((v, i) => assert(Math.abs(c[i * 5] - v) < 2.6, `${k} ${i * 5} min ${c[i * 5]}`)); }); });
test('foil helps next to air or a vacuum, and does nothing when it touches wool or foam', () => {
  ['none', 'air', 'vacuum'].forEach(g => assert(M.leaks(D('steel', g, true, 'foam'), true).total < M.leaks(D('steel', g, false, 'foam'), true).total * 0.8, g));
  ['wool', 'foam'].forEach(g => assert.strictEqual(M.leaks(D('steel', g, true, 'foam'), true).total, M.leaks(D('steel', g, false, 'foam'), true).total));
});
test('a vacuum stops convection and conduction between the walls, not radiation', () => { const l = M.leaks(D('steel', 'vacuum', false, 'foam'), true); assert.strictEqual(l.convection, 0); assert(l.radiation > l.conduction); });
test('the heat that got through adds up to the heat the soup lost', () => M.all().forEach(d => { const r = M.run(d, 'soup', 3), kJ = r.kJ.conduction + r.kJ.convection + r.kJ.radiation; assert(Math.abs(kJ - (80 - r.T) * M.JOBS.soup.heat / 1000) < 0.01); assert(r.T > M.JOBS.soup.outside); }));
test('every mission can be done, but not by luck', () => M.MISSIONS.forEach((m, i) => { const can = M.all().filter(d => M.cost(d) <= m.budget), ok = can.filter(d => M.passed(m, M.run(d, m.job, m.hours))); assert(ok.length >= 1 && ok.length <= can.length * 0.3, `mission ${i + 1}: ${ok.length} of ${can.length}`); }));
test('every container that passes the soup mission also passes the ice mission', () => { const [a, b] = M.MISSIONS; M.all().filter(d => M.cost(d) <= a.budget && M.passed(a, M.run(d, a.job, a.hours))).forEach(d => assert(M.passed(b, M.run(d, b.job, b.hours)), JSON.stringify(d))); });

const go = (t, secs) => { while (t.clock < secs) t.step(1 / 30); return t; };
test('heating below makes the water rise above the heater and sink elsewhere', () => {
  const l = F.water('left'), r = F.water('right'), m = F.water('middle');
  for (const s of [8, 16, 24]) { [l, r, m].forEach(t => go(t, s)); assert(l.speed(0.18, 0.5)[1] < 0 && l.speed(0.85, 0.5)[1] > 0 && l.speed(0.5, 0.1)[0] > 0, `left ${s}`); assert(r.speed(0.82, 0.5)[1] < 0 && r.speed(0.15, 0.5)[1] > 0, `right ${s}`); assert(m.speed(0.5, 0.5)[1] < 0 && m.speed(0.1, 0.5)[1] > 0 && m.speed(0.9, 0.5)[1] > 0, `middle ${s}`); }
});
test('heating at the top leaves the bottom cool and still', () => { const t = go(F.water('top'), 24), b = go(F.water('middle'), 24); assert(t.average(0.8, 1) < 20.5); assert(t.average(0, 0.1) > 21); assert(Math.abs(t.speed(0.5, 0.9)[0]) < 0.003 && t.flow() < b.flow() * 0.2); });
test('no water is hotter than its heater', () => { const t = go(F.water('middle'), 12); assert(Math.max(...t.T) <= 81 && Math.min(...t.T) > 19); });
test('a cooler near the ceiling cools the whole room; one on the floor only cools the floor', () => {
  const room = y => go(F.room(y), 24), hi = room('high'), lo = room('low');
  assert(hi.average(0.1, 0.5) < lo.average(0.1, 0.5) - 3, `${hi.average(0.1, 0.5)} ${lo.average(0.1, 0.5)}`); assert(lo.average(0.85, 1) < lo.average(0, 0.4) - 3);
});
test('the conducting cross: copper, aluminium, brass, then steel, with clear gaps, whatever the step size', () => {
  const c = M.cross(), t = M.CROSS.map(k => { c[k].step(600); return c[k].drops[0]; }); assert(t.every(v => v > 20 && v < 300)); t.slice(1).forEach((v, i) => assert(v > t[i] + 5, t.join()));
  const d = M.cross().steel; for (let i = 0; i < 600; i++) d.step(1); assert(Math.abs(d.drops[0] - t[3]) < 3);
});
test('the tent: a tarp that touches helps a little, a gap helps a lot, a shiny tarp helps most', () => {
  const T = f => H.tent(f).air; assert(T('none') > T('touching') + 1 && T('touching') < T('none') - 1); assert(T('above') < T('touching') - 6); assert(T('shiny') < T('above') && T('shiny') >= H.NOON.air);
  Object.keys(H.FLIES).forEach(f => { const r = H.tent(f); assert(r.roof >= r.air); if (r.tarp !== null) assert(r.tarp >= r.roof); });
});
test('the house: the heat that goes in is the heat that comes out, over one settled day', () => ['summer', 'winter'].forEach(n => [[], ['batts', 'brick', 'wallBatts']].forEach(l => {
  const p = H[n](l).points.slice(0, 288), net = p.reduce((s, q) => s + Object.values(q.flow).reduce((a, b) => a + b, 0) + q.heater, 0), size = p.reduce((s, q) => s + Object.values(q.flow).reduce((a, b) => a + Math.abs(b), 0), 0); assert(Math.abs(net) < size * 0.03, `${n} ${l} ${net / size}`);
})));
test('the house: what the page says about each change is true', () => {
  const hot = l => H.summer(l).hot, base = hot([]), keys = Object.keys(H.CHANGES), rank = keys.slice().sort((a, b) => hot([a]) - hot([b]));
  assert(base > 41 && base < 50); assert.deepStrictEqual(rank.slice(0, 3).sort(), ['batts', 'colour', 'double']); assert.strictEqual(rank[0], 'batts');
  assert(hot(['wallBatts']) >= base, 'wall insulation alone does not cool it'); assert(hot(['batts', 'colour', 'shade', 'wallBatts']) < hot(['batts', 'colour', 'shade']), 'but it helps once the roof is fixed');
  assert(H.summer([]).points.some(p => p.sheet > 70)); assert(H.winter(['colour']).kWh > H.winter([]).kWh); assert(H.winter(['batts']).kWh < H.winter([]).kWh - 10); assert(hot(['brick', 'night']) < hot(['brick']) - 1);
  const big = H.summer([]).points[180].flow; assert(big.roof > big.sun && big.roof > 0 && big.wall < 0);
});
test('the house challenge can be done in many ways, with and without brick, but not by luck', () => {
  const K = Object.keys(H.CHANGES), all = []; for (let m = 0; m < 1 << K.length; m++) { const l = K.filter((k, i) => m >> i & 1); if (!H.clash(l) && H.price(l) <= H.TOKENS) all.push(l); }
  const cool = all.filter(l => H.summer(l).hot <= H.GOAL.hot), both = cool.filter(l => H.winter(l).kWh <= H.GOAL.kWh); assert(cool.length < all.length * 0.2); assert(both.length >= 6 && both.some(l => l.includes('brick')) && both.some(l => !l.includes('brick')), `${cool.length} ${both.length} of ${all.length}`);
});
console.log(`${n} tests passed`);
