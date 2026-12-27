// Wave Properties Lab: the page. Walkthrough, live graphs, reading graphs, spotting points, matching graphs.
(function () {
  'use strict';
  const M = window.WPModel, G = window.Stage, D = window.WaveDraw, L = window.WPLessons, P = window.Poe, { plot } = window.WPDraw;
  const { text, line, box, dot } = G;
  const { X, rope, slinky, bead, scale, span } = D;
  const RED = '#ff5d73', GREEN = '#7dffb0', TAU = 2 * Math.PI;

  // ---- 1. live graphs -----------------------------------------------------------------------
  const SPEEDS = { slow: 2, medium: 3, fast: 4 }, AMPS = { small: 0.2, medium: 0.4, big: 0.6 }, SLINKY = 0.2;
  const ex = {};
  const reset = () => Object.assign(ex, { kind: 'trans', f: 1, amp: 'medium', med: 'medium', x: 3, x2: 6, two: false, graph: 'both', run: true, pace: 0.5, phase: 0, goals: {} });
  reset();
  const speed = () => SPEEDS[ex.med];
  // displacement in metres of the particle at x, s seconds ago
  const disp = (x, s) => (ex.kind === 'trans' ? 1 : SLINKY) * AMPS[ex.amp] * Math.sin(ex.phase - TAU * ex.f * (s || 0) - TAU * x * ex.f / speed());
  const lambda = () => speed() / ex.f, period = () => 1 / ex.f;
  const inStep = () => { const n = Math.abs(ex.x2 - ex.x) / lambda(); return ex.two && n > 0.5 && Math.abs(n - Math.round(n)) * lambda() < 0.13; };
  const GOALS = [
    ['T', 'Make a wave with a period of <b>2 s</b>.', () => Math.abs(period() - 2) < 1e-6],
    ['L', 'Make a wave with a wavelength of <b>2 m</b>.', () => Math.abs(lambda() - 2) < 1e-6],
    ['step', 'Add the second bead and put it <b>exactly in step</b> with the first.', inStep],
  ];
  const checkGoals = () => GOALS.forEach(([k, , met]) => { if (met()) ex.goals[k] = true; });
  const explore = {
    draw(dt) {
      if (ex.run) ex.phase += dt * ex.pace * TAU * ex.f;
      const long = ex.kind === 'long', fn = x => disp(x), top = 110, amax = long ? 18 : 90;
      text(long ? 'longitudinal wave on a slinky →' : 'transverse wave on a rope →', X(0), 24, 20, '#ffd166', 'left', 800);
      if (G.on('numbers')) text(`f = ${ex.f} Hz   v = ${speed()} m/s`, X(10), 24, 18, '#cfe3ef', 'right', 700);
      if (long) slinky(top, fn, { mark: ex.x, r: 34 }); else { line([[X(0), top], [X(10), top]], 'rgba(255,255,255,.25)', 1.5, [7, 7]); rope(top, fn); bead(X(ex.x), top - fn(ex.x) * D.PX); }
      if (ex.two) { const px = long ? X(ex.x2 + fn(ex.x2)) : X(ex.x2), py = long ? top - 38 : top - fn(ex.x2) * D.PX; dot(px, py, 10, GREEN); }
      const yl = long ? 'displacement (cm)' : 'y (cm)', ymax = amax, ystep = long ? 6 : 30;
      const both = ex.graph === 'both';
      if (ex.graph !== 'yt') {
        const pts = [[ex.x, x => disp(x) * 100, RED]]; if (ex.two) pts.push([ex.x2, x => disp(x) * 100, GREEN]);
        const a = plot({ x: 16, y: 190, w: 968, h: both ? 212 : 320, left: X(0), right: X(10), xmax: 10, xstep: 1, ymax, ystep, title: 'displacement–distance: every particle, right now', xlabel: 'distance, x (m)', ylabel: yl, curves: [[x => disp(x) * 100, '#7fd6ff']], points: pts });
        if (G.on('labels') && lambda() <= 8) span(a.X(1), a.X(1 + lambda()), a.Y(-ymax) - 8, `λ = ${+lambda().toFixed(2)} m`);
      }
      if (ex.graph !== 'yx') {
        // 4 seconds of history, with "now" at the right-hand end
        const curve = x => t => disp(x, 4 - t) * 100;
        const curves = [[curve(ex.x), RED]], pts = [[4, curve(ex.x), RED]];
        if (ex.two) { curves.push([curve(ex.x2), GREEN, 2.5]); pts.push([4, curve(ex.x2), GREEN]); }
        const b = plot({ x: 16, y: both ? 418 : 250, w: 968, h: both ? 212 : 320, left: X(0), right: X(10), xmax: 4, xstep: 0.5, ymax, ystep, title: 'displacement–time: one bead, over the last 4 seconds', xlabel: 'time (s), now is on the right', ylabel: yl, curves, points: pts });
        if (G.on('labels')) span(b.X(0.5), b.X(0.5 + period()), b.Y(-ymax) - 8, `T = ${+period().toFixed(2)} s`);
      }
    },
    press(x, y) { if (y < 410) { const m = Math.round(Math.max(0, Math.min(10, (x - X(0)) / D.PX)) * 10) / 10; if (ex.two && Math.abs(m - ex.x2) < Math.abs(m - ex.x)) ex.x2 = m; else ex.x = m; checkGoals(); } },
    side() {
      const slide = (id, label, v, min, max, step) => `<label class="slide">${label}<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
      let h = `<h2>Two graphs, one wave</h2>${P.chips('kind', ex.kind, [['trans', 'Transverse'], ['long', 'Longitudinal']])}<h3>Graph</h3>${P.chips('graph', ex.graph, [['yx', 'Distance'], ['yt', 'Time'], ['both', 'Both']])}
        ${slide('f', `Frequency <b id="fv">${ex.f} Hz</b>`, ex.f, 0.5, 2, 0.25)}<h3>Amplitude</h3>${P.chips('amp', ex.amp, [['small', 'Small'], ['medium', 'Medium'], ['big', 'Big']])}<h3>Medium (sets the speed)</h3>${P.chips('med', ex.med, [['slow', '2 m/s'], ['medium', '3 m/s'], ['fast', '4 m/s']])}
        ${slide('x', `Red bead at <b id="xv">${ex.x} m</b> (or click the picture)`, ex.x, 0, 10, 0.1)}${ex.two ? slide('x2', `Green bead at <b id="x2v">${ex.x2} m</b>`, ex.x2, 0, 10, 0.1) : ''}
        ${P.row(P.btn('data-run="1"', ex.run ? 'Freeze' : 'Unfreeze'), P.btn('data-pace="1"', ex.pace < 0.6 ? 'Real speed' : 'Slow motion', true), P.btn('data-two="1"', ex.two ? 'Remove green bead' : 'Add second bead', true))}
        <h3>Try these</h3>${GOALS.map(([k, t]) => `<div class="goal${ex.goals[k] ? ' done' : ''}">${ex.goals[k] ? '✓ ' : ''}${t}</div>`).join('')}`;
      if (Object.keys(ex.goals).length === GOALS.length) h += G.finished('you can control both graphs', 'Frequency changes the period and the wavelength. The medium changes the speed, and so the wavelength. Particles a whole number of wavelengths apart move in step.') + P.row(P.btn('data-mode="read"', 'Next: read the graphs'));
      return h;
    },
    input(el) {
      const v = +el.value; if (!['f', 'x', 'x2'].includes(el.id)) return;
      ex[el.id] = v; const o = document.getElementById(el.id + 'v'); if (o) o.textContent = v + (el.id === 'f' ? ' Hz' : ' m'); checkGoals();
    },
    click(d) {
      if (d.kind) ex.kind = d.kind;
      if (d.graph) ex.graph = d.graph;
      if (d.amp) ex.amp = d.amp;
      if (d.med) ex.med = d.med;
      if (d.run) ex.run = !ex.run;
      if (d.pace) ex.pace = ex.pace < 0.6 ? 1 : 0.5;
      if (d.two) ex.two = !ex.two;
      if (d.again) reset(); else checkGoals();
    },
  };

  // ---- 2. read the graphs -------------------------------------------------------------------
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const nice = v => +v.toFixed(3);
  // q: { w, yx, yt, long }
  function graphs(q, solved) {
    const w = q.w, step = w.A > 10 ? 10 : Math.ceil(w.A / 2), ymax = w.A > 10 ? 50 : Math.ceil(w.A * 1.7), unit = q.long ? 'displacement (cm)' : 'y (cm)';
    const two = q.yx && q.yt;
    if (q.yx) { const a = plot({ x: 40, y: two ? 70 : 170, w: 920, h: two ? 265 : 340, xmax: 12, xstep: 1, ymax, ystep: step, title: q.long ? 'longitudinal wave: displacement–distance' : 'displacement–distance', xlabel: 'distance, x (m)', ylabel: unit, curves: [[x => M.y(w, x, 0), '#7fd6ff']] });
      if (solved) span(a.X(w.L * 0.75), a.X(w.L * 1.75), a.Y(-ymax) - 12, `λ = ${w.L} m`); }
    if (q.yt) { const b = plot({ x: 40, y: two ? 352 : 170, w: 920, h: two ? 265 : 340, xmax: 6 * q.tu, xstep: q.tu / 2, ymax, ystep: step, title: 'displacement–time, for the particle at x = 0', xlabel: 'time, t (s)', ylabel: unit, curves: [[t => M.y(w, 0, t), RED]] });
      if (solved) span(b.X(w.T * 0.25), b.X(w.T * 1.25), b.Y(-ymax) - 12, `T = ${w.T} s`); }
  }
  const make = (r, o) => { const w = { A: pick(r, o.A || [2, 3, 4, 5]), L: pick(r, o.L || [2, 3, 4, 6]), T: pick(r, o.T || [0.5, 1, 2, 4]) }; return { w, tu: w.T > 2 ? 4 : w.T > 0.5 ? 1 : 0.5, yx: o.yx, yt: o.yt, long: o.long }; };
  const question = (o, f) => r => { const q = make(r, o), w = q.w; return Object.assign(f(w), { draw: (g, s) => graphs(q, s.solved) }); };
  const questions = [
    question({ yx: true }, w => ({ title: 'Wavelength', story: 'A photo of a wave on a rope.', ask: 'What is the wavelength?', answer: w.L, unit: 'm', tol: 0.05, tip: 'Find two neighbouring crests and subtract their positions.', work: `Neighbouring crests are <b>${w.L} m</b> apart.` })),
    question({ yx: true }, w => ({ title: 'Amplitude', story: 'Another snapshot.', ask: 'What is the amplitude?', answer: w.A, unit: 'cm', tol: 0.05, tip: 'Measure from the middle line to a crest, not from trough to crest.', work: `Middle line to crest is <b>${w.A} cm</b> (trough to crest would be ${2 * w.A} cm).` })),
    question({ yt: true }, w => ({ title: 'Period', story: 'This graph follows one particle. Look at the bottom axis.', ask: 'What is the period?', answer: w.T, unit: 's', tol: w.T / 40, tip: 'Time from one crest to the next crest.', work: `The pattern repeats every <b>${w.T} s</b>.` })),
    question({ yt: true, T: [0.5, 2, 4] }, w => ({ title: 'Frequency', story: 'Another particle over time.', ask: 'What is the frequency?', answer: nice(1 / w.T), unit: 'Hz', tol: 0.01, tip: 'Read the period first, then use f = 1/T.', work: `T = ${w.T} s, so f = 1 ÷ ${w.T} = <b>${nice(1 / w.T)} Hz</b>.` })),
    question({ yx: true, yt: true }, w => ({ title: 'Speed from two graphs', story: 'Both graphs are of the same wave.', ask: 'How fast is the wave moving?', answer: nice(w.L / w.T), unit: 'm/s', tol: 0.03, tip: 'One graph gives λ, the other T. Then v = λ ÷ T.', work: `λ = ${w.L} m and T = ${w.T} s, so v = ${w.L} ÷ ${w.T} = <b>${nice(w.L / w.T)} m/s</b>.` })),
    question({ yx: true, long: true, A: [20, 30] }, w => ({ title: 'Compressions', story: 'This graph is of a <b>longitudinal</b> wave in a slinky.', ask: 'How far apart are two neighbouring compressions?', answer: w.L, unit: 'm', tol: 0.05, tip: 'Compressions happen once per wavelength. The graph repeats once per wavelength too.', work: `Neighbouring compressions are one wavelength apart: <b>${w.L} m</b>.` })),
    question({ yt: true, long: true, A: [20, 30], T: [0.5, 2, 4] }, w => ({ title: 'Put it together', story: `One coil of a slinky, over time. The wave travels at <b>${nice(w.L / w.T)} m/s</b>.`, ask: 'What is the wavelength?', answer: w.L, unit: 'm', tol: 0.05, tip: 'Read T from the graph. In one period the wave travels one wavelength: λ = v × T.', work: `T = ${w.T} s, so λ = v T = ${nice(w.L / w.T)} × ${w.T} = <b>${w.L} m</b>.` })),
  ];
  const read = window.Lesson.withHelp(P.numbers({ title: 'Read the graphs', make: questions, done: ['you can read both kinds of graph', 'The bottom axis tells you what you are allowed to read.'], next: ['Next: spot the point', 'spot'] }), L.example);

  // ---- 3. spot the point --------------------------------------------------------------------
  const W = { A: 4, L: 4, T: 2 };
  // points A to D on a snapshot: x = 1, 2, 3, 4 gives crest, falling zero, trough, rising zero when phase is pi
  const WS = { A: 4, L: 4, T: 2, p: Math.PI };
  const at = x => M.y(WS, x, 0);
  const snap = (t, long) => plot({ x: 40, y: long ? 250 : 170, w: 920, h: long ? 300 : 360, left: long ? X(0) : undefined, right: long ? X(10) : undefined, xmax: 10, xstep: 1, ymax: 7, ystep: 4, title: 'snapshot, wave moving right →', xlabel: 'distance, x (m)', ylabel: long ? 'displacement' : 'y (cm)', curves: [[x => M.y(WS, x, t), '#7fd6ff']], points: [1, 2, 3, 4].map((x, i) => [x + 4, s => M.y(WS, s, t), '#ffd166', 'ABCD'[i]]) });
  const coils = () => slinky(160, x => at(x) * 0.075, {});
  const opts = (right, why, wrong) => ['A', 'B', 'C', 'D'].map(k => [k, k === right ? why : wrong[k], k === right]);
  const spots = [
    { title: 'Find a compression', fixed: true, story: 'This snapshot is of a <b>longitudinal</b> wave. Positive means pushed to the right.', ask: 'Which point is at a compression?', options: opts('B', 'Yes. Just left of B the coils are pushed right, just right of B they are pushed left, so they crowd together there.', { A: 'A is pushed furthest forward. Look at what its neighbours are doing instead.', C: 'C is pushed furthest back.', D: 'At D the neighbours move apart. Which way is each side pushed?' }), draw(g, s) { if (s.ok) coils(); else text('answer to see the slinky', 500, 160, 18, '#9fb4c6'); snap(0, true); } },
    { title: 'Find a rarefaction', fixed: true, story: 'Same wave.', ask: 'Which point is at a rarefaction?', options: opts('D', 'Yes. The coils on the left are pushed left and on the right are pushed right, so they spread apart.', { A: 'A is the furthest forward, not the most spread out.', B: 'B is where they crowd in.', C: 'C is the furthest back, not the most spread out.' }), draw(g, s) { if (s.ok) coils(); else text('answer to see the slinky', 500, 160, 18, '#9fb4c6'); snap(0, true); } },
    { title: 'Momentarily still', fixed: true, story: 'This time it is a transverse wave.', ask: 'Which point is a <b>trough</b>, where the particle is momentarily still?', options: opts('C', 'Yes. At a crest or trough the particle stops for an instant before turning back.', { A: 'A is a crest. It is still, but it is not a trough.', B: 'B is passing through the middle, where it moves fastest.', D: 'D is passing through the middle, where it moves fastest.' }), draw() { snap(0); } },
    { title: 'Which way next?', fixed: true, story: 'The wave is moving <b>right</b>. Imagine the whole shape slid a little to the right.', ask: 'Which point is about to move <b>up</b>?', options: opts('B', 'Yes. The crest behind B (at A) is on its way, so B rises.', { A: 'A is at the top, so it cannot go higher.', C: 'C is at the bottom, momentarily still.', D: 'The trough behind D (at C) is coming, so D goes down.' }),
      draw(g, s) { const t = s.ok ? Math.min(0.25, s.t * 0.12) : 0; snap(t); } },
    { title: 'What can this graph tell you?', fixed: true, story: 'Look at the bottom axis of this snapshot.', ask: 'Which of these can you <b>not</b> read from it directly?', options: [['Amplitude', 'You can: middle line to crest.', false], ['Wavelength', 'You can: crest to crest.', false], ['Period', 'Right. There is no time axis on a snapshot.', true], ['Where the crests are', 'You can: that is what a photo shows.', false]], draw() { snap(0); } },
  ];
  const spot = P.cases({ title: 'Spot the point', word: 'Point', list: spots, done: ['you can find the places on a graph', 'Compressions and rarefactions sit where a displacement graph crosses zero.'], next: ['Next: match the graphs', 'match'] });

  // ---- 4. match the graphs ------------------------------------------------------------------
  // Each case: a snapshot and a marked particle P; which displacement-time graph is P's?
  function matchCase(title, w, xP, order, story) {
    const real = t => M.y(w, xP, t), half = t => M.y(Object.assign({}, w, { T: w.T * 2 }), xP, t), flip = t => M.y(w, xP, -t + 0);
    const inverted = t => -real(t);
    // a wrong graph must look different from the right one
    const differs = f => [0.1, 0.35, 0.6, 0.85].some(u => Math.abs(f(u * w.T) - real(u * w.T)) > 0.5);
    const wrong = [[half, 'That one has the wrong period. Work out T = λ ÷ v.'], differs(flip) ? [flip, 'That starts in the right place but heads the wrong way. Slide the snapshot right to see what P does next.'] : [inverted, 'Check where it starts. At t = 0 it must match P’s height on the snapshot.']];
    const all = [[real, 'Yes. It starts at P’s height, moves the right way and has T = λ ÷ v.', true]].concat(wrong.map(x => [x[0], x[1], false]));
    const shown = order.map(i => all[i]);
    return { title, fixed: true, story, ask: 'Which graph shows P from this moment on?', options: shown.map((o, i) => [`Graph ${'ABC'[i]}`, o[1], o[2]]),
      draw() {
        plot({ x: 40, y: 56, w: 920, h: 200, xmax: 10, xstep: 1, ymax: 7, ystep: 4, title: 'snapshot at t = 0, wave moving right →', xlabel: 'distance, x (m)', ylabel: 'y (cm)', curves: [[x => M.y(w, x, 0), '#7fd6ff']], points: [[xP, x => M.y(w, x, 0), RED, 'P']] });
        shown.forEach((o, i) => plot({ x: 20 + i * 325, y: 300, w: 310, h: 260, left: 62 + i * 325, right: 312 + i * 325, xmax: 4, xstep: 1, ymax: 5, ystep: 5, title: `Graph ${'ABC'[i]}`, xlabel: 't (s)', ylabel: 'y (cm)', curves: [[o[0], RED, 3]] }));
      } };
  }
  const match = P.cases({ title: 'Match the graphs', word: 'Wave', list: [
    matchCase('From photo to video', { A: 4, L: 4, T: 2 }, 4, [2, 0, 1], 'The wave travels at <b>2 m/s</b>.'),
    matchCase('Another particle', { A: 4, L: 4, T: 2 }, 2, [0, 2, 1], 'Same speed, <b>2 m/s</b>. P is somewhere else.'),
    matchCase('Starting at a crest', { A: 4, L: 4, T: 1, p: Math.PI / 2 }, 4, [1, 2, 0], 'This wave travels at <b>4 m/s</b>.'),
    matchCase('Faster wave', { A: 4, L: 6, T: 2 }, 3, [1, 0, 2], 'This wave travels at <b>3 m/s</b>.'),
  ], done: ['you can turn one graph into the other', 'Same amplitude, same particle, different question: where is everything, or when is this one where.'] });

  G.start({ modes: { start: window.Lesson.tab(L.intro, ['Try the live graphs', 'data-mode="explore"']), explore, read, spot, match } });
})();
