// Motion Graphs Lab: the page. Walkthrough, linked graphs, matching, graphs from data, calculations.
(function () {
  'use strict';
  const M = window.MotionModel, G = window.Stage, D = window.MotionDraw, P = window.Poe, Les = window.Lesson, { chips, fb, btn, row } = P, { COL, plot, track, stack } = D;
  const { text, line, box, dot } = G, f1 = v => +v.toFixed(1);
  const trail = (tr, upto) => { const out = []; for (let t = 0; t <= upto + 1e-9; t++) out.push(M.at(tr, t).x); return out; };
  // cart and graphs at time t
  function show(tr, t, o) {
    o = o || {}; const p = M.at(tr, Math.min(t, tr.T - 1e-6)), m = o.xm || D.nice(1.3 * Math.max(10, ...[0, 0.25, 0.5, 0.75, 1].map(k => Math.abs(M.at(tr, tr.T * k).x))));
    track({ y: 56, x: M.at(tr, t).x, v: p.v, lo: -m, hi: m, trail: trail(tr, t) });
    stack(tr, Object.assign({ upto: t, at: t }, o));
  }
  const head = t => text(t, 500, 30, 24, COL.GOLD, 'center', 800);

  // ---- walkthrough ----------------------------------------------------------------------------
  const demo = M.trip(0, 0, [[3, 2], [2, 0], [5, -2]]), loop = t => Math.min(demo.T, t % (demo.T + 2));
  const fig = (o, title) => (g, t) => { show(demo, loop(t), o); head(title); };
  const steps = [
    { t: 'Three graphs, one trip', p: '<p>A cart moves along a ruler. Each graph answers a different question, using the same time axis.</p><ul><li><b style="color:#1f6fa8">Displacement</b>: where is it, compared with the start?</li><li><b style="color:#1d7a4a">Velocity</b>: how fast, and which way?</li><li><b style="color:#b25419">Acceleration</b>: how quickly is the velocity changing?</li></ul><p>Positive means to the right. Negative means to the left.</p>', fig: fig({}, 'one trip, three graphs'), ask: ['The velocity is negative. What is the cart doing?', ['Slowing down', 'Moving to the left', 'Standing still'], 1, 'The sign of velocity is its direction. It says nothing about speeding up or slowing down.'] },
    { t: 'Gradient: go down the stack', p: '<p>The <b>gradient</b> (steepness) of one graph gives the <b>value</b> of the graph below.</p><p>Gradient of displacement = velocity.<br>Gradient of velocity = acceleration.</p><p>The gold line is the <b>tangent</b>: it just touches the curve at one instant.</p>', fig: fig({ gradient: true }, 'the gold tangent shows the gradient'), ask: ['At the top of the hump on the displacement graph, the tangent is flat. So the velocity there is…', ['Zero', 'At its biggest', 'Negative'], 0, 'A flat tangent has zero gradient. The cart stops for an instant as it turns around.'] },
    { t: 'Area: go up the stack', p: '<p>The <b>area</b> between a graph and zero gives the <b>change</b> in the graph above.</p><p>Area under velocity = change in displacement.<br>Area under acceleration = change in velocity.</p><p><b style="color:#1f6fa8">Blue</b> area counts forwards. <b style="color:#b0324a">Red</b> area, below zero, counts backwards.</p>', fig: fig({ area: true }, 'area adds up as time passes'), ask: ['A cart has 12 m of blue area and 12 m of red area under its velocity graph. Where is it?', ['24 m from the start', 'Back where it started', '12 m from the start'], 1, '12 forwards and 12 back gives zero displacement, although the distance travelled is 24 m.'] },
    { t: 'Speeding up or slowing down?', p: '<p>Compare the signs of velocity and acceleration.</p><ul><li><b>Same sign</b>: speeding up.</li><li><b>Opposite signs</b>: slowing down.</li></ul><p><b>Think of it like this:</b> acceleration is a wind. A tailwind speeds you up, and a headwind slows you down, whichever way you are heading.</p>', fig: fig({}, 'watch the signs'), ask: ['Velocity is −5 m/s and acceleration is −2 m/s². The cart is…', ['Slowing down', 'Speeding up, to the left'], 1, 'Both are negative, so the cart gets faster in the negative direction.'] },
  ];

  // ---- 1. linked graphs -----------------------------------------------------------------------
  const E = { x0: 0, u: 6, a: -2, t: 0, run: false, got: {} };
  const PRE = [['Steady', 0, 4, 0], ['From rest', 0, 0, 2], ['Braking', -20, 10, -2], ['There and back', 0, 8, -2], ['Backwards', 10, -4, 0]];
  const eTrip = () => M.trip(E.x0, E.u, [[8, E.a]]);
  const GOALS = [
    ['turn', 'Make the cart <b>turn around</b> and watch it pass the moment it turns.', () => E.a !== 0 && -E.u / E.a > 0.4 && -E.u / E.a < 7.6 && E.t > -E.u / E.a + 0.3, 'It turns where the velocity graph crosses zero, which is the top or bottom of the displacement curve.'],
    ['home', 'Get a <b>displacement of zero</b> after 8 s, from a cart that moved.', () => E.t >= 8 && E.u !== 0 && Math.abs(M.travel(eTrip(), 8).displacement) < 1e-6, 'The blue and red areas under the velocity graph are equal.'],
    ['neg', 'Show a cart <b>speeding up</b> while its acceleration is <b>negative</b>.', () => E.a < 0 && E.t > 0.5 && M.at(eTrip(), E.t).v < -1, 'Velocity and acceleration are both negative, so it gets faster to the left.'],
  ];
  const readout = () => {
    const tr = eTrip(), p = M.at(tr, E.t), tv = M.travel(tr, E.t), speed = Math.abs(p.v) < 0.05 ? (E.a ? 'stopped for an instant' : 'standing still') : !E.a ? 'steady speed' : p.v * E.a > 0 ? 'speeding up' : 'slowing down';
    return `<b>t = ${E.t.toFixed(1)} s</b>: ${speed}${Math.abs(p.v) >= 0.05 ? ` to the ${p.v > 0 ? 'right' : 'left'}` : ''}.<br>Position ${f1(p.x)} m, velocity ${f1(p.v)} m/s, acceleration ${f1(p.a)} m/s².<br>Displacement so far <b>${f1(tv.displacement)} m</b>, distance travelled <b>${f1(tv.distance)} m</b>.`;
  };
  const put = () => { const el = document.getElementById('eSay'); if (el) el.innerHTML = readout(); const s = document.getElementById('t'); if (s && document.activeElement !== s) s.value = E.t; const v = document.getElementById('tv'); if (v) v.textContent = `${E.t.toFixed(1)} s`; };
  const check = () => { let news = false; GOALS.forEach(([k, , met]) => { if (!E.got[k] && met()) { E.got[k] = true; news = true; } }); return news; };
  const slide = (id, label, v, min, max, step, unit) => `<label class="slide">${label}: <b id="${id}v">${v}${unit}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const explore = {
    draw(dt) {
      if (E.run) { E.t = Math.min(8, E.t + dt); put(); if (E.t >= 8) { E.run = false; check(); G.render(); } else if (check()) G.render(); }
      const tr = eTrip(); show(tr, E.t, { gradient: G.on('gradient'), area: G.on('area') }); head('drag the time slider, or press play');
    },
    side() {
      return `<h2>Linked graphs</h2><p>Set up the cart, then play. Turn on <b>Gradient</b> and <b>Area</b> under the picture.</p><h3>Try one</h3>${chips('pre', '', PRE.map((p, i) => [i, p[0]]))}${slide('x0', 'Starting position', E.x0, -20, 20, 2, ' m')}${slide('u', 'Starting velocity', E.u, -10, 10, 1, ' m/s')}${slide('a', 'Acceleration', E.a, -4, 4, 0.5, ' m/s²')}${row(btn('data-play="1"', E.run ? 'Pause' : E.t >= 8 ? 'Play again' : 'Play'))}${slide('t', 'Time', +E.t.toFixed(1), 0, 8, 0.1, ' s')}<div class="fb info" id="eSay">${readout()}</div><h3>Can you do these?</h3>${GOALS.map(([k, t, , why]) => `<div class="goal ${E.got[k] ? 'done' : ''}">${E.got[k] ? '✓ ' : ''}${t}${E.got[k] ? `<br><span class="small">${why}</span>` : ''}</div>`).join('')}${GOALS.every(x => E.got[x[0]]) ? G.finished('you did all three', 'Gradient takes you down the stack, and area takes you back up.') : ''}`;
    },
    input(el) { E[el.id] = +el.value; const l = document.getElementById(el.id + 'v'); if (el.id !== 't') { E.t = 0; E.run = false; if (l) l.textContent = `${el.value}${el.id === 'x0' ? ' m' : el.id === 'u' ? ' m/s' : ' m/s²'}`; } else E.run = false; put(); check(); },
    click(d) {
      if (d.pre !== undefined) { const [, x0, u, a] = PRE[+d.pre]; Object.assign(E, { x0, u, a, t: 0, run: false }); }
      if (d.play) { if (E.t >= 8) E.t = 0; E.run = !E.run; }
      if (d.again) { E.got = {}; Object.assign(E, { x0: 0, u: 6, a: -2, t: 0, run: false }); }
    },
  };

  // ---- 2. which graph? -------------------------------------------------------------------------
  // Each case shows one graph on top and three lettered choices underneath.
  function choose(top, options) {
    return (g, st) => {
      if (top.fn) plot(Object.assign({ x: 16, y: 58, w: 968, h: 252, T: 8 }, top)); else { box(16, 58, 968, 252, 10, COL.PANEL); top.story.forEach((s, i) => text(s, 500, 150 + i * 36, 24, '#fff', 'center', 700)); }
      options.forEach(([letter, o], i) => { const hit = st.pick === letter; plot(Object.assign({ x: 16 + i * 326, y: 330, w: 316, h: 296, T: 8 }, o, { title: `${letter}: ${o.title}` })); if (hit) { const c = G.ctx; c.strokeStyle = st.ok ? '#7dffb0' : '#ff7f8c'; c.lineWidth = 5; c.beginPath(); c.roundRect(16 + i * 326, 330, 316, 296, 10); c.stroke(); } });
    };
  }
  const gx = fn => ({ title: 'displacement (m)', colour: COL.x, lo: -16, hi: 16, step: 8, fn });
  const gv = fn => ({ title: 'velocity (m/s)', colour: COL.v, lo: -8, hi: 8, step: 4, fn });
  const ga = fn => ({ title: 'acceleration (m/s²)', colour: COL.a, lo: -4, hi: 4, step: 2, fn });
  const pw = (x0, u, parts, k) => { const tr = M.trip(x0, u, parts); return t => M.at(tr, t)[k]; };
  const abc = (a, b, c) => [['A', a], ['B', b], ['C', c]];
  const opt = (right, fbA, fbB, fbC) => ['A', 'B', 'C'].map((l, i) => [`Graph ${l}`, [fbA, fbB, fbC][i], l === right, l]);
  const cases = [
    { title: 'Out, wait, back', story: 'A cart rolls away at a steady speed, waits, then comes back to where it started.', ask: 'Which velocity graph matches this displacement graph?', fixed: true,
      options: opt('B', 'This velocity never goes negative, so the cart could never come back.', 'Yes. Positive while going out, zero while waiting, negative while coming back.', 'These velocities are always changing. Straight lines on the displacement graph mean steady velocity.'),
      draw: choose(gx(t => (t < 3 ? 4 * t : t < 5 ? 12 : 12 - 4 * (t - 5))), abc(gv(t => (t < 3 ? 4 : t < 5 ? 0 : 4)), gv(t => (t < 3 ? 4 : t < 5 ? 0 : -4)), gv(t => (t < 4 ? 8 - 2 * t : 2 * t - 8)))) },
    { title: 'A curve that steepens', story: 'The displacement curve starts flat and gets steeper.', ask: 'Which velocity graph matches?', fixed: true,
      options: opt('A', 'Yes. The gradient starts at zero and grows evenly, so the velocity is a straight line rising from zero.', 'A flat velocity line would give a straight displacement line.', 'This velocity falls, so the curve would get flatter.'),
      draw: choose(gx(t => 0.25 * t * t), abc(gv(t => 0.5 * t), gv(() => 2), gv(t => 4 - 0.5 * t))) },
    { title: 'Through zero', story: 'The velocity starts positive, falls steadily through zero, and becomes negative.', ask: 'Which displacement graph matches?', fixed: true,
      options: opt('C', 'A straight line means a steady velocity, but this velocity is changing.', 'This one turns at the bottom: it goes backwards first. The velocity graph starts positive.', 'Yes. It climbs while velocity is positive, is flat where velocity is zero, then comes down.'),
      draw: choose(gv(t => 8 - 2 * t), abc(gx(t => 16 - 4 * t), gx(t => -8 * t + t * t), gx(t => 8 * t - t * t))) },
    { title: 'Three parts', story: 'Speed up, hold, then brake to a stop.', ask: 'Which acceleration graph matches this velocity graph?', fixed: true,
      options: opt('A', 'Yes. Positive while the velocity rises, zero while it is flat, negative while it falls.', 'This has the same shape as the velocity graph. Acceleration is its gradient, not a copy.', 'Braking needs a negative acceleration here.'),
      draw: choose(gv(t => (t < 2 ? 3 * t : t < 5 ? 6 : 6 - 2 * (t - 5))), abc(ga(t => (t < 2 ? 3 : t < 5 ? 0 : -2)), ga(t => (t < 2 ? 1.5 * t : t < 5 ? 3 : 3 - (t - 5))), ga(t => (t < 2 ? 3 : t < 5 ? 0 : 2)))) },
    { title: 'Thrown upwards', story: 'A ball is thrown straight up and caught again. Up is positive.', ask: 'Which shows its velocity?', fixed: true,
      options: opt('B', 'This drops to zero and bounces back up, as if speed were velocity. Coming down is negative.', 'Yes. One straight line: positive going up, zero at the top, negative coming down. The acceleration never changes.', 'At the top the ball stops only for an instant. It does not wait there.'),
      draw: choose({ story: ['up is positive', 'gravity acts all the time, even at the top'] }, abc(gv(t => Math.abs(8 - 2 * t)), gv(t => 8 - 2 * t), gv(t => (t < 3 ? 6 - 2 * t : t < 5 ? 0 : -2 * (t - 5))))) },
    { title: 'Which was the trip?', story: 'A cart starts at +12 m and rolls towards the start at a steady speed, passing it and carrying on.', ask: 'Which displacement graph matches?', fixed: true,
      options: opt('B', 'This starts at zero. The cart starts 12 m away.', 'Yes. A straight line from +12 m, down through zero and on into negative displacement.', 'This stops at zero and turns back. Crossing zero only means passing the start point.'),
      draw: choose({ story: ['starts at +12 m', 'rolls at a steady speed towards the start, and keeps going'] }, abc(gx(t => -3 * t), gx(t => 12 - 3 * t), gx(t => Math.abs(12 - 3 * t)))) },
  ];
  const match = P.cases({ title: 'Which graph?', word: 'Graph', list: cases, next: ['Next: graphs from data', 'data'], done: ['you matched six sets of motion graphs', 'Read the gradient and the sign, not the shape on its own.'] });

  // ---- 3. graphs from data ---------------------------------------------------------------------
  const SETS = [
    { name: 'A trolley on a gentle ramp', tr: M.trip(0, 1, [[5, 2]]), xm: [0, 32, 4], vm: [0, 12, 2], am: [0, 4, 1] },
    { name: 'A cyclist braking', tr: M.trip(0, 11, [[5, -2]]), xm: [0, 32, 4], vm: [0, 12, 2], am: [-4, 0, 1] },
    { name: 'A ball rolled up a slope', tr: M.trip(0, 5, [[6, -2]]), xm: [-8, 8, 2], vm: [-8, 8, 2], am: [-4, 0, 1] },
  ];
  const Q = { set: 0, stage: 0, i: 0, msg: '', kind: 'info' };
  const data = () => M.table(SETS[Q.set].tr, 1);
  const STAGES = [
    { key: 'x', name: 'displacement (m)', range: 'xm', ask: d => `At <b>t = ${Q.i} s</b> the position is <b>${d.x[Q.i]} m</b>. Click the graph to plot it.`, time: i => i, how: 'Plot each reading straight from the table.' },
    { key: 'v', name: 'velocity (m/s)', range: 'vm', ask: d => `From <b>${Q.i} s to ${Q.i + 1} s</b> the position changes from <b>${d.x[Q.i]} m</b> to <b>${d.x[Q.i + 1]} m</b>. Work out the velocity, then plot it halfway, at <b>${Q.i + 0.5} s</b>.`, time: i => i + 0.5, how: 'Velocity = change in position ÷ time taken.' },
    { key: 'a', name: 'acceleration (m/s²)', range: 'am', ask: d => `The velocity changes from <b>${d.v[Q.i]} m/s</b> to <b>${d.v[Q.i + 1]} m/s</b> in 1 s. Plot the acceleration at <b>${Q.i + 1} s</b>.`, time: i => i + 1, how: 'Acceleration = change in velocity ÷ time taken.' },
  ];
  let frame = null;
  const over = () => Q.stage >= STAGES.length;
  function place(v) {
    const s = STAGES[Q.stage], d = data(), want = d[s.key][Q.i];
    if (Math.abs(v - want) > 1e-6) { Q.kind = 'bad'; Q.msg = `You chose ${v}. ${s.how} Try again.`; return; }
    Q.kind = 'good'; Q.msg = `Plotted ${want}.`; Q.i++;
    if (Q.i >= d[s.key].length) { Q.stage++; Q.i = 0; Q.msg = Q.stage < 3 ? `That graph is finished. Now build the ${STAGES[Q.stage].key === 'v' ? 'velocity' : 'acceleration'} graph from it.` : ''; }
  }
  const dataMode = {
    draw() {
      const d = data(), set = SETS[Q.set], s = STAGES[Math.min(Q.stage, 2)];
      head(set.name);
      // the table of readings
      box(16, 52, 968, 78, 10, COL.PANEL); text('time (s)', 80, 74, 16, COL.PALE, 'center', 700); text('position (m)', 80, 108, 16, COL.x, 'center', 700);
      d.x.forEach((x, i) => { const px = 200 + i * 116; if (!over() && (i === Q.i || (Q.stage === 1 && i === Q.i + 1))) box(px - 40, 58, 80, 66, 8, 'rgba(255,209,102,.22)'); text(String(i), px, 74, 18, '#fff', 'center', 700); text(String(x), px, 108, 20, COL.x, 'center', 800); });
      if (over()) { stack(set.tr, { y: 138, h: 165 }); return; }
      const [lo, hi, step] = set[s.range], dots = d[s.key].slice(0, Q.i).map((v, i) => [s.time(i), v, COL[s.key]]);
      frame = plot({ x: 16, y: 140, w: 968, h: 486, title: s.name, colour: COL[s.key], T: set.tr.T, lo, hi, step, dots });
      const t = s.time(Q.i); line([[frame.X(t), frame.t], [frame.X(t), frame.b]], 'rgba(255,209,102,.8)', 2, [6, 5]); text(`plot at ${t} s`, frame.X(t), frame.t - 12, 15, COL.GOLD, 'center', 800);
    },
    press(x, y) {
      if (over() || !frame || y < frame.t - 10 || y > frame.b + 10) return;
      const set = SETS[Q.set], [lo, hi, step] = set[STAGES[Q.stage].range];
      place(Math.round((lo + (hi - lo) * (frame.b - y) / (frame.b - frame.t)) / (step / 2)) * (step / 2));
    },
    side() {
      const d = data(), pick = `<h3>Data set</h3>${chips('set', Q.set, SETS.map((s, i) => [i, i + 1]))}`;
      if (over()) return `<h2>Graphs from data</h2>${pick}${G.finished('you built all three graphs from a table', `The acceleration is the same all the way, ${d.a[0]} m/s², so the velocity graph is a straight line and the displacement graph is a smooth curve.`)}${Q.set < SETS.length - 1 ? row(btn('data-nextset="1"', 'Next data set')) : row(btn('data-mode="solve"', 'Next: calculate'))}`;
      const s = STAGES[Q.stage];
      return `<h2>Graphs from data</h2>${pick}<p class="small muted">Graph ${Q.stage + 1} of 3, point ${Q.i + 1} of ${d[s.key].length}</p><p>${s.ask(d)}</p>${Q.msg ? fb(Q.kind, Q.msg) : ''}<p class="small">${s.how}</p><label class="slide">No mouse? Type the value: <input id="val" inputmode="decimal" style="width:6em;display:inline-block"></label>${row(btn('data-plot="1"', 'Plot it'))}<p class="small muted">Readings come every second. The velocity between two readings is an average, so it is plotted halfway between them.</p>`;
    },
    click(d) {
      if (d.set !== undefined) Object.assign(Q, { set: +d.set, stage: 0, i: 0, msg: '' });
      if (d.nextset) Object.assign(Q, { set: Q.set + 1, stage: 0, i: 0, msg: '' });
      if (d.again) Object.assign(Q, { stage: 0, i: 0, msg: '' });
      if (d.plot) { const el = document.getElementById('val'), v = parseFloat(el.value.replace('−', '-')); if (Number.isNaN(v)) { Q.kind = 'bad'; Q.msg = 'Type a number first.'; } else place(v); }
    },
  };

  // ---- 4. calculate ----------------------------------------------------------------------------
  const pick = (r, l) => l[Math.floor(r() * l.length)];
  // one big graph for a question; after the answer the area or tangent is drawn
  const big = (tr, k, o) => (g, st) => { const [name, lo, hi, step] = o.axis; plot(Object.assign({ x: 16, y: 70, w: 968, h: 540, title: name, colour: COL[k], T: tr.T, lo, hi, step, fn: t => M.at(tr, t)[k], area: o.area && (st.solved || st.hint) }, o.at !== undefined && (st.solved || st.hint) ? { at: o.at, tangent: M.at(tr, o.at)[k === 'x' ? 'v' : 'a'] } : {})); };
  const make = [
    r => { const v = pick(r, [2, 3, 4]), T = pick(r, [4, 5]); return { title: 'Gradient of displacement', story: `The graph shows a walker. Read it from <b>0 to ${T} s</b>.`, ask: 'What is the velocity?', answer: v, unit: 'm/s', tol: 0.05, tip: 'Velocity is the gradient: rise ÷ run.', work: `Rise ${v * T} m in ${T} s: <b>${v} m/s</b>.`, draw: big(M.trip(0, v, [[T, 0], [8 - T, 0]]), 'x', { axis: ['displacement (m)', 0, 32, 4], at: T / 2 }) }; },
    r => { const a = pick(r, [2, 3, 4]), u = pick(r, [2, 4]); return { title: 'Gradient of velocity', story: 'Use the velocity graph from 0 to 4 s.', ask: 'What is the acceleration?', answer: -a, unit: 'm/s²', tol: 0.05, tip: 'Gradient = change in velocity ÷ time. The line falls, so think about the sign.', work: `(${u * 2 - 4 * a} − ${u * 2}) ÷ 4 = <b>−${a} m/s²</b>.`, draw: big(M.trip(0, u * 2, [[4, -a]]), 'v', { axis: ['velocity (m/s)', -12, 8, 4], at: 2 }) }; },
    r => { const v = pick(r, [6, 8, 10]); return { title: 'Area under velocity', story: 'A scooter speeds up, then holds its velocity.', ask: 'What is its displacement in the 7 s?', answer: v * 2 + v * 3, unit: 'm', tol: 0.5, tip: 'Split the area into a triangle and a rectangle.', work: `Triangle ½ × 4 × ${v} = ${2 * v} m. Rectangle 3 × ${v} = ${3 * v} m. Total <b>${5 * v} m</b>.`, draw: big(M.trip(0, 0, [[4, v / 4], [3, 0]]), 'v', { axis: ['velocity (m/s)', 0, 12, 2], area: true }) }; },
    r => { const v = pick(r, [4, 6, 8]); return { title: 'Distance or displacement?', story: 'The velocity falls steadily, through zero, and ends negative.', ask: 'What DISTANCE is travelled in the 6 s?', answer: 2.5 * v, unit: 'm', tol: 0.5, tip: 'Find the area above zero and the area below zero. Distance adds them both as positive.', work: `Above: ½ × 4 × ${v} = ${2 * v} m. Below: ½ × 2 × ${v / 2} = ${v / 2} m. Distance = <b>${2.5 * v} m</b>. (Displacement would be ${1.5 * v} m.)`, draw: big(M.trip(0, v, [[6, -v / 4]]), 'v', { axis: ['velocity (m/s)', -8, 8, 2], area: true }) }; },
    r => { const a = pick(r, [0.5, 1]), t = pick(r, [3, 4]); return { title: 'Tangent to a curve', story: `The displacement curve is s = ${a} t². Draw a tangent at <b>${t} s</b>.`, ask: `What is the velocity at ${t} s?`, answer: 2 * a * t, unit: 'm/s', tol: 0.3, tip: 'Instantaneous velocity is the gradient of the tangent. For constant acceleration from rest, it is twice the average velocity so far.', work: `At ${t} s the position is ${a * t * t} m. The average velocity so far is ${f1(a * t)} m/s, and from rest the instant value is double: <b>${f1(2 * a * t)} m/s</b>.`, draw: big(M.trip(0, 0, [[8, 2 * a]]), 'x', { axis: ['displacement (m)', 0, 80, 10], at: t }) }; },
    r => { const a = pick(r, [1.5, 2, 3]), u = pick(r, [2, 4]), t = 4; return { title: 'From graph to equation', story: `A velocity graph starts at <b>${u} m/s</b> and rises with a gradient of <b>${a} m/s²</b>.`, ask: `What is the displacement after ${t} s?`, answer: u * t + a * t * t / 2, unit: 'm', tol: 0.5, tip: 'The area is a rectangle (ut) plus a triangle (½at²).', work: `s = ut + ½at² = ${u} × ${t} + ½ × ${a} × ${t}² = <b>${u * t + a * t * t / 2} m</b>.`, draw: big(M.trip(0, u, [[t, a]]), 'v', { axis: ['velocity (m/s)', 0, 16, 2], area: true }) }; },
    r => { const u = pick(r, [10, 12]), a = pick(r, [2, 4]); return { title: 'No time given', story: `A car at <b>${u} m/s</b> brakes at <b>${a} m/s²</b> until it stops.`, ask: 'How far does it travel while braking?', answer: u * u / (2 * a), unit: 'm', tol: 0.5, tip: 'Use v² = u² + 2as, with v = 0 and a negative.', work: `0 = ${u}² − 2 × ${a} × s, so s = <b>${u * u / (2 * a)} m</b>.`, draw: big(M.trip(0, u, [[u / a, -a]]), 'v', { axis: ['velocity (m/s)', 0, 12, 2], area: true }) }; },
  ];
  const example = [
    { t: 'The question', p: '<p>A velocity graph rises from <b>0 to 8 m/s</b> in <b>4 s</b>, then stays flat for 3 s. Find the acceleration and the displacement.</p><p>First read the axis: it is <b>velocity</b>, so gradient is acceleration and area is displacement.</p>', fig: () => { big(M.trip(0, 0, [[4, 2], [3, 0]]), 'v', { axis: ['velocity (m/s)', 0, 12, 2] })(G, {}); } },
    { t: 'Gradient', p: '<p>For the sloping part: rise 8, run 4.</p><p><b>a = 8 ÷ 4 = 2 m/s²</b></p>', fig: () => { big(M.trip(0, 0, [[4, 2], [3, 0]]), 'v', { axis: ['velocity (m/s)', 0, 12, 2], at: 2 })(G, { solved: true }); }, ask: ['What is the acceleration on the flat part?', ['8 m/s²', '0 m/s²'], 1, 'Flat means the velocity is not changing.'] },
    { t: 'Area', p: '<p>Triangle: ½ × 4 × 8 = 16 m.<br>Rectangle: 3 × 8 = 24 m.</p><p><b>Displacement = 40 m</b></p>', fig: () => { big(M.trip(0, 0, [[4, 2], [3, 0]]), 'v', { axis: ['velocity (m/s)', 0, 12, 2], area: true })(G, { solved: true }); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', next: null, done: ['you can get numbers out of motion graphs', 'The SUVAT equations are these same gradients and areas written as algebra.'], make }), example);

  G.start({ modes: { start: Les.tab(steps, ['Start activity 1', 'data-mode="explore"']), explore, match, data: dataMode, solve } });
})();
