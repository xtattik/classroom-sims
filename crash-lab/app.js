// Crash Lab: the page. Walkthrough, crash tests, forces on the dummy, predict and test, calculations, safer designs.
(function () {
  'use strict';
  const M = window.CrashModel, G = window.Stage, S = window.Scene, P = window.Poe, { chips, fb, btn, row } = P, { withHelp, tab } = window.Lesson, { text, line, box, dot } = G;
  const { RED, GREEN, BLUE, PALE, GOLD, CARD } = S.C, N = f => M.num(Math.round(f / 100) * 100), r0 = v => v.toFixed(0), sec = v => String(+v.toFixed(3));

  // ---- Start here --------------------------------------------------------------------------
  const noBelt = M.crash({ nose: 'solid' }), noBeltC = M.crash({ nose: 'crumple' }), beltS = M.crash({ belt: true, nose: 'solid' }), best = M.crash({ belt: true, nose: 'crumple' });
  const loop = (runs, t, hold) => Math.min(S.length(runs), t % (S.length(runs) + hold));
  const one = (run, t, extra) => S.view(Object.assign({ y: 60, h: 400, k: 215, run, s: loop([run], t, 2), slow: S.slowness([run]) }, extra));
  const intro = [
    { t: 'A trolley hits a wall', p: '<p>This is a crash-test trolley with a dummy on the seat. Both are moving at <b>50 km/h</b>. The trolley has a solid steel front, and the dummy has <b>no seatbelt</b>.</p><p>The crash is shown in <b>slow motion</b>. A real one is over in less time than a blink.</p>',
      fig(g, t) { one(noBelt, t); text('Watch the dummy after the trolley has stopped', 500, 520, 24, PALE); },
      ask: ['What did the dummy do when the trolley stopped?', ['It stopped with the trolley', 'It kept moving until it hit the dashboard', 'It was pushed back into the seat'], 1, 'The wall stopped the trolley. Nothing stopped the dummy until it reached the dashboard.'] },
    { t: 'Why did it keep moving?', p: '<p><b>Newton’s first law:</b> an object keeps moving at the same speed unless a net force acts on it. This is called <b>inertia</b>.</p><p>The wall pushed on the trolley, not on the dummy. So the dummy carried on at 50 km/h. No force threw it forwards.</p>',
      fig(g, t) { const run = noBelt, T = run.tc * 0.97, s = Math.min(S.LEAD + T * S.slowness([run]), t % 7 * 1.2); S.view({ y: 60, h: 400, k: 215, run, s, slow: S.slowness([run]) }); text('The trolley has stopped. The dummy is still doing 50 km/h.', 500, 520, 24, GOLD, 'center', 700); },
      ask: ['Which force threw the dummy forwards?', ['The force of the crash', 'None. It was already moving forwards', 'The seat'], 1, 'It was moving at 50 km/h before the crash, and it just kept going.'] },
    { t: 'A seatbelt starts the stop early', p: '<p>A <b>seatbelt</b> joins the dummy to the trolley. As soon as the trolley slows down, the belt pulls back on the dummy. It also stretches a little.</p><p>So the dummy starts to slow down straight away, and it takes <b>longer</b> to stop.</p>',
      fig(g, t) { one(beltS, t); text(`Dashboard: stops in ${sec(noBelt.ts)} s     Seatbelt: stops in ${sec(beltS.ts)} s`, 500, 520, 24, PALE); },
      ask: ['Which one took longer to stop the dummy?', ['The dashboard', 'The seatbelt'], 1, `${sec(beltS.ts)} s is 6 times longer than ${sec(noBelt.ts)} s. Both are very short, but the difference matters a lot.`] },
    { t: 'More time means less force', p: '<p>Both dummies lost the same speed. One lost it in a very short time, so its <b>deceleration</b> was huge.</p><p><b>Newton’s second law:</b> force = mass × acceleration (<b>F = ma</b>). A bigger deceleration needs a bigger force.</p><ul><li><b>Short stop:</b> big deceleration, big force.</li><li><b>Long stop:</b> small deceleration, small force.</li></ul>',
      fig() { text('Average force on the dummy at 50 km/h', 500, 110, 26, GOLD, 'center', 800); S.bars(20, 170, 960, [{ name: 'No belt: hits the dashboard', force: noBelt.force, now: true }, { name: 'Seatbelt', force: beltS.force, now: true }], 120000, { gap: 60 }); S.forceGraph({ x: 220, y: 320, w: 560, h: 290, runs: [{ run: beltS, colour: GREEN }, { run: noBelt, colour: RED }] }); text('no belt', 330, 385, 19, RED, 'left', 800); text('seatbelt', 330, 415, 19, GREEN, 'left', 800); },
      ask: ['You catch a fast cricket ball. How do you make it hurt less?', ['Hold your hands stiff', 'Move your hands back as you catch it'], 1, 'Moving your hands back makes the stop take longer, so the force is smaller.'] },
    { t: 'A crumple zone adds more time', p: '<p>A <b>crumple zone</b> is a front that is designed to fold up. While it folds, the trolley is still moving, so the trolley takes longer to stop.</p><p>You are going to test the seatbelt and the crumple zone, and find out when each one helps.</p>',
      fig(g, t) { const s = t % 6, f = s < 1 ? 0 : Math.min(1, (s - 1) / 2.2); [['solid', 'Solid front: folds 10 cm', 40, 0.1], ['crumple', 'Crumple zone: folds 60 cm', 340, 0.6]].forEach(([nose, name, y, c]) => { const fl = S.hall(y, 270, 850); S.sled({ bx: 850, y: fl, k: 160, nose, crush: c * f, belt: true, headrest: true }); text(name, 32, y + 24, 21, '#fff', 'left', 800); }); },
      ask: ['Why does a crumple zone fold up?', ['To make the trolley stop over a longer time', 'Because it was built badly', 'To bounce the trolley back'], 0, 'It folds on purpose. The folding uses up time and distance while the trolley slows down.'] },
  ];

  // ---- 1. Crash tests ----------------------------------------------------------------------
  const free0 = new URLSearchParams(location.search).get('free') === '1';
  const st = { free: free0, belt: false, nose: 'solid', bag: false, speed: 50, mass: 60, run: null, s: 0, on: false, done: false, got: {}, log: [], q: {}, wrap: false };
  const setup = () => (st.free ? { belt: st.belt, nose: st.nose, bag: st.bag, speed: st.speed, mass: st.mass } : { belt: st.belt, nose: st.nose });
  const key = o => (o.belt ? 'belt' : 'none') + '-' + o.nose, KEYS = ['none-solid', 'none-crumple', 'belt-solid', 'belt-crumple'];
  const NAMES = { 'none-solid': 'No belt, solid front', 'none-crumple': 'No belt, crumple zone', 'belt-solid': 'Seatbelt, solid front', 'belt-crumple': 'Seatbelt, crumple zone' };
  const freeName = r => `${r.speed} km/h, ${r.mass} kg, ${[r.belt && 'belt', r.bag && 'airbag', r.nose === 'crumple' && 'crumple'].filter(Boolean).join(' + ') || 'nothing'}`;
  const fresh = () => { st.run = null; st.s = 0; st.on = false; st.done = false; };
  const slider = (id, label, v, min, max, step, unit, off) => `<label class="slide">${label}: <b>${v} ${unit}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}" ${off ? 'disabled' : ''}></label>`;
  const ASK = [
    ['small', 'Which pair gave the smallest force?', [['none-crumple', 'No belt, crumple zone'], ['belt-solid', 'Seatbelt, solid front'], ['belt-crumple', 'Seatbelt, crumple zone']], 'belt-crumple', 'The two work as a team. The crumple zone gives the trolley more time to stop, and the belt passes that time on to the dummy.', 'Look for the shortest bar.'],
    ['alone', 'Without a seatbelt, how much did the crumple zone help the dummy?', [['lot', 'It made the force much smaller'], ['little', 'It made the force a bit smaller'], ['none', 'It didn’t help']], 'none', 'With no belt, the dummy isn’t joined to the trolley. The trolley stops gently, but the dummy keeps going and hits the hard dashboard at full speed.', 'Compare the two “No belt” bars.'],
    ['times', 'About how many times smaller was the force with both, compared with neither?', [['2', '2 times'], ['6', '6 times'], ['16', '16 times']], '16', '115 700 ÷ 7200 is about 16. The stop also took about 16 times longer.', 'Divide the biggest force by the smallest force.'],
  ];
  const crash = {
    draw(dt) {
      const run = st.run || M.crash(setup()), end = S.length([run]), slow = S.slowness([run]);
      if (st.on) { st.s += dt; if (st.s >= end) { st.s = end; st.on = false; st.done = true; if (st.free) { const n = freeName(run); st.log = st.log.filter(r => freeName(r) !== n).concat(run).slice(-6); } else st.got[key(run)] = run; G.render(); } }
      S.view({ y: 14, h: 350, k: 180, run, s: st.s, slow });
      if (st.on && st.s >= S.LEAD) S.pill(`slow motion: ${slow} times slower than real life`, 32, 350, 15, PALE, 'left');
      const t = S.crashTime([run], st.s), g = G.on('graph'), v = G.on('speed'), runs = [{ run, trolley: true }];
      if (g && v) { S.forceGraph({ x: 16, y: 374, w: 478, h: 256, runs, t }); S.speedGraph({ x: 506, y: 374, w: 478, h: 256, runs, t }); return; }
      const side = g || v, w = side ? 560 : 960; if (g) S.forceGraph({ x: 590, y: 374, w: 394, h: 256, runs, t }); if (v) S.speedGraph({ x: 590, y: 374, w: 394, h: 256, runs, t });
      text('Average force on the dummy', 32, 392, 18, GOLD, 'left', 800);
      const rows = st.free ? st.log.map(r => ({ name: freeName(r), force: r.force, now: st.run && freeName(r) === freeName(st.run) })) : KEYS.map(k => ({ name: NAMES[k], force: st.got[k] && st.got[k].force, now: st.run && key(st.run) === k }));
      if (rows.length) S.bars(20, 418, w, rows, st.free ? S.niceForce(Math.max(...st.log.map(r => r.force))) : 120000, { gap: st.free ? 34 : 48, left: st.free ? (side ? 300 : 330) : side ? 220 : 240 }); else text('Your crash tests will appear here', w / 2 + 20, 500, 20, PALE);
    },
    side() {
      const off = st.on, left = KEYS.filter(k => !st.got[k]);
      let h = `<h2>Crash tests</h2>${chips('kind', st.free ? 'free' : 'four', [['four', 'Four tests'], ['free', 'Free play']], { off })}`;
      if (!st.free && st.wrap) {
        h += '<p>You have all four results. Use the bars to answer.</p>';
        for (const [k, q, opts, right, why, hint] of ASK) { const v = st.q[k]; h += `<h3>${q}</h3>${chips('ask-' + k, v, opts)}${v ? fb(v === right ? 'good' : 'bad', v === right ? why : hint) : ''}`; if (v !== right) break; }
        if (ASK.every(a => st.q[a[0]] === a[3])) h += G.finished('you have tested both safety features', 'Always wear your belt, even in a car with every other safety feature. Transport for NSW says a seatbelt doubles your chance of surviving a crash.') + row(btn('data-mode="forces"', 'Next: forces on the dummy'));
        return h;
      }
      if (!st.free) h += `<p>Crash the same dummy (60 kg) at the same speed (50 km/h) with each pair of features. <b>${4 - left.length} of 4</b> done.</p>`;
      h += `<h3>Seatbelt</h3>${chips('belt', st.belt ? 1 : 0, [[0, 'Off'], [1, 'On']], { off })}<h3>Front of the trolley</h3>${chips('nose', st.nose, [['solid', 'Solid steel'], ['crumple', 'Crumple zone']], { off })}`;
      if (st.free) h += `<h3>Airbag</h3>${chips('bag', st.bag ? 1 : 0, [[0, 'Off'], [1, 'On']], { off })}${slider('cSpeed', 'Speed', st.speed, 20, 60, 10, 'km/h', off)}${slider('cMass', 'Mass of the dummy', st.mass, 30, 100, 10, 'kg', off)}`;
      const again = !st.free && st.got[key(setup())];
      h += row(btn('data-run="1"', off ? 'Watch the screen…' : again ? 'Watch this one again' : 'Crash it', !!again && !off, off));
      if (st.done && st.run) {
        const r = st.run;
        h += fb('info', `The ${r.by} stopped the dummy in <b>${sec(r.ts)} s</b>. The average force was <b>${N(r.force)} N</b>. That is like the weight of ${M.like(r.force)}.${!r.belt && !r.bag ? ' The dummy hit the dashboard at full speed.' : ''}`);
        if (!st.free) h += left.length ? `<p class="small muted">Still to test: ${left.map(k => NAMES[k].toLowerCase()).join('; ')}.</p>` : row(btn('data-wrap="1"', 'What did you find?'));
      }
      if (st.free) h += `<h3>Things to try</h3><ul class="small"><li>Airbag with a belt, then airbag without one. Which gives the smaller force?</li><li>Go from 30 km/h to 60 km/h. How many times bigger is the force?</li><li>Turn on <b>Force graph</b>. What shape does a gentle stop make?</li></ul>` + (st.log.length ? row(btn('data-clear="1"', 'Clear my tests', true, off)) : '');
      return h;
    },
    input(el) { if (st.on) return; if (el.id === 'cSpeed') st.speed = +el.value; if (el.id === 'cMass') st.mass = +el.value; el.parentNode.querySelector('b').textContent = `${el.value} ${el.id === 'cMass' ? 'kg' : 'km/h'}`; fresh(); },
    click(x) {
      if (st.on) return;
      if (x.kind) { const f = x.kind === 'free'; if (f !== st.free) { st.free = f; fresh(); } }
      if (x.belt !== undefined) { st.belt = x.belt === '1'; fresh(); } if (x.nose) { st.nose = x.nose; fresh(); } if (x.bag !== undefined) { st.bag = x.bag === '1'; fresh(); }
      if (x.run) { st.run = M.crash(setup()); st.s = 0; st.on = true; st.done = false; }
      if (x.wrap) st.wrap = true;
      if (x.clear) { st.log = []; fresh(); }
      ASK.forEach(a => { const v = x['ask' + a[0][0].toUpperCase() + a[0].slice(1)] || x['ask-' + a[0]]; if (v) st.q[a[0]] = v; });
      if (x.again) { Object.assign(st, { got: {}, q: {}, wrap: false, belt: false, nose: 'solid' }); fresh(); }
    },
  };

  // ---- 2. Forces on the dummy --------------------------------------------------------------
  // The picture shows what the chosen force would do to the dummy, so a wrong choice can be compared with the story.
  const moment = o => (g, s) => {
    const k = 205, T = Math.min(1, s.t / 3), p = s.pick, wall = o.wall ? 850 : 0, roll = o.wall || !p ? 0 : s.t * 120;
    // The dummy's place compared with the trolley, from 0 (in the seat) to 1 (at the dashboard).
    const f = !p ? (o.start || 0) : { none: o.wall ? T : 0, fwd: Math.min(1, T * (o.wall ? 2 : 1.4)), back: o.belt ? 0.33 : 0, pairSame: 0.33, pairLess: 0.33, pairWall: 0.33 }[p] || 0;
    const y = S.hall(56, 370, wall, roll), at = S.sled({ bx: wall || 800, y, k, nose: 'crumple', crush: o.wall ? 0.6 : 0, dx: f * M.GAP, belt: o.belt, headrest: true, roll });
    const lab = G.on('labels');
    if (G.on('forces') && p) {
      if (p === 'fwd') { S.arrow(at.chest + 6, at.Y(0.99), 95, GREEN, 13); if (lab) S.pill('forwards', at.chest + 60, at.Y(0.99) - 34, 18, GREEN); }
      if (p === 'back') { S.arrow(at.back, at.Y(0.99), -120, RED, 13); if (lab) S.pill(o.belt ? 'belt on dummy' : 'backwards', at.back, at.Y(0.99) - 34, 18, RED, 'right'); }
      if (/^pair/.test(p)) { S.arrow(at.back, at.Y(0.99), -120, RED, 13); if (lab) S.pill('belt on dummy', at.back, at.Y(0.99) - 34, 18, RED, 'right'); const len = p === 'pairSame' ? 120 : p === 'pairLess' ? 55 : 0; if (len) { S.arrow(at.chest + 8, at.Y(1.32), len, GREEN, 13); if (lab) S.pill('dummy on belt', at.chest + 14, at.Y(1.32) - 34, 18, GREEN, 'left'); } }
    }
    if (!p) { text('Choose an answer to see what it would do', 500, 530, 22, PALE); return; }
    if (o.pair) { box(150, 446, 700, 170, 14, CARD); const m = { pairSame: ['Belt pulls the dummy backwards.', 'Dummy pulls the belt forwards.', 'Same size, opposite directions'], pairLess: ['Two different sizes?', 'Newton’s third law says this can’t happen.', ''], pairWall: ['The wall never touches the dummy or the belt.', 'It can’t be half of this pair.', ''] }[p]; m.forEach((v, i) => text(v, 500, 484 + i * 46, 23, i === 2 ? GREEN : '#fff', 'center', 700)); return; }
    const rate = { none: 0, fwd: 12, back: -50 }[p], v = Math.max(0, 50 + rate * T);
    box(30, 446, 450, 170, 14, CARD); text('With this choice', 255, 474, 19, GOLD, 'center', 800); text({ none: 'Net force on the dummy: zero', fwd: 'Net force on the dummy: forwards', back: 'Net force on the dummy: backwards' }[p], 255, 520, 21, '#fff', 'center', 800); text({ none: 'so it keeps going at 50 km/h', fwd: 'so it would speed up', back: 'so it slows down' }[p], 255, 558, 21, PALE); text(`dummy: ${r0(v)} km/h`, 255, 594, 19, PALE);
    box(510, 446, 460, 170, 14, CARD); text('Speed of the dummy', 526, 466, 16, GOLD, 'left', 700); text('time', 745, 606, 15, PALE); line([[540, 482], [540, 592], [950, 592]], '#a9c6d8', 2); if (T > 0.01) line([[540, 592 - 70], [540 + 400 * T, 592 - v * 1.4]], BLUE, 4);
  };
  const rear = (g, s) => {
    const k = 205, u = Math.min(1, Math.max(0, s.t - 0.4) / 0.8), p = s.pick, ok = s.ok, y = S.hall(56, 370, 0, 0), push = p ? u * 60 : 0;
    const at = S.sled({ bx: 800 + push, y, k, nose: 'crumple', belt: true, headrest: ok, headLag: p && !ok ? u * 0.11 : 0, roll: push });
    const bx = at.X(-2) - 10; box(bx - 150, at.Y(0.95), 140, 0.6 * k, 8, '#8a4b43'); box(bx - 12, at.Y(0.9), 14, 0.5 * k, 3, '#2c343c'); dot(bx - 100, y - 0.16 * k, 0.16 * k, '#14181d');
    if (p && G.on('forces') && G.on('labels')) { S.arrow(at.X(-1.85), at.Y(0.99), 70, GREEN, 13); S.pill('seat pushes body forwards', at.back + 6, at.Y(1.3), 17, GREEN, 'right'); if (ok) S.pill('headrest pushes head forwards', at.head + 40, at.Y(1.6), 17, GREEN, 'left'); }
    if (!p) text('The trolley is parked. Another one hits it from behind.', 500, 530, 22, PALE);
    else { box(150, 460, 700, 140, 14, CARD); text(ok ? 'With a headrest, the head speeds up with the body.' : 'The body is pushed forwards. The head is left behind.', 500, 508, 24, '#fff', 'center', 700); text(ok ? 'The neck doesn’t have to pull it along.' : 'The neck has to pull the head along.', 500, 552, 21, PALE); }
  };
  const forceCases = [
    { title: 'Before the crash', story: 'The trolley and the dummy roll along together at a steady <b>50 km/h</b>.', ask: 'What is the net force on the dummy?',
      options: [['Forwards, because it is moving forwards', 'A net force forwards would make it speed up and slide off the seat. Look at the speed: it is steady.', false, 'fwd'], ['Zero', 'The speed isn’t changing, so the net force is zero. A moving object doesn’t need a force to keep it moving. This is Newton’s first law.', true, 'none'], ['Backwards', 'Then it would slow down, but it is moving at a steady 50 km/h.', false, 'back']], draw: moment({}) },
    { title: 'No belt: the trolley has hit the wall', story: 'The trolley has stopped. The dummy isn’t wearing a belt and has <b>not reached the dashboard yet</b>.', ask: 'What is the net force on the dummy right now?',
      options: [['Forwards, throwing it at the dashboard', 'It feels that way if you are inside, but what could be pushing it? The wall only touches the trolley. The dummy isn’t speeding up either.', false, 'fwd'], ['Backwards, because it is in a crash', 'That would slow it down with the trolley. Without a belt, nothing is pulling it back yet.', false, 'back'], ['Close to zero', 'Nothing is pushing it, so it carries on at 50 km/h. It isn’t thrown forwards. The trolley stops and the dummy doesn’t.', true, 'none']], draw: moment({ wall: true }) },
    { title: 'The belt goes tight', story: 'Same crash, but now the dummy wears a belt. The belt is <b>tight</b> and the dummy is slowing down.', ask: 'Which way is the net force on the dummy?',
      options: [['Backwards, from the belt', 'The belt gives the net force that slows the dummy. The net force always points the same way as the acceleration. This is Newton’s second law.', true, 'back'], ['Forwards, because it is still moving forwards', 'Moving forwards isn’t the same as being pushed forwards. A forwards force would make it go faster.', false, 'fwd'], ['Zero, because the belt holds it still', 'The dummy is still moving and its speed is changing. If the speed changes, there is a net force.', false, 'none']], draw: moment({ wall: true, belt: true, start: 0.33 }) },
    { title: 'What does the belt feel?', story: 'The belt pulls the dummy backwards with a force of <b>7200 N</b>.', ask: 'What is the other half of this action–reaction pair?',
      options: [['The dummy pulls the belt forwards with less than 7200 N', 'It is easy to think the belt “wins”, so its force must be bigger. But the two forces in a pair are always the same size.', false, 'pairLess'], ['The wall pushes the trolley backwards', 'That force is real, but it belongs to a different pair. To find the pair, swap the two objects: belt on dummy becomes dummy on belt.', false, 'pairWall'], ['The dummy pulls the belt forwards with 7200 N', 'This is Newton’s third law. They don’t cancel, because one acts on the dummy and the other acts on the belt. It also means that belts and their bolts must be very strong.', true, 'pairSame']], draw: moment({ wall: true, belt: true, pair: true, start: 0.33 }) },
    { title: 'Hit from behind', story: 'The trolley is parked. Another trolley hits it <b>from behind</b>, so it jumps forwards. This seat has no headrest, and the dummy’s head seems to snap backwards.', ask: 'Why does this happen?',
      options: [['A force pushes the head backwards', 'Nothing is behind or in front of the head to push it back. Watch the wall of the hall: does the head move back, or does the body move forwards?', false, 'x'], ['The seat pushes the body forwards and the head is left behind', 'The head was still, and it stays still until something pushes it. That is the first law. A headrest pushes the head forwards with the body.', true, 'y'], ['The head is heavier than the body', 'The head is much lighter than the body. Think about which parts the seat is touching.', false, 'z']], draw: rear },
  ];

  // ---- 3. Predict and test -----------------------------------------------------------------
  const A = { colour: BLUE }, B = { colour: '#ff8b75' };
  const pair = (a, b) => {
    const runs = [a.run, b.run], T = S.length(runs), slow = S.slowness(runs), max = S.niceForce(Math.max(a.run.force, b.run.force));
    return { secs: T, draw(g, s) {
      const t = s.p * T, gr = G.on('graph') || G.on('speed'), h = gr ? 194 : 246, k = gr ? 88 : 120, ct = S.crashTime(runs, t);
      S.view({ y: 52, h, k, run: a.run, s: t, slow, name: a.name }); S.view({ y: 60 + h, h, k, run: b.run, s: t, slow, name: b.name });
      if (gr) { const list = [{ run: a.run, ...A }, { run: b.run, ...B }], both = G.on('graph') && G.on('speed'), opt = { y: 454, h: 180, w: both ? 400 : 560, runs: list, t: ct }; if (G.on('graph')) S.forceGraph({ x: both ? 16 : 40, ...opt }); if (G.on('speed')) S.speedGraph({ x: both ? 426 : 40, ...opt }); const x = both ? 836 : 630; [[a.name, BLUE], [b.name, '#ff8b75']].forEach(([n, c], i) => { box(x, 500 + i * 34, 20, 20, 4, c); text(n, x + 28, 511 + i * 34, 16, '#fff', 'left', 700); }); }
      else if (s.over) S.bars(20, 562, 960, [{ name: a.name, force: a.run.force, now: true }, { name: b.name, force: b.run.force, now: true }], max, { gap: 34 }); else text('The average force on each dummy will appear here', 500, 592, 19, PALE);
    } };
  };
  const s30 = M.crash({ speed: 30, belt: true, nose: 'crumple' }), s60 = M.crash({ speed: 60, belt: true, nose: 'crumple' }), m40 = M.crash({ mass: 40, belt: true, nose: 'crumple' }), m80 = M.crash({ mass: 80, belt: true, nose: 'crumple' });
  const rounds = [
    { title: 'Belt on, belt off', intro: 'Both trolleys have a solid steel front and both do 50 km/h. Only the second dummy wears a seatbelt.', ask: 'which dummy will start to slow down first?', go: 'Crash both trolleys',
      options: [['belt', 'The one with the belt'], ['none', 'The one without a belt'], ['same', 'Both at the same moment']], right: 'belt', ...pair({ run: noBelt, name: 'No belt' }, { run: beltS, name: 'Seatbelt' }),
      saw: `The belted dummy slowed down as soon as the trolley hit the wall. The other one kept doing 50 km/h until it hit the dashboard. The forces were ${N(beltS.force)} N with the belt and ${N(noBelt.force)} N without it.`, whyAsk: 'why was the force smaller with the belt?',
      why: [['light', 'The belt made the dummy lighter', 'Both dummies are 60 kg.'], ['time', 'The belt gave the dummy more time to stop'], ['slow', 'The belted dummy was moving more slowly before the crash', 'Both were doing 50 km/h.']], whyRight: 'time',
      because: `The belt stopped the dummy in ${sec(beltS.ts)} s. The dashboard did it in ${sec(noBelt.ts)} s. Both lost the same speed, so the longer stop had a smaller deceleration. By F = ma, it needed a smaller force.` },
    { title: 'Fold or stay stiff?', intro: 'Both dummies wear belts and both trolleys do 50 km/h. One front is solid steel. The other has a crumple zone that folds up by 60 cm.', ask: 'which trolley will be better for its dummy?', go: 'Crash both trolleys',
      options: [['solid', 'Solid front, because it doesn’t get damaged'], ['same', 'No difference, because both dummies wear belts'], ['crumple', 'Crumple zone, because it folds up']], right: 'crumple', ...pair({ run: beltS, name: 'Solid front' }, { run: best, name: 'Crumple zone' }),
      saw: `The crumple zone was wrecked, but its dummy felt only ${N(best.force)} N. The dummy behind the solid front felt ${N(beltS.force)} N.`,
      why: [['long', 'While the front folded, the trolley was still moving, so everything took longer to stop'], ['soft', 'The crumple zone is soft, so the trolley hit the wall more slowly', 'Look at the speeds as they touch the wall. Both are 50 km/h.'], ['bounce', 'The solid trolley bounced off the wall', 'Neither one bounced.']], whyRight: 'long',
      because: `The stop took ${sec(best.ts)} s, not ${sec(beltS.ts)} s. The trolley is damaged so that the passenger isn’t. A car that looks badly crushed at the front may have done its job well.` },
    { title: 'A crumple zone, but no belt', intro: 'Both trolleys do 50 km/h, and <b>neither</b> dummy wears a belt. One trolley has a crumple zone.', ask: 'how will the crumple zone change the force on its dummy?', go: 'Crash both trolleys',
      options: [['much', 'The force will be much smaller'], ['same', 'The force will be about the same'], ['bit', 'The force will be a little smaller']], right: 'same', ...pair({ run: noBelt, name: 'Solid front, no belt' }, { run: noBeltC, name: 'Crumple zone, no belt' }),
      saw: `Both dummies felt ${N(noBelt.force)} N. The crumple zone slowed the trolley gently, but the dummy still hit the dashboard at 50 km/h.`,
      why: [['broken', 'The crumple zone didn’t work', 'It folded by 60 cm and the trolley stopped gently. Watch the trolley’s speed.'], ['heavy', 'The dummy was too heavy for it', 'It worked for a 60 kg dummy with a belt.'], ['join', 'Nothing joined the dummy to the trolley, so the dummy didn’t slow down with it']], whyRight: 'join',
      because: 'A crumple zone slows the <b>trolley</b>. Only the belt can pass that gentle stop on to the <b>passenger</b>. That is why a new car with lots of safety features still needs you to buckle up.' },
    { title: 'Double the speed', intro: `Both trolleys have a belt and a crumple zone. One does 30 km/h and the other does 60 km/h. At 30 km/h, the force on the dummy is ${N(s30.force)} N.`, ask: 'what will the force be at 60 km/h?', go: 'Crash both trolleys',
      options: [['same', `About ${N(s30.force)} N (the same)`], ['two', `About ${N(2 * s30.force)} N (2 times)`], ['four', `About ${N(4 * s30.force)} N (4 times)`]], right: 'four', ...pair({ run: s30, name: '30 km/h' }, { run: s60, name: '60 km/h' }),
      saw: `The force went from ${N(s30.force)} N to ${N(s60.force)} N. That is 4 times as big.`,
      why: [['both', 'It had twice the speed to lose, and it lost it in half the time'], ['mass', 'The dummy got heavier as it went faster', 'Both dummies are 60 kg.'], ['belt', 'The belt broke', 'The belt worked the same way in both crashes.']], whyRight: 'both',
      because: `Both dummies stop over the same distance (80 cm), and the faster one covers it in half the time: ${sec(s60.ts)} s, not ${sec(s30.ts)} s. Twice the speed lost in half the time is 2 × 2 = 4 times the deceleration, so 4 times the force. Slowing down before a crash helps a lot.` },
    { title: 'A child and an adult', intro: 'Both trolleys have a belt and a crumple zone, and both do 50 km/h. One dummy has a mass of 40 kg and the other has a mass of 80 kg.', ask: 'which belt will pull harder?', go: 'Crash both trolleys',
      options: [['small', 'The belt on the 40 kg dummy'], ['big', 'The belt on the 80 kg dummy'], ['same', 'Both the same, because the crash is the same']], right: 'big', ...pair({ run: m40, name: '40 kg dummy' }, { run: m80, name: '80 kg dummy' }),
      saw: `Both dummies stopped in ${sec(m40.ts)} s. The belt pulled the 80 kg dummy with ${N(m80.force)} N and the 40 kg dummy with ${N(m40.force)} N.`,
      why: [['faster', 'The heavier dummy was moving faster', 'Both were doing 50 km/h.'], ['mass', 'The deceleration was the same, but there was more mass to slow down'], ['late', 'The heavier dummy took longer to stop', 'Both took the same time.']], whyRight: 'mass',
      because: 'F = ma. The acceleration is the same for both, so twice the mass needs twice the force. This doesn’t mean children are safer. Their bodies are smaller and less strong, so they need a seat that fits them.' },
  ];

  // ---- 4. Work it out ----------------------------------------------------------------------
  const scene4 = q => { const y = S.hall(60, 330, 850); const at = S.sled({ bx: 850, y, k: 185, nose: 'crumple', crush: 0.6, dx: q.belt ? 0.2 : 0.62, belt: q.belt, headrest: true }); if (G.on('forces')) S.arrow(at.back, at.Y(0.99), -110, RED, 13); return at; };
  const cards = (list, y) => { const w = Math.min(230, 920 / list.length - 16), x0 = 500 - (list.length * (w + 16) - 16) / 2; list.forEach(([a, b, hi], i) => { box(x0 + i * (w + 16), y, w, 104, 12, CARD); text(a, x0 + i * (w + 16) + w / 2, y + 30, 18, PALE); text(b, x0 + i * (w + 16) + w / 2, y + 70, 25, hi || '#fff', 'center', 800); }); };
  const withPicture = make => r => { const q = make(r); q.draw = (g, s) => {
    scene4(q); const val = (k, v, unit) => (q.hide === k && !s.solved ? ['?', GOLD] : [`${M.num(v)} ${unit}`, q.hide === k ? GREEN : '#fff']), list = [];
    if (q.hide === 'n') { list.push(['dashboard stop', `${q.t} s`], ['seatbelt stop', `${q.t2} s`], ['force is smaller by', s.solved ? `${M.num(q.answer)} times` : '?', s.solved ? GREEN : GOLD]); cards(list, 420); text('same mass, same speed lost', 500, 570, 24, GOLD, 'center', 700); return; }
    if (q.u) list.push(['speed lost', q.kmh && !s.hint && !s.solved ? `${M.num(M.kmh(q.u))} km/h` : `${q.u} m/s`]);
    if (q.t) list.push(['time to stop', ...val('t', q.t, 's')]); if (q.m) list.push(['mass', `${q.m} kg`]);
    if (q.a && !(q.hideA && !s.solved)) list.push(['deceleration', ...val('a', q.a, 'm/s²')]); else if (q.hideA) list.push(['deceleration', '?', GOLD]);
    if (q.F) list.push(['average force', ...val('F', q.F, 'N')]); cards(list, 420);
    text(q.hide === 'a' ? 'a = speed lost ÷ time' : q.hide === 't' ? 'a = F ÷ m,  then  time = speed lost ÷ a' : q.u ? 'a = speed lost ÷ time,  then  F = m × a' : 'F = m × a', 500, 572, 25, GOLD, 'center', 800);
  }; return q; };
  const eg = (list, formula) => () => { scene4({ belt: true }); cards(list, 420); text(formula, 500, 572, 25, GOLD, 'center', 800); };
  const help = [
    { t: 'The question', p: '<p>A car is doing <b>36 km/h</b> when it crashes. The seatbelt stops the <b>70 kg</b> driver in <b>0.1 s</b>. What average force does the belt put on the driver?</p><p>There are two steps: find the deceleration, then the force.</p>', fig: eg([['speed lost', '36 km/h'], ['time to stop', '0.1 s'], ['mass', '70 kg'], ['average force', '?', GOLD]], 'a = speed lost ÷ time,  then  F = m × a') },
    { t: 'Step 1: change to m/s', p: '<p>Divide km/h by 3.6.</p><p>36 ÷ 3.6 = <b>10 m/s</b></p><p>The driver ends up stopped, so they lose all 10 m/s.</p>', fig: eg([['speed lost', '10 m/s', GREEN], ['time to stop', '0.1 s'], ['mass', '70 kg'], ['average force', '?', GOLD]], '36 ÷ 3.6 = 10 m/s') },
    { t: 'Step 2: find the deceleration', p: '<p>Deceleration = speed lost ÷ time</p><p>10 ÷ 0.1 = <b>100 m/s²</b></p><p><b>Tip:</b> dividing by 0.1 is the same as multiplying by 10. The answer gets bigger.</p>', fig: eg([['speed lost', '10 m/s'], ['time to stop', '0.1 s'], ['deceleration', '100 m/s²', GREEN]], '10 ÷ 0.1 = 100 m/s²'), ask: ['What would it be if the stop took 0.2 s?', ['200 m/s²', '50 m/s²', '20 m/s²'], 1, '10 ÷ 0.2 = 50. Twice the time gives half the deceleration.'] },
    { t: 'Step 3: use F = ma', p: '<p>F = m × a = 70 × 100 = <b>7000 N</b>, backwards.</p><p><b>Check:</b> crash forces are usually thousands of newtons. If you get a tiny number, look at your division again.</p>', fig: eg([['mass', '70 kg'], ['deceleration', '100 m/s²'], ['average force', '7000 N', GREEN]], '70 × 100 = 7000 N') },
  ];

  // ---- 5. Safer designs --------------------------------------------------------------------
  const f2 = (m, u, D) => m * u * u / (2 * D), V = M.ms(50);
  // Each option carries its own force. pic draws the top half of the screen.
  const plan = o => (g, s) => {
    o.pic(s); const f = s.pick && o.f[s.pick], max = Math.max(o.before, ...Object.values(o.f).filter(v => typeof v === 'number')); box(16, 420, 968, 206, 14, CARD); text(o.label, 36, 446, 18, GOLD, 'left', 800);
    S.bars(20, 474, 940, [{ name: o.now, force: o.before }], max); if (!s.pick) { text('Choose an answer to see its bar', 500, 542, 20, PALE); return; }
    S.bars(20, 524, 940, [{ name: 'Your choice', force: typeof f === 'number' ? f : undefined, now: true }], max, { grow: Math.min(1, s.t / 1) }); if (typeof f === 'string') text(f, 318, 538, 19, GOLD, 'left', 700);
    if (typeof f === 'number' && s.t > 1) { const n = o.before / f; text(n > 1.05 ? `${n >= 1.95 ? Math.round(n) : n.toFixed(1)} times smaller` : n < 0.95 ? `${(1 / n).toFixed(0)} times bigger` : 'No change', 500, 592, 25, s.ok ? GREEN : GOLD, 'center', 800); }
  };
  const base = (o, extra) => { const y = S.hall(56, 350, 850); const at = S.sled(Object.assign({ bx: 850, y, k: 195, nose: 'crumple', crush: 0.6, dx: 0.2, belt: true, headrest: true }, o)); if (extra) extra(at, y); };
  const ground = () => { const y = S.hall(56, 350, 0); return y; };
  const helmet = ok => { const y = ground(), c = G.ctx, x = 500, cy = y - 118, r = 92; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fillStyle = '#e8b84a'; c.fill(); dot(x + 60, cy + 6, 8, '#2a2f36'); line([[x - 55, cy + 40], [x + 10, cy + r + 4], [x + 62, cy + 52]], '#20262c', 8);
    c.beginPath(); c.arc(x, cy - 12, r + 34, Math.PI, 0); c.closePath(); c.fillStyle = '#eef3f7'; c.fill(); c.beginPath(); c.arc(x, cy - 12, r + 34, Math.PI, 0); c.arc(x, cy - 12, r + 24, 0, Math.PI, true); c.closePath(); c.fillStyle = ok ? '#3fa7d6' : '#8a5a55'; c.fill(); c.beginPath(); c.arc(x, cy + 2, r, Math.PI * 1.02, -0.06); c.closePath(); c.fillStyle = '#e8b84a'; c.fill();
    if (!ok) { line([[x - 40, cy - 135], [x - 26, cy - 118], [x - 38, cy - 108], [x - 22, cy - 92]], '#20262c', 4); line([[x + 30, cy - 136], [x + 22, cy - 116], [x + 36, cy - 104]], '#20262c', 4); } if (G.on('labels')) { S.pill(ok ? 'new foam: can crush once' : 'crushed foam: no more crushing left', x + 150, cy - 60, 19, ok ? GREEN : GOLD, 'left'); } };
  const play = pick => { const y = ground(), c = G.ctx, mat = { rubber: ['#b5543f', 30, 'soft rubber'], paint: ['#7fb6d9', 6, 'painted concrete'], grass: ['#7a6a4c', 10, 'hard dirt'] }[pick] || ['#9aa3ab', 6, 'concrete']; box(250, y - mat[1], 560, mat[1], 4, mat[0]); [[330, 0], [400, 0]].forEach(([x]) => line([[x, y - 5], [x + 60, y - 250]], '#d9a441', 9)); for (let i = 0; i < 7; i++) line([[334 + i * 8.6, y - 35 - i * 33], [404 + i * 8.6, y - 35 - i * 33]], '#d9a441', 7); line([[390, y - 250], [700, y - 250]], '#d9a441', 10); line([[700, y - 250], [745, y - 5]], '#d9a441', 9);
    const cx = 560, fy = y - 95 - mat[1]; dot(cx, fy - 62, 18, '#e8b84a'); box(cx - 14, fy - 44, 28, 56, 9, '#c8962f'); line([[cx - 8, fy + 10], [cx - 14, fy + 40], [cx - 10, fy + 66]], '#a97c1e', 11); line([[cx + 8, fy + 10], [cx + 14, fy + 40], [cx + 10, fy + 66]], '#a97c1e', 11); line([[cx - 12, fy - 36], [cx - 34, fy - 62]], '#a97c1e', 8); line([[cx + 12, fy - 36], [cx + 34, fy - 62]], '#a97c1e', 8); if (G.on('labels')) S.pill(mat[2], 830, y - 24, 19, '#fff'); };
  const toddler = (at, mode) => { const x = mode === 'seat' ? at.X(-1.02) : at.X(-0.72), y = at.Y(0.82); if (mode === 'seat') { box(x - 60, y - 78, 26, 112, 9, '#6a5acd'); box(x - 56, y + 8, 84, 26, 9, '#6a5acd'); } box(x - 26, y - 44, 38, 54, 10, '#c8962f'); dot(x - 4, y - 62, 21, '#e8b84a'); line([[x, y + 4], [x + 28, y + 6], [x + 36, y + 20]], '#a97c1e', 12); dot(x + 10, y - 66, 3, '#2a2f36'); if (mode === 'seat') line([[x - 30, y - 34], [x + 10, y - 22], [x + 4, y + 4]], '#e8453c', 7); };
  const design = [
    { title: 'A toddler in the car', story: 'A <b>10 kg</b> toddler wants to sit on an adult’s lap for a short drive at 50 km/h. The adult says, “I’ll hold on tight.”', ask: 'What is the safest choice?',
      options: [['Hold on with both arms', `In a crash, the adult would need about ${N(f2(10, V, 0.8))} N to stop the toddler. That is like holding up ${M.like(f2(10, V, 0.8))}, with no warning. Nobody can do it, so the toddler would keep moving.`, false, 'hold'], ['Put one seatbelt around both of them', 'The belt would stop the adult, but the toddler would be squashed between the adult and the belt. The toddler would feel the force needed to stop the adult too.', false, 'share'], ['Use a child car seat', 'The seat is joined to the car, so the toddler slows down with it. It also spreads the force over a bigger part of a small body. In NSW, children under 7 must use an approved child seat or booster.', true, 'seat']],
      draw: plan({ label: 'Average force on the toddler', now: 'On the lap: hits the dashboard', before: f2(10, V, 0.05), f: { hold: f2(10, V, 0.05), share: f2(70, V, 0.8), seat: f2(10, V, 0.8) }, pic: s => (s.pick === 'seat' ? (() => { const y = S.hall(56, 350, 850), at = { X: m => 850 + (m - 0.15) * 195, Y: m => y - m * 195 }; box(at.X(-2), at.Y(0.44), 390, 20, 4, '#3b6f9c'); box(at.X(-1.5), at.Y(1.24), 21, 156, 8, '#37424d'); box(at.X(-1.48), at.Y(0.62), 150, 30, 8, '#4d5a67'); box(at.X(0), at.Y(0.8), 29, 90, 3, '#d98a3a'); box(at.X(-0.09), at.Y(1.5), 18, 208, 3, '#3b6f9c'); [-1.65, -0.35].forEach(m => { dot(at.X(m), at.Y(0.16), 31, '#14181d'); dot(at.X(m), at.Y(0.16), 18, '#aeb9c4'); }); toddler(at, 'seat'); })() : base({}, at => toddler(at, 'lap'))) }) },
    { title: 'The bag on the seat', story: 'A <b>5 kg</b> school bag sits loose on the back seat. The driver wears a belt. The car often does 50 km/h.', ask: 'What should the driver do with the bag?',
      options: [['Leave it. It is only a bag', `In a crash it keeps going at 50 km/h, straight at the people in front. Stopping it in 5 cm takes about ${N(f2(5, V, 0.05))} N.`, false, 'leave'], ['Put it in the boot or strap it in', 'Now the bag is joined to the car, so it slows down with the car. Loose things obey the first law, just like loose people.', true, 'boot'], ['Put it up on the shelf behind the back seat', 'It is still loose, and now it is level with people’s heads.', false, 'shelf']],
      draw: plan({ label: 'Average force to stop the bag', now: 'Loose: hits a seat or person', before: f2(5, V, 0.05), f: { leave: f2(5, V, 0.05), shelf: f2(5, V, 0.05), boot: f2(5, V, 0.65) }, pic: s => base({}, at => { const ok = s.pick === 'boot', fly = ok || !s.pick ? 0 : Math.min(1, s.t / 0.7) * 42, up = s.pick === 'shelf' ? 1.5 : 0.78, x = at.X(-1.95) + fly, y = at.Y(up); if (s.pick === 'shelf') box(at.X(-2), at.Y(1.16), 62, 9, 2, '#3b6f9c'); box(x, y, 52, up === 1.5 ? 62 : 66, 12, '#7d4fb3'); box(x + 8, y + 26, 36, 26, 6, '#9a6fce'); if (ok) line([[x - 2, y + 64], [x + 26, y - 6], [x + 54, y + 64]], '#e8453c', 6); }) }) },
    { title: 'The helmet that did its job', story: 'You fall off your bike at 6 m/s. Your helmet hits the ground and you are fine. The foam inside is <b>crushed</b>, but the outside looks nearly new.', ask: 'What should you do with the helmet?',
      options: [['Keep it. It has proved that it works', 'It worked because the foam crushed and made the stop take longer. Crushed foam can’t crush again.', false, 'keep'], ['Tape it up so it is stiff and strong', 'A stiff helmet would spread the hit out, but it would still stop your head too quickly. You want it to crush.', false, 'tape'], ['Replace it', 'New foam can crush. It works like a crumple zone for your head: a longer stop and a smaller force. That is why you should replace a helmet after a crash.', true, 'new']],
      draw: plan({ label: 'Average force on a 5 kg head', now: 'Crushed foam', before: f2(5, 6, 0.006), f: { keep: f2(5, 6, 0.006), tape: f2(5, 6, 0.006), new: f2(5, 6, 0.036) }, pic: s => helmet(s.pick === 'new') }) },
    { title: 'Under the monkey bars', story: 'A school is choosing the ground under its monkey bars. A <b>30 kg</b> child who falls lands at about 6 m/s. At the moment, the ground is concrete.', ask: 'Which surface would you choose?',
      options: [['Thick soft rubber', 'The rubber squashes as the child lands, so the stop takes longer and the force is smaller. It is a crumple zone that springs back.', true, 'rubber'], ['Concrete with bright paint', 'It looks nicer, but it is just as hard. The child stops in the same time.', false, 'paint'], ['Hard, dry dirt', 'It is only a little softer than concrete. Look for something that squashes a lot.', false, 'grass']],
      draw: plan({ label: 'Average force on the child', now: 'Concrete', before: f2(30, 6, 0.02), f: { paint: f2(30, 6, 0.02), grass: f2(30, 6, 0.025), rubber: f2(30, 6, 0.1) }, pic: s => play(s.pick) }) },
    { title: '“They don’t make them like they used to”', story: 'Your uncle says, “Old cars were better. In a crash the front hardly bent. New cars crumple like paper.” All the passengers wear seatbelts.', ask: 'How should a car be built to protect the people inside?',
      options: [['Stiff steel everywhere, like the old car', 'The car looks fine after the crash, but it stops very quickly, so the people inside feel a bigger force.', false, 'stiff'], ['A front that folds and a strong cabin that doesn’t', 'The front folds to give a longer stop. The strong cabin keeps its shape, so there is still room for the people inside. Modern cars use both.', true, 'both'], ['Everything folds, even the cabin', 'The stop would be gentle, but the cabin would fold in on the people. They need space around them.', false, 'fold']],
      draw: plan({ label: 'Average force on a 60 kg passenger with a belt', now: 'Old car, stiff front', before: beltS.force, f: { stiff: beltS.force, both: best.force, fold: 'The cabin would crush the people inside' }, pic: s => { const y = S.hall(56, 350, 850), fold = s.pick === 'both' || s.pick === 'fold', at = S.sled({ bx: 850, y, k: 195, nose: fold ? 'crumple' : 'solid', crush: fold ? 0.6 : 0.1, dx: 0.2, belt: true, headrest: true }); if (s.pick === 'fold') { const x = at.X(-0.62) - Math.min(1, s.t) * 40; line([[at.X(-0.05), at.Y(1.5)], [x, at.Y(1.25)], [at.X(-0.2), at.Y(1)], [x + 20, at.Y(0.72)], [at.X(-0.05), at.Y(0.45)]], '#7fb0d6', 14); } } }) },
  ];

  const style = document.createElement('style');
  style.textContent = '.slide { display: block; margin: 12px 0 6px; font-size: .95rem; } .slide input { display: block; width: 100%; margin-top: 6px; accent-color: var(--c); } #side ul { padding-left: 20px; line-height: 1.45; }';
  document.head.appendChild(style);

  // Keep numbers with their units on one line.
  const joined = mode => { const side = mode.side; mode.side = () => side().replace(/(\d) (?=(?:m|s|N|kg|km\/h|m\/s|cm)(?![a-z]))/g, '$1\u00a0'); return mode; };
  const modes = {
    start: tab(intro, ['Try the crash tests', 'data-mode="crash"']),
    crash,
    forces: P.cases({ title: 'Forces on the dummy', word: 'Moment', list: forceCases, done: ['you have used all three of Newton’s laws', 'Loose things keep moving (first law). The belt gives the net force that slows you (second law). You pull on the belt as hard as it pulls on you (third law).'], next: ['Next: predict and test', 'predict'] }),
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested what changes the force', 'A longer stop means a smaller force. More speed or more mass means a bigger force. A crumple zone only helps you if you are belted in.'], next: ['Next: work it out', 'numbers'] }),
    numbers: withHelp(P.numbers({ title: 'Work it out', make: M.QUESTIONS.map(withPicture), done: ['all six are done', 'Start again for new numbers.'], next: ['Next: safer designs', 'design'] }), help),
    design: P.cases({ title: 'Safer designs', word: 'Problem', list: design, done: ['five designs improved', 'Good designs do two things: they join you to the thing that is stopping, and they make the stop take longer.'] }),
  };
  Object.keys(modes).forEach(k => joined(modes[k])); G.start({ modes });
})();
