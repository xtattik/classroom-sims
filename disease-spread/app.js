// Disease Spread: the page. Start here, explore outbreaks, and the herd immunity investigation.
(function () {
  'use strict';
  const M = window.DiseaseModel, G = window.Stage, L = window.DiseaseLessons, COL = L.COL;
  const { text, line, box, dot } = G;
  const pct = x => Math.round(x * 100);
  const NAMES = { S: 'can catch it', I: 'sick', R: 'recovered', V: 'vaccinated', D: 'died' };

  // ---- shared drawing ---------------------------------------------------------------------
  function town(sim, x, y, w, h) {
    const k = w / M.W;
    box(x, y, w, h, 12, '#0f1f30');
    sim.agents.forEach(a => {
      const r = a.state === 'I' ? 5.2 : 4.2;
      dot(x + a.x * k, y + a.y * h / M.H, r, COL[a.state]);
      if (a.state === 'I') { const c = G.ctx; c.beginPath(); c.arc(x + a.x * k, y + a.y * h / M.H, 9, 0, 7); c.strokeStyle = 'rgba(255,107,107,.45)'; c.lineWidth = 2; c.stroke(); }
    });
  }
  function meter(sim, y, need) {
    const c = M.counts(sim), immune = (c.R + c.V) / Math.max(1, sim.agents.length - c.D);
    const x = 190, w = 640;
    text('Immune now', x - 12, y + 9, 15, '#cfe3ef', 'right', 700);
    box(x, y, w, 18, 9, '#24384c');
    if (immune > 0.005) box(x, y, w * immune, 18, 9, immune >= need ? '#6fdc8c' : '#6fa8ff');
    line([[x + w * need, y - 6], [x + w * need, y + 24]], '#ffd166', 4);
    text(`${pct(immune)}%`, x + w + 12, y + 9, 16, '#eef6fb', 'left', 800);
    text(`herd immunity ${pct(need)}%`, x + w * need, y - 14, 13, '#ffd166', 'center', 750);
  }

  // ---- explore ----------------------------------------------------------------------------
  const ex = { key: 'covid', s: Object.assign({}, M.DEFAULTS), sim: null, history: [], carry: 0, paused: false, speed: 1 };
  const exNeed = () => M.herdThreshold(ex.key ? M.PRESETS[ex.key].r0 : 3);
  function newOutbreak() { ex.sim = M.create(ex.s); ex.history = []; ex.carry = 0; ex.paused = false; }
  function usePreset(key) {
    const p = M.PRESETS[key]; ex.key = key;
    ['infectRisk', 'recovTime', 'lethality', 'reinfection'].forEach(k => { ex.s[k] = p[k]; });
    newOutbreak();
  }
  function exDraw(dt) {
    const sim = ex.sim;
    if (!ex.paused && !sim.over && G.started) {
      ex.carry += dt * M.TICKS_PER_DAY * ex.speed;
      let fresh = false;
      for (; ex.carry >= 1 && !sim.over; ex.carry--) {
        M.step(sim);
        if (sim.tick % 15 === 0 || sim.over) ex.history.push(M.counts(sim));
        if (sim.tick % 30 === 0 || sim.over) fresh = true;
      }
      if (fresh) live();
    }
    const graph = G.on('graph');
    town(sim, 20, 56, 960, graph ? 420 : 564);
    if (ex.key) meter(sim, 24, exNeed());
    if (graph) chart(sim);
  }
  function chart(sim) {
    const x = 60, y = 490, w = 920, h = 128, n = sim.agents.length;
    box(20, y - 8, 960, 150, 10, '#0f1f30');
    const span = Math.max(80, ex.history.length - 1);
    const X = i => x + i / span * w, Y = v => y + h - v / n * h;
    text('people', 40, y + 4, 12, '#9fb4c6'); text(String(n), x - 8, y + 18, 12, '#9fb4c6', 'right'); text('0', x - 8, y + h, 12, '#9fb4c6', 'right'); text('time →', x + w - 30, y + h + 6, 12, '#9fb4c6');
    ['S', 'R', 'V', 'D', 'I'].forEach(k => { if (ex.history.length > 1) line(ex.history.map((c, i) => [X(i), Y(c[k])]), COL[k], k === 'I' ? 3.5 : 2); });
    if (ex.s.capacity < n) { line([[x, Y(ex.s.capacity)], [x + w, Y(ex.s.capacity)]], '#ff6b6b', 1.5, [6, 6]); text('hospital beds', x + w - 6, Y(ex.s.capacity) - 10, 12, '#ff9a9a', 'right'); }
  }
  function statusHtml() {
    const sim = ex.sim, c = M.counts(sim), day = Math.floor(sim.tick / M.TICKS_PER_DAY);
    let end = '';
    if (sim.over) {
      const share = pct(M.caughtShare(sim));
      end = `<div class="fb info"><b>${c.I ? `Stopped at day ${day}: the disease is still going round.` : `Outbreak over on day ${day}.`}</b> ${share}% of the people not protected by a vaccine caught it, and ${c.D} died. Change one thing, then press “New outbreak”.</div>`;
    }
    const first = sim.early.length ? `The first ${sim.early.length === 1 ? 'case' : sim.early.length + ' cases'} infected ${(sim.early.reduce((a, b) => a + b, 0) / sim.early.length).toFixed(1)} others each, on average.` : 'The first cases are still sick.';
    return `<p class="small">Day <b>${day}</b> · sick now <b>${c.I}</b> · caught it so far <b>${sim.ever}</b> · died <b>${c.D}</b></p><p class="small muted">${first}</p>${end}`;
  }
  const live = () => { const el = document.getElementById('status'); if (el) el.innerHTML = statusHtml(); };

  const vacLabel = () => `${ex.s.vaccinated}% vaccinated before the outbreak`;
  function slider(k, label, min, max, step, show) {
    return `<div class="field"><label for="f-${k}">${label} (<span id="o-${k}">${show(ex.s[k])}</span>)</label><input id="f-${k}" data-k="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${ex.s[k]}"></div>`;
  }
  const SHOW = { population: v => v, infectRisk: v => v + '%', recovTime: v => v + ' days', lethality: v => v + '%', reinfection: v => (+v ? v + ' days' : 'forever'), capacity: v => v, effectiveness: v => v + ' in 100', starters: v => v };
  function realTable() {
    if (!ex.key) return '<p class="small muted">Pick a disease above to compare with the real one.</p>';
    const p = M.PRESETS[ex.key];
    return `<h3>Real-world numbers: ${p.name}</h3><table class="t"><tr><th></th><th>Real world</th><th>This model</th></tr>${p.real.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>`;
  }
  function exSide() {
    const need = exNeed(), cover = ex.key ? M.coverageNeeded(M.PRESETS[ex.key].r0, ex.s.effectiveness) : 0;
    return `<h2>Explore outbreaks</h2>
      <p class="small"><b>Try this:</b> run a disease with nobody vaccinated. Then change <b>one</b> thing and run it again. What changed on the graph?</p>
      <h3>1. Pick a disease</h3>
      <div class="chips">${Object.entries(M.PRESETS).map(([k, p]) => `<button type="button" class="chip" data-preset="${k}" aria-pressed="${k === ex.key}">${p.label}</button>`).join('')}</div>
      <h3>2. Vaccinate the town</h3>
      <div class="vac"><input id="f-vaccinated" data-k="vaccinated" type="range" min="0" max="100" step="1" value="${ex.s.vaccinated}" aria-label="Percentage vaccinated before the outbreak">
        ${ex.key && cover <= 1 ? `<span class="mark" style="--at:${cover}" title="Coverage needed for herd immunity"></span>` : ''}</div>
      <p class="small"><b id="o-vaccinated">${vacLabel()}</b>${ex.key ? `<br><span class="mark-key"></span> ${cover <= 1 ? `Herd immunity needs about ${pct(cover)}%` : 'This vaccine is too weak to reach herd immunity on its own'} (threshold ${pct(need)}% immune).` : ''}</p>
      <h3>3. Run it</h3>
      <div class="row"><button type="button" class="btn" data-new="1">New outbreak</button><button type="button" class="btn ghost" data-pause="1">${ex.paused ? 'Resume' : 'Pause'}</button>
        <div class="seg">${[1, 4].map(v => `<button type="button" data-speed="${v}" aria-pressed="${ex.speed === v}">${v === 1 ? 'Normal' : 'Fast'}</button>`).join('')}</div></div>
      <div id="status" aria-live="polite">${statusHtml()}</div>
      <h3>Act during the outbreak</h3>
      <div class="chips"><button type="button" class="chip" data-mask="1" aria-pressed="${ex.s.mask}">Masks (halve the catch chance)</button>
        <button type="button" class="chip" data-dist="1" aria-pressed="${ex.s.distancing}">Distancing (most stay still)</button>
        <button type="button" class="chip" data-drive="1">Vaccination drive (+10% of the town)</button></div>
      <div data-layer="more"><h3>More settings</h3>
        ${slider('population', 'Population', 50, 1000, 10, SHOW.population)}
        ${slider('infectRisk', 'Catch chance per close contact', 0.5, 100, 0.5, SHOW.infectRisk)}
        ${slider('recovTime', 'Infectious time', 1, 20, 0.5, SHOW.recovTime)}
        ${slider('lethality', 'Death rate', 0, 90, 0.1, SHOW.lethality)}
        ${slider('reinfection', 'Immunity after illness lasts', 0, 60, 1, SHOW.reinfection)}
        ${slider('effectiveness', 'Vaccine protects', 30, 100, 1, SHOW.effectiveness)}
        ${slider('capacity', 'Hospital beds', 10, 500, 1, SHOW.capacity)}
        ${slider('starters', 'Sick people at the start', 1, 10, 1, SHOW.starters)}
        <p class="small muted">With more sick people than hospital beds, the death rate doubles.</p></div>
      <div data-layer="real">${realTable()}</div>`;
  }
  const RESTARTS = ['population', 'vaccinated', 'effectiveness', 'starters'];
  const explore = {
    draw: exDraw,
    side() { setTimeout(() => window.Layers.refresh(), 0); return exSide(); },
    click(d) {
      if (d.preset) usePreset(d.preset);
      else if (d.new) newOutbreak();
      else if (d.pause) ex.paused = !ex.paused;
      else if (d.speed) ex.speed = +d.speed;
      else if (d.mask) { ex.s.mask = !ex.s.mask; ex.sim.p.mask = ex.s.mask; }
      else if (d.dist) { ex.s.distancing = !ex.s.distancing; M.setDistancing(ex.sim, ex.s.distancing); }
      else if (d.drive) M.vaccinate(ex.sim, Math.round(ex.sim.agents.length * 0.1));
    },
    input(el) {
      const k = el.dataset.k; if (!k) return;
      ex.s[k] = +el.value;
      document.getElementById('o-' + k).textContent = k === 'vaccinated' ? vacLabel() : SHOW[k](el.value);
      if (RESTARTS.includes(k)) newOutbreak(); else ex.sim.p[k] = +el.value;
      // changing the disease itself means it is no longer the named one
      if (['infectRisk', 'recovTime', 'lethality', 'reinfection'].includes(k)) ex.key = null;
    },
  };

  // ---- herd immunity investigation ---------------------------------------------------------
  const DISEASES = ['covid', 'measles', 'ebola'];
  const hd = { key: 'covid', solved: {}, tries: 0, msg: '', cover: 0, runs: { covid: [], measles: [], ebola: [] }, sim: null, running: false, conclude: null, done: false };
  const hdP = () => M.PRESETS[hd.key], hdNeed = () => M.herdThreshold(hdP().r0);
  const town0 = cover => { const p = hdP(); return M.create({ infectRisk: p.infectRisk, recovTime: p.recovTime, lethality: p.lethality, reinfection: 0, vaccinated: cover }); };
  const enough = () => { const r = hd.runs[hd.key], n = hdNeed() * 100; return r.filter(q => q.cover <= n - 10).length >= 2 && r.filter(q => q.cover >= n + 5).length >= 2; };
  function hdDraw(dt) {
    if (!hd.sim) hd.sim = town0(hd.cover);
    if (hd.running && G.started) {
      for (let i = 0; i < Math.round(dt * M.TICKS_PER_DAY * 6) && !hd.sim.over; i++) M.step(hd.sim);
      if (hd.sim.over) { hd.running = false; hd.runs[hd.key].push({ cover: hd.cover, caught: pct(M.caughtShare(hd.sim)) }); G.render(); }
    }
    town(hd.sim, 20, 56, 640, 280);
    if (hd.solved[hd.key]) meter(hd.sim, 24, hdNeed());
    text(hd.running ? `Day ${Math.floor(hd.sim.tick / M.TICKS_PER_DAY)}` : hd.sim.over ? 'Outbreak over' : 'Ready', 830, 90, 24, '#fff', 'center', 800);
    const c = M.counts(hd.sim);
    ['S', 'I', 'R', 'V', 'D'].forEach((k, i) => { const y = 140 + i * 38; dot(720, y, 8, COL[k]); text(`${NAMES[k]}: ${c[k]}`, 740, y, 17, '#eef6fb', 'left'); });
    // results graph
    const x = 90, y = 390, w = 870, h = 190, X = v => x + v / 100 * w, Y = v => y + h - v / 100 * h;
    box(20, 356, 960, 270, 12, '#0f1f30');
    text(`${hdP().label}: your results`, 40, 374, 16, '#fff', 'left', 750);
    line([[x, y], [x, y + h], [x + w, y + h]], '#9fb4c6', 2);
    [0, 25, 50, 75, 100].forEach(v => { text(v + '%', X(v), y + h + 14, 13, '#9fb4c6'); text(v + '%', x - 8, Y(v), 13, '#9fb4c6', 'right'); });
    text('vaccinated before the outbreak', x + w / 2, y + h + 32, 14, '#cfe3ef');
    text('% of unvaccinated who caught it', x + 8, y - 4, 13, '#cfe3ef', 'left');
    if (hd.solved[hd.key]) { const nx = X(hdNeed() * 100); line([[nx, y - 8], [nx, y + h]], '#ffd166', 3, [8, 7]); text('herd immunity threshold', nx - 8, y + 16, 13, '#ffd166', 'right', 750); }
    hd.runs[hd.key].forEach(q => dot(X(q.cover), Y(q.caught), 7, '#ff6b6b'));
  }
  function hdSide() {
    const p = hdP(), runs = hd.runs[hd.key], solved = hd.solved[hd.key];
    let h = `<h2>Herd immunity: find the line</h2>
      <div class="chips">${DISEASES.map(k => `<button type="button" class="chip" data-disease="${k}" aria-pressed="${k === hd.key}">${M.PRESETS[k].label}</button>`).join('')}</div>
      <h3>Step 1: calculate${solved ? ' ✓' : ''}</h3>
      <p class="small">${p.label} has R₀ of about <b>${p.r0}</b>${hd.key === 'measles' ? ' (the low end of the real 12 to 18)' : ''}. What share of people must be immune for herd immunity?</p>`;
    if (!solved) {
      h += `<div class="field"><input id="ans" inputmode="decimal" aria-label="Threshold percentage" placeholder="?"> %<button type="button" class="btn" data-check="1">Check</button></div>`;
      if (hd.msg) h += `<div class="fb bad">${hd.msg}</div>`;
      if (hd.tries >= 2) h += `<div class="row"><button type="button" class="btn ghost" data-reveal="1">Show the working</button></div>`;
      return h;
    }
    h += `<div class="fb good">1 − 1 ÷ ${p.r0} = <b>${pct(hdNeed())}%</b>. In this investigation the vaccine protects everyone who gets it.</div>
      <h3>Step 2: test it</h3>
      <p class="small">Predict first: will an outbreak take off? Then run it. Do at least two runs well below ${pct(hdNeed())}% and two above it.</p>
      <div class="field"><label for="cover">Vaccinate <span id="covo">${hd.cover}%</span></label><input id="cover" type="range" min="0" max="100" step="1" value="${hd.cover}" ${hd.running ? 'disabled' : ''}></div>
      <div class="row"><button type="button" class="btn" data-run="1" ${hd.running ? 'disabled' : ''}>${hd.running ? 'Running…' : 'Run this outbreak'}</button>
        <button type="button" class="btn ghost" data-wipe="1" ${runs.length && !hd.running ? '' : 'disabled'}>Clear results</button></div>`;
    if (runs.length) h += `<table class="t"><tr><th>Run</th><th>Vaccinated</th><th>Unvaccinated who caught it</th></tr>${runs.map((q, i) => `<tr><td>${i + 1}</td><td>${q.cover}%</td><td>${q.caught}%</td></tr>`).join('')}</table>`;
    if (enough()) {
      h += `<h3>Step 3: conclude</h3><p class="small">Above the threshold, what happened to most people who were <b>not</b> vaccinated?</p>
        <div class="chips">${['They caught it anyway', 'They mostly stayed healthy, because the germ couldn’t reach them', 'They became immune without catching it'].map((o, i) => `<button type="button" class="chip" data-conclude="${i}" aria-pressed="${hd.conclude === i}">${o}</button>`).join('')}</div>`;
      if (hd.conclude === 1) h += G.finished('you tested herd immunity', `For ${p.label}, outbreaks fizzle once about ${pct(hdNeed())}% are immune, which protects people who can’t be vaccinated. Try another disease: which needs the most people vaccinated, and why?`);
      else if (hd.conclude !== null) h += '<div class="fb bad">Look at your results on the right of the dashed line again.</div>';
    }
    return h;
  }
  const solve = () => { hd.solved[hd.key] = true; hd.msg = ''; };
  const herd = {
    draw: hdDraw,
    side: hdSide,
    click(d) {
      if (d.disease) { hd.key = d.disease; hd.tries = 0; hd.msg = ''; hd.cover = 0; hd.running = false; hd.sim = null; hd.conclude = null; }
      else if (d.check) {
        const v = parseFloat(document.getElementById('ans').value);
        if (Math.abs(v - hdNeed() * 100) <= 1) solve();
        else { hd.tries++; hd.msg = Number.isFinite(v) ? 'Not yet. Use 1 − 1 ÷ R₀, then multiply by 100.' : 'Type a number first.'; }
      }
      else if (d.reveal) solve();
      else if (d.run) { hd.sim = town0(hd.cover); hd.running = true; }
      else if (d.wipe) { hd.runs[hd.key] = []; hd.sim = null; hd.conclude = null; }
      else if (d.conclude !== undefined) hd.conclude = +d.conclude;
      else if (d.again) { hd.runs[hd.key] = []; hd.solved[hd.key] = false; hd.tries = 0; hd.cover = 0; hd.sim = null; hd.conclude = null; }
    },
    input(el) { if (el.id === 'cover') { hd.cover = +el.value; document.getElementById('covo').textContent = hd.cover + '%'; if (!hd.running) hd.sim = town0(hd.cover); } },
  };

  usePreset('covid');
  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Explore outbreaks', 'data-mode="explore"']),
    explore,
    herd: window.Lesson.withHelp(herd, L.herdHelp),
  } });
})();
