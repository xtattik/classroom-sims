/*
 * Homeostasis Lab: the numbers only (no drawing). Stage 5 Disease: coordination and homeostasis
 * (DIS-01 stable internal conditions, DIS-02 response to a stimulus, DIS-03 feedback loops,
 * DIS-04 nervous and endocrine systems compared, DIS-05 how the two systems coordinate responses).
 *
 * The student plays the body's control centre. Each condition only changes when something pushes it
 * (the day's events) or when an effector is switched on, so the student's choices are the feedback.
 * Rates are per second of simulated time and are chosen to make the patterns clear, not to be exact:
 *   - nervous responses (sweating, shivering, skin blood vessels, breathing) act at once and stop at once;
 *   - hormones (insulin, glucagon) build up over a few seconds and keep working for a while after release stops;
 *   - effectors have side effects on other conditions (sweating costs water, shivering and exercise use glucose,
 *     exercise heats the body and makes carbon dioxide), so the conditions are linked.
 * Safe ranges are the real normal ranges (temperature about 36.5 to 37.5 degC, blood glucose about 4 to 8 mmol/L,
 * body water within 2% of normal, blood carbon dioxide 35 to 45 mmHg).
 */
(function (root) {
  'use strict';

  var CONDITIONS = {
    temp:    { key: 'temp',    name: 'Body temperature',        unit: '°C',          short: '°C',          normal: 37,  lo: 36.5, hi: 37.5, min: 34.5, max: 39.5, dp: 1 },
    glucose: { key: 'glucose', name: 'Blood glucose (sugar)',   unit: 'mmol/L',      short: 'mmol/L',      normal: 5.5, lo: 4,    hi: 8,    min: 1.5,  max: 13,   dp: 1 },
    water:   { key: 'water',   name: 'Water balance',           unit: '% of normal', short: '%', normal: 100, lo: 98,   hi: 102,  min: 94,   max: 106,  dp: 1 },
    co2:     { key: 'co2',     name: 'Carbon dioxide in blood', unit: 'mmHg',        short: 'mmHg',        normal: 40,  lo: 35,   hi: 45,   min: 15,   max: 70,   dp: 0 }
  };

  // Effector strengths (change per second when switched on).
  var RATE = {
    sweat: 0.09,          // degC/s cooling
    sweatWater: 0.08,     // % body water lost per second while sweating
    wide: 0.05,           // degC/s cooling with skin blood vessels widened
    narrow: 0.045,        // degC/s heat kept in with skin blood vessels narrowed
    shiver: 0.08,         // degC/s heat made by shivering muscles
    shiverGlucose: 0.035, // mmol/L/s of glucose used by shivering
    insulin: 0.32,        // mmol/L/s at full insulin level
    glucagon: 0.26,       // mmol/L/s at full glucagon level
    exerciseHeat: 0.09,   // degC/s at full activity
    exerciseGlucose: 0.1, // mmol/L/s at full activity
    exerciseWater: 0.02,  // % water/s lost in breath at full activity
    waterLoss: [0.012, 0.04, 0.16], // % water/s lost: kidneys save water / normal / remove extra water
    glass: 1.6,           // % water added by one glass
    glassTime: 4,         // s to absorb a glass
    co2k: 1.0             // how fast blood CO2 follows production and breathing
  };
  var HORMONE_UP = 2.5;    // s, time constant for a hormone to build up in the blood
  var HORMONE_DOWN = 4;    // s, time constant for it to be broken down after release stops
  var BREATH = [1, 1.6, 2.3];          // breathing (ventilation), relative to resting
  var BREATHS_PER_MIN = [14, 26, 40];
  var HEART_BPM = [70, 115, 165];

  function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
  function smooth(t) { return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); }

  // ------------------------------------------------------------------ stages
  // Each event: at (s), dur (s), label, text, and what it does:
  //   heat (degC/s push), activity (0 rest .. 1 race), salt (% water/s pulled out of the blood), meal (mmol/L
  //   of glucose absorbed over the event's duration), drink (% water added over the duration).
  // Pushes ease in and out over RAMP seconds so nothing jumps.
  var RAMP = 2;

  var STAGES = {
    tutorial: {
      id: 'tutorial', title: 'Tutorial', length: Infinity, limit: Infinity,
      conditions: ['temp'], controls: ['sweat', 'shiver', 'vessels'],
      events: []
    },
    stage1: {
      id: 'stage1', title: 'Stage 1: A day at the beach', short: 'Beach day',
      length: 100, limit: 12, startClock: 8 * 60, minutesPerSecond: 7.2,
      conditions: ['temp'], controls: ['sweat', 'shiver', 'vessels'],
      intro: 'Keep your body temperature in the safe range for a whole day at the beach. The sun, the ocean and the wind will all push it around.',
      reflect: 'Which effectors cooled you down, and which warmed you up? What happened when one was left on after the condition was back to normal?',
      newThings: ['Effectors: sweat glands, shivering muscles and skin blood vessels.', 'If a condition stays outside the safe range for too long, your body starts to malfunction.'],
      events: [
        { at: 8,  dur: 18, label: 'Midday sun',        text: 'The sun is beating down. It is 34 °C on the sand.', heat: 0.07, kind: 'hot' },
        { at: 32, dur: 12, label: 'Cold swim',         text: 'You dive into the cold ocean. Water takes heat away from your skin fast.', heat: -0.11, kind: 'swim' },
        { at: 44, dur: 6,  label: 'Wet in the breeze', text: 'You get out, still wet, and a breeze blows. Evaporating water cools you.', heat: -0.05, kind: 'wind' },
        { at: 58, dur: 14, label: 'Beach volleyball',  text: 'A game of volleyball in the sun. Working muscles release heat.', activity: 0.6, heat: 0.03, kind: 'exercise' },
        { at: 80, dur: 14, label: 'Cool sea breeze',   text: 'The sun sets and a cool sea breeze picks up.', heat: -0.065, kind: 'wind' }
      ]
    },
    stage2: {
      id: 'stage2', title: 'Stage 2: A school day', short: 'School day',
      length: 110, limit: 9, startClock: 7 * 60 + 30, minutesPerSecond: 5,
      conditions: ['temp', 'glucose'], controls: ['sweat', 'shiver', 'vessels', 'insulin', 'glucagon'],
      intro: 'Now you control blood glucose too. Meals add glucose to your blood; exercise and shivering use it up.',
      reflect: 'Why was blood glucose harder to control than temperature? Which system sends faster messages: nerves or hormones?',
      newThings: ['Your pancreas releases two hormones: insulin (lowers blood glucose) and glucagon (raises it).', 'Hormones are slower than nerves. They take a few seconds to build up and keep working after you stop, so plan ahead.', 'Less time before your body malfunctions.'],
      events: [
        { at: 4,  dur: 16, label: 'Breakfast',          text: 'Cereal and toast. Glucose from your food starts entering your blood.', meal: 3.6, kind: 'meal' },
        { at: 22, dur: 14, label: 'PE: running laps',   text: 'Running laps in PE. Your muscles burn glucose and release heat.', activity: 0.8, kind: 'exercise' },
        { at: 40, dur: 10, label: 'Recess muffin',      text: 'A muffin at recess. More glucose on the way.', meal: 2.6, kind: 'meal' },
        { at: 52, dur: 15, label: 'Freezing classroom', text: 'The air-conditioning is on full blast and the classroom is freezing.', heat: -0.075, kind: 'cold' },
        { at: 70, dur: 22, label: 'Lunch',              text: 'A big bowl of pasta for lunch. A lot of glucose, slowly absorbed.', meal: 5, kind: 'meal' },
        { at: 93, dur: 12, label: 'Hot walk home',      text: 'Walking to the bus in the afternoon heat.', heat: 0.05, activity: 0.3, kind: 'hot' }
      ]
    },
    stage3: {
      id: 'stage3', title: 'Stage 3: Cross-country race day', short: 'Race day',
      length: 120, limit: 7, startClock: 9 * 60, minutesPerSecond: 3,
      conditions: ['temp', 'glucose', 'water', 'co2'], controls: ['sweat', 'shiver', 'vessels', 'insulin', 'glucagon', 'drink', 'kidneys', 'breath'],
      intro: 'Race day! Four conditions at once, and they are linked: sweating costs water, running uses glucose, heats you up and makes carbon dioxide.',
      reflect: 'How did one event, like the race, change several conditions at once? Which responses had side effects on other conditions?',
      newThings: ['Water balance: drink, and tell your kidneys to save water or remove extra water. You slowly lose water all the time.', 'Breathing and heart rate: breathe faster to get rid of carbon dioxide when your muscles work hard.', 'Even less time before your body malfunctions.'],
      events: [
        { at: 0,  dur: 120, label: 'Warm day',          text: 'A warm, dry day.', heat: 0.012, kind: 'background', quiet: true },
        { at: 6,  dur: 10, label: 'Salty chips',        text: 'Salty chips from the canteen. Salt in your blood pulls water out of your cells, and the chips add glucose.', salt: 0.28, meal: 2.2, kind: 'meal' },
        { at: 22, dur: 8,  label: 'Warm-up jog',        text: 'A gentle warm-up jog.', activity: 0.45, kind: 'exercise' },
        { at: 34, dur: 26, label: 'The race starts!',   text: 'Bang! The race starts. Your muscles are working flat out.', activity: 1, kind: 'race' },
        { at: 60, dur: 8,  label: 'Sprint up the hill', text: 'A sprint finish up the hill, in full sun.', activity: 1.1, heat: 0.03, kind: 'race' },
        { at: 68, dur: 12, label: 'Recovery walk',      text: 'You cross the line and walk it off.', activity: 0.2, kind: 'exercise' },
        { at: 84, dur: 10, label: 'Sports drink',       text: 'A sports drink and orange slices: water and glucose together.', meal: 3, drink: 2, kind: 'meal' },
        { at: 98, dur: 16, label: 'Cool shade',         text: 'You rest in the shade and a cool breeze blows.', heat: -0.06, kind: 'wind' }
      ]
    }
  };

  // How strongly an event is acting at time t (0 to 1, eased in and out).
  function weight(ev, t) {
    if (t < ev.at || t > ev.at + ev.dur) return 0;
    var ramp = Math.min(RAMP, ev.dur / 2);
    return Math.min(smooth((t - ev.at) / ramp), smooth((ev.at + ev.dur - t) / ramp));
  }

  // The outside pushes on the body at time t.
  function environment(stage, t) {
    var env = { heat: 0, activity: 0, salt: 0, meal: 0, drink: 0, events: [] };
    stage.events.forEach(function (ev) {
      var w = weight(ev, t);
      if (t >= ev.at && t <= ev.at + ev.dur) env.events.push(ev);
      if (!w) return;
      env.heat += (ev.heat || 0) * w;
      env.activity += (ev.activity || 0) * w;
      env.salt += (ev.salt || 0) * w;
      // Meals and drinks: spread the total over the event, shaped by the same easing (area = total).
      var area = ev.dur - Math.min(RAMP, ev.dur / 2);
      if (ev.meal) env.meal += ev.meal / area * w;
      if (ev.drink) env.drink += ev.drink / area * w;
    });
    return env;
  }

  function defaultControls() {
    return { sweat: false, shiver: false, vessels: 0, insulin: false, glucagon: false, kidneys: 0, breath: 0 };
  }

  function newState(stage) {
    var s = { t: 0, temp: 37, glucose: 5.5, water: 100, co2: 40, insulin: 0, glucagon: 0, drinkLeft: 0,
      strain: {}, inZone: {}, outside: {}, failed: null, done: false, decisions: 0 };
    stage.conditions.forEach(function (k) { s.strain[k] = 0; s.inZone[k] = 0; s.outside[k] = 0; });
    return s;
  }

  function isActive(stage, key) { return stage.conditions.indexOf(key) >= 0; }

  // A glass of water: absorbed over a few seconds.
  function drink(s) { s.drinkLeft += RATE.glass; }

  // Advance the body by dt seconds. env may be given (tutorial) or worked out from the stage.
  function step(stage, s, c, dt, envOverride) {
    if (s.failed || s.done) return s;
    var env = envOverride || environment(stage, s.t);
    var a = env.activity;

    // Hormones: build up while released, broken down slowly after.
    s.insulin += ((c.insulin ? 1 : 0) - s.insulin) * (1 - Math.exp(-dt / (c.insulin ? HORMONE_UP : HORMONE_DOWN)));
    s.glucagon += ((c.glucagon ? 1 : 0) - s.glucagon) * (1 - Math.exp(-dt / (c.glucagon ? HORMONE_UP : HORMONE_DOWN)));

    // Temperature
    var dT = env.heat + RATE.exerciseHeat * a
      - (c.sweat ? RATE.sweat : 0) - (c.vessels > 0 ? RATE.wide : 0)
      + (c.shiver ? RATE.shiver : 0) + (c.vessels < 0 ? RATE.narrow : 0);
    s.temp = clamp(s.temp + dT * dt, CONDITIONS.temp.min, CONDITIONS.temp.max);

    // Glucose
    if (isActive(stage, 'glucose')) {
      var dG = env.meal - RATE.exerciseGlucose * a - (c.shiver ? RATE.shiverGlucose : 0)
        - RATE.insulin * s.insulin * Math.min(1, s.glucose / 4) + RATE.glucagon * s.glucagon;
      s.glucose = clamp(s.glucose + dG * dt, CONDITIONS.glucose.min, CONDITIONS.glucose.max);
    }

    // Water
    if (isActive(stage, 'water')) {
      var take = Math.min(s.drinkLeft, RATE.glass / RATE.glassTime * dt);
      s.drinkLeft -= take;
      var dW = env.drink - RATE.waterLoss[c.kidneys + 1] - (c.sweat ? RATE.sweatWater : 0) - RATE.exerciseWater * a - env.salt;
      s.water = clamp(s.water + dW * dt + take, CONDITIONS.water.min, CONDITIONS.water.max);
    }

    // Carbon dioxide: made by working cells, removed by breathing.
    if (isActive(stage, 'co2')) {
      var made = 1 + 1.3 * a + (c.shiver ? 0.1 : 0);
      var dC = RATE.co2k * (made - BREATH[c.breath] * s.co2 / 40);
      s.co2 = clamp(s.co2 + dC * dt, CONDITIONS.co2.min, CONDITIONS.co2.max);
    }

    // Strain: builds while a condition is outside its safe range (faster the further out), eases back inside it.
    stage.conditions.forEach(function (k) {
      var C = CONDITIONS[k], v = s[k];
      var dev = v < C.lo ? C.lo - v : v > C.hi ? v - C.hi : 0;
      if (dev > 0) {
        s.outside[k] = v < C.lo ? -1 : 1;
        s.strain[k] += dt / stage.limit * (1 + dev / ((C.hi - C.lo) / 2));
      } else {
        s.outside[k] = 0;
        s.inZone[k] += dt;
        s.strain[k] = Math.max(0, s.strain[k] - dt / (stage.limit * 1.2));
      }
      if (s.strain[k] >= 1 && !s.failed) { s.strain[k] = 1; s.failed = { key: k, dir: s.outside[k] }; }
    });

    s.t += dt;
    if (s.t >= stage.length) s.done = true;
    return s;
  }

  // ------------------------------------------------------------------ the body's own autopilot
  // Simple negative feedback with a little hysteresis, like a thermostat. Used for "Watch your body do it"
  // and in the tests to show every stage can be passed.
  function autopilot(stage, s, c, mem) {
    mem = mem || {};
    var before = JSON.stringify(c), drank = false;
    var T = s.temp;
    if (T > 37.12) c.sweat = true; else if (T < 36.98) c.sweat = false;
    if (T > 37.28) c.vessels = 1; else if (T < 36.72) c.vessels = -1;
    else if (T > 36.9 && T < 37.1) c.vessels = 0;
    if (T < 36.86) c.shiver = true; else if (T > 37.02) c.shiver = false;
    if (isActive(stage, 'glucose')) {
      var G = s.glucose;
      if (G > 6.4) c.insulin = true; else if (G < 5.9) c.insulin = false;
      if (G < 5.0) c.glucagon = true; else if (G > 5.3) c.glucagon = false;
    }
    if (isActive(stage, 'water')) {
      var W = s.water;
      if (W < 99.3 && s.drinkLeft <= 0.05 && (mem.lastDrink === undefined || s.t - mem.lastDrink > 3)) { drink(s); mem.lastDrink = s.t; drank = true; }
      if (W < 99.6) c.kidneys = -1; else if (W > 100.8) c.kidneys = 1; else if (W > 99.9 && W < 100.4) c.kidneys = 0;
    }
    if (isActive(stage, 'co2')) {
      var since = s.t - (mem.lastBreath || -9);
      if (since > 1.2) {
        if (s.co2 > 42.5 && c.breath < 2) { c.breath++; mem.lastBreath = s.t; }
        else if (s.co2 < 37.5 && c.breath > 0) { c.breath--; mem.lastBreath = s.t; }
      }
    }
    var changes = 0, now = c;
    var was = JSON.parse(before);
    Object.keys(now).forEach(function (k) { if (now[k] !== was[k]) changes++; });
    return changes + (drank ? 1 : 0);
  }

  // Run a whole stage (tests). policy(stage, s, c, mem) may change c; returns the final state.
  function run(stage, policy, dt) {
    dt = dt || 0.05;
    var s = newState(stage), c = defaultControls(), mem = {};
    while (!s.done && !s.failed) {
      if (policy) s.decisions += policy(stage, s, c, mem) || 0;
      step(stage, s, c, dt);
    }
    return { s: s, c: c };
  }

  // Share of the time spent in the safe range, averaged over the stage's conditions (0 to 1).
  function zoneShare(stage, s) {
    if (!s.t) return 1;
    var sum = 0;
    stage.conditions.forEach(function (k) { sum += s.inZone[k] / s.t; });
    return sum / stage.conditions.length;
  }

  // How well enzymes work at a body temperature (0 to 1): best at 37 degC, falling either side.
  function enzymeActivity(temp) {
    var d = temp - 37;
    return Math.exp(-(d * d) / (2 * (d > 0 ? 1.1 : 1.6) * (d > 0 ? 1.1 : 1.6)));
  }

  var api = {
    CONDITIONS: CONDITIONS, RATE: RATE, STAGES: STAGES, BREATHS_PER_MIN: BREATHS_PER_MIN, HEART_BPM: HEART_BPM,
    environment: environment, defaultControls: defaultControls, newState: newState, step: step, drink: drink,
    autopilot: autopilot, run: run, zoneShare: zoneShare, enzymeActivity: enzymeActivity, weight: weight
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HomeostasisModel = api;
})(this);
