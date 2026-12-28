// Trend Explorer: the page.
(function () {
  'use strict';
  const M = window.TrendModel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot, shuffle } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', PINK = '#ff9ecb', BLUE = '#6fc3ff', WHITE = '#eef6fb', INNER = '#8796a8';
  const BAR = { radius: '#4aa8d8', ie: '#e8a33d', en: '#b384e0', ionR: '#ff8f7a' };
  const head = t => text(t, 500, 30, 23, GOLD, 'center', 800);
  const E = M.by;
  const SUP = { '-3': '³⁻', '-2': '²⁻', '-1': '⁻', 1: '⁺', 2: '²⁺', 3: '³⁺' };
  const ionSym = e => e.sym + (SUP[e.charge] || '');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const signed = c => (c > 0 ? `+${c}` : c < 0 ? `−${-c}` : '0');
  const val = (e, p) => { const v = M.PROPS[p].of(e); return v === null ? '—' : p === 'en' ? v.toFixed(2) : String(v); };
  const valUnit = (e, p) => (M.PROPS[p].of(e) === null ? 'no value' : `${val(e, p)} ${M.PROPS[p].unit}`.trim());
  const ease = t => t * t * (3 - 2 * t);
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

  // ---- an atom drawn as shells ---------------------------------------------------------------------
  // o: { x, y, R (outer ring, px), Z, electrons, label, pull, faded, turn, dashed }
  function atom(o) {
    const c = G.ctx, shells = M.shells(o.electrons === undefined ? o.Z : o.electrons), n = shells.length;
    const nuc = Math.max(9, Math.min(24, o.R * 0.24));
    c.save(); if (o.faded) c.globalAlpha = 0.4;
    c.fillStyle = 'rgba(111,195,255,.08)'; c.beginPath(); c.arc(o.x, o.y, o.R, 0, 7); c.fill();
    shells.forEach((count, i) => {
      const r = nuc + (o.R - nuc) * (i + 1) / n, last = i === n - 1;
      c.strokeStyle = last ? '#4d7696' : '#34506b'; c.lineWidth = 1.5; c.setLineDash(o.dashed && last ? [5, 6] : []); c.beginPath(); c.arc(o.x, o.y, r, 0, 7); c.stroke(); c.setLineDash([]);
      const size = Math.max(2.5, Math.min(6.5, o.R / 22));
      for (let k = 0; k < count; k++) {
        const a = -Math.PI / 2 + k / count * Math.PI * 2 + (o.turn || 0) / (i + 1);
        dot(o.x + r * Math.cos(a), o.y + r * Math.sin(a), size, last ? BLUE : INNER);
      }
    });
    dot(o.x, o.y, nuc, '#e8645a');
    text(`+${o.Z}`, o.x, o.y + 1, Math.max(10, nuc * 0.85), '#fff', 'center', 800);
    if (o.pull) {
      // two arrows from the outer shell towards the nucleus: thicker means a stronger pull
      const w = 2 + Math.min(12, Math.sqrt(o.pull) * 4.2);
      [-1, 1].forEach(side => {
        const x1 = o.x + side * (o.R - 3), x2 = o.x + side * (nuc + 5), head = Math.min(w + 5, Math.abs(x1 - x2) * 0.6);
        if (Math.abs(x1 - x2) < 8) return;
        c.fillStyle = GOLD; c.beginPath();
        c.moveTo(x1, o.y - w / 2); c.lineTo(x2 + side * head, o.y - w / 2); c.lineTo(x2 + side * head, o.y - w); c.lineTo(x2, o.y);
        c.lineTo(x2 + side * head, o.y + w); c.lineTo(x2 + side * head, o.y + w / 2); c.lineTo(x1, o.y + w / 2); c.fill();
      });
    }
    c.restore();
    if (o.label) text(o.label, o.x, o.y + o.R + 24, 20, o.faded ? DIM : WHITE, 'center', 800);
  }
  const coreLine = e => `${e.Z} protons − ${M.inner(e)} inner electrons = core charge +${M.coreCharge(e)}`;

  // ---- the table with bar heights ------------------------------------------------------------------
  const COLS = { 1: 54, 2: 144, 13: 334, 14: 426, 15: 518, 16: 610, 17: 702, 18: 794 };
  const CW = 80, DX = 16, DY = 22, RH = 70, Y0 = 226;
  const cell = e => ({ x: COLS[e.group] + (6 - e.period) * 15, y: Y0 + (e.period - 1) * RH });
  const height = (e, p) => (p === 'block' ? 6 : M.PROPS[p].of(e) === null ? 3 : 6 + 124 * M.PROPS[p].of(e) / M.PROPS[p].max);
  const barColour = (e, p) => (p === 'block' ? (e.block === 's' ? '#e8645a' : '#4aa8d8') : M.PROPS[p].of(e) === null ? '#40566b' : p === 'ionR' ? (e.charge > 0 ? '#ff8f7a' : '#5fc7a0') : BAR[p]);
  function poly(pts, fill, edge) { const c = G.ctx; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2.5; c.stroke(); } }
  function bar(x, y, h, colour, chosen) {
    poly([[x, y], [x + CW, y], [x + CW, y - h], [x, y - h]], colour);
    poly([[x + CW, y], [x + CW + DX, y - DY], [x + CW + DX, y - h - DY], [x + CW, y - h]], shade(colour.startsWith('#') ? colour : '#40566b', 0.66));
    poly([[x, y - h], [x + CW, y - h], [x + CW + DX, y - h - DY], [x + DX, y - h - DY]], shade(colour.startsWith('#') ? colour : '#40566b', 1.22), chosen ? '#ffffff' : null);
  }
  function table(p, chosen) {
    for (let period = 1; period <= 6; period++) {
      if (p === 'block' && period >= 4) {
        const x = 236 + (6 - period) * 15, y = Y0 + (period - 1) * RH;
        bar(x, y, 6, '#c9a24a'); text(period === 4 ? 'd block' : 'd', x + 46, y - 17, 13, '#201a08', 'center', 800);
      }
      M.ELEMENTS.filter(e => e.period === period).forEach(e => {
        const { x, y } = cell(e), h = height(e, p), sel = chosen && chosen.sym === e.sym;
        bar(x, y, h, barColour(e, p), sel);
        text(p === 'ionR' && e.charge ? ionSym(e) : e.sym, x + DX / 2 + CW / 2, y - h - DY / 2, 16, '#08131f', 'center', 800);
        if (G.on('values') && p !== 'block' && h > 20 && M.PROPS[p].of(e) !== null) text(val(e, p), x + CW / 2, y - h + 11, 13, '#08131f', 'center', 700);
      });
      text(`period ${period}`, 3, Y0 + (period - 1) * RH - 6, 11, DIM, 'left', 700);
    }
    [1, 2, 13, 14, 15, 16, 17, 18].forEach(g => text(`group ${g}`, COLS[g] + CW / 2 + 4, Y0 + 5 * RH + 22, 13, DIM, 'center', 700));
    if (p !== 'block') text('transition', 276, Y0 + 5 * RH - 6, 12, '#5f7890'), text('metals not shown', 276, Y0 + 5 * RH + 8, 12, '#5f7890');
  }
  // the element under a point, taking the front rows first
  function hit(px, py, p) {
    const list = M.ELEMENTS.slice().sort((a, b) => b.period - a.period);
    return list.find(e => { const { x, y } = cell(e), h = height(e, p); return px >= x && px <= x + CW + 6 && py >= y - h - DY && py <= y; });
  }

  // ---- 0. walkthrough ------------------------------------------------------------------------------
  const two = (a, b, note, o) => (g, t) => {
    [[a, 260], [b, 740]].forEach(([s, x]) => { const e = E(s); atom(Object.assign({ x, y: 330, R: e.radius * 0.95, Z: e.Z, label: `${e.name}, ${e.radius} pm`, pull: G.on('pull') ? M.pull(e) : 0, turn: t * 0.25 }, o)); if (G.on('core')) text(coreLine(e), x, 575, 15, DIM); });
    head(note);
  };
  const intro = [
    { t: 'Rows, columns and blocks', p: '<p>A <b>period</b> is a row. Elements in a period have their outer electrons in the same <b>shell</b> (energy level).</p><p>A <b>group</b> is a column. Elements in a group have the same number of <b>outer electrons</b>, so they behave alike.</p><p>A <b>block</b> (s, p, d, f) says which type of sublevel the last electron went into.</p>',
      fig: () => { head('red: s block. blue: p block. gold: d block'); table('block'); },
      ask: ['Sodium and chlorine are both in period 3. So they have the same…', ['number of outer electrons', 'number of shells', 'number of protons'], 1, 'Three shells each. Their outer electron counts differ: 1 and 7.'] },
    { t: 'Height shows the number', p: '<p>Here each bar’s <b>height</b> is the size of that atom, the <b>atomic radius</b>, in picometres (a million millionths of a metre).</p><p>Tall bar, big atom.</p>',
      fig: () => { head('atomic radius'); table('radius'); },
      ask: ['Where are the biggest atoms?', ['Top right', 'Bottom left', 'In the middle'], 1, 'Caesium, bottom left. The smallest are towards the top right.'] },
    { t: 'The one idea behind every trend', p: '<p>Ask: <b>how strongly does the nucleus pull on the outer electrons?</b></p><p>Think of hearing a singer with no microphone:</p><p><b>More protons</b>: a louder singer.<br><b>More shells</b>: you are standing further back.<br><b>Shielding</b>: rows of people in between, blocking the sound.</p>',
      fig: (g, t) => { const e = E('Na'); head('sodium: 11 protons, shells 2, 8, 1'); atom({ x: 500, y: 330, R: 210, Z: 11, pull: G.on('pull') ? M.pull(e) : 0, turn: t * 0.25 }); text('blue: outer electron', 150, 560, 16, BLUE, 'center', 800); text('grey: inner electrons (shielding)', 800, 560, 16, DIM, 'center', 800); },
      ask: ['Which electrons get in the way of the pull on sodium’s outer electron?', ['The 10 inner electrons', 'The protons', 'None'], 0, 'So the outer electron feels roughly 11 − 10 = +1. This is the core charge.'] },
    { t: 'Across a period', p: '<p>Left to right, each element has <b>one more proton</b>, but the new electron goes into the <b>same shell</b>. The shielding stays about the same.</p><p>So the pull gets <b>stronger</b> and the atom gets <b>smaller</b>.</p>',
      fig: two('Na', 'Cl', 'same three shells, more protons'),
      ask: ['Chlorine has more electrons than sodium. Why is it smaller?', ['Electrons are tiny', 'More protons pull the same shells in tighter', 'It has fewer shells'], 1, 'The core charge is +7 against +1.'] },
    { t: 'Down a group', p: '<p>Going down, each element has <b>one more shell</b>. The outer electron is <b>further away</b> with <b>more shielding</b> in between.</p><p>That beats the extra protons: the pull gets <b>weaker</b> and the atom <b>bigger</b>.</p>',
      fig: two('Li', 'K', 'more shells, further away'),
      ask: ['Potassium has 19 protons and lithium only 3. Whose outer electron is easier to remove?', ['Lithium’s', 'Potassium’s', 'They are the same'], 1, 'It is further out and shielded by 18 inner electrons.'] },
    { t: 'Two more things to measure', p: '<p><b>First ionisation energy</b>: the energy to remove one electron from each atom in a mole of gaseous atoms. Stronger pull, more energy.</p><p><b>Electronegativity</b>: how strongly an atom attracts the shared electrons in a bond. Stronger pull, higher value.</p><p>So both rise <b>across</b> and fall <b>down</b>: the opposite of radius.</p>',
      fig: () => { head('first ionisation energy'); table('ie'); },
      ask: ['Which holds its outer electron most tightly?', ['Caesium', 'Sodium', 'Helium'], 2, 'Helium: tiny, with nothing shielding its electrons.'] },
    { t: 'Ions change size', p: '<p>Atoms lose or gain electrons to match the <b>nearest noble gas</b>.</p><p><b>Positive ion</b>: lost electrons, often a whole shell, so it is <b>smaller</b> than its atom.</p><p><b>Negative ion</b>: gained electrons, which push each other apart, so it is <b>bigger</b>.</p>',
      fig: (g, t) => { head('sodium atom and sodium ion'); atom({ x: 280, y: 330, R: 186 * 0.95, Z: 11, label: 'Na, 186 pm', turn: t * 0.25 }); atom({ x: 730, y: 330, R: 102 * 0.95, Z: 11, electrons: 10, label: 'Na⁺, 102 pm', turn: t * 0.25 }); text('→', 530, 330, 60, DIM); },
      ask: ['Chlorine gains one electron to make Cl⁻. The ion is…', ['smaller than the atom', 'the same size', 'bigger than the atom'], 2, '99 pm grows to 181 pm: the same 17 protons now hold 18 electrons.'] },
  ];
  const start = Les.tab(intro, ['Explore the table', 'data-mode="explore"']);

  // ---- 1. explore the table ------------------------------------------------------------------------
  const X = { prop: 'radius', sel: null, got: {} };
  const xGoals = B.goals([
    ['big', 'Show atomic radius and select the <b>biggest</b> atom.', () => X.sel && X.sel.sym === 'Cs' && X.prop === 'radius', 'Caesium: the most shells in this table and a weak pull.'],
    ['ie', 'Show first ionisation energy and select the atom that is <b>hardest</b> to take an electron from.', () => X.sel && X.sel.sym === 'He' && X.prop === 'ie', 'Helium: its electrons are close in, with no shielding.'],
    ['en', 'Show electronegativity and select the <b>most electronegative</b> element.', () => X.sel && X.sel.sym === 'F' && X.prop === 'en', 'Fluorine: small, with a core charge of +7.'],
    ['find', 'Select the element in <b>period 3, group 17</b>.', () => X.sel && X.sel.sym === 'Cl', 'Chlorine.'],
  ], {});
  const PROP_CHIPS = [['radius', 'Atomic radius'], ['ie', 'Ionisation energy'], ['en', 'Electronegativity'], ['ionR', 'Ionic radius']];
  const explore = {
    draw() {
      head(X.prop === 'block' ? 'blocks: red s, blue p, gold d' : `${M.PROPS[X.prop].label.toLowerCase()}${M.PROPS[X.prop].unit ? ` (${M.PROPS[X.prop].unit})` : ''}: taller means bigger number`);
      table(X.prop, X.sel);
      if (X.prop === 'ionR') text('red: positive ions   green: negative ions', 500, 58, 15, DIM, 'center', 700);
      const e = X.sel, x = 400, y = 510;
      box(x, y, 420, 82, 14, '#16283aee');
      if (!e) { text('select a bar to meet an element', x + 210, y + 41, 17, DIM, 'center', 700); return; }
      text(e.sym, x + 46, y + 42, 38, GOLD, 'center', 800);
      text(`${e.name}, atomic number ${e.Z}`, x + 96, y + 26, 18, WHITE, 'left', 800);
      text(X.prop === 'block' ? `${e.block} block, shells ${M.shells(e.Z).join(', ')}` : X.prop === 'ionR' && e.charge ? `${ionSym(e)}: ${valUnit(e, 'ionR')}` : valUnit(e, X.prop), x + 96, y + 56, 20, GOOD, 'left', 800);
    },
    press(px, py) { const e = hit(px, py, X.prop); if (e) { X.sel = e; xGoals.check(); } },
    side() {
      const e = X.sel;
      return `<h2>The table in 3D</h2><p>Pick what the bar height shows. Select a bar (or use the list) to see its numbers.</p>
        ${chips('prop', X.prop, PROP_CHIPS.concat([['block', 'Blocks']]))}
        <div class="field"><label for="elPick">Element</label><select id="elPick"><option value="">choose…</option>${M.ELEMENTS.map(x => `<option value="${x.sym}" ${e && e.sym === x.sym ? 'selected' : ''}>${x.sym}, ${x.name}</option>`).join('')}</select></div>
        ${e ? `<table class="t"><tr><td>Period, group, block</td><td><b>${e.period}, ${e.group}, ${e.block}</b></td></tr><tr><td>Electrons in each shell</td><td><b>${M.shells(e.Z).join(', ')}</b></td></tr>
          <tr><td>Core charge</td><td><b>+${M.coreCharge(e)}</b></td></tr><tr><td>Atomic radius</td><td><b>${valUnit(e, 'radius')}</b></td></tr><tr><td>First ionisation energy</td><td><b>${valUnit(e, 'ie')}</b></td></tr>
          <tr><td>Electronegativity</td><td><b>${valUnit(e, 'en')}</b></td></tr><tr><td>Usual ion</td><td><b>${e.charge ? `${ionSym(e)}, ${e.ionR} pm` : 'none shown'}</b></td></tr></table>` : ''}
        ${e && e.radius === null && X.prop === 'radius' ? fb('info', 'Noble gases are left flat: they do not bond, so their radius is measured differently and cannot be compared fairly.') : ''}
        ${xGoals.html('you can read the table', 'Big atoms sit bottom left. Tightly held electrons sit top right.')}`;
    },
    click(d) { if (d.prop) { X.prop = d.prop; xGoals.check(); } if (d.again) { xGoals.reset(); X.sel = null; X.prop = 'radius'; } },
    input(el) { if (el.id === 'elPick') { X.sel = el.value ? E(el.value) : null; xGoals.check(); G.render(); } },
  };

  // ---- 2. slide along a period or group and plot ---------------------------------------------------
  const L = { line: 'p3', prop: 'radius', i: 0, seen: {} };
  const lKey = () => `${L.line}:${L.prop}`;
  const lEls = () => M.LINES[L.line].syms.map(E);
  const seenSet = key => L.seen[key] || (L.seen[key] = {});
  const complete = (l, p) => M.LINES[l].syms.every(s => (L.seen[`${l}:${p}`] || {})[s]);
  const visit = () => { seenSet(lKey())[lEls()[L.i].sym] = true; };
  visit();
  const lGoals = B.goals([
    ['a', 'Plot <b>atomic radius across period 3</b>.', () => complete('p3', 'radius'), 'It falls from sodium to chlorine.'],
    ['b', 'Plot <b>first ionisation energy across period 3</b>.', () => complete('p3', 'ie'), 'It rises, with dips at aluminium and sulfur.'],
    ['c', 'Plot <b>atomic radius down group 1</b>.', () => complete('g1', 'radius'), 'It rises with every extra shell.'],
    ['d', 'Plot <b>electronegativity down group 17</b>.', () => complete('g17', 'en'), 'It falls from fluorine to iodine.'],
  ], {});
  function chart() {
    const els = lEls(), p = L.prop, seen = seenSet(lKey()), x0 = 560, x1 = 970, y0 = 520, y1 = 100;
    const vals = els.map(e => M.PROPS[p].of(e)), top = Math.max(...vals.filter(v => v !== null)) * 1.15;
    const Xp = i => x0 + 40 + i * (x1 - x0 - 60) / (els.length - 1), Yp = v => y0 - v / top * (y0 - y1);
    box(x0 - 30, y1 - 40, x1 - x0 + 50, y0 - y1 + 90, 12, '#16283a');
    text(`${M.PROPS[p].label}${M.PROPS[p].unit ? ` (${M.PROPS[p].unit})` : ''}`, (x0 + x1) / 2, y1 - 20, 15, '#cfe3f3', 'center', 800);
    for (let k = 0; k <= 4; k++) { const v = top * k / 4; line([[x0 + 20, Yp(v)], [x1, Yp(v)]], '#2b4158', 1); text(p === 'en' ? v.toFixed(1) : String(Math.round(v)), x0 + 14, Yp(v), 12, DIM, 'right'); }
    els.forEach((e, i) => text(e.sym, Xp(i), y0 + 22, 15, i === L.i ? GOLD : DIM, 'center', 800));
    let last = null;
    els.forEach((e, i) => {
      const v = vals[i];
      if (!seen[e.sym]) { text('?', Xp(i), y0 - 12, 14, '#5f7890'); last = null; return; }
      if (v === null) { text('—', Xp(i), y0 - 12, 16, DIM); last = null; return; }
      if (last) line([last, [Xp(i), Yp(v)]], BAR[p], 3);
      last = [Xp(i), Yp(v)];
    });
    els.forEach((e, i) => { const v = vals[i]; if (!seen[e.sym] || v === null) return; dot(Xp(i), Yp(v), i === L.i ? 9 : 6, i === L.i ? GOLD : BAR[p]); text(val(e, p), Xp(i), Yp(v) - 17, 13, WHITE, 'center', 700); });
  }
  const slideMode = {
    draw() {
      const e = lEls()[L.i], ion = L.prop === 'ionR';
      head(`${M.LINES[L.line].label.toLowerCase()}: ${e.name}`);
      const R = (ion && e.charge ? e.ionR : M.radiusGuess(e)) * 0.76;
      atom({ x: 265, y: 310, R, Z: e.Z, electrons: ion && e.charge ? e.Z - e.charge : e.Z, pull: !ion && G.on('pull') && e.radius ? M.pull(e) : 0, turn: G.clock * 0.25, dashed: !ion && !e.radius });
      text(ion && e.charge ? `${ionSym(e)}   shells ${M.shells(e.Z - e.charge).join(', ')}` : `${e.sym}   shells ${M.shells(e.Z).join(', ')}`, 265, 545, 22, WHITE, 'center', 800);
      if (ion && !e.charge) text('no usual ion shown: drawn as the atom', 265, 575, 14, DIM);
      else if (!ion && !e.radius) text('noble gas: size not compared', 265, 575, 14, DIM);
      else text(`${ion ? 'ionic radius' : 'atomic radius'} ${ion ? e.ionR : e.radius} pm`, 265, 575, 16, DIM);
      if (G.on('core')) text(coreLine(e), 265, 605, 15, GOLD);
      chart();
    },
    side() {
      const els = lEls(), e = els[L.i], seen = seenSet(lKey()), all = complete(L.line, L.prop);
      return `<h2>Slide and plot</h2><p>Drag the slider along the line. Each element you visit adds a point to the graph.</p>
        <h3>Line</h3>${chips('line', L.line, Object.entries(M.LINES).map(([k, v]) => [k, v.label]))}
        <h3>Measure</h3>${chips('lprop', L.prop, PROP_CHIPS)}
        ${B.slide('along', 'Element', L.i, 0, els.length - 1, 1, '', cap(e.name))}
        <table class="t"><tr><th>Element</th>${els.map(x => `<th>${x.sym}</th>`).join('')}</tr><tr><td class="small">${M.PROPS[L.prop].unit || 'value'}</td>${els.map(x => `<td class="small" data-cell="${x.sym}">${seen[x.sym] ? val(x, L.prop) : '?'}</td>`).join('')}</tr></table>
        <div id="lSay">${all ? fb('good', M.summary(L.line, L.prop)) : ''}</div>
        <div id="lGoals">${lGoals.html('you have plotted the trends', 'Collect, tabulate, plot, then explain with the pull on the outer electrons.')}</div>`;
    },
    click(d) {
      if (d.line) { L.line = d.line; L.i = 0; visit(); }
      if (d.lprop) { L.prop = d.lprop; visit(); }
      if (d.again) { lGoals.reset(); L.seen = {}; L.i = 0; L.line = 'p3'; L.prop = 'radius'; visit(); }
      lGoals.check();
    },
    input(el) {
      if (el.id !== 'along') return;
      L.i = +el.value; visit();
      const e = lEls()[L.i];
      B.label('along', cap(e.name));
      const cellEl = document.querySelector(`[data-cell="${e.sym}"]`); if (cellEl) cellEl.textContent = val(e, L.prop);
      if (complete(L.line, L.prop)) B.say('lSay', fb('good', M.summary(L.line, L.prop)));
      if (lGoals.check()) B.say('lGoals', lGoals.html('you have plotted the trends', 'Collect, tabulate, plot, then explain with the pull on the outer electrons.'));
    },
  };

  // ---- 3. make an ion ------------------------------------------------------------------------------
  const CAN = ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al', 'N', 'O', 'F', 'S', 'Cl', 'Br'];
  const GAS = { 2: 'helium', 10: 'neon', 18: 'argon', 36: 'krypton' };
  const I = { sym: 'Na', ne: 11, r: 186 * 1, msg: '', kind: '', made: {} };
  const iEl = () => E(I.sym);
  const pick = s => Object.assign(I, { sym: s, ne: E(s).Z, r: E(s).radius, msg: '', kind: '' });
  const targetR = () => { const e = iEl(), lost = e.Z - I.ne; return I.ne === e.Z - e.charge ? e.ionR : e.radius * (1 - 0.06 * lost); };
  const made = () => Object.keys(I.made).map(E);
  const iGoals = B.goals([
    ['pos', 'Make a <b>positive</b> ion.', () => made().some(e => e.charge > 0), 'Electrons lost: fewer electrons than protons.'],
    ['neg', 'Make a <b>negative</b> ion.', () => made().some(e => e.charge < 0), 'Electrons gained: more electrons than protons.'],
    ['iso', 'Make <b>three</b> ions that each have <b>10 electrons</b>.', () => made().filter(e => e.Z - e.charge === 10).length >= 3, 'Same electrons as neon. The one with the most protons is the smallest.'],
  ], {});
  const ions = {
    draw(dt) {
      const e = iEl(), done = I.ne === e.Z - e.charge;
      I.r += (targetR() - I.r) * Math.min(1, dt * 4);
      head(done ? `${e.name} has made the ion ${ionSym(e)}` : `${e.name}: add or remove electrons`);
      atom({ x: 240, y: 320, R: e.radius * 0.95, Z: e.Z, label: `${e.sym} atom, ${e.radius} pm`, turn: G.clock * 0.25, faded: true });
      atom({ x: 700, y: 320, R: I.r * 0.95, Z: e.Z, electrons: I.ne, turn: G.clock * 0.25 });
      const q = e.Z - I.ne;
      text(done ? `${ionSym(e)}, ${e.ionR} pm` : q ? 'not a stable ion yet' : 'still an atom', 700, 320 + Math.max(I.r * 0.95, 60) + 28, 20, done ? GOOD : WHITE, 'center', 800);
      text(`${e.Z} protons`, 380, 590, 22, '#ff8f85', 'center', 800); text(`${I.ne} electrons`, 520, 590, 22, BLUE, 'center', 800); text(`charge ${signed(q)}`, 680, 590, 22, GOLD, 'center', 800);
    },
    side() {
      const e = iEl(), done = I.ne === e.Z - e.charge, shells = M.shells(I.ne);
      return `<h2>Make an ion</h2><p>Give or take electrons until the atom has the same arrangement as the <b>nearest noble gas</b>. The protons never change.</p>
        ${chips('ion', I.sym, CAN.map(s => [s, `${I.made[s] ? '✓ ' : ''}${s}`]))}
        <table class="t"><tr><td>Electrons in each shell</td><td><b>${shells.join(', ')}</b></td></tr><tr><td>Charge = protons − electrons</td><td><b>${e.Z} − ${I.ne} = ${signed(e.Z - I.ne)}</b></td></tr></table>
        ${row(btn('data-take="1"', 'Take an electron away', false, done || I.ne <= e.Z - 4), btn('data-give="1"', 'Give an electron', false, done || I.ne >= e.Z + 4), btn('data-reset="1"', 'Reset', true, I.ne === e.Z))}
        ${I.msg ? fb(I.kind, I.msg) : ''}
        ${iGoals.html('you can make ions', 'Groups 1, 2 and 13 lose 1, 2 and 3. Groups 15, 16 and 17 gain 3, 2 and 1.')}`;
    },
    click(d) {
      if (d.ion) pick(d.ion);
      if (d.reset) pick(I.sym);
      if (d.take || d.give) {
        const e = iEl(), goal = e.Z - e.charge;
        I.ne += d.give ? 1 : -1;
        if (I.ne === goal) {
          I.made[e.sym] = true; I.kind = 'good';
          I.msg = `${ionSym(e)} has the same ${goal} electrons as <b>${GAS[goal]}</b>. ${e.charge > 0 ? `It is <b>smaller</b> than the atom (${e.radius} → ${e.ionR} pm): a whole shell has gone, and the same protons pull fewer electrons.` : `It is <b>bigger</b> than the atom (${e.radius} → ${e.ionR} pm): the same protons now share their pull over more electrons, which push each other apart.`}`;
        } else {
          I.kind = 'bad';
          const wrong = (e.charge > 0) === !!d.give;
          I.msg = wrong ? `${cap(e.name)} has ${e.outer} outer electron${e.outer > 1 ? 's' : ''}. Which is the shorter way to a full outer shell: gaining or losing?` : 'Keep going: the outer shell is not full yet.';
        }
      }
      if (d.again) { iGoals.reset(); I.made = {}; pick('Na'); }
      iGoals.check();
    },
  };
  const exAl = (ne, note) => (g, t) => { head(`worked example: aluminium ${note}`); atom({ x: 500, y: 310, R: ne === 10 ? 110 : 190, Z: 13, electrons: ne, turn: t * 0.25 }); text(`shells ${M.shells(ne).join(', ')}`, 500, 560, 26, WHITE, 'center', 800); };
  const workedI = [
    { t: 'Find the outer electrons', p: '<p>Aluminium, atomic number 13: shells <b>2, 8, 3</b>. Three outer electrons.</p>', fig: exAl(13, 'atom') },
    { t: 'Choose the shorter way', p: '<p>Lose 3 (to match neon) or gain 5 (to match argon)? <b>Lose 3.</b></p>', fig: exAl(13, 'atom') },
    { t: 'Work out the charge', p: '<p>Charge = protons − electrons = 13 − 10 = <b>+3</b>. The ion is <b>Al³⁺</b>, and it is much smaller than the atom (143 → 54 pm).</p>', fig: exAl(10, 'ion, Al³⁺') },
  ];

  // ---- 4. predict ----------------------------------------------------------------------------------
  function sizes(o) {
    return (g, st) => {
      const t = ease(Math.min(1, st.p * 1.25));
      o.atoms.forEach(([sym, ion], i) => {
        const e = E(sym), x = i ? 730 : 270, R = ion ? e.ionR : e.radius;
        // the second atom starts the same size as the first, then changes to its own size
        const first = o.atoms[0][1] ? E(o.atoms[0][0]).ionR : E(o.atoms[0][0]).radius, show = i ? first + (R - first) * t : R;
        atom({ x, y: 320, R: show * 0.95, Z: e.Z, electrons: ion ? e.Z - e.charge : e.Z, turn: st.clock * 0.25, dashed: i === 1 && t < 1 });
        const name = ion ? ionSym(e) : e.sym;
        text(i && t < 1 ? `${name}: ? pm` : `${name}: ${R} pm`, x, 590, 24, i && t >= 1 ? GOOD : WHITE, 'center', 800);
      });
    };
  }
  function energies(a, b) {
    return (g, st) => {
      const t = ease(Math.min(1, st.p * 1.25));
      [a, b].forEach((sym, i) => {
        const e = E(sym), x = i ? 730 : 270;
        atom({ x, y: 250, R: e.radius * 0.8, Z: e.Z, turn: st.clock * 0.25 });
        text(e.name, x, 80, 22, WHITE, 'center', 800);
        box(x - 190, 500, 380, 34, 8, '#1d3247'); box(x - 190, 500, Math.max(4, 380 * e.ie / 800 * t), 34, 8, BAR.ie);
        text(t >= 1 ? `${e.ie} kJ mol⁻¹` : 'energy needed: ?', x, 565, 22, t >= 1 ? GOOD : DIM, 'center', 800);
      });
    };
  }
  function pulls(a, b) {
    return (g, st) => {
      const t = ease(Math.min(1, st.p * 1.25));
      [a, b].forEach((sym, i) => {
        const e = E(sym), x = i ? 730 : 270;
        atom({ x, y: 270, R: 130, Z: e.Z, pull: st.over && G.on('pull') ? M.pull(e) : 0, turn: st.clock * 0.25 });
        text(e.name, x, 80, 22, WHITE, 'center', 800);
        box(x - 190, 500, 380, 34, 8, '#1d3247'); box(x - 190, 500, Math.max(4, 380 * e.en / 4 * t), 34, 8, BAR.en);
        text(t >= 1 ? `electronegativity ${e.en.toFixed(2)}` : 'electronegativity: ?', x, 565, 22, t >= 1 ? GOOD : DIM, 'center', 800);
      });
    };
  }
  const predict = P.predict({
    title: 'Predict the trend', done: ['you can predict from position', 'Across: more protons, same shells, stronger pull. Down: more shells, more shielding, weaker pull.'], next: ['Explain the trends', 'explain'],
    rounds: [
      { title: 'Across period 3', secs: 3, draw: sizes({ atoms: [['Na'], ['Cl']] }), intro: 'Chlorine has <b>6 more protons</b> and 6 more electrons than sodium.', ask: 'compared with a sodium atom, a chlorine atom is…', options: [['big', 'bigger'], ['same', 'the same size'], ['small', 'smaller']], right: 'small', saw: 'Chlorine is much smaller: 99 pm against 186 pm.',
        why: [['pull', 'More protons pull on the same number of shells'], ['few', 'Chlorine has fewer electrons', 'Count again: chlorine has 17 and sodium 11.'], ['push', 'Its electrons squash each other', 'Electrons repel, which would make it bigger, not smaller.']], whyRight: 'pull', because: 'Same shells and shielding, much bigger core charge: +7 against +1.' },
      { title: 'Down group 1', secs: 3, draw: sizes({ atoms: [['Li'], ['K']] }), intro: 'Potassium is two rows below lithium, with <b>16 more protons</b>.', ask: 'compared with a lithium atom, a potassium atom is…', options: [['big', 'bigger'], ['same', 'the same size'], ['small', 'smaller']], right: 'big', saw: 'Potassium is bigger: 227 pm against 152 pm.',
        why: [['shell', 'It has two more shells, which outweighs the extra protons'], ['mass', 'It is heavier, so it is bigger', 'Chlorine is heavier than sodium and smaller. Mass is not the reason.'], ['weak', 'Protons push electrons away', 'Protons and electrons attract.']], whyRight: 'shell', because: 'The outer electron is further out and shielded by 18 inner electrons.' },
      { title: 'Magnesium or calcium?', secs: 3, draw: energies('Mg', 'Ca'), intro: 'Both are in group 2. Which one needs <b>more energy</b> to remove an electron?', ask: 'the larger first ionisation energy belongs to…', options: [['mg', 'magnesium'], ['ca', 'calcium'], ['same', 'neither: they are equal']], right: 'mg', saw: 'Magnesium needs more: 738 against 590 kJ per mole.',
        why: [['near', 'Its outer electrons are closer to the nucleus and less shielded'], ['prot', 'Magnesium has more protons', 'Magnesium has 12 and calcium 20.'], ['two', 'It has fewer outer electrons', 'Both have two.']], whyRight: 'near', because: 'Closer and less shielded means a stronger attraction, so more energy.' },
      { title: 'Sodium loses one', secs: 3, draw: sizes({ atoms: [['Na'], ['Na', true]] }), intro: 'A sodium atom loses its one outer electron and becomes Na⁺.', ask: 'the ion is…', options: [['big', 'bigger than the atom'], ['same', 'about the same'], ['small', 'smaller than the atom']], right: 'small', saw: 'Much smaller: 186 pm down to 102 pm.',
        why: [['shell', 'The whole outer shell is gone'], ['light', 'It lost mass', 'An electron has hardly any mass, and mass does not set size.'], ['pro', 'It gained a proton', 'Protons never change when an ion forms.']], whyRight: 'shell', because: 'Two shells are left, held by 11 protons.' },
      { title: 'Chlorine gains one', secs: 3, draw: sizes({ atoms: [['Cl'], ['Cl', true]] }), intro: 'A chlorine atom gains one electron and becomes Cl⁻.', ask: 'the ion is…', options: [['big', 'bigger than the atom'], ['same', 'about the same'], ['small', 'smaller than the atom']], right: 'big', saw: 'Much bigger: 99 pm up to 181 pm.',
        why: [['rep', '18 electrons repel each other, and there are still only 17 protons'], ['new', 'A new shell was added', 'The extra electron joins the third shell: 2, 8, 8.'], ['mass', 'The extra electron makes it heavier', 'Mass does not set size.']], whyRight: 'rep', because: 'The same pull is shared over more electrons, so they spread out.' },
      { title: 'Oxygen or fluorine?', secs: 3, draw: pulls('O', 'F'), intro: 'Which atom attracts the shared electrons in a bond <b>more strongly</b>?', ask: 'the more electronegative element is…', options: [['o', 'oxygen'], ['f', 'fluorine'], ['same', 'neither']], right: 'f', saw: 'Fluorine: 3.98 against 3.44.',
        why: [['p', 'One more proton, the same shells and shielding'], ['small', 'Fluorine has more shells', 'Both are in period 2, with two shells.'], ['gas', 'Fluorine is a gas and oxygen is not', 'Both are gases, and state does not set electronegativity.']], whyRight: 'p', because: 'Core charge +7 against +6, at about the same distance.' },
    ],
  });

  // ---- 5. build the explanation --------------------------------------------------------------------
  const STEPS = ['1. Position', '2. What is different', '3. Distance and shielding', '4. Pull, then result'];
  // each step: [right answer, wrong, wrong, hint]
  const WHY = [
    { q: 'Why is a chlorine atom smaller than a sodium atom?', a: ['Na'], b: ['Cl'], parts: [
      ['They are in the same period (3)', 'They are in the same group', 'They have the same number of protons', 'Is it a row or a column that they share?'],
      ['Chlorine has more protons: 17 against 11', 'Chlorine has one more shell', 'Chlorine has fewer electrons', 'Compare their atomic numbers.'],
      ['The same three shells, so similar shielding', 'Chlorine has much more shielding', 'Chlorine’s outer electrons are in a further shell', 'Both have 2 and 8 as inner shells.'],
      ['The nucleus pulls the outer electrons harder, so they sit closer in', 'The pull is weaker, so chlorine shrinks', 'Extra electrons squeeze the atom smaller', 'More protons with the same shielding means what for the pull?']] },
    { q: 'Why does potassium have a lower first ionisation energy than lithium?', a: ['Li'], b: ['K'], parts: [
      ['They are in the same group (1)', 'They are in the same period', 'They are isotopes', 'Lithium is directly above potassium.'],
      ['Potassium has two more shells', 'Potassium has fewer protons', 'Potassium has more outer electrons', 'Count the shells of each.'],
      ['Its outer electron is further out and more shielded', 'Its outer electron is closer to the nucleus', 'It has less shielding', 'More shells means more inner electrons in the way.'],
      ['The attraction is weaker, so less energy removes the electron', 'The attraction is stronger, so less energy is needed', 'Potassium’s extra protons make the electron easier to remove', 'Link the attraction to the energy needed.']] },
    { q: 'Why is fluorine more electronegative than oxygen?', a: ['O'], b: ['F'], parts: [
      ['They are in the same period (2)', 'They are in the same group', 'They are in different blocks', 'Look along the row.'],
      ['Fluorine has one more proton: 9 against 8', 'Fluorine has one more shell', 'Fluorine has more inner electrons', 'Compare atomic numbers.'],
      ['The same two shells, so similar shielding', 'Fluorine has more shielding', 'Fluorine’s outer shell is further out', 'Each has just two inner electrons.'],
      ['The nucleus attracts bonding electrons more strongly', 'Fluorine holds bonding electrons less tightly', 'Fluorine is more electronegative because it is a halogen', 'A group name is not an explanation. Talk about attraction.']] },
    { q: 'Why does magnesium have a higher first ionisation energy than calcium?', a: ['Ca'], b: ['Mg'], parts: [
      ['They are in the same group (2)', 'They are in the same period', 'They are both noble gases', 'Magnesium is directly above calcium.'],
      ['Magnesium has one fewer shell', 'Magnesium has more protons', 'Magnesium has more outer electrons', 'Count the shells of each.'],
      ['Its outer electrons are closer and less shielded', 'Its outer electrons are further and more shielded', 'Neither has any shielding', 'Fewer shells: nearer or further?'],
      ['The attraction is stronger, so more energy is needed to remove one', 'The attraction is weaker, so more energy is needed', 'It has more protons, so more energy is needed', 'Magnesium has fewer protons than calcium, so that cannot be it.']] },
    { q: 'Why is an oxide ion, O²⁻, bigger than a fluoride ion, F⁻?', a: ['F', true], b: ['O', true], parts: [
      ['Both ions have 10 electrons, the same as neon', 'They are in the same group', 'Both ions have the same number of protons', 'Count the electrons in each ion.'],
      ['Oxide has one fewer proton: 8 against 9', 'Oxide has more electrons', 'Oxide has one more shell', 'Protons differ. Electrons do not.'],
      ['Both have the same two shells', 'Oxide has an extra shell', 'Fluoride has much more shielding', 'Both are 2, 8.'],
      ['The weaker pull on the same electrons lets oxide spread out', 'The stronger pull in oxide makes it bigger', 'A bigger charge always means a bigger ion', 'Fewer protons pulling the same electrons: stronger or weaker?']] },
  ];
  const IONNAME = { O: 'Oxide', F: 'Fluoride' };
  const W = {};
  const loadWhy = i => Object.assign(W, { i, step: 0, msg: '', opts: WHY[i].parts.map(p => shuffle([0, 1, 2])) });
  function newWhy() { W.done = false; W.first = 0; W.clean = true; loadWhy(0); }
  newWhy();
  const explain = {
    draw() {
      const q = WHY[W.i];
      head('build the explanation');
      [[q.b, 270], [q.a, 730]].forEach(([[sym, i], x]) => {
        const el = E(sym), R = i ? el.ionR : el.radius;
        atom({ x, y: 300, R: R * 0.9, Z: el.Z, electrons: i ? el.Z - el.charge : el.Z, turn: G.clock * 0.25, pull: W.step >= 4 && G.on('pull') ? M.pull(el) : 0 });
        text(i ? `${IONNAME[el.sym]} ion, ${ionSym(el)}` : cap(el.name), x, 80, 22, WHITE, 'center', 800);
        if (W.step >= 1) text(`period ${el.period}, group ${el.group}`, x, 530, 18, DIM, 'center', 700);
        if (W.step >= 2) text(`${el.Z} protons`, x, 560, 20, '#ff8f85', 'center', 800);
        if (W.step >= 3) text(`shells ${M.shells(i ? el.Z - el.charge : el.Z).join(', ')}`, x, 590, 20, BLUE, 'center', 800);
        if (G.on('core')) text(coreLine(el), x, 618, 13, GOLD);
      });
    },
    side() {
      if (W.done) return `<h2>Explain it</h2>${G.finished('you can explain the trends', `You built ${W.first} of ${WHY.length} explanations with no wrong picks. In an exam, use the same order: position, difference, distance and shielding, attraction, result.`)}${row(btn('data-mode="place"', 'Use the position'))}`;
      const q = WHY[W.i];
      let h = `<p class="small muted">Question ${W.i + 1} of ${WHY.length}</p><h2>${q.q}</h2>`;
      if (W.step) h += `<p><b>Your answer so far:</b> ${q.parts.slice(0, W.step).map(p => p[0]).join('. ')}.</p>`;
      if (W.step < 4) {
        h += `<h3>${STEPS[W.step]}</h3><div class="chips stack">${W.opts[W.step].map(k => `<button type="button" class="chip" data-part="${k}">${q.parts[W.step][k]}</button>`).join('')}</div>`;
        return h + (W.msg ? fb('bad', W.msg) : '');
      }
      return h + fb('good', 'That is a complete explanation.') + row(btn('data-nextwhy="1"', W.i < WHY.length - 1 ? 'Next question' : 'Finish'));
    },
    click(d) {
      if (d.part !== undefined && W.step < 4) {
        if (d.part === '0') { W.step++; W.msg = ''; if (W.step === 4 && W.clean) W.first++; } else { W.msg = WHY[W.i].parts[W.step][3]; W.clean = false; }
      }
      if (d.nextwhy) { W.clean = true; if (W.i < WHY.length - 1) loadWhy(W.i + 1); else W.done = true; }
      if (d.again) newWhy();
    },
  };

  // ---- 6. predict features from position -----------------------------------------------------------
  const oneOf = (r, list) => list[Math.floor(r() * list.length)];
  function spot(sym) {
    return (g, st) => {
      const e = E(sym);
      // a flat table with the mystery square lit
      const px = gr => (gr <= 2 ? 90 + (gr - 1) * 88 : 390 + (gr - 13) * 88), py = p => 100 + (p - 1) * 72;
      M.ELEMENTS.forEach(x => {
        const lit = x.sym === sym;
        box(px(x.group), py(x.period), 80, 64, 8, lit ? GOLD : '#24384c');
        text(lit ? (st.solved ? x.sym : 'X') : x.sym, px(x.group) + 40, py(x.period) + 33, lit ? 28 : 18, lit ? '#08131f' : '#7f97ac', 'center', 800);
      });
      [1, 2, 13, 14, 15, 16, 17, 18].forEach(gr => text(gr, px(gr) + 40, 86, 15, DIM, 'center', 800));
      [1, 2, 3, 4, 5, 6].forEach(p => text(p, 70, py(p) + 33, 15, DIM, 'center', 800));
      text('d block', 318, 350, 14, '#5f7890');
      if (st.solved) text(`X is ${e.name}`, 500, 590, 24, GOOD, 'center', 800);
    };
  }
  const where = e => `Element <b>X</b> is in <b>period ${e.period}, group ${e.group}</b>.`;
  const q = (syms, make) => r => { const e = E(oneOf(r, syms)); return Object.assign({ title: `Element X: period ${e.period}, group ${e.group}`, story: where(e), draw: spot(e.sym), tol: 0.1 }, make(e)); };
  const placeQs = [
    q(['Rb', 'Sr', 'Ga', 'Se', 'I'], e => ({ ask: 'How many electron shells (energy levels) does it have?', answer: e.period, unit: 'shells', tip: 'Which row is it in?', work: `The period number is the number of shells: <b>${e.period}</b>.` })),
    q(['Ca', 'Ge', 'As', 'Te', 'Br', 'Ba'], e => ({ ask: 'How many outer (valence) electrons does it have?', answer: e.outer, unit: 'electrons', tip: 'For groups 13 to 18, take 10 from the group number.', work: `Group ${e.group} gives <b>${e.outer}</b> outer electron${e.outer > 1 ? 's' : ''}.` })),
    q(['K', 'Sr', 'Ba', 'In', 'Ca'], e => ({ ask: 'What charge will its ion have? Type it with a sign, such as +1 or -1.', answer: e.charge, unit: '', tip: 'It is a metal. Does it lose or gain electrons, and how many?', work: `It loses ${e.charge} outer electron${e.charge > 1 ? 's' : ''}, so the charge is <b>+${e.charge}</b>.` })),
    q(['Se', 'Br', 'I', 'Te', 'S', 'P'], e => ({ ask: 'What charge will its ion have? Type it with a sign, such as +1 or -1.', answer: e.charge, unit: '', tip: 'It is a non-metal. It gains electrons until it matches the next noble gas. A gain makes the charge negative.', work: `It gains ${-e.charge}, so the charge is <b>−${-e.charge}</b>.` })),
    q(['Sr', 'Sn', 'Br', 'Rb', 'Si'], e => ({ ask: `What is its core charge? It has ${e.Z} protons.`, answer: M.coreCharge(e), unit: '', tip: 'Protons minus inner electrons. It comes out the same as the number of outer electrons.', work: `${e.Z} − ${M.inner(e)} inner electrons = <b>+${M.coreCharge(e)}</b>.` })),
    q(['Si', 'P', 'S', 'Cl'], e => { const n = e.Z; return { ask: `How many more protons does X have than sodium (11), in the same period?`, answer: n - 11, unit: 'protons', tip: 'Count along the row from sodium.', story: `${where(e)} Sodium has the same number of inner electrons.`, work: `${n} − 11 = <b>${n - 11}</b> more protons, with the same shielding, so X is <b>smaller</b> than sodium and holds its electrons more tightly.` }; }),
  ];
  const place = P.numbers({ title: 'Use the position', done: ['you can read an element from its square', 'Period gives shells. Group gives outer electrons, which give the usual ion charge and the core charge.'], next: ['Back to the table', 'explore'], make: placeQs });

  G.start({ modes: { start, explore, slide: slideMode, ions: Les.withHelp(ions, workedI), predict, explain, place } });
})();
