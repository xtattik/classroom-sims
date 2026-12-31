const test = require('node:test'), assert = require('node:assert'), M = require('../model.js');
const near = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} is not ${b}`);
test('wave speed: jet speed in deep water, slower than a cyclist near the beach', () => { near(M.kmh(4000), 713, 2); near(M.kmh(10), 35.7, 0.2); });
test('waves grow as the water gets shallower', () => { near(M.green(0.6, 4000, 10), 2.68, 0.02); assert.ok(M.green(1, 4000, 100) < M.green(1, 4000, 10)); });
test('crossing times are close to the real ones', () => { near(M.crossing('nz').hours, 2.4, 0.4); near(M.crossing('chile').hours, 14.7, 1); near(M.crossing('java').hours, 2.5, 0.5); Object.keys(M.QUAKES).forEach(k => assert.ok(M.crossing(k).buoy < M.crossing(k).hours)); });
test('away and dist agree, and 270 degrees is west', () => { const p = M.away([151, -34], 500, 270); near(M.dist([151, -34], p), 500, 1); assert.ok(p[0] < 151); });
test('Bureau categories', () => [[62, 0], [63, 1], [89, 2], [118, 3], [160, 4], [199, 4], [200, 5]].forEach(([w, c]) => assert.equal(M.cat(w), c)));
test('a cyclone needs warm water, distance from the equator and low shear', () => {
  const end = (...a) => M.grow(...a)[144][1]; assert.ok(M.cat(end(29, 15, 0, 0)) >= 4); assert.equal(M.cat(end(25, 15, 0, 0)), 0); assert.equal(M.cat(end(29, 2, 0, 0)), 0); assert.equal(M.cat(end(29, 15, 1, 0)), 0);
  assert.equal(M.cat(end(27, 15, 0, 0)), 2); assert.ok(end(30, 15, 0, 96) < 60); assert.equal(M.cat(end(30.5, 15, 0, 0)), 5);
});
test('warnings follow the 24 and 48 hour rule and get stronger as it comes closer', () => {
  const rank = { none: 0, watch: 1, warning: 2 }; M.TOWNS.forEach(t => assert.ok(M.galesBy(M.BULLETINS[0], t[0]) > 0)); const T = M.BULLETINS.map(b => M.level(b, 'Townsville')); T.reduce((a, b) => { assert.ok(rank[b] >= rank[a], T.join()); return b; }); assert.equal(T[3], 'warning');
  assert.ok(M.dist(M.LANDFALL.at, [146.82, -19.26]) < M.GALES); assert.ok(M.dist(M.LANDFALL.at, [145.25, -15.47]) > M.GALES);
});
