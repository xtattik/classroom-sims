// Kirchhoff Checker: the page.
(function () {
  'use strict';
  const M = window.KirchhoffModel, D = window.KirchhoffDraw, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { f, slide, label, say, graph } = B, { tag } = D;
  const GOLD = '#ffd166', DIM = '#9fb4c6', GOOD = '#7dffb0', PANEL = '#101f30';
  const head = t => text(t, 500, 30, 23, GOLD, 'center', 800);
  const stage = () => box(16, 56, 968, 568, 10, PANEL);
  const vmaxOf = c => Math.max(...c.els.filter(e => e.kind === 'cell').map(e => e.value));
  const num = (v, d) => String(f(v, d === undefined ? 2 : d));
  const readings = (c, s, o) => e => {
    if (e.kind === 'wire') return o.wires && Math.abs(s.I[e.id]) > 1e-6 ? [[`${num(Math.abs(s.I[e.id]))} A`, DIM]] : null;
    if (e.kind === 'cell') return [[`${num(e.value)} V`, GOLD]];
    const rows = [[`${e.id} = ${e.value} Ω`, '#fff']];
    if (o.values) rows.push([`${num(Math.abs(s.I[e.id]))} A · ${num(Math.abs(s.I[e.id]) * e.value)} V`, GOOD]);
    return rows;
  };
  // eases between the flat diagram and the raised one
  const tilt = { now: 0 };
  function view(c, dt, o) {
    const want = G.on('height') ? 1 : 0;
    tilt.now += (want - tilt.now) * Math.min(1, (dt || 0) * 3.5);
    if (Math.abs(want - tilt.now) < 0.002) tilt.now = want;
    return Object.assign({ ox: 100, oy: 130, s: 1, vmax: vmaxOf(c), tilt: tilt.now }, o);
  }

  // ---- shared: a circuit whose parts can be changed ----------------------------------------------------
  function Bench(key) { const st = { key, c: M.CIRCUITS[key](), sel: null }; st.sel = st.c.els.find(e => e.kind === 'res').id; st.load = k => { st.key = k; st.c = M.CIRCUITS[k](); st.sel = 'R1'; }; return st; }
  const controls = st => {
    const res = st.c.els.filter(e => e.kind === 'res'), cur = st.c.els.find(e => e.id === st.sel), cell = st.c.els.find(e => e.id === 'E');
    return `<h3>Circuit</h3>${chips('circ', st.key, Object.keys(M.CIRCUITS).map(k => [k, M.CIRCUITS[k]().name]))}<h3>Change a part</h3>${chips('sel', st.sel, res.map(e => [e.id, `${e.id} (${e.value} Ω)`]))}${slide('res', st.sel + ' resistance', cur.value, 1, 24, 1, ' Ω')}${slide('emf', 'Battery', cell.value, 6, 24, 2, ' V')}`;
  };
  const change = (st, el) => { if (el.id === 'res') { st.c.els.find(e => e.id === st.sel).value = +el.value; label('res', el.value + ' Ω'); } if (el.id === 'emf') { st.c.els.find(e => e.id === 'E').value = +el.value; label('emf', el.value + ' V'); } };

  // ---- 1. junctions ---------------------------------------------------------------------------------
  const J = Bench('parallel'); J.node = 'j'; J.seen = {}; J.got = {};
  const jSum = () => {
    const s = M.solve(J.c), n = M.atNode(J.c, s, J.node);
    const list = way => n.list.filter(x => x.into * way > 1e-6).map(x => num(Math.abs(x.into))).join(' + ') || '0';
    return { s, n, html: `In: <b>${list(1)} = ${num(n.into)} A</b><br>Out: <b>${list(-1)} = ${num(n.out)} A</b><br>${Math.abs(n.into - n.out) < 1e-6 ? '✓ Equal. Charge is not made or lost at a junction.' : '✗ Not equal'}` };
  };
  const jGoals = B.goals([
    ['three', 'Check <b>three different junctions</b>.', () => Object.keys(J.seen).length >= 3, 'In every case the current going in equals the current coming out.'],
    ['double', 'In the parallel circuit, make <b>R1 carry exactly twice</b> the current of R2.', () => { if (J.key !== 'parallel') return false; const s = M.solve(J.c); return Math.abs(s.I.R1 - 2 * s.I.R2) < 1e-6; }, 'Same voltage across both, so half the resistance takes twice the current.'],
    ['back', 'With <b>two batteries</b>, find a branch where current runs <b>backwards into</b> a battery.', () => J.key === 'twocell' && M.solve(J.c).I.E2 < -0.01, 'The stronger battery pushes charge into the weaker one. This is how charging works.'],
  ], J.got);
  const junction = {
    draw(dt) {
      const s = M.solve(J.c), v = view(J.c, dt);
      stage(); D.circuit({ c: J.c, s, view: v, dots: G.on('current'), colour: G.on('colour'), labels: G.on('values') ? readings(J.c, s, { values: false }) : null, hi: { node: J.node } });
      D.flows(J.c, s, v, J.node); head('tap a white junction: what goes in must come out');
    },
    side() {
      const js = M.junctions(J.c);
      if (!js.includes(J.node)) J.node = js[0];
      if (js.length) J.seen[J.key + J.node] = true;
      jGoals.check();
      return `<h2>Junction rule</h2><p><code>ΣI in = ΣI out</code></p>${js.length ? chips('node', J.node, js.map((n, i) => [n, 'Junction ' + (i + 1)])) + `<div class="fb info" id="jSay">${jSum().html}</div>` : '<div class="fb info">A series circuit has <b>no junctions</b>: the current is the same all the way round.</div>'}${controls(J)}${jGoals.html('you checked the junction rule', 'Current splits and joins, but none disappears.')}`;
    },
    input(el) { change(J, el); if (M.junctions(J.c).length) say('jSay', jSum().html); if (jGoals.check()) G.render(); },
    click(d) { if (d.circ) J.load(d.circ); if (d.sel) J.sel = d.sel; if (d.node) J.node = d.node; if (d.again) { jGoals.reset(); J.seen = {}; } },
    press(x, y) { const s = M.solve(J.c), v = view(J.c, 0); const hit = M.junctions(J.c).find(n => { const q = D.project(v, ...J.c.nodes[n], s.V[n]); return Math.hypot(q[0] - x, q[1] - y) < 36; }); if (hit) J.node = hit; },
  };

  // ---- 2. loops -------------------------------------------------------------------------------------
  const L = Bench('combo'); Object.assign(L, { loop: 0, dir: 1, t: 0, run: false, seen: {}, got: {} });
  const loopPath = () => { const p = L.c.loops[Math.min(L.loop, L.c.loops.length - 1)].path; return L.dir > 0 ? p : p.slice().reverse(); };
  const reset = () => { L.t = 0; L.run = false; };
  const stepText = st => (st.el.kind === 'wire' ? null : `${st.delta >= 0 ? '+' : '−'}${num(Math.abs(st.delta))} V <span class="small muted">${st.el.kind === 'cell' ? (st.delta >= 0 ? 'battery, − to +' : 'battery, + to −') : st.el.id + (st.delta < 0 ? ', with the current' : ', against the current')}</span>`);
  function loopSums() {
    const s = M.solve(L.c), steps = M.walk(L.c, s, loopPath()), done = Math.floor(L.t * steps.length + 1e-6);
    const shown = steps.slice(0, done), total = shown.reduce((a, b) => a + b.delta, 0);
    const rows = shown.map(stepText).filter(Boolean).map(t => `<li>${t}</li>`).join('');
    return `${rows ? `<ol class="steps-list">${rows}</ol>` : ''}<p>Total so far: <b>${total >= 0 ? '+' : '−'}${num(Math.abs(total))} V</b></p>${L.t >= 1 ? '<p>✓ Back where you started, and the changes add to <b>zero</b>.</p>' : ''}`;
  }
  const lGoals = B.goals([
    ['battery', 'Walk a loop that goes <b>through a battery</b>.', () => Object.keys(L.seen).some(k => k.endsWith('b')), 'The battery lifts each coulomb, and the resistors let it back down by the same amount.'],
    ['none', 'Walk a loop with <b>no battery</b> in it.', () => Object.keys(L.seen).some(k => k.endsWith('n')), 'Parallel branches have equal voltage, so up one and down the other adds to zero.'],
    ['back', 'Walk any loop <b>the other way round</b>.', () => Object.keys(L.seen).some(k => k.includes('-1')), 'Every sign flips, so the total is still zero.'],
  ], L.got);
  const loop = {
    draw(dt) {
      const s = M.solve(L.c), v = view(L.c, dt, { ox: 180, oy: 74, s: 0.8 }), path = loopPath(), steps = M.walk(L.c, s, path);
      if (L.run) {
        const before = Math.floor(L.t * steps.length);
        L.t = Math.min(1, L.t + dt / (steps.length * 1.1));
        if (L.t >= 1) { L.run = false; L.seen[`${L.key}${L.loop}${L.dir}${steps.some(x => x.el.kind === 'cell') ? 'b' : 'n'}`] = true; lGoals.check(); G.render(); }
        else if (Math.floor(L.t * steps.length) !== before) say('lSay', loopSums());
      }
      stage();
      D.circuit({ c: L.c, s, view: v, dots: G.on('current'), colour: G.on('colour'), labels: G.on('values') ? readings(L.c, s, { values: true }) : null, hi: { loop: steps.map(x => x.el.id) } });
      // the walker, and its voltage all the way round
      const at = t => { const i = Math.min(steps.length - 1, Math.floor(t * steps.length)), st = steps[i], pts = D.path(L.c, s, st.el), use = st.forward ? pts : pts.slice().reverse(); return D.along(use, (t * steps.length - i) * D.lengthOf(use)); };
      const here = at(L.t), q = D.project(v, here[0], here[1], here[2]);
      const c = G.ctx, glow = c.createRadialGradient(q[0], q[1], 3, q[0], q[1], 26); glow.addColorStop(0, '#ffffff'); glow.addColorStop(0.35, '#ff9ec4'); glow.addColorStop(1, 'rgba(255,158,196,0)'); c.fillStyle = glow; c.beginPath(); c.arc(q[0], q[1], 26, 0, 7); c.fill();
      const pts = Array.from({ length: 241 }, (_, i) => i / 240), top = vmaxOf(L.c);
      graph({ x: 60, y: 430, w: 880, h: 188, title: 'voltage as you walk the loop (V)', xmin: 0, xmax: 1, ymin: Math.min(0, ...pts.map(t => at(t)[2])), ymax: top * 1.1, xlabel: 'distance round the loop', ticks: true,
        series: [{ pts: pts.map(t => [t, at(t)[2]]), colour: '#ffffff30', width: 2 }, { pts: pts.filter(t => t <= L.t + 1e-9).map(t => [t, at(t)[2]]), colour: '#ff9ec4', width: 4 }] });
      head('walk the pink dot round a loop');
    },
    side() {
      return `<h2>Loop rule</h2><p><code>Σ voltage changes round a loop = 0</code></p><h3>Circuit</h3>${chips('circ', L.key, Object.keys(M.CIRCUITS).map(k => [k, M.CIRCUITS[k]().name]))}<h3>Loop</h3>${chips('loop', L.loop, L.c.loops.map((l, i) => [i, l.name]), { stack: true })}${chips('dir', L.dir, [[1, 'This way'], [-1, 'The other way']])}
        ${row(btn('data-go="1"', L.run ? 'Walking…' : 'Walk the loop', false, L.run))}<div class="fb info" id="lSay">${loopSums()}</div><p class="small muted">Switch on <b>Voltage as height</b> under the picture to see the hill.</p>${lGoals.html('you checked the loop rule', 'Energy gained equals energy given up.')}`;
    },
    click(d) {
      if (d.circ) { L.load(d.circ); L.loop = 0; reset(); }
      if (d.loop !== undefined) { L.loop = +d.loop; reset(); }
      if (d.dir) { L.dir = +d.dir; reset(); }
      if (d.go) { L.t = 0; L.run = true; }
      if (d.again) { lGoals.reset(); L.seen = {}; reset(); }
    },
  };

  // ---- 3. find the missing values -------------------------------------------------------------------
  // each blank: [letter, element, 'I' or 'V', hint]
  const ROUNDS = [
    { key: 'parallel', title: 'Three branches', set: {}, known: ['R1:I', 'R3:I'], blanks: [['A', 'R2', 'I', 'Each branch has the full 12 V: I = V ÷ R.'], ['B', 'E', 'I', 'Junction rule: add up the three branches.'], ['C', 'w2', 'I', 'This wire carries what goes on to R2 and R3.']] },
    { key: 'series', title: 'One loop', set: {}, known: ['R1:V', 'R2:V'], blanks: [['A', 'R3', 'V', 'Loop rule: 12 minus the other two voltages.'], ['B', 'R3', 'I', 'I = V ÷ R for R3.'], ['C', 'R1', 'I', 'There are no junctions.']] },
    { key: 'combo', title: 'Split and join', set: {}, known: ['E:I', 'R3:I'], blanks: [['A', 'R2', 'I', 'Junction rule: what comes in splits into R2 and R3.'], ['B', 'R1', 'V', 'V = IR with the whole current.'], ['C', 'R2', 'V', 'Loop rule: 24 V minus the voltage across R1.']] },
    { key: 'ladder', title: 'Two stages', set: {}, known: ['E:I', 'R2:V'], blanks: [['A', 'R1', 'V', 'Loop rule with the battery, R1 and R2.'], ['B', 'R2', 'I', 'I = V ÷ R.'], ['C', 'R4', 'I', 'Junction rule.'], ['D', 'R4', 'V', 'V = IR.']] },
    { key: 'twocell', title: 'Two batteries (beyond the course)', set: {}, known: ['E:I', 'E2:I'], blanks: [['A', 'R2', 'I', 'Junction rule. Notice which way the right-hand current goes.'], ['B', 'R2', 'V', 'V = IR.'], ['C', 'R3', 'V', 'Loop rule round the right-hand loop: 6 V and R2.']] },
  ];
  const Z = { i: 0, vals: {}, checked: false, done: false };
  const zc = () => M.CIRCUITS[ROUNDS[Z.i].key]();
  const truth = (c, s, [, id, kind]) => (kind === 'I' ? Math.abs(s.I[id]) : Math.abs(s.I[id]) * c.els.find(e => e.id === id).value);
  const right = (c, s, b) => { const v = parseFloat(Z.vals[b[0]]), t = truth(c, s, b); return Math.abs(v - t) <= Math.max(0.02, t * 0.01); };
  const allRight = () => { const c = zc(), s = M.solve(c); return ROUNDS[Z.i].blanks.every(b => right(c, s, b)); };
  const missing = {
    draw(dt) {
      const r = ROUNDS[Z.i], c = zc(), s = M.solve(c), solved = Z.checked && allRight();
      stage();
      D.circuit({ c, s, view: view(c, dt, { oy: 140 }), dots: solved && G.on('current'), colour: G.on('colour'), labels: e => {
        const rows = [];
        if (e.kind === 'res') rows.push([`${e.id} = ${e.value} Ω`, '#fff']); if (e.kind === 'cell') rows.push([`${e.value} V`, GOLD]);
        ['I', 'V'].forEach(k => {
          const unit = k === 'I' ? 'A' : 'V';
          if (r.known.includes(`${e.id}:${k}`)) rows.push([`${k} = ${num(Math.abs(k === 'I' ? s.I[e.id] : s.I[e.id] * e.value))} ${unit}${e.id === 'E2' ? (s.I.E2 < 0 ? ' in' : '') : ''}`, GOOD]);
          r.blanks.filter(b => b[1] === e.id && b[2] === k).forEach(b => rows.push([right(c, s, b) && Z.checked ? `${b[0]}: ${num(truth(c, s, b))} ${unit}` : `${b[0]}: ${k} = ?`, GOLD, GOLD]));
        });
        return rows;
      } });
      head('use the two rules to find the missing values');
    },
    side() {
      if (Z.done) return `<h2>Find the missing values</h2>${G.finished('you used both of Kirchhoff’s rules', 'Junctions give currents. Loops give voltages. V = IR joins them.')}${row(btn('data-mode="bench"', 'Next: the real bench'))}`;
      const r = ROUNDS[Z.i], c = zc(), s = M.solve(c), ok = Z.checked && allRight();
      return `<p class="small muted">Circuit ${Z.i + 1} of ${ROUNDS.length}</p><h2>${r.title}</h2><p>Work out each letter. Give currents in amperes and voltages in volts, to 2 decimal places where needed.</p>
        ${r.blanks.map(b => `<div class="field"><label>${b[0]} <input id="z${b[0]}" inputmode="decimal" class="${Z.checked ? (right(c, s, b) ? 'ok' : 'no') : ''}" value="${(Z.vals[b[0]] || '').replace(/"/g, '')}" ${ok ? 'readonly' : ''}> ${b[2] === 'I' ? 'A' : 'V'}</label></div>${Z.checked && !right(c, s, b) ? `<p class="small muted">${b[0]}: ${b[3]}</p>` : ''}`).join('')}
        ${ok ? fb('good', 'All correct. Every junction and every loop balances. Watch the charges move.') + row(btn('data-next="1"', Z.i < ROUNDS.length - 1 ? 'Next circuit' : 'Finish')) : row(btn('data-check="1"', 'Check my values')) + (Z.checked ? fb('bad', 'Some values do not balance yet. Read the hints, then try again.') : '')}`;
    },
    input(el) { if (el.id[0] === 'z') Z.vals[el.id.slice(1)] = el.value; },
    click(d) {
      if (d.check) Z.checked = true;
      if (d.next) { if (Z.i < ROUNDS.length - 1) { Z.i++; Z.vals = {}; Z.checked = false; } else Z.done = true; }
      if (d.again) Object.assign(Z, { i: 0, vals: {}, checked: false, done: false });
    },
  };

  // ---- 4. the real bench ------------------------------------------------------------------------------
  const R = { kit: M.bench(), useR: false, useV: false, checked: {}, got: {} };
  const measured = () => { const a = R.kit.actual; const m = M.combo(a.V, a.R1, a.R2, a.R3, a.inner); return { supply: +m.supply.toFixed(2), I: +(m.I * 1000).toFixed(1), V1: +m.V1.toFixed(2), V23: +m.V23.toFixed(2), I2: +(m.I2 * 1000).toFixed(1), I3: +(m.I3 * 1000).toFixed(1) }; };
  const calculated = () => { const n = R.kit.nominal, a = R.kit.actual, res = R.useR ? a : n, m = M.combo(R.useV ? measured().supply : n.V, res.R1, res.R2, res.R3, 0); return { supply: m.supply, I: m.I * 1000, V1: m.V1, V23: m.V23, I2: m.I2 * 1000, I3: m.I3 * 1000 }; };
  const QTY = [['supply', 'Supply (V)'], ['I', 'Total current (mA)'], ['V1', 'V across R1'], ['V23', 'V across the pair'], ['I2', 'Current in R2 (mA)'], ['I3', 'Current in R3 (mA)']];
  const diff = (m, c, k) => (m[k] - c[k]) / c[k] * 100;
  const worst = () => Math.max(...QTY.map(([k]) => Math.abs(diff(measured(), calculated(), k))));
  const rGoals = B.goals([
    ['j', 'Check the <b>junction rule</b> with the measured currents.', () => R.checked.j, 'It still works: rules about charge do not care what the resistors are really worth.'],
    ['l', 'Check the <b>loop rule</b> with the measured voltages.', () => R.checked.l, 'It still works, within the last digit of the meter.'],
    ['close', 'Improve your calculation until every difference is <b>under 1%</b>.', () => R.useR && R.useV && worst() < 1, 'The differences came from resistor tolerance and from the battery’s internal resistance.'],
  ], R.got);
  function benchDraw() {
    const m = measured(), a = R.kit.actual, c = M.CIRCUITS.combo(), set = { E: m.supply, R1: a.R1, R2: a.R2, R3: a.R3 };
    c.els.forEach(e => { if (set[e.id] !== undefined) e.value = set[e.id]; });
    const s = M.solve(c);
    stage();
    D.circuit({ c, s, view: view(c, 0, { oy: 140, tilt: 0 }), dots: G.on('current'), speed: 1400, colour: G.on('colour'), labels: e => {
      if (e.kind === 'cell') return [['4 AA cells', GOLD], [`meter: ${m.supply} V`, GOOD]];
      if (e.kind !== 'res') return null;
      const rows = [[`${e.id}: label ${R.kit.nominal[e.id]} Ω`, '#fff'], [e.id === 'R1' ? `${m.V1} V · ${m.I} mA` : `${m.V23} V · ${e.id === 'R2' ? m.I2 : m.I3} mA`, GOOD]];
      if (R.useR) rows.push([`measures ${a[e.id]} Ω`, GOLD]);
      return rows;
    } });
    head('real parts: the meters do not quite match the maths');
  }
  const realBench = {
    draw() { benchDraw(); },
    side() {
      const m = measured(), c = calculated();
      return `<h2>Real bench</h2><p>A 6 V battery pack and resistors labelled 100, 220 and 330 Ω. Compare your calculation with the meters.</p>
        <table class="t"><tr><th></th><th>Calculated</th><th>Measured</th><th>Difference</th></tr>${QTY.map(([k, n]) => `<tr><td>${n}</td><td>${c[k].toFixed(k[0] === 'I' ? 1 : 2)}</td><td>${m[k]}</td><td>${diff(m, c, k) >= 0 ? '+' : ''}${diff(m, c, k).toFixed(1)}%</td></tr>`).join('')}</table>
        <h3>Check the rules on the meter readings</h3>${row(btn('data-rule="j"', 'Junction', true), btn('data-rule="l"', 'Loop', true))}
        ${R.checked.j ? fb('info', `Junction: ${m.I} mA in. Out: ${m.I2} + ${m.I3} = ${f(m.I2 + m.I3, 1)} mA ✓`) : ''}${R.checked.l ? fb('info', `Loop: ${m.V1} + ${m.V23} = ${f(m.V1 + m.V23, 2)} V, and the supply reads ${m.supply} V ✓`) : ''}
        <h3>Why don’t they match? Improve the calculation</h3>${row(btn('data-user="1"', R.useR ? '✓ Using measured resistances' : 'Measure each resistor', !R.useR), btn('data-usev="1"', R.useV ? '✓ Using the running voltage' : 'Use the voltage while running', !R.useV))}
        ${R.useR ? fb('info', `<b>Tolerance:</b> the real values are ${R.kit.actual.R1}, ${R.kit.actual.R2} and ${R.kit.actual.R3} Ω. A label is only good to about 5%.`) : ''}${R.useV ? fb('info', `<b>Internal resistance:</b> the pack is “6 V”, but while current flows it delivers ${m.supply} V.`) : ''}
        ${row(btn('data-newkit="1"', 'Try a different kit', true))}${rGoals.html('you explained the variation', 'State the cause, not just “human error”.')}`;
    },
    click(d) {
      if (d.rule) R.checked[d.rule] = true; if (d.user) R.useR = !R.useR; if (d.usev) R.useV = !R.useV;
      if (d.newkit) Object.assign(R, { kit: M.bench(), useR: false, useV: false, checked: {} });
      if (d.again) { rGoals.reset(); Object.assign(R, { useR: false, useV: false, checked: {} }); }
      rGoals.check();
    },
  };

  // ---- walkthrough ----------------------------------------------------------------------------------
  const show = (key, o) => () => {
    o = o || {};
    const c = M.CIRCUITS[key](), s = M.solve(c), v = { ox: 100, oy: 130, s: 1, vmax: vmaxOf(c), tilt: o.tilt || 0 };
    stage(); D.circuit({ c, s, view: v, dots: true, colour: !!o.colour, labels: readings(c, s, o), hi: o.node ? { node: o.node } : null });
    if (o.node) D.flows(c, s, v, o.node);
    head(o.head || '');
  };
  const steps = [
    { t: 'Charge goes round', p: '<p>A battery pushes charge round a complete loop. The yellow dots show the flow of <b>conventional current</b>, from + to −.</p><p>Charge is <b>not used up</b>. What the resistors take is <b>energy</b>.</p><p><b>Think of it like this:</b> water pumped round a closed pipe.</p>', fig: show('series', { head: 'the same current everywhere in one loop', values: true }), ask: ['After the current passes through R1 it is…', ['smaller', 'the same', 'zero'], 1, 'No charge is used up.'] },
    { t: 'Junction rule', p: '<p>Where wires meet, the current splits or joins.</p><p><code>ΣI in = ΣI out</code></p><p>Charge cannot pile up at a junction or vanish from it.</p>', fig: show('parallel', { node: 'j', head: '6 A in, 3 A and 3 A out' }), ask: ['5 A flows into a junction and 2 A leaves by one wire. The other wire carries…', ['7 A', '3 A', '2 A'], 1, '5 = 2 + 3.'] },
    { t: 'Voltage is like height', p: '<p><b>Voltage</b> is energy for each coulomb. Picture it as height.</p><p>The battery is a <b>lift</b>: it carries charge up. Each resistor is a <b>slide</b> back down. Wires are flat.</p>', fig: show('combo', { tilt: 1, colour: true, values: true, head: 'up in the battery, down through the resistors' }), ask: ['In the picture, R2 and R3 drop…', ['the same height', 'different heights'], 0, 'They join the same two levels, so parallel parts have equal voltage.'] },
    { t: 'Loop rule', p: '<p>Walk any loop and you finish at the height where you started.</p><p><code>Σ voltage changes = 0</code></p><p>Round the left loop: <code>+24 − 12 − 12 = 0</code></p><p>This is <b>conservation of energy</b>.</p>', fig: show('combo', { tilt: 1, values: true, head: 'what goes up must come down' }), ask: ['A 9 V battery feeds two series resistors. One has 6 V across it. The other has…', ['9 V', '3 V', '15 V'], 1, '9 − 6 = 3.'] },
    { t: 'Use both', p: '<p>The two rules are called <b>Kirchhoff’s rules</b>. With <code>V = IR</code> they are enough to find every current and voltage in these circuits.</p><p>Check your answers with them every time.</p>', fig: show('ladder', { values: true, wires: true, head: 'every junction and loop balances' }) },
  ];

  // ---- predict ----------------------------------------------------------------------------------------
  const pic = (key, o) => (g, st) => {
    const c = M.CIRCUITS[key](); if (o.tune) o.tune(c, !!st.ok);
    const s = M.solve(c); stage(); D.circuit({ c, s, view: { ox: 100, oy: 130, s: 1, vmax: vmaxOf(c), tilt: 0 }, dots: true, speed: 30, labels: readings(c, s, { values: !!st.ok, wires: !!st.ok }) });
  };
  const set = (c, id, v) => { c.els.find(e => e.id === id).value = v; };
  const cases = [
    { title: 'Before and after', story: 'Charge flows round a series circuit through three resistors.', ask: 'Compared with the current before R1, the current after R3 is…',
      options: [['the same', 'Yes. Charge is conserved.', true], ['smaller', 'Energy is used, charge is not.'], ['bigger', 'Nothing adds charge along the way.']], draw: pic('series', {}) },
    { title: 'Add a branch', story: 'R3 is added in parallel to two other resistors on an ideal battery.', ask: 'The current from the battery…',
      options: [['goes up', 'Yes. A new path takes its own current, and the others keep theirs.', true], ['goes down', 'Adding a path makes it easier for charge to get round.'], ['stays the same', 'The new branch needs current from somewhere.']],
      draw: pic('parallel', { tune: (c, ok) => set(c, 'R3', ok ? 12 : 1e9) }) },
    { title: 'Share the voltage', story: 'In one loop, R3 is the biggest resistor.', ask: 'The biggest voltage drop is across…',
      options: [['R3, the biggest resistance', 'Yes. Same current, so V = IR is largest.', true], ['R1, the first one', 'Position does not matter.'], ['all the same', 'They would need equal resistances.']], draw: pic('series', {}) },
    { title: 'Parallel voltages', story: 'R2 is 6 Ω and R3 is 12 Ω, side by side in parallel.', ask: 'The voltage across them is…',
      options: [['equal', 'Yes. A loop through just those two adds to zero.', true], ['bigger across 12 Ω', 'The current differs, not the voltage.'], ['bigger across 6 Ω', 'The current differs, not the voltage.']], draw: pic('combo', {}) },
    { title: 'Bigger R1', story: 'You increase R1, the resistor on the main line of a combination circuit.', ask: 'The voltage across the parallel pair…',
      options: [['goes down', 'Yes. R1 takes a bigger share of the battery’s voltage.', true], ['goes up', 'The loop rule says the two shares add to the battery voltage.'], ['does not change', 'R1 is in the same loop.']],
      draw: pic('combo', { tune: (c, ok) => set(c, 'R1', ok ? 20 : 4) }) },
  ];
  const predict = P.cases({ title: 'What happens?', word: 'Case', list: cases, next: ['Next: calculate', 'solve'], done: ['you worked through five cases', 'Current is conserved at junctions. Voltage changes balance round loops.'] });

  // ---- calculate --------------------------------------------------------------------------------------
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  const q = (o, draw) => Object.assign(o, { draw });
  // pictures show the parts, never the values being asked for
  const plain = (key, vals) => (g, st) => {
    const c = M.CIRCUITS[key](); Object.entries(vals).forEach(([id, v]) => set(c, id, v));
    const s = M.solve(c); stage(); D.circuit({ c, s, view: { ox: 100, oy: 130, s: 1, vmax: vmaxOf(c), tilt: 0 }, dots: !!st.solved, labels: readings(c, s, { values: !!st.solved, wires: !!st.solved }) });
  };
  const sketch = rows => () => { stage(); line([[220, 340], [500, 340]], '#c9d8e6', 6); line([[500, 340], [760, 210]], '#c9d8e6', 6); line([[500, 340], [760, 470]], '#c9d8e6', 6); dot(500, 340, 11, '#fff'); tag(rows[0], 300, 300, GOOD, 20); tag(rows[1], 700, 190, '#ff9ec4', 20); tag(rows[2], 700, 490, GOLD, 20); };
  const make = [
    r => { const [a, b] = pick(r, [[7, 2.5], [4.5, 1.8], [9, 3.5], [6, 4.2]]); return q({ title: 'At a junction', story: `${a} A flows into a junction. It has two wires out, and one carries ${b} A.`, ask: 'What is the current in the other wire?', answer: a - b, unit: 'A', tol: 0.01, tip: 'Current in equals current out.', work: `${a} = ${b} + I, so I = ${f(a - b, 2)} A.` }, sketch([`${a} A in`, `${b} A out`, '? A out'])); },
    r => { const [V, a, b] = pick(r, [[12, 5, 4], [9, 2.5, 3], [24, 11, 6], [15, 4.5, 7]]); return q({ title: 'Round a loop', story: `A ${V} V battery is in series with three resistors. Two of them have ${a} V and ${b} V across them.`, ask: 'What is the voltage across the third?', answer: V - a - b, unit: 'V', tol: 0.01, tip: 'The drops add to the battery voltage.', work: `${V} − ${a} − ${b} = ${f(V - a - b, 2)} V.` }, plain('series', { E: V })); },
    r => { const [V, a, b, c] = pick(r, [[12, 2, 3, 1], [24, 2, 4, 6], [18, 3, 1, 5], [20, 1, 6, 3]]); return q({ title: 'Series current', story: `${a} Ω, ${b} Ω and ${c} Ω are in series with a ${V} V battery.`, ask: 'What current flows?', answer: V / (a + b + c), unit: 'A', tol: 0.02, tip: 'Add the resistances, then I = V ÷ R.', work: `R = ${a + b + c} Ω, so I = ${V} ÷ ${a + b + c} = ${f(V / (a + b + c), 2)} A.` }, plain('series', { E: V, R1: a, R2: b, R3: c })); },
    r => { const [V, a, b, c] = pick(r, [[12, 4, 6, 12], [24, 8, 12, 24], [12, 2, 3, 6], [18, 6, 9, 18]]); const I = V / a + V / b + V / c; return q({ title: 'Parallel total', story: `${a} Ω, ${b} Ω and ${c} Ω are in parallel across a ${V} V battery.`, ask: 'What current comes from the battery?', answer: I, unit: 'A', tol: 0.02, tip: 'Find each branch current, then use the junction rule.', work: `${f(V / a, 2)} + ${f(V / b, 2)} + ${f(V / c, 2)} = ${f(I, 2)} A.` }, plain('parallel', { E: V, R1: a, R2: b, R3: c })); },
    r => { const [V, a, b, c] = pick(r, [[24, 4, 6, 12], [12, 4, 6, 3], [20, 5, 10, 10], [18, 6, 4, 12]]); const m = M.combo(V, a, b, c, 0); return q({ title: 'Branch current', story: `A ${V} V battery, ${a} Ω in the main line, then ${b} Ω and ${c} Ω in parallel (R2 and R3).`, ask: 'What current flows in R2?', answer: m.I2, unit: 'A', tol: 0.02, tip: 'Total current first, then the voltage across the pair, then I = V ÷ R2.', work: `Pair = ${f(b * c / (b + c), 2)} Ω, I = ${f(m.I, 2)} A, pair voltage ${f(m.V23, 2)} V, so I₂ = ${f(m.V23, 2)} ÷ ${b} = ${f(m.I2, 2)} A.` }, plain('combo', { E: V, R1: a, R2: b, R3: c })); },
    r => { const [I, res] = pick(r, [[2, 5], [3, 4], [0.5, 40], [4, 2.5]]); return q({ title: 'Power lost', story: `${I} A flows through a ${res} Ω resistor.`, ask: 'At what rate does it turn electrical energy into heat?', answer: I * I * res, unit: 'W', tol: 0.05, tip: 'P = I²R. Square the current first.', work: `P = ${I}² × ${res} = ${f(I * I * res, 2)} W.` }, plain('series', { R1: res })); },
  ];
  const worked = [
    { t: '1. Shrink the pair', p: '<p>24 V, R1 = 4 Ω, then R2 = 6 Ω and R3 = 12 Ω in parallel.</p><p><code>1/R = 1/6 + 1/12 = 3/12</code>, so <code>R = 4 Ω</code></p>', fig: show('combo', { head: 'R2 and R3 act like 4 Ω' }) },
    { t: '2. Total current', p: '<p><code>R total = 4 + 4 = 8 Ω</code></p><p><code>I = 24 ÷ 8 = 3 A</code></p>', fig: show('combo', { wires: true, head: '3 A from the battery' }) },
    { t: '3. Loop rule', p: '<p><code>V₁ = 3 × 4 = 12 V</code></p><p><code>24 − 12 = 12 V</code> is left across the pair.</p>', fig: show('combo', { tilt: 1, values: true, head: '12 V down, then 12 V down' }) },
    { t: '4. Junction rule checks it', p: '<p><code>I₂ = 12 ÷ 6 = 2 A</code><br><code>I₃ = 12 ÷ 12 = 1 A</code></p><p><code>2 + 1 = 3 A</code> ✓</p>', fig: show('combo', { values: true, node: 'j', head: '3 A in, 2 A and 1 A out' }) },
  ];
  const solve = Les.withHelp(P.numbers({ title: 'Calculate', make, next: ['Back to the junctions', 'junction'], done: ['you solved all six', 'Check with the rules: do the junctions and loops balance?'] }), worked);

  const style = document.createElement('style');
  style.textContent = '.steps-list { margin: 4px 0; padding-left: 20px; }';
  document.head.appendChild(style);
  G.start({ modes: { start: Les.tab(steps, ['Now check a junction', 'data-mode="junction"']), junction, loop, missing, bench: realBench, predict, solve } });
})();
