// Breathing Lab model: a simple model of the respiratory system for teaching.
//
// It keeps the real relationships students meet:
//   air breathed per minute = breaths per minute x air per breath
//   airflow through a tube falls steeply as it narrows (resistance ~ 1 / radius^4), so peak flow drops in asthma
//   gas exchange depends on the surface area and thickness of the alveoli walls (emphysema, pneumonia)
//   cilia sweep mucus up and out; if they stop, or the mucus is too thick, it builds up (bronchitis, cystic fibrosis)
// with numbers near real values for a healthy teenager. It is not a medical model.
//
// Plain JS (UMD): window.BreathModel in the browser, module.exports under node.
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.BreathModel = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Healthy breathing for each activity: breaths per minute, litres per breath, and how much oxygen the body uses (x resting).
  const ACTIVITIES = {
    rest: { name: 'Resting', rate: 12, tidal: 0.5, use: 1 },
    walk: { name: 'Walking', rate: 18, tidal: 1.1, use: 3 },
    run:  { name: 'Running', rate: 36, tidal: 1.8, use: 8 }
  };
  const AIRS = { clean: 'Clean air', smoke: 'Bushfire smoke', pollen: 'High pollen' };

  const HEALTHY_SURFACE = 70;   // m^2 of alveoli (roughly a badminton court)
  const PEAK_FLOW = 450;        // L/min, a healthy teenager blowing as hard as they can
  const MAX_VENT = 150;         // L/min, most air a healthy teenager can move

  function defaults() {
    return { activity: 'rest', air: 'clean', asthma: false, attack: false, reliever: false, emphysema: false, bronchitis: false, pneumonia: false, cf: false, cfTreat: false, smoker: false };
  }

  // Each condition changes a few parts of the system. Numbers are rough, chosen to show the pattern.
  function parts(s) {
    let width = 1;        // airway width (fraction of normal) in the bronchioles
    let surface = 1;      // alveoli surface area (fraction)
    let thick = 1;        // how hard it is for gas to cross the alveoli wall (1 normal)
    let fluid = 0;        // fraction of alveoli filled with fluid
    let stretch = 1;      // how well the lungs spring back to push air out (elastic recoil)
    let cilia = 1;        // how well the cilia sweep (0..1)
    let mucus = 1;        // how much mucus is made (x normal)
    let sticky = 1;       // how thick the mucus is (x normal)
    let swelling = 0;     // inflamed lining (0..1)
    let squeeze = 0;      // smooth muscle tightened around bronchioles (0..1)

    if (s.smoker) { cilia *= 0.35; mucus *= 1.6; swelling = Math.max(swelling, 0.2); }
    if (s.air === 'smoke') { mucus *= 1.4; swelling = Math.max(swelling, 0.15); }
    if (s.asthma) {
      swelling = Math.max(swelling, 0.15); mucus *= 1.2;
      const triggered = s.attack || s.air === 'pollen' || s.air === 'smoke' || s.activity === 'run';
      if (triggered) { squeeze = s.attack ? 0.75 : 0.45; swelling = Math.max(swelling, s.attack ? 0.6 : 0.35); mucus *= 1.5; }
      if (s.reliever) squeeze *= 0.15;                 // the blue puffer relaxes the muscle
    }
    if (s.bronchitis) { cilia *= 0.3; mucus *= 2.5; swelling = Math.max(swelling, 0.45); }
    if (s.cf) { sticky = s.cfTreat ? 1.4 : 3; mucus *= s.cfTreat ? 1.2 : 1.8; swelling = Math.max(swelling, s.cfTreat ? 0.1 : 0.25); } // treatment: physio + mucus-thinning medicines
    if (s.emphysema) { surface *= 0.35; thick = 1.15; stretch = 0.45; }
    if (s.pneumonia) { fluid = 0.4; thick = 1.8; swelling = Math.max(swelling, 0.2); }

    // Mucus that the cilia can't move piles up and narrows the airways too.
    const clearance = cilia / sticky;                        // fraction of normal sweeping
    const buildup = Math.max(0, mucus / Math.max(0.05, clearance) - 1); // 0 = cleared as fast as it is made
    const plug = Math.min(0.15, buildup * 0.03);
    width *= 1 - 0.32 * squeeze - 0.18 * swelling - plug;
    width = Math.max(0.25, width);
    return { width, surface, thick, fluid, stretch, cilia, mucus, sticky, swelling, squeeze, clearance, buildup };
  }

  function solve(s) {
    s = Object.assign(defaults(), s || {});
    const act = ACTIVITIES[s.activity] || ACTIVITIES.rest;
    const p = parts(s);

    // Peak flow: a hard blow out. Narrow airways (flow ~ r^2 for a fast blow through a tube) and floppy lungs both lower it.
    const peakFlow = PEAK_FLOW * Math.pow(p.width, 2) * (0.35 + 0.65 * p.stretch);
    // The most air the person can move each minute.
    const maxVent = MAX_VENT * Math.pow(p.width, 2) * (0.3 + 0.7 * p.stretch);

    // How well the alveoli pass gas into the blood (1 = normal). Less surface, thicker walls or fluid all lower it.
    const exchange = p.surface * (1 - p.fluid) / p.thick;
    // A healthy lung has lots of spare capacity: about 12 x the resting oxygen use.
    const capacity = 12 * exchange;

    // Air needed: healthy value, more if gas exchange is poor (the body breathes harder to make up).
    let needVent = act.rate * act.tidal * (1 + 0.6 * Math.max(0, 1 - exchange));
    if (s.emphysema) needVent *= 1.25; // wasted air in big, poorly emptied sacs
    const vent = Math.min(needVent, maxVent);
    const ventShort = Math.max(0, 1 - vent / needVent);

    // Oxygen saturation: drops when exchange is near its limit, or when the person can't move enough air.
    const load = act.use / capacity;   // how much of the exchange capacity is being used
    let sat = 0.98 - 0.05 * Math.max(0, 1 - exchange) - 0.35 * Math.max(0, load - 0.7) - 0.25 * ventShort;
    sat = Math.max(0.7, Math.min(0.99, sat));
    // Carbon dioxide in the blood (mmHg; 40 normal) rises when not enough air is moved.
    const co2 = 40 / Math.max(0.35, 1 - ventShort) + (s.emphysema ? 4 : 0);

    // Breathing pattern: faster, shallower breaths when the lungs are stiff, narrow or short of oxygen.
    let rate = act.rate * (1 + 0.8 * Math.max(0, 0.97 - sat) * 10 * 0.12 + (needVent / (act.rate * act.tidal) - 1) * 0.6);
    if (p.width < 0.8) rate *= 1 + (0.8 - p.width) * 1.2;
    rate = Math.min(60, rate);
    const tidal = vent / rate;

    const r = {
      activity: s.activity, air: s.air, rate, tidal, vent, needVent, maxVent, peakFlow, exchange, sat, co2,
      surface: HEALTHY_SURFACE * p.surface, parts: p, ventShort, load
    };
    r.symptoms = symptoms(s, r);
    return r;
  }

  function symptoms(s, r) {
    const p = r.parts, out = [];
    if (p.squeeze > 0.5 && !s.reliever) out.push({ id: 'attack', text: 'Asthma attack: wheezing, tight chest, hard to breathe out. Use the reliever puffer; if it does not help, call 000.', severe: p.width < 0.6 });
    else if (p.squeeze > 0.2) out.push({ id: 'wheeze', text: 'Wheezing and a tight chest: the bronchioles are narrowed.' });
    if (r.sat < 0.9) out.push({ id: 'lowo2', text: 'Lips and fingertips look bluish: not enough oxygen in the blood.', severe: r.sat < 0.86 });
    if (r.ventShort > 0.15 || r.sat < 0.94) out.push({ id: 'breathless', text: s.activity === 'rest' ? 'Short of breath even at rest.' : 'Very short of breath: has to stop and rest.' });
    if (p.buildup > 1.2) out.push({ id: 'cough', text: 'Coughing up mucus: the cilia can\'t sweep it away, so coughing has to.' });
    if (s.cf) out.push({ id: 'infections', text: 'Frequent chest infections: germs get stuck in thick mucus that isn\'t cleared.' });
    if (s.pneumonia) out.push({ id: 'fever', text: 'Fever, cough and chest pain: some alveoli are filled with fluid and pus.' });
    if (s.emphysema && !out.some(x => x.id === 'breathless')) out.push({ id: 'puff', text: 'Gets puffed easily, breathing out slowly through pursed lips.' });
    if (s.activity === 'rest' && r.rate > 20) out.push({ id: 'fast', text: 'Breathing fast even at rest.' });
    if (s.air === 'smoke' && !s.asthma) out.push({ id: 'irritate', text: 'Itchy throat and a cough from the smoke.' });
    if (!out.length) out.push({ id: 'none', text: 'Breathing easily.' });
    return out;
  }

  // What a doctor would hear with a stethoscope.
  function sounds(s, r) {
    if (r.parts.squeeze > 0.2) return 'a high-pitched whistle (wheeze), loudest when breathing out';
    if (s.pneumonia) return 'crackles on one side, and quieter breathing there';
    if (r.parts.buildup > 1.2) return 'rattly, bubbly sounds that change after a cough';
    if (s.emphysema) return 'very quiet breath sounds, and a long, slow breath out';
    return 'clear, soft breath sounds';
  }

  const CONDITIONS = {
    asthma: {
      name: 'Asthma',
      what: 'The airways are extra sensitive. A trigger (pollen, dust mites, smoke, cold air, exercise, a cold) makes the muscle around the bronchioles tighten, the lining swell and extra mucus form.',
      effect: 'The bronchioles get narrow, so air is hard to move, especially out. That causes wheezing, coughing and a tight chest. Between attacks, breathing can be completely normal.',
      risks: 'Family history, allergies (like hay fever and eczema), smoke exposure (including before birth), air pollution. About 1 in 9 Australians has asthma.',
      reduce: 'Avoid triggers, use a preventer puffer every day if prescribed (it calms the swelling), and carry a reliever puffer (usually blue) that relaxes the muscle in minutes. Have an asthma action plan.'
    },
    emphysema: {
      name: 'Emphysema',
      what: 'The thin walls between alveoli break down, so many tiny air sacs merge into fewer, bigger ones. The lungs also lose their stretch. It is a type of COPD (chronic obstructive pulmonary disease).',
      effect: 'There is much less surface area for oxygen to get into the blood, and stale air gets trapped because the lungs can\'t spring back to push it out. People become breathless with less and less effort. The damage can\'t be undone.',
      risks: 'Smoking causes most cases. Also long-term exposure to dust, fumes and smoke, and a rare inherited condition.',
      reduce: 'Never smoke, or quit (it slows the damage at any age). Treatment: puffers that open the airways, exercise programs, and oxygen in severe cases.'
    },
    bronchitis: {
      name: 'Bronchitis',
      what: 'The lining of the bronchi and bronchioles is inflamed and makes too much mucus. Acute bronchitis comes from an infection (like a cold) and gets better in a few weeks. Chronic bronchitis, a cough with mucus most days for months, is usually from smoking.',
      effect: 'The cilia are damaged or paralysed, so they can\'t sweep the extra mucus up and away. Mucus builds up and narrows the airways, so the person has to cough it up ("smoker\'s cough"), and germs trapped in it cause more infections.',
      risks: 'Smoking and vaping, second-hand smoke, dust and fumes at work, air pollution.',
      reduce: 'Not smoking (cilia can start to recover within weeks of quitting), avoiding smoke and fumes, flu vaccination.'
    },
    pneumonia: {
      name: 'Pneumonia',
      what: 'An infection (bacteria or viruses) in the alveoli. The immune response fills some of the air sacs with fluid and pus.',
      effect: 'Alveoli full of fluid can\'t swap gases, so less oxygen gets into the blood. The person has a fever, a cough, fast breathing and sometimes chest pain when breathing in.',
      risks: 'Very young children, older people, smokers, people with other lung or heart conditions or a weak immune system. It often follows the flu.',
      reduce: 'Vaccines (flu, pneumococcal, COVID-19), hand washing, not smoking. Bacterial pneumonia is treated with antibiotics.'
    },
    cf: {
      name: 'Cystic fibrosis',
      what: 'An inherited condition caused by a faulty gene. A child gets it when they inherit the faulty allele from both parents, who are usually healthy carriers (it is recessive).',
      effect: 'The mucus is thick and sticky, so the cilia can\'t move it. It clogs the airways and traps germs, causing repeated chest infections. It also affects digestion. People with cystic fibrosis have very salty sweat.',
      risks: 'Inheriting two faulty copies of the CFTR gene. About 1 in 25 Australians is a carrier.',
      reduce: 'Daily physiotherapy to shake mucus loose, exercise, medicines that thin the mucus, antibiotics, and newer medicines that fix how the faulty protein works for many patients.'
    },
    smoker: {
      name: 'Smoking',
      what: 'Tobacco smoke contains tar, carbon monoxide and thousands of other chemicals. Vapes also deliver nicotine and irritating chemicals.',
      effect: 'Smoke paralyses and destroys cilia, so mucus and tar collect in the airways. Over years it causes chronic bronchitis, emphysema and lung cancer.',
      risks: 'Nicotine is highly addictive, so most smokers start as teenagers.',
      reduce: 'Not starting. Quitting at any age helps: coughing improves within weeks as the cilia regrow.'
    }
  };

  // Mystery patients: a pool with several people per condition. The clinic picks one per condition at random,
  // so a class sees different patients, and none of them are the characters from the guided condition journeys.
  const PATIENTS = [
    { id: 'asthma1', who: 'Priya, 15', story: 'Priya has been coughing at night and feels tight in the chest after netball training. It comes and goes. She also gets itchy eyes and a runny nose every spring.', cond: { asthma: true, air: 'pollen' }, answer: 'asthma' },
    { id: 'asthma2', who: 'Liam, 9', story: 'The bushfire smoke rolled into town this morning. Liam has been coughing and his breathing makes a whistling noise. His older sister uses a blue puffer.', cond: { asthma: true, air: 'smoke' }, answer: 'asthma' },
    { id: 'asthma3', who: 'Hannah, 24', story: 'Hannah ran for the bus on a cold morning, and now she can\'t catch her breath, her chest feels tight, and she can only say a few words at a time. She had eczema as a child.', cond: { asthma: true, attack: true }, answer: 'asthma' },
    { id: 'emph1', who: 'Ron, 68', story: 'Ron worked for 40 years and smoked for most of them. Over several years he has become more and more puffed. Now he stops to rest halfway up his own driveway.', cond: { emphysema: true }, answer: 'emphysema' },
    { id: 'emph2', who: 'Dorothy, 74', story: 'Dorothy gave up cigarettes ten years ago, but her breathing keeps getting worse. She breathes out slowly through pursed lips, and her chest looks round like a barrel.', cond: { emphysema: true }, answer: 'emphysema' },
    { id: 'emph3', who: 'Frank, 63', story: 'Frank, a long-time smoker, says he can\'t get a full breath out. He gets puffed doing the gardening and has lost weight because eating makes him breathless.', cond: { emphysema: true }, answer: 'emphysema' },
    { id: 'bron1', who: 'Gary, 49', story: 'Gary has smoked since he was 16. Every morning he coughs up mucus, and the cough has hung around for months, two winters in a row.', cond: { bronchitis: true, smoker: true }, answer: 'bronchitis' },
    { id: 'bron2', who: 'Mei, 35', story: 'Mei had a cold two weeks ago. The runny nose has gone, but she still has a chesty cough bringing up mucus, and her chest feels sore from coughing. She has no fever now.', cond: { bronchitis: true }, answer: 'bronchitis' },
    { id: 'bron3', who: 'Tony, 56', story: 'Tony has cut stone without a mask for 30 years and vapes. He coughs up mucus most days and gets lots of chest infections.', cond: { bronchitis: true, smoker: true }, answer: 'bronchitis' },
    { id: 'pneu1', who: 'Arthur, 82', story: 'Arthur lives in a nursing home and seems confused today. He has a temperature of 39 °C, a cough with rusty-coloured mucus, and is breathing fast.', cond: { pneumonia: true }, answer: 'pneumonia' },
    { id: 'pneu2', who: 'Sofia, 30', story: 'Sofia had the flu and was getting better, then suddenly got worse: a high fever, shivering, a cough with green mucus, and a stabbing pain in her chest when she breathes in.', cond: { pneumonia: true }, answer: 'pneumonia' },
    { id: 'pneu3', who: 'Daniel, 58', story: 'Daniel smokes and has diabetes. For three days he has had a fever, sweats, and a bad cough. He feels short of breath just sitting in bed.', cond: { pneumonia: true }, answer: 'pneumonia' },
    { id: 'cf1', who: 'Isla, 7', story: 'Isla has been in hospital with chest infections four times. She coughs up thick, sticky mucus, struggles to put on weight even though she eats a lot, and her skin tastes salty. Her parents are both well.', cond: { cf: true }, answer: 'cf' },
    { id: 'cf2', who: 'Noah, 16', story: 'Noah was diagnosed as a baby after a heel-prick test. He does physio every day, but this month he skipped it. Now his chest is full of thick mucus and he has another infection.', cond: { cf: true }, answer: 'cf' },
    { id: 'cf3', who: 'Ava, 4', story: 'Ava has a cough that never fully goes away, and her mucus is thick and hard to cough up. Her cousin has the same condition. Neither of her parents has it.', cond: { cf: true }, answer: 'cf' }
  ];
  // One patient for each condition, in a random order (rand defaults to Math.random).
  function pickPatients(rand) {
    rand = rand || Math.random;
    const out = ANSWERS.map(a => { const pool = PATIENTS.filter(p => p.answer === a); return pool[Math.floor(rand() * pool.length)]; });
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
  const ANSWERS = ['asthma', 'emphysema', 'bronchitis', 'pneumonia', 'cf'];

  return { ACTIVITIES, AIRS, CONDITIONS, PATIENTS, ANSWERS, pickPatients, HEALTHY_SURFACE, PEAK_FLOW, defaults, parts, solve, sounds };
});
