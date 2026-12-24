// Sankey Lab: the energy amounts, devices and questions. No drawing here, so it can be tested with Node.
(function (root) {
  'use strict';
  const num = v => { const s = String(+(+v).toFixed(2)), [a, b] = s.split('.'); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : a) + (b ? '.' + b : ''); };
  const sum = outs => outs.reduce((t, o) => t + o.J, 0);
  const useful = d => sum(d.outs.filter(o => o.useful));
  const efficiency = d => useful(d) / d.E * 100;
  const balanced = d => Math.abs(sum(d.outs) - d.E) < 1e-6 * Math.max(1, d.E);
  const out = (name, form, J, use, why) => ({ name, form, J, useful: !!use, why });

  // Devices to build. scale: energy for one grid square. steps: what the student does, in order.
  const LEVELS = [
    { key: 'led', device: 'LED globe', pic: 'led', unit: 'J', E: 100, inName: 'Electrical energy', inForm: 'electrical', scale: 10, steps: ['sort', 'width', 'eff'],
      outs: [out('Light', 'light', 40, true, 'The job of a globe is to make light, so light is the useful energy.'), out('Heat', 'heat', 60, false, 'You turn on a globe to see, not to warm the room. The heat is wasted.')],
      clue: ['Electrical energy in: <b>100 J</b>', 'Light out: <b>40 J</b>', 'Heat out: <b>60 J</b>'] },
    { key: 'fan', device: 'Electric fan', pic: 'fan', unit: 'J', E: 200, inName: 'Electrical energy', inForm: 'electrical', scale: 20, steps: ['sort', 'width', 'eff'],
      outs: [out('Moving air', 'kinetic', 140, true, 'A fan is meant to move air, so the kinetic energy of the air is useful.'), out('Heat and sound', 'heat', 60, false, 'Nobody buys a fan to get a warm motor or a hum. This energy is wasted.')],
      clue: ['Electrical energy in: <b>200 J</b>', 'Kinetic energy of the moving air: <b>140 J</b>', 'Heat and sound: <b>not measured</b>. You need to work it out.'], help: 'All of the energy has to go somewhere, so heat and sound = 200 − 140.' },
    { key: 'car', device: 'Petrol car', pic: 'car', unit: 'kJ', E: 1000, inName: 'Chemical energy (petrol)', inForm: 'chemical', scale: 50, steps: ['sort', 'width', 'eff'],
      outs: [out('Movement', 'kinetic', 250, true, 'A car’s job is to move, so kinetic energy is useful.'), out('Hot exhaust', 'heat', 400, false, 'The hot gas goes out of the exhaust pipe. It doesn’t help the car to move.'), out('Hot engine', 'heat2', 350, false, 'The radiator has to get rid of this heat so that the engine doesn’t overheat. It is wasted.')],
      clue: ['Chemical energy in the petrol: <b>1000 kJ</b>', 'Kinetic energy: <b>250 kJ</b>', 'Heat in the exhaust gas: <b>400 kJ</b>', 'Heat in the engine: <b>not measured</b>'], help: 'Heat in the engine = 1000 − 250 − 400.' },
    { key: 'kettle', device: 'Kettle', pic: 'kettle', unit: 'kJ', E: 400, inName: 'Electrical energy', inForm: 'electrical', scale: 40, steps: ['sort', 'scale', 'width'], given: 80,
      scales: [[4, 'That makes the input 100 squares wide. It won’t fit on the page.'], [40, 'The input is 10 squares wide. It fits, and the other amounts come out as whole squares.'], [200, 'That makes the input only 2 squares wide. The other amounts won’t be whole squares.']],
      outs: [out('Hot water', 'heat', 320, true, 'Here, heat is what we want, as long as it goes into the water. Useful means “does the job”, not “isn’t heat”.'), out('Heat to the kettle and air', 'heat2', 80, false, 'This heat never reaches the water, so it doesn’t do the job.')],
      clue: ['Electrical energy in: <b>400 kJ</b>', 'The kettle is <b>80% efficient</b>', 'You work out the rest.'], help: 'Useful energy = 0.80 × 400 = 320 kJ. The rest is wasted.' },
    { key: 'solar', device: 'Solar panel', pic: 'solar', unit: 'J', E: 200, inName: 'Light energy (sunlight)', inForm: 'light', scale: 10, steps: ['sort', 'width'], given: 20, findIn: true,
      outs: [out('Electrical energy', 'electrical', 40, true, 'A solar panel is there to make electricity.'), out('Heat and reflected light', 'heat', 160, false, 'Most of the sunlight warms the panel or bounces off it. This energy is wasted.')],
      clue: ['Electrical energy out: <b>40 J</b>', 'The panel is <b>20% efficient</b>', 'Work out the energy in, then the wasted energy.'], help: 'Energy in = 40 ÷ 0.20 = 200 J. It has to be bigger than the useful energy.' },
  ];

  // Compare the squares a student has set with the right number. Returns the first thing to fix, or null.
  function checkWidths(level, sq) {
    const s = level.scale, u = level.unit, right = v => v / s;
    if (level.findIn && sq.in !== right(level.E)) return { at: 'in', msg: `Start with the energy in. ${num(useful(level))} ${u} is ${level.given}% of it. Divide by ${(level.given / 100).toFixed(2)} to find all of it, then divide by the scale.` };
    const total = level.outs.reduce((t, o, i) => t + (sq[i] || 0), 0), inSq = right(level.E);
    for (let i = 0; i < level.outs.length; i++) {
      const o = level.outs[i]; if (sq[i] === right(o.J)) continue;
      const big = sq[i] > right(o.J) ? 'too wide' : 'too narrow';
      const more = total > inSq ? ` Your arrows out add up to ${total} squares, but only ${inSq} came in. The extra energy can’t come from nowhere.` : total < inSq ? ` ${inSq - total} of the ${inSq} squares coming in ${inSq - total === 1 ? 'has' : 'have'} nowhere to go yet. Energy can’t vanish.` : '';
      return { at: i, msg: `The “${o.name}” arrow is ${big}. Divide its energy by ${s} ${u} to get the number of squares.${more}` };
    }
    return null;
  }

  // A grid scale that gives between 8 and 20 squares for the energy in.
  function niceScale(E) { if (!(E > 0)) return 1; const p = 10 ** Math.floor(Math.log10(E / 8)); for (const m of [1, 2, 5, 10]) if (E / (m * p) <= 20) return m * p; return 10 * p; }

  // ---- Calculations ------------------------------------------------------------------------
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const MACHINES = [
    { device: 'An electric drill', pic: 'motor', inName: 'Electrical energy', inForm: 'electrical', use: 'Kinetic energy', uform: 'kinetic', waste: 'Heat and sound', effs: [55, 60, 65] },
    { device: 'A fan', pic: 'fan', inName: 'Electrical energy', inForm: 'electrical', use: 'Moving air', uform: 'kinetic', waste: 'Heat and sound', effs: [60, 70, 75] },
    { device: 'An LED globe', pic: 'led', inName: 'Electrical energy', inForm: 'electrical', use: 'Light', uform: 'light', waste: 'Heat', effs: [30, 40, 45] },
    { device: 'A petrol car', pic: 'car', inName: 'Chemical energy', inForm: 'chemical', use: 'Movement', uform: 'kinetic', waste: 'Heat', effs: [20, 25, 30] },
    { device: 'A kettle', pic: 'kettle', inName: 'Electrical energy', inForm: 'electrical', use: 'Hot water', uform: 'heat', waste: 'Heat to the kettle and air', effs: [75, 80, 85] },
  ];
  function machine(r, i) {
    const m = i === undefined ? pick(r, MACHINES) : MACHINES[i], eff = pick(r, m.effs), E = pick(r, [200, 400, 600, 800, 1200, 2000]), U = E * eff / 100;
    return Object.assign({}, m, { eff, E, U, W: E - U, outs: [out(m.use, m.uform, U, true), out(m.waste, m.uform === 'heat' ? 'heat2' : 'heat', E - U)] });
  }
  const dec = e => String(e / 100);
  const it = m => m.device, a = m => m.device[0].toLowerCase() + m.device.slice(1), Useful = m => m.use.toLowerCase();
  const QUESTIONS = [
    r => { const m = machine(r, 0); return { ...m, hide: 'waste', title: 'Find the wasted energy', story: `${it(m)} takes in ${num(m.E)} J of electrical energy. It gives out ${num(m.U)} J of useful kinetic energy.`, ask: 'How much energy is wasted?', answer: m.W, unit: 'J', tip: 'Energy in = useful + wasted. Which part is missing?', work: `Wasted = ${num(m.E)} − ${num(m.U)} = <b>${num(m.W)} J</b>. It became heat and sound.` }; },
    r => { const m = machine(r, 2); return { ...m, hide: 'eff', title: 'Find the efficiency', story: `${it(m)} takes in ${num(m.E)} J of electrical energy and gives out ${num(m.U)} J of light.`, ask: 'What is its efficiency?', answer: m.eff, unit: '%', tip: 'Divide the useful energy by the energy in. Then multiply by 100.', work: `${num(m.U)} ÷ ${num(m.E)} × 100 = <b>${m.eff}%</b>.` }; },
    r => { const m = machine(r, 1); return { ...m, hide: 'eff', hideUse: true, title: 'Efficiency from the waste', story: `${it(m)} takes in ${num(m.E)} J. It wastes ${num(m.W)} J as heat and sound.`, ask: 'What is its efficiency?', answer: m.eff, unit: '%', tip: 'You were given the wasted energy. Find the useful energy first, then divide it by the energy in.', work: `Useful = ${num(m.E)} − ${num(m.W)} = ${num(m.U)} J. Efficiency = ${num(m.U)} ÷ ${num(m.E)} × 100 = <b>${m.eff}%</b>.` }; },
    r => { const m = machine(r, 4); return { ...m, hide: 'use', hideWaste: true, title: 'Find the useful energy', story: `${it(m)} is ${m.eff}% efficient. It takes in ${num(m.E)} J of electrical energy.`, ask: 'How much energy goes into the water?', answer: m.U, unit: 'J', tip: `${m.eff}% means ${m.eff} J out of every 100 J is useful. Write it as a decimal (${dec(m.eff)}) and multiply.`, work: `${dec(m.eff)} × ${num(m.E)} = <b>${num(m.U)} J</b>.` }; },
    r => { const m = machine(r, 3); return { ...m, hide: 'in', hideWaste: true, title: 'Find the energy in', story: `${it(m)} is ${m.eff}% efficient. It needs ${num(m.U)} J of kinetic energy.`, ask: 'How much chemical energy must come from the petrol?', answer: m.E, unit: 'J', tip: `The energy in must be bigger than ${num(m.U)} J. Divide by the efficiency as a decimal (${dec(m.eff)}).`, work: `${num(m.U)} ÷ ${dec(m.eff)} = <b>${num(m.E)} J</b>. It is bigger than ${num(m.U)} J, so it makes sense.` }; },
    r => { const [e1, e2] = pick(r, [[80, 90], [90, 80], [80, 75], [50, 80], [90, 70], [80, 85]]), E = pick(r, [1000, 2000, 5000]), M1 = E * e1 / 100, M2 = M1 * e2 / 100, eff = e1 * e2 / 100;
      return { chain: true, E, e1, e2, M1, M2, eff, hide: 'eff', title: 'Two steps in a row', story: `An electric scooter’s battery gives ${num(E)} J to the motor. The motor is ${e1}% efficient. Then ${e2}% of the motor’s useful energy reaches the wheels.`, ask: 'What is the overall efficiency?', answer: eff, unit: '%', tol: 0.05, tip: 'Go one step at a time. Find the energy after the motor, then the energy at the wheels. Compare that with the energy from the battery.', work: `After the motor: ${dec(e1)} × ${num(E)} = ${num(M1)} J. At the wheels: ${dec(e2)} × ${num(M1)} = ${num(M2)} J. Overall: ${num(M2)} ÷ ${num(E)} × 100 = <b>${num(eff)}%</b>.` }; },
  ];

  const api = { num, sum, useful, efficiency, balanced, out, LEVELS, checkWidths, niceScale, QUESTIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SankeyModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
