// Circulation Lab model: a simple whole-body model of the circulatory system.
//
// It is a teaching model, not a medical one. It keeps the real relationships students meet:
//   blood pumped per minute (cardiac output) = heart rate x stroke volume
//   average blood pressure ~ cardiac output x resistance of the blood vessels
//   pulse pressure (top number minus bottom number) grows when arteries are stiff
//   flow through a narrowed artery falls steeply (resistance ~ 1 / radius^4)
// and numbers that sit near real resting and exercise values for a healthy teenager.
//
// Plain JS (UMD): window.CircModel in the browser, module.exports under node.
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.CircModel = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const ACTIVITIES = {
    rest: { name: 'Resting', co: 5, map: 93 },
    walk: { name: 'Walking', co: 9, map: 98 },
    run:  { name: 'Running', co: 15, map: 105 }
  };

  // Healthy blood flow to each organ (litres per minute). Each row adds up to the activity's cardiac output.
  // During exercise the body sends far more blood to the muscles and less to the gut and kidneys; the brain's share stays the same.
  const ORGANS = [
    { id: 'brain',   name: 'Brain',          flow: { rest: 0.75, walk: 0.75, run: 0.75 }, reserve: 1.6 },
    { id: 'heart',   name: 'Heart muscle',   flow: { rest: 0.25, walk: 0.45, run: 0.8 },  reserve: 4 },
    { id: 'gut',     name: 'Stomach and intestines', flow: { rest: 1.4, walk: 1.1, run: 0.6 }, reserve: 1.6 },
    { id: 'kidneys', name: 'Kidneys',        flow: { rest: 1.1, walk: 0.9, run: 0.6 },   reserve: 1.6 },
    { id: 'muscle',  name: 'Leg muscles',    flow: { rest: 1.5, walk: 5.8, run: 12.25 }, reserve: 10 }
  ];
  const ORGAN = {}; ORGANS.forEach(o => { ORGAN[o.id] = o; });

  // Where a fatty plaque can narrow an artery in this model, and what that is called.
  const PLAQUE_SITES = {
    heart:  { organ: 'heart',  artery: 'coronary artery', short: 'angina (chest pain)', blocked: 'heart attack' },
    brain:  { organ: 'brain',  artery: 'carotid artery (in the neck)', short: 'dizziness, blurred vision', blocked: 'stroke' },
    muscle: { organ: 'muscle', artery: 'leg artery', short: 'leg pain when walking', blocked: 'a dying leg (gangrene)' }
  };

  const HB_NORMAL = 150;          // g of haemoglobin per litre of blood
  const SAT_NORMAL = 0.98;        // fraction of haemoglobin carrying oxygen after the lungs
  const C_NORMAL = 70 / 40;       // artery stretchiness (mL per mmHg): 70 mL beat -> 40 mmHg pulse pressure
  const RPP_REST = 71.4 * 120;    // heart rate x top pressure for a healthy person at rest (heart workload = 1)

  function o2Content(hb, sat) { return 1.34 * hb * sat; } // mL of O2 per litre of blood

  function defaults() {
    return { activity: 'rest', plaque: null, narrow: 0, hardened: false, weak: false, highBP: false, lowBP: false, anaemia: false, standing: 0 };
  }

  // Extra resistance from a plaque that narrows the artery's width by fraction n (0..1). Resistance ~ 1/r^4.
  function plaqueResistance(n) {
    if (n >= 0.999) return Infinity;
    return 0.0015 * (1 / Math.pow(1 - n, 4) - 1);
  }
  // Most flow an organ can get (as a multiple of its resting flow) when every small vessel in it is opened wide.
  function maxFlowFactor(organ, n) {
    const r = 1 / ORGAN[organ].reserve + plaqueResistance(n || 0);
    return r === Infinity ? 0 : 1 / r;
  }

  // The main calculation. s = state from defaults(); `standing` (0..1) is the brief dip in blood returning to
  // the heart just after standing up quickly.
  function solve(s) {
    s = Object.assign(defaults(), s || {});
    const act = ACTIVITIES[s.activity] || ACTIVITIES.rest;
    const boost = { rest: 0, walk: 0.2, run: 0.4 }[s.activity] || 0;

    // Blood: haemoglobin and how full it gets in the lungs.
    const hb = s.anaemia ? 90 : HB_NORMAL;

    // Stroke volume (mL per beat).
    const svHealthy = 70 * (1 + boost);
    let sv = s.weak ? 45 * (1 + boost * 0.3) : svHealthy;
    let preload = 1;
    if (s.lowBP) preload *= 0.6;                // less blood volume (e.g. dehydration) and relaxed veins
    sv *= preload;
    // Just after standing up quickly, blood pools in the legs for a few seconds, so each beat is smaller.
    // The heart-rate reflex takes a few seconds to catch up, so the heart rate below uses the beat from before standing.
    const svSettled = sv;
    sv *= 1 - 0.22 * (s.standing || 0);

    // How much blood the body needs pumped. With less haemoglobin each litre carries less oxygen, so more is needed.
    const need = act.co * Math.pow(HB_NORMAL / hb, 0.8);
    const hrHealthy = need * 1000 / svHealthy;
    // The heart speeds up to make up for a smaller beat, but only part of the way (and only up to a limit).
    const hrMax = s.weak ? 150 : 195;
    let hr = hrHealthy * Math.pow(svHealthy / svSettled, 0.9);
    hr = Math.max(50, Math.min(hrMax, hr));
    const co = hr * sv / 1000;
    const coSettled = hr * svSettled / 1000;

    // Resistance of the blood vessels (mmHg per L/min). Narrow vessels = high resistance.
    let tpr = act.map / need;   // vessels open up when more flow is needed (e.g. anaemia)
    if (s.highBP) tpr *= 1.2;
    if (s.hardened) tpr *= 1.08;
    if (s.lowBP) tpr *= 0.8;
    // When too little blood is pumped, the body squeezes its vessels to hold the pressure up (a reflex).
    const shortfall = Math.max(0, 1 - coSettled / need);
    tpr *= 1 + Math.min(0.35, shortfall * 0.6);
    const map = co * tpr; // average pressure
    let c = C_NORMAL;
    if (s.hardened) c *= 0.5;
    if (s.highBP) c *= 0.85;
    const pp = sv / c;
    const sys = map + pp * 2 / 3, dia = map - pp / 3;

    // Fluid backs up into the lungs when a weak heart can't keep up.
    const congestion = s.weak ? Math.min(1, 0.15 + shortfall * 1.2) : 0;
    const sat = SAT_NORMAL - congestion * 0.07;
    const cao2 = o2Content(hb, sat);
    const cao2Normal = o2Content(HB_NORMAL, SAT_NORMAL);

    // Heart workload (how hard the heart muscle works) and the heart muscle's own blood need.
    const workload = hr * sys / RPP_REST;

    // Oxygen each organ needs (mL/min), as the healthy flow x healthy oxygen content, except the heart's need rises with workload.
    const organs = ORGANS.map(o => {
      let wantFlow = o.id === 'heart' ? 0.25 * workload : o.flow[s.activity];
      return { id: o.id, name: o.name, want: wantFlow * cao2Normal, wantFlow };
    });

    // Oxygen the blood can deliver, shared out: brain and heart first, then the rest in proportion.
    // A low pressure (below ~65 mmHg) can't push enough blood up to the brain.
    let budget = co * cao2;
    const pressureFactor = Math.max(0, Math.min(1, (map - 40) / 25));
    organs.forEach(o => {
      let cap = Infinity;
      if (s.plaque && PLAQUE_SITES[s.plaque].organ === o.id) {
        cap = maxFlowFactor(o.id, s.narrow) * ORGAN[o.id].flow.rest * cao2;
      }
      o.cap = cap;
    });
    const order = ['brain', 'heart'];
    const got = {};
    order.forEach(id => {
      const o = organs.find(x => x.id === id);
      const want = o.want;
      let g = Math.min(want, o.cap, budget);
      if (id === 'brain') g *= pressureFactor;
      got[id] = g; budget -= g;
    });
    const rest = organs.filter(o => !order.includes(o.id));
    const restWant = rest.reduce((t, o) => t + Math.min(o.want, o.cap), 0);
    const share = restWant > 0 ? Math.min(1, budget / restWant) : 1;
    rest.forEach(o => { got[o.id] = Math.min(o.want, o.cap) * share; });
    organs.forEach(o => { o.got = got[o.id]; o.status = o.want > 0 ? Math.min(1, o.got / o.want) : 1; o.flow = o.got / cao2; });

    const delivered = co * cao2;
    const wanted = organs.reduce((t, o) => t + o.want, 0);
    const result = {
      activity: s.activity, hr, sv, co, map, sys, dia, pp, tpr, sat, hb, cao2,
      workload, congestion, need, shortfall, supply: Math.min(1, delivered / wanted),
      organs, organ: {}
    };
    organs.forEach(o => { result.organ[o.id] = o; });
    result.symptoms = symptoms(s, result);
    return result;
  }

  function band(status) { return status >= 0.93 ? 'ok' : status >= 0.72 ? 'short' : status > 0.02 ? 'starved' : 'none'; }

  // What the person notices, worked out from the numbers (not from the condition's name).
  function symptoms(s, r) {
    const out = [];
    const site = s.plaque ? PLAQUE_SITES[s.plaque] : null;
    const st = id => r.organ[id].status;
    if (st('heart') <= 0.02) out.push({ id: 'attack', text: 'Heart attack: part of the heart muscle has no blood supply. Call 000.', severe: true });
    else if (st('heart') < 0.93) out.push({ id: 'angina', text: 'Chest pain (angina): the heart muscle is short of oxygen.' });
    if (st('brain') <= 0.02) out.push({ id: 'stroke', text: 'Stroke: part of the brain has no blood supply. Face drooping, arm weak, speech slurred: call 000.', severe: true });
    else if (r.map < 65) out.push({ id: 'faint', text: 'Dizzy and might faint: the pressure is too low to push enough blood up to the brain.' });
    else if (st('brain') < 0.93) out.push({ id: 'dizzy', text: 'Dizzy, blurred vision: the brain is short of oxygen.' });
    if (site && site.organ === 'muscle' && st('muscle') < 0.93) out.push({ id: 'claudication', text: st('muscle') <= 0.02 ? 'Leg cold, pale and very painful: no blood is reaching it.' : 'Leg pain and cramps when walking; it eases with rest.' , severe: st('muscle') <= 0.02 });
    else if (r.supply < 0.93 && s.activity !== 'rest') out.push({ id: 'tired', text: 'Tired and out of breath quickly: the muscles are not getting enough oxygen.' });
    if (r.congestion > 0.3) out.push({ id: 'breathless', text: 'Breathless, even lying down: fluid is backing up into the lungs. Swollen ankles.' });
    else if (r.congestion > 0) out.push({ id: 'ankles', text: 'Swollen ankles and gets tired easily.' });
    if (s.anaemia) out.push({ id: 'pale', text: 'Pale skin and tired: the blood carries less oxygen than normal.' });
    if (s.activity === 'rest' && r.hr > 100) out.push({ id: 'fasthr', text: 'Fast heartbeat even at rest.' });
    if (s.activity === 'rest' && (r.sys >= 140 || r.dia >= 90)) out.push({ id: 'silent', text: 'Usually no symptoms. High blood pressure is a "silent" condition, found by measuring it.' });
    if (!out.length) out.push({ id: 'none', text: 'Feels fine.' });
    return out;
  }

  // Blood pressure categories (adults, rounded from Australian guidelines). Teenagers' normal values are a little lower.
  function bpCategory(sys, dia) {
    if (sys >= 140 || dia >= 90) return 'high';
    if (sys < 90 || dia < 60) return 'low';
    if (sys >= 130 || dia >= 85) return 'high-normal';
    return 'normal';
  }

  // ── conditions: what each does, for the explorer and the journey ───────────────
  const CONDITIONS = {
    plaque: {
      name: 'Clogged artery',
      what: 'Fatty plaque (cholesterol, fat and scar tissue) builds up inside an artery wall and narrows it. This is called atherosclerosis.',
      effect: 'Less blood can squeeze past. At rest it may be enough, but when the organ needs more (exercise) it runs short of oxygen. If a blood clot forms on the plaque, the artery can block completely.',
      risks: 'Smoking or vaping, high cholesterol (diets high in saturated fat), high blood pressure, diabetes, little exercise, family history, getting older.',
      reduce: 'Not smoking, regular exercise, a diet with plenty of vegetables and less saturated fat and salt, healthy weight. Doctors can use medicines, a stent (a tiny mesh tube that props the artery open) or a bypass.'
    },
    hardened: {
      name: 'Hardened arteries',
      what: 'The big arteries lose their stretch and become stiff (arteriosclerosis). This happens slowly with age, and faster with high blood pressure, smoking and diabetes.',
      effect: 'A stretchy artery bulges with each beat and soaks up the surge. A stiff one cannot, so the top blood pressure number jumps up while the bottom number stays the same or falls. The heart has to push harder every beat.',
      risks: 'Getting older, high blood pressure, smoking, diabetes, high cholesterol.',
      reduce: 'Exercise, not smoking, less salt, controlling blood pressure and diabetes.'
    },
    weak: {
      name: 'Weak heart',
      what: 'The heart muscle cannot squeeze as hard as it should (heart failure). Common causes are a past heart attack, years of high blood pressure, or an infection of the heart muscle.',
      effect: 'Each beat pumps less blood, so the heart beats faster to make up for it. During exercise it cannot keep up. Blood backs up into the lungs (breathlessness) and the legs (swollen ankles).',
      risks: 'Heart attack, high blood pressure, heart valve disease, diabetes, heavy drinking.',
      reduce: 'Treating high blood pressure and heart disease early. Medicines help the heart work more easily; some people get a device to keep the rhythm steady.'
    },
    highBP: {
      name: 'High blood pressure',
      what: 'The pressure in the arteries stays high (hypertension), usually because the small arteries are too narrow or too tight. 140/90 or more counts as high for adults.',
      effect: 'The heart works harder on every beat, and the constant high pressure damages the artery walls. Over years this leads to clogged and hardened arteries, a weak heart, strokes and kidney damage. Most people feel nothing, so it has to be measured.',
      risks: 'Too much salt, being overweight, little exercise, too much alcohol, stress, family history, getting older.',
      reduce: 'Less salt, more vegetables, exercise, healthy weight, less alcohol. Medicines if needed.'
    },
    lowBP: {
      name: 'Low blood pressure',
      what: 'The pressure is lower than normal (hypotension), for example from not drinking enough (dehydration), blood loss, some medicines, or standing up too quickly.',
      effect: 'There is not enough pressure to push blood up to the brain, especially just after standing up, so the person feels dizzy or faints. The heart speeds up and the vessels squeeze to bring the pressure back up.',
      risks: 'Dehydration (hot days, vomiting), blood loss, some medicines, standing for a long time.',
      reduce: 'Drink enough water, stand up slowly, sit or lie down if dizzy. Low blood pressure without symptoms is usually fine.'
    },
    anaemia: {
      name: 'Anaemia',
      what: 'The blood has less haemoglobin than normal, the red substance in red blood cells that carries oxygen. The most common cause is not enough iron in the diet.',
      effect: 'Each litre of blood carries less oxygen, so the heart has to pump more blood (beat faster) to deliver the same amount. During exercise it cannot fully make up for it, so the person tires quickly.',
      risks: 'Low-iron diet, heavy periods, blood loss, pregnancy, some inherited conditions (such as thalassaemia).',
      reduce: 'Iron-rich foods (red meat, beans, lentils, leafy greens) with vitamin C to help absorb it; iron tablets if a doctor says so.'
    }
  };

  // ── mystery patients ────────────────────────────────────────────────────────────
  const PATIENTS = [
    { id: 'hardened', who: 'Joan, 76', story: 'Joan feels fine. Her doctor measured her blood pressure at a routine check-up.', cond: { hardened: true }, answer: 'hardened' },
    { id: 'coronary', who: 'Mark, 58', story: 'Mark has smoked for 30 years. He gets a tight, squeezing pain in his chest when he hurries up stairs. It goes away after he rests for a few minutes.', cond: { plaque: 'heart', narrow: 0.72 }, answer: 'plaque' },
    { id: 'weak', who: 'Ravi, 67', story: 'Ravi had a heart attack two years ago. Now he gets out of breath walking to the letterbox, and his ankles swell up by the evening.', cond: { weak: true }, answer: 'weak' },
    { id: 'highbp', who: 'Sam, 45', story: 'Sam eats a lot of salty takeaway food and has a stressful job. Sam feels completely fine, but a pharmacy blood pressure machine gave a worrying reading.', cond: { highBP: true }, answer: 'highBP' },
    { id: 'lowbp', who: 'Mia, 16', story: 'It is a 38 degree day and Mia has hardly drunk anything at a sports carnival. When she stands up quickly from the grass, everything goes grey and she nearly faints.', cond: { lowBP: true }, answer: 'lowBP', standTest: true },
    { id: 'leg', who: 'George, 69', story: 'George smokes and has type 2 diabetes. After walking about 200 metres he gets a cramping pain in his right calf, so he has to stop. It goes away after a rest.', cond: { plaque: 'muscle', narrow: 0.78 }, answer: 'plaque' },
    { id: 'anaemia', who: 'Priya, 15', story: 'Priya has been feeling tired all the time, looks pale, and can no longer keep up in cross-country training. She has cut most iron-rich foods out of her diet.', cond: { anaemia: true }, answer: 'anaemia' }
  ];
  const ANSWERS = ['plaque', 'hardened', 'weak', 'highBP', 'lowBP', 'anaemia'];

  return {
    ACTIVITIES, ORGANS, ORGAN, PLAQUE_SITES, CONDITIONS, PATIENTS, ANSWERS,
    HB_NORMAL, SAT_NORMAL, defaults, solve, plaqueResistance, maxFlowFactor, band, bpCategory, o2Content
  };
});
