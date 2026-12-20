// Reading Scales Lab: page logic (menus, a round of questions, feedback, practice mode).
(function () {
  'use strict';
  const M = window.ScalesModel, D = window.ScalesDraw;
  const $ = id => document.getElementById(id);
  const SAVE_KEY = 'rs_progress_v1';
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── saved progress (best stars per level) ──────────────────────────
  function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || { best: {} }; } catch (e) { return { best: {} }; } }
  function save(p) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(p)); } catch (e) { /* private mode */ } }
  let progress = load();

  function starsHtml(n) { return '★★★'.split('').map((s, i) => `<span class="${i < n ? '' : 'off'}">★</span>`).join(''); }
  function starsFor(points, max) { const f = points / max; return f >= 0.85 ? 3 : f >= 0.6 ? 2 : f >= 0.35 ? 1 : 0; }

  // ── views ───────────────────────────────────────────────────
  function show(view) {
    ['levelsView', 'practiseView', 'quizView'].forEach(v => { $(v).hidden = v !== view; });
    document.querySelectorAll('nav.tabs a').forEach(a => {
      const on = (view === 'practiseView' && a.dataset.tab === 'practise') || (view !== 'practiseView' && a.dataset.tab === 'levels');
      a.setAttribute('aria-current', on ? 'page' : 'false');
    });
    window.scrollTo(0, 0);
  }

  function renderLevels() {
    $('levelCards').innerHTML = M.LEVELS.map(l => `<div class="card level">
      <div class="n">Level ${l.n}</div><h3>${l.name}</h3><p>${l.blurb}</p>
      <div class="row"><span class="stars" title="Best result">${starsHtml(progress.best[l.n] || 0)}</span>
      <button class="btn" data-level="${l.n}">Start</button></div></div>`).join('');
    $('levelCards').querySelectorAll('button[data-level]').forEach(b => b.addEventListener('click', () => startRound(+b.dataset.level)));
  }
  function renderTools() {
    $('toolLists').innerHTML = M.LEVELS.map(l => `<h2>Level ${l.n}: ${l.name}</h2><div class="tools">` +
      M.TOOLS.filter(t => t.level === l.n).map(t => `<button data-tool="${t.id}">${t.name}</button>`).join('') + '</div>').join('');
    $('toolLists').querySelectorAll('button[data-tool]').forEach(b => b.addEventListener('click', () => startPractice(b.dataset.tool)));
  }

  // ── a round or a practice run ──────────────────────────────────────
  let run = null;   // { mode: 'round'|'practice', level, tool, questions, i, results: [], streak }
  let q = null, tries = 0, done = false, lastTyped = '';

  function startRound(level) {
    run = { mode: 'round', level, questions: M.makeRound(level), i: 0, results: [] };
    show('quizView'); ask();
  }
  function startPractice(toolId) {
    run = { mode: 'practice', tool: toolId, i: 0, results: [], right: 0 };
    run.questions = [M.makeQuestion(toolId)];
    show('quizView'); ask();
  }

  function ask() {
    q = run.questions[run.i]; tries = 0; done = false;
    $('stage').innerHTML = D.render(q.draw);
    const svg = $('stage').querySelector('svg');
    if (svg) svg.setAttribute('aria-label', `${q.title}. ${q.prompt}`);
    swingNeedles();
    $('qtitle').textContent = q.title;
    $('qprompt').textContent = q.prompt;
    $('unit').textContent = q.unit;
    $('hint').textContent = q.hint;
    $('answer').value = ''; $('answer').disabled = false;
    $('checkBtn').disabled = false; $('checkBtn').hidden = false;
    $('feedback').hidden = true; $('howWrap').hidden = true; $('steps').hidden = true; $('howBtn').hidden = false;
    $('howBtn').textContent = 'Show me how';
    $('nextBtn').hidden = true;
    $('steps').innerHTML = q.steps.map(s => `<li>${s}</li>`).join('');
    if (run.mode === 'round') {
      $('qcount').textContent = `Level ${run.level} · Question ${run.i + 1} of ${run.questions.length}`;
      $('dots').innerHTML = run.questions.map((_, i) => `<span class="${i === run.i ? 'now' : (run.results[i] !== undefined ? 'r' + run.results[i].points : '')}"></span>`).join('');
      $('backBtn').textContent = '← Levels';
    } else {
      $('qcount').textContent = run.i ? `Practice · ${run.right} right out of ${run.i}` : 'Practice';
      $('dots').innerHTML = '';
      $('backBtn').textContent = '← Tools';
    }
    const k = q.draw.kind, thumb = k === 'cylinder' || k === 'thermometer' || (k === 'spring' && !(q.draw.lo === 0 && q.draw.hi === q.draw.max));
    $('stageTip').textContent = thumb ? 'The yellow box on the left shows which part of the tool is zoomed in.'
      : k === 'ruler' ? 'Tip: look straight down at each end of the object.'
      : k === 'tape' ? 'Tip: read the tape where the card touches it.'
      : 'Tip: on a phone, pinch to zoom in on the picture.';
    if (window.matchMedia('(pointer: fine)').matches) $('answer').focus({ preventScroll: true });
  }

  // Needles glide into place (no bounce), so the picture never flashes or jumps.
  function swingNeedles() {
    const needles = $('stage').querySelectorAll('[data-needle]');
    if (!needles.length || reduceMotion) return;
    const t0 = performance.now(), dur = 900;
    needles.forEach(n => n.setAttribute('transform', `rotate(${n.dataset.from} ${n.dataset.cx} ${n.dataset.cy})`));
    (function step(now) {
      const f = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - f, 3);
      needles.forEach(n => {
        const a = +n.dataset.from + (+n.dataset.to - +n.dataset.from) * e;
        n.setAttribute('transform', `rotate(${a} ${n.dataset.cx} ${n.dataset.cy})`);
      });
      if (f < 1) requestAnimationFrame(step);
    })(t0);
  }

  function fmtAns(v) { return M.fmt(v) + (q.unit ? ' ' + q.unit : ''); }

  // A nudge that fits the mistake.
  function nudge(result, v) {
    if (result === 'close') return 'Close, but about one small mark out. Check what each small mark is worth, then count again.';
    if (result === 'unit') {
      if (q.tool === 'ruler') return 'That is the length in centimetres. The question asks for millimetres (1 cm = 10 mm).';
      if (q.tool === 'tapem') return 'That is the reading in centimetres. Now change it to metres (100 cm = 1 m).';
      if (q.tool === 'dminutes') return 'Careful: the first part is minutes, not seconds. Change the minutes into seconds and add them on.';
      return 'That is the number you can see. Now finish the job: ' + q.hint;
    }
    if (q.tool === 'multirange') {
      if (q.rowFactor !== 1 && Math.abs(v - q.rowReading) <= q.rowTol + 1e-9)
        return 'You read the right row of numbers, but no row matches the socket the red lead is in. Now scale your reading to match that socket.';
      if (q.wrongRows.some(w => Math.abs(v - w.reading) <= w.tol + 1e-9))
        return 'That is what the needle shows on a different row of numbers. Which socket is the red lead plugged into?';
    }
    if (q.answer < 0 && Math.abs(v + q.answer) <= q.tol + 1e-9) return 'Check the sign: is the reading above zero or below it?';
    return q.hint;
  }

  function onCheck(e) {
    e.preventDefault();
    if (done) { next(); return; }
    const text = $('answer').value;
    const result = M.check(q, text);
    const fb = $('feedback');
    if (result === 'blank') { fb.hidden = false; fb.className = 'feedback info'; fb.textContent = 'Type a number first.'; return; }
    tries++; lastTyped = text;
    const v = M.parseAnswer(text);
    if (result === 'right') {
      const points = tries === 1 ? 2 : 1;
      const exact = Math.abs(v - q.answer) < 1e-9;
      fb.className = 'feedback good';
      fb.textContent = (tries === 1 ? '✔ Right!' : '✔ Got it on your second go.') +
        (exact ? '' : ` We read it as ${fmtAns(q.answer)}. Anything within half a small mark counts.`);
      finish(points);
      $('howWrap').hidden = false; $('howBtn').textContent = 'Show the working';
    } else if (tries === 1) {
      fb.className = 'feedback bad';
      fb.textContent = 'Not quite. ' + nudge(result, v) + ' Have another go.';
      $('answer').select();
    } else {
      fb.className = 'feedback bad';
      fb.textContent = `Not this time. The reading is ${fmtAns(q.answer)}. Here is how to get it:`;
      $('steps').hidden = false; $('howBtn').hidden = true;
      $('howWrap').hidden = false;
      finish(0);
    }
    fb.hidden = false;
  }

  function finish(points) {
    done = true;
    $('answer').disabled = true;
    $('checkBtn').hidden = true;
    $('nextBtn').hidden = false;
    run.results[run.i] = { points, typed: lastTyped, q };
    if (run.mode === 'round') {
      const dots = $('dots').children; if (dots[run.i]) dots[run.i].className = 'r' + points;
      $('nextBtn').textContent = run.i + 1 < run.questions.length ? 'Next question →' : 'See my results →';
    } else {
      if (points) run.right++;
      $('qcount').textContent = `Practice · ${run.right} right out of ${run.i + 1}`;
      $('nextBtn').textContent = 'Another one →';
    }
    $('nextBtn').focus({ preventScroll: true });
  }

  function next() {
    if (run.mode === 'practice') {
      run.i++; run.questions.push(M.makeQuestion(run.tool, Math.random, run.i)); ask(); return;
    }
    if (run.i + 1 < run.questions.length) { run.i++; ask(); return; }
    endRound();
  }

  function endRound() {
    const total = run.results.reduce((s, r) => s + r.points, 0), max = run.questions.length * 2;
    const stars = starsFor(total, max);
    if (stars > (progress.best[run.level] || 0)) { progress.best[run.level] = stars; save(progress); }
    const lvl = M.LEVELS.find(l => l.n === run.level);
    $('endTitle').textContent = `Level ${run.level}: ${lvl.name}`;
    $('endStars').innerHTML = starsHtml(stars);
    $('endSummary').textContent = `You scored ${total} out of ${max}. ` +
      (stars === 3 ? 'Excellent reading!' : stars === 2 ? 'Good work. Try again for three stars.' : 'Have another go: check what each small mark is worth before you count.');
    $('endTable').innerHTML = '<tr><th>Tool</th><th>You wrote</th><th class="r">Reading</th></tr>' + run.results.map(r =>
      `<tr><td>${r.q.title}</td><td>${r.typed ? r.typed.replace(/</g, '&lt;') : '-'} ${r.points === 2 ? '✔' : r.points === 1 ? '✔ (2nd go)' : '✘'}</td><td class="r">${M.fmt(r.q.answer)} ${r.q.unit}</td></tr>`).join('');
    $('nextLevelBtn').hidden = run.level >= M.LEVELS.length;
    $('endOverlay').hidden = false;
    $('againBtn').focus();
  }
  function closeEnd() { $('endOverlay').hidden = true; }

  // ── wiring ──────────────────────────────────────────────────
  $('answerForm').addEventListener('submit', onCheck);
  $('nextBtn').addEventListener('click', next);
  $('howBtn').addEventListener('click', () => { $('steps').hidden = false; $('howBtn').hidden = true; });
  $('backBtn').addEventListener('click', () => {
    if (run && run.mode === 'practice') { show('practiseView'); location.hash = 'practise'; }
    else { renderLevels(); show('levelsView'); location.hash = 'levels'; }
  });
  $('againBtn').addEventListener('click', () => { closeEnd(); startRound(run.level); });
  $('nextLevelBtn').addEventListener('click', () => { closeEnd(); startRound(run.level + 1); });
  $('menuBtn').addEventListener('click', () => { closeEnd(); renderLevels(); show('levelsView'); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && done && !$('quizView').hidden && $('endOverlay').hidden && document.activeElement !== $('nextBtn')) { e.preventDefault(); next(); }
  });
  function route() {
    if (location.hash === '#practise') show('practiseView');
    else { renderLevels(); show('levelsView'); }
  }
  window.addEventListener('hashchange', route);

  // Read-only handle for automated checks of the page.
  window.ReadingScales = { get question() { return q; }, get run() { return run; } };

  renderLevels(); renderTools();
  // Teacher links: ?level=3 starts that level; ?tool=cyl10 starts practice on one tool.
  const params = new URLSearchParams(location.search);
  const lv = +params.get('level'), tl = params.get('tool');
  if (tl && M.TOOLS.some(t => t.id === tl)) startPractice(tl);
  else if (lv >= 1 && lv <= M.LEVELS.length) startRound(lv);
  else route();
})();
