// Burning Fuels Lab: the page. A first look at complete and incomplete combustion, leading to the Stage 6 Combustion Lab.
(function () {
  'use strict';
  const M = window.FuelModel, D = window.MassDraw, G = window.Stage, P = window.Poe, { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', PALE = '#cfe3ef', GOOD = '#7dffb0', RED = '#ff9b8f', c01 = D.clamp;
  const bench = () => box(0, 566, 1000, 74, 0, '#22384b');

  // ---- pictures ----------------------------------------------------------------------------
  const ATOM = { C: [21, '#4a5664', '#fff'], O: [19, '#ef5b4c', '#fff'], H: [12, '#f2f6f9', '#23323e'] };
  function atom(e, x, y, k) { const [r, c, t] = ATOM[e], s = r * (k || 1); dot(x, y, s + 1.5, 'rgba(0,0,0,.35)'); dot(x, y, s, c); text(e, x, y + 1, s * 1.05, t, 'center', 800); }
  // Offsets of the atoms in each molecule.
  const SHAPE = {
    methane: [['C', 0, 0], ['H', 0, -29], ['H', 0, 29], ['H', -29, 0], ['H', 29, 0]],
    propane: [['C', -38, 0], ['C', 0, 0], ['C', 38, 0], ['H', -38, -29], ['H', -38, 29], ['H', 0, -29], ['H', 0, 29], ['H', 38, -29], ['H', 38, 29], ['H', -67, 0], ['H', 67, 0]],
    O2: [['O', -17, 0], ['O', 17, 0]], CO2: [['O', -36, 0], ['C', 0, 0], ['O', 36, 0]], CO: [['C', -18, 0], ['O', 18, 0]], C: [['C', 0, 0]], H2O: [['O', 0, 0], ['H', -21, 15], ['H', 21, 15]],
  };
  const molecule = (n, x, y, k) => SHAPE[n].forEach(([e, dx, dy]) => atom(e, x + dx * (k || 1), y + dy * (k || 1), k));
  
  // Bunsen flame at (x, y), the top of the barrel. air: 0 to 1.
  function flame(x, y, air, clock, k) {
    const c = G.ctx, h = (230 - 60 * air) * (k || 1), blue = c01((air - 0.15) / 0.6), sway = Math.sin(clock * 3) * h * 0.05 * (1 - blue) + Math.sin(clock * 17) * 1.5 * blue;
    const cone = (hh, w, col, a, s) => { c.beginPath(); c.moveTo(x - w * 0.55, y); c.bezierCurveTo(x - w * 1.25, y - hh * 0.35, x - w * 0.5, y - hh * 0.75, x + s, y - hh); c.bezierCurveTo(x + w * 0.5, y - hh * 0.75, x + w * 1.25, y - hh * 0.35, x + w * 0.55, y); c.fillStyle = col; c.globalAlpha = a; c.fill(); c.globalAlpha = 1; };
    if (blue < 1) { D.glow(G, x, y - h * 0.5, h, '#ff9a2e', 0.5 * (1 - blue)); cone(h, 34 * (k || 1), '#ff9d2e', 0.9 * (1 - blue), sway); cone(h * 0.78, 24 * (k || 1), '#ffd55e', 0.95 * (1 - blue), sway * 0.8); cone(h * 0.45, 14 * (k || 1), '#fff3c4', 0.9 * (1 - blue), sway * 0.4); }
    if (blue > 0) { D.glow(G, x, y - h * 0.5, h * 0.9, '#3d7dff', 0.5 * blue); cone(h, 30 * (k || 1), '#4d8dff', 0.55 * blue, sway); cone(h * 0.45, 17 * (k || 1), '#bfe4ff', 0.9 * blue, 0); }
    if (air < 0.25) for (let i = 0; i < 9; i++) { const u = (clock * 0.3 + i / 9) % 1; c.globalAlpha = (1 - u) * 0.35 * (1 - air * 4); dot(x + sway + Math.sin(i * 2 + u * 5) * 10 * (1 + u), y - h - u * 90, 4 + 5 * u, '#3a3f45'); c.globalAlpha = 1; }
    return y - h;
  }
  function burner(x, y, air, k) { k = k || 1; box(x - 13 * k, y, 26 * k, 150 * k, 3, '#8fa3b0'); box(x - 19 * k, y + 100 * k, 38 * k, 34 * k, 4, '#b58a45'); const w = 18 * k * air; D.ellipse(G, x, y + 117 * k, 10 * k, 10 * k, '#5d4418'); if (air < 1) box(x - 10 * k + w, y + 106 * k, 20 * k - w, 22 * k, 2, '#b58a45'); box(x - 62 * k, y + 150 * k, 124 * k, 16 * k, 6, '#5d6f7d'); line([[x + 13 * k, y + 142 * k], [x + 120 * k, y + 150 * k], [x + 210 * k, y + 164 * k]], '#c06a35', 9 * k); }
  function beaker(x, y, w, h, level, colour) { D.shape(G, [[x - w / 2 + 4, y - h * level], [x + w / 2 - 4, y - h * level], [x + w / 2 - 4, y - 4], [x - w / 2 + 4, y - 4]], colour); line([[x - w / 2 - 6, y - h], [x - w / 2, y - h], [x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x + w / 2 + 6, y - h]], 'rgba(190,225,245,.8)', 4); }
  function thermo(x, y, T) { box(x - 5, y - 150, 10, 190, 5, 'rgba(235,245,250,.9)'); dot(x, y + 40, 10, '#e0433a'); const l = y + 36 - (T - 10) / 90 * 176; box(x - 2.5, l, 5, y + 40 - l, 2, '#e0433a'); }

  // ---- Start here --------------------------------------------------------------------------
  const intro = [
    { t: 'Fuels are mostly hydrocarbons', p: '<p>Natural gas, petrol, barbecue gas and candle wax are all <b>hydrocarbons</b>. They are made of only two elements: <b>hydrogen</b> and <b>carbon</b>.</p><p>Natural gas is mostly <b>methane</b>, CH₄: one carbon atom joined to four hydrogens. Barbecue gas is mostly <b>propane</b>, C₃H₈.</p>',
      fig(g) { molecule('methane', 280, 290, 2.6); text('methane, CH₄', 280, 440, 26); molecule('propane', 700, 290, 2.4); text('propane, C₃H₈', 700, 440, 26); text('dark = carbon     white = hydrogen', 500, 560, 20, PALE); },
      ask: ['Which two elements are in every hydrocarbon?', ['Carbon and oxygen', 'Hydrogen and carbon', 'Hydrogen and oxygen'], 1, 'The name tells you: hydro-carbon.'] },
    { t: 'Burning needs oxygen', p: '<p>Burning is a reaction with <b>oxygen</b> from the air. Scientists call it <b>combustion</b>.</p><p>The atoms swap partners. Each <b>carbon</b> wants <b>two</b> oxygen atoms, to make carbon dioxide. The <b>hydrogen</b> joins oxygen to make water.</p><p>Energy is given out as heat and light.</p>',
      fig(g, t) { const u = c01(((t % 8) - 1.5) / 3); react('methane', 1, 2, u, 500, 290, 1.7); text(u < 0.5 ? 'methane + oxygen' : 'carbon dioxide + water', 500, 560, 26, GOLD, 'center', 800); },
      ask: ['What gas in the air does a fire need?', ['Nitrogen', 'Oxygen', 'Carbon dioxide'], 1, 'Cut off the oxygen and the fire goes out.'] },
    { t: 'Plenty of oxygen: complete', p: '<p>If there is <b>plenty of oxygen</b>, every carbon atom gets its two oxygens. This is <b>complete combustion</b>.</p><ul><li>It makes only carbon dioxide and water.</li><li>The flame is <b>blue</b> and very hot.</li><li>You get all of the energy.</li></ul>',
      fig(g, t) { flame(300, 400, 1, t, 1.2); burner(300, 400, 1); [0, 1, 2].forEach(i => molecule('CO2', 680, 190 + i * 90, 1.2)); [0, 1, 2].forEach(i => molecule('H2O', 850, 185 + i * 90, 1.2)); text('carbon dioxide', 680, 470, 20); text('water', 850, 470, 20); } },
    { t: 'Not enough oxygen: incomplete', p: '<p>Now cut down the air. There isn’t enough oxygen to go around, so some carbon misses out. This is <b>incomplete combustion</b>.</p><ul><li>Carbon with <b>one</b> oxygen is <b>carbon monoxide</b>, CO. It is <b>poisonous</b>, and you can’t see or smell it.</li><li>Carbon with <b>none</b> is <b>soot</b>. Hot soot glows <b>yellow</b>.</li><li>You get less energy.</li></ul>',
      fig(g, t) { flame(300, 400, 0, t, 1.1); burner(300, 400, 0); molecule('CO2', 700, 170, 1.2); molecule('CO', 700, 270, 1.2); molecule('C', 640, 370, 1.2); molecule('C', 700, 385, 1.2); molecule('C', 755, 365, 1.2); text('2 oxygens: carbon dioxide', 700, 215, 19); text('1 oxygen: carbon monoxide', 700, 315, 19, RED); text('no oxygen: soot', 700, 430, 19, GOLD); },
      ask: ['A flame is yellow and leaves black marks. What does that tell you?', ['It has plenty of oxygen', 'It is short of oxygen', 'It is hotter than a blue flame'], 1, 'The black marks are carbon that didn’t get any oxygen.'] },
    { t: 'How do we know what it makes?', p: '<p>Most of the products are invisible, so scientists use tests.</p><table class="t"><tr><th>Test</th><th>Looks for</th></tr><tr><td>Cold white tile in the flame</td><td>Soot leaves a black mark</td></tr><tr><td>Cold glass above it</td><td>Water makes droplets</td></tr><tr><td>Limewater</td><td>Carbon dioxide turns it milky</td></tr><tr><td>Electronic meter</td><td>Carbon monoxide</td></tr></table><p>You will use all four on a Bunsen burner.</p>',
      fig(g, t) { [['tile', 160], ['glass', 390], ['lime', 620], ['co', 850]].forEach(([k, x], i) => { kit(k, x, 340, 1, 0, true); text(['soot', 'water', 'carbon dioxide', 'carbon monoxide'][i], x, 500, 21); }); } },
  ];

  // The atoms of n fuel molecules and some O2 slide from their old partners (left) to new ones (right). u: 0 to 1.
  function layout(list, cx, cy, w, k) { // list: molecule names -> [{ e, x, y }] and labels
    const size = { propane: 168, methane: 92, CO2: 124, CO: 90, O2: 88, H2O: 78, C: 62 }, rows = [[]]; let x = 0;
    list.forEach(n => { const s = size[n] * k; if (x + s > w && rows[rows.length - 1].length) { rows.push([]); x = 0; } rows[rows.length - 1].push([n, x + s / 2]); x += s; });
    const gap = 84 * k, out = [];
    rows.forEach((r, i) => { const wide = r[r.length - 1][1] + size[r[r.length - 1][0]] * k / 2; r.forEach(([n, px]) => SHAPE[n].forEach(([e, dx, dy]) => out.push({ e, x: cx - wide / 2 + px + dx * k, y: cy + (i - (rows.length - 1) / 2) * gap + dy * k }))); });
    return out;
  }
  const products = r => [...Array(r.co2).fill('CO2'), ...Array(r.co).fill('CO'), ...Array(r.soot).fill('C'), ...Array(r.water).fill('H2O'), ...Array(r.spareO2).fill('O2')];
  function react(key, n, o2, u, cx, cy, k, w) {
    const f = { ...M.FUELS[key], n }, r = M.burn(f, o2), e = u * u * (3 - 2 * u), a = layout([...Array(n).fill(key), ...Array(o2).fill('O2')], cx, cy, w || 560, k), b = layout(products(r), cx, cy, w || 560, k), used = new Set();
    if (u > 0.05 && u < 0.95) D.glow(G, cx, cy, 330, '#ff8a2e', Math.sin(u * Math.PI) * 0.45);
    a.forEach(p => { const j = b.findIndex((q, i) => q.e === p.e && !used.has(i)); used.add(j); const q = b[j]; p.tx = q.x; p.ty = q.y; });
    [...a].sort((p, q) => ATOM[q.e][0] - ATOM[p.e][0]).forEach(p => { const x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e; atom(p.e, x, y, k); });
    return r;
  }

  // ---- 1. Open the air hole ----------------------------------------------------------------
  // Draws one test. (x, y): centre of the picture. show: 0 to 1, how far the result has developed.
  function kit(k, x, y, show, air, icon) {
    const b = M.bunsen(air);
    if (k === 'tile') { box(x - 75, y - 34, 150, 26, 3, '#f4f6f7'); box(x - 75, y - 8, 150, 6, 2, '#c5ced5'); const s = b.soot / 0.07 * show; if (s > 0.02) for (let i = 0; i < 26; i++) { G.ctx.globalAlpha = 0.75 * s; D.ellipse(G, x + (D.rand(i) - 0.5) * 90 * (1 - D.rand(i + 40) * 0.4), y - 20 + (D.rand(i + 80) - 0.5) * 16, 11, 6, '#15181b'); G.ctx.globalAlpha = 1; } }
    if (k === 'glass') { const c = G.ctx; c.save(); c.translate(x, y - 50); c.scale(1, -1); beaker(0, 60, 130, 120, 0, 'rgba(0,0,0,0)'); c.restore(); for (let i = 0; i < 22; i++) { G.ctx.globalAlpha = show * 0.9; dot(x + (D.rand(i) - 0.5) * 112, y - 104 + D.rand(i + 30) * 96, 2.5 + 2.5 * D.rand(i + 60), '#bfe6ff'); G.ctx.globalAlpha = 1; } }
    if (k === 'lime') { const m = show; G.box(x - 22, y - 10, 44, 82, 18, `rgba(${200 + 45 * m | 0},${225 + 20 * m | 0},${240},${0.25 + 0.65 * m})`); line([[x - 24, y - 70], [x - 24, y + 58]], 'rgba(190,225,245,.8)', 4); line([[x + 24, y - 70], [x + 24, y + 58]], 'rgba(190,225,245,.8)', 4); G.ctx.beginPath(); G.ctx.arc(x, y + 56, 24, 0, Math.PI); G.ctx.strokeStyle = 'rgba(190,225,245,.8)'; G.ctx.lineWidth = 4; G.ctx.stroke(); line([[x, y - 110], [x, y + 46]], '#dff', 4); if (!icon) D.bubbles(G, x, y + 50, y - 6, 20, G.clock, 0.4); }
    if (k === 'co') { box(x - 66, y - 62, 132, 124, 12, '#e0a532'); box(x - 52, y - 46, 104, 50, 6, '#0b1a14'); D.digits(G, String(Math.round(b.ppm * show)), x + 40, y - 38, 34, b.ppm * show > 20 ? '#ff8d7e' : '#7dffb0'); text('ppm CO', x, y + 30, 18, '#33270a', 'center', 800); }
  }
  const TESTS = [['tile', 'Cold white tile', 'Soot'], ['glass', 'Cold glass', 'Water'], ['lime', 'Limewater', 'Carbon dioxide'], ['co', 'CO meter', 'Carbon monoxide']];
  const SAW = { tile: { closed: 'thick black soot', half: 'a thin grey film', open: 'stays clean' }, glass: { closed: 'droplets', half: 'droplets', open: 'droplets' }, lime: { closed: 'goes milky', half: 'goes milky', open: 'goes milky' }, co: { closed: '30 ppm', half: '18 ppm', open: '6 ppm' } };
  const POS = [['closed', 'Closed', 0], ['half', 'Half open', 0.5], ['open', 'Open', 1]];
  const bu = { air: 0, shown: 0, guess: null, test: null, t: 0, res: {}, q1: null, q2: null };
  const buAt = () => POS.find(p => p[2] === bu.air)[0];
  const buFull = p => TESTS.every(t => (bu.res[p] || {})[t[0]]);
  const burnerMode = {
    draw(dt) {
      bu.shown += (bu.air - bu.shown) * Math.min(1, dt * 4); bu.t += dt; const x = 330, k = bu.test;
      bench(); const top = flame(x, 412, bu.shown, G.clock), show = c01(bu.t / 1.8); burner(x, 412, bu.shown);
      if (k === 'tile') { kit('tile', x, 412 - 95, show, bu.air); line([[x + 75, 300], [x + 190, 280]], '#9fb0bc', 7); }
      if (k === 'glass') kit('glass', x, top - 14, show, bu.air);
      if (k === 'lime') { D.shape(G, [[x - 60, top - 20], [x + 60, top - 20], [x + 12, top - 70], [x - 12, top - 70]], 'rgba(190,225,245,.2)', 'rgba(190,225,245,.8)', 3); line([[x, top - 70], [x, top - 96], [690, top - 96], [690, 250]], '#dff', 4); kit('lime', 690, 360, show, bu.air); }
      if (k === 'co') { kit('co', 690, 330, show, bu.air); line([[624, 330], [x + 40, top - 40]], '#5d6f7d', 6); dot(x + 40, top - 40, 9, '#33424f'); }
      if (G.on('labels')) { text(`Air hole ${POS.find(p => p[2] === bu.air)[1].toLowerCase()}`, x, 604, 21, GOLD, 'center', 800); line([[x + 22, 529], [x + 90, 500]], PALE, 2); text('air hole', x + 130, 496, 18, PALE); if (k) text(`${TESTS.find(t => t[0] === k)[1]}: ${show < 0.9 ? 'testing…' : SAW[k][buAt()]}`, 690, 520, 22, '#fff', 'center', 700); }
      if (G.on('numbers')) text(`about ${M.bunsen(bu.air).tempC} °C`, 860, 60, 22, PALE);
    },
    side() {
      const at = buAt(), r = bu.res[at] || {}, both = buFull('closed') && buFull('open');
      let h = `<h2>Open the air hole</h2><p>Turning the collar of a Bunsen burner changes how much <b>air</b> mixes with the gas.</p><h3>1. Predict: which flame will leave black soot on a cold tile?</h3>${chips('guess', bu.guess, [['closed', 'Air hole closed (yellow flame)'], ['open', 'Air hole open (blue flame)'], ['both', 'Both the same']], { off: Object.keys(bu.res).length > 0 })}`;
      if (!bu.guess) return h + '<p class="small muted">Choose a prediction to start testing.</p>';
      h += `<h3>2. Set the air hole</h3>${chips('air', bu.air, POS.map(p => [p[2], p[1]]))}<h3>3. Run all four tests</h3>${chips('test', bu.test, TESTS.map(t => [t[0], t[1] + (r[t[0]] ? ' ✓' : '')]))}`;
      h += `<table class="t"><tr><th>Air hole</th>${TESTS.map(t => `<th>${t[2]}</th>`).join('')}</tr>${POS.map(p => `<tr><td>${p[1]}</td>${TESTS.map(t => `<td>${(bu.res[p[0]] || {})[t[0]] ? SAW[t[0]][p[0]] : '…'}</td>`).join('')}</tr>`).join('')}</table>`;
      if (!both) return h + `<p class="small muted">Fill in the rows for <b>closed</b> and <b>open</b>. Half open is optional.</p>`;
      h += fb(bu.guess === 'closed' ? 'good' : 'info', `${bu.guess === 'closed' ? 'You predicted it.' : 'Not what you predicted.'} The closed, yellow flame left soot. The blue one left the tile clean.`);
      h += `<h3>4. Explain: why did the closed flame make soot?</h3>${chips('qa', bu.q1, [['cold', 'The gas was a different kind'], ['oxygen', 'Some carbon got no oxygen'], ['water', 'It made more water']], { stack: true })}`;
      if (bu.q1) h += bu.q1 === 'oxygen' ? fb('good', 'Yes. Less air means less oxygen, so some carbon is left over as soot.') : fb('bad', bu.q1 === 'cold' ? 'It is the same gas from the same tap. What did you change?' : 'Check the table. Both flames made water.');
      if (bu.q1 === 'oxygen') { h += `<h3>Does the clean blue flame make nothing?</h3>${chips('qb', bu.q2, [['yes', 'Right, clean means no products'], ['no', 'No, it makes water and carbon dioxide']], { stack: true })}`; if (bu.q2) h += bu.q2 === 'no' ? fb('good', 'Yes. You just can’t see them.') + G.finished('you have tested the flame', 'More air means complete combustion: a hot, blue, clean flame. Less air means incomplete combustion: soot and more carbon monoxide.') + row(btn('data-mode="atoms"', 'Next: share the oxygen')) : fb('bad', 'Look at the open row of your table again. Two of the tests found something.'); }
      return h;
    },
    click(d) {
      if (d.guess && !Object.keys(bu.res).length) bu.guess = d.guess;
      if (d.air !== undefined) { bu.air = +d.air; bu.test = null; }
      if (d.test && bu.guess) { bu.test = d.test; bu.t = 0; const a = buAt(); (bu.res[a] = bu.res[a] || {})[d.test] = true; }
      if (d.qa) bu.q1 = d.qa;
      if (d.qb) bu.q2 = d.qb;
      if (d.again) Object.assign(bu, { air: 0, guess: null, test: null, res: {}, q1: null, q2: null });
    },
  };

  // ---- 2. Share the oxygen -----------------------------------------------------------------
  const at = { fuel: 'methane', o2: 3, u: 0, on: false, burnt: false, done: { methane: {}, propane: {} } };
  const SAY = r => [[r.co2, 'carbon dioxide'], [r.co, 'carbon monoxide'], [r.soot, 'carbon (soot)'], [r.water, 'water'], [r.spareO2, 'spare oxygen']].filter(x => x[0]).map(x => `${x[0]} ${x[1]}`).join(', ');
  const atomMode = {
    draw(dt) {
      const f = M.FUELS[at.fuel];
      if (at.on) { at.u = Math.min(1, at.u + dt / 2.6); if (at.u >= 1) { at.on = false; at.burnt = true; const r = M.burn(f, at.o2); M.GOALS.forEach(g => { if (g[2](r)) at.done[at.fuel][g[0]] = true; }); G.render(); } }
      const r = react(at.fuel, f.n, at.o2, at.u, 500, 270, 1.25, 720); text(at.u < 0.5 ? 'Before burning' : 'After burning', 500, 34, 26, GOLD, 'center', 800);
      if (G.on('labels')) { if (at.burnt) { const e = r.soot ? 'soot' : r.co ? 'co' : 'co2'; D.wrap(G, SAY(r), 500, 530, 900, 22, '#fff'); text(e === 'co2' ? 'complete combustion' : 'incomplete combustion', 500, 595, 26, e === 'co2' ? GOOD : RED, 'center', 800); } else { text(`${f.n} ${f.name} + ${at.o2} oxygen molecules`, 500, 530, 22); text('dark = carbon    white = hydrogen    red = oxygen', 500, 595, 18, PALE); } }
    },
    side() {
      const f = M.FUELS[at.fuel], [lo, hi] = M.range(f), r = M.burn(f, at.o2), all = Object.values(at.done).every(x => M.GOALS.every(g => x[g[0]]));
      let h = `<h2>Share the oxygen</h2><p>You decide how much oxygen the fuel gets. Can you make each set of products?</p>${chips('fuel', at.fuel, Object.entries(M.FUELS).map(([k, v]) => [k, `${v.n} × ${v.name}`]), { off: at.on })}
        <table class="t"><tr><th>Goal</th><th>methane</th><th>propane</th></tr>${M.GOALS.map(g => `<tr><td>${g[1]}</td><td>${at.done.methane[g[0]] ? '✓' : '…'}</td><td>${at.done.propane[g[0]] ? '✓' : '…'}</td></tr>`).join('')}</table>
        <h3>Oxygen molecules (O₂): ${at.o2}</h3>${row(btn('data-o="-1"', '− 1', true, at.o2 <= lo || at.on), btn('data-o="1"', '+ 1', true, at.o2 >= hi || at.on), btn('data-burn="1"', at.on ? 'Burning…' : at.burnt ? 'Burn it again' : 'Burn it', false, at.on))}
        <div class="fb info"><b>Who gets the oxygen first?</b><br>1. Hydrogen: 2 H + 1 O makes water.<br>2. Then each carbon gets one O (carbon monoxide).<br>3. If any is left, carbons get a second O (carbon dioxide).</div>`;
      if (at.burnt) h += fb(r.soot || r.co ? 'info' : 'good', `You made ${SAY(r)}. ${r.soot ? 'Some carbon got no oxygen at all.' : r.co ? 'No carbon was left alone, but at least one only got one oxygen.' : r.spareO2 ? 'Every carbon got two oxygens, and there was some to spare. In real life you want a little extra like this.' : 'Every carbon got exactly two oxygens.'}`);
      else h += '<p class="small muted">Before you burn it, count the oxygen atoms and predict what you will get.</p>';
      if (all) h += G.finished('you have made every product with both fuels', `Two methanes needed 4 oxygen molecules to burn completely and one propane needed 5. Bigger fuel molecules need more oxygen each. The same fuel gave three different results, just by changing the oxygen.`) + row(btn('data-mode="predict"', 'Next: predict and test'));
      return h;
    },
    click(d) {
      if (d.fuel) Object.assign(at, { fuel: d.fuel, o2: 3, u: 0, burnt: false });
      if (d.o) { at.o2 += +d.o; at.u = 0; at.burnt = false; }
      if (d.burn) { at.u = 0; at.burnt = false; at.on = true; }
      if (d.again) Object.assign(at, { fuel: 'methane', o2: 3, u: 0, burnt: false, done: { methane: {}, propane: {} } });
    },
  };
  const atomHelp = [
    { t: 'Worked example: methane with 3 O₂', p: '<p>Two methane molecules (2 C and 8 H) burn with <b>3</b> oxygen molecules. <b>What do they make?</b></p><p>First count the oxygen <b>atoms</b>. Each O₂ has two, so 3 × 2 = <b>6 O</b>.</p>', fig(g) { react('methane', 2, 3, 0, 500, 270, 1.25, 720); text('2 C,  8 H,  6 O', 500, 540, 28, GOLD, 'center', 800); } },
    { t: 'Hydrogen goes first', p: '<p>Water is H₂O: 2 H for each O.</p><p>8 H makes <b>4 water</b>, and uses 4 O.</p><p>6 − 4 = <b>2 O</b> left for the carbon.</p>', fig(g) { [0, 1, 2, 3].forEach(i => molecule('H2O', 260 + i * 160, 250, 1.6)); atom('C', 380, 420, 1.6); atom('C', 460, 420, 1.6); atom('O', 560, 420, 1.6); atom('O', 640, 420, 1.6); text('left over: 2 C and 2 O', 500, 540, 28, GOLD, 'center', 800); }, ask: ['Two carbons have to share 2 O. What will they make?', ['1 carbon dioxide and 1 soot', '2 carbon monoxide', '2 soot'], 1, 'Each carbon gets one before any carbon gets a second.'] },
    { t: 'The answer', p: '<p>2 methane + 3 oxygen → <b>2 carbon monoxide + 4 water</b></p><p>No carbon got two oxygens, so this is <b>incomplete</b> combustion. One more O₂ would fix it.</p><p class="small">2CH₄ + 3O₂ → 2CO + 4H₂O</p>', fig(g, t) { react('methane', 2, 3, c01((t - 0.5) / 2.5), 500, 270, 1.25, 720); text('2 CO and 4 H₂O', 500, 540, 28, GOLD, 'center', 800); } },
  ];

  // ---- 3. Predict and test -----------------------------------------------------------------
  function room(g, s, x, w, open, co, name) {
    box(x, 110, w, 380, 6, '#26405a'); box(x, 490, w, 12, 0, '#8b6b48'); const wx = x + w - 100; box(wx, 170, 76, 100, 3, open ? '#0b1726' : '#5d88a8'); G.ctx.strokeStyle = '#dfe8ee'; G.ctx.lineWidth = 5; G.ctx.strokeRect(wx, 170, 76, 100);
    if (open) { D.arrow(G, wx + 60, 200, wx - 30, 200, '#9fd8ff', 5); D.arrow(G, wx - 30, 244, wx + 60, 244, '#b7c4ce', 5); } else line([[wx + 38, 170], [wx + 38, 270]], '#dfe8ee', 4);
    box(x + 40, 400, 120, 90, 6, '#58656f'); [0, 1, 2].forEach(i => D.flame && flame(x + 68 + i * 32, 470, open ? 1 : 1 - 0.95 * s.p, s.clock + i, 0.2)); G.ctx.strokeStyle = '#9fb0bc'; G.ctx.lineWidth = 3; G.ctx.strokeRect(x + 52, 416, 96, 62);
    const n = Math.round(co); for (let i = 0; i < n; i++) { const px = x + 30 + D.rand(i + (open ? 90 : 0)) * (w - 60) + Math.sin(s.clock * 0.7 + i) * 9, py = 140 + D.rand(i + 300) * 240 + Math.cos(s.clock * 0.6 + i) * 9; molecule('CO', px, py, 0.5); } text(name, x + w / 2, 82, 22, PALE);
  }
  const rounds = [
    { title: 'Race to heat the water', intro: 'Two Bunsen burners use gas at the same rate. The left one has its air hole <b>closed</b> (yellow flame). The right one has it <b>open</b> (blue flame).', ask: 'which will heat its water faster?', go: 'Light both', secs: 8,
      options: [['yellow', 'The yellow flame. It is bigger and brighter'], ['blue', 'The blue flame'], ['same', 'The same. They use the same gas']], right: 'blue',
      draw(g, s) { bench(); [[270, 0, 32], [730, 1, 52]].forEach(([x, air, rise]) => { if (s.p > 0) flame(x, 470, air, s.clock, 0.62); burner(x, 470, air, 0.58); line([[x - 95, 566], [x - 85, 330], [x + 85, 330], [x + 95, 566]], '#7f909c', 6); const T = 20 + rise * s.p; beaker(x, 326, 150, 140, 0.68, 'rgba(120,185,225,.6)'); thermo(x, 262, T); if (air === 0 && s.p) { G.ctx.globalAlpha = s.p * 0.9; D.ellipse(G, x, 326, 62, 7, '#111'); G.ctx.globalAlpha = 1; } if (G.on('numbers')) text(`${Math.round(T)} °C`, x + 130, 250, 28, '#fff', 'center', 800); if (G.on('labels')) text(air ? 'air hole open' : 'air hole closed', x, 604, 20, PALE); }); },
      saw: 'The water over the blue flame warmed up much faster. The yellow flame also left soot on the bottom of its beaker.',
      why: [['big', 'The blue flame used more gas', 'Both used gas at the same rate.'], ['energy', 'Complete combustion releases more energy from the same gas'], ['colour', 'Blue is a hotter colour, so it must be hotter', 'It is hotter, but what makes it hotter? Think about what happens to the carbon.']], whyRight: 'energy',
      because: 'Energy is released when carbon joins oxygen. Carbon that leaves as CO or soot hasn’t finished reacting, so some energy is wasted. For methane, making only CO gives about two thirds of the energy, and making only soot gives a bit over half.' },
    { title: 'Is clean the same as nothing?', intro: 'This burner has its air hole open. The flame is blue and leaves no soot. A cold glass is held above it, and some of the gas is bubbled through limewater.', ask: 'what will you see?', go: 'Start the test', secs: 7,
      options: [['none', 'Nothing. A clean flame makes nothing'], ['two', 'Droplets on the glass, and the limewater goes milky'], ['black', 'Black marks on the glass']], right: 'two',
      draw(g, s) { bench(); const top = flame(330, 440, 1, s.clock, 0.9); burner(330, 440, 1, 0.76); kit('glass', 330, top - 12, s.p, 1); line([[330, top - 124], [330, 90], [700, 90], [700, 260]], '#dff', 4); kit('lime', 700, 370, s.p, 1); if (G.on('labels')) { text('cold glass', 200, 250, 20, PALE); text('limewater', 800, 390, 20, PALE); } },
      saw: 'Water droplets formed on the glass, and the limewater turned milky.',
      why: [['air', 'They were in the air already', 'There is a little of each in air, but not enough to do this so quickly.'], ['atoms', 'The carbon and hydrogen in the fuel have to go somewhere'], ['dirty', 'The gas was dirty', 'Pure methane does exactly the same. Which atoms are in methane?']], whyRight: 'atoms',
      because: 'Atoms are never destroyed. The hydrogen ends up in <b>water</b> and the carbon ends up in <b>carbon dioxide</b>. That is why even a perfect flame adds a greenhouse gas to the air.' },
    { title: 'Small molecules, big molecules', intro: 'Two fuels burn in the same still air. Methane has 1 carbon in each molecule. Candle wax has about 25.', ask: 'which will make more soot?', go: 'Light both', secs: 7,
      options: [['meth', 'Methane'], ['wax', 'Candle wax'], ['same', 'The same']], right: 'wax',
      draw(g, s) { bench(); const on = s.p > 0; if (on) flame(260, 420, 0.75, s.clock, 0.8); burner(260, 420, 0.75, 0.88); D.candle(G, 740, 566, 74, 170, 0, on, s.clock); [[260, 0, 0.06], [740, 1, 1]].forEach(([x, w, k]) => { const y = w ? 300 : 230; box(x - 80, y - 26, 160, 24, 3, '#f4f6f7'); for (let i = 0; i < 30; i++) { G.ctx.globalAlpha = 0.7 * s.p * k; D.ellipse(G, x + (D.rand(i) - 0.5) * 100, y - 14 + (D.rand(i + 80) - 0.5) * 16, 12, 6, '#15181b'); G.ctx.globalAlpha = 1; } }); if (G.on('labels')) { text('methane, CH₄', 260, 604, 21, PALE); text('candle wax, about C₂₅H₅₂', 740, 604, 21, PALE); text('cold white tile', 260, 180, 18, PALE); text('cold white tile', 740, 250, 18, PALE); } if (G.on('numbers')) { text('needs 2 O₂ for each molecule', 260, 120, 20, GOLD); text('needs 38 O₂ for each molecule', 740, 120, 20, GOLD); } },
      saw: 'The candle left a black patch of soot. The methane tile stayed almost clean.',
      why: [['more', 'Each big molecule needs far more oxygen, and it can’t all get there in time'], ['colour', 'Wax has a black dye in it', 'White candles make black soot too.'], ['cold', 'The candle isn’t burning properly', 'This is how every candle burns. Look at how much oxygen each molecule needs.']], whyRight: 'more',
      because: 'One methane needs 2 oxygen molecules. One wax molecule needs 38. In the middle of a candle flame there isn’t enough oxygen, so tiny bits of carbon are left. They glow yellow, and that is the light you see.' },
    { title: 'Window open, window shut', intro: 'Two rooms have the same gas heater. One has a window open. The other is sealed up tight to keep the warmth in.', ask: 'what will happen to the carbon monoxide (CO)?', go: 'Run both heaters', secs: 10,
      options: [['shut', 'It will build up in the sealed room'], ['open', 'It will build up in the room with the open window'], ['none', 'Neither will make any. They burn the same gas']], right: 'shut',
      draw(g, s) { room(g, s, 40, 440, true, 2 * s.p, 'window open'); room(g, s, 520, 440, false, 46 * s.p * s.p, 'sealed room'); if (G.on('labels')) { text(s.p > 0.6 ? 'blue flame' : '', 260, 530, 20, '#8fb8ff'); text(s.p > 0.6 ? 'yellow flame, lots of CO' : '', 740, 530, 20, RED); text('dark + red pair = carbon monoxide', 500, 604, 18, PALE); } },
      saw: 'In the sealed room the flame slowly turned yellow, and carbon monoxide filled the air.',
      why: [['leak', 'Gas leaked from the heater', 'Both heaters are the same. What is different about the rooms?'], ['oxygen', 'The heater used up the oxygen, so combustion became incomplete'], ['warm', 'Warm air turns into carbon monoxide', 'CO has carbon in it. Where did the carbon come from?']], whyRight: 'oxygen',
      because: 'The heater was fine at first. As the oxygen ran low, more carbon only got one oxygen. The carbon monoxide had no way out either. You can’t see or smell it, so the people inside wouldn’t know.' },
  ];

  // ---- 4. Stay safe ------------------------------------------------------------------------
  const scene = (what, lines, prop) => (g, s) => {
    const bad = s.pick && !s.ok, n = s.pick ? (s.ok ? Math.max(0, 26 - s.t * 12) : Math.min(60, 26 + s.t * 16)) : 26; box(70, 90, 860, 400, 10, '#26405a');
    if (prop === 'heater') { box(420, 372, 160, 118, 6, '#58656f'); for (let i = 0; i < 4; i++) flame(446 + i * 36, 474, s.ok ? 1 : 0.1, s.clock + i, 0.28); G.ctx.strokeStyle = '#9fb0bc'; G.ctx.lineWidth = 3; G.ctx.strokeRect(432, 386, 136, 92); }
    if (prop === 'bbq' && !s.ok) { D.glow(G, 500, 440, 120, '#ff6a2c', 0.5); D.shape(G, [[440, 420], [560, 420], [535, 462], [465, 462]], '#33424f'); for (let i = 0; i < 7; i++) D.ellipse(G, 456 + i * 15, 418, 10, 7, i % 2 ? '#ff7a3c' : '#c93f22'); line([[465, 462], [450, 490]], '#33424f', 5); line([[535, 462], [550, 490]], '#33424f', 5); }
    for (let i = 0; i < n; i++) molecule('CO', 110 + D.rand(i) * 780 + Math.sin(s.clock * 0.7 + i) * 10, 130 + D.rand(i + 300) * 320 + Math.cos(s.clock * 0.6 + i) * 10, 0.55);
    box(250, 240, 500, 100, 12, 'rgba(11,23,38,.88)'); text(s.pick ? (s.ok ? lines[1] : lines[2]) : lines[0], 500, 290, 25, s.pick ? (bad ? RED : GOOD) : '#fff', 'center', 800); text(what, 500, 530, 22, PALE); if (G.on('labels')) text('You are seeing the carbon monoxide here. In real life it is invisible.', 500, 590, 19, GOLD);
  };
  const safe = [
    { title: 'Barbecue in the rain', story: 'You are camping. It starts to rain, and the charcoal barbecue is still hot. Someone wants to bring it into the tent to stay warm.', ask: 'What do you say?',
      options: [['“Leave it outside, even if the flames are out”', 'Glowing charcoal keeps making carbon monoxide for hours. People have died this way in tents.', true], ['“OK, if we zip the tent up to keep the heat in”', 'That traps the gas and cuts off the oxygen. It is the most dangerous choice.'], ['“OK, the flames are out so it’s safe”', 'It is still burning. Red-hot charcoal is mostly carbon with very little air, so it makes a lot of CO.']], draw: scene('inside the tent', ['What should they do?', 'Clean air', 'CO is building up'], 'bbq') },
    { title: 'Everyone has a headache', story: 'It is a cold night with the gas heater on and the windows shut. Two people have headaches and feel dizzy and sleepy.', ask: 'What should they do first?',
      options: [['Go to bed and see how they feel tomorrow', 'Those are signs of carbon monoxide poisoning. Falling asleep in the room could kill them.'], ['Get everyone outside into fresh air, then call 000', 'Fresh air first. Then get help, and don’t go back in until it has been checked.', true], ['Take a painkiller and turn the heater up', 'That hides the warning sign and makes more CO.']], draw: scene('the lounge room', ['Headache, dizzy, sleepy', 'Out in fresh air', 'Still breathing CO'], 'heater') },
    { title: 'The flame has changed colour', story: 'A gas heater used to burn blue. This winter its flame is lazy and yellow, and there is a black mark on the wall above it.', ask: 'What does it need?',
      options: [['Nothing. Yellow looks warmer', 'Yellow means soot, and where there is soot there is usually CO.'], ['A clean of the wall', 'The mark is a clue, not the problem. It would come straight back.'], ['Turn it off and have a gas fitter service it', 'Yellow flame and soot mean it isn’t getting enough air. Dust or a blocked vent is a common cause.', true]], draw: scene('the lounge room', ['Yellow flame, black mark', 'Fixed: blue flame again', 'Still making CO'], 'heater') },
    { title: 'Which alarm?', story: 'A family with a gas heater already has smoke alarms. They want to be warned about carbon monoxide as well.', ask: 'What should they buy?',
      options: [['Nothing. The smoke alarm will do it', 'Smoke alarms detect tiny particles. Carbon monoxide is a gas, and there may be no smoke at all.'], ['A carbon monoxide alarm', 'It has a sensor for CO, and it goes off before most people would feel ill.', true], ['Nothing. They would smell it', 'Carbon monoxide has no smell. The smell of a gas leak is something added to the fuel, and it burns away.']], draw: scene('the family home', ['Invisible and no smell', 'Warned in time', 'No warning'], 'heater') },
  ];

  const { tab, withHelp } = window.Lesson;
  G.start({ modes: {
    start: tab(intro, ['Test a real flame', 'data-mode="burner"']), burner: burnerMode, atoms: withHelp(atomMode, atomHelp),
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested four ideas about burning', 'Every time, it came down to how much oxygen each carbon atom could get.'], next: ['Next: stay safe', 'safe'] }),
    safe: P.cases({ title: 'Stay safe', word: 'Situation', list: safe, done: ['you know how to stay safe', 'Let air in, get heaters serviced, watch for yellow flames, and get out if people feel sick. Ready for equations and more flames? Try the Stage 6 <a href="../chemistry-labs/combustion/" target="_blank" rel="noopener">Combustion Lab</a>.'] }),
  } });
})();
