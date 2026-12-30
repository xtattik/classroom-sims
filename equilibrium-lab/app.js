// Equilibrium Sandbox: the page.
(function () {
  'use strict';
  const E = window.Equil, V = window.Vessel, G = window.Stage, P = window.Poe, Les = window.Lesson, B = window.Bench;
  const { chips, fb, btn, row } = P, { text, line, box, dot } = G, { GOLD, DIM, WHITE, FWD, REV } = V, S = E.SYS;
  const head = t => text(t, 500, 30, 22, GOLD, 'center', 800);
  const q0 = new URLSearchParams(location.search);
  let last = 0;
  const tick = () => { const dt = Math.min(0.05, Math.max(0, G.clock - last)); last = G.clock; return dt; };
  const heat = s => (s.dH > 0 ? 'endothermic' : 'exothermic');

  // ---- the usual picture: container on the left, graphs on the right -------------------------------
  function scene(v, dt, o) {
    o = o || {}; const r = v.r, rates = o.rates || G.on('rates'), qk = o.qk || G.on('qk');
    V.key(r.s, 30, 66, Math.min(130, 380 / r.s.sp.length));
    v.show = G.on('particles'); V.vessel(v, 30, 100, 350, 455, dt);
    const [msg, col] = V.verdict(r);
    if (!o.quiet) { box(30, 575, 940, 46, 10, '#16283a'); text(msg, 500, 598, 21, col, 'center', 800); }
    const X = 400, W = 570, top = 56, end = o.quiet ? 621 : 563, mid = rates || qk;
    const hq = 118, hTop = !mid ? end - top : qk && !rates ? end - top - hq - 10 : qk ? 215 : 280;
    V.concPlot(r, { x: X, y: top, w: W, h: hTop, span: o.span });
    if (rates) V.ratePlot(r, { x: X, y: top + hTop + 10, w: W, h: end - top - hTop - 10 - (qk ? hq + 10 : 0), span: o.span });
    if (qk) V.track(r, X, end - hq, W, hq);
  }

  // ---- 0. walkthrough -------------------------------------------------------------------------------
  // the quad and the library: 20% leave the quad each minute, 10% leave the library
  function rooms(o) {
    return (g, t) => {
      head(o.title);
      let q = o.q, l = o.l; const m = o.still ? 40 : Math.min(30, t * 1.6), hist = [[0, q, l]];
      for (let k = 0; k < 40; k++) { const a = q * 0.2, b = l * 0.1; q += b - a; l += a - b; hist.push([k + 1, q, l]); }
      const i = Math.floor(m), fr = m - i, at = k => { const a = hist[Math.min(40, i)], b = hist[Math.min(40, i + 1)]; return a[k] + (b[k] - a[k]) * fr; };
      const Q = at(1), L = at(2);
      [[90, 'quad', Q, '#6fb6ff'], [610, 'library', L, '#ffb067']].forEach(([x, name, n, c]) => {
        box(x, 90, 300, 300, 14, '#16283a'); text(name, x + 150, 115, 22, DIM, 'center', 800);
        for (let k = 0; k < Math.round(n); k++) dot(x + 24 + (k % 13) * 21, 150 + Math.floor(k / 13) * 21, 7, c);
        text(String(Math.round(n)), x + 150, 425, 40, WHITE, 'center', 800);
      });
      text(`${Math.round(Q * 0.2)} a minute  →`, 500, 190, 20, FWD, 'center', 800); text(`←  ${Math.round(L * 0.1)} a minute`, 500, 270, 20, REV, 'center', 800);
      text(o.still ? o.still : `minute ${i}`, 500, 480, 22, DIM, 'center', 700);
      if (m >= 29 && o.end) text(o.end, 500, 550, 26, GOLD, 'center', 800);
    };
  }
  const demo = {};
  const show = (key, sys, o, script) => (g, t) => {
    if (!demo[key] || t < demo[key].t) demo[key] = { v: V.make(sys, o), t: 0, done: false };
    const d = demo[key], dt = Math.min(0.05, Math.max(0, t - d.t)); d.t = t;
    if (script && !d.done && t > 2.5) { d.done = true; script(d.v.r); }
    V.step(d.v, dt); head(o.title); scene(d.v, dt, Object.assign({ span: 30 }, o.view));
  };
  const sign = [['One line jumps', 'something was added or removed', p => (p < 0.35 ? [0.35, 0.6] : [0.35 + 0.08 * (1 - Math.exp(-(p - 0.35) * 9)), 0.85 - 0.12 * (1 - Math.exp(-(p - 0.35) * 9))])],
    ['Every line jumps together', 'the volume changed', p => (p < 0.35 ? [0.25, 0.4] : [0.5 + 0.1 * (1 - Math.exp(-(p - 0.35) * 9)), 0.8 - 0.15 * (1 - Math.exp(-(p - 0.35) * 9))])],
    ['No jump, only curves', 'the temperature changed', p => (p < 0.35 ? [0.35, 0.6] : [0.35 + 0.16 * (1 - Math.exp(-(p - 0.35) * 7)), 0.6 - 0.2 * (1 - Math.exp(-(p - 0.35) * 7))])]];
  const signs = () => {
    head('what the graph tells you');
    sign.forEach(([a, b, f], i) => {
      const x = 30 + i * 320, y = 110; box(x, y, 300, 400, 12, '#16283a'); text(a, x + 150, y + 34, 21, GOLD, 'center', 800);
      line([[x + 30, y + 70], [x + 30, y + 310], [x + 275, y + 310]], '#6d849a', 2);
      [0, 1].forEach(k => { const pts = []; for (let p = 0; p <= 1.0001; p += 0.01) { if (p >= 0.35 && p < 0.36) pts.push([x + 30 + 0.35 * 240, y + 310 - f(0.3499)[k] * 230], [x + 30 + 0.35 * 240, y + 310 - f(0.35)[k] * 230]); pts.push([x + 30 + p * 240, y + 310 - f(p)[k] * 230]); } line(pts, k ? '#6fb6ff' : '#ffb067', 4); });
      text(b, x + 150, y + 355, 18, WHITE, 'center', 700);
    });
  };
  const intro = [
    { t: 'A reaction that goes both ways', p: '<p>N₂O₄ molecules (pale) break into brown NO₂. But two NO₂ molecules can also meet and <b>join back up</b>. We write this with a double arrow: <b>N₂O₄ ⇌ 2NO₂</b>.</p><p>Watch the flask. <span style="color:#1f8a4c">Green</span> rings are the forward reaction. <span style="color:#c2503c">Red</span> rings are the reverse.</p>',
      fig: show('a', 'n2o4', { title: 'a sealed flask that starts with only N₂O₄' }),
      ask: ['At the very start, which reaction can happen?', ['only the forward', 'only the reverse', 'both'], 0, 'There is no NO₂ yet, so there is nothing to join back up.'] },
    { t: 'Settled, but still busy', p: '<p>Picture 100 students at lunch in the <b>quad</b> or the <b>library</b>. Each minute 20% of the quad walks to the library, and 10% of the library walks to the quad.</p><p>Soon the same <b>number</b> walk each way. The rooms stop changing, but students are still walking. That is <b>dynamic equilibrium</b>.</p>',
      fig: rooms({ title: 'everyone starts in the quad', q: 100, l: 0, end: 'Equal walking. Not equal rooms.' }),
      ask: ['What is equal at equilibrium?', ['the amounts on each side', 'the forward and reverse rates', 'nothing, it has stopped'], 1, 'The rates match, so the amounts stay constant. The amounts are usually different from each other.'] },
    { t: 'Disturb it', p: '<p>Now 30 more students arrive in the quad: 63 instead of 33. More people there means more walk out each minute, so for a while the library gains.</p><p>The quad settles at 43. That is fewer than 63 but more than 33. The change was <b>partly</b> undone. That’s <b>Le Chatelier’s principle</b>.</p>',
      fig: rooms({ title: '30 more students arrive in the quad', q: 63, l: 67, end: 'Partly undone: 33 → 63 → 43' }),
      ask: ['Why did more students leave the quad?', ['the quad wanted to get back to 33', 'the library got emptier', 'there were more students there to leave'], 2, 'Nobody is trying to fix anything. More particles simply means more of them react each second.'] },
    { t: 'The same thing in a flask', p: '<p>Here the flask is at equilibrium, then extra <b>NO₂</b> is added. Watch the NO₂ line on the graph: it <b>jumps</b>, then <b>curves</b> part of the way back.</p>',
      fig: show('b', 'n2o4', { title: 'extra NO₂ is added', run: 40 }, r => r.add(1, 0.05)),
      ask: ['Which way did the equilibrium shift?', ['left, making N₂O₄', 'right, making NO₂'], 0, 'More NO₂ means more NO₂ molecules meeting, so the reverse reaction is faster until things settle.'] },
    { t: 'Reading the graph', p: '<p>The shape tells you what was done:</p><ul><li><b>one line jumps</b>: that substance was added (or removed, if it drops)</li><li><b>every line jumps</b>: the volume changed</li><li><b>no jump</b>, only curves: the temperature changed</li></ul><p>The curves after that are the shift.</p>',
      fig: signs,
      ask: ['Nothing jumps, but one line slowly rises and the other falls. What was changed?', ['the volume', 'the temperature', 'more reactant was added'], 1, 'Heating or cooling adds no particles, so there is no jump.'] },
    { t: 'Q and K: a race', p: '<p><b>K</b> is products over reactants once everything has settled. It is the <b>finish line</b>. <b>Q</b> is the same sum, using the concentrations <b>right now</b>.</p><p>If Q is short of K, the reaction runs forward. If Q is past K, it runs in reverse. It settles when Q = K.</p>',
      fig: show('c', 'n2o4', { title: 'Q starts at zero and runs to K', view: { qk: true } }),
      ask: ['Q is bigger than K. The reaction goes…', ['forward', 'in reverse', 'nowhere'], 1, 'There is too much product, so some turns back into reactant.'] },
    { t: 'Your turn', p: '<p>In the sandbox you choose the reaction, then add, remove, heat, cool or squeeze.</p><p>Use the <b>Show</b> buttons under the picture to switch on the rates, Q and K, or the numbers when you want them.</p>',
      fig: () => { head('disturb it, then ask three questions'); Les.Fig.flow(G, ['What|jumped?', 'Which rate|is faster?', 'Where does|it settle?'], undefined, 250); } },
  ];
  const start = Les.tab(intro, ['Open the sandbox', 'data-mode="sandbox"']);

  // ---- 1. sandbox -----------------------------------------------------------------------------------
  const A = { sys: S[q0.get('sys')] ? q0.get('sys') : 'n2o4', from: 'left', seen: {}, kind: '', news: false, drag: false };
  let link = null;           // a mixture sent from the ICE Table Trainer: ?sys=hi&c=1,1,0&K=49
  (() => {
    const c = (q0.get('c') || '').split(',').map(Number), s = S[A.sys], k = +q0.get('K');
    if (!q0.get('c') || c.length !== s.sp.length || !c.every(v => v >= 0 && v < 100) || !c.some(v => v > 0)) return;
    link = { n: c }; if (k > 0) { const T = E.tempFor(s, k); if (T >= s.T[0] - 1 && T <= s.T[1] + 1) link.T = T; }
  })();
  function load() {
    const s = S[A.sys];
    let o = {};
    if (link) o = { n: link.n.map(c => c * (s.aq ? s.V[0] : 1)), T: link.T };
    else if (A.from === 'right') o = { n: E.shift(s, s.start, E.limits(s, s.start)[1]) };
    A.v = V.make(A.sys, o); A.kind = 'fresh'; A.step = link ? nice1(link.n.reduce((a, b) => a + b, 0) * 0.2 * (s.aq ? s.V[0] : 1)) : s.add;
  }
  const nice1 = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.max(1, Math.round(v / p)) * p; };
  load();
  const got = {};
  const G1 = B.goals([
    ['sides', 'Let a mixture settle starting from the <b>reactants</b>, then again from the <b>products</b>.', () => A.seen[A.sys + 'left'] && A.seen[A.sys + 'right'], 'It reached the same mixture from either side.'],
    ['add', '<b>Add or remove</b> something, then wait for it to settle.', () => A.done === 'add', 'The change was only partly undone. K stayed the same.'],
    ['vol', 'Change the <b>volume</b>, then wait for it to settle.', () => A.done === 'vol', 'More crowded: shifts to the side with fewer particles. More spread out: the side with more. If both sides have the same number, nothing shifts.'],
    ['temp', '<b>Heat or cool</b> it, then wait for it to settle.', () => A.done === 'temp', 'Heating shifts it in the endothermic direction. This is the only change that gives K a new value.'],
    ['cat', 'Add a <b>catalyst</b> to a mixture that has already settled.', () => A.done === 'cat', 'Nothing shifted. Both reactions sped up by the same factor.'],
  ], got);
  function calcHtml() {
    const r = A.v.r, c = r.conc(), k = r.K(), q = r.Q();
    let h = '';
    if (G.on('numbers')) h += r.s.sp.map(([n], i) => `[${n}] = <b>${E.sf(c[i], 3)}</b>`).join(' &nbsp; ') + ' mol/L<br>';
    if (G.on('numbers') || G.on('qk')) h += `Q = ${E.expr(r.s)} ${G.on('numbers') ? '= ' + E.expr(r.s, c.map(v => (r.s.aq ? E.sf(v, 2) : E.sf(v, 2)))) : ''} = <b>${E.sf(q, 2)}</b><br>K at ${Math.round(r.T)} °C = <b>${E.sf(k, 2)}</b>`;
    return h;
  }
  const sandbox = {
    draw() {
      const dt = tick(), r = A.v.r; V.step(A.v, dt);
      head(r.s.name); scene(A.v, dt);
      if (dt && r.settled() && r.since > 1.5 && r.t > 3) {
        if (A.kind === 'fresh') A.seen[A.sys + A.from] = !link || A.seen[A.sys + A.from]; else if (A.kind) A.done = A.kind;
        A.kind = ''; if (G1.check()) A.news = true;
      }
      if (A.news && !A.drag) { A.news = false; G.render(); }
      if (G.on('numbers') || G.on('qk')) B.say('live', calcHtml());
    },
    side() {
      const s = S[A.sys], r = A.v.r;
      const gasL = s.sp.reduce((t, [, v]) => t + Math.max(0, -v), 0), gasR = s.sp.reduce((t, [, v]) => t + Math.max(0, v), 0);
      let h = `<h2>Sandbox</h2>${chips('sys', A.sys, Object.keys(S).map(k => [k, S[k].name]))}
        <p class="small">${s.look} The forward reaction is <b>${heat(s)}</b>${s.aq ? '' : ` (ΔH = ${s.dH > 0 ? '+' : '−'}${Math.abs(s.dH)} kJ/mol)`}. Particles: <b>${gasL}</b> on the left, <b>${gasR}</b> on the right.</p>`;
      if (link) h += fb('info', `This is your mixture from the ICE Table Trainer. ${link.T ? `At ${Math.round(link.T)} °C, K = ${E.sf(E.K(s, link.T), 2)}. ` : ''}Switch on <b>Numbers</b> and compare it with your table once it settles.`);
      h += `<h3>Start again from</h3>${chips('from', link ? '' : A.from, [['left', 'only reactants'], ['right', 'only products']])}
        <h3>Add or remove</h3><div class="amt">${s.sp.map(([n], i) => `<span><i style="background:${V.COL[n]}"></i>${n}</span><button type="button" class="btn ghost" data-add="${i}" data-sign="-1" aria-label="Remove ${n}">−</button><button type="button" class="btn ghost" data-add="${i}" data-sign="1" aria-label="Add ${n}">+</button>`).join('')}</div>
        <h3>${s.aq ? 'Add water' : 'Volume (move the piston)'}</h3>${chips('vol', r.V, s.V.map(v => [v, s.aq ? `${v * 1000} mL` : `${v} L`]))}
        ${B.slide('T', 'Temperature', Math.round(r.T), s.T[0], s.T[1], 1, ' °C')}
        ${s.aq ? '' : row(btn('data-cat="1"', r.cat ? 'Take the catalyst out' : 'Add a catalyst', true))}
        ${G.on('numbers') || G.on('qk') ? `<div class="live" id="live">${calcHtml()}</div>` : ''}`;
      return h + G1.html('you have pushed an equilibrium every way there is', 'Next, see if you can predict what it will do.') + (Object.keys(got).length === 5 ? row(btn('data-mode="predict"', 'Predict and test')) : '');
    },
    input(el) {
      if (el.id !== 'T') return;
      const r = A.v.r, T = +el.value; A.drag = true; B.label('T', `${T} °C`);
      // one drag is one change on the graph
      if (A.kind === 'temp' && r.since < 1.5) { r.T = T; r.since = 0; r.marks[r.marks.length - 1].label = T > A.T0 ? 'heated' : 'cooled'; } else { A.T0 = r.T; r.temp(T); }
      A.kind = 'temp';
    },
    click(d) {
      const r = A.v.r;
      if (d.sys) { A.sys = d.sys; link = null; A.from = 'left'; load(); }
      if (d.from) { A.from = d.from; link = null; load(); }
      if (d.add !== undefined) { const i = +d.add, amt = +d.sign * A.step; if (d.sign === '1' || r.n[i] > 0) { r.add(i, amt); A.kind = 'add'; } }
      if (d.vol && +d.vol !== r.V) { r.volume(+d.vol); if (r.s.aq && +d.vol === r.s.V[0]) r.marks[r.marks.length - 1].label = 'water removed'; A.kind = 'vol'; }
      if (d.cat) { const was = r.settled(); r.catalyst(!r.cat); A.kind = was && r.cat ? 'cat' : ''; }
      if (d.again) { G1.reset(); A.seen = {}; A.done = ''; load(); }
    },
  };
  document.addEventListener('change', e => { if (e.target.id === 'T') A.drag = false; });

  // ---- 2. predict and test --------------------------------------------------------------------------
  function trial(sys, o, act) {
    let v = null, pp = 0, acted = false;
    const reset = () => { v = V.make(sys, Object.assign({ run: 40 }, o)); acted = false; };
    return {
      setup() { reset(); pp = 0; },
      draw(g, st) {
        const dt = tick(); if (!v || st.p < pp) reset(); pp = st.p;
        if (st.on && !acted && st.p > 0.08) { acted = true; act(v.r); }
        V.step(v, dt); scene(v, dt, { rates: true, quiet: !st.on && !st.over, span: 26 });
      },
    };
  }
  const T1 = trial('n2o4', {}, r => r.add(1, 0.06)), T2 = trial('n2o4', {}, r => r.volume(0.5)), T3 = trial('hi', {}, r => r.volume(0.5)),
    T4 = trial('nh3', {}, r => r.temp(500)), T5 = trial('so3', {}, r => r.catalyst(true)), T6 = trial('fescn', {}, r => r.volume(0.2));
  const round = (t, o) => Object.assign({ secs: 13, setup: t.setup, draw: t.draw, whyAsk: 'what did the particles do?' }, o);
  const wants = 'That gives the flask a wish. Particles don’t know about the change. Look at the two rates: which one jumped?';
  const predict = P.predict({
    title: 'Predict and test', done: ['you can explain a shift using collisions', 'Every time: what changed for the particles, which rate went up more, what built up, and how it ended.'], next: ['Read the graph', 'graph'],
    rounds: [
      round(T1, { title: 'Add some NO₂', intro: '<b>N₂O₄ ⇌ 2NO₂</b> is at equilibrium. Extra NO₂ is injected, so its concentration jumps up.', ask: 'where does the NO₂ concentration end up?',
        options: [['back', 'back to exactly where it was before'], ['part', 'higher than before, but lower than just after the jump'], ['stay', 'it stays at the top of the jump']], right: 'part', saw: 'The NO₂ line jumped, then curved part of the way back.',
        why: [['wish', 'The flask was trying to remove the change', wants], ['rate', 'More NO₂ collisions made the reverse reaction faster, until the forward reaction caught up'], ['one', 'The forward reaction stopped for a while', 'Look at the forward line: it never drops to zero.']], whyRight: 'rate', because: 'More NO₂ → more NO₂ molecules meeting → reverse rate jumps. N₂O₄ builds up, so the forward rate climbs until the two match. That happens before all the extra NO₂ is gone.' }),
      round(T2, { title: 'Squeeze brown gas', intro: 'The same flask is squeezed to <b>half its volume</b>. The brown colour gets darker straight away, because the NO₂ is packed closer together.', ask: 'what does the colour do next?',
        options: [['fade', 'it fades a little'], ['dark', 'it keeps getting darker'], ['same', 'it stays the same']], right: 'fade', saw: 'After the jump, the NO₂ line fell, so the brown faded a little. It still ended darker than before the squeeze.',
        why: [['two', 'The reverse reaction needs two NO₂ to meet, so crowding speeds it up more'], ['fwd', 'Only the reverse reaction speeds up', 'Look again: both rate lines jump. One jumps further.'], ['less', 'There is less room, so molecules are crushed together', 'Molecules only join if they collide in the right way. Think about how often they meet.']], whyRight: 'two', because: 'Doubling every concentration doubles the forward rate (one N₂O₄ breaks up) but makes the reverse rate four times as big (two NO₂ must meet: 2 × 2). So it shifts left, to the side with fewer gas particles.' }),
      round(T3, { title: 'Squeeze a different gas', intro: 'Now <b>H₂ + I₂ ⇌ 2HI</b> is squeezed to half its volume.', ask: 'which way does the equilibrium shift?',
        options: [['left', 'left, making H₂ and I₂'], ['none', 'it doesn’t shift'], ['right', 'right, making HI']], right: 'none', saw: 'Every concentration doubled, then stayed flat.',
        why: [['slow', 'Squeezing doesn’t change the rates', 'Look at the rates graph: both went up a lot.'], ['same', 'Both directions need two particles to meet, so both rates went up by the same factor'], ['cat', 'Squeezing works like a catalyst', 'A catalyst lowers the activation energy. Here the particles are just closer together.']], whyRight: 'same', because: 'Two gas particles on the left, two on the right. Both rates become four times as big, so they are still equal.' }),
      round(T4, { title: 'Heat the ammonia', intro: '<b>N₂ + 3H₂ ⇌ 2NH₃</b> is exothermic going forward. A mixture at 400 °C is heated to 500 °C.', ask: 'what happens to the amount of NH₃?',
        options: [['up', 'it goes up, because heat speeds reactions up'], ['down', 'it goes down'], ['same', 'it stays the same']], right: 'down', saw: 'NH₃ curved down. There was no jump, because nothing was added.',
        why: [['rev', 'Only the reverse reaction got faster', 'Look at both rate lines at the moment of heating.'], ['more', 'Both reactions got faster, but the endothermic one (reverse) got faster by more'], ['burn', 'The heat destroyed the NH₃', 'It turned back into N₂ and H₂. That is the reverse reaction, which was already happening.']], whyRight: 'more', because: 'The endothermic direction has the bigger activation energy, so extra energy helps it more. K is now smaller.' }),
      round(T5, { title: 'Add a catalyst', intro: '<b>2SO₂ + O₂ ⇌ 2SO₃</b> is at equilibrium. A catalyst is added.', ask: 'what happens to the amount of SO₃?',
        options: [['up', 'it goes up'], ['down', 'it goes down'], ['same', 'it stays the same']], right: 'same', saw: 'The concentrations stayed flat, even though both rates jumped.',
        why: [['none', 'A catalyst does nothing once a reaction has settled', 'Look at the rates graph: both reactions are now much faster.'], ['both', 'It speeds up both reactions by the same factor, so they still match'], ['fwd', 'The extra SO₃ turns straight back', 'There was never any extra SO₃.']], whyRight: 'both', because: 'A catalyst lowers the activation energy for both directions. It gets you to equilibrium sooner, not further.' }),
      round(T6, { title: 'Dilute the red solution', intro: '<b>Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺</b> (blood red). Water is added until the volume <b>doubles</b>.', ask: 'what happens to the red FeSCN²⁺ concentration?',
        options: [['half', 'it falls to exactly half'], ['more', 'it falls to less than half'], ['less', 'it falls, but stays above half']], right: 'more', saw: 'It dropped to half straight away, then kept falling. The FeSCN²⁺ line ended below half.',
        why: [['wash', 'The water washes the colour away', 'Nothing leaves the beaker. Think about how often the ions meet.'], ['meet', 'Fe³⁺ and SCN⁻ meet less often, so the forward reaction slows down more'], ['kchg', 'Adding water makes K smaller', 'Only a temperature change gives K a new value.']], whyRight: 'meet', because: 'Going forward, two ions have to find each other: that rate falls to a quarter. Going in reverse, one FeSCN²⁺ breaks up on its own: that rate only halves. So it shifts left, to the side with more particles.' }),
    ],
  });

  // ---- 3. read the graph ----------------------------------------------------------------------------
  const WHAT = { add: x => `${x} was added`, rem: x => `${x} was removed`, small: () => 'the volume was made smaller', big: () => 'the volume was made bigger', hot: () => 'it was heated', cold: () => 'it was cooled', cat: () => 'a catalyst was added' };
  // [system, what was done, substance number, how much]
  const POOL = [
    [['n2o4', 'add', 0, 0.06], ['nh3', 'add', 1, 1.2], ['hi', 'add', 0, 0.8], ['so3', 'add', 0, 0.2]],
    [['nh3', 'small'], ['n2o4', 'small'], ['so3', 'small']],
    [['nh3', 'hot', 480], ['n2o4', 'cold', 45], ['so3', 'hot', 820], ['pcl5', 'hot', 300]],
    [['co', 'rem', 2, 0.25], ['pcl5', 'rem', 2, 0.03], ['nh3', 'rem', 2, 0.5]],
    [['n2o4', 'big'], ['nh3', 'big'], ['pcl5', 'big']],
    [['nh3', 'cold', 350], ['n2o4', 'hot', 95], ['co', 'cold', 450]],
    [['hi', 'small'], ['co', 'small'], ['so3', 'cat']],
  ];
  const D = { n: 0, first: 0, done: false };
  function deal(n) {
    const c = G.shuffle(POOL[n])[0], [sys, what, a, b] = c, s = S[sys], r = E.reactor(sys); r.run(40);
    const t = r.t, n0 = r.n.slice();
    if (what === 'add') r.add(a, b); if (what === 'rem') r.add(a, -b);
    if (what === 'small') r.volume(0.5); if (what === 'big') r.volume(2);
    if (what === 'hot' || what === 'cold') r.temp(a); if (what === 'cat') r.catalyst(true);
    const n1 = r.n.slice(); r.run(26); r.marks = [];
    const x = r.n[0] - n1[0], way = Math.abs(x) < 0.01 * n0[0] ? 'none' : x < 0 ? 'right' : 'left';
    const name = what === 'add' || what === 'rem' ? s.sp[a][0] : '', other = s.sp[(a || 0) === 0 ? s.sp.length - 1 : 0][0];
    const wrong = { add: [['add', other], ['small'], ['hot']], rem: [['rem', other], ['big'], ['cold']], small: [['big'], ['add', s.sp[0][0]], ['hot']], big: [['small'], ['rem', s.sp[0][0]], ['cold']], hot: [['cold'], ['add', s.sp[0][0]], ['big']], cold: [['hot'], ['small'], ['rem', s.sp[0][0]]], cat: [['hot'], ['small'], ['add', s.sp[0][0]]] }[what];
    const opts = G.shuffle([[what, name], ...wrong]).map(([k, x2]) => [k + '|' + (x2 || ''), WHAT[k](x2)]);
    Object.assign(D, { n, r, t, what, name, way, opts, right: what + '|' + name, p1: null, p2: null, tries: 0, show: 0 });
  }
  deal(0);
  function hint(k) {
    const w = D.what, [g, gx] = k.split('|');
    if (w === 'cat') return 'Did anything change at all? One of these choices changes the rates but not the amounts.';
    if (w === 'hot' || w === 'cold') return g === 'hot' || g === 'cold' ? `No jump, so temperature is right. Now which way? The lines show a shift to the ${D.way}, and the forward reaction is ${heat(D.r.s)}.` : 'Look at the dashed line. Does anything jump straight up or down there?';
    if (w === 'small' || w === 'big') return g === 'small' || g === 'big' ? 'It is the volume. But did the concentrations jump up or down?' : 'How many of the lines jump at the dashed line: one, or all of them?';
    return g === 'add' || g === 'rem' ? `One line jumps, so something was ${w === 'add' ? 'added' : 'removed'}. Which line? It isn’t ${gx}.` : 'Only one line jumps. What does that tell you?';
  }
  const WHYS = {
    add: () => `Only the ${D.name} line jumps up, so ${D.name} was added.`, rem: () => `Only the ${D.name} line drops, so ${D.name} was removed.`,
    small: () => 'Every line jumps up by the same factor, so everything was packed into a smaller volume.', big: () => 'Every line drops by the same factor, so everything was spread through a bigger volume.',
    hot: () => `No jumps, so it was a temperature change. It shifted ${D.way}, the endothermic direction, so it was heated.`, cold: () => `No jumps, so it was a temperature change. It shifted ${D.way}, the exothermic direction, so it was cooled.`,
    cat: () => 'Nothing moved. A catalyst speeds up both directions by the same factor, so there is no shift.',
  };
  const WAYWHY = () => (D.way === 'none' ? (D.what === 'cat' ? 'Flat lines: no shift.' : 'The lines jump and then stay flat. Both sides have the same number of gas particles, so there is no shift.') : `After the change, the ${D.way === 'right' ? 'products curve up and the reactants curve down' : 'reactants curve up and the products curve down'}.`);
  const graph = {
    draw() {
      const dt = tick(); head(D.done ? 'well read' : D.r.s.name); D.show = Math.min(1, D.show + dt / 2.5);
      const r = D.r, end = D.t - 10 + 36 * D.show, hist = r.hist.filter(p => p.t >= D.t - 10 && p.t <= end);
      if (hist.length) V.plot({ x: 60, y: 70, w: 880, h: 540, pad: 100, title: 'concentration (mol/L)', hist, lines: r.s.sp.map(([n], i) => [n, V.COL[n], p => p.c[i], i % 2 && r.s.sp.length > 2 ? [11, 7] : undefined]), span: 36, t1: hist[hist.length - 1].t, marks: D.show > 0.28 ? [{ t: D.t, label: D.p1 === D.right ? WHAT[D.what](D.name) : 'something was done here' }] : [], fmt: v => E.sf(v, 2), fixed: D.t + 26 });
    },
    side() {
      if (D.done) return '<h2>Read the graph</h2>' + G.finished('you can read an equilibrium graph', `You named the change first time in ${D.first} of ${POOL.length}. Jumps tell you what was done. Curves tell you how it shifted.`) + row(btn('data-mode="qk"', 'Q or K?'));
      const s = D.r.s, ok = D.p1 === D.right, ok2 = D.p2 === D.way;
      let h = `<p class="small muted">Graph ${D.n + 1} of ${POOL.length}</p><h2>What was done?</h2><p><b>${s.name}</b><br>The forward reaction is <b>${heat(s)}</b>.</p>${chips('w', D.p1, D.opts, { stack: true, off: ok })}`;
      if (D.p1 && !ok) h += fb('bad', hint(D.p1));
      if (ok) {
        h += fb('good', WHYS[D.what]()) + `<h3>Which way did it shift?</h3>${chips('way', D.p2, [['left', 'left (reactants)'], ['none', 'no shift'], ['right', 'right (products)']], { off: ok2 })}`;
        if (D.p2 && !ok2) h += fb('bad', 'Ignore the jump itself. Look only at the curves after the dashed line: which substances are rising?');
        if (ok2) h += fb('good', WAYWHY()) + row(btn('data-nextg="1"', D.n < POOL.length - 1 ? 'Next graph' : 'Finish'));
      }
      return h;
    },
    click(d) {
      if (d.w) { D.p1 = d.w; D.tries++; if (d.w === D.right && D.tries === 1) D.first++; }
      if (d.way) D.p2 = d.way;
      if (d.nextg) { if (D.n < POOL.length - 1) deal(D.n + 1); else D.done = true; }
      if (d.again) { D.first = 0; D.done = false; deal(0); }
    },
  };

  // ---- 4. Q or K? -----------------------------------------------------------------------------------
  // [system, K, concentrations]. Each deal has mixtures that go forward, in reverse and nowhere.
  const MIX = {
    f: [['hi', 64, [0.20, 0.20, 0.40]], ['co', 4, [0.50, 0.40, 0.20, 0.20]], ['n2o4', 0.21, [0.50, 0.20]], ['pcl5', 0.09, [0.40, 0.10, 0.10]], ['so3', 180, [0.20, 0.10, 0.40]], ['nh3', 0.5, [0.50, 1.0, 0.20]]],
    r: [['hi', 49, [0.10, 0.10, 1.0]], ['co', 4, [0.10, 0.20, 0.40, 0.50]], ['n2o4', 0.21, [0.10, 0.30]], ['pcl5', 0.09, [0.10, 0.20, 0.20]], ['so3', 180, [0.10, 0.10, 0.60]], ['nh3', 0.5, [0.20, 1.0, 0.80]]],
    e: [['hi', 64, [0.05, 0.05, 0.40]], ['co', 4, [0.20, 0.20, 0.40, 0.40]], ['pcl5', 0.09, [0.10, 0.30, 0.03]], ['nh3', 0.5, [0.50, 1.0, 0.50]], ['co', 9, [0.10, 0.10, 0.30, 0.30]]],
  };
  const C = { n: 0, first: 0, done: false, list: [] };
  function dealQ() {
    const f = G.shuffle(MIX.f), r = G.shuffle(MIX.r), e = G.shuffle(MIX.e);
    C.list = [f[0], ...G.shuffle([['r', r[0]], ['f', f[1]], ['e', e[0]], ['r', r[1]]]).map(x => x[1])];
  }
  function loadQ(n) {
    const [sys, K, c] = C.list[n], s = S[sys], T = E.tempFor(s, K), q = E.Q(s, c);
    Object.assign(C, { n, s, K, c, q, val: '', msg: '', tries: 0, okQ: false, shown: false, dir: null, run: false, v: V.make(sys, { n: c, T }), way: Math.abs(q / K - 1) < 0.02 ? 'none' : q < K ? 'right' : 'left' });
  }
  dealQ(); loadQ(0);
  function qHint(v) {
    const s = C.s, near = x => Math.abs(v / x - 1) < 0.02;
    if (near(1 / C.q)) return 'That is upside down. Products go on top.';
    const flat = s.sp.reduce((p, [, k], i) => p * Math.pow(C.c[i], Math.sign(k)), 1), dbl = s.sp.reduce((p, [, k], i) => p * Math.pow(C.c[i] * Math.abs(k), Math.sign(k)), 1);
    if (near(flat)) return 'Check the powers. The number in front of each substance becomes a power.';
    if (near(dbl)) return 'The number in front becomes a power. You don’t multiply by it.';
    return 'Put each concentration into the expression, do the powers first, then divide top by bottom.';
  }
  const qk = {
    draw() {
      const dt = C.run ? tick() : (tick(), 0); head(C.s.name);
      if (C.run) V.step(C.v, dt);
      scene(C.v, G.started ? Math.max(dt, 0.0001) : 0, { qk: C.okQ || C.shown, quiet: !C.run, span: 24 });
    },
    side() {
      if (C.done) return '<h2>Q or K?</h2>' + G.finished('you can tell which way a mixture will go', `You worked out Q first time in ${C.first} of ${C.list.length}. Q below K: forward. Q above K: reverse.`) + `<p><a href="../ice-tables/">Next: find the concentrations it settles at, with the ICE Table Trainer.</a></p>`;
      const known = C.okQ || C.shown, right = C.dir === C.way;
      let h = `<p class="small muted">Mixture ${C.n + 1} of ${C.list.length}</p><h2>Is it at equilibrium?</h2><p><b>${C.s.name}</b> &nbsp; K = <b>${E.sf(C.K, 2)}</b> at this temperature.</p>
        <p>Right now: ${C.s.sp.map(([n], i) => `[${n}] = <b>${C.c[i].toFixed(2)}</b>`).join(', ')} mol/L.</p><h3>1. Work out Q = ${E.expr(C.s)}</h3>`;
      if (!known) h += `<div class="field"><input id="qv" inputmode="decimal" aria-label="Your value of Q" value="${C.val.replace(/"/g, '')}"> ${btn('data-qcheck="1"', 'Check')}</div>${C.msg ? fb('bad', C.msg) : ''}${C.tries > 1 ? row(btn('data-qshow="1"', 'Show me the working', true)) : ''}`;
      else {
        h += fb(C.okQ ? 'good' : 'info', `Q = ${E.expr(C.s, C.c.map(v => v.toFixed(2)))} = <b>${E.sf(C.q, 2)}</b>`) + `<h3>2. K is ${E.sf(C.K, 2)}. Which way will it go?</h3>${chips('dir', C.dir, [['left', 'in reverse'], ['none', 'it’s at equilibrium'], ['right', 'forward']], { off: right })}`;
        if (C.dir && !right) h += fb('bad', 'Q has to move towards K. To make Q bigger you need more product. To make it smaller you need less.');
        if (right) h += fb('good', { right: 'Q is smaller than K, so it goes forward, making more product until Q = K. Watch.', left: 'Q is bigger than K, so it goes in reverse, breaking down product until Q = K. Watch.', none: 'Q = K. The particles keep reacting both ways, but the amounts stay put. Watch.' }[C.way]) + row(btn('data-nextm="1"', C.n < C.list.length - 1 ? 'Next mixture' : 'Finish'));
      }
      return h;
    },
    input(el) { if (el.id === 'qv') C.val = el.value; },
    click(d) {
      if (d.qcheck) {
        const v = parseFloat(C.val); if (Number.isNaN(v)) { C.msg = 'Type a number first.'; return; }
        C.tries++; if (Math.abs(v / C.q - 1) <= 0.051) { C.okQ = true; if (C.tries === 1) C.first++; } else C.msg = qHint(v);
      }
      if (d.qshow) C.shown = true;
      if (d.dir) { C.dir = d.dir; if (d.dir === C.way) C.run = true; }
      if (d.nextm) { if (C.n < C.list.length - 1) loadQ(C.n + 1); else C.done = true; }
      if (d.again) { C.done = false; C.first = 0; dealQ(); loadQ(0); }
    },
  };
  G.start({ modes: { start, sandbox, predict, graph, qk } });
})();
