// Push and Pull Lab. The page: walkthrough, push a crate, measure friction, predict and test, add up the forces, park the crate, fix the friction.
(function () {
  'use strict';
  const M = window.PushModel, D = window.PushDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe, { RIGHT, LEFT, FRIC, NET, PALE, GREEN } = D.C;
  const url = new URLSearchParams(location.search), $ = id => document.getElementById(id), title = t => S.text(t, 24, 30, 24, NET, 'left', 800);
  // Text that changes while the crate moves is put straight into the panel, so buttons are never rebuilt under a finger.
  const put = (id, html) => { const el = $(id); if (el && el.dataset.now !== html) { el.innerHTML = html; el.dataset.now = html; } };
  const still = o => Object.assign({ x: 0, v: 0, right: 0, left: 0, push: 0, friction: 0, net: 0, surf: 'tiles', load: 1 }, o);
  const full = { y: 56, h: 568, floor: 480, k: 1.35, cam: 0, all: true };

  // ---- Start here --------------------------------------------------------------------------------------------------------
  const intro = [
    { t: 'A force is a push or a pull', p: '<p>Both of these people are putting a force on the crate, and both forces point to the <b>right</b>.</p><ul><li>One person <b>pushes</b> from behind.</li><li>The other person <b>pulls</b> from the front with a rope.</li></ul><p>You can’t see a force, but you can see what it does. It can make something speed up, slow down, turn or change shape.</p>',
      fig: () => { D.room({ y: 56, h: 568, floor: 480 }, 'tiles', 0, 60); title('Push or pull'); D.crate(270, 480, 150, 130); D.person(140, 484, 1.35, 1, false, null, 0, '#2b86cf'); D.crate(640, 480, 150, 130); S.line([[715, 378], [822, 379]], '#e6d3a3', 6); D.person(860, 484, 1.35, -1, true, null, 1, '#2b86cf'); D.chip('push', 150, 270, { size: 22, col: RIGHT }); D.chip('pull', 840, 270, { size: 22, col: RIGHT }); }, ask: ['Which of these is a pull?', ['Kicking a ball', 'Opening a drawer', 'Pressing a button'], 1, 'You pull a drawer towards you. Kicking and pressing are pushes.'] },
    { t: 'Arrows show forces', p: '<p>Scientists draw a force as an <b>arrow</b>.</p><ul><li>It <b>points</b> the way the force acts.</li><li>A <b>longer</b> arrow means a <b>bigger</b> force.</li></ul><p>We measure force in <b>newtons (N)</b>. Holding up an apple takes about 1 N. In this lab, each person pushes with 100 N.</p>',
      fig: () => { D.scene(Object.assign({}, full, { s: still({ right: 2, left: 1, push: 100, surf: 'air' }), scale: 0.85 })); title('Longer arrow, bigger force'); }, ask: ['What do the two arrows tell you?', ['The push to the right is bigger', 'The push to the left is bigger', 'The pushes are the same'], 0, 'The blue arrow is twice as long: 200 N against 100 N.'] },
    { t: 'What is left over?', p: '<p><b>Think of it like this:</b> it’s a tug of war. If both teams pull equally hard, nobody wins. If one team pulls harder, only the <b>extra</b> pull counts.</p><p>What is left over is called the <b>net force</b>.</p><ul><li><b>Balanced forces:</b> nothing is left over. The net force is 0 N.</li><li><b>Unbalanced forces:</b> one side has some left over.</li></ul>',
      fig: () => { D.scene(Object.assign({}, full, { s: still({ right: 3, left: 2, push: 100, surf: 'air' }), pull: true, scale: 0.62, k: 1.05 })); title('Tug of war'); D.chip('300 N − 200 N = 100 N left over', 500, 120, { size: 22, col: NET }); D.arrow(500, 165, 62, NET, 26); }, ask: ['Now 250 N pulls right and 250 N pulls left. What is the net force?', ['500 N', '250 N', '0 N'], 2, 'They cancel out, so the forces are balanced.'] },
    { t: 'The floor pushes back too', p: '<p>Up close, even a smooth floor has tiny <b>bumps</b>. The bumps on the crate catch on the bumps on the floor. This makes a force called <b>friction</b>.</p><p><b>Think of it like this:</b> push two hairbrushes together, bristles touching, then try to slide one along the other.</p><p>Friction acts <b>against</b> the sliding.</p>',
      fig: (g, t) => { const p = (t % 5) / 5; D.scene(Object.assign({}, full, { s: still({ right: 2, push: 200, friction: -200, v: 1, surf: 'carpet', x: p * 1.2 - 1.8 }), k: 1.1, scale: 0.6 })); D.closeup(790, 230, 130, { rough: 0.7, shift: p * 70 }); S.line([[500 + (p * 1.2 - 1.8) * 60 + 50, 480], [690, 316]], 'rgba(255,255,255,.6)', 2, [6, 6]); title('Friction, close up'); }, ask: ['A crate slides to the right. Which way does friction push it?', ['To the right', 'To the left', 'Up'], 1, 'Friction always acts against the sliding.'] },
    { t: 'Something to think about', p: '<p>Push a book across your desk, then let go. It stops almost straight away.</p><p>So people used to think that everything stops by itself, and that you must <b>keep pushing</b> to keep anything moving. That idea lasted for about 2000 years.</p><p>Was it right? Keep the question in mind. By the end of activity 3, you can answer it.</p>',
      fig: () => { D.scene(Object.assign({}, full, { s: still({}) })); title('Does everything stop by itself?'); S.text('?', 500, 250, 190, 'rgba(255,216,77,.9)', 'center', 800); } },
  ];

  // ---- A crate with live controls, used by activities 1 and 5 ------------------------------------------------------------------
  const rig = surf => ({ st: { x: 0, v: 0, push: 0, surf, load: 1 }, R: 0, L: 0, t: 0, trace: [], pull: false, pause: false, note: '' });
  const reset = r => { Object.assign(r.st, { x: 0, v: 0, push: 0 }); Object.assign(r, { R: 0, L: 0, t: 0, trace: [], note: '', pause: false }); };
  const view = r => ({ x: r.st.x, v: r.st.v, right: r.R, left: r.L, push: r.st.push, surf: r.st.surf, load: r.st.load, friction: M.friction(r.st.push, r.st.v, r.st.surf, r.st.load), net: M.net(r.st.push, r.st.v, r.st.surf, r.st.load) });
  function change(r, side, by) { const n = Math.max(0, Math.min(4, r[side] + by)); if (n !== r[side]) { r[side] = n; r.note = ''; r.pause = false; } }
  function tick(r, dt) {
    if (r.pause || !dt) return; r.st.push = (r.R - r.L) * M.PERSON; M.advance(r.st, dt); r.t += dt;
    const side = r.st.v > 0 ? 'R' : 'L'; if (Math.abs(r.st.v) >= M.TOP && r[side]) { r[side] = 0; r.st.push = (r.R - r.L) * M.PERSON; r.note = 'They can’t run any faster, so they have let go.'; }
    r.trace.push([r.t, r.st.v]); if (r.trace.length > 2400) r.trace.splice(0, 600);
  }
  const DOES = { still: 'Not moving', speeding: 'Speeding up', steady: 'Steady speed', slowing: 'Slowing down' };
  function live(r) {
    const s = view(r), m = M.motion(r.st), way = r.st.v > 0 ? 'right' : 'left', any = r.R + r.L;
    const why = m === 'still' ? (!any ? 'Nobody is pushing.' : r.R === r.L ? 'The two sides are equal, so they cancel out.' : 'Friction is pushing back just as hard as the push, so nothing is left over.')
      : m === 'steady' ? (any ? (s.friction ? 'The push and friction are equal. Nothing is left over, so the speed doesn’t change.' : 'The two sides cancel out, so the speed doesn’t change.') : 'No push and no friction. The speed doesn’t change.')
        : m === 'speeding' ? 'There is force left over in the direction it is moving.' : (any ? 'The force left over points against the way it is moving.' : 'Nobody is pushing. Friction is the only force along the floor, and it points against the motion.');
    put('nR', String(r.R)); put('nL', String(r.L));
    put('lvSay', `<b>${DOES[m]}${m === 'still' ? '' : `, moving ${way}`}.</b> ${r.note ? r.note + ' ' : ''}${why}`);
    return m;
  }
  const team = (k, cls, name) => `<div class="team ${cls}">${name}<div class="n"><button type="button" data-add="${k}-" aria-label="One person fewer ${k === 'R' ? 'to the right' : 'to the left'}">−</button><span id="n${k}">0</span><button type="button" data-add="${k}+" aria-label="One person more ${k === 'R' ? 'to the right' : 'to the left'}">+</button></div></div>`;
  const controls = (r, keep) => `<div class="teams">${team('R', 'r', `People ${r.pull ? 'pulling' : 'pushing'} <b>right →</b>`)}${team('L', 'l', `People ${r.pull ? 'pulling' : 'pushing'} <b>← left</b>`)}</div>${row(btn('data-letgo="1"', 'Everyone let go'), btn('data-pause="1"', r.pause ? 'Carry on' : 'Pause', true), btn('data-reset="1"', keep || 'Put it back', true))}<div class="fb info live" id="lvSay"></div>`;
  const pressed = (r, d) => {
    if (d.add) { change(r, d.add[0], d.add[1] === '+' ? 1 : -1); const key = d.add; queueMicrotask(() => { const b = document.querySelector(`[data-add="${key}"]`); if (b) b.focus({ preventScroll: true }); }); }
    if (d.letgo) { r.R = r.L = 0; r.note = ''; r.pause = false; } if (d.pause) r.pause = !r.pause; if (d.reset) reset(r);
  };
  function drawRig(r, o) {
    const low = S.on('speed') || S.on('net'), p = low ? D.V : { y: 56, h: 568, floor: 520 }, s = view(r);
    D.scene(Object.assign({}, p, { s, cam: r.st.x, pull: r.pull, marks: S.on('numbers'), speedTag: true, scale: 0.8 }, o));
    if (S.on('speed')) D.speedGraph(16, 452, S.on('net') ? 610 : 968, 172, r.trace, 14, o && o.limit); if (S.on('net')) D.netBox(S.on('speed') ? 640 : 280, 452, S.on('speed') ? 344 : 440, 172, s.net, DOES[M.motion(r.st)]);
    if (r.pause) D.chip('Paused', 500, 80, { size: 22, col: NET });
    return s;
  }

  // ---- 1. Push a crate ----------------------------------------------------------------------------------------------------------
  const floor0 = M.SURF[url.get('floor')] ? url.get('floor') : 'tiles', P = rig(floor0); P.got = {}; P.hold = { t: 0 }; P.end = null;
  const GOALS = [
    ['go', 'Get the crate moving', 'Add people on one side until it slides.', 'You need more push than friction can match.'],
    ['hold', 'Push it, but don’t move it', 'Someone has to push, but the crate must stay still.', 'Friction grew to match the push. The forces were <b>balanced</b>.'],
    ['slow', 'Make it slow down while someone is still pushing it along', 'Get it moving fast on carpet or rubber. Then take people away, but not all of them.', 'It was being pushed forwards, but friction was bigger. The net force pointed backwards.'],
    ['steady', 'Make it glide at a steady speed while people push', 'Turn on the force arrows. Get it moving, then make the forces equal. It works well on tiles.', 'The forces were <b>balanced</b>, and it was still moving! Balanced doesn’t have to mean still.'],
    ['turn', 'Send it one way, then make it come back', 'Don’t use “Put it back”. Push against it.', 'It had to slow down and stop before it could go the other way.'],
  ];
  const goalList = () => GOALS.map(([k, name, tip, found]) => (P.got[k] ? `<div class="goal done">✓ <b>${name}</b><br>${found}</div>` : `<div class="goal">☐ <b>${name}</b><br><span class="small muted">${tip}</span></div>`)).join('');
  const allGoals = () => GOALS.every(g => P.got[g[0]]);
  function watch(m, dt) {
    const v = P.st.v, along = v > 0 ? P.R : P.L, h = P.hold, was = allGoals(); if (m !== h.m) { h.m = m; h.t = 0; } if (!P.pause) h.t += dt;
    if (m === 'speeding' && Math.abs(v) > 0.4) P.got.go = true; if (m === 'still' && P.R !== P.L && h.t > 1) P.got.hold = true; if (m === 'slowing' && along && h.t > 0.6) P.got.slow = true; if (m === 'steady' && P.R + P.L && h.t > 1.5) P.got.steady = true;
    if (Math.abs(v) > 0.5) { const s = Math.sign(v); if (h.way && h.way !== s) P.got.turn = true; h.way = s; }
    put('goals', goalList()); if (!was && allGoals()) S.render();
  }
  const WRAP = [['zero', 'There can’t be any friction', 'It glided on tiles too, and there is friction there.'], ['bal', 'The forces on it are balanced', ''], ['more', 'The push is bigger than friction', 'Then there would be force left over, and it would speed up.']];
  const push = {
    draw(dt) { tick(P, dt); drawRig(P); title(`${P.st.load > 1 ? 'Two crates' : 'One crate'} on ${{ air: 'an air table', ice: 'ice', tiles: 'tiles', carpet: 'carpet', rubber: 'a rubber mat' }[P.st.surf]}`); watch(live(P), dt); },
    side() {
      let h = `<h2>Push a crate</h2><p>Each person pushes with 100 N. Add or remove people <b>while it is moving</b>, and watch what the crate does.</p>${controls(P)}`;
      if (allGoals()) h += `<h3>You found all five. So if a crate is gliding at a steady speed, what must be true?</h3>${chips('wrap', P.end, WRAP.map(w => [w[0], w[1]]), { stack: true })}${P.end ? fb(P.end === 'bal' ? 'good' : 'bad', P.end === 'bal' ? 'Yes. No force is left over, so nothing changes: a still crate stays still, and a moving crate keeps moving at the same speed.' : WRAP.find(w => w[0] === P.end)[2]) : ''}${P.end === 'bal' ? S.finished('you made the crate do everything', 'A net force <b>changes</b> how something moves. With no net force, nothing changes.') + row(btn('data-mode="friction"', 'Next: measure friction')) : ''}`;
      return h + `<h3>Floor</h3>${chips('surf', P.st.surf, Object.keys(M.SURF).map(k => [k, M.SURF[k].name]))}${P.st.surf === 'air' ? '<p class="small muted">Air blows up through tiny holes, like an air hockey table. There is almost no friction.</p>' : ''}<h3>Load and method</h3>${chips('load', P.st.load, [[1, 'One crate'], [2, 'Two crates']])}${chips('way', P.pull ? 'pull' : 'push', [['push', 'Everyone pushes'], ['pull', 'Everyone pulls']])}<h3>Can you do these?</h3><div id="goals"></div>`;
    },
    click(d) { pressed(P, d); if (d.surf) { P.st.surf = d.surf; reset(P); P.hold = { t: 0 }; } if (d.load) { P.st.load = +d.load; reset(P); P.hold = { t: 0 }; } if (d.reset) P.hold = { t: 0 }; if (d.way) P.pull = d.way === 'pull'; if (d.wrap) P.end = d.wrap; if (d.again) { P.got = {}; P.end = null; reset(P); P.hold = { t: 0 }; } },
  };

  // ---- 2. Measure friction ----------------------------------------------------------------------------------------------------------
  const F = { s: { surf: 'tiles', load: 1, side: 'big' }, p: 0, on: false, log: [], end: null }, SIDE = { big: 'Big side down', small: 'Small side down' }, FL = ['ice', 'tiles', 'carpet', 'rubber'];
  const VARS = {
    surf: ['Does the floor matter?', 'floor', v => M.SURF[v].name, 'Yes. Rougher surfaces have bumps that catch more, so there is more friction.'],
    load: ['Does weight matter?', 'number of crates', v => `${v} crate${v > 1 ? 's' : ''}`, 'Yes. More weight squashes the surfaces together, so the bumps catch harder. Twice the weight means twice the friction.'],
    side: ['Does the size of the side touching the floor matter?', 'side that is down', v => SIDE[v], 'No! That surprises most people. A bigger side touches in more places, but each place is pressed more gently.'],
  };
  const fair = k => { let best = null; F.log.forEach((a, i) => F.log.slice(i + 1).forEach(b => { const d = Object.keys(VARS).filter(q => a.s[q] !== b.s[q]); if (d.length === 1 && d[0] === k) { const [lo, hi] = a.slide <= b.slide ? [a, b] : [b, a]; if (!best || hi.slide - lo.slide > best.hi.slide - best.lo.slide) best = { lo, hi }; } })); return best; };
  const fGoal = k => { const f = fair(k), [ask, name, say, because] = VARS[k]; return f ? `<div class="goal done">✓ <b>${ask}</b> ${say(f.lo.s[k])}: ${f.lo.slide} N. ${say(f.hi.s[k])}: ${f.hi.slide} N.<br>${because}</div>` : `<div class="goal">☐ <b>${ask}</b><br><span class="small muted">Change only the ${name} between two tests.</span></div>`; };
  const FEND = [['all', 'The floor, the weight and the size of the side', 'Check your two tests with the big side and the small side down.'], ['two', 'The floor and the weight', ''], ['one', 'Only the floor', 'Compare your tests with different numbers of crates.']];
  const record = () => { F.on = false; F.p = 1; F.log.push(Object.assign({ s: Object.assign({}, F.s) }, M.measure(F.s))); };
  const friction = {
    draw(dt) {
      if (F.on) { F.p += dt / 6; if (F.p >= 1) { record(); S.render(); } }
      const r = M.pull(F.s, F.p), f = 420, surf = F.s.surf, w = F.s.side === 'big' ? 132 : 78, h = F.s.side === 'big' ? 78 : 132, X = 215 + r.x * 90, c = S.ctx, sc = Math.min(0.75, 230 / M.measure(F.s).start), on = n => S.on(n);
      D.room({ y: 56, h: 568, floor: f }, surf, 0, 60); for (let i = 0; i < F.s.load; i++) D.crate(X, f - i * h, w, h);
      // A force meter on a rope, pulled by a winch.
      const y = f - 34, mx = X + w / 2 + 46; S.line([[X + w / 2, y], [mx, y]], '#e6d3a3', 4); S.line([[mx + 118, y], [604, y]], '#e6d3a3', 4); S.box(mx, y - 19, 118, 38, 8, '#eef4f8'); S.text(`${Math.round(r.pull)} N`, mx + 59, y + 1, 24, '#16262b', 'center', 800); S.box(592, f - 74, 46, 74, 6, '#53606d'); S.dot(610, y, 23, '#8ea0b0'); S.dot(610, y, 7, '#2a333d'); const a = -r.x * 4; S.line([[610, y], [610 + 19 * Math.cos(a), y + 19 * Math.sin(a)]], '#2a333d', 4);
      if (on('labels')) { D.chip('force meter', mx + 59, y - 48, { size: 16 }); D.chip('winch', 615, f - 100, { size: 16 }); D.chip(M.SURF[surf].name, 40, 596, { align: 'left', size: 18 }); }
      if (on('arrows') && F.p > 0) { const ay = f + 48; D.arrow(X, ay, Math.max(8, r.friction * sc) * -1 * Math.min(1, (X - 40) / 230), FRIC, 24); D.arrow(X, ay, Math.max(8, r.pull * sc), RIGHT, 24); if (on('labels')) { D.chip('Friction', X - 50, ay + 42, { size: 17, col: '#ffc2c8' }); D.chip('Pull', X + 60, ay + 42, { size: 17, col: RIGHT }); } }
      D.closeup(822, 236, 142, { rough: M.SURF[surf].rough, press: F.s.load, shift: r.x * 70, bottom: { ice: '#bfe3f2', tiles: '#8d97a6', carpet: '#a35a70', rubber: '#4b515a' }[surf] }); if (on('labels')) { D.chip('crate', 822, 130, { size: 15 }); D.chip('floor', 822, 352, { size: 15 }); } S.text('Close up', 822, 404, 18, '#fff', 'center', 700);
      const last = F.p === 0 ? 'Ready to pull' : r.moving ? 'Sliding slowly at a steady speed' : 'Pulling harder… not moving yet'; S.text(last, 805, 540, 19, '#fff', 'center', 800); if (r.moving) S.text(`Friction = pull = ${r.pull} N`, 805, 574, 19, '#ffc2c8', 'center', 700); title('What makes friction bigger?');
    },
    side() {
      const last = F.log[F.log.length - 1], prev = F.log[F.log.length - 2], done = Object.keys(VARS).every(k => fair(k)), same = F.log.some(l => Object.keys(VARS).every(k => l.s[k] === F.s[k]));
      let h = `<h2>Measure friction</h2><p>A winch pulls the crate through a force meter. When the crate slides at a <b>steady speed</b>, the forces are balanced, so the reading is the same size as friction.</p><p>Find out what makes friction bigger. Do <b>fair tests</b>: change one thing at a time.</p><h3>Floor</h3>${chips('fsurf', F.s.surf, FL.map(k => [k, M.SURF[k].name]), { off: F.on })}<h3>How many crates?</h3>${chips('fload', F.s.load, [[1, '1'], [2, '2'], [3, '3']], { off: F.on })}<h3>Which side is down?</h3>${chips('fside', F.s.side, Object.entries(SIDE), { off: F.on })}${row(btn('data-fgo="1"', F.on ? 'Pulling…' : same && F.p === 0 ? 'Test it again' : 'Pull', false, F.on))}`;
      if (last && !F.on && F.p === 1) { const d = prev ? Object.keys(VARS).filter(k => last.s[k] !== prev.s[k]) : null; h += fb('info', `It took <b>${last.start} N</b> to get it started, then <b>${last.slide} N</b> to keep it sliding.${d && d.length > 1 ? ' You changed more than one thing since your last test, so you can’t tell which one made the difference.' : ''}`); }
      if (F.log.length) h += `<div class="log"><table class="t"><tr><th>Floor</th><th>Crates</th><th>Side down</th><th>To start</th><th>To keep sliding</th></tr>${F.log.slice(-7).map((l, i, all) => { const b = i ? all[i - 1] : F.log[F.log.length - all.length - 1], ch = k => (b && b.s[k] !== l.s[k] ? ' class="ch"' : ''); return `<tr><td${ch('surf')}>${M.SURF[l.s.surf].name}</td><td${ch('load')}>${l.s.load}</td><td${ch('side')}>${l.s.side}</td><td>${l.start} N</td><td>${l.slide} N</td></tr>`; }).join('')}</table></div>${F.log.length > 1 ? '<p class="small muted">Yellow shows what changed from the test before.</p>' : ''}`;
      h += `<h3>What have you found out?</h3>${Object.keys(VARS).map(fGoal).join('')}`;
      if (done) h += `<h3>So what does friction depend on here?</h3>${chips('fend', F.end, FEND.map(q => [q[0], q[1]]), { stack: true })}${F.end ? fb(F.end === 'two' ? 'good' : 'bad', F.end === 'two' ? 'Yes. The kind of surface matters, and so does how hard the surfaces are pressed together.' : FEND.find(q => q[0] === F.end)[2]) : ''}${F.end === 'two' ? S.finished('you know what makes friction bigger', 'Did you notice that it always took <b>more</b> force to start the crate than to keep it going? That is why a stuck drawer suddenly shoots open.') + row(btn('data-mode="predict"', 'Next: predict and test')) : ''}`;
      return h;
    },
    click(d) { if (F.on) return; if (d.fsurf) F.s.surf = d.fsurf; if (d.fload) F.s.load = +d.fload; if (d.fside) F.s.side = d.fside; if (d.fsurf || d.fload || d.fside) F.p = 0; if (d.fgo) { F.on = true; F.p = 0; } if (d.fend) F.end = d.fend; if (d.again) { F.log = []; F.end = null; F.p = 0; } },
  };

  // ---- 3. Predict and test ----------------------------------------------------------------------------------------------------------
  const join = M.run({ surf: 'carpet', time: 7, script: [[0, 1, 0], [3, 2, 0]] }), equal = M.run({ surf: 'air', time: 8, script: [[0, 1, 0], [2.4, 1, 1]] }), turn = M.run({ surf: 'air', v: 3, time: 6.5, script: [[0, 0, 0], [1, 0, 1]] });
  const glide = ['carpet', 'tiles', 'air'].map(surf => M.run({ surf, v: 3, time: 5, script: [[0, 0, 0]] })), one = M.run({ surf: 'air', time: 4, script: [[0, 1, 0]] }), many = M.run({ surf: 'air', time: 4, script: [[0, 3, 2]] });
  const shot = (r, p, o) => D.scene(Object.assign({ s: r.at(p * r.time), all: true, cam: 0, scale: 0.7 }, o)), graph = (runs, p, y) => { if (S.on('speed')) D.speedGraph(16, y, 968, 624 - y, runs.list.filter(q => q.t <= p * runs.time).map(q => [q.t, q.v]), runs.time); };
  const single = (r, p, o) => { const low = S.on('speed'); shot(r, p, Object.assign({}, low ? D.V : { y: 56, h: 568, floor: 520 }, { speedTag: true, scale: 0.8 }, o)); graph(r, p, 452); };
  const rounds = [
    { title: 'It won’t budge', intro: 'One person pushes a crate on carpet with 100 N. It doesn’t move. Then a second person joins in, so the push is 200 N. It <b>still</b> doesn’t move.', ask: 'what happens to friction when the second person joins in?', options: [['none', 'There is no friction, because nothing is sliding'], ['same', 'It stays the same size'], ['grow', 'It gets bigger']], right: 'grow', secs: 7, go: 'Start pushing',
      draw: (g, st) => single(join, st.p, { hideFriction: st.p === 0 }), saw: 'Friction was 100 N with one person, and grew to 200 N with two. The crate stayed still the whole time.', why: [['tired', 'The two people pushed more gently than one', 'Each person pushed with 100 N. Look at the blue arrow.'], ['match', 'Friction pushes back just as hard as the push, up to a limit'], ['heavy', 'The crate got heavier', 'It is the same crate.']], whyRight: 'match', because: 'If something stays still, the forces on it are <b>balanced</b>. Friction adjusts to match the push, but only up to a limit. On this carpet, the limit is 240 N. A third person would get it sliding.' },
    { title: 'Everyone lets go', intro: 'Three crates slide at the same speed: one on carpet, one on tiles, and one on an air table with no friction. Nobody is pushing any of them.', ask: 'what will the crate on the <b>air table</b> do?', options: [['stop', 'Stop, but later than the others'], ['go', 'Keep going at the same speed'], ['now', 'Stop straight away, because nobody is pushing']], right: 'go', secs: 6, go: 'Let them slide',
      draw: (g, st) => glide.forEach((r, i) => shot(r, st.p, { y: 56 + i * 192, h: 184, floor: 56 + i * 192 + 142, k: 0.72, ppm: 42, cam: 7, name: ['Carpet', 'Tiles', 'Air table'][i], speedTag: true, scale: 0.35 })), saw: 'Carpet stopped the crate first, then tiles. The crate on the air table never slowed down.', whyAsk: 'so why do things usually stop?', why: [['used', 'Their push gets used up', 'The crate on the air table had no push at all, and it kept going.'], ['fric', 'Friction slows them down'], ['nat', 'Everything wants to be still', 'The crate on the air table didn’t stop.']], whyRight: 'fric', because: 'That old idea was wrong! Things don’t stop by themselves. A force stops them, and it is usually friction. With no friction, nothing is left to slow the crate down, so it doesn’t need a push to keep moving.' },
    { title: 'Equal pushes on a moving crate', intro: 'On the air table, a blue person gets a crate moving to the right. Then an orange person starts pushing back, <b>just as hard</b>.', ask: 'what will the crate do once both of them are pushing?', options: [['stop', 'Stop, because the pushes cancel out'], ['slow', 'Slow down bit by bit'], ['go', 'Keep moving at the same speed']], right: 'go', secs: 8, go: 'Start pushing',
      draw: (g, st) => single(equal, st.p, { cam: equal.at(st.p * 8).x * 0.97, marks: true }), saw: 'The crate sped up while only one person pushed. Once the pushes were equal, it kept moving at a steady 3 m/s.', why: [['blue', 'The blue person was secretly stronger', 'Both arrows were 100 N. If blue were stronger, the crate would keep speeding up.'], ['zero', 'The net force was zero, so its speed couldn’t change'], ['late', 'It needed more time to stop', 'Look at the speed graph. The line is flat, so it isn’t slowing at all.']], whyRight: 'zero', because: 'The pushes cancel out, but the <b>motion</b> doesn’t. Balanced forces mean “no change”. A still crate stays still, and a moving crate keeps moving at the same speed.' },
    { title: 'Push against it', intro: 'A crate glides to the <b>right</b> on the air table. Then someone starts pushing it to the <b>left</b>.', ask: 'what happens as soon as the push starts?', options: [['left', 'It goes left straight away'], ['slow', 'It keeps going right, but slows down'], ['fast', 'It speeds up']], right: 'slow', secs: 8, go: 'Start',
      draw: (g, st) => single(turn, st.p, { cam: 3.2, ppm: 78, marks: true }), saw: 'It kept going right while it slowed down. It stopped for a moment, and only then did it start moving left.', whyAsk: 'the net force pointed left the whole time. What does that tell you?', why: [['way', 'Things always move the way the net force points', 'For more than two seconds, the net force pointed left and the crate moved right.'], ['change', 'The net force tells you how the motion changes'], ['weak', 'The push was too weak at the start', 'The push was 100 N the whole time.']], whyRight: 'change', because: 'A net force <b>changes</b> motion. If it points the way something is moving, that thing speeds up. If it points the other way, the thing slows down first. It is why a car can’t stop instantly, even with great brakes.' },
    { title: 'One person or five?', intro: 'Two crates sit on air tables. On crate A, one person pushes right. On crate B, three people push right and two push left.', ask: 'which crate will speed up more?', options: [['a', 'Crate A'], ['b', 'Crate B, because more people are pushing'], ['same', 'Both the same']], right: 'same', secs: 6, go: 'Start pushing',
      draw: (g, st) => [one, many].forEach((r, i) => shot(r, st.p, { y: 56 + i * 288, h: 280, floor: 56 + i * 288 + 222, k: 0.82, ppm: 40, cam: 4.7, name: i ? 'Crate B' : 'Crate A', speedTag: true, scale: 0.55 })), saw: 'They stayed side by side the whole way.', why: [['net', 'The net force is 100 N on both'], ['air', 'The air table makes everything move at the same speed', 'Two people pushing crate A would beat them both. You can try it in activity 1.'], ['tot', 'The total amount of pushing is the same', 'Crate A has 100 N of pushing. Crate B has 500 N altogether.']], whyRight: 'net', because: 'On crate B, 300 N − 200 N = 100 N. Four of those people just cancel each other out. The crate only responds to what is left over.' },
  ];
  const predict = window.Poe.predict({ title: 'What did you find out?', next: ['Next: add up the forces', 'net'], done: ['you tested five ideas about forces', 'You can now answer the question from the start: a moving thing <b>doesn’t</b> need a push to keep moving. It needs a force to <b>change</b> its motion.'], rounds });

  // ---- 4. Add up the forces ----------------------------------------------------------------------------------------------------------
  const N = {}, loadQ = i => { const q = M.QUESTIONS[i](Math.random); Object.assign(N, { i, q, a: M.solve(q), val: '', dir: null, does: null, msg: null, tries: 0, ok: false, shown: false, t: 0 }); };
  Object.assign(N, { first: 0, fin: false }); loadQ(0);
  const DIRS = [['left', '← Left'], ['none', 'No direction (0 N)'], ['right', 'Right →']], STILL = [['still', 'It stays still'], ['goleft', 'It starts moving left'], ['goright', 'It starts moving right']], MOVE = [['speeds', 'It speeds up'], ['steady', 'It keeps the same speed'], ['slows', 'It slows down']], pickName = (l, k) => l.find(x => x[0] === k)[1];
  const working = () => { const add = l => l.map(x => Math.abs(x[1])).join(' + ') + (l.length > 1 ? ` = ${l.reduce((s, x) => s + Math.abs(x[1]), 0)}` : ''), R = N.q.forces.filter(f => f[1] > 0), L = N.q.forces.filter(f => f[1] < 0), r = R.reduce((s, f) => s + f[1], 0), l = -L.reduce((s, f) => s + f[1], 0); return `To the right: ${add(R)} N.${l ? ` To the left: ${add(L)} N. Difference: ${Math.max(r, l)} − ${Math.min(r, l)} = ${N.a.size} N.` : ` Nothing pushes left, so the net force is ${r} N.`}`; };
  const MEANS = { goright: 'The net force points right, so it starts moving right.', goleft: 'The net force points left, so it starts moving left.', still: 'The forces are balanced, so it stays still.', speeds: 'The net force points the way it is already moving, so it speeds up.', slows: 'The net force points against its motion, so it slows down. It is still moving right for now.', steady: 'The forces are balanced, so its speed doesn’t change. It keeps rolling!' };
  const netMode = {
    draw(dt) {
      const q = N.q, solved = N.ok || N.shown, acc = N.a.dir === 'none' ? 0 : (N.a.dir === 'right' ? 1 : -1) * 55; if (solved) N.t += dt; const T = Math.min(N.t, 3), v0 = q.v * 120, stop = q.v && acc < 0 ? Math.min(T, v0 / -acc) : T, move = solved ? v0 * stop + acc * stop * stop / 2 : 0, cx = q.v ? 0 : move, roll = q.v ? (solved ? move + Math.max(0, N.t - 3) * Math.max(0, v0 + acc * 3) : S.clock * v0) : 0, big = Math.max(...q.forces.map(f => Math.abs(f[1]))), sc = 250 / big, f = 430;
      D.room({ y: 56, h: 460, floor: f }, q.title === 'Onto the grass' ? 'grass' : q.v ? 'tiles' : 'air', roll / 60, 60); const X = 500 + Math.max(-230, Math.min(230, cx)); if (q.thing === 'trolley') D.trolley(X, f, 1.35, roll); else D.crate(X, f - 4, 130, 112);
      if (q.v) D.chip('already moving →', 500, 88, { size: 18 }); let up = 0, down = 0; q.forces.forEach(([n, val]) => { const s = Math.sign(val), y = 150 + (s > 0 ? up++ : down++) * 70; D.arrow(X, y, val * sc, n === 'Friction' ? FRIC : s > 0 ? RIGHT : LEFT, 26); D.chip(`${n}: ${Math.abs(val)} N`, X + s * 14, y + 26, { size: 16, align: s > 0 ? 'left' : 'right', col: n === 'Friction' ? '#ffc2c8' : s > 0 ? RIGHT : LEFT }); });
      S.box(16, 530, 968, 94, 12, '#1a2f43'); if (solved) { S.text(N.a.size ? `Net force: ${N.a.size} N to the ${N.a.dir}` : 'Net force: 0 N (balanced)', 40, 562, 24, NET, 'left', 800); S.text(MEANS[N.a.does], 40, 598, 18, PALE, 'left', 600); if (N.a.size) D.arrow(N.a.dir === 'right' ? 820 : 920, 560, (N.a.dir === 'right' ? 1 : -1) * 100, NET, 28); } else S.text('Net force: ?', 500, 578, 26, NET, 'center', 800); title(q.title);
    },
    side() {
      if (N.fin) return `<h2>Add up the forces</h2>${S.finished('you can find a net force and say what it does', `You got ${N.first} of ${M.QUESTIONS.length} right on your first try. Start again for new numbers.`)}${row(btn('data-mode="park"', 'Next: park the crate'))}`;
      const q = N.q, solved = N.ok || N.shown, list = q.v ? MOVE : STILL;
      let h = `<p class="small muted">Question ${N.i + 1} of ${M.QUESTIONS.length}</p><h2>${q.title}</h2><p>${q.story}</p><h3>1. What is the net force?</h3>${solved ? `<p><b>${N.a.size} N</b></p>` : `<div class="field"><input id="netNum" inputmode="decimal" aria-label="Net force in newtons" value="${N.val.replace(/[^0-9.\-+ ]/g, '')}"> N</div>`}<h3>2. Which way does it point?</h3>${chips('ndir', solved ? N.a.dir : N.dir, DIRS, { off: solved })}<h3>3. What will the ${q.thing} do?</h3>${chips('ndoes', solved ? N.a.does : N.does, list, { stack: true, off: solved })}`;
      if (!solved) h += row(btn('data-ncheck="1"', 'Check'), N.tries > 1 ? btn('data-nshow="1"', 'Show me the working', true) : '') + (N.msg ? fb('bad', N.msg) : '');
      else h += fb(N.ok ? 'good' : 'info', `${N.ok ? 'Correct.' : 'Here is the working.'} ${working()} ${MEANS[N.a.does]}`) + row(btn('data-nnext="1"', N.i < M.QUESTIONS.length - 1 ? 'Next question' : 'Finish'));
      return h;
    },
    input(el) { if (el.id === 'netNum') { N.val = el.value; N.msg = null; } },
    click(d) {
      if (d.ndir) { N.dir = d.ndir; N.msg = null; } if (d.ndoes) { N.does = d.ndoes; N.msg = null; } if (d.nshow) { N.shown = true; N.t = 0; }
      if (d.ncheck) {
        const v = parseFloat(N.val.replace(/[\s,]/g, '')); if (Number.isNaN(v) || !N.dir || !N.does) { N.msg = 'Answer all three parts first.'; return; }
        const bad = []; if (Math.abs(Math.abs(v) - N.a.size) > 0.01) bad.push(`<b>Part 1:</b> ${N.q.tip}`); if (N.dir !== N.a.dir) bad.push('<b>Part 2:</b> the net force points the same way as the bigger side. If the sides are equal, it has no direction.'); if (N.does !== N.a.does) bad.push(N.q.v ? '<b>Part 3:</b> it is already moving right. Does the net force point with the motion, against it, or is there none?' : '<b>Part 3:</b> it starts off still. Which way would the net force send it?');
        N.tries++; if (bad.length) N.msg = `Not yet. ${bad.join('<br>')}`; else { N.ok = true; N.t = 0; if (N.tries === 1) N.first++; }
      }
      if (d.nnext) { if (N.i < M.QUESTIONS.length - 1) loadQ(N.i + 1); else N.fin = true; } if (d.again) { N.first = 0; N.fin = false; loadQ(0); }
    },
  };

  // ---- 5. Park the crate ----------------------------------------------------------------------------------------------------------------
  const K = Object.assign(rig('tiles'), { i: 0, won: {}, state: 'play', ans: {}, best: {}, fin: false }), PQ = [
    { ask: 'Everyone let go. What stopped the crate?', opts: [['used', 'Its push ran out', 'A push isn’t stored inside the crate. Once people let go, their push is gone. Something else slowed it down.'], ['fric', 'Friction', ''], ['self', 'Things stop by themselves', 'Remember the crate on the air table. It never stopped.']], right: 'fric', yes: 'Yes. After they let go, friction was the only force along the floor, and it pointed against the motion.' },
    { ask: 'How did you stop the crate on the ice?', opts: [['wait', 'I let go and friction stopped it quickly', 'Friction on ice is only 10 N. From 3 m/s, the crate would slide another 36 m!'], ['back', 'I pushed against the way it was moving', '']], right: 'back', yes: 'Yes. You needed a net force against the motion, and friction was too small to do the job. It is why icy roads are so dangerous.' },
    { ask: 'How do you keep the crate at a slow, steady speed?', opts: [['more', 'Keep the push a bit bigger than friction', 'Then there is always force left over, so it keeps speeding up until the glass breaks.'], ['bal', 'Make the push equal to friction', ''], ['none', 'Let go', 'With no push, friction slows it down.']], right: 'bal', yes: 'Yes. Three people start it moving, then two people balance the 200 N of friction. Balanced forces mean a steady speed.' },
  ];
  const startM = i => { K.i = i; K.st.surf = M.MISSIONS[i].surf; K.state = 'play'; K.moved = false; reset(K); };
  { const m0 = +url.get('mission'); startM(m0 >= 1 && m0 <= 3 ? m0 - 1 : 0); }
  const park = {
    draw(dt) {
      const m = M.MISSIONS[K.i]; if (K.state === 'play') tick(K, dt); if (Math.abs(K.st.v) > 0.2) K.moved = true;
      if (K.state === 'play' && m.limit && Math.abs(K.st.v) > m.limit) { K.state = 'broken'; S.render(); }
      if (K.state === 'play' && K.moved && M.parked(m, K.st, K.R + K.L)) { K.state = 'won'; K.won[K.i] = true; K.best[K.i] = Math.min(K.best[K.i] || 1e9, K.t); S.render(); }
      drawRig(K, { zone: m.zone, marks: true, glass: !!m.limit, broken: K.state === 'broken', limit: m.limit }); title(`Mission ${K.i + 1}: ${m.title}`);
      const x = q => 560 + (q + 4) * 18; S.box(556, 20, 420, 20, 10, 'rgba(255,255,255,.14)'); S.box(x(m.zone[0]), 20, (m.zone[1] - m.zone[0]) * 18, 20, 4, GREEN); S.dot(Math.max(562, Math.min(970, x(K.st.x))), 30, 9, '#e0ad6c'); live(K);
    },
    side() {
      const m = M.MISSIONS[K.i]; if (K.fin) return `<h2>Park the crate</h2><table class="t"><tr><th>Mission</th><th>Your best time</th></tr>${M.MISSIONS.map((q, i) => `<tr><td>${q.title}</td><td>${K.best[i] ? K.best[i].toFixed(1) + ' s' : 'not done yet'}</td></tr>`).join('')}</table>${S.finished('you are in charge of the forces', 'To start something, stop it or change its speed, you need a net force. To keep it steady, you need balanced forces.')}${row(btn('data-mode="real"', 'Next: fix the friction'))}`;
      let h = `${chips('mission', K.i, M.MISSIONS.map((q, i) => [i, (K.won[i] ? '✓ ' : '') + `Mission ${i + 1}`]))}<h2>${m.title}</h2><p>${m.text}</p>`;
      if (K.state === 'broken') return h + fb('bad', `<b>Smash!</b> It went faster than ${m.limit} m/s. Whenever some push is left over, it keeps speeding up. Get it moving, then quickly make the forces equal.`) + row(btn('data-reset="1"', 'Try again'));
      if (K.state === 'won') { const q = PQ[K.i], a = K.ans[K.i]; h += fb('good', `<b>Parked in ${K.t.toFixed(1)} seconds!</b>`) + `<h3>${q.ask}</h3>${chips('pans', a, q.opts.map(o => [o[0], o[1]]), { stack: true })}`; if (a) h += fb(a === q.right ? 'good' : 'bad', a === q.right ? q.yes : q.opts.find(o => o[0] === a)[2]); return h + row(a === q.right ? btn('data-pnext="1"', K.i < 2 ? 'Next mission' : 'Finish') : '', btn('data-reset="1"', 'Beat your time', true)); }
      return h + controls(K, 'Start this mission again') + `<p class="small muted">If you slide too far, you can push it back. The bar at the top of the picture shows where you are.</p>`;
    },
    click(d) { if (K.state === 'play') pressed(K, d); if (d.reset) startM(K.i); if (d.mission !== undefined) startM(+d.mission); if (d.pans) K.ans[K.i] = d.pans; if (d.pnext) { if (K.i < 2) startM(K.i + 1); else K.fin = true; } if (d.again) { Object.assign(K, { won: {}, ans: {}, best: {}, fin: false }); startM(0); } },
  };

  // ---- 6. Fix the friction ----------------------------------------------------------------------------------------------------------------
  const realCases = M.REAL.map(q => ({ title: q.title, story: `${q.story} Think first: does this job need <b>more</b> friction, or <b>less</b>?`, ask: q.ask,
    options: q.options.map(o => [o[0], o[1], o[2], o[0]]),
    draw(g, st) {
      const o = q.options.find(x => x[0] === st.pick), level = o ? o[3] : q.now, look = o ? o[4] : q.oily ? 'oil' : q.wet ? 'wet' : 'plain', rough = look === 'wet' || look === 'oil' ? 0.3 : level, shift = S.clock * (14 + 90 * (1 - level));
      D.closeup(300, 330, 230, { rough, look, shift, top: '#c99a6b', bottom: '#7f8a99' }); if (S.on('labels')) { S.text('The two surfaces, close up', 300, 592, 19, PALE, 'center', 700); if (look === 'oil') D.chip('slippery layer', 300, 345, { size: 17 }); if (look === 'wet') D.chip('wet', 300, 345, { size: 17 }); }
      S.text('How much friction?', 760, 150, 22, '#fff', 'center', 800); const c = S.ctx, gr = c.createLinearGradient(590, 0, 930, 0); gr.addColorStop(0, '#4aa8d8'); gr.addColorStop(1, '#ff6f7d'); S.box(590, 200, 340, 34, 17, gr); const x = 604 + 312 * level; S.line([[x, 186], [x, 248]], '#fff', 7); S.text('slips easily', 590, 264, 17, PALE, 'left'); S.text('grips hard', 930, 264, 17, PALE, 'right');
      S.box(590, 320, 340, 150, 14, '#1a2f43'); S.text(o ? 'With this fix' : 'Right now', 760, 350, 19, NET, 'center', 800); S.text(level > 0.6 ? 'lots of friction' : level > 0.3 ? 'some friction' : 'very little friction', 760, 392, 25, '#fff', 'center', 800);
      const good = q.need === 'less' ? level < 0.3 : level > 0.6; S.text(!o ? '' : good ? '✓ That is what we want' : 'Not what we want', 760, 436, 20, good ? GREEN : '#ff9d8a', 'center', 700);
    } }));
  const real = window.Poe.cases({ title: 'Fix the friction', word: 'Problem', list: realCases, next: ['Go further: crates in a row', 'crates'], done: ['you fixed five friction problems', 'Friction isn’t good or bad. We want less of it when things should slide, and more of it when we need grip. Look around today and find one of each.'] });

  // Arrow keys: one more push that way, or one fewer the other way.
  document.addEventListener('keydown', e => { if (!S.started || !['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.matches('input, textarea')) return; const r = S.mode === 'push' ? P : S.mode === 'park' && K.state === 'play' ? K : null; if (!r) return; e.preventDefault(); if (e.repeat) return; const [a, b] = e.key === 'ArrowRight' ? ['R', 'L'] : ['L', 'R']; if (r[b]) change(r, b, -1); else change(r, a, 1); });
  S.start({ modes: { start: window.Lesson.tab(intro, ['Start activity 1', 'data-mode="push"']), push, friction, predict, net: netMode, park, real, crates: window.PushFurther.crates, skydiver: window.PushFurther.skydiver } });
})();
