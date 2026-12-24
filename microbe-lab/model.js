// Microbe Lab. The facts and numbers behind the page. No drawing here.
//   grow():     what happens to microbes left somewhere for a while.
//   school():   24 students, 10 school days, four diseases that travel in four different ways.
//   CASES:      outbreaks to investigate. CLINIC and the walkthrough text live in app.js.
//
// Sources for the numbers used:
//   Salmonella grows from about 5.2 °C, best at 35 to 43 °C (ICMSF, in FAO/WHO risk assessment, table 6.14): https://www.fao.org/4/Y4392E/y4392e0n.htm
//   Food between 5 °C and 60 °C is in the range where microbes grow (2 hour/4 hour rule): https://www.foodstandards.gov.au/business/food-safety/2-hour-4-hour-rule
//   Flu viruses last 24 to 48 hours on steel and plastic (Bean and others 1982): https://pubmed.ncbi.nlm.nih.gov/6282993/
//   Hand washing: bacteria on 44% of hands before, 23% after water, 8% after soap (Burton and others 2011): https://pubmed.ncbi.nlm.nih.gov/21318017/
//   Ross River virus does not spread from person to person: https://www.health.nsw.gov.au/Infectious/factsheets/Pages/ross-river-fever.aspx
//   Gastro, soap and staying home: https://www.health.nsw.gov.au/Infectious/factsheets/Pages/Viral-Gastroenteritis.aspx
//   Tinea and thongs: https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/tinea
//   Broad Street 1854 (workhouse, brewery, factory): https://epi-snow.ph.ucla.edu/Stream2_BSPoutbreak_d.html
// The mould results match the sample results in the Stage 4 workbook. The chances of catching a disease in school() are made up,
// and set so that each disease spreads about as far as the others. Only the way it travels is different.
(function (root) {
  'use strict';

  // ---- 1. Grow microbes ------------------------------------------------------------------------------------------
  const PLACES = { freezer: { name: 'Freezer', T: -18 }, fridge: { name: 'Fridge', T: 4 }, bench: { name: 'Kitchen bench', T: 22 }, bag: { name: 'School bag on a hot day', T: 37 }, oven: { name: 'Hot oven', T: 75 }, cell: { name: 'Inside a living nose', T: 35 } };
  const TIMES = { 6: '6 hours', 24: '1 day', 168: '1 week' };
  const START = 100, FULL = 1e10;
  // How many times bacteria double in one hour (3 times an hour, or every 20 minutes, at 37 °C).
  const doublings = T => (T <= 5.2 || T > 46 ? 0 : 3 * Math.pow((T - 5.2) / (37 - 5.2), 2));
  const HALF = { freezer: 1e6, fridge: 60, bench: 6, bag: 2 }; // hours for half of the flu viruses to stop working
  // kind: bacteria, mould, yeast, virus. Returns the amount after `hours`: a count, a % of the bread, or the height of the dough (1 = no change).
  function grow(kind, place, damp, hours) {
    const T = PLACES[place].T;
    if (kind === 'bacteria') { if (T >= 60) return START * Math.pow(0.5, hours * 60); return Math.min(FULL, START * Math.pow(2, damp ? doublings(T) * hours : 0)); }
    if (kind === 'virus') {
      if (place === 'cell') return hours < 10 ? START : hours <= 48 ? START * Math.pow(20, Math.floor(hours / 10)) : START * 400 * Math.pow(0.5, (hours - 48) / 8);
      return T >= 60 ? 0 : START * Math.pow(0.5, hours / HALF[place]);
    }
    if (kind === 'mould') { const week = { freezer: [0, 0], fridge: [5, 0], bench: [60, 15], bag: [35, 5], oven: [0, 0] }[place][damp ? 0 : 1]; return week * Math.pow(hours / 168, 2.5); }
    const speed = { freezer: 0, fridge: 0.05, bench: 0.9, bag: 1.6, oven: 0 }[place]; return damp ? 1 + 1.3 * (1 - Math.exp(-speed * hours)) : 1;
  }
  const say = n => (n < 0.5 ? '0' : n >= 1e9 ? `${+(n / 1e9).toPrecision(2)} billion` : n >= 1e6 ? `${+(n / 1e6).toPrecision(2)} million` : Number(n.toPrecision(2)).toLocaleString('en-AU'));
  function report(kind, place, damp, hours) {
    const v = grow(kind, place, damp, hours);
    if (kind === 'mould') return v < 0.1 ? 'no mould that you can see' : v < 2 ? 'a tiny speck' : `${Math.round(v)}% covered`;
    if (kind === 'yeast') return v < 1.05 ? 'the dough hasn’t risen' : `${v.toFixed(1)} times as tall`;
    return `${v >= FULL ? 'over ' : ''}${say(v)} ${kind === 'virus' ? 'viruses' : 'bacteria'}`;
  }
  // Each mission is done when `ok` is true. pair = two different answers are needed.
  const MISSIONS = [
    { k: 'boom', kind: 'bacteria', t: 'Make a germ explosion', food: 'cooked chicken', p: 'There are 100 food poisoning bacteria on a piece of chicken. Get them past <b>1 million</b> in 6 hours.', only: 6,
      ok: (v, s) => v > 1e6 && s.hours === 6, near: 'Not enough. What do bacteria need to grow fast?',
      ask: 'What do bacteria need?', opts: [['Warmth, water and food', true, 'At 37 °C they split in two about every 20 minutes: 100, 200, 400, 800… That is also the temperature of your body.'], ['Dirt and darkness', false, 'You didn’t change the dirt or the light. What did you change?'], ['Lots of time, and nothing else', false, 'The chicken in the fridge had the same time. What was different?']] },
    { k: 'pause', kind: 'bacteria', t: 'Press pause', food: 'cooked chicken', p: 'Now stop them from growing, <b>without killing them</b>. Find two different ways.', pair: true,
      ok: v => Math.abs(v - START) < 1, near: 'There should still be 100 bacteria at the end.',
      ask: 'Why do we keep food in the fridge?', opts: [['The cold kills bacteria', false, 'Look at the count. The bacteria are still there.'], ['The cold stops most bacteria from multiplying', true, 'The fridge presses pause. It doesn’t kill them. Drying food works too, which is why jerky and dry pasta last so long.'], ['The dark kills bacteria', false, 'A school bag is dark too, and they loved it in there.']] },
    { k: 'kill', kind: 'bacteria', t: 'Wipe them out', food: 'cooked chicken', p: 'Get rid of <b>every last one</b>.',
      ok: v => v < 0.5, near: 'Some are still alive.',
      ask: 'Leftover rice sat in a warm bag all day. Is it safe if you heat it until it is steaming?', opts: [['Yes, heat fixes everything', false, 'Heat kills bacteria. But some of them have already left a poison (a toxin) in the food, and heat doesn’t always destroy it.'], ['No, because poisons made by the bacteria may still be there', true, 'Heat kills the bacteria, but some toxins survive cooking. If in doubt, throw it out.']] },
    { k: 'mould', kind: 'mould', t: 'Grow a fur coat', food: 'bread', p: 'Swap to a <b>fungus</b>. Mould spores have landed on this bread. Cover at least <b>half</b> of it.',
      ok: v => v >= 50, near: 'Not half yet. Mould is slower than bacteria, and it isn’t fond of 37 °C.',
      ask: 'You cut the furry bit off. Is the rest of the bread safe?', opts: [['Yes, the mould is gone', false, 'Look at the close-up. How far do the threads go?'], ['No, there are threads that you can’t see', true, 'Mould grows as thin threads called hyphae. They spread through soft food a long way past the fur.']] },
    { k: 'virus', kind: 'virus', t: 'Copy a virus', food: 'a door handle', p: '100 <b>flu viruses</b> have landed on a door handle. Make them multiply. (This one is tricky!)',
      ok: v => v > 1000, near: 'Not multiplying. What is different about a virus?',
      ask: 'Why couldn’t the virus multiply on the handle, even when it was warm and damp?', opts: [['It was too cold', false, 'You could make it 37 °C and it still didn’t work.'], ['It isn’t made of cells, so it needs a living cell to copy it', true, 'A virus is only a set of instructions in a coat. It takes over a living cell, and the cell builds the copies.'], ['There was no food for it', false, 'Viruses don’t eat. What did the nose have that the handle didn’t?']] },
    { k: 'yeast', kind: 'yeast', t: 'Put a microbe to work', food: 'bread dough', p: 'Not all microbes are trouble. <b>Yeast</b> is a helpful fungus. Make this dough <b>double</b> its height.',
      ok: v => v >= 2, near: 'The dough is still too flat.',
      ask: 'What makes the dough rise?', opts: [['Bubbles of gas that the yeast makes', true, 'Yeast feeds on sugar and gives off carbon dioxide. The bubbles are the holes in your bread. Then the oven kills the yeast.'], ['The flour melts', false, 'Flour doesn’t melt. Look at the bubbles in the close-up.'], ['The yeast cells get as big as peas', false, 'Each yeast cell stays tiny. Look at what is around them.']] },
  ];

  // ---- 2. Follow the germs ------------------------------------------------------------------------------------------
  const N = 24, DAYS = 10;
  const STEPS = [['class', 'In class'], ['taps', 'Toilets and taps'], ['lunch', 'Lunch'], ['class', 'In class'], ['change', 'Change room'], ['oval', 'Sport by the creek']];
  const DISEASES = {
    flu: { name: 'Flu', type: 'virus', route: 'air', best: 'mask', from: 1, to: 5, feel: 2, story: 'One student has the flu.' },
    gastro: { name: 'Gastro', type: 'virus', route: 'hands', best: 'soap', from: 1, to: 5, feel: 1, story: 'One student has gastro, a stomach bug.' },
    tinea: { name: 'Tinea', type: 'fungus', route: 'floor', best: 'thongs', from: 1, to: 99, feel: 99, story: 'One student has tinea, an itchy fungus between the toes. They haven’t noticed it yet.' },
    ross: { name: 'Ross River virus', type: 'virus', route: 'mozzie', best: 'repel', from: 99, to: 99, feel: 1, story: 'One student has Ross River virus. Their joints ache and they feel very tired.' },
  };
  const ROUTES = [['air', 'Through the air'], ['hands', 'On hands and taps, then into mouths'], ['floor', 'On the wet floor'], ['mozzie', 'By mosquitoes']];
  const PROTECT = { mask: 'Masks and open windows', soap: 'Soap before eating', thongs: 'Thongs in the change room', repel: 'Repellent, and tip out still water', home: 'Sick students stay home' };
  function rng(seed) { let a = seed * 7919 + 13; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const tableOf = i => Math.floor(i / 4), tapOf = (i, d) => (i + Math.floor(i / 4) * d + d) % 4;
  // One outbreak. on = list of protections. Returns a frame for every step of every day, so that the page can play it.
  function school(dis, on, seed) {
    const D = DISEASES[dis], R = rng(seed), has = k => on.includes(k), day0 = Array(N).fill(null), seat = [...Array(N).keys()];
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [seat[i], seat[j]] = [seat[j], seat[i]]; }
    const first = 9; day0[first] = -1; const quiet = seat.map(() => R() < 0.25); // some people pass germs on without feeling sick
    quiet[first] = false;
    const frames = [], perDay = []; let floor = 0, taps = [false, false, false, false];
    for (let d = 0; d < DAYS; d++) {
      const age = i => (day0[i] === null ? -1 : d - day0[i]), sheds = i => age(i) >= D.from && age(i) <= D.to, ill = i => day0[i] !== null && age(i) >= D.feel && !quiet[i];
      const away = seat.map((_, i) => has('home') && ill(i) && d > 0), hands = Array(N).fill(false); floor *= 0.5; taps = taps.map(x => x && R() < 0.4); // some germs last overnight
      STEPS.forEach(([where], s) => {
        const hit = [], here = i => !away[i], catchIt = i => { if (day0[i] === null) { day0[i] = d; hit.push(i); } };
        const well = i => here(i) && day0[i] === null;
        for (let i = 0; i < N; i++) {
          if (dis === 'flu' && where !== 'oval' && where !== 'change' && where !== 'taps' && well(i)) {
            let miss = 1; for (let j = 0; j < N; j++) if (here(j) && sheds(j)) miss *= 1 - ((tableOf(seat[i]) === tableOf(seat[j]) ? 0.05 : 0.0045) * (has('mask') ? 0.2 : 1) + (tableOf(seat[i]) === tableOf(seat[j]) ? 0.005 : 0) * (has('soap') ? 0.2 : 1));
            if (R() > miss) catchIt(i);
          }
          if (dis === 'gastro' && where === 'taps' && here(i)) { const t = tapOf(seat[i], d); if (sheds(i)) { hands[i] = true; if (R() < 0.95) taps[t] = true; } else if (taps[t] && R() < 0.85) hands[i] = true; }
          if (dis === 'gastro' && where === 'lunch' && hands[i] && has('soap') && R() < 0.9) hands[i] = false;
          if (dis === 'gastro' && where === 'lunch' && well(i) && hands[i] && R() < 0.34) catchIt(i);
          if (dis === 'tinea' && where === 'change' && here(i)) { const shoe = has('thongs') ? 0.1 : 1; if (sheds(i)) floor = Math.min(1, floor + 0.4 * shoe); else if (well(i) && R() < 0.19 * floor * shoe) catchIt(i); }
          if (dis === 'ross' && where === 'oval' && well(i) && R() < 0.125 * (has('repel') ? 0.12 : 1)) catchIt(i);
        }
        frames.push({ day: d, step: s, where, got: day0.map(x => x !== null), sheds: seat.map((_, i) => sheds(i)), ill: seat.map((_, i) => ill(i)), away: [...away], hands: [...hands], taps: [...taps], floor, hit, total: day0.filter(x => x !== null).length });
      });
      perDay.push(day0.filter(x => x !== null).length);
    }
    return { dis, on, seat, first, frames, perDay, total: perDay[DAYS - 1] };
  }
  const memo = {};
  // The average of many outbreaks, and one outbreak that is close to the average (that is the one the page plays).
  function typical(dis, on) {
    const key = dis + '|' + [...on].sort().join('+'); if (memo[key]) return memo[key];
    const runs = []; for (let s = 1; s <= 200; s++) runs.push(school(dis, on, s).total);
    const mean = runs.reduce((a, b) => a + b, 0) / runs.length; let best = 0; runs.forEach((r, i) => { if (Math.abs(r - mean) < Math.abs(runs[best] - mean)) best = i; });
    return (memo[key] = { mean, run: school(dis, on, best + 1) });
  }

  // ---- 4. Outbreak detective ------------------------------------------------------------------------------------------
  // 20 people. Each clue: [key, question, sick people who say yes, well people who say yes].
  const CASES = [
    { k: 'camp', t: 'Trouble at camp', sick: 9, story: 'It is the last morning of Year 7 camp. In the night, 9 of 20 students had vomiting and diarrhoea.', what: 'the sick stomachs',
      clues: [['water', 'Did you drink the tank water?', 8, 9], ['curry', 'Did you eat the chicken curry?', 8, 1], ['eggs', 'Did you eat the eggs?', 4, 5], ['creek', 'Did you swim in the creek?', 5, 6], ['cabin', 'Did you sleep in Cabin 2?', 4, 4]], source: 'curry',
      no: { water: 'Nearly every sick student drank it (8 of 9). But so did 9 of the 11 who are well! If the water was the problem, they would be sick too.', x: 'About the same share are sick whether they said yes or no. That clue makes no difference.' },
      why: 'Eating the curry made a huge difference. The cook tells you that it sat on the bench all afternoon, and a lab finds bacteria in the leftovers.',
      ask: 'One sick student didn’t eat any curry. How could that happen?', opts: [['The curry can’t be the source after all', false, 'One odd case doesn’t cancel the other evidence. How else could the germs reach this student?'], ['Germs from a sick friend got onto their hands, and then into their mouth', true, 'Once people are sick, germs can travel on hands and taps too. Real outbreaks nearly always have a few odd cases.']],
      fixAsk: 'What should the camp change first?', fix: [['Put cooked food in the fridge within 2 hours', true, 'That keeps bacteria from multiplying. Washing hands with soap helps with the rest.'], ['Give everyone repellent', false, 'Mosquitoes didn’t cause this one. Block the way that these germs travel.'], ['Ban swimming in the creek', false, 'The swimmers weren’t any sicker than the others.']] },
    { k: 'feet', t: 'Itchy feet', sick: 7, story: 'After four weeks of swimming training, 7 of the 20 people in the squad have itchy, peeling skin between their toes.', what: 'the itchy feet',
      clues: [['pool', 'Did you swim in the pool?', 7, 13], ['pizza', 'Did you eat pizza on Friday?', 3, 6], ['shower', 'Did you walk barefoot in the showers?', 7, 2], ['goggles', 'Did you share goggles?', 2, 4]], source: 'shower',
      no: { pool: 'Every one of them swam, sick or not. A clue that is the same for everybody can’t tell you anything.', x: 'About the same share are sick whether they said yes or no. That clue makes no difference.' },
      why: 'Nobody who wore thongs has itchy feet. A skin sample shows the threads of a fungus. It is tinea.',
      ask: 'Two people went barefoot but feel fine. Why might that be?', opts: [['They were lucky, or it is too early to see it', true, 'You don’t catch a disease every time that you meet a germ. Tinea also takes a while to show.'], ['Tinea isn’t caught from floors', false, 'All 7 sick people went barefoot, and nobody in thongs is sick. That is strong evidence.']],
      fixAsk: 'What should the squad do first?', fix: [['Wear thongs in the showers, and dry between their toes', true, 'Thongs keep the fungus off their feet. Drying takes away the water that it needs.'], ['Take antibiotics', false, 'Antibiotics kill bacteria. This is a fungus.'], ['Wear masks', false, 'This fungus doesn’t travel through the air to your toes.']] },
    { k: 'joints', t: 'Aching joints', sick: 8, story: 'It rained for weeks before the bushwalking trip. About 9 days after they came home, 8 of the 20 walkers have sore joints, a rash and no energy.', what: 'the aching joints',
      clues: [['tent', 'Did you share a tent with someone who is sick?', 4, 5], ['bottle', 'Did you share a drink bottle?', 3, 5], ['sausage', 'Did you eat the sausages?', 7, 10], ['dusk', 'Did you sit by the creek at dusk without repellent?', 7, 2]], source: 'dusk',
      no: { sausage: 'Nearly all of the sick walkers ate sausages. But so did 10 of the 12 who are well. Look for a clue that makes a <b>difference</b>.', x: 'About the same share are sick whether they said yes or no. That clue makes no difference.' },
      why: 'There were clouds of mosquitoes at the creek. Blood tests show Ross River virus.',
      ask: 'Can the sick walkers give it to their families?', opts: [['Yes, by coughing', false, 'Sharing a tent made no difference. What had to bite them first?'], ['No, it needs a mosquito to carry it', true, 'The mosquito is a <b>vector</b>: it carries the virus, but the virus causes the disease. Sharing a tent, a meal or a drink doesn’t spread it.']],
      fixAsk: 'What would you tell the next group?', fix: [['Use repellent, wear long sleeves and sleep under a net', true, 'No bites means no Ross River virus.'], ['Wash your hands with soap', false, 'That is a great habit, but this virus doesn’t travel on hands.'], ['Keep the sick walkers away from everyone', false, 'They can’t pass it on to other people, so this wouldn’t help.']] },
    { k: 'choir', t: 'The silent choir', sick: 10, story: 'It is a week before the winter concert. Half of the 20 performers have a fever, a cough and aching muscles.', what: 'the fevers',
      clues: [['cold', 'Did you go outside without a jumper?', 6, 5], ['bus', 'Do you catch the 402 bus?', 5, 5], ['room', 'Did you sing in the small room with the windows shut?', 9, 2], ['sushi', 'Did you eat sushi from the canteen?', 4, 4]], source: 'room',
      no: { cold: 'Six sick people did, but so did five well people. Being cold doesn’t give you the flu. A virus does!', x: 'About the same share are sick whether they said yes or no. That clue makes no difference.' },
      why: 'They sang for an hour in a small room with no fresh air, and one singer was coughing. Nose swabs show the flu virus.',
      ask: 'Is it a good idea to ask for antibiotics?', opts: [['Yes, they will get better before the concert', false, 'Antibiotics attack bacteria. What did the swabs show?'], ['No, because flu is a virus', true, 'Antibiotics do nothing to viruses. Rest and fluids help while the immune system does the work.']],
      fixAsk: 'What should the choir do first?', fix: [['Open the windows, and send sick singers home to rest', true, 'Fresh air spreads the tiny drops out, and sick singers aren’t there to add more.'], ['Wear warmer jumpers', false, 'Warm jumpers are nice, but they don’t stop a virus in the air.'], ['Throw out the sushi', false, 'The sushi eaters weren’t any sicker than the others.']] },
  ];
  const LONDON = [['work', 'The workhouse', 5, 535, ['It had its own well']], ['beer', 'The brewery', 0, 70, ['It had its own well,', 'and the men drank beer']], ['factory', 'The factory', 18, 200, ['Workers drank pump', 'water from tubs']]];
  // Which 20 people say yes to each clue. The same every time.
  function people(c) {
    const R = rng(c.t.length * 31), order = [...Array(20).keys()]; for (let i = 19; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const ppl = order.map((_, i) => ({ i, sick: order.indexOf(i) < c.sick, yes: {} })), S = ppl.filter(p => p.sick), W = ppl.filter(p => !p.sick);
    c.clues.forEach(([k, , a, b]) => { mark(S, k, a, R); mark(W, k, b, R); });
    return ppl;
  }
  function mark(list, k, count, R) { const o = list.map(p => [R(), p]).sort((x, y) => x[0] - y[0]); o.forEach(([, p], i) => { p.yes[k] = i < count; }); }
  const share = (c, k) => { const [, , a, b] = c.clues.find(x => x[0] === k), yes = a + b, no = 20 - yes; return { a, yes, no, sickNo: c.sick - a, y: a / yes, n: no ? (c.sick - a) / no : null }; };

  const WASH = { none: 44, water: 23, soap: 8 };
  const api = { PLACES, TIMES, START, FULL, doublings, grow, say, report, MISSIONS, N, DAYS, STEPS, DISEASES, ROUTES, PROTECT, school, typical, CASES, LONDON, people, share, WASH };
  if (typeof module !== 'undefined') module.exports = api; else root.MicrobeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
