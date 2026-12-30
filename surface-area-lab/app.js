// Surface Area to Volume Lab: the page.
(function () {
  'use strict';
  const M = window.SavModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff', PINK = '#e0559a', CLEAR = '#d8e4e8';
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v));
  const f1 = v => +v.toFixed(2);

  // ---- a box drawn in 3D ----------------------------------------------------------------------------
  const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
  function poly(pts, fill, stroke, width) {
    const c = G.ctx; c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width || 2; c.stroke(); }
  }
  // (cx, cy) is the middle of the whole box on screen; l, w, h in cm; k = pixels per cm.
  function solid(cx, cy, l, w, h, k, o) {
    const P3 = (x, y, z) => [cx + ((x - l / 2) - (y - w / 2)) * C30 * k, cy + ((x - l / 2) + (y - w / 2)) * S30 * k - (z - h / 2) * k];
    const col = (o && o.colours) || ['#8fb8ff', '#5f88d8', '#466cb8'];
    poly([P3(0, 0, h), P3(l, 0, h), P3(l, w, h), P3(0, w, h)], col[0], '#10202c');
    poly([P3(0, w, 0), P3(l, w, 0), P3(l, w, h), P3(0, w, h)], col[1], '#10202c');
    poly([P3(l, 0, 0), P3(l, w, 0), P3(l, w, h), P3(l, 0, h)], col[2], '#10202c');
    if (!G.on('squares') || (o && o.plain)) return;
    const thin = 'rgba(255,255,255,.55)';
    for (let x = 1; x < l; x++) { line([P3(x, 0, h), P3(x, w, h)], thin, 1.5); line([P3(x, w, 0), P3(x, w, h)], thin, 1.5); }
    for (let y = 1; y < w; y++) { line([P3(0, y, h), P3(l, y, h)], thin, 1.5); line([P3(l, y, 0), P3(l, y, h)], thin, 1.5); }
    for (let z = 1; z < h; z++) { line([P3(0, w, z), P3(l, w, z)], thin, 1.5); line([P3(l, 0, z), P3(l, w, z)], thin, 1.5); }
  }

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const intro = [
    { t: 'Everything goes through the outside', p: '<p>A cell gets oxygen and food through its <b>surface</b> (the membrane). But it is the <b>volume</b> inside that uses them up and makes waste.</p><p>Think of a school canteen: a huge crowd, and everyone has to be served through the windows.</p>',
      fig: (g, t) => {
        head('in through the surface, used by the inside'); box(330, 170, 340, 340, 60, '#1d4a52'); g.ctx.strokeStyle = '#e8a25c'; g.ctx.lineWidth = 12; g.ctx.strokeRect(330, 170, 340, 340);
        text('volume: uses supplies', 500, 340, 26, WHITE, 'center', 800); text('surface: lets them in', 500, 130, 24, '#e8a25c', 'center', 800);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, p = (t * 0.35 + i * 0.13) % 1, r = 320 - 110 * p; dot(500 + r * Math.cos(a), 340 + r * Math.sin(a) * 0.85, 11, BAD); }
      },
      ask: ['Which part of a cell lets substances in?', ['its volume', 'its surface'], 1, 'Everything has to cross the membrane.'] },
    { t: 'Measure a small cube', p: '<p>Take a cube with 1 cm sides.</p><p><b>Surface area</b>: 6 faces, each 1 × 1, so <b>6 cm²</b>.<br><b>Volume</b>: 1 × 1 × 1 = <b>1 cm³</b>.</p><p>The <b>surface area to volume ratio</b> is 6 ÷ 1, written <b>6 : 1</b>.</p>',
      fig: () => { head('a 1 cm cube'); solid(500, 330, 1, 1, 1, 180); text('6 faces × 1 cm² = 6 cm²', 500, 540, 30, WHITE, 'center', 800); text('volume 1 cm³', 500, 590, 26, DIM, 'center', 700); },
      ask: ['How many faces does a cube have?', ['4', '6', '8'], 1, 'Top, bottom and four sides.'] },
    { t: 'Now make it bigger', p: '<p>A 2 cm cube: area 6 × 2 × 2 = <b>24 cm²</b>, volume 2 × 2 × 2 = <b>8 cm³</b>. Ratio 24 ÷ 8 = <b>3 : 1</b>.</p><p>Doubling the side gives 4 times the surface but <b>8 times</b> the volume to supply. Each bit of volume now has only half as much surface.</p>',
      fig: () => { head('bigger cube, less surface for each cm³'); solid(230, 330, 1, 1, 1, 90); solid(690, 320, 4, 4, 4, 52); text('1 cm cube', 230, 560, 26, WHITE, 'center', 800); text('6 : 1', 230, 598, 30, GOOD, 'center', 800); text('4 cm cube', 690, 560, 26, WHITE, 'center', 800); text('1.5 : 1', 690, 598, 30, BAD, 'center', 800); },
      ask: ['As a cube gets bigger, its surface area to volume ratio…', ['gets bigger', 'gets smaller', 'stays the same'], 1, 'Volume grows faster than area.'] },
    { t: 'Distance matters too', p: '<p>Diffusion is quick over tiny distances and very slow over long ones. In a big cell, the middle is a long way from the surface.</p><p>So cells stay small, and body parts that absorb things are thin, flat or folded. It is why chips cook much faster than a whole potato.</p>',
      fig: (g, t) => { head('how far to the middle?'); const u = clamp((t % 6) / 4); [[230, 60], [690, 190]].forEach(([x, r]) => { box(x - r, 330 - r, r * 2, r * 2, 18, '#2f9a78'); const d = Math.min(r, u * 190); if (d < r) box(x - r + d, 330 - r + d, 2 * (r - d), 2 * (r - d), 10, '#6b2f2f'); }); text('supplied all through', 230, 570, 24, u * 190 >= 60 ? GOOD : DIM, 'center', 800); text('the middle is still waiting', 690, 570, 24, u < 1 ? BAD : GOOD, 'center', 800); },
      ask: ['Which cell gets oxygen to its centre faster?', ['the small one', 'the big one'], 0, 'Shorter distance, and more surface for its volume.'] },
  ];
  const start = Les.tab(intro, ['Measure some cubes', 'data-mode="cubes"']);

  // ---- 1. measure cubes ---------------------------------------------------------------------------
  const Q = { s: 2, sa: '', v: '', r: '', msg: '', done: {}, why: null };
  const solved = () => Object.keys(Q.done).map(Number).sort((a, b) => a - b);
  const near = (t, want) => Math.abs(parseFloat(t) - want) <= Math.max(0.05, want * 0.01);
  const cubes = {
    draw() {
      const n = solved().length, k = Math.min(56, 250 / Q.s), c = M.cube(Q.s);
      head(`a ${Q.s} cm cube`);
      solid(n >= 3 ? 250 : 500, 330, Q.s, Q.s, Q.s, n >= 3 ? k * 0.75 : k);
      text(`side ${Q.s} cm`, n >= 3 ? 250 : 500, 590, 24, WHITE, 'center', 800);
      if (Q.done[Q.s] && G.on('numbers')) text(`${c.sa} cm²  ÷  ${c.v} cm³  =  ${f1(c.ratio)}`, n >= 3 ? 250 : 500, 80, 24, GOOD, 'center', 800);
      if (n < 3) return;
      const L = 580, R = 950, T = 110, Bt = 520, X = s => L + (s - 1) / 5 * (R - L), Y = v => Bt - v / 6 * (Bt - T);
      box(505, 62, 480, 558, 14, '#16283a');
      for (let v = 0; v <= 6; v++) { line([[L, Y(v)], [R, Y(v)]], '#2b4158', 1); text(String(v), L - 20, Y(v), 16, DIM, 'center', 700); }
      for (let s = 1; s <= 6; s++) { line([[X(s), T], [X(s), Bt]], '#2b4158', 1); text(String(s), X(s), Bt + 20, 16, DIM, 'center', 700); }
      const sizes = solved(), lo = sizes[0], hi = sizes[sizes.length - 1], curve = [];
      for (let i = 0; i <= 60; i++) { const s = lo + (hi - lo) * i / 60; curve.push([X(s), Y(6 / s)]); }
      line(curve, GOLD, 3); sizes.forEach(s => dot(X(s), Y(6 / s), 8, GOLD));
      text('side length (cm)', (L + R) / 2, Bt + 58, 17, WHITE, 'center', 700);
      const g = G.ctx; g.save(); g.translate(530, (T + Bt) / 2); g.rotate(-Math.PI / 2); text('surface area : volume', 0, 0, 17, WHITE, 'center', 700); g.restore();
    },
    side() {
      const n = solved().length, c = M.cube(Q.s), done = Q.done[Q.s];
      const input = (id, label, unit) => `<div class="field"><label for="${id}">${label}</label> <input id="${id}" inputmode="decimal" value="${done ? f1(c[id === 'r' ? 'ratio' : id]) : Q[id]}" ${done ? 'disabled' : ''}> ${unit}</div>`;
      let h = `<h2>Measure cubes</h2><p class="small">Work out at least three sizes yourself. Count the squares if it helps.</p>${chips('s', Q.s, [1, 2, 3, 4, 5, 6].map(s => [s, `${Q.done[s] ? '✓ ' : ''}${s} cm`]))}
        ${input('sa', 'Surface area', 'cm²')}${input('v', 'Volume', 'cm³')}${input('r', 'Area ÷ volume', ': 1')}${done ? '' : row(btn('data-check="1"', 'Check'))}`;
      if (Q.msg) h += fb(done ? 'good' : 'bad', Q.msg);
      if (n) h += `<table class="t"><tr><th>side (cm)</th><th>area (cm²)</th><th>volume (cm³)</th><th>ratio</th></tr>${solved().map(s => `<tr><td>${s}</td><td>${M.cube(s).sa}</td><td>${M.cube(s).v}</td><td>${f1(M.cube(s).ratio)} : 1</td></tr>`).join('')}</table>`;
      if (n < 3) return h + `<p class="small muted">${n} of 3 done.</p>`;
      h += `<h3>Look at the graph: a cell that keeps growing…</h3>${chips('why', Q.why, [['less', 'has less and less surface for each bit of volume'], ['more', 'has more surface, so it is supplied better'], ['same', 'is supplied just as well at any size']], { stack: true, off: Q.why === 'less' })}`;
      if (Q.why && Q.why !== 'less') h += fb('bad', 'The total surface does grow, but compare it with the volume it has to supply.');
      if (Q.why === 'less') h += fb('good', 'Yes. That is one reason cells divide instead of growing for ever.') + G.finished('you can calculate and use the ratio', 'Area ÷ volume. A bigger ratio means materials can be exchanged faster for the size.') + row(btn('data-mode="soak"', 'Next: the agar prac'));
      return h;
    },
    input(el) { if (['sa', 'v', 'r'].includes(el.id)) Q[el.id] = el.value; },
    click(d) {
      if (d.s) Object.assign(Q, { s: +d.s, sa: '', v: '', r: '', msg: '' });
      if (d.check) {
        const c = M.cube(Q.s), wrong = [];
        if ([Q.sa, Q.v, Q.r].some(t => Number.isNaN(parseFloat(t)))) { Q.msg = 'Fill in all three boxes first.'; return; }
        if (!near(Q.sa, c.sa)) wrong.push(`Surface area: one face is ${Q.s} × ${Q.s}, and there are 6 faces.`);
        if (!near(Q.v, c.v)) wrong.push('Volume: length × width × height.');
        if (!near(Q.r, c.ratio)) wrong.push('Ratio: divide the surface area by the volume.');
        if (wrong.length) Q.msg = wrong.join(' '); else { Q.done[Q.s] = true; Q.msg = `All three correct: ${f1(c.ratio)} : 1.`; }
      }
      if (d.why) Q.why = d.why;
      if (d.again) Object.assign(Q, { s: 2, sa: '', v: '', r: '', msg: '', done: {}, why: null });
    },
  };

  // ---- 2. agar cube prac --------------------------------------------------------------------------
  const SIDES = [1, 2, 3], TIMES = [2, 4, 6, 8, 10];
  const A = { first: null, deep: null, t: null, p: 1, seen: {}, why: null };
  const shown = () => (A.t === null ? 0 : A.t * A.p);
  const soak = {
    draw(dt) {
      if (A.t !== null && A.p < 1) { A.p = Math.min(1, A.p + dt / 3); if (A.p >= 1) { A.seen[A.t] = true; G.render(); } }
      head('pink agar cubes in dilute acid, cut in half to look inside');
      const t = shown(), d = M.depth(t), k = 92;
      text(`${t.toFixed(1)} minutes`, 500, 80, 30, WHITE, 'center', 800);
      [190, 440, 770].forEach((x, i) => {
        const s = SIDES[i], half = s * k / 2, y = 330, inner = Math.max(0, s - 2 * d) * k;
        box(x - half, y - half, s * k, s * k, 4, t ? CLEAR : PINK);
        if (t && inner > 0) box(x - inner / 2, y - inner / 2, inner, inner, 2, PINK);
        if (G.on('squares')) for (let j = 1; j < s; j++) { line([[x - half + j * k, y - half], [x - half + j * k, y + half]], 'rgba(20,30,40,.4)', 1.5, [6, 6]); line([[x - half, y - half + j * k], [x + half, y - half + j * k]], 'rgba(20,30,40,.4)', 1.5, [6, 6]); }
        text(`${s} cm cube`, x, 500, 24, WHITE, 'center', 800);
        if (t && G.on('numbers')) { text(`clear layer ${(Math.min(d, s / 2) * 10).toFixed(1)} mm`, x, 536, 19, CLEAR, 'center', 700); text(`${Math.round(M.reached(s, t) * 100)}% reached`, x, 570, 24, GOLD, 'center', 800); }
      });
      text('pink: no acid yet', 260, 615, 18, PINK, 'center', 800); text('clear: acid has arrived', 700, 615, 18, CLEAR, 'center', 800);
    },
    side() {
      const n = Object.keys(A.seen).length, running = A.p < 1;
      let h = `<h2>Agar cube prac</h2><p class="small">The agar contains an indicator that is <b>pink</b> with alkali in it. Acid diffusing in turns it <b>clear</b>. Same agar, same acid, same temperature: only the size changes.</p>
        <h3>1. Predict: which cube will the acid get to the middle of first?</h3>${chips('first', A.first, [[1, '1 cm'], [2, '2 cm'], [3, '3 cm'], [0, 'all together']], { off: n > 0 })}
        <h3>2. Predict: after the same time, the clear layer will be…</h3>${chips('deep', A.deep, [['same', 'the same thickness in all three'], ['small', 'thicker in the small cube'], ['big', 'thicker in the big cube']], { stack: true, off: n > 0 })}`;
      if (A.first === null || !A.deep) return h + '<p class="small muted">Make both predictions first.</p>';
      h += `<h3>3. Soak, then cut (minutes)</h3>${chips('t', A.t, TIMES.map(t => [t, `${A.seen[t] ? '✓ ' : ''}${t} min`]), { off: running })}`;
      if (!A.seen[10] || n < 3) return h + `<p class="small muted">Try at least three times, including 10 minutes (${n} done).</p>`;
      h += fb(+A.first === 1 ? 'good' : 'bad', `${+A.first === 1 ? 'Your first prediction was right.' : 'Your first prediction was not right this time.'} The <b>1 cm</b> cube is clear right through by 10 minutes, and the others are not.`) + fb(A.deep === 'same' ? 'good' : 'bad', `${A.deep === 'same' ? 'Your second prediction was right.' : 'Your second prediction was not right this time.'} The clear layer is the <b>same thickness</b> in all three: acid diffuses at the same speed, whatever the size.`);
      h += `<h3>4. Explain: so why does the small cube finish first?</h3>${chips('why', A.why, [['a', 'Acid moves faster into small cubes'], ['b', 'Its middle is closer to the surface, and it has more surface for its volume'], ['c', 'It contains more acid']], { stack: true, off: A.why === 'b' })}`;
      if (A.why === 'a') h += fb('bad', 'Compare the clear layers: they are the same thickness.');
      if (A.why === 'c') h += fb('bad', 'All the acid came from the same beaker, from outside.');
      if (A.why === 'b') h += fb('good', 'A cell is the same. The bigger it gets, the smaller the share of it that diffusion can keep supplied.') + G.finished('you ran the agar cube prac', 'Same speed of diffusion, very different success at supplying the whole cube.') + row(btn('data-again="1"', 'Run it again', true), btn('data-mode="shape"', 'Next: reshape it'));
      return h;
    },
    click(d) {
      if (d.first !== undefined) A.first = +d.first;
      if (d.deep) A.deep = d.deep;
      if (d.t !== undefined && A.p >= 1) { A.t = +d.t; A.p = 0; }
      if (d.why && A.why !== 'b') A.why = d.why;
      if (d.again) Object.assign(A, { first: null, deep: null, t: null, p: 1, seen: {}, why: null });
    },
  };

  // ---- 3. reshape the same volume -----------------------------------------------------------------
  const H = { key: 'cube', got: {} };
  const now = () => M.shape(H.key);
  const GOALS = [
    ['low', 'Find the single piece with the <b>least</b> surface.', () => H.key === 'cube' && H.tried, 'A compact shape hides most of its material inside. Animals curl up to keep warm for this reason.'],
    ['two', 'Get the ratio above 2 : 1 <b>without cutting</b>.', () => now().n === 1 && now().ratio > 2, 'Making it long or flat adds surface without adding volume.'],
    ['near', 'Get <b>every part</b> within 0.5 cm of a surface, without cutting.', () => now().n === 1 && now().furthest <= 0.5, 'Thin and flat means a short diffusion path. Leaves and gills use this.'],
    ['most', 'Find the arrangement with the <b>biggest</b> ratio of all.', () => H.key === 'many', 'Many small pieces beat one big one. That is what being made of many small cells does.'],
  ];
  const goals = B.goals(GOALS, H.got);
  const shape = {
    draw() {
      const s = now(), k = 24;
      head(`${s.name}: always 64 cm³`);
      if (s.n === 1) solid(500, 310, s.l, s.w, s.h, s.key === 'cube' ? 48 : k * 1.45);
      else {
        const per = s.key === 'eight' ? 2 : 4, size = s.l, k2 = s.key === 'eight' ? 40 : 34, gap = size * 0.55;
        // draw back to front so the nearer cubes cover the further ones
        for (let z = 0; z < per; z++) for (let y = 0; y < per; y++) for (let x = 0; x < per; x++) {
          const step = size + gap, ox = (x - (per - 1) / 2) * step, oy = (y - (per - 1) / 2) * step, oz = (z - (per - 1) / 2) * step;
          solid(500 + (ox - oy) * C30 * k2, 310 + (ox + oy) * S30 * k2 - oz * k2, size, size, size, k2 * (s.key === 'eight' ? 1 : 0.9));
        }
      }
      if (G.on('numbers')) {
        [['surface area', `${s.sa} cm²`], ['volume', `${s.v} cm³`], ['ratio', `${f1(s.ratio)} : 1`], ['furthest from a surface', `${s.furthest} cm`]].forEach(([a, b], i) => { const x = 20 + i * 242; box(x, 560, 230, 66, 12, '#16283a'); text(a, x + 115, 578, 15, DIM, 'center', 700); text(b, x + 115, 605, 24, i === 2 ? GOLD : WHITE, 'center', 800); });
      }
      if (goals.check()) G.render();
    },
    side() {
      const s = now();
      let h = `<h2>Reshape it</h2><p class="small">You have 64 cm³ of living material. Change its shape and watch the surface.</p>${chips('shape', H.key, M.SHAPES.map(x => [x.key, x.name]), { stack: true })}
        <p class="small">Surface <b>${s.sa} cm²</b>, ratio <b>${f1(s.ratio)} : 1</b>, furthest point <b>${s.furthest} cm</b> in.</p>`;
      return h + goals.html('you can change the ratio by changing the shape', 'Flatten, lengthen, fold or divide: all add surface for the same volume.') + (GOALS.every(g => H.got[g[0]]) ? row(btn('data-mode="nature"', 'Next: living things')) : '');
    },
    click(d) {
      if (d.shape) { H.key = d.shape; H.tried = true; }
      if (d.again) { goals.reset(); H.key = 'cube'; H.tried = false; }
    },
  };

  // ---- 4. in living things ------------------------------------------------------------------------
  // A surface that goes from flat to folded once the right answer is chosen.
  const folded = (y, amp, n, colour, width) => { const pts = []; for (let i = 0; i <= 400; i++) { const x = 80 + i * 2.1; pts.push([x, y - amp * Math.pow(Math.abs(Math.sin(i / 400 * Math.PI * n)), 0.35)]); } line(pts, colour, width || 8); };
  const grow = st => (st.ok ? clamp(st.t / 2) : 0);
  const note = (t, st) => { if (st.ok) text(t, 500, 590, 24, GOOD, 'center', 800); };
  const nature = P.cases({
    title: 'In living things', word: 'Case', done: ['you can spot the pattern', 'Where something must be exchanged quickly, look for thin, flat, folded or very small. Where it must be kept, look for compact.'], next: ['Back to the start', 'start'],
    list: [
      { title: 'The small intestine', story: 'Digested food has to get from your gut into your blood.', ask: 'Which lining would absorb it fastest?', options: [['Folded into millions of tiny fingers', 'These are villi, covered in microvilli. Far more surface in the same length of gut.', true], ['Smooth and flat, like a garden hose', 'A smooth tube has very little surface.', false], ['Very thick and tough', 'A thick wall makes the path longer.', false]],
        draw: (g, st) => { const u = grow(st); folded(420, 8 + 190 * u, 9, '#ff9f8a', 10); text('food in the gut', 500, 130, 24, WHITE, 'center', 800); box(60, 450, 880, 90, 16, '#5a2630'); text('blood vessels', 500, 495, 24, BAD, 'center', 800); note('villi: many times more surface', st); } },
      { title: 'Your lungs', story: 'Oxygen has to get into the blood fast enough for your whole body.', ask: 'Which design works best?', options: [['Millions of tiny thin air sacs', 'These are alveoli: a huge surface, each with a wall one cell thick.', true], ['One large balloon on each side', 'One big bag has very little surface for its volume.', false], ['A few thick-walled chambers', 'Few means little surface, and thick means slow.', false]],
        draw: (g, st) => { const many = st.ok; if (!many) { g.ctx.beginPath(); g.ctx.arc(500, 340, 210, 0, 7); g.ctx.fillStyle = '#24486a'; g.ctx.fill(); g.ctx.lineWidth = 14; g.ctx.strokeStyle = '#ff9f8a'; g.ctx.stroke(); text('one big sac', 500, 340, 26, WHITE, 'center', 800); } else for (let i = 0; i < 37; i++) { const ring = i === 0 ? 0 : i < 7 ? 1 : i < 19 ? 2 : 3, count = [1, 6, 12, 18][ring], j = i - [0, 1, 7, 19][ring], a = j / count * Math.PI * 2, r = ring * 68; g.ctx.beginPath(); g.ctx.arc(500 + r * Math.cos(a), 320 + r * Math.sin(a), 32 + Math.sin(st.clock * 1.2) * 1.5, 0, 7); g.ctx.fillStyle = '#24486a'; g.ctx.fill(); g.ctx.lineWidth = 5; g.ctx.strokeStyle = '#ff9f8a'; g.ctx.stroke(); } note('alveoli: tiny, thin and very many', st); } },
      { title: 'Roots', story: 'A plant needs to take up water and mineral ions from the soil.', ask: 'What helps a root do this?', options: [['Root hairs: long thin extensions of surface cells', 'Much more contact with the soil, for hardly any extra volume.', true], ['A thick waxy coat', 'Wax keeps water out.', false], ['A single smooth, round tip', 'Compact and smooth is the least surface.', false]],
        draw: (g, st) => { box(0, 70, 1000, 560, 0, '#3a2c1f'); for (let i = 0; i < 60; i++) dot((i * 173) % 980 + 10, 90 + (i * 97) % 520, 4, BLUE); box(120, 270, 760, 110, 55, '#d9c9a3'); const u = grow(st); for (let i = 0; i < 17; i++) { const x = 180 + i * 40; line([[x, 270], [x + Math.sin(i) * 14, 270 - 140 * u]], '#f1e6c8', 7); line([[x, 380], [x + Math.cos(i) * 14, 380 + 140 * u]], '#f1e6c8', 7); } text('root', 500, 326, 28, '#3a2c1f', 'center', 800); note('root hairs: a much bigger surface', st); } },
      { title: 'Red blood cells', story: 'A red blood cell carries oxygen, and has to load and unload it in less than a second.', ask: 'Which shape is best?', options: [['A thin disc, dented on both sides', 'More surface than a ball, and no point inside is far from the membrane.', true], ['A round ball', 'A ball has the least surface possible for its volume.', false], ['A large cube', 'Large means a small ratio and a long path.', false]],
        draw: (g, st) => { const u = grow(st), c = g.ctx; const pinch = 110 * u; c.save(); c.translate(0, 340); c.scale(1, 1 - 0.3 * u); c.translate(0, -340); c.beginPath(); c.moveTo(500, 150 + pinch); c.bezierCurveTo(620, 150 + pinch * 0.6, 640, 150, 730, 170 + 30 * u); c.bezierCurveTo(850, 220, 850, 460, 730, 510 - 30 * u); c.bezierCurveTo(640, 530, 620, 530 - pinch * 0.6, 500, 530 - pinch); c.bezierCurveTo(380, 530 - pinch * 0.6, 360, 530, 270, 510 - 30 * u); c.bezierCurveTo(150, 460, 150, 220, 270, 170 + 30 * u); c.bezierCurveTo(360, 150, 380, 150 + pinch * 0.6, 500, 150 + pinch); c.fillStyle = '#c8433a'; c.fill(); c.restore(); text('cut through the middle', 500, 110, 22, DIM, 'center', 700); note('a biconcave disc', st); } },
      { title: 'Growing and dividing', story: 'A cell has been growing and is now quite large.', ask: 'What solves its supply problem?', options: [['It divides into two smaller cells', 'Two small cells have more surface between them than one big one of the same volume.', true], ['It keeps growing until it can cope', 'Growing makes the ratio worse.', false], ['It makes its membrane thicker', 'That slows things down.', false]],
        draw: (g, st) => { const u = grow(st), c = g.ctx, ball = (x, r) => { c.beginPath(); c.arc(x, 340, r, 0, 7); c.fillStyle = '#1d4a52'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#e8a25c'; c.stroke(); dot(x, 340, r * 0.25, '#b79cff'); }; if (u < 0.05) ball(500, 200); else { ball(500 - 170 * u, 200 - 40 * u); ball(500 + 170 * u, 200 - 40 * u); } note('same material, more membrane', st); } },
      { title: 'A bilby in the desert', story: 'Bilbies have very large, thin ears full of blood vessels, and live in hot places.', ask: 'How do the ears help?', options: [['A large thin surface lets heat escape', 'Lots of surface for little volume sheds heat.', true], ['They store water', 'They are thin, with little volume to store anything.', false], ['They keep heat in', 'Keeping heat in calls for a small, compact shape.', false]],
        draw: (g, st) => { const c = g.ctx, ear = (x, tilt) => { c.save(); c.translate(x, 300); c.rotate(tilt); c.beginPath(); c.ellipse(0, -90, 55, 170, 0, 0, 7); c.fillStyle = '#c9a98f'; c.fill(); c.beginPath(); c.ellipse(0, -90, 34, 140, 0, 0, 7); c.fillStyle = '#e8a6a0'; c.fill(); c.restore(); }; ear(410, -0.28); ear(590, 0.28); c.beginPath(); c.ellipse(500, 420, 140, 120, 0, 0, 7); c.fillStyle = '#9d8578'; c.fill(); dot(455, 400, 13, '#1a1410'); dot(545, 400, 13, '#1a1410'); dot(500, 500, 18, '#d98a8a'); if (st.ok) [[250, 160], [750, 160], [220, 300], [780, 300]].forEach(([x, y], i) => { const u = (st.clock * 0.4 + i * 0.25) % 1; line([[x, y - 40 * u], [x + 10, y - 20 - 40 * u], [x, y - 40 - 40 * u]], BAD, 5); }); note('heat leaving through the ears', st); } },
      { title: 'Emperor penguins', story: 'In an Antarctic winter, thousands of emperor penguins press tightly together.', ask: 'Why does huddling help?', options: [['The group has less exposed surface for its volume, so it loses less heat', 'Acting like one big compact body keeps heat in. The same idea, used in reverse.', true], ['It gives them more surface to soak up heat', 'Huddling hides surface.', false], ['It speeds up diffusion of oxygen', 'This is about keeping heat.', false]],
        draw: (g, st) => { const u = st.ok ? 1 - clamp(st.t / 2) : 1; for (let i = 0; i < 19; i++) { const ring = i === 0 ? 0 : i < 7 ? 1 : 2, count = [1, 6, 12][ring], j = i - [0, 1, 7][ring], a = j / count * Math.PI * 2 + ring * 0.2, r = ring * (58 + 60 * u); const x = 500 + r * Math.cos(a), y = 330 + r * Math.sin(a) * 0.9; dot(x, y, 30, '#26313d'); dot(x, y + 6, 17, WHITE); dot(x, y - 14, 5, GOLD); } note('huddled: only the edge is exposed', st); } },
    ],
  });

  G.start({ modes: { start, cubes, soak, shape, nature } });
})();
