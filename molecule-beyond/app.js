// Molecule Builder, Beyond the HSC: the page.
(function () {
  'use strict';
  const M = window.Mol, D = window.MolDraw, X = window.MolData, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, box } = G, { GOLD, DIM, WHITE } = D, { FAM, SETS, TWO, LADDER, TAG } = X;
  const url = new URLSearchParams(location.search), num = (k, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+url.get(k)) || lo));
  const fit = (t, x, y, size, col, al, w) => text(t, x, y, Math.max(12, Math.min(size, w * 1.78 / t.length)), col, al || 'center', 800), head = t => fit(t, 500, 28, 28, GOLD, 'center', 940);
  const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, cap = s => s[0].toUpperCase() + s.slice(1);
  const made = {}, mol = n => made[n] || (made[n] = M.read(n).mol), desc = m => M.describe(m), fam = k => FAM.find(f => f.k === k);
  const strip = () => box(30, 476, 940, 152, 12, '#16283a'), HI = 'rgba(125,255,176,.32)', LO = 'rgba(124,199,255,.32)';
  // which of the families on this page a molecule belongs to
  const famOf = d => (['one', 'al', 'amine', 'amide', 'nitrile', 'sh'].includes(d.kind) ? d.kind : d.kind ? '' : ({ ether: 'ether', peroxide: 'peroxide', diene: 'diene', 'benzene compound': 'benz', cycloalkane: 'ring', cycloalkene: 'ring' })[d.family] || '');
  // colour the atoms of a group: { atom: colour }
  function glow(d, type, col) { const o = {}; d.list.filter(g => g.type === type).forEach(g => { g.own.forEach(i => { o[i] = col; }); if (['acid', 'ester', 'amide', 'nitrile', 'al', 'one'].includes(type)) o[g.c] = col; }); return o; }

  // ---- how a name fits together -------------------------------------------------------------------------
  function parts(d) {
    const li = [], n = d.chain.length, W = { acid: '–COOH', ester: 'the C=O side of an ester', amide: 'N joined onto a C=O', nitrile: 'C≡N', al: 'C=O with an H on it', one: 'C=O', ol: '–OH', sh: '–SH', ooh: '–O–O–H', amine: 'N' };
    const kept = /(phenol|aniline|benz(oic acid|oate|amide|onitrile|aldehyde))$/.exec(d.tail);
    if (d.aro) li.push(kept ? `<b>${kept[0]}</b>: a benzene ring with ${W[d.kind]} on carbon 1` : '<b>benzene</b>: a ring of six with three double bonds');
    else li.push(`<b>${d.ringed ? 'cyclo' : ''}${M.STEM[n]}</b>: ${d.ringed ? `a ring of ${n} carbons` : `${plural(n, 'carbon')} in the main chain`}`);
    if (d.en.length) li.push(`<b>-${['', 'ene', 'diene', 'triene'][d.en.length]}</b>: ${d.en.length > 1 ? 'double bonds starting at carbons' : 'a double bond starting at carbon'} ${d.en.join(' and ')}`);
    if (d.yn.length) li.push(`<b>-yne</b>: a triple bond starting at carbon ${d.yn.join(' and ')}`);
    if (d.kind && !kept) { const e = d.tail.match(/(dioic acid|oic acid|carboxylic acid|oate|carboxylate|amide|carboxamide|dinitrile|nitrile|carbonitrile|carbaldehyde|dial|al|[dt]r?ione|one|[dt]r?iol|ol|dithiol|thiol|peroxol|diamine|amine)$/)[0], own = /^carb/.test(e); li.push(`<b>-${e}</b>: ${W[d.kind]}${own ? ', joined onto the ring' : d.ringed || !['acid', 'ester', 'amide', 'nitrile', 'al'].includes(d.kind) ? ` on carbon ${d.loc.join(' and ')}` : d.loc.length > 1 ? ' at both ends' : ', and its carbon is number 1'}`); }
    if (d.other) li.push(`<b>${d.other}</b>: the group on the other side of the O`);
    const by = {}; d.hang.forEach(h => (by[h.name] = by[h.name] || []).push(h.at));
    Object.keys(by).forEach(k => { const at = by[k].sort((a, b) => a - b), N = !at[0], num1 = !new RegExp('\\d').test(d.name.split(k)[0].slice(-3)) && !N; li.push(`<b>${at.length > 1 ? ['', '', 'di', 'tri', 'tetra'][at.length] || '' : ''}${k}</b>: ${GROUPTEXT(k)} on ${N ? 'the nitrogen' : 'carbon ' + at.join(' and ')}${num1 && at.length === 1 ? ' (no number needed)' : ''}`); });
    return `<ul class="small">${li.map(x => `<li>${x}</li>`).join('')}</ul>`;
  }
  const GROUPTEXT = k => ({ hydroxy: '–OH', oxo: '=O', amino: '–NH₂', cyano: '–C≡N', sulfanyl: '–SH', formyl: '–CHO', methoxy: '–O–CH₃', ethoxy: '–O–CH₂CH₃', methylperoxy: '–O–O–CH₃', ethylperoxy: '–O–O–CH₂CH₃', phenyl: 'a benzene ring', methyl: '–CH₃', ethyl: '–CH₂CH₃', fluoro: 'F', chloro: 'Cl', bromo: 'Br', iodo: 'I' })[k] || 'a branch';

  // ---- 0. walkthrough -----------------------------------------------------------------------------------
  const show = (n, x, y, w, h, o) => { const d = desc(mol(n)); D.skel(mol(n), x, y, w, h, { unit: 90, ...(o && o.num ? { num: d.chain } : {}), ...(o && o.hi ? { glow: { ...glow(d, o.hi, HI), ...(o.lo ? glow(d, o.lo, LO) : {}) } } : {}), every: o && o.every }); if (!o || !o.quiet) fit(n, x + w / 2, y + h + 20, 24, GOLD, 'center', w); };
  const intro = [
    { t: 'You already know the pattern', p: '<p>A name is an address. The <b>middle</b> says how long the street is, the <b>ending</b> says which family lives there, and the <b>front</b> lists the branches.</p><p>Everything on this page uses the same pattern, for families that go past the HSC course.</p>',
      fig: () => { head('the pattern you know'); show('3-methylbutan-1-ol', 150, 90, 700, 300, { num: 1, hi: 'ol' }); [['3-methyl', 'branch, and where', 200], ['butan', '4 carbons', 500], ['-1-ol', 'the family, and where', 800]].forEach(([a, b, x]) => { text(a, x, 510, 30, WHITE, 'center', 800); text(b, x, 550, 20, DIM); }); },
      ask: ['Which part of 3-methylbutan-1-ol tells you the family?', ['3-methyl', 'butan', '-1-ol'], 2, 'The ending names the family. -ol is an alcohol.'] },
    { t: 'Every corner is still a carbon', p: '<p>These are <b>skeletal structures</b>. Every end and every corner is a carbon, and hydrogens fill the spare bonds without being drawn.</p><p>Join the two ends of a chain and you get a <b>ring</b>. Put <b>cyclo-</b> in front of the name.</p>',
      fig: (g, t) => { const on = t % 6 > 3; head(on ? 'the same three, with the carbons and hydrogens showing' : 'count the corners'); ['cyclopropane', 'cyclopentane', 'cyclohexane'].forEach((n, i) => show(n, 40 + i * 310, 140, 300, 280, { every: on })); },
      ask: ['A ring has 4 corners. What is it called?', ['butane', 'cyclobutane', 'cyclopentane'], 1, 'but- for 4, and cyclo- because it’s a loop.'] },
    { t: 'Other atoms have their own number of bonds', p: '<p>Think of bonds as hands to hold. Carbon has <b>4</b>, nitrogen has <b>3</b>, oxygen and sulfur have <b>2</b>, and hydrogen and the halogens have <b>1</b>.</p><p>Any hand not holding another atom holds a hydrogen, so you’ll see OH, NH₂ and SH.</p>',
      fig: () => { head('spare hands hold hydrogens'); ['ethanol', 'ethanamine', 'ethanethiol'].forEach((n, i) => { show(n, 40 + i * 310, 130, 300, 230, { every: 1 }); text(['O has 2 hands', 'N has 3 hands', 'S has 2 hands'][i], 190 + i * 310, 450, 22, DIM); }); },
      ask: ['A nitrogen is joined to two carbons by single bonds. How many hydrogens does it have?', ['0', '1', '2'], 1, '3 hands − 2 in use = 1 left for a hydrogen.'] },
    { t: 'Some families go in front, not at the end', p: '<p>An <b>ether</b> has an O in the middle of the chain. There’s no special ending for it.</p><p>Instead, the bigger side is the main chain. The smaller side, with the O, is a branch called <b>methoxy</b> (one carbon) or <b>ethoxy</b> (two carbons).</p>',
      fig: () => { head('split it at the O'); const m = mol('1-methoxypropane'), d = desc(m), h = d.hang[0], o = {}; [h.atom, ...M.graph(m)[h.atom].map(x => x[0]).filter(j => !d.chain.includes(j))].forEach(i => { o[i] = LO; }); D.skel(m, 150, 100, 700, 270, { unit: 105, num: d.chain, glow: o }); text('blue: methoxy      gold: propane, the bigger side', 500, 440, 24, DIM); text('1-methoxypropane', 500, 510, 34, GOLD, 'center', 800); },
      ask: ['An O sits between a 2-carbon side and a 4-carbon side. Which side is the main chain?', ['the 2-carbon side', 'the 4-carbon side', 'they join into 6'], 1, 'The bigger side wins, so this is an ethoxybutane.'] },
    { t: 'N is an address too', p: '<p>Nitrogen can hold branches of its own. A branch on carbon 2 gets the address <b>2-</b>. A branch on the nitrogen gets the address <b>N-</b>.</p><p>So <b>N-methylethanamine</b> has a methyl on the nitrogen.</p>',
      fig: () => { head('the same pieces, joined in different places'); show('N-methylethanamine', 40, 130, 440, 280, { num: 1, hi: 'amine' }); show('propan-2-amine', 520, 130, 440, 280, { num: 1, hi: 'amine' }); text('CH₃ on the nitrogen', 260, 490, 22, DIM); text('CH₃ on the carbon chain', 740, 490, 22, DIM); },
      ask: ['N,N-dimethylmethanamine has how many carbons on its nitrogen?', ['1', '2', '3'], 2, 'Two methyls, plus the carbon in methanamine.'] },
    { t: 'Only one family gets the ending', p: '<p>Some molecules have two groups. A name has only one ending, like a person with one surname. So chemists agreed on a <b>ladder</b>: the higher group gets the ending.</p><p>The lower one goes in front with a different name. An –OH that misses out becomes <b>hydroxy</b>, and an –NH₂ becomes <b>amino</b>.</p>',
      fig: () => { head('the acid is higher on the ladder than the –OH'); show('2-hydroxypropanoic acid', 150, 90, 700, 330, { num: 1, hi: 'acid', lo: 'ol' }); text('green: gets the ending      blue: goes in front', 500, 510, 24, DIM); text('better known as lactic acid', 500, 555, 22, DIM); },
      ask: ['A molecule has –COOH and –NH₂. Its name ends in…', ['-amine', '-oic acid', '-amide'], 1, 'The acid is at the top of the ladder. The –NH₂ goes in front as amino.'] },
  ];
  const start = Les.tab(intro, ['Meet the families', 'data-mode="meet"']);

  // ---- 1. meet the families -----------------------------------------------------------------------------
  const E = { i: Math.max(0, FAM.findIndex(f => f.k === url.get('fam'))), pick: {}, ok: {} };
  const meet = {
    draw() {
      const f = FAM[E.i]; head(`${f.t}: ${f.sign}`);
      f.show.forEach((n, i) => { const m = mol(n), d = desc(m), x = 30 + i * 315; box(x, 70, 305, 380, 12, '#16283a'); D.skel(m, x + 8, 90, 289, 270, { unit: 80, num: G.on('number') ? d.chain : [], every: G.on('every'), glow: glow(d, ['one', 'al', 'amine', 'amide', 'nitrile', 'sh', 'ether', 'peroxide'].includes(f.k) ? f.k : '', HI) }); fit(n, x + 152, 395, 24, GOLD, 'center', 285); text(d.formula, x + 152, 428, 18, DIM); });
      strip(); fit(f.end, 500, 535, 34, WHITE, 'center', 880); text(TAG[f.tag], 500, 588, 21, f.tag === 'new' ? GOLD : '#9be8d8', 'center', 700);
    },
    side() {
      const f = FAM[E.i], pk = E.pick[E.i], [q, os, right, why] = f.ask, all = FAM.every((_, i) => E.ok[i]);
      return `<h2>Meet the families</h2><div class="chips">${FAM.map((x, i) => `<button type="button" class="chip" data-fam="${i}" aria-pressed="${i === E.i}">${E.ok[i] ? '✓ ' : ''}${x.t}</button>`).join('')}</div><h3>${f.t} <span class="s6tag">${TAG[f.tag]}</span></h3><p>${f.p}</p><p><b>Where you’d meet one:</b> ${f.where}</p><h3>${q}</h3>${chips('ans', pk, os.map((o, i) => [i, o]))}${pk === undefined ? '' : pk === right ? fb('good', why) : fb('bad', 'Not that one. Read the rule again, then try another.')}`
        + (all ? `<div class="done"><h3>That’s all ${FAM.length} families.</h3><p>Now see if you can build some, or name them yourself.</p></div>${row(btn('data-mode="build"', 'Build'), btn('data-mode="name"', 'Name it', true))}` : row(btn('data-famstep="1"', 'Next family', pk !== right)));
    },
    click(d) { if (d.fam !== undefined) E.i = +d.fam; if (d.famstep) { let k = 1; while (k < FAM.length && E.ok[(E.i + k) % FAM.length]) k++; E.i = (E.i + (k < FAM.length ? k : 1)) % FAM.length; } if (d.ans !== undefined) { E.pick[E.i] = +d.ans; if (+d.ans === FAM[E.i].ask[2]) E.ok[E.i] = true; } },
  };

  // ---- a board to build on ------------------------------------------------------------------------------
  const EL = [['C', 'C'], ['O', 'O'], ['=O', '=O'], ['N', 'N'], ['S', 'S'], ['F', 'F'], ['Cl', 'Cl'], ['Br', 'Br'], ['I', 'I']];
  function board() {
    const s = { m: null, pts: null, sel: 0, el: 'C', past: [], msg: '' }; let view = null;
    const reset = () => Object.assign(s, { m: { atoms: [{ el: 'C' }], bonds: [] }, pts: [[0, 0]], sel: 0, msg: '' }); reset();
    const keep = () => { s.past.push({ m: M.copy(s.m), pts: s.pts.map(p => p.slice()), sel: s.sel }); if (s.past.length > 80) s.past.shift(); s.msg = ''; }, back = () => { const p = s.past.pop(); if (p) Object.assign(s, p, { msg: '' }); };
    const tidy = () => { s.pts = M.layout(s.m).map(p => p.slice()); }, need = () => (s.el === '=O' ? 2 : 1), nC = () => s.m.atoms.filter(a => a.el === 'C').length;
    const crowd = () => { const near = M.graph(s.m); return s.pts.some((p, i) => s.pts.some((q, j) => j > i && !near[i].some(x => x[0] === j) && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.62)); };
    function slots() {
      if (s.sel < 0 || M.free(s.m, s.sel) < need()) return [];
      const near = M.graph(s.m)[s.sel], [x, y] = s.pts[s.sel], as = near.map(([j]) => Math.atan2(s.pts[j][1] - y, s.pts[j][0] - x)), R = Math.PI / 180, straight = near.some(q => q[1] === 3);
      let c = !as.length ? [-30, 30, 90, 150, 210, 270].map(a => a * R) : as.length === 1 ? (straight ? [180] : [120, -120, ...(M.VAL[s.m.atoms[s.sel].el] === 4 && need() === 1 ? [180] : [])]).map(a => as[0] + a * R) : D.gaps(as).filter((g, i, l) => g.size > 1 && g.size > l[0].size - 0.2).map(g => g.mid);
      const at = c.map(a => [x + Math.cos(a), y + Math.sin(a)]), ok = at.filter(p => !s.pts.some((q, j) => j !== s.sel && Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.62));
      return (ok.length ? ok : at.slice(0, 1)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    }
    function add(p) {
      const el = s.el === '=O' ? 'O' : s.el; if (el === 'C' && nC() >= M.MAXC) { s.msg = `This builder stops at ${M.MAXC} carbons.`; return; }
      keep(); s.m.atoms.push({ el }); s.pts.push(p); s.m.bonds.push({ a: s.sel, b: s.m.atoms.length - 1, o: need() }); if (M.free(s.m, s.m.atoms.length - 1) > 0) s.sel = s.m.atoms.length - 1; if (crowd()) tidy();
    }
    function cycle(b) {
      const ring = M.ringOf(s.m), inR = ring && ring.includes(b.a) && ring.includes(b.b), room = Math.min(M.free(s.m, b.a), M.free(s.m, b.b)), cc = ['C', 'N'].includes(s.m.atoms[b.a].el) && ['C', 'N'].includes(s.m.atoms[b.b].el), max = Math.min(cc && !inR ? 3 : 2, b.o + room);
      if (max === 1) { s.msg = 'One of those atoms has no spare bonds, so this one has to stay single.'; return; } keep(); b.o = b.o >= max ? 1 : b.o + 1; if (b.o === 3 || (b.o === 1 && max === 3)) tidy();
    }
    function remove() {
      const i = s.sel, near = M.graph(s.m)[i], ring = M.ringOf(s.m); if (s.m.atoms.length === 1) { s.msg = 'This is the last atom. Change it by adding to it.'; return; }
      if (near.length > (ring && ring.includes(i) ? 2 : 1)) { s.msg = 'That atom is holding others together. Take atoms off from an end first.'; return; }
      if (s.m.atoms[i].el === 'C' && nC() === 1) { s.msg = 'Keep at least one carbon.'; return; }
      keep(); const to = near[0][0], cut = near.length > 1; s.m.atoms.splice(i, 1); s.pts.splice(i, 1); s.m.bonds = s.m.bonds.filter(b => b.a !== i && b.b !== i).map(b => ({ a: b.a - (b.a > i), b: b.b - (b.b > i), o: b.o })); s.sel = to - (to > i); if (cut) tidy();
    }
    function addRing(k) {
      const n = k === 'b' ? 6 : +k, lone = s.m.atoms.length === 1; if (M.ringOf(s.m)) { s.msg = 'One ring at a time here. Molecules with two rings need extra naming rules.'; return; }
      if (nC() - (lone ? 1 : 0) + n > M.MAXC) { s.msg = `That would go past ${M.MAXC} carbons.`; return; } if (!lone && M.free(s.m, s.sel) < 1) { s.msg = 'The atom you’ve chosen has no spare bond for a ring. Tap a different one.'; return; }
      keep(); if (lone) s.m = { atoms: [], bonds: [] }; const c = k === 'b' ? M.addBenzene(s.m) : M.addChain(s.m, n, true); if (!lone) s.m.bonds.push({ a: s.sel, b: c[0], o: 1 }); s.sel = c[lone ? 0 : 1]; tidy();
    }
    return {
      s, clear() { reset(); s.past = []; s.el = 'C'; }, info: () => desc(s.m),
      draw(o) { view = D.skel(s.m, 40, 50, 920, 415, { unit: 92, pts: s.pts, sel: s.sel, slots: slots(), every: G.on('every'), ...o }); },
      press(x, y) {
        if (!view || view.P.length !== s.m.atoms.length) return; const near = (p, r) => Math.hypot(p[0] - x, p[1] - y) < r, sl = slots().map(view.to), k = sl.findIndex(p => near(p, 27)); if (k >= 0) return add(slots()[k]);
        const d = view.P.map(p => Math.hypot(p[0] - x, p[1] - y)), i = d.indexOf(Math.min(...d)); if (d[i] < view.u * 0.3) { s.sel = i; s.msg = ''; return; }
        const b = s.m.bonds.find(q => near([(view.P[q.a][0] + view.P[q.b][0]) / 2, (view.P[q.a][1] + view.P[q.b][1]) / 2], view.u * 0.3)); if (b) cycle(b);
      },
      panel() {
        const sl = slots(), n = M.graph(s.m)[s.sel];
        return `<h3>Add an atom</h3>${chips('el', s.el, EL)}<div class="row pad">${sl.map((_, i) => btn(`data-slot="${i}" aria-label="Add at ${'ABCDEF'[i]}"`, 'ABCDEF'[i], true)).join('') || '<span class="small muted">The atom you’ve chosen is full. Tap a different one.</span>'}</div>
          <p class="small">Tap a gold letter on the picture, or use the buttons. The <b>gold ring or dot</b> marks the atom you’re adding to: tap another atom to move it. Tap the middle of a <b>bond</b> to make it double or triple.</p>
          <h3>Add a ring</h3><div class="chips">${[['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['b', 'benzene']].map(([v, t]) => `<button type="button" class="chip" data-ring="${v}">${v === 'b' ? t : 'ring of ' + t}</button>`).join('')}</div>
          <div class="row">${btn('data-bondc="1"', 'Change its bond', true, !n.length)}${btn('data-hop="1"', 'Next atom', true, s.m.atoms.length < 2)}${btn('data-del="1"', 'Remove atom', true)}${btn('data-undo="1"', 'Undo', true, !s.past.length)}${btn('data-tidy="1"', 'Tidy up', true)}${btn('data-clear="1"', 'Clear', true)}</div>${s.msg ? fb('bad', s.msg) : ''}`;
      },
      click(d) {
        if (d.el) s.el = d.el; if (d.slot !== undefined) { const p = slots()[+d.slot]; if (p) add(p); } if (d.ring) addRing(d.ring);
        if (d.bondc) { const l = s.m.bonds.filter(q => q.a === s.sel || q.b === s.sel); if (l.length) cycle(l[l.length - 1]); }
        if (d.hop) { s.sel = (s.sel + 1) % s.m.atoms.length; s.msg = ''; } if (d.del) remove(); if (d.undo) back(); if (d.tidy) { keep(); tidy(); } if (d.clear) { keep(); reset(); }
      },
    };
  }

  // ---- 2. build -----------------------------------------------------------------------------------------
  const A = board(), got = {}; let AD = A.info();
  const G2 = B.goals([
    ['ring', 'A <b>ring with two branches</b>.', () => famOf(AD) === 'ring' && AD.hang.length >= 2, 'Two branches need two numbers, counted round the ring to keep them low.'],
    ['one', 'A <b>ketone</b> in the middle of a chain.', () => AD.kind === 'one' && !AD.ringed, 'If the C=O were at the end, it would be an aldehyde.'],
    ['ether', 'An <b>ether</b>. Keep going past an O.', () => famOf(AD) === 'ether', 'The bigger side is the main chain, and the smaller side is the branch.'],
    ['per', 'A <b>peroxide</b>: two O atoms in a row, with carbon on both sides.', () => famOf(AD) === 'peroxide', 'On screen is the right place for this one.'],
    ['N', 'An <b>amine whose nitrogen has no hydrogens</b>.', () => AD.kind === 'amine' && AD.P[0].n !== undefined && M.free(A.s.m, AD.P[0].n) === 0, 'All three bonds go to carbons, so N turns up twice in the name.'],
    ['benz', 'A <b>benzene ring</b> with two things attached.', () => !!AD.family && AD.aro && AD.hang.length + (AD.kind ? 1 : 0) >= 2, 'Right next to each other is 1,2. Straight across is 1,4.'],
    ['two', 'A molecule with <b>two different groups</b>.', () => !!AD.family && AD.types.length > 1, 'The higher one on the ladder got the ending.'],
  ], got), nGot = () => Object.keys(got).length;
  const build = {
    draw() {
      const d = AD; A.draw({ num: G.on('number') && d.family ? d.chain : [] }); strip();
      if (!d.family) { text('no name for this one', 500, 530, 30, DIM, 'center', 800); text('see the panel for why', 500, 572, 20, DIM); return; }
      if (G.on('name')) fit(d.name, 500, 526, 36, GOLD, 'center', 900); else text('what is it called?', 500, 526, 28, DIM, 'center', 700); text(`${d.family}      ${d.formula}`, 500, 588, 23, WHITE, 'center', 700);
    },
    press(x, y) { A.press(x, y); AD = A.info(); G2.check(); },
    side() { const d = AD; return `<h2>Build a molecule</h2>${d.family ? `<p>This is ${an(d.family)}.</p>${G.on('name') ? parts(d) : ''}` : fb('info', d.why)}${A.panel()}${G2.html('you have built something from every corner of this page', 'Next, name some molecules yourself.')}${nGot() === 7 ? row(btn('data-mode="name"', 'Name it')) : ''}`; },
    click(d) { if (d.again) G2.reset(); else A.click(d); AD = A.info(); G2.check(); },
  };

  // ---- questions ----------------------------------------------------------------------------------------
  const SETCHIPS = [...SETS.map((s, i) => [i + 1, s.t]), [8, 'Mixed']], bag = {};
  // deals every name in a set once before any comes back
  function deal(k) { if (!bag[k] || !bag[k].length) bag[k] = G.shuffle(k === 'two' ? TWO : k === 8 ? SETS.flatMap(s => G.shuffle(s.list).slice(0, 4)) : SETS[k - 1].list); return bag[k].pop(); }
  const baseKey = d => (d.aro ? 'b' : (d.ringed ? 'r' : 'c') + d.chain.length), BASES = [...[1, 2, 3, 4, 5, 6, 7].map(n => ['c' + n, `chain of ${n}`]), ...[3, 4, 5, 6].map(n => ['r' + n, `ring of ${n}`]), ['b', 'benzene ring']];
  const baseSay = d => (d.aro ? 'Built on a <b>benzene ring</b>.' : `Built on a ${d.ringed ? 'ring' : 'chain'} of ${d.chain.length} → <b>${d.ringed ? 'cyclo' : ''}${M.STEM[d.chain.length]}-</b>`);
  const flatN = s => s.toLowerCase().replace(/[‐-–−]/g, '-').replace(/\s+/g, ' ').replace(/[[{]/g, '(').replace(/[\]}]/g, ')').trim(), lets = s => s.replace(/[^a-z]/g, ''), digs = s => (s.match(/\d/g) || []).map(Number);
  // '' when the name is right, or { ok: note } when it's right in another style, or what is wrong
  function judge(q, typed) {
    const d = q.d, r = M.read(typed); q.other = null; if (r.err) return r.err;
    const y = desc(r.mol), t = flatN(typed), want = flatN(d.name);
    if (M.canon(r.mol) !== q.key) {
      q.other = r.mol; if (!y.family) return y.why; const a = M.formula(r.mol);
      return (y.kind !== d.kind || (!d.kind && y.family !== d.family) ? `That’s the name of ${an(y.family)}, and this is ${an(d.family)}. Look at the groups again.` : a !== d.formula ? `That name has the formula ${a}, but this molecule is ${d.formula}. Count again, one piece at a time.` : baseKey(y) !== baseKey(d) ? 'It has the right atoms, but the main chain or ring is a different size.' : 'It has the right pieces, but at least one is on a different atom.') + ' Your name describes the small drawing at the bottom of the picture.';
    }
    if (t === want) return ''; if (r.common) return { ok: `“${typed.trim()}” is a common or older name for it.` }; if (r.old) return { ok: 'That’s the older way to write it, with the number out the front.' };
    if (/(meth|eth|prop|but)yloxy/.test(t) && !/an-\dyloxy/.test(t)) { const j = judge(q, t.replace(/(meth|eth|prop|but)yloxy/g, '$1oxy')); return j && !j.ok ? j : { ok: 'The short form is methoxy, ethoxy and so on, without the -yl-.' }; }
    const a = digs(t), b = digs(want), sum = l => l.reduce((p, c) => p + c, 0);
    if (lets(t) === lets(want)) { if (a.length !== b.length) return { ok: a.length > b.length ? 'You can leave out a number when there’s only one place it could be.' : '' }; if (String(a) === String(b)) return { ok: 'Watch the commas, hyphens and brackets.' }; if (sum(a) === sum(b)) return `That does describe this molecule, but the numbers are the wrong way round. ${d.kind ? 'The group in the ending gets the lower number.' : 'When it’s a tie, the branch that comes first in the alphabet gets the lower number.'}`; return `That does describe this molecule, but the numbers can be lower. ${d.ringed ? 'Count round the ring the other way, or start somewhere else.' : 'Count from the other end.'}`; }
    if (lets(t).slice(-6) === lets(want).slice(-6) && lets(t).split('').sort().join('') === lets(want).split('').sort().join('')) return 'You have the right pieces. Put the branches in alphabetical order, ignoring di- and tri-.';
    return d.kind && !new RegExp(lets(d.tail).slice(-3) + '$').test(lets(t)) ? 'That does describe this molecule, but one of its groups should be in the ending.' : 'That does describe this molecule, but the main chain or ring should be different. The highest group on the ladder picks it, then a ring beats a chain, then the longest chain wins.';
  }

  // ---- 3 and 5. name it, and two groups -----------------------------------------------------------------
  const lad = (hi, lo) => `<table class="t lad"><tr><th>Group</th><th>As the ending</th><th>In front</th></tr>${LADDER.map(([k, g, e, p]) => `<tr${k === hi ? ' class="hi"' : k === lo ? ' class="lo"' : ''}><td>${g}</td><td>${e}</td><td>${p || '<span class="muted">not here</span>'}</td></tr>`).join('')}<tr${lo === 'ether' ? ' class="lo"' : ''}><td>–O–C</td><td><span class="muted">none</span></td><td>methoxy-…</td></tr></table>`;
  const PRE = [['hydroxy', 'hydroxy'], ['oxo', 'oxo'], ['amino', 'amino'], ['cyano', 'cyano'], ['sulfanyl', 'sulfanyl'], ['methoxy', 'methoxy']], look = k => ({ acid: '–COOH', amide: '–CONH₂', nitrile: '–C≡N', al: '–CHO', one: 'C=O', ol: '–OH', sh: '–SH', amine: '–NH₂', ether: '–O–CH₃' })[k];
  function naming(two) {
    const N = { set: two ? 'two' : num('set', 1, 8), count: 0, first: 0 };
    function load() {
      const name = deal(N.set), m = mol(name), d = desc(m), home = two ? 0 : SETS.findIndex(s => s.list.includes(name)) + 1, lose = two ? d.types.find(t => t !== d.kind) : null;
      Object.assign(N, { name, m, d, key: M.canon(m), lose, steps: [...(two ? ['win', 'lose'] : [1, 6].includes(home) ? [] : ['family']), 'base', 'name'], i: 0, tries: 0, bad: 0, msg: '', val: '', other: null, over: false, shown: false, note: '', oks: [], opts: two ? G.shuffle([d.kind, lose]) : null });
    }
    load();
    const preOf = () => (N.lose === 'ether' ? 'methoxy' : N.d.hang.map(h => h.name).find(x => PRE.some(p => p[0] === x)));
    return {
      N, draw() {
        const d = N.d, k = N.steps[N.i], won = two && (N.i > 0 || N.over), kind = two ? d.kind : ''; head(N.over ? d.name : 'what is it called?');
        const gl = two ? (won ? { ...glow(d, kind, HI), ...glow(d, N.lose, LO) } : {}) : N.i > 0 && N.steps[0] === 'family' ? glow(d, famOf(d), HI) : {};
        D.skel(N.m, 60, 60, 880, 400, { unit: 105, num: N.over || k === 'name' && N.oks.some(t => /Built on/.test(t)) ? d.chain : [], every: G.on('every'), glow: gl });
        if (N.other) { strip(); text('your name', 60, 535, 21, DIM, 'left', 700); text('describes:', 60, 563, 21, DIM, 'left', 700); D.skel(N.other, 200, 482, 700, 140, {}); } else if (N.over) { strip(); text(d.formula, 500, 535, 28, WHITE, 'center', 700); text(d.family, 500, 582, 22, DIM); } else if (won) { strip(); text('green: gets the ending      blue: goes in front', 500, 552, 25, DIM); }
      },
      side() {
        const d = N.d, k = N.steps[N.i]; let h = `<h2>${two ? 'Two groups' : 'Name it'}</h2>${two ? '<p>A name has one ending. The group that’s <b>higher on the ladder</b> gets it, and the other goes in front.</p>' : chips('set', N.set, SETCHIPS)}`;
        if (N.oks.length) h += `<ul class="oks">${N.oks.map(t => `<li>${t}</li>`).join('')}</ul>`;
        if (N.over) return h + fb(N.shown ? 'info' : 'good', `${N.shown ? 'Its name is' : 'Yes:'} <b>${d.name}</b>.${N.note ? ' ' + N.note : ''}`) + `<h3>How the name fits</h3>${parts(d)}${two ? lad(d.kind, N.lose) : ''}` + row(btn('data-new="1"', 'New molecule'), btn(two ? 'data-mode="known"' : 'data-mode="make"', two ? 'Molecules you know' : 'Build from a name', true)) + (N.count >= 4 ? `<p class="small muted">That’s ${N.count + 1} named.${two ? '' : ' Try another family when this one feels steady.'}</p>` : '');
        const Q = {
          win: () => `<h3>Which group gets the ending?</h3>${chips('ans', '', N.opts.map(t => [t, look(t)]))}${lad()}`,
          lose: () => `<h3>What is the ${look(N.lose)} called in front?</h3>${chips('ans', '', PRE)}${lad(d.kind, N.tries ? N.lose : '')}`,
          family: () => `<h3>What family is it?</h3>${chips('ans', '', FAM.filter(f => !['ring', 'benz'].includes(f.k)).map(f => [f.k, f.sing]))}`,
          base: () => `<h3>What is the name built on?</h3><p class="small">${d.kind === 'one' || d.kind === 'ol' || d.kind === 'sh' || d.kind === 'amine' ? 'It has to hold the group that gets the ending.' : ['al', 'amide', 'nitrile', 'acid'].includes(d.kind) ? 'Count the carbon in the group too, unless it’s joined onto a ring.' : ['ether', 'peroxide'].includes(d.family) ? 'Split it at the oxygen and choose the bigger side.' : d.family === 'diene' ? 'It has to include both double bonds.' : 'A ring beats a chain.'}</p>${chips('ans', '', BASES)}`,
          name: () => `<h3>Write the name</h3><div class="field"><input id="nm" class="wide" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="The name" value="${N.val.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"> ${btn('data-check="1"', 'Check')}</div><p class="small muted">Commas between numbers, hyphens between a number and a letter.${d.family === 'peroxide' ? ' Put brackets around a branch like (methylperoxy).' : ['amine', 'amide'].includes(d.kind) ? ' A branch on the nitrogen starts with N-.' : ''}</p>${N.tries ? `<p class="small">Work backwards: ending, then the chain or ring, then the branches.</p>` : ''}`,
        };
        return h + Q[k]() + (N.msg ? fb('bad', N.msg) : '') + row(N.tries > 1 ? btn('data-show="1"', k === 'name' ? 'Show me the name' : 'Show me this step', true) : '', k !== 'name' ? btn('data-skip="1"', 'I can name it now', true) : '');
      },
      input(el) { if (el.id === 'nm') N.val = el.value; },
      click(q) {
        const d = N.d, k = N.steps[N.i], next = t => { N.oks.push(t); N.i++; N.tries = 0; N.msg = ''; };
        if (q.set) { N.set = +q.set; N.count = 0; load(); return; } if (q.new) { N.count++; load(); return; } if (N.over) return;
        const good = { family: () => `It’s ${an(`<b>${fam(famOf(d)).sing}</b>`).replace(/^a <b>([aeiou])/, 'an <b>$1')}.`, base: () => baseSay(d), win: () => `${look(d.kind)} gets the ending: <b>${LADDER.find(l => l[0] === d.kind)[2]}</b>`, lose: () => `${look(N.lose)} goes in front: <b>${preOf()}-</b>` };
        if (q.skip) { N.i = N.steps.length - 1; N.tries = 0; N.msg = ''; return; }
        if (q.show) { if (k === 'name') { N.over = N.shown = true; N.other = null; } else next(good[k]()); return; }
        if (q.ans !== undefined) {
          const a = q.ans, want = { family: famOf(d), base: baseKey(d), win: d.kind, lose: N.lose && preOf() }[k]; if (a === want) return next(good[k]()); N.tries++;
          N.msg = k === 'family' ? `${cap(an(fam(a).sing))} has ${fam(a).sign}. Can you see that here?` : k === 'win' ? `Find both groups on the ladder. ${look(d.kind)} is on a higher rung than ${look(a)}.` : k === 'lose' ? `Find ${look(N.lose)} on the ladder, then read across to “In front”.` : a === 'b' ? 'A benzene ring has six corners and three double bonds. Look again.' : d.ringed ? (a[0] === 'c' ? 'There’s a ring here, and a ring beats a chain.' : d.aro ? 'Look at the double bonds in this ring.' : 'Count the corners of the ring.') : a[0] === 'r' ? 'There’s no ring that the name is built on here.' : +a.slice(1) < d.chain.length ? 'There’s a longer one. Trace round the corners, and count every end.' : 'That’s too many. Stop at an O or N, and don’t go back over a carbon.'; return;
        }
        if (q.check) { if (!N.val.trim()) { N.msg = 'Type a name first.'; return; } const j = judge(N, N.val); if (typeof j === 'string' && j) { N.msg = j; N.tries++; } else { N.note = j ? j.ok : ''; if (N.note) N.note += /common|older/.test(N.note) ? ' The systematic name is the one shown here.' : ''; N.over = true; N.other = null; N.msg = ''; } }
      },
    };
  }
  const nameIt = naming(false), twoG = naming(true);

  // ---- 4. build from a name -----------------------------------------------------------------------------
  const K = { b: board(), set: num('set', 1, 8), count: 0 };
  function loadK() { const n = deal(K.set), m = mol(n); Object.assign(K, { m, d: desc(m), key: M.canon(m), tries: 0, msg: '', over: false, clue: false, shown: false }); K.b.clear(); }
  loadK();
  const make = {
    draw() { head(K.d.name); if (K.over) { D.skel(K.m, 60, 60, 880, 400, { unit: 105, num: K.d.chain, every: G.on('every') }); strip(); text(K.d.formula, 500, 552, 28, WHITE, 'center', 700); return; } K.b.draw({}); strip(); text(`so far: ${M.formula(K.b.s.m)}`, 500, 552, 26, DIM, 'center', 700); },
    press(x, y) { if (!K.over) { K.b.press(x, y); K.msg = ''; } },
    side() {
      let h = `<h2>Build from a name</h2>${chips('set', K.set, SETCHIPS)}<div class="ask">Build <b>${K.d.name}</b></div>`;
      if (K.over) return h + fb(K.shown ? 'info' : 'good', K.shown ? 'Here it is, with the main chain or ring numbered.' : `That’s it.${K.tries ? '' : ' First try.'}`) + `<h3>How the name fits</h3>${parts(K.d)}` + row(btn('data-new="1"', 'New name'), btn('data-mode="two"', 'Two groups', true));
      return h + `<p class="small">Read the name <b>backwards</b>: the ending first, then the chain or ring, then the branches.</p>${K.clue ? parts(K.d) : ''}${K.msg ? fb('bad', K.msg) : ''}${row(btn('data-check="1"', 'Check my molecule'), K.clue ? '' : btn('data-clue="1"', 'Help me read it', true), K.tries > 1 ? btn('data-show="1"', 'Show me', true) : '')}` + K.b.panel();
    },
    click(q) {
      if (q.set) { K.set = +q.set; K.count = 0; loadK(); return; } if (q.new) { K.count++; loadK(); return; } if (q.clue) { K.clue = true; return; } if (q.show) { K.over = K.shown = true; return; }
      if (q.check) {
        const y = K.b.info(), d = K.d; if (M.canon(K.b.s.m) === K.key) { K.over = true; return; } K.tries++;
        K.msg = !y.family ? y.why : `You have built <b>${y.name}</b>. ` + (y.kind !== d.kind || (!d.kind && y.family !== d.family) ? `That’s ${an(y.family)}. This name asks for ${an(d.family)}.` : baseKey(y) !== baseKey(d) ? `It needs a ${d.aro ? 'benzene ring' : (d.ringed ? 'ring' : 'main chain') + ' of ' + d.chain.length}.` : y.formula !== d.formula ? `Yours is ${y.formula}. It should be ${d.formula}, so check the branches.` : 'You have the right pieces, so compare the numbers in the two names.'); return;
      }
      if (!K.over) { K.b.click(q); K.msg = ''; }
    },
  };

  // ---- 6. molecules you know ----------------------------------------------------------------------------
  const known = P.cases({ title: 'Molecules you know', word: 'Molecule', done: ['you can read the names on the back of the packet', 'Next time you see a long name on an ingredients list, look for the ending first.'], next: ['Build one yourself', 'build'],
    list: X.KNOWN.map(k => ({ title: k.title, story: k.story, ask: 'What is its systematic name?', options: [[k.name, `${k.yes} You might know it as <b>${k.also}</b>.`, true], ...k.opts.map(([a, b]) => [a, b, false])],
      draw(g, s) { const m = mol(k.name), d = desc(m); D.skel(m, 60, 60, 880, 400, { unit: 100, num: s.ok ? d.chain : [], every: G.on('every'), glow: s.ok ? glow(d, d.kind, HI) : {} }); strip(); if (s.ok) { fit(k.name, 500, 530, 32, GOLD, 'center', 900); fit(k.also, 500, 585, 24, DIM, 'center', 900); } else text(d.formula, 500, 552, 28, WHITE, 'center', 700); } })) });

  window.MolPage = { N: nameIt.N, T: twoG.N, K, A };
  G.start({ modes: { start, meet, build, name: nameIt, make, two: twoG, known } });
  G.started = true;
})();
