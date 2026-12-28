// Superposition Bench: the page.
(function () {
  'use strict';
  const M = window.SuperModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { f, slide, label, say, graph, Tone } = B;
  const GOLD = '#ffd166', A = '#4fb3ff', C = '#ffb454', SUM = '#7dffb0', DIM = '#9fb4c6', PANEL = '#16283a';
  const head = t => text(t, 500, 30, 24, GOLD, 'center', 800);
  const range = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // ---- pictures --------------------------------------------------------------------------------
  // a string from x = 0 to 20 drawn across the stage
  const SX = x => 40 + x * 46;
  function rope(fn, y0, colour, width, dash) { line(range(400, 0, 20).map(x => [SX(x), y0 - fn(x) * 70]), colour, width, dash); }
  function pulsesAt(s, t, parts) {
    const p1 = x => M.pulse(x, 3 + 2 * t, s.h1, s.w1), p2 = x => M.pulse(x, 17 - 2 * t, s.h2, s.w2);
    box(16, 60, 968, 540, 10, PANEL);
    line([[40, 330], [960, 330]], '#33506b', 1);
    if (parts) { rope(p1, 330, A, 2, [8, 6]); rope(p2, 330, C, 2, [8, 6]); }
    rope(x => p1(x) + p2(x), 330, SUM, 5);
    text('blue pulse →', 100, 560, 18, A, 'left', 700); text('← orange pulse', 900, 560, 18, C, 'right', 700); text('green: what the string actually does', 500, 560, 18, SUM, 'center', 700);
  }
  // two speakers seen from above; 1 m = 80 px
  const S1 = d => [110, 320 - d * 40], S2 = d => [110, 320 + d * 40];
  function field(s, t, paths) {
    const c = G.ctx, p1 = S1(s.sep), p2 = S2(s.sep), lam = s.lambda;
    box(16, 56, 968, 568, 10, PANEL);
    for (let x = 140; x < 976; x += 12) {
      for (let y = 64; y < 612; y += 12) {
        const d1 = Math.hypot(x + 6 - p1[0], y + 6 - p1[1]) / 80, d2 = Math.hypot(x + 6 - p2[0], y + 6 - p2[1]) / 80, a = M.combined(d1, d2, lam, s.opp) / 2;
        c.fillStyle = `rgb(${Math.round(16 + 40 * a * a)},${Math.round(34 + 190 * a * a)},${Math.round(56 + 100 * a * a)})`; c.fillRect(x, y, 12, 12);
      }
    }
    [p1, p2].forEach((p, i) => { box(p[0] - 34, p[1] - 22, 34, 44, 5, i ? C : A); text(String(i + 1), p[0] - 17, p[1], 18, '#0d1b2a', 'center', 800); });
    const [x, y] = [110 + s.x * 80, 320 + s.y * 80];
    if (paths) { line([p1, [x, y]], A, 3); line([p2, [x, y]], C, 3); }
    dot(x, y, 14, '#fff'); dot(x, y, 7, '#0d1b2a');
    text('bright = loud, dark = quiet. Click to move the listener.', 560, 606, 16, '#fff', 'center', 700);
  }
  const paths = s => [Math.hypot(s.x, s.y + s.sep / 2), Math.hypot(s.x, s.y - s.sep / 2)];
  // a driven string fixed at both ends
  function stringAt(s, t, layers) {
    const v = M.speed(s.T, s.mu), r = M.response(s.f, v, s.L), amp = 0.12 + 1.5 * r.size, top = 230;
    const X = x => 60 + x / s.L * 880, shape = x => amp * Math.sin(r.n * Math.PI * x / s.L);
    box(16, 56, 968, layers.curve ? 340 : 540, 10, PANEL);
    const y0 = layers.curve ? top : 330;
    box(34, y0 - 110, 22, 220, 4, '#8ba0b4'); box(944, y0 - 110, 22, 220, 4, '#8ba0b4');
    const swing = Math.cos(t * 6); // drawn in slow motion
    if (r.size > 0.2) { line(range(200, 0, s.L).map(x => [X(x), y0 - shape(x) * 60]), '#3d5a76', 2, [6, 6]); line(range(200, 0, s.L).map(x => [X(x), y0 + shape(x) * 60]), '#3d5a76', 2, [6, 6]); }
    const wobble = x => (r.size > 0.2 ? shape(x) * swing : 0.16 * Math.sin(x / s.L * 13 + t * 5) * Math.sin(x / s.L * 5 - t * 7));
    line(range(200, 0, s.L).map(x => [X(x), y0 - wobble(x) * 60]), SUM, 4);
    if (layers.nodes && r.size > 0.5) {
      for (let k = 0; k <= r.n; k++) { dot(X(s.L * k / r.n), y0, 9, '#ff7f8c'); text('N', X(s.L * k / r.n), y0 + 26, 17, '#ff9aa5', 'center', 800); }
      for (let k = 0; k < r.n; k++) text('A', X(s.L * (k + 0.5) / r.n), y0 - 108, 17, GOLD, 'center', 800);
    }
    text(`driver ${f(s.f, 1)} Hz`, 70, 80, 18, '#fff', 'left', 800);
    text(`string ${f(s.L)} m`, 930, 80, 16, DIM, 'right', 700);
    if (layers.curve) {
      const g = graph({ x: 16, y: 408, w: 968, h: 220, title: 'resonance curve: how big the string swings at each frequency', xmin: 0, xmax: 60, ymin: 0, ymax: 1.1, xlabel: 'driver frequency (Hz)',
        series: [{ pts: range(900, 0.1, 60).map(x => [x, M.response(x, v, s.L).size]), colour: SUM }] });
      line([[g.X(s.f), 438], [g.X(s.f), 594]], GOLD, 2, [5, 5]);
    }
  }
  // two tones close in frequency
  function beatsAt(s, t, parts) {
    const w = 2, xs = range(1400, 0, w), y1 = x => Math.sin(2 * Math.PI * s.f1 * x), y2 = x => Math.sin(2 * Math.PI * s.f2 * x);
    let y = 56;
    if (parts) {
      graph({ x: 16, y, w: 968, h: 150, title: s.hide ? 'tone 1: the mystery note' : `tone 1: ${s.f1} Hz`, xmin: 0, xmax: w, ymin: -1.2, ymax: 1.2, series: [{ pts: xs.map(x => [x, y1(x)]), colour: A, width: 2 }], ticks: false });
      graph({ x: 16, y: y + 158, w: 968, h: 150, title: `tone 2: ${s.f2} Hz`, xmin: 0, xmax: w, ymin: -1.2, ymax: 1.2, series: [{ pts: xs.map(x => [x, y2(x)]), colour: C, width: 2 }], ticks: false });
      y += 316;
    }
    const d = M.beat(s.f1, s.f2), env = x => Math.abs(2 * Math.cos(Math.PI * d * x));
    graph({ x: 16, y, w: 968, h: 628 - y, title: 'the two added together (2 seconds)', xmin: 0, xmax: w, ymin: -2.3, ymax: 2.3, xlabel: 'time (s)',
      series: [{ pts: xs.map(x => [x, y1(x) + y2(x)]), colour: SUM, width: 2 }, { pts: xs.map(x => [x, env(x)]), colour: GOLD, width: 2, dash: [7, 6] }, { pts: xs.map(x => [x, -env(x)]), colour: GOLD, width: 2, dash: [7, 6] }] });
  }

  // ---- walkthrough -----------------------------------------------------------------------------
  const P0 = { h1: 1, h2: 1, w1: 2, w2: 2 }, loop = (t, n) => t % n;
  const steps = [
    { t: 'Waves add up', p: '<p>When two waves meet, their displacements <b>add</b> at every point. This is <b>superposition</b>.</p><p>Afterwards each one carries on unchanged, as if the other had never been there.</p><p><b>Think of it like this:</b> two people push a swing. Push the same way and it goes higher. Push opposite ways and it barely moves.</p>', fig: (g, t) => { pulsesAt(P0, loop(t, 7), true); head('two pulses, same side'); }, ask: ['Two 3 cm crests meet. The string there is displaced…', ['3 cm', '6 cm', '0 cm'], 1, 'The displacements add: 3 + 3.'] },
    { t: 'Constructive and destructive', p: '<p><b>Constructive</b>: in step, so they build each other up.</p><p><b>Destructive</b>: out of step, so they cancel.</p><p>Noise-cancelling headphones play the opposite of the noise, so the two add to almost nothing.</p>', fig: (g, t) => { pulsesAt({ h1: 1, h2: -1, w1: 2, w2: 2 }, loop(t, 7), true); head('a crest meets a trough'); }, ask: ['After a crest and an equal trough pass through each other…', ['both have been destroyed', 'both carry on unchanged'], 1, 'They cancel only while they overlap.'] },
    { t: 'Standing waves and resonance', p: '<p>A wave reflecting back and forth on a string adds to itself. At certain frequencies the result stays in place: a <b>standing wave</b>.</p><p><b>Nodes</b> never move. <b>Antinodes</b> move the most.</p><p>Driving something at one of its own natural frequencies builds a big swing. This is <b>resonance</b>, like pushing a child on a swing at just the right moments.</p>', fig: (g, t) => { stringAt({ f: 30, T: 36, mu: 0.01, L: 2 }, t, { nodes: true }); head('two loops'); }, ask: ['Each loop of a standing wave is…', ['one wavelength', 'half a wavelength', 'two wavelengths'], 1, 'Count the loops: each is half a wavelength.'] },
    { t: 'Beats', p: '<p>Two notes with <b>slightly</b> different frequencies drift in and out of step. You hear the loudness rise and fall: <b>beats</b>.</p><p>Beats per second = the difference of the two frequencies.</p><p>Musicians tune by adjusting until the beats slow down and stop.</p>', fig: () => { beatsAt({ f1: 20, f2: 22 }, 0, false); head('20 Hz plus 22 Hz'); }, ask: ['Notes of 440 Hz and 443 Hz together give…', ['883 beats each second', '3 beats each second', 'no sound'], 1, 'The difference is 3 Hz.'] },
  ];

  // ---- 1. pulses -------------------------------------------------------------------------------
  const U = { h1: 1, h2: 1, w1: 2, w2: 2, t: 0, run: false, got: {} };
  const mid = () => U.t >= 3.4 && U.t <= 3.6;
  const uGoals = B.goals([
    ['flat', 'Make the string <b>completely flat</b> for an instant while the pulses overlap.', () => mid() && U.h1 === -U.h2 && U.h1 !== 0 && U.w1 === U.w2, 'Equal size, same width, opposite sides. The waves are still there, and they reappear.'],
    ['tall', 'Make a pulse <b>2 units tall or more</b>.', () => mid() && Math.abs(U.h1 + U.h2) >= 2, 'Same side, so the displacements add.'],
    ['partial', 'Make opposite pulses that <b>only partly cancel</b>.', () => mid() && U.h1 * U.h2 < 0 && Math.abs(U.h1) !== Math.abs(U.h2), 'What is left is the difference between them.'],
  ], U.got);
  const uSay = () => `At t = ${U.t.toFixed(1)} s${mid() ? ': <b>the pulses are on top of each other</b>. The height is ' + f(U.h1 + U.h2) + '.' : U.t < 2.5 ? ': the pulses have not met yet.' : U.t > 4.5 ? ': they have passed through and are unchanged.' : ': overlapping.'}`;
  const uPut = () => { say('uSay', uSay()); const el = document.getElementById('t'); if (el && document.activeElement !== el) el.value = U.t; label('t', `${U.t.toFixed(1)} s`); };
  const pulses = {
    draw(dt) {
      if (U.run) { const before = U.t; U.t = Math.min(7, U.t + dt); if (before < 3.5 && U.t >= 3.5) { U.t = 3.5; U.run = false; uGoals.check(); G.render(); } if (U.t >= 7) { U.run = false; G.render(); } uPut(); }
      pulsesAt(U, U.t, G.on('parts')); head('send the pulses, or drag the time slider');
    },
    side() {
      return `<h2>Pulses</h2><p>Set the two pulses, then send them. They pause when they are on top of each other.</p>${slide('h1', 'Blue height', U.h1, -1.5, 1.5, 0.5)}${slide('h2', 'Orange height', U.h2, -1.5, 1.5, 0.5)}${slide('w1', 'Blue half-width', U.w1, 1, 3, 0.5)}${slide('w2', 'Orange half-width', U.w2, 1, 3, 0.5)}${row(btn('data-play="1"', U.run ? 'Pause' : U.t >= 7 ? 'Send again' : U.t > 0 ? 'Carry on' : 'Send the pulses'), btn('data-reset="1"', 'Reset', true))}${slide('t', 'Time', +U.t.toFixed(1), 0, 7, 0.1, ' s')}<div class="fb info" id="uSay">${uSay()}</div>${uGoals.html('you did all three', 'Superposition is just adding, point by point.')}`;
    },
    input(el) { U[el.id] = +el.value; U.run = false; if (el.id !== 't') { U.t = 0; label(el.id, el.value); } uPut(); uGoals.check(); },
    click(d) { if (d.play) { if (U.t >= 7) U.t = 0; U.run = !U.run; } if (d.reset) { U.t = 0; U.run = false; } if (d.again) { uGoals.reset(); U.t = 0; } },
  };

  // ---- 2. two sources --------------------------------------------------------------------------
  const R = { sep: 2, lambda: 1, x: 5, y: 0, opp: false, got: {} };
  const info = () => { const [a, b] = paths(R), d = Math.abs(a - b), n = d / R.lambda, size = M.combined(a, b, R.lambda, R.opp) / 2; return { a, b, d, n, size }; };
  const rGoals = B.goals([
    ['max', 'Put the listener at a <b>loud</b> spot that is <b>not</b> on the middle line.', () => !R.opp && Math.abs(R.y) > 0.3 && info().size > 0.97, 'The paths differ by a whole number of wavelengths, so crest meets crest.'],
    ['min', 'Find a <b>quiet</b> spot.', () => !R.opp && info().size < 0.12, 'The paths differ by half a wavelength (or 1½, 2½…), so crest meets trough.'],
    ['flip', 'Make the <b>middle line quiet</b>.', () => R.opp && Math.abs(R.y) < 0.05, 'Reversing one speaker puts them out of step, so maxima and minima swap.'],
  ], R.got);
  const rSay = () => { const i = info(); return `Path from speaker 1: ${i.a.toFixed(2)} m. From speaker 2: ${i.b.toFixed(2)} m.<br>Difference ${i.d.toFixed(2)} m = <b>${i.n.toFixed(2)} wavelengths</b>.<br>${i.size > 0.9 ? '<b>Loud</b>: constructive.' : i.size < 0.2 ? '<b>Quiet</b>: destructive.' : 'In between.'}`; };
  const sources = {
    draw() { field(R, 0, G.on('paths')); head('two speakers playing the same note'); },
    side() {
      return `<h2>Loud and quiet</h2><p>Both speakers play one note. <b>Click the picture</b> to move the listener (white), or use the sliders.</p>${slide('x', 'Distance in front', R.x, 1, 10, 0.1, ' m')}${slide('y', 'Sideways', R.y, -3, 3, 0.05, ' m')}${slide('lambda', 'Wavelength', R.lambda, 0.4, 2, 0.1, ' m')}${slide('sep', 'Speaker spacing', R.sep, 0.5, 4, 0.1, ' m')}<h3>Speakers</h3>${chips('opp', R.opp ? 1 : 0, [[0, 'In step'], [1, 'One reversed']])}<div class="fb info" id="rSay">${rSay()}</div>${rGoals.html('you did all three', 'Path difference decides whether a spot is loud or quiet.')}`;
    },
    input(el) { R[el.id] = +el.value; label(el.id, el.value + ' m'); say('rSay', rSay()); rGoals.check(); },
    press(x, y) { R.x = f(Math.max(1, Math.min(10, (x - 110) / 80)), 2); R.y = f(Math.max(-3, Math.min(3, (y - 320) / 80)), 2); if (Math.abs(R.y) < 0.12) R.y = 0; rGoals.check(); },
    click(d) { if (d.opp !== undefined) { R.opp = d.opp === '1'; rGoals.check(); } if (d.again) rGoals.reset(); },
  };

  // ---- 3. standing waves -----------------------------------------------------------------------
  const S = { f: 8, T: 36, mu: 0.01, L: 2, clock: 0, got: {}, found: [], hear: false };
  const v = () => M.speed(S.T, S.mu);
  const res = () => M.response(S.f, v(), S.L);
  const hit = n => res().n === n && res().size > 0.93;
  const sGoals = B.goals([
    ['n1', 'Find the frequency that makes <b>1 loop</b>.', () => hit(1), 'The fundamental: the string is half a wavelength long.'],
    ['n2', 'Make <b>2 loops</b>.', () => hit(2), 'Twice the fundamental frequency.'],
    ['n3', 'Make <b>3 loops</b>.', () => hit(3), 'Three times the fundamental. See the pattern?'],
    ['tight', 'Change the <b>tension</b>, then find 1 loop again.', () => S.T !== 36 && hit(1), 'A tighter string carries waves faster, so its natural frequencies rise. That is how a guitar is tuned.'],
  ], S.got);
  const record = () => { const r = res(); if (r.size > 0.93 && !S.found.some(x => x[0] === r.n && x[2] === S.T && x[3] === S.L)) S.found.push([r.n, f(S.f, 1), S.T, S.L]); };
  const sSay = () => { const r = res(); return r.size > 0.93 ? `<b>Resonance!</b> ${r.n} loop${r.n > 1 ? 's' : ''}. λ = 2L/n = ${f(2 * S.L / r.n)} m, so v = fλ = ${f(S.f * 2 * S.L / r.n, 0)} m/s.` : r.size > 0.2 ? 'Close to a natural frequency. Adjust a little.' : 'The string just jiggles. This is not one of its natural frequencies.'; };
  const table = () => (S.found.length ? `<table class="t"><tr><th>Loops</th><th>f (Hz)</th><th>Tension (N)</th><th>Length (m)</th></tr>${S.found.slice(-6).map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}</table>` : '');
  const standing = {
    draw(dt) { S.clock += dt; stringAt(S, S.clock, { nodes: G.on('nodes'), curve: G.on('curve') }); head('change the driver frequency until the string resonates'); },
    side() {
      return `<h2>Standing waves</h2><p>A vibrator shakes one end. Turn on <b>Resonance curve</b> and <b>Nodes and antinodes</b> under the picture when you want them.</p>${slide('f', 'Driver frequency', S.f, 1, 60, 0.5, ' Hz')}${row(btn('data-nudge="-0.5"', '− 0.5 Hz', true), btn('data-nudge="0.5"', '+ 0.5 Hz', true))}${slide('T', 'Tension', S.T, 16, 100, 4, ' N')}${slide('L', 'String length', S.L, 1, 3, 0.5, ' m')}<div class="fb info" id="sSay">${sSay()}</div>${table()}${sGoals.html('you did all four', 'Each string has its own set of natural frequencies: f = nv/2L.')}`;
    },
    input(el) { S[el.id] = +el.value; label(el.id, el.value + (el.id === 'f' ? ' Hz' : el.id === 'T' ? ' N' : ' m')); record(); say('sSay', sSay()); sGoals.check(); },
    click(d) { if (d.nudge) { S.f = Math.max(1, Math.min(60, S.f + +d.nudge)); record(); sGoals.check(); } if (d.again) { sGoals.reset(); S.found = []; } },
  };

  // ---- 4. beats --------------------------------------------------------------------------------
  const Q = { f1: 24, f2: 27, mystery: null, got: {} };
  const qGoals = B.goals([
    ['two', 'Make <b>2 beats every second</b>.', () => M.beat(Q.f1, Q.f2) === 2, 'The two frequencies differ by 2 Hz.'],
    ['five', 'Make <b>5 beats every second</b>.', () => M.beat(Q.f1, Q.f2) === 5, 'More difference, faster beats.'],
    ['tune', '<b>Tune to the mystery note</b>: press the button below, then change tone 2 until the beats stop.', () => Q.mystery !== null && Q.f2 === Q.mystery && Q.f1 === Q.mystery, 'No beats means the frequencies match. This is how instruments are tuned by ear.'],
  ], Q.got);
  const qSay = () => { const d = M.beat(Q.f1, Q.f2); if (Q.mystery !== null) return d ? 'Listen or look: are the beats getting slower or faster as you tune?' : `No beats: you are in tune. The mystery note was ${Q.f1} Hz.`;
    return d ? `Beat frequency = |${Q.f1} − ${Q.f2}| = <b>${d} Hz</b>.` : 'No beats: the two frequencies are the same.'; };
  const beats = {
    draw() {
      beatsAt(Object.assign({ hide: Q.mystery !== null }, Q), 0, G.on('parts'));
      // the sound is the same pair shifted up to a pitch you can hear; the difference, and so the beat, is unchanged
      Tone.hold([[440 + (Q.f1 - 25), 1], [440 + (Q.f2 - 25), 1]]);
      head('two notes, nearly the same');
    },
    side() {
      return `<h2>Beats</h2><p>The graphs use low frequencies so you can see each wave. The sound plays the same pair around 440 Hz, with the same difference.</p>${row(btn('data-sound="1"', Tone.isOn() ? 'Sound off' : 'Hear it', !Tone.isOn()))}${Q.mystery !== null ? '<div class="fb info">Tone 1 is now the mystery note. Change tone 2 only.</div>' : slide('f1', 'Tone 1', Q.f1, 20, 30, 1, ' Hz')}${slide('f2', 'Tone 2', Q.f2, 20, 30, 1, ' Hz')}<div class="fb info" id="qSay">${qSay()}</div>${row(btn('data-mystery="1"', 'New mystery note', true))}${qGoals.html('you did all three', 'Beat frequency is the difference between the two frequencies.')}`;
    },
    input(el) { Q[el.id] = +el.value; label(el.id, el.value + ' Hz'); say('qSay', qSay()); qGoals.check(); },
    click(d) {
      if (d.sound) Tone.set(!Tone.isOn());
      if (d.mystery) { let m; do { m = 20 + Math.floor(Math.random() * 11); } while (m === Q.f2); Q.mystery = Q.f1 = m; }
      if (d.again) { qGoals.reset(); Q.mystery = null; }
    },
  };

  // ---- 5. what happens? ------------------------------------------------------------------------
  const clockLoop = t => t % 7;
  const cases = [
    { title: 'Silence from noise', story: 'Headphones hear a steady hum and add a second wave of their own.', ask: 'What should they add to cancel it?',
      options: [['The same wave, the other way up', 'Yes. Every crest meets a trough of the same size.', true], ['The same wave again', 'That is in step with the hum, so it gets louder.'], ['A much louder wave', 'What is left over would be louder than the hum.']],
      draw: (g, st) => pulsesAt(st.ok ? { h1: 1, h2: -1, w1: 2, w2: 2 } : { h1: 1, h2: 0, w1: 2, w2: 2 }, st.ok ? clockLoop(st.t) : 1.5, true) },
    { title: 'Half a wavelength more', story: 'You stand where the path from one speaker is exactly half a wavelength longer than from the other. They are in step.', ask: 'What do you hear?',
      options: [['Quiet', 'Yes. A crest from one arrives with a trough from the other.', true], ['Loud', 'That needs a whole number of wavelengths.'], ['A higher note', 'Superposition changes the size, not the frequency.']],
      draw: () => field({ sep: 2, lambda: 1, x: 4, y: 1.04, opp: false }, 0, true) },
    { title: 'Double the frequency', story: 'A string shows one loop at 20 Hz. The tension stays the same and the driver is turned up to 40 Hz.', ask: 'What appears?',
      options: [['Two loops', 'Yes. Same speed, twice the frequency, half the wavelength.', true], ['One loop, twice as big', 'The shape has to fit a different wavelength.'], ['Four loops', 'Loops go up in step with the frequency: twice the frequency, twice the loops.']],
      draw: (g, st) => stringAt({ f: st.ok ? 40 : 20, T: 64, mu: 0.01, L: 2 }, st.t, { nodes: st.ok }) },
    { title: 'The swaying bridge', story: 'Walkers\' footsteps push a footbridge sideways about once a second. That happens to match one of its natural frequencies.', ask: 'What happens?',
      options: [['The sway builds up and up', 'Yes. Resonance: each push arrives at the right moment to add to the last. London\'s Millennium Bridge did this on opening day in 2000.', true], ['Nothing, people are light', 'Small pushes add up when their timing is right.'], ['The pushes cancel', 'Pushes in time with the swing add to it.']],
      draw: (g, st) => stringAt({ f: 15, T: 36, mu: 0.01, L: 2 }, st.t, {}) },
    { title: 'Out of tune', story: 'A guitarist plays with a tuning fork and hears 4 beats each second. Tightening the string a little makes it 6.', ask: 'What should they do?',
      options: [['Loosen the string', 'Yes. Tightening raised the pitch and the gap grew, so the string is already too high.', true], ['Keep tightening', 'The beats got faster, so they are moving away from the fork.'], ['Nothing, beats are normal', 'No beats is what in tune sounds like.']],
      draw: (g, st) => beatsAt({ f1: 25, f2: st.ok ? 25 : 29 }, 0, false) },
  ];
  const predict = P.cases({ title: 'What happens?', word: 'Case', list: cases, next: ['Next: calculate', 'solve'], done: ['you worked through five cases', 'Add the waves point by point and the rest follows.'] });

  // ---- 6. calculate ----------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, draw) => Object.assign(o, { draw });
  const str = (n, L, show) => (g, st) => stringAt({ f: n * 10, T: 4 * L * L, mu: 0.01, L }, g.clock, { nodes: show || st.solved });
  const make = [
    r => { const [L, n] = pick(r, [[1.2, 3], [2, 4], [1.5, 2], [2.4, 3]]); return q({ title: 'Count the loops', story: `A ${L} m string shows ${n} loops.`, ask: 'What is the wavelength?', answer: 2 * L / n, unit: 'm', tol: 0.01, tip: 'Each loop is half a wavelength.', work: `One loop = ${L} ÷ ${n} = ${f(L / n)} m, so λ = ${f(2 * L / n)} m.` }, str(n, L)); },
    r => { const [L, v2] = pick(r, [[0.65, 286], [1.2, 240], [0.8, 320], [0.5, 200]]); return q({ title: 'The fundamental', story: `A string ${L} m long carries waves at ${v2} m/s.`, ask: 'What is its lowest natural frequency?', answer: v2 / (2 * L), unit: 'Hz', tol: 0.6, tip: 'One loop means λ = 2L. Then f = v/λ.', work: `λ = 2 × ${L} = ${f(2 * L)} m, f = ${v2} ÷ ${f(2 * L)} = ${f(v2 / (2 * L), 1)} Hz.` }, str(1, 2)); },
    r => { const [f1, n] = pick(r, [[110, 3], [220, 2], [85, 4], [147, 3]]); return q({ title: 'Harmonics', story: `A string's fundamental is ${f1} Hz.`, ask: `What is its ${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} harmonic?`, answer: n * f1, unit: 'Hz', tol: 0.5, tip: 'The nth harmonic is n times the fundamental.', work: `${n} × ${f1} = ${n * f1} Hz.` }, str(n, 2)); },
    r => { const [fr, a, b] = pick(r, [[340, 4, 6.5], [170, 6, 9], [680, 3, 4.25], [340, 5, 8]]), lam = 340 / fr; return q({ title: 'Path difference', story: `Two speakers in step play ${fr} Hz. Sound travels at 340 m/s. You are ${a} m from one and ${b} m from the other.`, ask: 'How many wavelengths is the path difference?', answer: (b - a) / lam, unit: 'wavelengths', tol: 0.01, tip: 'Find λ = v/f first, then divide the path difference by it.', work: `λ = 340 ÷ ${fr} = ${f(lam)} m. Difference ${f(b - a)} m ÷ ${f(lam)} = ${f((b - a) / lam)}. ${Number.isInteger(f((b - a) / lam)) ? 'A whole number, so loud.' : 'Ends in a half, so quiet.'}` }, () => field({ sep: 2, lambda: 1, x: 4, y: 0.6, opp: false }, 0, true)); },
    r => { const [a, b] = pick(r, [[440, 436], [256, 262], [512, 509], [330, 337]]); return q({ title: 'Beats', story: `Notes of ${a} Hz and ${b} Hz sound together.`, ask: 'How many beats are heard each second?', answer: Math.abs(a - b), unit: 'Hz', tip: 'Take the difference.', work: `|${a} − ${b}| = ${Math.abs(a - b)} beats per second.` }, () => beatsAt({ f1: 24, f2: 24 + Math.min(6, Math.abs(a - b)) }, 0, false)); },
    r => { const [a, d] = pick(r, [[440, 3], [256, 5], [392, 4]]); return q({ title: 'Two answers', story: `A string gives ${d} beats per second with a ${a} Hz fork. You know the string is <b>flat</b> (lower than the fork).`, ask: 'What is the string\'s frequency?', answer: a - d, unit: 'Hz', tip: 'The difference is the beat frequency, and flat means lower.', work: `${a} − ${d} = ${a - d} Hz.` }, () => beatsAt({ f1: 25, f2: 25 - d }, 0, false)); },
    r => { const [L, n, fr] = pick(r, [[1.5, 3, 60], [2, 4, 50], [0.9, 2, 120], [1.2, 3, 90]]); return q({ title: 'Speed from a standing wave', story: `A ${L} m string shows ${n} loops when driven at ${fr} Hz.`, ask: 'How fast do waves travel on it?', answer: fr * 2 * L / n, unit: 'm/s', tol: 0.5, tip: 'λ = 2L/n, then v = fλ.', work: `λ = ${f(2 * L / n)} m, v = ${fr} × ${f(2 * L / n)} = ${f(fr * 2 * L / n, 1)} m/s.` }, str(n, L)); },
  ];
  const worked = [
    { t: '1. Picture the loops', p: '<p>A 1.2 m string shows 3 loops at 300 Hz. How fast are the waves?</p><p>Each loop is <b>half</b> a wavelength.</p>', fig: () => { stringAt({ f: 30, T: 16, mu: 0.01, L: 2 }, 0, { nodes: true }); head('three loops'); } },
    { t: '2. Find the wavelength', p: '<p>One loop = 1.2 ÷ 3 = 0.40 m.</p><p><code>λ = 2 × 0.40 = 0.80 m</code></p>', fig: () => { stringAt({ f: 30, T: 16, mu: 0.01, L: 2 }, 0, { nodes: true }); head('each loop is half a wavelength'); } },
    { t: '3. Use v = fλ', p: '<p><code>v = 300 × 0.80 = 240 m/s</code></p>', fig: () => { stringAt({ f: 30, T: 16, mu: 0.01, L: 2 }, 0, { nodes: true }); head('240 m/s'); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make, next: ['Back to standing waves', 'standing'], done: ['you solved all seven', 'Loops, path differences and beats all come from adding waves.'] }), worked);

  G.start({ modes: { start: Les.tab(steps, ['Now send some pulses', 'data-mode="pulses"']), pulses, sources, standing, beats, predict, solve } });
})();
