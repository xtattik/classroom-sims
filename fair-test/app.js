// Fair Test Lab app: menu, ball-drop walkthrough, variable sorting, spot the problem, and run-your-own-test.
(function () {
  'use strict';
  const M = window.FairModel, D = window.FairDraw;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ── saved progress ──────────────────────────────────────────────────────────
  const SAVE_KEY = 'fair-test-lab-v1';
  function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { best: {} }; } catch (e) { return { best: {} }; } }
  function save(p) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(p)); } catch (e) { /* private mode */ } }
  const progress = load();
  function starsHtml(n) { return [0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">★</span>`).join(''); }
  function starsFor(points, max) { const f = points / max; return f >= 0.85 ? 3 : f >= 0.6 ? 2 : f >= 0.35 ? 1 : 0; }

  const LEVELS = [
    { id: 'learn', n: 'Start here', title: 'Walkthrough: a fair test', blurb: 'Drop balls next to a ruler. Find the independent, dependent and controlled variables, run a fair test, and see what goes wrong in an unfair one.', go: () => setMode('learn') },
    { id: '1', n: 'Level 1', title: 'Sort the variables', blurb: 'Six clear experiments. Sort each card: is it changed, measured, or kept the same?', go: () => setMode('sort', { level: 1 }) },
    { id: '2', n: 'Level 2', title: 'Trickier experiments', blurb: 'Read the story to find the variables. Some things can\'t be controlled. Find the control group.', go: () => setMode('sort', { level: 2 }) },
    { id: '3', n: 'Level 3', title: 'Spot the problem', blurb: 'Read a student\'s plan and results. What makes it unfair or untrustworthy, and how would you fix it?', go: () => setMode('plan') }
  ];
  const INV_CARDS = [
    { id: 'pendulum', n: 'Stage 4 to 6', title: '⏱️ Pendulum swings', blurb: 'Does the length of the string matter? Does the mass? Choose how to time it. Stage 6: estimate g from your own data.' },
    { id: 'dissolve', n: 'Stage 4 to 5', title: '🧊 Dissolving sugar', blurb: 'Does hotter water help? Does stirring? Choose between timing by eye and a light sensor.' }
  ];
  function renderMenu() {
    $('levelCards').innerHTML = LEVELS.map(l => `<div class="card level"><div class="n">${l.n}</div><h3>${l.title}</h3><p>${l.blurb}</p>
      <div class="row"><span class="stars" title="Best result">${l.id === 'learn' ? (progress.best.learn ? '✓ done' : '') : starsHtml(progress.best[l.id] || 0)}</span><button class="btn" type="button" data-go="${l.id}">${l.id === 'learn' ? 'Start' : 'Play'}</button></div></div>`).join('');
    $('levelCards').querySelectorAll('[data-go]').forEach(b => { b.onclick = () => LEVELS.find(l => l.id === b.dataset.go).go(); });
    $('invCards').innerHTML = INV_CARDS.map(c => `<div class="card level"><div class="n">${c.n}</div><h3>${c.title}</h3><p>${c.blurb}</p><div class="row"><span></span><button class="btn" type="button" data-inv="${c.id}">Open</button></div></div>`).join('');
    $('invCards').querySelectorAll('[data-inv]').forEach(b => { b.onclick = () => setMode('investigate', { exp: b.dataset.inv }); });
  }

  // ── modes ───────────────────────────────────────────────────────────────────
  const VIEWS = ['menuView', 'learnView', 'sortView', 'planView', 'invView'];
  let mode = 'menu';
  function show(view) { VIEWS.forEach(v => { $(v).hidden = v !== view; }); window.scrollTo({ top: 0 }); }
  function setMode(m, opts) {
    opts = opts || {};
    mode = m; stopAnim();
    const p = new URLSearchParams(location.search);
    ['mode', 'level', 'exp'].forEach(k => p.delete(k));
    if (m !== 'menu') p.set('mode', m);
    if (opts.level) p.set('level', opts.level);
    if (opts.exp) p.set('exp', opts.exp);
    if (m !== 'investigate') p.delete('show');
    const q = p.toString().replace(/%2C/g, ',');
    history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    if (m === 'menu') { renderMenu(); show('menuView'); }
    else if (m === 'learn') { show('learnView'); startLearn(); }
    else if (m === 'sort') { show('sortView'); startSort(opts.level || 1); }
    else if (m === 'plan') { show('planView'); startPlan(); }
    else if (m === 'investigate') { show('invView'); startInv(opts.exp || 'pendulum'); }
  }

  // ── shared question helper ──────────────────────────────────────────────────
  function mcq(container, q, opts, correct, explain, then, multi, noShuffle) {
    const box = document.createElement('div');
    box.innerHTML = `<p class="q">${q}</p>${multi ? '<p class="small muted" style="margin:0">Choose all that apply.</p>' : ''}<div class="choices"></div><div class="fbx"></div><div class="row"><button class="btn" type="button" data-check ${multi ? '' : 'hidden'} disabled>Check</button></div>`;
    container.appendChild(box);
    const list = box.querySelector('.choices'), fb = box.querySelector('.fbx'), checkBtn = box.querySelector('[data-check]');
    const sel = new Set(); let done = false;
    (noShuffle ? opts : shuffle(opts)).forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.dataset.id = o.id; b.innerHTML = o.t;
      b.onclick = () => {
        if (done) return;
        if (multi) { sel.has(o.id) ? sel.delete(o.id) : sel.add(o.id); b.classList.toggle('sel'); checkBtn.disabled = !sel.size; return; }
        sel.add(o.id); finish();
      };
      list.appendChild(b);
    });
    checkBtn.onclick = finish;
    function finish() {
      done = true;
      const want = new Set([].concat(correct));
      const right = want.size === sel.size && [...sel].every(x => want.has(x));
      list.querySelectorAll('.choice').forEach(b => { b.disabled = true; if (want.has(b.dataset.id)) b.classList.add('right'); else if (sel.has(b.dataset.id)) b.classList.add('wrong'); });
      checkBtn.hidden = true;
      fb.innerHTML = `<div class="fb ${right ? 'good' : 'bad'}">${right ? '<b>Yes!</b> ' : '<b>Not quite.</b> '}${explain}</div>`;
      const go = document.createElement('button'); go.className = 'btn'; go.type = 'button'; go.textContent = 'Continue';
      go.onclick = () => { go.disabled = true; then(right); };
      box.querySelector('.row').appendChild(go); go.focus({ preventScroll: true });
    }
    return box;
  }
  function button(container, label, fn, ghost) {
    const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.innerHTML = label;
    b.onclick = () => fn(b); row.appendChild(b); container.appendChild(row); return b;
  }
  function add(container, html) { const d = document.createElement('div'); d.innerHTML = html; container.appendChild(d); return d; }

  // ── canvas animation loop (one at a time) ───────────────────────────────────
  let anim = null;
  function stopAnim() { if (anim) { cancelAnimationFrame(anim.raf); anim = null; } }
  function runAnim(canvas, drawFn) {
    stopAnim();
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = D.W * dpr; canvas.height = D.H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = { raf: 0, last: null, t: 0 };
    const tick = now => {
      if (a.last === null) a.last = now;
      const dt = Math.max(0, Math.min(0.05, (now - a.last) / 1000)); a.last = now; a.t += dt;
      drawFn(ctx, dt, a.t);
      a.raf = requestAnimationFrame(tick);
    };
    a.raf = requestAnimationFrame(tick); anim = a;
  }

  // ══ Walkthrough ══════════════════════════════════════════════════════════════
  // Ball drop: falls with g scaled so 2 m takes about 0.8 s; bounce peak = drop x (restitution)^2.
  const E2 = { tennis: 0.56, super: 0.81, golf: 0.64 };
  const GS = 625; // cm/s^2, slowed for viewing
  const L = { balls: [], queue: [], rows: [], side: null };
  function makeBall(kind, dropH, x, opts) {
    return Object.assign({ kind, dropH, x, y: dropH, held: true, phase: 'held', t: 0, peak: null, squash: 0, read: null }, opts || {});
  }
  function stepBall(b, dt) {
    if (b.phase === 'held') return;
    b.t += dt;
    if (b.phase === 'fall') {
      b.y = b.dropH - 0.5 * GS * b.t * b.t;
      if (b.y <= 0) { b.y = 0; b.phase = 'squash'; b.t = 0; }
    } else if (b.phase === 'squash') {
      b.squash = Math.sin(Math.min(1, b.t / 0.08) * Math.PI);
      if (b.t > 0.08) { b.squash = 0; b.phase = 'rise'; b.t = 0; b.v0 = Math.sqrt(2 * GS * b.top); }
    } else if (b.phase === 'rise') {
      b.y = b.v0 * b.t - 0.5 * GS * b.t * b.t;
      if (b.t >= b.v0 / GS) { b.y = b.top; b.peak = b.read; b.phase = 'fall2'; b.t = 0; }
    } else if (b.phase === 'fall2') {
      b.y = Math.max(0, b.top - 0.5 * GS * b.t * b.t);
      if (b.y <= 0) { b.phase = 'rest'; b.y = 0; if (b.onDone) { const f = b.onDone; b.onDone = null; f(); } }
    }
  }
  function dropBalls(list, then) {
    let left = list.length;
    list.forEach(b => {
      b.held = false; b.phase = 'fall'; b.t = 0; b.peak = null;
      b.top = b.dropH * E2[b.kind];
      b.read = Math.round(b.top + (b.noise || 0));
      b.onDone = () => { if (--left === 0 && then) setTimeout(then, reduced ? 100 : 350); };
      if (reduced) { b.phase = 'rest'; b.y = 0; b.peak = b.read; b.onDone(); }
    });
  }
  function startLearn() {
    L.balls = [makeBall('tennis', 100, 420)]; L.rows = []; L.caption = '';
    $('learnTable').hidden = true;
    runAnim($('learnStage'), (ctx, dt) => { L.balls.forEach(b => stepBall(b, dt)); D.ballDrop(ctx, { balls: L.balls, caption: L.caption }); });
    const side = $('learnSide');
    const steps = LEARN_STEPS.slice();
    let i = 0;
    const next = () => { if (i >= steps.length) return; side.innerHTML = `<div class="step">Walkthrough · step ${i + 1} of ${steps.length}</div>`; steps[i++](side, next); };
    next();
  }
  function learnTable(head, rows, note) {
    const t = $('learnTable'); t.hidden = false;
    t.innerHTML = `<h2>Results</h2><table class="res"><tr>${head.map((h, k) => `<th class="${k ? 'num' : ''}">${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, k) => `<td class="${k ? 'num' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table>${note ? `<p class="small muted">${note}</p>` : ''}`;
  }
  const LEARN_STEPS = [
    (c, next) => {
      add(c, `<h2>The question</h2><p><b>Does the height you drop a ball from affect how high it bounces?</b></p><p>To answer it with a <b>fair test</b>, we need to decide three things first: what we change, what we measure, and what we keep the same.</p>`);
      button(c, 'Let\'s plan it', next);
    },
    (c, next) => {
      add(c, '<h2>What do we change?</h2>');
      mcq(c, 'Which one do we change on purpose to answer the question?', [{ id: 'h', t: 'The height we drop the ball from' }, { id: 'b', t: 'How high the ball bounces' }, { id: 'k', t: 'The type of ball' }, { id: 'f', t: 'The floor' }], 'h',
        'The drop height is the thing we are testing, so we change it on purpose. It is the <b style="color:var(--iv)">independent variable</b>.', next);
    },
    (c, next) => {
      add(c, '<h2>What do we measure?</h2>');
      mcq(c, 'What do we measure to see if the drop height made a difference?', [{ id: 'b', t: 'How high the ball bounces' }, { id: 'h', t: 'The height we drop it from' }, { id: 't', t: 'How long we hold the ball' }], 'b',
        'The bounce height is what we measure. If it changes, it might be because of the drop height. It is the <b style="color:var(--dv)">dependent variable</b>: it depends on the independent variable.', next);
    },
    (c, next) => {
      add(c, '<h2>What do we keep the same?</h2>');
      mcq(c, 'Which of these must we keep the same, so they can\'t affect the bounce?', [
        { id: 'ball', t: 'The type of ball' }, { id: 'floor', t: 'The floor surface' }, { id: 'let', t: 'Letting go, not throwing it down' }, { id: 'eye', t: 'Reading the ruler with our eye level with the top of the bounce' },
        { id: 'h', t: 'The drop height' }, { id: 'b', t: 'The bounce height' }], ['ball', 'floor', 'let', 'eye'],
        'These are the <b style="color:var(--cv)">controlled variables</b>. A bouncier ball, a harder floor, or a throw instead of a drop would all change the bounce. Keep them the same, and only the drop height is left to explain any change. (We can\'t keep the drop height the same: we\'re testing it!)', next, true);
    },
    (c, next) => {
      add(c, '<h2>Run the fair test</h2><p>Same tennis ball, same floor, just let go. Drop it from each height and watch the yellow line for the top of the bounce.</p>');
      const row = add(c, '<div class="row">' + [50, 100, 150, 200].map(h => `<button class="btn ghost" type="button" data-h="${h}">Drop from ${h} cm</button>`).join('') + '</div>');
      const done = new Set();
      row.querySelectorAll('[data-h]').forEach(b => {
        b.onclick = () => {
          row.querySelectorAll('[data-h]').forEach(x => { x.disabled = true; });
          const h = +b.dataset.h, ball = makeBall('tennis', h, 420, { noise: (Math.random() - 0.5) * 2 });
          L.balls = [ball]; L.caption = '';
          dropBalls([ball], () => {
            done.add(h); L.rows.push([h, ball.read]); L.rows.sort((a, b2) => a[0] - b2[0]);
            learnTable(['Drop height (cm)', 'Bounce height (cm)'], L.rows);
            row.querySelectorAll('[data-h]').forEach(x => { x.disabled = done.has(+x.dataset.h); });
            if (done.size === 4) {
              mcq(c, 'What pattern do your results show?', [{ id: 'up', t: 'The higher the drop, the higher the bounce' }, { id: 'down', t: 'The higher the drop, the lower the bounce' }, { id: 'same', t: 'The bounce is always the same' }], 'up',
                'Each time, the bounce is a bit over half the drop height. Because we kept everything else the same, we can say the drop height caused the change.', next);
            }
          });
        };
      });
    },
    (c, next) => {
      add(c, '<h2>An unfair test</h2><p>Ben wants to do it faster. He drops a <b>tennis ball from 50 cm</b> and a <b>super ball from 150 cm</b>, side by side.</p>');
      L.balls = [makeBall('tennis', 50, 330, { tag: 'Tennis ball' }), makeBall('super', 150, 560, { tag: 'Super ball' })];
      button(c, 'Drop both', b => {
        b.disabled = true;
        dropBalls(L.balls, () => {
          mcq(c, 'The super ball bounced much higher. Can Ben say this was because of the drop height?', [
            { id: 'no', t: 'No: he changed the ball AND the height, so we can\'t tell which one caused it' },
            { id: 'yes', t: 'Yes: it was dropped from higher, so it bounced higher' },
            { id: 'ball', t: 'No: it was only because of the ball' }], 'no',
            'Ben changed two things at once. The super ball is also bouncier, so maybe both mattered, or only one. When more than one thing changes, <b>you can\'t tell which one caused the result</b>. That is why a fair test changes only the independent variable.', next);
        });
      });
    },
    (c, next) => {
      add(c, '<h2>Why repeat?</h2><p>Let\'s drop the tennis ball from <b>100 cm</b> three more times. Nothing has changed... or has it?</p>');
      L.balls = [makeBall('tennis', 100, 420)]; L.caption = '';
      const reps = [];
      const noises = shuffle([-3, 1, 3.5]);
      const go = b => {
        b.disabled = true;
        const ball = makeBall('tennis', 100, 420, { noise: noises[reps.length] });
        L.balls = [ball];
        dropBalls([ball], () => {
          reps.push(ball.read);
          learnTable(['Trial', 'Bounce from 100 cm (cm)'], reps.map((r, k) => [k + 1, r]), reps.length === 3 ? `Mean (average) = (${reps.join(' + ')}) ÷ 3 = <b>${(reps.reduce((a, x) => a + x, 0) / 3).toFixed(1)} cm</b>` : '');
          if (reps.length < 3) { b.disabled = false; b.textContent = `Drop again (trial ${reps.length + 1})`; return; }
          b.hidden = true;
          mcq(c, 'The three results are a little different. Why?', [
            { id: 'u', t: 'Small things we can\'t control: tiny differences in letting go, and reading the top of a fast bounce' },
            { id: 'h', t: 'The drop height changed' }, { id: 'w', t: 'The ball got worse' }], 'u',
            'These are <b style="color:var(--uv)">uncontrolled variables</b> and measurement errors. We can\'t remove them, so we <b>repeat each trial</b> (at least 3 times) and use the <b>average</b>. Repeats also show how much results vary, so you know how big a difference has to be before you trust it.', next);
        });
      };
      button(c, 'Drop (trial 1)', go);
    },
    (c) => {
      progress.best.learn = 1; save(progress);
      add(c, `<h2>You've got it</h2>
        <ul>
          <li><b style="color:var(--iv)">Independent:</b> the drop height (changed on purpose).</li>
          <li><b style="color:var(--dv)">Dependent:</b> the bounce height (measured).</li>
          <li><b style="color:var(--cv)">Controlled:</b> same ball, same floor, just let go, read at eye level.</li>
          <li><b style="color:var(--uv)">Uncontrolled:</b> tiny differences we can't stop, handled by repeating and averaging.</li>
        </ul>
        <p class="small muted">One more word: <b>the control</b> is different from a controlled variable. It is a baseline set-up to compare with, like a plant given no fertiliser. You'll meet it in Level 2.</p>`);
      const r = add(c, '<div class="row"><button class="btn" type="button" id="toL1">Level 1: sort the variables</button><button class="btn ghost" type="button" id="toMenu">All levels</button></div>');
      r.querySelector('#toL1').onclick = () => setMode('sort', { level: 1 });
      r.querySelector('#toMenu').onclick = () => setMode('menu');
    }
  ];

  // ══ Sorting levels ═══════════════════════════════════════════════════════════
  const DEFAULT_WHY = {
    iv: 'This is what is changed on purpose to answer the question, so it is the independent variable.',
    dv: 'This is what is measured to see the effect, so it is the dependent variable.',
    cv: 'This could affect the result, so it is kept the same every time: a controlled variable.',
    uv: 'This could change and can\'t be stopped, so it is an uncontrolled variable.'
  };
  let run = null; // the current round
  function startSort(level) {
    const pool = level === 1 ? M.LEVEL1 : M.LEVEL2;
    run = { kind: 'sort', level, list: shuffle(pool).slice(0, 6), i: 0, points: 0, max: 0, results: [] };
    nextSort();
  }
  function dots() {
    return run.list.map((_, k) => `<span class="${k < run.results.length ? 'r' + run.results[k] : k === run.i ? 'now' : ''}"></span>`).join('');
  }
  let selected = null;
  function nextSort() {
    if (run.i >= run.list.length) return endRound();
    const ex = run.list[run.i], level = run.level;
    $('expIcon').textContent = ex.icon;
    $('expStep').textContent = `Experiment ${run.i + 1} of ${run.list.length}`;
    $('expText').innerHTML = level === 1 ? esc(ex.q) : `<div class="story">${esc(ex.story)}</div>`;
    $('sortDots').innerHTML = dots();
    $('sortFeedback').innerHTML = `<p class="small muted">${level === 1 ? 'Every card belongs in one of the three boxes.' : 'Every card belongs in one of the four boxes. Uncontrolled variables could change the results, but they can\'t be kept the same.'}</p>`;
    const bins = level === 1 ? ['iv', 'dv', 'cv'] : ['iv', 'dv', 'cv', 'uv'];
    $('bins').innerHTML = bins.map(b => `<div class="bin" data-bin="${b}" role="button" tabindex="0" aria-label="${M.BINS[b].name} variable box"><div class="head">${M.BINS[b].name}<small>${M.BINS[b].sub}</small></div></div>`).join('');
    const poolEl = $('pool'); poolEl.innerHTML = ''; poolEl.hidden = false;
    shuffle(ex.cards.map((c, k) => Object.assign({ k }, c))).forEach(c => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vcard'; b.draggable = true; b.dataset.k = c.k; b.textContent = c.t;
      b.onclick = ev => {
        ev.stopPropagation(); if (b.classList.contains('right') || b.classList.contains('wrong')) return;
        // tapping a card that is already in a box, while holding another card, drops the held card into that box
        if (selected && selected !== b && b.parentElement.dataset.bin) { place(selected, b.parentElement); return; }
        select(b);
      };
      b.addEventListener('dragstart', ev => { select(b); ev.dataTransfer.setData('text/plain', c.k); ev.dataTransfer.effectAllowed = 'move'; });
      poolEl.appendChild(b);
    });
    selected = null;
    document.querySelectorAll('#sortView [data-bin]').forEach(bin => {
      bin.onclick = () => { if (selected) place(selected, bin); };
      bin.onkeydown = ev => { if ((ev.key === 'Enter' || ev.key === ' ') && selected) { ev.preventDefault(); place(selected, bin); } };
      bin.addEventListener('dragover', ev => { ev.preventDefault(); bin.classList.add('over'); });
      bin.addEventListener('dragleave', () => bin.classList.remove('over'));
      bin.addEventListener('drop', ev => { ev.preventDefault(); bin.classList.remove('over'); const k = ev.dataTransfer.getData('text/plain'); const card = document.querySelector(`#sortView .vcard[data-k="${k}"]`); if (card) place(card, bin); });
    });
    const check = $('checkBtn'); check.hidden = false; check.disabled = true; check.textContent = 'Check';
    check.onclick = checkSort;
    $('sortBack').onclick = () => setMode('menu');
  }
  function select(card) {
    document.querySelectorAll('#sortView .vcard.sel').forEach(x => x.classList.remove('sel'));
    selected = selected === card ? null : card;
    if (selected) selected.classList.add('sel');
  }
  function place(card, bin) {
    if (card.classList.contains('right') || card.classList.contains('wrong')) return;
    bin.appendChild(card); card.classList.remove('sel'); selected = null;
    $('checkBtn').disabled = $('pool').childElementCount > 0;
  }
  function checkSort() {
    const ex = run.list[run.i];
    let right = 0;
    document.querySelectorAll('#sortView .bin .vcard').forEach(card => {
      const c = ex.cards[+card.dataset.k], bin = card.parentElement.dataset.bin;
      card.draggable = false;
      if (c.c === bin) { card.classList.add('right'); right++; }
      else {
        card.classList.add('wrong');
        card.insertAdjacentHTML('beforeend', `<span class="why">Belongs in <b>${M.BINS[c.c].name}</b>. ${esc(c.why || DEFAULT_WHY[c.c])}</span>`);
        // move it where it belongs, so the finished boxes are all correct
        document.querySelector(`#sortView .bin[data-bin="${c.c}"]`).appendChild(card);
      }
    });
    const n = ex.cards.length;
    run.points += right; run.max += n;
    $('checkBtn').hidden = true; $('pool').hidden = true;
    const fb = $('sortFeedback');
    fb.innerHTML = `<div class="fb ${right === n ? 'good' : 'bad'}"><b>${right} of ${n}</b> right first time.${right === n ? ' Perfect sorting!' : ' The red cards have been moved to where they belong. Read why.'}</div>`;
    const finish = extra => {
      const score = (right + (extra || 0)) / (n + (ex.follow ? 1 : 0));
      run.results.push(score >= 0.99 ? 2 : score >= 0.6 ? 1 : 0);
      $('sortDots').innerHTML = dots();
      button(fb, run.i + 1 < run.list.length ? 'Next experiment →' : 'Finish', () => { run.i++; nextSort(); });
    };
    if (ex.follow) {
      mcq(fb, ex.follow.q, ex.follow.opts.map(o => ({ id: o.id, t: esc(o.t) })), ex.follow.correct, ex.follow.explain, ok => { run.max++; if (ok) run.points++; fb.querySelectorAll('.row .btn').forEach(b => { b.hidden = true; }); finish(ok ? 1 : 0); });
    } else finish(0);
  }

  // ══ Spot the problem ═════════════════════════════════════════════════════════
  function startPlan() {
    run = { kind: 'plan', level: 3, list: shuffle(M.LEVEL3).slice(0, 6), i: 0, points: 0, max: 0, results: [] };
    nextPlan();
  }
  function nextPlan() {
    if (run.i >= run.list.length) return endRound();
    const p = run.list[run.i];
    $('labbook').innerHTML = `<h3>${esc(p.who)}'s experiment</h3>
      <p><b>Aim:</b> ${esc(p.aim)}</p>
      <p><b>Method:</b></p><ol>${p.method.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <p><b>Results:</b></p>
      <table><tr>${p.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${p.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    const side = $('planSide');
    side.innerHTML = `<div class="dots">${dots()}</div><div class="step">Plan ${run.i + 1} of ${run.list.length}</div><h2>What's wrong with it?</h2>`;
    let got = 0;
    mcq(side, `What is the <b>biggest problem</b> with ${esc(p.who)}'s test?`, p.flaw.opts.map(o => ({ id: o.id, t: esc(o.t) })), p.flaw.correct, p.flaw.explain, ok => {
      if (ok) got++;
      mcq(side, 'What is the <b>best way to fix it</b>?', p.fix.opts.map(o => ({ id: o.id, t: esc(o.t) })), p.fix.correct, p.fix.explain, ok2 => {
        if (ok2) got++;
        run.points += got; run.max += 2; run.results.push(got); run.i++;
        nextPlan();
      });
    });
    const back = add(side, '<div class="row"><button class="btn ghost" type="button">← Levels</button></div>');
    back.querySelector('button').onclick = () => setMode('menu');
  }

  // ══ End of a round ═══════════════════════════════════════════════════════════
  function endRound() {
    const stars = starsFor(run.points, run.max);
    const id = String(run.level);
    if (stars > (progress.best[id] || 0)) { progress.best[id] = stars; save(progress); }
    $('endTitle').textContent = run.kind === 'plan' ? 'Level 3 finished' : `Level ${run.level} finished`;
    $('endStars').innerHTML = starsHtml(stars);
    $('endSummary').innerHTML = `You scored <b>${run.points}</b> out of ${run.max}. ` + (stars === 3 ? 'Excellent: you really know your variables.' : stars === 2 ? 'Good work. Try again for three stars: the experiments change each time.' : 'Have another go. Ask: what is being changed on purpose? What is measured? What else could change the result?');
    const nextLevel = run.kind === 'plan' ? null : run.level === 1 ? () => setMode('sort', { level: 2 }) : () => setMode('plan');
    $('nextLevelBtn').hidden = !nextLevel;
    $('nextLevelBtn').textContent = run.kind === 'plan' ? '' : run.level === 1 ? 'Level 2 →' : 'Level 3 →';
    $('nextLevelBtn').onclick = () => { $('endOverlay').hidden = true; nextLevel(); };
    const again = run.kind === 'plan' ? () => setMode('plan') : (lv => () => setMode('sort', { level: lv }))(run.level);
    $('againBtn').onclick = () => { $('endOverlay').hidden = true; again(); };
    $('menuBtn').onclick = () => { $('endOverlay').hidden = true; setMode('menu'); };
    $('endOverlay').hidden = false;
    $('againBtn').focus();
  }

  // ══ Run your own test ════════════════════════════════════════════════════════
  const I = { id: null, inv: null, settings: {}, method: null, trials: [], busy: false, started: false, view: {}, run: null };
  function factorLabel(f, v) { return f.labels ? f.labels[v] : `${v}${f.unit ? ' ' + f.unit : ''}`; }
  function startInv(id) {
    const inv = M.INVESTIGATIONS[id] ? M.INVESTIGATIONS[id] : M.INVESTIGATIONS.pendulum;
    I.id = M.INVESTIGATIONS[id] ? id : 'pendulum'; I.inv = inv; I.trials = []; I.busy = false; I.run = null; I.concluded = false;
    I.settings = {}; inv.factors.forEach(f => { I.settings[f.id] = f.start; });
    I.method = inv.methods[0].id;
    $('invStartTitle').textContent = inv.name;
    $('invStartText').innerHTML = inv.mission + ' You can run as many trials as you like.';
    $('invStart').hidden = I.started;
    $('invStartBtn').onclick = () => { I.started = true; $('invStart').hidden = true; };
    $('graphTitle').textContent = `Graph: ${inv.dv.name.toLowerCase()} against ${inv.factors[0].name.toLowerCase()}`;
    $('conclCard').hidden = true;
    renderInvSide(); renderResults();
    const ctx0 = { t: 0 };
    runAnim($('invStage'), (ctx, dt, t) => { ctx0.t = t; stepInv(dt); drawInv(ctx, t); });
  }
  function renderInvSide() {
    const inv = I.inv;
    const ctrl = f => {
      const vals = f.values;
      return `<div class="ctrl"><label class="lbl">${f.name}</label><div class="seg" role="group" aria-label="${f.name}">${vals.map(v => `<button type="button" data-f="${f.id}" data-v="${v}" aria-pressed="${I.settings[f.id] === v}">${f.labels ? f.labels[v] : v}</button>`).join('')}</div>${f.unit ? `<span class="small muted"> ${f.unit}</span>` : ''}</div>`;
    };
    $('invSide').innerHTML = `<div class="step">Run your own test · ${inv.name}</div><h2>Your mission</h2><p>${inv.mission}</p>
      <p class="small muted">${inv.fixed}</p>
      ${inv.factors.map(ctrl).join('')}
      <div class="ctrl"><label class="lbl">How will you measure it?</label><div class="method">${inv.methods.map(m => `<label class="${I.method === m.id ? 'on' : ''}"><input type="radio" name="method" value="${m.id}" ${I.method === m.id ? 'checked' : ''}><span><b>${m.name}</b><small>${m.note}</small></span></label>`).join('')}</div></div>
      <div class="row"><button class="btn" id="runBtn" type="button">Run a trial</button><button class="btn ghost" id="conclBtn" type="button" ${I.trials.length >= 2 ? '' : 'disabled'}>Make my conclusion</button></div>
      <div class="row"><button class="btn ghost" id="invMenu" type="button">← All activities</button></div>`;
    $('invSide').querySelectorAll('[data-f]').forEach(b => {
      b.onclick = () => {
        if (I.busy) return;
        const f = inv.factors.find(x => x.id === b.dataset.f);
        I.settings[f.id] = typeof f.values[0] === 'number' ? +b.dataset.v : b.dataset.v;
        renderInvSide();
      };
    });
    $('invSide').querySelectorAll('input[name=method]').forEach(r => { r.onchange = () => { I.method = r.value; renderInvSide(); }; });
    $('runBtn').onclick = runTrial;
    $('runBtn').disabled = I.busy;
    $('conclBtn').onclick = showConclusion;
    $('invMenu').onclick = () => setMode('menu');
  }
  function runTrial() {
    if (I.busy) return;
    if (!I.started) { I.started = true; $('invStart').hidden = true; }
    const res = M.runTrial(I.id, I.settings, I.method);
    const m = I.inv.methods.find(x => x.id === I.method);
    // animation length: real time for a few swings, sped up for long runs
    const real = res.truth * m.n;
    const speed = I.id === 'pendulum' ? (m.n === 1 ? 1 : Math.max(1, Math.ceil(real / 6))) : Math.max(1, Math.round(real / 5));
    I.run = { res, m, real, speed, t: 0 };
    I.busy = true;
    if (reduced) I.run.t = real;
    renderInvSide();
  }
  function stepInv(dt) {
    const r = I.run; if (!r || r.done) return;
    r.t += dt * r.speed;
    if (r.t >= r.real) {
      r.t = r.real; r.done = true; I.busy = false;
      I.trials.push(r.res);
      renderResults(); renderInvSide();
    }
  }
  function drawInv(ctx, t) {
    const r = I.run, inv = I.inv;
    if (I.id === 'pendulum') {
      const s = r && !r.done ? r.res.settings : I.settings;
      const T = inv.value(s);
      let angle = 0, timerTxt = '0.00', count = null, countOf = null, sub = 'stopwatch', speed = '';
      const amp = 10 * Math.PI / 180;
      if (r && !r.done) {
        angle = amp * Math.cos(2 * Math.PI * r.t / T);
        timerTxt = r.t.toFixed(2); count = Math.floor(r.t / T); countOf = r.m.n;
        speed = r.speed > 1 ? `Playing at ×${r.speed} speed` : 'Real time';
      } else if (r && r.done) {
        angle = 0; timerTxt = r.res.total.toFixed(2); count = r.m.n; countOf = r.m.n;
        sub = r.m.n > 1 ? `÷ ${r.m.n} = ${r.res.measured.toFixed(2)} s per swing` : 'time for 1 swing';
      } else angle = amp;
      D.pendulum(ctx, { length: s.length, mass: s.mass, angle, timer: timerTxt, timerSub: sub, count, countOf, speed });
    } else {
      const s = r && !r.done ? r.res.settings : I.settings;
      let left = 1, timerTxt = '0', speed = '', sub = I.method === 'sensor' ? 'data logger' : 'stopwatch';
      if (r && !r.done) { left = Math.max(0, 1 - r.t / r.real); timerTxt = String(Math.floor(r.t)); speed = `Playing at ×${r.speed} speed`; }
      else if (r && r.done && sameSettings(r.res.settings, I.settings) && r.res.method === I.method) { left = 0; timerTxt = String(Math.round(r.res.measured)); sub = 'time to dissolve (s)'; }
      D.beaker(ctx, { temp: s.temp, stir: s.stir, left, t, timer: timerTxt, timerSub: sub, sensor: (r && !r.done ? r.res.method : I.method) === 'sensor', speed });
    }
  }
  function sameSettings(a, b) { return Object.keys(a).every(k => a[k] === b[k]); }
  function methodName(id) { return I.inv.methods.find(m => m.id === id).name; }
  function fmt(v) { return v.toFixed(I.inv.dv.dp); }
  function renderResults(highlight) {
    const inv = I.inv, f = inv.factors;
    $('clearBtn').disabled = !I.trials.length;
    $('clearBtn').textContent = 'Clear results';
    $('clearBtn').onclick = () => {
      const b = $('clearBtn');
      if (b.dataset.armed) { I.trials = []; delete b.dataset.armed; $('conclCard').hidden = true; renderResults(); renderInvSide(); return; }
      b.dataset.armed = '1'; b.textContent = 'Press again to clear all trials';
      setTimeout(() => { delete b.dataset.armed; if (b.textContent !== 'Clear results') b.textContent = 'Clear results'; }, 3000);
    };
    if (!I.trials.length) { $('resTable').innerHTML = '<p class="muted small">No trials yet. Choose your settings and press <b>Run a trial</b>.</p>'; $('avgTable').innerHTML = ''; drawGraph(); renderMaths(); return; }
    const hl = highlight || {};
    $('resTable').innerHTML = `<table class="res"><tr><th>Trial</th>${f.map(x => `<th>${x.name}${x.unit ? ` (${x.unit})` : ''}</th>`).join('')}<th>Method</th><th class="num">${inv.dv.name} (${inv.dv.unit})</th></tr>
      ${I.trials.map((t, k) => `<tr class="${hl[k] || ''}"><td>${k + 1}</td>${f.map(x => `<td>${x.labels ? x.labels[t.settings[x.id]] : t.settings[x.id]}</td>`).join('')}<td class="small">${methodName(t.method)}</td><td class="num">${fmt(t.measured)}</td></tr>`).join('')}</table>`;
    const groups = M.groupMeans(I.trials);
    $('avgTable').innerHTML = `<table class="res"><tr>${f.map(x => `<th>${x.name}</th>`).join('')}<th>Method</th><th class="num">Trials</th><th class="num">Mean (${inv.dv.unit})</th><th class="num">Spread</th></tr>
      ${groups.map(g => `<tr>${f.map(x => `<td>${factorLabel(x, g.settings[x.id])}</td>`).join('')}<td class="small">${methodName(g.method)}</td><td class="num">${g.values.length}</td><td class="num">${fmt(g.mean)}</td><td class="num">${g.values.length > 1 ? fmt(Math.max(...g.values) - Math.min(...g.values)) : '–'}</td></tr>`).join('')}</table>`;
    drawGraph(); renderMaths();
  }
  const SERIES = ['#7fe9ff', '#ffd36b', '#ff8fb1', '#a3ff9b', '#c9a7ff'];
  function drawGraph() {
    const c = $('graph'); if (!c || !c.offsetParent) return;
    const g = c.getContext('2d'), w = c.width, h = c.height, inv = I.inv, fx = inv.factors[0], fs = inv.factors[1];
    g.clearRect(0, 0, w, h);
    const xs = fx.values, top = Math.max(1e-6, ...I.trials.map(t => t.measured)) * 1.1, mag = Math.pow(10, Math.floor(Math.log10(top))), ymax = Math.ceil(top / (mag / 2)) * (mag / 2);
    const X = v => 60 + (xs.indexOf(v) + 0.5) / xs.length * (w - 80), Y = v => h - 40 - v / ymax * (h - 60);
    g.strokeStyle = '#3a4a5c'; g.fillStyle = '#9fb0cc'; g.font = '12px system-ui'; g.lineWidth = 1;
    for (let k = 0; k <= 4; k++) { const v = ymax * k / 4, y = Y(v); g.beginPath(); g.moveTo(56, y); g.lineTo(w - 10, y); g.stroke(); g.textAlign = 'right'; g.fillText(fmt(v), 52, y + 4); }
    g.textAlign = 'center'; xs.forEach(v => g.fillText(String(fx.labels ? fx.labels[v] : v), X(v), h - 22));
    g.fillText(`${fx.name}${fx.unit ? ' (' + fx.unit + ')' : ''}`, w / 2, h - 5);
    g.save(); g.translate(14, h / 2); g.rotate(-Math.PI / 2); g.fillText(`${inv.dv.name} (${inv.dv.unit})`, 0, 0); g.restore();
    // one colour per value of the second factor; mean line per colour
    const groups = M.groupMeans(I.trials);
    fs.values.forEach((sv, si) => {
      const col = SERIES[si % SERIES.length];
      const pts = groups.filter(gr => gr.settings[fs.id] === sv).sort((a, b) => xs.indexOf(a.settings[fx.id]) - xs.indexOf(b.settings[fx.id]));
      if (pts.length > 1) { g.strokeStyle = col; g.globalAlpha = 0.5; g.lineWidth = 2; g.beginPath(); pts.forEach((p, k) => { const x = X(p.settings[fx.id]), y = Y(p.mean); k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.globalAlpha = 1; }
      I.trials.forEach((t, k) => {
        if (t.settings[fs.id] !== sv) return;
        g.fillStyle = col; g.beginPath(); g.arc(X(t.settings[fx.id]) + (si - 1) * 6, Y(t.measured), 4.5, 0, Math.PI * 2); g.fill();
      });
    });
    // key
    g.textAlign = 'left'; let kx = 64;
    fs.values.forEach((sv, si) => { if (!I.trials.some(t => t.settings[fs.id] === sv)) return; g.fillStyle = SERIES[si % SERIES.length]; g.beginPath(); g.arc(kx, 14, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#dfe6f5'; const txt = `${fs.name}: ${factorLabel(fs, sv)}`; g.fillText(txt, kx + 9, 18); kx += g.measureText(txt).width + 30; });
    $('graphNote').textContent = 'Each dot is one trial. Lines join the means. Different colours are different values of ' + fs.name.toLowerCase() + ': compare dots of the same colour for a fair test of ' + fx.name.toLowerCase() + '.';
  }
  function renderMaths() {
    const mc = $('mathsCard'); if (!mc) return;
    if (I.id === 'pendulum') {
      const est = M.estimateG(I.trials);
      mc.innerHTML = `<h2>Stage 6: what the physics predicts</h2>
        <p>For small swings, the time for one full swing (the period) is <code>T = 2π √(L / g)</code>. Mass doesn't appear in the formula at all.</p>
        <p>Squaring both sides: <code>T² = (4π² / g) × L</code>. So a graph of <b>T² against L</b> (in metres) is a straight line through the origin, with gradient <code>4π² / g</code>.</p>
        ${est ? `<p>From your ${est.n} trials, the best-fit gradient is <code>${est.gradient.toFixed(3)} s²/m</code>, so <code>g ≈ 4π² ÷ ${est.gradient.toFixed(3)} = <b>${est.g.toFixed(2)} m/s²</b></code> (accepted value 9.8 m/s²).</p><p class="small muted">Timing 10 swings and repeating each length makes your estimate much closer. Try it and see how your g changes.</p>` : '<p class="small muted">Run trials at two or more different lengths to estimate g from your own data.</p>'}`;
    } else {
      mc.innerHTML = `<h2>Going further: how many times faster?</h2>
        <p>Compare two means with a ratio: <code>time at the lower temperature ÷ time at the higher temperature</code>. For example, if a cube takes 150 s at 20 °C and 50 s at 65 °C, it dissolves <code>150 ÷ 50 = 3</code> times faster.</p>
        <p>Particles in hotter water move faster and hit the sugar harder and more often. Stirring carries the dissolved sugar away from the cube, so fresh water keeps reaching it.</p>
        <p class="small muted">Stage 6 link: rates of reaction and dissolving rise steeply with temperature, which is why the times shrink by about the same factor for every equal step in temperature.</p>`;
    }
  }
  window.addEventListener('layerchange', () => { drawGraph(); });

  function showConclusion() {
    const inv = I.inv, card = $('conclCard');
    card.hidden = false;
    card.innerHTML = `<h2>Your conclusion</h2><p class="small muted">Use only your own results. If your results can't show it yet, say so: that is a scientific answer too.</p>
      ${inv.factors.map(f => `<div class="fac"><b>Does the ${f.name.toLowerCase()} affect the ${inv.dv.name.toLowerCase()}?</b><br>
        <div class="seg" role="group" data-ans="${f.id}"><button type="button" data-a="yes" aria-pressed="false">Yes, it does</button><button type="button" data-a="no" aria-pressed="false">No, it doesn't</button><button type="button" data-a="cant" aria-pressed="false">My results can't tell</button></div></div>`).join('')}
      <div class="row"><button class="btn" id="judgeBtn" type="button" disabled>Check my conclusion</button></div><div id="judgeOut"></div>`;
    const ans = {};
    card.querySelectorAll('[data-ans]').forEach(seg => {
      seg.querySelectorAll('button').forEach(b => { b.onclick = () => { ans[seg.dataset.ans] = b.dataset.a; seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('judgeBtn').disabled = Object.keys(ans).length < inv.factors.length; }; });
    });
    $('judgeBtn').onclick = () => judgeAll(ans);
    card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
  }
  function judgeAll(ans) {
    const inv = I.inv, out = $('judgeOut');
    const hl = {};
    let html = '';
    inv.factors.forEach(f => {
      const r = M.judge(I.id, I.trials, f.id, ans[f.id]);
      const other = inv.factors.find(x => x.id !== f.id);
      const name = f.name.toLowerCase();
      let msg;
      if (r.verdict === 'none') {
        const u = r.unfair[0];
        msg = `You never changed the ${name} while keeping the ${other.name.toLowerCase()} and the method the same, so <b>your results can't tell</b> yet.` +
          (u ? ` For example, trials ${u[0] + 1} and ${u[1] + 1} changed more than one thing (rows shaded red), so any difference could come from either.` : '') +
          ` Run trials where only the ${name} changes.`;
        if (u) { hl[u[0]] = 'unfair'; hl[u[1]] = 'unfair'; }
      } else {
        const [a, b] = r.pair; hl[a] = hl[a] || 'hl'; hl[b] = hl[b] || 'hl';
        const pair = `Trials ${a + 1} and ${b + 1} are a fair test of the ${name} (highlighted yellow): only the ${name} changed.`;
        if (r.verdict === 'effect') msg = `${pair} The difference (${fmt(r.biggest)} ${inv.dv.unit}) is much bigger than your measurement error, so <b>the ${name} does affect it</b>.`;
        else if (r.verdict === 'noeffect') msg = `${pair} The differences are tiny, about the size of your measurement error, so <b>the ${name} makes no real difference</b>.`;
        else if (r.verdict === 'unclear') msg = `${pair} But the difference is about the size of your measurement error, so it is hard to be sure. Try a wider range of values, repeats, or a more precise method. (In fact the ${name} <b>does</b> have an effect.)`;
        else msg = `${pair} The difference you found (${fmt(r.biggest)} ${inv.dv.unit}) is no bigger than the error in your timing. Repeat those trials: if the difference doesn't stay, it was measurement error. (In fact the ${name} <b>has no effect</b>.)`;
      }
      html += `<div class="fb ${r.ok ? 'good' : 'bad'}"><b>${f.name}: ${r.ok ? 'well reasoned.' : 'not quite.'}</b> ${msg}</div>`;
    });
    const { repeats } = M.repeatSpread(I.trials);
    const tips = [];
    if (!repeats) tips.push('You didn\'t repeat any trial with exactly the same settings, so you couldn\'t see how much your measurements vary. Repeat each one at least 3 times.');
    if (I.trials.some(t => t.method === I.inv.methods[0].id) && I.inv.methods[0].err / I.inv.methods[0].n > I.inv.methods[1].err / I.inv.methods[1].n * 3) tips.push(`Some trials used "${I.inv.methods[0].name}". ${I.inv.methods[1].name} is much more precise. Compare trials using the same method only.`);
    if (tips.length) html += `<div class="fb info"><b>To make your evidence stronger:</b> ${tips.join(' ')}</div>`;
    html += '<p class="small muted">Turn on <b>Averages</b> and <b>Graph</b> above to see your evidence another way. You can keep running trials and check again.</p>';
    out.innerHTML = html;
    renderResults(hl);
  }

  // ── start ───────────────────────────────────────────────────────────────────
  const m0 = params.get('mode');
  if (m0 === 'learn') setMode('learn');
  else if (m0 === 'sort') setMode('sort', { level: params.get('level') === '2' ? 2 : 1 });
  else if (m0 === 'plan') setMode('plan');
  else if (m0 === 'investigate') setMode('investigate', { exp: params.get('exp') || 'pendulum' });
  else setMode('menu');

  window.FairLab = { setMode, I, get run() { return run; } };
})();
