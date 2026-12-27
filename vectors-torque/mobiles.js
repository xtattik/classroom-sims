// Vectors and Torque Lab: hanging mobiles, centre of mass, and the work needed to tip a box.
(function (root) {
  'use strict';
  const M = root.VecModel, D = root.VecDraw, S = root.Stage, P = root.Poe, K = root.VecKit, { C } = D, { put, slider, parts, goals, all, read, title, pick, round, btn, row, fb } = K;
  const { text, line, box, dot } = S;
  const chip = (t, x, y, o) => D.chip(t, x, y, Object.assign({ size: 17 }, o));

  // ---- drawing a three beam mobile ---------------------------------------------------------
  // o: { arms:[[left, right] top, middle, bottom], tilt:[degrees], labels:[known, W1, W2, W3], dims }
  function mobileScene(o) {
    const u = 30, tilt = o.tilt || [0, 0, 0], c = S.ctx; c.save(); c.translate(500, 56); c.scale(1.32, 1.32); c.translate(-500, -56);
    const beam = (top, i) => {
      const [l, r] = o.arms[i], t = tilt[i] * M.RAD, c = Math.cos(t), s = Math.sin(t), at = [top[0], top[1] + 60];
      const L = [at[0] - l * u * c, at[1] - l * u * s], R = [at[0] + r * u * c, at[1] + r * u * s];
      line([top, at], '#cfe3ee', 2); line([L, R], '#e8c48a', 9); dot(at[0], at[1], 7, C.NET);
      if (S.on('labels')) { chip(`${l} m`, (L[0] + at[0]) / 2, (L[1] + at[1]) / 2 - 22); chip(`${r} m`, (R[0] + at[0]) / 2, (R[1] + at[1]) / 2 - 22); }
      return [L, R];
    };
    const weight = (top, len, label, col) => { const y = top[1] + len; line([top, [top[0], y]], '#cfe3ee', 2); box(top[0] - 40, y, 80, 52, 10, col); text(label, top[0], y + 27, 17, '#fff', 'center', 800); };
    box(360, 56, 280, 18, 4, '#41576d');
    const [aL, aR] = beam([500, 74], 0), [bL, bR] = beam(aL, 1), [cL, cR] = beam(bR, 2);
    weight(aR, 22, o.labels[3], '#9a7ba8'); weight(bL, 70, o.labels[2], '#6a9a7b'); weight(cL, 90, o.labels[0], '#5b7ea6'); weight(cR, 90, o.labels[1], '#c07a4a'); c.restore();
  }

  // ---- 1. build a mobile that hangs level --------------------------------------------------
  const ARMS = [[4, 6], [6, 3], [4, 6]], KNOWN = 30;
  const B = { w1: 40, w2: 40, w3: 40, tilt: [0, 0, 0], got: {} };
  const lean = () => M.mobileTorques(ARMS, KNOWN, B.w1, B.w2, B.w3);
  const LEVEL = [
    { key: 'c', name: 'Level the bottom beam', tip: 'It only cares about the two weights on it.', found: '30 N × 4 m = 20 N × 6 m.', ok: t => Math.abs(t[2]) < 1e-6 },
    { key: 'b', name: 'Level the middle beam too', tip: 'Its right-hand string carries everything below it.', found: 'The bottom beam and both its weights act as one 50 N weight.', ok: t => Math.abs(t[2]) < 1e-6 && Math.abs(t[1]) < 1e-6 },
    { key: 'a', name: 'Level all three beams', tip: 'Work from the bottom up.', found: 'Each beam carries the total of everything hanging under it.', ok: t => t.every(v => Math.abs(v) < 1e-6) },
  ];
  const tSay = () => { const t = lean(); return ['Top', 'Middle', 'Bottom'].map((n, i) => `${n}: <b>${Math.abs(t[i]) < 1e-6 ? 'level' : t[i] > 0 ? 'right side drops' : 'left side drops'}</b>`).join('<br>'); };
  const build = {
    draw(dt) {
      const t = lean(), e = Math.min(1, dt * 6);
      B.tilt = B.tilt.map((v, i) => v + (Math.max(-9, Math.min(9, t[i] / 8)) - v) * e);
      mobileScene({ arms: ARMS, tilt: B.tilt, labels: [`${KNOWN} N`, `${B.w1} N`, `${B.w2} N`, `${B.w3} N`] }); title('Build a mobile');
    },
    side() {
      LEVEL.forEach(g => { if (g.ok(lean())) B.got[g.key] = true; });
      return `<h2>Build a mobile</h2><p>The beams weigh nothing. Choose the three weights so that every beam hangs level. The blue weight is fixed at ${KNOWN} N.</p>${slider('v_w1', 'Orange weight', B.w1, 5, 80, 5, ' N')}${slider('v_w2', 'Green weight', B.w2, 5, 80, 5, ' N')}${slider('v_w3', 'Purple weight', B.w3, 5, 80, 5, ' N')}<div class="fb info" id="mSay">${tSay()}</div>${goals(LEVEL, B.got)}${all(LEVEL, B.got) ? S.finished('your mobile hangs level', 'On each beam, weight × distance is the same on both sides.') : ''}`;
    },
    input(el) { if (read(el, B)) put('mSay', tSay()); },
    click(d) { if (d.again) { B.got = {}; B.w1 = B.w2 = B.w3 = 40; } },
  };

  // ---- 2. find the unknown weights ---------------------------------------------------------
  const n1 = v => `${round(v, 1)} N`;
  function question(arms, known, which, title_) {
    const w = M.mobile(arms, known), ans = w[which], under = known + w[1], letter = ['', 'W₁', 'W₂', 'W₃'];
    const story = ['', `The blue weight is <b>${known} N</b> and every beam hangs level. The beams weigh nothing. Start with the lowest beam.`, `The same mobile. You found W₁ = <b>${n1(w[1])}</b>.`, `The same mobile, with W₁ = <b>${n1(w[1])}</b> and W₂ = <b>${n1(w[2])}</b>.`][which];
    const [a, b, c] = arms;
    const work = ['', `${known} × ${c[0]} = W₁ × ${c[1]}, so W₁ = <b>${n1(w[1])}</b>.`, `The right string carries ${known} + ${round(w[1], 1)} = ${n1(under)}. W₂ × ${b[0]} = ${round(under, 1)} × ${b[1]}, so W₂ = <b>${n1(w[2])}</b>.`, `The left string carries ${round(under, 1)} + ${round(w[2], 1)} = ${n1(under + w[2])}. That × ${a[0]} = W₃ × ${a[1]}, so W₃ = <b>${n1(w[3])}</b>.`][which];
    return () => ({ title: title_ || `Find ${letter[which]}`, story, ask: `What is ${letter[which]}?`, answer: round(ans, 1), unit: 'N', tol: 0.3, tip: which === 1 ? 'Weight × distance on the left equals weight × distance on the right.' : 'A string carries the total weight of everything hanging below it.', work,
      draw: (g, st) => mobileScene({ arms, labels: [`${known} N`, ...[1, 2, 3].map(i => (i < which || (i === which && st.solved) ? n1(w[i]) : letter[i]))] }) });
  }
  const A1 = [[4, 5], [7, 4], [7, 9]], A2 = [[6, 4], [3, 5], [8, 4]];
  const beamQ = () => ({ title: 'A beam with weight', story: 'A uniform <b>20 N</b> beam is 6 m long. It hangs from a string <b>2 m</b> from its left end, with a weight on the left end to keep it level.', ask: 'What is the weight on the left end?', answer: 10, unit: 'N', tol: 0.2, tip: 'The beam’s whole weight acts at its centre of mass, the middle. How far is that from the string?', work: 'The centre is 3 m from the left end, so 1 m right of the string. W × 2 = 20 × 1, so W = <b>10 N</b>.',
    draw: (g, st) => { box(280, 90, 100, 16, 4, '#41576d'); line([[330, 106], [330, 260]], '#cfe3ee', 2); line([[170, 260], [650, 260]], '#e8c48a', 14); line([[170, 260], [170, 340]], '#cfe3ee', 2); box(130, 340, 80, 52, 10, '#5b7ea6'); text(st.solved ? '10 N' : 'W', 170, 367, 18, '#fff', 'center', 800); dot(330, 260, 7, C.NET); chip('2 m', 250, 232); chip('6 m long, 20 N', 560, 232); if (st.solved || st.hint) { D.arrow(410, 262, { x: 0, y: -20 }, 5, C.W || '#5cc0ff', 9); chip('20 N acts at the middle, 1 m from the string', 470, 392); } } });
  const mystery = P.numbers({ title: 'Mystery weights', next: null, done: ['you solved two mobiles and a heavy beam', 'Start where only one thing is unknown, and carry the total up.'], make: [question(A1, 41, 1), question(A1, 41, 2), question(A1, 41, 3), question(A2, 24, 1, 'A new mobile'), question(A2, 24, 2), question(A2, 24, 3), beamQ] });

  // ---- 3. centre of mass --------------------------------------------------------------------
  const R = { m1: 2, m2: 6, x: 2, tilt: 0, got: {} };
  const com = () => M.centreOfMass([[R.m1, 0], [R.m2, 4]]);
  const COM = [
    { key: 'bal', name: 'Balance the rod', tip: 'Slide the string until the rod is level.', found: 'The string is now directly above the <b>centre of mass</b>.', ok: () => Math.abs(R.x - com()) < 0.051 },
    { key: 'mid', name: 'Balance it with the string exactly in the middle', tip: 'Change the masses.', found: 'With equal masses, the centre of mass is halfway.', ok: () => R.x === 2 && Math.abs(com() - 2) < 0.051 },
    { key: 'near', name: 'Balance it with the string only 0.5 m from mass A', tip: 'A must be much heavier.', found: 'The centre of mass sits close to the heavy end: 7 times the mass at one seventh of the distance.', ok: () => Math.abs(R.x - 0.5) < 1e-6 && Math.abs(com() - 0.5) < 0.051 },
  ];
  const rSay = () => { const d = com() - R.x; return Math.abs(d) < 0.051 ? '<b>Level.</b> The centre of mass is under the string.' : `The <b>${d > 0 ? 'right' : 'left'}</b> side drops. The centre of mass is ${d > 0 ? 'to the right' : 'to the left'} of the string.`; };
  const centre = {
    draw(dt) {
      const goal = Math.max(-12, Math.min(12, (com() - R.x) * 14)); R.tilt += (goal - R.tilt) * Math.min(1, dt * 6);
      const t = R.tilt * M.RAD, u = 140, X = 220 + R.x * u, y = 300, end = d => [X + (d - R.x) * u * Math.cos(t), y + (d - R.x) * u * Math.sin(t)];
      box(X - 50, 100, 100, 16, 4, '#41576d'); line([[X, 116], [X, y]], '#cfe3ee', 2); const a = end(0), b = end(4); line([a, b], '#e8c48a', 10);
      [[a, R.m1, 'A', '#5b7ea6'], [b, R.m2, 'B', '#c07a4a']].forEach(([p, m, n, col]) => { const r = 16 + m * 3; dot(p[0], p[1], r, col); text(n, p[0], p[1], 18, '#fff', 'center', 800); if (S.on('numbers')) chip(`${m} kg`, p[0], p[1] + r + 22); });
      dot(X, y, 7, C.NET); if (S.on('labels')) chip(`string ${R.x.toFixed(1)} m from A`, X, 190);
      if (Math.abs(com() - R.x) < 0.051) { const p = end(com()); line([[p[0], p[1]], [p[0], 470]], C.NET, 2, [7, 7]); chip('centre of mass', p[0], 490, { col: C.NET }); }
      title('Find the centre of mass'); put('rSay', rSay());
    },
    side() {
      COM.forEach(g => { if (g.ok()) R.got[g.key] = true; });
      return `<h2>Centre of mass</h2><p>The <b>centre of mass</b> is the one point where all the mass seems to act. Hang something from a string directly above that point and it stays level. The rod is 4 m long and weighs nothing.</p>${slider('v_m1', 'Mass A', R.m1, 1, 14, 1, ' kg')}${slider('v_m2', 'Mass B', R.m2, 1, 14, 1, ' kg')}${slider('v_x', 'String’s distance from A', R.x, 0, 4, 0.1, ' m')}<div class="fb info" id="rSay">${rSay()}</div>${goals(COM, R.got)}${all(COM, R.got) ? S.finished('you found the balance point three ways', 'Centre of mass = (m₁x₁ + m₂x₂) ÷ (m₁ + m₂).') : ''}`;
    },
    input(el) { read(el, R); },
    click(d) { if (d.again) { R.got = {}; R.m1 = 2; R.m2 = 6; R.x = 2; } },
  };

  // ---- 4. tipping a box: work raises the centre of mass -------------------------------------
  const T = { w: 1, h: 1.6, a: 0, fall: false, got: {} }, MASS = 20;
  const tipDeg = () => M.tipping(T.w, T.h, 0).limit;
  const tipNow = () => M.tipping(T.w, T.h, T.a);
  const jSay = () => { const r = tipNow(); return `Centre of mass lifted by <b>${Math.max(0, r.rise).toFixed(2)} m</b>.<br>Work done so far: ${MASS} × 9.8 × ${Math.max(0, r.rise).toFixed(2)} = <b>${Math.round(MASS * 9.8 * Math.max(0, r.peak))} J</b>.${r.over ? '<br><b>Past the corner: it falls over by itself.</b>' : ''}`; };
  const TIP = [
    { key: 'tip', name: 'Tip the box over', tip: 'Keep tilting.', found: 'It goes once the centre of mass passes over the bottom corner.', ok: () => tipNow().over },
    { key: 'early', name: 'Make a box that tips before 25°', tip: 'Think tall and narrow.', found: 'A high centre of mass over a narrow base needs very little tilt.', ok: () => tipNow().over && tipDeg() < 25 },
    { key: 'hard', name: 'Make a box that needs more than 45° to tip', tip: 'Think short and wide.', found: 'This is why racing cars are low and wide.', ok: () => tipNow().over && tipDeg() > 45 },
  ];
  const tip = {
    draw() {
      const u = 180, x = 560, y = 520, over = tipNow().over, a = (over ? 90 : T.a) * M.RAD, c = S.ctx;
      box(16, y, 968, 14, 4, '#41576d');
      c.save(); c.translate(x, y); c.rotate(a); box(-T.w * u, -T.h * u, T.w * u, T.h * u, 6, '#8a6b48'); line([[-T.w * u, -T.h * u], [0, 0]], 'rgba(255,255,255,.18)', 2); c.restore();
      const cx = x + (-T.w / 2 * Math.cos(a) + T.h / 2 * Math.sin(a)) * u, cy = y - (T.w / 2 * Math.sin(a) + T.h / 2 * Math.cos(a)) * u, y0 = y - T.h / 2 * u;
      line([[x - T.w * u - 40, y0], [x + 40, y0]], 'rgba(255,255,255,.4)', 1.5, [6, 6]); line([[cx, cy], [cx, y]], C.NET, 2, [6, 6]); dot(cx, cy, 10, C.NET); dot(x, y, 7, '#ff7f8c');
      if (S.on('labels')) { chip('centre of mass', cx, cy - 28, { col: C.NET }); chip('pivot', x + 12, y + 32); }
      title(`Tip a ${MASS} kg box`);
    },
    side() {
      TIP.forEach(g => { if (g.ok()) T.got[g.key] = true; });
      return `<h2>Tip a box</h2><p>To tip a box you must lift its centre of mass. Lifting takes <b>work</b>: W = mgΔh, measured in joules (J).</p>${slider('v_w', 'Width', T.w, 0.4, 2, 0.2, ' m')}${slider('v_h', 'Height', T.h, 0.4, 2.2, 0.2, ' m')}${slider('v_a', 'Tilt', T.a, 0, 75, 1, '°')}<div class="fb info" id="jSay">${jSay()}</div>${goals(TIP, T.got)}${all(TIP, T.got) ? S.finished('you know what makes something stable', 'A low centre of mass and a wide base mean more tilt, and more work, before it falls.') : ''}`;
    },
    input(el) { if (read(el, T)) { if (el.id !== 'v_a') { T.a = 0; const s = document.getElementById('v_a'); if (s) { s.value = 0; put('v_aOut', '0°'); } } put('jSay', jSay()); } },
    click(d) { if (d.again) { T.got = {}; T.a = 0; } },
  };

  root.VecModes.mobile = parts([['build', 'Build a mobile', build], ['mystery', 'Mystery weights', mystery], ['centre', 'Centre of mass', centre], ['tip', 'Tip a box', tip]]);
})(window);
