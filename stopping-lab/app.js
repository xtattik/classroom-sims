// Stopping Distance Lab: the page. Walkthrough, stop in time, forces, predict and test, calculations, safer roads.
(function () {
  'use strict';
  const M = window.StopModel, G = window.Stage, S = window.Scene, P = window.Poe, { chips, fb, btn, row } = P, { withHelp, tab } = window.Lesson, { text, line, box } = G;
  const { AMBER, RED, GREEN, BLUE, PALE, GOLD } = S.C, r0 = v => v.toFixed(0);
  const RED_CAR = { colour: '#d9614c', dark: '#8a2f22' };

  // ---- Start here --------------------------------------------------------------------------
  const base = M.stop({ speed: 60 });
  const loop = (t, run, hold) => Math.max(0, (t % (run.time + hold + 0.6)) - 0.6);
  const intro = [
    { t: 'A car can’t stop at once', p: '<p>A kangaroo hops onto the road. The driver sees it and stops as fast as they can.</p><p>Watch the coloured strip under the road. It has <b>two parts</b>.</p>',
      fig(g, t) { S.view({ y: 110, h: 380, run: base, t: loop(t, base, 3), max: 60, gap: 50 }); text('The driver sees the kangaroo when the car is at 0 m', 500, 560, 21, PALE); },
      ask: ['When does the strip change from amber to red?', ['When the driver sees the kangaroo', 'When the car starts to slow down', 'When the car has stopped'], 1, 'Amber is before the brakes work. Red is while the car is slowing down.'] },
    { t: 'Part 1: reaction distance', p: '<p>First the driver has to notice the danger, decide what to do, and move their foot to the brake. This takes about <b>1.5 seconds</b>, even for an alert driver.</p><p>The car doesn’t wait. It keeps going at <b>full speed</b>. How far it goes in this time is the <b>reaction distance</b>.</p>',
      fig(g, t) { const u = Math.min(1.499, (t % 5) * 0.6); S.view({ y: 110, h: 380, run: base, t: u, max: 60, gap: 50 }); text(u < 0.5 ? 'See it…' : u < 1 ? 'Decide…' : 'Move foot to the brake…', 500, 560, 30, AMBER, 'center', 800); },
      ask: ['How fast is the car going while the driver reacts?', ['It is already slowing down', 'The same speed as before'], 1, 'The brakes are not on yet, so nothing slows the car.'] },
    { t: 'Part 2: braking distance', p: '<p>Now the brakes grip the wheels. The tyres push forwards on the road, and the road pushes <b>backwards</b> on the tyres. This push is <b>friction</b>.</p><p>Friction is now the only big force on the car, so there is a <b>net force</b> backwards and the car slows down. How far it goes while slowing is the <b>braking distance</b>.</p>',
      fig(g, t) { S.view({ y: 110, h: 380, run: base, t: 1.5 + Math.min(base.tb, (t % 5) * 0.7), max: 60, gap: 50 }); text('The red arrow is the road pushing back on the tyres', 500, 560, 24, RED, 'center', 700); },
      ask: ['Which force slows the car?', ['The driver pushing on the pedal', 'Friction from the road on the tyres', 'Gravity'], 1, 'The pedal only makes the brakes grip. On perfectly smooth ice, a car with great brakes would keep sliding.'] },
    { t: 'Add the two parts', p: '<p><b>Stopping distance = reaction distance + braking distance</b></p><p>At 60 km/h on a dry road, that is 25 m + 20 m = <b>45 m</b>. That is about nine cars, parked nose to tail.</p>',
      fig() { S.bars(20, 240, 960, [{ name: '60 km/h, dry road', run: base, now: true }], 50); text('stopping distance', 270 + 22.4 * 12.7, 320, 24, '#fff', 'center', 800); line([[271, 296], [840, 296]], '#fff', 3); line([[271, 286], [271, 306]], '#fff', 3); line([[840, 286], [840, 306]], '#fff', 3); },
      ask: ['Reaction distance is 17 m and braking distance is 9 m. What is the stopping distance?', ['8 m', '17 m', '26 m'], 2, '17 + 9 = 26 m. This is a car at 40 km/h.'] },
    { t: 'See it on a speed graph', p: '<p>This graph shows the speed of the car during the stop.</p><ul><li><b>Flat line:</b> the driver is reacting. The speed stays the same.</li><li><b>Sloping line:</b> the car is braking. The speed drops to zero.</li></ul><p>You can turn on <b>Speed graph</b> under the picture in the next activity.</p>',
      fig(g, t) { const u = loop(t, base, 2.5); S.speedGraph({ x: 190, y: 60, w: 620, h: 400, tmax: 5, vmax: 80, t: u, runs: [{ run: base }] }); text(u <= 1.5 ? 'reacting: flat' : u < base.time ? 'braking: sloping down' : 'stopped', 500, 530, 28, u <= 1.5 ? AMBER : u < base.time ? RED : GREEN, 'center', 800); } },
  ];

  // ---- 1. Stop in time ---------------------------------------------------------------------
  const free0 = new URLSearchParams(location.search).get('free') === '1';
  const d = { task: free0 ? 'free' : 0, speed: 40, driver: 'alert', road: 'dry', trailer: false, gap: M.GAP, run: null, t: 0, on: false, best: [], log: [], other: [], sort: {}, wrap: false };
  const setup = () => (d.task === 'free' ? { road: d.road, driver: d.driver, trailer: d.trailer } : M.MISSIONS[d.task]);
  const DSHORT = { alert: 'alert', tired: 'tired', phone: 'phone' }, RSHORT = { dry: 'dry', wet: 'wet', gravel: 'gravel', ice: 'ice' };
  const runName = r => `${r.speed} km/h, ${RSHORT[r.road]}, ${DSHORT[r.driver]}${r.trailer ? ' + trailer' : ''}`;
  const slider = (id, label, v, min, max, step, unit, off) => `<label class="slide">${label}: <b>${v} ${unit}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" ${off ? 'disabled' : ''}></label>`;
  const fresh = () => { d.run = null; d.t = 0; d.on = false; };
  const SORT = [['wet', 'A wet road', 'brake', 'Less grip means less friction, so it takes longer to slow down.'], ['phone', 'Looking at a phone', 'react', 'The car travels further before the brakes go on. After that, it brakes just the same.'], ['speed', 'Going faster', 'both', 'The car goes further each second while the driver reacts, and there is more speed to lose.']];
  const drive = {
    draw(dt) {
      const run = d.run || M.stop(Object.assign({ speed: d.speed }, setup())), quick = Math.max(1, Math.ceil(run.time / 8));
      if (d.on) { d.t += dt * quick; if (d.t >= run.time) { d.t = run.time; d.on = false; d.done = true; if (!d.log.some(r => runName(r) === runName(run))) d.log.push(run); G.render(); } }
      const last = d.log.slice(-6), max = S.niceMax(Math.max(d.gap * 1.6, d.run ? d.run.total : 0));
      S.view({ y: 14, h: 330, run, t: d.t, max, gap: d.gap, x0: run.trailer ? 240 : 150 });
      if (d.on && quick > 1) text(`shown at ${quick}× speed`, 970, 34, 17, PALE, 'right');
      const graph = G.on('graph'), w = graph ? 590 : 960, rows = last.map(r => ({ name: runName(r), run: r, now: d.run && runName(r) === runName(d.run) }));
      if (rows.length) { text('Your runs', 32, 370, 18, GOLD, 'left', 800); S.bars(20, 394, w, rows, Math.max(d.gap * 1.25, ...last.map(r => r.total)), d.gap); }
      else text('Your runs will appear here', graph ? 310 : 500, 480, 20, PALE);
      if (graph) S.speedGraph({ x: 632, y: 362, w: 350, h: 264, tmax: Math.ceil(run.time) + (run.time > 12 ? 2 : 0), vmax: Math.max(40, Math.ceil(run.speed / 20) * 20), t: d.t, runs: [{ run }] });
    },
    side() {
      const free = d.task === 'free', off = d.on;
      let h = `<h2>Stop in time</h2>${chips('kind', free ? 'free' : 'go', [['go', 'Five challenges'], ['free', 'Free play']], { off })}`;
      if (!free && d.wrap) {
        const all = SORT.every(s => d.sort[s[0]] === s[2]);
        h += `<table class="t"><tr><th>Conditions</th><th>Fastest speed that stops in 45 m</th></tr>${M.MISSIONS.map((m, i) => `<tr><td>${m.short}</td><td><b>${d.best[i]} km/h</b></td></tr>`).join('')}</table><h3>Look back at your bars. Which part gets longer?</h3>`;
        SORT.forEach(([k, label, right, why]) => { const v = d.sort[k]; h += `<p class="small"><b>${label}</b></p>${chips('sort-' + k, v, [['react', 'Reaction'], ['brake', 'Braking'], ['both', 'Both']])}${v ? fb(v === right ? 'good' : 'bad', v === right ? why : 'Compare the amber and red parts of two bars where only this changed.') : ''}`; });
        if (all) h += G.finished('you have found the safe speeds', 'The kangaroo was always 45 m away. A driver can’t choose the weather, but they can always choose their speed.') + row(btn('data-mode="forces"', 'Next: forces on the car'));
        return h;
      }
      if (free) h += `<h3>Road</h3>${chips('road', d.road, Object.keys(M.ROADS).map(k => [k, M.ROADS[k].name]), { off })}<h3>Driver</h3>${chips('driver', d.driver, Object.keys(M.DRIVERS).map(k => [k, `${M.DRIVERS[k].name} (${M.DRIVERS[k].time} s)`]), { off })}<h3>Load</h3>${chips('trailer', d.trailer ? 1 : 0, [[0, 'Car only'], [1, 'Towing a 750 kg trailer with no brakes']], { off })}${slider('dGap', 'Distance to the kangaroo', d.gap, 20, 150, 5, 'm', off)}`;
      else { const m = M.MISSIONS[d.task]; h += `<p class="small muted">Challenge ${d.task + 1} of ${M.MISSIONS.length}</p><h3>${m.short}</h3><p>A kangaroo hops onto the road <b>45 m</b> ahead. What is the <b>fastest</b> speed that still stops in time?</p>`; }
      const solved = !free && d.best[d.task];
      if (!solved) h += slider('dSpeed', 'Speed', d.speed, 20, 110, 5, 'km/h', off) + row(btn('data-run="1"', off ? 'Watch the screen…' : 'Test this speed', false, off));
      if (d.done && d.run) {
        const r = d.run, ok = r.total <= d.gap, sum = `Reaction ${r0(r.dr)} m + braking ${r0(r.db)} m = <b>${r.shown} m</b>.`, hit = r0(M.kmh(M.speedAt(r, d.gap)));
        if (solved) { const more = M.stop(Object.assign({}, setup(), { speed: r.speed + 5 })); h += fb('good', `<b>${r.speed} km/h</b> is the fastest. ${sum} At ${r.speed + 5} km/h, the car would still be doing ${r0(M.kmh(M.speedAt(more, d.gap)))} km/h at the kangaroo.`) + row(btn('data-nexttask="1"', d.task < M.MISSIONS.length - 1 ? 'Next challenge' : 'See what you found'), btn('data-again2="1"', 'Watch it again', true)); }
        else if (ok) h += fb('info', `It stopped in time. ${sum} ${free ? `That is ${r0(d.gap - r.total)} m to spare.` : 'Could it go faster and still stop?'}`);
        else h += fb('bad', `It didn’t stop in time. ${sum} It was still doing <b>${hit} km/h</b> at the kangaroo, which got away.${free ? '' : ' Try a slower speed.'}`);
      }
      if (free) h += `<h3>Things to try</h3><ul class="small"><li>Compare an alert driver with a phone driver at the same speed. Which part of the bar changes?</li><li>Double the speed from 30 to 60 km/h. What happens to each part?</li><li>Turn on <b>Speed graph</b>. Which line is steeper, dry or wet?</li></ul>` + (d.log.length ? row(btn('data-clear="1"', 'Clear my runs', true, off)) : '');
      return h;
    },
    input(el) { if (d.on) return; if (el.id === 'dSpeed') d.speed = +el.value; if (el.id === 'dGap') d.gap = +el.value; el.parentNode.querySelector('b').textContent = `${el.value} ${el.id === 'dGap' ? 'm' : 'km/h'}`; d.done = false; fresh(); },
    click(x) {
      if (d.on) return;
      if (x.kind && (x.kind === 'free') !== (d.task === 'free')) { d.task = x.kind === 'free' ? 'free' : d.wrap ? M.MISSIONS.length - 1 : Math.min(d.best.length, M.MISSIONS.length - 1); d.gap = M.GAP; [d.log, d.other] = [d.other, d.log]; d.done = false; fresh(); }
      if (x.road) d.road = x.road; if (x.driver) d.driver = x.driver; if (x.trailer !== undefined) d.trailer = x.trailer === '1';
      if (x.road || x.driver || x.trailer !== undefined) { d.done = false; fresh(); }
      if (x.run) { d.run = M.stop(Object.assign({ speed: d.speed }, setup())); d.t = 0; d.on = true; d.done = false; if (d.task !== 'free' && d.speed === M.fastest(setup(), M.GAP)) d.hit = d.speed; }
      if (x.again2) { d.t = 0; d.on = true; }
      if (x.nexttask) { d.done = false; d.hit = 0; if (d.task < M.MISSIONS.length - 1) { d.task++; fresh(); } else d.wrap = true; }
      if (x.clear) { d.log = []; d.done = false; fresh(); }
      SORT.forEach(s => { const v = x['sort' + s[0][0].toUpperCase() + s[0].slice(1)] || x['sort-' + s[0]]; if (v) d.sort[s[0]] = v; });
      if (x.again) { Object.assign(d, { task: 0, best: [], log: [], sort: {}, wrap: false, done: false, speed: 40, hit: 0 }); fresh(); }
    },
  };
  // The best speed counts once the student has watched the stop, not when they press the button.
  const drawRun = drive.draw; drive.draw = dt => { const was = d.on; if (was && d.hit && d.task !== 'free' && d.t + dt * Math.max(1, Math.ceil(d.run.time / 8)) >= d.run.time) d.best[d.task] = d.hit; drawRun(dt); };

  // ---- 2. Forces on the car ----------------------------------------------------------------
  // The picture shows what the chosen forces would do, so a wrong choice can be compared with the story.
  const mv = { t: -1, roll: 0 };
  const forceCase = o => (g, s) => {
    if (s.t < mv.t) mv.roll = 0; const dt = Math.max(0, s.t - Math.max(0, mv.t)); mv.t = s.t;
    const T = Math.min(s.t, 4), rate = { fwd: 18, equal: 0, none: 0, back: o.v ? -18 : -5, both: -18 }[s.pick] || 0, v = o.v ? Math.max(0, o.v + rate * T) : rate * T, y = S.backdrop(60, 330, 'dry', mv.roll); mv.roll += v * dt * 5;
    const stop = v === 0 && o.v > 0 && s.pick, x = 610, k = 1.7; S.car(x, y, { k, roll: mv.roll / k, brake: o.brake });
    const back = x - S.LONG * k, f = { fwd: [150, 60], equal: [90, 90], back: [0, 150], both: [70, 150] }[s.pick];
    if (f && G.on('forces')) { if (f[0]) { S.arrow(x + 8, y - 42, f[0], GREEN, 13); if (G.on('labels')) text('forwards', x + 14, y - 74, 20, GREEN, 'left', 800); } S.arrow(back - 8, y - 42, -f[1], RED, 13); if (G.on('labels')) text('backwards', back - 14, y - 74, 20, RED, 'right', 800); }
    if (!s.pick) text('Choose the forces to add the arrows', 500, 90, 21, PALE);
    if (G.on('numbers')) { box(x - 138, y - 146, 104, 34, 9, 'rgba(8,14,22,.85)'); text(`${r0(Math.abs(v))} km/h`, x - 86, y - 128, 22, '#fff', 'center', 800); }
    if (!s.pick) return;
    const net = { fwd: 'Net force: forwards', equal: 'Net force: zero (balanced)', none: 'Net force: zero (no forces)', back: 'Net force: backwards', both: 'Net force: backwards' }[s.pick], does = { fwd: 'so the car speeds up', equal: `so the speed stays at ${o.v} km/h`, none: `so the speed stays at ${o.v} km/h`, back: o.v ? 'so the car slows down' : 'so the car would roll backwards', both: 'so the car slows down' }[s.pick];
    box(30, 420, 450, 190, 14, '#1a2f43'); text('With these forces', 255, 452, 20, GOLD, 'center', 800); text(net, 255, 505, 24, '#fff', 'center', 800); text(does, 255, 548, 22, PALE);
    text(stop ? 'It has stopped.' : `After ${T.toFixed(0)} s: ${r0(Math.abs(v))} km/h${v < 0 ? ' backwards' : ''}`, 255, 584, 18, PALE);
    // A small speed graph of what these forces do.
    box(510, 420, 460, 190, 14, '#1a2f43'); text('Speed', 526, 440, 17, GOLD, 'left', 700); text('time', 740, 598, 16, PALE); line([[540, 456], [540, 582], [950, 582]], '#a9c6d8', 2); const Y = q => 582 - q * 0.88, pts = []; for (let i = 0; i <= 40; i++) { const q = i / 10; if (q <= T) pts.push([540 + q * 100, Y(Math.min(140, o.v ? Math.max(0, o.v + rate * q) : Math.abs(rate * q)))]); } if (pts.length > 1) line(pts, BLUE, 4);
  };
  const forceCases = [
    { title: 'Cruising', story: 'The car is travelling along a flat road. The speedo stays at <b>60 km/h</b>. The engine drives it forwards. Air resistance and other friction push backwards.', ask: 'Which forces match this story?',
      options: [['Forwards force is bigger', 'Look at the speed. A bigger forwards force makes the car speed up, but the speedo stays at 60.', false, 'fwd'], ['Forwards and backwards forces are equal', 'The forces are balanced, so the net force is zero and the speed doesn’t change. This is Newton’s first law. A moving object doesn’t need a net force to keep moving.', true, 'equal'], ['Backwards force is bigger', 'Look at the speed. A bigger backwards force makes the car slow down, but the speedo stays at 60.', false, 'back']], draw: forceCase({ v: 60 }) },
    { title: 'The driver sees a kangaroo', story: 'The driver has just seen the kangaroo. Their foot is still on the accelerator and has <b>not moved yet</b>.', ask: 'What are the forces on the car right now?',
      options: [['Equal, just like before', 'Seeing danger doesn’t change any force. The net force is still zero, so the car carries on at 60 km/h. This is why every moment of reaction time uses up road.', true, 'equal'], ['Backwards force is bigger, because the driver wants to stop', 'Wanting to stop isn’t a force. Nothing about the car has changed until the foot moves.', false, 'back'], ['No forces at all', 'The engine is still driving the car and the air still pushes back. They are there, but they balance.', false, 'none']], draw: forceCase({ v: 60 }) },
    { title: 'Braking', story: 'The foot is off the accelerator and the brakes are on. The car is <b>still moving forwards</b>, but slowing down.', ask: 'Which forces act along the road now?',
      options: [['Only backwards forces', 'Friction from the road is by far the biggest, with a little help from air resistance. The net force is backwards, so the car slows down. It keeps moving forwards for a while because of its inertia, not because something is pushing it.', true, 'back'], ['A small forwards force and a bigger backwards force', 'This would slow the car, but what could be pushing it forwards? The foot is off the accelerator. Moving forwards is not the same as being pushed forwards.', false, 'both'], ['Equal forces', 'Look at the speed. Equal forces would keep the car at 60 km/h.', false, 'equal']], draw: forceCase({ v: 60, brake: true }) },
    { title: 'Stopped', story: 'The car has stopped on the flat road and is staying still. The kangaroo hops away.', ask: 'Which forces act along the road now?',
      options: [['Backwards friction, keeping it still', 'Watch the car. If friction still pushed it backwards, it would start to roll backwards.', false, 'back'], ['None', 'Friction only acts to stop sliding. Once the car is still on a flat road, nothing pushes it along the road, so it stays still. This is Newton’s first law again.', true, 'none']], draw: forceCase({ v: 0, brake: true }) },
    { title: 'Off again', story: 'The road is clear. The driver presses the accelerator and the car <b>speeds up</b> from rest.', ask: 'Which forces match this story?',
      options: [['Forwards force is bigger', 'The net force is forwards, so the car accelerates forwards. The net force always points the same way as the acceleration. This is Newton’s second law.', true, 'fwd'], ['Forwards and backwards forces are equal', 'Balanced forces would leave the car sitting still.', false, 'equal'], ['Backwards force is bigger', 'Then the net force would point backwards. Which way is the car speeding up?', false, 'back']], draw: forceCase({ v: 0 }) },
  ];

  // ---- 3. Predict and test -----------------------------------------------------------------
  const pair = (a, b, o) => {
    const T = Math.max(a.run.time, b.run.time), max = o.max;
    return { secs: Math.max(5, T), draw(g, s) { const t = s.p * T, x0 = a.run.trailer || b.run.trailer ? 240 : 150, h = G.on('graph') ? 200 : 268;
      S.view({ y: 54, h, run: a.run, t, max, gap: o.gap, name: a.name, x0, quiet: true }); S.view({ y: 54 + h + 24, h, run: b.run, t, max, gap: o.gap, name: b.name, x0, quiet: true, ...RED_CAR });
      if (G.on('graph')) { S.speedGraph({ x: 220, y: 488, w: 560, h: 146, tmax: Math.ceil(T), vmax: Math.ceil(Math.max(a.run.speed, b.run.speed) / 20) * 20, t, runs: [{ run: a.run, colour: '#3fa7d6' }, { run: b.run, colour: '#ff8b75' }] }); text('blue car', 205, 540, 17, '#6cc3ea', 'right', 700); text('red car', 205, 570, 17, '#ff8b75', 'right', 700); } } };
  };
  const s40 = M.stop({ speed: 40 }), s80 = M.stop({ speed: 80 }), phone = M.stop({ speed: 60, driver: 'phone' }), wet = M.stop({ speed: 60, road: 'wet' }), tow = M.stop({ speed: 60, trailer: true }), s65 = M.stop({ speed: 65 }), hit65 = r0(M.kmh(M.speedAt(s65, base.total)));
  const rounds = [
    { title: 'Eyes on a phone', intro: 'Both cars do 60 km/h on a dry road. One driver is alert. The other looks at a phone, so they take 3 seconds to react.', ask: 'what will the phone change?', go: 'Start both cars',
      options: [['react', 'Only the reaction distance (amber)'], ['brake', 'Only the braking distance (red)'], ['both', 'Both parts']], right: 'react', ...pair({ run: base, name: 'Alert driver' }, { run: phone, name: 'Phone driver' }, { max: 80 }),
      saw: `The amber part doubled, from ${r0(base.dr)} m to ${r0(phone.dr)} m. The red parts were both ${r0(base.db)} m.`,
      why: [['weak', 'The phone driver pushed the brake more softly', 'Compare the red parts. They are the same length, so the braking was the same.'], ['full', 'The car stayed at full speed for longer before the brakes went on'], ['fast', 'The phone made the car speed up', 'Both cars stayed at 60 km/h until they braked.']], whyRight: 'full',
      because: 'While the driver reacts, the forces are balanced and the car keeps its speed. Twice the reaction time means twice the reaction distance. Once the brakes are on, the forces are the same for both cars.' },
    { title: 'Rain', intro: 'Now both drivers are alert and both cars do 60 km/h. One road is dry and the other is wet.', ask: 'which part will be longer on the wet road?', go: 'Start both cars',
      options: [['react', 'The reaction distance (amber)'], ['brake', 'The braking distance (red)'], ['same', 'Neither, if the driver is careful']], right: 'brake', ...pair({ run: base, name: 'Dry road' }, { run: wet, name: 'Wet road' }, { max: 60 }),
      saw: `Both reaction distances were ${r0(base.dr)} m. The braking distance grew from ${r0(base.db)} m to ${r0(wet.db)} m.`,
      why: [['heavy', 'The rain made the car heavier', 'A few drops of water make almost no difference to a 1500 kg car. Look at the force arrows.'], ['slow', 'The driver took longer to see the danger', 'The amber parts are the same length.'], ['fric', 'Less friction, so the car lost speed more slowly']], whyRight: 'fric',
      because: `Water gets between the tyres and the road. Friction drops from ${M.num(base.force)} N to ${M.num(wet.force)} N. A smaller net force gives a smaller deceleration (F = ma), so the car takes longer to stop.` },
    { title: 'Towing a trailer', intro: 'One car tows a 750 kg trailer that has no brakes. Both cars brake with the same friction force from the road.', ask: 'how will the trailer change the braking distance?', go: 'Start both cars',
      options: [['less', 'It will be shorter'], ['same', 'It will be the same, because the force is the same'], ['more', 'It will be longer']], right: 'more', ...pair({ run: base, name: 'Car only' }, { run: tow, name: 'Car and trailer' }, { max: 60 }),
      saw: `The braking distance grew from ${r0(base.db)} m to ${r0(tow.db)} m, even though the friction force was ${M.num(base.force)} N for both.`,
      why: [['mass', 'The same force had more mass to slow down'], ['push', 'The engine had to work harder', 'The engine isn’t used while braking.'], ['react', 'The driver reacted later', 'The amber parts are the same length.']], whyRight: 'mass',
      because: `a = F ÷ m. The car alone: 10 500 ÷ 1500 = 7 m/s². With the trailer: 10 500 ÷ 2250 = 4.7 m/s². More mass has more <b>inertia</b>. (If the trailer had its own brakes, there would be more friction force too, and the two distances would be much closer.)` },
    { title: 'Double the speed', intro: 'One car does 40 km/h and the other does 80 km/h. Both are on a dry road with alert drivers. At 40 km/h, the braking distance is 9 m.', ask: 'what will the braking distance be at 80 km/h?', go: 'Start both cars',
      options: [['same', 'About 9 m, because the brakes are the same'], ['two', 'About 18 m (2 times as far)'], ['four', 'About 35 m (4 times as far)']], right: 'four', ...pair({ run: s40, name: '40 km/h' }, { run: s80, name: '80 km/h' }, { max: 80 }),
      saw: `The reaction distance doubled, from ${r0(s40.dr)} m to ${r0(s80.dr)} m. The braking distance went from ${r0(s40.db)} m to ${r0(s80.db)} m, which is 4 times as far.`,
      why: [['friction', 'There is less friction at high speed', 'The friction force is the same for both cars. Look at the arrows.'], ['twice', 'It brakes for twice as long, and it is going twice as fast while it brakes'], ['react', 'The driver was slower to react', 'Both drivers took 1.5 s.']], whyRight: 'twice',
      because: 'Both cars lose 7 m/s every second, so the faster car needs <b>twice the time</b> to stop. Its average speed while braking is also <b>twice as big</b>. Distance = speed × time, so 2 × 2 = 4 times as far.' },
    { title: 'Just 5 km/h over', intro: `The kangaroo is ${r0(base.total)} m away. The car doing 60 km/h will stop just in time. The other car is doing 65 km/h.`, ask: 'how fast will the 65 km/h car still be going when it reaches the kangaroo?', go: 'Start both cars',
      options: [['0', 'It will stop in time too'], ['5', 'About 5 km/h'], ['30', 'About 30 km/h']], right: '30', ...pair({ run: base, name: '60 km/h' }, { run: s65, name: '65 km/h' }, { max: 60, gap: base.total }),
      saw: `At the point where the first car stopped, the second car was still doing about ${hit65} km/h.`,
      why: [['late', 'It used up more road reacting, and a lot of the speed is lost in the last few metres'], ['grip', 'Its brakes were weaker', 'Both cars had the same friction force.'], ['accel', 'It sped up after the driver braked', 'Its speed only went down. Watch the number above the car.']], whyRight: 'late',
      because: 'The faster car starts braking 2 m later and has more speed to lose. A braking car still has <b>half its speed</b> with only the last quarter of the braking distance to go. If you run out of road before then, you are still moving fast.' },
  ];

  // ---- 4. Work it out ----------------------------------------------------------------------
  const road4 = (q, solved) => {
    S.backdrop(66, 210, 'dry', 0); S.car(200, 252, { brake: false }); const drK = solved || q.showDr, dbK = q.kind === 'total' && (!q.hideDb || solved), x0 = 200, W = 720, w1 = q.kind === 'react' ? W * 0.75 : Math.max(200, Math.min(520, W * q.dr / (q.dr + q.db)));
    if (q.gap && G.on('labels')) text(`kangaroo ${M.num(q.gap)} m ahead`, 940, 100, 19, GOLD, 'right', 700);
    box(x0, 300, w1, 46, 5, AMBER); text(`reaction: ${drK ? M.num(q.dr) + ' m' : '?'}`, x0 + w1 / 2, 324, 22, '#1b1206', 'center', 800);
    if (q.kind === 'total') { box(x0 + w1, 300, W - w1, 46, 5, RED); text(`braking: ${dbK ? M.num(q.db) + ' m' : '?'}`, x0 + w1 + (W - w1) / 2, 324, 22, '#1b1206', 'center', 800); line([[x0, 372], [x0 + W, 372]], '#fff', 3); line([[x0, 362], [x0, 382]], '#fff', 3); line([[x0 + W, 362], [x0 + W, 382]], '#fff', 3); text(`stopping distance: ${solved ? M.num(q.dr + q.db) + ' m' : '?'}`, x0 + W / 2, 402, 24, solved ? GREEN : GOLD, 'center', 800); }
  };
  const sumUp = (lines, y) => { box(150, y, 700, 40 + lines.length * 40, 14, '#1a2f43'); lines.forEach((l, i) => text(l, 500, y + 40 + i * 40, 24, i === lines.length - 1 ? GOLD : '#fff', 'center', 700)); };
  const withPicture = make => r => { const q = make(r); q.draw = (g, s) => {
    if (q.kind === 'react') { road4(q, s.solved); sumUp([`speed: ${M.num(M.kmh(q.v))} km/h${s.hint || s.solved ? ` = ${q.v} m/s` : ''}`, `reaction time: ${q.react} s`, 'distance = speed × time'], 420); }
    else if (q.kind === 'total') { road4(q, s.solved); sumUp([`speed: ${q.v} m/s   reaction time: ${q.react} s`, q.hideDb ? `braking: average speed ${s.hint || s.solved ? q.v / 2 + ' m/s' : '?'} for ${q.tb || q.db / (q.v / 2)} s` : 'stopping = reaction + braking'], 450); }
    else if (q.kind === 'graph') { const run = { u: q.v, react: 1, tb: q.tb, a: q.answer, dr: q.v, db: 1, total: 1e9, time: 1 + q.tb }; S.speedGraph({ x: 130, y: 66, w: 740, h: 440, tmax: 6, vmax: Math.max(12, Math.ceil(q.v / 8) * 8), unit: 'm/s', runs: [{ run }] }); text(`braking starts at 1 s and takes ${q.tb} s`, 500, 550, 24, PALE); text('deceleration = speed lost ÷ time', 500, 592, 24, GOLD, 'center', 800); }
    else { const y = S.backdrop(66, 330, 'dry', 0), k = 1.6, bx = 640 - (S.LONG + (q.trailer ? S.TOW : 0)) * k; S.car(640, y, { k, brake: true, trailer: !!q.trailer }); S.arrow(bx - 8, y - 20, -140, RED, 14); text(`friction ${q.hide === 'force' && !s.solved ? '?' : M.num(q.force) + ' N'}`, bx - 6, y - 62, 22, '#fff', 'right', 800);
      text(`${q.mass} kg`, 640 - 52 * k, y - 112, 22, '#fff', 'center', 800); if (q.trailer) text(`${q.trailer} kg`, 640 - (S.LONG + 48) * k, y - 112, 22, '#fff', 'center', 800);
      sumUp([`total mass: ${q.trailer && !s.solved && !s.hint ? '?' : q.mass + (q.trailer || 0)} kg`, `deceleration: ${q.hide === 'a' && !s.solved ? '?' : M.num(q.a)} m/s²`, q.hide === 'a' ? 'a = F ÷ m' : 'F = m × a'], 430); }
  }; return q; };
  const ex = { kind: 'total', dr: 30, db: 16 };
  const help = [
    { t: 'The question', p: '<p>A car is doing <b>54 km/h</b>. The driver takes <b>2 s</b> to react. The braking distance is <b>16 m</b>. What is the stopping distance?</p>', fig() { road4(ex, false); sumUp(['speed: 54 km/h   reaction time: 2 s', 'stopping = reaction + braking'], 450); } },
    { t: 'Step 1: change to m/s', p: '<p>Time is in seconds and distance is in metres, so speed must be in <b>metres per second</b>.</p><p>Divide km/h by 3.6: 54 ÷ 3.6 = <b>15 m/s</b></p><p>That means the car goes 15 m every second.</p>', fig() { road4(ex, false); sumUp(['speed: 54 ÷ 3.6 = 15 m/s', 'stopping = reaction + braking'], 450); }, ask: ['How far does it go in 2 s at 15 m/s?', ['7.5 m', '17 m', '30 m'], 2, '15 m in the first second and 15 m in the next. 15 × 2 = 30 m.'] },
    { t: 'Step 2: find each part and add', p: '<p>Reaction distance = speed × time = 15 × 2 = <b>30 m</b></p><p>Braking distance = <b>16 m</b> (given)</p><p>Stopping distance = 30 + 16 = <b>46 m</b></p><p><b>Check:</b> the total must be bigger than either part.</p>', fig() { road4(ex, true); sumUp(['15 × 2 = 30 m', '30 + 16 = 46 m'], 450); } },
    { t: 'When you need a force', p: '<p>While the car brakes, friction is the net force. Use Newton’s second law.</p><p>A 1000 kg car slows at 5 m/s²:<br>F = m × a = 1000 × 5 = <b>5000 N</b></p><p>If you know the force instead, turn it around: a = F ÷ m. Use the <b>total</b> mass, with anything the car is towing.</p>', fig() { const y = S.backdrop(66, 330, 'dry', 0); S.car(640, y, { k: 1.6, brake: true }); S.arrow(466, y - 20, -140, RED, 14); text('friction 5000 N', 468, y - 62, 22, '#fff', 'right', 800); text('1000 kg', 557, y - 112, 22, '#fff', 'center', 800); sumUp(['F = m × a', '1000 × 5 = 5000 N'], 440); } },
  ];

  // ---- 5. Safer roads ----------------------------------------------------------------------
  // Each option carries its own run, so the picture shows what that change does to the two parts.
  const plan = (now, runs) => (g, s) => {
    const before = M.stop(now), after = s.pick ? M.stop(Object.assign({}, now, runs[s.pick])) : null, max = Math.max(before.total, after ? after.total : 0) * 1.08;
    const y = S.backdrop(60, 240, now.road || 'dry', 0); S.car(330, y, { trailer: now.trailer, k: 1.2 });
    S.bars(20, 350, 960, [{ name: 'Before', run: before }], max, 0); if (after) S.bars(20, 420, 960, [{ name: 'After your change', run: after, now: true }], max, 0, Math.min(1, s.t / 1.2));
    if (!after) { text('Choose a change to see its new bar', 500, 440, 21, PALE); return; }
    if (s.t < 1.2) return; const saved = before.shown - after.shown; text(saved > 0 ? `${saved} m shorter` : saved < 0 ? `${-saved} m longer` : 'No change to the stopping distance', 500, 510, 28, saved > 0 ? GREEN : GOLD, 'center', 800);
    box(330, 556, 22, 18, 3, AMBER); text('reaction', 362, 566, 18, PALE, 'left'); box(500, 556, 22, 18, 3, RED); text('braking', 532, 566, 18, PALE, 'left');
  };
  const safer = [
    { title: 'Outside a school', story: 'Cars pass a school at 60 km/h. Students cross here every day. The council wants cars to be able to stop in a much shorter distance.', ask: 'Which change helps the most?',
      options: [['Resurface the road with a grippier top', 'This helps a little. More friction shortens the red part, but the amber part stays the same.', false, 'grip'], ['Lower the speed limit to 40 km/h', 'Speed is in both parts, so both get shorter. The stopping distance drops from 45 m to 26 m. This is one reason NSW school zones are 40 km/h.', true, 'slow'], ['Tell drivers to have better brakes', 'These cars already brake as hard as the tyres can grip. Stronger brakes can’t give more friction than the road and tyres allow.', false, 'none']],
      draw: plan({ speed: 60 }, { grip: { grip: 8.5 }, slow: { speed: 40 }, none: {} }) },
    { title: 'A long drive home', story: 'A driver is doing 100 km/h late at night, after a long day. They are very tired and take 2.5 s to react.', ask: 'What should they do?',
      options: [['Turn up the music and open a window', 'It may feel better for a few minutes, but it doesn’t fix tiredness. Their reaction time is still long.', false, 'none'], ['Pull over and rest until they are alert', 'Rest brings their reaction time back down, so the amber part is much shorter. The braking part doesn’t change, because the road and car are the same.', true, 'rest'], ['Buy new tyres', 'New tyres help on a wet road, but these ones already grip this dry road well. The problem is the amber part.', false, 'none2']],
      draw: plan({ speed: 100, driver: 'tired' }, { none: {}, none2: {}, rest: { driver: 'alert' } }) },
    { title: 'Long skid marks', story: 'At one intersection, cars slide too far whenever it rains. The skid marks start early, so the drivers are reacting in time. The limit is already low, at 50 km/h.', ask: 'What would you change?',
      options: [['Put up a “no phones” sign', 'A good idea anywhere, but these drivers already react in time. The problem is the red part.', false, 'none'], ['Lay a rough, high-grip surface', 'More friction in the wet means a bigger net force backwards and a bigger deceleration. The braking distance gets shorter. High-grip surfaces are often used before crossings and intersections.', true, 'grip'], ['Paint the road smooth and shiny so drivers notice it', 'Smooth paint has less grip in the wet. It could make the slide even longer.', false, 'none2']],
      draw: plan({ speed: 50, road: 'wet' }, { none: {}, none2: { grip: 3.6 }, grip: { grip: 6.5 } }) },
    { title: 'A heavy trailer', story: 'A family tows a 750 kg trailer with no brakes. Their car takes much longer to stop than it did without the trailer.', ask: 'What is the best way to fix this and still take the trailer?',
      options: [['Fit brakes to the trailer', 'Now the trailer’s tyres push back on the road too. There is more friction force to slow the extra mass, so the deceleration is close to that of the car alone.', true, 'brakes'], ['Get a car with a more powerful engine', 'The engine makes it easier to speed up, not to stop. The friction force is the same.', false, 'none'], ['Wear seatbelts', 'Always wear one. It protects you if there is a crash, but the car stops in the same distance.', false, 'none2']],
      draw: plan({ speed: 60, trailer: true }, { none: {}, none2: {}, brakes: { trailer: false } }) },
    { title: 'A car that helps', story: 'A driver looks away for a moment in traffic at 50 km/h, so they take 3 s to react. A new car could have one of these features.', ask: 'Which one shortens the stopping distance?',
      options: [['Airbags', 'Airbags make a crash less harmful, but they don’t stop the car any sooner.', false, 'none'], ['A louder horn', 'It might warn others, but it doesn’t change the car’s reaction or braking distance.', false, 'none2'], ['Automatic emergency braking', 'Sensors watch the road and put on the brakes far sooner than a distracted person can. The amber part almost disappears. The red part stays, because it still depends on friction.', true, 'auto']],
      draw: plan({ speed: 50, driver: 'phone' }, { none: {}, none2: {}, auto: { react: 0.5 } }) },
  ];

  const style = document.createElement('style');
  style.textContent = '.slide { display: block; margin: 12px 0 6px; font-size: .95rem; } .slide input { display: block; width: 100%; margin-top: 6px; accent-color: var(--c); } #side ul { padding-left: 20px; line-height: 1.45; }';
  document.head.appendChild(style);

  // Keep numbers with their units on one line.
  const joined = mode => { const side = mode.side; mode.side = () => side().replace(/(\d) (?=(?:m|s|N|kg|km\/h|m\/s)(?![a-z]))/g, '$1\u00a0'); return mode; };
  const modes = {
    start: tab(intro, ['Try to stop in time', 'data-mode="drive"']),
    drive,
    forces: P.cases({ title: 'Forces on the car', word: 'Moment', list: forceCases, done: ['you have matched the forces for a whole trip', 'If the speed is steady, the forces are balanced. If the speed changes, there is a net force, and it points the way the car is accelerating.'], next: ['Next: predict and test', 'predict'] }),
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested what changes stopping distance', 'The driver changes the amber part. Friction and mass change the red part. Speed changes both, and the red part grows fastest.'], next: ['Next: work it out', 'numbers'] }),
    numbers: withHelp(P.numbers({ title: 'Work it out', make: M.QUESTIONS.map(withPicture), done: ['all six are done', 'Start again for new numbers.'], next: ['Next: safer roads', 'safer'] }), help),
    safer: P.cases({ title: 'Safer roads', word: 'Problem', list: safer, done: ['five problems solved', 'Each time you asked the same thing: is the problem in the reaction part, the braking part, or both?'] }),
  };
  Object.keys(modes).forEach(k => joined(modes[k])); G.start({ modes });
})();
