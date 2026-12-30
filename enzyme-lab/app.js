// Enzyme Lab: the page.
(function () {
  'use strict';
  const M = window.EnzModel, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', BLUE = '#6fc3ff', INK = '#10202c';
  const ENZ = '#7d8ff0', SUB = '#ffd166';
  const head = t => text(t, 500, 28, 22, GOLD, 'center', 800);
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => clamp(v) * clamp(v) * (3 - 2 * clamp(v));

  // ---- enzyme and substrate shapes ----------------------------------------------------------------
  const HALF = 0.62; // half-width of the active site, in radians
  // How deep the pocket is at angle d from its centre.
  const depth = (shape, d) => {
    const u = Math.abs(d) / HALF; if (u >= 1) return 0;
    if (shape === 'v') return 0.62 * (1 - u);
    if (shape === 'square') return u < 0.78 ? 0.45 : 0.45 * (1 - u) / 0.22;
    return 0.52 * Math.sqrt(1 - u * u);
  };
  // o: { shape, ruined (0 to 1: lost its shape), loose (0 to 1: pocket a little too wide), clock }
  function enzyme(x, y, r, o) {
    const c = G.ctx, k = o.ruined || 0; c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = -Math.PI / 2 + i / 120 * Math.PI * 2, d = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2));
      const wob = 1 + k * (0.24 * Math.sin(5 * a + 1.3) + 0.14 * Math.sin(9 * a));
      const loose = Math.min(1, o.loose || 0), pocket = depth(o.shape, d * (1 - 0.3 * loose)) * (1 - 0.55 * loose) * (1 - 0.75 * k) + k * 0.2 * Math.sin(d * 7) * (Math.abs(d) < HALF ? 1 : 0);
      c.lineTo(x + r * (wob - pocket) * Math.cos(a), y + r * (wob - pocket) * Math.sin(a));
    }
    c.fillStyle = k > 0.5 ? '#8a7f9a' : ENZ; c.fill();
  }
  // The piece that fits the pocket exactly. Drawn where it would sit in an enzyme at (x, y); split pulls it into two products.
  function substrate(x, y, r, shape, split, colour) {
    const c = G.ctx;
    [-1, 1].forEach(side => {
      if (side === 1 && split === undefined) return;
      const pts = [];
      const from = split === undefined ? -HALF : side < 0 ? -HALF : 0, to = split === undefined ? HALF : side < 0 ? 0 : HALF;
      for (let i = 0; i <= 40; i++) { const d = from + (to - from) * i / 40, a = -Math.PI / 2 + d, rr = r * (1 - depth(shape, d)); pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
      const s = split || 0, ox = side * s * r * 0.9, oy = -s * r * 0.7;
      c.beginPath(); pts.forEach(([px, py]) => c.lineTo(px + ox, py + oy));
      c.lineTo(pts[pts.length - 1][0] + ox, y - r * 1.28 + oy); c.lineTo(pts[0][0] + ox, y - r * 1.28 + oy); c.closePath();
      c.fillStyle = colour || SUB; c.fill();
    });
  }
  // One cycle: substrate arrives, is held, is split, products leave. u from 0 to 1.
  function cycle(x, y, r, shape, u, o) {
    const induced = G.on('induced'), come = smooth(u / 0.35), leave = smooth((u - 0.6) / 0.4);
    enzyme(x, y, r, { shape, loose: induced ? 1 - smooth((u - 0.25) / 0.15) + leave : 0 });
    substrate(x, y - (1 - come) * r * 1.3 - leave * r * 0.55, r, shape, u < 0.55 ? undefined : leave, o && o.colour);
    if (G.on('labels')) {
      const stage = u < 0.35 ? 'substrate arrives' : u < 0.55 ? 'enzyme–substrate complex' : u < 0.62 ? 'reaction' : 'products leave, enzyme unchanged';
      text(stage, x, y + r * 1.25, 22, WHITE, 'center', 800); text('enzyme', x, y + r * 0.45, 20, '#fff', 'center', 800);
    }
  }
  function hill(x, y, w, h, catalysed, label) {
    const c = G.ctx, curve = top => { c.beginPath(); for (let i = 0; i <= 80; i++) { const u = i / 80, base = y + h * (0.45 + 0.35 * smooth((u - 0.3) / 0.5)); c.lineTo(x + u * w, base - top * h * Math.exp(-((u - 0.45) ** 2) / 0.018)); } };
    curve(0.75); c.strokeStyle = BAD; c.lineWidth = 5; c.stroke();
    if (catalysed) { curve(0.35); c.strokeStyle = GOOD; c.lineWidth = 5; c.stroke(); }
    if (label) { text('without enzyme', x + w * 0.62, y + h * 0.02, 20, BAD, 'left', 700); if (catalysed) text('with enzyme', x + w * 0.66, y + h * 0.3, 20, GOOD, 'left', 700); text('reactants', x + w * 0.1, y + h * 0.56, 19, DIM, 'center', 700); text('products', x + w * 0.9, y + h * 0.9, 19, DIM, 'center', 700); }
  }

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const intro = [
    { t: 'Too slow on their own', p: '<p>Your cells run thousands of chemical reactions. At body temperature most of them would be far too slow to keep you alive.</p><p>An <b>enzyme</b> is a protein that speeds up one reaction. It is a biological <b>catalyst</b>: it is <b>not used up</b>, so it can do the job again and again, like a bottle opener.</p>',
      fig: (g, t) => { head('the same enzyme, over and over'); cycle(500, 390, 150, 'round', (t % 5) / 5); },
      ask: ['After a reaction, the enzyme is…', ['used up', 'unchanged and ready again', 'turned into the product'], 1, 'That is what makes it a catalyst.'] },
    { t: 'A lower hill', p: '<p>To react, molecules first need enough energy to get started: the <b>activation energy</b>. Think of a hill between the start and the finish.</p><p>An enzyme gives a route with a <b>lower hill</b>, so many more molecules get over each second.</p>',
      fig: () => { head('energy during a reaction'); box(80, 90, 840, 500, 18, '#16283a'); hill(110, 130, 780, 420, true, true); },
      ask: ['An enzyme speeds a reaction by…', ['lowering the activation energy', 'adding heat', 'making more reactant'], 0, 'Same start and finish, smaller hill.'] },
    { t: 'The active site', p: '<p>An enzyme is a long chain of amino acids folded into a particular 3D shape. One small pocket is the <b>active site</b>. The molecule it works on is the <b>substrate</b>.</p><p>Only a substrate with a matching shape fits, so each enzyme is <b>specific</b>: amylase digests starch, but cannot touch protein.</p>',
      fig: (g, t) => {
        head('only the matching shape fits');
        enzyme(250, 380, 140, { shape: 'round' }); substrate(250, 380 - 70 + Math.sin(t) * 8, 140, 'round');
        enzyme(750, 380, 140, { shape: 'round' }); substrate(750, 300 + Math.sin(t) * 8, 140, 'v', undefined, BAD);
        text('fits', 250, 580, 28, GOOD, 'center', 800); text('wrong shape', 750, 580, 28, BAD, 'center', 800);
      },
      ask: ['The pocket where the substrate binds is the…', ['active site', 'nucleus', 'product'], 0, 'Its shape decides which substrate fits.'] },
    { t: 'Two models', p: '<p><b>Lock and key</b>: the active site is already the exact shape, like a lock waiting for its key.</p><p><b>Induced fit</b> (the better model): the site is close to the shape and <b>moulds around</b> the substrate as it arrives, like a glove taking the shape of your hand.</p>',
      fig: (g, t) => {
        head('lock and key, and induced fit'); const u = smooth(((t % 4) / 4) / 0.6);
        enzyme(250, 400, 140, { shape: 'round' }); substrate(250, 400 - (1 - u) * 150, 140, 'round');
        enzyme(750, 400, 140, { shape: 'round', loose: 1 - smooth((u - 0.6) / 0.4) }); substrate(750, 400 - (1 - u) * 150, 140, 'round');
        text('lock and key: shape is fixed', 250, 590, 22, WHITE, 'center', 800); text('induced fit: shape adjusts', 750, 590, 22, WHITE, 'center', 800);
      },
      ask: ['In induced fit, the active site…', ['never changes', 'changes shape a little as the substrate binds'], 1, 'The fit is completed by the substrate arriving.'] },
    { t: 'Shape is everything', p: '<p>Warming makes molecules move faster, so they collide more often: the reaction speeds up. But too much heat shakes the protein out of shape. A very different pH does the same.</p><p>The active site no longer fits: the enzyme is <b>denatured</b>. It is like frying an egg: cooling it does not unfry it.</p>',
      fig: (g, t) => {
        head('normal, and denatured');
        enzyme(250, 390, 140, { shape: 'round' }); substrate(250, 320 + Math.sin(t * 2) * 6, 140, 'round');
        const k = smooth((t % 5) / 2); enzyme(750, 390, 140, { shape: 'round', ruined: k }); substrate(750, 260 + Math.sin(t * 2) * 6, 140, 'round');
        text('at 37 °C: fits', 250, 590, 24, GOOD, 'center', 800); text('boiled: no longer fits', 750, 590, 24, BAD, 'center', 800);
      },
      ask: ['A denatured enzyme has…', ['been eaten', 'lost the shape of its active site', 'got a bigger active site that fits anything'], 1, 'No matching shape, no reaction.'] },
  ];
  const start = Les.tab(intro, ['Find the fit', 'data-mode="fit"']);

  // ---- 1. find the fit ----------------------------------------------------------------------------
  // An enzyme with three candidate molecules. The pick (tag) is a shape name.
  const docking = (name, shape) => (g, st) => {
    text(name, 500, 72, 20, DIM, 'center', 700);
    const pick = st.pick;
    if (!pick) {
      enzyme(500, 420, 150, { shape });
      [['v', 190, BAD], ['round', 500, SUB], ['square', 810, GOOD]].forEach(([s, x, col]) => substrate(x, 290 + Math.sin(st.clock + x) * 6, 110, s, undefined, col));
      text('which molecule fits?', 500, 610, 24, WHITE, 'center', 800); return;
    }
    const col = pick === 'v' ? BAD : pick === 'square' ? GOOD : SUB;
    if (st.ok) cycle(500, 420, 150, shape, (st.t % 5) / 5, { colour: col });
    else { enzyme(500, 420, 150, { shape }); const u = (st.t % 2.4) / 2.4, y = 420 - 190 + 120 * Math.sin(Math.PI * u); substrate(500, y, 150, pick, undefined, col); text('it does not fit: no reaction', 500, 610, 24, BAD, 'center', 800); }
  };
  const talk = (title, scene) => (g, st) => { text(title, 500, 72, 20, DIM, 'center', 700); scene(g, st); };
  const fit = P.cases({
    title: 'Find the fit', word: 'Question', done: ['you know how an enzyme works', 'Specific shape, active site, enzyme–substrate complex, products out, enzyme unchanged.'], next: ['Next: the catalase prac', 'bench'],
    list: [
      { title: 'Amylase in your mouth', story: 'Saliva contains <b>amylase</b>. Which food molecule will it work on?', ask: 'Choose a substrate.', options: [['Starch', 'It fits the active site and is split into maltose, a sugar. That is why chewed bread starts to taste sweet.', true, 'round'], ['Protein', 'Wrong shape for this active site. Proteins are digested by proteases such as pepsin.', false, 'v'], ['Fat', 'Wrong shape. Fats are digested by lipase.', false, 'square']], draw: docking('amylase', 'round') },
      { title: 'After the reaction', story: 'One amylase molecule has just split a piece of starch.', ask: 'What happens to the amylase?', options: [['It lets the products go and takes another substrate', 'It is unchanged, so a small amount of enzyme can do a huge amount of work.', true], ['It is used up', 'A catalyst is not used up. Watch it go round again.', false], ['It becomes part of the sugar', 'The products come only from the substrate.', false]], draw: talk('amylase at work', (g, st) => cycle(500, 420, 150, 'round', (st.t % 4) / 4)) },
      { title: 'Lactose intolerance', story: 'Some people make very little <b>lactase</b>, the enzyme that splits the sugar in milk. They have plenty of amylase.', ask: 'Why can’t the amylase do the job instead?', options: [['Lactose does not fit the active site of amylase', 'Enzymes are specific. Lactose-free milk has lactase added to it.', true], ['Amylase only works in blood', 'Amylase works in the mouth and small intestine.', false], ['Amylase has been used up', 'Enzymes are not used up.', false]], draw: talk('amylase meets lactose', (g, st) => { enzyme(500, 420, 150, { shape: 'round' }); substrate(500, 250 + Math.sin(st.clock * 1.5) * 20, 150, 'square', undefined, '#8fdc6a'); text('amylase', 500, 500, 22, '#fff', 'center', 800); text('lactose', 500, 108, 22, '#8fdc6a', 'center', 800); }) },
      { title: 'A dangerous waste', story: 'Cells make <b>hydrogen peroxide</b> as a by-product, and it damages them. <b>Catalase</b> breaks it down.', ask: 'What are the products?', options: [['Water and oxygen', '2H₂O₂ → 2H₂O + O₂. The fizz when liver meets hydrogen peroxide is oxygen.', true], ['Hydrogen and oxygen gas', 'The hydrogen ends up in water.', false], ['Carbon dioxide and water', 'Hydrogen peroxide contains no carbon.', false]], draw: talk('catalase and hydrogen peroxide', (g, st) => { cycle(500, 420, 150, 'v', (st.t % 3) / 3); if (st.ok) for (let i = 0; i < 14; i++) { const u = (st.clock * 0.4 + i / 14) % 1; dot(720 + Math.sin(i * 3) * 90, 520 - u * 400, 8 + (i % 3) * 3, 'rgba(240,250,255,.7)'); } }) },
      { title: 'Which model?', story: 'Measurements show that the active site <b>changes shape slightly</b> to hug the substrate as it binds.', ask: 'Which model explains this?', options: [['Induced fit', 'The substrate’s arrival moulds the site. Switch the “Induced fit model” chip off and on to compare.', true], ['Lock and key', 'In lock and key the site never changes shape.', false]], draw: talk('watch the pocket as it arrives', (g, st) => cycle(500, 420, 150, 'round', (st.t % 5) / 5)) },
    ],
  });

  // ---- 2. the catalase prac -----------------------------------------------------------------------
  const SHAPES = [['up', 'keep rising in a straight line'], ['level', 'rise, then level off'], ['peak', 'rise to a peak, then fall']];
  const SEEN = { up: 'keeps rising in a straight line', level: 'rises, then levels off', peak: 'rises to a peak, then falls' };
  const WHY = {
    temp: ['b', [['a', 'The enzyme gets tired when it is hot'], ['b', 'Warmer means more collisions, but too hot and the enzyme denatures'], ['c', 'Heat destroys the hydrogen peroxide before it can react']]],
    pH: ['a', [['a', 'Away from its optimum pH the active site changes shape'], ['b', 'Acid and alkali use up the oxygen'], ['c', 'Molecules move more slowly in acid']]],
    sub: ['c', [['a', 'The enzyme is used up'], ['b', 'The product blocks the flask'], ['c', 'All the active sites are busy, so extra substrate has to wait']]],
    liver: ['a', [['a', 'More enzyme means more active sites working at once'], ['b', 'Liver adds heat to the flask'], ['c', 'Liver contains extra hydrogen peroxide']]],
  };
  const B = { key: 'temp', guess: {}, data: {}, val: null, p: 1, why: {}, done: {} };
  const conditions = () => Object.assign({}, M.BASE, B.val === null ? {} : { [B.key]: B.val });
  const points = k => M.VARS[k].values.filter(v => B.data[k] && B.data[k][v] !== undefined);
  const unit = (k, v) => (k === 'liver' ? `${v} piece${v === 1 ? '' : 's'}` : k === 'pH' ? `pH ${v}` : `${v}${M.VARS[k].unit === '%' ? '%' : ` ${M.VARS[k].unit}`}`);
  function flask(c, p, volume) {
    const g = G.ctx;
    g.beginPath(); g.moveTo(130, 300); g.lineTo(190, 300); g.lineTo(190, 360); g.lineTo(270, 540); g.quadraticCurveTo(280, 562, 255, 562); g.lineTo(65, 562); g.quadraticCurveTo(40, 562, 50, 540); g.lineTo(130, 360); g.closePath();
    g.fillStyle = 'rgba(200,230,255,.10)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#cfe3f3'; g.stroke();
    box(72, 490, 176, 68, 10, `rgba(111,195,255,${0.1 + c.sub / 30})`);
    for (let i = 0; i < Math.round(c.liver * 2); i++) box(104 + i * 30, 534 - (i % 2) * 10, 30, 22, 8, '#a2452f');
    const fizz = B.val === null || p >= 1 ? 0 : M.rate(c);
    for (let i = 0; i < Math.round(fizz * 40); i++) { const u = (G.clock * 0.9 + i * 0.137) % 1; dot(90 + (i * 47) % 140, 540 - u * (90 + fizz * 90), 4 + (i % 3) * 2, 'rgba(240,250,255,.75)'); }
    // delivery tube and gas syringe
    line([[160, 300], [160, 150], [190, 150]], '#cfe3f3', 5); box(190, 122, 220, 56, 8, 'rgba(200,230,255,.10)');
    const w = Math.min(1, volume / 60) * 200; box(196, 128, Math.max(0, w), 44, 4, 'rgba(240,250,255,.45)'); box(196 + w, 124, 12, 52, 3, '#cfe3f3'); line([[208 + w, 150], [430, 150]], '#cfe3f3', 6);
    for (let v = 0; v <= 60; v += 10) { const x = 196 + v / 60 * 200; line([[x, 178], [x, 190]], DIM, 2); text(String(v), x, 204, 14, DIM, 'center', 700); }
    text(`${volume.toFixed(1)} mL oxygen`, 300, 96, 24, GOLD, 'center', 800);
    text(`${c.temp} °C · pH ${c.pH}`, 160, 590, 19, WHITE, 'center', 800); text(`${c.sub}% H₂O₂ · ${unit('liver', c.liver)} of liver`, 160, 616, 17, DIM, 'center', 700);
  }
  const bench = {
    draw(dt) {
      if (B.val !== null && B.p < 1) { B.p = Math.min(1, B.p + dt / 3); if (B.p >= 1) { (B.data[B.key] = B.data[B.key] || {})[B.val] = M.run(conditions()); G.render(); } }
      head('how much oxygen in 30 seconds?');
      const c = conditions(), got = B.val !== null && B.data[B.key] && B.data[B.key][B.val];
      flask(c, B.p, B.val === null ? 0 : B.p >= 1 && got !== undefined ? got : M.rate(c) * M.SECONDS * B.p);
      if (B.val !== null && B.p < 1) text(`${Math.round(B.p * 30)} s`, 380, 270, 30, WHITE, 'center', 800);
      // the graph
      const V = M.VARS[B.key], L = 530, R = 960, T = 90, Bt = 520, X = v => L + (v - V.min) / (V.max - V.min) * (R - L), Y = v => Bt - v / 50 * (Bt - T);
      box(455, 62, 530, 558, 14, '#16283a');
      for (let v = 0; v <= 50; v += 10) { line([[L, Y(v)], [R, Y(v)]], '#2b4158', 1); text(String(v), L - 22, Y(v), 15, DIM, 'center', 700); }
      V.values.forEach(v => { line([[X(v), T], [X(v), Bt]], '#2b4158', 1); text(String(v), X(v), Bt + 20, 15, DIM, 'center', 700); });
      text(`${V.name}${V.unit ? ` (${V.unit})` : ''}`, (L + R) / 2, Bt + 56, 16, WHITE, 'center', 700);
      const g = G.ctx; g.save(); g.translate(478, (T + Bt) / 2); g.rotate(-Math.PI / 2); text('oxygen made in 30 s (mL)', 0, 0, 16, WHITE, 'center', 700); g.restore();
      const pts = points(B.key).map(v => [X(v), Y(B.data[B.key][v])]);
      if (pts.length > 1) line(pts, GOLD, 3); pts.forEach(q => dot(q[0], q[1], 7, GOLD));
    },
    side() {
      const V = M.VARS[B.key], n = points(B.key).length, guess = B.guess[B.key], running = B.p < 1, total = Object.keys(M.VARS).length;
      let h = `<h2>Catalase prac</h2><p class="small">Liver contains catalase. Drop it into hydrogen peroxide and measure the oxygen. Investigate all four variables: <b>${Object.keys(B.done).length} of ${total}</b> done.</p>
        <h3>1. What will you change?</h3>${chips('var', B.key, Object.keys(M.VARS).map(k => [k, `${B.done[k] ? '✓ ' : ''}${k === 'sub' ? 'H₂O₂ concentration' : k === 'liver' ? 'Amount of liver' : M.VARS[k].name}`]), { off: running })}
        <p class="small muted">Keep the same (controlled): ${[['temp', `temperature ${M.BASE.temp} °C`], ['pH', `pH ${M.BASE.pH}`], ['sub', `${M.BASE.sub}% H₂O₂`], ['liver', '1 piece of liver'], ['x', 'time 30 s']].filter(x => x[0] !== B.key).map(x => x[1]).join(', ')}.</p>
        <h3>2. Predict: as it increases, the oxygen made will…</h3>${chips('shape', guess, SHAPES, { stack: true, off: n > 0 })}`;
      if (!guess) return h + '<p class="small muted">Predict first. It doesn’t matter if it is wrong.</p>';
      h += `<h3>3. Test (at least ${V.need} values)</h3>${chips('val', B.val, V.values.map(v => [v, `${B.data[B.key] && B.data[B.key][v] !== undefined ? '✓ ' : ''}${unit(B.key, v)}`]), { off: running })}`;
      if (n) h += `<table class="t"><tr><th>${V.name}</th><th>oxygen (mL)</th><th>rate (mL/s)</th></tr>${points(B.key).map(v => `<tr><td>${unit(B.key, v)}</td><td>${B.data[B.key][v].toFixed(1)}</td><td>${(B.data[B.key][v] / M.SECONDS).toFixed(2)}</td></tr>`).join('')}</table>`;
      if (n < V.need) return h + `<p class="small muted">${n} of ${V.need} so far.</p>`;
      const [right, why] = WHY[B.key];
      h += fb(guess === V.shape ? 'good' : 'info', `${guess === V.shape ? 'Your prediction matches the graph.' : 'Not the shape you predicted, and that is worth noticing.'} Here the oxygen made ${SEEN[V.shape]}.`);
      h += `<h3>4. Explain the shape</h3>${chips('why', B.why[B.key], why, { stack: true, off: B.done[B.key] })}`;
      if (B.why[B.key] && B.why[B.key] !== right) h += fb('bad', 'Think about what is happening at the active sites, then try another.');
      if (B.done[B.key]) {
        const next = Object.keys(M.VARS).find(k => !B.done[k]);
        h += fb('good', `Yes. ${why.find(w => w[0] === right)[1]}.${B.key === 'temp' ? ' The peak is the <b>optimum temperature</b>, about 40 °C here.' : B.key === 'pH' ? ' The peak is the <b>optimum pH</b>, about 7 for catalase.' : B.key === 'sub' ? ' The flat part is called <b>saturation</b>.' : ' This holds while there is plenty of substrate.'}`);
        h += next ? row(btn(`data-var="${next}"`, 'Next variable')) : G.finished('you investigated all four variables', 'One change at a time, everything else controlled.') + row(btn('data-again="1"', 'Start again', true), btn('data-mode="heat"', 'Next: cold, warm, boiled'));
      }
      return h;
    },
    click(d) {
      if (d.var && B.p >= 1) { B.key = d.var; B.val = null; }
      if (d.shape && !points(B.key).length) B.guess[B.key] = d.shape;
      if (d.val !== undefined && B.p >= 1) { B.val = +d.val; B.p = 0; }
      if (d.why && !B.done[B.key]) { B.why[B.key] = d.why; if (d.why === WHY[B.key][0]) B.done[B.key] = true; }
      if (d.again) { Object.assign(B, { key: 'temp', guess: {}, data: {}, val: null, p: 1, why: {}, done: {} }); }
    },
  };

  // ---- 3. cold, warm, boiled ----------------------------------------------------------------------
  // phases: [start of phase (0 to 1), words, how ruined, how busy (0 to 1)]
  const story = (phases, shape) => (g, st) => {
    let ph = phases[0]; phases.forEach(x => { if (st.p >= x[0]) ph = x; });
    const [from, words, ruined, busy, tint] = ph, k = typeof ruined === 'function' ? ruined(smooth((st.p - from) / 0.25)) : ruined;
    box(20, 60, 960, 565, 18, tint || '#16314a');
    text(words, 500, 598, 24, WHITE, 'center', 800);
    [280, 720].forEach((x, i) => {
      const u = busy ? (st.clock * busy * 0.45 + i * 0.5) % 1 : 0;
      if (busy && !k) cycle(x, 420, 130, shape, u);
      else { enzyme(x, 420, 130, { shape, ruined: k }); substrate(x, 280 + Math.sin(st.clock * (ph[3] === 0 && !k ? 0.4 : 1.6) + i * 2) * 14, 130, shape); }
    });
  };
  const COLD = '#173a5e', HOT = '#4a2a2a';
  const heat = P.predict({
    title: 'Cold, warm, boiled', done: ['you can tell slow from denatured', 'Cold only slows an enzyme down. High heat or the wrong pH change its shape for good.'], next: ['Next: read the graphs', 'graphs'],
    rounds: [
      { title: 'Warming up', intro: 'Amylase and starch are mixed at 10 °C, then warmed to 37 °C.', ask: 'what happens to the reaction?', options: [['faster', 'It gets faster'], ['same', 'It stays the same speed'], ['stop', 'It stops']], right: 'faster', draw: story([[0, '10 °C: molecules move slowly', 0, 0.35, COLD], [0.45, '37 °C: more collisions every second', 0, 1.6]], 'round'), saw: 'The same two enzymes got through their substrate much faster.', why: [['a', 'More enzyme is made by heating', 'No new enzyme appeared.'], ['b', 'Molecules move faster, so substrate meets active sites more often and with more energy'], ['c', 'The active site gets bigger', 'Its shape did not change.']], whyRight: 'b', because: 'Up to the optimum, warmer means more successful collisions.' },
      { title: 'On ice, then warmed', intro: 'The enzyme is kept on ice at 2 °C for an hour, then warmed to 37 °C.', ask: 'will it work afterwards?', options: [['yes', 'Yes, as well as before'], ['weak', 'Only weakly'], ['no', 'No']], right: 'yes', draw: story([[0, '2 °C: hardly anything happens', 0, 0, COLD], [0.45, 'warmed to 37 °C: working again', 0, 1.5]], 'round'), saw: 'Once warm, it worked normally.', why: [['a', 'Cold slows the movement but does not change the enzyme’s shape'], ['b', 'Cold kills the enzyme and warmth brings it back', 'Enzymes are not alive, and the shape never changed.'], ['c', 'Warmth builds a new active site', 'It was the same site all along.']], whyRight: 'a', because: 'This is why a fridge slows food spoiling but does not stop it for ever.' },
      { title: 'Boiled, then cooled', intro: 'The enzyme is boiled for two minutes, then cooled back to 37 °C.', ask: 'will it work afterwards?', options: [['yes', 'Yes, as well as before'], ['weak', 'Only a little more slowly'], ['no', 'No']], right: 'no', draw: story([[0, '100 °C: the protein is shaken out of shape', u => u, 0, HOT], [0.5, 'cooled to 37 °C: still the wrong shape', 1, 0]], 'round'), saw: 'The substrate has nowhere to fit, even after cooling.', why: [['a', 'The substrate was destroyed', 'The substrate kept its shape. Look at the enzyme.'], ['b', 'The enzyme was used up', 'It is still there, but a different shape.'], ['c', 'The bonds holding its shape broke, so the active site is permanently changed']], whyRight: 'c', because: 'It is <b>denatured</b>. Say “denatured”, not “killed”: an enzyme was never alive.' },
      { title: 'From stomach to intestine', intro: '<b>Pepsin</b> digests protein in the stomach at about pH 2. It passes into the small intestine, at about pH 8.', ask: 'what happens to pepsin?', options: [['yes', 'It keeps working'], ['no', 'It stops working'], ['faster', 'It works faster']], right: 'no', draw: story([[0, 'stomach, pH 2: pepsin working', 0, 1.3, '#3d3320'], [0.45, 'intestine, pH 8: shape changed', u => u, 0]], 'v'), saw: 'The active site lost its shape in the new pH.', why: [['a', 'Its optimum pH is very acidic; far from it the active site changes shape'], ['b', 'There is no protein in the intestine', 'There is. A different protease, trypsin, takes over there.'], ['c', 'Alkali makes it too cold', 'pH is not temperature.']], whyRight: 'a', because: 'Each enzyme has its own optimum pH. Trypsin, which works in the intestine, likes about pH 8.' },
    ],
  });

  // ---- 4. read the graphs -------------------------------------------------------------------------
  function axes(o) {
    const L = 150, R = 880, T = 100, B_ = 510, X = v => L + (v - o.x0) / (o.x1 - o.x0) * (R - L), Y = v => B_ - v / o.ymax * (B_ - T);
    box(60, 70, 880, 540, 16, '#16283a');
    for (let v = o.x0; v <= o.x1 + 1e-9; v += o.dx) { line([[X(v), T], [X(v), B_]], '#2b4158', 1); text(String(v), X(v), B_ + 22, 17, DIM, 'center', 700); }
    for (let i = 0; i <= 4; i++) { const v = o.ymax * i / 4; line([[L, Y(v)], [R, Y(v)]], '#2b4158', 1); if (o.ynum) text(String(v), L - 30, Y(v), 17, DIM, 'center', 700); }
    text(o.xlabel, (L + R) / 2, B_ + 62, 19, WHITE, 'center', 700);
    const g = G.ctx; g.save(); g.translate(92, (T + B_) / 2); g.rotate(-Math.PI / 2); text(o.ylabel, 0, 0, 19, WHITE, 'center', 700); g.restore();
    return (f, colour, label, at) => { const pts = []; for (let i = 0; i <= 120; i++) { const v = o.x0 + (o.x1 - o.x0) * i / 120; pts.push([X(v), Y(f(v))]); } line(pts, colour, 5); if (label) text(label, X(at), Y(f(at)) - 22, 24, colour, 'center', 800); };
  }
  const tempGraph = () => { axes({ x0: 0, x1: 70, dx: 10, ymax: 1.2, xlabel: 'temperature (°C)', ylabel: 'rate of reaction' })(M.tempFactor, GOLD); };
  const phGraph = () => { const p = axes({ x0: 0, x1: 12, dx: 1, ymax: 1.2, xlabel: 'pH', ylabel: 'rate of reaction' }); p(v => M.gauss(v, 2, 1), BAD, 'A', 2); p(v => M.gauss(v, 6.8, 1.1), GOOD, 'B', 6.4); p(v => M.gauss(v, 8.6, 1.3), BLUE, 'C', 9.2); };
  const subGraph = () => { axes({ x0: 0, x1: 20, dx: 4, ymax: 1.2, xlabel: 'substrate concentration', ylabel: 'rate of reaction' })(v => v / (2 + v), GOLD); };
  const gasGraph = () => { axes({ x0: 0, x1: 100, dx: 20, ymax: 40, ynum: true, xlabel: 'time (s)', ylabel: 'volume of oxygen (mL)' })(v => (v <= 20 ? v * 0.6 : 12 + 24 * (1 - Math.exp(-(v - 20) / 40))), GOLD); };
  const graphs = P.cases({
    title: 'Read the graphs', word: 'Graph', done: ['you can read enzyme graphs', 'Find the peak for an optimum, and ask what is limiting the rate where a line goes flat.'], next: ['Back to the start', 'start'],
    list: [
      { title: 'Optimum temperature', story: 'Look for the fastest rate.', ask: 'What is the optimum temperature?', options: [['About 40 °C', 'The top of the curve.', true], ['70 °C', 'At 70 °C the rate is nearly zero.', false], ['About 20 °C', 'The rate is still climbing there.', false]], draw: tempGraph },
      { title: 'The steep drop', story: 'Above the optimum, the curve falls much faster than it rose.', ask: 'Why?', options: [['The enzyme is denaturing', 'The active sites are losing their shape.', true], ['The substrate has run out', 'Each point is a fresh test with the same amount of substrate.', false], ['Molecules slow down when hot', 'Hotter molecules move faster.', false]], draw: tempGraph },
      { title: 'Which one is pepsin?', story: 'Pepsin works in the stomach, which is strongly acidic.', ask: 'Which curve is pepsin?', options: [['Curve A', 'Its optimum is about pH 2.', true], ['Curve B', 'B peaks near neutral.', false], ['Curve C', 'C peaks in slightly alkaline conditions.', false]], fixed: true, draw: phGraph },
      { title: 'Going flat', story: 'Adding more substrate makes less and less difference.', ask: 'Why does the line level off?', options: [['The active sites are all occupied', 'The enzyme is saturated: it is working as fast as it can.', true], ['The enzyme is used up', 'Enzymes are not used up.', false], ['The enzyme has denatured', 'Temperature and pH have not changed.', false]], draw: subGraph },
      { title: 'Past the flat part', story: 'The substrate concentration is already very high.', ask: 'What would make the reaction faster?', options: [['Add more enzyme', 'More active sites can work at once.', true], ['Add more substrate', 'The active sites are already full.', false], ['Stir in ice', 'Cooling slows it down.', false]], draw: subGraph },
      { title: 'Work out the rate', story: 'Use the straight part at the start: 12 mL of oxygen by 20 seconds.', ask: 'What is the initial rate?', options: [['0.6 mL per second', '12 mL ÷ 20 s. Scientists compare the initial rate, before substrate starts to run out.', true], ['12 mL per second', 'That is the volume. Divide by the time.', false], ['240 mL per second', 'Divide volume by time, don’t multiply.', false]], draw: gasGraph },
      { title: 'Why does it stop rising?', story: 'This is one flask, watched for a long time.', ask: 'Why does the line flatten after a while?', options: [['The substrate is being used up', 'With less hydrogen peroxide left, there are fewer collisions, and finally none.', true], ['The enzyme is being used up', 'Add more hydrogen peroxide and it fizzes again.', false], ['The syringe is full', 'It reads well below its limit.', false]], draw: gasGraph },
    ],
  });

  G.start({ modes: { start, fit, bench, heat, graphs } });
})();
