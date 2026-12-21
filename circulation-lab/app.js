// Circulation Lab app: animation, the guided journey, the body explorer and mystery patients.
(function () {
  'use strict';
  const M = window.CircModel, D = window.CircDraw;
  const $ = id => document.getElementById(id);
  const canvas = $('stage'), ctx = canvas.getContext('2d');
  const side = $('side'), numbersCard = $('numbersCard'), bubble = $('bubble');
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ORGAN_IDS = ['brain', 'heart', 'gut', 'kidneys', 'muscle'];
  const routes = {}; ORGAN_IDS.forEach(o => { routes[o] = D.buildRoute(o); });

  const S = {
    mode: 'journey', cond: M.defaults(), sim: null, sats: null,
    running: false, started: false, t: 0, beat: 0, cells: [], puffs: [], trace: [],
    hero: null, J: null, standT: -1, hideCauses: false, plaqueVisible: true, hot: null, hotState: {}
  };

  // ── canvas size ─────────────────────────────────────────────────────────────
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = D.W * dpr; canvas.height = D.H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit(); window.addEventListener('resize', fit);

  // ── model plumbing ──────────────────────────────────────────────────────────
  const EXTRACT = { brain: 0.35, heart: 0.7, gut: 0.2, kidneys: 0.12, muscle: { rest: 0.3, walk: 0.6, run: 0.75 } };
  function standingFactor() {
    if (S.standT < 0) return 0;
    const t = S.standT;
    return t < 0.8 ? t / 0.8 : t < 3.5 ? 1 : Math.max(0, 1 - (t - 3.5) / 5);
  }
  function resolve() {
    const c = Object.assign({}, S.cond, { standing: standingFactor() });
    S.sim = M.solve(c);
    S.sats = satsFor(S.sim);
  }
  function satsFor(r) {
    const a = r.sat, ven = {};
    M.ORGANS.forEach(o => {
      let e = typeof EXTRACT[o.id] === 'number' ? EXTRACT[o.id] : EXTRACT[o.id][r.activity];
      const st = r.organ[o.id].status;
      if (st < 1) e = Math.min(0.85, e / Math.max(st, 0.45));
      ven[o.id] = a * (1 - e);
    });
    let tot = 0, sum = 0;
    M.ORGANS.forEach(o => { const f = r.organ[o.id].flow; tot += f; sum += f * ven[o.id]; });
    const mixed = tot ? sum / tot : 0.7;
    const s = { ra: mixed, pa: mixed, lungcap0: mixed, lungcap1: a, pv: a, la: a, aorta: a, brainart: a, descaorta: a, corart: a, braincap0: a, braincap1: ven.brain, brainvein: ven.brain, corvein: ven.heart };
    ['gut', 'kidneys', 'muscle'].forEach(id => { s[id + 'art'] = a; s[id + 'cap0'] = a; s[id + 'cap1'] = ven[id]; s[id + 'vein'] = ven[id]; });
    return { s, ven, mixed, a };
  }
  function satAlong(route, d) {
    const SA = S.sats, p = D.partAt(route, d), n = p.name, f = (d - p.start) / Math.max(1, p.end - p.start);
    if (n === 'ra' || n === 'tricuspid' || n === 'pa') return SA.mixed;
    if (n === 'lungcap') return SA.mixed + (SA.a - SA.mixed) * f;
    if (p.seg.kind === 'cap') return SA.a + (SA.ven[route.organ] - SA.a) * f;
    if (p.seg.kind === 'vein' && n !== 'pv') return SA.ven[route.organ];
    return SA.a;
  }
  function partStart(route, name) { const p = route.parts.find(x => x.name === name); return p ? p.start : 0; }
  function partEnd(route, name) { const p = route.parts.find(x => x.name === name); return p ? p.end : route.len; }
  function partMid(route, name, f) { const p = route.parts.find(x => x.name === name); return p.start + (p.end - p.start) * (f == null ? 0.5 : f); }
  function plaqueD(route) {
    const pa = D.PLAQUE_AT[S.cond.plaque]; if (!pa) return -1;
    const p = route.parts.find(x => x.name === pa.seg); if (!p) return -1;
    return p.start + (p.end - p.start) * pa.f;
  }
  function speedAt(route, d, idx) {
    const p = D.partAt(route, d);
    let v = 75 * Math.pow(Math.max(0.5, S.sim.co) / 5, 0.6);
    if (p.seg.kind === 'cap') v *= 0.35; else if (p.seg.kind === 'chamber') v *= 0.85;
    if (S.cond.plaque && M.PLAQUE_SITES[S.cond.plaque].organ === route.organ) {
      const pl = plaqueD(route), n = S.cond.narrow;
      if (n >= 0.999) {
        const stopAt = pl - 8 - ((idx || 0) % 7) * 5;
        if (d >= stopAt - 2 && d <= pl + 2) return 0;
      } else if (d > pl - 60 && d < pl + 12) {
        v *= Math.max(0.15, 1 - n * 0.9 * (1 - Math.min(1, Math.abs(d - pl) / 60)));
      }
    }
    if (S.sim.map < 70) v *= 0.75;
    return v;
  }

  // ── ambient cells ───────────────────────────────────────────────────────────
  function pickOrgan() {
    const w = ORGAN_IDS.map(id => Math.max(0, S.sim.organ[id].flow));
    const tot = w.reduce((a, b) => a + b, 0) || 1;
    let x = Math.random() * tot;
    for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return ORGAN_IDS[i]; }
    return 'muscle';
  }
  function seedCells() {
    const n = S.cond.anaemia ? 70 : 115;
    S.cells = [];
    for (let i = 0; i < n; i++) { const o = pickOrgan(); S.cells.push({ organ: o, d: Math.random() * routes[o].len, j: 0.85 + Math.random() * 0.3, i }); }
  }
  function syncCellCount() {
    const n = S.cond.anaemia ? 70 : 115;
    while (S.cells.length > n) S.cells.pop();
    while (S.cells.length < n) { const o = pickOrgan(); S.cells.push({ organ: o, d: Math.random() * routes[o].len, j: 0.85 + Math.random() * 0.3, i: S.cells.length }); }
  }

  // ── the loop ────────────────────────────────────────────────────────────────
  let last = null;
  function frame(now) {
    if (last === null) last = now;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    if (S.running) step(reduced ? dt * 0.6 : dt);
    draw();
    requestAnimationFrame(frame);
  }
  function step(dt) {
    S.t += dt;
    if (S.standT >= 0) { S.standT += dt; if (S.standT > 9) S.standT = -1; }
    resolve();
    S.beat = (S.beat + dt * S.sim.hr / 60) % 1;
    S.cells.forEach(c => {
      const r = routes[c.organ];
      c.d += speedAt(r, c.d, c.i) * c.j * dt;
      if (c.d >= r.len) { c.d -= r.len; c.organ = pickOrgan(); c.d = Math.min(c.d, 20); }
    });
    stepHero(dt);
    S.puffs.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    S.puffs = S.puffs.filter(p => p.life > 0);
    // pressure trace
    S.trace.push(pressureAt(S.beat));
    if (S.trace.length > 360) S.trace.shift();
    if (Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) liveUpdate();
  }
  function pressureAt(b) {
    const r = S.sim, stiff = S.cond.hardened && !S.hideCauses ? 1 : S.cond.hardened ? 1 : 0;
    let w;
    if (b < 0.14) w = Math.sin((b / 0.14) * Math.PI / 2);
    else if (b < 0.34) w = 1 - (b - 0.14) / 0.2 * (stiff ? 0.45 : 0.25);
    else if (b < 0.38) w = (stiff ? 0.55 : 0.75) + (b - 0.34) / 0.04 * 0.06;
    else w = ((stiff ? 0.61 : 0.81)) * Math.exp(-(b - 0.38) * (stiff ? 5 : 3.6));
    w = Math.max(0, Math.min(1, w));
    const floor = Math.exp(-0.62 * (stiff ? 5 : 3.6)) * (stiff ? 0.61 : 0.81);
    w = (w - floor) / (1 - floor);
    return r.dia + (r.sys - r.dia) * Math.max(0, w);
  }

  function draw() {
    if (!S.sim) resolve();
    const showLabels = layerOn('labels');
    const dim = {};
    ORGAN_IDS.forEach(id => { dim[id] = M.band(S.sim.organ[id].status); });
    if (S.sim.map < 65) dim.brain = dim.brain === 'ok' ? 'short' : dim.brain;
    const condView = Object.assign({}, S.cond);
    if (S.hideCauses) { condView.hardened = false; condView.weak = false; condView.highBP = false; }
    D.render(ctx, { t: S.t, beat: S.beat, sim: S.sim, cond: condView, sats: S.sats.s, dim, plaqueVisible: S.plaqueVisible && !S.hideCauses, highlight: S.highlight || [] });
    // cells
    S.cells.forEach(c => {
      const r = routes[c.organ], [x, y] = D.at(r, c.d);
      D.cell(ctx, x, y, D.bloodColour(satAlong(r, c.d), S.cond.anaemia), S.cond.anaemia ? 4.8 : 6, false);
    });
    S.puffs.forEach(p => D.gas(ctx, p.x, p.y, p.kind, Math.min(1, p.life)));
    if (S.hero && S.mode === 'journey') {
      const r = routes[S.hero.organ], [x, y] = D.at(r, S.hero.d);
      const sat = 0.25 + 0.73 * S.hero.load;
      D.cell(ctx, x, y, D.bloodColour(sat, S.cond.anaemia), S.cond.anaemia ? 9 : 10.5, true, S.hero.load);
    }
    if (showLabels) D.drawLabels(ctx, {});
    // clickable rings
    if (S.hot) S.hot.forEach(id => D.hotRing(ctx, D.HOTSPOTS[id], S.t, S.hotState[id]));
    if (layerOn('graph')) drawTrace();
    placeBubble();
  }
  function layerOn(name) { return window.Layers ? window.Layers.isOn(name) : name === 'labels'; }

  function drawTrace() {
    const tc = $('trace'); if (!tc || !tc.offsetParent) return;
    const g = tc.getContext('2d'), w = tc.width, h = tc.height;
    g.clearRect(0, 0, w, h);
    const lo = 40, hi = 200, y = p => h - 10 - (p - lo) / (hi - lo) * (h - 20);
    g.strokeStyle = '#26314d'; g.lineWidth = 1; g.font = '12px system-ui'; g.fillStyle = '#7f8db0';
    [60, 80, 100, 120, 140, 160, 180].forEach(p => { g.beginPath(); g.moveTo(34, y(p)); g.lineTo(w, y(p)); g.stroke(); g.fillText(p, 4, y(p) + 4); });
    g.strokeStyle = '#ff6b6b'; g.lineWidth = 2.5; g.beginPath();
    S.trace.forEach((p, i) => { const x = 34 + (i / 360) * (w - 34); i ? g.lineTo(x, y(p)) : g.moveTo(x, y(p)); });
    g.stroke();
    g.fillStyle = '#dfe6f5'; g.font = '600 13px system-ui';
    g.fillText(`${Math.round(S.sim.sys)}/${Math.round(S.sim.dia)} mmHg`, w - 120, 18);
  }

  // speech bubble over the stage
  function placeBubble() {
    if (bubble.hidden || !S.bubbleAt) return;
    const rect = canvas.getBoundingClientRect(), wrap = $('stagewrap').getBoundingClientRect();
    let [x, y] = typeof S.bubbleAt === 'function' ? S.bubbleAt() : S.bubbleAt;
    const sx = rect.width / D.W;
    let px = x * sx + rect.left - wrap.left, py = y * sx + rect.top - wrap.top - 14;
    const bw = bubble.offsetWidth;
    px = Math.max(bw / 2 + 6, Math.min(rect.width - bw / 2 - 6, px));
    if (py - bubble.offsetHeight < 4) py = bubble.offsetHeight + 4;
    bubble.style.left = px + 'px'; bubble.style.top = py + 'px';
  }
  function say(html, at) { if (!html) { bubble.hidden = true; S.bubbleAt = null; return; } bubble.innerHTML = html; bubble.hidden = false; S.bubbleAt = at || heroPos; }
  function heroPos() { const r = routes[S.hero.organ]; return D.at(r, S.hero.d); }

  // clicks on the stage (for steering questions)
  canvas.addEventListener('click', ev => {
    if (!S.hot || !S.onHot) return;
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * D.W, y = (ev.clientY - rect.top) / rect.height * D.H;
    let best = null, bd = 1e9;
    S.hot.forEach(id => { const h = D.HOTSPOTS[id], d = Math.hypot(h.x - x, h.y - y); if (d < h.r + 14 && d < bd) { bd = d; best = id; } });
    if (best) S.onHot(best);
  });
  canvas.addEventListener('mousemove', ev => {
    if (!S.hot) { canvas.style.cursor = ''; return; }
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width * D.W, y = (ev.clientY - rect.top) / rect.height * D.H;
    canvas.style.cursor = S.hot.some(id => { const h = D.HOTSPOTS[id]; return Math.hypot(h.x - x, h.y - y) < h.r + 14; }) ? 'pointer' : '';
  });

  // ── gas puffs ───────────────────────────────────────────────────────────────
  function puff(x, y, kind, dir) { // dir: 'out' (leaves the cell) or 'in'
    for (let i = 0; i < 7; i++) {
      const a = (dir === 'up' ? -Math.PI / 2 : dir === 'down' ? Math.PI / 2 : Math.random() * Math.PI * 2) + (Math.random() - 0.5) * 1.3;
      const sp = 18 + Math.random() * 18;
      if (dir === 'in') { const dist = 40 + Math.random() * 15; S.puffs.push({ x: x + Math.cos(a) * dist, y: y + Math.sin(a) * dist, vx: -Math.cos(a) * sp, vy: -Math.sin(a) * sp, kind, life: 1.6 + Math.random() * 0.4 }); }
      else S.puffs.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, kind, life: 1.6 + Math.random() * 0.5 });
    }
  }

  // ── hero (the student's cell) ───────────────────────────────────────────────
  function stepHero(dt) {
    const h = S.hero; if (!h || S.mode !== 'journey') return;
    const r = routes[h.organ];
    if (h.target != null && h.d < h.target) {
      h.d = Math.min(h.target, h.d + speedAt(r, h.d, 3) * 1.35 * dt);
      if (S.cond.plaque && S.cond.narrow >= 0.999 && M.PLAQUE_SITES[S.cond.plaque].organ === h.organ) {
        const pl = plaqueD(r); if (h.d > pl - 16 && h.d < pl) h.d = Math.min(h.d, pl - 16);
      }
      if (h.d >= h.target - 0.5 && h.onArrive) { const f = h.onArrive; h.onArrive = null; h.target = null; f(); }
    }
    if (h.loadTo != null) {
      const k = Math.min(1, dt / 1.6);
      h.load += (h.loadTo - h.load) * k * 3;
      if (Math.abs(h.load - h.loadTo) < 0.01) { h.load = h.loadTo; h.loadTo = null; }
    }
  }
  function moveHero(target, then) {
    S.hero.target = target; S.hero.onArrive = then;
    if (S.hero.d >= target) { S.hero.target = null; S.hero.onArrive = null; then(); }
  }

  // ── UI helpers ──────────────────────────────────────────────────────────────
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function card(html) { side.innerHTML = html; }
  function onceBtn(id, fn) { const b = $(id); b.onclick = () => { b.disabled = true; fn(); }; }
  function travelling(text) { card(`${S.J ? `<div class="step">Lap ${S.J.lap}</div>` : ''}<h2>On the move</h2><p class="muted">${text || 'Follow your cell: the one with the white ring.'}</p>`); }

  // A multiple choice question. opts: [{id, text}], correct: id or array (multi-select), then(right) after Continue.
  function mcq(container, q, opts, correct, explain, then, multi) {
    const box = document.createElement('div');
    box.innerHTML = `<p class="q">${q}</p>${multi ? '<p class="small muted">Choose all that apply.</p>' : ''}<div class="choices"></div><div class="fbx"></div><div class="row"><button class="btn" type="button" data-check ${multi ? '' : 'hidden'}>Check</button></div>`;
    container.appendChild(box);
    const list = box.querySelector('.choices'), fb = box.querySelector('.fbx'), checkBtn = box.querySelector('[data-check]');
    const sel = new Set();
    let done = false;
    opts.forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.dataset.id = o.id; b.innerHTML = o.text;
      b.onclick = () => {
        if (done) return;
        if (multi) { sel.has(o.id) ? sel.delete(o.id) : sel.add(o.id); b.classList.toggle('sel'); checkBtn.disabled = !sel.size; return; }
        sel.clear(); sel.add(o.id); finish();
      };
      list.appendChild(b);
    });
    if (multi) checkBtn.disabled = true;
    checkBtn.onclick = finish;
    function finish() {
      done = true;
      const want = new Set([].concat(correct));
      const right = want.size === sel.size && [...sel].every(x => want.has(x));
      list.querySelectorAll('.choice').forEach(b => {
        b.disabled = true;
        if (want.has(b.dataset.id)) b.classList.add('right');
        else if (sel.has(b.dataset.id)) b.classList.add('wrong');
      });
      checkBtn.hidden = true;
      fb.innerHTML = `<div class="fb ${right ? 'good' : 'bad'}">${right ? '<b>Yes!</b> ' : '<b>Not quite.</b> '}${explain}</div>`;
      const go = document.createElement('button'); go.className = 'btn'; go.type = 'button'; go.textContent = 'Continue';
      go.onclick = () => { go.disabled = true; then(right); };
      box.querySelector('.row').appendChild(go);
      go.focus({ preventScroll: true });
    }
    return box;
  }
  // A "click the right place" question: hotspots on the stage, plus buttons for the same places.
  function clickQ(container, q, ids, correct, explain, then) {
    const box = document.createElement('div');
    box.innerHTML = `<p class="q">${q}</p><p class="small muted">Click it on the picture, or choose here.</p><div class="choices"></div><div class="fbx"></div><div class="row"></div>`;
    container.appendChild(box);
    const list = box.querySelector('.choices'), fb = box.querySelector('.fbx');
    S.hot = ids.slice(); S.hotState = {};
    let tries = 0;
    const pick = id => {
      if (S.hotState[correct] === 'right') return;
      tries++;
      const btn = list.querySelector(`[data-id="${id}"]`);
      if (id === correct) {
        S.hotState[id] = 'right'; if (btn) btn.classList.add('right');
        list.querySelectorAll('.choice').forEach(b => { b.disabled = true; });
        fb.innerHTML = `<div class="fb good"><b>${tries === 1 ? 'Yes!' : 'Got it.'}</b> ${explain}</div>`;
        const go = document.createElement('button'); go.className = 'btn'; go.type = 'button'; go.textContent = 'Continue';
        go.onclick = () => { go.disabled = true; S.hot = null; S.onHot = null; then(tries === 1); };
        box.querySelector('.row').appendChild(go); go.focus({ preventScroll: true });
      } else {
        S.hotState[id] = 'wrong'; if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
        fb.innerHTML = `<div class="fb bad"><b>Not that way.</b> ${WRONG[id] || 'Try again.'}</div>`;
      }
    };
    shuffle(ids).forEach(id => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.dataset.id = id; b.textContent = D.HOTSPOTS[id].name;
      b.onclick = () => pick(id); list.appendChild(b);
    });
    S.onHot = pick;
    return box;
  }
  const WRONG = {
    la: 'The left atrium is on the other side of the wall (the septum). The two sides of the heart never mix.',
    lv: 'The left ventricle is on the other side of the wall (the septum). Blood can only get there through the lungs.',
    ra: 'You have already been through the right atrium. Valves stop blood flowing backwards.',
    rv: 'The right ventricle pumps blood to the lungs, not back up into the heart.',
    aorta: 'The aorta leaves the LEFT ventricle. You are not there yet.',
    pv: 'The pulmonary vein brings blood FROM the lungs to the heart. Arteries carry blood away from the heart.',
    pa: 'The pulmonary artery goes to the lungs. You have already been there.',
    vc: 'The vena cava brings blood back from the body. You are heading the other way.',
    brain: 'The brain gets blood from the aorta, after the left side of the heart pumps it.',
    lungs: 'You need to go through a heart chamber first.'
  };

  // ── journey ─────────────────────────────────────────────────────────────────
  const PATH_NAMES = { brain: 'Brain', heart: 'Heart muscle', gut: 'Stomach and intestines', kidneys: 'Kidneys', muscle: 'Leg muscles' };
  const ORGAN_FACT = {
    brain: 'Brain cells use oxygen and glucose all the time, even when you sleep. The brain gets about 15% of all the blood the heart pumps.',
    heart: 'The heart muscle can\'t use the blood inside its chambers. It has its own arteries, the coronary arteries, wrapped around the outside.',
    gut: 'Here the blood also picks up digested food (like glucose) from the small intestine. The plasma carries it, not the red blood cells.',
    kidneys: 'The kidneys also filter waste (like urea) and extra water out of the blood to make urine.',
    muscle: 'Working muscles use lots of oxygen. When you exercise, the blood flow to your leg muscles can go up more than ten times.'
  };

  function startJourney() {
    S.mode = 'journey'; S.hideCauses = false; S.plaqueVisible = true;
    const c = params.get('condition');
    S.J = { lap: 0, score: 0, asked: 0 };
    resolve(); seedCells();
    if (c && ['plaque', 'leg', 'hardened', 'weak', 'highBP', 'lowBP', 'anaemia'].includes(c)) { conditionLap(c); return; }
    standardLap();
  }
  function resetHero(organ) {
    S.hero = { organ: organ || 'brain', d: 4, load: 0.25, target: null };
  }
  function lapHeader(extra) { return `<div class="step">Lap ${S.J.lap}${extra ? ' · ' + extra : ''}</div>`; }
  function scoreQ(right) { S.J.asked++; if (right) S.J.score++; }

  function standardLap() {
    S.J.lap++; S.J.organ = null;
    S.cond = M.defaults(); resolve(); syncCellCount();
    resetHero('brain');
    const r = () => routes[S.hero.organ];
    const steps = [];
    // 1. right atrium
    steps.push(next => moveHero(partStart(r(), 'ra') + 30, () => {
      say('<b>Right atrium.</b> Back from the body: low on oxygen, carrying carbon dioxide.');
      card(`${lapHeader()}<h2>The right atrium</h2><p>You have just arrived back at the heart from the body. You are carrying waste carbon dioxide, and most of your oxygen has been delivered.</p>`);
      clickQ(side, 'Which chamber do you go to next?', ['rv', 'la', 'lv', 'aorta'], 'rv', 'The right atrium squeezes you down through a <b>valve</b> into the <b>right ventricle</b>. Valves stop blood flowing backwards.', ok => { scoreQ(ok); next(); });
    }));
    // 2. right ventricle
    steps.push(next => moveHero(partMid(r(), 'tricuspid', 0.55), () => {
      say('<b>Right ventricle.</b> Squeeze!');
      card(`${lapHeader()}<h2>The right ventricle</h2><p>The right ventricle is about to squeeze. Its job is to send you somewhere to get rid of carbon dioxide and pick up oxygen.</p>`);
      clickQ(side, 'Where does it pump you?', ['pa', 'aorta', 'pv', 'vc'], 'pa', 'The <b>pulmonary artery</b> takes you to the <b>lungs</b>. The right side of the heart only pumps to the lungs.', ok => { scoreQ(ok); next(); });
    }));
    // 3. pulmonary artery: vessel type
    steps.push(next => moveHero(partEnd(r(), 'pa') - 22, () => {
      say('Heading to the lungs.');
      card(`${lapHeader()}<h2>On the way to the lungs</h2>`);
      mcq(side, 'This vessel carries blood <b>away from the heart</b>. What type of blood vessel is it?', shuffle([{ id: 'a', text: 'An artery' }, { id: 'v', text: 'A vein' }, { id: 'c', text: 'A capillary' }]), 'a',
        'Arteries carry blood <b>away</b> from the heart (A for Away). This one is unusual: it is an artery carrying blood that is low in oxygen. The rule is about direction, not oxygen.', ok => { scoreQ(ok); next(); });
    }));
    // 4. lungs: exchange
    steps.push(next => moveHero(partMid(r(), 'lungcap', 0.5), () => {
      say('<b>Lung capillaries.</b> Air in the tiny air sacs is right next to you.');
      card(`${lapHeader()}<h2>In the lungs</h2><p>You are squeezing through a capillary wrapped around the tiny air sacs (alveoli) in the lungs. The capillary wall is only one cell thick.</p>`);
      exchangeQ(['dropCO2', 'pickO2'], 'The air sacs have lots of oxygen and little carbon dioxide, and you have the opposite. Gases <b>diffuse</b> from where there is more to where there is less, so oxygen moves into you and carbon dioxide moves out to be breathed out.', 'lungs', ok => { scoreQ(ok); next(); });
    }));
    // 5. pulmonary vein -> left atrium
    steps.push(next => moveHero(partEnd(r(), 'lungcap') + 6, () => {
      say('Full of oxygen. Bright red now.');
      card(`${lapHeader()}<h2>Leaving the lungs</h2><p>You are full of oxygen. Your colour has changed from dark red to bright red.</p>`);
      clickQ(side, 'Where do you go now?', ['la', 'ra', 'lv', 'brain'], 'la', 'The <b>pulmonary vein</b> carries you back to the heart, into the <b>left atrium</b>. Veins carry blood back to the heart.', ok => { scoreQ(ok); next(); });
    }));
    // 6. left atrium -> left ventricle
    steps.push(next => moveHero(partStart(r(), 'la') + 22, () => {
      say('<b>Left atrium.</b>');
      card(`${lapHeader()}<h2>The left atrium</h2><p>You are back at the heart, but on the <b>left</b> side this time. The wall in the middle (the septum) keeps oxygen-rich blood separate from oxygen-poor blood.</p>`);
      clickQ(side, 'Which chamber next?', ['lv', 'rv', 'ra', 'aorta'], 'lv', 'Through another valve into the <b>left ventricle</b>.', ok => { scoreQ(ok); next(); });
    }));
    // 7. left ventricle: thick wall
    steps.push(next => moveHero(partMid(r(), 'mitral', 0.5), () => {
      say('<b>Left ventricle.</b> The strongest chamber.');
      card(`${lapHeader()}<h2>The left ventricle</h2>`);
      mcq(side, 'The left ventricle has the thickest, strongest muscle wall of the four chambers. Why?', shuffle([
        { id: 'a', text: 'It pumps blood all the way around the body' }, { id: 'b', text: 'It only pumps blood to the lungs' },
        { id: 'c', text: 'It has to hold the most blood' }, { id: 'd', text: 'A thick wall stops blood flowing backwards' }]), 'a',
        'The left ventricle has to push blood out to every part of the body, from your brain to your toes, so it needs the most force. The right ventricle only pumps to the lungs next door.', ok => { scoreQ(ok); next(); });
    }));
    // 8. choose an organ
    steps.push(next => moveHero(partEnd(r(), 'mitral') - 3, () => {
      say('Out through the <b>aorta</b>, the biggest artery. Where will you deliver your oxygen?');
      card(`${lapHeader()}<h2>Choose a delivery</h2><p>The left ventricle squeezes and you shoot out into the <b>aorta</b>. Its branches go to every part of the body. Pick where to deliver your oxygen.</p><div class="choices" id="organPick"></div>`);
      const ids = { brain: 'brain', heartm: 'heart', gut: 'gut', kidneys: 'kidneys', muscle: 'muscle' };
      S.hot = Object.keys(ids); S.hotState = {};
      const choose = h => { S.hot = null; S.onHot = null; const o = ids[h]; S.J.organ = o; S.hero.organ = o; say(null); next(); };
      S.onHot = choose;
      const box = $('organPick');
      Object.keys(ids).forEach(h => { const b = document.createElement('button'); b.className = 'choice'; b.type = 'button'; b.textContent = PATH_NAMES[ids[h]]; b.onclick = () => choose(h); box.appendChild(b); });
    }));
    // 9. organ capillaries: exchange
    steps.push(next => {
      const o = S.hero.organ, capName = o === 'heart' ? 'corcap' : o + 'cap';
      moveHero(partMid(r(), capName, 0.5), () => {
        say(`<b>${PATH_NAMES[o]}.</b> Squeezing through a capillary in single file.`);
        card(`${lapHeader()}<h2>${PATH_NAMES[o]}</h2><p>You are in a capillary so narrow that red blood cells go through in single file. The cells around you are using oxygen to release energy from glucose (respiration), which makes carbon dioxide.</p>`);
        exchangeQ(['dropO2', 'pickCO2'], 'The cells here have little oxygen and lots of carbon dioxide, so oxygen diffuses <b>out</b> of you into the cells and carbon dioxide diffuses <b>into</b> the blood. ' + ORGAN_FACT[o], o, ok => { scoreQ(ok); next(); });
      });
    });
    // 10. back to the heart
    steps.push(next => {
      const o = S.hero.organ, vein = o === 'heart' ? 'corvein' : o === 'brain' ? 'brainvein' : o + 'vein';
      moveHero(partStart(r(), vein) + (o === 'heart' ? 12 : 30), () => {
        say('Dark red again. Time to head back.');
        card(`${lapHeader()}<h2>Heading back</h2><p>You have dropped off most of your oxygen and you are carrying carbon dioxide. Now you need to get back to the heart.</p>`);
        if (o === 'heart') mcq(side, 'Blood from the heart muscle drains straight back into one of the heart\'s chambers. Which one?', shuffle([{ id: 'ra', text: 'Right atrium' }, { id: 'la', text: 'Left atrium' }, { id: 'lv', text: 'Left ventricle' }, { id: 'rv', text: 'Right ventricle' }]), 'ra',
          'Like all oxygen-poor blood from the body, it goes back into the <b>right atrium</b>, ready to be sent to the lungs.', ok => { scoreQ(ok); next(); });
        else clickQ(side, 'Which blood vessel carries you back to the heart?', ['vc', 'aorta', 'pa', 'pv'], 'vc', 'The <b>vena cava</b> is the biggest vein. It brings blood from the body back to the right atrium. Veins have valves to stop blood flowing backwards.', ok => { scoreQ(ok); next(); });
      });
    });
    // 11. home: summary
    steps.push(next => moveHero(r().len - 4, () => {
      say('<b>Lap complete!</b>');
      const o = S.hero.organ;
      const via = o === 'heart' ? 'Coronary artery' : o === 'brain' ? 'Carotid artery' : 'Aorta';
      const back = o === 'heart' ? 'Coronary vein' : 'Vena cava';
      card(`${lapHeader()}<h2>Lap complete</h2><div class="path">
        <span class="lo">Right atrium</span><i>→</i><span class="lo">Right ventricle</span><i>→</i><span class="lo">Pulmonary artery</span><i>→</i><span>Lungs</span><i>→</i>
        <span class="o2">Pulmonary vein</span><i>→</i><span class="o2">Left atrium</span><i>→</i><span class="o2">Left ventricle</span><i>→</i><span class="o2">${via}</span><i>→</i><span>${PATH_NAMES[o]}</span><i>→</i><span class="lo">${back}</span><i>→</i><span class="lo">Right atrium</span></div>`);
      mcq(side, 'On one lap of the body, how many times did you pass through the heart?', [{ id: '1', text: 'Once' }, { id: '2', text: 'Twice' }, { id: '4', text: 'Four times' }], '2',
        'Twice: once through the <b>right</b> side (to the lungs) and once through the <b>left</b> side (to the body). This is called <b>double circulation</b>. The whole lap takes about a minute at rest.', ok => { scoreQ(ok); next(); });
    }));
    runSteps(steps, lapDone);
  }

  function runSteps(steps, done) {
    let i = 0;
    const go = () => { S.highlight = []; if (i >= steps.length) return done(); say(null); travelling(); steps[i++](go); };
    go();
  }

  function exchangeQ(correct, explain, where, then) {
    const opts = [{ id: 'pickO2', text: 'Pick up oxygen' }, { id: 'dropO2', text: 'Drop off oxygen' }, { id: 'pickCO2', text: 'Pick up carbon dioxide' }, { id: 'dropCO2', text: 'Drop off carbon dioxide' }];
    mcq(side, 'What happens here? Choose two.', opts, correct, explain, ok => {
      // play the swap on the stage, then carry on
      const [x, y] = heroPos();
      if (where === 'lungs') { puff(x, y, 'co2', 'up'); puff(x, y - 10, 'o2', 'in'); S.hero.loadTo = S.cond.anaemia ? 1 : 1; }
      else { puff(x, y, 'o2', 'out'); puff(x, y, 'co2', 'in'); S.hero.loadTo = Math.max(0.15, 1 - (typeof EXTRACT[where] === 'number' ? EXTRACT[where] : EXTRACT[where][S.cond.activity]) * 1.15); }
      setTimeout(() => then(ok), reduced ? 300 : 1400);
    }, true);
  }

  function lapDone() {
    say(null);
    const pct = S.J.asked ? Math.round(S.J.score / S.J.asked * 100) : 0;
    card(`<div class="step">Lap ${S.J.lap} finished</div><h2>Well steered!</h2>
      <p>Right first time: <b>${S.J.score}</b> of ${S.J.asked} (${pct}%).</p>
      <p>Your heart sends every red blood cell on this trip again and again: roughly a thousand laps a day for each cell, for about four months, before it wears out.</p>
      <div class="row"><button class="btn" id="againBtn" type="button">Go round again</button><button class="btn ghost" id="condBtn" type="button">Journey with a condition</button></div>
      <p class="small muted">Try a different organ next time. Or switch to the <b>Body explorer</b> to see how exercise changes the flow.</p>`);
    $('againBtn').onclick = () => { S.J.score = 0; S.J.asked = 0; standardLap(); };
    $('condBtn').onclick = conditionPicker;
  }

  const LAP_CONDS = [
    { id: 'plaque', name: 'Clogged coronary artery', blurb: 'A fatty plaque narrows an artery feeding the heart muscle.' },
    { id: 'leg', name: 'Clogged leg artery', blurb: 'A fatty plaque narrows an artery feeding the leg muscles.' },
    { id: 'hardened', name: 'Hardened arteries', blurb: 'The big arteries have gone stiff.' },
    { id: 'weak', name: 'Weak heart', blurb: 'The heart muscle can\'t squeeze properly.' },
    { id: 'highBP', name: 'High blood pressure', blurb: 'The pressure in the arteries stays too high.' },
    { id: 'lowBP', name: 'Low blood pressure', blurb: 'Not enough pressure, for example from dehydration.' },
    { id: 'anaemia', name: 'Anaemia', blurb: 'The blood carries less oxygen than normal.' }
  ];
  function conditionPicker() {
    say(null); S.hot = null;
    card(`<h2>Journey with a condition</h2><p>Pick a condition. You will follow a cell around again and see how the journey changes.</p><div class="choices" id="condList"></div>`);
    LAP_CONDS.forEach(c => {
      const b = document.createElement('button'); b.className = 'choice'; b.type = 'button';
      b.innerHTML = `<b>${c.name}</b><br><span class="small muted">${c.blurb}</span>`;
      b.onclick = () => conditionLap(c.id); $('condList').appendChild(b);
    });
  }

  function aboutHtml(id, open) {
    const C = M.CONDITIONS[id];
    return `<details class="about"${open ? ' open' : ''}><summary>About ${C.name.toLowerCase()}</summary><p><b>What it is:</b> ${C.what}</p><p><b>What it does:</b> ${C.effect}</p><p><b>Risk factors:</b> ${C.risks}</p><p><b>Lowering the risk and treatment:</b> ${C.reduce}</p></details>`;
  }
  function vitals() {
    const r = S.sim;
    return `<div class="read"><div><small>Heart rate</small><b>${Math.round(r.hr)}</b><small>beats per minute</small></div><div><small>Blood pressure</small><b>${Math.round(r.sys)}/${Math.round(r.dia)}</b><small>mmHg</small></div></div>`;
  }
  function organLine(id) {
    const o = S.sim.organ[id], b = M.band(o.status);
    const word = { ok: 'getting enough oxygen', short: 'short of oxygen', starved: 'badly short of oxygen', none: 'getting NO blood' }[b];
    return `<p><b>${PATH_NAMES[id]}:</b> ${word} (${Math.round(o.status * 100)}% of what it needs).</p>`;
  }

  function conditionLap(id) {
    S.J.lap++;
    const base = M.defaults();
    let organ = 'brain';
    if (id === 'plaque') { base.plaque = 'heart'; base.narrow = 0.72; organ = 'heart'; }
    else if (id === 'leg') { base.plaque = 'muscle'; base.narrow = 0.75; organ = 'muscle'; }
    else if (id === 'lowBP') { base.lowBP = true; organ = 'brain'; }
    else { base[id] = true; organ = id === 'hardened' || id === 'highBP' ? 'kidneys' : id === 'anaemia' ? 'muscle' : 'gut'; }
    S.cond = base; resolve(); syncCellCount();
    resetHero(organ);
    const condId = id === 'leg' ? 'plaque' : id;
    const name = LAP_CONDS.find(c => c.id === id).name;
    const H = extra => `${lapHeader(name)}${extra || ''}`;
    const r = () => routes[S.hero.organ];
    const steps = [];

    // lungs (all conditions)
    steps.push(next => moveHero(partMid(r(), 'lungcap', 0.5), () => {
      const [x, y] = heroPos(); puff(x, y, 'co2', 'up'); puff(x, y - 10, 'o2', 'in'); S.hero.loadTo = 1;
      if (id === 'weak') {
        say('The lungs look <b>waterlogged</b>.');
        card(H(`<h2>Traffic jam in the lungs</h2><p>The left side of this heart can't pump blood away fast enough, so blood backs up into the lungs. Fluid leaks out of the crowded capillaries into the lungs (the blue haze). That makes it hard to breathe, especially lying down.</p>${vitals()}<div class="row"><button class="btn" type="button" id="nx">Continue</button></div>`));
      } else if (id === 'anaemia') {
        say('Fewer, paler red blood cells.');
        card(H(`<h2>Fewer carriers</h2><p>You pick up oxygen as normal, but look around: there are fewer red blood cells, and they are smaller and paler, because the body doesn't have enough iron to make haemoglobin. Each litre of blood carries less oxygen than normal.</p><div class="row"><button class="btn" type="button" id="nx">Continue</button></div>`));
      } else {
        say('Picking up oxygen in the lungs.');
        card(H(`<h2>In the lungs</h2><p>So far, so normal. Carbon dioxide out, oxygen in.</p><div class="row"><button class="btn" type="button" id="nx">Continue</button></div>`));
      }
      onceBtn('nx', next);
    }));

    if (id === 'weak') {
      steps.push(next => moveHero(partMid(r(), 'mitral', 0.5), () => {
        say('<b>Weak squeeze.</b> Only part of the blood gets pumped out.');
        card(H(`<h2>A weak left ventricle</h2><p>Watch the heart: it is bigger and floppier than normal, and each squeeze pushes out much less blood.</p>${vitals()}`));
        mcq(side, 'Each beat pumps less blood. How does the heart make up for it?', shuffle([{ id: 'a', text: 'It beats faster' }, { id: 'b', text: 'It beats slower' }, { id: 'c', text: 'It stops pumping to the lungs' }, { id: 'd', text: 'The blood moves backwards' }]), 'a',
          `It beats faster: about ${Math.round(S.sim.hr)} beats per minute at rest instead of about 70. That works at rest, but during exercise this heart reaches its limit.`, ok => {
            scoreQ(ok);
            card(H(`<h2>Try some exercise</h2><p>Make the person walk and watch the heart rate and the oxygen reaching the muscles.</p><div class="row"><button class="btn" id="walk" type="button">Go for a walk</button></div><div id="out"></div>`));
            $('walk').onclick = () => {
              S.cond.activity = 'walk'; resolve();
              $('out').innerHTML = `${vitals()}${organLine('muscle')}<div class="fb info">The heart is already at its top speed and still can't pump enough. The person gets <b>breathless and tired</b> after a short walk.</div><div class="row"><button class="btn" id="nx" type="button">Continue</button></div>`;
              $('walk').disabled = true;
              onceBtn('nx', () => { S.cond.activity = 'rest'; resolve(); next(); });
            };
          });
      }));
    }

    if (id === 'hardened' || id === 'highBP') {
      steps.push(next => moveHero(partStart(r(), 'aorta') + 70, () => {
        if (id === 'hardened') {
          say('The aorta wall is <b>stiff</b>: it doesn\'t bulge with each beat.');
          card(H(`<h2>A stiff aorta</h2><p>A healthy artery wall is stretchy. It bulges a little with every heartbeat, soaking up the surge, then springs back. This one has gone hard and pale.</p><div class="row"><button class="btn ghost" id="cmp" type="button">Compare with a healthy artery</button></div>${vitals()}`));
          let healthy = false;
          $('cmp').onclick = () => { healthy = !healthy; S.cond.hardened = !healthy; resolve(); $('cmp').textContent = healthy ? 'Back to the stiff artery' : 'Compare with a healthy artery'; side.querySelector('.read').outerHTML = vitals(); };
          mcq(side, 'The stiff artery can\'t stretch to soak up each surge of blood. What happens to the top blood pressure number?', shuffle([{ id: 'up', text: 'It goes up' }, { id: 'down', text: 'It goes down' }, { id: 'same', text: 'It stays the same' }]), 'up',
            'The top number (systolic) jumps up, while the bottom number stays about the same or falls. The heart has to push harder on every beat, which over years can weaken it.', ok => { scoreQ(ok); S.cond.hardened = true; resolve(); next(); });
        } else {
          say('Walls under <b>strain</b>: the pressure stays high.');
          card(H(`<h2>High pressure</h2><p>The small arteries are too narrow and tight, so the heart has to push harder to get blood through. The pressure inside every artery stays high, even at rest.</p>${vitals()}<div class="note">Most people with high blood pressure feel completely fine. The only way to find it is to measure it.</div>`));
          mcq(side, 'Which of these can years of high blood pressure damage?', shuffle([{ id: 'art', text: 'Artery walls' }, { id: 'heart', text: 'The heart' }, { id: 'kid', text: 'The kidneys' }, { id: 'brain', text: 'The brain' }]), ['art', 'heart', 'kid', 'brain'],
            'All four. High pressure damages artery walls (leading to clogged and hardened arteries), makes the heart work too hard (it can thicken, then weaken), damages the tiny filters in the kidneys, and can burst or block an artery in the brain (a stroke).', ok => { scoreQ(ok); next(); }, true);
        }
      }));
    }

    if (id === 'plaque' || id === 'leg') {
      const isHeart = id === 'plaque';
      steps.push(next => moveHero(plaqueD(r()) - 30, () => {
        const who = isHeart ? 'Mark' : 'George';
        say(`<b>Fatty plaque!</b> The ${isHeart ? 'coronary' : 'leg'} artery is narrowed.`);
        card(H(`<h2>A narrowed artery</h2><p>A lump of fatty plaque has built up inside the ${isHeart ? 'coronary artery that feeds the heart muscle' : 'artery that feeds the leg muscles'}. Blood has to squeeze past it.</p>${organLine(isHeart ? 'heart' : 'muscle')}<p>This belongs to ${who}. At rest, enough blood gets past.</p><div class="row"><button class="btn" id="ex" type="button">${isHeart ? 'Make Mark hurry up the stairs' : 'Make George walk'}</button></div><div id="out"></div>`));
        $('ex').onclick = () => {
          S.cond.activity = isHeart ? 'run' : 'walk'; resolve(); $('ex').disabled = true;
          const out = $('out');
          out.innerHTML = `${organLine(isHeart ? 'heart' : 'muscle')}<div class="fb info">${isHeart ? 'Mark gets a tight, squeezing <b>chest pain</b> (angina).' : 'George gets a cramping <b>pain in his calf</b> and has to stop.'}</div>`;
          mcq(out, isHeart ? 'Why does Mark only get chest pain when he exercises?' : 'Why does George\'s leg pain go away when he rests?', shuffle(isHeart ? [
            { id: 'a', text: 'The heart muscle needs more oxygen when working hard, but not enough blood can squeeze past the plaque' },
            { id: 'b', text: 'The plaque gets bigger during exercise' }, { id: 'c', text: 'Exercise makes blood flow backwards' }, { id: 'd', text: 'The lungs stop working during exercise' }] : [
            { id: 'a', text: 'Resting muscles need much less oxygen, so the blood that squeezes past is enough' },
            { id: 'b', text: 'The plaque shrinks when he rests' }, { id: 'c', text: 'Resting stops the blood flowing to the leg' }, { id: 'd', text: 'The heart stops pumping when he rests' }]), 'a',
            isHeart ? 'At rest the heart muscle needs little oxygen, and the narrowed artery can supply it. Hurrying makes the heart beat faster and harder, so its muscle needs much more oxygen than can get past the plaque.' : 'Walking muscles need several times more oxygen than resting ones. The narrowed artery can\'t deliver that much, so the muscle runs short and hurts. At rest the need drops back to what can get through.',
            ok => {
              scoreQ(ok);
              S.cond.activity = 'rest'; resolve();
              if (!isHeart) return next();
              card(H(`<h2>What if a clot forms?</h2><p>Plaques can crack. When they do, a blood clot can form on top and block the artery completely.</p><div class="row"><button class="btn" id="clot" type="button">A clot forms</button></div><div id="out2"></div>`));
              $('clot').onclick = () => {
                S.cond.narrow = 1; resolve(); $('clot').disabled = true;
                say('<b>Blocked!</b> No blood can get past.');
                $('out2').innerHTML = `${organLine('heart')}<div class="fb bad"><b>Heart attack.</b> The heart muscle beyond the clot gets no oxygen and starts to die within minutes. Signs: crushing chest pain that may spread to the arm, jaw or back, sweating, feeling sick or breathless. Call <b>000</b>.</div><div class="row"><button class="btn" id="stent" type="button">Doctors put in a stent</button></div>`;
                $('stent').onclick = () => {
                  S.cond.narrow = 0.12; resolve();
                  say('A stent props the artery open.');
                  $('out2').innerHTML = `${organLine('heart')}<div class="fb good">Doctors thread a thin tube through an artery in the wrist up to the heart, clear the clot and leave a <b>stent</b> (a tiny mesh tube) to hold the artery open. The faster this happens, the less heart muscle dies.</div><div class="row"><button class="btn" id="nx" type="button">Continue</button></div>`;
                  onceBtn('nx', next);
                };
              };
            });
        };
      }));
    }

    if (id === 'lowBP') {
      steps.push(next => moveHero(partMid(r(), 'brainart', 0.45), () => {
        say('Going <b>uphill</b> to the brain.');
        card(H(`<h2>Uphill to the brain</h2><p>Mia is dehydrated on a hot day, so she has less blood than normal and her pressure is low. Getting blood <b>up</b> to the brain takes enough pressure.</p>${vitals()}<div class="row"><button class="btn" id="stand" type="button">Mia stands up quickly</button></div><div id="out"></div>`));
        $('stand').onclick = () => {
          S.standT = 0; $('stand').disabled = true;
          setTimeout(() => {
            resolve();
            say('<b>Everything goes grey...</b>');
            $('out').innerHTML = `${vitals()}<div class="fb info">For a few seconds, blood pools in her legs and her pressure drops too low to push enough blood up to the brain. She feels <b>dizzy</b> and nearly faints.</div>`;
            mcq($('out'), 'What does the body do to fix it over the next few seconds?', shuffle([{ id: 'a', text: 'The heart beats faster and blood vessels squeeze tighter' }, { id: 'b', text: 'The heart slows down to rest' }, { id: 'c', text: 'The lungs breathe out more carbon dioxide' }, { id: 'd', text: 'The kidneys make more urine' }]), 'a',
              'Pressure sensors in the neck and chest notice the drop, and the nervous system speeds up the heart and tightens the blood vessels. That is homeostasis. Drinking water (to top up blood volume) and standing up slowly help too.', ok => { scoreQ(ok); next(); });
          }, 1800);
        };
      }));
    }

    if (id === 'anaemia') {
      steps.push(next => moveHero(partStart(r(), 'aorta') + 60, () => {
        say('Out into the aorta.');
        card(H(`<h2>Making up for it</h2>${vitals()}`));
        mcq(side, 'Each litre of this blood carries less oxygen. How does the body still deliver enough at rest?', shuffle([{ id: 'a', text: 'The heart beats faster, pumping more blood each minute' }, { id: 'b', text: 'The lungs make extra red blood cells' }, { id: 'c', text: 'The muscles stop using oxygen' }, { id: 'd', text: 'It doesn\'t need to: less oxygen is fine' }]), 'a',
          `The heart pumps more blood each minute (here about ${Math.round(S.sim.hr)} beats per minute instead of about 70). Red blood cells are made in the bone marrow, and making them needs iron.`, ok => {
            scoreQ(ok);
            card(H(`<h2>Cross-country training</h2><div class="row"><button class="btn" id="run" type="button">Make Priya run</button></div><div id="out"></div>`));
            $('run').onclick = () => {
              S.cond.activity = 'run'; resolve(); $('run').disabled = true;
              $('out').innerHTML = `${vitals()}${organLine('muscle')}<div class="fb info">Her heart is at full speed and still can't deliver enough oxygen to her muscles, so she tires quickly and can't keep up.</div><div class="row"><button class="btn" id="nx" type="button">Continue</button></div>`;
              onceBtn('nx', () => { S.cond.activity = 'rest'; resolve(); next(); });
            };
          });
      }));
    }

    // organ bed, then home
    steps.push(next => {
      const o = S.hero.organ, capName = o === 'heart' ? 'corcap' : o + 'cap';
      moveHero(partMid(r(), capName, 0.5), () => {
        const [x, y] = heroPos(); puff(x, y, 'o2', 'out'); puff(x, y, 'co2', 'in');
        S.hero.loadTo = Math.max(0.15, 1 - (typeof EXTRACT[o] === 'number' ? EXTRACT[o] : EXTRACT[o].rest) * 1.15);
        say(`Delivering oxygen to the <b>${PATH_NAMES[o].toLowerCase()}</b>.`);
        setTimeout(next, reduced ? 300 : 1500);
      });
    });
    steps.push(next => moveHero(r().len - 4, next));
    runSteps(steps, () => {
      say(null);
      card(`<div class="step">${name}</div><h2>What you saw</h2>${aboutHtml(condId, true)}
        <div class="row"><button class="btn" id="explore" type="button">Explore it in the Body explorer</button><button class="btn ghost" id="another" type="button">Another condition</button></div>
        <div class="row"><button class="btn ghost" id="normal" type="button">Normal lap</button></div>`);
      $('explore').onclick = () => { const keep = Object.assign({}, S.cond, { activity: 'rest' }); setMode('explore', keep); };
      $('another').onclick = conditionPicker;
      $('normal').onclick = () => { S.J.score = 0; S.J.asked = 0; standardLap(); };
    });
  }

  // ── body explorer ───────────────────────────────────────────────────────────
  function startExplore(keep) {
    S.mode = 'explore'; S.hero = null; S.hot = null; S.onHot = null; say(null); S.hideCauses = false; S.plaqueVisible = true;
    S.cond = Object.assign(M.defaults(), keep || {});
    resolve(); syncCellCount();
    renderExplore();
  }
  function renderExplore() {
    const c = S.cond;
    const condRow = (id, name, sub, extra) => `<label class="cond ${c[id] ? 'on' : ''}"><input type="checkbox" data-c="${id}" ${c[id] ? 'checked' : ''}><span><b>${name}</b><small>${sub}</small></span></label>${extra || ''}`;
    const plaqueOn = !!c.plaque;
    card(`<h2>Body explorer</h2>
      <p class="small muted">Change what the person is doing and add conditions. Watch the cells, the heart and the numbers.</p>
      <h3>Activity</h3>
      <div class="seg" role="group" aria-label="Activity">${Object.keys(M.ACTIVITIES).map(a => `<button type="button" data-act="${a}" aria-pressed="${c.activity === a}">${M.ACTIVITIES[a].name}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="btn ghost" id="standBtn" type="button">Stand up quickly</button></div>
      <h3>Conditions</h3>
      <div class="conds">
        ${condRow('plaqueOn', 'Clogged artery', 'Fatty plaque narrows an artery', plaqueOn ? `<div class="sub">Where: <select id="site">${Object.keys(M.PLAQUE_SITES).map(k => `<option value="${k}" ${c.plaque === k ? 'selected' : ''}>${M.PLAQUE_SITES[k].artery}</option>`).join('')}</select><br>
          Narrowed by <input type="range" id="narrow" min="0" max="95" step="5" value="${Math.round(Math.min(0.95, c.narrow) * 100)}" ${c.narrow >= 0.999 ? 'disabled' : ''}> <b id="nv">${c.narrow >= 0.999 ? '100' : Math.round(c.narrow * 100)}%</b><br>
          <label><input type="checkbox" id="clot" ${c.narrow >= 0.999 ? 'checked' : ''}> A blood clot blocks it completely</label></div>` : '')}
        ${condRow('hardened', 'Hardened arteries', 'Stiff artery walls')}
        ${condRow('weak', 'Weak heart', 'Heart muscle can\'t squeeze properly')}
        ${condRow('highBP', 'High blood pressure', 'Small arteries too narrow and tight')}
        ${condRow('lowBP', 'Low blood pressure', 'For example from dehydration')}
        ${condRow('anaemia', 'Anaemia', 'Less haemoglobin to carry oxygen')}
      </div>
      <h3>How the person feels</h3><ul class="symptoms" id="sym"></ul>
      <div id="abouts"></div>`);
    if (plaqueOn) side.querySelector('[data-c="plaqueOn"]').checked = true, side.querySelector('[data-c="plaqueOn"]').closest('.cond').classList.add('on');
    side.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => { S.cond.activity = b.dataset.act; resolve(); renderExplore(); }; });
    $('standBtn').onclick = () => { S.standT = 0; };
    side.querySelectorAll('[data-c]').forEach(inp => {
      inp.onchange = () => {
        const k = inp.dataset.c;
        if (k === 'plaqueOn') { S.cond.plaque = inp.checked ? 'heart' : null; S.cond.narrow = inp.checked ? 0.6 : 0; }
        else S.cond[k] = inp.checked;
        resolve(); syncCellCount(); renderExplore();
      };
    });
    if (plaqueOn) {
      $('site').onchange = e => { S.cond.plaque = e.target.value; resolve(); renderExplore(); };
      $('narrow').oninput = e => { S.cond.narrow = e.target.value / 100; $('nv').textContent = e.target.value + '%'; resolve(); liveUpdate(); };
      $('clot').onchange = e => { S.cond.narrow = e.target.checked ? 1 : 0.7; resolve(); renderExplore(); };
    }
    liveUpdate();
  }

  // numbers card, symptoms, maths: refreshed a few times a second
  function liveUpdate() {
    if (!S.sim) return;
    const r = S.sim;
    if (S.mode === 'explore') {
      const sym = $('sym');
      if (sym) {
        const html = r.symptoms.map(s => `<li class="${s.severe ? 'severe' : ''}">${esc(s.text)}</li>`).join('');
        if (sym.innerHTML !== html) sym.innerHTML = html;
      }
      const ab = $('abouts');
      if (ab) {
        const ids = ['plaque', 'hardened', 'weak', 'highBP', 'lowBP', 'anaemia'].filter(k => k === 'plaque' ? S.cond.plaque : S.cond[k]);
        const key = ids.join(',');
        if (ab.dataset.k !== key) { ab.dataset.k = key; ab.innerHTML = ids.map(k => aboutHtml(k, false)).join(''); }
      }
    }
    if (S.mode !== 'mystery') {
      const cat = M.bpCategory(r.sys, r.dia);
      numbersCard.innerHTML = `<h2>Numbers</h2>
        <div class="read">
          <div><small>Heart rate</small><b>${Math.round(r.hr)}</b><small>beats per minute</small></div>
          <div><small>Blood pressure</small><b>${Math.round(r.sys)}/${Math.round(r.dia)}</b><small>mmHg <span class="tag ${cat}">${cat.replace('-', ' ')}</span></small></div>
          <div><small>Blood pumped</small><b>${r.co.toFixed(1)}</b><small>litres per minute</small></div>
          <div><small>Each beat</small><b>${Math.round(r.sv)}</b><small>mL of blood</small></div>
          <div><small>Oxygen in blood leaving the lungs</small><b>${Math.round(r.sat * 100)}%</b><small>of haemoglobin full</small></div>
          <div><small>Heart workload</small><b>${r.workload.toFixed(1)}×</b><small>a healthy heart at rest</small></div>
        </div>
        <h3>Oxygen reaching each organ</h3>
        <div class="bars">${ORGAN_IDS.map(id => { const o = r.organ[id], b = M.band(o.status); return `<div class="bar"><span>${PATH_NAMES[id]}</span><span class="track"><span class="fill ${b}" style="width:${Math.round(o.status * 100)}%"></span></span><span>${Math.round(o.status * 100)}%</span></div>`; }).join('')}</div>
        <p class="small muted">100% = the organ gets all the oxygen it needs for what the person is doing.</p>`;
    }
    const mc = $('mathsCard');
    if (mc && layerOn('maths')) {
      const pl = S.cond.plaque && S.cond.narrow < 0.999 ? Math.pow(1 - S.cond.narrow, 4) : null;
      mc.innerHTML = `<h2>The maths behind it</h2>
        <p><b>Blood pumped per minute</b> = heart rate × blood per beat: <code>${Math.round(r.hr)} × ${Math.round(r.sv)} mL = ${r.co.toFixed(1)} L/min</code></p>
        <p><b>Average pressure</b> ≈ blood pumped × resistance of the vessels: <code>${r.co.toFixed(1)} × ${r.tpr.toFixed(1)} ≈ ${Math.round(r.map)} mmHg</code>. Narrow, tight vessels have a high resistance.</p>
        <p><b>Pulse pressure</b> (top number − bottom number) = blood per beat ÷ stretchiness of the arteries: <code>${Math.round(r.sys)} − ${Math.round(r.dia)} = ${Math.round(r.pp)} mmHg</code>. Stiff arteries are less stretchy, so this gap grows.</p>
        <p><b>Oxygen delivered</b> = blood pumped × oxygen per litre: <code>${r.co.toFixed(1)} L × ${Math.round(r.cao2)} mL = ${Math.round(r.co * r.cao2)} mL per minute</code></p>
        <p><b>Narrowed tubes:</b> flow through a tube depends on its radius to the power of 4. Halve the width and only 1/16 of the blood gets through, if nothing else changes.${pl != null ? ` This plaque leaves ${Math.round((1 - S.cond.narrow) * 100)}% of the width, so on its own it would let through about ${(pl * 100).toFixed(pl < 0.01 ? 2 : 1)}%. The organ opens up its other small vessels to make up some of the difference, which is why small plaques cause no symptoms.` : ''}</p>`;
    }
  }

  // ── mystery patients ────────────────────────────────────────────────────────
  const ANSWER_NAMES = { plaque: 'Clogged artery', hardened: 'Hardened arteries', weak: 'Weak heart', highBP: 'High blood pressure', lowBP: 'Low blood pressure', anaemia: 'Anaemia' };
  function startMystery() {
    S.mode = 'mystery'; S.hero = null; S.hot = null; say(null);
    S.MQ = { list: shuffle(M.PATIENTS).slice(0, 5), i: 0, score: 0 };
    numbersCard.innerHTML = '<h2>Numbers</h2><p class="small muted">In this activity, you find the numbers by running tests on each patient.</p>';
    nextPatient();
  }
  function nextPatient() {
    const Q = S.MQ;
    if (Q.i >= Q.list.length) return mysteryDone();
    const p = Q.list[Q.i];
    S.cond = Object.assign(M.defaults(), p.cond); S.hideCauses = true; S.plaqueVisible = false; S.standT = -1;
    resolve(); syncCellCount();
    card(`<div class="step">Patient ${Q.i + 1} of ${Q.list.length} · right first time: ${Q.score}</div><h2>Mystery patient</h2>
      <div class="patient"><div class="who">${esc(p.who)}</div><p style="margin:4px 0 0">${esc(p.story)}</p></div>
      <h3>Run some tests</h3><div class="tests">
        <button class="btn ghost" type="button" data-t="rest">Measure pulse and blood pressure at rest</button>
        <button class="btn ghost" type="button" data-t="walk">Walk on a treadmill</button>
        <button class="btn ghost" type="button" data-t="run">Run on a treadmill</button>
        <button class="btn ghost" type="button" data-t="stand">Lie down, then stand up quickly</button>
      </div><div id="obs"></div><div id="dx"></div>`);
    side.querySelectorAll('[data-t]').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.t;
        if (t === 'stand') {
          S.cond.activity = 'rest'; S.standT = 0;
          setTimeout(() => { resolve(); addObs('Stood up quickly', S.sim); }, 1700);
        } else { S.cond.activity = t; S.standT = -1; resolve(); addObs({ rest: 'At rest', walk: 'Walking', run: 'Running' }[t], S.sim); }
        b.disabled = true;
        showDx();
      };
    });
    function addObs(label, r) {
      const sym = r.symptoms.filter(s => s.id !== 'silent').map(s => esc(s.text)).join(' ');
      $('obs').insertAdjacentHTML('beforeend', `<div class="obs"><b>${label}:</b> heart rate ${Math.round(r.hr)}, blood pressure ${Math.round(r.sys)}/${Math.round(r.dia)}. ${sym}</div>`);
    }
    function showDx() {
      if ($('dx').childElementCount) return;
      mcq($('dx'), 'What is the most likely problem?', shuffle(M.ANSWERS.map(a => ({ id: a, text: ANSWER_NAMES[a] }))), p.answer, explainPatient(p), ok => {
        if (ok) Q.score++;
        Q.i++; S.cond.activity = 'rest'; nextPatient();
      });
      const box = $('dx');
      const btns = box.querySelectorAll('.choice');
      btns.forEach(b => b.addEventListener('click', () => { S.plaqueVisible = true; S.hideCauses = false; }));
    }
  }
  function explainPatient(p) {
    const C = M.CONDITIONS[p.answer];
    const clue = {
      hardened: 'The clue: the top number is high (about 155) but the bottom number is normal or low. That big gap is what stiff arteries do.',
      coronary: 'The clue: chest pain only when the heart works hard, easing with rest. A narrowed coronary artery supplies enough at rest but not during exercise.',
      weak: 'The clues: fast heart rate at rest, breathless with little effort, swollen ankles, and a past heart attack.',
      highbp: 'The clue: both numbers are high at rest (about 143/96) and Sam feels fine. High blood pressure is usually silent.',
      lowbp: 'The clues: low blood pressure at rest, a fast heart rate, and a big drop on standing up that makes her dizzy. Dehydration lowers blood volume.',
      leg: 'The clue: pain in one calf when walking that eases with rest. A narrowed leg artery can\'t deliver the extra blood walking muscles need.',
      anaemia: 'The clues: pale, tired, fast heart rate at rest, can\'t keep up running, and a low-iron diet. Blood pressure is normal.'
    }[p.id];
    return `${clue} <br><br><b>${C.name}:</b> ${C.what}`;
  }
  function mysteryDone() {
    S.hideCauses = false; S.plaqueVisible = true; S.cond = M.defaults(); resolve(); syncCellCount();
    card(`<h2>Clinic closed</h2><p>Right first time: <b>${S.MQ.score}</b> of ${S.MQ.list.length}.</p><p>Doctors work like this: they ask about symptoms, run tests (like blood pressure and exercise tests), and match the pattern to what each condition does to the circulatory system.</p><div class="row"><button class="btn" id="more" type="button">More patients</button><button class="btn ghost" id="exp" type="button">Body explorer</button></div>`);
    $('more').onclick = startMystery;
    $('exp').onclick = () => setMode('explore');
  }

  // ── modes and start ─────────────────────────────────────────────────────────
  const START_TEXT = {
    journey: ['You are a red blood cell', 'Your job is to carry oxygen from the lungs to the rest of the body. You will steer yourself around the heart, lungs and body, and decide what to pick up and drop off on the way.'],
    explore: ['Body explorer', 'Watch thousands of red blood cells flow around the body. Change what the person is doing, add conditions like clogged arteries or a weak heart, and see what changes.'],
    mystery: ['Mystery patients', 'Five patients have come to the clinic. Read their stories, run some tests, and work out what is wrong with each one\'s circulatory system.']
  };
  function setMode(mode, keep) {
    S.mode = mode; S.standT = -1; S.highlight = [];
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === mode ? 'page' : 'false'));
    numbersCard.style.display = '';
    const p = new URLSearchParams(location.search); p.set('mode', mode); if (mode !== 'journey') p.delete('condition');
    history.replaceState(null, '', location.pathname + '?' + p.toString());
    if (mode === 'journey') startJourney();
    else if (mode === 'explore') startExplore(keep);
    else startMystery();
    if (!S.started) { $('startTitle').textContent = START_TEXT[mode][0]; $('startText').textContent = START_TEXT[mode][1]; }
  }
  document.querySelectorAll('nav.tabs button').forEach(b => { b.onclick = () => setMode(b.dataset.mode); });
  $('startBtn').onclick = () => { S.started = true; S.running = true; $('startOverlay').hidden = true; $('pauseBtn').textContent = 'Pause'; };
  $('pauseBtn').onclick = () => {
    if (!S.started) return;
    S.running = !S.running; $('pauseBtn').textContent = S.running ? 'Pause' : 'Play';
  };
  window.addEventListener('layerchange', () => liveUpdate());

  const m0 = params.get('mode');
  setMode(['journey', 'explore', 'mystery'].includes(m0) ? m0 : 'journey');
  requestAnimationFrame(frame);

  window.CircLab = { state: S, setMode };
})();
