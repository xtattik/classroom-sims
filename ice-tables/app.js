// ICE Table Trainer: the page.
(function () {
  'use strict';
  const M = window.IceModel, E = window.Equil, G = window.Stage, P = window.Poe, Les = window.Lesson;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, S = E.SYS, { show, signed } = M;
  const GOLD = '#ffd166', DIM = '#9fb4c6', WHITE = '#eef6fb', UP = '#7dffb0', DOWN = '#ff9f8a', BLUE = '#6fb6ff';
  const url = new URLSearchParams(location.search), esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let seed = +url.get('set') ? (+url.get('set') * 7919 + 13) % 2147483647 : 0;
  const rnd = () => (seed ? (seed = (seed * 48271) % 2147483647) / 2147483647 : Math.random());
  const lvl = Math.max(1, Math.min(3, Math.round(+url.get('level')) || 1));
  const head = t => text(t, 500, 34, 30, GOLD, 'center', 800);

  // ---- pictures ---------------------------------------------------------------------------------------
  // A pair of bars for each substance: initial and equilibrium, with an arrow for the change.
  function bars(names, init, eq, chg, o) {
    o = o || {};
    const n = names.length, w = 940 / n, B = 520, H = 360, max = Math.max(0.001, ...init.filter(v => v !== null), ...eq.filter(v => v !== null));
    line([[30, B], [970, B]], '#6d849a', 3);
    names.forEach((name, i) => {
      const x = 30 + i * w, bw = Math.min(80, w * 0.32), a = x + w / 2 - bw - 8, b = x + w / 2 + 8, a0 = init[i], e0 = eq[i];
      if (a0 !== null) { const h = Math.max(3, a0 / max * H); box(a, B - h, bw, h, 5, '#5d7890'); text(show(a0), a + bw / 2, B - h - 18, 25, DIM, 'center', 800); }
      if (e0 !== null) { const h = Math.max(3, e0 / max * H); box(b, B - h, bw, h, 5, BLUE); text(show(e0), b + bw / 2, B - h - 18, 25, WHITE, 'center', 800); }
      else { G.ctx.strokeStyle = '#5d7890'; G.ctx.lineWidth = 2; G.ctx.setLineDash([7, 6]); G.ctx.strokeRect(b, B - 110, bw, 110); G.ctx.setLineDash([]); text('?', b + bw / 2, B - 55, 36, DIM, 'center', 800); }
      text(name, x + w / 2, B + 34, 30, WHITE, 'center', 800);
      if (chg && chg[i]) { const c = chg[i], up = c[0] !== '−'; text(`${up ? '▲' : '▼'} ${c}`, x + w / 2, B + 76, 27, up ? UP : DOWN, 'center', 800); }
    });
    box(300, 62, 26, 20, 4, '#5d7890'); text('initial', 336, 73, 22, DIM, 'left', 700); box(500, 62, 26, 20, 4, BLUE); text('equilibrium', 536, 73, 22, DIM, 'left', 700);
    if (o.note) text(o.note, 500, 618, 24, GOLD, 'center', 700);
  }
  // the table itself, drawn big. rows: [[label, cells]], hi: lit row
  function drawTable(names, rows, hi, y0) {
    const n = names.length, x0 = 40, lw = 190, w = (920 - lw) / n, h = 74; let y = y0 || 80;
    names.forEach((t, i) => text(t, x0 + lw + w * (i + 0.5), y + 22, 30, WHITE, 'center', 800)); y += 52;
    rows.forEach(([label, cells], r) => {
      box(x0, y, 920, h - 8, 10, hi === r ? '#2f6f8f' : '#1b3045'); text(label, x0 + 18, y + 33, 25, hi === r ? '#fff' : DIM, 'left', 800); text(label[0], x0 + 18, y + 33, 25, GOLD, 'left', 800);
      cells.forEach((c, i) => text(c, x0 + lw + w * (i + 0.5), y + 33, 31, c === '?' ? '#6d849a' : /^\+/.test(c) ? UP : /^−/.test(c) ? DOWN : WHITE, 'center', 800)); y += h;
    });
    return y;
  }

  // ---- 0. walkthrough ---------------------------------------------------------------------------------
  const SO = ['2SO₂', 'O₂', '2SO₃'], I0 = ['Initial', ['0.40', '0.20', '0']], C1 = ['Change', ['−0.30', '−0.15', '+0.30']];
  const eg = (cells2, cells3, hi, note) => () => { head('2SO₂ + O₂ ⇌ 2SO₃  in a 1.0 L box'); const y = drawTable(SO, [I0, ['Change', cells2], ['Equilibrium', cells3]], hi); (note || []).forEach((t, i) => text(t, 500, y + 60 + i * 48, 30, i ? WHITE : GOLD, 'center', 800)); };
  const sandwich = () => {
    head('2 bread + 1 cheese → 1 toastie');
    [['bread', '20', '−6', '14'], ['cheese', '10', '−3', '7'], ['toasties', '0', '+3', '3']].forEach(([n, a, c, b], i) => {
      const x = 60 + i * 300; box(x, 90, 280, 420, 16, '#1b3045'); text(n, x + 140, 130, 32, WHITE, 'center', 800); text(a, x + 140, 215, 46, DIM, 'center', 800); text(c, x + 140, 315, 54, c[0] === '+' ? UP : DOWN, 'center', 800); text(b, x + 140, 425, 46, WHITE, 'center', 800);
    });
    text('initial, change, end: you already know how to do this', 500, 565, 27, GOLD, 'center', 700);
  };
  const intro = [
    { t: 'You have done this before', p: '<p>You have 20 slices of bread and 10 slices of cheese. Each toastie takes <b>2 bread</b> and <b>1 cheese</b>.</p><p>Later there are <b>3 toasties</b>. Nobody told you how much bread was used, but you can work it out: 3 toasties took 6 bread and 3 cheese.</p><p>An <b>ICE table</b> is the same sum for a reaction: <b>I</b>nitial, <b>C</b>hange, <b>E</b>quilibrium.</p>', fig: sandwich,
      ask: ['Five toasties are made. How much bread was used?', ['5 slices', '10 slices', '2.5 slices'], 1, 'Two slices for each toastie: 5 × 2.'] },
    { t: 'Start with what you’re told', p: '<p>0.40 mol of SO₂ and 0.20 mol of O₂ are sealed in a 1.0 L box. At equilibrium there is 0.30 mol of SO₃.</p><p>Everything in the table is a <b>concentration</b> (mol/L). The box is 1.0 L, so here the moles and the mol/L are the same number.</p>', fig: eg(['?', '?', '?'], ['?', '?', '0.30'], 0, ['four numbers known, five to find']),
      ask: ['The box is 2.0 L instead. 0.40 mol of SO₂ goes in the table as…', ['0.40', '0.80', '0.20'], 2, 'Concentration = moles ÷ volume = 0.40 ÷ 2.0.'] },
    { t: 'Find the one change you can', p: '<p>Look for the substance where you know the initial <b>and</b> the equilibrium amount. Here it’s SO₃: it went from 0 to 0.30.</p><p>Change = equilibrium − initial = <b>+0.30</b></p>', fig: eg(['?', '?', '+0.30'], ['?', '?', '0.30'], 1, ['0.30 − 0 = +0.30']),
      ask: ['A substance goes from 0.50 to 0.35. Its change is…', ['+0.15', '−0.15', '0.35'], 1, '0.35 − 0.50 = −0.15. It went down, so it is negative.'] },
    { t: 'Use the ratio for the others', p: '<p>The equation is <b>2 : 1 : 2</b>, like the toasties. SO₃ changed by 0.30 and has a 2 in front, so “1 lot” is 0.15.</p><p>SO₂ has a 2: it changes by 0.30. O₂ has a 1: it changes by 0.15. They were <b>used up</b>, so both are negative.</p>', fig: eg(C1[1], ['?', '?', '0.30'], 1, ['“1 lot” = 0.30 ÷ 2 = 0.15', '2 lots,  1 lot,  2 lots']),
      ask: ['N₂ + 3H₂ ⇌ 2NH₃. NH₃ goes up by 0.20. What happens to H₂?', ['down by 0.20', 'down by 0.30', 'down by 0.60'], 1, '“1 lot” is 0.20 ÷ 2 = 0.10. H₂ has a 3 in front, so it goes down by 0.30.'] },
    { t: 'Add down each column', p: '<p>Equilibrium = initial + change.</p><p>SO₂: 0.40 − 0.30 = <b>0.10</b><br>O₂: 0.20 − 0.15 = <b>0.05</b></p>', fig: eg(C1[1], ['0.10', '0.05', '0.30'], 2, ['nothing can be below zero']),
      ask: ['You get −0.05 for a concentration at equilibrium. That means…', ['there’s a mistake somewhere above', 'it was used up completely', 'the reaction went backwards'], 0, 'You can’t have less than none. Check the ratio and the signs.'] },
    { t: 'Only the bottom row goes into K', p: `<p>K is about the mixture <b>at equilibrium</b>. Products on top, and the numbers in front become <b>powers</b>.</p><p class="eqn">K = ${E.expr(S.so3)} = ${E.expr(S.so3, ['0.10', '0.05', '0.30'])} = <b>180</b></p>`, fig: eg(C1[1], ['0.10', '0.05', '0.30'], 2, ['K = 0.30² ÷ (0.10² × 0.05) = 180']),
      ask: ['Which row do you use for K?', ['initial', 'change', 'equilibrium'], 2, 'Only the last row. The other two were there to help you find it.'] },
  ];
  const start = Les.tab(intro, ['Try one yourself', 'data-mode="findk"']);

  // ---- 1 and 2. the trainer ---------------------------------------------------------------------------
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function trainer(kind, make) {
    const st = { level: lvl, count: 0 };
    const steps = q => (kind === 'K' ? [q.V !== 1 && 'conc', 'expr', 'chg', 'eq', 'K'] : [q.V !== 1 && 'conc', q.level === 3 && 'Q', q.level === 3 && 'dir', 'chgx', 'eqx', 'root', 'x', 'final']).filter(Boolean);
    function load() { const q = make(st.level, rnd); Object.assign(st, { q, steps: steps(q), i: 0, v: {}, bad: [], msg: '', tries: 0, first: 0, shown: 0, oks: [], side: q.s.sp.map(() => 0), pow: q.s.sp.map(() => 1) }); }
    load();
    const now = () => st.steps[st.i], past = k => st.steps.indexOf(k) < st.i || !st.steps.includes(k), over = () => st.i >= st.steps.length;
    const inp = (id, w) => `<input id="${id}" data-v="${id}" ${/x\d/.test(id) ? 'autocapitalize="off"' : 'inputmode="text"'} autocomplete="off" spellcheck="false" class="${st.bad.includes(id) ? 'no' : ''}" value="${esc(st.v[id] || '')}" aria-label="${w}">`;
    const xs = (k, a) => { const c = Math.abs(k) === 1 ? 'x' : `${Math.abs(k)}x`; return a === undefined ? (k < 0 ? '−' : '+') + c : a ? `${show(a)} ${k < 0 ? '−' : '+'} ${c}` : c; };
    // moles are given as in a real question
    const n2 = v => show(v);
    function story() {
      const q = st.q, s = q.s, given = s.sp.map(([n], i) => [n, q.mol[i]]).filter(x => x[1] > 0).map(([n, m]) => `<b>${n2(m)} mol</b> of ${n}`), list = given.length > 1 ? given.slice(0, -1).join(', ') + ' and ' + given[given.length - 1] : given[0];
      const vol = q.V === 0.5 ? '0.50 L' : q.V.toFixed(1) + ' L';
      return `<div class="ask"><b>${s.name}</b><br>${list} ${given.length > 1 || q.mol.some(m => m > 1) ? 'are' : 'is'} sealed in a <b>${vol}</b> container. ${kind === 'K' ? `At equilibrium there is <b>${n2(q.molKnown)} mol</b> of ${s.sp[q.known][0]}. Find K.` : `At this temperature <b>K = ${E.sf(q.K, q.K % 1 && q.K !== 2.25 ? 2 : q.K === 2.25 ? 3 : 2)}</b>. Find the concentrations at equilibrium.`}</div>`;
    }
    function table() {
      const q = st.q, s = q.s, k = now(), L = (a, b) => `${a}<span class="long">${b}</span>`;
      const rowI = s.sp.map(([n], i) => (past('conc') || !q.mol[i] ? show(q.init[i]) : k === 'conc' ? inp('i' + i, `Initial concentration of ${n}`) : '<span class="q">?</span>'));
      let rowC, rowE;
      if (kind === 'K') {
        rowC = s.sp.map(([n], i) => (past('chg') ? signed(q.chg[i]) : k === 'chg' ? inp('c' + i, `Change in ${n}`) : '<span class="q">?</span>'));
        rowE = s.sp.map(([n], i) => (past('eq') || (i === q.known && past('conc')) ? show(q.eq[i]) : k === 'conc' && i === q.known ? inp('e' + i, `Equilibrium concentration of ${n}`) : k === 'eq' ? inp('e' + i, `Equilibrium concentration of ${n}`) : '<span class="q">?</span>'));
      } else {
        rowC = s.sp.map(([n], i) => (past('chgx') ? xs(q.coef[i]) : k === 'chgx' ? inp('cx' + i, `Change in ${n}, using x`) : '<span class="q">?</span>'));
        rowE = s.sp.map(([n], i) => (past('final') ? show(q.eq[i]) : k === 'final' ? inp('f' + i, `Equilibrium concentration of ${n}`) : past('eqx') ? xs(q.coef[i], q.init[i]) : k === 'eqx' ? inp('ex' + i, `Equilibrium concentration of ${n}, using x`) : '<span class="q">?</span>'));
      }
      const lit = { conc: 0, chg: 1, chgx: 1, eq: 2, eqx: 2, K: 2, root: 2, final: 2 }[k];
      const tr = (label, cells, i) => `<tr class="${lit === i ? 'now' : ''}"><th scope="row">${label}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
      return `<div class="scroll"><table class="ice"><thead><tr><th>mol/L</th>${s.sp.map(([n, v]) => `<th scope="col">${Math.abs(v) > 1 ? Math.abs(v) : ''}${n}</th>`).join('')}</tr></thead><tbody>${tr(L('I', 'nitial'), rowI, 0)}${tr(L('C', 'hange'), rowC, 1)}${tr(L('E', 'quilibrium'), rowE, 2)}</tbody></table></div>`;
    }
    const num = (id, label, unit) => `<div class="field"><label for="${id}">${label}</label> ${inp(id, label)} ${unit || ''}</div>`;
    const frac = (q, val) => { const t = q.s.sp.map(([, v], i) => [v, val(i)]); const half = sg => t.filter(x => Math.sign(x[0]) === sg).map(x => x[1]).join(' × '); return E.frac(half(1), half(-1)); };
    // the square root of the expression: one reactant and one product
    const rootFrac = q => E.frac(xs(q.coef[q.s.sp.length - 1], q.init[q.s.sp.length - 1]), xs(q.coef[0], q.init[0]));
    const squared = q => q.s.sp.map(([, v], i) => { const e = xs(q.coef[i], q.init[i]); return Math.abs(v) > 1 ? `(${e})<sup>${Math.abs(v)}</sup>` : `(${e})`; });
    const T = {
      conc: () => ['Turn the amounts into concentrations', '<p>The table needs <b>mol/L</b>. Divide each amount by the volume.</p>'],
      expr: () => ['Write the expression for K', `<p>Put each substance on the top or the bottom, then set its power.</p><div class="build">${st.q.s.sp.map(([n], i) => `<b class="${st.bad.includes('p' + i) ? 'no' : ''}">[${n}]</b><div class="chips">${[[1, 'top'], [-1, 'bottom']].map(([v, t]) => `<button type="button" class="chip" data-side="${i}|${v}" aria-pressed="${st.side[i] === v}">${t}</button>`).join('')}</div><div class="chips"><span class="small">power</span>${[1, 2, 3].map(v => `<button type="button" class="chip" data-pow="${i}|${v}" aria-pressed="${st.pow[i] === v}" aria-label="${n} power ${v}">${v}</button>`).join('')}</div>`).join('')}</div><p class="eqn">K = ${(() => { const part = sg => st.q.s.sp.map(([n], i) => (st.side[i] === sg ? `[${n}]${st.pow[i] > 1 ? `<sup>${st.pow[i]}</sup>` : ''}` : '')).filter(Boolean).join(' ') || '&nbsp;?&nbsp;'; return E.frac(part(1), part(-1)); })()}</p>`],
      chg: () => ['Fill in the change row', `<p>Start with the substance where you know the initial <b>and</b> the equilibrium concentration: <b>${st.q.s.sp[st.q.known][0]}</b>. Then use the mole ratio. Put a minus sign on anything that goes down.</p>`],
      eq: () => ['Fill in the equilibrium row', '<p>Add down each column: initial + change.</p>'],
      K: () => ['Work out K', `<p>Use only the bottom row.</p><p class="eqn">K = ${E.expr(st.q.s)}</p>${num('K', 'K =')}<p class="small muted">2 significant figures is enough.</p>`],
      Q: () => ['Work out Q first', `<p>Everything is already in the box, so it could go either way. Put the <b>initial</b> row into the expression.</p><p class="eqn">Q = ${E.expr(st.q.s)}</p>${num('Q', 'Q =')}`],
      dir: () => ['Which way will it go?', `<p>Q = <b>${E.sf(st.q.Q, 2)}</b> and K = <b>${E.sf(st.q.K, 3).replace(/\.0+$/, '')}</b>.</p>${chips('dir', st.v.dir, [['f', 'forward (makes product)'], ['r', 'in reverse (makes reactant)']])}`],
      chgx: () => ['Name the change', `<p>You don’t know how much reacts, so call it <b>x</b>. A substance with 1 in front changes by x. With 2 in front it changes by 2x.${st.q.level === 3 ? ` This one goes <b>${st.q.back ? 'in reverse' : 'forward'}</b>.` : ''}</p><p class="small muted">Type things like −x or +2x.</p>`],
      eqx: () => ['Fill in the equilibrium row', '<p>Add down each column, and keep the x. For example, 0.50 − x.</p>'],
      root: () => ['Take the square root of both sides', `<p>Put the bottom row into the expression:</p><p class="eqn">${E.sf(st.q.K, 3).replace(/\.0+$/, '')} = ${frac(st.q, i => squared(st.q)[i])}</p><p>The top is something squared and so is the bottom. Take the square root of both sides and the powers disappear.</p>${num('root', '√K =')}`],
      x: () => ['Solve for x', `<p class="eqn">${st.q.root} = ${rootFrac(st.q)}</p><p>Multiply both sides by the bottom, collect the x terms, then divide.</p>${num('x', 'x =')}`],
      final: () => ['Put x back into the bottom row', `<p>x = <b>${show(st.q.x)}</b> isn’t the answer yet. Use it to find each concentration.</p>`],
    };
    const val = id => M.parse(st.v[id]);
    // returns { bad: [input ids], msg }
    function check() {
      const q = st.q, sp = q.s.sp, k = now(), pre = (p, r) => ({ bad: r.bad.map(i => p + i), msg: r.msg });
      const one = (id, want, msg, tol) => { const v = val(id); return v === null ? { bad: [id], msg: 'Type a number first.' } : M.near(v, want, tol) ? { bad: [] } : { bad: [id], msg }; };
      if (k === 'conc') {
        const ids = sp.map((_, i) => i).filter(i => q.mol[i]), a = M.checkConc(q, sp.map((_, i) => val('i' + i)), ids, q.init);
        let b = { bad: [] }; if (kind === 'K') { const vs = { k: val('e' + q.known) }; b = M.checkConc(q, vs, ['k'], { k: q.eq[q.known] }); }
        return { bad: a.bad.map(i => 'i' + i).concat(b.bad.length ? ['e' + q.known] : []), msg: a.msg || b.msg };
      }
      if (k === 'expr') return pre('p', M.checkExpr(q, sp.map((_, i) => st.side[i] * st.pow[i])));
      if (k === 'chg') return pre('c', M.checkChange(q, sp.map((_, i) => val('c' + i))));
      if (k === 'eq') return pre('e', M.checkEq(q, sp.map((_, i) => (i === q.known ? q.eq[i] : val('e' + i)))));
      if (k === 'K') { const r = M.checkK(q, val('K')); return { bad: r.bad.length ? ['K'] : [], msg: r.msg }; }
      if (k === 'Q') { const v = val('Q'); const r = M.checkK({ s: q.s, eq: q.init, K: q.Q, V: 1 }, v); return { bad: r.bad.length ? ['Q'] : [], msg: r.msg && r.msg.replace('Use only the bottom row.', 'Use the initial row.') }; }
      if (k === 'dir') return !st.v.dir ? { bad: ['dir'], msg: 'Choose a direction first.' } : (st.v.dir === 'r') === q.back ? { bad: [] } : { bad: ['dir'], msg: 'Q has to move towards K. If Q is too small it needs more product. If Q is too big it needs less.' };
      if (k === 'chgx') return pre('cx', M.checkX(q, sp.map((_, i) => st.v['cx' + i]), q.coef.map(c => [0, c]), 'chg'));
      if (k === 'eqx') return pre('ex', M.checkX(q, sp.map((_, i) => st.v['ex' + i]), q.coef.map((c, i) => [q.init[i], c]), 'eq'));
      if (k === 'root') return one('root', q.root, `What number times itself makes ${E.sf(q.K, 3).replace(/\.0+$/, '')}?`);
      if (k === 'x') return one('x', q.x, `Multiply both sides by (${xs(q.coef[0], q.init[0])}). Don’t forget to multiply the x inside the bracket as well.`, 0.01);
      if (k === 'final') { const bad = sp.map((_, i) => i).filter(i => { const v = val('f' + i); return v === null || !M.near(v, q.eq[i], 0.01); }); return { bad: bad.map(i => 'f' + i), msg: `x = ${show(q.x)}. For ${bad.length ? sp[bad[0]][0] : ''} that means ${bad.length ? xs(q.coef[bad[0]], q.init[bad[0]]) : ''}.` }; }
      return { bad: [] };
    }
    const lots = q => { const k = q.known, c = Math.abs(q.s.sp[k][1]), a = Math.abs(q.chg[k]); return c > 1 ? `${q.s.sp[k][0]} changed by ${show(a)}, so “1 lot” is ${show(a)} ÷ ${c} = ${show(a / c)}` : `${q.s.sp[k][0]} changed by ${signed(q.chg[k])}`; };
    // the line that stays on show once a step is finished
    const DONE = {
      conc: q => `Concentrations: every amount ÷ ${q.V === 0.5 ? '0.50' : q.V.toFixed(1)} L.`, expr: q => `K = ${E.expr(q.s)}`, chg: q => `Change: ${lots(q)}. Then the ratio ${q.s.sp.map(x => Math.abs(x[1])).join(' : ')}.`, eq: () => 'Equilibrium: initial + change.',
      K: q => `K = ${E.expr(q.s, q.eq.map(show))} = <b>${E.sf(q.K, 2)}</b>`, Q: q => `Q = ${E.expr(q.s, q.init.map(show))} = ${E.sf(q.Q, 2)}`, dir: q => (q.back ? 'Q is bigger than K, so it goes in reverse.' : 'Q is smaller than K, so it goes forward.'),
      chgx: () => 'Change: the numbers in front become the numbers in front of x.', eqx: () => 'Equilibrium: initial + change.', root: q => `√K = ${q.root}`,
      x: q => { const a = q.init[0], b = q.init[q.s.sp.length - 1], m = Math.abs(q.coef[q.s.sp.length - 1]), r = q.root, mx = m > 1 ? m + 'x' : 'x', rx = r === 1 ? 'x' : r + 'x', tot = r + m, lhs = q.back ? `${show(r * a)} + ${rx} = ${show(b)} − ${mx}` : `${show(r * a)} − ${rx} = ${b ? show(b) + ' + ' : ''}${mx}`; return `${lhs}, so ${tot}x = ${show(Math.abs(r * a - b))} and x = <b>${show(q.x)}</b>`; },
      final: q => `Check: ${E.expr(q.s, q.eq.map(show))} = ${E.sf(E.Q(q.s, q.eq), 3).replace(/\.0+$/, '')}, which is K.`,
    };
    const size = k => (k > 1e4 ? 'very large: nearly all product' : k < 1e-4 ? 'very small: hardly any product' : k > 1.5 ? 'a bit more than 1: a mixture that leans towards the products' : k < 0.67 ? 'less than 1: a mixture that leans towards the reactants' : 'about 1: a fairly even mixture');
    return {
      draw() {
        const q = st.q, s = q.s; head(s.name);
        const some = (ok, a) => s.sp.map((_, i) => (ok(i) ? a[i] : null)), f = v => signed(v);
        const init = some(i => past('conc') || !q.mol[i], q.init);
        if (kind === 'K') bars(s.sp.map(x => x[0]), init, some(i => past('eq') || (i === q.known && past('conc')), q.eq), past('chg') && s.sp.map((_, i) => f(q.chg[i])), { });
        else bars(s.sp.map(x => x[0]), init, some(() => past('final'), q.eq), past('chgx') && s.sp.map((_, i) => (past('x') ? f(q.eq[i] - q.init[i]) : xs(q.coef[i]))), { });
      },
      side() {
        const q = st.q, lv = kind === 'K' ? [[1, '1: a 1 L container'], [2, '2: other volumes'], [3, '3: product there at the start']] : [[1, '1: a 1 L container'], [2, '2: other volumes'], [3, '3: which way first?']];
        let h = `<h2>${kind === 'K' ? 'Find K' : 'Find the concentrations'}</h2>${chips('level', st.level, lv)}${story()}${table()}`;
        if (st.oks.length) h += `<ul class="oks">${st.oks.map(t => `<li>${t}</li>`).join('')}</ul>`;
        if (over()) {
          h += `<div class="done"><h3>${kind === 'K' ? `K = ${E.sf(q.K, 2)}` : 'You found them all'}</h3><p>${kind === 'K' ? `That is ${size(q.K)}.` : 'The bottom row gives back the K you were told, so it fits.'} ${st.shown === st.steps.length ? 'You looked at every step this time. On the next one, try the first step yourself.' : st.shown ? `You did ${plural(st.steps.length - st.shown, 'step')} yourself and looked at ${st.shown}.` : st.first === st.steps.length ? 'You got every step on your first go.' : `You got ${st.first} of ${st.steps.length} steps on your first go, and worked out the rest.`}</p></div>
            <div class="row">${btn('data-new="1"', 'New question')}<a class="btn ghost" style="text-decoration:none" href="${M.link(q)}" target="_blank" rel="noopener">Watch this mixture settle in the sandbox</a></div>`;
          if (st.level < 3) h += `<p class="small muted">Feeling steady? Try level ${st.level + 1}.</p>`; else h += row(btn(kind === 'K' ? 'data-mode="findc"' : 'data-mode="fix"', kind === 'K' ? 'Next: find the concentrations' : 'Next: spot the mistake', true));
          return h;
        }
        const [t, body] = T[now()]();
        h += `<h3>Step ${st.i + 1} of ${st.steps.length}: ${t}</h3>${body}${st.msg ? fb('bad', st.msg) : ''}${row(btn('data-check="1"', 'Check'), st.tries > 1 ? btn('data-show="1"', 'Show me this step', true) : '')}`;
        return h;
      },
      input(el) { if (el.dataset.v) st.v[el.dataset.v] = el.value; },
      click(d) {
        if (d.level) { st.level = +d.level; load(); return; }
        if (d.new || d.again) { st.count++; load(); return; }
        if (d.side) { const [i, v] = d.side.split('|').map(Number); st.side[i] = v; }
        if (d.pow) { const [i, v] = d.pow.split('|').map(Number); st.pow[i] = v; }
        if (d.dir) st.v.dir = d.dir;
        if (d.check || d.show) {
          const r = d.show ? { bad: [] } : check(); st.bad = r.bad; st.msg = r.bad.length ? r.msg : '';
          if (r.bad.length) { if (!/first\.$/.test(r.msg) || !/^(Type|Choose)/.test(r.msg)) st.tries++; return; }
          if (d.show) st.shown++; else if (!st.tries) st.first++;
          st.oks.push(DONE[now()](st.q)); st.i++; st.tries = 0;
        }
      },
    };
  }
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches('#side input[data-v]')) return; e.preventDefault(); const b = document.querySelector('#side [data-check]'); if (!b) return; b.click(); const next = document.querySelector('#side input.no') || document.querySelector('#side input[data-v]'); if (next) next.focus(); });

  // worked example for the version with x
  const HI = ['H₂', 'I₂', '2HI'], xt = (c, e, hi, note) => () => { head('H₂ + I₂ ⇌ 2HI   K = 49   1.0 L'); const y = drawTable(HI, [['Initial', ['1.0', '1.0', '0']], ['Change', c], ['Equilibrium', e]], hi); (note || []).forEach((t, i) => text(t, 500, y + 50 + i * 50, 31, i === note.length - 1 ? GOLD : WHITE, 'center', 800)); };
  const cx = ['−x', '−x', '+2x'], ex = ['1.0 − x', '1.0 − x', '2x'];
  const worked = [
    { t: 'You don’t know how much reacts', p: '<p><em>1.0 mol of H₂ and 1.0 mol of I₂ are sealed in a 1.0 L flask. K = 49. Find the concentrations at equilibrium.</em></p><p>Nobody tells you any equilibrium amount. So give the change a name: <b>x</b>.</p>', fig: xt(['?', '?', '?'], ['?', '?', '?'], 1) },
    { t: 'Name the change', p: '<p>H₂ and I₂ each have 1 in front: they go down by <b>x</b>. HI has 2 in front: it goes up by <b>2x</b>.</p>', fig: xt(cx, ['?', '?', '?'], 1) },
    { t: 'Add down each column', p: '<p>It’s the same as before, with a letter in it.</p>', fig: xt(cx, ex, 2) },
    { t: 'Substitute, then square root', p: `<p class="eqn">49 = ${E.frac('(2x)²', '(1.0 − x)(1.0 − x)')} = ${E.frac('(2x)²', '(1.0 − x)²')}</p><p>Top and bottom are both something squared, so take the square root of both sides:</p><p class="eqn">7 = ${E.frac('2x', '1.0 − x')}</p>`, fig: xt(cx, ex, 2, ['49 = (2x)² ÷ (1.0 − x)²', '7 = 2x ÷ (1.0 − x)']) },
    { t: 'Solve for x', p: '<p>Multiply both sides by (1.0 − x): 7 − 7x = 2x</p><p>Collect the x terms: 7 = 9x</p><p>Divide: <b>x = 0.778</b></p>', fig: xt(cx, ex, 2, ['7 − 7x = 2x', '7 = 9x', 'x = 0.778']) },
    { t: 'Go back to the table', p: '<p>x isn’t the answer. Put it into the bottom row:</p><p>[H₂] = [I₂] = 1.0 − 0.778 = <b>0.22</b> mol/L<br>[HI] = 2 × 0.778 = <b>1.56</b> mol/L</p><p>Check: 1.56² ÷ 0.222² = 49 ✓</p>', fig: xt(['−0.778', '−0.778', '+1.556'], ['0.22', '0.22', '1.56'], 2, ['1.56² ÷ 0.222² = 49 ✓']) },
  ];

  // ---- 3. spot the mistake ----------------------------------------------------------------------------
  const lines = ['the initial row', 'the change row', 'the equilibrium row', 'the K calculation', 'nothing, it’s all correct'];
  // [title, question, names, rows, K line, wrong line, why, near misses]
  const wrongs = [
    ['Ari’s table', '1.00 mol of N₂O₄ is sealed in a <b>2.0 L</b> flask. At equilibrium there is 0.40 mol of NO₂.', ['N₂O₄', '2NO₂'], [['1.00', '0'], ['−0.20', '+0.40'], ['0.80', '0.40']], 'K = 0.40² ÷ 0.80 = 0.20', 0, 'Those are moles. In a 2.0 L flask it starts at 0.50 mol/L and ends with 0.20 mol/L of NO₂. The table becomes 0.50, −0.10, 0.40, and K = 0.20² ÷ 0.40 = <b>0.10</b>.', 'That row follows correctly from the one above. Go back to the question: what volume is it?'],
    ['Bea’s table', '0.40 mol of SO₂ and 0.40 mol of O₂ are sealed in a 1.0 L box. At equilibrium there is 0.30 mol of SO₃.', ['2SO₂', 'O₂', '2SO₃'], [['0.40', '0.40', '0'], ['−0.30', '−0.30', '+0.30'], ['0.10', '0.10', '0.30']], 'K = 0.30² ÷ (0.10² × 0.10) = 90', 1, 'The ratio is 2 : 1 : 2, so O₂ only changes by half as much: −0.15. That leaves 0.25, and K = 0.30² ÷ (0.10² × 0.25) = <b>36</b>.', 'That step is done properly, but it uses a number that was already wrong. Compare the numbers in front with the changes.'],
    ['Caz’s table', '0.40 mol of N₂ and 0.50 mol of H₂ are sealed in a 1.0 L flask. At equilibrium there is 0.20 mol of NH₃.', ['N₂', '3H₂', '2NH₃'], [['0.40', '0.50', '0'], ['−0.10', '−0.30', '+0.20'], ['0.30', '0.20', '0.20']], 'K = 0.20 ÷ (0.30 × 0.20) = 3.3', 3, 'The powers are missing. K = 0.20² ÷ (0.30 × 0.20³) = <b>17</b>.', 'Check it column by column: that row is right. Keep looking.'],
    ['Dev’s table', '0.50 mol of PCl₅ and 0.10 mol of PCl₃ are sealed in a 1.0 L flask. At equilibrium there is 0.20 mol of Cl₂.', ['PCl₅', 'PCl₃', 'Cl₂'], [['0.50', '0.10', '0'], ['−0.20', '+0.20', '+0.20'], ['0.30', '0.20', '0.20']], 'K = 0.20 × 0.20 ÷ 0.30 = 0.13', 2, 'PCl₃ started at 0.10, so it ends at 0.10 + 0.20 = 0.30. The change was written down as if it were the equilibrium concentration. K = 0.30 × 0.20 ÷ 0.30 = <b>0.20</b>.', 'That part is fine by itself. Add down each column and compare.'],
    ['Eli’s table', '0.60 mol of H₂ and 0.60 mol of I₂ are sealed in a <b>2.0 L</b> flask. At equilibrium there is 0.80 mol of HI.', ['H₂', 'I₂', '2HI'], [['0.30', '0.30', '0'], ['−0.20', '−0.20', '+0.40'], ['0.10', '0.10', '0.40']], 'K = 0.40² ÷ (0.10 × 0.10) = 16', 4, 'Every step is right: divided by 2.0 L, used 1 : 1 : 2, added down the columns, and used only the bottom row with its power.', 'Check that one again: work it out yourself and compare.'],
    ['Fern’s table', '0.50 mol of H₂ and 0.50 mol of I₂ are sealed in a 1.0 L flask. At equilibrium there is 0.80 mol of HI.', ['H₂', 'I₂', '2HI'], [['0.50', '0.50', '0'], ['−0.40', '−0.40', '+0.80'], ['0.10', '0.10', '0.80']], 'K = 0.80² ÷ (0.50 × 0.50) = 2.6', 3, 'The bottom of the fraction uses the initial concentrations. Only the equilibrium row goes into K: 0.80² ÷ (0.10 × 0.10) = <b>64</b>.', 'That row is right. Keep looking.'],
    ['Gus’s table', '0.30 mol each of CO and H₂O and 0.10 mol each of CO₂ and H₂ are sealed in a 1.0 L flask. At equilibrium there is 0.30 mol of CO₂.', ['CO', 'H₂O', 'CO₂', 'H₂'], [['0.30', '0.30', '0.10', '0.10'], ['−0.20', '−0.20', '+0.20', '+0.20'], ['0.10', '0.10', '0.30', '0.30']], 'K = 0.10 × 0.10 ÷ (0.30 × 0.30) = 0.11', 3, 'It’s upside down. Products go on top: 0.30 × 0.30 ÷ (0.10 × 0.10) = <b>9.0</b>.', 'That row is right. Keep looking.'],
  ];
  const fix = P.cases({
    title: 'Spot the mistake', word: 'Table', done: ['you can check an ICE table', 'Check your own the same way: volume, ratio, signs, bottom row, powers.'], next: ['Back to finding K', 'findk'],
    list: wrongs.map(([title, story, names, rows, k, bad, why, near]) => ({
      title, story, fixed: true, ask: 'Where does it first go wrong?',
      options: lines.map((t, i) => [t, i === bad ? why : bad < 4 && i === 4 ? 'Something is wrong. Work out each row yourself and compare.' : near, i === bad, 'r' + i]),
      draw(g, st) {
        const p = st.pick ? +st.pick[1] : -1, y = drawTable(names, [['Initial', rows[0]], ['Change', rows[1]], ['Equilibrium', rows[2]]], p, 90);
        box(40, y + 20, 920, 96, 12, p === 3 ? '#2f6f8f' : '#1b3045'); text(k, 500, y + 68, 33, WHITE, 'center', 800);
        if (st.ok) text(bad === 4 ? 'all correct' : 'found it', 500, y + 170, 34, UP, 'center', 800);
      },
    })),
  });
  G.start({ modes: { start, findk: trainer('K', M.findK), findc: Les.withHelp(trainer('C', M.findC), worked), fix } });
  G.started = true;
})();
