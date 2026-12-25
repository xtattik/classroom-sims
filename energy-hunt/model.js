// Where Did the Energy Go? The energy blocks, scenes, machine parts and questions. No drawing here, so it can be tested with Node.
//
// Every scene has 20 energy blocks. A block can change form or move somewhere else. It is never added or removed.
// Sources: tennis ball bounce (92 cm drop, 46.6 cm rebound), hypertextbook.com/facts/2006/restitution.shtml. A light ball on a string loses its
// energy to the air within a few swings, UCSB lecture demonstration 40.37. The sound of a bounce is far less than one block: about 93 dB at 3 m
// for a basketball (arxiv.org/abs/0808.3278) works out at under a tenth of 1% of its energy. How the heat is shared between the ball, the floor
// and the air is an estimate. The amounts in the chain reaction machine are made up for the puzzle.
(function (root) {
  'use strict';
  const N = 20;
  const FORMS = {
    G: { name: 'gravitational', long: 'Gravitational energy', col: '#b98af0' }, K: { name: 'kinetic', long: 'Kinetic energy', col: '#ff9d45' },
    E: { name: 'elastic', long: 'Elastic energy', col: '#35c3cf' }, C: { name: 'chemical', long: 'Chemical energy', col: '#63c96b' },
    H: { name: 'heat', long: 'Heat (thermal energy)', col: '#ff6158' }, L: { name: 'light', long: 'Light energy', col: '#ffe066' },
    S: { name: 'sound', long: 'Sound energy', col: '#f59ad6' }, Z: { name: 'electrical', long: 'Electrical energy', col: '#58aefc' }, N: { name: 'nuclear', long: 'Nuclear energy', col: '#c3cf5a' },
  };

  // ---- Three things that stop -------------------------------------------------------------------------------------------------
  const REBOUND = 46.6 / 92, FALL = 0.9, HIT = 0.16, BOUNCES = 6;
  const SEGS = (() => {
    const list = [{ kind: 'fall', d: FALL, e: 1 }];
    for (let n = 1; n <= BOUNCES; n++) {
      const a = REBOUND ** (n - 1), b = n === BOUNCES ? 0 : REBOUND ** n; list.push({ kind: 'hit', d: HIT, e: a, to: b });
      if (b) { list.push({ kind: 'rise', d: FALL * Math.sqrt(b), e: b }); list.push({ kind: 'fall', d: FALL * Math.sqrt(b), e: b }); }
    }
    let t = 0; list.forEach(s => { s.t = t; t += s.d; }); list.end = t; return list;
  })();
  function ball(t) {
    if (t >= SEGS.end) return { y: 0, squash: 0, G: 0, K: 0, E: 0, heat: 1 };
    const s = SEGS.filter(q => q.t <= Math.max(0, t)).pop(), u = (Math.max(0, t) - s.t) / s.d;
    if (s.kind === 'hit') { const m = s.e + (s.to - s.e) * u, k = Math.sin(Math.PI * u); return { y: 0, squash: k * Math.sqrt(s.e), G: 0, K: m * (1 - k), E: m * k, heat: 1 - m }; }
    const y = s.e * (s.kind === 'fall' ? 1 - u * u : 1 - (1 - u) * (1 - u)); return { y, squash: 0, G: y, K: s.e - y, E: 0, heat: 1 - s.e };
  }
  const SWING = 13;
  function pendulum(t) {
    if (t >= SWING) return { a: 0, G: 0, K: 0, E: 0, heat: 1 };
    let e = Math.exp(-t / 3.4); if (t > 11) e *= (SWING - t) / 2;
    const c = Math.cos(t * 2 * Math.PI / 1.8); return { a: Math.sqrt(e) * c, G: e * c * c, K: e * (1 - c * c), E: 0, heat: 1 - e };
  }
  const SLIDE = 3.4;
  function box(t) { const u = Math.min(1, t / SLIDE), k = (1 - u) ** 2; return { x: 1 - k, G: 0, K: k, E: 0, heat: 1 - k }; }

  // share: where the heat ends up, out of 20 blocks. finds: which detector shows it. joules: energy at the start.
  const SCENES = {
    ball: { name: 'Bouncing ball', thing: 'the ball', at: ball, time: SEGS.end + 0.6, start: 'G', share: { self: 14, floor: 4, air: 2 }, where: { self: 'in the ball', floor: 'in the floor', air: 'in the air' }, joules: 0.0577 * 9.8 * 0.92 },
    pendulum: { name: 'Swinging ball', thing: 'the swinging ball', at: pendulum, time: SWING + 0.5, start: 'G', share: { floor: 3, air: 17 }, where: { floor: 'in the string and hook', air: 'in the air' }, joules: 0.03 * 9.8 * 0.3 },
    box: { name: 'Sliding box', thing: 'the box', at: box, time: SLIDE + 0.6, start: 'K', share: { self: 10, floor: 10 }, where: { self: 'in the box', floor: 'in the floor' }, joules: 0.5 * 5 * 2 * 2 },
  };
  // The order in which heat blocks arrive, so that the shares stay right the whole way and no block ever comes back.
  function heatOrder(share) {
    const keys = Object.keys(share), got = {}, out = []; keys.forEach(k => { got[k] = 0; });
    for (let i = 1; i <= N; i++) { const k = keys.filter(q => got[q] < share[q]).reduce((a, b) => (share[b] / N * i - got[b] > share[a] / N * i - got[a] + 1e-9 ? b : a)); got[k]++; out.push(k); }
    return out;
  }
  Object.values(SCENES).forEach(s => { s.order = heatOrder(s.share); });
  // All 20 blocks at time t: [{ form, place }], where place is 'move' for energy you can see in the motion, height or squash.
  function blocks(key, t) {
    const s = SCENES[key], q = s.at(t), h = Math.min(N, Math.round(q.heat * N)), m = N - h, sum = q.G + q.K + q.E, out = [];
    const e = sum ? Math.round(m * q.E / sum) : 0, g = sum ? Math.min(m - e, Math.round(m * q.G / sum)) : 0;
    for (let i = 0; i < N; i++) out.push(i < g ? { form: 'G', place: 'move' } : i < g + e ? { form: 'E', place: 'move' } : i < m ? { form: 'K', place: 'move' } : { form: 'H', place: s.order[N - 1 - i] });
    return out;
  }
  // Detectors: the heat camera sees warm objects, the air detector sees warm air, and the microphone only ever finds a trace.
  const DETECT = { heat: ['self', 'floor'], air: ['air'], mic: [] };
  const found = (key, t, on) => blocks(key, t).map(b => Object.assign({ seen: b.place === 'move' || on.some(d => DETECT[d].includes(b.place)) }, b));
  const LINES = { ball: ['move', 'self'], floor: ['move', 'self', 'floor'], room: ['move', 'self', 'floor', 'air'] };
  const inside = (line, t) => blocks('ball', t).filter(b => LINES[line].includes(b.place));

  // ---- Name the chain -----------------------------------------------------------------------------------------------------------
  const CHAINS = [
    { key: 'toaster', title: 'Toaster', story: 'Start with the energy that comes from the power point. Finish with the energy that browns the bread.', chain: ['Z', 'H'], cards: ['C', 'Z', 'H', 'K'], hints: ['It is plugged into a power point. Which form comes down the wire?', 'What does the glowing wire give to the bread?'], leak: 'Some heat misses the bread and warms the kitchen instead.' },
    { key: 'torch', title: 'Torch', story: 'Start with the energy stored in the battery. Finish with what you see.', chain: ['C', 'Z', 'L'], cards: ['L', 'C', 'S', 'Z'], hints: ['A battery is full of substances that can react. Which form is that?', 'What flows around the circuit in the wires?', 'What is a torch for?'], leak: 'The battery, wires and globe also get a little warm.' },
    { key: 'dam', title: 'Hydro power station', story: 'Start with water held high up behind a dam. Finish with what goes down the power lines.', chain: ['G', 'K', 'Z'], cards: ['K', 'Z', 'G', 'E', 'H'], hints: ['The water is high up and not moving yet. What is stored because of height?', 'The water rushes down the pipe and spins a turbine. Which form do moving things have?', 'The spinning turbine turns a generator. What does a generator make?'], leak: 'Rubbing in the pipe and the generator turns some of the energy into heat.' },
    { key: 'guitar', title: 'Guitar string', story: 'Start with the string stretched to one side by a finger. Finish with what you hear.', chain: ['E', 'K', 'S'], cards: ['S', 'C', 'K', 'E', 'L'], hints: ['The string is stretched, but it isn’t moving yet. Which stored energy is that?', 'The finger lets go and the string whips back and forth. Which form do moving things have?', 'What reaches your ears?'], leak: 'The string and the air also warm up by a tiny amount.' },
    { key: 'slingshot', title: 'Slingshot', story: 'Start with the energy in the person’s muscles. A ball is fired straight up. Finish when the ball is at its highest point.', chain: ['C', 'E', 'K', 'G'], cards: ['G', 'E', 'K', 'C', 'S'], hints: ['Muscles get their energy from food. Which form is stored in food?', 'The rubber is stretched. Which stored energy is that?', 'The ball has just left the slingshot. What does it have because it is moving?', 'At the top, the ball stops for a moment. What does it have because it is high up?'], leak: 'Muscles give out a lot of heat as they work. That is why you get hot.' },
    { key: 'garden', title: 'Solar garden light', story: 'Start with sunshine in the day. The battery fills up. Finish with what you see at night.', chain: ['L', 'Z', 'C', 'Z', 'L'], cards: ['L', 'Z', 'C', 'K', 'H'], hints: ['What reaches the panel from the Sun?', 'What does a solar panel make?', 'The battery is being filled. Which form does a battery store?', 'At night, the battery pushes a current around the circuit. Which form is that?', 'What does the globe give out?'], leak: 'The panel, battery and globe all give out heat, so less light comes out than went in.' },
  ];
  // The first card that is wrong, or -1.
  const checkChain = (c, got) => c.chain.findIndex((f, i) => got[i] !== f);

  // ---- Chain reaction machine -----------------------------------------------------------------------------------------------------------
  // pass: hands on a share of what hits it. store: holds its own energy, and only needs a tap of at least `need` to let it go.
  const PARTS = {
    smooth: { name: 'Smooth track', kind: 'pass', share: 0.9, secs: 0.9, note: 'passes on most of what it gets' },
    carpet: { name: 'Carpet track', kind: 'pass', share: 0.4, secs: 1.3, note: 'lots of friction, so it passes on less than half' },
    lever: { name: 'Swinging lever', kind: 'pass', share: 0.7, secs: 1, note: 'passes on about 7 out of every 10 blocks' },
    domino: { name: 'Dominoes', kind: 'store', form: 'G', need: 1, store: 6, out: 3, secs: 1.7, note: 'holds 6 blocks. A tap of 1 block sets it off' },
    spring: { name: 'Set spring', kind: 'store', form: 'E', need: 2, store: 8, out: 6, secs: 1, note: 'holds 8 blocks. A tap of 2 blocks sets it off' },
    motor: { name: 'Battery motor', kind: 'store', form: 'C', need: 1, store: 10, out: 6, secs: 1.7, note: 'holds 10 blocks. A tap of 1 block presses the switch' },
  };
  const BELL = 3, TOP = 10;
  // Follows the blocks through the machine. Each station: what came in, what it held, what went on, and what was left behind as heat.
  function run(height, parts) {
    const st = [{ part: 'ramp', in: 0, store: height, form: 'G', out: height, heat: 0, ok: true }];
    let e = height, stopped = -1;
    parts.forEach((k, i) => {
      const p = PARTS[k], s = { part: k, in: e, store: p.store || 0, form: p.form, out: 0, heat: 0, kept: 0, ok: false };
      if (stopped >= 0) { s.kept = s.store; s.never = true; st.push(s); return; }
      if (p.kind === 'pass') { s.out = Math.max(0, Math.min(e - 1, Math.round(e * p.share))); s.heat = e - s.out; s.ok = s.out > 0; } else if (e >= p.need) { s.out = p.out; s.heat = e + p.store - p.out; s.ok = true; } else { s.heat = e; s.kept = p.store; }
      e = s.out; if (!s.ok) stopped = i + 1; st.push(s);
    });
    const rings = stopped < 0 && e >= BELL; st.push({ part: 'bell', in: e, store: 0, out: 0, sound: rings ? 1 : 0, heat: rings ? e - 1 : e, ok: rings, never: stopped >= 0 });
    return { st, rings, stopped: stopped >= 0 ? stopped : rings ? -1 : st.length - 1, total: st.reduce((a, s) => a + s.store, 0) };
  }
  // The forms of energy in order, for the chain under the machine. Heat is left out, because every step makes some.
  function forms(r) {
    const out = ['G', 'K']; r.st.slice(1, -1).forEach(s => { if (!s.ok) return; if (s.part === 'motor') out.push('C', 'Z', 'K'); else if (s.form) out.push(s.form, 'K'); }); if (r.rings) out.push('S');
    return out.filter((f, i) => f !== out[i - 1]);
  }
  const ALL = Object.keys(PARTS);
  const BRIEFS = [
    { title: 'Finish it', text: 'One part is missing. Choose the part that will ring the bell.', height: 4, parts: ['carpet', null, 'smooth'], locked: [0, 2], fixedHeight: true, choose: ['lever', 'domino', 'spring'], done: r => r.rings,
      say: 'The carpet turned half of the energy into heat, so only a weak tap was left. The spring already held 8 blocks. The tap just let them go.' },
    { title: 'Fix it', text: 'This machine stops before it reaches the bell. Run it and see where the energy goes. Then change <b>one thing only</b>.', height: 6, parts: ['carpet', 'lever', 'lever'], locked: [], choose: ALL, limit: 1, done: (r, o) => r.rings && o.changes === 1,
      say: 'There are two ways to fix a machine like this. You can waste less (cut the friction), or add a part that already holds energy.' },
    { title: 'Design it', text: 'Ring the bell with <b>three different parts</b>. Use at least <b>four forms of energy</b>. Heat doesn’t count, because every machine makes it.', height: 6, parts: [null, null, null], locked: [], choose: ALL, done: (r, o) => r.rings && new Set(o.parts).size === 3 && new Set(forms(r)).size >= 4,
      say: 'You have an energy chain worth writing down. It is under the machine.' },
    { title: 'Improve it', text: 'The carpet is stuck in the middle. Choose <b>two different parts</b> to go around it, then ring the bell from the <b>lowest start you can</b>.', height: 8, parts: [null, 'carpet', null], locked: [1], choose: ALL.filter(k => k !== 'carpet'), best: 1, done: (r, o) => r.rings && o.parts[0] !== o.parts[2],
      say: 'You can’t go any lower than that!' },
  ];
  const wrongBecause = (r) => { const i = r.stopped, s = r.st[i]; if (s.part === 'bell') return `The bell needs a hit of at least ${BELL} blocks. It only got ${s.in}.`; const p = PARTS[s.part]; return p.kind === 'pass' ? `It stopped at the ${p.name.toLowerCase()}. Only ${s.in} ${s.in === 1 ? 'block' : 'blocks'} got there, and friction turned ${s.in === 1 ? 'it' : 'them all'} into heat.` : `The ${p.name.toLowerCase()} needs a tap of at least ${p.need} blocks. It only got ${s.in}, so its own ${p.store} blocks stayed locked up.`; };

  // ---- Back to the Sun ------------------------------------------------------------------------------------------------------------------
  // links go backwards: [question, [options], right index, form, card label, why]
  const SUN = [
    { title: 'A kicked footy', now: ['K', 'Moving footy'], sun: true, links: [
      ['The footy got its energy from the kick. Where did your leg muscles get it?', ['From the ground', 'From the food you ate', 'Muscles make their own energy'], 1, 'C', 'Food', 'Muscles can’t make energy. They use chemical energy from food.'],
      ['You had a Vegemite sandwich. Where did the wheat get its energy?', ['From the soil', 'From water', 'From sunlight'], 2, 'L', 'Sunlight', 'Plants use light to make sugar. Soil gives them minerals and water, but not energy.']] },
    { title: 'A hot shower', now: ['H', 'Hot water'], sun: true, links: [
      ['This house has gas hot water. Where was the energy before the water got hot?', ['In the cold water', 'In the gas', 'In the match that lit it'], 1, 'C', 'Natural gas', 'Gas stores chemical energy, which comes out as heat when it burns. The match only started it.'],
      ['Where did the gas come from?', ['Living things buried millions of years ago', 'Air trapped under rocks', 'Lava'], 0, 'C', 'Ancient life', 'Oil and gas come mostly from tiny sea life. Coal comes mostly from swamp plants.'],
      ['Where did that ancient life get its energy?', ['From volcanoes', 'From sunlight', 'From the sea water'], 1, 'L', 'Ancient sunlight', 'It was sunlight, just very old sunlight. Your shower runs on it.']] },
    { title: 'A TV run by a wind turbine', now: ['Z', 'Electricity'], sun: true, links: [
      ['What gave the turbine its energy?', ['Moving air', 'A battery inside it', 'The blades make energy'], 0, 'K', 'Wind', 'Wind is moving air, so it has kinetic energy.'],
      ['What makes the air move?', ['The turbine blades', 'Trees moving', 'Some places being warmer than others'], 2, 'H', 'Warm air', 'Warm air rises and cooler air rushes in to take its place. That is wind.'],
      ['What warmed the air and the land?', ['Sunlight', 'The clouds', 'People’s heaters'], 0, 'L', 'Sunlight', 'The Sun warms some places more than others, and that drives the wind.']] },
    { title: 'A light run by a dam', now: ['Z', 'Electricity'], sun: true, links: [
      ['What gave the turbine its energy?', ['Falling water', 'Hot water', 'Salt in the water'], 0, 'G', 'Water up high', 'Water stored high up has gravitational energy. It becomes kinetic as the water falls.'],
      ['How did the water get up into the mountains?', ['It was pushed up by the dam', 'It flowed up the river', 'It evaporated, then fell as rain or snow'], 2, 'H', 'Water cycle', 'Water evaporates, rises, makes clouds, then falls on high ground.'],
      ['What makes sea water evaporate?', ['The Moon', 'Sunlight', 'Waves'], 1, 'L', 'Sunlight', 'Sunlight drives the whole water cycle.']] },
    { title: 'A natural hot spring', now: ['H', 'Hot water'], sun: false, from: 'atoms deep in the Earth', links: [
      ['Why is the water hot, even in winter?', ['The Sun warms it', 'Hot rock deep underground heats it', 'Fish keep it warm'], 1, 'H', 'Hot rock', 'The water has been deep underground, where the rock is hot.'],
      ['Why is it still so hot inside the Earth?', ['Sunlight soaks down', 'Coal is burning down there', 'Radioactive atoms break down, and some heat is left from when Earth formed'], 2, 'N', 'Atoms in the rock', 'Radioactive atoms in the rock slowly give out nuclear energy as heat.']], end: 'This one doesn’t go back to the Sun. The energy comes from inside the Earth.' },
    { title: 'A tidal power station', now: ['Z', 'Electricity'], sun: false, from: 'the spinning Earth', links: [
      ['Sea water rushes in and out, and turns the turbine. What makes the tide?', ['Wind', 'The pull of the Moon’s gravity, as the Earth spins', 'Whales'], 1, 'K', 'Tides', 'The Moon pulls the oceans into bulges. The Sun’s gravity helps a little too, but its light doesn’t.'],
      ['The tides take their energy from something enormous that is moving. What is it?', ['The spinning Earth', 'The clouds', 'The turbine'], 0, 'K', 'Spinning Earth', 'Tides slow the Earth’s spin a tiny bit. Each century, the day gets longer by about 2 thousandths of a second.']], end: 'This one doesn’t go back to sunlight. The energy comes from the spinning Earth.' },
  ];

  const api = { N, FORMS, SCENES, blocks, found, inside, LINES, DETECT, SEGS, REBOUND, CHAINS, checkChain, PARTS, ALL, BELL, TOP, run, forms, BRIEFS, wrongBecause, SUN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EnergyModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
