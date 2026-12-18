// Homeostasis Lab model tests. Run: node homeostasis-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('ok -', name); }

const CHALLENGES = ['stage1', 'stage2', 'stage3'];

test('a calm body stays at normal when nothing pushes it', () => {
  const st = M.STAGES.stage3, s = M.newState(st), c = M.defaultControls();
  const calm = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
  for (let i = 0; i < 100; i++) M.step(st, s, c, 0.05, calm);
  assert(Math.abs(s.temp - 37) < 1e-9 && Math.abs(s.glucose - 5.5) < 1e-9 && Math.abs(s.co2 - 40) < 1e-9);
  assert(s.water < 100, 'the body always loses a little water');
});

test('doing nothing fails every challenge stage (each one needs the student)', () => {
  CHALLENGES.forEach(id => { const r = M.run(M.STAGES[id], null).s; assert(r.failed, id + ' should fail with no responses'); });
});

test('the body\'s autopilot passes every stage with 3 stars', () => {
  CHALLENGES.forEach(id => {
    const st = M.STAGES[id], r = M.run(st, M.autopilot).s;
    assert(!r.failed, id + ' autopilot failed: ' + JSON.stringify(r.failed));
    assert(M.zoneShare(st, r) >= 0.9, id + ' autopilot zone share ' + M.zoneShare(st, r));
  });
});

test('a slower student (looks every 0.5 s, reacts 0.8 s late) can still pass every stage', () => {
  CHALLENGES.forEach(id => {
    const st = M.STAGES[id];
    const lagged = (stage, s, c, mem) => {
      mem.hist = mem.hist || []; mem.hist.push(Object.assign({}, s));
      if (mem.next !== undefined && s.t < mem.next) return 0;
      mem.next = s.t + 0.5;
      const old = Object.assign({}, mem.hist[Math.max(0, mem.hist.length - 17)], { t: s.t, drinkLeft: s.drinkLeft });
      const n = M.autopilot(stage, old, c, mem.ap = mem.ap || {});
      s.drinkLeft = old.drinkLeft;
      return n;
    };
    const r = M.run(st, lagged).s;
    assert(!r.failed, id + ' lagged student failed: ' + JSON.stringify(r.failed));
  });
});

test('stages get harder: less time before a malfunction, more conditions', () => {
  const [a, b, c] = CHALLENGES.map(id => M.STAGES[id]);
  assert(a.limit > b.limit && b.limit > c.limit);
  assert(a.conditions.length < b.conditions.length && b.conditions.length < c.conditions.length);
});

test('hormones are slower than nerves: insulin builds up over seconds and lingers after release stops', () => {
  const st = M.STAGES.stage2, s = M.newState(st), c = M.defaultControls();
  const calm = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
  c.insulin = true;
  for (let i = 0; i < 20; i++) M.step(st, s, c, 0.05, calm); // 1 s
  assert(s.insulin > 0.2 && s.insulin < 0.5, 'insulin after 1 s: ' + s.insulin);
  c.insulin = false;
  const g = s.glucose;
  for (let i = 0; i < 40; i++) M.step(st, s, c, 0.05, calm); // 2 s later
  assert(s.insulin > 0.1, 'insulin still in the blood');
  assert(s.glucose < g - 0.1, 'glucose keeps falling after release stops');
});

test('effectors are linked: sweating costs water, shivering uses glucose', () => {
  const st = M.STAGES.stage3, calm = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
  const a = M.newState(st), b = M.newState(st), c1 = M.defaultControls(), c2 = M.defaultControls();
  c2.sweat = true; c2.shiver = true;
  for (let i = 0; i < 40; i++) { M.step(st, a, c1, 0.05, calm); M.step(st, b, c2, 0.05, calm); }
  assert(b.water < a.water && b.glucose < a.glucose);
});

test('leaving a response on overshoots: sweating with nothing to cool takes you out of range', () => {
  const st = M.STAGES.stage1, s = M.newState(st), c = M.defaultControls();
  const calm = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
  c.sweat = true; c.vessels = 1;
  for (let i = 0; i < 100; i++) M.step(st, s, c, 0.05, calm);
  assert(s.temp < 36.5 && s.strain.temp > 0);
});

test('strain eases off once back in the safe range', () => {
  const st = M.STAGES.stage1, s = M.newState(st), c = M.defaultControls();
  const calm = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
  s.temp = 38; for (let i = 0; i < 40; i++) M.step(st, s, c, 0.05, calm);
  const high = s.strain.temp; s.temp = 37;
  for (let i = 0; i < 40; i++) M.step(st, s, c, 0.05, calm);
  assert(high > 0 && s.strain.temp < high);
});

test('enzymes work best at 37 degC', () => {
  assert(M.enzymeActivity(37) === 1);
  assert(M.enzymeActivity(39) < 0.4 && M.enzymeActivity(35) < 0.6);
});

console.log(passed + ' tests passed');
