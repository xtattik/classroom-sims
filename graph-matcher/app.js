// Graph Matcher: the page. Walkthrough, two sets of driving levels, which graph?, graph questions and free drive.
(function () {
  'use strict';
  const M = window.GraphModel, G = window.Stage, D = window.Draw, S = window.Scene, P = window.Poe, { chips, fb, btn, row } = P, { withHelp, tab } = window.Lesson, { text, line, box, dot } = G;
  const { GOLD, BLUE, PALE, GREEN } = D, { trip, go, change } = M, $ = id => document.getElementById(id);
  const KIND = { d: 'distance–time', v: 'speed–time' }, level0 = Math.min(5, Math.max(1, +new URLSearchParams(location.search).get('level') || 1)) - 1;

  // ---- The pedal, under the picture ---------------------------------------------------------
  let driver = null, onScreen = false;          // the drive the pedal controls, or null
  function pedalWords(kind, p) {
    if (kind === 'd') return p === 0 ? 'Stopped' : `${p} m/s`;
    return p === 0 ? 'No pedal: steady' : p > 0 ? `Accelerate +${p}` : `Brake −${-p}`;
  }
  function dock(dr) {
    const el = $('dock'); if (driver !== dr) { driver = dr; el.hidden = !dr; }
    if (!dr) return;
    onScreen = true; const st = dr.st, inp = $('pedal'), lim = M.PEDAL[st.kind], put = (e, k, v) => { if (String(e[k]) !== String(v)) e[k] = v; };
    put(inp, 'min', lim.min); put(inp, 'max', lim.max); put(inp, 'value', st.pedal);
    put($('pedName'), 'textContent', st.kind === 'd' ? 'Pedal: sets the speed' : 'Pedals: brake or accelerate'); put($('pedOut'), 'textContent', pedalWords(st.kind, st.pedal));
    put($('goBtn'), 'textContent', st.phase === 'count' || st.phase === 'run' ? 'Stop' : st.phase === 'done' ? 'Drive again' : 'Drive');
    put($('pedDown'), 'ariaLabel', st.kind === 'd' ? 'Slower' : 'Brake more'); put($('pedUp'), 'ariaLabel', st.kind === 'd' ? 'Faster' : 'Accelerate more'); inp.setAttribute('aria-valuetext', pedalWords(st.kind, st.pedal));
  }
  const setPedal = p => { if (driver) { const l = M.PEDAL[driver.st.kind]; driver.st.pedal = Math.max(l.min, Math.min(l.max, p)); } };
  $('pedal').addEventListener('input', e => setPedal(+e.target.value));
  document.addEventListener('keydown', e => {
    if (!driver || e.target.matches('textarea, input:not([type=range]):not([type=checkbox])') || e.ctrlKey || e.metaKey || e.altKey) return;
    const live = driver.st.phase === 'run' || driver.st.phase === 'count' || e.target.id === 'pedal', by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (by && live) { setPedal(driver.st.pedal + by); e.preventDefault(); }
    else if (/^\d$/.test(e.key) && (driver.st.kind === 'd' || e.key === '0')) setPedal(+e.key);
  });

  // ---- One drive: count down, run, record ----------------------------------------------------
  function makeDrive(kind) {
    const st = { kind, pedal: 0, phase: 'ready', car: { t: 0, d: 0, v: 0 }, samples: [], count: 0, slow: false };
    const reset = () => Object.assign(st, { pedal: 0, phase: 'ready', car: { t: 0, d: 0, v: 0 }, samples: [], count: 0 });
    // Returns true on the frame the drive ends.
    function tick(dt, T) {
      if (st.phase === 'count') { st.count -= dt; if (st.count <= 0) { st.phase = 'run'; st.samples = [st.car]; } return false; }
      if (st.phase !== 'run') return false;
      st.car = M.step(st.car, st.kind, st.pedal, Math.min(dt * (st.slow ? 0.5 : 1), T - st.car.t)); st.samples.push(st.car);
      if (st.car.t >= T - 1e-6) { st.phase = 'done'; return true; }
      return false;
    }
    function press() { if (st.phase === 'count' || st.phase === 'run') reset(); else { const keep = st.phase === 'ready' ? st.pedal : 0; reset(); st.pedal = keep; st.phase = 'count'; st.count = 3; } }
    // o: { T, max, target, hidden }
    function draw(o) {
      const live = st.phase === 'run' || st.phase === 'done', tgt = o.target, g = tgt && G.on('ghost') ? M.at(tgt, st.car.t).d : undefined, k = st.kind, brake = k === 'v' ? st.pedal < 0 && st.car.v > 0 : st.pedal < st.car.v - 0.5;
      const way = { y: 10, d: st.car.d, v: st.car.v, ghost: g, brake: brake && st.phase === 'run' };
      if (k === 'd') D.road({ ...way, h: 196, max: o.max }); else D.follow({ ...way, h: 190 });
      const both = G.on('both') || o.both, seen = !o.hidden || st.phase === 'done', w = both ? 560 : 960, y = 214, h = 416;
      D.plot({ x: 20, y, w, h, kind: k, T: o.T, max: o.max, target: tgt, band: true, sections: !!(tgt && tgt.list), mine: live && seen ? st.samples : null });
      if (both) { const ok = k === 'd' ? 'v' : 'd', top = ok === 'v' ? 12 : D.niceMax(Math.max(tgt ? M.at(tgt, o.T).d : 40, live ? st.car.d : 0)); D.plot({ x: 592, y, w: 388, h, kind: ok, T: o.T, max: top, small: true, target: st.phase === 'done' && tgt ? tgt : null, mine: live && seen ? st.samples : null }); }
      if (o.hidden && live && !seen) text('Your line is hidden', 20 + w - 34, y + h - 74, 19, PALE, 'right', 700);
      if (G.on('labels')) { const lx = 20 + w - 22, ly = y + 20; if (tgt) { line([[lx - 218, ly], [lx - 180, ly]], GOLD, 5, [10, 6]); text('target', lx - 172, ly, 17, GOLD, 'left', 700); } line([[lx - 84, ly], [lx - 46, ly]], BLUE, 5); text('you', lx - 38, ly, 17, BLUE, 'left', 700); }
      if (st.phase === 'count') { box(440, 28, 120, 104, 20, 'rgba(8,14,22,.88)'); text(String(Math.max(1, Math.ceil(st.count))), 500, 84, 72, '#fff', 'center', 800); }
      if (st.phase === 'ready' && G.on('labels')) { box(310, 30, 380, 48, 12, 'rgba(8,14,22,.85)'); text('Set your pedal, then press Drive', 500, 55, 22, '#fff', 'center', 700); }
      dock(api);
    }
    const api = { st, reset, tick, press, draw };
    return api;
  }
  const speedChips = st => chips('slow', st.slow ? 1 : 0, [[0, 'Real time'], [1, 'Half speed']], { off: st.phase === 'run' || st.phase === 'count' });
  const starRow = n => `<span class="stars" aria-label="${n} of 3 stars">${'★'.repeat(n)}<span>${'★'.repeat(3 - n)}</span></span>`;

  // ---- 1 and 2. Match the graph --------------------------------------------------------------
  function levels(kind, words) {
    const dr = makeDrive(kind), st = dr.st, list = M.LEVELS[kind], x = { n: level0, best: [], pct: 0, rows: [], pick: null, hint: false, wrap: false, passed: false };
    const load = n => { x.n = n; x.pick = null; x.hint = false; x.wrap = false; x.passed = false; dr.reset(); };
    return {
      draw(dt) {
        const l = list[x.n];
        if (dr.tick(dt, l.trip.time)) { x.pct = M.score(st.samples, l.trip, kind); x.rows = M.review(st.samples, l.trip, kind); x.best[x.n] = Math.max(x.best[x.n] || 0, x.pct); x.passed = x.passed || x.pct >= M.PASS; G.render(); }
        dr.draw({ T: l.trip.time, max: l.max, target: l.trip, hidden: l.hidden });
      },
      side() {
        const l = list[x.n], off = st.phase === 'run' || st.phase === 'count';
        let h = `<h2>${words.title}</h2><div class="chips" role="group" aria-label="Level">${list.map((_, i) => `<button type="button" class="chip" data-level="${i}" aria-pressed="${i === x.n && !x.wrap}" ${off ? 'disabled' : ''}>${i + 1}${x.best[i] >= M.PASS ? ' ✓' : ''}</button>`).join('')}</div>`;
        if (x.wrap) {
          const all = list.every((_, i) => x.best[i] >= M.PASS);
          return h + `<table class="t"><tr><th>Level</th><th>Best match</th></tr>${list.map((q, i) => `<tr><td>${i + 1}. ${q.name}</td><td>${x.best[i] === undefined ? 'Not driven yet' : `${x.best[i]}% ${starRow(M.stars(x.best[i]))}`}</td></tr>`).join('')}</table>${all ? G.finished(words.done, words.idea) : fb('info', `${words.idea} Some levels are still to pass. Choose one above.`)}` + row(btn(`data-mode="${words.next[1]}"`, words.next[0]));
        }
        h += `<h3>Level ${x.n + 1}: ${l.name}</h3><p>${l.story}</p>`;
        if (off) return h + `<p><b>Look ahead.</b> Find where the next section starts, and get ready to move the pedal.</p><p class="small muted">Arrow keys move the pedal too.${kind === 'd' ? ' Number keys set a speed.' : ' Press 0 for no pedal.'}</p>`;
        if (st.phase !== 'done') h += `<p>${words.how}</p>${speedChips(st)}`;
        if (st.phase === 'done') {
          const slip = x.rows.find(r => !r.ok), good = x.pct >= M.PASS;
          h += fb(good ? 'good' : 'info', `${starRow(M.stars(x.pct))} You were inside the gold band for <b>${x.pct}%</b> of the trip. ${good ? (x.pct >= 85 ? 'Great driving.' : 'That passes.') : `You need ${M.PASS}% to pass.`}`);
          h += `<table class="t"><tr><th></th><th>The graph shows</th><th>You drove</th></tr>${x.rows.map(r => `<tr><td style="white-space:nowrap"><b>${r.name}</b>${r.ok ? ' ✓' : ''}</td><td>${r.want}</td><td>${r.did}</td></tr>`).join('')}</table>`;
          if (slip) h += `<p><b>Section ${slip.name}:</b> ${slip.tip}</p>`; // the first slip often causes the later ones
          if (!good) h += speedChips(st);
        }
        if (!x.passed) h += row(btn('data-hint="1"', x.hint ? 'Hide the hints' : 'Give me a hint', true)) + (x.hint ? `<ul class="small">${l.trip.list.map(s => `<li><b>${s.name}:</b> ${M.hint(s, kind)}</li>`).join('')}</ul>` : '');
        else {
          const [q, options, right, why] = l.ask, ok = x.pick === right; h += `<h3>Check: ${q}</h3>${chips('ans', x.pick, options.map((t, i) => [i, t]), { stack: true })}`;
          if (x.pick !== null) h += fb(ok ? 'good' : 'bad', ok ? why : 'Not quite. Look at the graph again, then choose another answer.');
          if (ok) h += row(btn('data-nextlevel="1"', x.n < list.length - 1 ? 'Next level' : 'See your results'));
        }
        return h;
      },
      click(d) {
        if (d.go) { dr.press(); x.pick = null; if (st.phase === 'count') x.wrap = false; }
        if (d.ped) setPedal(st.pedal + +d.ped);
        if (st.phase === 'run' || st.phase === 'count') return;
        if (d.level) load(+d.level); if (d.slow !== undefined) st.slow = d.slow === '1'; if (d.hint) x.hint = !x.hint; if (d.ans !== undefined) x.pick = +d.ans;
        if (d.nextlevel) { if (x.n < list.length - 1) load(x.n + 1); else x.wrap = true; }
        if (d.again) { x.best = []; load(0); }
      },
    };
  }

  // ---- Pictures for the walkthrough and worked examples ----------------------------------------
  // A car drives a trip while its graphs draw themselves, then it starts again.
  const demo = (tr, o) => (g, clock) => {
    const T = tr.time, t = Math.min(T, clock % (T + 2.5)), s = M.at(tr, t), max = o.max || 60, now = tr.list.find(q => t < q.t1);
    D.road({ y: 10, h: 196, max, d: s.d, v: s.v, brake: !!(now && now.a < 0) });
    const one = { T, target: tr, upto: t, at: t, sections: o.sections };
    if (o.kind === 'both') { D.plot({ ...one, x: 20, y: 214, w: 472, h: 340, kind: 'd', max, colour: BLUE }); D.plot({ ...one, x: 508, y: 214, w: 472, h: 340, kind: 'v', max: o.vmax || 12, colour: GREEN }); }
    else D.plot({ ...one, x: 20, y: 214, w: 960, h: 340, kind: o.kind, max: o.kind === 'd' ? max : o.vmax || 12, colour: o.kind === 'd' ? BLUE : GREEN });
    const say = now ? o.say[tr.list.indexOf(now)] : o.end || ''; text(say, 500, 595, 25, GOLD, 'center', 800);
  };
  const race = (g, clock) => {
    const a = trip([go(8, 6)]), b = trip([go(8, 2)]), t = Math.min(8, clock % 10.5), x0 = 140, X = d => x0 + d * 16, y = S.backdrop(10, 190, 'dry', 0);
    S.car(X(b.list[0].v0 * t), y - 38, { roll: 32 * t, colour: '#d9614c', dark: '#8a2f22' }); S.car(X(6 * t), y, { roll: 96 * t });
    const q = D.plot({ x: 20, y: 214, w: 960, h: 340, kind: 'd', T: 8, max: 60, target: a, upto: t, at: t, colour: BLUE }); line([[q.X(0), q.Y(0)], [q.X(t), q.Y(2 * t)]], '#ff8b75', 5); dot(q.X(t), q.Y(2 * t), 7, '#fff');
    text('Blue car: steep line. Red car: gentle line.', 500, 595, 25, GOLD, 'center', 800);
  };
  const stopTrip = trip([go(4, 6), go(3, 0), go(4, 6)]), upDown = trip([change(4, 0, 10), go(3, 10), change(4, 10, 0)]);
  const intro = [
    { t: 'Every trip draws a graph', p: '<p>Watch the car. The graph below it is drawing <b>how far the car has gone</b>.</p><p>Time goes <b>across</b>. Distance goes <b>up</b>. This is a <b>distance–time graph</b>.</p>', fig: demo(trip([go(8, 6)]), { kind: 'd', say: ['The car gets further, so the line goes up'], end: '48 m in 8 s' }),
      ask: ['What does the height of the line tell you?', ['How fast the car is going', 'How far the car has gone', 'How high the road is'], 1, 'Check the label on the vertical axis. It says distance.'] },
    { t: 'Flat means stopped', p: '<p>Now the car stops in the middle of the trip. Watch the line while it waits.</p><p>Time keeps passing, but the distance <b>stays the same</b>. So the line goes across, not up.</p>', fig: demo(stopTrip, { kind: 'd', say: ['Moving', 'Stopped: the line is flat', 'Moving again'], end: '48 m in 11 s' }),
      ask: ['How long did the car stop for?', ['3 s', '7 s', '24 s'], 0, 'The flat part goes from 4 s to 7 s. That is 3 s.'] },
    { t: 'Steeper means faster', p: '<p>Two cars leave together. The blue car is faster.</p><p>In the same time, it goes further, so its line climbs more. A <b>steeper</b> line means a <b>faster</b> car.</p>', fig: race,
      ask: ['A line changes from gentle to steep. What did the car do?', ['It drove up a hill', 'It got faster', 'It stopped'], 1, 'A graph isn’t a picture of the road. Steepness shows speed.'] },
    { t: 'Find the speed', p: '<p>The slope of the line <b>is</b> the speed.</p><p><b>Speed = rise ÷ run</b></p><p>The rise is how many metres the line goes up. The run is how many seconds it goes across.</p><p>Here, 30 m ÷ 6 s = <b>5 m/s</b>.</p>',
      fig() { D.plot({ x: 60, y: 60, w: 880, h: 440, kind: 'd', T: 8, max: 40, target: trip([go(6, 5), go(2, 0)]), colour: BLUE, tri: [0, 6] }); text('30 m ÷ 6 s = 5 m/s', 500, 560, 28, GOLD, 'center', 800); },
      ask: ['A line goes up 28 m in 4 s. What is the speed?', ['4 m/s', '7 m/s', '24 m/s'], 1, '28 ÷ 4 = 7 m/s.'] },
    { t: 'A different graph: speed–time', p: '<p>These two graphs show the <b>same trip</b>. On the right, the height is the <b>speed</b>.</p><p>When the car goes at a steady speed, the speed–time line is <b>flat</b>. When it is stopped, the line sits at <b>zero</b>.</p><p>Always read the label on the vertical axis first.</p>', fig: demo(stopTrip, { kind: 'both', say: ['Steady speed: up on the left, flat on the right', 'Stopped: flat on the left, zero on the right', 'Steady speed again'], end: 'One trip, two graphs' }),
      ask: ['A speed–time graph is flat at 10 m/s. What is the car doing?', ['It is stopped', 'It is moving at a steady 10 m/s', 'It is speeding up'], 1, 'The speed isn’t changing, but it isn’t zero.'] },
    { t: 'Speeding up and slowing down', p: '<p>On a speed–time graph:</p><ul><li>a line going <b>up</b> means speeding up</li><li>a <b>flat</b> line means a steady speed</li><li>a line going <b>down</b> means slowing down.</li></ul><p>On the distance–time graph, a changing speed makes a <b>curve</b>.</p>', fig: demo(upDown, { kind: 'both', max: 80, say: ['Speeding up', 'Steady speed', 'Slowing down, but still going forwards'], end: 'Stopped' }),
      ask: ['The speed–time line slopes down from 10 to 4 m/s. Which way is the car moving?', ['Backwards', 'Forwards, but slowing down', 'Downhill'], 1, 'Its speed is still above zero, so it is still moving forwards.'] },
    { t: 'Your turn to drive', p: '<p>You will see a dashed <b>gold</b> target line. Use the <b>pedal under the picture</b> to make your own <b>blue</b> line match it.</p><p>You can drag the pedal, press − and +, or use the arrow keys. Stay inside the gold band to score.</p><p>In the first set of levels, the further you push the pedal, the faster you go.</p>',
      fig(g, clock) { const tr = trip([go(5, 6), go(3, 0)]), t = clock % 10; const u = Math.min(8, t); D.road({ y: 10, h: 196, max: 40, d: M.at(tr, u).d, v: M.at(tr, u).v }); const q = D.plot({ x: 20, y: 214, w: 960, h: 340, kind: 'd', T: 8, max: 40, target: tr, band: true, sections: true }); const pts = []; for (let i = 0; i <= 80; i++) { const w = i / 10; if (w <= u) pts.push([q.X(w), q.Y(Math.max(0, M.at(tr, Math.max(0, w - 0.2)).d))]); } if (pts.length > 1) line(pts, BLUE, 5); text(u < 5 ? 'Pedal at 6 m/s' : 'Pedal at 0: stopped', 500, 595, 25, GOLD, 'center', 800); } },
  ];
  const helpD = [
    { t: 'Read the target first', p: '<p>Before you drive, look at each section. Ask: is it flat, gentle or steep?</p><p>Here, A goes up, B is flat, and C goes up again.</p>', fig() { D.plot({ x: 20, y: 60, w: 960, h: 440, kind: 'd', T: 12, max: 60, target: trip([go(5, 4), go(3, 0), go(4, 8)]), band: true, sections: true }); text('A moving, B stopped, C moving', 500, 560, 26, GOLD, 'center', 800); },
      ask: ['Which section needs the pedal at 0?', ['A', 'B', 'C'], 1, 'The distance doesn’t change in B, so the car is stopped.'] },
    { t: 'Work out each speed', p: '<p>Section A goes up 20 m in 5 s.</p><p>Speed = rise ÷ run = 20 ÷ 5 = <b>4 m/s</b></p><p>So the pedal goes to 4.</p>', fig() { D.plot({ x: 20, y: 60, w: 960, h: 440, kind: 'd', T: 12, max: 60, target: trip([go(5, 4), go(3, 0), go(4, 8)]), sections: true, tri: [0, 5] }); text('20 m ÷ 5 s = 4 m/s', 500, 560, 26, GOLD, 'center', 800); },
      ask: ['Section C goes from 20 m to 52 m, between 8 s and 12 s. What speed is that?', ['4.3 m/s', '8 m/s', '13 m/s'], 1, 'Use the changes. Rise = 52 − 20 = 32 m, run = 12 − 8 = 4 s, and 32 ÷ 4 = 8 m/s.'] },
    { t: 'Watch the corners', p: '<p>Read the time where each section ends, and move the pedal <b>at that moment</b>.</p><p>If you fall behind, go a little faster until you catch the target. Then go back to the right speed.</p><p>If it is too quick, choose <b>Half speed</b>, or turn on <b>Target car</b> under the picture.</p>', fig: demo(trip([go(5, 4), go(3, 0), go(4, 8)]), { kind: 'd', sections: true, say: ['Pedal at 4', 'Pedal at 0 when the time is 5 s', 'Pedal at 8 when the time is 8 s'], end: 'Matched' }) },
  ];
  const vTrip = trip([change(4, 0, 12), go(3, 12), change(4, 12, 4)]);
  const helpV = [
    { t: 'The pedals work differently now', p: '<p>Now the graph shows <b>speed</b>, so the pedals change the speed.</p><ul><li><b>Accelerate:</b> the line goes up.</li><li><b>No pedal (0):</b> the speed stays the same, so the line is flat.</li><li><b>Brake:</b> the line goes down.</li></ul>', fig: demo(vTrip, { kind: 'v', vmax: 16, max: 120, sections: true, say: ['Accelerate', 'No pedal: steady speed', 'Brake'], end: 'Still moving at 4 m/s' }),
      ask: ['The target goes flat at 12 m/s. What should you do?', ['Brake to a stop', 'Put the pedal at 0', 'Keep accelerating'], 1, 'Flat means that the speed stays at 12 m/s, so don’t speed up or slow down.'] },
    { t: 'Work out how hard to press', p: '<p>In section A, the speed goes from 0 to 12 m/s in 4 s.</p><p>12 ÷ 4 = <b>3 m/s gained every second</b></p><p>So the pedal goes to +3. This is the <b>acceleration</b>, 3 m/s².</p>', fig() { D.plot({ x: 20, y: 60, w: 960, h: 440, kind: 'v', T: 11, max: 16, target: vTrip, sections: true, colour: GREEN, tri: [0, 4] }); text('12 m/s ÷ 4 s = 3 m/s each second', 500, 560, 26, GOLD, 'center', 800); },
      ask: ['Section C goes from 12 to 4 m/s in 4 s. Where does the pedal go?', ['Brake −2', 'Brake −4', 'Accelerate +2'], 0, 'It loses 8 m/s in 4 s, and 8 ÷ 4 = 2 m/s each second.'] },
    { t: 'Fix a mistake', p: '<p>If your line is too high, brake for a moment, then go back to the right setting. If it is too low, accelerate for a moment.</p><p>Move the pedal at the moment each section ends. <b>Half speed</b> gives you more time.</p>', fig: demo(vTrip, { kind: 'v', vmax: 16, max: 120, sections: true, say: ['Pedal at +3', 'Pedal at 0 when the time is 4 s', 'Pedal at −2 when the time is 7 s'], end: 'Matched' }) },
  ];

  // ---- 3. Which graph? -------------------------------------------------------------------------
  // Each option is a trip. The car drives whichever graph the student chooses.
  const pickOpts = (kind, given, list, o) => {
    o = o || {}; const T = o.T || list[0].time, max = kind === 'd' ? o.max || 60 : o.vmax || 12;
    return (g, s) => {
      const i = s.pick ? 'ABC'.indexOf(s.pick) : -1, tr = given && i < 0 ? given.trip : i >= 0 ? list[i] : null, t = tr ? Math.min(T, (s.t * 1.4) % (T + 1.5)) : 0, p = tr ? M.at(tr, t) : { d: 0, v: 0 };
      const rmax = o.road || 60;
      if (o.hill) hillRoad(p.d, rmax, p.v < 0); else D.road({ y: 50, h: 184, max: rmax, d: p.d, v: p.v, brake: false });
      const who = i >= 0 ? `The car is driving graph ${s.pick}` : given ? 'The car is driving the first graph' : 'Choose a graph and the car will drive it'; text(who, 500, 252, 20, PALE);
      const n = list.length + (given ? 1 : 0), gap = 14, w = (960 - gap * (n - 1)) / n; let x = 20;
      if (given) { D.plot({ x, y: 272, w, h: 356, kind: given.kind, T, max: given.max, target: given.trip, small: true, title: 'This trip', colour: '#fff', hi: '#3a4a2c', at: i < 0 ? t : undefined }); x += w + gap; }
      list.forEach((l, k) => { const kd = o.kinds ? o.kinds[k] : kind; D.plot({ x, y: 272, w, h: 356, kind: kd, T, max: kd === 'd' ? o.max || 60 : max, target: l, small: true, title: `Graph ${'ABC'[k]}`, colour: kd === 'd' ? BLUE : GREEN, hi: k === i ? (s.ok ? '#1f5a40' : '#5c4320') : undefined, at: k === i ? t : undefined }); x += w + gap; });
    };
  };
  function hillRoad(d, max, back) {
    const c = G.ctx; S.backdrop(50, 178, 'dry', 0); const H = x => 204 - 70 * Math.exp(-Math.pow((x - 540) / 170, 2)), pts = []; for (let x = 16; x <= 984; x += 8) pts.push([x, H(x)]);
    c.beginPath(); c.moveTo(16, 228); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(984, 228); c.fillStyle = '#3a4048'; c.fill(); line(pts, 'rgba(255,255,255,.55)', 3);
    const x = 140 + d * 800 / max, m = x - S.LONG / 2, a = Math.atan2(H(x - 24) - H(x - S.LONG + 24), S.LONG - 48); c.save(); c.translate(m, (H(x - 24) + H(x - S.LONG + 24)) / 2); c.rotate(a); S.car(S.LONG / 2, 0, { roll: d * 13 }); c.restore();
    if (back) text('driving backwards', m, 78, 18, GOLD, 'center', 800);
  }
  const both = trip([go(4, 8), go(3, 0), go(5, 3)]), up = trip([change(8, 0, 10)]);
  const which = [
    { title: 'Dropping off a parcel', story: 'A driver crawls along a street looking for a house. They stop to drop off a parcel. Then they drive away <b>faster</b> than before.', ask: 'Which distance–time graph fits?', fixed: true,
      options: [['Graph A', 'The first and last parts of A have the same steepness, so the speeds are the same. This driver left faster than they came.', false, 'A'], ['Graph B', 'Gentle, then flat, then steep: slow, stopped, fast.', true, 'B'], ['Graph C', 'C never goes flat, so this car never stops.', false, 'C']],
      draw: pickOpts('d', null, [trip([go(5, 4), go(3, 0), go(4, 4)]), trip([go(5, 2), go(3, 0), go(4, 9)]), trip([go(5, 2), go(3, 4), go(4, 9)])]) },
    { title: 'Over the hill', story: 'A car drives over a hill at a <b>steady speed</b> the whole way.', ask: 'Which distance–time graph fits?', fixed: true,
      options: [['Graph A', 'A looks like the hill, but a graph isn’t a picture of the road. Watch the car: a falling line means that it goes back towards the start.', false, 'A'], ['Graph B', 'The speed is steady, so the car goes the same distance every second. The line is straight, whatever the shape of the road.', true, 'B'], ['Graph C', 'C goes flat at the top. Watch the car: it stops.', false, 'C']],
      draw: pickOpts('d', null, [trip([go(5, 9), go(5, -9)]), trip([go(10, 5.5)]), trip([go(4, 6), go(3, 0), go(3, 10)])], { hill: true }) },
    { title: 'Between two sets of lights', story: 'A car speeds up from a green light, drives at a steady speed, then slows to a stop at the next light.', ask: 'Which speed–time graph fits?', fixed: true,
      options: [['Graph A', 'In A, the speed goes up, stays steady, then goes back to zero.', true, 'A'], ['Graph B', 'B stays at 10 m/s at the end, so this car never stops at the second light.', false, 'B'], ['Graph C', 'In C, the speed is zero in the middle. This car stops between the lights, then speeds up.', false, 'C']],
      draw: pickOpts('v', null, [trip([change(4, 0, 10), go(3, 10), change(4, 10, 0)]), trip([change(4, 0, 10), go(7, 10)]), trip([change(3, 0, 8), change(1, 8, 0), go(3, 0), change(4, 0, 10)])], { road: 100 }) },
    { title: 'Three flat lines', story: 'All three lines are flat. Read the label on each vertical axis.', ask: 'Which graph shows a car that is <b>moving</b>?', fixed: true,
      options: [['Graph A', 'A is a distance–time graph. The distance stays at 30 m, so the car is parked, 30 m from the start.', false, 'A'], ['Graph B', 'B is a speed–time graph. The speed is a steady 6 m/s, so the car is moving the whole time.', true, 'B'], ['Graph C', 'C is a speed–time graph, but the line is at zero. A speed of zero means stopped.', false, 'C']],
      draw: pickOpts('v', null, [{ list: [{ name: 'A', T: 8, v0: 0, v1: 0, a: 0, t0: 0, t1: 8, d0: 30, d1: 30 }], time: 8, total: 30 }, trip([go(8, 6)]), trip([go(8, 0)])], { kinds: ['d', 'v', 'v'] }) },
    { title: 'Same trip, other graph', story: 'The first graph shows a trip on a <b>distance–time</b> graph.', ask: 'Which <b>speed–time</b> graph shows the same trip?', fixed: true,
      options: [['Graph A', 'A copies the shape of the first graph, but the vertical axis has changed. Look at the first part: the steepness stays the same, so the speed is steady.', false, 'A'], ['Graph B', 'B is slow first and fast last. The first graph is steepest at the start.', false, 'B'], ['Graph C', 'Steep, flat, gentle on the left becomes high, zero, low here.', true, 'C']],
      draw: pickOpts('v', { kind: 'd', trip: both, max: 60 }, [trip([change(4, 0, 6), go(3, 6), change(5, 6, 9)]), trip([go(4, 3), go(3, 0), go(5, 8)]), both], { road: 80 }) },
    { title: 'And back again', story: 'The first graph shows a trip on a <b>speed–time</b> graph. The line is flat at 6 m/s.', ask: 'Which <b>distance–time</b> graph shows the same trip?', fixed: true,
      options: [['Graph A', 'Flat on a distance–time graph means stopped. This car is moving at 6 m/s.', false, 'A'], ['Graph B', 'B curves upwards, so this car gets faster. The first graph shows a steady speed.', false, 'B'], ['Graph C', 'A steady speed means the same distance every second, so the line goes up evenly.', true, 'C']],
      draw: pickOpts('d', { kind: 'v', trip: trip([go(8, 6)]), max: 12 }, [{ list: [{ name: 'A', T: 8, v0: 0, v1: 0, a: 0, t0: 0, t1: 8, d0: 36, d1: 36 }], time: 8, total: 36 }, trip([change(8, 0, 12)]), trip([go(8, 6)])]) },
    { title: 'Getting faster', story: 'The first graph is a <b>speed–time</b> graph. The speed rises evenly from 0 to 10 m/s.', ask: 'Which <b>distance–time</b> graph shows the same trip?', fixed: true,
      options: [['Graph A', 'Each second the car goes further than the second before, so the line gets steeper and steeper.', true, 'A'], ['Graph B', 'B is straight, so this car has a steady speed.', false, 'B'], ['Graph C', 'C starts steep and flattens out. This car starts fast and slows down.', false, 'C']],
      draw: pickOpts('d', { kind: 'v', trip: up, max: 12 }, [up, trip([go(8, 5)]), trip([change(8, 10, 0)])]) },
  ];

  // ---- 4. Work it out --------------------------------------------------------------------------
  const makers = M.QUESTIONS.map(make => r => {
    const q = make(r), list = q.trip.list, max = D.niceMax(q.kind === 'd' ? q.trip.total * 1.02 : Math.max(...list.map(s => Math.max(s.v0, s.v1))) * 1.02);
    q.draw = (g, s) => { D.plot({ x: 60, y: 60, w: 880, h: 470, kind: q.kind, T: q.trip.time, max, target: q.trip, colour: q.kind === 'd' ? BLUE : GREEN, sections: list.length > 1, tri: q.tri && (s.hint || s.solved) ? q.tri : null, area: q.area }); text(q.area ? 'distance = area under the line' : q.kind === 'd' ? 'speed = rise ÷ run' : 'acceleration = change in speed ÷ time', 500, 580, 25, GOLD, 'center', 800); };
    return q;
  });
  // Accept a true minus sign as well as a hyphen.
  const numbers = P.numbers({ title: 'Work it out', make: makers, done: ['all six are done', 'Start again for new numbers.'], next: ['Next: free drive', 'free'] }), nInput = numbers.input;
  numbers.input = el => nInput({ id: el.id, value: el.value.replace(/[−–]/g, '-') });

  // ---- 5. Free drive ---------------------------------------------------------------------------
  const f = { dr: makeDrive('d'), T: 12, target: null, pct: null, max: 0 };
  const free = {
    draw(dt) {
      const st = f.dr.st; if (f.dr.tick(dt, f.T)) { f.pct = f.target ? M.score(st.samples, f.target, st.kind) : null; G.render(); }
      f.dr.draw({ T: f.T, max: st.kind === 'd' ? 120 : 24, target: f.target, both: true });
    },
    side() {
      const st = f.dr.st, off = st.phase === 'run' || st.phase === 'count';
      let h = `<h2>Free drive</h2><p>Drive any way you like for ${f.T} s and watch <b>both graphs</b> at once.</p>`;
      if (!f.target) h += `<h3>Match on this graph</h3>${chips('kind', st.kind, [['d', 'Distance–time'], ['v', 'Speed–time']], { off })}<p class="small muted">${st.kind === 'd' ? 'The pedal sets the speed.' : 'The pedals speed the car up or slow it down.'}</p>`;
      h += speedChips(st);
      if (st.phase === 'done' && f.target) h += fb(f.pct >= M.PASS ? 'good' : 'info', `${starRow(M.stars(f.pct))} You matched your partner’s drive for <b>${f.pct}%</b> of the trip.`);
      if (st.phase === 'done' && !f.target) h += fb('info', 'That was your trip on two graphs.') + row(btn('data-save="1"', 'Set this drive as a challenge'));
      if (f.target) h += `<p><b>Partner challenge:</b> match the gold line. Swap seats, set the pedal and press Drive.</p>` + row(btn('data-unsave="1"', 'Clear the challenge', true, off));
      else h += `<h3>Things to try</h3><ul class="small"><li>Make a straight line on the distance–time graph. What does the speed–time graph look like?</li><li>Make a curve that gets steeper.</li><li>Before you drive, describe a trip in words. Can a partner sketch both graphs before you check?</li><li>Set your drive as a challenge for a partner to match.</li></ul>`;
      return h;
    },
    click(d) {
      const st = f.dr.st; if (d.go) f.dr.press(); if (d.ped) setPedal(st.pedal + +d.ped); if (st.phase === 'run' || st.phase === 'count') return;
      if (d.slow !== undefined) st.slow = d.slow === '1'; if (d.kind && d.kind !== st.kind) { st.kind = d.kind; f.dr.reset(); }
      if (d.save && st.phase === 'done') { f.target = { samples: st.samples, time: f.T }; f.dr.reset(); } if (d.unsave) { f.target = null; f.dr.reset(); }
    },
  };

  const style = document.createElement('style');
  style.textContent = `#side ul { padding-left: 20px; line-height: 1.45; } .stars { color: #c98a00; font-size: 1.15rem; letter-spacing: 1px; white-space: nowrap; } .stars span { color: #cfd8da; }
    .dock { display: flex; gap: 10px; align-items: center; padding: 10px 12px; background: #1a2f43; color: #fff; } .dock .btn { min-height: 44px; } .dock #goBtn { min-width: 118px; background: #ffd166; border-color: #ffd166; color: #1b1206; } .dock .ghost { width: 46px; font-size: 1.3rem; padding: 0; flex: none; }
    .pedal { flex: 1; min-width: 120px; font-size: .88rem; font-weight: 650; } .pedal input { display: block; width: 100%; height: 28px; margin: 2px 0 0; accent-color: #63c3ff; } #pedOut { min-width: 9.2em; text-align: center; font-weight: 800; }
    @media (max-width: 620px) { .dock { flex-wrap: wrap; } .pedal { order: 5; flex: 1 1 100%; } #pedOut { flex: 1; min-width: 7em; font-size: .92rem; } .dock #goBtn { min-width: 84px; padding: 8px 10px; } }`;
  document.head.appendChild(style);

  // Keep numbers with their units on one line. Hide the pedal whenever a drive isn't on screen.
  const wrap = mode => { const side = mode.side, draw = mode.draw; mode.side = () => side().replace(/(\d) (?=(?:m|s|m\/s|m\/s²)(?![a-z]))/g, '$1\u00a0'); mode.draw = dt => { onScreen = false; draw(dt); if (!onScreen) dock(null); }; return mode; };
  const modes = {
    start: tab(intro, ['Start driving', 'data-mode="distance"']),
    distance: withHelp(levels('d', { title: 'Match the distance–time graph', how: 'Plan the speed you need for each section. Set the pedal under the picture, then press <b>Drive</b>.', done: 'you can drive a distance–time graph', idea: 'On a distance–time graph, the slope is the speed. Flat means stopped and steeper means faster.', next: ['Next: speed–time graphs', 'speed'] }), helpD),
    speed: withHelp(levels('v', { title: 'Match the speed–time graph', how: 'Now the pedals change the speed. Decide where to accelerate, use no pedal, or brake. Then press <b>Drive</b>.', done: 'you can drive a speed–time graph', idea: 'On a speed–time graph, the height is the speed and the slope is the acceleration. Flat means a steady speed.', next: ['Next: which graph?', 'which'] }), helpV),
    which: P.cases({ title: 'Which graph?', word: 'Question', list: which, done: ['you can match stories and graphs', 'Read the label on the vertical axis first. Then look at the slope.'], next: ['Next: work it out', 'numbers'] }),
    numbers, free,
  };
  Object.keys(modes).forEach(k => wrap(modes[k])); G.start({ modes });
})();
