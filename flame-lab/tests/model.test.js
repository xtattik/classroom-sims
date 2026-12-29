const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('sodium masks potassium until blue glass removes the yellow', () => {
  assert.deepStrictEqual(M.flameColour(['Na', 'K'], false), M.METALS.Na.rgb);
  assert.deepStrictEqual(M.flameColour(['Na', 'K'], true), M.flameColour(['K'], true));
});

test('the visible hydrogen lines are the falls to level 2', () => {
  const got = [];
  for (let lo = 1; lo <= 3; lo++) for (let hi = lo + 1; hi <= 6; hi++) if (M.visible(M.wavelength(hi, lo))) got.push([hi, lo, Math.round(M.wavelength(hi, lo))]);
  assert.deepStrictEqual(got, [[3, 2, 656], [4, 2, 486], [5, 2, 434], [6, 2, 410]]);
});

test('no element’s lines are hidden inside another’s set, so answers are unique', () => {
  const E = Object.keys(M.METALS);
  for (const a of E) for (const b of E) if (a !== b) assert.ok(!M.METALS[a].lines.every(l => M.METALS[b].lines.includes(l)), a + b);
});

test('electron configurations for Z = 1 to 36, atoms and ions', () => {
  const cfg = (z, q) => M.notation(M.config(z, q));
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
test('the checker spots the usual mistakes', () => {
  assert.strictEqual(M.check(M.spread(M.config(8)), 8, 0), '');
  const paired = M.spread(M.config(8)); paired[2] = [2, 2, 0];
  assert.match(M.check(paired, 8, 0), /Hund/);
  const early = M.spread(M.config(19)); early[5] = [0]; early[6] = [1, 0, 0, 0, 0];
  assert.match(M.check(early, 19, 0), /lowest energy.*4s/);
  const cr = M.spread([2, 2, 6, 2, 6, 2, 4, 0]);
  assert.match(M.check(cr, 24, 0), /exception/);
  assert.match(M.check(M.spread([2, 2, 6, 2, 6, 2, 4, 0]), 26, 2), /4s electrons first/);
  assert.match(M.check(M.spread(M.config(10)), 11, 0), /placed 10/);
});
test('position in the periodic table', () => {
  assert.deepStrictEqual([M.block(2), M.block(11), M.block(17), M.block(26), M.block(30), M.block(31)], ['s', 's', 'p', 'd', 'd', 'p']);
  assert.deepStrictEqual([M.group(1), M.group(2), M.group(8), M.group(12), M.group(19), M.group(26), M.group(36)], [1, 18, 16, 2, 1, 8, 18]);
});
