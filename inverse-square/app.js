// Inverse Square Lab: the page.
(function () {
  'use strict';
  const M = window.WaveMeterModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { f, slide, label, say, graph, Tone } = B;
  const GOLD = '#ffd166', A = '#4fb3ff', C = '#ffb454', SUM = '#7dffb0', DIM = '#9fb4c6', PANEL = '#16283a';
  const head = t => text(t, 500, 30, 24, GOLD, 'center', 800);
  const range = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // ---- light meter ------------------------------------------------------------------------------
  const read = s => (s.kind === 'torch' ? M.beam(s.power, s.r) : M.intensity(s.power, s.r)) + (s.room ? 0.4 : 0);
  function bench(s, o) {
    const c = G.ctx, X = r => 90 + r * 140, y = 190;
    box(16, 56, 968, o.graph ? 300 : 540, 10, s.room ? '#2b3a4c' : PANEL);
    // the light
    c.save(); c.globalAlpha = Math.min(0.35, 0.08 + s.power / 500); c.fillStyle = '#ffe9a8'; c.beginPath();
    const spread = s.kind === 'torch' ? r => 25 + r * 14 : r => r * 36;
    c.moveTo(90, y - (s.kind === 'torch' ? 25 : 0)); c.lineTo(X(6), y - spread(6) / 2.0); c.lineTo(X(6), y + spread(6) / 2.0); c.lineTo(90, y + (s.kind === 'torch' ? 25 : 0)); c.fill(); c.restore();
    if (o.squares && s.kind === 'bulb') {
      [1, 2, 3].forEach(n => {
        const x = X(n), side = 30 * n;
        line([[90, y], [x, y - side / 2]], '#c9b469', 1, [4, 5]); line([[90, y], [x, y + side / 2]], '#c9b469', 1, [4, 5]);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const cx = x - side / 2 + i * 30, cy = y - side / 2 + j * 30;
          c.fillStyle = `rgba(255,233,168,${0.65 / (n * n)})`; c.fillRect(cx, cy, 30, 30);
          c.strokeStyle = '#ffe9a8'; c.lineWidth = 2; c.strokeRect(cx, cy, 30, 30);
        }
        text(`${n} m: ${n * n} square${n > 1 ? 's' : ''}`, x, y + side / 2 + 18, 14, '#ffe9a8', 'center', 700);
      });
    }
    if (s.kind === 'bulb') { dot(90, y, 17, '#fff3bf'); box(80, y + 14, 20, 18, 3, '#8ba0b4'); } else { box(44, y - 26, 50, 52, 8, '#8ba0b4'); box(90, y - 30, 8, 60, 2, '#fff3bf'); }
    box(X(s.r) - 6, y - 40, 22, 80, 5, SUM); line([[X(s.r) + 5, y + 40], [X(s.r) + 5, 298]], DIM, 3);
    line([[90, 310], [X(6), 310]], DIM, 2);
    for (let r = 0; r <= 6; r++) { line([[X(r), 304], [X(r), 316]], DIM, 2); text(`${r} m`, X(r), 332, 14, DIM); }
    box(706, 70, 262, 70, 8, '#0b1726'); text('light meter', 837, 86, 14, DIM); text(`${read(s).toFixed(2)} W/m²`, 837, 115, 30, SUM, 'center', 800);
    if (o.graph) {
      const lin = s.axis === 'inv', pts = s.data.map(d => [lin ? 1 / (d.r * d.r) : d.r, d.I]), ymax = Math.max(2, ...s.data.map(d => d.I)) * 1.15;
      graph({ x: 16, y: 366, w: 968, h: 262, title: lin ? 'your readings: intensity against 1/r²' : 'your readings: intensity against distance', xmin: 0, xmax: lin ? 1.1 : 6, ymin: 0, ymax, xlabel: lin ? '1/r²  (1/m²)' : 'distance r (m)',
        series: [{ pts, colour: GOLD, dots: true }] });
    }
  }
  const E = { r: 1, power: 100, kind: 'bulb', room: false, axis: 'r', data: [], got: {} };
  const bulbOnly = () => E.data.filter(d => d.kind === 'bulb' && !d.room);
  const mGoals = B.goals([
    ['quarter', 'Record a reading, then one at <b>twice the distance</b> (same lamp, dark room).', () => bulbOnly().some(a => bulbOnly().some(b => Math.abs(b.r - 2 * a.r) < 0.01 && b.power === a.power)), 'Twice as far gives a quarter of the intensity, because the light covers four times the area.'],
    ['line', 'Take <b>5 readings</b> and make them fall on a <b>straight line</b>.', () => E.axis === 'inv' && E.data.length >= 5 && bulbOnly().length === E.data.length && new Set(E.data.map(d => d.power)).size === 1, 'A straight line through the origin on a 1/r² axis shows I ∝ 1/r².'],
    ['torch', 'Show that a <b>torch beam</b> does not follow the rule: record 2 torch readings.', () => E.data.filter(d => d.kind === 'torch').length >= 2, 'A reflector stops the light spreading equally, so use a bare bulb in the practical.'],
  ], E.got);
  const mSay = () => `At ${E.r} m the meter reads <b>${read(E).toFixed(2)} W/m²</b>.${E.room ? ' Some of that is room light: in a practical, measure it with the lamp off and subtract it.' : ''}`;
  const table = () => (E.data.length ? `<table class="t"><tr><th>r (m)</th><th>1/r²</th><th>I (W/m²)</th><th>Lamp</th></tr>${E.data.slice(-8).map(d => `<tr><td>${d.r}</td><td>${f(1 / (d.r * d.r))}</td><td>${d.I.toFixed(2)}</td><td>${d.kind}${d.room ? ', room light' : ''}</td></tr>`).join('')}</table>` : '<p class="small muted">No readings yet.</p>');
  const meter = {
    draw() { bench(E, { squares: G.on('squares'), graph: G.on('graph') }); head('slide the meter, then record the reading'); },
    side() {
      return `<h2>Light meter</h2><p>Move the meter, record readings, then graph them.</p>${slide('r', 'Distance', E.r, 1, 6, 0.5, ' m')}${slide('power', 'Lamp power (as light)', E.power, 40, 160, 20, ' W')}<h3>Lamp</h3>${chips('kind', E.kind, [['bulb', 'Bare bulb'], ['torch', 'Torch']])}<h3>Room</h3>${chips('room', E.room ? 1 : 0, [[0, 'Dark'], [1, 'Lights on']])}<div class="fb info" id="mSay">${mSay()}</div>${row(btn('data-record="1"', 'Record reading'), btn('data-clear="1"', 'Clear', true))}<h3>Graph across</h3>${chips('axis', E.axis, [['r', 'distance r'], ['inv', '1/r²']])}${table()}${mGoals.html('you did all three', 'A point source spreads over a sphere, so intensity falls as 1/r².')}`;
    },
    input(el) { E[el.id] = +el.value; label(el.id, el.value + (el.id === 'r' ? ' m' : ' W')); say('mSay', mSay()); },
    click(d) {
      if (d.kind) E.kind = d.kind; if (d.room !== undefined) E.room = d.room === '1'; if (d.axis) E.axis = d.axis;
      if (d.record && !E.data.some(x => x.r === E.r && x.power === E.power && x.kind === E.kind && x.room === E.room)) E.data.push({ r: E.r, I: read(E), power: E.power, kind: E.kind, room: E.room });
      if (d.clear) E.data = [];
      if (d.again) { mGoals.reset(); E.data = []; }
      mGoals.check();
    },
  };

  // ---- moving source ----------------------------------------------------------------------------
  const D = { v: 100, vo: 0, f0: 600, kind: 'sound', beta: 0, clock: 0, hear: 'ahead', got: {} };
  // wavefronts in slow motion: the wave covers 150 px each second, and one crest leaves every half second
  function fronts(v, t) {
    const c = G.ctx, cp = 150, vp = v / M.C * cp, cycle = 8, t0 = t % cycle, x = tt => 500 - vp * cycle / 2 + vp * tt;
    box(16, 56, 968, 430, 10, PANEL);
    c.save(); c.beginPath(); c.rect(16, 56, 968, 430); c.clip();
    for (let k = -14; k * 0.5 <= t0; k++) { const tt = k * 0.5, R = cp * (t0 - tt); if (R > 700) continue; c.strokeStyle = `rgba(125,200,255,${Math.max(0.12, 0.8 - R / 800)})`; c.lineWidth = 3; c.beginPath(); c.arc(x(tt), 270, R, 0, 7); c.stroke(); }
    c.restore();
    box(x(t0) - 28, 254, 56, 32, 7, C); text('source', x(t0), 270, 13, '#0d1b2a', 'center', 800);
    if (v) { line([[x(t0) + 34, 270], [x(t0) + 34 + v / 3, 270]], GOLD, 4); }
  }
  const heard = () => ({ ahead: M.doppler(D.f0, D.v, D.vo), behind: M.doppler(D.f0, -D.v, D.vo) });
  function ears(vo) {
    const h = heard();
    [[60, 'behind', h.behind], [940, 'ahead', h.ahead]].forEach(([x, name, hz]) => {
      dot(x, 270, 20, '#fff'); text(name, x, 310, 15, DIM, 'center', 700);
      if (vo) { const d = (name === 'ahead' ? -1 : 1) * Math.sign(vo); line([[x, 236], [x + d * 40, 236]], SUM, 4); dot(x + d * 40, 236, 6, SUM); }
      box(x - (name === 'ahead' ? 130 : 30), 500, 160, 80, 8, '#0b1726'); text(`${Math.round(hz)} Hz`, x + (name === 'ahead' ? -50 : 50), 540, 28, name === 'ahead' ? A : '#ff7f8c', 'center', 800);
    });
    text(`the source makes ${D.f0} Hz`, 500, 540, 20, '#fff', 'center', 700);
  }
  const nm = w => Math.max(380, Math.min(750, w));
  const hue = w => (w < 440 ? '#8a5cff' : w < 490 ? '#3f8cff' : w < 510 ? '#2fd4d4' : w < 580 ? '#5fdc5f' : w < 600 ? '#ffd83d' : w < 645 ? '#ff9a3d' : '#ff5252');
  function lines(beta) {
    box(16, 56, 968, 540, 10, PANEL);
    const X = w => 60 + (w - 380) * 880 / 370;
    [['in the laboratory (at rest)', 0, 160], [beta > 0 ? 'from a galaxy moving away: redshift' : beta < 0 ? 'from a star coming closer: blueshift' : 'from a star that is not moving towards or away', beta, 360]].forEach(([name, b, y]) => {
      text(name, 500, y - 22, 20, '#fff', 'center', 700);
      for (let w = 380; w < 750; w += 5) box(X(w), y, 13, 90, 0, hue(w) + '66');
      [410, 434, 486, 656].forEach(w => { const s = w * (1 + b); if (s >= 380 && s <= 750) box(X(nm(s)) - 3, y, 6, 90, 1, '#05080d'); });
      text('violet', 90, y + 110, 15, DIM); text('red', 920, y + 110, 15, DIM);
    });
    text('the dark lines are made by hydrogen: their pattern shifts together', 500, 540, 18, DIM, 'center', 700);
  }
  const dGoals = B.goals([
    ['amb', 'Set the source to about <b>30 m/s</b>, a fast ambulance.', () => D.kind === 'sound' && D.v === 30 && !D.vo, 'Even at ambulance speed the pitch changes by about 9 per cent: easy to hear.'],
    ['obs', 'Keep the source <b>still</b> and move the <b>listeners</b>.', () => D.kind === 'sound' && D.v === 0 && D.vo !== 0, 'Moving towards a source, you meet crests more often. The waves themselves are not bunched.'],
    ['red', 'In <b>light</b> mode, make a <b>redshift</b>.', () => D.kind === 'light' && D.beta > 0, 'Moving away stretches the waves towards the red end. Almost all distant galaxies show this.'],
  ], D.got);
  const dSay = () => (D.kind === 'light' ? `Speed along the line of sight: <b>${Math.abs(D.beta * 300000).toFixed(0)} km/s</b> ${D.beta > 0 ? 'away from' : D.beta < 0 ? 'towards' : ''} us. The 656 nm red line arrives at <b>${(656 * (1 + D.beta)).toFixed(1)} nm</b>.` : `Ahead: <b>${Math.round(heard().ahead)} Hz</b>. Behind: <b>${Math.round(heard().behind)} Hz</b>. Real frequency ${D.f0} Hz.`);
  const doppler = {
    draw(dt) {
      D.clock += dt;
      if (D.kind === 'light') { lines(D.beta); head('the same effect with light'); return; }
      fronts(D.v, D.clock); ears(D.vo); head('crests bunch in front and stretch out behind');
      Tone.hold([[heard()[D.hear], 0.8]]);
    },
    side() {
      const light = D.kind === 'light';
      return `<h2>Moving source</h2>${chips('kind', D.kind, [['sound', 'Sound'], ['light', 'Light']])}${light ? slide('beta', 'Speed (away is positive)', D.beta, -0.1, 0.1, 0.01, '', `${(D.beta * 300000).toFixed(0)} km/s`) : slide('v', 'Source speed (towards the listener ahead)', D.v, 0, 170, 5, ' m/s') + slide('vo', 'Listeners\' speed (towards the source)', D.vo, -40, 40, 5, ' m/s') + '<h3>Listen to</h3>' + chips('hear', D.hear, [['ahead', 'Ahead'], ['behind', 'Behind']]) + row(btn('data-sound="1"', Tone.isOn() ? 'Sound off' : 'Sound on', !Tone.isOn()))}<div class="fb info" id="dSay">${dSay()}</div>${light ? '<p class="small muted">The shift is the fraction v/c of the wavelength, a good estimate at speeds well below light. The speeds here are exaggerated so that you can see it.</p>' : '<p class="small"><code>f′ = f (v_wave + v_observer) / (v_wave − v_source)</code><br>Towards is positive, away is negative.</p>'}${dGoals.html('you did all three', 'Closer together means higher frequency: higher pitch or bluer light.')}`;
    },
    input(el) { D[el.id] = +el.value; label(el.id, el.id === 'beta' ? `${(D.beta * 300000).toFixed(0)} km/s` : el.value + ' m/s'); say('dSay', dSay()); dGoals.check(); },
    click(d) { if (d.kind) D.kind = d.kind; if (d.hear) D.hear = d.hear; if (d.sound) Tone.set(!Tone.isOn()); if (d.again) dGoals.reset(); dGoals.check(); },
  };

  // ---- drive past -------------------------------------------------------------------------------
  const W = { v: 30, h: 15, t: -5, run: false, heard: false, guess: null };
  const at = t => M.passBy(t, W.v, W.h, 600);
  const I = t => Math.pow(W.h / at(t).r, 2);
  function road(t, graphs) {
    const X = x => 500 + x * 2.5, p = at(t);
    box(16, 56, 968, 200, 10, PANEL); box(20, 100, 960, 46, 4, '#34475c');
    const cx = W.v * t;
    if (Math.abs(X(cx) - 500) < 450) { box(X(cx) - 30, 104, 60, 26, 7, C); dot(X(cx) - 18, 132, 8, '#dbe7f2'); dot(X(cx) + 18, 132, 8, '#dbe7f2'); }
    const ly = 146 + W.h * 2.2; dot(500, ly, 13, '#fff'); text('listener', 560, ly, 14, DIM);
    line([[500, ly], [Math.max(20, Math.min(980, X(p.x))), 123]], '#ffffff55', 2, [5, 5]);
    text(`t = ${t.toFixed(1)} s`, 60, 76, 16, '#fff', 'left', 700); text(`heard: ${Math.round(p.f)} Hz`, 940, 76, 22, SUM, 'right', 800);
    if (graphs) {
      const ts = range(200, -5, 5).filter(x => x <= t);
      graph({ x: 16, y: 266, w: 968, h: 180, title: 'pitch heard (Hz)', xmin: -5, xmax: 5, ymin: 400, ymax: 800, xlabel: 'time (s)', series: [{ pts: ts.map(x => [x, at(x).f]), colour: SUM }, { pts: [[-5, 600], [5, 600]], colour: DIM, width: 1, dash: [6, 6] }] });
      graph({ x: 16, y: 452, w: 968, h: 178, title: 'intensity (compared with the closest moment)', xmin: -5, xmax: 5, ymin: 0, ymax: 1.1, xlabel: 'time (s)', series: [{ pts: ts.map(x => [x, I(x)]), colour: GOLD }] });
    }
  }
  const GUESS = [['slide', 'Rises, then falls'], ['drop', 'Steady high, drops quickly, then steady low'], ['loud', 'Rises as it gets louder']];
  const wSay = () => (!W.heard && W.t <= -5 ? 'Predict first, then drive past.' : W.t >= 5 ? `The pitch was high while the car approached, slid down as it passed, and stayed low. It never rose. Loudness rose and fell as 1/r². ${W.guess === 'drop' ? 'You predicted it.' : 'Many people expect the pitch to rise as the car gets closer: that is the loudness rising.'}` : 'Watch the two graphs.');
  const passby = {
    draw(dt) {
      if (W.run) { W.t = Math.min(5, W.t + dt); Tone.hold([[at(W.t).f, 0.15 + 0.85 * I(W.t)]]); if (W.t >= 5) { W.run = false; W.heard = true; G.render(); } }
      road(W.t, G.on('graph')); head('a car with its horn on drives past');
    },
    side() {
      return `<h2>Drive past</h2><p>You stand beside the road. A car passes with a 600 Hz horn sounding.</p><h3>What will the pitch do?</h3>${chips('guess', W.guess, GUESS, { stack: true, off: W.run })}${slide('v', 'Car speed', W.v, 10, 60, 5, ' m/s')}${slide('h', 'Your distance from the road', W.h, 5, 40, 5, ' m')}${row(btn('data-go="1"', W.run ? 'Driving…' : 'Drive past', false, !W.guess || W.run), btn('data-sound="1"', Tone.isOn() ? 'Sound off' : 'Sound on', true))}<div class="fb info">${wSay()}</div>${W.t >= 5 ? G.finished('you watched pitch and loudness separately', 'Pitch follows the Doppler effect. Loudness follows the inverse square law.') : ''}`;
    },
    input(el) { W[el.id] = +el.value; W.t = -5; W.run = false; label(el.id, el.value + (el.id === 'v' ? ' m/s' : ' m')); },
    click(d) { if (d.guess) W.guess = d.guess; if (d.go && W.guess) { W.t = -5; W.run = true; } if (d.sound) Tone.set(!Tone.isOn()); if (d.again) Object.assign(W, { t: -5, run: false, heard: false, guess: null }); },
  };

  // ---- walkthrough ------------------------------------------------------------------------------
  const base = o => Object.assign({ r: 2, power: 100, kind: 'bulb', room: false, axis: 'r', data: [] }, o);
  const steps = [
    { t: 'Spreading out', p: '<p><b>Intensity</b> is the power landing on each square metre (W/m²).</p><p>Light from a small source spreads in all directions. Further away, the same light covers a bigger area.</p><p><b>Think of it like this:</b> spray paint. Step back and the same paint covers a bigger patch, more thinly.</p>', fig: () => { bench(base(), { squares: true }); head('the same light over a bigger area'); }, ask: ['At twice the distance, the light covers…', ['2 times the area', '4 times the area', 'the same area'], 1, 'Twice as wide and twice as tall.'] },
    { t: 'The inverse square law', p: '<p>Area grows with distance <b>squared</b>, so intensity falls with distance squared.</p><p><code>I ∝ 1/r²</code><br><code>I₁r₁² = I₂r₂²</code></p><p>Three times as far gives a ninth.</p>', fig: () => { bench(base({ r: 3 }), { squares: true }); head('3 m: nine squares'); }, ask: ['A lamp gives 36 W/m² at 1 m. At 3 m it gives…', ['12 W/m²', '4 W/m²', '9 W/m²'], 1, '36 ÷ 3² = 4.'] },
    { t: 'A moving source', p: '<p>Each crest spreads from where the source was when it let the crest go.</p><p>So crests <b>bunch up</b> in front (higher frequency) and <b>stretch out</b> behind (lower frequency). This is the <b>Doppler effect</b>.</p><p>The source\'s own frequency never changes.</p>', fig: (g, t) => { fronts(100, t); head('look at the spacing'); }, ask: ['In front of an approaching siren you hear…', ['a higher pitch', 'a lower pitch', 'the same pitch'], 0, 'More crests reach you each second.'] },
    { t: 'Light does it too', p: '<p>Light from a source moving away is shifted to longer wavelengths: <b>redshift</b>. Moving closer: <b>blueshift</b>.</p><p>Astronomers measure speeds of stars and galaxies this way.</p>', fig: () => { lines(0.06); head('the pattern of lines moves'); }, ask: ['A star\'s lines are all shifted towards blue. The star is…', ['moving towards us', 'moving away', 'hotter'], 0, 'Shorter wavelengths mean the source is approaching.'] },
  ];

  // ---- predict ----------------------------------------------------------------------------------
  const cases = [
    { title: 'Three times as far', story: 'You move a meter from 1 m to 3 m from a bare bulb.', ask: 'The reading becomes…',
      options: [['one ninth', 'Yes. 3² = 9.', true], ['one third', 'That would be 1/r. Area grows with the square.'], ['one sixth', 'Square the 3, do not double it.']], draw: (g, st) => bench(base({ r: st.ok ? 3 : 1 }), { squares: true }) },
    { title: 'Half as bright', story: 'At 2 m a lamp gives a certain reading. You want half of that.', ask: 'Where should the meter go?',
      options: [['About 2.8 m', 'Yes. r² must double, so r is multiplied by √2.', true], ['4 m', 'That gives a quarter.'], ['3 m', 'That gives 4/9, a bit less than half.']], draw: (g, st) => bench(base({ r: st.ok ? 2.83 : 2 }), {}) },
    { title: 'Two planets', story: 'A spacecraft travels from Earth\'s distance from the Sun to 5 times as far, near Jupiter.', ask: 'Sunlight on its solar panels is…',
      options: [['1/25 as intense', 'Yes. This is why missions beyond Jupiter need huge panels or another power source.', true], ['1/5 as intense', 'Square the distance ratio.'], ['the same, space is empty', 'Nothing absorbs it, but it still spreads out.']], draw: (g) => bench(base({ r: 5, power: 160 }), {}) },
    { title: 'Behind the ambulance', story: 'An ambulance has passed and is driving away from you.', ask: 'Compared with the siren\'s real pitch you hear…',
      options: [['lower', 'Yes. The crests behind are stretched out.', true], ['higher', 'That is in front.'], ['the same', 'It is moving relative to you.']], draw: (g, st) => fronts(100, st.t + 3) },
    { title: 'Inside the ambulance', story: 'The paramedic in the front seat listens to the same siren.', ask: 'They hear…',
      options: [['the real pitch', 'Yes. There is no motion between them and the siren.', true], ['a higher pitch', 'They move with the source, so they never get closer to it.'], ['a lower pitch', 'The distance between them and the siren does not change.']], draw: (g, st) => fronts(100, st.t + 3) },
  ];
  const predict = P.cases({ title: 'What happens?', word: 'Case', list: cases, next: ['Next: calculate', 'solve'], done: ['you worked through five cases', 'Square the distance ratio for intensity, and think about which way things move for pitch.'] });

  // ---- calculate --------------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, draw) => Object.assign(o, { draw });
  const light = r2 => () => bench(base({ r: r2 }), { squares: false });
  const make = [
    r => { const [I1, k] = pick(r, [[80, 2], [90, 3], [64, 4], [100, 5]]); return q({ title: 'Further away', story: `The intensity is ${I1} W/m² at 1 m from a small source.`, ask: `What is it at ${k} m?`, answer: I1 / (k * k), unit: 'W/m²', tol: 0.05, tip: 'Divide by the distance ratio squared.', work: `${I1} ÷ ${k}² = ${f(I1 / (k * k))} W/m².` }, light(k)); },
    r => { const [I2, r2, r1] = pick(r, [[5, 4, 2], [3, 6, 2], [8, 3, 1], [2, 5, 1]]); return q({ title: 'Closer in', story: `A meter reads ${I2} W/m² at ${r2} m.`, ask: `What will it read at ${r1} m?`, answer: I2 * (r2 / r1) ** 2, unit: 'W/m²', tol: 0.05, tip: 'Closer means stronger. I₁r₁² = I₂r₂².', work: `${I2} × ${r2}² ÷ ${r1}² = ${f(I2 * (r2 / r1) ** 2)} W/m².` }, light(r1)); },
    r => { const [I1, I2] = pick(r, [[50, 2], [36, 4], [100, 4], [72, 8]]); return q({ title: 'Find the distance', story: `A source gives ${I1} W/m² at 1 m.`, ask: `How far away is it ${I2} W/m²?`, answer: Math.sqrt(I1 / I2), unit: 'm', tol: 0.05, tip: 'Find r² first, then take the square root.', work: `r² = ${I1} ÷ ${I2} = ${f(I1 / I2)}, so r = ${f(Math.sqrt(I1 / I2))} m.` }, light(Math.min(6, Math.sqrt(I1 / I2)))); },
    r => { const [hz, v] = pick(r, [[700, 30], [500, 20], [850, 25], [640, 40]]); return q({ title: 'Approaching', story: `A ${hz} Hz siren comes towards you at ${v} m/s. You stand still. Sound travels at 340 m/s.`, ask: 'What frequency do you hear?', answer: M.doppler(hz, v, 0), unit: 'Hz', tol: 1.5, tip: 'Source speed goes on the bottom, positive towards.', work: `${hz} × 340 ÷ (340 − ${v}) = ${f(M.doppler(hz, v, 0), 0)} Hz.` }, () => fronts(v * 3, 4)); },
    r => { const [hz, v] = pick(r, [[700, 30], [500, 20], [850, 25], [640, 40]]); return q({ title: 'Moving away', story: `A ${hz} Hz siren drives away from you at ${v} m/s.`, ask: 'What frequency do you hear?', answer: M.doppler(hz, -v, 0), unit: 'Hz', tol: 1.5, tip: 'Away is negative, so the bottom gets bigger.', work: `${hz} × 340 ÷ (340 + ${v}) = ${f(M.doppler(hz, -v, 0), 0)} Hz.` }, () => fronts(v * 3, 4)); },
    r => { const [hz, v] = pick(r, [[680, 17], [340, 20], [1020, 10], [510, 34]]); return q({ title: 'You move', story: `You cycle at ${v} m/s towards a still ${hz} Hz alarm.`, ask: 'What frequency do you hear?', answer: M.doppler(hz, 0, v), unit: 'Hz', tol: 1.5, tip: 'Observer speed goes on top, positive towards.', work: `${hz} × (340 + ${v}) ÷ 340 = ${f(M.doppler(hz, 0, v), 0)} Hz.` }, () => fronts(0, 4)); },
  ];
  const worked = [
    { t: '1. What changes?', p: '<p>A meter reads 45 W/m² at 2 m. What does it read at 6 m?</p><p>Further away, so expect <b>less</b>.</p>', fig: () => { bench(base({ r: 2 }), { squares: true }); head('at 2 m'); } },
    { t: '2. Compare the distances', p: '<p>6 ÷ 2 = 3 times as far.</p><p>Square it: 3² = 9.</p>', fig: () => { bench(base({ r: 6 }), {}); head('at 6 m'); } },
    { t: '3. Apply it', p: '<p><code>45 ÷ 9 = 5 W/m²</code></p><p>Or with the formula: <code>I₂ = 45 × 2² ÷ 6² = 5</code></p>', fig: () => { bench(base({ r: 6 }), {}); head('5 W/m²'); } },
    { t: '4. Doppler: predict, then signs', p: '<p>A 600 Hz horn approaches at 20 m/s. Approaching, so the answer is <b>above</b> 600.</p><p><code>600 × 340 ÷ (340 − 20) = 638 Hz</code></p>', fig: (g, t) => { fronts(60, t); head('higher in front'); } },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make, next: ['Back to the light meter', 'meter'], done: ['you solved all six', 'Check each answer: should it be bigger or smaller?'] }), worked);

  G.start({ modes: { start: Les.tab(steps, ['Now try the light meter', 'data-mode="meter"']), meter, doppler, passby, predict, solve } });
})();
