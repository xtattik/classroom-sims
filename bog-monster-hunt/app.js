// Bog Monster Hunt: the screen. Rules and stats sums are in rules.js, pictures in draw.js.
(function () {
  'use strict';
  const R = window.BogRules, D = window.BogDraw, url = new URLSearchParams(location.search), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], view = $('#view');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MODES = ['start', 'play', 'stats'], KEY = 'bog-monster-hunt', MAX_PLANS = 8, FIRST = ['No set plan', 'Start in the middle'];
  const whole = (k, lo, hi, other) => { const v = Math.floor(+url.get(k)); return url.get(k) && v >= lo && v <= hi ? v : other; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`, monsters = k => `${k} ${k === 1 ? 'monster' : 'monsters'}`;

  // ---- what is kept between visits (only in this browser) ----
  const S = { plans: FIRST.slice(), plan: FIRST[0], games: [], mute: false, n: 9, b: 3, m: 'locked' };
  try {
    const old = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('boggyman')) || {}; // 'boggyman' was the game's first name
    S.games = R.clean(old.games); S.mute = !!old.mute;
    if (Array.isArray(old.plans)) S.plans = [...new Set(FIRST.concat(old.plans.filter(p => typeof p === 'string' && p)))].slice(0, MAX_PLANS);
    if (S.plans.includes(old.plan)) S.plan = old.plan;
    if (old.n >= R.MIN && old.n <= R.MAX) S.n = Math.floor(old.n); if (old.b >= 1 && old.b <= 9) S.b = Math.floor(old.b); if (Object.keys(R.MOVES).includes(old.m)) S.m = old.m;
  } catch (e) { /* storage is off: start fresh */ }
  let saved = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { saved = false; } };
  S.n = whole('size', R.MIN, R.MAX, S.n); S.b = whole('monsters', 1, 9, S.b); if (Object.keys(R.MOVES).includes(url.get('move'))) S.m = url.get('move');

  // ---- sounds: three from the original game, two new ones made here ----
  const clips = {}; let audio = null, playing = [];
  const hush = () => { playing.forEach(n => { try { n.stop(); } catch (e) { /* already over */ } }); playing = []; };
  const play = name => synth(a => {
    if (!clips[name]) { const w = window.BogSounds.decode(name); clips[name] = a.createBuffer(1, w.data.length, w.rate); clips[name].getChannelData(0).set(w.data); }
    const n = a.createBufferSource(); n.buffer = clips[name]; n.connect(a.destination); n.onended = () => { playing = playing.filter(m => m !== n); }; playing.push(n); n.start();
  });
  function synth(fn) { if (S.mute) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume(); fn(audio, audio.currentTime); } catch (e) { /* no sound */ } }
  // Mud squelching as the monsters move.
  const squelch = () => synth((a, t) => { [0, 0.11].forEach((d, j) => { const b = a.createBuffer(1, a.sampleRate * 0.16, a.sampleRate), v = b.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / v.length); const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 7; f.frequency.setValueAtTime(j ? 330 : 700, t + d); f.frequency.exponentialRampToValueAtTime(j ? 850 : 220, t + d + 0.15); g.gain.value = 0.5; s.connect(f).connect(g).connect(a.destination); s.start(t + d); }); });
  // Your fewest squares yet.
  const tada = () => synth((a, t) => [523, 659, 784, 1047].forEach((h, i) => { const o = a.createOscillator(), g = a.createGain(), b = t + i * 0.12; o.type = 'triangle'; o.frequency.value = h; g.gain.setValueAtTime(0.001, b); g.gain.exponentialRampToValueAtTime(0.18, b + 0.02); g.gain.exponentialRampToValueAtTime(0.001, b + (i === 3 ? 0.7 : 0.2)); o.connect(g).connect(a.destination); o.start(b); o.stop(b + 0.75); }));

  // ---- the game ----
  let mode = MODES.includes(url.get('mode')) ? url.get('mode') : 'start', G = null, L = null, follow = 0, shade = false, helped = false, cursor = -1, pop = null, raf = 0, timers = [], record = null, say = '', best = false, wiping = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const where = i => `row ${Math.floor(i / G.n) + 1}, column ${i % G.n + 1}`;
  const started = () => G && G.opened > 0 && G.left > 0;
  // Games on the same setup, and played with or without the shading just like this one.
  const same = (r, g) => r.n === g.n && r.b === g.count && r.m === g.move && !!r.h === helped;
  const rec = quit => ({ t: Date.now(), n: G.n, b: G.count, m: G.move, s: S.plan, c: G.opened, h: helped, q: quit });
  function fresh() {
    if (started()) { S.games.push(rec(true)); }
    timers.forEach(clearTimeout); timers = []; hush(); cancelAnimationFrame(raf); pop = null;
    G = R.create({ n: S.n, monsters: S.b, move: S.m }); follow = 0; helped = shade; cursor = -1; record = null; best = false; save();
    say = `<p>${S.b === 1 ? 'A monster is' : `${S.b} monsters are`} hiding somewhere. Open any square to get your first clue${S.b === 1 ? '' : 's'}.</p>`;
  }
  function paint() {
    const c = $('#board'); if (!c || !G) return;
    L = D.board(c, G, { follow, shade: shade && G.left, cursor, pop });
  }
  function animate(at) {
    if (calm) return;
    const t0 = performance.now(), ms = G.cells[at] === R.FOUND ? 900 : 450;
    const step = now => { const t = Math.max(0, Math.min(1, (now - t0) / ms)); pop = t < 1 ? { at, t } : null; paint(); if (pop) raf = requestAnimationFrame(step); };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }
  function shoot(i) {
    if (!G.left) return;
    const r = R.open(G, i);
    if (!r) { say = '<p>That square is already open. Pick a green one.</p>'; $('#say').innerHTML = say; return; }
    const moved = G.move !== 'locked' && G.left;
    if (r.hit >= 0) { play('found'); say = `<p><b>You found Monster ${r.hit + 1}!</b> ${G.left ? `${G.left} to go.` : ''}</p>`; if (G.found[follow] && G.left) follow = G.found.indexOf(false); } else { play('miss'); say = `<p>Nobody in ${where(i)}.</p>`; }
    if (G.left) say += `<p>Monster ${follow + 1} ${moved ? 'was' : 'is'} <b>${R.WORDS[r.clues[follow]]}</b> of this square${r.clues[follow].length === 1 ? ', exactly in line' : ''}.${moved ? ` Since then, every monster has taken one step or stayed still.` : ''}</p>`;
    if (moved) later(squelch, r.hit >= 0 ? 1100 : 380);
    if (r.over) finish(r);
    animate(i); refresh();
  }
  function finish() {
    const before = S.games.filter(g => !g.q && same(g, G)).map(g => g.c);
    best = before.length > 0 && G.opened < Math.min(...before);
    record = rec(false); S.games.push(record); save();
    say = `<p><b>All found!</b> You opened ${count(G.opened, 'square')} out of ${G.n * G.n}.</p>`;
    later(() => play('over'), 1000); if (best) later(tada, 4300);
  }

  // ---- Play screen ----
  const btn = (act, label, ghost, v = '') => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" data-v="${esc(v)}">${label}</button>`;
  const chip = (act, v, label, on, cls = '') => `<button type="button" class="chip ${cls}" data-act="${act}" data-v="${v}" aria-pressed="${!!on}">${label}</button>`;
  const planSelect = (id, cur) => `<select id="${id}">${S.plans.map(p => `<option value="${esc(p)}"${p === cur ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select>`;
  const faces = () => $$('canvas[data-face]').forEach(c => D.face(c, +c.dataset.face));
  function clueList() {
    const last = G.log[G.log.length - 1];
    return `<div class="clues${G.count > 4 ? ' many' : ''}">${G.at.map((_, k) => { const d = last && last.clues[k]; return `<button type="button" class="clue${G.found[k] ? ' found' : ''}" data-act="follow" data-v="${k}" aria-pressed="${k === follow && !G.found[k]}" ${G.found[k] ? 'disabled' : ''}><canvas width="68" height="68" data-face="${k}"></canvas><span class="nm">Monster ${k + 1}</span>${d && d !== 'X' ? D.arrowSvg(d) : '<i></i>'}<b>${G.found[k] ? 'Found!' : d ? R.WORDS[d] : '?'}</b></button>`; }).join('')}</div>`;
  }
  function result() {
    const mine = S.games.filter(g => same(g, G) && !g.q && g.s === record.s), m = R.summary(mine), all = R.summary(S.games.filter(g => same(g, G)));
    return `<div class="card result"><h2>${best ? 'Your fewest yet!' : 'All found!'}</h2><p><b>${count(G.opened, 'square')}</b> to find ${monsters(G.count)} on a ${G.n} × ${G.n} marsh.</p>
      <div class="set"><label class="lab" for="used">Which strategy did you really use?</label>${planSelect('used', record.s)}</div>
      <p class="small">On this setup, “${esc(record.s)}” has taken you <b>${m.mean.toFixed(1)}</b> squares on average over ${count(m.games, 'game')}.${all.games > 1 ? ` Your fewest with any strategy is ${all.min}.` : ''}${m.games < 5 ? ' Luck plays a big part in one game, so play a few more before you judge it.' : ''}</p>
      <div class="row">${btn('new', 'Play again')}${btn('stats', 'Compare my strategies', true)}</div></div>`;
  }
  const settings = () => `<div class="card"><h2>Set up the marsh</h2>
    <div class="set"><label class="lab" for="size">Grid: <span id="sizeOut">${S.n} × ${S.n} (${S.n * S.n} squares)</span></label><input type="range" id="size" min="${R.MIN}" max="${R.MAX}" value="${S.n}"><div class="chips">${[[9, '9: original Easy'], [20, '20: original Difficult'], [30, '30: huge']].map(([v, t]) => chip('size', v, t, S.n === v)).join('')}</div></div>
    <div class="set"><span class="lab">How many monsters?</span><div class="nums">${Array.from({ length: 9 }, (_, i) => chip('b', i + 1, i + 1, S.b === i + 1)).join('')}</div></div>
    <div class="set"><span class="lab">Can they move?</span><div class="chips">${Object.entries(R.MOVES).map(([v, t]) => chip('m', v, t, S.m === v)).join('')}</div><p class="small muted">${{ locked: 'Each monster stays in the same square all game.', free: 'After every square you open, each monster takes one step in a random direction or stays still. They can’t step onto opened squares.', classic: 'In the original version of this game, a monster’s step was not quite random. Can you work out the pattern, and use it?' }[S.m]}</p></div>
    <div class="set"><label class="lab" for="plan">My strategy this game</label>${planSelect('plan', S.plan)}${S.plans.length < MAX_PLANS ? `<div class="add"><input class="txt" id="newPlan" maxlength="28" placeholder="Name a new strategy" aria-label="Name a new strategy">${btn('add', 'Add', true)}</div>` : ''}</div>
    ${started() ? `<p class="small">Changes to the marsh start with your next game.</p>` : ''}<div class="row">${btn('new', started() ? 'Give up and start a new game' : 'New game', started())}</div></div>`;
  function side() {
    return `${record ? result() : ''}<div class="card"><div class="top"><span><span class="big">${G.opened}</span> ${G.opened === 1 ? 'square' : 'squares'} opened</span><span><b>${G.left}</b> of ${G.count} still hiding</span><label class="sw"><input type="checkbox" id="sound" ${S.mute ? '' : 'checked'}> Sound</label></div>
      ${clueList()}<p class="small muted">${G.count > 1 ? 'Choose a monster to see its clues as arrows on the marsh.' : 'Each arrow on the marsh is the clue that square gave.'}</p>
      ${G.left ? `<label class="sw"><input type="checkbox" id="shade" ${shade ? 'checked' : ''}> Shade where ${G.count > 1 ? `Monster ${follow + 1}` : 'it'} could be</label>` : ''}
      <details${G.opened ? '' : ' open'}><summary>Reading the clues</summary>${D.KEY}<p class="small">N, S, E and W mean <b>exactly in line</b> with the square you opened. NE, SE, SW and NW mean <b>anywhere in that quarter</b>.</p></details></div>${settings()}`;
  }
  function showPlay() {
    if (!G) fresh();
    view.innerHTML = `<div class="grid"><div class="stay"><div class="marsh"><canvas id="board" tabindex="0" role="application" aria-label="The marsh. Use the arrow keys to choose a square and Enter to open it."></canvas></div><div class="say" id="say" aria-live="polite"></div></div><div id="side"></div></div>`;
    const c = $('#board'), at = e => { const r = c.getBoundingClientRect(); return D.cellAt(L, e.clientX - r.left, e.clientY - r.top); };
    let touch = false;
    c.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
    c.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const i = G.left ? at(e) : -1; if (i !== cursor) { cursor = i; paint(); } });
    c.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && cursor !== -1) { cursor = -1; paint(); } });
    c.addEventListener('click', e => {
      const i = at(e); if (i < 0 || !G.left) return;
      // On a phone the squares can be smaller than a fingertip, so the first tap only aims.
      if (touch && L.cell < 28 && i !== cursor) { cursor = i; say = `<p>Aiming at ${where(i)}. Tap it again to open it, or ${btn('open', 'Open this square')}</p>`; $('#say').innerHTML = say; paint(); return; }
      if (touch) cursor = -1;
      shoot(i);
    });
    c.addEventListener('keydown', e => {
      const go = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (go) { e.preventDefault(); if (cursor < 0) cursor = Math.floor(G.n / 2) * (G.n + 1); else { const x = Math.max(0, Math.min(G.n - 1, cursor % G.n + go[0])), y = Math.max(0, Math.min(G.n - 1, Math.floor(cursor / G.n) + go[1])); cursor = y * G.n + x; } $('#say').innerHTML = `<p>Aiming at ${where(cursor)}${G.cells[cursor] === R.OPEN || G.cells[cursor] === R.FOUND ? ', already open' : ''}.</p>`; paint(); }
      if ((e.key === 'Enter' || e.key === ' ') && cursor >= 0) { e.preventDefault(); shoot(cursor); }
    });
    refresh();
  }
  function refresh() {
    const open = $('#side details') ? $('#side details').open : null, hold = document.activeElement && $('#side').contains(document.activeElement) ? document.activeElement : null, id = hold && (hold.id ? '#' + hold.id : hold.dataset.act ? `#side [data-act="${hold.dataset.act}"][data-v="${CSS.escape(hold.dataset.v)}"]` : '');
    $('#side').innerHTML = side(); $('#say').innerHTML = say; if (open !== null && G.opened > 1) $('#side details').open = open;
    if (id && $(id)) $(id).focus(); faces(); paint();
  }

  // ---- Start here: five short steps with a small marsh ----
  let step = 0, told = {}, lessonG = null;
  const mini = (at, opens) => { const g = R.create({ n: 7, monsters: 1, move: 'locked' }); g.cells[g.at[0]] = 0; g.at[0] = at; g.cells[at] = 1; opens.forEach(i => R.open(g, i)); return g; };
  const LESSON = [
    { t: 'Find the monsters', g: () => mini(12, [24]), shade: true, text: '<p>Monsters hide in a marsh. Open a square and you either find one, or you get a <b>clue</b>: the direction to go to reach it.</p><p><b>Worked example.</b> The middle square was opened. Its arrow says <b>North East</b>. That means up <i>and</i> right, so this monster is in one of the nine yellow squares. Everywhere else is ruled out.</p><p>It’s like asking “warmer or colder?”, but with a compass. One good square can rule out most of the marsh.</p>' },
    { t: 'Exactly in line', g: () => mini(38, [24]), ask: 'This time the clue is <b>South</b>. Click a square where the monster could be.', text: '<p>North, South, East and West are the four <b>cardinal directions</b>. In this game they mean the monster is <b>exactly in line</b>: the same column or the same row.</p>', yes: 'Yes. South means straight down the same column, so only three squares are left. An in-line clue is very useful.', no: 'Not that one. South on its own means straight down, with no left or right. Look in the same column as the arrow.' },
    { t: 'Put two clues together', g: () => mini(17, [24, 8]), ask: 'The middle square says <b>North</b>. The square near the top left says <b>South East</b>. Click a square that fits <b>both</b> clues.', text: '<p>Every clue rules out more squares. The monster must fit all of them at once.</p>', yes: 'Yes. It has to be straight up from the middle, and also below and to the right of the other square. Only one square does both.', no: 'That square doesn’t fit both clues. Start with North: which squares are straight up from the middle? Then check which of those is also South East of the other arrow.' },
    { t: 'When they can move', g: () => { const g = mini(12, [24]); g.move = 'free'; R.open(g, 48); return g; }, shade: true, opts: [['The clue from my last square is still exactly right', 'The clue was right when you opened the square. Then the monster may have stepped, so it could be one square outside where the clue pointed.'], ['The monster could now be one square away from where the clue put it', ''], ['The monster could now be anywhere', 'It can only take one step at a time, so your clue is still useful. It’s just a little out of date.']], ask: 'You opened a square and got a clue. Then the monster had its turn. Which is true?', text: '<p>You can also set the monsters free. Each time you open a square, you get the clues <b>first</b>. Then every monster takes one step in any direction, or stays still.</p><p>They can’t step onto a square you have opened, so opened squares work like walls. Old arrows fade on the marsh because they tell you less and less.</p>', yes: 'Yes. Old clues go stale, one step at a time. The yellow area grows after every turn.' },
    { t: 'Be a strategy tester', g: () => mini(12, [24, 11]), text: '<p>Now find out which way of searching works best.</p><ol><li><b>Name a strategy</b>, such as “Start in the middle”.</li><li><b>Play it several times.</b> One game can be lucky.</li><li><b>Compare averages</b> in My strategies.</li><li><b>Change one thing</b>: a bigger grid, more monsters, or let them move. Is your strategy still the best one?</li></ol>', done: true },
  ];
  function showStart() {
    const q = LESSON[step]; if (!lessonG) lessonG = q.g();
    const t = told[step];
    view.innerHTML = `<div class="grid"><div><div class="marsh" style="max-width:min(100%,480px)"><canvas id="board" aria-label="A small 7 by 7 marsh"></canvas></div></div><div class="card"><div class="steps">${LESSON.map((l, i) => `<button type="button" data-act="step" data-v="${i}" aria-label="Step ${i + 1}: ${l.t}" ${i === step ? 'aria-current="step"' : ''}></button>`).join('')}</div>
      <h2>${step + 1}. ${q.t}</h2>${q.text}${q.ask ? `<p><b>Your turn.</b> ${q.ask}</p>` : ''}${q.opts ? `<div class="opts">${q.opts.map((o, i) => chip('opt', i, o[0], t && t.v === i)).join('')}</div>` : ''}
      <div aria-live="polite">${t ? `<div class="fb ${t.ok ? 'good' : 'bad'}">${t.msg}</div>` : ''}</div>${q.done ? '<div class="done"><h3>You’re ready</h3>You know how to read a clue, put clues together and allow for movement.</div>' : ''}
      <div class="row">${step ? btn('step', 'Back', true, step - 1) : ''}${q.done ? btn('play', 'Play the game') : btn('step', q.ask && !(t && t.ok) ? 'Skip' : 'Next', q.ask && !(t && t.ok), step + 1)}</div></div></div>`;
    const c = $('#board'); let M, hover = -1;
    const draw = () => { M = D.board(c, lessonG, { follow: 0, shade: q.shade || (t && t.ok), cursor: hover, pick: t && t.at }); };
    draw(); lessonDraw = draw;
    if (q.ask && !q.opts) {
      const at = e => { const r = c.getBoundingClientRect(); return D.cellAt(M, e.clientX - r.left, e.clientY - r.top); };
      c.tabIndex = 0;
      const choose = i => { if (i < 0 || lessonG.cells[i] === R.OPEN) return; const ok = !!lessonG.could[0][i]; told[step] = { at: i, ok, msg: ok ? q.yes : q.no }; showStart(); };
      c.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { hover = at(e); draw(); } }); c.addEventListener('pointerleave', () => { hover = -1; draw(); });
      c.addEventListener('click', e => choose(at(e)));
      c.addEventListener('keydown', e => { const go = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (go) { e.preventDefault(); const next = hover < 0 ? 24 : hover + go; if (next >= 0 && next < 49 && !(Math.abs(go) === 1 && Math.floor(next / 7) !== Math.floor(hover / 7))) hover = next; draw(); } if (e.key === 'Enter' && hover >= 0) choose(hover); });
    } else c.style.cursor = 'default';
  }
  let lessonDraw = null;

  // ---- My strategies ----
  const HUE = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  // Each strategy keeps its own colour and shape. Plans that were renamed or dropped come after the saved ones.
  const allPlans = () => [...new Set(S.plans.concat(S.games.map(g => g.s)))];
  const SHAPE = ['M0-5A5 5 0 1 0 .01-5Z', 'M-4.6-4.6H4.6V4.6H-4.6Z', 'M0-6L5.8 4.4H-5.8Z', 'M0-6.4L6.4 0 0 6.4-6.4 0Z', 'M-2-6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z', 'M0 6L5.8-4.4H-5.8Z', 'M-6-3H6V3H-6Z', 'M-3-6H3V6H-3Z'];
  const look = s => { const i = allPlans().indexOf(s); return { c: HUE[i % 8], d: SHAPE[i % 8] }; };
  const mark = s => { const k = look(s); return `<svg class="mk" viewBox="-8 -8 16 16" aria-hidden="true"><path d="${k.d}" fill="${k.c}"/></svg>`; };
  const filt = { m: null, b: null, h: 'no' }; let picked = null;
  const SHOWN = 4;
  function chosen(list) {
    const c = {}; list.filter(g => !g.q).forEach(g => { c[g.s] = (c[g.s] || 0) + 1; });
    const have = allPlans().filter(s => c[s]);
    return { have, on: picked ? have.filter(s => picked.has(s)) : have.slice().sort((a, b) => c[b] - c[a]).slice(0, SHOWN) };
  }
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= v); };
  function chart(list, on) {
    const done = list.filter(g => !g.q && on.includes(g.s)), W = 640, H = 380, l = 52, r = 20, t = 16, b = 48;
    const sizes = [...new Set(done.map(g => g.n))], lo = Math.max(0, Math.min(...sizes) - 2), hi = Math.max(...sizes) + 2, top0 = Math.max(...done.map(g => g.c)) * 1.05, tick = Math.max(1, nice(top0 / 5)), top = Math.ceil(top0 / tick) * tick;
    const x = n => l + (n - lo) / (hi - lo) * (W - l - r), y = c => H - b - c / top * (H - t - b);
    const ticks = Array.from({ length: Math.round(top / tick) + 1 }, (_, i) => i * tick), xt = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(n => n >= R.MIN && n <= R.MAX && (n % 5 === 0 || sizes.length < 6 && sizes.includes(n)));
    const off = s => (on.indexOf(s) - (on.length - 1) / 2) * 9;
    let marks = '', lines = '';
    on.forEach(s => {
      const k = look(s), rows = R.table(done.filter(g => g.s === s));
      done.filter(g => g.s === s).forEach((g, i) => { marks += `<circle cx="${(x(g.n) + off(s)).toFixed(1)}" cy="${y(g.c).toFixed(1)}" r="3" fill="${k.c}" opacity=".35"/>`; });
      if (rows.length > 1) lines += `<path d="M${rows.map(w => `${(x(w.n) + off(s)).toFixed(1)} ${y(w.mean).toFixed(1)}`).join('L')}" fill="none" stroke="${k.c}" stroke-width="2"/>`;
      rows.forEach(w => { const tip = `${s}|${w.n} × ${w.n}: average ${w.mean.toFixed(1)} over ${count(w.games, 'game')}|Fewest ${w.min}, most ${w.max}`; lines += `<g data-tip="${esc(tip)}" tabindex="0" role="img" aria-label="${esc(tip.replace(/\|/g, '. '))}" transform="translate(${(x(w.n) + off(s)).toFixed(1)} ${y(w.mean).toFixed(1)})"><circle r="15" fill="transparent"/><path d="${k.d}" transform="scale(1.25)" fill="${k.c}" stroke="#fff" stroke-width="1.6"/></g>`; });
    });
    return `<div class="plot"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Average squares opened for each grid size and strategy. The table below has the same numbers.">${ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="${v ? '#e3eadd' : '#8b9a80'}"/><text x="${l - 7}" y="${y(v) + 4}" text-anchor="end" font-size="13" fill="#56654c">${v}</text>`).join('')}${xt.map(n => `<text x="${x(n)}" y="${H - b + 19}" text-anchor="middle" font-size="13" fill="#56654c">${n}</text>`).join('')}<text x="${(l + W - r) / 2}" y="${H - 8}" text-anchor="middle" font-size="14" font-weight="600" fill="#16262b">Grid width (squares)</text><text transform="translate(14 ${(H - b + t) / 2}) rotate(-90)" text-anchor="middle" font-size="14" font-weight="600" fill="#16262b">Squares opened</text>${marks}${lines}</svg><div class="tip" hidden></div></div>`;
  }
  const ASKS = '<ul><li>Is the best strategy on a 9 × 9 grid still the best on 20 × 20?</li><li>If the grid is twice as wide, it has four times as many squares. Does it take four times as many to find a monster?</li><li>Which strategy suffers most when the monsters can move?</li><li>With several monsters, is it better to chase one at a time or hunt them all together? Is your answer the same when they can move?</li><li>What is different about the way the original game’s monsters move?</li></ul>';
  function showStats() {
    const sel = S.games.length ? S.games[S.games.length - 1] : null;
    if (sel && filt.m === null) { filt.m = sel.m; filt.b = sel.b; filt.h = sel.h ? 'yes' : 'no'; }
    if (!sel) { view.innerHTML = `<div class="stats"><div class="card"><h2>No games yet</h2><p>Finish a game and it will show up here. Play a few with the same strategy, then try another one and compare them.</p><div class="row">${btn('play', 'Play Bog Monster Hunt')}</div></div><div class="card"><h2>Questions to investigate</h2>${ASKS}</div></div>`; return; }
    const list = S.games.filter(g => g.m === filt.m && g.b === filt.b && (filt.h === 'all' || !!g.h === (filt.h === 'yes'))), { have, on } = chosen(list), T = R.table(list), few = T.some(w => w.games < 5), quit = list.filter(g => g.q).length;
    const bs = [...new Set(S.games.map(g => g.b).concat(filt.b))].sort(), sel2 = (id, v, o) => `<select id="${id}">${o.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    view.innerHTML = `<div class="stats"><div><div class="card"><h2>Compare my strategies</h2><div class="filters"><label>Monsters${sel2('fb', filt.b, bs.map(b => [b, b]))}</label><label>Movement${sel2('fm', filt.m, Object.entries(R.MOVES))}</label><label>Shading${sel2('fh', filt.h, [['no', 'Not used'], ['yes', 'Used'], ['all', 'Both']])}</label></div>
      ${have.length ? `<div class="chips" aria-label="Strategies on the graph">${have.map(s => `<button type="button" class="chip" data-act="pick" data-v="${esc(s)}" aria-pressed="${on.includes(s)}" ${on.length >= SHOWN && !on.includes(s) ? 'disabled' : ''}>${mark(s)}${esc(s)}</button>`).join('')}</div>${on.length ? chart(list, on) : '<p>Choose a strategy to graph.</p>'}<p class="small muted">Big shapes are averages and small dots are single games. Lower is better.${have.length > SHOWN ? ` The graph shows up to ${SHOWN} strategies at a time.` : ''}</p>` : '<p>No finished games with these settings. Try another choice above, or play some.</p>'}</div>
      ${T.length ? `<div class="card"><h2>The numbers</h2><div class="wide"><table class="t"><thead><tr><th>Strategy</th><th class="r">Grid</th><th class="r">Games</th><th class="r">Average</th><th class="r">Fewest</th><th class="r">Most</th></tr></thead><tbody>${T.map(w => `<tr><td>${mark(w.s)}${esc(w.s)}</td><td class="r">${w.n} × ${w.n}</td><td class="r">${w.games}${w.quit ? ` <span class="muted">(+${w.quit} given up)</span>` : ''}</td>${w.games ? `<td class="r"><b>${w.mean.toFixed(1)}</b></td><td class="r">${w.min}</td><td class="r">${w.max}</td>` : '<td class="r" colspan="3">none finished</td>'}</tr>`).join('')}</tbody></table></div>
      ${few ? '<div class="fb info">Some of these averages come from fewer than 5 games. One lucky game can change them a lot, so aim for about 10 games each before you decide.</div>' : ''}${quit ? '<div class="fb info">Games you gave up are not in the averages. Finish your long games too, or a strategy will look better than it really is.</div>' : ''}</div>` : ''}</div>
      <div><div class="card"><h2>Questions to investigate</h2>${ASKS}<p class="small">For a fair test, change only one thing at a time.</p><div class="row">${btn('play', 'Play')}</div></div>
      <div class="card"><h2>My results</h2><p>${count(S.games.length, 'game')} saved in this browser.${saved ? '' : ' <b>This browser is blocking storage, so they will be lost when you close the page.</b>'}</p><div class="row">${btn('csv', 'Download as a spreadsheet', true)}${btn('undo', 'Remove my last game', true)}${wiping ? `${btn('wipe', 'Yes, delete everything')}${btn('keep', 'Keep them', true)}` : btn('ask', 'Delete all results', true)}</div></div></div></div>`;
    const tip = $('.tip'), plot = $('.plot');
    $$('[data-tip]').forEach(m => { const on = () => { const a = m.getBoundingClientRect(), p = plot.getBoundingClientRect(); tip.innerHTML = m.dataset.tip.split('|').map((l, i) => (i ? esc(l) : `<b>${esc(l)}</b>`)).join('<br>'); tip.hidden = false; const w = tip.offsetWidth / 2; tip.style.left = Math.max(w, Math.min(p.width - w, a.left + a.width / 2 - p.left)) + 'px'; tip.style.top = a.top + a.height / 2 - p.top + 'px'; }; m.addEventListener('pointerenter', on); m.addEventListener('focus', on); ['pointerleave', 'blur'].forEach(e => m.addEventListener(e, () => { tip.hidden = true; })); });
  }

  // ---- putting it together ----
  function show(m) {
    if (m) { mode = m; cursor = -1; wiping = false; }
    $$('nav.tabs button').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    ({ start: showStart, play: showPlay, stats: showStats })[mode]();
  }
  function addPlan() {
    const v = $('#newPlan').value.trim().replace(/\s+/g, ' '); if (!v) { $('#newPlan').focus(); return; }
    const old = S.plans.find(p => p.toLowerCase() === v.toLowerCase()); if (!old) S.plans.push(v); S.plan = old || v; save(); refresh();
  }
  const setup = () => { save(); if (!started() && !record) fresh(); refresh(); };
  const ACT = {
    new() { fresh(); show('play'); if (window.innerWidth <= 960) $('#board').scrollIntoView({ block: 'nearest' }); }, stats() { filt.m = null; picked = null; show('stats'); }, play() { show('play'); },
    open() { const i = cursor; cursor = -1; if (i >= 0) shoot(i); },
    follow(v) { follow = +v; refresh(); }, size(v) { S.n = +v; setup(); }, b(v) { S.b = +v; setup(); }, m(v) { S.m = v; setup(); }, add: addPlan,
    step(v) { step = +v; lessonG = null; delete told[step]; showStart(); }, opt(v) { const o = LESSON[step].opts[v]; told[step] = { v: +v, ok: !o[1], msg: o[1] || LESSON[step].yes }; showStart(); },
    pick(v) { const { on } = chosen(S.games.filter(g => g.m === filt.m && g.b === filt.b && (filt.h === 'all' || !!g.h === (filt.h === 'yes')))); picked = new Set(on); if (picked.has(v)) picked.delete(v); else picked.add(v); showStats(); },
    csv() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + R.csv(S.games)], { type: 'text/csv' })); a.download = 'bog-monster-hunt-results.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
    undo() { const g = S.games.pop(); if (g === record) { record = null; G = null; } filt.m = null; save(); showStats(); }, ask() { wiping = true; showStats(); }, keep() { wiping = false; showStats(); },
    wipe() { S.games = []; S.plans = FIRST.slice(); S.plan = FIRST[0]; wiping = false; picked = null; filt.m = null; if (record) { record = null; G = null; } save(); showStats(); },
  };
  document.addEventListener('click', e => { const t = e.target.closest('[data-mode]'), a = e.target.closest('[data-act]'); if (t) { if (t.dataset.mode === 'stats') ACT.stats(); else show(t.dataset.mode); } else if (a && ACT[a.dataset.act]) ACT[a.dataset.act](a.dataset.v); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'newPlan') addPlan(); });
  document.addEventListener('input', e => { if (e.target.id === 'size') { S.n = +e.target.value; $('#sizeOut').textContent = `${S.n} × ${S.n} (${S.n * S.n} squares)`; } });
  document.addEventListener('change', e => {
    const t = e.target, v = t.value;
    if (t.id === 'size') setup(); if (t.id === 'plan') { S.plan = v; save(); }
    if (t.id === 'used') { record.s = v; S.plan = v; save(); refresh(); }
    if (t.id === 'sound') { S.mute = !t.checked; if (S.mute) hush(); else play('miss'); save(); }
    if (t.id === 'shade') { shade = t.checked; if (shade && G.left) helped = true; refresh(); }
    if (t.id === 'fb') { filt.b = +v; picked = null; showStats(); } if (t.id === 'fm') { filt.m = v; picked = null; showStats(); } if (t.id === 'fh') { filt.h = v; picked = null; showStats(); }
  });
  window.addEventListener('resize', () => { if (mode === 'play') paint(); else if (mode === 'start' && lessonDraw) lessonDraw(); });
  show();
})();
