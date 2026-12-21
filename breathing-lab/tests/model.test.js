// Tests for the Breathing Lab model. Run: node breathing-lab/tests/model.test.js
'use strict';
const assert = require('assert');
const M = require('../model.js');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} not within ${tol} of ${b}`);

test('healthy at rest: 12 breaths of 0.5 L = 6 L/min, 98% oxygen, peak flow 450', () => {
  const r = M.solve({});
  near(r.rate, 12, 0.5); near(r.tidal, 0.5, 0.02); near(r.vent, 6, 0.2);
  near(r.sat, 0.98, 0.005); near(r.peakFlow, 450, 1); near(r.surface, 70, 0.5);
  assert.deepStrictEqual(r.symptoms.map(s => s.id), ['none']);
});

test('air per minute = rate x air per breath, always', () => {
  [{}, { activity: 'run' }, { asthma: true, attack: true }, { emphysema: true, activity: 'walk' }, { cf: true }, { pneumonia: true }]
    .forEach(s => { const r = M.solve(s); near(r.vent, r.rate * r.tidal, 1e-9); });
});

test('healthy exercise: more and deeper breaths, oxygen stays high', () => {
  const rest = M.solve({}), walk = M.solve({ activity: 'walk' }), run = M.solve({ activity: 'run' });
  assert.ok(rest.vent < walk.vent && walk.vent < run.vent);
  assert.ok(run.tidal > rest.tidal * 2);
  [walk, run].forEach(r => assert.ok(r.sat >= 0.97));
});

test('asthma attack narrows the bronchioles and drops peak flow; the reliever opens them again', () => {
  const calm = M.solve({ asthma: true }), attack = M.solve({ asthma: true, attack: true }), relieved = M.solve({ asthma: true, attack: true, reliever: true });
  assert.ok(calm.peakFlow > 0.8 * M.PEAK_FLOW, 'normal between attacks');
  assert.ok(attack.parts.width < 0.7);
  assert.ok(attack.peakFlow < 0.5 * M.PEAK_FLOW);
  assert.ok(attack.symptoms.some(s => s.id === 'attack'));
  assert.ok(relieved.peakFlow > attack.peakFlow * 1.4);
  assert.ok(!relieved.symptoms.some(s => s.id === 'attack'));
  assert.strictEqual(attack.surface, 70, 'asthma affects tubes, not alveoli');
});

test('asthma triggers: pollen, smoke and running', () => {
  const calm = M.solve({ asthma: true }).parts.width;
  [{ air: 'pollen' }, { air: 'smoke' }, { activity: 'run' }].forEach(t => assert.ok(M.solve(Object.assign({ asthma: true }, t)).parts.width < calm - 0.1, JSON.stringify(t)));
  assert.ok(M.solve({ air: 'pollen' }).parts.width > 0.99, 'no asthma: pollen does nothing');
});

test('emphysema: much less surface; fine-ish at rest, breathless walking', () => {
  const rest = M.solve({ emphysema: true }), walk = M.solve({ emphysema: true, activity: 'walk' });
  assert.ok(rest.surface < 30);
  assert.ok(rest.sat >= 0.93, 'rest ' + rest.sat);
  assert.ok(walk.sat < 0.92, 'walk ' + walk.sat);
  assert.ok(walk.symptoms.some(s => s.id === 'breathless'));
  assert.ok(rest.peakFlow < 0.75 * M.PEAK_FLOW, 'lungs lost their spring');
  assert.strictEqual(M.sounds({ emphysema: true }, rest).includes('quiet'), true);
});

test('bronchitis and smoking break the mucus escalator; quitting restores it', () => {
  const smoker = M.solve({ smoker: true }), br = M.solve({ bronchitis: true, smoker: true }), quit = M.solve({});
  assert.ok(smoker.parts.cilia < 0.5);
  assert.ok(br.parts.buildup > smoker.parts.buildup);
  assert.ok(br.symptoms.some(s => s.id === 'cough'));
  assert.ok(br.parts.width < 0.8);
  assert.ok(quit.parts.buildup === 0);
});

test('pneumonia: fluid in alveoli lowers oxygen and speeds breathing', () => {
  const r = M.solve({ pneumonia: true }), h = M.solve({});
  assert.ok(r.parts.fluid > 0.2);
  assert.ok(r.sat < h.sat - 0.02);
  assert.ok(r.rate > h.rate);
  assert.ok(r.symptoms.some(s => s.id === 'fever'));
});

test('cystic fibrosis: cilia fine but sticky mucus builds up; treatment helps', () => {
  const cf = M.solve({ cf: true }), tr = M.solve({ cf: true, cfTreat: true });
  assert.strictEqual(cf.parts.cilia, 1);
  assert.ok(cf.parts.sticky > 2);
  assert.ok(cf.symptoms.some(s => s.id === 'cough') && cf.symptoms.some(s => s.id === 'infections'));
  assert.ok(tr.parts.buildup < cf.parts.buildup && tr.peakFlow > cf.peakFlow);
});

test('mystery patients: several per condition, all solvable, none are the journey characters', () => {
  M.ANSWERS.forEach(a => assert.ok(M.PATIENTS.filter(p => p.answer === a).length >= 3, a));
  const journey = ['Jack', 'Margaret', 'Steve', 'Ellie', 'Oscar'];
  M.PATIENTS.forEach(p => {
    assert.ok(M.CONDITIONS[p.answer]);
    assert.ok(!journey.some(n => p.who.startsWith(n)), p.who);
    const r = M.solve(p.cond);
    assert.ok(M.sounds(Object.assign(M.defaults(), p.cond), r) !== 'clear, soft breath sounds', p.id);
  });
  assert.strictEqual(new Set(M.PATIENTS.map(p => p.who)).size, M.PATIENTS.length, 'unique names');
  for (let k = 0; k < 20; k++) {
    const pick = M.pickPatients();
    assert.deepStrictEqual(pick.map(p => p.answer).sort(), M.ANSWERS.slice().sort(), 'one per condition');
  }
});

test('stays in sensible ranges for every combination', () => {
  const keys = ['asthma', 'attack', 'reliever', 'emphysema', 'bronchitis', 'pneumonia', 'cf', 'smoker'];
  for (let mask = 0; mask < 1 << keys.length; mask++) {
    ['rest', 'run'].forEach(activity => ['clean', 'smoke'].forEach(air => {
      const s = { activity, air }; keys.forEach((k, i) => { s[k] = !!(mask & (1 << i)); });
      const r = M.solve(s);
      assert.ok(r.sat >= 0.7 && r.sat <= 0.99, 'sat');
      assert.ok(r.rate > 5 && r.rate <= 60, 'rate');
      assert.ok(r.parts.width >= 0.25 && r.parts.width <= 1, 'width');
      assert.ok(isFinite(r.peakFlow) && r.peakFlow > 0 && isFinite(r.co2));
    }));
  }
});

console.log(`\n${passed} tests passed`);
