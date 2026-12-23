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
