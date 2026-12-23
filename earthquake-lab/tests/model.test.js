const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

test('waves arrive in the order P, S, Love, Rayleigh', () => {
  const times = M.ORDER.map(k => M.arrival(1000, k));
  assert.deepStrictEqual([...times].sort((a, b) => a - b), times);
});

test('each wave moves the ground in its own direction', () => {
  const at = k => M.groundMotion(k, 0.3, 0, 20.13);
  assert.ok(at('P').dy === 0 && at('P').dz === 0);
  assert.ok(at('S').dx === 0 && at('S').dy === 0);
  assert.ok(at('L').dx === 0 && at('L').dz === 0);
  assert.ok(at('R').dy === 0 && (at('R').dx !== 0 || at('R').dz !== 0));
});

test('shaking is stronger when bigger, closer and on soft ground', () => {
  assert.ok(M.intensity(7, 50, 10, 'rock') > M.intensity(6, 50, 10, 'rock'));
  assert.ok(M.intensity(6, 20, 10, 'rock') > M.intensity(6, 200, 10, 'rock'));
  assert.ok(M.intensity(6, 50, 10, 'soft') > M.intensity(6, 50, 10, 'rock'));
  assert.strictEqual(M.describe(1).roman, 'I');
});

test('shake table: protection helps, extra weight on the roof does not', () => {
  const run = (kind, picks, q) => M.shake(M.design(kind, picks), q);
  assert.strictEqual(run('house', [], 'jolt').verdict, 'Collapsed');
  for (const k of ['ropes', 'tyres']) assert.ok(run('house', [k], 'jolt').score < 50, k);
  assert.ok(run('house', ['ropes', 'stones'], 'jolt').score > run('house', ['ropes'], 'jolt').score);
  const tower = run('tower', [], 'roll').score;
  assert.ok(run('tower', [], 'jolt').score < 10, 'fast jolts barely move a tall tower');
  for (const k of Object.keys(M.TOWER_OPTIONS)) assert.ok(run('tower', [k], 'roll').score < tower, k);
});

test('speed tests: no S waves in fluids, lead is dense but slow', () => {
  assert.strictEqual(M.travelMs('water', 'S'), null);
  assert.ok(M.MATERIALS.lead.density > M.MATERIALS.aluminium.density);
  assert.ok(M.travelMs('lead', 'P') > M.travelMs('aluminium', 'P'));
});

test('the S minus P gap gives the distance', () => {
  const d = 210;
  assert.ok(Math.abs(M.distanceFromLag(d / M.LOCAL.vs - d / M.LOCAL.vp) - d) < 1e-9);
});

test('rays through the real Earth: shadow zones and realistic times', () => {
  const t = (w, d) => { const a = M.arrivalAt('inner', w, d); return a && a.time / 60; };
  assert.ok(Math.abs(t('P', 30) - 6.2) < 0.4);
  assert.ok(Math.abs(t('P', 90) - 13.0) < 0.5);
  assert.ok(Math.abs(t('S', 90) - 23.9) < 1.0);
  assert.strictEqual(t('S', 125), null);
  assert.ok(M.arrivalAt('inner', 'P', 125).faint);
  assert.strictEqual(t('P', 102), null);
  assert.strictEqual(M.arrivalAt('liquid', 'P', 125), null);
});

test('only the layered model with a solid inner core matches all the data', () => {
  assert.strictEqual(M.mismatches('inner').length, 0);
  assert.ok(M.mismatches('liquid').length > 0);
  assert.ok(M.mismatches('gradual').length > M.mismatches('liquid').length);
  assert.ok(M.mismatches('uniform').length >= M.mismatches('gradual').length);
});
