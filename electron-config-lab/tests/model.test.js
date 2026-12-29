const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');
const cfg = (z, q) => M.notation(M.config(z, q));

test('electron configurations for Z = 1 to 36, atoms and ions', () => {
  assert.strictEqual(cfg(11), '1s² 2s² 2p⁶ 3s¹');
  assert.strictEqual(cfg(26), '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶');
  assert.strictEqual(cfg(24), '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d⁵');
  assert.strictEqual(cfg(29), '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹ 3d¹⁰');
  assert.strictEqual(cfg(26, 3), '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵');
  assert.strictEqual(cfg(29, 1), '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰');
  assert.strictEqual(cfg(17, -1), '1s² 2s² 2p⁶ 3s² 3p⁶');
  assert.strictEqual(cfg(35), '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁵');
  for (let z = 1; z <= 36; z++) assert.strictEqual(M.config(z).reduce((a, b) => a + b, 0), z);
});
test('noble gas shorthand', () => {
  assert.strictEqual(M.shorthand(16), '[Ne] 3s² 3p⁴');
  assert.strictEqual(M.shorthand(18), '[Ne] 3s² 3p⁶');
  assert.strictEqual(M.shorthand(26, 2), '[Ar] 3d⁶');
  assert.strictEqual(M.shorthand(1), '1s¹');
});
test('reads typed configurations', () => {
  const same = (t, z, q) => { const r = M.parse(t); assert.strictEqual(r.error, undefined, t); assert.deepStrictEqual(r.counts, M.config(z, q), t); };
  same('1s2 2s2 2p4', 8); same('1s²2s²2p⁴', 8); same('1s22s22p4', 8); same('[He] 2s2 2p4', 8); same('[Ar] 3d6 4s2', 26); same('[ar]4s1 3d10', 29); same('[Ar] 3d10 4s2 4p5', 35);
  assert.match(M.parse('1s3').error, /only hold 2/);
  assert.match(M.parse('1s2 1s2').error, /twice/);
  assert.match(M.parse('[Ne] two').error, /couldn’t read/);
  assert.match(M.parse('5s1').error, /no 5s/);
});
test('the checker spots the usual mistakes', () => {
  assert.strictEqual(M.check(M.spread(M.config(8)), 8, 0), '');
  const paired = M.spread(M.config(8)); paired[2] = [2, 2, 0];
  assert.match(M.check(paired, 8, 0), /Hund/);
  const early = M.spread(M.config(19)); early[5] = [0]; early[6] = [1, 0, 0, 0, 0];
  assert.match(M.check(early, 19, 0), /lowest energy.*4s/);
  assert.match(M.check(M.spread([2, 2, 6, 2, 6, 2, 4, 0]), 24, 0), /exception/);
  assert.match(M.check(M.spread([2, 2, 6, 2, 6, 2, 4, 0]), 26, 2), /4s electrons first/);
  assert.match(M.check(M.spread(M.config(10)), 11, 0), /placed 10/);
});
test('position in the periodic table', () => {
  assert.deepStrictEqual([M.block(2), M.block(11), M.block(17), M.block(26), M.block(30), M.block(31)], ['s', 's', 'p', 'd', 'd', 'p']);
  assert.deepStrictEqual([M.group(16), M.period(16), M.group(26), M.period(26)], [16, 3, 8, 4]);
});
test('the big jump in successive ionisation energies shows the group', () => {
  const outer = list => { let best = 0, at = 0; for (let i = 0; i < list.length - 1; i++) { const r = list[i + 1] / list[i]; if (r > best) { best = r; at = i + 1; } } return at; };
  // among the first nine, the biggest ratio is the jump from the outer shell to the next one in
  assert.deepStrictEqual(['Na', 'Mg', 'Al', 'X'].map(k => outer(M.SUCCESSIVE[k].slice(0, 9))), [1, 2, 3, 4]);
});
test('orbital clouds have the right shape', () => {
  const px = M.cloud('px', 400), mean = i => px.reduce((s, p) => s + Math.abs(p[i]), 0) / px.length;
  assert.ok(mean(0) > 1.6 * mean(1) && mean(0) > 1.6 * mean(2));
  assert.strictEqual(M.cloud('dxy', 100).length, 100);
  assert.deepStrictEqual(M.cloud('s', 20), M.cloud('s', 20));
});
