// Run: node vectors-torque/tests/model.test.js
'use strict';
const assert = require('assert'), M = require('../model.js');
let n = 0; const test = (name, f) => { f(); n++; console.log('ok ' + name); }, near = (a, b, t, m) => assert(Math.abs(a - b) <= (t || 1e-6), `${m || ''} ${a} is not ${b}`);
test('adding arrows', () => { const r = M.add([M.vec(300, 0), M.vec(400, 90)]); near(r.size, 500); near(r.deg, 53.13, 0.01); near(M.add([M.vec(300, 30), M.vec(300, -30)]).size, 519.6, 0.1); near(M.add([M.vec(300, 60), M.vec(300, -60)]).size, 300); });
test('every tug goal can be reached with the sliders, and none is met at the start', () => {
  const met = {}; for (let fa = 100; fa <= 500; fa += 50) for (let fb = 100; fb <= 500; fb += 50) for (let a = 0; a <= 90; a += 5) for (let b = 0; b <= 90; b += 5) M.TUG_GOALS.forEach(g => { if (g.ok({ fa, fb, a, b })) met[g.key] = (met[g.key] || 0) + 1; });
  M.TUG_GOALS.forEach(g => { assert(met[g.key], g.key); assert(!g.ok({ fa: 300, fb: 300, a: 30, b: 30 }), g.key); }); console.log('   ', met);
});
test('sled: parts, support force and lifting off', () => { const s = M.sled(200, 60); near(s.x, 100); near(s.y, 173.2, 0.1); near(s.normal, 245 - 173.2, 0.1); assert(M.sled(200, -30).normal > 245); assert(M.sled(300, 60).lift); assert(!M.sled(240, 90).lift); near(M.sled(100, 45).x, 70.7, 0.1); });
test('river: the current changes the drift, not the crossing time', () => { const a = M.river({ boat: 4, current: 0, head: 0 }), b = M.river({ boat: 4, current: 3, head: 0 }); near(a.time, 25); near(b.time, 25); near(b.drift, 75); near(b.speed, 5); near(M.river({ boat: 4, current: 2, head: 30 }).drift, 0); assert(M.river({ boat: 4, current: 2, head: 30 }).time > 25); });
test('torque', () => { near(M.torque(0.4, 100, 90), 40); near(M.torque(0.4, 100, 30), 20); near(M.torque(0.4, 200, 180), 0, 1e-9); near(M.torque(0.2, 200, 90), M.BOLT); });
test('every seesaw level has a solution on the seats', () => {
  const seats = []; for (let x = -3; x <= 3; x += 0.5) if (x) seats.push(x);
  M.SEESAW.forEach(m => { const taken = m.fixed.map(f => f[1]), free = seats.filter(s => !taken.includes(s)); let k = 0; free.forEach(a => (m.place.length > 1 ? free.filter(b => b !== a) : [null]).forEach(b => { if (Math.abs(M.seesaw(m, [a, b])) < 1e-9) k++; })); assert(k >= 1, m.name); console.log('   ', m.name, k); });
});
test('crane', () => { assert(!M.crane({ load: 20, reach: 30, back: 6 }).tips); assert(M.crane({ load: 20, reach: 30, back: 2 }).tips); assert(!M.crane({ load: 0, reach: 5, back: 1 }).tips); assert(M.crane({ load: 0, reach: 5, back: 6 }).tips); assert(!M.crane({ load: 40, reach: 25, back: 10 }).tips); });
test('plank: readings add up, are equal in the middle, and it tips past B', () => { for (let x = 0; x <= 4; x += 0.5) near(M.plank(x).a + M.plank(x).b, 700); near(M.plank(2).a, 350); near(M.plank(4).a, 50); assert(!M.plank(4.3).tips); assert(M.plank(4.4).tips); });
test('each free-body answer passes, its net force matches, and wrong answers get help', () => M.BODIES.forEach(b => {
  const right = {}; b.ask.forEach(k => { right[k] = b.forces[k] ? b.forces[k][1] : 'none'; }); assert.strictEqual(M.checkBody(b, right), null, b.key); Object.values(b.forces).forEach(f => assert(b.ways.includes(f[1]), b.key));
  const net = M.bodyNet(b), way = net.size < 2 ? 'zero' : Math.abs(net.x) > Math.abs(net.y) ? (net.x > 0 ? 'right' : 'left') : (net.y > 0 ? 'up' : 'down'); assert.strictEqual(way, b.net, `${b.key} ${net.size}`); if (b.net === 'right') near(net.y, 0, 1);
  b.ask.forEach(k => ['none', ...b.ways].forEach(w => { if (w !== right[k]) assert(M.checkBody(b, Object.assign({}, right, { [k]: w })).length > 20); })); assert(M.checkBody(b, {}));
}));
{
  const w = M.mobile([[4, 5], [7, 4], [7, 9]], 41); near(w[1], 31.89, 0.01); near(w[2], 41.65, 0.01); near(w[3], 91.63, 0.01);
  M.mobileTorques([[4, 6], [6, 3], [4, 6]], 30, 20, 25, 50).forEach(v => near(v, 0, 1e-9));
  near(M.centreOfMass([[2, 0], [6, 4]]), 3, 1e-9);
  assert(!M.tipping(1, 1, 44).over); assert(M.tipping(1, 1, 46).over); near(M.tipping(1, 1, 45).rise, Math.SQRT1_2 - 0.5, 1e-9);
}
console.log(`${n} tests passed`);
