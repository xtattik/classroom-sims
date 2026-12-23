// Start here, the reaction timer and the reflex arc builder.
(function () {
  'use strict';
  const N = window.NerveModel, G = window.Stage, L = window.HomeoLessons;
  const { text, line, box, dot } = G;

  // ---- reaction time (ruler drop) ------------------------------------------------------------
  const CONDS = { watch: 'Just watching', decide: 'Deciding', busy: 'Distracted' };
  const rx = { cond: 'watch', phase: 'idle', at: 0, t0: 0, fell: 0, go: true, sum: null, answering: false, deadline: 0, timer: 0,
    res: { watch: [], decide: [], busy: [] }, msg: '', solved: false, calcMsg: '', why: null };
  const now = () => performance.now() / 1000;
  const newSum = () => {
    const a = 12 + Math.floor(Math.random() * 30), b = 5 + Math.floor(Math.random() * 9), c = 3 + Math.floor(Math.random() * 7), right = a + b - c;
    return { q: `${a} + ${b} − ${c}`, right, options: G.shuffle([right, right + 1 + Math.floor(Math.random() * 3), right - 2]) };
  };
  const caught = k => rx.res[k].filter(r => r.cm !== null).map(r => r.cm);
  const allCaught = () => Object.keys(CONDS).flatMap(caught);
  // The sum has to be answered straight away, so it can't be worked out afterwards.
  function answer(value) {
    if (!rx.answering) return;
    rx.answering = false; clearTimeout(rx.timer);
    const r = rx.sum.entry, mark = value === null ? 'too slow' : value === rx.sum.right ? 'right' : 'wrong';
    if (r) r.sum = mark;
    rx.msg += { right: ' Sum: correct.', wrong: ` Sum: wrong, it was ${rx.sum.right}.`, 'too slow': ` Sum: out of time, it was ${rx.sum.right}.` }[mark];
    G.render();
  }
  function ready() {
    if (rx.answering) return;
    rx.phase = 'waiting'; rx.at = now() + 1.5 + Math.random() * 3; rx.fell = 0; rx.msg = '';
    rx.go = rx.cond !== 'decide' || Math.random() < 0.65;
    rx.sum = rx.cond === 'busy' ? newSum() : null;
  }
  // entry: the result to keep, or null when the drop doesn't count
  function land(cm, msg, entry) {
    rx.phase = 'done'; rx.fell = cm; rx.msg = msg;
    if (entry) rx.res[rx.cond].push(entry);
    if (rx.sum) {
      rx.sum.entry = entry || null; rx.answering = true; rx.deadline = now() + N.ANSWER_SECONDS;
      rx.timer = setTimeout(() => answer(null), N.ANSWER_SECONDS * 1000);
    }
    G.render();
  }
  function grab() {
    if (G.mode !== 'reaction') return;
    if (rx.phase === 'waiting') { rx.phase = 'done'; rx.msg = 'Too early: the ruler hadn’t dropped. That one doesn’t count.'; return G.render(); }
    if (rx.phase !== 'falling') return;
    const cm = N.dropAfter(now() - rx.t0);
    if (!rx.go) return land(cm, 'That one said LEAVE IT. It doesn’t count, so try again.');
    if (cm >= N.RULER) return land(N.RULER, 'It got away.', { cm: null });
    land(cm, `Caught after ${Math.round(cm)} cm.`, { cm: Math.round(cm) });
  }
  function hand(x, y, open) {
    const gap = open ? 46 : 26;
    box(x - gap - 90, y - 16, 90, 32, 16, '#e8b48f'); box(x + gap, y - 16, 90, 32, 16, '#e8b48f');
    box(x - gap - 110, y - 26, 40, 90, 18, '#d99f7a');
  }
  function drawReaction() {
    if (rx.phase === 'waiting' && now() >= rx.at) { rx.phase = 'falling'; rx.t0 = now(); }
    if (rx.phase === 'falling') {
      rx.fell = N.dropAfter(now() - rx.t0);
      if (rx.fell >= N.RULER) land(N.RULER, rx.go ? 'It got away: recorded as a miss.' : 'Good: you left it alone.', rx.go ? { cm: null } : null);
    }
    const x = 190, grip = 430, k = 6, zero = grip + rx.fell * k;
    box(x - 22, zero - N.RULER * k, 44, N.RULER * k, 4, '#f2d98a');
    for (let cm = 0; cm <= N.RULER; cm++) {
      const y = zero - cm * k; if (y < -5 || y > 645) continue;
      line([[x - 22, y], [x - (cm % 5 ? 14 : 6), y]], '#40382a', 1);
      if (cm % 5 === 0) text(String(cm), x + 8, y, 13, '#40382a');
    }
    if (rx.cond === 'decide' && rx.phase !== 'idle' && rx.phase !== 'waiting') {
      box(x - 80, 40, 160, 54, 12, rx.go ? '#1971c2' : '#c2640c');
      text(rx.go ? 'CATCH' : 'LEAVE IT', x, 68, 26, '#fff', 'center', 800);
    }
    hand(x, grip, rx.phase !== 'done' || rx.fell >= N.RULER || !rx.go);
    line([[x + 120, grip], [x + 190, grip]], '#ffd166', 2, [5, 4]);
    text('read here', x + 155, grip - 14, 14, '#ffd166');
    if (rx.sum && (rx.phase === 'waiting' || rx.phase === 'falling')) { box(440, 40, 520, 70, 14, '#24384c'); text(`Work it out now:  ${rx.sum.q} = ?`, 700, 75, 26, '#fff', 'center', 700); }
    if (rx.answering) {
      const left = Math.max(0, rx.deadline - now());
      text(`Pick your answer: ${Math.ceil(left)} s`, 700, 62, 24, '#ffd166', 'center', 800);
      box(540, 90, 320, 12, 6, '#24384c');
      if (left > 0.05) box(540, 90, 320 * left / N.ANSWER_SECONDS, 12, 6, '#ffd166');
    }
    const status = { idle: 'Press Ready', waiting: 'Wait for it…', falling: '', done: rx.msg }[rx.phase];
    text(status, 700, 160, rx.cond === 'busy' ? 18 : 22, '#eef6fb', 'center', 750);
    // results so far: one column per condition, a dot for each catch and a bar at the average
    const X = 450, Y = 590, H = 320;
    box(420, 200, 550, 430, 14, '#0f1f30');
    text('how far it fell (cm) · lower is faster', 695, 225, 15, '#cfe3ef');
    const top = Math.max(40, Math.ceil(Math.max(0, ...allCaught()) / 10) * 10);
    const py = cm => Y - cm / top * H;
    for (let v = 0; v <= top; v += top > 100 ? 20 : 10) { line([[X, py(v)], [950, py(v)]], 'rgba(255,255,255,.08)', 1); text(String(v), X - 8, py(v), 12, '#9fb4c6', 'right'); }
    Object.entries(CONDS).forEach(([key, label], i) => {
      const cx = 540 + i * 160, a = caught(key);
      text(label, cx, Y + 22, 15, key === rx.cond ? '#ffd166' : '#cfe3ef', 'center', 700);
      a.forEach((v, n) => dot(cx - 36 + (n % 9) * 9, py(v), 5, '#8fd0ff'));
      if (a.length) { const m = N.mean(a); line([[cx - 48, py(m)], [cx + 48, py(m)]], '#ffd166', 4); text(`avg ${m.toFixed(0)}`, cx, py(m) - 14, 14, '#ffd166', 'center', 800); }
    });
  }
  const full = () => Object.values(rx.res).every(a => a.length >= 5);
  function reactionSide() {
    const busy = rx.phase === 'waiting' || rx.phase === 'falling';
    let h = `<h2>How fast can you react?</h2>
      <div class="seg">${Object.entries(CONDS).map(([k, t]) => `<button type="button" data-cond="${k}" aria-pressed="${k === rx.cond}">${t}</button>`).join('')}</div>
      <p class="small">${{ watch: 'Catch the ruler as soon as it drops.', decide: 'As it drops a sign appears. Catch only on <b>CATCH</b>; let it fall on <b>LEAVE IT</b>.', busy: `The sum appears when you press Ready. Start on it straight away, catch the ruler, then you have ${N.ANSWER_SECONDS} seconds to pick the answer.` }[rx.cond]} Do 5 catches each way.</p>
      <div class="row"><button type="button" class="btn" data-ready="1" ${busy || rx.answering ? 'disabled' : ''}>Ready</button><button type="button" class="btn ghost" data-grab="1">Catch! (space bar)</button></div>`;
    if (rx.msg && !busy) h += `<div class="fb info">${rx.msg}</div>`;
    if (rx.answering) h += `<p class="small"><b>Your answer?</b> ${N.ANSWER_SECONDS} seconds.</p><div class="chips">${rx.sum.options.map(o => `<button type="button" class="chip" data-sum="${o}">${o}</button>`).join('')}</div>`;
    const rows = rx.res[rx.cond], a = caught(rx.cond), all = allCaught(), busyCol = rx.cond === 'busy';
    if (rows.length) {
      const time = v => (rx.solved ? N.timeFromDrop(v).toFixed(2) : '?');
      h += `<h3>${CONDS[rx.cond]}: your drops</h3><table class="t"><tr><th>Drop</th><th>Fell (cm)</th><th>Time (s)</th>${busyCol ? '<th>Sum</th>' : ''}</tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.cm === null ? 'missed' : r.cm}</td><td>${r.cm === null ? '—' : time(r.cm)}</td>${busyCol ? `<td>${r.sum || '…'}</td>` : ''}</tr>`).join('')}${a.length ? `<tr><th>Average of catches</th><th>${N.mean(a).toFixed(1)}</th><th>${rx.solved ? N.mean(a.map(N.timeFromDrop)).toFixed(2) : '?'}</th>${busyCol ? '<th></th>' : ''}</tr>` : ''}</table>`;
    }
    if (all.length && !rx.solved) {
      h += `<h3>Turn distance into time</h3><p class="small">One of your catches fell <b>${all[0]} cm</b>. Use time = √(2 × distance in metres ÷ 9.8).</p>
        <div class="field"><input id="secs" inputmode="decimal" aria-label="Time in seconds"> s<button type="button" class="btn" data-calc="1">Check</button></div>`;
      if (rx.calcMsg) h += `<div class="fb bad">${rx.calcMsg}</div>`;
    }
    if (full()) {
      // a condition with only misses is the slowest of all
      const means = Object.fromEntries(Object.keys(CONDS).map(k => [k, caught(k).length ? N.mean(caught(k)) : N.RULER]));
      const slow = Object.keys(means).sort((p, q) => means[q] - means[p])[0];
      h += `<h3>What did you find?</h3><p class="small">Your slowest was <b>${CONDS[slow].toLowerCase()}</b>.${slow === 'watch' ? ' Most people are slower when they have to decide or are distracted, so chance or practice may be at work: repeating the test would check.' : ''} Why would deciding or being distracted slow someone down?</p>
        <div class="chips">${['The ruler falls more slowly', 'The brain has more to do before it sends the message to your hand', 'Your nerves carry signals more slowly when you think'].map((o, i) => `<button type="button" class="chip" data-why="${i}" aria-pressed="${rx.why === i}">${o}</button>`).join('')}</div>`;
      if (rx.why === 1) h += G.finished('you measured your reaction time', 'Extra processing in the brain takes extra time. A reflex skips that step: build one in the Reflex arc tab.');
      else if (rx.why !== null) h += '<div class="fb bad">Think about what changed between the three tests.</div>';
    }
    return h;
  }
  const reaction = {
    draw: drawReaction, side: reactionSide,
    press: grab,
    click(d) {
      if (d.cond) { answer(null); rx.cond = d.cond; rx.phase = 'idle'; rx.fell = 0; rx.msg = ''; rx.sum = null; }
      else if (d.ready) ready();
      else if (d.sum !== undefined) answer(+d.sum);
      else if (d.why !== undefined) rx.why = +d.why;
      else if (d.calc) {
        const v = parseFloat(document.getElementById('secs').value), right = N.timeFromDrop(allCaught()[0]);
        if (Math.abs(v - right) <= 0.011) rx.solved = true;
        else rx.calcMsg = Number.isFinite(v) ? 'Not yet. Change cm to m first, then × 2, ÷ 9.8, and take the square root.' : 'Type your answer in seconds.';
      }
      else if (d.again) { clearTimeout(rx.timer); rx.answering = false; Object.keys(rx.res).forEach(k => { rx.res[k] = []; }); Object.assign(rx, { phase: 'idle', fell: 0, msg: '', why: null, solved: false, calcMsg: '', sum: null }); }
    },
  };

  // ---- reflex arc ------------------------------------------------------------------------------
  // Each reflex gets a different injured patient, dealt at random so neighbours' answers differ.
  let injury = {};
  const deal = () => { const d = G.shuffle(['sensory', 'motor', 'cord']); Object.keys(N.SCENARIOS).forEach((k, i) => { injury[k] = d[i]; }); };
  const rf = { key: 'hot', damage: 'none', guess: {}, t: -1, run: false, slip: '', seen: {}, arcs: {} };
  const scen = () => N.SCENARIOS[rf.key];
  const arc = () => rf.arcs[rf.key] || (rf.arcs[rf.key] = { built: 0, order: G.shuffle(N.pathOf(rf.key)) });
  const built = () => arc().built === N.pathOf(rf.key).length;
  const settle = () => Object.assign(rf, { damage: 'none', guess: {}, t: -1, run: false, slip: '' });
  function pick(key) { rf.key = key; settle(); }

  const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  function along(pts, u) {
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = len.reduce((a, b) => a + b, 0);
    let d = Math.max(0, Math.min(1, u)) * total;
    for (let i = 0; i < len.length; i++) { if (d <= len[i]) return lerp(pts[i], pts[i + 1], d / len[i]); d -= len[i]; }
    return pts[pts.length - 1];
  }
  const SKIN = '#d9a27f', limb = pts => { G.ctx.lineCap = 'round'; G.ctx.lineJoin = 'round'; line(pts, SKIN, 34); G.ctx.lineCap = 'butt'; };

  // Where everything sits for each reflex; m runs from 0 (at rest) to 1 (after the response).
  const SCENE = {
    hot(m) {
      const shoulder = [520, 230], elbow = lerp([370, 340], [390, 350], m), hand = lerp([215, 325], [300, 215], m);
      return { seg: 260, limb: [shoulder, elbow, hand], muscle: lerp(shoulder, elbow, 0.5), receptor: hand, stimulus: [175, 360],
        sense: [hand, [elbow[0], elbow[1] + 26], [520, 300], [585, 278]], motor: [[585, 242], [520, 180], lerp(shoulder, elbow, 0.5)],
        words: ['hand', 'biceps'],
        props() {
          box(60, 440, 270, 30, 6, '#3b4650'); box(60, 470, 270, 130, 4, '#2b343d');
          box(100, 360, 150, 80, 10, '#8d99a6'); line([[250, 385], [320, 385]], '#5f6b76', 14);
          [0, 1, 2].forEach(i => dot(130 + i * 45, 436, 7, '#ff8f3d'));
          [0, 1, 2].forEach(i => line([0, 1, 2, 3].map(j => [140 + i * 35 + (j % 2 ? 8 : -8), 350 - j * 14]), 'rgba(255,255,255,.3)', 3));
          text('hot saucepan', 175, 402, 16, '#1d2b24', 'center', 800);
        } };
    },
    pin(m) {
      const hip = [530, 390], knee = lerp([380, 455], [360, 420], m), foot = lerp([300, 582], [405, 505], m), toe = [foot[0] - 60, foot[1] + 4];
      const muscle = lerp(hip, knee, 0.55);
      return { seg: 450, limb: [hip, knee, foot, toe], muscle: [muscle[0] + 8, muscle[1] + 18], receptor: lerp(foot, toe, 0.6), stimulus: [262, 598],
        sense: [lerp(foot, toe, 0.6), [knee[0], knee[1] + 24], [500, 500], [585, 468]], motor: [[585, 432], [530, 350], [muscle[0] + 8, muscle[1] + 18]],
        words: ['foot', 'back of thigh'],
        props() {
          box(60, 610, 460, 14, 4, '#3b4650');
          line([[262, 610], [262, 586]], '#cfd8e3', 5); box(244, 606, 36, 8, 3, '#e8c34a');
          text('drawing pin', 190, 596, 16, '#eef6fb');
        } };
    },
    knee(m) {
      const hip = [520, 420], knee = [300, 420], foot = lerp([300, 585], [150, 510], m), muscle = [410, 402];
      return { seg: 455, limb: [hip, knee, foot, [foot[0] - 45, foot[1] + 4 - 20 * m]], muscle, receptor: [445, 420], stimulus: [286, 452],
        sense: [[445, 420], [480, 505], [585, 475]], motor: [[585, 438], [520, 345], muscle],
        words: ['lower leg', 'thigh muscle'],
        props() {
          box(300, 448, 250, 20, 6, '#5a6675'); line([[340, 468], [340, 610]], '#5a6675', 14); line([[520, 468], [520, 610]], '#5a6675', 14); line([[546, 460], [546, 250]], '#5a6675', 14);
          const tap = m > 0 ? 0 : 22; line([[150 - tap, 470], [268 - tap, 454]], '#b08968', 9); box(262 - tap, 436, 24, 40, 6, '#c0392b');
          text('reflex hammer', 150, 444, 16, '#eef6fb');
        } };
    },
  };

  function drawReflex(dt) {
    const s = scen(), a = arc(), have = N.pathOf(rf.key).slice(0, a.built), o = N.outcome(rf.damage);
    if (rf.run) { rf.t += dt; if (rf.t > 5) { rf.run = false; rf.seen[rf.key + ':' + rf.damage] = true; G.render(); } }
    const col = (part, c) => (have.includes(part) ? c : '#3a4d60');
    const m = o.reflex ? Math.max(0, Math.min(1, (rf.t - 2.4) / 0.35)) : 0, v = SCENE[rf.key](m), seg = v.seg;
    box(570, 140, 60, 450, 24, '#394a63'); text('spinal cord', 600, 612, 15, '#cfe3ef');
    box(520, 40, 160, 90, 44, '#8b7bb8'); text('brain', 600, 85, 20, '#fff', 'center', 800);
    v.props(); limb(v.limb);
    const mus = G.ctx; mus.beginPath(); mus.ellipse(v.muscle[0], v.muscle[1], m ? 46 : 40, m ? 22 : 15, Math.atan2(v.limb[1][1] - v.limb[0][1], v.limb[1][0] - v.limb[0][0]), 0, 7); mus.fillStyle = col('effector', '#c65b5b'); mus.fill();
    line(v.sense, col('sensory', '#6fc3ff'), 6); line(v.motor, col('motor', '#ff9aa8'), 6);
    line([[600, seg], [600, 130]], '#8b7bb8', 5, [8, 7]);
    if (!s.direct) dot(600, seg, 17, col('inter', '#ffd166'));
    dot(v.receptor[0], v.receptor[1], 13, col('receptor', '#6fdc8c'));
    // numbered markers that match the list beside the picture
    const mid = along(v.sense, 0.66), out = along(v.motor, 0.35);
    const AT = { stimulus: v.stimulus, receptor: [v.receptor[0], v.receptor[1] - 30], sensory: [mid[0], mid[1] + 20], inter: [652, seg], motor: [out[0] - 4, out[1] - 20], effector: [v.muscle[0], v.muscle[1] - 36], response: [v.limb[2][0] - 40, v.limb[2][1] - 30] };
    have.forEach((part, i) => { const [x, y] = AT[part]; dot(x, y, 13, '#fff'); text(String(i + 1), x, y, 15, '#0f1f30', 'center', 800); });
    if (have.includes('effector')) text(v.words[1], v.muscle[0], v.muscle[1] - 60, 15, '#ffb3b3');
    // damage
    const cordY = (140 + seg) / 2;
    const cut = rf.damage === 'sensory' ? along(v.sense, 0.5) : rf.damage === 'motor' ? along(v.motor, 0.5) : rf.damage === 'cord' ? [600, cordY] : null;
    if (cut) { line([[cut[0] - 18, cut[1] - 18], [cut[0] + 18, cut[1] + 18]], '#ff4d4d', 8); line([[cut[0] + 18, cut[1] - 18], [cut[0] - 18, cut[1] + 18]], '#ff4d4d', 8); }
    // the message, in slow motion
    if (rf.t >= 0) {
      const t = rf.t;
      const go = (pts, from, to, stop) => { if (t >= from && t <= to) { const u = (t - from) / (to - from); if (stop === undefined || u < stop) dot(...along(pts, u), 12, '#ffe98a'); } };
      go(v.sense, 0, 1.3, rf.damage === 'sensory' ? 0.5 : undefined);
      if (rf.damage !== 'sensory') {
        go(v.motor, 1.3, 2.4, rf.damage === 'motor' ? 0.5 : undefined);
        go([[600, seg], [600, 130]], 1.3, 4.2, rf.damage === 'cord' ? (seg - cordY) / (seg - 130) : undefined);
      }
      if (t > 2.4) text(o.reflex ? `The ${s.part} moves (reflex).` : 'No reflex.', 835, 230, 22, '#ffe98a', 'center', 800);
      if (t > 4.2) text(o.feels ? 'Now the brain feels it.' : 'The brain never finds out.', 835, 266, 22, '#cbb8ff', 'center', 800);
      text('slow motion', 835, 320, 15, '#9fb4c6');
    }
  }

  const tested = (k, d) => !!rf.seen[k + ':' + d];
  const doneArc = k => tested(k, 'none') && tested(k, injury[k]);
  const QUESTIONS = [['reflex', p => `Will the ${p} move by reflex?`], ['feels', () => 'Will the person feel it?'], ['choose', p => `Can they move the ${p} on purpose?`]];
  const yn = x => (x ? 'yes' : 'no');
  function reflexSide() {
    const s = scen(), a = arc(), path = N.pathOf(rf.key), o = N.outcome(rf.damage), hurt = injury[rf.key];
    let h = `<h2>Build a reflex arc</h2>
      <div class="chips">${Object.entries(N.SCENARIOS).map(([k, v]) => `<button type="button" class="chip" data-scen="${k}" aria-pressed="${k === rf.key}">${v.label}${doneArc(k) ? ' ✓' : ''}</button>`).join('')}</div>
      <p><b>${s.story}</b></p>
      <h3>Step 1: put the path in order${built() ? ' ✓' : ''}</h3>`;
    if (!built()) {
      h += `<p class="small">Click what happens first, then next, and so on. ${a.built} of ${path.length} placed.</p><div class="chips">${a.order.filter(p => path.indexOf(p) >= a.built).map(p => `<button type="button" class="chip" data-part="${p}">${s.steps[p]}</button>`).join('')}</div>`;
      if (rf.slip) h += `<div class="fb bad">${rf.slip}</div>`;
      return h;
    }
    h += `<ol class="small">${path.map(p => `<li>${s.steps[p]}</li>`).join('')}</ol>`;
    if (s.direct) h += '<div class="fb info">The knee-jerk is unusual: there is <b>no interneuron</b>. The sensory neuron passes the message straight to the motor neuron, which makes it one of your fastest reflexes.</div>';
    h += `<h3>Step 2: predict, then test</h3>
      <div class="chips">${[['none', 'Healthy person'], [hurt, 'Patient: ' + N.DAMAGE[hurt].toLowerCase()]].map(([k, t]) => `<button type="button" class="chip" data-damage="${k}" aria-pressed="${k === rf.damage}">${t}${tested(rf.key, k) ? ' ✓' : ''}</button>`).join('')}</div>`;
    h += QUESTIONS.map(([k, q]) => `<p class="small">${q(s.part)}</p><div class="seg">${['yes', 'no'].map(v => `<button type="button" data-guess="${k}:${v}" aria-pressed="${rf.guess[k] === v}">${v}</button>`).join('')}</div>`).join('');
    const guessed = QUESTIONS.every(([k]) => rf.guess[k]);
    h += `<div class="row"><button type="button" class="btn" data-run="1" ${guessed && !rf.run ? '' : 'disabled'}>${rf.run ? 'Watch…' : 'Send the signal'}</button></div>`;
    if (rf.t >= 0 && !rf.run) {
      const score = QUESTIONS.filter(([k]) => rf.guess[k] === yn(o[k])).length;
      h += `<div class="fb ${score === 3 ? 'good' : 'info'}"><b>${score} of 3 predictions right.</b> ${N.WHY[rf.damage]} Reflex: <b>${yn(o.reflex)}</b>. Felt: <b>${yn(o.feels)}</b>. Moved on purpose: <b>${yn(o.choose)}</b>.</div>`;
    }
    const keys = Object.keys(N.SCENARIOS);
    if (!rf.run && keys.every(doneArc)) {
      h += `<h3>Compare your three patients</h3><table class="t"><tr><th>Injury</th><th>Reflex</th><th>Felt</th><th>On purpose</th></tr>${keys.map(k => { const r = N.outcome(injury[k]); return `<tr><td>${N.DAMAGE[injury[k]]} (${N.SCENARIOS[k].label.toLowerCase()})</td><td>${yn(r.reflex)}</td><td>${yn(r.feels)}</td><td>${yn(r.choose)}</td></tr>`; }).join('')}</table>`;
      h += G.finished('you tested all three reflexes', 'A reflex needs the sensory neuron, the spinal cord at that level and the motor neuron. Feeling it, and moving on purpose, also need the path to the brain.');
    } else if (!rf.run && doneArc(rf.key)) h += `<div class="fb good">This reflex is done. Now try <b>${N.SCENARIOS[keys.find(k => !doneArc(k))].label}</b>: its patient has a different injury.</div>`;
    return h;
  }
  const reflex = {
    draw: drawReflex, side: reflexSide,
    click(d) {
      if (d.scen) pick(d.scen);
      else if (d.part) {
        const a = arc();
        if (d.part === N.pathOf(rf.key)[a.built]) { a.built++; rf.slip = ''; }
        else rf.slip = a.built === 0 ? 'What is the change that starts it all?' : 'Not yet. Where does the message go straight after “' + scen().steps[N.pathOf(rf.key)[a.built - 1]] + '”?';
      }
      else if (d.damage) { settle(); rf.damage = d.damage; }
      else if (d.guess) { const [k, v] = d.guess.split(':'); rf.guess[k] = v; rf.t = -1; rf.run = false; }
      else if (d.run) { rf.t = 0; rf.run = true; }
      else if (d.again) { rf.seen = {}; rf.arcs = {}; deal(); pick('hot'); }
    },
  };

  // Catch on press (not release), so a mouse or finger adds as little delay as possible.
  document.addEventListener('pointerdown', e => { if (e.target.closest('#stage, [data-grab]')) grab(); });
  document.addEventListener('keydown', e => { if (e.code === 'Space' && G.mode === 'reaction' && !(e.target.matches && e.target.matches('input'))) { e.preventDefault(); if (!e.repeat) grab(); } });
  reaction.press = null; // handled on pointerdown above

  deal();
  const start = window.Lesson.tab(L.intro, ['Go to the tutorial', 'data-go="tutorial"']);
  const click = start.click;
  start.click = d => { if (d.go) location.href = 'index.html#' + d.go; else click(d); };
  const withHelp = (mode, steps) => { const w = window.Lesson.withHelp(mode, steps); if (!mode.press) w.press = null; return w; };
  G.start({ modes: { start, reaction: withHelp(reaction, L.reactionHelp), reflex: withHelp(reflex, L.reflexHelp) } });
})();
