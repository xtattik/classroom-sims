// Oxidation State Lab: the page.
(function () {
  'use strict';
  const M = window.OxModel, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', BAD = '#ff8f7a', WHITE = '#eef6fb', INK = '#10202c';
  const head = t => text(t, 500, 30, 22, GOLD, 'center', 800);
  const pf = M.pretty, fm = M.fmt;
  const stateColour = x => (x > 0 ? BAD : x < 0 ? '#6fc3ff' : GOOD);
  const elementNames = { H: 'hydrogen', C: 'carbon', N: 'nitrogen', O: 'oxygen', F: 'fluorine', Na: 'sodium', Mg: 'magnesium', Al: 'aluminium', P: 'phosphorus', S: 'sulfur', Cl: 'chlorine', K: 'potassium', Ca: 'calcium', Cr: 'chromium', Mn: 'manganese', Fe: 'iron', Cu: 'copper' };
  const nameOf = e => elementNames[e] || e;
  const STATES = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
  const stateChips = (name, value, list, off) => chips(name, value, list.map(v => [v, fm(v)]), { off });

  // ---- drawing atoms ------------------------------------------------------------------------------
  const ball = (x, y, r, el, label) => {
    dot(x, y, r, M.COLOUR[el] || '#8d939b');
    text(label || el, x, y + 1, r * 0.8, ['H', 'F', 'S'].includes(el) ? INK : '#fff', 'center', 800);
  };
  // A score in a rounded tag under an atom. v: null shows a question mark.
  const tag = (x, y, v, w) => {
    box(x - (w || 64) / 2, y, w || 64, 38, 10, '#16283a');
    text(v === null ? '?' : fm(v), x, y + 20, 24, v === null ? GOLD : stateColour(v), 'center', 800);
  };
  const charge = q => (q ? (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−') : '');
  // One formula unit as a row of atoms. show(el) -> the score to print, null for '?', undefined for none.
  function molecule(f, y, show, opts) {
    const { counts, charge: q } = M.parse(f), atoms = [];
    Object.keys(counts).forEach(el => { for (let i = 0; i < counts[el]; i++) atoms.push(el); });
    const perRow = 9, rows = Math.ceil(atoms.length / perRow), r = (opts && opts.r) || (atoms.length > 9 ? 36 : 44), gap = r * 2 + 16;
    atoms.forEach((el, i) => {
      const row_ = Math.floor(i / perRow), inRow = Math.min(perRow, atoms.length - row_ * perRow), x = 500 + ((i % perRow) - (inRow - 1) / 2) * gap, yy = y + (row_ - (rows - 1) / 2) * (r * 2 + 64);
      ball(x, yy, r, el);
      const v = show(el); if (v !== undefined) tag(x, yy + r + 8, v, Math.min(70, gap - 8));
    });
    if (q) text(charge(q), 500 + (Math.min(perRow, atoms.length) / 2) * gap + 18, y - r - 6, 30, GOLD, 'left', 800);
  }
  const RULE_LINES = ['An element on its own is 0.', 'A one-atom ion equals its charge.', 'All the states add up to the charge.', 'If two rules clash, the higher one below wins:', 'F −1', 'Group 1 +1, group 2 +2, Al +3', 'H +1', 'O −2', 'Cl, Br, I −1'];
  function ladderOfRules(hi) {
    head('the rules, strongest at the top');
    [['F is −1', 'fluorine'], ['Group 1 is +1, group 2 is +2, Al is +3', 'metals'], ['H is +1', 'hydrogen'], ['O is −2', 'oxygen'], ['Cl, Br and I are −1', 'other halogens']].forEach(([t, k], i) => {
      const y = 100 + i * 92; box(190, y, 620, 72, 14, hi === k ? '#2f6f8f' : '#24384c'); text(t, 500, y + 36, 26, WHITE, 'center', 800);
    });
    text('two rules clash? the higher one wins', 500, 590, 22, GOLD, 'center', 800);
    line([[140, 540], [140, 110]], DIM, 4); line([[126, 130], [140, 106], [154, 130]], DIM, 4); text('stronger', 96, 320, 18, DIM, 'center', 700);
  }
  const reminder = () => (G.on('reminder') ? `<div class="fb info"><b>Rules.</b> ${RULE_LINES.slice(0, 3).join(' ')} ${RULE_LINES[3]} ${RULE_LINES.slice(4).join(' › ')}.</div>` : '');

  // ---- 0. walkthrough -----------------------------------------------------------------------------
  const pair = (a, b, va, vb, note) => (g, t) => {
    head(note);
    const move = Math.min(1, (t % 5) / 2.5);
    ball(330, 290, 80, a); ball(670, 290, 80, b);
    const x = 410 + 170 * move; dot(x, 290 - 50 * Math.sin(Math.PI * move), 16, GOLD); text('−', x, 290 - 50 * Math.sin(Math.PI * move), 22, INK, 'center', 800);
    if (move >= 1) { tag(330, 390, va, 90); tag(670, 390, vb, 90); text(`${nameOf(a)} has lost one`, 330, 460, 20, DIM, 'center', 700); text(`${nameOf(b)} has gained one`, 670, 460, 20, DIM, 'center', 700); }
  };
  const intro = [
    { t: 'A score for electrons', p: '<p>Chemists need to know which atoms have <b>lost</b> electrons and which have <b>gained</b> them. An <b>oxidation state</b> is the score.</p><p>Electrons are negative. So an atom that <b>loses</b> one gets <b>+1</b>, and an atom that <b>gains</b> one gets <b>−1</b>.</p>',
      fig: pair('Na', 'Cl', 1, -1, 'one electron changes hands'),
      ask: ['An atom loses two electrons. Its score is…', ['−2', '+2', '0'], 1, 'Losing negative electrons leaves it more positive.'] },
    { t: 'Start at zero', p: '<p>In an <b>element</b>, such as sodium metal or oxygen gas, all the atoms are the same. Nobody pulls harder than anybody else, so every atom scores <b>0</b>.</p><p>A <b>one-atom ion</b> scores its charge: Mg²⁺ is +2.</p>',
      fig: () => { head('elements are 0, ions show their charge'); molecule('O2', 220, () => 0, { r: 56 }); ball(380, 460, 56, 'Mg', 'Mg²⁺'); tag(380, 525, 2, 90); ball(620, 460, 56, 'O', 'O²⁻'); tag(620, 525, -2, 90); },
      ask: ['What is each Cl atom in chlorine gas, Cl₂?', ['−1', '0', '+1'], 1, 'Two identical atoms share equally.'] },
    { t: 'Sharing that is not equal', p: '<p>In molecules such as water, electrons are <b>shared</b>. But oxygen pulls harder than hydrogen.</p><p>For the score, we <b>pretend</b> the stronger puller takes both shared electrons. Oxygen takes one from each hydrogen: O is −2 and each H is +1.</p>',
      fig: () => { head('pretend the stronger puller takes the pair'); molecule('H2O', 260, el => (el === 'H' ? 1 : -2), { r: 62 }); text('+1 + 1 + (−2) = 0', 500, 460, 34, WHITE, 'center', 800); },
      ask: ['In HCl, chlorine pulls harder. Hydrogen is…', ['−1', '0', '+1'], 2, 'Hydrogen is treated as having lost its electron.'] },
    { t: 'Everything adds up', p: '<p>Electrons are not made or destroyed. So in a neutral compound the scores add to <b>0</b>. In an ion they add to the <b>charge</b>.</p><p>That lets you work out a score you don’t know: in SO₄²⁻, x + 4(−2) = −2, so sulfur is <b>+6</b>.</p>',
      fig: () => { head('the scores add up to the charge'); molecule('SO4^2-', 260, el => (el === 'O' ? -2 : 6), { r: 52 }); text('+6 + 4(−2) = −2', 500, 460, 34, WHITE, 'center', 800); },
      ask: ['In CO₂ each O is −2. Carbon is…', ['+2', '+4', '−4'], 1, 'x + 2(−2) = 0.'] },
    { t: 'Why bother?', p: '<p>In a reaction, compare the scores before and after.</p><p>Score goes <b>up</b>: that atom is <b>oxidised</b> (lost electrons). Score goes <b>down</b>: it is <b>reduced</b>. Remember <b>OIL RIG</b>: Oxidation Is Loss, Reduction Is Gain.</p><p>A reaction where scores change is a <b>redox</b> reaction.</p>',
      fig: () => {
        head('up is oxidised, down is reduced');
        [['Mg', 0, 2, 'up: oxidised', BAD, 230], ['H', 1, 0, 'down: reduced', '#6fc3ff', 450]].forEach(([e, a, b, note, colour, y]) => { ball(230, y, 56, e); tag(230, y + 62, a, 90); ball(770, y, 56, e); tag(770, y + 62, b, 90); line([[320, y], [680, y]], colour, 6); line([[660, y - 14], [682, y], [660, y + 14]], colour, 6); text(note, 500, y - 30, 24, colour, 'center', 800); });
      },
      ask: ['Iron goes from +3 to 0. Iron has been…', ['oxidised', 'reduced'], 1, 'The score went down: it gained electrons.'] },
  ];
  const start = Les.tab(intro, ['Try elements and ions', 'data-mode="simple"']);

  // ---- 1. elements and ions -----------------------------------------------------------------------
  const A = { i: 0, pick: null, done: false, first: 0, tries: 0 };
  const simple = {
    draw() {
      const q = M.SIMPLE[A.i], el = M.elementOf(q.f), v = q.z - q.e, solved = A.pick === v;
      head(`${q.name}: ${pf(q.f)}`);
      if (q.look === 'metal') for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) ball(312 + i * 94 + (j % 2) * 24, 130 + j * 84, 46, el);
      else if (q.look === 'pair') { ball(452, 210, 70, el); ball(560, 210, 70, el); }
      else if (q.look === 'ring') for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ball(500 + 120 * Math.cos(a), 215 + 120 * Math.sin(a), 46, el); }
      else ball(500, 210, 100, el, pf(q.f));
      box(170, 390, 300, 110, 16, '#24384c'); box(530, 390, 300, 110, 16, '#24384c');
      text('protons (each atom)', 320, 418, 18, DIM, 'center', 700); text(`+${q.z}`, 320, 465, 46, BAD, 'center', 800);
      text('electrons (each atom)', 680, 418, 18, DIM, 'center', 700); text(solved ? `−${q.e}` : '?', 680, 465, 46, '#6fc3ff', 'center', 800);
      if (solved) text(`+${q.z} and −${q.e} leaves ${fm(v)}`, 500, 560, 30, stateColour(v), 'center', 800);
    },
    side() {
      if (A.done) return '<h2>Elements and ions</h2>' + G.finished('you can score elements and simple ions', `You got ${A.first} of ${M.SIMPLE.length} right first time. Elements are 0 and one-atom ions show their charge.`) + row(btn('data-mode="rules"', 'Next: the rules'));
      const q = M.SIMPLE[A.i], v = q.z - q.e, solved = A.pick === v;
      let h = `<p class="small muted">${A.i + 1} of ${M.SIMPLE.length}</p><h2>${q.name}: ${pf(q.f)}</h2><p>What is the oxidation state of each <b>${nameOf(M.elementOf(q.f))}</b> atom here?</p>${stateChips('v', A.pick, [-3, -2, -1, 0, 1, 2, 3], solved)}`;
      if (A.pick !== null) h += solved
        ? fb('good', v ? `It has ${q.e} electrons and ${q.z} protons, so it has ${v > 0 ? 'lost' : 'gained'} ${Math.abs(v)}. Charge ${charge(v)} is written ${fm(v)} as an oxidation state.` : 'An element on its own is 0: identical atoms, equal sharing.')
        : fb('bad', q.look === 'ion' ? 'Look at the charge in the formula. An ion’s state is its charge, with the sign first.' : 'This is an element on its own. Has any atom taken electrons from another kind of atom?');
      if (solved) h += row(btn('data-nxt="1"', A.i < M.SIMPLE.length - 1 ? 'Next' : 'Finish'));
      return h + reminder();
    },
    click(d) {
      const q = M.SIMPLE[A.i];
      if (d.v !== undefined && A.pick !== q.z - q.e) { A.pick = +d.v; A.tries++; if (A.pick === q.z - q.e && A.tries === 1) A.first++; }
      if (d.nxt) { if (A.i < M.SIMPLE.length - 1) Object.assign(A, { i: A.i + 1, pick: null, tries: 0 }); else A.done = true; }
      if (d.again) Object.assign(A, { i: 0, pick: null, done: false, first: 0, tries: 0 });
    },
  };

  // ---- 2. the rules -------------------------------------------------------------------------------
  const R = { i: 0, pick: null, got: {} };
  const HI = { f: 'fluorine', metal: 'metals', h: 'hydrogen', o: 'oxygen' };
  const rules = {
    draw() {
      const r = M.RULES[R.i], ex = M.solve(r.example, r.el), tr = M.solve(r.tryIt, r.tryEl);
      head('example');
      molecule(r.example, 150, el => ex.terms.find(t => t.el === el).ox, { r: 36 });
      text(`${pf(r.example)}:  ${r.short}`, 500, 275, 22, WHITE, 'center', 800);
      line([[80, 320], [920, 320]], '#2c4157', 3); text(`your turn: ${pf(r.tryIt)}`, 500, 355, 22, GOLD, 'center', 800);
      const solved = R.pick === tr.x;
      molecule(r.tryIt, 470, el => (el === r.tryEl ? (solved ? tr.x : null) : solved ? tr.terms.find(t => t.el === el).ox : undefined), { r: 40 });
      if (solved && G.on('equation') && tr.terms.length > 1) text(M.equation(tr, tr.x), 500, 600, 24, DIM, 'center', 700);
    },
    side() {
      const r = M.RULES[R.i], tr = M.solve(r.tryIt, r.tryEl), solved = R.pick === tr.x, n = Object.keys(R.got).length;
      let h = `<h2>The rules</h2><p class="small muted">You have used ${n} of ${M.RULES.length}.</p>${chips('rule', R.i, M.RULES.map((x, i) => [i, `${R.got[x.key] ? '✓ ' : ''}${i + 1}. ${x.short}`]), { stack: true })}
        <h3>${r.short}</h3><p>${r.text}</p><h3>Your turn: what is ${nameOf(r.tryEl)} in ${pf(r.tryIt)}?</h3>${stateChips('v', R.pick, [-2, -1, 0, 1, 2, 4, 6], solved)}`;
      if (R.pick !== null) h += solved ? fb('good', `Yes: ${fm(tr.x)}.${tr.terms.length > 1 ? ` ${M.equation(tr)}.` : ''}`) : fb('bad', 'Not yet. Read the rule above, give the other atoms their scores first, then make the total match.');
      if (solved && n < M.RULES.length) h += row(btn('data-nxt="1"', 'Next rule'));
      if (n === M.RULES.length) h += G.finished('you have used every rule', 'Learn the order: when two rules disagree, the stronger one wins.') + row(btn('data-mode="work"', 'Next: work it out'));
      return h + reminder();
    },
    click(d) {
      const r = M.RULES[R.i], want = M.solve(r.tryIt, r.tryEl).x;
      if (d.rule !== undefined) { R.i = +d.rule; R.pick = null; }
      if (d.v !== undefined && R.pick !== want) { R.pick = +d.v; if (R.pick === want) R.got[r.key] = true; }
      if (d.nxt) { const next = M.RULES.findIndex(x => !R.got[x.key]); R.i = next; R.pick = null; }
      if (d.again) { R.got = {}; R.i = 0; R.pick = null; }
    },
  };

  // ---- 3. work it out: bars that have to add up to the charge -------------------------------------
  const W = {};
  const loadW = i => Object.assign(W, { i, known: {}, x: 0, checked: false, right: false });
  loadW(0); W.made = {};
  const current = () => { const [f, el] = M.WORK[W.i]; return Object.assign({ f, el }, M.solve(f, el)); };
  const knownsDone = s => s.terms.every(t => t.unknown || W.known[t.el] === t.ox);
  const work = {
    draw() {
      const s = current(), atoms = [];
      s.terms.forEach(t => { for (let i = 0; i < t.n; i++) atoms.push(t); });
      head(`${pf(s.f)}: find ${nameOf(s.el)}`);
      const zero = 300, unit = 24, gap = Math.min(100, 720 / atoms.length), x0 = 420 - (atoms.length - 1) * gap / 2;
      line([[50, zero], [800, zero]], DIM, 2); text('0', 34, zero, 18, DIM, 'center', 800);
      let total = 0, complete = true;
      atoms.forEach((t, i) => {
        const x = x0 + i * gap, v = t.unknown ? W.x : W.known[t.el], bw = Math.min(56, gap - 14);
        if (v === undefined) { complete = false; } else {
          total += v;
          const h = Math.abs(v) * unit; if (v) box(x - bw / 2, v > 0 ? zero - h : zero, bw, h, 6, t.unknown ? GOLD : stateColour(v));
        }
        ball(x, 515, Math.min(34, gap / 2 - 4), t.el); tag(x, 555, v === undefined ? null : v, Math.min(62, gap - 6));
      });
      text('up = lost electrons', 60, 86, 15, BAD, 'left', 700); text('down = gained', 60, 470, 15, '#6fc3ff', 'left', 700);
      // the total, beside the charge it has to match
      box(830, 90, 140, 380, 14, '#16283a'); text('total', 900, 118, 18, DIM, 'center', 700); text(complete ? fm(total) : '?', 900, 170, 46, complete && total === s.charge ? GOOD : WHITE, 'center', 800);
      text('has to be', 900, 260, 18, DIM, 'center', 700); text(s.charge ? fm(s.charge) : '0', 900, 312, 46, GOLD, 'center', 800); text(s.charge ? 'the ion’s charge' : 'neutral', 900, 350, 15, DIM, 'center', 700);
      if (complete) text(total === s.charge ? 'they match' : total > s.charge ? 'too high' : 'too low', 900, 420, 20, total === s.charge ? GOOD : BAD, 'center', 800);
      if (G.on('equation') && knownsDone(s)) text(M.equation(s, W.right ? s.x : undefined), 410, 615, 24, DIM, 'center', 700);
    },
    side() {
      const s = current(), ready = knownsDone(s), others = s.terms.filter(t => !t.unknown);
      let h = `<h2>Work it out</h2>${chips('job', W.i, M.WORK.map(([f], i) => [i, `${W.made[i] ? '✓ ' : ''}${pf(f)}`]))}<p>Find the oxidation state of <b>${nameOf(s.el)}</b> in <b>${pf(s.f)}</b>.</p><h3>1. Score the atoms you know</h3>`;
      h += others.map(t => `<p class="small">Each <b>${nameOf(t.el)}</b> is</p>${stateChips(`known="${t.el}" data-v`, W.known[t.el], [-2, -1, 1, 2, 3], W.right)}${W.known[t.el] === undefined ? '' : W.known[t.el] === t.ox ? `<p class="small muted">✓ ${t.why}</p>` : fb('bad', 'Check the rules for this element.')}`).join('');
      h += `<h3>2. Change ${nameOf(s.el)} until the total matches</h3>`;
      if (!ready) h += '<p class="small muted">Finish step 1 first.</p>';
      else h += row(btn('data-step="-1"', '− 1', true, W.right || W.x <= -4), `<b class="bigq">${fm(W.x)}</b>`, btn('data-step="1"', '+ 1', true, W.right || W.x >= 8), btn('data-check="1"', 'Check', false, W.right));
      if (W.checked) h += W.right
        ? fb('good', `<b>${nameOf(s.el)[0].toUpperCase()}${nameOf(s.el).slice(1)} is ${fm(s.x)}</b> in ${pf(s.f)}.<br>${M.equation(s)}, so x = ${fm(s.x)}.`)
        : fb('bad', `The total does not match yet. ${s.terms.find(t => t.unknown).n > 1 ? `Every ${nameOf(s.el)} atom moves together, so each step changes the total by ${s.terms.find(t => t.unknown).n}.` : 'Watch the total as you change it.'}`);
      if (W.right) h += Object.keys(W.made).length === M.WORK.length ? G.finished('you can calculate an unknown state', 'Known scores first, then make the total equal the charge.') + row(btn('data-mode="many"', 'Next: many states')) : row(btn('data-nxt="1"', 'Next one'));
      return h + reminder();
    },
    click(d) {
      if (d.job !== undefined) loadW(+d.job);
      if (d.known && !W.right) { W.known[d.known] = +d.v; W.checked = false; }
      if (d.step && !W.right) { W.x += +d.step; W.checked = false; }
      if (d.check) { const s = current(); W.checked = true; W.right = W.x === s.x; if (W.right) W.made[W.i] = true; }
      if (d.nxt) loadW(M.WORK.findIndex((_, i) => !W.made[i]));
      if (d.again) { W.made = {}; loadW(0); }
    },
  };

  // ---- 4. many states -----------------------------------------------------------------------------
  const L = { el: 'Fe', k: 0, q: 0, pick: null, done: false };
  const rungs = () => M.LADDERS[L.el].rungs.map(([f, colour, note]) => ({ f, colour, note, s: M.solve(f, L.el) }));
  const QUIZ = [
    { ask: 'What is the iron in <b>iron(III) oxide</b>, Fe₂O₃?', options: ['+2', '+3', '+6'], right: 1, why: 'The Roman numeral in the name is the oxidation state.' },
    { ask: 'What is the name of FeCl₂?', options: ['iron(I) chloride', 'iron(II) chloride', 'iron(III) chloride'], right: 1, why: 'Two Cl at −1 each means iron is +2.' },
    { ask: 'Which has manganese in its <b>highest</b> state?', options: ['MnO₂', 'MnCl₂', 'KMnO₄'], right: 2, why: 'Mn is +7 in KMnO₄, +4 in MnO₂ and +2 in MnCl₂.' },
    { ask: 'Sulfur has six outer electrons. Which state is <b>impossible</b> for it?', options: ['+6', '−2', '+8'], right: 2, why: 'It cannot lose more outer electrons than it has.' },
    { ask: 'Name Cu₂O.', options: ['copper(I) oxide', 'copper(II) oxide', 'copper oxide(II)'], right: 0, why: 'Two Cu share the +2 that balances one O, so each is +1.' },
  ];
  const many = {
    draw() {
      const list = rungs(), ox = list.map(r => r.s.x), lo = Math.min(0, ...ox), hi = Math.max(0, ...ox), y = v => 560 - (v - lo) * (470 / Math.max(1, hi - lo));
      head(`${M.LADDERS[L.el].name}: the states it can have`);
      line([[150, y(lo)], [150, y(hi)]], DIM, 4);
      for (let v = lo; v <= hi; v++) { line([[140, y(v)], [160, y(v)]], DIM, 3); text(fm(v), 110, y(v), 22, list.some(r => r.s.x === v) ? stateColour(v) : '#4f6579', 'center', 800); }
      const seen = {};
      list.forEach((r, i) => {
        const same = seen[r.s.x] = (seen[r.s.x] || 0) + 1, x = 190 + (same - 1) * 210, on = i === L.k;
        box(x, y(r.s.x) - 23, 196, 46, 12, on ? '#2f6f8f' : '#24384c'); dot(x + 24, y(r.s.x), 14, r.colour); text(pf(r.f), x + 112, y(r.s.x), 22, WHITE, 'center', 800);
      });
      const r = list[L.k];
      box(640, 160, 320, 320, 18, '#16283a'); dot(800, 250, 62, r.colour); text(pf(r.f), 800, 352, 40, WHITE, 'center', 800); text(r.note, 800, 398, 18, DIM, 'center', 700);
      text(`${L.el} is ${fm(r.s.x)}`, 800, 448, 28, stateColour(r.s.x), 'center', 800);
    },
    press(x, yy) {
      const list = rungs(), ox = list.map(r => r.s.x), lo = Math.min(0, ...ox), hi = Math.max(0, ...ox), seen = {};
      list.forEach((r, i) => { const same = seen[r.s.x] = (seen[r.s.x] || 0) + 1, x0 = 190 + (same - 1) * 210, y0 = 560 - (r.s.x - lo) * (470 / Math.max(1, hi - lo)); if (x >= x0 && x <= x0 + 196 && Math.abs(yy - y0) < 26) L.k = i; });
    },
    side() {
      const info = M.LADDERS[L.el], list = rungs(), r = list[L.k];
      let h = `<h2>Many states</h2><p>Many elements can have more than one oxidation state, depending on what they are joined to. Choose an element, then a substance.</p>${chips('el', L.el, Object.keys(M.LADDERS).map(e => [e, M.LADDERS[e].name]))}<p>${info.why}</p>${chips('rung', L.k, list.map((x, i) => [i, pf(x.f)]))}
        <p class="small">${r.s.terms.length > 1 ? `${M.equation(r.s)}, so ${nameOf(L.el)} is <b>${fm(r.s.x)}</b>.` : `A one-element ${r.s.charge ? 'ion: the state is the charge' : 'substance: the state is 0'}.`}</p>`;
      const q = QUIZ[L.q];
      h += '<h3>Check: naming and highest states</h3>';
      if (L.done) return h + G.finished('you can read and name different states', 'For main group elements the highest state is the number of outer electrons. Transition metals are less predictable.') + row(btn('data-mode="hard"', 'Next: harder cases')) + reminder();
      h += `<p class="small muted">Question ${L.q + 1} of ${QUIZ.length}</p><p>${q.ask}</p>${chips('ans', L.pick, q.options.map((o, i) => [i, o]), { off: L.pick === q.right })}`;
      if (L.pick !== null) h += fb(L.pick === q.right ? 'good' : 'bad', L.pick === q.right ? q.why : 'Work out the state with the rules, then try again.');
      if (L.pick === q.right) h += row(btn('data-nxt="1"', L.q < QUIZ.length - 1 ? 'Next question' : 'Finish'));
      return h + reminder();
    },
    click(d) {
      if (d.el) { L.el = d.el; L.k = 0; }
      if (d.rung !== undefined) L.k = +d.rung;
      if (d.ans !== undefined && L.pick !== QUIZ[L.q].right) L.pick = +d.ans;
      if (d.nxt) { if (L.q < QUIZ.length - 1) { L.q++; L.pick = null; } else L.done = true; }
      if (d.again) Object.assign(L, { q: 0, pick: null, done: false });
    },
  };

  // ---- 5. harder cases ----------------------------------------------------------------------------
  const make = M.HARD.map(h => () => {
    const s = M.solve(h.f, h.el, h.given), answer = +s.x.toFixed(2);
    const known = s.terms.filter(t => !t.unknown).map(t => `${t.el} is ${fm(t.ox)}`).join(', ');
    return {
      title: h.title, story: `${h.story} Find the oxidation state of <b>${h.el}</b> in <b>${pf(h.f)}</b>. Type it with its sign, such as +2 or -3.`, ask: `What is the oxidation state of ${h.el}?`, answer, unit: '', tol: 0.02, tip: h.tip,
      work: `${known}. ${M.equation(s)}, so x = <b>${fm(s.x)}</b>.${h.after ? ` ${h.after}` : ''}`,
      draw: (g, st) => { molecule(h.f, 270, el => (el === h.el ? (st.solved ? answer : null) : st.solved ? s.terms.find(t => t.el === el).ox : undefined), { r: h.f === 'Fe2(SO4)3' ? 36 : 44 }); if (st.solved && G.on('equation')) text(M.equation(s, s.x), 500, 560, 28, DIM, 'center', 700); },
    };
  });
  const hardBase = P.numbers({ title: 'Harder cases', done: ['you can handle the tricky ones', 'Split salts into ions, let the stronger rule win, and do not worry if an average is a fraction.'], next: ['Next: redox', 'redox'], make });
  const worked = [
    { t: 'Split it up', p: '<p><em>Find Cu in Cu(NO₃)₂.</em></p><p>This is an ionic compound: one copper ion and two <b>nitrate</b> ions, NO₃⁻.</p>', fig: () => { head('one copper ion and two nitrate ions'); ball(250, 300, 70, 'Cu'); molecule('NO3^-', 200, () => undefined, { r: 30 }); molecule('NO3^-', 420, () => undefined, { r: 30 }); } },
    { t: 'Use the ion charges', p: '<p>Each nitrate ion has a charge of 1−. Two of them make 2−.</p><p>The compound is neutral, so the copper ion must be <b>2+</b>. Copper is <b>+2</b>.</p>', fig: () => { head('the charges must cancel'); text('x + 2(−1) = 0', 500, 280, 56, WHITE, 'center', 800); text('x = +2', 500, 400, 48, GOOD, 'center', 800); } },
    { t: 'Nitrogen, if you need it', p: '<p>Inside one NO₃⁻: x + 3(−2) = −1, so <b>nitrogen is +5</b>.</p><p>Working one ion at a time keeps the numbers small.</p>', fig: () => { head('one ion at a time'); molecule('NO3^-', 280, el => (el === 'O' ? -2 : 5), { r: 54 }); } },
  ];
  const hard = Les.withHelp(hardBase, worked);
  const hardSide = hard.side; hard.side = () => hardSide() + reminder();

  // ---- 6. redox -----------------------------------------------------------------------------------
  const moveState = ([el, a, b]) => ({ el, a, b, x: M.solve(a, el).x, y: M.solve(b, el).x });
  const redoxBase = P.cases({
    title: 'Who was oxidised?', word: 'Reaction', done: ['you can read a redox reaction', 'Score before and after. Up is oxidised (the reductant), down is reduced (the oxidant).'], next: ['Back to the start', 'start'],
    list: M.REDOX.map(r => ({
      title: r.title, story: `<b>${r.eq}</b>`, ask: r.ask, options: r.options.map(([label, ok, why]) => [label, why, ok]),
      draw: (g, st) => {
        box(60, 75, 880, 90, 16, '#24384c'); text(r.eq, 500, 121, r.eq.length > 34 ? 28 : 38, WHITE, 'center', 800);
        const rows = r.moves.map(moveState), h = Math.min(130, 420 / rows.length);
        rows.forEach((m, i) => {
          const y = 200 + i * h + h / 2 - 12, change = m.y - m.x, colour = change > 0 ? BAD : change < 0 ? '#6fc3ff' : GOOD;
          ball(150, y, 36, m.el); text(`in ${pf(m.a)}`, 290, y - 22, 18, DIM, 'center', 700); tag(290, y - 8, st.ok ? m.x : null, 90);
          line([[380, y], [560, y]], st.ok ? colour : '#4f6579', 5); line([[544, y - 11], [562, y], [544, y + 11]], st.ok ? colour : '#4f6579', 5);
          text(`in ${pf(m.b)}`, 650, y - 22, 18, DIM, 'center', 700); tag(650, y - 8, st.ok ? m.y : null, 90);
          if (st.ok) text(change > 0 ? 'oxidised' : change < 0 ? 'reduced' : 'no change', 840, y, 24, colour, 'center', 800);
        });
      },
    })),
  });
  const redox = Object.assign({}, redoxBase, { side: () => redoxBase.side() + '<p class="small muted"><b>Oxidant</b>: takes electrons, so it is reduced. <b>Reductant</b>: gives electrons, so it is oxidised.</p>' + reminder() });

  G.start({ modes: { start, simple, rules, work, many, hard, redox } });
})();
