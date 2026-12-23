const test = require('node:test');
const assert = require('node:assert');
const M = require('../model.js');

// repeatable random numbers
function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function run(settings, seed) { const s = M.create(settings, rng(seed)); while (!s.over) M.step(s); return s; }
const mean = (cover, key) => { const p = M.PRESETS[key]; let t = 0; for (let i = 0; i < 4; i++) t += M.caughtShare(run({ infectRisk: p.infectRisk, recovTime: p.recovTime, lethality: p.lethality, reinfection: 0, vaccinated: cover }, 11 + i * 101)); return t / 4; };

test('herd immunity formulas', () => {
  assert.strictEqual(M.herdThreshold(4), 0.75);
  assert.strictEqual(M.herdThreshold(1), 0);
  assert.ok(Math.abs(M.coverageNeeded(5, 90) - 0.8 / 0.9) < 1e-9);
});

test('vaccinates the asked share, leaving the first cases sick', () => {
  const s = M.create({ vaccinated: 60 }, rng(1)), c = M.counts(s);
  assert.strictEqual(c.V, 300);
  assert.strictEqual(c.I, 3);
  assert.strictEqual(c.S, 197);
});

test('an imperfect vaccine protects only some of those who get it', () => {
  const s = M.create({ vaccinated: 80, effectiveness: 50 }, rng(2)), c = M.counts(s);
  assert.strictEqual(s.agents.filter(a => a.jab).length, 400);
  assert.ok(c.V > 160 && c.V < 240);
});

for (const [key, low, high] of [['covid', 20, 85], ['measles', 50, 98], ['ebola', 0, 80]]) {
  test(key + ': outbreaks take off well below the threshold and fizzle above it', () => {
    assert.ok(mean(low, key) > 0.6, 'below: ' + mean(low, key));
    assert.ok(mean(high, key) < 0.12, 'above: ' + mean(high, key));
  });
}
