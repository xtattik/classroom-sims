// Breathing Lab app: breathing animation, the guided journey, the body explorer and mystery patients.
(function () {
  'use strict';
  const M = window.BreathModel, D = window.BreathDraw;
  const $ = id => document.getElementById(id);
  const canvas = $('stage'), ctx = canvas.getContext('2d');
  const side = $('side'), numbersCard = $('numbersCard'), bubble = $('bubble');
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = D.ROUTE;

  const S = {
    mode: 'journey', cond: M.defaults(), sim: null,
    running: false, started: false, t: 0, phase: 0, full: 0, crowd: [], trace: [],
    hero: null, J: null, scene: 'nose', insetTitle: '', insetSub: '', hideCauses: false, hot: null, hotState: {},
    swallowT: -1, highlight: []
  };

  // ── canvas size ─────────────────────────────────────────────────────────────
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = D.W * dpr; canvas.height = D.H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit(); window.addEventListener('resize', fit);

  function resolve() { S.sim = M.solve(S.cond); }

  // ── close-up scenes ─────────────────────────────────────────────────────────
  const SCENE_INFO = {
    nose: ['Inside the nasal cavity', 'Hairs and sticky mucus trap dust'],
    epiglottis: ['The back of the throat', 'The trachea (air) and oesophagus (food)'],
    trachea: ['The lining of the trachea', 'Cilia sweep mucus up towards the throat'],
    bronchiole: ['A bronchiole, cut across', 'A ring of smooth muscle wraps around it'],
    alveolus: ['Alveoli and a capillary', 'Oxygen diffuses in, carbon dioxide diffuses out'],
    diaphragm: ['The chest', 'Muscles change the size of the chest']
  };
  const SCENE_KEYS = {
    nose: [{ c: D.COL.o2, t: 'Oxygen' }, { c: D.COL.dust, t: 'Dust and germs' }, { c: 'rgba(190,220,140,.9)', t: 'Mucus' }],
    epiglottis: [{ c: D.COL.o2, t: 'Oxygen' }, { c: '#c98a3a', t: 'Food being swallowed' }, { c: '#ffb3c1', t: 'Epiglottis (a flap)' }],
    trachea: [{ c: '#fff3c4', t: 'Cilia (tiny hairs that beat)' }, { c: 'rgba(190,220,140,.9)', t: 'Mucus, with trapped dust' }, { c: 'rgba(255,255,255,.7)', t: 'Goblet cells (make mucus)' }],
    bronchiole: [{ c: '#ff6b4a', t: 'Smooth muscle (orange when tight)' }, { c: '#f2b4c2', t: 'Lining' }, { c: 'rgba(190,220,140,.9)', t: 'Mucus' }],
    alveolus: [{ c: D.COL.o2, t: 'Oxygen, into the blood' }, { c: D.COL.co2, t: 'Carbon dioxide, out of the blood' }, { c: '#ff4a3a', t: 'Red blood cells' }],
    diaphragm: [{ c: '#c45a6e', t: 'Diaphragm (a sheet of muscle)' }, { c: 'rgba(240,168,184,.9)', t: 'Lungs' }]
  };
  function setScene(id) { S.scene = id; }

  // ── breathing cycle ─────────────────────────────────────────────────────────
  // Fraction of each breath spent breathing in: smaller when the breath out is slow (narrow or floppy airways).
  function inFrac() {
    const p = S.sim.parts;
    const ease = Math.min(1, p.width * p.width * (0.35 + 0.65 * p.stretch));
    return 0.4 * (0.55 + 0.45 * ease);
  }
  function fullAt(ph) {
    const f = inFrac(), e = x => 0.5 - 0.5 * Math.cos(Math.PI * x);
    return ph < f ? e(ph / f) : 1 - e((ph - f) / (1 - f));
  }
  function residual() { return S.cond.emphysema && !S.hideCauses ? 3.6 : S.cond.emphysema ? 3.6 : 2.4; }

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
    resolve();
    const period = 60 / S.sim.rate;
    const prev = S.phase;
    S.phase = (S.phase + dt / period) % 1;
    S.full = fullAt(S.phase);
    const inhaling = S.phase < inFrac();
    if (S.swallowT >= 0) { S.swallowT += dt; if (S.swallowT > 2.6) S.swallowT = -1; }
    stepCrowd(dt, period, inhaling);
    stepHero(dt);
    S.traceT = (S.traceT || 0) + dt;
    if (S.traceT >= 0.05) { S.traceT = 0; S.trace.push(residual() + S.full * S.sim.tidal); if (S.trace.length > 420) S.trace.shift(); }
    if (Math.floor(S.t * 4) !== Math.floor((S.t - dt) * 4)) liveUpdate();
    if (prev > S.phase) S.breaths = (S.breaths || 0) + 1;
  }

  // The crowd of molecules: oxygen comes in on each breath in, carbon dioxide goes out on each breath out.
  function stepCrowd(dt, period, inhaling) {
    const f = inFrac(), p = S.sim.parts;
    const flow = Math.min(1.2, 0.35 + 0.65 * p.width * p.width);
    const vIn = 600 / (f * period) * 0.85 * flow, vOut = 600 / ((1 - f) * period) * 0.85 * flow;
    const busy = S.mode === 'mystery' ? 0.6 : 1;
    if (inhaling) {
      const n = (S.cond.activity === 'run' ? 26 : S.cond.activity === 'walk' ? 20 : 14) * flow * busy * dt;
      spawn(n, 'o2');
      const dirt = S.cond.air === 'smoke' ? 10 : S.cond.air === 'pollen' ? 6 : 1.2;
      spawn(dirt * dt, 'dust');
    }
    spawn(M.ACTIVITIES[S.cond.activity].use * 2.2 * busy * dt, 'co2');
    S.crowd.forEach(m => {
      const r = D.CROWD[m.r];
      if (m.kind === 'dust') {
        if (m.stuck == null) { m.d += (inhaling ? vIn : -vOut * 0.3) * m.j * dt; if (m.d > m.stopAt) m.stuck = m.d; }
        else m.life -= dt * 0.25;
        if (m.d < 0) m.life = 0;
        return;
      }
      if (m.kind === 'o2') m.d += (inhaling ? vIn : -vOut * 0.2) * m.j * dt;
      else m.d += (inhaling ? vIn * 0.2 : -vOut) * m.j * dt;
      if (m.d >= r.len) {
        if (m.kind === 'o2') { m.life = 0; } else m.d = r.len;
      }
      if (m.d < 0) m.life = 0;
    });
    S.crowd = S.crowd.filter(m => m.life > 0);
  }
  function spawn(n, kind) {
    let k = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    while (k-- > 0 && S.crowd.length < 220) {
      const r = Math.floor(Math.random() * D.CROWD.length), route = D.CROWD[r];
      const m = { r, kind, j: 0.8 + Math.random() * 0.4, life: 1, side: (Math.random() - 0.5) * 8 };
      if (kind === 'co2') m.d = route.len - Math.random() * 6;
      else m.d = Math.random() * 10;
      if (kind === 'dust') {
        // most dust is caught in the nose; a little reaches the trachea mucus (more if the cilia are broken)
        const nose = D.partOf(route, 'nose');
        m.stopAt = Math.random() < 0.8 ? nose.start + Math.random() * (nose.end - nose.start) : nose.end + 40 + Math.random() * 120;
      }
      S.crowd.push(m);
    }
  }

  function draw() {
    if (!S.sim) resolve();
    const showParts = S.hideCauses ? M.parts(M.defaults()) : S.sim.parts;
    const info = SCENE_INFO[S.scene] || SCENE_INFO.alveolus;
    const sw = S.swallowT < 0 ? 0 : S.swallowT < 0.5 ? S.swallowT / 0.5 : S.swallowT < 2 ? 1 : Math.max(0, 1 - (S.swallowT - 2) / 0.6);
    D.render(ctx, {
      t: S.t, full: S.full, parts: showParts, swallow: sw, scene: S.scene,
      insetTitle: S.insetTitle || info[0], insetSub: S.insetSub || (S.scene === 'diaphragm' ? (S.phase < inFrac() ? 'Breathing in: the diaphragm contracts and moves down' : 'Breathing out: the diaphragm relaxes and moves up') : info[1]), key: S.hideCauses ? [] : SCENE_KEYS[S.scene],
      hideInset: S.hideCauses, smoke: S.cond.air === 'smoke' || S.cond.smoker, highlight: S.highlight, breathingIn: S.phase < inFrac()
    });
    S.crowd.forEach(m => {
      const r = D.CROWD[m.r];
      let [x, y] = D.at(r, m.kind === 'dust' && m.stuck != null ? m.stuck : m.d);
      const nearTop = m.d < 220; // spread across the wide upper tubes
      if (nearTop) x += m.side * 0.8;
      ctx.globalAlpha = Math.max(0, Math.min(1, m.life));
      D.molecule(ctx, x, y, m.kind, false);
      ctx.globalAlpha = 1;
    });
    if (S.hero && S.mode === 'journey' && !S.hero.hidden) {
      const [x, y] = heroPos();
      D.molecule(ctx, x + (S.hero.dx || 0), y + (S.hero.dy || 0), S.hero.kind, true);
    }
    if (layerOn('labels')) D.labels(ctx);
    if (S.hot) S.hot.forEach(id => D.hotRing(ctx, D.HOTSPOTS[id], S.t, S.hotState[id]));
    if (layerOn('graph')) drawTrace();
    placeBubble();
  }
  function layerOn(name) { return window.Layers ? window.Layers.isOn(name) : name === 'labels'; }

  function drawTrace() {
    const tc = $('trace'); if (!tc || !tc.offsetParent) return;
    const g = tc.getContext('2d'), w = tc.width, h = tc.height;
    g.clearRect(0, 0, w, h);
    const lo = 2, hi = 5, y = v => h - 10 - (v - lo) / (hi - lo) * (h - 20);
    g.strokeStyle = '#26314d'; g.lineWidth = 1; g.font = '12px system-ui'; g.fillStyle = '#7f8db0';
    [2, 3, 4, 5].forEach(v => { g.beginPath(); g.moveTo(34, y(v)); g.lineTo(w, y(v)); g.stroke(); g.fillText(v + ' L', 2, y(v) + 4); });
    g.strokeStyle = '#7fe9ff'; g.lineWidth = 2.5; g.beginPath();
    S.trace.forEach((v, i) => { const x = 34 + (i / 420) * (w - 34); i ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); });
    g.stroke();
    g.fillStyle = '#dfe6f5'; g.font = '600 13px system-ui';
    g.fillText(`${Math.round(S.sim.rate)} breaths/min · ${S.sim.tidal.toFixed(1)} L each`, w - 230, 18);
  }

  // ── speech bubble ───────────────────────────────────────────────────────────
  function placeBubble() {
    if (bubble.hidden || !S.bubbleAt) return;
    const rect = canvas.getBoundingClientRect(), wrap = $('stagewrap').getBoundingClientRect();
    const [x, y] = typeof S.bubbleAt === 'function' ? S.bubbleAt() : S.bubbleAt;
    const sx = rect.width / D.W;
    let px = x * sx + rect.left - wrap.left, py = y * sx + rect.top - wrap.top - 18;
    const bw = bubble.offsetWidth;
    px = Math.max(bw / 2 + 6, Math.min(rect.width - bw / 2 - 6, px));
    if (py - bubble.offsetHeight < 4) py = bubble.offsetHeight + 4;
    bubble.style.left = px + 'px'; bubble.style.top = py + 'px';
  }
  function say(html, at) { if (!html) { bubble.hidden = true; S.bubbleAt = null; return; } bubble.innerHTML = html; bubble.hidden = false; S.bubbleAt = at || heroPos; }
  function heroPos() { return D.at(R, S.hero.d); }

  // clicks on the stage
  function stageXY(ev) {
    const rect = canvas.getBoundingClientRect();
    return [(ev.clientX - rect.left) / rect.width * D.W, (ev.clientY - rect.top) / rect.height * D.H];
  }
  function hotAt(x, y) {
    let best = null, bd = 1e9;
    (S.hot || []).forEach(id => { const h = D.HOTSPOTS[id], d = Math.hypot(h.x - x, h.y - y); if (d < h.r + 10 && d < bd) { bd = d; best = id; } });
    return best;
  }
  canvas.addEventListener('click', ev => { if (!S.hot || !S.onHot) return; const id = hotAt(...stageXY(ev)); if (id) S.onHot(id); });
  canvas.addEventListener('mousemove', ev => { canvas.style.cursor = S.hot && hotAt(...stageXY(ev)) ? 'pointer' : ''; });

  // ── hero (the student's molecule) ───────────────────────────────────────────
  function stepHero(dt) {
    const h = S.hero; if (!h || S.mode !== 'journey' || h.target == null) return;
    const inhaling = S.phase < inFrac();
    const p = S.sim.parts;
    let v = 70 * (h.dir > 0 ? (inhaling ? 1.4 : 0.6) : (inhaling ? 0.6 : 1.4));
    if (D.partOf(R, 'bronchioles').start < h.d) v *= Math.max(0.45, p.width);
    h.d += h.dir * v * dt;
    if ((h.dir > 0 && h.d >= h.target) || (h.dir < 0 && h.d <= h.target)) {
      h.d = h.target; h.target = null;
      const f = h.onArrive; h.onArrive = null; if (f) f();
    }
  }
  function moveHero(target, then) {
    S.hero.dir = target >= S.hero.d ? 1 : -1;
    S.hero.target = target; S.hero.onArrive = then;
    if (Math.abs(S.hero.d - target) < 0.5) { S.hero.target = null; S.hero.onArrive = null; then(); }
  }
  function partD(name, f) { const p = D.partOf(R, name); return p.start + (p.end - p.start) * (f == null ? 0.5 : f); }

  // ── UI helpers ──────────────────────────────────────────────────────────────
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function card(html) { side.innerHTML = html; }
  function lapHeader(extra) { return `<div class="step">${S.J.title}${extra ? ' · ' + extra : ''}</div>`; }
  function travelling(text) { card(`${S.J ? lapHeader() : ''}<h2>On the move</h2><p class="muted">${text || 'Follow your molecule: the one with the white ring.'}</p>`); }
  function scoreQ(right) { S.J.asked++; if (right) S.J.score++; }
  function btn(container, label, fn, ghost) {
    const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.innerHTML = label;
    b.onclick = () => { b.disabled = true; fn(); };
    row.appendChild(b); container.appendChild(row);
    return b;
  }
  function addHtml(container, html) { const d = document.createElement('div'); d.innerHTML = html; container.appendChild(d); return d; }

  // Multiple choice. opts: [{id, text}] (shuffled here), correct: id or array (multi-select), then(right) after Continue.
  function mcq(container, q, opts, correct, explain, then, multi) {
    const box = document.createElement('div');
    box.innerHTML = `<p class="q">${q}</p>${multi ? '<p class="small muted">Choose all that apply.</p>' : ''}<div class="choices"></div><div class="fbx"></div><div class="row"><button class="btn" type="button" data-check ${multi ? '' : 'hidden'}>Check</button></div>`;
    container.appendChild(box);
    const list = box.querySelector('.choices'), fb = box.querySelector('.fbx'), checkBtn = box.querySelector('[data-check]');
    const sel = new Set();
    let done = false;
    shuffle(opts).forEach(o => {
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
  // "Click the right place": rings on the stage, plus buttons for the same places.
  const WRONG = {
    oeso: 'That is the oesophagus, the food pipe. It goes to the stomach, not the lungs.',
    mouth: 'You are already past the mouth.',
    nose: 'You have already come through the nose.',
    diaphragm: 'The diaphragm is a sheet of muscle under the lungs. Air never goes into it.',
    trachea: 'You have just come down the trachea.',
    alveoli: 'Not yet: the air has to go through the bronchi and bronchioles first.',
    bronchioles: 'The bronchioles come after the bronchi. The trachea splits into two bigger tubes first.'
  };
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
      const b = list.querySelector(`[data-id="${id}"]`);
      if (id === correct) {
        S.hotState[id] = 'right'; if (b) b.classList.add('right');
        list.querySelectorAll('.choice').forEach(x => { x.disabled = true; });
        fb.innerHTML = `<div class="fb good"><b>${tries === 1 ? 'Yes!' : 'Got it.'}</b> ${explain}</div>`;
        const go = document.createElement('button'); go.className = 'btn'; go.type = 'button'; go.textContent = 'Continue';
        go.onclick = () => { go.disabled = true; S.hot = null; S.onHot = null; then(tries === 1); };
        box.querySelector('.row').appendChild(go); go.focus({ preventScroll: true });
      } else {
        S.hotState[id] = 'wrong'; if (b) { b.classList.add('wrong'); b.disabled = true; }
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
  function runSteps(steps, done) {
    let i = 0;
    const go = () => { S.highlight = []; S.hot = null; if (i >= steps.length) return done(); say(null); steps[i++](go); };
    go();
  }
  function stop(title, sub) { card(`${lapHeader(sub)}<h2>${title}</h2>`); return side; }

  // ── the guided journey ──────────────────────────────────────────────────────
  function startJourney() {
    S.mode = 'journey'; S.hideCauses = false;
    S.J = { title: 'Journey', score: 0, asked: 0 };
    const c = params.get('condition');
    if (c && LAP_CONDS.some(x => x.id === c)) { conditionLap(c); return; }
    standardLap();
  }
  function resetHero(kind, d) { S.hero = { kind, d: d || 0, dir: 1, target: null }; }

  function standardLap() {
    S.cond = M.defaults(); resolve();
    S.J.title = 'The journey of a breath'; S.J.score = 0; S.J.asked = 0;
    resetHero('o2', 0); setScene('nose');
    S.insetTitle = ''; S.insetSub = '';
    card(`${lapHeader()}<h2>Breathe in!</h2><p>You are an oxygen molecule in the air, just outside a nostril. Air is about 21% oxygen.</p><p class="muted">Watch the chest: when the diaphragm moves down, the lungs fill and air rushes in. In you go!</p>`);
    btn(side, 'Go in through the nose', () => runSteps(JOURNEY, journeyDone));
  }

  const JOURNEY = [
    // 1. nose
    next => {
      travelling('Air comes in through the nostrils into the nasal cavity.');
      moveHero(partD('nose', 0.55), () => {
        setScene('nose'); say('Hairy in here!');
        const c = stop('The nasal cavity', 'Stop 1 of 7');
        addHtml(c, '<p>The nose is the best way in for air. Look at the close-up: hairs and sticky mucus line the passage.</p>');
        mcq(c, 'What does the nasal cavity do to the air before it reaches the lungs?', [
          { id: 'trap', text: 'Traps dust and germs in hairs and mucus' }, { id: 'warm', text: 'Warms the air' },
          { id: 'wet', text: 'Moistens (adds water vapour to) the air' }, { id: 'o2', text: 'Adds extra oxygen to the air' },
          { id: 'co2', text: 'Removes carbon dioxide from the air' }
        ], ['trap', 'warm', 'wet'], 'The nose cleans, warms and moistens the air. Cold, dry, dirty air irritates the delicate airways deeper down. Breathing through your mouth skips most of this. The nose can\'t change how much oxygen is in the air.', ok => { scoreQ(ok); next(); }, true);
      });
    },
    // 2. throat and epiglottis
    next => {
      travelling('Down the back of the throat (the pharynx). Food and air both pass through here.');
      moveHero(partD('throat', 0.85), () => {
        setScene('epiglottis'); say('Two ways to go...');
        const c = stop('The back of the throat', 'Stop 2 of 7');
        addHtml(c, '<p>Two tubes start here. One goes to the lungs and one goes to the stomach.</p>');
        clickQ(c, 'Which tube should an oxygen molecule go down?', ['trachea', 'oeso'], 'trachea', 'The trachea (windpipe) is at the front of the neck and carries air. The oesophagus behind it carries food to the stomach.', ok => {
          scoreQ(ok);
          card(`${lapHeader('Stop 2 of 7')}<h2>Watch out: a swallow!</h2><p>The person is about to swallow some food. Watch the flap at the top of the trachea in the close-up.</p>`);
          btn(side, 'Swallow', () => {
            S.swallowT = 0;
            setTimeout(() => {
              mcq(side, 'What does the epiglottis do?', [
                { id: 'close', text: 'Closes over the trachea when you swallow, so food goes down the oesophagus' },
                { id: 'pump', text: 'Pumps air down into the lungs' }, { id: 'voice', text: 'Vibrates to make your voice' },
                { id: 'filter', text: 'Filters germs out of the air' }
              ], 'close', 'The epiglottis is a flap of cartilage. It folds down over the trachea each time you swallow. If food or drink "goes down the wrong way", a cough reflex blasts it back out. (Your voice comes from the voice box, the larynx, just below.)', ok2 => { scoreQ(ok2); next(); });
            }, reduced ? 600 : 2700);
          });
        });
      });
    },
    // 3. trachea
    next => {
      travelling('Into the trachea, the windpipe.');
      moveHero(partD('trachea', 0.45), () => {
        setScene('trachea'); say('It\'s moving!');
        const c = stop('The trachea', 'Stop 3 of 7');
        addHtml(c, '<p>The close-up shows the inside lining. Tiny hairs called <b>cilia</b> beat back and forth under a layer of <b>mucus</b>.</p>');
        mcq(c, 'What do the mucus and cilia do?', [
          { id: 'escalator', text: 'Mucus traps dust and germs; cilia sweep it up to the throat to be swallowed or coughed out' },
          { id: 'absorb', text: 'Cilia absorb oxygen into the blood' },
          { id: 'push', text: 'Cilia push air down into the lungs' },
          { id: 'kill', text: 'Mucus digests the oxygen so it can be used' }
        ], 'escalator', 'Mucus is made by goblet cells. Dust and germs that got past the nose stick to it, and the cilia sweep it up and out like an escalator, a few millimetres every minute. You swallow it without noticing. Smoking paralyses the cilia, which matters later.', ok => {
          scoreQ(ok);
          mcq(side, 'The trachea has C-shaped rings of cartilage (the pale stripes). What are they for?', [
            { id: 'open', text: 'They hold the trachea open so it doesn\'t collapse when you breathe in' },
            { id: 'squeeze', text: 'They squeeze to push air along' },
            { id: 'sound', text: 'They make sounds when you talk' }
          ], 'open', 'Like the rings in a vacuum cleaner hose, they keep the tube open. The back of each ring is open, so the oesophagus behind can bulge when you swallow.', ok2 => { scoreQ(ok2); next(); });
        });
      });
    },
    // 4. split into bronchi
    next => {
      travelling('Down the trachea, into the chest.');
      moveHero(D.partOf(R, 'trachea').end, () => {
        setScene('trachea');
        const c = stop('A fork in the road', 'Stop 4 of 7');
        clickQ(c, 'The trachea splits in two. What are the two tubes called?', ['bronchi', 'bronchioles', 'alveoli', 'oeso'], 'bronchi', 'The trachea splits into two <b>bronchi</b> (one is a bronchus): one to each lung. They have cartilage too, and the same cilia and mucus lining.', ok => { scoreQ(ok); next(); });
      });
    },
    // 5. bronchioles
    next => {
      travelling('Into the right bronchus, then smaller and smaller branches.');
      moveHero(partD('bronchioles', 0.55), () => {
        setScene('bronchiole'); say('Tiny tubes everywhere');
        const c = stop('The bronchioles', 'Stop 5 of 7');
        addHtml(c, '<p>The bronchi keep branching into thinner and thinner tubes called <b>bronchioles</b>. Each lung has tens of thousands. In the close-up, see the ring of <b>smooth muscle</b> around this one. Remember it for asthma.</p>');
        mcq(c, 'Why do the airways branch again and again?', [
          { id: 'reach', text: 'To carry air to millions of alveoli all through the lungs, giving a huge surface area' },
          { id: 'slow', text: 'To slow the air down so it stays longer' },
          { id: 'store', text: 'To store spare air for later' },
          { id: 'clean', text: 'Because each branch filters out a different gas' }
        ], 'reach', 'The branching tree delivers air to about 300 to 500 million alveoli. Spread flat, their surface would cover about 70 m², a bit less than a badminton court, all packed inside your chest.', ok => { scoreQ(ok); next(); });
      });
    },
    // 6. alveolus
    next => {
      travelling('The end of the line: an alveolus, a tiny air sac.');
      moveHero(R.len - 1, () => {
        setScene('alveolus'); say('Made it!');
        const c = stop('An alveolus', 'Stop 6 of 7');
        addHtml(c, '<p>You are in an alveolus. A capillary full of red blood cells runs right past its wall. Gases move by <b>diffusion</b>: from where there is lots of them to where there is less.</p>');
        mcq(c, 'Which way do the gases go? Choose two.', [
          { id: 'o2in', text: 'Oxygen diffuses from the alveolus into the blood' }, { id: 'o2out', text: 'Oxygen diffuses from the blood into the alveolus' },
          { id: 'co2in', text: 'Carbon dioxide diffuses from the alveolus into the blood' }, { id: 'co2out', text: 'Carbon dioxide diffuses from the blood into the alveolus' }
        ], ['o2in', 'co2out'], 'Fresh air in the alveolus has more oxygen than the blood arriving from the body, so oxygen diffuses in. The blood has more carbon dioxide (made by respiration in your cells), so it diffuses out, ready to be breathed out.', ok => {
          scoreQ(ok);
          // the hero crosses into the capillary and leaves on a red blood cell
          S.hero.dy = 0; let k = 0;
          const tick = setInterval(() => { k++; S.hero.dy = k * 2.2; if (k > 14) { clearInterval(tick); S.hero.hidden = true; } }, 60);
          say(null);
          card(`${lapHeader('Stop 6 of 7')}<h2>Into the blood</h2><p>Your oxygen molecule crossed the wall and is now stuck to haemoglobin in a red blood cell. It will be carried to a cell somewhere in the body, where respiration uses it.</p>`);
          mcq(side, 'Alveoli are built for fast diffusion. Which features help?', [
            { id: 'thin', text: 'Walls only one cell thick' }, { id: 'area', text: 'A huge total surface area' },
            { id: 'moist', text: 'A moist lining (gases dissolve first)' }, { id: 'caps', text: 'A big network of capillaries' },
            { id: 'thick', text: 'Thick, muscular walls' }
          ], ['thin', 'area', 'moist', 'caps'], 'Thin walls mean a short distance to diffuse; a huge surface area and lots of capillaries mean lots of gas can cross at once; the moist lining lets gases dissolve. Thick walls would slow diffusion right down. Diseases like emphysema and pneumonia damage exactly these features.', ok2 => { scoreQ(ok2); next(); }, true);
        });
      });
    },
    // 7. carbon dioxide out
    next => {
      resetHero('co2', R.len - 1); S.hero.hidden = false;
      setScene('diaphragm'); say('Now I\'m carbon dioxide');
      const c = stop('Now you are carbon dioxide', 'Stop 7 of 7');
      addHtml(c, '<p>Meanwhile, a carbon dioxide molecule, made by respiration in a leg muscle cell, has just diffused out of the blood into the same alveolus. <b>You are now that molecule.</b> Time to leave.</p>');
      mcq(c, 'To breathe out, what happens to the diaphragm?', [
        { id: 'relax', text: 'It relaxes and moves up, the chest gets smaller, and air is pushed out' },
        { id: 'down', text: 'It contracts and moves down, and air is pushed out' },
        { id: 'none', text: 'Nothing: the lungs squeeze themselves like a pump' }
      ], 'relax', 'Breathing in: the diaphragm contracts and flattens (moves down) and the rib muscles lift the ribs, so the chest gets bigger and air flows in. Breathing out: they relax, the stretchy lungs spring back, and air is pushed out. Lungs have no muscles of their own.', ok => {
        scoreQ(ok);
        travelling('Out the way you came: bronchioles, bronchus, trachea, throat, nose. It goes faster on the breath out.');
        setScene('alveolus');
        moveHero(0, () => { say('Free!'); next(); });
      });
    }
  ];

  function journeyDone() {
    const c = stop('Breathed out', 'Last question');
    addHtml(c, '<p>You have travelled the whole respiratory system: in through the nose, down the trachea, bronchi and bronchioles to an alveolus, and out again.</p>');
    mcq(c, 'People often mix up breathing and respiration. Which is right?', [
      { id: 'right', text: 'Breathing moves air in and out of the lungs; respiration is a chemical reaction in every cell that uses oxygen and glucose to release energy' },
      { id: 'same', text: 'They are two words for the same thing' },
      { id: 'swap', text: 'Respiration moves air in and out; breathing happens inside cells' }
    ], 'right', 'Respiration: glucose + oxygen → carbon dioxide + water (+ energy). Breathing (ventilation) and gas exchange in the alveoli supply the oxygen and remove the carbon dioxide.', ok => { scoreQ(ok); lapDone(); });
  }

  function lapDone() {
    say(null); S.hot = null;
    const pct = S.J.asked ? Math.round(S.J.score / S.J.asked * 100) : 0;
    card(`<div class="step">${S.J.title} · finished</div><h2>Well done!</h2>
      <p>Right first time: <b>${S.J.score}</b> of ${S.J.asked} (${pct}%).</p>
      <p>At rest you take about 12 breaths a minute: more than 17 000 a day, about 6 L of air a minute.</p>
      <div class="row"><button class="btn" id="condBtn" type="button">Journey with a condition</button><button class="btn ghost" id="againBtn" type="button">Do the journey again</button></div>
      <p class="small muted">Or switch to the <b>Body explorer</b> to see how exercise, smoke and pollen change breathing.</p>`);
    $('againBtn').onclick = () => standardLap();
    $('condBtn').onclick = conditionPicker;
  }

  // ── condition journeys ──────────────────────────────────────────────────────
  const LAP_CONDS = [
    { id: 'asthma', name: 'Asthma', blurb: 'Meet Jack, 13. His airways overreact to triggers like pollen.' },
    { id: 'emphysema', name: 'Emphysema', blurb: 'Meet Margaret, 71. She smoked for 45 years.' },
    { id: 'bronchitis', name: 'Bronchitis (smoker\'s cough)', blurb: 'Meet Steve, 52. He coughs up mucus every morning.' },
    { id: 'pneumonia', name: 'Pneumonia', blurb: 'Meet Ellie, 78. An infection after the flu.' },
    { id: 'cf', name: 'Cystic fibrosis', blurb: 'Meet Oscar, 11. An inherited condition.' }
  ];
  function conditionPicker() {
    say(null); S.hot = null;
    card(`<h2>Journey with a condition</h2><p>Pick a condition. You will follow an oxygen molecule into that person's lungs and see what goes wrong, and how it is treated.</p><div class="choices" id="condList"></div>`);
    LAP_CONDS.forEach(c => {
      const b = document.createElement('button'); b.className = 'choice'; b.type = 'button';
      b.innerHTML = `<b>${c.name}</b><br><span class="small muted">${c.blurb}</span>`;
      b.onclick = () => conditionLap(c.id); $('condList').appendChild(b);
    });
  }
  function aboutHtml(id, open) {
    const C = M.CONDITIONS[id];
    return `<details class="about"${open ? ' open' : ''}><summary>About ${C.name.toLowerCase()}</summary><p><b>What it is:</b> ${C.what}</p><p><b>What it does:</b> ${C.effect}</p><p><b>Risk factors:</b> ${C.risks}</p><p><b>Prevention and treatment:</b> ${C.reduce}</p></details>`;
  }
  function readout(keys) {
    const r = S.sim, all = {
      sat: ['Oxygen in the blood', Math.round(r.sat * 100) + '%', 'healthy: 95 to 100%'],
      peak: ['Peak flow', Math.round(r.peakFlow), 'L/min (healthy about ' + M.PEAK_FLOW + ')'],
      rate: ['Breathing rate', Math.round(r.rate), 'breaths per minute'],
      width: ['Airway width', Math.round(r.parts.width * 100) + '%', 'of normal'],
      surface: ['Alveoli surface', Math.round(r.surface), 'm² (healthy about 70)'],
      clear: ['Mucus cleared', Math.round(Math.min(1, r.parts.clearance / r.parts.mucus) * 100) + '%', 'of what is made']
    };
    return `<div class="read">${keys.map(k => `<div><small>${all[k][0]}</small><b>${all[k][1]}</b><small>${all[k][2]}</small></div>`).join('')}</div>`;
  }
  function finishCond(id) {
    const c = stop('Journey finished', M.CONDITIONS[id].name);
    addHtml(c, `<p>Right first time: <b>${S.J.score}</b> of ${S.J.asked}.</p>${aboutHtml(id, true)}`);
    const row = addHtml(c, '<div class="row"><button class="btn" id="pickBtn" type="button">Another condition</button><button class="btn ghost" id="expBtn" type="button">Try it in the Body explorer</button></div>');
    row.querySelector('#pickBtn').onclick = conditionPicker;
    const keep = Object.assign({}, S.cond);
    row.querySelector('#expBtn').onclick = () => setMode('explore', keep);
  }

  function conditionLap(id) {
    const info = LAP_CONDS.find(c => c.id === id);
    S.J.title = info.name; S.J.score = 0; S.J.asked = 0; S.hot = null;
    S.cond = M.defaults(); S.insetTitle = ''; S.insetSub = '';
    const steps = COND_STEPS[id]();
    resetHero('o2', 0);
    runSteps(steps, () => finishCond(id));
  }

  const COND_STEPS = {
    asthma: () => {
      S.cond.asthma = true; resolve();
      return [
        next => {
          setScene('bronchiole');
          const c = stop('Meet Jack', 'Asthma');
          addHtml(c, '<p>Jack is 13 and has asthma. Right now he feels fine: his bronchioles look almost normal. Follow an oxygen molecule into his lungs.</p>' + readout(['peak', 'width']));
          btn(c, 'Breathe in', next);
        },
        next => {
          travelling();
          moveHero(partD('bronchioles', 0.4), () => {
            say('A gust of pollen!');
            const c = stop('Pollen season', 'Asthma');
            addHtml(c, '<p>A spring wind blows pollen into Jack\'s airways. Pollen is one of his <b>triggers</b>.</p>');
            btn(c, 'Pollen blows in', () => {
              S.cond.air = 'pollen'; S.cond.attack = true; resolve();
              setTimeout(() => {
                addHtml(side, readout(['peak', 'width', 'sat']));
                mcq(side, 'Look at the close-up. What has happened to Jack\'s bronchioles?', [
                  { id: 'narrow', text: 'The muscle around them tightened, the lining swelled and more mucus formed, so they got narrower' },
                  { id: 'burst', text: 'The alveoli burst' }, { id: 'cilia', text: 'The cilia stopped beating' },
                  { id: 'wide', text: 'They opened wider to let in more pollen' }
                ], 'narrow', 'This is an asthma attack. A narrow tube lets through far less air, especially on the way out, so Jack wheezes (a whistling sound), coughs and feels a tight chest. His peak flow, how hard he can blow out, has dropped a lot.', ok => { scoreQ(ok); next(); });
              }, reduced ? 300 : 1500);
            });
          });
        },
        next => {
          const c = stop('The blue puffer', 'Asthma');
          addHtml(c, '<p>Jack follows his asthma action plan: he uses his <b>reliever</b> puffer (usually blue), ideally through a spacer.</p>');
          btn(c, 'Use the reliever puffer', () => {
            S.cond.reliever = true; resolve();
            setTimeout(() => {
              addHtml(side, readout(['peak', 'width', 'sat']));
              mcq(side, 'The reliever works within minutes. What does it do?', [
                { id: 'relax', text: 'Relaxes the smooth muscle around the bronchioles, so they open up' },
                { id: 'kill', text: 'Kills the pollen' }, { id: 'o2', text: 'Gives Jack extra oxygen' },
                { id: 'cure', text: 'Cures his asthma for good' }
              ], 'relax', 'The reliever relaxes the muscle, so the airways widen and the wheeze settles. It doesn\'t fix the swelling: a daily <b>preventer</b> puffer calms that over weeks. There is no cure, but most people with asthma live normal, active lives. If a reliever doesn\'t help, call 000.', ok => { scoreQ(ok); next(); });
            }, reduced ? 300 : 1500);
          });
        },
        next => {
          travelling('On to the alveoli. With the airways open again, oxygen gets through fine: asthma affects the tubes, not the air sacs.');
          moveHero(R.len - 1, () => { setScene('alveolus'); next(); });
        }
      ];
    },
    emphysema: () => {
      S.cond.emphysema = true; resolve();
      return [
        next => {
          setScene('alveolus');
          const c = stop('Meet Margaret', 'Emphysema');
          addHtml(c, '<p>Margaret is 71. She smoked for 45 years and quit last year. Follow an oxygen molecule down to her alveoli.</p>');
          btn(c, 'Breathe in', next);
        },
        next => {
          travelling('Her airways are fine so far. Notice how long and slow each breath out is (turn on the breathing graph to see it).');
          moveHero(R.len - 1, () => {
            say('Where did the little sacs go?');
            const c = stop('Margaret\'s alveoli', 'Emphysema');
            addHtml(c, '<p>Look at the close-up. Smoke has destroyed the thin walls between her alveoli, so many small sacs have merged into a few big ones.</p>' + readout(['surface', 'sat']));
            const b = btn(c, 'Compare with healthy alveoli', () => {}, true); b.disabled = false;
            let healthy = false;
            b.onclick = () => { healthy = !healthy; S.cond.emphysema = !healthy; resolve(); b.textContent = healthy ? 'Back to Margaret\'s alveoli' : 'Compare with healthy alveoli'; };
            mcq(c, 'Why does Margaret run short of oxygen?', [
              { id: 'area', text: 'Fewer, bigger sacs have much less surface area, so less oxygen can diffuse into her blood' },
              { id: 'narrow', text: 'Her trachea is blocked' }, { id: 'air', text: 'There is less oxygen in the air she breathes' },
              { id: 'blood', text: 'She has too few red blood cells' }
            ], 'area', 'Less surface area means less diffusion. Her lungs have also lost their stretch, so stale air gets trapped and she breathes out slowly through pursed lips.', ok => { S.cond.emphysema = true; resolve(); scoreQ(ok); next(); });
          });
        },
        next => {
          const c = stop('A walk to the shops', 'Emphysema');
          addHtml(c, '<p>At rest, Margaret\'s lungs just about keep up. What happens when her muscles need more oxygen?</p>');
          btn(c, 'Margaret walks', () => {
            S.cond.activity = 'walk'; resolve();
            setTimeout(() => {
              addHtml(side, readout(['rate', 'sat']));
              mcq(side, 'Can Margaret\'s lungs repair this damage?', [
                { id: 'no', text: 'No: the damage is permanent, but quitting smoking stops it getting worse as fast' },
                { id: 'yes', text: 'Yes: the walls grow back within a few months of quitting' },
                { id: 'drug', text: 'Yes: antibiotics fix it' }
              ], 'no', 'Emphysema can\'t be reversed. Treatment helps her cope: puffers that open her airways, exercise programs, and oxygen at home if it gets severe. This is why never starting smoking matters so much.', ok => { scoreQ(ok); S.cond.activity = 'rest'; resolve(); next(); });
            }, reduced ? 300 : 1200);
          });
        }
      ];
    },
    bronchitis: () => {
      S.cond.bronchitis = true; S.cond.smoker = true; resolve();
      return [
        next => {
          setScene('trachea');
          const c = stop('Meet Steve', 'Bronchitis');
          addHtml(c, '<p>Steve is 52 and smokes a packet a day. For two winters he has coughed up mucus every morning. Follow an oxygen molecule into his trachea, and watch the close-up of the lining.</p>');
          btn(c, 'Breathe in', next);
        },
        next => {
          travelling('Smoke comes in with every breath.');
          moveHero(partD('trachea', 0.45), () => {
            say('So much mucus!');
            const c = stop('Steve\'s trachea', 'Bronchitis');
            addHtml(c, '<p>Compare this close-up with the healthy one from the main journey.</p>' + readout(['clear', 'width', 'peak']));
            mcq(c, 'Why does Steve have to cough up mucus?', [
              { id: 'cilia', text: 'Smoke has paralysed and destroyed his cilia, and his lining makes extra mucus, so it piles up and only coughing moves it' },
              { id: 'germs', text: 'His mucus is full of oxygen' }, { id: 'epi', text: 'His epiglottis is stuck open' },
              { id: 'alv', text: 'His alveoli are making mucus' }
            ], 'cilia', 'The mucus escalator has broken down. Mucus collects in his bronchi and bronchioles, narrowing them, and the germs trapped in it cause chest infections. This is chronic bronchitis, a form of COPD, often called "smoker\'s cough".', ok => { scoreQ(ok); next(); });
          });
        },
        next => {
          const c = stop('Steve quits', 'Bronchitis');
          addHtml(c, '<p>Steve decides to quit smoking.</p>');
          btn(c, 'Three months later...', () => {
            S.cond.smoker = false; S.cond.bronchitis = false; resolve();
            setTimeout(() => {
              addHtml(side, '<div class="fb info">His cilia have grown back and are beating again. The mucus is being swept away, and his morning cough is fading.</div>' + readout(['clear', 'width', 'peak']));
              mcq(side, 'Vapes don\'t contain tar. Are they safe for the airways?', [
                { id: 'no', text: 'No: vape aerosol still irritates the airways and damages cilia, and nicotine is addictive' },
                { id: 'yes', text: 'Yes: only tar harms the lungs' }
              ], 'no', 'Vaping exposes the airways to nicotine, flavouring chemicals and tiny particles. Studies show it can cause airway inflammation and coughing, and the long-term effects aren\'t known yet. In Australia, vapes are only legal from a pharmacy.', ok => { scoreQ(ok); next(); });
            }, reduced ? 300 : 1500);
          });
        }
      ];
    },
    pneumonia: () => {
      S.cond.pneumonia = true; resolve();
      return [
        next => {
          setScene('alveolus');
          const c = stop('Meet Ellie', 'Pneumonia');
          addHtml(c, '<p>Ellie is 78. After the flu last week she has a high fever, a cough with yellow-green mucus, and pain in her side when she breathes in. Follow an oxygen molecule to her alveoli.</p>');
          btn(c, 'Breathe in', next);
        },
        next => {
          travelling('Into her left lung. Look at the bottom of the lungs on the main picture.');
          moveHero(R.len - 1, () => {
            say('This sac is flooded!');
            const c = stop('Ellie\'s alveoli', 'Pneumonia');
            addHtml(c, '<p>Bacteria have infected her alveoli. White blood cells rushed in to fight them, and some sacs filled with fluid and pus.</p>' + readout(['sat', 'rate']));
            mcq(c, 'Why is Ellie short of oxygen?', [
              { id: 'fluid', text: 'Alveoli full of fluid can\'t swap gases, and the walls are thicker, so less oxygen diffuses into the blood' },
              { id: 'tube', text: 'Her trachea is too narrow' }, { id: 'heart', text: 'Her heart has stopped pumping' },
              { id: 'air', text: 'She breathes too slowly' }
            ], 'fluid', 'Only alveoli with air in them can do gas exchange. Ellie breathes faster to make up for it.', ok => { scoreQ(ok); next(); });
          });
        },
        next => {
          const c = stop('Treatment', 'Pneumonia');
          addHtml(c, '<p>A chest X-ray shows a white patch at the bottom of one lung. Her doctor prescribes antibiotics, because this pneumonia is caused by bacteria.</p>');
          btn(c, 'A week of antibiotics later...', () => {
            S.cond.pneumonia = false; resolve();
            setTimeout(() => {
              addHtml(side, readout(['sat', 'rate']));
              mcq(side, 'Would antibiotics help if a virus caused the pneumonia?', [
                { id: 'no', text: 'No: antibiotics only kill bacteria' }, { id: 'yes', text: 'Yes: antibiotics kill all germs' }
              ], 'no', 'Viral pneumonia (for example from flu or COVID-19) is treated with rest, fluids, oxygen if needed and sometimes antiviral medicines. Vaccines against flu and pneumococcal bacteria help prevent pneumonia, which is why older people are offered them.', ok => { scoreQ(ok); next(); });
            }, reduced ? 300 : 1500);
          });
        }
      ];
    },
    cf: () => {
      S.cond.cf = true; resolve();
      return [
        next => {
          setScene('trachea');
          const c = stop('Meet Oscar', 'Cystic fibrosis');
          addHtml(c, '<p>Oscar is 11. He has had chest infections again and again since he was a baby. Follow an oxygen molecule into his trachea.</p>');
          btn(c, 'Breathe in', next);
        },
        next => {
          travelling();
          moveHero(partD('trachea', 0.45), () => {
            say('This mucus is like glue');
            const c = stop('Oscar\'s trachea', 'Cystic fibrosis');
            addHtml(c, '<p>Oscar\'s cilia are healthy and beating. Look at the mucus in the close-up.</p>' + readout(['clear', 'width']));
            mcq(c, 'If his cilia work, why does mucus build up?', [
              { id: 'sticky', text: 'His mucus is so thick and sticky that the cilia can\'t move it' },
              { id: 'smoke', text: 'He must be a smoker' }, { id: 'less', text: 'He makes too little mucus' },
              { id: 'epi', text: 'His epiglottis lets food in' }
            ], 'sticky', 'In cystic fibrosis a faulty protein means too little salt and water reach the mucus, so it is thick and sticky. It clogs the airways and traps germs, causing repeated infections. It also clogs the pancreas, so digestion is affected too.', ok => { scoreQ(ok); next(); });
          });
        },
        next => {
          const c = stop('Where did it come from?', 'Cystic fibrosis');
          addHtml(c, '<p>Both of Oscar\'s parents are healthy.</p>');
          mcq(c, 'How did Oscar get cystic fibrosis?', [
            { id: 'carriers', text: 'Both parents are carriers of a recessive allele, and he inherited the faulty copy from each' },
            { id: 'catch', text: 'He caught it from another child' }, { id: 'smoke', text: 'His parents smoked' },
            { id: 'dom', text: 'It is dominant, so one faulty copy from one parent was enough' }
          ], 'carriers', 'Cystic fibrosis is recessive. Each child of two carriers has a 1 in 4 chance of having it. About 1 in 25 Australians is a carrier, and most don\'t know. Babies are now tested at birth with a heel-prick test.', ok => { scoreQ(ok); next(); });
        },
        next => {
          const c = stop('Daily treatment', 'Cystic fibrosis');
          addHtml(c, '<p>Every day Oscar does physiotherapy (patting, breathing exercises and huffing) to shake the mucus loose, and takes medicine that thins it.</p>');
          btn(c, 'Do the treatment', () => {
            S.cond.cfTreat = true; resolve();
            setTimeout(() => {
              addHtml(side, '<div class="fb info">The thinner mucus moves again. Treatment has to be done every day for life, but newer medicines that fix how the faulty protein works now help many people with cystic fibrosis live much longer, healthier lives.</div>' + readout(['clear', 'width']));
              btn(side, 'Continue', next);
            }, reduced ? 300 : 1500);
          });
        }
      ];
    }
  };

  // ── body explorer ───────────────────────────────────────────────────────────
  const SCENE_NAMES = { nose: 'Nose', epiglottis: 'Throat', trachea: 'Trachea lining', bronchiole: 'Bronchiole', alveolus: 'Alveoli', diaphragm: 'Chest' };
  function startExplore(keep) {
    S.mode = 'explore'; S.hero = null; S.hot = null; S.onHot = null; say(null); S.hideCauses = false;
    S.cond = Object.assign(M.defaults(), keep || {});
    S.insetTitle = ''; S.insetSub = '';
    if (!keep) setScene('alveolus');
    resolve(); renderExplore();
  }
  function renderExplore() {
    const c = S.cond;
    const condRow = (id, name, sub, extra) => `<label class="cond ${c[id] ? 'on' : ''}"><input type="checkbox" data-c="${id}" ${c[id] ? 'checked' : ''}><span><b>${name}</b><small>${sub}</small></span></label>${c[id] && extra ? extra : ''}`;
    card(`<h2>Body explorer</h2>
      <p class="small muted">Change what the person is doing and the air they breathe, and add conditions. Pick a close-up to look inside.</p>
      <h3>Activity</h3>
      <div class="seg" role="group" aria-label="Activity">${Object.keys(M.ACTIVITIES).map(a => `<button type="button" data-act="${a}" aria-pressed="${c.activity === a}">${M.ACTIVITIES[a].name}</button>`).join('')}</div>
      <h3>Air</h3>
      <div class="seg" role="group" aria-label="Air">${Object.keys(M.AIRS).map(a => `<button type="button" data-air="${a}" aria-pressed="${c.air === a}">${M.AIRS[a]}</button>`).join('')}</div>
      <h3>Close-up</h3>
      <div class="seg" role="group" aria-label="Close-up" style="flex-wrap:wrap">${Object.keys(SCENE_NAMES).map(k => `<button type="button" data-scene="${k}" aria-pressed="${S.scene === k}">${SCENE_NAMES[k]}</button>`).join('')}</div>
      <h3>Conditions</h3>
      <div class="conds">
        ${condRow('asthma', 'Asthma', 'Sensitive airways that narrow with triggers', `<div class="sub"><label><input type="checkbox" id="attack" ${c.attack ? 'checked' : ''}> Having an asthma attack</label><br><label><input type="checkbox" id="reliever" ${c.reliever ? 'checked' : ''}> Used the reliever puffer</label></div>`)}
        ${condRow('emphysema', 'Emphysema', 'Damaged alveoli, less surface area')}
        ${condRow('bronchitis', 'Bronchitis', 'Inflamed airways, broken mucus escalator')}
        ${condRow('pneumonia', 'Pneumonia', 'Infected alveoli filled with fluid')}
        ${condRow('cf', 'Cystic fibrosis', 'Inherited: thick, sticky mucus', `<div class="sub"><label><input type="checkbox" id="cfTreat" ${c.cfTreat ? 'checked' : ''}> Daily physio and mucus-thinning medicine</label></div>`)}
        ${condRow('smoker', 'Smoker', 'Smoke paralyses the cilia')}
      </div>
      <h3>How the person feels</h3><ul class="symptoms" id="sym"></ul>
      <p class="small" id="steth"></p>
      <div id="abouts"></div>`);
    side.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => { S.cond.activity = b.dataset.act; resolve(); renderExplore(); }; });
    side.querySelectorAll('[data-air]').forEach(b => { b.onclick = () => { S.cond.air = b.dataset.air; resolve(); renderExplore(); }; });
    side.querySelectorAll('[data-scene]').forEach(b => { b.onclick = () => { setScene(b.dataset.scene); renderExplore(); }; });
    side.querySelectorAll('[data-c]').forEach(inp => {
      inp.onchange = () => {
        const k = inp.dataset.c; S.cond[k] = inp.checked;
        if (k === 'asthma' && !inp.checked) { S.cond.attack = false; S.cond.reliever = false; }
        if (k === 'cf' && !inp.checked) S.cond.cfTreat = false;
        resolve(); renderExplore();
      };
    });
    ['attack', 'reliever', 'cfTreat'].forEach(k => { const e = $(k); if (e) e.onchange = () => { S.cond[k] = e.checked; resolve(); renderExplore(); }; });
    liveUpdate();
  }

  // numbers card, symptoms, maths: refreshed a few times a second
  function liveUpdate() {
    if (!S.sim) return;
    const r = S.sim, p = r.parts;
    if (S.mode === 'explore') {
      const sym = $('sym');
      if (sym) { const html = r.symptoms.map(s => `<li class="${s.severe ? 'severe' : ''}">${esc(s.text)}</li>`).join(''); if (sym.innerHTML !== html) sym.innerHTML = html; }
      const st = $('steth'); if (st) st.innerHTML = `<b>Through a stethoscope:</b> ${esc(M.sounds(S.cond, r))}.`;
      const ab = $('abouts');
      if (ab) {
        const ids = ['asthma', 'emphysema', 'bronchitis', 'pneumonia', 'cf', 'smoker'].filter(k => S.cond[k]);
        const key = ids.join(',');
        if (ab.dataset.k !== key) { ab.dataset.k = key; ab.innerHTML = ids.map(k => aboutHtml(k, false)).join(''); }
      }
    }
    if (S.mode !== 'mystery') {
      const satTag = r.sat >= 0.95 ? 'normal' : 'low', pf = r.peakFlow / M.PEAK_FLOW;
      const pfTag = pf >= 0.8 ? 'normal' : pf >= 0.5 ? 'high-normal' : 'low';
      const clear = Math.min(1, p.clearance / p.mucus);
      const band = v => v >= 0.85 ? '' : v >= 0.6 ? 'short' : 'starved';
      const html = `<h2>Numbers</h2>
        <div class="read">
          <div><small>Breathing rate</small><b>${Math.round(r.rate)}</b><small>breaths per minute</small></div>
          <div><small>Air per breath</small><b>${r.tidal.toFixed(1)}</b><small>litres</small></div>
          <div><small>Air per minute</small><b>${r.vent.toFixed(0)}</b><small>litres</small></div>
          <div><small>Oxygen in the blood</small><b>${Math.round(r.sat * 100)}%</b><small>of haemoglobin full <span class="tag ${satTag}">${satTag === 'normal' ? 'normal' : 'low'}</span></small></div>
          <div><small>Peak flow</small><b>${Math.round(r.peakFlow)}</b><small>L/min <span class="tag ${pfTag}">${Math.round(pf * 100)}% of best</span></small></div>
          <div><small>Alveoli surface</small><b>${Math.round(r.surface)}</b><small>m² (healthy about 70)</small></div>
        </div>
        <h3>Inside the airways</h3>
        <div class="bars">
          <div class="bar"><span>Bronchiole width</span><span class="track"><span class="fill ${band(p.width)}" style="width:${Math.round(p.width * 100)}%"></span></span><span>${Math.round(p.width * 100)}%</span></div>
          <div class="bar"><span>Cilia beating</span><span class="track"><span class="fill ${band(p.cilia)}" style="width:${Math.round(p.cilia * 100)}%"></span></span><span>${Math.round(p.cilia * 100)}%</span></div>
          <div class="bar"><span>Mucus cleared</span><span class="track"><span class="fill ${band(clear)}" style="width:${Math.round(clear * 100)}%"></span></span><span>${Math.round(clear * 100)}%</span></div>
          <div class="bar"><span>Gas exchange</span><span class="track"><span class="fill ${band(r.exchange)}" style="width:${Math.round(Math.min(1, r.exchange) * 100)}%"></span></span><span>${Math.round(Math.min(1, r.exchange) * 100)}%</span></div>
        </div>
        <p class="small muted">Percentages compare with healthy lungs. Peak flow is how fast you can blow out in one hard puff.</p>`;
      if (numbersCard.dataset.h !== html) { numbersCard.dataset.h = html; numbersCard.innerHTML = html; }
    }
    const mc = $('mathsCard');
    if (mc && layerOn('maths')) {
      const res = 1 / Math.pow(p.width, 4);
      const html = `<h2>The maths behind it</h2>
        <p><b>Air per minute</b> = breaths per minute × air per breath: <code>${Math.round(r.rate)} × ${r.tidal.toFixed(2)} L = ${r.vent.toFixed(1)} L/min</code></p>
        <p><b>Narrow tubes:</b> the resistance of a tube to smooth airflow goes up with 1 ÷ radius⁴. Halve the width and it is 16 times harder to push air through.${p.width < 0.99 ? ` These bronchioles are at ${Math.round(p.width * 100)}% width, so the resistance is about <code>1 ÷ ${p.width.toFixed(2)}⁴ ≈ ${res.toFixed(1)}×</code> normal.` : ''}</p>
        <p><b>Diffusion</b> across the alveoli ∝ surface area × concentration difference ÷ wall thickness. Here: <code>${(p.surface).toFixed(2)} × ${(1 - p.fluid).toFixed(2)} (air-filled) ÷ ${p.thick.toFixed(2)} = ${r.exchange.toFixed(2)}</code> of normal. Healthy lungs have about 12 times more capacity than you need at rest, which is why damage only shows up during exercise at first.</p>
        <p><b>Mucus:</b> cleared = cilia beating ÷ stickiness = <code>${p.cilia.toFixed(2)} ÷ ${p.sticky.toFixed(1)} = ${p.clearance.toFixed(2)}</code>; made = <code>${p.mucus.toFixed(1)}×</code> normal. When more is made than cleared, it builds up.</p>`;
      if (mc.dataset.h !== html) { mc.dataset.h = html; mc.innerHTML = html; }
    }
  }

  // ── mystery patients ────────────────────────────────────────────────────────
  const ANSWER_NAMES = { asthma: 'Asthma', emphysema: 'Emphysema', bronchitis: 'Bronchitis', pneumonia: 'Pneumonia', cf: 'Cystic fibrosis' };
  const CLUES = {
    asthma: 'The clues: wheezing (a whistle when breathing out) and a low peak flow, set off by a trigger like pollen, smoke, cold air or exercise, with normal breathing in between. Allergies often run alongside it.',
    emphysema: 'The clues: years of smoking, oxygen that is OK at rest but drops on a short walk, very quiet breath sounds and a slow breath out. Damaged alveoli have less surface area.',
    bronchitis: 'The clues: a cough bringing up mucus, rattly sounds that change after coughing, and a low peak flow, without fever or big oxygen drops. Smoke, dust or a recent cold has inflamed the airways, and the cilia can\'t clear the extra mucus.',
    pneumonia: 'The clues: a sudden illness with fever, coloured mucus, fast breathing, crackles on one side and lower oxygen even at rest. Fluid in the alveoli stops gas exchange there.',
    cf: 'The clues: a young person with repeated chest infections and thick, sticky mucus, often salty skin or trouble gaining weight, and healthy parents (both carriers of a recessive allele).'
  };
  function startMystery() {
    S.mode = 'mystery'; S.hero = null; S.hot = null; say(null);
    S.MQ = { list: M.pickPatients(), i: 0, score: 0 };
    numbersCard.dataset.h = '';
    numbersCard.innerHTML = '<h2>Numbers</h2><p class="small muted">In this activity you find the numbers by running tests on each patient.</p>';
    nextPatient();
  }
  function nextPatient() {
    const Q = S.MQ;
    if (Q.i >= Q.list.length) return mysteryDone();
    const p = Q.list[Q.i];
    S.cond = Object.assign(M.defaults(), p.cond); S.hideCauses = true; setScene('alveolus');
    resolve();
    card(`<div class="step">Patient ${Q.i + 1} of ${Q.list.length} · right first time: ${Q.score}</div><h2>Mystery patient</h2>
      <div class="patient"><div class="who">${esc(p.who)}</div><p style="margin:4px 0 0">${esc(p.story)}</p></div>
      <h3>Run some tests</h3><div class="tests">
        <button class="btn ghost" type="button" data-t="rest">Count breaths and clip on an oxygen sensor</button>
        <button class="btn ghost" type="button" data-t="peak">Peak flow: blow out hard</button>
        <button class="btn ghost" type="button" data-t="steth">Listen with a stethoscope</button>
        <button class="btn ghost" type="button" data-t="walk">Six-minute walk test</button>
      </div><div id="obs"></div><div id="dx"></div>`);
    side.querySelectorAll('[data-t]').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.t;
        S.cond.activity = t === 'walk' ? 'walk' : 'rest'; resolve();
        const r = S.sim;
        let txt;
        if (t === 'rest') txt = `<b>At rest:</b> ${Math.round(r.rate)} breaths per minute, oxygen ${Math.round(r.sat * 100)}% (healthy 95 to 100%).`;
        else if (t === 'peak') txt = `<b>Peak flow:</b> ${Math.round(r.peakFlow)} L/min (expected about ${M.PEAK_FLOW}; ${Math.round(r.peakFlow / M.PEAK_FLOW * 100)}% of expected).`;
        else if (t === 'steth') txt = `<b>Stethoscope:</b> ${esc(M.sounds(S.cond, r))}.`;
        else txt = `<b>Walking:</b> ${Math.round(r.rate)} breaths per minute, oxygen ${Math.round(r.sat * 100)}%. ${r.symptoms.filter(s => ['breathless', 'lowo2', 'attack', 'wheeze'].includes(s.id)).map(s => esc(s.text)).join(' ') || 'Manages the walk comfortably.'}`;
        $('obs').insertAdjacentHTML('beforeend', `<div class="obs">${txt}</div>`);
        b.disabled = true;
        showDx();
      };
    });
    function showDx() {
      if ($('dx').childElementCount) return;
      const C = M.CONDITIONS[p.answer];
      mcq($('dx'), 'What is the most likely problem?', M.ANSWERS.map(a => ({ id: a, text: ANSWER_NAMES[a] })), p.answer, `${CLUES[p.answer]}<br><br><b>${C.name}:</b> ${C.what}`, ok => {
        if (ok) Q.score++;
        Q.i++; nextPatient();
      });
      $('dx').querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
        S.hideCauses = false; S.cond.activity = 'rest'; resolve();
        setScene({ asthma: 'bronchiole', emphysema: 'alveolus', bronchitis: 'trachea', pneumonia: 'alveolus', cf: 'trachea' }[p.answer]);
      }));
    }
  }
  function mysteryDone() {
    S.hideCauses = false; S.cond = M.defaults(); resolve();
    card(`<h2>Clinic closed</h2><p>Right first time: <b>${S.MQ.score}</b> of ${S.MQ.list.length}.</p><p>Doctors work like this: they ask about symptoms and history, run tests (like peak flow, oxygen levels and listening to the chest), and match the pattern to what each condition does to the respiratory system.</p><div class="row"><button class="btn" id="more" type="button">New patients</button><button class="btn ghost" id="exp" type="button">Body explorer</button></div>`);
    $('more').onclick = startMystery;
    $('exp').onclick = () => setMode('explore');
  }

  // ── modes and start ─────────────────────────────────────────────────────────
  const START_TEXT = {
    journey: ['You are an oxygen molecule', 'You are about to be breathed in. Follow your path down to the lungs and find out what each part of the airway does on the way. Then follow a carbon dioxide molecule back out.'],
    explore: ['Body explorer', 'Watch oxygen flow in and carbon dioxide flow out with every breath. Change what the person is doing and the air they breathe, add conditions like asthma or emphysema, and look inside with the close-ups.'],
    mystery: ['Mystery patients', 'Five patients have come to the clinic with breathing problems. Read their stories, run some tests, and work out what is wrong with each one.']
  };
  function setMode(mode, keep) {
    S.mode = mode; S.highlight = []; S.hot = null; S.onHot = null; S.swallowT = -1;
    document.querySelectorAll('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.mode === mode ? 'page' : 'false'));
    const p = new URLSearchParams(location.search); p.set('mode', mode); if (mode !== 'journey') p.delete('condition');
    history.replaceState(null, '', location.pathname + '?' + p.toString());
    if (mode === 'journey') startJourney();
    else if (mode === 'explore') startExplore(keep);
    else startMystery();
    numbersCard.dataset.h = '';
    liveUpdate();
    if (!S.started) { $('startTitle').textContent = START_TEXT[mode][0]; $('startText').textContent = START_TEXT[mode][1]; }
  }
  document.querySelectorAll('nav.tabs button').forEach(b => { b.onclick = () => setMode(b.dataset.mode); });
  $('startBtn').onclick = () => { S.started = true; S.running = true; $('startOverlay').hidden = true; $('pauseBtn').textContent = 'Pause'; };
  $('pauseBtn').onclick = () => {
    if (!S.started) return;
    S.running = !S.running; $('pauseBtn').textContent = S.running ? 'Pause' : 'Play';
  };
  window.addEventListener('layerchange', () => { const mc = $('mathsCard'); if (mc) mc.dataset.h = ''; liveUpdate(); });

  const m0 = params.get('mode');
  resolve();
  setMode(['journey', 'explore', 'mystery'].includes(m0) ? m0 : 'journey');
  requestAnimationFrame(frame);

  window.BreathLab = { state: S, setMode };
})();