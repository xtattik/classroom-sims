// Tests for the Fair Test Lab model. Run: node fair-test/tests/model.test.js
'use strict';
const assert = require('assert');
const M = require('../model.js');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} not within ${tol} of ${b}`);
const T = (settings, method, measured) => ({ settings, method, measured });

test('Level 1: every experiment has 6 cards, one independent, one dependent, the rest controlled', () => {
  assert.ok(M.LEVEL1.length >= 6);
  M.LEVEL1.forEach(e => {
    assert.strictEqual(e.cards.length, 6, e.id);
    const count = c => e.cards.filter(x => x.c === c).length;
    assert.strictEqual(count('iv'), 1, e.id + ' iv'); assert.strictEqual(count('dv'), 1, e.id + ' dv');
    assert.strictEqual(count('cv'), 4, e.id + ' cv');
    assert.ok(e.q && e.icon, e.id);
  });
});

test('Level 2: stories include uncontrolled variables with reasons and a follow-up whose answer exists', () => {
  assert.ok(M.LEVEL2.length >= 6);
  M.LEVEL2.forEach(e => {
    assert.strictEqual(e.cards.length, 6, e.id);
    e.cards.forEach(c => assert.ok(M.BINS[c.c], e.id + ' bad bin ' + c.c));
    assert.strictEqual(e.cards.filter(x => x.c === 'iv').length, 1, e.id);
    assert.strictEqual(e.cards.filter(x => x.c === 'dv').length, 1, e.id);
    const uv = e.cards.filter(x => x.c === 'uv');
    assert.ok(uv.length >= 1, e.id + ' needs an uncontrolled card');
    uv.forEach(c => assert.ok(c.why, e.id + ' uv card needs a why'));
    assert.ok(e.follow.opts.some(o => o.id === e.follow.correct), e.id + ' follow answer');
    assert.ok(e.story && e.follow.explain, e.id);
  });
});

test('Level 3: each flawed plan has a flaw and a fix question whose answers exist', () => {
  assert.ok(M.LEVEL3.length >= 6);
  M.LEVEL3.forEach(p => {
    ['flaw', 'fix'].forEach(k => {
      assert.ok(p[k].opts.some(o => o.id === p[k].correct), p.id + ' ' + k);
      assert.ok(p[k].explain, p.id + ' ' + k + ' explain');
    });
    assert.ok(p.method.length && p.table.head.length && p.table.rows.length, p.id);
    p.table.rows.forEach(r => assert.strictEqual(r.length, p.table.head.length, p.id + ' table row length'));
  });
});

test('Card ids within each experiment are unique by text', () => {
  [...M.LEVEL1, ...M.LEVEL2].forEach(e => assert.strictEqual(new Set(e.cards.map(c => c.t)).size, e.cards.length, e.id));
});

test('Pendulum: length changes the swing time, mass does not', () => {
  const inv = M.INVESTIGATIONS.pendulum;
  near(inv.value({ length: 100, mass: 100 }), 2.007, 0.01);
  assert.ok(inv.value({ length: 80, mass: 50 }) > inv.value({ length: 30, mass: 50 }) * 1.5);
  assert.strictEqual(inv.value({ length: 50, mass: 50 }), inv.value({ length: 50, mass: 200 }));
});

test('Dissolving: hotter water and faster stirring both shorten the time', () => {
  const v = M.INVESTIGATIONS.dissolve.value;
  near(v({ temp: 20, stir: 'none' }), 150, 1e-9);
  assert.ok(v({ temp: 80, stir: 'none' }) < v({ temp: 20, stir: 'none' }) / 3);
  assert.ok(v({ temp: 20, stir: 'fast' }) < v({ temp: 20, stir: 'slow' }));
});

test('Timing 10 swings is far more precise than timing 1', () => {
  const sd = method => {
    const r = M.rng(7), xs = [];
    for (let i = 0; i < 400; i++) xs.push(M.runTrial('pendulum', { length: 50, mass: 100 }, method, r).measured);
    const m = xs.reduce((a, b) => a + b, 0) / xs.length;
    return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
  };
  assert.ok(sd('one') > sd('ten') * 4, `one ${sd('one')} ten ${sd('ten')}`);
});

test('fairPairs finds pairs where only the factor changed; unfairPairs finds the rest', () => {
  const trials = [T({ length: 50, mass: 100 }, 'one', 1.4), T({ length: 80, mass: 100 }, 'one', 1.8), T({ length: 80, mass: 200 }, 'one', 1.8), T({ length: 50, mass: 100 }, 'ten', 1.42)];
  assert.deepStrictEqual(M.fairPairs('pendulum', trials, 'length'), [[0, 1]]);
  assert.deepStrictEqual(M.fairPairs('pendulum', trials, 'mass'), [[1, 2]]);
  assert.deepStrictEqual(M.unfairPairs('pendulum', trials, 'length'), [[0, 2], [1, 3], [2, 3]]);
});

test('Judge: with no fair comparison only "can\'t tell" is right', () => {
  const trials = [T({ temp: 20, stir: 'none' }, 'sensor', 150), T({ temp: 80, stir: 'fast' }, 'sensor', 9)];
  ['yes', 'no'].forEach(a => assert.strictEqual(M.judge('dissolve', trials, 'stir', a).ok, false));
  const r = M.judge('dissolve', trials, 'stir', 'cant');
  assert.ok(r.ok); assert.strictEqual(r.verdict, 'none'); assert.strictEqual(r.unfair.length, 1);
});

test('Judge: a clear real effect needs "yes"; a precise no-effect needs "no"', () => {
  const trials = [T({ length: 30, mass: 100 }, 'ten', 1.10), T({ length: 80, mass: 100 }, 'ten', 1.79), T({ length: 80, mass: 200 }, 'ten', 1.80)];
  const L = M.judge('pendulum', trials, 'length', 'yes');
  assert.strictEqual(L.verdict, 'effect'); assert.ok(L.ok);
  assert.strictEqual(M.judge('pendulum', trials, 'length', 'no').ok, false);
  const m = M.judge('pendulum', trials, 'mass', 'no');
  assert.strictEqual(m.verdict, 'noeffect'); assert.ok(m.ok);
});

test('Judge names the pair with the biggest difference', () => {
  const trials = [T({ length: 50, mass: 100 }, 'ten', 1.42), T({ length: 60, mass: 100 }, 'ten', 1.55), T({ length: 100, mass: 100 }, 'ten', 2.01)];
  const r = M.judge('pendulum', trials, 'length', 'yes');
  assert.deepStrictEqual(r.pair, [0, 2]); near(r.biggest, 0.59, 1e-9);
});

test('Judge: a big difference from a sloppy single swing timing on mass is flagged as noise', () => {
  const trials = [T({ length: 50, mass: 50 }, 'one', 1.2), T({ length: 50, mass: 200 }, 'one', 1.7)];
  const r = M.judge('pendulum', trials, 'mass', 'yes');
  assert.strictEqual(r.verdict, 'noise'); assert.strictEqual(r.ok, false);
  assert.ok(M.judge('pendulum', trials, 'mass', 'cant').ok);
});

test('Simulated full run: 10-swing timings at several lengths give g close to 9.8', () => {
  const r = M.rng(3), trials = [];
  [30, 50, 70, 90].forEach(L => { for (let i = 0; i < 3; i++) trials.push(M.runTrial('pendulum', { length: L, mass: 100 }, 'ten', r)); });
  const g = M.estimateG(trials);
  near(g.g, 9.8, 0.5); assert.strictEqual(g.n, 12);
  assert.strictEqual(M.estimateG([trials[0], trials[1]]), null, 'one length only gives no estimate');
});

test('repeatSpread and groupMeans group repeats of the same settings and method', () => {
  const trials = [T({ temp: 20, stir: 'none' }, 'eye', 140), T({ temp: 20, stir: 'none' }, 'eye', 160), T({ temp: 50, stir: 'none' }, 'eye', 70)];
  assert.deepStrictEqual(M.repeatSpread(trials), { spread: 20, repeats: 1 });
  const g = M.groupMeans(trials);
  assert.strictEqual(g.length, 2); near(g[0].mean, 150, 1e-9);
});

console.log(`\n${passed} tests passed`);
