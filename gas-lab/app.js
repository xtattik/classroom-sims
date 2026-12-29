// Gas Lab: the page.
(function () {
  'use strict';
  const M = window.GasModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', BLUE = '#6fc3ff', WHITE = '#eef6fb';
  const head = (t, x) => text(t, x || 500, 30, 22, GOLD, 'center', 800);
  const f = (v, d) => v.toFixed(d === undefined ? 1 : d);

  // ---- particles that bounce about in a box ---------------------------------------------------------
  // speed rises with the square root of the kelvin temperature, as it does for real particles
  function Gas(n, colour) {
    const parts = [];
    for (let i = 0; i < n; i++) {
      const a = (i * 2.3999632) % (2 * Math.PI), s = 70 + 60 * ((i * 0.7548777) % 1);
      parts.push({ x: (i * 0.6180339) % 1, y: (i * 0.5698403) % 1, vx: Math.cos(a) * s, vy: Math.sin(a) * s });
    }
    return {
      n,
      draw(x, y, w, h, T, dt, tint, count) {
        const k = Math.sqrt(Math.max(1, T) / 293), r = 7;
        parts.slice(0, count || n).forEach(p => {
          p.x += p.vx * k * dt / w; p.y += p.vy * k * dt / h;
          if (p.x < 0) { p.x = -p.x; p.vx = Math.abs(p.vx); } if (p.x > 1) { p.x = 2 - p.x; p.vx = -Math.abs(p.vx); }
          if (p.y < 0) { p.y = -p.y; p.vy = Math.abs(p.vy); } if (p.y > 1) { p.y = 2 - p.y; p.vy = -Math.abs(p.vy); }
          p.x = Math.max(0, Math.min(1, p.x)); p.y = Math.max(0, Math.min(1, p.y));
          dot(x + r + p.x * (w - 2 * r), y + r + p.y * (h - 2 * r), r, tint || colour || BLUE);
        });
      },
    };
  }
  // a syringe lying on its side. Plunger position = volume × px
  function syringe(x, y, mL, px, max, gas, T, dt, label) {
    const h = 100, w = mL * px;
    box(x, y, max * px + 14, h, 8, 'rgba(160,210,240,.10)');
    if (G.on('particles') && gas) gas.draw(x + 2, y + 2, w - 4, h - 4, T, dt);
    else box(x + 2, y + 2, w - 4, h - 4, 4, 'rgba(111,195,255,.35)');
    line([[x, y], [x + max * px + 14, y]], '#bfe2f2', 3); line([[x, y + h], [x + max * px + 14, y + h]], '#bfe2f2', 3);
    line([[x, y], [x, y + h / 2 - 8], [x - 26, y + h / 2 - 8]], '#bfe2f2', 3); line([[x, y + h], [x, y + h / 2 + 8], [x - 26, y + h / 2 + 8]], '#bfe2f2', 3);
    box(x + w, y + 3, 16, h - 6, 4, '#8798a8'); box(x + w + 16, y + h / 2 - 7, max * px - w + 40, 14, 4, '#8798a8'); box(x + max * px + 56, y + 12, 14, h - 24, 4, '#8798a8');
    for (let v = 0; v <= max; v += 10) { line([[x + v * px, y + h], [x + v * px, y + h + 9]], '#bfe2f2', 2); text(String(v), x + v * px, y + h + 22, 13, DIM); }
    text(label || 'mL', x + max * px + 34, y + h + 22, 13, DIM);
  }
  function readout(x, y, rows) {
    box(x, y, 250, 24 + rows.length * 34, 12, '#16283a');
    rows.forEach(([k, v, colour], i) => { text(k, x + 16, y + 30 + i * 34, 17, DIM, 'left', 700); text(v, x + 234, y + 30 + i * 34, 22, colour || WHITE, 'right', 800); });
  }

  // ---- 0. walkthrough -------------------------------------------------------------------------------
  const wGas = Gas(26);
  let last = 0;
  const step = t => { const dt = Math.min(0.05, Math.max(0, t - last)); last = t; return dt; };
  const boxed = (title, o) => (g, t) => {
    const dt = step(t); head(title);
    const y = 90, w = (o && o.w) || 400, h = 380;
    box(500 - w / 2, y, w, h, 10, 'rgba(160,210,240,.10)'); g.ctx.strokeStyle = '#bfe2f2'; g.ctx.lineWidth = 3; g.ctx.strokeRect(500 - w / 2, y, w, h);
    wGas.draw(500 - w / 2, y, w, h, (o && o.T) || 293, dt);
    if (o && o.note) text(o.note, 500, 520, 22, WHITE, 'center', 800);
  };
  const intro = [
    { t: 'Mostly nothing', p: '<p>A gas is tiny particles <b>moving fast in all directions</b>, with a lot of <b>empty space</b> between them.</p><p>Picture a few flies loose in a big hall.</p>',
      fig: boxed('a box of gas', { note: 'the particles are far apart' }),
      ask: ['What is between the particles?', ['air', 'nothing at all', 'a thin liquid'], 1, 'Air is itself made of gas particles. Between them there is nothing.'] },
    { t: 'Pressure is collisions', p: '<p>Every time a particle hits a wall it gives the wall a tiny push. Billions of pushes a second add up to <b>pressure</b>, measured in <b>kilopascals (kPa)</b>.</p><p>The air around you is about <b>101 kPa</b>.</p>',
      fig: boxed('every hit is a push', { note: 'more hits, or harder hits, means more pressure' }),
      ask: ['What causes the pressure of a gas?', ['particles hitting the walls', 'particles pushing each other apart', 'the weight of the particles'], 0, 'Particles of an ideal gas don’t repel each other. It is the hits on the walls.'] },
    { t: 'The ideal gas', p: '<p>To keep the maths simple we pretend:</p><ol><li>particles take up <b>no space</b></li><li>they <b>don’t attract</b> each other</li><li>collisions lose <b>no energy</b></li><li>their average speed depends <b>only on temperature</b></li></ol><p>Real gases behave almost like this at everyday conditions.</p>',
      fig: boxed('a model, not the whole truth', {}),
      ask: ['When would a real gas behave LEAST like an ideal one?', ['hot and spread out', 'very cold and squashed', 'at room conditions'], 1, 'Then the particles are slow and close, so their size and attractions start to matter.'] },
    { t: 'Kelvin', p: '<p>Gas calculations use <b>kelvin</b>. 0 K is <b>absolute zero</b>: the particles have the least energy possible.</p><p><b>K = °C + 273.15</b></p><p>Only in kelvin does doubling the temperature double the particles’ energy.</p>',
      fig: () => {
        head('two scales, one temperature');
        [[-273, 'absolute zero'], [0, 'water freezes'], [27, 'warm room'], [100, 'water boils']].forEach(([c, label], i) => {
          const y = 120 + i * 110; box(150, y, 700, 80, 14, '#24384c'); text(label, 180, y + 40, 22, WHITE, 'left', 700); text(`${c} °C`, 620, y + 40, 26, DIM, 'right', 800); text(`${Math.round(c + 273.15)} K`, 820, y + 40, 26, GOLD, 'right', 800);
        });
      },
      ask: ['27 °C is about…', ['27 K', '246 K', '300 K'], 2, 'Add 273.'] },
    { t: 'Fair tests with gas', p: '<p>Four things describe a gas: pressure <b>P</b>, volume <b>V</b>, temperature <b>T</b> and amount <b>n</b> (moles).</p><p>To find how two are linked, change one, measure another and <b>keep the other two the same</b>.</p>',
      fig: () => { head('change one, measure one, hold two'); Les.Fig.flow(G, ['P|pressure', 'V|volume', 'T|temperature', 'n|amount'], undefined, 250); },
      ask: ['To test how pressure depends on volume, keep the same…', ['temperature and amount', 'volume and temperature', 'pressure and amount'], 0, 'Seal the gas in (n) and don’t heat it (T).'] },
    { t: 'One equation for all of it', p: '<p><b>PV = nRT</b></p><p>P in kPa, V in L, n in mol, T in K, and <b>R = 8.314</b>.</p><p>At <b>STP</b> (0 °C, 100 kPa) one mole of any gas fills <b>22.71 L</b>.</p>',
      fig: () => { head('the ideal gas law'); text('PV = nRT', 500, 230, 96, WHITE, 'center', 800); text('at STP: 1 mol of any gas = 22.71 L', 500, 400, 28, GOLD, 'center', 800); },
      ask: ['Same flask, same temperature, twice as many particles. The pressure…', ['stays the same', 'doubles', 'halves'], 1, 'Twice the particles means twice the hits.'] },
  ];
  const start = Les.tab(intro, ['Squash a syringe', 'data-mode="boyle"']);

  // ---- 1. pressure and volume -----------------------------------------------------------------------
  const A = { v: 40, pts: [], inverse: false, msg: '' };
  const aGas = Gas(30);
  const aGoals = B.goals([
    ['five', 'Record <b>five or more</b> volumes, including one under 30 mL and one over 50 mL.', () => A.pts.length >= 5 && A.pts.some(p => p < 30) && A.pts.some(p => p > 50), 'As the volume went down, the pressure went up.'],
    ['half', 'Record two volumes where one is <b>half</b> the other.', () => A.pts.some(a => A.pts.includes(a * 2)), 'Half the volume gave (about) double the pressure: the same particles hit the walls twice as often.'],
    ['inv', 'With three or more points, plot <b>P against 1/V</b>.', () => A.inverse && A.pts.length >= 3, 'A straight line through zero: pressure is inversely proportional to volume.'],
  ], {});
  const boyle = {
    draw(dt) {
      head('squash the gas, temperature held at 20 °C');
      syringe(70, 75, A.v, 9, 60, aGas, 293, dt);
      const p = M.boyle(A.v);
      readout(720, 66, [['volume', `${A.v} mL`], ['pressure', `${f(p)} kPa`, GOLD]].concat(G.on('values') ? [['P × V', f(p * A.v, 0), GOOD]] : []));
      const pts = A.pts.map(v => [v, M.boyle(v)]);
      const curve = []; for (let v = 20; v <= 60; v++) curve.push([v, 101.3 * 40 / v]);
      B.graph({ x: 30, y: 230, w: 465, h: 400, title: 'pressure (kPa) against volume', xmin: 0, xmax: 64, ymin: 0, ymax: 220, xlabel: 'volume (mL)', series: [{ pts: pts.length >= 5 ? curve : [], colour: 'rgba(255,209,102,.5)' }, { pts, colour: GOLD, dots: true }] });
      if (A.inverse) B.graph({ x: 505, y: 230, w: 465, h: 400, title: 'pressure (kPa) against 1/V', xmin: 0, xmax: 0.056, ymin: 0, ymax: 220, xlabel: '1/V (per mL)', series: [{ pts: [[0, 0], [0.052, 101.3 * 40 * 0.052]], colour: 'rgba(125,255,176,.5)' }, { pts: pts.map(q => [1 / q[0], q[1]]), colour: GOOD, dots: true }] });
      else { box(505, 230, 465, 400, 10, '#132234'); text('a second graph can go here', 737, 430, 17, '#4f6579', 'center', 700); }
    },
    side() {
      const rows = A.pts.slice().sort((a, b) => a - b).map(v => `<tr><td>${v}</td><td>${f(M.boyle(v))}</td>${G.on('values') ? `<td>${f(M.boyle(v) * v, 0)}</td>` : ''}</tr>`).join('');
      return `<h2>Pressure and volume</h2><p>The tip is sealed, so no gas gets in or out. Move the plunger, then record.</p>
        ${B.slide('v', 'Volume', A.v, 20, 60, 1, ' mL')}${row(btn('data-rec="1"', 'Record this reading'), btn('data-inv="1"', A.inverse ? 'Hide the 1/V graph' : 'Plot against 1/V', true, A.pts.length < 3), btn('data-clear="1"', 'Clear', true, !A.pts.length))}
        ${A.msg ? fb('info', A.msg) : ''}${rows ? `<table class="t"><tr><th>V (mL)</th><th>P (kPa)</th>${G.on('values') ? '<th>P × V</th>' : ''}</tr>${rows}</table>` : ''}
        ${aGoals.html('you found Boyle’s law', 'P₁V₁ = P₂V₂ when temperature and amount of gas stay the same.')}`;
    },
    input(el) { if (el.id === 'v') { A.v = +el.value; B.label('v', `${A.v} mL`); A.msg = ''; } },
    click(d) {
      if (d.rec) { if (A.pts.includes(A.v)) A.msg = 'You already have that volume. Move the plunger first.'; else { A.pts.push(A.v); A.msg = ''; } }
      if (d.inv) A.inverse = !A.inverse;
      if (d.clear || d.again) { A.pts = []; A.inverse = false; A.msg = ''; aGoals.reset(); }
      aGoals.check();
    },
  };

  // ---- 2 and 3. heating ------------------------------------------------------------------------------
  const BATHS = [0, 20, 40, 60, 80];
  const bathColour = c => (c < 10 ? '#3c6f9e' : c < 30 ? '#3a7d8c' : c < 50 ? '#7a7a58' : c < 70 ? '#96664a' : '#a8503f');
  const make = () => ({ bath: 20, now: 20, pts: [], kelvin: false, extend: false, zero: '', msg: '', kind: 'info', guess: '', said: '' });
  const H = make(), C = make();
  const settled = s => Math.abs(s.now - s.bath) < 0.3;
  function settle(s, dt) {
    if (settled(s)) { if (s.now !== s.bath) { s.now = s.bath; G.render(); } return; }
    s.now += (s.bath - s.now) * Math.min(1, dt * 1.3);
  }
  const bathChips = s => `<h3>Water bath</h3>${chips('bath', s.bath, BATHS.map(c => [c, `${c} °C`]))}`;
  function record(s, d) {
    if (d.bath !== undefined) { s.bath = +d.bath; s.msg = ''; }
    if (d.rec) {
      if (!settled(s)) { s.kind = 'bad'; s.msg = 'Wait until the reading stops changing. The gas is not at the temperature of the water yet.'; }
      else if (s.pts.includes(s.bath)) { s.kind = 'info'; s.msg = 'You have that temperature. Try another bath.'; }
      else { s.pts.push(s.bath); s.msg = ''; }
    }
  }
  const hGas = Gas(30), cGas = Gas(30);
  const hGoals = B.goals([
    ['four', 'Record the pressure in <b>four</b> different water baths.', () => H.pts.length >= 4, 'Hotter gas, higher pressure: faster particles hit the walls harder and more often.'],
    ['zero', '<b>Extend the line</b> back and find where the pressure would reach zero.', () => H.zero === 'abs', 'About −273 °C: absolute zero.'],
    ['kel', 'Plot the same readings in <b>kelvin</b>.', () => H.kelvin && H.pts.length >= 3, 'The line goes through zero, so pressure is directly proportional to kelvin temperature.'],
  ], {});
  const heat = {
    draw(dt) {
      settle(H, dt); head('sealed, rigid flask: the volume cannot change');
      box(60, 70, 340, 200, 16, bathColour(H.bath)); text(`water at ${H.bath} °C`, 230, 252, 17, '#fff', 'center', 800);
      box(150, 78, 180, 150, 30, '#0f1f30'); G.ctx.strokeStyle = '#bfe2f2'; G.ctx.lineWidth = 3; G.ctx.beginPath(); G.ctx.roundRect(150, 78, 180, 150, 30); G.ctx.stroke(); box(216, 56, 48, 24, 4, '#8798a8');
      if (G.on('particles')) hGas.draw(158, 86, 164, 134, M.kelvin(H.now), dt, H.now > 50 ? '#ff9f6f' : H.now < 10 ? '#8fd0ff' : BLUE);
      const p = M.flask(H.now);
      readout(450, 76, [['gas temperature', `${f(H.now, 0)} °C`], ['pressure', `${f(p)} kPa`, GOLD]].concat(G.on('values') ? [['P ÷ T(K)', f(p / M.kelvin(H.now), 3), GOOD]] : []));
      text(settled(H) ? 'steady' : 'still changing…', 830, 110, 18, settled(H) ? GOOD : GOLD, 'center', 800);
      const pts = H.pts.map(c => [H.kelvin ? M.kelvin(c) : c, M.flask(c)]), series = [];
      if (H.extend && H.pts.length >= 3) { const { m, b } = M.fit(pts), x0 = H.kelvin ? 0 : -300, x1 = H.kelvin ? 400 : 100; series.push({ pts: [[x0, m * x0 + b], [x1, m * x1 + b]], colour: GOOD, dash: [8, 6] }); }
      else if (H.kelvin && H.pts.length >= 3) series.push({ pts: [[0, 0], [400, 101.3 * 400 / 293.15]], colour: 'rgba(125,255,176,.55)' });
      series.push({ pts, colour: GOLD, dots: true });
      B.graph({ x: 30, y: 292, w: 940, h: 338, title: `pressure (kPa) against temperature (${H.kelvin ? 'K' : '°C'})`, xmin: H.kelvin ? 0 : -300, xmax: H.kelvin ? 400 : 100, ymin: 0, ymax: 140, xlabel: `temperature (${H.kelvin ? 'K' : '°C'})`, series });
    },
    side() {
      const rows = H.pts.slice().sort((a, b) => a - b).map(c => `<tr><td>${c}</td><td>${f(M.kelvin(c), 0)}</td><td>${f(M.flask(c))}</td></tr>`).join('');
      let h = `<h2>Heating a sealed flask</h2>${bathChips(H)}${row(btn('data-rec="1"', 'Record this reading'), btn('data-kel="1"', H.kelvin ? 'Show °C' : 'Show kelvin', true, H.pts.length < 3), btn('data-ext="1"', H.extend ? 'Hide the long line' : 'Extend the line back', true, H.pts.length < 3))}
        ${H.msg ? fb(H.kind, H.msg) : ''}${rows ? `<table class="t"><tr><th>°C</th><th>K</th><th>P (kPa)</th></tr>${rows}</table>` : ''}`;
      if (H.extend && H.pts.length >= 3) {
        h += `<h3>Where does the dashed line reach zero pressure?</h3>${chips('zero', H.zero, [['water', '0 °C'], ['mid', 'about −100 °C'], ['abs', 'about −273 °C']])}`;
        if (H.zero && H.zero !== 'abs') h += fb('bad', 'Follow the dashed line down to where it meets the bottom of the graph (use the °C graph).');
        if (H.zero === 'abs') h += fb('good', 'Zero pressure would mean the particles had stopped hitting the walls. That is <b>absolute zero</b>, 0 K. (A real gas would turn into a liquid first.)');
      }
      return h + hGoals.html('you found the pressure law', 'P₁ ÷ T₁ = P₂ ÷ T₂ for a sealed, rigid container, with T in kelvin.');
    },
    click(d) {
      record(H, d);
      if (d.kel) H.kelvin = !H.kelvin;
      if (d.ext) H.extend = !H.extend;
      if (d.zero) H.zero = d.zero;
      if (d.again) { Object.assign(H, make()); hGoals.reset(); }
      hGoals.check();
    },
  };
  const hundred = 30 * M.kelvin(100) / M.kelvin(20);
  const cGoals = B.goals([
    ['four', 'Record the volume in <b>four</b> different water baths.', () => C.pts.length >= 4, 'Hotter gas takes up more room: faster particles push the plunger out until the inside pressure matches the outside again.'],
    ['line', 'Draw the line back to <b>0 K</b>.', () => C.extend && C.pts.length >= 3, 'It heads for zero volume at absolute zero: volume is directly proportional to kelvin temperature.'],
    ['say', 'Use your results to work out the volume at <b>100 °C</b>.', () => C.said === 'good', 'You used V₁ ÷ T₁ = V₂ ÷ T₂ to go beyond your data.'],
  ], {});
  const charles = {
    draw(dt) {
      settle(C, dt); head('the plunger is free to move: the pressure stays the same');
      const v = M.charles(C.now);
      box(40, 62, 560, 190, 16, bathColour(C.bath)); text(`water at ${C.bath} °C`, 320, 235, 17, '#fff', 'center', 800);
      syringe(90, 80, v, 10, 45, cGas, M.kelvin(C.now), dt);
      readout(720, 66, [['gas temperature', `${f(C.now, 0)} °C`], ['volume', `${f(v)} mL`, GOLD]].concat(G.on('values') ? [['V ÷ T(K)', f(v / M.kelvin(C.now), 4), GOOD]] : []));
      text(settled(C) ? 'steady' : 'still changing…', 845, 215, 18, settled(C) ? GOOD : GOLD, 'center', 800);
      const pts = C.pts.map(c => [M.kelvin(c), M.charles(c)]), series = [];
      if (C.extend && C.pts.length >= 3) series.push({ pts: [[0, 0], [400, 30 * 400 / 293.15]], colour: GOOD, dash: [8, 6] });
      series.push({ pts, colour: GOLD, dots: true });
      B.graph({ x: 30, y: 292, w: 940, h: 338, title: 'volume (mL) against temperature (K)', xmin: 0, xmax: 400, ymin: 0, ymax: 44, xlabel: 'temperature (K)', series });
    },
    side() {
      const rows = C.pts.slice().sort((a, b) => a - b).map(c => `<tr><td>${c}</td><td>${f(M.kelvin(c), 0)}</td><td>${f(M.charles(c))}</td></tr>`).join('');
      let h = `<h2>Heating a syringe</h2>${bathChips(C)}${row(btn('data-rec="1"', 'Record this reading'), btn('data-ext="1"', C.extend ? 'Hide the line' : 'Draw the line to 0 K', true, C.pts.length < 3))}
        ${C.msg ? fb(C.kind, C.msg) : ''}${rows ? `<table class="t"><tr><th>°C</th><th>K</th><th>V (mL)</th></tr>${rows}</table>` : ''}`;
      if (C.pts.length >= 3) {
        h += `<h3>What volume at 100 °C?</h3><div class="field"><input id="hund" inputmode="decimal" aria-label="Volume at 100 degrees in mL" value="${C.guess.replace(/"/g, '')}"> mL ${btn('data-say="1"', 'Check')}</div>`;
        if (C.said === 'good') h += fb('good', `Yes: 30.0 × 373 ÷ 293 = <b>${f(hundred)} mL</b>.`);
        else if (C.said) h += fb('bad', C.said);
      }
      return h + cGoals.html('you found Charles’s law', 'V₁ ÷ T₁ = V₂ ÷ T₂ at constant pressure, with T in kelvin.');
    },
    input(el) { if (el.id === 'hund') C.guess = el.value; },
    click(d) {
      record(C, d);
      if (d.ext) C.extend = !C.extend;
      if (d.say) {
        const v = parseFloat(C.guess);
        C.said = Number.isNaN(v) ? 'Type a number first.' : Math.abs(v - hundred) <= 1 ? 'good' : Math.abs(v - 150) < 8 ? 'That used °C. Change both temperatures to kelvin first: 20 °C is 293 K and 100 °C is 373 K.' : 'Use V₁ ÷ T₁ = V₂ ÷ T₂. At 20 °C (293 K) the volume was 30 mL.';
      }
      if (d.again) { Object.assign(C, make()); cGoals.reset(); }
      cGoals.check();
    },
  };

  // ---- 4. predict ------------------------------------------------------------------------------------
  const pg = [Gas(24), Gas(24), Gas(48)];
  let plast = 0;
  const tick = () => { const dt = Math.min(0.05, Math.max(0, G.clock - plast)); plast = G.clock; return dt; };
  function vessel(x, w, h, gas, T, dt, label, gauge, count, tint) {
    const y = 470 - h;
    box(x - w / 2, y, w, h, 12, 'rgba(160,210,240,.10)');
    const c = G.ctx; c.strokeStyle = '#bfe2f2'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - w / 2, y, w, h, 12); c.stroke();
    gas.draw(x - w / 2 + 3, y + 3, w - 6, h - 6, T, dt, tint, count);
    text(label, x, 505, 19, WHITE, 'center', 800);
    if (gauge) { box(x - 110, 535, 220, 50, 10, '#16283a'); text(gauge, x, 560, 22, GOLD, 'center', 800); }
  }
  const mix = (a, b, p) => a + (b - a) * p;
  const predict = P.predict({
    title: 'Predict the gas', done: ['you can predict what a gas will do', 'Ask what stays the same, then think about how often and how hard the particles hit.'], next: ['Calculations', 'calc'],
    rounds: [
      { title: 'Half the room', secs: 4, intro: 'A sealed syringe is pushed slowly from 60 mL to 30 mL. The temperature stays the same.', ask: 'what happens to the pressure?', options: [['half', 'it halves'], ['same', 'it stays the same'], ['dbl', 'it doubles']], right: 'dbl', saw: 'The pressure doubled.',
        draw: (g, st) => { const dt = tick(); vessel(300, 320, 220, pg[0], 293, dt, 'before', '100 kPa'); vessel(700, mix(320, 160, st.p), 220, pg[1], 293, dt, 'squashing', `${Math.round(100 * 320 / mix(320, 160, st.p))} kPa`); },
        why: [['often', 'Same particles, less room, so they hit the walls twice as often'], ['small', 'The particles get squashed smaller', 'The particles stay the same size. Only the space between them shrinks.'], ['fast', 'The particles move faster', 'The temperature did not change, so neither did their speed.']], whyRight: 'often', because: 'P₁V₁ = P₂V₂. This only works because the temperature stayed the same.' },
      { title: 'Twice the Celsius', secs: 4, intro: 'A sealed, rigid can of gas is warmed from <b>20 °C to 40 °C</b>. It starts at 100 kPa.', ask: 'what will the new pressure be?', options: [['dbl', '200 kPa'], ['bit', 'about 107 kPa'], ['same', '100 kPa']], right: 'bit', saw: 'The pressure only rose to about 107 kPa.',
        draw: (g, st) => { const dt = tick(); vessel(300, 260, 220, pg[0], 293, dt, '20 °C', '100 kPa'); vessel(700, 260, 220, pg[1], mix(293, 313, st.p), dt, `${Math.round(mix(20, 40, st.p))} °C`, `${f(100 * mix(293.15, 313.15, st.p) / 293.15)} kPa`, undefined, '#ffc17a'); },
        why: [['kel', 'In kelvin it only went from 293 K to 313 K, which is 7% hotter'], ['wall', 'The can soaks up most of the pressure', 'The wall only holds the gas in. Think about which temperature scale counts.'], ['slow', 'Heating takes longer to work', 'This is the value after waiting. Think about which temperature scale counts.']], whyRight: 'kel', because: 'Pressure follows the kelvin temperature: 100 × 313 ÷ 293 = 107 kPa.' },
      { title: 'Balloon in the freezer', secs: 5, intro: 'A balloon is moved from a warm room into a freezer.', ask: 'what happens?', options: [['grow', 'it gets bigger'], ['same', 'nothing'], ['shrink', 'it shrinks']], right: 'shrink', saw: 'The balloon shrank.',
        draw: (g, st) => { const dt = tick(); vessel(300, 260, 260, pg[0], 298, dt, '25 °C', '3.0 L'); vessel(700, mix(260, 241, st.p), mix(260, 222, st.p), pg[1], mix(298, 255, st.p), dt, `${Math.round(mix(25, -18, st.p))} °C`, `${f(3 * mix(298.15, 255.15, st.p) / 298.15)} L`, undefined, '#8fd0ff'); },
        why: [['slow', 'Slower particles push less hard, so outside air squeezes the balloon in'], ['shr', 'The gas particles shrink in the cold', 'Particles never change size. Think about how they move.'], ['leak', 'Gas leaks out of the balloon', 'Warm it up and it swells again, so no gas was lost.']], whyRight: 'slow', because: 'V₁ ÷ T₁ = V₂ ÷ T₂ at constant pressure.' },
      { title: 'Pump in more', secs: 4, intro: 'A rigid tank holds 1 mol of gas at 100 kPa. A second mole is pumped in at the same temperature.', ask: 'what is the pressure now?', options: [['same', '100 kPa'], ['dbl', '200 kPa'], ['four', '400 kPa']], right: 'dbl', saw: 'The pressure doubled.',
        draw: (g, st) => { const dt = tick(); vessel(300, 260, 220, pg[0], 293, dt, '1 mol', '100 kPa'); vessel(700, 260, 220, pg[2], 293, dt, st.p < 1 ? 'pumping…' : '2 mol', `${Math.round(mix(100, 200, st.p))} kPa`, Math.round(mix(24, 48, st.p))); },
        why: [['hits', 'Twice as many particles means twice as many hits on the walls'], ['crowd', 'The particles repel each other more', 'Ideal gas particles don’t push each other. Think about the walls.'], ['heavy', 'The gas is twice as heavy and presses down', 'Pressure is from moving particles hitting every wall, not from weight.']], whyRight: 'hits', because: 'At fixed V and T, pressure is proportional to n.' },
      { title: 'Light gas, heavy gas', secs: 4, intro: 'Two identical tanks at the same temperature: <b>1 mol of hydrogen</b> (2 g) and <b>1 mol of carbon dioxide</b> (44 g).', ask: 'which has the higher pressure?', options: [['co2', 'carbon dioxide'], ['h2', 'hydrogen'], ['same', 'they are the same']], right: 'same', saw: 'Both gauges read the same.',
        draw: (g, st) => { const dt = tick(); vessel(300, 260, 220, pg[0], 293 * 3, dt, 'hydrogen', st.over ? '100 kPa' : '? kPa', undefined, '#eef6fb'); vessel(700, 260, 220, pg[1], 293 / 3, dt, 'carbon dioxide', st.over ? '100 kPa' : '? kPa', undefined, '#ff9f6f'); },
        why: [['nrt', 'Same n, V and T: light particles hit more often but each hit is gentler'], ['mass', 'Mass doesn’t exist for gases', 'Gas particles do have mass. Look at how fast each kind is moving.'], ['big', 'The bigger molecules fill more of the tank', 'In the ideal gas model particle size is ignored.']], whyRight: 'nrt', because: 'PV = nRT has no mass in it: only the number of particles.' },
    ],
  });

  // ---- 5. calculations -------------------------------------------------------------------------------
  const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
  const card = (title, lines) => (g, st) => {
    box(140, 110, 720, 80 + lines.length * 76, 18, '#16283a');
    lines.forEach(([k, v], i) => { text(k, 190, 180 + i * 76, 24, DIM, 'left', 700); text(st.solved && i === lines.length - 1 ? 'found' : v, 810, 180 + i * 76, 30, v === '?' ? (st.solved ? GOOD : GOLD) : WHITE, 'right', 800); });
    text(title, 500, 560, 30, st.hint && !st.solved ? GOLD : '#4f6579', 'center', 800);
  };
  const q = (title, story, ask, answer, unit, tip, work, formula, lines) => ({ title, story, ask, answer, unit, tol: Math.max(0.01, Math.abs(answer) * 0.012), tip, work, draw: card(formula, lines) });
  const calc = P.numbers({
    title: 'Gas calculations', done: ['you can work with gases', 'Units first: kPa, L, mol and K.'], next: ['Back to the syringe', 'boyle'],
    make: [
      r => { const v = pick(r, [2.0, 3.0, 5.0]), p = pick(r, [100, 120]), v2 = pick(r, [0.5, 1.5]), a = p * v / v2; return q('Squashing', `${v.toFixed(1)} L of gas at ${p} kPa is squashed to ${v2.toFixed(1)} L at the same temperature.`, 'What is the new pressure?', a, 'kPa', 'The temperature and the amount of gas stay the same, so you can use P₁V₁ = P₂V₂.', `The temperature is constant and no gas gets in or out, so P₁V₁ = P₂V₂. P₂ = ${p} × ${v.toFixed(1)} ÷ ${v2.toFixed(1)} = <b>${f(a, 0)} kPa</b>.`, 'P₁V₁ = P₂V₂  (only at constant T)', [['P₁', `${p} kPa`], ['V₁', `${v.toFixed(1)} L`], ['V₂', `${v2.toFixed(1)} L`], ['P₂', '?']]); },
      r => { const v = pick(r, [1.5, 2.0, 4.0]), t1 = pick(r, [20, 25]), t2 = pick(r, [80, 95]), a = v * M.kelvin(t2) / M.kelvin(t1); return q('Warming', `A balloon holds ${v.toFixed(1)} L at ${t1} °C. It warms to ${t2} °C at constant pressure.`, 'What is its new volume?', a, 'L', 'Change both temperatures to kelvin, then V₁ ÷ T₁ = V₂ ÷ T₂.', `V₂ = ${v.toFixed(1)} × ${f(M.kelvin(t2), 2)} ÷ ${f(M.kelvin(t1), 2)} = <b>${f(a, 2)} L</b>.`, 'V₁ / T₁ = V₂ / T₂', [['V₁', `${v.toFixed(1)} L`], ['T₁', `${t1} °C`], ['T₂', `${t2} °C`], ['V₂', '?']]); },
      r => { const V = pick(r, [5.0, 10.0]), p = pick(r, [100, 150, 200]), a = M.moles(p, V, 298.15); return q('How many moles?', `A ${V.toFixed(1)} L container holds gas at ${p} kPa and 25 °C.`, 'How many moles of gas are in it?', a, 'mol', 'n = PV ÷ RT, with T = 298.15 K and R = 8.314.', `n = ${p} × ${V.toFixed(1)} ÷ (8.314 × 298.15) = <b>${f(a, 3)} mol</b>.`, 'n = PV / RT', [['P', `${p} kPa`], ['V', `${V.toFixed(1)} L`], ['T', '25 °C'], ['n', '?']]); },
      r => { const n = pick(r, [1.0, 2.0, 3.0]), V = pick(r, [10, 20, 25]), a = M.pressure(n, 303.15, V); return q('What pressure?', `${n.toFixed(2)} mol of gas is in a ${V}.0 L cylinder at 30 °C.`, 'What is the pressure?', a, 'kPa', 'P = nRT ÷ V, with T = 303.15 K.', `P = ${n.toFixed(2)} × 8.314 × 303.15 ÷ ${V}.0 = <b>${f(a, 0)} kPa</b>.`, 'P = nRT / V', [['n', `${n.toFixed(2)} mol`], ['V', `${V}.0 L`], ['T', '30 °C'], ['P', '?']]); },
      r => { const n = pick(r, [0.25, 0.5, 1.5, 2.0]), a = n * M.Vm; return q('At STP', `What volume does ${n} mol of oxygen take up at STP (0 °C, 100 kPa)?`, 'Volume?', a, 'L', 'At STP one mole of any gas is 22.71 L.', `V = ${n} × 22.71 = <b>${f(a, 1)} L</b>.`, 'V = n × 22.71', [['n', `${n} mol`], ['conditions', 'STP'], ['V', '?']]); },
      r => { const m = pick(r, [0.486, 1.22, 2.43]), a = m / 24.31 * M.Vm; return q('Gas from a reaction', `${m} g of magnesium reacts with excess hydrochloric acid: Mg + 2HCl → MgCl₂ + H₂.`, 'What volume of hydrogen forms, measured at STP?', a, 'L', 'Moles of Mg (mass ÷ 24.31), then the 1 : 1 ratio, then × 22.71.', `n(Mg) = ${m} ÷ 24.31 = ${f(m / 24.31, 4)} mol, so n(H₂) is the same. V = ${f(m / 24.31, 4)} × 22.71 = <b>${f(a, 3)} L</b>.`, 'mass → moles → ratio → volume', [['m(Mg)', `${m} g`], ['M(Mg)', '24.31 g/mol'], ['conditions', 'STP'], ['V(H₂)', '?']]); },
    ],
  });
  const eq = hi => () => {
    head('PV = nRT, step by step');
    ['1. Check the units: kPa, L, mol, K', '2. Rearrange for what you want', '3. Substitute', '4. Does the size make sense?'].forEach((t, i) => { box(150, 110 + i * 105, 700, 80, 14, hi === i ? '#2f6f8f' : '#24384c'); text(t, 500, 150 + i * 105, 26, WHITE, 'center', 800); });
  };
  const WHICH = [['Temperature', 'P₁V₁ = P₂V₂'], ['Pressure', 'V₁ ÷ T₁ = V₂ ÷ T₂'], ['Volume', 'P₁ ÷ T₁ = P₂ ÷ T₂'], ['None of P, V or T', 'P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂']];
  const which = `<h3>Which equation can I use?</h3><p class="small"><b>P₁V₁ = P₂V₂ only works if the temperature stays the same.</b> For a “before and after” question with no gas getting in or out, check what else stays the same.</p><table class="t"><tr><th>What stays the same</th><th>Use</th></tr>${WHICH.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><p class="small">Only one set of conditions, or asked for moles? Use <b>PV = nRT</b>. Temperatures are always in <b>kelvin</b>.</p>`;
  const pickEq = () => {
    head('which equation? check what stays the same');
    text('stays the same', 370, 100, 20, DIM, 'center', 800); text('use', 700, 100, 20, DIM, 'center', 800);
    WHICH.forEach(([a, b], i) => { const y = 125 + i * 110; box(150, y, 700, 84, 14, i === 0 ? '#2f6f8f' : '#24384c'); text(a, 370, y + 42, 24, WHITE, 'center', 700); text(b, 700, y + 42, 28, GOLD, 'center', 800); });
  };
  const worked = [
    { t: 'Pick the equation', p: '<p><b>P₁V₁ = P₂V₂ is only true when the temperature stays the same</b> and no gas gets in or out. Heat the gas while you squash it and the pressure ends up higher than it predicts.</p><p>So first ask: what stays the same? All four rows come from PV = nRT with n fixed: cross out whatever does not change.</p>', fig: pickEq },
    { t: 'Units first', p: '<p><em>What volume does 0.250 mol of gas fill at 20 °C and 101.3 kPa?</em></p><p>n = 0.250 mol ✓, P = 101.3 kPa ✓, T = 20 °C ✗ → <b>293.15 K</b>.</p>', fig: eq(0) },
    { t: 'Rearrange', p: '<p>We want V, so divide both sides of PV = nRT by P:</p><p><b>V = nRT ÷ P</b></p>', fig: eq(1) },
    { t: 'Substitute', p: '<p>V = 0.250 × 8.314 × 293.15 ÷ 101.3 = <b>6.01 L</b></p>', fig: eq(2) },
    { t: 'Sense check', p: '<p>A mole is about 23 to 25 L at everyday conditions, so a quarter of a mole should be about 6 L ✓</p>', fig: eq(3) },
  ];

  const calcAll = Les.withHelp(calc, worked), calcSide = calcAll.side;
  calcAll.side = () => calcSide() + which;
  G.start({ modes: { start, boyle, heat, charles, predict, calc: calcAll } });
})();
