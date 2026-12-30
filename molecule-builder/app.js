// Molecule Builder and Namer: the page.
(function () {
  'use strict';
  const M = window.Mol, D = window.MolDraw, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, box } = G, { GOLD, DIM, WHITE } = D;
  const url = new URLSearchParams(location.search), head = t => text(t, 500, 26, 25, GOLD, 'center', 800);
  const COLS = 11, ROWS = 5, GRID = { x: 38, y: 46, cell: 84 };
  const lvl0 = Math.max(1, Math.min(4, Math.round(+url.get('level')) || 1));
  const pick = a => a[Math.floor(Math.random() * a.length)], mol = n => { const r = M.read(n); return r.mol; };
  const put = (n, bend, c, r) => M.place(mol(n), bend || 0, Math.random, c || COLS, r || ROWS);
  const GROUPS = [['alkane', 'only C–C single bonds', '-ane'], ['alkene', 'a C=C double bond', '-ene'], ['alkyne', 'a C≡C triple bond', '-yne'], ['haloalkane', 'F, Cl, Br or I on a chain', 'chloro-, bromo-…'], ['alcohol', 'an –OH group', '-ol'], ['carboxylic acid', '–COOH at the end', '-oic acid'], ['ester', '–COO– in the middle', '-yl -oate']];

  // ---- a board to build on, used by three of the activities ---------------------------------------------
  function board() {
    const s = { m: null, sel: 0, el: 'C', past: [], msg: '' };
    const fresh = () => ({ atoms: [{ el: 'C', x: 5, y: 2 }], bonds: [] });
    const reset = () => Object.assign(s, { m: fresh(), sel: 0, el: 'C', past: [], msg: '' }); reset();
    const occupied = (x, y) => s.m.atoms.findIndex(a => a.x === x && a.y === y);
    const slots = () => (s.sel < 0 || M.free(s.m, s.sel) < 1 ? [] : D.DIR.map((d, k) => [s.m.atoms[s.sel].x + d[0], s.m.atoms[s.sel].y + d[1], k]).filter(([x, y]) => x >= 0 && y >= 0 && x < COLS && y < ROWS && occupied(x, y) < 0));
    const keep = () => { s.past.push({ m: M.copy(s.m), sel: s.sel }); if (s.past.length > 80) s.past.shift(); s.msg = ''; };
    // when the chain reaches the edge, slide everything back if there is room
    function shift() {
      const xs = s.m.atoms.map(a => a.x), ys = s.m.atoms.map(a => a.y), mv = (lo, hi, n) => (lo === 0 && hi < n - 1 ? 1 : hi === n - 1 && lo > 0 ? -1 : 0);
      const dx = mv(Math.min(...xs), Math.max(...xs), COLS), dy = mv(Math.min(...ys), Math.max(...ys), ROWS); if (dx || dy) s.m.atoms.forEach(a => { a.x += dx; a.y += dy; });
    }
    function add(x, y) {
      if (s.el === 'C' && s.m.atoms.filter(a => a.el === 'C').length >= 8) { s.msg = 'This course stops at 8 carbons.'; return; }
      keep(); s.m.atoms.push({ el: s.el, x, y }); s.m.bonds.push({ a: s.sel, b: s.m.atoms.length - 1, o: 1 });
      if (s.el === 'C' || s.el === 'O') s.sel = s.m.atoms.length - 1;
      shift();
    }
    function cycle(b) {
      keep(); const room = Math.min(M.free(s.m, b.a), M.free(s.m, b.b)), max = Math.min(3, b.o + room, s.m.atoms[b.a].el === 'C' && s.m.atoms[b.b].el === 'C' ? 3 : 2);
      if (max === 1) { s.past.pop(); s.msg = 'Those two atoms have no spare bonds, so this one has to stay single.'; return; } b.o = b.o >= max ? 1 : b.o + 1;
    }
    function remove() {
      if (s.m.atoms.length === 1) { s.msg = 'This is the last atom. Change it by adding to it.'; return; }
      const near = M.graph(s.m)[s.sel]; if (near.length > 1) { s.msg = 'That atom is in the middle. Take atoms off from an end.'; return; }
      keep(); const i = s.sel, to = near[0][0]; s.m.atoms.splice(i, 1); s.m.bonds = s.m.bonds.filter(b => b.a !== i && b.b !== i).map(b => ({ a: b.a - (b.a > i), b: b.b - (b.b > i), o: b.o })); s.sel = to - (to > i);
      if (!s.m.atoms.some(a => a.el === 'C')) { const p = s.past.pop(); s.m = p.m; s.sel = p.sel; s.msg = 'Keep at least one carbon.'; }
    }
    return {
      s, reset,
      info() { const d = M.describe(s.m); if (d.geo !== 'cis') delete s.m.cis; else if (s.m.cis === undefined) { s.m.cis = false; return M.describe(s.m); } return d; },
      draw(o) { D.grid(s.m, { ...GRID, sel: s.sel, slots: slots(), ...o }); },
      press(px, py) {
        const x = Math.floor((px - GRID.x) / GRID.cell), y = Math.floor((py - GRID.y) / GRID.cell), i = occupied(x, y);
        // near the middle of a bond counts as a tap on the bond
        const b = s.m.bonds.find(q => { const u = D.at(GRID, s.m.atoms[q.a]), v = D.at(GRID, s.m.atoms[q.b]); return Math.hypot(px - (u[0] + v[0]) / 2, py - (u[1] + v[1]) / 2) < GRID.cell * 0.25; });
        if (b) return cycle(b); if (i >= 0) { s.sel = i; s.msg = ''; return; }
        const sl = slots().find(q => q[0] === x && q[1] === y); if (sl) add(x, y);
      },
      panel() {
        const sl = slots(), b = s.m.bonds.find(q => q.b === s.sel || q.a === s.sel), d = this.info();
        const arrow = (k, t, n) => btn(`data-dir="${k}" aria-label="Add ${n}"`, t, true, !sl.some(q => q[2] === k));
        return `<h3>Add an atom</h3>${chips('el', s.el, [['C', 'C'], ['O', 'O'], ['F', 'F'], ['Cl', 'Cl'], ['Br', 'Br'], ['I', 'I']])}
          <p class="small">Tap a gold <b>+</b>, or use the arrows. The atom with the gold ring is the one you’re adding to: tap another atom to move it. Tap a <b>bond</b> to make it double or triple.</p>
          <div class="row pad">${arrow(3, '←', 'to the left')}${arrow(1, '↑', 'above')}${arrow(2, '↓', 'below')}${arrow(0, '→', 'to the right')}</div>
          <div class="row">${btn('data-bondc="1"', 'Change its bond', true, !b)}${btn('data-hop="1"', 'Next atom', true, s.m.atoms.length < 2)}${btn('data-del="1"', 'Remove atom', true)}${btn('data-undo="1"', 'Undo', true, !s.past.length)}${btn('data-clear="1"', 'Clear', true)}</div>
          ${d.geo === 'cis' ? `<h3>This C=C can’t rotate. Which form?</h3>${chips('cis', s.m.cis ? 'c' : 't', [['c', 'cis (same side)'], ['t', 'trans (opposite sides)']])}` : ''}${s.msg ? fb('bad', s.msg) : ''}`;
      },
      click(d) {
        if (d.el) s.el = d.el;
        if (d.dir !== undefined) { const q = slots().find(z => z[2] === +d.dir); if (q) add(q[0], q[1]); }
        if (d.bondc) { const near = s.m.bonds.filter(q => q.a === s.sel || q.b === s.sel); if (near.length) cycle(near[0]); }
        if (d.hop) { s.sel = (s.sel + 1) % s.m.atoms.length; s.msg = ''; }
        if (d.del) remove(); if (d.undo && s.past.length) { const p = s.past.pop(); s.m = p.m; s.sel = p.sel; s.msg = ''; } if (d.clear) { keep(); const p = s.past; reset(); s.past = p; }
        if (d.cis) s.m.cis = d.cis === 'c';
      },
    };
  }
  const strip = () => box(30, 476, 940, 152, 12, '#16283a');

  // ---- 0. walkthrough -----------------------------------------------------------------------------------
  const mk = (paths, dbl) => { const m = { atoms: [], bonds: [] }, at = {}; paths.split('|').forEach(p => p.split(' ').reduce((prev, t) => { const [x, y, e] = t.split(','), k = x + ',' + y; if (at[k] === undefined) { m.atoms.push({ el: e || 'C', x: +x, y: +y }); at[k] = m.atoms.length - 1; } if (prev !== null) m.bonds.push({ a: prev, b: at[k], o: 1 }); return at[k]; }, null)); (dbl || []).forEach(([k, o]) => { m.bonds[k].o = o; }); return m; };
  const big = (m, o) => D.grid(m, { ...GRID, ...o });
  const bent = mk('4,3 5,3 6,3 7,3 7,2 7,1|5,3 5,2'), rev = c => c.slice().reverse();
  const intro = [
    { t: 'Carbon always makes four bonds', p: '<p>Every molecule here is a skeleton of <b>carbon</b> atoms. Each carbon makes exactly <b>four</b> bonds. Hydrogens fill whatever is left over.</p><p>In the builder you only place the carbons (and O or halogens). The hydrogens look after themselves.</p>',
      fig: (g, t) => { head('propane: three carbons, and hydrogens fill the gaps'); big(mk(t % 6 < 2 ? '4,2' : t % 6 < 3.5 ? '4,2 5,2' : '4,2 5,2 6,2')); },
      ask: ['A carbon is joined to two other carbons by single bonds. How many hydrogens does it have?', ['1', '2', '3'], 1, '4 bonds − 2 used = 2 left for hydrogen.'] },
    { t: 'Two ways to draw the same thing', p: '<p>Chemists got tired of writing every C and H. A <b>skeletal structure</b> keeps only the lines between carbons.</p><p>Every <b>end</b> and every <b>corner</b> is a carbon.</p>',
      fig: () => { head('butane, drawn two ways'); D.grid(mk('0,0 1,0 2,0 3,0'), { x: 60, y: 200, cell: 100 }); D.skel(mol('butane'), 540, 160, 400, 180, { dots: true, unit: 95 }); text('every atom drawn', 260, 390, 22, DIM); text('skeletal: count the dots', 740, 390, 22, DIM); },
      ask: ['A zigzag has 5 lines and no branches. How many carbons?', ['4', '5', '6'], 2, 'Count the ends and corners, not the lines: 5 lines have 6 points.'] },
    { t: 'A name is an address', p: '<p>Say you live at <b>2 Pentane Street</b>. In <b>2-methylpentane</b>:</p><ul><li><b>pent</b>: the street is 5 carbons long</li><li><b>ane</b>: all single bonds</li><li><b>2-methyl</b>: a one-carbon branch lives at number 2</li></ul>',
      fig: () => { head('2-methylpentane'); const m = mk('3,2 4,2 5,2 6,2 7,2|4,2 4,1'); big(m, { num: [0, 1, 2, 3, 4] }); text('gold = the street.  the branch at number 2 is the methyl', 500, 540, 24, GOLD, 'center', 700); },
      ask: ['Which part of the name tells you how long the main chain is?', ['2', 'methyl', 'pent'], 2, 'pent = 5. The front of the name is about the branches.'] },
    { t: 'The longest chain can bend', p: '<p>The street doesn’t have to be a straight line. Trace with your finger from any end to any other end, and find the <b>longest</b> path without lifting.</p><p>Press an answer first. Then check it against the gold path.</p>',
      fig: (g, t) => { head(t > 6 ? 'six carbons, round the corner' : 'how long is the longest chain?'); big(bent, t > 6 ? { num: [0, 1, 2, 3, 4, 5] } : {}); },
      ask: ['How long is the longest chain?', ['4', '5', '6'], 2, 'Go along the bottom, then turn up the right-hand side. It’s a hexane.'] },
    { t: 'Start from the end that gives the lowest numbers', p: '<p>You can number a street from either end. Everyone agrees to use the end that gives the <b>lowest</b> numbers, so there’s only one name.</p><p>A double or triple bond, –OH, –COOH or C=O gets the low number <b>first</b>. Branches come second.</p>',
      fig: () => { head('the same molecule, numbered from each end'); const m = mk('0,1 1,1 2,1 3,1 4,1 5,1|1,1 1,0|3,1 3,0'); D.grid(m, { x: 230, y: 70, cell: 88, num: [0, 1, 2, 3, 4, 5] }); text('2 and 4', 850, 200, 32, '#7dffb0', 'center', 800); D.grid(m, { x: 230, y: 350, cell: 88, num: [5, 4, 3, 2, 1, 0] }); text('3 and 5', 850, 480, 32, '#ff9f8a', 'center', 800); },
      ask: ['What is it called?', ['3,5-dimethylhexane', '2,4-dimethylhexane', '2-methyl-4-methylhexane'], 1, 'Lowest numbers, and two of the same branch are written once with di-.'] },
    { t: 'The ending tells you the family', p: '<p>Look for the special part of the molecule, its <b>functional group</b>. It decides the ending of the name and how the molecule reacts.</p><p>An <b>ester</b> has two words, because it’s made from two molecules: the alcohol part first (ethyl), then the acid part (ethanoate).</p>',
      fig: () => { head('look for the special part'); GROUPS.forEach(([a, b, c], i) => { const y = 66 + i * 79; box(60, y, 880, 68, 10, i % 2 ? '#1b3045' : '#16283a'); text(a, 85, y + 35, 25, WHITE, 'left', 800); text(b, 320, y + 35, 22, DIM, 'left', 600); text(c, 915, y + 35, 24, GOLD, 'right', 800); }); },
      ask: ['A chain of three carbons has –OH on the end one. Its name ends in…', ['-ene', '-ol', '-oate'], 1, 'It’s propan-1-ol, an alcohol.'] },
    { t: 'Isomers: same atoms, joined differently', p: '<p>All three have the formula <b>C₅H₁₂</b>. The first two are the <b>same</b> molecule: a chain can bend without becoming something new.</p><p>The third has its carbons joined in a different way. That’s a real <b>isomer</b>.</p>',
      fig: () => { head('C₅H₁₂ three times, but only two different molecules'); [['0,1 1,1 2,1 3,1 4,1', 'pentane', 25], ['0,1 1,1 2,1 2,0 3,0', 'pentane again', 365], ['0,1 1,1 2,1 3,1|1,1 1,0', '2-methylbutane', 675]].forEach(([p, n, x]) => { D.grid(mk(p), { x, y: 200, cell: 66 }); text(n, x + 150, 400, 24, n.startsWith('2') ? GOLD : DIM, 'center', 800); }); },
      ask: ['What is the best way to check if two drawings are the same molecule?', ['see if they look alike', 'name them both', 'count the hydrogens'], 1, 'Same name, same molecule. All isomers have the same number of hydrogens, so counting doesn’t help.'] },
  ];
  const start = Les.tab(intro, ['Build a molecule', 'data-mode="build"']);

  // ---- 1. build -----------------------------------------------------------------------------------------
  const A = board(), got = {}; let AD = A.info();
  const G1 = B.goals([
    ['branch', 'An alkane with <b>two branches</b>.', () => AD.family === 'alkane' && AD.hang.length >= 2, 'Two branches, so two numbers. If they’re the same, di- as well.'],
    ['ene', 'An alkene that comes in <b>cis and trans</b> forms.', () => AD.geo === 'cis', 'Each carbon of the C=C has two different groups on it, and the C=C can’t rotate.'],
    ['ol', 'An <b>alcohol</b> with the –OH in the middle of the chain.', () => AD.kind === 'ol' && AD.suffix[0] > 1, 'The number before -ol says where the –OH is.'],
    ['acid', 'A <b>carboxylic acid</b>. You need a C=O and an –OH on the same carbon.', () => AD.kind === 'acid', 'The –COOH carbon is always carbon 1, so its number is left out.'],
    ['ester', 'An <b>ester</b>. Keep the chain going past the O.', () => AD.kind === 'ester', 'The side with the C=O is the acid part, and it goes last in the name.'],
    ['long', 'A molecule whose <b>longest chain bends</b>.', () => AD.family && AD.chain.length > 3 && new Set(AD.chain.map(i => A.s.m.atoms[i].x)).size > 1 && new Set(AD.chain.map(i => A.s.m.atoms[i].y)).size > 1, 'Switch on Numbering to see the path it takes.'],
  ], got);
  const build = {
    draw() {
      const m = A.s.m, d = AD; A.draw({ num: G.on('number') && d.family ? d.chain : [] }); strip();
      const sk = G.on('skel'), X = sk ? 400 : 55;
      if (sk) D.skel(m, 45, 482, 330, 140, { num: G.on('number') && d.family ? d.chain : [] });
      if (!d.family) { text('no name for this one', X, 530, 28, DIM, 'left', 800); text('see the panel for why', X, 570, 19, DIM, 'left', 600); return; }
      if (G.on('name')) text(d.name, X, 512, d.name.length > 26 ? 25 : 32, GOLD, 'left', 800); else text('what is it called?', X, 512, 26, DIM, 'left', 700);
      if (G.on('form')) { text(M.condensed(m), X, 556, M.condensed(m).length > 38 ? 18 : 23, WHITE, 'left', 700); text(d.formula, X, 598, 23, DIM, 'left', 700); }
      else text(d.family, X, 556, 22, DIM, 'left', 700);
    },
    press(x, y) { A.press(x, y); AD = A.info(); G1.check(); },
    side() {
      const d = AD;
      return `<h2>Build a molecule</h2>${d.family ? `<p>This is ${/^[aeiou]/.test(d.family) ? 'an' : 'a'} <b>${d.family}</b>.${d.geo === 'ez' ? ' It has two forms around the C=C, but naming them needs a system (E and Z) that is beyond this course.' : ''}</p>` : fb('info', d.why)}${A.panel()}${G1.html('you have built every family in the course', 'Next, name some molecules yourself.')}${Object.keys(got).length === 6 ? row(btn('data-mode="name"', 'Name it')) : ''}`;
    },
    click(d) { if (d.again) G1.reset(); else A.click(d); AD = A.info(); G1.check(); },
  };

  // ---- questions ----------------------------------------------------------------------------------------
  const LV = [[1, '1: alkanes'], [2, '2: double bonds and halogens'], [3, '3: alcohols and acids'], [4, '4: esters']];
  const memo = {};
  function pool(l) {
    if (memo[l]) return memo[l];
    const r = (a, b, f) => { let o = []; for (let n = a; n <= b; n++) o = o.concat(f(n)); return o; };
    let list = l === 1 ? r(3, 8, M.alkanes) : l === 2 ? [...r(3, 6, n => M.multi(n, 2)), ...r(3, 6, n => M.multi(n, 3)), ...r(2, 5, n => M.halo(n, ['Br'])), ...r(2, 5, n => M.halo(n, ['Cl'])), ...M.halo(3, ['Cl', 'Cl']), ...M.halo(4, ['Br', 'Cl'])]
      : l === 3 ? [...r(2, 6, M.alcohols), ...r(1, 6, M.acids)] : r(2, 6, M.esters);
    list = list.filter(m => { const d = M.describe(m); return !/\(/.test(d.name) && d.geo !== 'ez' && d.hang.length < 4; });
    return (memo[l] = list);
  }
  // families turn up equally often, however many isomers they have
  function deal(l, last) { for (let k = 0; k < 40; k++) { const all = pool(l), fam = pick([...new Set(all.map(m => M.describe(m).family))]), size = pick([0, 1, 2]), c = all.filter(m => M.describe(m).family === fam), m = pick(size && c.length > 3 ? c.filter(x => M.describe(x).hang.length >= (l === 4 ? 0 : 1)).concat(c.slice(0, 1)) : c); if (M.canon(m) !== last) return m; } return pool(l)[0]; }

  // ---- 2. name it ---------------------------------------------------------------------------------------
  const N = { level: lvl0, count: 0, first: 0 };
  const locs = d => [...(d.kind === 'multi' || d.kind === 'ol' ? d.suffix : []), ...d.hang.map(h => h.at).sort((a, b) => a - b)];
  function flipped(d) { const n = d.chain.length, f = p => n + 1 - p; return [...(d.kind === 'multi' ? d.suffix.map(p => n - p) : d.kind === 'ol' ? d.suffix.map(f).sort((a, b) => a - b) : []), ...d.hang.map(h => f(h.at)).sort((a, b) => a - b)]; }
  function loadN() {
    let m = null; const src = deal(N.level, N.key); m = M.place(src, Math.random() < 0.55 && M.describe(src).chain.length > 3 ? 1 : 0, Math.random, COLS, ROWS) || M.place(src, 0, Math.random, COLS, ROWS);
    const d = M.describe(m), lo = locs(d), hi = flipped(d);
    const steps = [N.level > 1 && 'family', N.level === 4 ? 'acid' : 'chain', N.level === 4 && 'alk', N.level < 4 && !['acid', 'al'].includes(d.kind) && lo.length && String(lo) !== String(hi) && 'end', 'name'].filter(Boolean);
    Object.assign(N, { m, d, key: M.canon(m), steps, i: 0, tries: 0, all: 0, msg: '', val: '', other: null, over: false, shown: false, oks: [], lo, hi, swap: Math.random() < 0.5, skel: d.geo !== 'cis' && Math.random() < 0.4 });
  }
  loadN();
  const size = n => `${n} carbon${n === 1 ? '' : 's'} → <b>${M.STEM[n]}-</b>`;
  const alkLen = d => { const x = d.alkyl.match(/(meth|eth|prop|but|pent|hex|hept)(an-\d-)?yl$/); return M.STEM.indexOf(x[1]); };
  function judge(typed) {
    const d = N.d, r = M.read(typed); N.other = null;
    if (r.err) return r.err;
    const y = M.describe(r.mol);
    if (M.canon(r.mol) !== N.key) {
      N.other = r.mol; const a = M.formula(r.mol), b = d.formula;
      if (!y.family) return y.why;
      const why = y.family !== d.family ? `That’s the name of ${/^[aeiou]/.test(y.family) ? 'an' : 'a'} <b>${y.family}</b>. Look at the functional group again.` : a !== b ? `That name has the formula ${a}, but this molecule is ${b}. Count the carbons in your name.` : y.chain.length !== d.chain.length ? (d.kind === 'ester' ? 'Right number of atoms, but split differently. The side with the C=O is the acid part, and its name goes last.' : 'Right number of atoms, but the longest chain is a different length.') : 'Right pieces, but at least one is on a different carbon.';
      return `${why} Your name describes the small drawing at the bottom of the picture.`;
    }
    const plain = s => s.toLowerCase().replace(/[‐-–−]/g, '-').replace(/\s+/g, ' ').trim();
    if (r.old || plain(typed) === d.name || y.name === d.name && plain(typed).replace(/^(cis|trans)-/, '') === d.name.replace(/^(cis|trans)-/, '')) return '';
    if (/^(cis|trans)-/.test(plain(typed)) && plain(typed).slice(plain(typed).indexOf('-') + 1) === d.name) return '';
    const flat = s => s.replace(/isopropyl/g, 'propan-2-yl').replace(/[-,\s\d]/g, ''); if (flat(plain(typed)) === flat(d.name) && String((plain(typed).match(/\d/g) || []).slice().sort()) === String((d.name.match(/\d/g) || []).slice().sort())) return '';
    if ((/butan-2-one/).test(plain(typed)) || (/propan-2-one/).test(plain(typed))) return '';
    if (r.chain.length < d.chain.length) return `That does describe this molecule, but there’s a longer chain than ${r.chain.length}. Trace round the corners.`;
    const nums = (plain(typed).match(/\d/g) || []).map(Number), want = (d.name.match(/\d/g) || []).map(Number); if (nums.reduce((a, b) => a + b, 0) > want.reduce((a, b) => a + b, 0)) return 'That does describe this molecule, but it’s numbered from the wrong end. Count from the other end and use the lower numbers.';
    if (nums.length < want.length) return 'You have the right molecule. Now put in the numbers that say where each part is.';
    return 'You have the right molecule. Check the order: branches go in alphabetical order, ignoring di- and tri-.';
  }
  const nameIt = {
    draw() {
      head(N.over ? N.d.name : 'what is it called?');
      const k = N.steps[N.i], path = N.over || k === 'name' && N.i > 0 && N.level < 4 ? N.d.chain : [], ends = k === 'end' && !N.over;
      if (N.skel) D.skel(N.m, 60, 60, 880, 400, { unit: 105, num: path }); else D.grid(N.m, { ...GRID, num: path });
      if (ends) {
        const c = N.swap ? rev(N.d.chain) : N.d.chain; strip(); ['A', 'B'].forEach((t, i) => { const x = 60 + i * 460; text(t, x, 500, 24, GOLD, 'left', 800); D.skel(N.m, x + 20, 482, 400, 140, { num: i ? rev(c) : c }); });
      } else if (N.other) { strip(); text('your name', 60, 520, 21, DIM, 'left', 700); text('describes:', 60, 548, 21, DIM, 'left', 700); D.skel(N.other, 200, 482, 700, 140, {}); }
      else if (N.over) { strip(); D.skel(N.m, 45, 482, 340, 140, {}); text(M.condensed(N.m), 420, 530, 23, WHITE, 'left', 700); text(N.d.formula, 420, 575, 23, DIM, 'left', 700); }
    },
    side() {
      const d = N.d, k = N.steps[N.i];
      let h = `<h2>Name it</h2>${chips('level', N.level, LV)}`;
      if (N.oks.length) h += `<ul class="oks">${N.oks.map(t => `<li>${t}</li>`).join('')}</ul>`;
      if (N.over) return h + fb(N.shown ? 'info' : 'good', `${N.shown ? 'Its name is' : 'Yes:'} <b>${d.name}</b>${d.geo === 'cis' ? ' (it has cis and trans forms, but this drawing doesn’t show which)' : ''}.`) + `<h3>How the name fits</h3>${parts(d)}` + row(btn('data-new="1"', 'New molecule'), btn('data-mode="make"', 'Build from a name', true)) + (N.count >= 4 && N.level < 4 ? `<p class="small muted">That’s ${N.count + 1} named. Feeling steady? Try level ${N.level + 1}.</p>` : '');
      const Q = {
        family: () => `<h3>What family is it?</h3>${chips('ans', '', GROUPS.map(g => [g[0], g[0]]))}`,
        chain: () => `<h3>How many carbons are in the main chain?</h3><p class="small">${d.kind === 'multi' ? 'It has to include the double or triple bond.' : d.kind === 'acid' ? 'Count the –COOH carbon too.' : d.kind === 'ol' ? 'It has to include the carbon with the –OH.' : 'The longest path, even if it bends.'}</p>${chips('ans', '', [1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, n]))}`,
        acid: () => `<h3>The acid part: how many carbons?</h3><p class="small">It’s the side with the C=O. Count the C=O carbon.</p>${chips('ans', '', [1, 2, 3, 4, 5, 6].map(n => [n, n]))}`,
        alk: () => `<h3>The alcohol part: how many carbons in its chain?</h3><p class="small">It’s the side joined by the O with two single bonds.</p>${chips('ans', '', [1, 2, 3, 4, 5, 6].map(n => [n, n]))}`,
        end: () => `<h3>Which end is carbon 1?</h3><p class="small">Compare the two numberings under the molecule.</p>${chips('ans', '', [['A', 'numbering A'], ['B', 'numbering B']])}`,
        name: () => `<h3>Write the name</h3><div class="field"><input id="nm" class="wide" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="The name" value="${N.val.replace(/"/g, '&quot;')}"> ${btn('data-check="1"', 'Check')}</div><p class="small muted">Commas between numbers, hyphens between a number and a letter.${N.level === 4 ? ' Alcohol part, a space, then the acid part.' : ''}</p>`,
      };
      h += Q[k]() + (N.msg ? fb('bad', N.msg) : '');
      return h + row(N.tries > 1 ? btn('data-show="1"', 'Show me this step', true) : '', k !== 'name' ? btn('data-skip="1"', 'I can name it now', true) : '');
    },
    input(el) { if (el.id === 'nm') N.val = el.value; },
    click(q) {
      const d = N.d, k = N.steps[N.i];
      const next = t => { if (t) N.oks.push(t); N.i++; N.tries = 0; N.msg = ''; };
      if (q.level) { N.level = +q.level; N.count = 0; loadN(); return; }
      if (q.new) { N.count++; loadN(); return; }
      const good = { family: () => `It’s ${/^[aeiou]/.test(d.family) ? 'an' : 'a'} <b>${d.family}</b>.`, chain: () => size(d.chain.length), acid: () => `Acid part: ${size(d.chain.length)}`, alk: () => `Alcohol part: ${size(alkLen(d))}`, end: () => `Lowest numbers: <b>${N.lo.join(', ')}</b>, not ${N.hi.join(', ')}.` };
      if (q.skip) { N.i = N.steps.length - 1; N.tries = 0; N.msg = ''; return; }
      if (q.show) { if (k === 'name') { N.over = N.shown = true; N.other = null; } else next(good[k]()); return; }
      if (q.ans !== undefined && !N.over) {
        const a = q.ans, want = { family: d.family, chain: d.chain.length, acid: d.chain.length, alk: d.alkyl && alkLen(d), end: N.swap ? 'B' : 'A' }[k];
        if (String(want) === a) return next(good[k]());
        N.tries++; const g = GROUPS.find(x => x[0] === a);
        N.msg = k === 'family' ? `${/^[aeiou]/.test(a) ? 'An' : 'A'} ${a} has ${g[1]}. Can you see that here?` : k === 'end' ? `That gives ${N.hi.join(', ')}. The other end gives lower numbers${d.kind === 'multi' ? '. The multiple bond gets its number first' : d.kind === 'ol' ? '. The –OH gets its number first' : ''}.` : k === 'chain' ? (+a < want ? 'There’s a longer one. Start at one end and trace round the corners.' : d.kind ? 'Trace it again without going back over a carbon. It also has to include the functional group.' : 'Trace it again without going back over a carbon.') : 'Split the molecule at the O that has two single bonds. Count only the carbons on that side, along the longest path.';
      }
      if (q.check) { if (!N.val.trim()) { N.msg = 'Type a name first.'; return; } N.msg = judge(N.val); if (N.msg) N.tries++; else { N.over = true; N.other = null; } }
    },
  };
  // the pieces of a name, in the order you would read them backwards
  function parts(d) {
    const li = [], fam = { alkane: '<b>-ane</b>: all single bonds', haloalkane: '<b>-ane</b>: all single bonds in the chain' }[d.family], n = d.chain.length;
    li.push(`<b>${M.STEM[n]}</b>: ${d.kind === 'ester' ? `${n} carbon${n > 1 ? 's' : ''} in the acid part, counting the C=O` : `${n} carbon${n > 1 ? 's' : ''} in the main chain`}`);
    if (fam) li.push(fam); if (d.kind === 'multi') li.push(`<b>${d.family === 'alkene' ? '-ene' : '-yne'}</b>: a ${d.family === 'alkene' ? 'double' : 'triple'} bond starting at carbon ${d.suffix[0]}`);
    if (d.kind === 'ol') li.push(`<b>-ol</b>: –OH on carbon ${d.suffix.join(' and ')}`); if (d.kind === 'acid') li.push('<b>-oic acid</b>: –COOH, and its carbon is number 1'); if (d.kind === 'ester') li.push('<b>-oate</b>: the C=O side of an ester', `<b>${d.alkyl}</b>: the group on the other side of the O`);
    d.hang.forEach(h => li.push(`<b>${h.name}</b> on carbon ${h.at}`)); return `<ul class="small">${li.map(x => `<li>${x}</li>`).join('')}</ul>`;
  }

  // ---- 3. build from a name -----------------------------------------------------------------------------
  const K = { b: board(), level: lvl0, count: 0 };
  function loadK() { const m = M.copy(deal(K.level, K.key)); if (M.describe(m).geo === 'cis') m.cis = Math.random() < 0.5; Object.assign(K, { m, d: M.describe(m), key: M.canon(m), tries: 0, msg: '', over: false, clue: false, shown: false }); K.b.reset(); }
  loadK();
  const make = {
    draw() {
      head(K.d.name); if (K.over) { D.skel(K.m, 60, 60, 880, 400, { unit: 105, num: K.d.chain }); strip(); text(M.condensed(K.m), 500, 535, 26, WHITE, 'center', 700); text(K.d.formula, 500, 585, 24, DIM, 'center', 700); return; }
      K.b.draw({}); strip(); D.skel(K.b.s.m, 45, 482, 910, 140, {});
    },
    press(x, y) { if (!K.over) { K.b.press(x, y); K.msg = ''; } },
    side() {
      let h = `<h2>Build from a name</h2>${chips('level', K.level, LV)}<div class="ask">Build <b>${K.d.name}</b></div>`;
      if (K.over) return h + fb(K.shown ? 'info' : 'good', K.shown ? 'Here it is, with the main chain numbered.' : `That’s it. ${K.tries ? '' : 'First try.'}`) + `<h3>How the name fits</h3>${parts(K.d)}` + row(btn('data-new="1"', 'New name'), btn('data-mode="hunt"', 'Isomer hunt', true));
      h += `<p class="small">Read the name <b>backwards</b>: the ending first, then the chain, then the branches.</p>${K.clue ? parts(K.d) : ''}${K.msg ? fb('bad', K.msg) : ''}${row(btn('data-check="1"', 'Check my molecule'), K.clue ? '' : btn('data-clue="1"', 'Help me read it', true), K.tries > 1 ? btn('data-show="1"', 'Show me', true) : '')}`;
      return h + K.b.panel();
    },
    click(q) {
      if (q.level) { K.level = +q.level; K.count = 0; loadK(); return; } if (q.new) { K.count++; loadK(); return; }
      if (q.clue) { K.clue = true; return; } if (q.show) { K.over = K.shown = true; return; }
      if (q.check) {
        const y = K.b.info(), d = K.d, me = K.b.s.m;
        if (M.canon(me) === K.key && (d.geo !== 'cis' || me.cis === K.m.cis)) { K.over = true; return; }
        K.tries++;
        K.msg = !y.family ? y.why : `You have built <b>${y.name}</b>. ` + (y.name.replace(/^(cis|trans)-/, '') === d.name.replace(/^(cis|trans)-/, '') ? 'Right atoms and bonds. Now choose the other form: cis or trans.' : y.family !== d.family ? `That’s ${/^[aeiou]/.test(y.family) ? 'an' : 'a'} ${y.family}. The ending of the name asks for ${/^[aeiou]/.test(d.family) ? 'an' : 'a'} ${d.family}.` : y.chain.length !== d.chain.length ? `Its ${d.kind === 'ester' ? 'acid part' : 'main chain'} has ${y.chain.length} carbon${y.chain.length > 1 ? 's' : ''}. ${M.STEM[d.chain.length]}- means ${d.chain.length}.` : d.alkyl !== y.alkyl ? `The first word should be ${d.alkyl}. Check the side past the O.` : d.hang.length !== y.hang.length ? `The chain is right. Now check how many branches or halogens it needs: ${d.hang.length}.` : 'The right pieces, but compare the numbers in the two names.');
        return;
      }
      if (!K.over) { K.b.click(q); K.msg = ''; }
    },
  };

  // ---- 4. isomer hunt -----------------------------------------------------------------------------------
  const HUNT = [
    ['C₄H₁₀', 'alkanes', () => M.alkanes(4)], ['C₅H₁₂', 'alkanes', () => M.alkanes(5)], ['C₄H₁₀O', 'alcohols only', () => M.alcohols(4)], ['C₃H₆Cl₂', 'two chlorines', () => M.halo(3, ['Cl', 'Cl'])],
    ['C₄H₈', 'alkenes only, counting cis and trans', () => M.withGeo(M.multi(4, 2))], ['C₆H₁₄', 'alkanes', () => M.alkanes(6)], ['C₄H₈O₂', 'acids and esters', () => [...M.acids(4), ...M.esters(4)]], ['C₇H₁₆', 'alkanes, for experts', () => M.alkanes(7)],
  ];
  const H = { b: board(), i: Math.max(0, Math.min(HUNT.length, Math.round(+url.get('hunt')) || 1) - 1) };
  const id = m => M.canon(m) + (M.describe(m).geo === 'cis' ? (m.cis ? 'c' : 't') : '');
  function loadH() { H.all = HUNT[H.i][2](); H.ids = H.all.map(id); H.found = []; H.msg = null; H.over = false; H.b.reset(); }
  loadH();
  const hunt = {
    draw() {
      head(`${HUNT[H.i][0]}: ${HUNT[H.i][1]}`); if (!H.over) H.b.draw({}); 
      const n = H.found.length, cols = H.over ? 3 : Math.max(5, n), cw = 940 / cols, y0 = H.over ? 60 : 476, rh = H.over ? 188 : 152;
      if (!H.over) strip(); if (!n) text('isomers you find go here', 500, 552, 22, DIM, 'center', 700);
      H.found.forEach((m, k) => { const x = 30 + (k % cols) * cw, y = y0 + Math.floor(k / cols) * rh; if (H.over) box(x + 4, y, cw - 8, rh - 8, 10, '#16283a'); D.skel(m, x + 8, y + 6, cw - 16, rh - 46, { unit: 40 }); const t = M.describe(m).name; text(t, x + cw / 2, y + rh - 24, Math.min(19, cw * 1.75 / t.length), GOLD, 'center', 700); });
    },
    press(x, y) { if (!H.over) { H.b.press(x, y); H.msg = null; } },
    side() {
      const [f, k] = HUNT[H.i];
      let h = `<h2>Isomer hunt</h2>${chips('hunt', H.i, HUNT.map((x, i) => [i, x[0]]))}<div class="ask">Find every isomer of <b>${f}</b> (${k}).</div>`;
      if (H.over) return h + `<div class="done"><h3>That’s all ${H.all.length}.</h3><p>Every one has a different name, so every one is a different molecule.</p></div>` + row(H.i < HUNT.length - 1 ? btn('data-hunt="' + (H.i + 1) + '"', 'Next hunt') : btn('data-mode="build"', 'Back to building'));
      h += `<p class="small">Start with the longest chain. Then make the chain one shorter, and find every place the spare carbon can go.</p><p>Found: <b>${H.found.length}</b></p>${row(btn('data-keep="1"', 'Add this one'), btn('data-all="1"', 'I think that’s all', true, !H.found.length))}${H.msg ? fb(...H.msg) : ''}`;
      return h + H.b.panel();
    },
    click(q) {
      if (q.hunt !== undefined) { H.i = +q.hunt; loadH(); return; }
      if (q.keep) {
        const m = M.copy(H.b.s.m), d = H.b.info(); if (d.geo === 'cis') m.cis = H.b.s.m.cis; const f = M.formula(m), k = H.found.findIndex(x => id(x) === id(m));
        H.msg = f !== HUNT[H.i][0] ? ['bad', `This one is ${f}. You need ${HUNT[H.i][0]}.`] : k >= 0 ? ['bad', `You already have this one: number ${k + 1} is also <b>${d.name}</b>. Turning a molecule around, or bending its chain, doesn’t make a new one.`] : !H.ids.includes(id(m)) ? ['bad', `The formula is right, but this hunt is for ${HUNT[H.i][1]}.${d.family ? ` This is ${/^[aeiou]/.test(d.family) ? 'an' : 'a'} ${d.family}.` : ' ' + d.why}`] : ['good', `<b>${d.name}</b> is a new one. Change it, or clear the board, and look for another.`];
        if (H.msg[0] === 'good') { H.found.push(m); if (H.found.length === H.all.length && H.all.length > 6) H.msg[1] += ' Do you think there are more?'; }
        return;
      }
      if (q.all) {
        const miss = H.all.filter(m => !H.found.some(x => id(x) === id(m))); if (!miss.length) { H.over = true; return; }
        const d = M.describe(miss[0]), twin = d.geo === 'cis' && H.found.some(x => M.canon(x) === M.canon(miss[0]));
        H.msg = ['info', twin ? 'Not yet. One you have found has a cis form and a trans form.' : `Not yet, there’s at least one more. Try ${/^[aeiou]/.test(d.family) ? 'an' : 'a'} ${d.family} with ${d.kind === 'ester' ? `${d.chain.length} carbon${d.chain.length > 1 ? 's' : ''} in the acid part` : `a main chain of ${d.chain.length}`}.`]; return;
      }
      H.b.click(q); H.msg = null;
    },
  };

  G.start({ modes: { start, build, name: nameIt, make, hunt } });
  G.started = true;
})();
