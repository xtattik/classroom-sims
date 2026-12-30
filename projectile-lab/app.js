// Projectile Lab: the page.
(function () {
  'use strict';
  const M = window.ProjectileModel, G = window.Stage, K = window.Kit, P = window.Poe, Les = window.Lesson, B = window.Bench, St = window.Steps;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { arrow, chip, clamp, quiz, goal } = K;
  const GOLD = '#ffd166', DIM = '#9fb4c6', WHITE = '#eef6fb', VX = '#6fc3ff', VY = '#ff9f6b', V = '#ffffff', FORCE = '#7dffb0', BALL = '#ffe08a';
  const n1 = v => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1).replace('-', '−'), n2 = v => v.toFixed(2).replace('-', '−'), head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const sup = '<sup>−1</sup>', ms = 'm s' + sup;

  // ---- drawing the flight -------------------------------------------------------------------------
  const GY = 560, X0 = 70, STEPS = [2.5, 5, 10, 20, 30, 40, 60, 80, 100, 130];
  // Picks a scale so that everything fits. list: [[furthest across, highest]]
  function view(list, w, top) {
    w = w || 880; top = top || 70; const need = Math.max(...list.map(([x, y]) => Math.max(x / 0.95, y * w / (GY - top)))), span = STEPS.find(s => s >= need) || 160, s = w / span;
    return { s, span, X: x => X0 + x * s, Y: y => GY - y * s };
  }
  function ground(v, w) {
    const g = G.ctx; g.fillStyle = K.grad(0, GY, 0, 640, '#3f6b3a', '#1f3a20'); g.fillRect(0, GY, 1000, 80);
    const step = v.span <= 5 ? 0.5 : v.span <= 10 ? 1 : v.span <= 30 ? 5 : v.span <= 60 ? 10 : 20;
    for (let x = 0; x <= v.span + 1e-9 && v.X(x) < X0 + (w || 900); x += step) { line([[v.X(x), GY], [v.X(x), GY + 10]], '#dfe8d8', 2); text(String(+x.toFixed(1)), v.X(x), GY + 24, 15, '#dfe8d8'); }
    text('distance along the ground (m)', X0 + (w || 880) / 2, GY + 52, 16, '#dfe8d8');
  }
  function launcher(v, a, h, flat) {
    const x = v.X(0), y = v.Y(h);
    if (h > 0) { box(x - 58, y + 12, 62, GY - y - 12, 2, '#5a6675'); for (let k = y + 30; k < GY; k += 22) line([[x - 58, k], [x + 4, k]], '#46515e', 2); if (G.on('labels')) text(`${+h.toFixed(1)} m`, x - 28, Math.min(GY - 14, (y + GY) / 2 + 12), 16, WHITE); }
    if (flat) return;
    K.put(x, y, -M.rad(a), () => { box(-46, -12, 50, 24, 6, '#8b98a6'); box(-46, -12, 50, 8, 4, '#b7c3cf'); }); dot(x - 40, y + 6, 9, '#46515e');
  }
  const curve = (v, f, t1, col, w, dash) => { const pts = []; for (let i = 0; i <= 80; i++) { const p = M.at(f, t1 * i / 80); pts.push([v.X(p.x), v.Y(p.y)]); } line(pts, col, w, dash); };
  // Velocity as one arrow with its two parts. k is pixels for each m/s.
  function velocity(v, f, t, k, o) {
    const p = M.at(f, t), x = v.X(p.x), y = v.Y(p.y); o = o || {};
    if (G.on('components') || o.on) {
      if (Math.abs(p.vx) > 0.05) arrow(x, y, x + p.vx * k, y, VX, 5); if (Math.abs(p.vy) > 0.05) arrow(x, y, x, y - p.vy * k, VY, 5);
      if (Math.abs(p.vx) > 0.05 && Math.abs(p.vy) > 0.05) { line([[x + p.vx * k, y], [x + p.vx * k, y - p.vy * k], [x, y - p.vy * k]], 'rgba(255,255,255,.3)', 1.5, [5, 5]); arrow(x, y, x + p.vx * k, y - p.vy * k, V, 4); }
      if (G.on('labels') && !o.bare) { if (p.vx * k > 34) text('vₓ', x + p.vx * k + 15, y + (p.vy < 0 ? -12 : 14), 17, VX); if (Math.abs(p.vy * k) > 28) text('vᵧ', x - 16, y - p.vy * k, 17, VY); }
    }
    if (G.on('force') || o.force) { arrow(x, y + 8, x, y + 66, FORCE, 6); if (G.on('labels')) text('weight', x + 36, y + 58, 16, FORCE, 'left'); }
    dot(x, y, 11, BALL); dot(x - 3, y - 3, 4, '#fff6d8'); return p;
  }
  const strobes = (v, f, t, dt) => { for (let q = 0; q <= t + 1e-9; q += dt) { const p = M.at(f, q); dot(v.X(p.x), v.Y(p.y), 6, 'rgba(255,224,138,.6)'); } };
  const flag = (v, x, col, t) => { const X = v.X(x); line([[X, GY], [X, GY - 46]], '#fff', 3); K.path([[X, GY - 46], [X + 30, GY - 36], [X, GY - 26]], col || '#e5484d'); if (t) chip(t, X, GY - 66, { size: 16 }); };
  // Pixels for each m/s, small enough that the arrow still fits when the ball lands.
  const arrowScale = f => clamp(Math.min(120 / f.v, 74 / Math.max(1, Math.abs(f.vEnd))), 2.4, 16);

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const loop = (T, hold) => { const c = G.clock % (T + (hold || 1)); return Math.min(T, c); };
  function twoBalls(t, vx, h, v, gridOn) {
    const a = M.flight(vx, 0, h), b = M.flight(0, 0, h), x = v.X(0), y = v.Y(h); t = Math.min(t, a.t);
    box(X0 - 60, y + 11, 56, GY - y - 11, 3, '#7a5a3a'); box(X0 - 66, y + 11, 66, 12, 3, '#a77c50'); if (G.on('labels')) text(`${h} m`, X0 - 32, (y + GY) / 2, 16, WHITE);
    const dt = a.t / 6;
    for (let i = 0; i <= 6; i++) { const q = i * dt; if (q > t + 1e-6) break; const p = M.at(a, q); if (gridOn) line([[x, v.Y(p.y)], [v.X(p.x), v.Y(p.y)]], 'rgba(255,209,102,.45)', 2, [6, 6]); dot(v.X(p.x), v.Y(p.y), 6, 'rgba(255,224,138,.6)'); dot(x, v.Y(p.y), 6, 'rgba(160,220,255,.6)'); }
    const p = M.at(b, t); dot(x, v.Y(p.y), 11, '#a0dcff'); return { a, p };
  }
  const intro = [
    { t: 'Two coins, one click', p: '<p>Put two coins on the edge of a desk. Flick one hard so it flies off sideways. Knock the other so it just drops, at the same moment.</p><p>Listen: you hear <b>one click, not two</b>. They hit the floor together. Try it now if you can!</p>',
      fig: () => { head('one is flicked, one just drops'); const v = view([[2, 1]]); ground(v); const f = M.flight(3.5, 0, 1); twoBalls(loop(4, 1) / 4 * f.t, 3.5, 1, v, true); const p = M.at(f, Math.min(f.t, loop(4, 1) / 4 * f.t)); dot(v.X(p.x), v.Y(p.y), 11, BALL); chip('slowed down about 9 times', 760, 110, { size: 17 }); },
      ask: ['Why do they land together?', ['The flicked coin is pushed down harder', 'Gravity pulls both down in the same way, whatever they are doing sideways'], 1, 'Moving sideways doesn’t change the fall.'] },
    { t: 'Two motions at once', p: '<p>Anything launched and then left alone is a <b>projectile</b>. Its motion is two simple motions happening at the same time:</p><ul><li><b>Sideways:</b> steady. The same speed all the way.</li><li><b>Up and down:</b> gravity changes the velocity by 9.8 m s<sup>−1</sup> every second.</li></ul><p>Watch the two shadows.</p>',
      fig: () => { head('two shadows of one flight'); const f = M.flight(20, 50, 0), v = view([[f.R, f.H]], 760, 110), t = loop(5, 1) / 5 * f.t; ground(v, 780); curve(v, f, f.t, 'rgba(255,255,255,.25)', 2, [6, 6]); line([[930, v.Y(0)], [930, v.Y(f.H)]], 'rgba(255,159,107,.4)', 4); const p = M.at(f, t); for (let q = 0; q <= t; q += f.t / 10) { const s = M.at(f, q); dot(v.X(s.x), GY - 6, 5, VX); dot(930, v.Y(s.y), 5, VY); } dot(v.X(p.x), GY - 6, 9, VX); dot(930, v.Y(p.y), 9, VY); line([[v.X(p.x), v.Y(p.y)], [v.X(p.x), GY - 6]], 'rgba(111,195,255,.5)', 1.5, [4, 4]); line([[v.X(p.x), v.Y(p.y)], [930, v.Y(p.y)]], 'rgba(255,159,107,.5)', 1.5, [4, 4]); dot(v.X(p.x), v.Y(p.y), 11, BALL); if (G.on('labels')) { chip('sideways shadow: evenly spaced', 330, GY - 40, { size: 16, ink: VX }); chip('up and down shadow', 890, 80, { size: 16, ink: VY }); } },
      ask: ['Look at the sideways shadow. What do the even gaps tell you?', ['The sideways speed never changes', 'The ball is slowing down'], 0, 'Equal gaps in equal times means constant velocity.'] },
    { t: 'What forces act in the air?', p: '<p>Once the ball has left your hand, nothing is pushing it along or up. With no air resistance there is <b>only one force: its weight</b>, straight down.</p><p>So there is no sideways force, and no sideways acceleration. Downwards, the acceleration is always g.</p>',
      fig: () => { head('three moments, the same single force'); const f = M.flight(18, 55, 0), v = view([[f.R, f.H]]); ground(v); curve(v, f, f.t, 'rgba(255,255,255,.4)', 3); [0.12, 0.5, 0.86].forEach((q, i) => { const p = M.at(f, q * f.t), x = v.X(p.x), y = v.Y(p.y); arrow(x, y, x, y + 85, FORCE, 7); dot(x, y, 12, BALL); chip(['going up', 'at the top', 'coming down'][i], x + (i === 0 ? -20 : i === 2 ? 40 : 0), y - 32, { size: 16 }); text('weight', x + 12, y + 76, 16, FORCE, 'left'); }); },
      ask: ['The ball is on its way up. Which forces act on it?', ['An upward force that runs out at the top', 'Only its weight, pointing down'], 1, 'It goes up because it already had an upward velocity. Gravity takes that away bit by bit.'] },
    { t: 'Split the launch velocity', p: '<p>A slanted velocity is a sideways part and an upward part put together. We call them <b>components</b>. For a launch speed <i>v</i> at an angle θ above the ground:</p><ul><li>sideways: <b>vₓ = v cos θ</b></li><li>upwards: <b>vᵧ = v sin θ</b></li></ul><p>Steeper means more up and less along.</p>',
      fig: (g, c) => { const a = 20 + 25 * (1 + Math.sin(c * 0.7)), L = 420, x = 240, y = 520, ex = x + L * Math.cos(M.rad(a)), ey = y - L * Math.sin(M.rad(a)); head(`20 m/s at ${Math.round(a)}°`); line([[120, y], [880, y]], '#4d6478', 2); line([[ex, y], [ex, ey], [x, ey]], 'rgba(255,255,255,.35)', 2, [7, 7]); arrow(x, y, ex, y, VX, 9); arrow(x, y, x, ey, VY, 9); arrow(x, y, ex, ey, V, 9); G.ctx.beginPath(); G.ctx.arc(x, y, 80, -M.rad(a), 0); G.ctx.strokeStyle = GOLD; G.ctx.lineWidth = 3; G.ctx.stroke(); text('θ', x + 100 * Math.cos(M.rad(a / 2)), y - 100 * Math.sin(M.rad(a / 2)), 24, GOLD); text(`vₓ = 20 cos ${Math.round(a)}° = ${n1(20 * Math.cos(M.rad(a)))} m/s`, 730, 565, 21, VX); text(`vᵧ = 20 sin ${Math.round(a)}° = ${n1(20 * Math.sin(M.rad(a)))} m/s`, 760, 130, 21, VY); },
      ask: ['You aim more steeply at the same speed. What happens to the sideways part?', ['It gets smaller', 'It gets bigger', 'It stays the same'], 0, 'More of the speed is used going up, so less is left for going along.'] },
    { t: 'Time joins the two together', p: '<p>Solve every problem in <b>two columns</b>. Numbers never cross from one side to the other, except <b>time</b>, because both motions happen during the same flight.</p><p>The up-and-down column tells you <b>how long</b>. Then the sideways column tells you <b>how far</b>.</p>',
      fig: () => { head('two columns, one shared time'); [['Sideways', VX, ['acceleration = 0', 'velocity stays the same', 'x = vₓ t'], 90], ['Up and down', VY, ['acceleration = −9.8 m s⁻²', 'velocity keeps changing', 'the SUVAT equations'], 540]].forEach(([t, c, l, x]) => { box(x, 100, 370, 330, 16, '#1b3147'); text(t, x + 185, 145, 28, c, 'center', 800); l.forEach((s, i) => text(s, x + 185, 215 + i * 70, 22, WHITE)); }); box(380, 465, 240, 90, 16, '#3a3520'); text('time, t', 500, 498, 28, GOLD, 'center', 800); text('the only thing they share', 500, 532, 16, WHITE); arrow(540, 400, 510, 462, GOLD, 5); arrow(455, 462, 430, 402, GOLD, 5); },
      ask: ['Which column tells you how long the ball is in the air?', ['Sideways', 'Up and down'], 1, 'The flight ends when it reaches the ground, and that is about height.'] },
  ];
  const start = Les.tab(intro, ['Next: drop and throw', 'data-mode="drop"']);

  // ---- 1. drop and throw --------------------------------------------------------------------------
  const D = { vx: 6, h: 5, t: 0, on: false, ran: 0, speeds: [] };
  const dropped = {
    draw(dt) {
      const f = M.flight(D.vx, 0, D.h), v = view([[f.R, D.h]]); if (D.on) { D.t += dt * 0.35; if (D.t >= f.t) { D.t = f.t; D.on = false; D.ran++; if (!D.speeds.includes(D.vx)) D.speeds.push(D.vx); G.render(); } }
      head('one ball dropped, one thrown sideways'); ground(v); twoBalls(D.t, D.vx, D.h, v, true); velocity(v, f, D.t, arrowScale(f));
      if (G.on('force')) arrow(v.X(0), v.Y(M.at(f, D.t).y) + 8, v.X(0), v.Y(M.at(f, D.t).y) + 66, FORCE, 6);
      chip(`time: ${n2(D.t)} s`, 860, 90, { size: 20 }); if (G.on('labels')) text('shown at about a third of real speed', 860, 122, 14, DIM);
      if (G.on('numbers')) chip(`thrown ball: vₓ = ${n1(f.vx)}, vᵧ = ${n1(M.at(f, D.t).vy)} m/s`, 760, 160, { size: 16 });
    },
    side() {
      const f = M.flight(D.vx, 0, D.h), ok = quiz.ok;
      let h = `<h2>Drop and throw</h2><p>Both balls leave the table at the same moment. Blue is dropped. Yellow is thrown sideways.</p>${B.slide('vx', 'Sideways speed', D.vx, 1, 15, 1, ' m/s')}${B.slide('dh', 'Table height', D.h, 1, 20, 1, ' m')}${row(btn('data-go="1"', D.on ? 'Falling…' : 'Let go', false, D.on))}`;
      if (!D.ran) return h + '<p class="small muted">Before you press it: which will land first?</p>';
      if (!D.on && D.t) h += fb('good', `Both landed after <b>${n2(f.t)} s</b>. The thrown ball landed <b>${n1(f.R)} m</b> away.`);
      h += quiz('d1', 'Look at the dashed lines joining the balls. What do they show?', [['The balls are always at the same height', ''], ['The thrown ball falls more slowly', 'Then it would be higher than the dropped ball. Check the dashed lines.']], 0, 'At every moment they have fallen the same distance.');
      if (ok('d1')) h += D.speeds.length < 2 ? '<p><b>Now change only the sideways speed</b> and let go again. What happens to the time?</p>' : quiz('d2', 'You changed the sideways speed. What happened to the time to land?', [['It got longer', 'Compare the two times you measured, at the same height.'], ['It didn’t change', ''], ['It got shorter', 'Compare the two times you measured, at the same height.']], 1, 'Only the height decides the time. A faster ball just covers more ground in that time.');
      if (ok('d2')) h += quiz('d3', 'The gaps between the dots get bigger going down, but not going across. Why?', [['Gravity acts down, and nothing acts sideways', ''], ['The ball gets heavier as it falls', 'Its mass and weight stay the same. What does a steady force do to velocity?']], 0, 'A steady downward force gives a steady downward acceleration. With no sideways force, the sideways velocity stays constant.');
      if (ok('d3')) h += G.finished('you can split a flight into two motions', 'Sideways: steady. Up and down: the same as any falling object.') + row(btn('data-mode="fly"', 'Next: launch it'));
      return h;
    },
    input(el) { if (D.on) return; if (el.id === 'vx') { D.vx = +el.value; B.label('vx', D.vx + ' m/s'); } if (el.id === 'dh') { D.h = +el.value; D.speeds = []; B.label('dh', D.h + ' m'); } D.t = 0; },
    click(d) { quiz.on(d); if (d.go) { D.t = 0; D.on = true; } if (d.again) { ['d1', 'd2', 'd3'].forEach(quiz.forget); Object.assign(D, { vx: 6, h: 5, t: 0, on: false, ran: 0, speeds: [] }); } },
  };

  // ---- 2. launch it -------------------------------------------------------------------------------
  const q = new URLSearchParams(location.search), qn = (k, d, a, b) => { const v = parseFloat(q.get(k)); return Number.isFinite(v) ? clamp(v, a, b) : d; };
  const F = { u: qn('u', 18, 5, 30), a: qn('a', 30, 0, 90), h: qn('h', 0, 0, 20), t: 0, on: false, over: false, past: [], air: false, got: {} };
  const pair = test => F.past.some((x, i) => F.past.some((y, j) => i < j && test(x, y)));
  const goals = B.goals([
    ['far', 'Set the height to 0. Find the angle that sends the ball <b>furthest</b>.', () => F.past.some(p => p.h === 0 && p.a === 45) && F.past.filter(p => p.h === 0).length > 1, '45°. Flatter wastes time in the air. Steeper wastes sideways speed.'],
    ['twin', 'At height 0, land in the <b>same place</b> twice with the same speed but <b>different angles</b>.', () => pair((x, y) => !x.h && !y.h && x.u === y.u && x.a !== y.a && x.a + y.a === 90 && x.a * y.a > 0), 'Angles that add to 90° land in the same place. The steeper one goes higher and takes longer.'],
    ['flat', 'Launch at <b>0°</b> from the same height at two different speeds.', () => pair((x, y) => !x.a && !y.a && x.h && x.h === y.h && x.u !== y.u), 'Same time in the air both times. With no upward start, only the height matters.'],
    ['fast', 'Make the ball land <b>faster</b> than it was launched.', () => F.past.some(p => p.h > 0), 'It falls below where it started, so gravity adds extra speed.'],
  ], F.got);
  const fly = {
    draw(dt) {
      const f = M.flight(F.u, F.a, F.h); if (F.on) { F.t += dt * Math.max(0.45, f.t / 5); if (F.t >= f.t) { F.t = f.t; F.on = false; F.over = true; F.past = F.past.filter(p => !(p.u === f.u && p.a === f.a && p.h === f.h)).concat(f).slice(-5); goals.check(); G.render(); } }
      const ex = F.past.concat(f).map(p => [p.R, p.H]), v = view(ex.concat([[8, 4]]), 880, 90); ground(v);
      F.past.forEach(p => { if (p.u === f.u && p.a === f.a && p.h === f.h) return; curve(v, p, p.t, 'rgba(255,255,255,.28)', 2, [7, 7]); if (G.on('labels')) text(`${p.u} m/s, ${p.a}°`, v.X(p.x || M.at(p, p.tTop).x) + 6, v.Y(p.H) - 14, 14, DIM); });
      if (F.air) { const pts = M.air(F.u, F.a, F.h, 25); line(pts.map(([x, y]) => [v.X(x), v.Y(y)]), '#ff8fc0', 3, [4, 6]); if (G.on('labels')) { const m = pts[Math.floor(pts.length * 0.72)]; text('with air', v.X(m[0]) - 12, v.Y(m[1]) + 12, 16, '#ff8fc0', 'right'); } }
      curve(v, f, F.t, BALL, 3); if (G.on('strobe')) strobes(v, f, F.t, f.t > 3 ? 0.5 : 0.2); launcher(v, F.a, F.h); const p = velocity(v, f, F.t, arrowScale(f));
      if (F.over && f.t > 0) flag(v, f.R, '', `${n1(f.R)} m`);
      if (G.on('numbers')) { box(560, 50, 424, 62, 12, 'rgba(8,16,30,.88)'); text(`t = ${n2(F.t)} s    height = ${n1(Math.max(0, p.y))} m    along = ${n1(p.x)} m`, 772, 68, 16, WHITE); text(`vₓ = ${n1(p.vx)}    vᵧ = ${n1(p.vy)}    speed = ${n1(Math.hypot(p.vx, p.vy))} m/s`, 772, 94, 16, GOLD); }
      if (G.on('graphs') && f.t > 0) { const m = Math.ceil(Math.max(F.u, Math.abs(f.vEnd)) / 10) * 10, y0 = G.on('numbers') ? 118 : 50; B.graph({ x: 600, y: y0, w: 384, h: 210, title: 'velocity (m/s): blue sideways, orange up', xmin: 0, xmax: Math.max(1, Math.ceil(f.t)), ymin: -m, ymax: m, xlabel: 'time (s)', series: [{ pts: [[0, f.vx], [F.t, f.vx]], colour: VX, width: 4 }, { pts: [[0, f.vy], [F.t, f.vy - M.g * F.t]], colour: VY, width: 4 }] }); }
      head(F.on ? 'in the air' : F.over ? 'landed' : 'ready to launch');
    },
    side() {
      const f = M.flight(F.u, F.a, F.h), none = f.t <= 0;
      return `<h2>Launch it</h2><p>Change one thing at a time. Your last few paths stay on the screen, so you can compare them.</p>${B.slide('u', 'Launch speed', F.u, 5, 30, 1, ' m/s')}${B.slide('a', 'Launch angle', F.a, 0, 90, 5, '°')}${B.slide('h', 'Launch height', F.h, 0, 20, 1, ' m')}${row(btn('data-go="1"', F.on ? 'In the air…' : 'Launch', false, F.on || none), btn('data-clear="1"', 'Clear old paths', true, F.on), btn('data-air="1"', F.air ? 'Hide the path with air' : 'Compare with air (extension)', true))}`
        + (none ? '<p class="small">It’s flat on the ground, so it can’t go anywhere. Raise the angle or the height.</p>' : '')
        + (F.air ? fb('info', 'The pink path includes air resistance for a light ball. Drag grows with speed, so the path is shorter and steeper on the way down. This part goes beyond the syllabus.') : '')
        + (F.over ? `<table class="t"><tr><td>Time in the air</td><td><b>${n2(f.t)} s</b></td></tr><tr><td>Highest point above the ground</td><td><b>${n1(f.H)} m</b></td></tr><tr><td>Range (distance along)</td><td><b>${n1(f.R)} m</b></td></tr><tr><td>Landing velocity</td><td><b>${n1(f.v)} ${ms}</b> at ${Math.round(f.down)}° below the horizontal</td></tr></table>` : '')
        + (F.past.length ? quiz('f1', 'What is the ball’s velocity at the very top of a slanted launch?', [['Zero', 'Only the upward part is zero. Watch the blue arrow at the top.'], ['Sideways only, the same vₓ as at launch', ''], ['Straight down at 9.8 m/s', '9.8 is its acceleration, not its velocity.']], 1, 'The upward part has run out, but nothing has changed the sideways part.') : '')
        + goals.html('you know what each control does', 'Speed, angle and height each change the flight in their own way.') + (Object.keys(F.got).length > 3 ? row(btn('data-mode="predict"', 'Next: predict and test')) : '')
        + '<p class="small">A woomera (spear-thrower) raises the launch speed of a spear. Read how <a href="https://senior-science-website.pages.dev/year12-physics/advanced-mechanics/projectile-motion/#final-velocity" target="_blank" rel="noopener">Aboriginal Peoples use this physics</a>, just below the examples in that section.</p>';
    },
    input(el) { if (F.on || !['u', 'a', 'h'].includes(el.id)) return; F[el.id] = +el.value; B.label(el.id, el.value + { u: ' m/s', a: '°', h: ' m' }[el.id]); F.t = 0; F.over = false; },
    click(d) { quiz.on(d); if (d.go) Object.assign(F, { t: 0, on: true, over: false }); if (d.clear) F.past = []; if (d.air) F.air = !F.air; if (d.again) { goals.reset(); quiz.forget('f1'); Object.assign(F, { past: [], t: 0, over: false }); } },
  };

  // ---- 3. predict and test ------------------------------------------------------------------------
  // Flies a list of [flight, colour, label] together, in real proportion.
  function race(list, p, o) {
    o = o || {}; const T = Math.max(...list.map(l => l[0].t)), v = view(list.map(l => [l[0].R, l[0].H]).concat(o.fit || []), 880, 100); ground(v); if (list[0][0].h) launcher(v, 0, list[0][0].h, true);
    list.forEach(([f, c, l], i) => { const t = Math.min(f.t, p * T), s = M.at(f, t); curve(v, f, t, c, 3); dot(v.X(s.x), v.Y(Math.max(0, s.y)), o.r ? o.r[i] : 11, c); if (l && G.on('labels') && p > 0) { const m = M.at(f, Math.min(t, f.tTop || t)); chip(l, v.X(m.x) + 10, v.Y(m.y) - 24 - (o.lift || 0) * i, { size: 16, ink: c }); } if (p >= 1 && !o.noflag) flag(v, f.R, c, o.same && i ? '' : `${n1(f.R)} m`); });
    return v;
  }
  const HALF = [['same', 'The same distance'], ['two', 'Twice as far'], ['four', 'Four times as far']];
  const predict = P.predict({ title: 'Predict and test', rounds: [
    { title: 'Pushed or not?', intro: 'A ball has just left a hand and is on its way <b>up</b>. Ignore air resistance.', ask: 'which picture shows the forces on it?', options: [['two', 'A: a big force up and a smaller weight down'], ['one', 'B: only its weight, down'], ['bal', 'C: equal forces up and down']], right: 'one', go: 'Check with a force sensor', secs: 5,
      draw: (g, s) => { const L = [['A', 1.4, 1], ['B', 0, 1], ['C', 1, 1]]; L.forEach(([t, up, dn], i) => { const x = 200 + i * 300, on = s.p > 0; if (on && i !== 1) G.ctx.globalAlpha = 0.25; box(x - 120, 110, 240, 330, 16, '#1b3147'); text(t, x - 95, 140, 24, GOLD, 'center', 800); const y = 280; if (up) arrow(x, y, x, y - 90 * up, '#ff8fc0', 8); arrow(x, y, x, y + 90 * dn, FORCE, 8); dot(x, y, 16, BALL); G.ctx.globalAlpha = 1; }); if (s.p > 0) { text(`sensor inside the ball: force up = 0 N, weight = ${(0.16 * 9.8).toFixed(1)} N`, 500, 510, 22, WHITE); text('the hand stopped pushing when the ball left it', 500, 550, 18, DIM); } },
      saw: 'The only force on the ball was its weight, even while it was going up.', whyAsk: 'then why does it keep going up?', why: [['store', 'The throw’s force is stored in the ball', 'Forces aren’t stored. A force acts only while something is pushing or pulling.'], ['vel', 'It already has an upward velocity, and gravity takes time to remove it', '']], whyRight: 'vel', because: 'That is Newton’s first law. It loses 9.8 m s<sup>−1</sup> of upward velocity every second until none is left.' },
    { title: 'Twice the speed', intro: 'A ball is launched at 10 m/s at 45° on level ground. Then you launch it at <b>20 m/s</b> at the same angle.', ask: 'how far does the faster one go?', options: HALF, right: 'four', secs: 6, draw: (g, s) => race([[M.flight(10, 45, 0), '#a0dcff', '10 m/s'], [M.flight(20, 45, 0), BALL, '20 m/s']], s.p),
      saw: 'It went from 10.2 m to 40.8 m: <b>four times</b> as far.', why: [['both', 'It moves along twice as fast, and it is in the air twice as long', ''], ['grav', 'Gravity is weaker on fast objects', 'Gravity gives everything the same acceleration, 9.8 m s<sup>−2</sup>.']], whyRight: 'both', because: 'Twice the speed for twice the time gives 2 × 2 = 4 times the distance. Range depends on speed <b>squared</b>.' },
    { title: '30° or 60°?', intro: 'Two balls are launched at the same speed on level ground. One is at 30° and the other at 60°.', ask: 'which goes further?', options: [['30', 'The 30° ball'], ['60', 'The 60° ball'], ['same', 'They land in the same place']], right: 'same', secs: 6, draw: (g, s) => race([[M.flight(20, 30, 0), '#a0dcff', '30°'], [M.flight(20, 60, 0), BALL, '60°']], s.p, { same: true }),
      saw: 'They landed in the <b>same place</b>, but not at the same time.', whyAsk: 'how can they end up in the same place?', why: [['trade', 'One has more sideways speed, and the other has more time', ''], ['time', 'They were in the air for the same time', 'Watch again. The 30° ball landed well before the 60° ball.']], whyRight: 'trade', because: 'The 30° ball is quick along the ground but lands soon. The 60° ball is slow along the ground but stays up longer. The two effects cancel exactly when the angles add to 90°.' },
    { title: 'Heavy or light?', intro: 'A tennis ball and a much heavier metal ball are launched at the same speed and angle. There is no air resistance.', ask: 'what happens?', options: [['heavy', 'The heavy ball falls short'], ['light', 'The light ball falls short'], ['same', 'They follow the same path']], right: 'same', secs: 5, draw: (g, s) => { const f = M.flight(16, 50, 0), v = race([[f, '#c3ced8', '']], s.p, { r: [17] }), p = M.at(f, s.p * f.t); dot(v.X(p.x), v.Y(p.y), 9, '#c8f04a'); if (G.on('labels')) text('grey: metal ball     green: tennis ball', 500, 70, 18, DIM); },
      saw: 'The two balls stayed together the whole way.', why: [['weight', 'The heavy ball is pulled harder, but it is also harder to accelerate', ''], ['none', 'Gravity pulls equally on both', 'The heavy ball has a bigger weight. But what else is bigger about it?']], whyRight: 'weight', because: 'Acceleration = weight ÷ mass = mg ÷ m = g. The mass cancels, so mass never appears in a projectile problem.' },
    { title: 'At the very top', intro: 'A ball is launched at 60°. Think about the moment it reaches its highest point.', ask: 'what is true at the top?', options: [['stop', 'It stops, and its acceleration is zero'], ['side', 'It still moves sideways, and its acceleration is still 9.8 down'], ['vel', 'It still moves sideways, and its acceleration is zero']], right: 'side', go: 'Launch and freeze at the top', secs: 5, draw: (g, s) => { const f = M.flight(18, 60, 0), v = view([[f.R, f.H + 3]], 880, 90); ground(v); const t = Math.min(1, s.p * 1.25) * f.tTop; curve(v, f, t, BALL, 3); launcher(v, 60, 0); velocity(v, f, t, 8, { on: true, force: s.p > 0.85 }); if (s.p > 0.85) chip(`vₓ = ${n1(f.vx)} m/s,  vᵧ = 0,  acceleration = 9.8 m s⁻² down`, 500, 480, { size: 19 }); },
      saw: 'The upward part is zero for an instant. The sideways part is the same as at launch, and the weight still acts.', whyAsk: 'how do we know the acceleration isn’t zero?', why: [['turn', 'If it were zero, the ball would keep going in a straight line sideways', ''], ['slow', 'Because it is moving slowly', 'Speed and acceleration are different things. What would happen next with no acceleration?']], whyRight: 'turn', because: 'The path bends down again, so the velocity is still changing. Gravity never switches off.' },
    { title: 'Is 45° always best?', intro: 'On level ground, 45° goes furthest. Now you launch at 20 m/s from the top of a <b>20 m cliff</b>.', ask: 'which angle lands furthest from the cliff?', options: [['low', '35°'], ['mid', '45°'], ['high', '55°']], right: 'low', secs: 6, draw: (g, s) => { race([[M.flight(20, 35, 20), BALL, '35°'], [M.flight(20, 45, 20), '#a0dcff', '45°'], [M.flight(20, 55, 20), '#ff9f6b', '55°']], s.p, { noflag: true, lift: 26 }); if (s.p >= 1) chip(`35°: ${n1(M.flight(20, 35, 20).R)} m    45°: ${n1(M.flight(20, 45, 20).R)} m    55°: ${n1(M.flight(20, 55, 20).R)} m`, 500, 510, { size: 20 }); },
      saw: 'The <b>35°</b> launch went furthest, though 45° was close.', why: [['free', 'The drop already gives extra time, so sideways speed is worth more', ''], ['grav', 'Gravity is weaker on top of a cliff', 'The change over 20 m is far too small to notice.']], whyRight: 'free', because: 'The 45° rule works only when the ball lands at the height it started from. Always check for a launch height before you use a shortcut.' },
  ], done: ['you tested six ideas about projectiles', 'Two motions, one clock, and only one force.'], next: ['Next: work it out', 'solve'] });

  // ---- 4. work it out -----------------------------------------------------------------------------
  const pickN = (r, a, b, s) => a + Math.floor(r() * (Math.round((b - a) / s) + 1)) * s;
  // Path above, two columns below. cols: [[step needed, text]] for each side. The path and the flag appear when the numbers are acted out.
  function sheet(f, s, left, right, o) {
    o = o || {}; const v0 = view([[f.R, f.H]], 860, 215), up = 210; G.ctx.save(); G.ctx.translate(0, -up); const v = v0; ground(v, 880); launcher(v, f.a, f.h, o.flat); if (o.flat && f.h) line([[v.X(0) - 62, v.Y(f.h) + 11], [v.X(0) + 4, v.Y(f.h) + 11]], '#a77c50', 6);
    const T = o.stop || f.t, t = s.p * T; if (s.p > 0) { curve(v, f, t, BALL, 3); if (s.over && !o.stop) flag(v, f.R, '', `your answer: ${n1(f.R)} m`); } else { dot(v.X(0), v.Y(f.h), 10, BALL); } if (s.p > 0) velocity(v, f, t, arrowScale(f)); else if (f.a) arrow(v.X(0), v.Y(f.h), v.X(0) + 95 * Math.cos(M.rad(f.a)), v.Y(f.h) - 95 * Math.sin(M.rad(f.a)), V, 5); else arrow(v.X(0), v.Y(f.h), v.X(0) + 95, v.Y(f.h), VX, 5); if (s.p === 0 && G.on('labels')) text('lands where?', 560, GY - 26, 22, GOLD, 'center', 800); G.ctx.restore();
    [[left, 'Sideways', VX, 40], [right, 'Up and down', VY, 515]].forEach(([l, t2, c, x]) => { box(x, 432, 445, 196, 12, '#12222f'); text(t2, x + 222, 452, 18, c, 'center', 800); l.forEach(([k, a, b], i) => text(s.k >= k ? a : b, x + 20, 482 + i * 28, 17, s.k >= k ? WHITE : '#7f97aa', 'left', 700)); });
  }
  const three = v => St.sci(v, 3);
  const makeFlat = r => { const h = pickN(r, 0.8, 1.8, 0.1), u = pickN(r, 2, 6, 0.5), f = M.flight(u, 0, h), hs = h.toFixed(1); return { title: 'Off the edge of a table', story: `A ball rolls off a table <b>${hs} m</b> high at <b>${u} ${ms}</b>. How far from the table does it land?`, steps: [
    { ask: 'What is the ball’s vertical velocity as it leaves the table?', options: [[`${u} m/s`, 'That is its sideways velocity. The table is flat, so is it moving up or down yet?'], ['0', ''], ['9.8 m/s', 'That is g, an acceleration.']], right: 1, work: 'It leaves flat, so u<sub>y</sub> = 0.' },
    { ask: 'How long does it take to fall?', answer: f.t, unit: 's', tip: `Use s = ½at² with s = ${hs} and a = 9.8. So t = √(2 × ${hs} ÷ 9.8).`, work: `t = √(2 × ${hs} ÷ 9.8) = ${three(f.t)} s` },
    { ask: 'How far along does it travel in that time?', answer: f.R, unit: 'm', tip: `Sideways speed never changes, so x = vₓt = ${u} × ${three(f.t)}.`, work: `x = ${u} × ${three(f.t)} = ${three(f.R)} m` }],
    runText: 'Roll the ball and check', secs: 4, ending: 'The ball landed on your flag. The height gave you the time, and the time gave you the distance.', draw: (g, s) => sheet(f, s, [[0, 'a = 0'], [0, `vₓ = ${u} m/s`], [2, `t = ${three(f.t)} s`, 't = ?'], [3, `x = ${three(f.R)} m`, 'x = vₓ t = ?']], [[0, 'a = 9.8 m s⁻² (down)'], [1, 'starts at 0 m/s', 'starts at ?'], [0, `falls ${hs} m`], [2, `t = ${three(f.t)} s`, 't = ?']], { flat: true }) }; };
  const makeLevel = r => { const u = pickN(r, 12, 28, 1), a = pickN(r, 25, 65, 5), f = M.flight(u, a, 0); return { title: 'Kicked from the ground', story: `A ball is kicked from level ground at <b>${u} ${ms}</b> at <b>${a}°</b>. Find its range and greatest height.`, steps: [
    { ask: 'Find the sideways part, vₓ', answer: f.vx, unit: 'm/s', tip: `vₓ = v cos θ = ${u} × cos ${a}°. Check that your calculator is in degrees.`, work: `vₓ = ${u} cos ${a}° = ${three(f.vx)} m/s` },
    { ask: 'Find the upward part, vᵧ', answer: f.vy, unit: 'm/s', tip: `vᵧ = v sin θ = ${u} × sin ${a}°.`, work: `vᵧ = ${u} sin ${a}° = ${three(f.vy)} m/s` },
    { ask: 'How long is it in the air?', answer: f.t, unit: 's', tip: `Time up = vᵧ ÷ 9.8. The way down takes just as long, so double it.`, work: `t = 2 × ${three(f.vy)} ÷ 9.8 = ${three(f.t)} s` },
    { ask: 'How high does it get?', answer: f.H, unit: 'm', tol: 0.02, tip: `At the top vᵧ = 0, so H = vᵧ² ÷ (2 × 9.8). Remember to square.`, work: `H = ${three(f.vy)}² ÷ 19.6 = ${three(f.H)} m` },
    { ask: 'What is its range?', answer: f.R, unit: 'm', tol: 0.02, tip: `Range = vₓ × t. Use the whole flight time.`, work: `R = ${three(f.vx)} × ${three(f.t)} = ${three(f.R)} m` }],
    runText: 'Kick it and check', secs: 5, ending: 'It landed on your flag.', draw: (g, s) => sheet(f, s, [[1, `vₓ = ${three(f.vx)} m/s`, `vₓ = ${u} cos ${a}° = ?`], [0, 'a = 0'], [3, `t = ${three(f.t)} s`, 't = ?'], [5, `R = ${three(f.R)} m`, 'R = vₓ t = ?']], [[2, `vᵧ = ${three(f.vy)} m/s`, `vᵧ = ${u} sin ${a}° = ?`], [0, 'a = −9.8 m s⁻²'], [3, `t = ${three(f.t)} s`, 't = ?'], [4, `H = ${three(f.H)} m`, 'H = ?']]) }; };
  const makeMid = r => { const u = pickN(r, 16, 26, 1), a = pickN(r, 35, 60, 5), f = M.flight(u, a, 0), t = +(f.tTop + (f.t - f.tTop) * (0.3 + 0.4 * r())).toFixed(1), p = M.at(f, t), v = Math.hypot(p.vx, p.vy), ang = Math.atan2(-p.vy, p.vx) * 180 / Math.PI; return { title: 'Velocity partway through', story: `A ball is launched at <b>${u} ${ms}</b> at <b>${a}°</b>. Find its velocity after <b>${t.toFixed(1)} s</b>.`, steps: [
    { ask: 'What is vₓ after that time?', answer: f.vx, unit: 'm/s', tip: `Nothing changes vₓ during the flight. It is still ${u} cos ${a}°.`, work: `vₓ = ${u} cos ${a}° = ${three(f.vx)} m/s, the whole way` },
    { ask: 'What is vᵧ after that time? Up is positive.', answer: p.vy, unit: 'm/s', tol: 0.03, tip: `Start with ${u} sin ${a}° = ${three(f.vy)}. Then take away 9.8 for each second: v = u + at.`, work: `vᵧ = ${three(f.vy)} − 9.8 × ${t.toFixed(1)} = ${three(p.vy)} m/s` },
    { ask: 'Which way is the ball going?', options: [['Up', 'Look at the sign of vᵧ.'], ['Down', '']], right: 1, work: 'vᵧ is negative, so it is on the way down.' },
    { ask: 'What is its speed?', answer: v, unit: 'm/s', tip: 'Put the two parts back together with Pythagoras: v = √(vₓ² + vᵧ²).', work: `v = √(${three(f.vx)}² + ${three(Math.abs(p.vy))}²) = ${three(v)} m/s` },
    { ask: 'At what angle below the horizontal?', answer: ang, unit: '°', tol: 0.03, tip: 'tan θ = size of vᵧ ÷ vₓ. Then use tan⁻¹.', work: `θ = tan⁻¹(${three(Math.abs(p.vy))} ÷ ${three(f.vx)}) = ${Math.round(ang)}°` }],
    runText: 'Fly it and freeze', secs: 4, ending: `At ${t.toFixed(1)} s the arrows match your answer: ${three(v)} m/s at ${Math.round(ang)}° below the horizontal. A velocity always needs a direction.`, draw: (g, s) => sheet(f, s, [[1, `vₓ = ${three(f.vx)} m/s`, 'vₓ = ?'], [0, 'a = 0, so it never changes']], [[0, `starts at ${u} sin ${a}° = ${three(f.vy)} m/s`], [0, 'a = −9.8 m s⁻²'], [2, `vᵧ = ${three(p.vy)} m/s after ${t.toFixed(1)} s`, `vᵧ after ${t.toFixed(1)} s = ?`]], { stop: t }) }; };
  const makeRoof = r => { const u = pickN(r, 10, 20, 1), a = pickN(r, 25, 50, 5), h = pickN(r, 6, 20, 1), f = M.flight(u, a, h), up = f.H - h, td = f.t - f.tTop; return { title: 'Thrown up from a roof', story: `A ball is thrown at <b>${u} ${ms}</b> at <b>${a}°</b> above the horizontal, from a roof <b>${h} m</b> high. How far from the building does it land?`, steps: [
    { ask: 'Find vₓ', answer: f.vx, unit: 'm/s', tip: `${u} × cos ${a}°.`, work: `vₓ = ${u} cos ${a}° = ${three(f.vx)} m/s` },
    { ask: 'Find vᵧ at launch', answer: f.vy, unit: 'm/s', tip: `${u} × sin ${a}°.`, work: `vᵧ = ${u} sin ${a}° = ${three(f.vy)} m/s` },
    { ask: 'How long does it take to reach the top?', answer: f.tTop, unit: 's', tip: 'Gravity takes away 9.8 m/s of upward velocity each second. Divide vᵧ by 9.8.', work: `t up = ${three(f.vy)} ÷ 9.8 = ${three(f.tTop)} s` },
    { ask: 'How far above the roof does it rise?', answer: up, unit: 'm', tol: 0.025, tip: 'H = vᵧ² ÷ 19.6.', work: `rise = ${three(f.vy)}² ÷ 19.6 = ${three(up)} m` },
    { ask: 'How long does it take to fall from the top to the ground?', answer: td, unit: 's', tol: 0.02, tip: `It falls the roof height plus the rise: ${h} + ${three(up)} m. It starts that fall with vᵧ = 0, so t = √(2s ÷ 9.8).`, work: `t down = √(2 × ${three(f.H)} ÷ 9.8) = ${three(td)} s` },
    { ask: 'How far along does it land?', answer: f.R, unit: 'm', tol: 0.025, tip: 'Add the two times. Then multiply by vₓ.', work: `x = ${three(f.vx)} × (${three(f.tTop)} + ${three(td)}) = ${three(f.R)} m` }],
    runText: 'Throw it and check', secs: 5, ending: 'It landed on your flag. This is the hardest kind of projectile question, and it was only two easy ones joined at the top.', draw: (g, s) => sheet(f, s, [[1, `vₓ = ${three(f.vx)} m/s`, 'vₓ = ?'], [0, 'a = 0'], [5, `t = ${three(f.t)} s in total`, 't = up + down = ?'], [6, `x = ${three(f.R)} m`, 'x = vₓ t = ?']], [[2, `vᵧ = ${three(f.vy)} m/s`, 'vᵧ = ?'], [3, `t up = ${three(f.tTop)} s`, 't up = ?'], [4, `rises ${three(up)} m above the roof`, 'rises ? above the roof'], [5, `t down = ${three(td)} s`, 't down = ?']]) }; };
  const demo = M.flight(20, 40, 0), demoFig = (k, p) => () => { head('worked example: 20 m/s at 40°'); sheet(demo, { k, p: p ? Math.min(1, G.clock % 5 / 4) : 0, over: false }, [[1, 'vₓ = 20 cos 40° = 15.3 m/s', 'vₓ = ?'], [2, 't = 2.62 s', 't = ?'], [3, 'R = 15.3 × 2.62 = 40.2 m', 'R = ?']], [[1, 'vᵧ = 20 sin 40° = 12.9 m/s', 'vᵧ = ?'], [2, 't = 2 × 12.9 ÷ 9.8 = 2.62 s', 't = ?']]); };
  const solve = Les.withHelp(St.solve({ title: 'Work it out', make: [makeFlat, makeLevel, makeMid, makeRoof], done: ['you can solve projectile problems', 'Split it, find the time, then find the distance.'], next: ['Next: the virtual prac', 'prac'] }), [
    { t: '1. Split the launch velocity', p: '<p>A ball is launched at 20 m s<sup>−1</sup> at 40° from level ground. How far does it go?</p><p>Sideways: 20 cos 40° = <b>15.3 m s<sup>−1</sup></b>. Upwards: 20 sin 40° = <b>12.9 m s<sup>−1</sup></b>.</p>', fig: demoFig(1) },
    { t: '2. Use the up-and-down column for time', p: '<p>Gravity takes away 9.8 m s<sup>−1</sup> every second. So the ball rises for 12.9 ÷ 9.8 = 1.31 s, and falls for the same time.</p><p>Total: <b>2.62 s</b>.</p>', fig: demoFig(2) },
    { t: '3. Carry the time across', p: '<p>Sideways speed never changes, so distance = speed × time = 15.3 × 2.62 = <b>40.2 m</b>.</p><p>Time is the only number that crosses between the columns. Keep a few extra digits in your calculator and round at the end.</p>', fig: demoFig(3, true) },
  ]);

  // ---- 5. virtual prac ----------------------------------------------------------------------------
  const BENCH = 0.90, GAP = 0.300, RUNS = [['A', 1.24], ['B', 1.78], ['C', 2.35]], jig = s => 1 + (Math.random() + Math.random() + Math.random() - 1.5) / 1.5 * s;
  const fresh = () => ({ times: [], pred: '', predOk: null, marks: [], read: '', readOk: null, msg: '' });
  const Pr = { i: 0, r: RUNS.map(fresh), p: 0, on: '', done: false };
  const tr = () => Pr.r[Pr.i], vAvg = r => GAP / (r.times.reduce((a, b) => a + b, 0) / r.times.length), fallT = Math.sqrt(2 * BENCH / M.g), mean = l => l.reduce((a, b) => a + b, 0) / l.length;
  const prac = {
    draw(dt) {
      const r = tr(), u = RUNS[Pr.i][1], f = M.flight(u, 0, BENCH), v = view([[1.35, 1]], 620, 90), Xb = 300, s = 480, X = x => Xb + x * s, Y = y => GY - y * s;
      if (Pr.on) { Pr.p += dt / (Pr.on === 'time' ? 1.6 : 2.2); if (Pr.p >= 1) { Pr.p = 0; if (Pr.on === 'time') { r.times.push(+(GAP / u * jig(0.025)).toFixed(3)); Pr.on = ''; } else { r.marks.push(+(f.R * 0.985 * jig(0.025)).toFixed(3)); if (r.marks.length >= 5) Pr.on = ''; } G.render(); } }
      head(`release point ${RUNS[Pr.i][0]}`); G.ctx.fillStyle = K.grad(0, GY, 0, 640, '#4a4238', '#2a2520'); G.ctx.fillRect(0, GY, 1000, 80); box(30, Y(BENCH) + 9, Xb - 30, 16, 2, '#a77c50'); box(60, Y(BENCH) + 25, 14, GY - Y(BENCH) - 25, 1, '#7a5a3a'); box(Xb - 50, Y(BENCH) + 25, 14, GY - Y(BENCH) - 25, 1, '#7a5a3a');
      const yb = Y(BENCH) + 9, ramp = [[44, yb - 80], [78, yb - 40], [112, yb - 14], [140, yb - 2], [Xb, yb - 2]]; line(ramp, '#c3ced8', 5); RUNS.forEach(([n], i) => { const q = ramp[2 - i]; dot(q[0], q[1] - 14, 4, i === Pr.i ? GOLD : '#6d849a'); text(n, q[0] - 14, q[1] - 24, 16, i === Pr.i ? GOLD : DIM); });
      const g1 = Xb - GAP * s, g2 = Xb - 4; [g1, g2].forEach(x => { line([[x, yb - 4], [x, yb - 44]], '#e5484d', 3); box(x - 9, yb - 54, 18, 12, 3, '#46515e'); }); if (G.on('labels')) { text('two light gates, 0.300 m apart', (g1 + g2) / 2 + 10, yb - 72, 15, WHITE); text('0.90 m', Xb - 74, (yb + GY) / 2, 17, WHITE, 'right'); line([[Xb, yb + 20], [Xb, GY]], 'rgba(255,255,255,.4)', 1.5, [4, 5]); dot(Xb, GY - 6, 6, '#c3ced8'); text('plumb line', Xb + 8, GY - 60, 14, DIM, 'left'); }
      for (let c = 0; c <= 140; c += 10) { const x = X(c / 100); line([[x, GY], [x, GY + (c % 50 ? 8 : 14)]], '#fff', 1.5); if (c % 20 === 0) text(String(c), x, GY + 26, 14, '#e8e0d0'); } text('distance from the plumb line (cm)', X(0.7), GY + 48, 15, '#e8e0d0');
      if (r.predOk) { const px = X(+r.pred); box(px - 34, GY - 5, 68, 6, 1, '#f5f5f0'); if (!r.marks.length) flag({ X }, +r.pred, '#e5484d', 'your prediction'); }
      r.marks.forEach(m => dot(X(m), GY - 2, 4, '#1a1a1a'));
      let bx = ramp[2 - Pr.i][0], by = ramp[2 - Pr.i][1] - 12; if (Pr.on) { const p = Pr.p, a = Pr.on === 'time' ? 1 : 0.45; if (p < a) { const w = p / a; const n = 2 - Pr.i, pts = ramp.slice(n), tot = pts.length - 1, e = Math.pow(w, 1.4) * tot, k = Math.min(tot - 1, Math.floor(e)); bx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (e - k); by = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (e - k) - 11; } else { const q = M.at(f, (p - a) / (1 - a) * f.t); bx = X(q.x); by = Y(q.y); } } dot(bx, by, 9, '#c3ced8'); dot(bx - 3, by - 3, 3, '#fff');
      if (r.marks.length >= 5) { const m = mean(r.marks), lo = Math.floor(m * 100) - 4, z = 40, x0 = 600; box(x0 - 20, 70, 380, 130, 12, '#f5f5f0'); text('close-up of the paper', x0 + 170, 90, 15, '#333'); G.ctx.save(); G.ctx.beginPath(); G.ctx.rect(x0 - 20, 70, 380, 130); G.ctx.clip(); for (let c = 0; c <= 9; c++) for (let k = 0; k < 10; k++) { const x = x0 + (c + k / 10) * z; line([[x, 200], [x, k ? (k === 5 ? 182 : 188) : 174]], '#333', k ? 1 : 2); if (!k) text(String(lo + c), x, 164, 15, '#333'); } r.marks.forEach((q, i) => dot(x0 + (q * 100 - lo) * z, 118 + (i % 3) * 11, 5, '#1a1a1a')); G.ctx.restore(); }
    },
    side() {
      if (Pr.done) {
        return `<h2>Your results</h2>${table()}` + quiz('p1', 'Were the balls usually a little short of the prediction? What could cause that?', [['Gravity was stronger than usual', 'g doesn’t change from day to day.'], ['The ball lost a little speed to friction and air', '']], 1, 'It slows slightly after the light gates and in the air, so it lands a little early.') + (quiz.ok('p1') ? quiz('p2', 'Why release the ball five times from the same mark?', [['The middle of the cluster averages out small random differences', ''], ['It makes the ball go further', 'Each release is the same. Think about how spread out the marks were.']], 0, 'More repeats and the average give a more reliable result.') : '') + (quiz.ok('p2') ? quiz('p3', 'The faster ball landed further away. Did it take longer to land?', [['Yes', 'Which column decides the time?'], ['No, the bench height is the same', '']], 1, `Every ball took about ${n2(fallT)} s to fall 0.90 m.`) + (quiz.ok('p3') ? G.finished('you predicted a landing spot and tested it', 'Now you know what to expect in the real prac.') : '') : '');
      }
      const r = tr(), n = r.times.length; let h = `<p class="small muted">Release point ${Pr.i + 1} of 3</p><h2>Predict where it lands</h2><h3>1. Measure the launch speed</h3><p>The gates time the ball over the last <b>0.300 m</b> of the bench.</p>${row(btn('data-time="1"', n < 3 ? `Time it (${n} of 3)` : 'Timed 3 times', false, n >= 3 || !!Pr.on))}`;
      if (n) h += `<p>Times: ${r.times.map(t => t.toFixed(3) + ' s').join(', ')}</p>`; if (n < 3) return h;
      h += `<p>Average time = ${mean(r.times).toFixed(3)} s, so vₓ = 0.300 ÷ ${mean(r.times).toFixed(3)} = <b>${n2(vAvg(r))} ${ms}</b></p><h3>2. Predict the landing distance</h3>`;
      if (!r.predOk) return h + `<p>The bench is 0.90 m high. Find the time to fall. Then find the distance.</p><div class="field"><input id="pred" inputmode="decimal" aria-label="Predicted distance in metres" value="${r.pred}"> m ${btn('data-pred="1"', 'Mark the floor')}</div>${r.msg ? fb('bad', r.msg) : ''}`;
      h += `<p>t = √(2 × 0.90 ÷ 9.8) = ${three(fallT)} s, and x = ${n2(vAvg(r))} × ${three(fallT)} = <b>${three(vAvg(r) * fallT)} m</b></p><h3>3. Test it</h3>${row(btn('data-drop="1"', r.marks.length >= 5 ? 'Released 5 times' : Pr.on ? `Releasing… (${r.marks.length} of 5)` : 'Put down carbon paper and release 5 times', false, r.marks.length >= 5 || !!Pr.on))}`;
      if (r.marks.length < 5) return h;
      if (!r.readOk) return h + `<h3>4. Read the result</h3><p>Use the close-up ruler. Estimate the <b>middle</b> of the five marks, in <b>centimetres</b>.</p><div class="field"><input id="read" inputmode="decimal" aria-label="Middle of the marks in centimetres" value="${r.read}"> cm ${btn('data-read="1"', 'Record')}</div>${r.msg ? fb('bad', r.msg) : ''}`;
      return h + table() + row(btn('data-nextrun="1"', Pr.i < 2 ? `Next: release point ${RUNS[Pr.i + 1][0]}` : 'See all my results'));
    },
    input(el) { if (el.id === 'pred') tr().pred = el.value; if (el.id === 'read') tr().read = el.value; },
    click(d) {
      quiz.on(d); const r = tr(); if (d.time && r.times.length < 3) { Pr.on = 'time'; Pr.p = 0; } if (d.drop) { Pr.on = 'drop'; Pr.p = 0; }
      if (d.pred) { const v = St.read(r.pred), x = vAvg(r) * fallT; if (Number.isNaN(v)) r.msg = 'Type a number in metres, such as 0.55.'; else if (St.near(v, x, 0.025)) { r.predOk = true; r.msg = ''; r.pred = String(v); } else r.msg = St.near(v, x * 100, 0.025) ? 'That looks right in centimetres. Give it in metres.' : `Not yet. First the time to fall: t = √(2 × 0.90 ÷ 9.8). Then x = ${n2(vAvg(r))} × t.`; }
      if (d.read) { const v = St.read(r.read), x = mean(r.marks) * 100; if (Number.isNaN(v)) r.msg = 'Type a number in centimetres.'; else if (Math.abs(v - x) <= 0.9) { r.readOk = true; r.msg = ''; r.read = String(v); } else r.msg = Math.abs(v * 100 - x) <= 0.9 ? 'That looks right in metres. Give it in centimetres.' : 'Look again at the close-up. Each numbered line is 1 cm.'; }
      if (d.nextrun) { if (Pr.i < 2) Pr.i++; else Pr.done = true; } if (d.again) { ['p1', 'p2', 'p3'].forEach(quiz.forget); Object.assign(Pr, { i: 0, r: RUNS.map(fresh), p: 0, on: '', done: false }); }
    },
  };
  const table = () => `<table class="t"><tr><th>Release</th><th>vₓ (${ms})</th><th>Predicted (m)</th><th>Measured (m)</th><th>Difference</th></tr>${Pr.r.map((r, i) => (r.readOk ? `<tr><td>${RUNS[i][0]}</td><td>${n2(vAvg(r))}</td><td>${(+r.pred).toFixed(3)}</td><td>${(+r.read / 100).toFixed(3)}</td><td>${n1(Math.abs(+r.read / 100 - +r.pred) / +r.pred * 100)}%</td></tr>` : '')).join('')}</table>`;

  G.start({ modes: { start, drop: dropped, fly, predict, solve, prac } });
})();
