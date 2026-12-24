// Magnets and Fields Lab. The page: walkthrough, push or pull, map a field, predict and test, how strong, magnetic maze, other forces.
(function () {
  'use strict';
  const M = window.MagnetModel, Z = window.MagnetMaze, D = window.MagnetDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), PI = Math.PI, BOX = [0, 56, 1000, 640];
  const title = t => S.text(t, 500, 30, 26, D.GOLD, 'center', 800), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pickUrl = (k, max) => clamp(Math.round(+url.get(k)) || 1, 1, max) - 1;
  const parts = (cur, list) => `<div class="parts">${chips('part', cur, list.map((t, i) => [i, t]))}</div>`;
  // A question in the panel. It remembers the answer. options: [label, why it is wrong]
  const Q = {}, answered = id => Q[id] && Q[id].ok;
  const quiz = (id, ask, options, right, because) => { const v = Q[id] && Q[id].v; return `<h3>${ask}</h3>${chips('quiz', v === undefined ? null : `${id}:${v}:${right}`, options.map((o, i) => [`${id}:${i}:${right}`, o[0]]), { stack: true })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', options[v][1] + ' Try again.')}`; };
  const onQuiz = d => { if (d.quiz) { const [id, v, r] = d.quiz.split(':'); Q[id] = { v: +v, ok: v === r }; } }, forget = (...ids) => ids.forEach(i => delete Q[i]);

  // ---- Start here --------------------------------------------------------------------------------------------------------------
  const intro = [
    { t: 'A push or pull without touching', p: '<p>To kick a ball, your foot has to touch it. That is a <b>contact force</b>.</p><p>A magnet is different. It can move a paper clip <b>before</b> it touches it. A force that works across a gap is a <b>non-contact force</b>.</p>', fig: (g, t) => { D.begin(); D.bench(470); const k = (t % 6) / 6, x = 270 + 160 * D.ease(k * 2), stuck = k > 0.42, cx = stuck ? Math.max(x + 104, 640 - 1600 * (k - 0.42)) : 640; D.bar(M.magnet(x, 440, 0)); D.clip(cx, 448, PI / 2, 1.8); title('A force across a gap'); if (!stuck && k > 0.3) S.text('still not touching', 560, 370, 20, '#fff'); }, ask: ['Which one is a non-contact force?', ['Pushing a door open', 'Earth pulling a ball down as it falls', 'A rope pulling a boat'], 1, 'Nothing touches the ball as it falls. Gravity works across a gap too.'] },
    { t: 'Every magnet has two ends', p: '<p>The two ends are called <b>poles</b>. Here, the <b>north</b> pole is red (N), and the <b>south</b> pole is blue (S).</p><p>It is called north because, if you hang a magnet on a string, that end turns to point north.</p>', fig: (g, t) => { D.begin(); const a = -PI / 2 + Math.exp(-(t % 9) * 0.5) * Math.cos((t % 9) * 2.4) * 1.9; S.dot(500, 330, 190, 'rgba(255,255,255,.05)'); S.text('north', 500, 118, 22, '#fff'); S.text('south', 500, 545, 22, '#fff'); D.bar(M.magnet(500, 330, a, 230)); S.dot(500, 330, 6, '#fff'); title('A magnet that is free to turn'); } },
    { t: 'The space around a magnet', p: '<p>The area where a magnet can push or pull is called its <b>magnetic field</b>. You can’t see it, but you can find it.</p><p><b>Think of it like this:</b> you smell a barbecue before you see it. The smell is strong close to the barbecue, and weak further away. A field is a bit like that.</p>', fig: (g, t) => { D.begin(); const m = [M.magnet(500, 340, 0, 200)]; D.filings(m, BOX, Math.min(1, Math.floor(t * 8) / 24)); D.bar(m[0]); title('Iron filings around a magnet'); }, ask: ['Where do you think the field is the strongest?', ['Close to the ends', 'Far away from the magnet', 'The same everywhere'], 0, 'Look at how many filings are at the two ends. You will test this soon.'] },
    { t: 'What you will do', p: '<ol><li>Find the rule for <b>push or pull</b></li><li>Make a <b>map</b> of a field that you can’t see</li><li><b>Predict</b> some odd results, and test them</li><li>Find out what makes a magnet <b>stronger</b></li><li>Use it all to get a puck through a <b>magnetic maze</b></li><li>Compare magnets with <b>gravity</b> and <b>static electricity</b></li></ol><p>It is fine to get a prediction wrong. That is how you find out something new.</p>', fig: (g, t) => { D.begin(); const l = Z.LEVELS[6], k = t % 7 / 7, p = { l, x: 330 + 420 * D.ease(k), y: 141 + 75 * (1 - D.ease(k)), end: null, fall: 0 }; D.maze(p, { b: { pole: 'N', s: 2 }, c: { pole: 'S', s: 2 } }, { reach: true }); title('Can you beat the maze?'); } },
  ];

  // ---- 1. Push or pull? --------------------------------------------------------------------------------------------------------------
  const P = { part: pickUrl('part', 3) }; const other = e => (e === 'N' ? 'S' : 'N');
  const A = { left: 'N', right: 'S', guess: null, run: null, seen: {} }, B = { i: 0, guess: null, t: null, got: {}, right: 0 }, C = { kinds: S.shuffle(['magnet', 'iron', 'aluminium']), bar: 0, end: 'N', t: null, log: {}, say: [null, null, null], done: null };
  const thingAt = i => M.THINGS[i];
  const say = { pull: 'pull together', push: 'push apart' };
  const magnets = {
    draw(dt) {
      D.begin();
      if (P.part === 0) {
        if (A.run && !A.run.over) { M.stepCarts(A.run, dt * 0.8); if (A.run.over) { A.seen[A.left + A.right] = true; S.render(); } }
        D.bench(440); S.line([[20, 442], [980, 442]], '#8ea3b5', 6); const gap = A.run ? A.run.gap : M.CART.start, x = 90 + gap / 2;
        const X = Math.min(405, x), L = D.cart(500 - X, 420, A.left, A.right, true), R = D.cart(500 + X, 420, A.right, A.left, false);
        if (S.on('lines')) D.lines([L, R], [0, 60, 1000, 438], { alpha: 0.6, n: 12 });
        if (S.on('forces') && A.run) { const f = M.cartPull(A.run, Math.max(8, gap)), n = 26 + 40 * Math.log2(1 + Math.abs(f) * 2.2), s = Math.sign(f); [[L.x, 1], [R.x, -1]].forEach(([q, d]) => D.arrow(q, 318, q + d * s * n, 318, '#fff', 8)); }
        title(A.run ? 'Let go!' : 'Two magnets on carts'); S.text(`${A.left} faces ${A.right}`, 500, 540, 24, '#fff');
      }
      if (P.part === 1) {
        const o = thingAt(B.i); if (B.t !== null) { B.t += dt; if (B.t > 3 && !B.got[o.k]) { B.got[o.k] = B.guess === (o.sticks ? 'yes' : 'no') ? 'right' : 'wrong'; S.render(); } }
        const t = B.t === null ? 0 : B.t, down = D.ease(t / 1.2) * 130 - D.ease((t - 1.6) / 1.2) * 130, H = { drink: 50, food: 42, coin: 38, ring: 30, wire: 30, clip: 34, nail: 16, peg: 16 }[o.k], y0 = 500 - H, tip = 210 + down * 1.0, lift = o.sticks && t > 1.2; D.bench(500);
        const yy = 500 - 2 * H; const my = 150 + D.ease(t / 1.2) * (yy - 240) - D.ease((t - 1.6) / 1.2) * 130, oy = lift ? Math.min(y0, my + 90 + H) : y0; D.thing(o.k, 500, oy); D.bar(M.magnet(500, my, PI / 2)); title(o.name); if (tip && S.on('labels') && B.got[o.k]) D.chip(o.sticks ? 'It sticks' : 'Nothing happens', 760, 330, { size: 22, col: o.sticks ? '#2b8a3e' : '#4b5b6b' });
      }
      if (P.part === 2) {
        if (C.t !== null) { C.t += dt; if (C.t > 2.4) { C.log[C.bar + C.end] = M.bar(C.kinds[C.bar], C.end); C.t = null; C.shown = true; S.render(); } }
        const r = M.bar(C.kinds[C.bar], C.end), t = C.t === null ? (C.shown ? 9 : 0) : C.t, near = D.ease(t / 1.3), go = D.ease((t - 1.3) / 0.8);
        [0, 1, 2].forEach(i => { const y = 170 + i * 165, cur = i === C.bar, dx = cur ? (r === 'pull' ? -40 : r === 'push' ? 70 : 0) * go : 0, x = 690 + dx; if (C.done) { const k = C.kinds[i]; if (k === 'magnet') D.bar(M.magnet(x, y, 0)); else { S.box(x - 90, y - 23, 180, 46, 7, k === 'iron' ? '#7d8a96' : '#d5dde4'); S.text(k, x, y, 22, k === 'iron' ? '#fff' : '#23313d', 'center', 800); } } else { S.box(x - 90, y - 23, 180, 46, 7, D.grad(0, y - 23, 0, y + 23, '#d9b27c', '#a77d45')); for (let j = 0; j < 6; j++) S.line([[x - 80 + j * 30, y - 23], [x - 95 + j * 30 + 15, y + 23]], 'rgba(90,60,25,.25)', 2); S.text('Bar ' + 'ABC'[i], x, y, 24, '#3a2610', 'center', 800); } });
        const y = 170 + C.bar * 165; if (!C.done) { D.bar(M.magnet(250 + 215 * near, y, C.end === 'N' ? 0 : PI)); if (C.shown && C.t === null) D.chip(r === 'nothing' ? 'nothing happens' : r, 560, y - 58, { size: 20 }); } title('One of these is a magnet');
      }
    },
    side() {
      let h = parts(P.part, ['Two magnets', 'What sticks?', 'Mystery bars']);
      if (P.part === 0) {
        const n = Object.keys(A.seen).length, busy = A.run && !A.run.over, over = A.run && A.run.over, res = M.attract(A.left, A.right) ? 'pull' : 'push';
        h += `<h2>Push or pull?</h2><p>Two magnets are on carts that roll easily. Choose which ends face each other, then let go.</p>
          <div class="field">Left cart: ${chips('left', A.left, [['N', 'N faces in'], ['S', 'S faces in']], { off: busy })}</div><div class="field">Right cart: ${chips('right', A.right, [['N', 'N faces in'], ['S', 'S faces in']], { off: busy })}</div>`;
        if (!over) h += `<h3>What will the carts do?</h3>${chips('guess', A.guess, [['pull', 'Pull together'], ['push', 'Push apart']], { off: busy })}${row(btn('data-go="1"', busy ? 'Watch the carts…' : 'Let go', false, !A.guess || busy))}`;
        else h += fb(A.guess === res ? 'good' : 'info', `${A.guess === res ? 'You predicted it.' : 'Not what you predicted, and that is useful.'} ${A.left} and ${A.right} <b>${say[res]}</b>. ${res === 'pull' ? 'They got faster and faster as the gap got smaller.' : 'The push was strongest at the start, when they were close.'}`) + (n < 4 ? row(btn('data-nextpair="1"', 'Try a different pair')) : '');
        h += `<h3>Your results</h3><table class="t"><tr><th>Ends facing each other</th><th>What happened</th></tr>${M.FACES.map(([a, b]) => `<tr><td>${a} and ${b}</td><td>${A.seen[a + b] ? say[M.attract(a, b) ? 'pull' : 'push'] : '?'}</td></tr>`).join('')}</table>`;
        if (n === 4) h += quiz('rule', 'What is the rule?', [['North always pulls, and south always pushes', 'Look at N and N in your table. Did they pull?'], ['Opposite poles pull together, and like poles push apart', ''], ['The bigger magnet always wins', 'These magnets are the same size.']], 1, '<b>Opposite poles attract</b> (pull together). <b>Like poles repel</b> (push apart). “Like” means “the same”.') + (answered('rule') ? row(btn('data-part="1"', 'Next: what sticks to a magnet?')) : '');
        return h;
      }
      if (P.part === 1) {
        const o = thingAt(B.i), n = Object.keys(B.got).length, seen = B.got[o.k], busy = B.t !== null && !seen;
        h += `<h2>What sticks to a magnet?</h2><p>Many people get some of these wrong. Predict first, then lower the magnet.</p>${chips('thing', B.i, M.THINGS.map((x, i) => [i, `${B.got[x.k] ? '✓ ' : ''}${x.name}`]), { off: busy })}`;
        if (!seen) h += `<h3>${o.name}: will it stick?</h3>${chips('stick', B.guess, [['yes', 'It will stick'], ['no', 'It won’t stick']], { off: busy })}${row(btn('data-lower="1"', busy ? 'Watch…' : 'Lower the magnet', false, !B.guess || busy))}`;
        else h += fb(seen === 'right' ? 'good' : 'info', `${seen === 'right' ? 'You predicted it. ' : 'Surprised? '}It ${o.sticks ? 'sticks' : 'doesn’t stick'}. It is made of ${o.of}.`) + (n < M.THINGS.length ? row(btn('data-nextthing="1"', 'Next object')) : '');
        if (n) h += `<p class="small"><b>Sticks:</b> ${M.THINGS.filter(x => B.got[x.k] && x.sticks).map(x => x.name.toLowerCase()).join(', ') || 'none yet'}<br><b>Doesn’t stick:</b> ${M.THINGS.filter(x => B.got[x.k] && !x.sticks).map(x => x.name.toLowerCase()).join(', ') || 'none yet'}</p>`;
        if (n === M.THINGS.length) h += quiz('metal', 'What do the things that stuck have in common?', [['They are all made of metal', 'Gold, copper and aluminium are metals, and they didn’t stick.'], ['They all have iron in them', ''], ['They are all heavy', 'A paper clip is very light.']], 1, 'Yes. <b>Iron</b> sticks, and so does <b>steel</b>, because it is mostly iron. Pure nickel and cobalt stick too. Most metals don’t.') + (answered('metal') ? row(btn('data-part="2"', 'Next: mystery bars')) : '');
        return h;
      }
      const busy = C.t !== null, tests = Object.keys(C.log).length, names = [['magnet', 'magnet'], ['iron', 'iron'], ['aluminium', 'aluminium']];
      h += `<h2>Mystery bars</h2><p>One bar is a <b>magnet</b>, one is plain <b>iron</b>, and one is <b>aluminium</b>. They are wrapped in paper. Use your magnet to find out which is which.</p>`;
      if (C.done) return h + S.finished('you found the hidden magnet', 'Iron gets pulled by <b>both</b> ends of a magnet, so a pull doesn’t prove much. <b>Only a push proves that something is a magnet.</b>') + row(btn('data-mode="field"', 'Next: map a field'));
      h += `<h3>1. Test a bar</h3>${chips('bar', C.bar, [[0, 'Bar A'], [1, 'Bar B'], [2, 'Bar C']], { off: busy })}${chips('end', C.end, [['N', 'Use my N end'], ['S', 'Use my S end']], { off: busy })}${row(btn('data-test="1"', busy ? 'Watch…' : 'Bring it close', false, busy))}`;
      h += `<table class="t"><tr><th></th><th>My N end</th><th>My S end</th><th>I think it is…</th></tr>${[0, 1, 2].map(i => `<tr><td>Bar ${'ABC'[i]}</td>${['N', 'S'].map(e => `<td>${C.log[i + e] || '?'}</td>`).join('')}<td><select data-say="${i}" id="say${i}" aria-label="What is bar ${'ABC'[i]}?"><option value="">choose</option>${names.map(([k, t]) => `<option value="${k}" ${C.say[i] === k ? 'selected' : ''}>${t}</option>`).join('')}</select></td></tr>`).join('')}</table>`;
      h += row(btn('data-unwrap="1"', '2. Check my answers', false, C.say.some(x => !x) || busy)); if (C.msg) h += fb('bad', C.msg); if (!tests) h += '<p class="small muted">Do as many tests as you need.</p>'; return h;
    },
    input(el) { if (el.dataset.say !== undefined) { C.say[+el.dataset.say] = el.value || null; C.msg = null; S.render(); } },
    click(d) {
      onQuiz(d); if (d.part !== undefined) P.part = +d.part;
      if (P.part === 0) {
        const busy = A.run && !A.run.over; if (busy) return; if (d.left) { A.left = d.left; A.run = null; A.guess = null; } if (d.right) { A.right = d.right; A.run = null; A.guess = null; } if (d.guess) A.guess = d.guess;
        if (d.go && A.guess) A.run = M.carts(A.left, A.right); if (d.nextpair) { const nx = M.FACES.find(([a, b]) => !A.seen[a + b]); if (nx) [A.left, A.right] = nx; A.run = null; A.guess = null; }
      }
      if (P.part === 1) { const pick = i => { B.i = i; B.t = B.got[thingAt(i).k] ? 9 : null; B.guess = null; }; if (d.thing !== undefined) pick(+d.thing); if (d.stick) B.guess = d.stick; if (d.lower && B.guess) B.t = 0; if (d.nextthing) pick(M.THINGS.findIndex(x => !B.got[x.k])); }
      if (P.part === 2) {
        if (d.again) { Object.assign(C, { kinds: S.shuffle(C.kinds), bar: 0, end: 'N', t: null, log: {}, say: [null, null, null], done: null, shown: false, msg: null }); return; }
        if (d.bar !== undefined) { C.bar = +d.bar; C.shown = false; } if (d.end) { C.end = d.end; C.shown = false; } if (d.test) { C.t = 0; C.shown = false; }
        if (d.unwrap) { const m = C.kinds.indexOf('magnet'); if (C.say.every((x, i) => x === C.kinds[i])) C.done = true; else C.msg = !(C.log[m + 'N'] && C.log[m + 'S']) || Object.keys(C.log).length < 4 ? 'Not yet. Test each bar with <b>both</b> ends of your magnet, then look at the table.' : 'Not yet. Which bar was <b>pushed</b> away? Which one did nothing at all?'; }
      }
    },
  };

  // ---- 2. Map a field --------------------------------------------------------------------------------------------------------------------
  const F = { part: 0, sel: 0 };
  function setField(i) {
    F.part = i; F.sel = 0; F.drag = null;
    if (i === 0) Object.assign(F, { mags: [M.magnet(500, 350, 0)], comp: { x: 160, y: 520, a: -PI / 2, v: 0 }, marks: [], goals: { N: false, S: false } });
    if (i === 1) Object.assign(F, { mags: [M.magnet(500, 350, 0)], dust: 0, sprinkling: false });
    if (i === 2) Object.assign(F, { mags: [M.magnet(270, 350, 0), M.magnet(730, 350, 0)], got: F.got || {} });
    if (i === 3) { F.level = F.level || 0; hide(); }
  }
  function hide() { const h = M.HIDDEN[F.level]; Object.assign(F, { mags: [], comps: [], guess: M.magnet(500, 545, 0), left: h.compasses, verdict: null, found: false }); }
  setField(url.get('mode') === 'field' ? pickUrl('part', 4) : 0);
  const real = () => { const h = M.HIDDEN[F.level]; return M.magnet(h.x, h.y, h.a); };
  const spin = (q, want, dt) => { const d = Math.atan2(Math.sin(want - q.a), Math.cos(want - q.a)); if (CALM) { q.a = want; return; } q.v += (d * 90 - q.v * 7) * dt; q.a += q.v * dt; };
  const items = () => (F.part === 0 ? [F.comp] : F.part === 3 ? [F.guess] : F.mags), sel = () => items()[F.sel] || items()[0];
  const keep = q => { q.x = clamp(q.x, 60, 940); q.y = clamp(q.y, 110, 590); };
  const facing = () => { const [a, b] = F.mags; return { d: Math.hypot(a.x - b.x, a.y - b.y), p: M.pull(a, b) }; };
  function settle() { // after a drag or a key press
    if (F.part === 0) { const c = F.comp, m = F.mags[0]; if (F.marks.every(q => Math.hypot(q.x - c.x, q.y - c.y) > 24)) F.marks.push({ x: c.x, y: c.y, a: M.compass(F.mags, c.x, c.y) }); if (Math.hypot(c.x - (m.x + 90), c.y - m.y) < 95) F.goals.N = true; if (Math.hypot(c.x - (m.x - 90), c.y - m.y) < 95) F.goals.S = true; }
    if (F.part === 2) { const { d, p } = facing(); if (d <= 420 && p > 0.05) F.got.pull = true; if (d <= 420 && p < -0.05) F.got.push = true; }
    if (F.part === 3) F.verdict = null;
  }
  const field = {
    draw(dt) {
      D.begin(); S.box(8, 60, 984, 572, 14, '#101f2e');
      if (F.part === 0) {
        if (F.showLines || S.on('lines')) D.lines(F.mags, BOX, { alpha: 0.75 }); F.marks.forEach(q => D.needle(q.x, q.y, q.a, '#ffd9a0')); D.bar(F.mags[0]); spin(F.comp, M.compass(F.mags, F.comp.x, F.comp.y), dt); D.compass(F.comp.x, F.comp.y, 40, F.comp.a, { sel: true }); if (!F.marks.length) D.chip('drag me', F.comp.x, F.comp.y - 62, { size: 18 }); title('Map the field with a compass');
      }
      if (F.part === 1) { if (F.sprinkling) { F.dust = Math.min(1, F.dust + dt / 2.5); if (F.dust >= 1) { F.sprinkling = false; S.render(); } } if (F.dust) D.filings(F.mags, [10, 62, 990, 630], Math.floor(F.dust * 24) / 24); if (S.on('lines')) D.lines(F.mags, BOX, { alpha: 0.8 }); D.bar(F.mags[0], { sel: true }); title('Sprinkle iron filings'); }
      if (F.part === 2) {
        D.filings(F.mags, [10, 62, 990, 630]); if (S.on('lines')) D.lines(F.mags, BOX, { alpha: 0.8 }); F.mags.forEach((m, i) => D.bar(m, { sel: i === F.sel }));
        const { d, p } = facing(); if (S.on('forces') && Math.abs(p) > 0.03) { const [fx, fy] = M.force(F.mags[0], F.mags[1]), n = Math.hypot(fx, fy), L = 18 + 42 * Math.log2(1 + n * 2); [[F.mags[0], -1], [F.mags[1], 1]].forEach(([m, s]) => D.arrow(m.x, m.y - 40, m.x + s * fx / n * L, m.y - 40 + s * fy / n * L, '#fff', 8)); }
        title(d > 420 ? 'Drag the magnets closer' : p > 0.05 ? 'They pull together' : p < -0.05 ? 'They push apart' : 'Two magnets');
      }
      if (F.part === 3) {
        const r = [real()], g = [F.guess], show = F.verdict && !F.found; if (F.found) { D.filings(r, [10, 62, 990, 630]); D.lines(r, BOX, { alpha: 0.5 }); D.bar(r[0]); }
        F.comps.forEach(q => { spin(q, M.compass(r, q.x, q.y), dt); D.compass(q.x, q.y, 27, q.a, { guess: show ? M.compass(g, q.x, q.y) : undefined }); }); if (!F.found) D.bar(F.guess, { ghost: true, alpha: 0.45 });
        if (!F.found && !F.comps.length) S.text('Click anywhere to put down a compass', 500, 300, 24, 'rgba(255,255,255,.75)'); title(`Hidden magnet ${F.level + 1} of ${M.HIDDEN.length}`);
      }
    },
    side() {
      let h = parts(F.part, ['Compass', 'Iron filings', 'Two magnets', 'Hidden magnet']);
      if (F.part === 0) {
        const n = F.marks.length, ok = F.goals.N && F.goals.S && n >= 8;
        h += `<h2>Map the field with a compass</h2><p>A compass needle is a tiny magnet that can turn. <b>Drag the compass</b> to a spot and let go. It leaves an arrow behind, to show where the red end pointed.</p>
          <div class="goal ${F.goals.N ? 'done' : ''}">${F.goals.N ? '✓' : '☐'} Put it near the <b>north</b> end</div><div class="goal ${F.goals.S ? 'done' : ''}">${F.goals.S ? '✓' : '☐'} Put it near the <b>south</b> end</div><div class="goal ${n >= 8 ? 'done' : ''}">${n >= 8 ? '✓' : '☐'} Leave at least 8 arrows, all around the magnet (${n} so far)</div>`;
        if (ok) h += quiz('arrows', 'Look at your arrows. What do they do?', [['They all point to the north end', 'Look at the arrows near the N end. Do they point at it, or away from it?'], ['They all point the same way', 'Compare the arrows above the magnet with the arrows at the ends.'], ['They go out from the north end and around to the south end', '']], 2, 'Yes. If you join up the arrows, you get curved lines called <b>field lines</b>. They go out of <b>north</b> and in to <b>south</b>.');
        if (answered('arrows')) h += row(btn('data-join="1"', F.showLines ? 'Hide the field lines' : 'Join up the arrows', true), btn('data-part="1"', 'Next: iron filings'));
        return h + row(btn('data-wipe="1"', 'Rub out my arrows', true, !n)) + '<p class="small muted">No mouse? Click the picture, then use the arrow keys to move and Enter to leave an arrow.</p>';
      }
      if (F.part === 1) {
        h += `<h2>Sprinkle iron filings</h2><p>Iron filings are tiny bits of iron. Near a magnet, each one turns into a tiny magnet itself. What pattern do you think they will make?</p>${row(btn('data-dust="1"', F.dust ? 'Sprinkle again' : 'Sprinkle the filings', false, F.sprinkling), btn('data-turn="1"', 'Turn the magnet', true))}`;
        if (F.dust >= 1) h += quiz('ends', 'Where are the most filings?', [['In the middle of the magnet', 'Look again. The sides near the middle have only a few.'], ['At the two ends', ''], ['Spread evenly', 'Compare the ends with the far corners.']], 1, 'The field is <b>strongest at the poles</b>. The filings bunch up there.');
        if (answered('ends')) { h += `<p>Now switch on <b>Field lines</b> under the picture, or press this button.</p>${row(btn('data-lines="1"', S.on('lines') ? 'Hide the field lines' : 'Show the field lines', true))}`; if (S.on('lines') || answered('close')) h += quiz('close', 'Field lines are a drawing of the field. What does it mean when the lines are close together?', [['The field is stronger there', ''], ['The field is weaker there', 'Look at where the lines are closest together. Are there many filings there?'], ['There is more metal there', 'The lines go through empty air.']], 0, '<b>Close together = strong. Far apart = weak.</b> It is like the crowd at a concert: people are packed together near the stage. The lines themselves aren’t real. They are a way to draw something invisible.'); }
        if (answered('close')) h += row(btn('data-part="2"', 'Next: two magnets')); return h;
      }
      if (F.part === 2) {
        h += `<h2>Two magnets</h2><p>Drag the magnets, and turn the one with the gold outline. Watch the pattern <b>between</b> them.</p>${row(btn('data-turn="1"', 'Turn it a quarter'), btn('data-flip="1"', 'Swap its ends', true), btn('data-other="1"', 'Choose the other one', true))}
          <div class="goal ${F.got.pull ? 'done' : ''}">${F.got.pull ? '✓' : '☐'} Bring them close so that they <b>pull</b></div><div class="goal ${F.got.push ? 'done' : ''}">${F.got.push ? '✓' : '☐'} Bring them close so that they <b>push</b></div>`;
        if (F.got.pull && F.got.push) h += `<p class="small">Now look at the space between the magnets in each case. Field lines can help.</p>` + quiz('gap', 'A friend shows you a field map. The lines from the two magnets bend <b>away</b> from each other, and there is an empty gap in the middle. What are the magnets doing?', [['Pulling together', 'When they pull, lines go straight across from one magnet to the other.'], ['Pushing apart', ''], ['Nothing', 'Turn your magnets so that N faces N, and look at the middle.']], 1, 'Like poles face each other, so they <b>repel</b>. When opposite poles face each other, the lines <b>join</b> the two magnets, like stretched rubber bands pulling them together.');
        if (answered('gap')) h += row(btn('data-part="3"', 'Next: find a hidden magnet')); return h;
      }
      const v = F.verdict;
      h += `<h2>Find the hidden magnet</h2><p>There is a magnet under the table. Click to put down compasses, and use them to work out where it is and which way it points. Then drag the pale magnet on top of it.</p>`;
      if (F.found) return h + fb('good', `<b>Found it</b>, with ${F.comps.length} compass${F.comps.length === 1 ? '' : 'es'}.`) + (F.level < M.HIDDEN.length - 1 ? row(btn('data-nexthide="1"', `Next one (only ${M.HIDDEN[F.level + 1].compasses} compasses)`)) : S.finished('you can find a magnet that you can’t see', 'Geologists do this too. They fly over the land with a magnetic sensor to find iron ore deep under the ground.') + row(btn('data-mode="predict"', 'Next: predict and test')));
      h += `<p><b>Compasses left: ${F.left}</b></p>${row(btn('data-turn="1"', 'Turn my magnet', true), btn('data-flip="1"', 'Swap its ends', true), btn('data-judge="1"', 'Check my answer', false, F.comps.length < 2))}`;
      if (v) h += fb('bad', { flipped: 'Right place, but the ends are the <b>wrong way around</b>. The red end of a needle points <b>away</b> from north and <b>towards</b> south.', turned: 'You are in the right place, but it needs to <b>turn</b>.', place: 'Not there yet.' }[v] + ' The dashed line in each compass shows where the needle <b>would</b> point if you were right.');
      return h + row(btn('data-rehide="1"', 'Pick up the compasses', true, !F.comps.length)) + '<details class="small"><summary>I need a hint</summary><p>Follow the red ends of the needles. They lead you around to the <b>south</b> pole. Go backwards along them to get to the <b>north</b> pole.</p></details>';
    },
    down(x, y) {
      const list = items(), i = F.part === 0 ? (Math.hypot(x - F.comp.x, y - F.comp.y) < 60 ? 0 : -1) : list.findIndex(m => { const dx = x - m.x, dy = y - m.y, u = dx * Math.cos(m.a) + dy * Math.sin(m.a), w = -dx * Math.sin(m.a) + dy * Math.cos(m.a); return Math.abs(u) < m.L / 2 + 14 && Math.abs(w) < 38; });
      if (i >= 0 && !F.found) { F.sel = i; F.drag = [list[i].x - x, list[i].y - y]; return true; }
      if (F.part === 0) { F.sel = 0; F.comp.x = x; F.comp.y = y; keep(F.comp); F.drag = [0, 0]; return true; }
      if (F.part === 3 && !F.found && F.left > 0 && y > 70) { const near = F.comps.some(q => Math.hypot(q.x - x, q.y - y) < 40); if (!near) { F.comps.push({ x: clamp(x, 40, 960), y: clamp(y, 100, 600), a: -PI / 2, v: 0 }); F.left--; } return true; }
      return false;
    },
    dragTo(x, y) { if (!F.drag) return; const q = sel(); q.x = x + F.drag[0]; q.y = y + F.drag[1]; keep(q); },
    up() { if (F.drag) { F.drag = null; settle(); } },
    key(k) { const q = sel(), s = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[k]; if (s && !F.found) { q.x += s[0]; q.y += s[1]; keep(q); if (F.part > 1) settle(); return true; } if (k === 'Enter' && F.part === 0) { settle(); return true; } return false; },
    click(d) {
      onQuiz(d); if (d.part !== undefined) { setField(+d.part); return; }
      if (d.wipe) F.marks = []; if (d.join) F.showLines = !F.showLines; if (d.lines) window.Layers.set('lines', !S.on('lines')); if (d.dust) { F.dust = 0.01; F.sprinkling = true; }
      if (d.turn) { sel().a += F.part === 3 ? PI / 4 : PI / 2; settle(); } if (d.flip) { sel().a += PI; settle(); } if (d.other) F.sel = 1 - F.sel;
      if (d.judge) { F.verdict = M.judge(F.guess, real()); if (F.verdict === 'found') F.found = true; } if (d.nexthide) { F.level++; hide(); } if (d.rehide) hide(); if (d.again) { F.level = 0; hide(); }
    },
  };

  // ---- 3. Predict and test ----------------------------------------------------------------------------------------------------------------------
  const floatClip = (x, y, on, p, drop) => { const top = on ? y : y + drop * D.ease(p) * D.ease(p); S.line([[x, 575], [x + (on ? 0 : 14 * D.ease(p * 2)), top + 26]], '#d9c39a', 2); D.clip(x, top + 8, on ? 0 : 1.3 * D.ease(p), 1.7); };
  const predict = window.Poe.predict({
    title: 'What did you find out?', next: ['Next: how strong?', 'strong'],
    done: ['you tested five strange things about magnets', 'You can’t have just one pole, most things can’t block a magnet, and the Earth itself is a magnet.'],
    rounds: [
      { title: 'Cut a magnet in half', intro: 'You saw through the middle of a bar magnet, exactly where the red meets the blue.', ask: 'what will the two pieces be?', options: [['one', 'One north piece and one south piece'], ['two', 'Two smaller magnets, each with a north and a south'], ['none', 'Two pieces that aren’t magnets any more']], right: 'two', go: 'Cut it, then test with a compass', secs: 6,
        draw(g, st) { D.begin(); const p = st.over ? 1 : st.p, gap = 190 * D.ease((p - 0.35) * 3), cut = D.ease(p * 3.3); if (!gap) { D.bar(M.magnet(500, 330, 0, 360), { w: 74 }); if (p) { S.line([[500, 200], [500, 200 + 200 * cut]], '#fff', 5); } } else [-1, 1].forEach(s => D.bar(M.magnet(500 + s * (90 + gap / 2), 330, 0, 180), { w: 74, blank: p < 0.6 })); if (p > 0.6) { const ms = [M.magnet(500 - 90 - gap / 2, 330, 0, 180), M.magnet(500 + 90 + gap / 2, 330, 0, 180)]; if (st.over && S.on('lines')) D.lines(ms, BOX, { alpha: 0.5 }); [[500 - gap / 2 + 42, 330], [500 + gap / 2 - 42, 330], [125, 330], [875, 330]].forEach(([x, y]) => D.compass(x, y, 32, M.compass(ms, x, y))); } },
        saw: 'Each half has a new pole where you cut it. You have two complete magnets.', whyRight: 'tiny', because: 'Iron is full of tiny areas that each act like a little magnet. They are called <b>domains</b>. In a magnet they all point the same way, like a crowd that faces the stage. Split the crowd in two, and <b>both</b> groups still have a front and a back.',
        why: [['paint', 'The paint moved', 'The paint only shows us which pole is which. The compasses found new poles.'], ['tiny', 'A magnet is made of many tiny magnets that all point the same way'], ['small', 'Small magnets are stronger', 'They aren’t stronger. But they do have two poles each.']] },
      { title: 'What can block a magnet?', intro: 'A paper clip on a thread is floating under a magnet. You slide three sheets into the gap, one at a time: cardboard, aluminium and steel.', ask: 'which sheet will make the clip fall?', options: [['card', 'Cardboard'], ['alu', 'Aluminium'], ['steel', 'Steel'], ['all', 'All of them']], right: 'steel', go: 'Slide the sheets in', secs: 9,
        draw(g, st) { D.begin(); D.bench(575); const p = st.over ? 1 : st.p; [['cardboard', '#d9b98a'], ['aluminium', '#dfe7ee'], ['steel', '#7f8f9e']].forEach(([n, col], i) => { const x = 210 + i * 290, q = D.clamp(p * 3 - i), inn = D.ease(q * 2.2), fall = i === 2 ? D.clamp(q * 2.4 - 1.1) : 0; D.bar(M.magnet(x, 150, PI / 2, 150)); S.box(x - 95 - 190 * (1 - inn), 262, 190, 13, 2, col); if (!inn) { S.box(x - 285, 262, 190, 13, 2, '#142739'); } floatClip(x, 300, !(i === 2 && fall > 0), fall, 225); S.text(n, x, 610, 22, '#fff'); if (q >= 1 || st.over) S.text(i === 2 ? 'it fell' : 'still floating', x + 95, 420, 19, i === 2 ? D.GOLD : '#9fe0c0'); }); },
        saw: 'The clip stayed up with cardboard and with aluminium. It only fell when the steel went in.', whyAsk: 'why did steel block it?', whyRight: 'path', because: 'Most materials don’t change a magnetic field at all. But a magnet pulls on steel, and the field lines go <b>through the steel</b> and around, so very few get to the clip. People put sensitive machines inside boxes made of iron mixtures for this reason.',
        why: [['thick', 'The steel was thicker', 'All three sheets are the same thickness.'], ['path', 'Steel is magnetic, so the field goes into the steel instead'], ['metal', 'Metals block magnets', 'Aluminium is a metal, and the clip kept floating.']] },
      { title: 'Floating magnets', intro: 'Ring magnets are on a pencil. Like poles face each other, so one ring floats above another. You are going to drop a <b>third</b> ring on top.', ask: 'what will happen to the gap at the bottom?', options: [['same', 'It will stay the same'], ['small', 'It will get smaller'], ['zero', 'It will close, and the rings will touch']], right: 'small', go: 'Add the third ring', secs: 5,
        draw(g, st) { D.begin(); D.bench(560); const p = st.over ? 1 : st.p, on = D.ease((p - 0.25) / 0.3), wob = p > 0.5 && p < 1 ? Math.sin(p * 60) * 14 * (1 - p) * (CALM ? 0 : 1) : 0, g1 = M.ringGap(1) + (M.ringGap(2) - M.ringGap(1)) * on + wob, g2 = M.ringGap(1) + 170 * (1 - D.ease(p / 0.5)); S.box(490, 80, 20, 480, 4, '#e2b04a'); const ring = (y, up) => { S.box(400, y - 34, 200, 17, [8, 8, 0, 0], up ? D.RED : D.BLUE); S.box(400, y - 17, 200, 17, [0, 0, 8, 8], up ? D.BLUE : D.RED); S.text(up ? 'N' : 'S', 500, y - 25, 15, '#fff', 'center', 800); S.text(up ? 'S' : 'N', 500, y - 8, 15, '#fff', 'center', 800); }; ring(560, true); const y1 = 526 - g1; ring(y1, false); if (p > 0) ring(y1 - 34 - g2, true); const mark = (a, b, t) => { S.line([[640, a], [640, b]], '#fff', 3); S.text(t, 655, (a + b) / 2, 19, '#fff', 'left'); }; mark(526, y1, 'bottom gap'); if (p >= 1) mark(y1 - 34, y1 - 34 - g2, 'top gap'); S.line([[330, 526 - M.ringGap(1)], [400, 526 - M.ringGap(1)]], D.GOLD, 2, [6, 5]); S.text('start', 322, 526 - M.ringGap(1), 17, D.GOLD, 'right'); },
        saw: 'The bottom gap got smaller, but the rings didn’t touch. The bottom gap has to hold up <b>two</b> rings now, and the top gap only holds up one.', whyAsk: 'how can the same magnets hold up twice the weight?', whyRight: 'close', because: 'The push gets <b>stronger as the gap gets smaller</b>. The ring sinks until the push up is equal to the weight pushing down. Then the forces are <b>balanced</b>, so it stops.',
        why: [['close', 'Magnets push harder when they are closer together'], ['light', 'The rings weigh less when they float', 'Gravity still pulls on them just as much. Something has to balance it.'], ['pencil', 'The pencil holds them up', 'The rings slide freely on the pencil. It only stops them from tipping over.']] },
      { title: 'A chain of paper clips', intro: 'A magnet holds an iron nail, and the nail holds three paper clips. The clips are <b>not</b> touching the magnet. Now you hold the nail still and pull the magnet away.', ask: 'what will the clips do?', options: [['fall', 'Fall off'], ['stay', 'Stay on the nail forever'], ['follow', 'Jump up to the magnet']], right: 'fall', go: 'Pull the magnet away', secs: 5,
        draw(g, st) { D.begin(); D.bench(570); const p = st.over ? 1 : st.p, up = D.ease(p * 2); D.bar(M.magnet(500 - 270 * up, 162 + 20 * up, PI / 2, 160)); D.nail(500, 312, PI / 2, 130); [0, 1, 2].forEach(i => { const f = D.clamp(p * 2.6 - 0.75 - i * 0.08), y0 = 392 + i * 36, y = Math.min(556, y0 + 400 * f * f); D.clip(500 + (i - 1) * 46 * f, y, f * (1.4 + i * 0.2), 1.35); }); if (S.on('labels')) { D.chip('iron nail', 640, 312, { to: [510, 312] }); } if (p > 0 && p < 1) S.text('the magnet moves away', 230, 300, 20, '#fff'); },
        saw: 'With the magnet close, the nail worked like a magnet. When the magnet moved away, the clips fell.', whyAsk: 'why did the nail stop holding the clips?', whyRight: 'mix', because: 'Near a magnet, the domains in the iron <b>line up</b>, so the nail becomes a magnet for a while. Take the magnet away, and most of them get <b>mixed up</b> again. Steel is better at keeping its domains lined up, so a steel needle can stay magnetic. That is how people made the first compasses.',
        why: [['glue', 'The magnetism in the nail ran out, like a flat battery', 'Magnetism isn’t used up like that. Think about the tiny magnets inside the nail.'], ['mix', 'The tiny magnets inside the nail got mixed up again'], ['heavy', 'The clips got too heavy', 'Their mass didn’t change.']] },
      { title: 'The biggest magnet you know', intro: 'A compass needle’s <b>north</b> pole points to the Arctic, at the top of the world. The Earth acts as if it has a giant bar magnet inside it.', ask: 'which pole of the giant magnet is under the Arctic?', options: [['N', 'A north pole'], ['S', 'A south pole']], right: 'S', go: 'Look inside the Earth', secs: 5,
        draw(g, st) { D.begin(); const p = st.over ? 1 : st.p, R = 205, x = 500, y = 345, k = D.ease(p * 1.6 - 0.3), m = [M.magnet(x, y, PI / 2 + 0.17, 170, 1)]; if (k > 0) D.lines(m, BOX, { alpha: 0.65 * k }); S.ctx.globalAlpha = 1 - 0.65 * k; S.dot(x, y, R, '#2d78b8'); S.ctx.fillStyle = '#4d9a57'; [[-70, -95, 78, 46], [40, 60, 64, 40], [105, -60, 45, 62], [-110, 50, 34, 50]].forEach(([a, b, w, h]) => { S.ctx.beginPath(); S.ctx.ellipse(x + a, y + b, w, h, 0.3, 0, 7); S.ctx.fill(); }); [[-1, 48], [1, 40]].forEach(([s, h]) => { S.ctx.beginPath(); S.ctx.ellipse(x, y + s * (R - 14), 78, h * 0.42, 0, 0, 7); S.ctx.fillStyle = '#eef6fb'; S.ctx.fill(); }); S.ctx.globalAlpha = 1; if (k > 0) D.bar(m[0], { alpha: k }); [[-230, -110], [235, -20], [-215, 130], [0, -250]].forEach(([a, b]) => D.compass(x + a, y + b, 30, M.compass(m, x + a, y + b))); S.text('Arctic', x + 95, y - R - 28, 19, '#fff'); S.text('Antarctica', x, y + R + 24, 19, '#fff'); },
        saw: 'There is a magnetic <b>south</b> pole under the Arctic. It is a strange name, but it has to be that way.', whyRight: 'opp', because: 'The needle’s north pole is <b>pulled</b> towards the Arctic, and only opposite poles pull together. There isn’t really a bar magnet down there. The field comes from hot liquid iron moving deep inside the Earth.',
        why: [['cold', 'Cold places attract magnets', 'Antarctica is even colder, and the needle’s north end points away from it.'], ['opp', 'Opposite poles attract, and the needle’s north end is pulled that way'], ['iron', 'There is a lot of iron in the Arctic ice', 'Ice is frozen water. The field comes from deep inside the Earth.']] },
    ],
  });

  // ---- 4. How strong? -----------------------------------------------------------------------------------------------------------------------------
  const H = { part: url.get('mode') === 'strong' ? pickUrl('part', 3) : 0 };
  const G = { mm: 0, t: null, rows: {}, now: null, guess: '', msg: '' }, order = () => S.shuffle([-1, 0, 1]);
  const VAR = { turns: ['Turns of wire', ''], cells: ['Batteries', ''], core: ['Rod', ''] }, E = { v: { turns: 10, cells: 1, core: 'iron' }, on: false, t: 0, log: [], flip: false }, K = { kind: null, phase: 'idle', t: 0, tried: {} };
  const words = (k, v) => (k === 'core' ? M.CORES[v][0].toLowerCase() : k === 'turns' ? `${v} turns` : `${v} batter${v > 1 ? 'ies' : 'y'}`), diff = (a, b) => Object.keys(VAR).filter(k => a.v[k] !== b.v[k]);
  const count = n => `${n} clip${n === 1 ? '' : 's'}`;
  const pair = k => { let best = null; E.log.forEach((a, i) => E.log.slice(i + 1).forEach(b => { const q = diff(a, b); if (q.length === 1 && q[0] === k && a.n !== b.n) { const x = a.n < b.n ? [a, b] : [b, a]; if (!best || x[1].n - x[0].n > best[1].n - best[0].n) best = x; } })); return best; };
  const EASK = { turns: 'Do more turns of wire make it stronger?', cells: 'Do more batteries make it stronger?', core: 'Does the rod matter?' };
  const enough = () => [0, 1, 2].every(m => G.rows[m]);
  function graph(x, y, w, h, upto) { const X = m => x + m / 5 * w, Y = n => y + h - n / 13 * h; S.box(x - 58, y - 34, w + 84, h + 92, 12, 'rgba(6,14,24,.75)'); for (let n = 0; n <= 12; n += 3) { S.line([[x, Y(n)], [x + w, Y(n)]], 'rgba(255,255,255,.14)', 1); S.text(n, x - 16, Y(n), 15, '#cfe0ea', 'center', 600); } S.line([[x, y - 6], [x, y + h], [x + w + 6, y + h]], '#fff', 2); for (let m = 0; m <= 5; m++) S.text(m, X(m), y + h + 18, 15, '#cfe0ea', 'center', 600); S.text('Thickness of card (mm)', x + w / 2, y + h + 42, 16, '#fff'); S.text('Clips held', x - 40, y - 20, 16, '#fff', 'left'); if (upto) S.line(Array.from({ length: 51 }, (_, i) => { const m = i / 10, a = Math.floor(m), f = m - a, q = k => M.HELD[clamp(k, 0, 5)]; return [X(m), Y(q(a) + (q(a + 1) - q(a)) * f)]; }), '#7ff0c8', 3); Object.entries(G.rows).forEach(([m, r]) => S.dot(X(+m), Y(M.mean(r)), 6, D.GOLD)); }
  const strong = {
    draw(dt) {
      D.begin();
      if (H.part === 0) {
        if (G.t !== null) { G.t += dt; if (G.t > 3.4) { G.rows[G.mm] = G.now; G.t = null; G.held = M.HELD[G.mm]; S.render(); } }
        const k = G.t === null ? -1 : Math.min(2, Math.floor(G.t / 1.13)), n = k >= 0 ? G.now[k] : G.rows[G.mm] ? G.rows[G.mm][2] : 0, f = k >= 0 ? (G.t / 1.13) % 1 : 1; D.bench(585); D.bar(M.magnet(220, 170, PI / 2, 190, 1), { w: 80 }); D.card(220, 268, 210, G.mm); const y = 268 + G.mm * 9; D.hang(Math.round(n * Math.min(1, f * 2.2)), 220, y, S.clock); if (k >= 0) S.text(`Try ${k + 1} of 3: ${n} clip${n === 1 ? '' : 's'}`, 220, 545, 21, '#fff'); if (S.on('labels')) { D.chip(G.mm ? `${G.mm} mm of card` : 'no card', 400, 268 + G.mm * 4, { size: 16 }); } graph(570, 170, 360, 290, Object.keys(G.rows).length === 6); title('Does distance matter?');
      }
      if (H.part === 1) {
        const n = E.on ? M.lifted(E.v.turns, E.v.cells, E.v.core) : 0; if (E.on) E.t += dt; D.bench(590); const north = !E.flip, w = D.coil(420, 360, E.v.turns, E.v.core, E.on, north), bx = 640, by = 500; S.line([w[1], [560, w[1][1]], [560, by], [bx - 8, by]], '#e08a4a', 4); const sx = 900; S.line([w[0], [330, w[0][1]], [330, 70], [sx, 70], [sx, 380]], '#e08a4a', 4); S.line([[sx, 420], [sx, by], [bx + E.v.cells * 78 - 5, by]], '#e08a4a', 4); S.line([[sx, 420], [sx + (E.on ? 0 : 26), 382]], '#eef4f8', 6); S.dot(sx, 380, 6, '#eef4f8'); S.dot(sx, 420, 6, '#eef4f8'); D.battery(bx, by, E.v.cells, E.flip);
        const m = [M.magnet(420, 235, north ? PI / 2 : -PI / 2, 250, E.on ? Math.max(0.03, n / 14) : 0.0001)]; if (E.on && S.on('lines') && n > 1) D.lines(m, [0, 56, 600, 588], { alpha: 0.5, n: 10 }); D.hang(E.on ? Math.min(n, Math.ceil(E.t * 22)) : 0, 420, 358, S.clock); if (!E.on && E.log.length) for (let i = 0; i < E.log[E.log.length - 1].n; i++) D.clip(420 + (D.rnd(i) - 0.5) * 190, 578 - D.rnd(i + 50) * 12, D.rnd(i + 9) * 6, 1.05); const a = M.compass(m, 160, 250); D.compass(160, 250, 40, a); if (S.on('labels')) { S.text(E.on ? 'switch: on' : 'switch: off', sx - 75, 400, 18, '#fff'); if (E.on) S.text(`${n} clip${n === 1 ? '' : 's'}`, 250, 470, 28, D.GOLD); } title('Build an electromagnet');
      }
      if (H.part === 2) {
        K.t += dt; const ph = K.phase, t = K.t; if (ph === 'lift' && t > 3) { K.phase = 'over'; K.t = 0; S.render(); } if (ph === 'drop' && t > 1.6) { K.phase = K.kind === 'electro' ? 'done' : 'stuck'; if (K.kind === 'electro') K.won = true; else K.tried.perm = true; K.t = 0; S.render(); }
        const x0 = 270, x1 = 760, q = ph === 'idle' ? 0 : ph === 'lift' ? t / 3 : 1, dn = D.ease(q * 3) - D.ease(q * 3 - 1), x = x0 + (x1 - x0) * D.ease(q * 3 - 2), y = 210 + dn * 190, has = (ph === 'lift' && q > 0.33) || ph === 'over' || ph === 'stuck' || (ph === 'drop' && K.kind !== 'electro'), fall = ph === 'drop' && K.kind === 'electro' ? D.clamp(t * 1.5) : 0;
        D.bench(560); S.line([[60, 90], [960, 90]], '#d8a13a', 16); S.line([[90, 90], [90, 560]], '#b9852a', 16); S.line([[x, 90], [x, y - 24]], '#dfe6ec', 5); S.box(x - 26, 78, 52, 26, 4, '#8a6420'); const on = K.kind === 'electro' && (ph === 'lift' || ph === 'over'); if (on || (K.kind && K.kind !== 'electro')) D.glow(x, y + 5, 110, 'rgba(255,209,102,.28)'); S.box(x - 72, y - 24, 144, 34, 8, '#59697a'); S.box(x - 60, y + 8, 120, 9, 3, '#c9d3dc');
        S.box(650, 480, 230, 58, 6, '#4a7c59'); S.box(880, 450, 74, 88, 10, '#5f9a71'); S.box(896, 462, 42, 30, 4, '#bfe3f0'); [690, 830, 915].forEach(a => { S.dot(a, 545, 21, '#0d141b'); S.dot(a, 545, 9, '#8496a5'); });
        const cy = has ? y + 57 : ph === 'done' || fall ? y + 57 + (443 - y - 57) * (ph === 'done' ? 1 : fall * fall) : 512, cx = ph === 'idle' || (ph === 'lift' && q <= 0.33) ? x0 : x; S.box(cx - 90, cy - 12, 180, 42, 12, '#b8483f'); D.path([[cx - 58, cy - 10], [cx - 36, cy - 40], [cx + 38, cy - 40], [cx + 62, cy - 10]], true); S.ctx.fillStyle = '#93372f'; S.ctx.fill(); [-52, 52].forEach(d => { S.dot(cx + d, cy + 30, 16, '#151c23'); S.dot(cx + d, cy + 30, 7, '#7d8a96'); }); title(ph === 'stuck' ? 'It won’t let go!' : ph === 'done' ? 'Delivered' : 'The scrapyard crane');
      }
    },
    side() {
      let h = parts(H.part, ['Distance', 'Electromagnet', 'Scrapyard crane']);
      if (H.part === 0) {
        const n = Object.keys(G.rows).length, busy = G.t !== null, guessed = G.guessed !== undefined;
        h += `<h2>Does distance matter?</h2><p>Put sheets of card between the magnet and the paper clips. Each sheet is 1 mm thick. Count the clips it can hold, three times, and find the average.</p>`;
        if (enough() && !guessed) h += `<h3>Predict: how many clips will it hold through 3 mm?</h3><div class="field"><input id="gNum" inputmode="numeric" aria-label="Number of clips" value="${G.guess}"> clips ${btn('data-gcheck="1"', 'Lock it in')}</div>${G.msg ? fb('bad', G.msg) : ''}`;
        h += `<h3>Card in the gap</h3>${chips('mm', G.mm, [0, 1, 2, 3, 4, 5].map(m => [m, m ? `${m} mm` : 'none']), { off: busy })}`;
        h += G.mm > 2 && !guessed ? '<p class="small muted">Test none, 1 mm and 2 mm first. Then make a prediction for 3 mm.</p>' : row(btn('data-count="1"', busy ? 'Counting…' : G.rows[G.mm] ? 'Test it again' : 'Count the clips', false, busy));
        if (guessed && G.rows[3]) h += fb(Math.abs(G.guessed - 2) <= 1 ? 'good' : 'info', `You predicted ${G.guessed} for 3 mm. The average was 2.`);
        if (n) h += `<h3>Results</h3><table class="t"><tr><th>Card</th><th>Try 1</th><th>Try 2</th><th>Try 3</th><th>Average</th></tr>${[0, 1, 2, 3, 4, 5].filter(m => G.rows[m]).map(m => `<tr><td>${m} mm</td>${G.rows[m].map(v => `<td>${v}</td>`).join('')}<td><b>${M.mean(G.rows[m])}</b></td></tr>`).join('')}</table>`;
        if (n === 6) h += quiz('curve', 'Which sentence fits the graph?', [['It drops by the same amount each time', 'The first sheet took away 5 clips, but the last one took away only 1. The line isn’t straight.'], ['It drops quickly at first, and then more slowly', ''], ['Distance makes no difference', 'It went from 12 clips to none!']], 1, 'The magnet gets weaker <b>very quickly</b> as you move away. A gap of 1 mm already loses almost half of the clips. The field spreads out, so there is less of it in each place, like the light from a torch.') + (answered('curve') ? row(btn('data-part="1"', 'Next: electromagnets')) : '');
        return h;
      }
      if (H.part === 1) {
        const l = E.log[E.log.length - 1], p = E.log[E.log.length - 2], ks = Object.keys(VAR), all = ks.every(pair);
        h += `<h2>Build an electromagnet</h2><p>Wrap wire around a rod, and connect it to a battery. Electricity in a coil makes a magnetic field. What makes it the strongest?</p><h3>Turns of wire</h3>${chips('turns', E.v.turns, [10, 20, 30, 40].map(v => [v, v]))}<h3>Batteries</h3>${chips('cells', E.v.cells, [1, 2, 3].map(v => [v, v]))}<h3>Rod in the middle</h3>${chips('core', E.v.core, Object.entries(M.CORES).map(([k, v]) => [k, v[0]]))}`;
        h += row(btn('data-switch="1"', E.on ? 'Switch off' : 'Switch on'), btn('data-swap="1"', 'Swap the battery around', true));
        if (E.on && l && p) { const q = diff(p, l); h += q.length === 1 ? fb('good', `<b>Fair test.</b> You only changed the ${VAR[q[0]][0].toLowerCase()}: ${p.n} clips, then ${l.n}.`) : q.length ? fb('bad', `You changed ${q.length} things at once. <b>Which one made the difference?</b> You can’t tell. Change just one next time.`) : E.flipped ? fb('info', 'Swapping the battery made the compass turn around, because the <b>poles swapped</b>. It lifts just as many clips.') : ''; }
        if (!E.on && l) h += '<p>The clips dropped as soon as you switched it off. A normal magnet can’t do that!</p>';
        h += `<h3>Three things to find out</h3>${ks.map(k => { const q = pair(k); return q ? `<div class="goal done">✓ <b>${EASK[k]}</b><br>${words(k, q[0].v[k])}: ${count(q[0].n)}. ${words(k, q[1].v[k])}: ${count(q[1].n)}.</div>` : `<div class="goal">☐ <b>${EASK[k]}</b><br><span class="small muted">Change only the ${VAR[k][0].toLowerCase()} between two tests.</span></div>`; }).join('')}`;
        if (all) h += '<div class="done"><h3>Well done: you ran three fair tests.</h3><p>More turns, more current and an <b>iron</b> rod all make it stronger. The field from the coil lines up the domains in the iron, so the iron becomes a strong magnet too.</p></div>' + row(btn('data-part="2"', 'Next: use it in a crane'));
        if (E.log.length) h += `<table class="t"><tr><th>Test</th><th>Turns</th><th>Batteries</th><th>Rod</th><th>Clips</th></tr>${E.log.map((x, i) => `<tr><td>${i + 1}</td>${ks.map(k => `<td class="${i && x.v[k] !== E.log[i - 1].v[k] ? 'ch' : ''}">${k === 'core' ? M.CORES[x.v[k]][0] : x.v[k]}</td>`).join('')}<td><b>${x.n}</b></td></tr>`).slice(-6).join('')}</table>`;
        return h + '<p class="small muted">Doing this for real? The wire gets hot, so only switch it on for a few seconds.</p>';
      }
      const ph = K.phase, busy = ph === 'lift' || ph === 'drop';
      h += `<h2>The scrapyard crane</h2><p>Your job: pick up the old car, and put it in the truck. Which magnet will you use?</p>${chips('crane', K.kind, [['perm', 'A huge permanent magnet'], ['electro', 'A huge electromagnet']], { off: busy })}`;
      h += row(btn('data-lift="1"', 'Pick up the car', false, !K.kind || ph !== 'idle'), btn('data-drop="1"', K.kind === 'electro' ? 'Switch it off' : 'Let go of the car', false, ph !== 'over'));
      if (ph === 'stuck') h += fb('bad', 'A permanent magnet is <b>always on</b>. It lifted the car, but it can’t let go. Try the other one.');
      if (K.won) h += fb('good', 'The electromagnet is only a magnet <b>while the electricity is on</b>. Switch it off, and the car drops.') + (K.tried.perm ? '' : '<p>Try the permanent magnet too. What goes wrong?</p>') + quiz('fridge', 'So why don’t we use electromagnets on fridge doors?', [['They are too weak', 'You have just seen one lift a car!'], ['The door would open in a blackout, and it would use power all day', ''], ['They only work outside', 'They work anywhere that has electricity.']], 1, 'A fridge door needs to stay shut <b>all the time</b>, so a permanent magnet is better. Choose the magnet that suits the job.') + (answered('fridge') ? row(btn('data-mode="maze"', 'Next: the magnetic maze')) : '');
      return h + (ph === 'done' || ph === 'stuck' ? row(btn('data-recrane="1"', 'Do it again', true)) : '');
    },
    input(el) { if (el.id === 'gNum') G.guess = el.value; },
    click(d) {
      onQuiz(d); if (d.part !== undefined) H.part = +d.part;
      if (H.part === 0 && G.t === null) { if (d.mm !== undefined) G.mm = +d.mm; if (d.gcheck) { const v = parseInt(G.guess, 10); if (Number.isNaN(v) || v < 0) G.msg = 'Type a number first.'; else { G.guessed = v; G.mm = 3; G.msg = ''; } } if (d.count && (G.mm < 3 || G.guessed !== undefined)) { G.now = M.trials(G.mm, order()); G.t = 0; } }
      if (H.part === 1) {
        ['turns', 'cells', 'core'].forEach(k => { if (d[k]) { E.v[k] = k === 'core' ? d[k] : +d[k]; E.on = false; } }); if (d.swap) { E.flip = !E.flip; E.flipped = true; E.on = false; }
        if (d.switch) { E.on = !E.on; E.t = 0; if (E.on) { E.log.push({ v: Object.assign({}, E.v), n: M.lifted(E.v.turns, E.v.cells, E.v.core) }); if (E.log.length > 1 && diff(E.log[E.log.length - 2], E.log[E.log.length - 1]).length) E.flipped = false; } }
      }
      if (H.part === 2) { if (d.crane) { K.kind = d.crane; K.phase = 'idle'; } if (d.lift && K.kind) { K.phase = 'lift'; K.t = 0; } if (d.drop) { K.phase = 'drop'; K.t = 0; } if (d.recrane) K.phase = 'idle'; }
    },
  };

  // ---- 5. Magnetic maze ---------------------------------------------------------------------------------------------------------------------------------
  const Y = { i: pickUrl('level', Z.LEVELS.length), done: {}, best: {}, solo: true }, lev = () => Z.LEVELS[Y.i], fresh = () => { Y.p = Z.create(lev()); Y.go = false; Y.trail = [lev().start]; Y.over = null; };
  function load(i) { Y.i = i; Y.set = {}; Y.sel = null; Y.tries = 0; Y.moves = 0; Y.power = lev().strengths && lev().strengths.length > 1 ? 2 : lev().kind === 'live' ? 2 : 3; Y.full = false; fresh(); } load(Y.i);
  const used = () => Object.keys(Y.set).length, live = () => lev().kind === 'live';
  function setSite(k, pole) {
    const l = lev(); if (Y.p.end || (!live() && Y.go)) return; Y.sel = k; Y.full = false; const cur = Y.set[k];
    if (!pole) { delete Y.set[k]; if (live()) Y.p.still = 0; return; } if (cur && cur.pole === pole && cur.s === Y.power) return;
    if (!live() && !cur && used() >= l.max) { Y.full = true; return; } if (live()) { if (Y.solo) Y.set = {}; Y.moves++; Y.go = true; Y.p.still = 0; } Y.set[k] = { pole, s: Y.power };
  }
  const cycle = k => { const use = ['', ...lev().use], cur = Y.set[k]; if (cur && cur.s !== Y.power) return setSite(k, cur.pole); setSite(k, use[(use.indexOf(cur ? cur.pole : '') + 1) % use.length] || null); };
  const lab = p => (p === 'S' ? 'S pull' : 'N push');
  const maze = {
    draw(dt) {
      D.begin(); const p = Y.p, l = lev(); if (Y.go && !p.end) { Z.step(p, Y.set, dt); const q = Y.trail[Y.trail.length - 1]; if (Math.hypot(q[0] - p.x, q[1] - p.y) > 9) Y.trail.push([p.x, p.y]); if (!live() && (p.still > 0.8 || p.t > 14)) { Y.over = 'stop'; Y.go = false; S.render(); } }
      if (p.end) { if (!p.fall && !Y.over) { Y.over = p.end; if (p.end === 'goal') { Y.done[Y.i] = true; const n = live() ? Y.moves : Y.tries; Y.best[Y.i] = Math.min(Y.best[Y.i] || 99, n); } S.render(); } p.fall += dt; }
      D.maze(p, Y.set, { reach: S.on('reach'), forces: S.on('forces'), trail: Y.trail, sel: Y.sel }); title(`Level ${Y.i + 1}: ${l.name}`);
      if (Y.over === 'goal') D.chip('You made it!', 500, 330, { size: 34, col: '#2b8a3e' }); if (Y.over === 'hole' && p.fall > 0.5) D.chip('It fell in the hole', 500, 330, { size: 28, col: '#8a3b12' });
    },
    side() {
      const l = lev(), busy = Y.go && !live(), all = Object.keys(Y.done).length === Z.LEVELS.length;
      let h = `<h2>Magnetic maze</h2><div class="levels">${chips('level', Y.i, Z.LEVELS.map((x, i) => [i, `${Y.done[i] ? '✓ ' : ''}${i + 1}`]))}</div><h3>Level ${Y.i + 1}: ${l.name}</h3><p>${l.say}</p>`;
      if (Y.over === 'goal') {
        h += fb('good', `<b>${l.learn}</b>`) + (live() ? `<p>You used <b>${Y.moves}</b> switch${Y.moves === 1 ? '' : 'es'}. ${Y.moves <= l.par ? 'That is excellent.' : `It can be done with ${l.par}. Can you do it?`}</p>` : `<p>You did it on try <b>${Y.tries}</b>, with ${used()} magnet${used() === 1 ? '' : 's'}.${l.max > 1 ? ' There is more than one answer. Can you find a different one?' : ''}</p>`);
        h += row(Y.i < Z.LEVELS.length - 1 ? btn(`data-level="${Y.i + 1}"`, 'Next level') : '', btn('data-restart="1"', 'Play this one again', true)); if (all) h += '<div class="done"><h3>Well done: you beat every level.</h3><p>You steered something without ever touching it, using only pushes, pulls and distance.</p></div>'; if (Y.i === Z.LEVELS.length - 1 || all) h += row(btn('data-mode="others"', 'Next: other forces')); return h;
      }
      if (live() && l.strengths.length > 1) h += `<h3>Strength of the next one you switch on</h3>${chips('power', Y.power, l.strengths.map(s => [s, `${s}`]))}`;
      h += `<h3>${live() ? 'Your electromagnets' : `Your magnets (${used()} of ${l.max} used)`}</h3><table class="t sites">${l.sites.map(m => { const q = Y.set[m.k]; return `<tr><td><b>${m.k.toUpperCase()}</b></td><td>${l.use.map(p => `<button type="button" class="chip pole-${p}" data-site="${m.k}" data-pole="${p}" aria-pressed="${!!q && q.pole === p}" ${busy || Y.p.end ? 'disabled' : ''}>${lab(p)}</button>`).join('')}<button type="button" class="chip" data-site="${m.k}" data-pole="" aria-pressed="${!q}" ${busy || Y.p.end ? 'disabled' : ''}>${live() ? 'off' : 'none'}</button></td></tr>`; }).join('')}</table>`;
      if (Y.full) h += fb('info', `You only have ${l.max} magnet${l.max > 1 ? 's' : ''}. Take one away first.`);
      if (live()) h += `<label class="small"><input type="checkbox" id="solo" ${Y.solo ? 'checked' : ''}> When I switch one on, switch the others off</label>${row(btn('data-off="1"', 'All off', true, !used()), btn('data-restart="1"', 'Start again', true))}<p class="small muted">Switches used: ${Y.moves}. You can also click the magnets in the picture, or press the letter keys.</p>`;
      else h += row(btn('data-launch="1"', busy ? 'Watch the puck…' : 'Let the puck go', false, busy || !used())) + '<p class="small muted">You can also click the circles in the picture.</p>';
      if (Y.over === 'hole') h += fb('bad', `The puck fell in the hole. ${live() ? 'Switch magnets <b>before</b> the puck gets there.' : 'Which magnet took it there? Change one thing and try again.'}`) + (live() ? row(btn('data-restart="1"', 'Try again')) : '');
      if (Y.over === 'stop') h += fb('bad', `The puck stopped. ${Math.hypot(Y.p.x - l.start[0], Y.p.y - l.start[1]) < 12 ? 'It hardly moved, so the forces on it were too weak, or they were pushing it against a wall.' : 'Look at its path. Where did it need a different push or pull?'}`);
      return h + `<details class="small"><summary>I need a hint</summary><p>${l.hint}</p></details>`;
    },
    down(x, y) { const m = lev().sites.find(q => Math.hypot(q.x - x, q.y - y) < 28); if (m) { if (Y.over && Y.over !== 'goal') { if (live()) Y.set = {}; fresh(); } cycle(m.k); S.render(); return true; } return false; },
    key(k) { const m = lev().sites.find(q => q.k === k.toLowerCase()); if (!m || Y.over === 'goal') return false; if (Y.over) { if (live()) Y.set = {}; fresh(); } cycle(m.k); return true; },
    input(el) { if (el.id === 'solo') Y.solo = el.checked; },
    click(d) {
      if (d.level !== undefined) return load(+d.level); if (d.power) Y.power = +d.power;
      if (d.restart) { if (live() || Y.over === 'goal') Y.set = {}; Y.moves = 0; if (Y.over === 'goal') Y.tries = 0; fresh(); return; }
      if (d.site) { if (Y.over && Y.over !== 'goal') { if (live()) Y.set = {}; fresh(); } setSite(d.site, d.pole || null); } if (d.off) Y.set = {}; if (d.launch && used()) { fresh(); Y.tries++; Y.go = true; }
    },
  };

  // ---- 6. Other forces that don't touch -------------------------------------------------------------------------------------------------------------------
  const O = { part: url.get('mode') === 'others' ? pickUrl('part', 2) : 0, src: 'balloon', obj: 'paper', guess: null, t: null, got: {} }, cellKey = () => O.src + '-' + O.obj, CELLS = Object.keys(M.SOURCES).flatMap(s => Object.keys(M.HANGS).map(o => [s, o]));
  const NOTE = { 'balloon-paper': 'The balloon picked up extra <b>electric charge</b> when you rubbed it on your hair. It pulls on light things nearby, even if they aren’t charged.', 'balloon-clip': 'The pull is tiny, but it is there. The clip isn’t being pulled because it is steel. A charged balloon pulls on almost anything light.', 'balloon-balloon2': 'Both balloons were rubbed on hair, so they have the <b>same kind of charge</b>. Like charges <b>repel</b>.', 'magnet-paper': 'Paper isn’t magnetic, and it doesn’t care about the magnet.', 'magnet-clip': 'Steel is mostly iron, so the magnet attracts it.', 'magnet-balloon2': 'Rubber isn’t magnetic. The charge on the balloon isn’t moving, so the magnet does nothing to it.', 'earth-paper': 'It falls slowly because of the air, but it still falls. Gravity pulls on it.', 'earth-clip': 'Gravity pulls on it. It would do the same if the clip was gold, wood or plastic.', 'earth-balloon2': 'Even a balloon full of your breath falls. Gravity pulls on <b>everything that has mass</b>.' };
  const EFF = { pull: 'Pull it closer', push: 'Push it away', nothing: 'Do nothing' };
  function hanging(k, x, y) { if (k === 'paper') { D.put(x, y, 0.2, () => { S.box(-15, -11, 30, 22, 2, '#f7f4ea'); S.line([[-9, -3], [8, -3]], '#b9b3a2', 2); S.line([[-9, 3], [4, 3]], '#b9b3a2', 2); }); } if (k === 'clip') D.clip(x, y, 0.2, 1.9); if (k === 'balloon2') D.balloon(x, y, 58, { col: '#8fd0ff', charge: S.on('labels') }); }
  const compare = {
    draw(dt) {
      D.begin(); if (O.t !== null && O.t < 3) { O.t += dt; if (O.t >= 3) { O.got[cellKey()] = true; S.render(); } } const t = O.t === null ? 0 : O.t, r = M.EFFECT[O.src][O.obj], big = O.obj === 'balloon2' ? 58 : 22, near = D.ease(t / 1.4), act = D.ease((t - 1.2) / 1.3);
      S.box(380, 78, 440, 12, 3, '#7d8b98'); const px = 600, len = 260; D.bench(560);
      if (O.src === 'earth') { const f = O.t === null ? 0 : O.obj === 'clip' ? D.clamp((t - 0.6) / 0.55) ** 2 : D.clamp((t - 0.6) / 2.2), sway = O.obj === 'paper' ? Math.sin(f * 14) * 40 * f * (1 - f) * 2 : 0; S.line([[px, 90], [px, 90 + (t > 0.5 ? 70 : len - big)]], '#d9c39a', 2); hanging(O.obj, px + sway, 90 + len + (560 - big - 90 - len) * f); if (t > 0 && t < 0.6) { S.line([[px - 40, 150], [px + 14, 172]], '#dfe8f0', 5); S.line([[px - 40, 172], [px + 14, 150]], '#dfe8f0', 5); } S.text('Earth', 300, 602, 24, '#fff'); if (S.on('forces') && t > 0.6) D.arrow(px + 110, 360, px + 110, 450, '#fff', 8); }
      else { const tiny = O.src === 'balloon' && O.obj === 'clip', ang = (r === 'pull' ? 1 : r === 'push' ? -1 : 0) * act * (tiny ? 0.07 : 0.24), x = px - Math.sin(ang) * len, y = 90 + Math.cos(ang) * len, sx = 180 + near * (px - 180 - big - 150); S.line([[px, 90], [x, y - big * 0.8]], '#d9c39a', 2); hanging(O.obj, x, y); if (O.src === 'balloon') D.balloon(sx, 350, 72, { charge: S.on('labels') }); else D.bar(M.magnet(sx - 18, 350, 0)); if (S.on('forces') && act > 0.3 && r !== 'nothing') { const s = r === 'pull' ? -1 : 1, n = tiny ? 32 : 85; D.arrow(x, y - big - 22, x + s * n, y - big - 22, '#fff', 7); } }
      title(`${M.SOURCES[O.src]} and ${M.HANGS[O.obj].toLowerCase()}`);
    },
    side() {
      const n = Object.keys(O.got).length, k = cellKey(), seen = O.got[k], busy = O.t !== null && !seen, r = M.EFFECT[O.src][O.obj], nx = CELLS.find(q => !O.got[q.join('-')]);
      let h = `<h2>Three forces that don’t touch</h2><p>Magnets aren’t the only things that can push or pull across a gap. Test all nine boxes.</p><table class="board"><tr><th></th>${Object.values(M.HANGS).map(v => `<th>${v}</th>`).join('')}</tr>${Object.entries(M.SOURCES).map(([s, name]) => `<tr><th>${name}</th>${Object.keys(M.HANGS).map(o => { const q = s + '-' + o; return `<td class="${O.got[q] ? 'got' : ''} ${q === k ? 'here' : ''}"><button type="button" data-cell="${q}" ${busy ? 'disabled' : ''}>${O.got[q] ? M.EFFECT[s][o] : '?'}</button></td>`; }).join('')}</tr>`).join('')}</table>`;
      if (!seen) h += `<h3>What will the ${{ balloon: 'rubbed balloon', magnet: 'magnet', earth: 'Earth' }[O.src]} do to the ${M.HANGS[O.obj].toLowerCase()}${O.src === 'earth' ? ' if you cut the thread' : ''}?</h3>${chips('eff', O.guess, Object.entries(EFF), { off: busy })}${row(btn('data-try="1"', busy ? 'Watch…' : O.src === 'earth' ? 'Cut the thread' : 'Bring it close', false, !O.guess || busy))}`;
      else h += fb(O.guess === r || !O.guess ? 'good' : 'info', `<b>${{ pull: 'It pulls.', push: 'It pushes.', nothing: 'Nothing happens.' }[r]}</b> ${NOTE[k]}`) + (nx ? row(btn('data-nextcell="1"', 'Next one to test')) : '');
      if (n === 9) {
        h += quiz('only', '1. Look at your table. Which one <b>never</b> pushes?', [['The balloon', 'It pushed the other balloon away.'], ['The magnet', 'It didn’t push anything here, but you know that like poles push apart.'], ['The Earth', '']], 2, '<b>Gravity only pulls.</b> Nobody has ever found anything that gravity pushes away.');
        if (answered('only')) h += quiz('all', '2. Which one works on <b>everything</b> that has mass?', [['Gravity', ''], ['Magnetic force', 'It did nothing to the paper.'], ['Electric force', 'It pulls on many light things, but only because of charge.']], 0, 'Gravity needs <b>mass</b>. Magnetic force needs <b>magnets or magnetic materials</b>. Electric force needs <b>charge</b>.');
        if (answered('all')) h += quiz('same', '3. What do all three have in common?', [['They are all caused by magnets', 'Gravity and electric charge work without a magnet.'], ['They work without touching, and get weaker with distance', ''], ['They only work on metals', 'The balloon pulled on paper.']], 1, 'All three are <b>non-contact forces</b>, also called <b>field forces</b>. Each has a field around it, and the field gets weaker as you move away.') ;
        if (answered('same')) h += `<table class="t"><tr><th></th><th>Acts on</th><th>Pull or push?</th></tr><tr><td><b>Gravity</b></td><td>anything with mass</td><td>only pulls</td></tr><tr><td><b>Magnetic</b></td><td>magnets, iron, steel</td><td>both</td></tr><tr><td><b>Electrostatic</b></td><td>things with charge, and light things near them</td><td>both</td></tr></table>${row(btn('data-part="1"', 'Next: real life'))}`;
      }
      return h;
    },
    click(d) { onQuiz(d); const pick = q => { [O.src, O.obj] = q; O.guess = null; O.t = O.got[q.join('-')] ? 9 : null; }; if (d.cell) pick(d.cell.split('-')); if (d.eff) O.guess = d.eff; if (d.try && O.guess) O.t = 0; if (d.nextcell) pick(CELLS.find(q => !O.got[q.join('-')])); },
  };
  const head = (x, y, hair) => { for (let i = -7; i <= 7; i++) { const a = -PI / 2 + i * 0.15, L = 70 + 55 * hair, droop = (1 - hair) * 1.1 * Math.sign(i || 1); S.line([[x + Math.cos(a) * 74, y + Math.sin(a) * 84], [x + Math.cos(a + droop * 0.4) * (80 + L * 0.5), y + Math.sin(a + droop * 0.4) * (90 + L * 0.5)], [x + Math.cos(a + droop) * (84 + L * (0.6 + 0.4 * hair)), y + Math.sin(a + droop) * (88 + L * (0.6 + 0.4 * hair))]], '#7a4a24', 5); } S.ctx.beginPath(); S.ctx.ellipse(x, y, 78, 92, 0, 0, 7); S.ctx.fillStyle = '#e2ad83'; S.ctx.fill(); [-28, 28].forEach(d => S.dot(x + d, y - 8, 7, '#26201c')); S.ctx.beginPath(); S.ctx.arc(x, y + 24, 26, 0.2, PI - 0.2); S.ctx.strokeStyle = '#8c4a3a'; S.ctx.lineWidth = 5; S.ctx.stroke(); };
  const real7 = window.Poe.cases({
    title: 'Real life', word: 'Puzzle', next: ['Back to the maze', 'maze'], done: ['you explained six real puzzles', 'Magnetic, electric and gravity forces are at work around you all day, without touching anything.'],
    list: [
      { title: 'Sort the cans', story: 'At a recycling plant, food cans (steel) and drink cans (aluminium) go along the same belt, mixed together.', ask: 'What is a quick way to separate them?', options: [['Hang a big magnet above the belt', 'The magnet pulls the <b>steel</b> cans up, and the aluminium cans stay on the belt. Real recycling plants do this.', true, 'mag'], ['Use a charged balloon', 'A balloon pulls on both kinds a little, and it is much too weak to lift a can.', false, 'bal'], ['Blow them with a fan', 'Both kinds are light, so they would both blow around.', false, 'fan']],
        draw(g, s) { D.begin(); S.box(60, 470, 880, 24, 12, '#3b4a59'); for (let i = 0; i < 12; i++) S.dot(90 + i * 75, 482, 9, '#6e7f8e'); if (s.pick === 'mag') { S.box(400, 110, 200, 46, 8, '#59697a'); S.text('magnet', 500, 133, 20, '#fff'); D.glow(500, 180, 140, 'rgba(255,209,102,.25)'); } for (let i = 0; i < 6; i++) { const steel = i % 2 === 0, x = 60 + (i * 165 + (s.ok ? s.t * 60 : 0)) % 960, up = s.ok && steel ? D.ease((x - 330) / 90) - D.ease((x - 600) / 60) * 0 : 0; D.thing(steel ? 'food' : 'drink', steel && s.ok ? Math.min(x, 440 + i * 30) : x, (steel ? 428 : 420) - 220 * up); } } },
      { title: 'Hair-raising jumper', story: 'You pull off a woolly jumper on a dry winter day. Your hair stands up, and every hair tries to get away from the others.', ask: 'Which force is doing this?', options: [['Magnetic force', 'Hair isn’t magnetic. A magnet does nothing to it.', false], ['Gravity', 'Gravity pulls your hair down, not up.', false], ['Electrostatic force', 'Rubbing moved charge, so every hair has the <b>same</b> kind of charge. Like charges <b>repel</b>, so the hairs push each other apart.', true]],
        draw(g, s) { D.begin(); head(500, 380, 1); if (s.ok) for (let i = -3; i <= 3; i++) S.text('+', 500 + i * 48, 180 + Math.abs(i) * 15, 26, D.GOLD, 'center', 800); } },
      { title: 'What holds the Moon?', story: 'The Moon is 384 000 km away, and nothing is touching it. But it keeps going around the Earth and doesn’t fly off into space.', ask: 'What keeps it there?', options: [['The Earth’s magnetism', 'The Earth has a magnetic field, but it is far too weak out there, and the Moon isn’t a magnet.', false], ['Gravity', 'The Earth’s gravity pulls on the Moon all the time. Without it, the Moon would go off in a straight line. Try <b>Gravity Wars</b> to see gravity bend a path.', true], ['There is no gravity in space, so it just floats', 'There is gravity in space. It gets weaker with distance, but it never stops completely.', false]],
        draw(g, s) { D.begin(); for (let i = 0; i < 60; i++) S.dot(D.rnd(i) * 1000, 60 + D.rnd(i + 99) * 570, 1.3, 'rgba(255,255,255,.6)'); const a = s.clock * 0.35, x = 500 + Math.cos(a) * 330, y = 345 + Math.sin(a) * 215; S.ctx.beginPath(); S.ctx.ellipse(500, 345, 330, 215, 0, 0, 7); S.ctx.strokeStyle = 'rgba(255,255,255,.2)'; S.ctx.lineWidth = 2; S.ctx.stroke(); D.glow(500, 345, 130, 'rgba(90,160,230,.35)'); S.dot(500, 345, 74, '#2d78b8'); S.dot(478, 325, 28, '#4d9a57'); S.dot(526, 366, 20, '#4d9a57'); S.dot(x, y, 22, '#cfd3d8'); if (s.ok) D.arrow(x, y, x + (500 - x) * 0.32, y + (345 - y) * 0.32, D.GOLD, 7); S.text('not to scale', 900, 615, 15, 'rgba(255,255,255,.6)'); } },
      { title: 'Lost in the bush', story: 'A bushwalker’s compass points north. They put it down next to their phone to check the map, and the needle swings to the side.', ask: 'What happened?', options: [['North moved', 'The Earth’s field doesn’t change that quickly.', false], ['The phone has small magnets in it, and they are much closer than the Earth’s poles', 'Phones have magnets in the speaker. A small magnet that is <b>very close</b> beats a huge one that is far away. Keep a compass away from phones, cars and steel fences.', true], ['The screen is too bright', 'Light doesn’t push a compass needle.', false]],
        draw(g, s) { D.begin(); S.box(560, 210, 170, 300, 22, '#0b0f14'); S.box(572, 232, 146, 252, 8, '#dff0e4'); S.line([[590, 460], [630, 380], [610, 320], [690, 250]], '#e08a4a', 6); S.dot(690, 250, 9, D.RED); const m = [M.magnet(645, 500, 0.3, 60, 0.6)], k = D.ease(s.clock % 7 / 2), x = 170 + 260 * k; D.compass(x, 400, 66, M.compass(m, x, 400)); if (s.ok) { D.lines(m, BOX, { alpha: 0.5, n: 10 }); D.bar(m[0], { w: 20, blank: true }); } S.text('north', 80, 130, 20, '#fff'); D.arrow(80, 230, 80, 150, '#fff', 6); } },
      { title: 'The train that floats', story: 'A maglev train in Shanghai has reached 431 km/h with passengers on board. It hovers about 1 cm from its track, so it has no wheels rolling on rails.', ask: 'Why does floating help it to go so fast?', options: [['Magnets make the train lighter', 'Its mass and its weight stay the same. Another force balances the weight.', false], ['It doesn’t touch the track, so there is no friction from the track', 'The magnetic force <b>balances its weight</b>, so nothing rubs. Electromagnets along the track switch in order to pull it forwards, just like you did in the maze. Air resistance is still there.', true], ['There is no gravity above a magnet', 'Gravity is still there. The magnets have to balance it.', false]],
        draw(g, s) { D.begin(); S.box(0, 470, 1000, 40, 0, '#77858f'); for (let i = 0; i < 14; i++) { const lit = s.ok && Math.floor(s.clock * 5) % 14 === i; S.box(12 + i * 72, 476, 56, 18, 3, lit ? D.GOLD : i % 2 ? D.RED : D.BLUE); } for (let i = 0; i < 6; i++) S.box(70 + i * 180, 510, 36, 130, 0, '#4b5964'); const x = s.ok ? (s.t * 190) % 1500 - 500 : 210; S.box(x, 340, 560, 112, [20, 90, 16, 16], '#e9eef2'); S.box(x + 8, 366, 440, 34, 8, '#2b4a60'); S.box(x, 414, 560, 9, 0, '#d2503f'); if (!s.ok) { D.arrow(490, 400, 490, 540, '#fff', 6); S.text('weight', 545, 545, 18, '#fff'); D.arrow(420, 455, 420, 315, D.GOLD, 6); S.text('magnetic force', 420, 300, 18, D.GOLD); } } },
      { title: 'The fridge door', story: 'A fridge door has a strip of magnets around its edge. If you push it <b>almost</b> shut, it closes by itself. If you leave it wide open, it stays open.', ask: 'Why doesn’t the magnet close the door from far away?', options: [['The magnet switches off when the door is open', 'It is a permanent magnet, so it is always on.', false], ['The magnetic force gets weak very quickly as the gap gets bigger', 'You measured this. Even a few <b>millimetres</b> make a big difference.', true], ['Warm air blocks the magnet', 'Air doesn’t block a magnet. Your magnets worked through air all day.', false]],
        draw(g, s) { D.begin(); D.bench(590); S.box(320, 100, 300, 490, 12, '#c9d3dc'); S.box(338, 118, 264, 454, 6, '#f7fbff'); [210, 310, 410].forEach(y => S.box(338, y, 264, 5, 0, '#a9bac7')); S.box(360, 160, 40, 50, 5, '#e8a33d'); S.box(420, 140, 34, 70, 5, '#6fbf73'); S.box(380, 262, 90, 48, 5, '#e57373'); const o = s.ok ? 1 - D.ease((s.t % 5) / 2.2) ** 3 : 0.75 + 0.05 * Math.sin(s.clock), w = Math.max(0.04, Math.sin(o * 1.2)) * 250, sk = o * 46; D.path([[320, 100], [320 + 300 * (1 - o) - (o > 0.3 ? 0 : 0) - w * o, 100 - sk], [320 + 300 * (1 - o) - w * o, 590 + sk * 0.6], [320, 590]], true); S.ctx.fillStyle = 'rgba(224,232,239,.94)'; S.ctx.fill(); S.ctx.strokeStyle = '#8fa1b0'; S.ctx.lineWidth = 4; S.ctx.stroke(); } },
    ],
  });
  const others = { draw(dt) { (O.part ? real7 : compare).draw(dt); }, side() { return parts(O.part, ['Compare three forces', 'Real life']) + (O.part ? real7 : compare).side(); }, click(d) { if (d.part !== undefined) { O.part = +d.part; return; } (O.part ? real7 : compare).click(d); } };

  // ---- the page: dragging and keys as well as clicks ----------------------------------------------------------------------------------------------------------
  const modes = { start: window.Lesson.tab(intro, ['Start: push or pull?', 'data-mode="magnets"']), magnets, field, predict, strong, maze, others };
  S.start({ modes });
  const cv = document.getElementById('stage'), at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; }, now = () => modes[S.mode];
  cv.addEventListener('pointerdown', e => { if (!S.started || !now().down) return; if (now().down(...at(e))) { e.preventDefault(); cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* not needed */ } S.render(); } });
  cv.addEventListener('pointermove', e => { if (now().dragTo) now().dragTo(...at(e)); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { if (now().up) { now().up(); S.render(); } }));
  cv.addEventListener('touchstart', e => { if (S.started && (S.mode === 'field' || S.mode === 'maze') && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', e => { if (!S.started || e.ctrlKey || e.metaKey || e.altKey || !now().key) return; const t = e.target; if (t !== cv && (S.mode !== 'maze' || t.matches('input, select, textarea'))) return; if (now().key(e.key)) { e.preventDefault(); S.render(); } });
  window.MagnetApp = { F, Y, load, setSite, setField, S };
})();
