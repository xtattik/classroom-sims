// Distillation Lab: the page.
(function () {
  'use strict';
  const M = window.DistilModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', GLASS = '#bfe2f2';
  const WATER = '#6fc3ff', ETH = '#d9a6ff', SALT = '#ffffff';
  const head = (t, x) => text(t, x || 500, 30, 22, GOLD, 'center', 800);
  const f = (v, d) => v.toFixed(d === undefined ? 1 : d);
  const pct = v => `${Math.round(100 * v)}%`;
  const label = (t, x, y, align) => { if (G.on('labels')) text(t, x, y, 16, DIM, align || 'center', 700); };

  // ---- the glassware ---------------------------------------------------------------------------------
  // o: { x, column (height in px), packed, heating, x_eth (in the flask), y (in the vapour), salt, level (0..1 left in flask), T, got (0..1 in receiver), gotColour, receiver, clock, dim }
  function colourFor(eth) { const a = [111, 195, 255], b = [217, 166, 255]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * eth)).join(',')})`; }
  function apparatus(o) {
    const c = G.ctx, x = o.x || 190, fy = 500, r = 88, col = o.column || 0, neckTop = fy - r - 70 - col, armY = neckTop + 34;
    const glass = () => { c.strokeStyle = GLASS; c.lineWidth = 3; };
    // flask and its liquid
    const level = fy + r - 2 * r * (0.15 + 0.55 * (o.level === undefined ? 1 : o.level));
    c.save(); c.beginPath(); c.arc(x, fy, r - 2, 0, 7); c.clip(); c.globalAlpha = 0.75; box(x - r, level, 2 * r, fy + r - level, 0, colourFor(o.x_eth || 0)); c.globalAlpha = 1; c.restore();
    if (o.salt) for (let i = 0; i < 26; i++) box(x - 52 + ((i * 0.7548777) % 1) * 104, level + 10 + ((i * 0.5698403) % 1) * Math.max(8, fy + r - 30 - level), 6, 6, 1, SALT);
    glass(); c.beginPath(); c.arc(x, fy, r, -Math.PI / 2 + 0.27, 1.5 * Math.PI - 0.27); c.stroke();
    // neck (and column)
    line([[x - 23, fy - r + 4], [x - 23, neckTop]], GLASS, 3); line([[x + 23, fy - r + 4], [x + 23, armY - 12]], GLASS, 3); line([[x + 23, armY + 12], [x + 23, fy - r + 4]], GLASS, 3);
    line([[x + 23, neckTop], [x + 23, armY - 12]], GLASS, 3); box(x - 27, neckTop - 14, 54, 16, 4, '#8a6a52');
    if (col) for (let i = 0; i < Math.floor((col - 10) / 13); i++) { const yy = fy - r - 14 - i * 13; dot(x - 9 + (i % 2) * 7, yy, 7, 'rgba(200,235,255,.28)'); dot(x + 11 - (i % 2) * 5, yy - 5, 6, 'rgba(200,235,255,.22)'); }
    // thermometer: bulb level with the side arm
    line([[x, neckTop - 52], [x, armY]], '#dfeaf3', 8); line([[x, armY], [x, armY - Math.max(6, Math.min(80, (o.T - 20) * 0.9))]], '#ff6f61', 4); dot(x, armY, 9, '#ff6f61');
    box(x - 150, neckTop - 40, 118, 42, 9, '#16283a'); text(`${f(o.T)} °C`, x - 91, neckTop - 18, 22, GOLD, 'center', 800);
    // condenser: a tube sloping down inside a jacket of cold water
    const x0 = x + 23, y0 = armY, x1 = x0 + 300, y1 = y0 + 150, pt = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    line([pt(0.14), pt(0.9)], 'rgba(80,150,220,.45)', 50);
    line([[x0, y0 - 12], [x1, y1 - 12]], GLASS, 3); line([[x0, y0 + 12], [x1, y1 + 12]], GLASS, 3);
    const [ix, iy] = pt(0.82), [ox, oy] = pt(0.22);
    line([[ix, iy + 24], [ix, iy + 56]], '#5d92c8', 8); line([[ox, oy - 24], [ox, oy - 50]], '#5d92c8', 8);
    label('cold water in', ix - 12, iy + 66, 'right'); label('water out', ox + 12, oy - 46, 'left'); label('condenser', (x0 + x1) / 2 + 40, (y0 + y1) / 2 - 46, 'left');
    // receiver
    const bx = x1 + 22, by = 470;
    line([[x1, y1], [bx, y1 + 16], [bx, y1 + 40]], GLASS, 3);
    if (o.got) { const h = 126 * Math.min(1, o.got); c.globalAlpha = 0.8; box(bx - 56, by + 130 - h, 112, h, 6, o.gotColour || WATER); c.globalAlpha = 1; }
    line([[bx - 58, by], [bx - 58, by + 130], [bx + 58, by + 130], [bx + 58, by]], GLASS, 3);
    text(o.receiver || 'receiver', bx, by + 152, 17, WHITE, 'center', 800);
    // heater
    box(x - 80, fy + r + 6, 160, 26, 8, o.heating ? '#c4553f' : '#3a4d61'); text(o.heating ? 'heating' : 'heater off', x, fy + r + 19, 14, '#fff', 'center', 800);
    label('flask', x - r - 30, fy + 30); if (col) label('column', x - 34, fy - r - col / 2, 'right'); label('thermometer', x + 14, neckTop - 46, 'left');
    // vapour particles going up and across, drops falling
    if (o.heating && G.on('particles')) {
      for (let i = 0; i < 34; i++) {
        const u = ((o.clock || 0) * 0.14 + i * 0.6180339) % 1, up = fy - r + 30 - armY, along = Math.hypot(x1 - x0, y1 - y0), d = u * (up + along);
        // below the side arm the vapour matches the flask; higher up it is richer in ethanol
        const rich = d < up ? (o.x_eth || 0) + ((o.y || 0) - (o.x_eth || 0)) * Math.min(1, d / Math.max(1, up)) : (o.y || 0);
        const colour = ((i * 0.7548777) % 1) < rich ? ETH : WATER;
        if (d < up) dot(x - 13 + ((i * 0.3819661) % 1) * 26, fy - r + 30 - d, 4.5, colour);
        else { const t = (d - up) / along, [px, py] = pt(t); if (t < 0.55) dot(px, py, 4.5 - 2 * t, colour); else dot(px, py + 7, 3.5 + 3 * (t - 0.55), colour); }
      }
      const k = ((o.clock || 0) * 1.1) % 1; dot(bx, y1 + 40 + k * Math.max(10, by + 120 - y1 - 40 - 126 * Math.min(1, o.got || 0)), 5, o.gotColour || WATER);
    }
  }

  // ---- 0. walkthrough --------------------------------------------------------------------------------
  const demo = (title, o) => (g, t) => { head(title); apparatus(Object.assign({ x: 250, heating: true, clock: t, T: 100, got: Math.min(1, t / 14) }, o)); };
  const intro = [
    { t: 'Mixed, not joined', p: '<p>In a <b>mixture</b> each part keeps its own properties, including its <b>boiling point</b>.</p><p>So heat can pull them apart: no chemical reaction needed.</p>',
      fig: () => { head('each part keeps its own boiling point'); [['water', '100 °C', WATER], ['ethanol', '78 °C', ETH], ['table salt', '1465 °C', SALT]].forEach(([n, t, colour], i) => { const y = 130 + i * 130; box(180, y, 640, 100, 16, '#24384c'); dot(240, y + 50, 22, colour); text(n, 300, y + 50, 28, WHITE, 'left', 800); text(`boils at ${t}`, 780, y + 50, 28, GOLD, 'right', 800); }); },
      ask: ['Salt water is heated to 100 °C. What leaves the flask as a gas?', ['salt', 'water', 'both equally'], 1, 'Salt would need more than 1400 °C.'] },
    { t: 'Boil, cool, catch', p: '<p><b>Distillation</b>: liquid boils in the <b>flask</b>, vapour passes the <b>thermometer</b>, the <b>condenser</b> cools it back to liquid and the <b>receiver</b> catches the <b>distillate</b>.</p><p>Like the drops on a cold bathroom mirror after a hot shower.</p>',
      fig: demo('distilling salt water', { salt: true }),
      ask: ['What does the condenser do?', ['heats the vapour', 'turns vapour back into liquid', 'filters out the salt'], 1, 'Cold water in the jacket takes the heat away.'] },
    { t: 'Two liquids are harder', p: '<p>Ethanol boils at 78 °C and water at 100 °C. But water <b>also evaporates</b> below 100 °C, so the vapour carries <b>both</b>.</p><p>The vapour is <b>richer</b> in ethanol, but not pure.</p>',
      fig: demo('ethanol and water', { x_eth: 0.2, y: 0.5, T: 83.4, gotColour: colourFor(0.5) }),
      ask: ['From a 20% ethanol mixture, the first distillate is about…', ['100% ethanol', '50% ethanol', '20% ethanol'], 1, 'Better than before, but still half water.'] },
    { t: 'The fractionating column', p: '<p>A column packed with glass beads lets vapour <b>condense and boil again, over and over</b> on the way up. Each time it gets richer in the liquid with the lower boiling point.</p>',
      fig: demo('many distillations in one', { x_eth: 0.2, y: 0.88, T: 78.2, column: 170, gotColour: colourFor(0.88) }),
      ask: ['Where in the column is it coolest?', ['at the bottom', 'at the top', 'it is the same everywhere'], 1, 'So only the lowest-boiling substance stays a vapour all the way to the top.'] },
    { t: 'How much of each?', p: '<p>After separating, weigh each part:</p><p><b>% by mass = mass of part ÷ mass of mixture × 100</b></p>',
      fig: () => { head('percentage composition by mass'); box(150, 200, 700, 110, 16, '#24384c'); box(150, 200, 490, 110, 16, '#c9a86a'); text('sand 7.0 g = 70%', 395, 255, 28, '#10202c', 'center', 800); text('salt 3.0 g = 30%', 745, 255, 22, WHITE, 'center', 800); text('10.0 g of mixture', 500, 370, 28, WHITE, 'center', 800); },
      ask: ['A 20 g mixture holds 5 g of salt. What percentage is salt?', ['5%', '20%', '25%'], 2, '5 ÷ 20 × 100.'] },
  ];
  const start = Les.tab(intro, ['Heat a flask', 'data-mode="simple"']);

  // ---- 1. simple distillation -------------------------------------------------------------------------
  const S = { mix: 'salt', i: 0, run: false, ask: '', seen: {} };
  const simpleRows = M.run(0.2, 1);
  const sNow = () => {
    const i = Math.floor(S.i);
    if (S.mix === 'salt') return { T: 100 + 0.05 * i, x_eth: 0, y: 0, got: i / 80, share: 0 };
    const r = simpleRows[i];
    return { T: r.T, x_eth: r.x, y: r.y, got: i / 80, share: M.average(simpleRows, 0, i) };
  };
  const sGoals = B.goals([
    ['salt', 'Distil <b>salt water</b> until the receiver is half full.', () => S.seen.salt, 'Only water came over. The salt stayed in the flask, so the thermometer sat at about 100 °C.'],
    ['eth', 'Distil <b>ethanol and water</b> until the thermometer passes 95 °C.', () => S.seen.eth, 'The temperature kept climbing as the ethanol ran out. That is the sign of a mixture of two liquids.'],
    ['q', 'Say what the ethanol run caught.', () => S.ask === 'richer', 'A mixture with more ethanol than you started with, but still plenty of water.'],
  ], {});
  const simple = {
    draw(dt) {
      if (S.run) {
        S.i = Math.min(80, S.i + dt * 5); const n = sNow();
        if (S.mix === 'salt' && S.i >= 40 && !S.seen.salt) { S.seen.salt = true; sGoals.check(); G.render(); }
        if (S.mix === 'eth' && n.T >= 95 && !S.seen.eth) { S.seen.eth = true; sGoals.check(); G.render(); }
        if (S.i >= 80) { S.run = false; G.render(); }
      }
      const n = sNow();
      head(S.mix === 'salt' ? 'salt water' : 'ethanol and water (20% ethanol)', 300);
      apparatus({ x: 185, heating: S.run, x_eth: n.x_eth, y: n.y, salt: S.mix === 'salt', level: 1 - S.i / 100, T: S.i ? n.T : 20, got: n.got, gotColour: colourFor(n.share), clock: G.clock });
      const pts = []; for (let i = 1; i <= Math.floor(S.i); i++) pts.push([i, S.mix === 'salt' ? 100 + 0.05 * i : simpleRows[i].T]);
      B.graph({ x: 640, y: 60, w: 340, h: 270, title: 'temperature (°C)', xmin: 0, xmax: 80, ymin: 75, ymax: 110, xlabel: 'amount collected', series: [{ pts, colour: GOLD }] });
      box(640, 345, 340, 72, 12, '#16283a'); text('in the receiver', 656, 366, 15, DIM, 'left', 700);
      text(S.i < 1 ? 'nothing yet' : S.mix === 'salt' ? 'pure water' : `${pct(n.share)} ethanol, ${pct(1 - n.share)} water`, 656, 394, 21, WHITE, 'left', 800);
    },
    side() {
      let h = `<h2>Simple distillation</h2><h3>Mixture in the flask</h3>${chips('mix', S.mix, [['salt', 'salt water'], ['eth', 'ethanol and water']])}
        ${row(btn('data-heat="1"', S.run ? 'Pause heating' : S.i >= 80 ? 'Finished' : 'Heat the flask', false, S.i >= 80), btn('data-reset="1"', 'Refill', true, !S.i))}
        <p class="small muted"><span style="color:#2b7bb9">●</span> water <span style="color:#8d4bc4">●</span> ethanol</p>`;
      if (S.seen.eth) h += `<h3>What did the ethanol run catch?</h3>${chips('ask', S.ask, [['pure', 'pure ethanol'], ['richer', 'a mixture richer in ethanol'], ['water', 'pure water']], { stack: true })}${S.ask && S.ask !== 'richer' ? fb('bad', 'Look at the label on the receiver.') : ''}`;
      h += sGoals.html('you can run a simple distillation', 'It works well when only one part boils. For two liquids you need something better.');
      if (S.seen.salt && S.seen.eth && S.ask === 'richer') h += row(btn('data-mode="column"', 'Add a column'));
      return h;
    },
    click(d) {
      if (d.mix && d.mix !== S.mix) { S.mix = d.mix; S.i = 0; S.run = false; }
      if (d.heat && S.i < 80) S.run = !S.run;
      if (d.reset) { S.i = 0; S.run = false; }
      if (d.ask) S.ask = d.ask;
      if (d.again) { Object.assign(S, { i: 0, run: false, ask: '', seen: {} }); sGoals.reset(); }
      sGoals.check();
    },
  };

  // ---- 2. the fractionating column ---------------------------------------------------------------------
  const RUNS = { none: simpleRows, short: M.run(0.2, M.COLUMNS.short.stages), tall: M.run(0.2, M.COLUMNS.tall.stages) };
  const HEIGHT = { none: 0, short: 90, tall: 190 }, END = 60;
  const empty = () => ({ A: { n: 0, e: 0 }, B: { n: 0, e: 0 }, C: { n: 0, e: 0 } });
  const C = { col: 'tall', i: 0, done: 0, run: false, rec: 'A', got: empty(), results: {}, when: '' };
  const share = r => (r.n ? r.e / r.n : 0);
  const cReset = () => Object.assign(C, { i: 0, done: 0, run: false, rec: 'A', got: empty() });
  const good = r => r && r.A.n >= 12 && share(r.A) >= 0.8 && r.C.n >= 10 && share(r.C) <= 0.05;
  const cGoals = B.goals([
    ['each', 'Finish a run with <b>no column</b>, the <b>short</b> column and the <b>tall</b> column.', () => ['none', 'short', 'tall'].every(k => C.results[k]), 'The taller the column, the purer the first receiver and the sharper the jump on the thermometer.'],
    ['sep', 'Get receiver <b>A at least 80% ethanol</b> and receiver <b>C under 5%</b> (at least 10 portions in each).', () => Object.values(C.results).some(good), 'You switched receivers at the right time. That is collecting fractions.'],
    ['when', 'Work out <b>when to switch</b> receivers.', () => C.when === 'climb', 'A steady temperature means one substance is coming over. A climbing temperature means a mixture: collect it separately.'],
  ], {});
  const column = {
    draw(dt) {
      const rows = RUNS[C.col];
      if (C.run) {
        C.i = Math.min(END, C.i + dt * 3);
        while (C.done < Math.floor(C.i)) { const k = C.done, a = rows[k], b = rows[k + 1], r = C.got[C.rec]; r.n++; r.e += Math.max(0, Math.min(1, a.x * (100 - k) - b.x * (99 - k))); C.done++; if (C.done % 2 === 0) G.render(); }
        if (C.i >= END) { C.run = false; C.results[C.col] = JSON.parse(JSON.stringify(C.got)); cGoals.check(); G.render(); }
      }
      const i = Math.floor(C.i), r = rows[i];
      head(`collecting into receiver ${C.rec}`, 300);
      apparatus({ x: 185, column: HEIGHT[C.col], heating: C.run, x_eth: r.x, y: r.y, level: 1 - C.i / 100, T: C.i ? r.T : 20, got: C.got[C.rec].n / 45, gotColour: colourFor(share(C.got[C.rec])), receiver: `receiver ${C.rec}`, clock: G.clock });
      const pts = []; for (let k = 1; k <= i; k++) pts.push([k, rows[k].T]);
      B.graph({ x: 640, y: 60, w: 340, h: 270, title: 'temperature at the top (°C)', xmin: 0, xmax: END, ymin: 75, ymax: 105, xlabel: 'amount collected', series: [{ pts, colour: GOLD }] });
      ['A', 'B', 'C'].forEach((k, n) => {
        const g = C.got[k], y = 344 + n * 44;
        box(640, y, 340, 38, 9, C.rec === k ? '#2f6f8f' : '#16283a'); text(k, 660, y + 19, 18, GOLD, 'center', 800);
        text(g.n ? `${g.n} portions, ${pct(share(g))} ethanol` : 'empty', 684, y + 19, 17, WHITE, 'left', 700);
      });
    },
    side() {
      let h = `<h2>Fractionating column</h2><p>Start with 100 portions, 20% ethanol. Heat, watch the thermometer and change receiver when you think you should.</p>
        ${chips('col', C.col, [['none', 'no column'], ['short', 'short column'], ['tall', 'tall column']])}
        ${row(btn('data-heat="1"', C.run ? 'Pause heating' : C.i >= END ? 'Run finished' : 'Heat the flask', false, C.i >= END), btn('data-reset="1"', 'Refill', true, !C.i))}
        <h3>Collect into</h3>${chips('rec', C.rec, [['A', 'receiver A'], ['B', 'receiver B'], ['C', 'receiver C']])}`;
      const done = Object.keys(C.results);
      if (done.length) h += `<table class="t"><tr><th>Column</th><th>A</th><th>B</th><th>C</th></tr>${['none', 'short', 'tall'].filter(k => C.results[k]).map(k => `<tr><td>${k}</td>${['A', 'B', 'C'].map(x => `<td>${C.results[k][x].n ? pct(share(C.results[k][x])) : '–'}</td>`).join('')}</tr>`).join('')}</table><p class="small muted">Percentage of ethanol in each receiver.</p>
        <h3>When should you switch from A to B?</h3>${chips('when', C.when, [['time', 'after exactly 10 seconds'], ['climb', 'when the temperature starts to climb'], ['full', 'when receiver A is full']], { stack: true })}${C.when && C.when !== 'climb' ? fb('bad', 'Watch the thermometer in a tall column run. What changes when the ethanol runs out?') : ''}`;
      h += cGoals.html('you can collect fractions', 'A column is many small distillations stacked up.');
      if (['none', 'short', 'tall'].every(k => C.results[k]) && C.when === 'climb') h += row(btn('data-mode="oil"', 'Now try crude oil'));
      return h;
    },
    click(d) {
      if (d.col && d.col !== C.col) { C.col = d.col; cReset(); }
      if (d.heat && C.i < END) C.run = !C.run;
      if (d.reset) cReset();
      if (d.rec) C.rec = d.rec;
      if (d.when) C.when = d.when;
      if (d.again) { cReset(); C.results = {}; C.when = ''; cGoals.reset(); }
      cGoals.check();
    },
  };

  // ---- 3. crude oil -------------------------------------------------------------------------------------
  const O = { mol: 'octane', guess: '', p: 0, run: false, result: '', msg: '', sent: {}, first: 0, tries: {}, why: '' };
  const cutY = i => 66 + i * 90;
  function chain(x, y, n, colour) {
    const shown = Math.min(n, 14);
    for (let i = 0; i < shown; i++) { const cx = x + (i - (shown - 1) / 2) * 10, cy = y + (i % 2 ? -5 : 5); if (i) line([[cx - 10, y + (i % 2 ? 5 : -5)], [cx, cy]], colour, 3); dot(cx, cy, 5, colour); }
    if (n > shown) text(`×${n}`, x + shown * 5 + 20, y, 14, colour, 'center', 800);
  }
  const oil = {
    draw(dt) {
      if (O.run) { O.p = Math.min(1, O.p + dt / 4); if (O.p >= 1) { O.run = false; finishOil(); G.render(); } }
      head('the fractionating tower at a refinery', 520);
      const grd = G.ctx.createLinearGradient(0, 56, 0, 610); grd.addColorStop(0, '#24506e'); grd.addColorStop(1, '#8a3f30');
      G.ctx.fillStyle = grd; G.ctx.beginPath(); G.ctx.roundRect(330, 56, 220, 556, 40); G.ctx.fill(); G.ctx.strokeStyle = GLASS; G.ctx.lineWidth = 3; G.ctx.stroke();
      M.CUTS.forEach((c, i) => {
        const y = cutY(i);
        if (i < 5) { line([[330, y + 34], [550, y + 34]], 'rgba(255,255,255,.35)', 2, [10, 8]); line([[550, y + 34], [640, y + 34]], GLASS, 8); }
        else line([[550, 590], [640, 590]], GLASS, 8);
        const ly = i < 5 ? y + 34 : 590, got = O.sent[M.OIL[i].key];
        text(c.name, 656, ly - 12, 21, got ? GOOD : WHITE, 'left', 800);
        if (G.on('labels')) text(c.use, 656, ly + 14, 15, DIM, 'left', 600);
        text(i === 5 ? 'does not boil' : `about ${c.T} °C`, 316, ly, 16, DIM, 'right', 700);
      });
      line([[220, 540], [330, 540]], '#c4553f', 12); text('heated crude oil in', 214, 540, 17, BAD, 'right', 800); text('about 370 °C', 214, 564, 14, DIM, 'right', 700);
      const m = M.OIL.find(x => x.key === O.mol), k = M.CUTS.findIndex(c => c.key === m.cut), endY = k === 5 ? 590 : cutY(k) + 34;
      if (O.p > 0 || O.result) {
        const p = O.p, up = Math.min(1, p / 0.75), out = Math.max(0, (p - 0.75) / 0.25);
        const x = p < 0.12 ? 280 + (p / 0.12) * 160 : 440, y = p < 0.12 ? 540 : k === 5 ? 540 + 50 * up : 540 + (endY - 540) * up;
        chain(x, y, m.carbons, out > 0 || k === 5 ? GOLD : WHITE);
        if (out > 0) { text(k === 5 ? 'stays liquid' : k === 0 ? 'still a gas' : 'condensed', 440, y - 24, 16, GOLD, 'center', 800); dot(530 + out * 110, endY, 8, GOLD); }
      }
      text('next molecule', 110, 90, 16, DIM, 'center', 700); chain(110, 130, m.carbons, WHITE); text(m.name, 110, 170, 19, WHITE, 'center', 800); text(m.carbons > 40 ? 'boils above 500 °C' : `boils at ${m.boil} °C`, 110, 198, 16, GOLD, 'center', 700);
    },
    side() {
      const all = M.OIL.every(m => O.sent[m.key]);
      let h = `<h2>Crude oil</h2><p>Crude oil is a mixture of hundreds of carbon chains. The tower is hot at the bottom and cool at the top. Each chain rises until it is cool enough to condense.</p>
        <h3>1. Pick a molecule</h3>${chips('mol', O.mol, M.OIL.map(m => [m.key, `${O.sent[m.key] ? '✓ ' : ''}C${m.carbons}`]))}
        <h3>2. Where will it come out?</h3>${chips('guess', O.guess, M.CUTS.map(c => [c.key, c.name]))}
        ${row(btn('data-send="1"', O.run ? 'Watch…' : '3. Send it up the tower', false, O.run || !O.guess))}`;
      if (O.msg) h += fb(O.result === 'good' ? 'good' : 'info', O.msg);
      if (all) {
        h += `<h3>Why do longer chains come out lower down?</h3>${chips('why', O.why, [['mass', 'They are too heavy to float up'], ['imf', 'Stronger dispersion forces give a higher boiling point'], ['bond', 'Their covalent bonds are harder to break']], { stack: true })}`;
        if (O.why === 'mass') h += fb('bad', 'As vapours they can rise. What matters is how soon they turn back to liquid.');
        if (O.why === 'bond') h += fb('bad', 'Boiling separates whole molecules from each other. No covalent bonds break.');
        if (O.why === 'imf') h += fb('good', 'Longer chains have more electrons and more contact, so stronger forces between molecules.') + G.finished('you have run a refinery tower', `You picked the right outlet first time for ${O.first} of ${M.OIL.length}.`) + row(btn('data-mode="mass"', 'Percentage by mass'));
      }
      return h;
    },
    click(d) {
      if (d.mol && !O.run) Object.assign(O, { mol: d.mol, guess: '', p: 0, result: '', msg: '' });
      if (d.guess && !O.run) { O.guess = d.guess; O.p = 0; O.result = ''; O.msg = ''; }
      if (d.send && O.guess && !O.run) Object.assign(O, { p: 0, run: true, result: '', msg: '' });
      if (d.why) O.why = d.why;
      if (d.again) Object.assign(O, { mol: 'octane', guess: '', p: 0, run: false, result: '', msg: '', sent: {}, first: 0, tries: {}, why: '' });
    },
  };
  function finishOil() {
    const m = M.OIL.find(x => x.key === O.mol), c = M.CUTS.find(x => x.key === m.cut), right = O.guess === m.cut;
    O.tries[m.key] = (O.tries[m.key] || 0) + 1;
    if (right && O.tries[m.key] === 1) O.first++;
    O.sent[m.key] = true; O.result = right ? 'good' : 'info';
    O.msg = `${right ? 'Yes. ' : 'Not this time. '}${m.name[0].toUpperCase() + m.name.slice(1)} ${m.cut === 'bitumen' ? 'never boils in the tower: it runs out the bottom as' : m.cut === 'gas' ? 'stays a gas all the way to the top, as' : 'condenses part way up, in the'} <b>${c.name}</b>.`;
  }

  // ---- 4. percentage by mass ------------------------------------------------------------------------------
  const pick = () => 0.45 + Math.floor(Math.random() * 30) / 100;
  const fresh = () => ({ share: pick(), did: {}, sand: null, salt: null, ansS: '', ansT: '', marked: '', msg: '' });
  let Q = fresh();
  const readings = () => M.practical(10, Q.share, { rinse: !!Q.did.rinse, dry: !!Q.did.dry });
  const STEPS = [['water', 'Add water and stir'], ['filter', 'Filter'], ['rinse', 'Rinse the sand'], ['dry', 'Dry to constant mass'], ['wsand', 'Weigh the sand'], ['evap', 'Evaporate the filtrate'], ['wsalt', 'Weigh the salt']];
  const can = k => ({ water: !Q.did.water, filter: Q.did.water && !Q.did.filter, rinse: Q.did.filter && !Q.did.evap && !Q.did.rinse && Q.sand === null, dry: Q.did.filter && !Q.did.dry && Q.sand === null, wsand: Q.did.filter && Q.sand === null, evap: Q.did.filter && !Q.did.evap, wsalt: Q.did.evap && Q.salt === null }[k]);
  function beaker(x, y, w, h, liquid, level, title) {
    if (liquid) box(x, y + h * (1 - level), w, h * level, 6, liquid);
    line([[x, y], [x, y + h], [x + w, y + h], [x + w, y]], GLASS, 3); text(title, x + w / 2, y + h + 24, 17, WHITE, 'center', 800);
  }
  function grains(x, y, w, h, n, colour, r) { for (let i = 0; i < n; i++) dot(x + 6 + ((i * 0.7548777) % 1) * (w - 12), y + ((i * 0.5698403) % 1) * h, r || 4, colour); }
  const mass = {
    draw() {
      const sand = '#c9a86a', d = Q.did;
      head('how much sand, how much salt?');
      // stage 1: the beaker
      beaker(60, 110, 180, 180, d.water && !d.filter ? 'rgba(111,195,255,.45)' : null, 0.7, d.water ? (d.filter ? 'empty beaker' : 'mixture and water') : '10.00 g of mixture');
      if (!d.filter) { grains(60, 250, 180, 34, 90, sand); if (!d.water) grains(60, 236, 180, 48, 46, SALT, 3); }
      // stage 2: funnel with residue
      line([[370, 110], [470, 210], [470, 250]], GLASS, 3); line([[590, 110], [490, 210], [490, 250]], GLASS, 3);
      if (d.filter) { grains(440, 172, 80, 26, 60, sand); if (!d.rinse && !d.dry) grains(440, 168, 80, 30, 12, SALT, 2.5); if (!d.dry) for (let i = 0; i < 7; i++) dot(440 + i * 13, 204, 4, WATER); }
      text(d.filter ? (d.dry ? 'dry sand' : 'damp sand') : 'filter funnel', 480, 90, 17, WHITE, 'center', 800);
      beaker(415, 260, 130, 100, d.filter && !d.evap ? 'rgba(111,195,255,.45)' : null, 0.65, 'filtrate');
      // stage 3: evaporating basin
      G.ctx.strokeStyle = GLASS; G.ctx.lineWidth = 3; G.ctx.beginPath(); G.ctx.arc(820, 170, 100, 0.15 * Math.PI, 0.85 * Math.PI); G.ctx.stroke();
      if (d.evap) grains(760, 244, 120, 18, 40, SALT, 3.5);
      text(d.evap ? 'salt left behind' : 'evaporating basin', 820, 300, 17, WHITE, 'center', 800);
      // the balance
      box(230, 430, 540, 150, 18, '#16283a'); text('lab balance', 500, 458, 17, DIM, 'center', 700);
      text('sand', 360, 500, 20, DIM, 'center', 700); text(Q.sand === null ? '–.–– g' : `${f(Q.sand, 2)} g`, 360, 545, 36, GOLD, 'center', 800);
      text('salt', 640, 500, 20, DIM, 'center', 700); text(Q.salt === null ? '–.–– g' : `${f(Q.salt, 2)} g`, 640, 545, 36, GOLD, 'center', 800);
    },
    side() {
      const both = Q.sand !== null && Q.salt !== null;
      let h = `<h2>Percentage by mass</h2><p>A <b>10.00 g</b> sample of sand and salt. Choose the steps in a sensible order.</p><div class="chips stack">${STEPS.map(([k, t]) => `<button type="button" class="chip" data-step="${k}" aria-pressed="${k === 'wsand' ? Q.sand !== null : k === 'wsalt' ? Q.salt !== null : !!Q.did[k]}" ${can(k) ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
      if (both) {
        h += `<h3>Use your masses</h3><p>Sand <b>${f(Q.sand, 2)} g</b>, salt <b>${f(Q.salt, 2)} g</b>, from 10.00 g of mixture.</p><div class="field"><label for="ps">% sand</label> <input id="ps" inputmode="decimal" value="${Q.ansS.replace(/"/g, '')}"> %</div><div class="field"><label for="pt">% salt</label> <input id="pt" inputmode="decimal" value="${Q.ansT.replace(/"/g, '')}"> % ${btn('data-mark="1"', 'Check')}</div>`;
        if (Q.marked === 'bad') h += fb('bad', Q.msg);
        if (Q.marked === 'good') {
          const r = readings(), off = Math.abs(Q.sand * 10 - r.truth.sand);
          h += fb('good', `Your working is right: ${f(Q.sand * 10)}% sand and ${f(Q.salt * 10)}% salt.`);
          h += fb(off < 2 ? 'good' : 'info', `The sample was really made with <b>${f(r.truth.sand)}% sand</b> and <b>${f(r.truth.salt)}% salt</b>. ${off < 2 ? 'Yours is very close. The small shortfall is what stays on the paper and basin.' : !Q.did.dry ? 'Your sand was damp, so water was weighed as sand.' : 'You did not rinse, so salt stayed in the sand and was weighed as sand.'}`);
          if (off < 2) h += G.finished('you found the composition of a mixture', 'Rinse, dry to constant mass, and say which way each error pushes your result.') + row(btn('data-mode="which"', 'Which method?'));
        }
        h += row(btn('data-new="1"', 'Try a new sample', true));
      }
      return h;
    },
    input(el) { if (el.id === 'ps') Q.ansS = el.value; if (el.id === 'pt') Q.ansT = el.value; },
    click(d) {
      if (d.step && can(d.step)) {
        if (d.step === 'wsand') Q.sand = readings().sand;
        else if (d.step === 'wsalt') Q.salt = readings().salt;
        else { Q.did[d.step] = true; if (d.step === 'rinse') Q.did.dry = false; }
      }
      if (d.mark) {
        const a = parseFloat(Q.ansS), b = parseFloat(Q.ansT);
        const okS = Math.abs(a - Q.sand * 10) < 0.2, okT = Math.abs(b - Q.salt * 10) < 0.2;
        Q.marked = okS && okT ? 'good' : 'bad';
        Q.msg = 'Use mass of the part ÷ mass of the whole mixture (10.00 g) × 100.' + (okS ? ' Your sand figure is right.' : okT ? ' Your salt figure is right.' : '');
      }
      if (d.new || d.again) Q = fresh();
    },
  };

  // ---- 5. which method? ---------------------------------------------------------------------------------
  const scene = (parts, sub) => () => {
    box(250, 160, 500, 300, 24, '#24384c');
    parts.forEach(([colour, n, r, band], k) => { for (let i = 0; i < n; i++) dot(270 + ((i * 0.7548777 + k * 0.31) % 1) * 460, (band === 'low' ? 335 : 180) + ((i * 0.5698403 + k * 0.17) % 1) * (band === 'low' ? 105 : band === 'top' ? 130 : 260), r, colour); });
    text(sub, 500, 510, 24, WHITE, 'center', 800);
  };
  const right = (l, w) => [l, w, true];
  const which = P.cases({
    title: 'Which method?', word: 'Job', done: ['you can choose a separation', 'Find the property that differs, then pick the method that uses it.'], next: ['Back to the column', 'column'],
    list: [
      { title: 'Drinking water from the sea', story: 'A yacht has run out of fresh water.', ask: 'Which method gives water you can drink?', options: [right('distillation', 'The water boils off, leaves the salt behind and is condensed.'), ['filtration', 'Dissolved salt goes straight through filter paper.'], ['evaporation', 'That leaves you the salt, and the water floats away.'], ['separating funnel', 'Salt water is one layer.']], draw: scene([[WATER, 90, 9], [SALT, 24, 6]], 'salt dissolved in water') },
      { title: 'Salt from a salt lake', story: 'A salt farm wants the salt, not the water.', ask: 'Which method is cheapest?', options: [right('evaporation', 'The Sun does the heating for free.'), ['distillation', 'It works, but catching water nobody wants costs money.'], ['filtration', 'Dissolved salt goes straight through.'], ['magnet', 'Salt is not magnetic.']], draw: scene([[WATER, 90, 9], [SALT, 40, 6]], 'very salty water') },
      { title: 'Ethanol for fuel', story: 'Fermenting sugar cane leaves about 10% ethanol in water.', ask: 'How do you concentrate the ethanol?', options: [right('fractional distillation', 'The column separates liquids whose boiling points are close.'), ['simple distillation', 'One pass leaves it still mostly water.'], ['filtration', 'Both are liquids that pass through.'], ['separating funnel', 'They mix completely, so there are no layers.']], draw: scene([[WATER, 90, 9], [ETH, 16, 11]], 'two liquids that mix') },
      { title: 'Oil spill in a bucket', story: 'Cooking oil is floating on water.', ask: 'Which method?', options: [right('separating funnel', 'The liquids don’t mix, so drain off the denser water from below.'), ['fractional distillation', 'Possible, but a lot of heating for something that already sits in layers.'], ['filtration', 'Both liquids pass through.'], ['chromatography', 'That is for tiny samples of dyes.']], draw: scene([['#e8c34a', 60, 10, 'top'], [WATER, 60, 9, 'low']], 'two liquids that don’t mix') },
      { title: 'Blood test', story: 'A pathology lab needs the cells separated from the plasma.', ask: 'Which method?', options: [right('centrifuging', 'Spinning packs the denser cells at the bottom.'), ['distillation', 'Boiling would destroy the cells.'], ['evaporation', 'That would leave a dried mess.'], ['sieving', 'Cells are far too small for a sieve.']], draw: scene([['#e0564b', 110, 8], ['#f0d9a0', 40, 5]], 'tiny cells in liquid') },
      { title: 'Lolly colours', story: 'Which dyes are in a green lolly coating?', ask: 'Which method?', options: [right('chromatography', 'Each dye travels a different distance up the paper.'), ['filtration', 'Dissolved dyes go through.'], ['distillation', 'The dyes stay behind together.'], ['magnet', 'Dyes are not magnetic.']], draw: scene([['#4a8fe0', 40, 10], ['#f2d64a', 40, 10]], 'two dissolved dyes') },
    ],
  });

  G.start({ modes: { start, simple, column, oil, mass, which } });
})();
