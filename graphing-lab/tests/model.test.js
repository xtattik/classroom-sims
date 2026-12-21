// Tests for the Graphing Lab model. Run: node graphing-lab/tests/model.test.js
'use strict';
const assert = require('assert');
const M = require('../model.js');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }

test('every data set is complete: x values match every series, and exactly one best graph', () => {
  Object.values(M.DATA).forEach(ds => {
    assert.ok(ds.story && ds.title && ds.icon, ds.id);
    ds.series.forEach(s => assert.strictEqual(s.values.length, ds.x.values.length, ds.id + ' ' + s.name));
    if (ds.x.labels) assert.strictEqual(ds.x.labels.length, ds.x.values.length, ds.id + ' labels');
    assert.strictEqual(M.TYPE_IDS.filter(t => M.rate(ds, t).grade === 'best').length, 1, ds.id);
    M.TYPE_IDS.forEach(t => assert.ok(M.rate(ds, t).why.length > 20 && !/\{/.test(M.rate(ds, t).why), ds.id + ' ' + t));
  });
});

test('the right graph for each kind of data (Stage 4 Processing table)', () => {
  assert.strictEqual(M.bestType(M.DATA.fertiliser), 'column');
  assert.strictEqual(M.bestType(M.DATA.cooling), 'line');
  assert.strictEqual(M.bestType(M.DATA.bounce), 'scatter');
  assert.strictEqual(M.bestType(M.DATA.air), 'pie');
  assert.strictEqual(M.bestType(M.DATA.armspan), 'scatter');
  assert.deepStrictEqual(M.typesThatWork(M.DATA.armspan), ['scatter'], 'pairs of measurements must never be joined');
  assert.deepStrictEqual(M.typesThatWork(M.DATA.waste).sort(), ['column', 'pie']);
  assert.deepStrictEqual(M.typesThatWork(M.DATA.rainfall).sort(), ['column', 'line'], 'months override');
});

test('parts-of-a-whole data adds up to 100%', () => {
  Object.values(M.DATA).filter(d => d.kind === 'parts').forEach(d => assert.strictEqual(d.series[0].values.reduce((a, b) => a + b, 0), 100, d.id));
});

test('levels and reports only use data sets that exist; each report needs three different graphs', () => {
  [...M.LEVEL1, ...M.LEVEL2].forEach(id => assert.ok(M.DATA[id], id));
  M.REPORTS.forEach(r => {
    assert.strictEqual(r.parts.length, 3);
    assert.strictEqual(new Set(r.parts.map(id => M.bestType(M.DATA[id]))).size, 3, r.id);
  });
  assert.ok(M.LEVEL2.some(id => M.typesThatWork(M.DATA[id]).length > 1), 'level 2 has data where more than one graph works');
});

test('nice scales cover the data with about 5 to 10 even steps', () => {
  Object.values(M.DATA).forEach(ds => {
    const all = [].concat(...ds.series.map(s => s.values));
    const s = M.niceScale(Math.min(...all), Math.max(...all), true);
    const c = M.checkScale(s, Math.min(...all), Math.max(...all));
    assert.ok(c.covers && c.stepsOk, ds.id + ' ' + JSON.stringify(s) + JSON.stringify(c));
  });
});

test('checkScale catches a scale that is too short, too big, or uneven', () => {
  assert.strictEqual(M.checkScale({ min: 0, max: 60, step: 10 }, 38, 80).covers, false);
  assert.strictEqual(M.checkScale({ min: 0, max: 500, step: 50 }, 68, 152).mostSpace, false);
  assert.strictEqual(M.checkScale({ min: 0, max: 100, step: 1 }, 10, 90).stepsOk, false, '100 tiny steps');
  assert.ok(M.checkScale({ min: 0, max: 160, step: 20 }, 68, 152).ok);
});

test('pie angles: percentage x 3.6, adding to 360', () => {
  assert.deepStrictEqual(M.pieAngles([40, 30, 20, 10]), [144, 108, 72, 36]);
  assert.ok(Math.abs(M.pieAngles([78, 21, 1]).reduce((a, b) => a + b, 0) - 360) <= 1, 'rounding can add a degree');
});

test('lines of best fit: straight through straight data, curve for curved data', () => {
  const f = M.linFit(M.points(M.DATA.bounce));
  assert.ok(Math.abs(f(100) - 69) < 2);
  const q = M.quadFit(M.points(M.DATA.sugar));
  M.points(M.DATA.sugar).forEach(([x, y]) => assert.ok(Math.abs(q(x) - y) < 12, x + ' ' + q(x)));
});

function perfect(taskIndex) {
  const task = M.BUILD[taskIndex], ds = M.DATA[task.ds], type = M.bestType(ds);
  const all = [].concat(...ds.series.map(s => s.values));
  return {
    task, ds,
    st: {
      type, xVar: 'x', xLabel: M.label(ds.x.name, ds.x.unit), yLabel: M.label(ds.y.name, ds.y.unit), title: ds.title,
      xScale: M.niceScale(Math.min(...ds.x.values.map(Number).filter(isFinite)) || 0, Math.max(...ds.x.values.map(Number).filter(isFinite)) || 1, true),
      yScale: M.niceScale(Math.min(...all), Math.max(...all), true),
      plotted: ds.series.map(s => s.values.map((v, i) => [type === 'column' ? i : ds.x.values[i], v])),
      fit: ds.fit, key: true, angles: type === 'pie' ? M.pieAngles(ds.series[0].values) : [], plotWhat: 'avg'
    }
  };
}

test('a perfect graph scores full marks on every build task', () => {
  M.BUILD.forEach((t, i) => {
    const { task, st } = perfect(i);
    const r = M.markBuild(task, st);
    assert.ok(r.every(x => x.ok), t.id + ': ' + r.filter(x => !x.ok).map(x => x.id + ' ' + x.tip).join('; '));
  });
});

test('marking spots the common mistakes', () => {
  const { task, st } = perfect(1); // cooling line graph
  const bad = Object.assign({}, st, { fit: 'join', xLabel: 'Time', yScale: { min: 0, max: 60, step: 10 } });
  const r = Object.fromEntries(M.markBuild(task, bad).map(x => [x.id, x.ok]));
  assert.strictEqual(r.fit, false); assert.strictEqual(r.labels, false); assert.strictEqual(r.scale, false);
  // swapped axes
  const sw = M.markBuild(task, Object.assign({}, st, { xVar: 'y' }));
  assert.strictEqual(sw.find(x => x.id === 'axes').ok, false);
  // a point a whole step out
  const moved = JSON.parse(JSON.stringify(st)); moved.plotted[0][3][1] += st.yScale.step;
  assert.strictEqual(M.markBuild(task, moved).find(x => x.id === 'points').ok, false);
  // within a small square is fine
  const near = JSON.parse(JSON.stringify(st)); near.plotted[0][3][1] += st.yScale.step / 10;
  assert.strictEqual(M.markBuild(task, near).find(x => x.id === 'points').ok, true);
});

test('bounce task: plotting trial 1 instead of the averages is marked', () => {
  const { task, st } = perfect(2);
  const r = M.markBuild(task, Object.assign({}, st, { plotWhat: 'trial1' }));
  assert.strictEqual(r.find(x => x.id === 'repeats').ok, false);
});

test('two data sets need a key; pie angles that miss 360 are marked', () => {
  const h = perfect(3);
  assert.strictEqual(M.markBuild(h.task, Object.assign({}, h.st, { key: false })).find(x => x.id === 'key').ok, false);
  const p = perfect(4);
  const r = M.markBuild(p.task, Object.assign({}, p.st, { angles: [144, 108, 72, 30] }));
  assert.strictEqual(r.find(x => x.id === 'angles').ok, false);
  assert.ok(/360/.test(r.find(x => x.id === 'angles').tip));
});

test('label options include the right label once, plus wrong ones', () => {
  Object.values(M.DATA).forEach(ds => ['x', 'y'].forEach(a => {
    const o = M.labelOptions(ds, a);
    assert.strictEqual(o.filter(v => v === M.label(ds[a].name, ds[a].unit)).length, 1);
    assert.ok(o.length >= 3, ds.id + a);
  }));
});

console.log(`\n${passed} tests passed`);
