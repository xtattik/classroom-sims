// Calorimetry Lab: neutralisation, dissolving, and improving the calorimeter.
(function () {
  'use strict';
  const M = window.CalModel, S = window.Stage;
  const { text, line, box, dot, on } = S;

  function cup(setup, liquid) {
    const c = S.ctx, col = { metal: '#8d99a6', glass: 'rgba(200,230,255,.22)', foam: '#eef1f4' }[setup.cup];
    c.fillStyle = col; c.beginPath(); c.moveTo(90, 60); c.lineTo(250, 60); c.lineTo(232, 230); c.lineTo(108, 230); c.fill();
    box(114, 120, 112, 102, 8, liquid);
    if (setup.lid) box(82, 50, 176, 14, 5, '#c9d4de');
    line([[196, 20], [180, 195]], '#f4f4f4', 7); dot(180, 197, 8, '#e2553a');
    if (setup.stir) { const dx = S.started ? 14 * Math.sin(S.clock * 2) : 0; line([[140, 26], [140 + dx, 200]], '#aebccb', 4); line([[126 + dx, 200], [154 + dx, 200]], '#aebccb', 5); }
    if (on('labels')) text(M.CUPS[setup.cup].name + (setup.lid ? ', lid' : ', no lid'), 170, 255, 15, '#cfe3ef');
  }
  function graph(run) {
    const r = { x: 40, y: 285, w: 920, h: 338 };
    const data = run ? run.pts.filter(p => p[0] <= run.shown) : [];
    const all = run ? run.pts.map(p => p[1]) : [M.ROOM];
    let lo = Math.floor(Math.min(M.ROOM, ...all) - 1), hi = Math.ceil(Math.max(M.ROOM, ...all) + 2);
    if (hi - lo < 8) hi = lo + 8;
    const X = t => r.x + 56 + t / M.END * (r.w - 76), Y = T => r.y + r.h - 44 - (T - lo) / (hi - lo) * (r.h - 72);
    box(r.x, r.y, r.w, r.h, 12, '#f4efe2');
    for (let T = lo; T <= hi; T++) { line([[X(0), Y(T)], [X(M.END), Y(T)]], 'rgba(60,50,30,.1)', 1); if ((T - lo) % (hi - lo > 14 ? 2 : 1) === 0) text(String(T), X(0) - 8, Y(T), 12, '#40382a', 'right'); }
    for (let t = 0; t <= M.END; t += 60) text(String(t), X(t), r.y + r.h - 27, 12, '#40382a');
    text('time (s)', r.x + r.w / 2, r.y + r.h - 9, 13, '#40382a'); text('temperature (°C)', r.x + 12, r.y + 14, 13, '#40382a', 'left', 700);
    line([[X(M.ADD), Y(hi)], [X(M.ADD), Y(lo)]], '#7a6f55', 1.5, [5, 5]); text('mixed', X(M.ADD) + 26, Y(hi) + 8, 12, '#7a6f55');
    if (run && on('extrapolate') && run.shown >= M.END) {
      const e = M.extrapolate(run.pts);
      line([[X(M.ADD), Y(e.at(M.ADD))], [X(M.END), Y(e.at(M.END))]], '#1565c0', 2.5, [8, 5]);
      line([[X(0), Y(run.pts[0][1])], [X(M.ADD), Y(run.pts[0][1])]], '#1565c0', 2.5, [8, 5]);
      dot(X(M.ADD), Y(e.at(M.ADD)), 6, '#1565c0');
    }
    data.forEach(([t, T], i) => { dot(X(t), Y(T), 5, '#1f2a33'); if (on('numbers')) text(T.toFixed(1), X(t), Y(T) + (i % 2 ? 16 : -14), 11, '#1f2a33'); });
  }
  function advance(run, dt) {
    if (run && run.shown < M.END) { run.shown = Math.min(M.END, run.shown + dt * 90); if (run.shown >= M.END) S.render(); }
  }
  const field = (id, label, value, state) => `<div class="field"><label for="${id}" style="min-width:8.5em">${label}</label><input id="${id}" type="number" step="any" value="${value}" class="${state === undefined ? '' : state ? 'ok' : 'no'}"></div>`;

  // Marks the student's three steps: temperature change, heat, enthalpy.
  function working(st, mass, mol) {
    const e = M.extrapolate(st.run.pts);
    let h = `<p class="small">Turn on <b>Extrapolation line</b> to correct for heat exchanged while mixing. Mass of solution: <b>${mass.toFixed(1)} g</b>. Moles: <b>${mol.toFixed(3)}</b>${st === ne ? ' of water formed' : ' dissolved'}.</p>`;
    h += field('dT', 'ΔT (°C)', st.ans.dT, st.ok.dT) + field('q', 'q = mcΔT (kJ)', st.ans.q, st.ok.q) + field('dh', 'ΔH (kJ/mol)', st.ans.dh, st.ok.dh);
    h += '<div class="row"><button type="button" class="btn" data-check="1">Check my working</button></div>';
    if (st.msg) h += `<div class="fb ${st.ok.dh ? 'good' : 'bad'}">${st.msg}</div>`;
    return h;
  }
  function check(st, mass, mol, accepted) {
    ['dT', 'q', 'dh'].forEach(k => { st.ans[k] = document.getElementById(k).value; });
    const e = M.extrapolate(st.run.pts), dT = parseFloat(st.ans.dT), q = parseFloat(st.ans.q), dh = parseFloat(st.ans.dh);
    st.ok = { dT: Math.abs(dT - e.dT) <= 0.35 };
    st.ok.q = st.ok.dT && Math.abs(Math.abs(q) - Math.abs(M.q(mass, dT)) / 1000) <= Math.abs(M.q(mass, dT)) / 1000 * 0.03;
    const want = st.ok.q ? M.dH(M.q(mass, dT), mol) : NaN;
    st.ok.dh = st.ok.q && Math.abs(dh - want) <= Math.abs(want) * 0.03;
    st.msg = !st.ok.dT ? 'ΔT: extend the line after mixing back to the moment of mixing, then subtract the starting temperature (negative if it cooled).'
      : !st.ok.q ? 'q = m × 4.18 × ΔT gives joules. Divide by 1000 for kJ.'
      : !st.ok.dh ? (Math.abs(Math.abs(dh) - Math.abs(want)) <= Math.abs(want) * 0.03 ? 'Check the sign. If the solution warmed, the reaction lost that energy.' : 'ΔH = −q ÷ moles.')
      : `Yes: ΔH = ${want.toFixed(1)} kJ/mol (${want < 0 ? 'exothermic' : 'endothermic'}). The accepted value is ${accepted} kJ/mol, so your error is ${M.percentError(want, accepted).toFixed(1)}%.`;
  }
  const fresh = () => ({ run: null, ans: { dT: '', q: '', dh: '' }, ok: {}, msg: '' });
  const goodSetup = { cup: 'foam', lid: true, stir: true };

  // ---- 1. neutralisation ------------------------------------------------------------------
  const ne = Object.assign(fresh(), { acid: 'HCl', vol: 50 });
  const neMol = () => M.neutralMoles(ne.vol, 1.0);
  const neutral = {
    draw(dt) {
      advance(ne.run, dt);
      cup(goodSetup, 'rgba(120,180,255,.55)');
      text(`${ne.vol} mL of 1.0 mol/L acid`, 330, 80, 20, '#fff', 'left', 750);
      text(`+ ${ne.vol} mL of 1.0 mol/L NaOH`, 330, 112, 20, '#fff', 'left', 750);
      if (ne.run && on('labels')) text(`thermometer: ${ne.run.pts.filter(p => p[0] <= ne.run.shown).pop()[1].toFixed(1)} °C`, 330, 170, 22, '#ffd166', 'left', 750);
      graph(ne.run);
    },
    side() {
      return `<h2>Enthalpy of neutralisation</h2><div class="chips">${Object.entries(M.ACIDS).map(([k, v]) => `<button type="button" class="chip" data-acid="${k}" aria-pressed="${k === ne.acid}">${v.name}</button>`).join('')}</div>
        <div class="seg">${[25, 50, 100].map(v => `<button type="button" data-vol="${v}" aria-pressed="${v === ne.vol}">${v} mL each</button>`).join('')}</div>
        <p class="small">Predict: if you double both volumes, what happens to the temperature rise, and to ΔH?</p>
        <div class="row"><button type="button" class="btn" data-run="1">Record the experiment</button></div>
        ${ne.run && ne.run.shown >= M.END ? working(ne, ne.vol * 2, neMol()) : ''}`;
    },
    click(d) {
      if (d.acid) Object.assign(ne, fresh(), { acid: d.acid });
      if (d.vol) Object.assign(ne, fresh(), { vol: +d.vol });
      if (d.run) Object.assign(ne, fresh(), { run: { shown: 0, pts: M.curve(-M.ACIDS[ne.acid].dH * 1000 * neMol(), ne.vol * 2, goodSetup) } });
      if (d.check) check(ne, ne.vol * 2, neMol(), M.ACIDS[ne.acid].dH);
    },
  };

  // ---- 2. dissolving ----------------------------------------------------------------------
  const di = Object.assign(fresh(), { solid: 'NH4NO3', guess: null });
  const sol = () => M.SOLIDS[di.solid];
  const diMass = () => 100 + sol().grams, diMol = () => sol().grams / sol().M;
  const dissolve = {
    draw(dt) {
      advance(di.run, dt);
      cup(goodSetup, 'rgba(160,200,230,.5)');
      text(`${sol().grams.toFixed(1)} g of ${sol().name.toLowerCase()}`, 330, 80, 20, '#fff', 'left', 750);
      text(`into 100.0 g of water (M = ${sol().M} g/mol)`, 330, 112, 18, '#cfe3ef', 'left');
      const left = di.run ? Math.max(0, 1 - Math.max(0, di.run.shown - M.ADD) / 30) : 1;
      for (let i = 0; i < 14 * left; i++) dot(130 + (i * 37) % 80, 212 - (i % 3) * 6, 4, '#fff');
      if (di.run && on('labels')) text(`thermometer: ${di.run.pts.filter(p => p[0] <= di.run.shown).pop()[1].toFixed(1)} °C`, 330, 170, 22, '#ffd166', 'left', 750);
      graph(di.run);
    },
    side() {
      return `<h2>Enthalpy of dissolution</h2><div class="chips">${Object.entries(M.SOLIDS).map(([k, v]) => `<button type="button" class="chip" data-solid="${k}" aria-pressed="${k === di.solid}">${v.name}</button>`).join('')}</div>
        <p class="small">Dissolving first pulls the ions apart (takes energy), then water surrounds them (releases energy). Whichever is bigger decides the temperature change.</p>
        <h3>Predict: will the water warm or cool?</h3><div class="seg">${[['warm', 'Warm'], ['cool', 'Cool']].map(([k, t]) => `<button type="button" data-guess="${k}" aria-pressed="${di.guess === k}">${t}</button>`).join('')}</div>
        <div class="row"><button type="button" class="btn" data-run="1" ${di.guess ? '' : 'disabled'}>Record the experiment</button></div>
        ${di.run && di.run.shown >= M.END ? `<div class="fb info">It ${sol().dH < 0 ? 'warmed' : 'cooled'}: your prediction was ${(di.guess === 'warm') === (sol().dH < 0) ? 'right' : 'the other way'}.</div>` + working(di, diMass(), diMol()) : ''}`;
    },
    click(d) {
      if (d.solid) Object.assign(di, fresh(), { solid: d.solid, guess: null });
      if (d.guess) Object.assign(di, fresh(), { guess: d.guess });
      if (d.run) Object.assign(di, fresh(), { run: { shown: 0, pts: M.curve(-sol().dH * 1000 * diMol(), diMass(), goodSetup) } });
      if (d.check) check(di, diMass(), diMol(), sol().dH);
    },
  };

  // ---- 3. better calorimeter --------------------------------------------------------------
  const im = { setup: { cup: 'metal', lid: false, stir: false }, run: null, trials: [], counted: true };
  const improve = {
    draw(dt) {
      advance(im.run, dt);
      cup(im.setup, 'rgba(120,180,255,.55)');
      text('50 mL HCl + 50 mL NaOH, both 1.0 mol/L', 330, 80, 20, '#fff', 'left', 750);
      if (im.run && im.run.shown >= M.END && !im.counted) {
        im.counted = true;
        const top = Math.max(...im.run.pts.map(p => p[1])) - im.run.pts[0][1];
        im.trials.push({ s: Object.assign({}, im.run.s), dH: M.dH(M.q(100, top), 0.05) });
        S.render();
      }
      graph(im.run);
    },
    side() {
      const s = im.setup, best = im.trials.some(t => M.percentError(t.dH, -57.1) < 7);
      return `<h2>Build a better calorimeter</h2><p class="small">The accepted ΔH is −57.1 kJ/mol. Change the equipment and see how close you can get using the <b>highest reading</b> only. Change one thing at a time.</p>
        <div class="chips">${Object.entries(M.CUPS).map(([k, v]) => `<button type="button" class="chip" data-cup="${k}" aria-pressed="${s.cup === k}">${v.name}</button>`).join('')}</div>
        <div class="chips"><button type="button" class="chip" data-lid="1" aria-pressed="${s.lid}">Lid</button><button type="button" class="chip" data-stir="1" aria-pressed="${s.stir}">Stirrer</button></div>
        <div class="row"><button type="button" class="btn" data-run="1">Run a trial</button><button type="button" class="btn ghost" data-reset="1">Clear results</button></div>
        ${im.trials.length ? `<table class="t"><tr><th>Setup</th><th>ΔH (kJ/mol)</th><th>Error</th></tr>${im.trials.map(t => `<tr><td>${M.CUPS[t.s.cup].name}${t.s.lid ? ', lid' : ''}${t.s.stir ? ', stirred' : ''}</td><td>${t.dH.toFixed(1)}</td><td>${M.percentError(t.dH, -57.1).toFixed(0)}%</td></tr>`).join('')}</table>` : ''}
        ${best ? '<div class="fb good">Under 7% error. Why is the answer still a little low? Think about where energy goes besides the water, then try the extrapolation line.</div>' : ''}`;
    },
    click(d) {
      if (d.cup) im.setup.cup = d.cup;
      if (d.lid) im.setup.lid = !im.setup.lid;
      if (d.stir) im.setup.stir = !im.setup.stir;
      if (d.run) { im.counted = false; im.run = { shown: 0, s: Object.assign({}, im.setup), pts: M.curve(57.1 * 1000 * 0.05, 100, im.setup) }; }
      if (d.reset) Object.assign(im, { trials: [], run: null });
    },
  };

  const L = window.CalLessons, H = window.Lesson.withHelp;
  S.start({ modes: { start: window.Lesson.tab(L.intro, ['Try neutralisation', 'data-mode="neutral"']), neutral: H(neutral, L.neutral), dissolve: H(dissolve, L.dissolve), improve: H(improve, L.improve) } });
})();
