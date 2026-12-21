// Tests for the Circulation Lab model. Run: node circulation-lab/tests/model.test.js
'use strict';
const assert = require('assert');
const M = require('../model.js');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} not within ${tol} of ${b}`);

test('healthy at rest: about 70 bpm, 70 mL per beat, 5 L/min, 120/80', () => {
  const r = M.solve({});
  near(r.hr, 71, 2); near(r.sv, 70, 1); near(r.co, 5, 0.1); near(r.sys, 120, 2); near(r.dia, 80, 2);
  r.organs.forEach(o => assert.ok(o.status > 0.99, o.id));
  assert.deepStrictEqual(r.symptoms.map(s => s.id), ['none']);
});

test('cardiac output = heart rate x stroke volume, always', () => {
  const states = [{}, { activity: 'run' }, { weak: true, activity: 'walk' }, { lowBP: true, standing: 1 }, { anaemia: true, activity: 'run' }];
  states.forEach(s => { const r = M.solve(s); near(r.co, r.hr * r.sv / 1000, 1e-9); });
});

test('exercise: heart rate and output rise, muscles get most of the blood, healthy person keeps up', () => {
  const rest = M.solve({}), walk = M.solve({ activity: 'walk' }), run = M.solve({ activity: 'run' });
  assert.ok(rest.hr < walk.hr && walk.hr < run.hr);
  near(run.co, 15, 0.2);
  assert.ok(run.organ.muscle.flow / run.co > 0.75);
  near(run.organ.brain.flow, rest.organ.brain.flow, 0.01, 'brain flow stays steady');
  run.organs.forEach(o => assert.ok(o.status > 0.99, o.id));
  assert.ok(!run.symptoms.some(s => s.id === 'silent'), 'normal exercise BP is not flagged as high');
});

test('hardened arteries: top number up, bottom number not up, bigger pulse pressure, heart works harder', () => {
  const h = M.solve({}), r = M.solve({ hardened: true });
  assert.ok(r.sys >= 145, `sys ${r.sys}`); assert.ok(r.dia <= h.dia, `dia ${r.dia}`);
  assert.ok(r.pp > 1.7 * h.pp); assert.ok(r.workload > 1.2);
  assert.strictEqual(M.bpCategory(r.sys, r.dia), 'high');
});

test('high blood pressure: both numbers up, usually no symptoms', () => {
  const r = M.solve({ highBP: true });
  assert.ok(r.sys >= 140 && r.dia >= 90, `${r.sys}/${r.dia}`);
  assert.ok(r.symptoms.some(s => s.id === 'silent'));
  assert.ok(!r.symptoms.some(s => ['angina', 'dizzy', 'faint', 'tired'].includes(s.id)));
});

test('weak heart: smaller beats, faster rate at rest, cannot keep up on a walk, fluid in lungs', () => {
  const rest = M.solve({ weak: true }), walk = M.solve({ weak: true, activity: 'walk' });
  assert.ok(rest.sv < 50 && rest.hr > 90);
  assert.ok(walk.supply < 0.85, `supply ${walk.supply}`);
  assert.ok(walk.congestion > rest.congestion && rest.congestion > 0);
  assert.ok(walk.symptoms.some(s => s.id === 'breathless'));
});

test('low blood pressure: low at rest, standing up quickly drops it below fainting level; healthy person stays above', () => {
  const rest = M.solve({ lowBP: true }), stand = M.solve({ lowBP: true, standing: 1 }), healthyStand = M.solve({ standing: 1 });
  assert.ok(rest.map < 80 && rest.hr > 90);
  assert.ok(stand.map < 65);
  assert.ok(stand.symptoms.some(s => s.id === 'faint'));
  assert.ok(healthyStand.map > 70 && !healthyStand.symptoms.some(s => s.id === 'faint'));
});

test('anaemia: less oxygen per litre, heart beats faster at rest, runs short when running', () => {
  const h = M.solve({}), a = M.solve({ anaemia: true }), run = M.solve({ anaemia: true, activity: 'run' });
  assert.ok(a.cao2 < 0.65 * h.cao2);
  assert.ok(a.hr > 100);
  near(a.map, 93, 3, 'BP stays normal');
  assert.ok(run.supply < 0.85 && run.symptoms.some(s => s.id === 'tired'));
});

test('flow through a narrowed artery: small plaques barely matter, big ones matter a lot (resistance ~ 1/r^4)', () => {
  const f = n => M.maxFlowFactor('heart', n);
  assert.ok(f(0.3) > 0.97 * f(0), 'a 30% narrowing changes the maximum by less than 3%');
  assert.ok(f(0.7) < 0.6 * f(0));
  assert.ok(f(0.9) < 0.1 * f(0));
  assert.strictEqual(f(1), 0);
  for (let n = 0; n < 0.95; n += 0.05) assert.ok(f(n + 0.05) <= f(n) + 1e-12, 'never increases with narrowing');
});

test('clogged coronary artery (72%): fine at rest and walking, angina when running; a clot = heart attack', () => {
  const s = { plaque: 'heart', narrow: 0.72 };
  assert.ok(M.solve(Object.assign({ activity: 'rest' }, s)).organ.heart.status > 0.99);
  assert.ok(M.solve(Object.assign({ activity: 'walk' }, s)).organ.heart.status > 0.93);
  const run = M.solve(Object.assign({ activity: 'run' }, s));
  assert.ok(run.organ.heart.status < 0.93 && run.symptoms.some(x => x.id === 'angina'));
  const clot = M.solve({ plaque: 'heart', narrow: 1 });
  assert.strictEqual(clot.organ.heart.status, 0);
  assert.ok(clot.symptoms.some(x => x.id === 'attack' && x.severe));
});

test('hardened arteries or high BP make a narrowed coronary artery worse (heart needs more oxygen)', () => {
  const base = M.solve({ plaque: 'heart', narrow: 0.72, activity: 'walk' }).organ.heart.status;
  const hard = M.solve({ plaque: 'heart', narrow: 0.72, activity: 'walk', hardened: true }).organ.heart.status;
  assert.ok(hard < base);
});

test('clogged leg artery: pain when walking that goes at rest; carotid block = stroke', () => {
  const s = { plaque: 'muscle', narrow: 0.75 };
  const rest = M.solve(s), walk = M.solve(Object.assign({ activity: 'walk' }, s));
  assert.ok(rest.organ.muscle.status > 0.99 && !rest.symptoms.some(x => x.id === 'claudication'));
  assert.ok(walk.symptoms.some(x => x.id === 'claudication'));
  assert.ok(walk.organ.brain.status > 0.99 && walk.organ.heart.status > 0.99, 'other organs unaffected');
  const stroke = M.solve({ plaque: 'brain', narrow: 1 });
  assert.ok(stroke.symptoms.some(x => x.id === 'stroke'));
});

test('every mystery patient shows a clue at rest or on a test, and their answer is a listed option', () => {
  M.PATIENTS.forEach(p => {
    assert.ok(M.ANSWERS.includes(p.answer), p.id);
    const tests = ['rest', 'walk', 'run'].map(a => M.solve(Object.assign({ activity: a }, p.cond)));
    if (p.standTest) tests.push(M.solve(Object.assign({ standing: 1 }, p.cond)));
    const clue = tests.some(r => r.symptoms.some(s => s.id !== 'none') || M.bpCategory(r.sys, r.dia) === 'high');
    assert.ok(clue, p.id);
  });
});

test('every condition has the explanation fields', () => {
  ['plaque', 'hardened', 'weak', 'highBP', 'lowBP', 'anaemia'].forEach(k => {
    ['name', 'what', 'effect', 'risks', 'reduce'].forEach(f => assert.ok(M.CONDITIONS[k][f], k + '.' + f));
  });
});

console.log(`\n${passed} tests passed`);
