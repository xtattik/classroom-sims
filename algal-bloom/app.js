// Algal Bloom Lab: the page. Start here, explore a river, the farm challenge and the creek investigation.
(function () {
  'use strict';
  const M = window.BloomModel, G = window.Stage, L = window.BloomLessons;
  const { text, line, box, dot } = G;
  const DAYS_PER_SECOND = 5;
  const COL = { nutrient: '#ffd166', algae: '#6fdc8c', oxygen: '#6fa8ff', fish: '#ff9a9a' };
  const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };

  // ---- the river picture -------------------------------------------------------------------
  function fishShape(x, y, dir, colour, upside) {
    const c = G.ctx; c.save(); c.translate(x, y); c.scale(dir, upside ? -1 : 1);
    c.fillStyle = colour; c.beginPath(); c.ellipse(0, 0, 17, 8, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(-14, 0); c.lineTo(-28, -9); c.lineTo(-28, 9); c.fill();
    dot(9, -2, 2, '#10202e'); c.restore();
  }
  function scene(s, h) {
    const c = G.ctx, p = s.p, t = G.clock, H = h, top = H * 0.36, bed = H - 26, bankX = 330;
    box(0, 0, 1000, H, 0, '#13283d');
    // sky, sun or cloud and rain
    if (s.raining) {
      [[180, 50], [380, 36], [620, 58], [840, 42]].forEach(([x, y]) => [[0, 0, 30], [30, 6, 24], [-30, 8, 22]].forEach(([dx, dy, r]) => dot(x + dx, y + dy, r, '#5b7085')));
      for (let i = 0; i < 90; i++) { const x = rnd(i) * 1000, y = 80 + (rnd(i + 99) * (top - 90) + t * 120) % Math.max(20, top - 90); line([[x, y], [x - 3, y + 11]], 'rgba(160,200,255,.6)', 2); }
    } else { dot(900, 52, p.temp >= 26 ? 30 : 24, p.temp >= 26 ? '#ffb347' : '#ffd166'); }
    // paddock and crops
    c.fillStyle = '#6b4f34'; c.beginPath(); c.moveTo(0, top - 46); c.lineTo(bankX - 40, top - 16); c.lineTo(bankX - 10, top); c.lineTo(bankX + 40, bed); c.lineTo(bankX + 40, H); c.lineTo(0, H); c.fill();
    const tall = 8 + 30 * Math.min(1, (40 + s.cropN) / 125);
    for (let x = 18; x < (p.buffer === 'none' ? 280 : p.buffer === 'strip' ? 230 : 180); x += 22) {
      const y = top - 46 + x * 30 / 290;
      line([[x, y], [x, y - tall]], '#8fbf5a', 3); line([[x, y - tall * 0.5], [x - 8, y - tall * 0.8]], '#8fbf5a', 2); line([[x, y - tall * 0.6], [x + 8, y - tall * 0.9]], '#8fbf5a', 2);
    }
    for (let i = 0; i < Math.min(60, s.soil); i += 1) { const x = 14 + rnd(i + 3) * 160; dot(x, top - 42 + x * 30 / 290 + rnd(i + 7) * 10, 2.4, '#fff3c4'); }
    if (p.buffer === 'strip') for (let i = 0; i < 4; i++) { const x = 244 + i * 17, y = top - 22 + i * 2; line([[x, y], [x, y - 24]], '#7a5a3a', 4); dot(x, y - 32, 14, '#2f8f57'); }
    if (p.buffer === 'wetland') { box(188, top - 24, 100, 16, 8, '#2f6f8f'); for (let i = 0; i < 16; i++) { const x = 192 + i * 6, y = top - 14; line([[x, y], [x + 2, y - 18 - rnd(i) * 14]], '#b5d46a', 2); } }
    // water: clear blue to murky green as algae build up
    const a = s.algae / 100, mix = (u, v) => Math.round(u + (v - u) * Math.min(1, a * 1.3));
    c.fillStyle = `rgb(${mix(37, 62)},${mix(106, 105)},${mix(150, 48)})`;
    c.beginPath(); c.moveTo(bankX - 10, top); c.lineTo(1000, top); c.lineTo(1000, bed); c.lineTo(bankX + 40, bed); c.fill();
    box(bankX + 20, bed, 1000 - bankX, H - bed, 0, '#4a3b2a');
    // runoff carrying fertiliser
    if (s.raining && s.washed > 1) for (let i = 0; i < 18; i++) { const u = (rnd(i) + t * 0.35) % 1; dot(150 + u * 250, top - 36 + u * 62, 3.5, '#fff3c4'); }
    // water plants
    for (let i = 0; i < 18; i++) {
      const x = bankX + 70 + i * 34 + rnd(i) * 14, alive = i < s.plants / 100 * 21, ht = (alive ? 38 : 14) + rnd(i + 5) * 24, sway = alive ? Math.sin(t * 0.8 + i) * 5 : 8;
      line([[x, bed], [x + sway / 2, bed - ht / 2], [x + sway, bed - ht]], alive ? '#4fbf6a' : '#8a7a52', 4);
    }
    // decaying matter and bacteria
    for (let i = 0; i < Math.min(90, s.dead * 1.2); i++) dot(bankX + 60 + rnd(i + 11) * 600, bed - 3 - rnd(i + 31) * 14, 3, i % 3 ? '#6d6a3a' : '#b9a26a');
    // algae on top
    for (let i = 0; i < s.algae * 2.6; i++) dot(bankX + rnd(i + 41) * 680, top + 3 + rnd(i + 43) * (6 + a * 26), 3 + rnd(i) * 3, i % 2 ? '#6fbf3a' : '#4f9a2c');
    line([[bankX - 10, top], [1000, top]], 'rgba(220,240,255,.45)', 2);
    // fish: living ones swim, dead ones float
    const water = bed - top;
    for (let i = 0; i < 10; i++) {
      const alive = i < Math.round(s.fish / 10), base = bankX + 90 + rnd(i + 61) * 500;
      if (alive) {
        const gasping = s.oxygen < 5, ph = t * (0.25 + rnd(i) * 0.2) + i, x = base + Math.sin(ph) * 90;
        const y = gasping ? top + 30 + rnd(i) * 10 : top + water * (0.3 + rnd(i + 71) * 0.45) + Math.sin(ph * 2) * 4;
        fishShape(x, y, Math.cos(ph) > 0 ? 1 : -1, '#ffb36b');
      } else fishShape(base + 40, top + 9, rnd(i) > 0.5 ? 1 : -1, '#b9c2c9', true);
    }
    if (G.on('labels')) {
      text('paddock', 90, top + 14, 15, '#fff', 'center', 700);
      if (p.buffer !== 'none') text(p.buffer === 'strip' ? 'buffer strip' : 'wetland', 252, top + 14, 14, '#dfffe0', 'center', 700);
      if (s.algae > 30) text('algal bloom', 930, top - 14, 15, '#c9f59a', 'center', 750);
      text('water plants', 930, bed - 72, 14, '#d7f5de', 'center', 700);
      if (s.dead > 25) text('decomposers at work', 520, bed + 13, 14, '#ffe9b0', 'center', 700);
    }
    box(12, 10, 150, 30, 8, 'rgba(8,18,30,.75)'); text(`Day ${s.day} of ${M.DAYS}`, 87, 25, 16, '#fff', 'center', 750);
    if (G.on('numbers')) [['nitrate', s.nutrient.toFixed(1) + ' mg/L', COL.nutrient], ['oxygen', s.oxygen.toFixed(1) + ' mg/L', COL.oxygen], ['algae', Math.round(s.algae) + '%', COL.algae], ['fish alive', Math.round(s.fish) + '%', COL.fish]].forEach(([n, v, col], i) => {
      const x = 180 + i * 150; box(x, 10, 142, 44, 8, 'rgba(8,18,30,.8)'); text(n, x + 71, 22, 13, col, 'center', 700); text(v, x + 71, 41, 16, '#fff', 'center', 800);
    });
  }
  // Graph of one run, with the previous run faint behind it.
  function chart(s, past, y0) {
    const x = 60, y = y0 + 34, w = 860, h = 640 - y - 30;
    box(12, y0 + 6, 976, 628 - y0, 10, '#0f1f30');
    const X = d => x + d / M.DAYS * w;
    const series = [['nutrient', 'nitrate (top = 6 mg/L)', 6], ['algae', 'algae (top = 100%)', 100], ['oxygen', 'oxygen (top = 10 mg/L)', 10]];
    series.forEach(([k, label, max], i) => { dot(60 + i * 250, y0 + 22, 6, COL[k]); text(label, 72 + i * 250, y0 + 22, 14, '#eef6fb', 'left'); });
    if (past) text('faint = last run', 920, y0 + 22, 13, '#9fb4c6', 'right');
    line([[x, y], [x, y + h], [x + w, y + h]], '#9fb4c6', 2);
    [0, 30, 60, 90, 120].forEach(d => text(d, X(d), y + h + 14, 12, '#9fb4c6'));
    text('days', x + w + 30, y + h + 14, 12, '#9fb4c6');
    line([[x, y + h / 2], [x + w, y + h / 2]], 'rgba(111,168,255,.45)', 1.5, [6, 6]); text('5 mg/L', x + w + 30, y + h / 2, 12, '#9fc3ff');
    series.forEach(([k, , max]) => {
      [[past, 0.3], [s.history, 1]].forEach(([hist, alpha]) => {
        if (!hist || hist.length < 2) return;
        G.ctx.globalAlpha = alpha; line(hist.map(q => [X(q.day), y + h - Math.min(1, q[k] / max) * h]), COL[k], 3); G.ctx.globalAlpha = 1;
      });
    });
  }

  // ---- a run that plays in real time -------------------------------------------------------
  function runner(params) {
    const r = { s: M.create(params), carry: 0, past: null, going: false };
    r.reset = p => { if (r.s.history.length > 5) r.past = r.s.history; r.s = M.create(p); r.carry = 0; r.going = false; };
    r.draw = (dt, onEnd) => {
      if (r.going && !r.s.over) {
        r.carry += dt * DAYS_PER_SECOND;
        let moved = false;
        for (; r.carry >= 1 && !r.s.over; r.carry--) { M.step(r.s); moved = true; }
        if (moved) { const el = document.getElementById('status'); if (el) el.innerHTML = status(r.s); }
        if (r.s.over) { r.going = false; if (onEnd) onEnd(); G.render(); }
      }
      const graph = G.on('graph');
      scene(r.s, graph ? 430 : 640);
      if (graph) chart(r.s, r.past, 430);
    };
    return r;
  }
  function story(s) {
    if (s.over) {
      if (s.fish > 90 && s.lowest > 5) return ['good', 'The river stayed healthy all season.'];
      if (s.peak > 45) return ['bad', `A bloom formed. Oxygen fell to ${s.lowest.toFixed(1)} mg/L and ${100 - Math.round(s.fish)}% of the fish died.`];
      return ['bad', `Oxygen fell to ${s.lowest.toFixed(1)} mg/L and ${100 - Math.round(s.fish)}% of the fish died.`];
    }
    if (!s.day) return ['info', 'Ready. Make your prediction, then run the season.'];
    if (s.oxygen < 5) return ['bad', 'Oxygen is low. Fish are gasping near the surface.'];
    if (s.dead > 25) return ['info', 'Bacteria are decomposing dead algae and plants, using oxygen.'];
    if (s.algae > 40) return ['info', 'A bloom is forming. Watch the plants underneath.'];
    if (s.raining) return ['info', 'Rain is washing water off the paddock into the river.'];
    return ['info', 'The season is running.'];
  }
  const status = s => { const [k, t] = story(s); return `<div class="fb ${k}">${t}</div>`; };
  const chips = (name, value, list) => `<div class="chips">${list.map(([v, label]) => `<button type="button" class="chip" data-${name}="${v}" aria-pressed="${String(v) === String(value)}">${label}</button>`).join('')}</div>`;
  const BUFFERS = [['none', 'Crops to the edge'], ['strip', 'Trees and grass strip'], ['wetland', 'Wetland']];

  // ---- explore -----------------------------------------------------------------------------
  const exP = Object.assign({}, M.DEFAULTS);
  const ex = runner(exP);
  const TESTS = [['fert', 'Fertiliser'], ['rain', 'Weather'], ['buffer', 'Edge of the paddock'], ['flow', 'River flow'], ['temp', 'Water temperature']];
  let exRuns = [], tested = new Set();
  // A test counts when two finished runs differ in that one thing only.
  function exLog() {
    const now = Object.assign({}, exP);
    exRuns.forEach(old => { const changed = TESTS.filter(([k]) => old[k] !== now[k]); if (changed.length === 1) tested.add(changed[0][0]); });
    exRuns.push(now);
  }
  function testsHtml() {
    let h = `<h3>Your tests: ${tested.size} of ${TESTS.length}</h3><div class="chips">${TESTS.map(([k, label]) => `<span class="chip${tested.has(k) ? ' sel' : ''}">${tested.has(k) ? '✓ ' : ''}${label}</span>`).join('')}</div>`;
    if (tested.size === TESTS.length) h += G.finished('you tested all five factors', 'Which one made the biggest difference to the fish? Next, try the <b>Farm challenge</b>.');
    else h += `<p class="small muted">${exRuns.length ? 'A test is ticked when two runs differ in that one thing only.' : 'Start by running the season as it is.'}</p>`;
    return h;
  }
  const explore = {
    draw: dt => ex.draw(dt, exLog),
    side() {
      return `<h2>Explore a river</h2>
        <p class="small"><b>Your job:</b> test all five factors. Run the season as it is, then change <b>one</b> thing, predict what will happen, and run it again. The graph keeps your last run.</p>
        <div class="field"><label for="fert">Fertiliser spread: <b id="fertOut">${exP.fert}</b> kg per hectare</label></div>
        <input id="fert" type="range" min="0" max="200" step="10" value="${exP.fert}">
        <h3>Weather</h3>${chips('rain', exP.rain, [['dry', 'Dry season'], ['showers', 'Showers'], ['storms', 'Big storms']])}
        <h3>Edge of the paddock</h3>${chips('buffer', exP.buffer, BUFFERS)}
        <h3>River</h3>${chips('flow', exP.flow, [['still', 'Still'], ['slow', 'Slow'], ['fast', 'Fast']])}
        <div class="field"><label for="temp">Water temperature: <b id="tempOut">${exP.temp}</b> °C</label></div>
        <input id="temp" type="range" min="14" max="32" step="1" value="${exP.temp}">
        <div class="row"><button type="button" class="btn" data-run="1" ${ex.going ? 'disabled' : ''}>${ex.going ? 'Running…' : ex.s.day ? 'Run again' : 'Run the season'}</button></div>
        <div id="status" aria-live="polite">${status(ex.s)}</div>${testsHtml()}`;
    },
    click(d) {
      const k = ['rain', 'buffer', 'flow'].find(n => d[n]);
      if (k) { exP[k] = d[k]; ex.reset(exP); }
      else if (d.run) { if (ex.s.day) ex.reset(exP); ex.going = true; }
      else if (d.again) { exRuns = []; tested = new Set(); Object.assign(exP, M.DEFAULTS); ex.reset(exP); ex.past = null; }
    },
    input(el) {
      if (el.id !== 'fert' && el.id !== 'temp') return;
      exP[el.id] = +el.value; document.getElementById(el.id + 'Out').textContent = el.value; ex.reset(exP);
      document.getElementById('status').innerHTML = status(ex.s);
    },
  };

  // ---- farm challenge ----------------------------------------------------------------------
  const fpStart = () => ({ fert: null, timing: null, buffer: null });
  let fp = fpStart(), tries = [];
  const farmParams = () => ({ fert: fp.fert === null ? 0 : fp.fert, timing: fp.timing || 'storm', buffer: fp.buffer || 'none', rain: 'storms', flow: 'slow', temp: 24 });
  const fm = runner(farmParams());
  const ready = () => fp.fert !== null && fp.timing && fp.buffer;
  const logged = () => tries.push(Object.assign({ kg: Math.round(fm.s.washed) }, fm.s.p, M.goal(fm.s)));
  const TIMING = { storm: 'Whenever it suits', dry: 'Check the forecast' };
  const farm = {
    draw: dt => fm.draw(dt, logged),
    side() {
      const last = tries[tries.length - 1];
      let h = `<h2>Farm challenge</h2>
        <p class="small">It is your farm. Storms are likely this season. Finish with a harvest of <b>at least 90%</b> and <b>at least 90%</b> of the fish alive.</p>
        <h3>1. How much fertiliser? (kg per hectare)</h3>${chips('fert', fp.fert, [[0, 'None'], [50, '50'], [100, '100'], [150, '150'], [200, '200']])}
        <h3>2. When do you spread it?</h3>${chips('timing', fp.timing, [['storm', 'Whenever it suits'], ['dry', 'Check the forecast, pick a dry spell']])}
        <h3>3. Edge of the paddock</h3>${chips('buffer', fp.buffer, BUFFERS)}
        <p class="small muted">A tree strip or wetland traps runoff, but takes a little land away from the crop.</p>
        <div class="row"><button type="button" class="btn" data-run="1" ${fm.going || !ready() ? 'disabled' : ''}>${fm.going ? 'Running…' : ready() ? 'Run the season' : 'Make all three choices'}</button></div>
        <div id="status" aria-live="polite">${fm.s.day ? status(fm.s) : ''}</div>`;
      if (last && fm.s.over) {
        if (last.ok) h += G.finished('you grew a good crop and kept the river alive', `Harvest ${last.crop}%, fish ${last.fish}%. Can you do it with <b>less fertiliser</b>? Which of your choices made the biggest difference?`);
        else h += `<div class="fb bad">${[last.crop < 90 ? `Harvest was only ${last.crop}%: the crop needs more nutrients to reach it.` : '', last.fish < 90 ? `Only ${last.fish}% of the fish survived: ${last.kg} kg per hectare washed into the river.` : ''].join(' ')} Change one thing and try again.</div>`;
      }
      if (tries.length) h += `<h3>Your seasons</h3><table class="t"><tr><th>Fertiliser</th><th>Spread</th><th>Edge</th><th>Harvest</th><th>Fish</th></tr>${tries.map(q => `<tr><td>${q.fert}</td><td>${TIMING[q.timing]}</td><td>${BUFFERS.find(b => b[0] === q.buffer)[1]}</td><td>${q.crop}%</td><td>${q.fish}%</td></tr>`).join('')}</table>`;
      return h;
    },
    click(d) {
      if (d.fert !== undefined) fp.fert = +d.fert; else if (d.timing) fp.timing = d.timing; else if (d.buffer) fp.buffer = d.buffer;
      else if (d.run) { if (ready()) { fm.reset(farmParams()); fm.going = true; } return; }
      else if (d.again) { fp = fpStart(); tries = []; fm.reset(farmParams()); fm.past = null; return; }
      fm.reset(farmParams());
    },
  };

  // ---- creek investigation -----------------------------------------------------------------
  const SITES = 'ABCDE';
  const cr = { c: 0, taken: [], pick: null, found: false, claim: null, msg: '' };
  const newCase = c => Object.assign(cr, { c, taken: [], pick: null, found: false, claim: null, msg: '' });
  const solved = new Set();
  const siteX = i => 110 + i * 195, siteY = i => 250 + Math.sin(i * 1.7) * 60;
  function creekDraw() {
    const c = G.ctx;
    box(0, 0, 1000, 640, 0, '#1d3528');
    const pts = [[0, siteY(0) - 10]].concat([0, 1, 2, 3, 4].map(i => [siteX(i), siteY(i)]), [[1000, siteY(4) + 20]]);
    line(pts, '#3d8fc4', 34); line(pts, '#57a8da', 10);
    text('water flows this way  →', 500, 60, 20, '#cfe3ef', 'center', 700);
    M.BESIDE.forEach((name, i) => {
      const x = (siteX(i) + siteX(i + 1)) / 2, y = (siteY(i) + siteY(i + 1)) / 2 + (i % 2 ? 90 : -90);
      const hi = cr.pick === i;
      box(x - 84, y - 28, 168, 56, 10, hi ? '#8a6d1f' : '#2c4a39');
      text(name, x, y - 8, 14, '#fff', 'center', 700); text(`stretch ${SITES[i]} to ${SITES[i + 1]}`, x, y + 13, 12, '#cfe3ef');
      line([[x, y + (i % 2 ? -28 : 28)], [x, y + (i % 2 ? -64 : 64)]], hi ? '#ffd166' : 'rgba(255,255,255,.3)', 3, [6, 6]);
    });
    [0, 1, 2, 3, 4].forEach(i => {
      const got = cr.taken.includes(i);
      dot(siteX(i), siteY(i), 24, got ? '#ffd166' : '#fff'); text(SITES[i], siteX(i), siteY(i), 22, '#10202e', 'center', 800);
    });
    text(cr.taken.length ? 'Your results' : 'Click a letter on the creek to take a water sample', 500, 440, 20, '#fff', 'center', 750);
    const rows = [['site', null], ['nitrate (mg/L)', 'nitrate'], ['oxygen (mg/L)', 'oxygen'], ['kinds of water insect', 'insects']];
    if (cr.taken.length) rows.forEach(([label, k], r) => {
      const y = 480 + r * 40;
      box(40, y - 18, 920, 36, 6, r ? '#142739' : '#24384c'); text(label, 60, y, 16, '#cfe3ef', 'left', 700);
      [0, 1, 2, 3, 4].forEach(i => { const x = 360 + i * 135; text(!k ? SITES[i] : cr.taken.includes(i) ? M.sample(cr.c, i)[k] : '-', x, y, 18, k ? '#fff' : '#ffd166', 'center', 800); });
    });
  }
  const creek = {
    draw: creekDraw,
    press(x, y) {
      const i = [0, 1, 2, 3, 4].find(k => Math.hypot(x - siteX(k), y - siteY(k)) < 34);
      if (i !== undefined && !cr.found && !cr.taken.includes(i)) { cr.taken.push(i); cr.msg = ''; }
    },
    side() {
      let h = `<h2>Creek investigation</h2>
        <div class="chips">${M.CASES.map((_, i) => `<button type="button" class="chip" data-creek="${i}" aria-pressed="${i === cr.c}">Creek ${i + 1}${solved.has(i) ? ' ✓' : ''}</button>`).join('')}</div>
        <p class="small">Fish are dying somewhere downstream. Nutrients are getting in between two of the sites. Each sample costs time, so take only what you need.</p>
        <p class="small muted">Creeks solved: <b>${solved.size}</b> of ${M.CASES.length}. Samples taken: <b>${cr.taken.length}</b></p>
        <div class="chips">${[0, 1, 2, 3, 4].map(i => `<button type="button" class="chip" data-site="${i}" aria-pressed="${cr.taken.includes(i)}">Sample ${SITES[i]}</button>`).join('')}</div>
        <h3>Where are the nutrients getting in?</h3>
        ${chips('stretch', cr.pick, M.BESIDE.map((n, i) => [i, `${SITES[i]} to ${SITES[i + 1]}`]))}
        <div class="row"><button type="button" class="btn" data-report="1" ${cr.pick === null || cr.found ? 'disabled' : ''}>Report it</button></div>`;
      if (cr.msg) h += `<div class="fb ${cr.found ? 'good' : 'bad'}">${cr.msg}</div>`;
      if (cr.found) {
        const claims = ['This proves fertiliser killed the fish', 'This supports the idea that pollution enters there, but it is one day of testing', 'The results tell us nothing'];
        h += `<h3>How strong is your evidence?</h3><div class="chips">${claims.map((o, i) => `<button type="button" class="chip" data-claim="${i}" aria-pressed="${cr.claim === i}">${o}</button>`).join('')}</div>`;
        if (cr.claim === 1) {
          const best = cr.taken.length <= 3 ? ' You did it with three samples or fewer.' : ' Next time, try starting in the middle: each sample can rule out half the creek.';
          const next = `Next steps a scientist would take: test on several days, especially after rain, and check what is leaving the ${M.BESIDE[M.CASES[cr.c].stretch].replace(/^an? /, '')}.${best}`;
          if (solved.size === M.CASES.length) h += G.finished('you solved all four creeks', `You have finished the investigation. ${next}`);
          else h += `<div class="fb good"><b>Creek ${cr.c + 1} solved.</b> ${next}</div><div class="row"><button type="button" class="btn" data-nextcreek="1">Next creek (${M.CASES.length - solved.size} to go)</button></div>`;
        } else if (cr.claim !== null) h += `<div class="fb bad">${cr.claim ? 'You found a clear jump in nitrate, so the results do tell you something.' : 'Careful: one day of testing cannot prove it. What else could differ on another day?'}</div>`;
      }
      return h;
    },
    click(d) {
      if (d.site !== undefined && !cr.found) { if (!cr.taken.includes(+d.site)) cr.taken.push(+d.site); cr.msg = ''; }
      else if (d.stretch !== undefined && !cr.found) { cr.pick = +d.stretch; cr.msg = ''; }
      else if (d.report) {
        if (!M.bracketed(cr.c, cr.taken) && cr.pick === M.CASES[cr.c].stretch) cr.msg = `That could be right, but you can’t show it yet. Sample <b>both ends</b> of the stretch.`;
        else if (cr.pick === M.CASES[cr.c].stretch) { cr.found = true; cr.msg = `Yes. Nitrate jumps between ${SITES[cr.pick]} and ${SITES[cr.pick + 1]}, beside ${M.BESIDE[cr.pick]}, and oxygen and insects drop with it.`; }
        else cr.msg = 'Your results don’t show that. Look for where nitrate jumps up between two sites.';
      }
      else if (d.claim !== undefined) { cr.claim = +d.claim; if (cr.claim === 1) solved.add(cr.c); }
      else if (d.creek !== undefined) newCase(+d.creek);
      else if (d.nextcreek) newCase(M.CASES.findIndex((_, i) => !solved.has(i)));
      else if (d.again) { solved.clear(); newCase(0); }
    },
  };

  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Explore a river', 'data-mode="explore"']),
    explore, farm, creek,
  } });
})();
