// Acids and Neutralisation Lab: the page.
(function () {
  'use strict';
  const M = window.AcidModel, D = window.MassDraw, G = window.Stage, P = window.Poe, { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', PALE = '#cfe3ef', ACID = '#ff7d6b', BASE = '#6fa8ff', WATER = '#7fe3d0';
  const rgb = (c, a) => `rgba(${c.join(',')},${a === undefined ? 0.85 : a})`;
  const bench = () => box(0, 566, 1000, 74, 0, '#22384b');

  // ---- pictures ----------------------------------------------------------------------------
  function ion(x, y, r, label, colour) { dot(x, y, r, colour); text(label, x, y + 1, r * (label.length > 3 ? 0.6 : 0.82), '#0d1a26', 'center', 800); }
  function water(x, y, r) { dot(x - r * 0.62, y + r * 0.5, r * 0.5, '#f2f6f9'); dot(x + r * 0.62, y + r * 0.5, r * 0.5, '#f2f6f9'); dot(x, y, r * 0.8, WATER); text('H₂O', x, y + 1, r * 0.56, '#0d1a26', 'center', 800); }
  // pH scale strip. marks: [[pH, label, row]]
  function scale(x, y, w, h, kind, marks) {
    const c = w / 15; for (let p = 0; p <= 14; p++) { box(x + p * c, y, c - 2, h, 4, rgb(M.colour(kind, p), 1)); text(String(p), x + p * c + c / 2, y + h + 15, 16, PALE); }
    (marks || []).forEach(([p, label, r, col]) => { const mx = x + p * c + c / 2, my = y - 20 - (r || 0) * 24; line([[mx, y - 2], [mx, my + 10]], col || '#fff', 2); text(label, Math.max(x + 40, Math.min(x + w - 40, mx)), my, 16, col || '#fff', 'center', 700); });
  }
  function graph(o) {
    box(o.x, o.y, o.w, o.h, 12, '#1a2f43'); const l = o.x + 50, r = o.x + o.w - 18, t = o.y + 40, b = o.y + o.h - 48, X = v => l + (r - l) * v / o.xmax, Y = v => b - (b - t) * v / 14;
    text('pH', o.x + 16, o.y + 20, 17, GOLD, 'left', 700); text(o.xname || 'base added (mL)', (l + r) / 2, o.y + o.h - 14, 16, PALE);
    for (let v = 0; v <= 14; v += 7) text(String(v), l - 8, Y(v), 15, PALE, 'right');
    G.ctx.globalAlpha = 0.16; for (let v = 0; v < 14; v++) box(l, Y(v + 1), r - l, (b - t) / 14, 0, rgb(M.colour('universal', v + 0.5), 1)); G.ctx.globalAlpha = 1;
    line([[l, Y(7)], [r, Y(7)]], 'rgba(255,255,255,.4)', 1.5, [6, 6]); text('neutral', r - 4, Y(7) - 11, 14, PALE, 'right');
    for (let v = 0; v <= o.xmax; v += o.step || 10) text(String(v), X(v), b + 15, 15, PALE);
    line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    (o.lines || []).forEach(s => { if (s.pts.length > 1) line(s.pts.map(p => [X(p[0]), Y(p[1])]), s.colour || '#fff', 3.5); const e = s.pts[s.pts.length - 1]; dot(X(e[0]), Y(e[1]), 6, s.colour || '#fff'); });
  }
  const curve = (ca, va, v, max) => { const pts = [], n = Math.max(1, Math.round(v * 10)); for (let i = 0; i <= n; i++) pts.push([v * i / n, M.mixPH(ca, va, 0.1, v * i / n)]); return pts; };
  function burette(x, top, used, dripping, clock, mouth) {
    const h = 210, y = top + h * used / 50; box(x - 11, y, 22, top + h - y, 2, 'rgba(120,170,255,.55)'); G.ctx.strokeStyle = 'rgba(190,225,245,.75)'; G.ctx.lineWidth = 3; G.ctx.strokeRect(x - 12, top, 24, h);
    for (let i = 0; i <= 10; i++) line([[x - 12, top + h * i / 10], [x - (i % 5 ? 4 : 0), top + h * i / 10]], '#dff', 1.5); box(x - 22, top + h + 3, 44, 9, 3, '#c8553d'); line([[x, top + h + 12], [x, top + h + 30]], 'rgba(190,225,245,.8)', 5);
    if (dripping) { const u = (clock * 2.2) % 1; dot(x, top + h + 34 + (mouth - top - h - 34) * u, 5, '#8fb8ff'); }
  }
  function meter(x, y, v) { box(x - 62, y - 26, 124, 52, 8, '#0b1a14'); D.digits(G, v.toFixed(1), x + 24, y - 15, 30, '#7dffb0'); text('pH', x + 45, y + 8, 16, '#7dffb0'); }
  function ions(x, y, w, h, hp, oh, wat, t) {
    box(x, y, w, h, 12, '#101f2e'); const all = [...Array(hp).fill('h'), ...Array(oh).fill('o'), ...Array(wat).fill('w')], cols = Math.ceil(Math.sqrt(all.length * (w - 30) / (h - 56))) || 1, rows = Math.ceil(all.length / cols) || 1, gx = (w - 30) / cols, gy = (h - 60) / rows, r = Math.min(gx, gy) * 0.42;
    text(`${hp} H⁺`, x + 18, y + 20, 18, ACID, 'left', 800); text(`${oh} OH⁻`, x + w / 2, y + 20, 18, BASE, 'center', 800); text(`${wat} new H₂O`, x + w - 18, y + 20, 18, WATER, 'right', 800);
    all.forEach((k, i) => { const px = x + 15 + gx * (i % cols + 0.5) + Math.sin(t * 1.3 + i) * 2, py = y + 42 + gy * (Math.floor(i / cols) + 0.5) + Math.cos(t * 1.1 + i * 2) * 2; if (k === 'w') water(px, py, r); else ion(px, py, r, k === 'h' ? 'H⁺' : 'OH⁻', k === 'h' ? ACID : BASE); });
  }

  // ---- Start here --------------------------------------------------------------------------
  const intro = [
    { t: 'Two kinds of liquid', p: '<p>Lemon juice is an <b>acid</b>. Soapy water is a <b>base</b>. They behave differently because of the tiny charged particles (<b>ions</b>) in them.</p><ul><li><b>Acids</b> have lots of hydrogen ions, <b>H⁺</b>.</li><li><b>Bases</b> have lots of hydroxide ions, <b>OH⁻</b>.</li></ul><p>Strong acids <b>and</b> strong bases can burn your skin.</p>',
      fig(g, t) { bench(); [[280, 'an acid', ACID, 'H⁺'], [720, 'a base', BASE, 'OH⁻']].forEach(([x, n, c, l]) => { D.flask(g, x, 540, 'rgba(180,210,230,.22)', 110); for (let i = 0; i < 10; i++) { const y = 448 + Math.floor(i / 4) * 34, k = i % 4; ion(x - 48 + k * 32 + (Math.floor(i / 4) - 1) * 4 + Math.sin(t + i) * 3, y + Math.cos(t * 1.2 + i) * 3, 13, l, c); } text(n, x, 320, 28, c, 'center', 800); }); text('Which ion is there more of?', 500, 100, 26, GOLD, 'center', 800); },
      ask: ['A liquid has far more H⁺ than OH⁻. What is it?', ['An acid', 'A base', 'Neutral'], 0, 'H⁺ makes it an acid.'] },
    { t: 'The pH scale', p: '<p>The <b>pH scale</b> puts them in order, from 0 to 14.</p><ul><li><b>Below 7</b>: acid</li><li><b>Exactly 7</b>: neutral, like pure water</li><li><b>Above 7</b>: base</li></ul><p>The further from 7, the stronger the effect. Be careful: a <b>low</b> number means <b>more</b> acidic.</p>',
      fig(g) { scale(50, 300, 900, 70, 'universal', [[2, 'lemon juice'], [5, 'coffee'], [7, 'pure water'], [10, 'soap'], [14, 'drain cleaner']]); text('← more acidic', 230, 440, 24, ACID, 'center', 800); text('neutral', 500, 440, 24, '#7ddc86', 'center', 800); text('more basic →', 770, 440, 24, BASE, 'center', 800); },
      ask: ['Which of these is the most acidic?', ['pH 2', 'pH 5', 'pH 10'], 0, 'The lowest number is the most acidic.'] },
    { t: 'Each step is times ten', p: '<p>One step on the scale is a big change. Each step down has <b>10 times</b> as much H⁺.</p><p>So lemon juice (pH 2) is not a little more acidic than coffee (pH 5). It is 10 × 10 × 10 = <b>1000 times</b> more acidic.</p>',
      fig(g) { [[5, 1], [4, 10], [3, 100], [2, 1000]].forEach(([p, k], i) => { const x = 60 + i * 230, s = 26 + i * 48; box(x + 95 - s / 2, 400 - s, s, s, 6, rgb(M.colour('universal', p), 1)); text('pH ' + p, x + 95, 430, 26); text(`${k} × the H⁺`, x + 95, 466, 20, GOLD, 'center', 700); if (i) text('× 10', x - 20, 520, 22, PALE, 'center', 800); }); } },
    { t: 'Indicators show the pH', p: '<p>You can’t see H⁺, and you must never taste a lab chemical. So we add an <b>indicator</b>: a dye that changes colour with pH.</p><ul><li><b>Litmus</b>: red in acid, blue in base. No numbers.</li><li><b>Universal indicator</b>: a different colour for each pH.</li><li><b>Red cabbage juice</b>: a natural one you can make at home.</li></ul>',
      fig(g) { [['litmus', 'Litmus'], ['universal', 'Universal indicator'], ['cabbage', 'Red cabbage juice']].forEach(([k, n], i) => { text(n, 60, 110 + i * 170, 24, '#fff', 'left', 800); scale(60, 135 + i * 170, 880, 56, k); }); },
      ask: ['Universal indicator turns green. What does that tell you?', ['It is an acid', 'It is neutral', 'It is a base'], 1, 'Green is pH 7.'] },
    { t: 'Acid meets base', p: '<p>Mix an acid with a base, and each H⁺ joins an OH⁻. Together they make <b>water</b>.</p><p>When every H⁺ has found an OH⁻, the mixture is <b>neutral</b>. This is called <b>neutralisation</b>.</p>',
      fig(g, t) { const u = D.clamp(((t % 7) - 1) / 2.5), e = u * u * (3 - 2 * u); for (let i = 0; i < 5; i++) { const y = 110 + i * 88; if (e < 0.98) { ion(200 + e * 270, y, 30, 'H⁺', ACID); ion(800 - e * 270, y, 30, 'OH⁻', BASE); } else water(500, y, 40); } text(e < 0.98 ? 'H⁺  +  OH⁻' : 'water', 500, 590, 30, GOLD, 'center', 800); },
      ask: ['There are 10 H⁺ and 7 OH⁻. What is left after they join up?', ['3 H⁺, so it is still acidic', '3 OH⁻, so it is basic', 'Nothing, it is neutral'], 0, 'Seven pairs make water and three H⁺ have no partner.'] },
    { t: 'What else is left?', p: '<p>The acid and the base each had another ion too. Those ions are left over, and together they make a <b>salt</b>.</p><p><b>acid + base → salt + water</b></p><p>Hydrochloric acid and sodium hydroxide leave Na⁺ and Cl⁻. That is sodium chloride: table salt. Other pairs make other salts.</p>',
      fig(g) { ion(150, 200, 40, 'H⁺', ACID); ion(260, 200, 44, 'Cl⁻', '#9fe08a'); text('+', 370, 200, 44); ion(480, 200, 44, 'Na⁺', '#d7a7ff'); ion(590, 200, 44, 'OH⁻', BASE); text('acid', 205, 280, 24, ACID); text('base', 535, 280, 24, BASE); D.arrow(g, 500, 310, 500, 375, GOLD, 6); water(330, 450, 48); text('+', 500, 450, 44); ion(630, 450, 44, 'Na⁺', '#d7a7ff'); ion(722, 450, 44, 'Cl⁻', '#9fe08a'); text('water', 330, 540, 24, WATER); text('salt', 676, 540, 24, GOLD); } },
  ];

  // ---- 1. Test it --------------------------------------------------------------------------
  const tt = { key: 'lemon', guess: null, ind: null, t: 0, zone: null, done: {} };
  const TINY = { litmus: 'Litmus', universal: 'Universal indicator', cabbage: 'Red cabbage juice' };
  const testMode = {
    draw(dt) {
      const s = M.SUBSTANCES.find(x => x.key === tt.key), k = tt.ind ? D.clamp((tt.t += dt) / 1.4) : 0, plain = [205, 220, 230], c = tt.ind ? M.colour(tt.ind, s.pH) : plain, mix = plain.map((v, i) => Math.round(v + (c[i] - v) * k));
      box(0, 400, 1000, 14, 0, '#22384b'); D.flask(G, 220, 398, rgb(mix, 0.35 + 0.55 * k), 84); text(s.name, 220, 176, 26, '#fff', 'center', 800);
      if (tt.ind && k < 0.5) dot(220, 200 + k * 260, 7, tt.ind === 'cabbage' ? '#7a3f9a' : tt.ind === 'litmus' ? '#8a4a9a' : '#5a9a45');
      if (tt.ind) { text(TINY[tt.ind] + ' chart', 420, 130, 22, GOLD, 'left', 800); scale(420, 156, 545, 76, tt.ind); if (G.on('labels')) text('Match the colour of the liquid to the chart', 692, 290, 19, PALE); } else text('Choose an indicator to see its chart', 692, 200, 22, PALE);
      const seen = M.SUBSTANCES.filter(x => tt.done[x.key]).sort((a, b) => a.pH - b.pH); text(seen.length ? 'What you have found so far' : 'Your results will appear here', 60, 446, 19, GOLD, 'left', 700); scale(50, 560, 900, 34, 'universal', seen.map((x, i) => [x.pH, x.name.replace(' in water', ''), i % 2 ? 1 : 0]));
    },
    side() {
      const s = M.SUBSTANCES.find(x => x.key === tt.key), n = Object.keys(tt.done).length, d = tt.done[tt.key];
      let h = `<h2>Acid, base or neutral?</h2>${chips('sub', tt.key, M.SUBSTANCES.map(x => [x.key, x.name + (tt.done[x.key] ? ' ✓' : '')]))}<h3>1. Predict: what is ${s.name.toLowerCase()}?</h3>${chips('guess', tt.guess, [['acid', 'Acid'], ['neutral', 'Neutral'], ['base', 'Base']], { off: !!tt.ind })}`;
      if (tt.guess) h += `<h3>2. Add an indicator</h3>${chips('ind', tt.ind, Object.entries(TINY))}`;
      if (tt.ind === 'litmus') h += fb('info', s.pH === 7 ? 'The litmus stays purple, so this is neutral.' : `Litmus only tells you acid (red) or base (blue). To find the pH, try universal indicator or cabbage juice.`);
      if (tt.ind && (tt.ind !== 'litmus' || d)) {
        h += `<h3>3. Use the chart: what is the pH?</h3>${chips('zone', tt.zone, M.ZONES.map(z => [z[0], z[1]]))}`;
        if (tt.zone) h += tt.zone === M.zoneOf(s.pH) ? fb('good', `The pH is about <b>${s.pH}</b>, so it is ${s.pH === 7 ? 'neutral' : M.kindOf(s.pH) === 'acid' ? 'an acid' : 'a base'}. ${tt.guess === M.kindOf(s.pH) ? 'Your prediction was right.' : 'Not what you predicted.'} ${s.note}`) : fb('bad', `Find the same colour on the chart, then read the number under it.${tt.ind === 'cabbage' ? ' Some cabbage colours are close together, so try universal indicator as well.' : ''}`);
      }
      const next = M.SUBSTANCES.find(x => !tt.done[x.key]);
      if (d && next) h += row(btn(`data-sub="${next.key}"`, `Next: ${next.name.toLowerCase()}`));
      if (n === M.SUBSTANCES.length) h += G.finished('all eight are on the scale', 'Look along the bottom of the picture. Foods tend to be acids, and cleaning products tend to be bases.') + row(btn('data-mode="drops"', 'Next: drop by drop'));
      return h;
    },
    click(d) {
      if (d.sub) Object.assign(tt, { key: d.sub, guess: null, ind: null, zone: null, t: 0 });
      if (d.guess && !tt.ind) tt.guess = d.guess;
      if (d.ind) { tt.ind = d.ind; tt.t = 0; if (!tt.done[tt.key]) tt.zone = null; }
      if (d.zone) { tt.zone = d.zone; if (d.zone === M.zoneOf(M.SUBSTANCES.find(x => x.key === tt.key).pH)) tt.done[tt.key] = true; }
      if (d.again) Object.assign(tt, { key: 'lemon', guess: null, ind: null, zone: null, done: {} });
    },
  };

  // ---- 2. Drop by drop ---------------------------------------------------------------------
  const dr = { round: 0, tries: 1, log: [], why: null };
  const drNew = r => Object.assign(dr, { round: r, need: r ? Math.round((11 + Math.random() * 17) * 10) / 10 : 20, v: 0, shown: 0 });
  drNew(0);
  const drPH = v => M.mixPH(0.1, dr.need, 0.1, v), hit = () => Math.abs(dr.v - dr.need) < 0.05;
  const dropMode = {
    draw(dt) {
      const gap = dr.v - dr.shown; dr.shown += Math.abs(gap) < 0.03 ? gap : gap * Math.min(1, dt * 3.5); const moving = Math.abs(dr.v - dr.shown) > 1e-9, pH = drPH(dr.shown), part = G.on('particles');
      bench(); burette(200, 60, dr.shown, moving, G.clock, 440); const m = D.flask(G, 200, 560, rgb(M.colour('universal', pH), 0.88), 60 + dr.shown * 0.8);
      if (moving) D.ellipse(G, 200, 560 - 60 - dr.shown * 0.8, 40, 5, 'rgba(255,255,255,.4)');
      if (G.on('labels')) { text('base in the burette', 228, 90, 18, BASE, 'left'); text('(sodium hydroxide)', 228, 112, 16, PALE, 'left'); text('acid + universal indicator', 200, 604, 18, ACID); }
      if (G.on('numbers')) { meter(350, 540, pH); text(`${dr.shown.toFixed(1)} mL added`, 350, 488, 18, GOLD); }
      graph({ x: 440, y: 56, w: 544, h: part ? 300 : 500, xmax: 40, lines: [{ pts: curve(0.1, dr.need, dr.shown) }] });
      if (part) { const f = dr.shown / dr.need, near = !hit() && Math.abs(f - 1) < 0.05, a = Math.min(20, Math.round(20 * f)); ions(440, 366, 544, 192, Math.max(near && f < 1 ? 1 : 0, 20 - a), f > 1 ? Math.max(1, Math.round(20 * (f - 1))) : 0, Math.min(a, near && f < 1 ? 19 : 20), G.clock); }
      text(dr.round ? 'Mystery acid' : 'Turn it green', 640, 30, 26, GOLD, 'center', 800);
    },
    side() {
      if (dr.round === 2) return `<h2>Drop by drop</h2><h3>For most of the time the pH hardly moved. Then a few drops made it jump. Why?</h3>${chips('why', dr.why, [['slow', 'The base takes time to start working'], ['few', 'At the end there are hardly any H⁺ left, so one drop uses them all up'], ['strong', 'The last drops from the burette are stronger']], { stack: true })}`
        + (dr.why === 'few' ? fb('good', 'Early on there are so many H⁺ that losing a few makes little difference. Near the end, one drop removes the last of them, and the next drop leaves extra OH⁻.') + G.finished('you have neutralised two acids', `The mystery acid needed ${dr.log[1]} mL of base and the first needed 20 mL. The one that needed more base had more H⁺ in the flask. This is how chemists measure how much acid is in something.`) + row(btn('data-mode="predict"', 'Next: predict and test')) : dr.why ? fb('bad', dr.why === 'slow' ? 'The reaction is almost instant. Turn on <b>Particles</b> in the last activity and look at how many H⁺ are left.' : 'All of the base in the burette is the same. Think about what is left in the flask.') : '');
      const pH = drPH(dr.v), done = hit(), over = dr.v > dr.need + 0.05, close = !done && !over && dr.need - dr.v <= 1.05;
      let h = `<p class="small muted">Flask ${dr.round + 1} of 2</p><h2>${dr.round ? 'A mystery acid' : 'Turn it green'}</h2><p>${dr.round ? 'This flask has a different amount of acid. How much base does it need? Use what you learnt about when to slow down.' : 'The flask has 20 mL of hydrochloric acid with universal indicator. It is <b>red</b>. Add base until it is exactly <b>neutral</b> (green, pH 7).'}</p>`;
      if (!done) h += `<h3>Add base</h3>${row(btn('data-add="5"', '+ 5 mL', false, over), btn('data-add="1"', '+ 1 mL', false, over), btn('data-add="0.1"', '+ 1 drop (0.1 mL)', false, over))}`;
      if (over) h += fb('bad', `Too far. At ${dr.v.toFixed(1)} mL the pH is ${pH.toFixed(1)}, so now there is extra base. You can’t take it back out. Rinse the flask and go again: you know the answer is less than ${dr.v.toFixed(1)} mL.`) + row(btn('data-rinse="1"', 'Rinse and try again'));
      else if (done) h += fb('good', `Green. It took <b>${dr.v.toFixed(1)} mL</b> of base${dr.tries > 1 ? `, on try ${dr.tries}` : ''}. Every H⁺ now has an OH⁻ partner.`) + row(btn('data-nextflask="1"', dr.round ? 'What happened?' : 'Try a mystery acid'));
      else if (close) h += fb('info', 'Look at the colour and the pH. You are very close, so go one drop at a time.');
      else if (dr.v) h += fb('info', `${dr.v.toFixed(1)} mL added. The pH is ${pH.toFixed(1)}. ${pH < 2 ? 'It has hardly changed.' : 'It is starting to climb.'}`);
      else h += '<p class="small muted">Turn on <b>Particles</b> under the picture to see the H⁺ and OH⁻.</p>';
      return h;
    },
    click(d) {
      if (d.add && !hit()) dr.v = Math.round((dr.v + +d.add) * 10) / 10;
      if (d.rinse) { dr.v = dr.shown = 0; dr.tries++; }
      if (d.nextflask) { dr.log[dr.round] = dr.v; dr.tries = 1; if (dr.round) dr.round = 2; else drNew(1); }
      if (d.why) dr.why = d.why;
      if (d.again) { dr.why = null; dr.log = []; dr.tries = 1; drNew(0); }
    },
  };

  // ---- 3. Predict and test -----------------------------------------------------------------
  const rounds = [
    { title: 'Half the base', intro: 'This flask holds 20 mL of acid at pH 1. You know that 20 mL of base makes it neutral, at pH 7. This time you will add only half: 10 mL.', ask: 'what will the pH be?', go: 'Add 10 mL', secs: 6,
      options: [['4', 'About 4, halfway to 7'], ['1.5', 'About 1.5, hardly changed'], ['7', '7, because it only needs a little']], right: '1.5',
      draw(g, s) { const v = s.p * 10, pH = M.mixPH(0.1, 20, 0.1, v); bench(); burette(200, 60, v, s.on, s.clock, 440); D.flask(g, 200, 560, rgb(M.colour('universal', pH)), 60 + v); if (G.on('numbers')) meter(350, 540, pH); graph({ x: 440, y: 60, w: 544, h: 300, xmax: 40, lines: [{ pts: curve(0.1, 20, v) }] }); ions(440, 372, 544, 186, 20 - Math.round(v), 0, Math.round(v), s.clock); },
      saw: 'The pH only went from 1.0 to about 1.5. The liquid is still red.',
      why: [['half', 'Half of the H⁺ are still there, which is a lot'], ['weak', 'The base was too weak to react', 'It did react. Count the new water molecules.'], ['none', 'No H⁺ reacted yet', 'Look at the particle box. How many H⁺ have gone?']], whyRight: 'half',
      because: 'Each pH step means 10 times less H⁺. Losing half is nowhere near ten times less, so the pH moves less than one step.' },
    { title: 'Just add water', intro: 'This acid is at pH 2. You will keep adding pure water: ten times as much, then a hundred times as much, and on and on.', ask: 'what will happen to the pH?', go: 'Keep adding water', secs: 9,
      options: [['pass', 'It will rise past 7 and become a base'], ['same', 'It will stay at 2'], ['near', 'It will rise towards 7 but never pass it']], right: 'near',
      draw(g, s) { const k = s.p * 7, pH = M.mixPH(0.01, 1, 0, 10 ** k - 1); bench(); D.flask(g, 200, 560, rgb(M.colour('universal', pH), 0.88 - s.p * 0.25), 60 + s.p * 55); if (s.on) { const u = (s.clock * 1.6) % 1; for (let i = 0; i < 3; i++) dot(200, 250 + ((u + i / 3) % 1) * 200, 6, '#bfe6ff'); } if (G.on('labels')) text('water', 200, 226, 20, '#bfe6ff'); if (G.on('numbers')) { meter(350, 540, pH); text(`${10 ** Math.floor(k + 0.001)} × diluted`.replace(/(\d)(?=(\d{3})+ )/g, '$1 '), 346, 488, 15, GOLD); }
        graph({ x: 440, y: 60, w: 544, h: 480, xmax: 7, step: 1, xname: 'number of times diluted by 10', lines: [{ pts: Array.from({ length: Math.round(k * 10) + 1 }, (_, i) => [i / 10, M.mixPH(0.01, 1, 0, 10 ** (i / 10) - 1)]) }] }); },
      saw: 'The pH went up one step for each × 10 of water. Then it levelled off at about 7.',
      why: [['oh', 'Water has lots of OH⁻ to use up the H⁺', 'Pure water is neutral. It has no extra OH⁻ to give.'], ['spread', 'Water spreads the H⁺ out but doesn’t remove them'], ['base', 'Water is a weak base', 'Pure water is pH 7: neutral.']], whyRight: 'spread',
      because: 'This is <b>diluting</b>, not neutralising. The H⁺ are still there, just very spread out. In the end the mixture is almost pure water, so it gets close to 7. Only a base can use up the H⁺.' },
    { title: 'Twice as concentrated', intro: 'Both flasks hold 20 mL of acid. The one on the right is <b>twice as concentrated</b>, so it has twice as many H⁺. The left one needs 20 mL of base.', ask: 'how much base will the right one need?', go: 'Neutralise both', secs: 8,
      options: [['20', '20 mL, because the volume is the same'], ['40', '40 mL'], ['10', '10 mL, because it reacts faster']], right: '40',
      draw(g, s) { bench(); const v = s.p * 40; [[260, 0.1, 20, '20 mL acid'], [740, 0.2, 40, '20 mL acid, twice as concentrated']].forEach(([x, c, need, n]) => { const u = Math.min(v, need), pH = M.mixPH(c, 20, 0.1, u); burette(x, 66, u, s.on && u < need, s.clock, 440); D.flask(g, x, 560, rgb(M.colour('universal', pH)), 60 + u * 0.8); if (G.on('labels')) text(n, x, 604, 19, PALE); if (G.on('numbers')) { meter(x + 160, 520, pH); text(`${u.toFixed(0)} mL of base`, x + 160, 470, 19, GOLD); } }); },
      saw: 'The first turned green at 20 mL. The other needed 40 mL.',
      why: [['num', 'It has twice as many H⁺, and each one needs its own OH⁻'], ['vol', 'It had a bigger volume of acid', 'Check the labels. Both had 20 mL.'], ['slow', 'It just reacts more slowly', 'The base reacted as soon as it went in. It needed more of it.']], whyRight: 'num',
      because: 'Neutralising is a counting job: one OH⁻ for every H⁺. Twice the H⁺ needs twice the OH⁻.' },
    { title: 'Watch the thermometer', intro: 'Now 50 mL of stronger acid and 50 mL of stronger base are mixed in a foam cup. (Both are 1 mol/L.) Each starts at 20 °C.', ask: 'what will the temperature do?', go: 'Mix them', secs: 6,
      options: [['up', 'Go up'], ['down', 'Go down'], ['same', 'Stay at 20 °C']], right: 'up',
      draw(g, s) { bench(); const T = 20 + 6.8 * D.clamp((s.p - 0.2) * 2.2), f = 0.5 + 0.5 * D.clamp(s.p * 5); D.shape(g, [[300, 290], [560, 290], [525, 562], [335, 562]], '#e9eef2', '#b7c4ce', 3); const top = 540 - 190 * f; D.shape(g, [[338 - (540 - top) * 0.125, top], [522 + (540 - top) * 0.125, top], [520, 545], [340, 545]], 'rgba(150,200,235,.8)'); if (T > 20.2) D.glow(g, 430, 440, 200, '#ff8a3c', (T - 20) / 6.8 * 0.22);
        const x = 480; box(x - 7, 150, 14, 330, 7, 'rgba(235,245,250,.9)'); dot(x, 484, 15, '#e0433a'); const y = 470 - (T - 10) / 25 * 290; box(x - 3, y, 6, 480 - y, 3, '#e0433a'); if (G.on('labels')) { text('foam cup', 430, 604, 20, PALE); for (let k = 10; k <= 35; k += 5) { const yy = 470 - (k - 10) / 25 * 290; line([[x + 8, yy], [x + 16, yy]], '#dff', 2); text(`${k}`, x + 32, yy, 15, PALE); } } if (G.on('numbers')) text(`${T.toFixed(1)} °C`, 760, 320, 46, '#fff', 'center', 800); },
      saw: 'The temperature rose from 20 °C to about 27 °C.',
      why: [['rub', 'The liquids rubbed together', 'Mixing two cups of plain water doesn’t warm them up like this.'], ['bond', 'Energy was given out as H⁺ and OH⁻ joined'], ['room', 'The room warmed it up', 'The room is also at 20 °C.']], whyRight: 'bond',
      because: 'Neutralisation gives out heat, so it is an <b>exothermic</b> reaction. With very strong solutions it can boil and spit. That is why you never use a strong base to clean up a strong acid.' },
    { title: 'What is left?', intro: 'Hydrochloric acid and sodium hydroxide have been mixed until they are exactly neutral. Now the clear liquid is heated gently until all the water is gone.', ask: 'what will be in the dish?', go: 'Heat it', secs: 8,
      options: [['none', 'Nothing. They cancelled each other out'], ['salt', 'White crystals'], ['acid', 'A little acid']], right: 'salt',
      draw(g, s) { bench(); const p = s.p, y = 470; line([[330, 566], [380, y + 6]], '#7f909c', 7); line([[670, 566], [620, y + 6]], '#7f909c', 7); line([[340, y + 6], [660, y + 6]], '#7f909c', 7); if (s.on) D.flame(g, 500, 566, 80, s.clock); D.shape(g, [[330, y - 80], [670, y - 80], [610, y], [390, y]], '#eef2f5', '#9fb0bc', 3); const lv = 56 * (1 - p); if (p < 0.98) D.shape(g, [[390 - lv * 0.7, y - 8 - lv], [610 + lv * 0.7, y - 8 - lv], [604, y - 8], [396, y - 8]], 'rgba(120,185,225,.75)'); for (let i = 0; i < 90 * D.clamp((p - 0.4) * 1.8); i++) { const cx = 400 + D.rand(i) * 200, cy = y - 10 - D.rand(i + 200) * 16 * (1 - Math.abs(cx - 500) / 120); box(cx, cy, 8, 8, 1, i % 2 ? '#fff' : '#d9e6ee'); } if (s.on) D.puffs(g, [500, y - 90], [500, 180], s.clock, '#dfeaf2', 1); if (G.on('labels')) { if (s.on) text('water vapour', 610, 230, 20, PALE, 'left'); text(s.over ? 'sodium chloride' : 'neutral mixture', 500, y + 40, 22, GOLD, 'center', 800); } },
      saw: 'White crystals were left behind: sodium chloride, or table salt.',
      why: [['new', 'The Na⁺ and Cl⁻ ions were in the water the whole time'], ['dish', 'They came off the dish', 'The dish was clean, and it doesn’t dissolve.'], ['dirt', 'The water was dirty', 'Pure water leaves nothing. Think about the other ion in the acid and in the base.']], whyRight: 'new',
      because: 'Only H⁺ and OH⁻ joined to make water. The other ions floated around until the water left. <b>acid + base → salt + water</b>. (Never taste it: lab chemicals may be contaminated.)' },
  ];

  // ---- 4. Name the salt --------------------------------------------------------------------
  const METALS = Object.values(M.BASES).map(b => b.metal), ENDS = Object.values(M.ACIDS).map(a => a.salt);
  const sa = { i: 0, m: null, e: null, t: 0, first: 0, wrong: false, done: false, order: G.shuffle(M.SALTS) };
  const cap1 = t => t[0].toUpperCase() + t.slice(1);
  function saltPicture(q, t, ok, title) {
    const a = M.ACIDS[q.acid], b = M.BASES[q.base], u = M.units(q), e = ok ? D.clamp(t / 2) : 0, k = e * e * (3 - 2 * e), R = 26;
    text(title || `${a.name} + ${b.name}`, 500, 76, 24, '#fff', 'center', 800);
    const H = [], O = [], A = [], B = []; const gap = 460 / Math.max(u.acids, u.bases, 1);
    for (let i = 0; i < u.acids; i++) { const y = 340 + (i - (u.acids - 1) / 2) * gap; A.push([330, y]); for (let j = 0; j < a.q; j++) H.push([130, y + (j - (a.q - 1) / 2) * 70]); }
    for (let i = 0; i < u.bases; i++) { const y = 340 + (i - (u.bases - 1) / 2) * gap; B.push([670, y]); for (let j = 0; j < b.q; j++) O.push([870, y + (j - (b.q - 1) / 2) * 70]); }
    H.forEach((h, i) => { const wx = 190, wy = 200 + (i + 0.5) * 280 / H.length, x1 = h[0] + (wx - h[0]) * k, y1 = h[1] + (wy - h[1]) * k, x2 = O[i][0] + (wx - O[i][0]) * k, y2 = O[i][1] + (wy - O[i][1]) * k; if (k > 0.97) water(wx, wy, 34); else { ion(x1, y1, R, 'H⁺', ACID); ion(x2, y2, R, 'OH⁻', BASE); } });
    A.forEach((p, i) => ion(p[0] + (735 - p[0]) * k, p[1] + (340 + (i - (A.length - 1) / 2) * 92 - p[1]) * k, 38, a.ion, '#9fe08a')); B.forEach((p, i) => ion(p[0] + (650 - p[0]) * k, p[1] + (340 + (i - (B.length - 1) / 2) * 92 - p[1]) * k, 38, b.ion, '#d7a7ff'));
    if (k > 0.97) { text('water', 190, 530, 26, WATER, 'center', 800); text(`${b.metal} ${a.salt}`, 692, 530, 26, GOLD, 'center', 800); } else if (!ok && G.on('labels')) { text('from the acid', 230, 610, 21, ACID); text('from the base', 770, 610, 21, BASE); }
  }
  const saltMode = {
    draw(dt) { const q = sa.order[sa.i], ok = saOk(); if (ok) sa.t += dt; text('Name the salt', 500, 30, 26, GOLD, 'center', 800); saltPicture(q, sa.t, ok); },
    side() {
      if (sa.done) return '<h2>Name the salt</h2>' + G.finished('five salts named', `You got ${sa.first} of 5 right first time. The metal comes from the base and the ending comes from the acid.`) + row(btn('data-mode="fix"', 'Next: fix the problem'));
      const q = sa.order[sa.i], a = M.ACIDS[q.acid], b = M.BASES[q.base], ok = saOk();
      let h = `<p class="small muted">Question ${sa.i + 1} of 5</p><h2>${cap1(a.name)} + ${b.name}</h2><p>H⁺ and OH⁻ will join to make water. <b>What salt do the other ions make?</b></p><h3>First word: the metal</h3>${chips('m', sa.m, METALS.map(x => [x, cap1(x)]), { off: ok })}<h3>Second word: from the acid</h3>${chips('e', sa.e, ENDS.map(x => [x, x]), { off: ok })}`;
      if (sa.m && sa.e) h += ok ? fb('good', `<b>${cap1(b.metal)} ${a.salt}</b>, and water.<br>${a.name} + ${b.name} → ${b.metal} ${a.salt} + water<br><span class="small">${q.eq}</span>`) + row(btn('data-nextsalt="1"', sa.i < 4 ? 'Next' : 'Finish'))
        : fb('bad', sa.m !== b.metal ? 'Check the first word. The metal is in the name of the <b>base</b>.' : `Check the second word. ${{ chloride: 'Hydro<b>chlor</b>ic', sulfate: '<b>Sulf</b>uric', nitrate: '<b>Nitr</b>ic' }[a.salt]} acid gives its name to the salt.`);
      return h;
    },
    click(d) {
      if (d.m) sa.m = d.m;
      if (d.e) sa.e = d.e;
      if ((d.m || d.e) && sa.m && sa.e) { if (saOk()) { sa.t = 0; if (!sa.wrong) sa.first++; } else sa.wrong = true; }
      if (d.nextsalt) { if (sa.i < 4) Object.assign(sa, { i: sa.i + 1, m: null, e: null, t: 0, wrong: false }); else sa.done = true; }
      if (d.again) Object.assign(sa, { i: 0, m: null, e: null, t: 0, first: 0, wrong: false, done: false, order: G.shuffle(M.SALTS) });
    },
  };
  function saOk() { const q = sa.order[sa.i]; return sa.m === M.BASES[q.base].metal && sa.e === M.ACIDS[q.acid].salt; }
  const EX = { acid: 'H₂SO₄', base: 'KOH' };
  const saltHelp = [
    { t: 'The question', p: '<p><b>What salt is made when sulfuric acid reacts with potassium hydroxide?</b></p><p>It is an acid and a base, so the products are a salt and water.</p>', fig(g) { saltPicture(EX, 0, false); } },
    { t: 'First word: the metal', p: '<p>The first word comes from the <b>base</b>. Potassium hydroxide has potassium in it.</p><p><b>potassium …</b></p>', fig(g) { saltPicture(EX, 0, false); }, ask: ['Where do you find the metal?', ['In the acid', 'In the base', 'In the water'], 1, 'Bases like this are a metal joined to hydroxide.'] },
    { t: 'Second word: from the acid', p: '<table class="t"><tr><th>Acid</th><th>Ending</th></tr><tr><td>hydro<b>chlor</b>ic</td><td><b>chlor</b>ide</td></tr><tr><td><b>sulf</b>uric</td><td><b>sulf</b>ate</td></tr><tr><td><b>nitr</b>ic</td><td><b>nitr</b>ate</td></tr></table><p>Sulfuric acid makes a sulfate, so the salt is <b>potassium sulfate</b>.</p>', fig(g, t) { saltPicture(EX, t, true); } },
  ];

  // ---- 5. Fix the problem ------------------------------------------------------------------
  const fix = (from, target, what, ends) => (g, s) => {
    const to = s.pick ? ends[s.pick] : from, k = s.pick ? D.clamp(s.t / 2) : 0, now = from + (to - from) * k, c = 60; text(what, 500, 110, 26, '#fff', 'center', 700);
    scale(50, 330, 900, 70, 'universal'); G.ctx.strokeStyle = '#fff'; G.ctx.lineWidth = 4; G.ctx.strokeRect(50 + target[0] * c + c / 2, 324, (target[1] - target[0]) * c, 82); text('goal', 50 + (target[0] + target[1]) / 2 * c + c / 2, 450, 22, '#fff', 'center', 800);
    const x = 50 + now * c + c / 2; D.arrow(g, x, 220, x, 318, GOLD, 9); text(`pH ${now.toFixed(1)}`, x, 194, 26, GOLD, 'center', 800); if (s.pick) text(s.pick, 500, 540, 24, s.ok ? '#7dffb0' : '#ff9b8f', 'center', 700);
  };
  const problems = [
    { title: 'Acid on the bench', story: 'Someone has knocked over a beaker of dilute hydrochloric acid. The teacher has cleared the area. What should go on the spill before it is wiped up?', ask: 'Choose what to add',
      options: [['Bicarb soda', 'Bicarb is a <b>weak</b> base. It uses up the acid, and a little extra does no harm. The fizzing even tells you when the acid is all gone.', true], ['Strong sodium hydroxide', 'It would neutralise the acid, but it gives out heat, and any extra is just as dangerous as the acid was.'], ['Vinegar', 'Vinegar is another acid, so there would be even more H⁺ to deal with.']], draw: fix(1, [6, 8.4], 'Hydrochloric acid spill', { 'Bicarb soda': 7.8, 'Strong sodium hydroxide': 13, Vinegar: 1.2 }) },
    { title: 'Indigestion', story: 'Stomach acid is meant to be about pH 2. Sometimes there is too much of it and it burns. The goal is to calm it down a little, not to get rid of it.', ask: 'What would help?',
      options: [['An antacid tablet', 'It contains a weak base such as magnesium hydroxide or calcium carbonate. It uses up some of the extra acid.', true], ['Lemon juice', 'Lemon juice is an acid too, at about pH 2. It adds more.'], ['A sip of water', 'It spreads the acid out a little but doesn’t use any up, so the pH hardly moves.']], draw: fix(1.2, [2, 3.5], 'Too much stomach acid', { 'An antacid tablet': 2.8, 'Lemon juice': 1.2, 'A sip of water': 1.3 }) },
    { title: 'Sour soil', story: 'A farmer’s soil is at pH 4.5. The canola crop grows best at about pH 6 to 6.5.', ask: 'What should the farmer spread?',
      options: [['Crushed limestone', 'Limestone is calcium carbonate, a base. It dissolves slowly and raises the pH over months, so it is hard to go too far.', true], ['Table salt', 'Sodium chloride is neutral. It uses up no acid, and salty soil kills crops.'], ['More nitrogen fertiliser', 'Many nitrogen fertilisers slowly make soil more acidic. That is often how the problem started.']], draw: fix(4.5, [6, 6.5], 'Paddock soil', { 'Crushed limestone': 6.2, 'Table salt': 4.5, 'More nitrogen fertiliser': 4.1 }) },
    { title: 'Stinging pool', story: 'This one is the other way round. A swimming pool should be at about pH 7.4, but a test shows 8.6. The water stings, and the chlorine isn’t working well.', ask: 'What should the pool shop suggest?',
      options: [['Bicarb soda', 'Bicarb is a base, so it won’t bring the pH down. This water needs something with H⁺ in it.'], ['A small, measured dose of pool acid', 'Acid neutralises the extra base. The dose is worked out first, because too much would make the pool acidic.', true], ['Fresh water only', 'You would have to replace nearly all of the water to move it this far.']], draw: fix(8.6, [7.2, 7.6], 'Swimming pool', { 'Bicarb soda': 8.5, 'A small, measured dose of pool acid': 7.4, 'Fresh water only': 8.4 }) },
  ];

  const { tab, withHelp } = window.Lesson;
  G.start({ modes: {
    start: tab(intro, ['Test some liquids', 'data-mode="test"']), test: testMode, drops: dropMode,
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested five ideas about acids', 'It all comes back to counting: each H⁺ needs one OH⁻.'], next: ['Next: name the salt', 'salt'] }),
    salt: withHelp(saltMode, saltHelp),
    fix: P.cases({ title: 'Fix the problem', word: 'Problem', list: problems, done: ['four problems fixed', 'Pick something from the other side of pH 7, choose a weak one if you can, and don’t add too much.'] }),
  } });
})();
