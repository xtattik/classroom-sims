// Vector Rally: the screen. Rules and solver in rules.js, maps in tracks.js, pictures in draw.js.
(function () {
  'use strict';
  const R = window.RallyRules, D = window.RallyDraw, $ = id => document.getElementById(id), url = new URLSearchParams(location.search);
  const TRACKS = window.RallyTracks.map(R.parse), CAP = { easy: 2, medium: 3, hard: 0 }, BOT = { easy: 'Cruiser', medium: 'Racer', hard: 'Champion' };
  const NAMES = ['Red', 'Blue', 'Yellow', 'Purple'];
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pickOf = (k, l, other) => (l.includes(url.get(k)) ? url.get(k) : other);
  let mode = pickOf('mode', ['start', 'race', 'trial'], 'start');
  const opt = { vs: pickOf('vs', ['easy', 'medium', 'hard', '2', '3', '4'], 'easy'), track: Math.min(9, Math.max(1, Math.floor(+url.get('track')) || 1)) - 1 };
  const LAYERS = { dots: 'Landing squares', warn: 'Crash warning', numbers: 'Numbers on arrows', trails: 'Trails' }, hide = (url.get('hide') || '').split(',');
  const show = {}; Object.keys(LAYERS).forEach(k => { show[k] = !hide.includes(k); });
  let G = null, job = 0, step = 0, passed = {};

  let saved = {}; try { saved = JSON.parse(localStorage.getItem('vector-rally')) || {}; } catch (e) { saved = {}; }
  const keep = (name, stars, time) => { const o = saved[name] || {}; saved[name] = { stars: Math.max(stars, o.stars || 0), time: Math.min(time, o.time || Infinity) }; try { localStorage.setItem('vector-rally', JSON.stringify(saved)); } catch (e) { /* no storage: results last until the page closes */ } };

  // Solving a track takes a moment, so each one is done once, when it is first needed.
  const solved = new Map(); const solve = (T, cap) => { const k = T.name + (cap || 0); if (!solved.has(k)) solved.set(k, R.solve(T, cap)); return solved.get(k); };
  const scenes = new Map(); const scene = T => { if (!scenes.has(T.name)) scenes.set(T.name, D.scene(T)); return scenes.get(T.name); };

  // ---- words. y runs down the page inside the program, and up on the screen ----
  const num = n => (n < 0 ? '−' + -n : '' + n), vec = (x, y) => `(${num(x)}, ${num(-y || 0)})`;
  const say = (x, y) => { const l = []; if (x) l.push(`${Math.abs(x)} ${x > 0 ? 'right' : 'left'}`); if (y) l.push(`${Math.abs(y)} ${y < 0 ? 'up' : 'down'}`); return l.join(' and ') || 'not moving'; };
  const speed = (x, y) => Math.hypot(x, y).toFixed(1), turns = n => `${n} turn${n === 1 ? '' : 's'}`, stars = n => '★'.repeat(n) + `<i>${'★'.repeat(3 - n)}</i>`;
  const HIT = { '#': 'went off the track', o: 'hit a rock', w: 'drove into the water' };
  const btn = (act, label, ghost, cls) => `<button type="button" class="btn${ghost ? ' ghost' : ''} ${cls || ''}" data-act="${act}">${label}</button>`;
  const chips = (key, value, l) => `<div class="chips">${l.map(([v, w]) => `<button type="button" class="chip" data-set="${key}" data-value="${v}" aria-pressed="${v === value}">${w}</button>`).join('')}</div>`;

  // ---- Start here ----
  const box = rows => rows.map(r => r.padEnd(24, '#'));
  const open = (mid, blank) => box(['#', '#', ...[0, 1, 2, 3, 4, 5, 6].map(i => (i === 3 ? mid : blank || '#' + '.'.repeat(22) + '#')), '#']);
  const withStar = (x, y) => open('#.S' + '.'.repeat(20) + '#').map((r, j) => (j === y ? r.slice(0, x) + 'T' + r.slice(x + 1) : r));
  const LESSONS = [
    { t: 'Velocity is an arrow', map: open('#.S' + '.'.repeat(20) + '#'), v: [4, 0], lock: true,
      p: '<p>The arrow shows your car’s <b>velocity</b>. Its length is the speed, and it points the way the car is going.</p><p>This velocity is (4, 0). That means 4 squares right and 0 up, every turn.</p><p>With no push or pull, velocity stays the same. A moving car keeps moving.</p>',
      say: 'Press <strong>Go</strong> four times. Don’t steer yet. What stays the same?', goal: (k, m, n) => n >= 4, right: 'Every arrow was the same: (4, 0). Nothing changed the velocity, so it repeated.' },
    { t: 'Steering adds a vector', map: withStar(7, 4), v: [4, 0],
      p: '<p>Each turn you can add a small vector, up to 1 square left or right <b>and</b> 1 square up or down. This change in velocity is your <b>acceleration</b>.</p><p>The dashed arrow is the old velocity. The green arrow is your change. Join them tip to tail to get the new velocity.</p><p><b>Example:</b> (4, 0) + (−1, 1) = (3, 1).</p>',
      say: 'Land exactly on the <strong>star</strong> in one turn. Tap a landing square or use the steering pad, then press Go.', goal: k => k.s.x === 7 && k.s.y === 4, max: 1, miss: 'You missed the star. It is 5 right and 1 up from the start. What do you add to (4, 0) to get (5, 1)?', right: '(4, 0) + (1, 1) = (5, 1). You added the vectors.' },
    { t: 'You can’t stop suddenly', map: withStar(11, 5).map(r => r.slice(0, 14).padEnd(24, '#')), v: [0, 0],
      p: '<p>Speed can only change by 1 each turn. To stop from 3, you need 3, 2, 1, 0. You still cover 2 + 1 = 3 squares while you brake.</p><p><b>Example:</b> to go 4 squares and stop, move 1, 2, 1, then 0.</p>',
      say: 'The star is 9 squares away. Go there and <strong>stop on it</strong>, with velocity (0, 0).', goal: k => k.s.x === 11 && k.s.y === 5 && !k.s.vx && !k.s.vy, right: '1 + 2 + 3 + 2 + 1 = 9 is the fastest way. You speed up for half of it and brake for the other half.' },
    { t: 'Brake before the corner', map: box(['#', '############.....#', '############FFFFF#', '############.....#', '############.....#', '############.....#', '#................#', '#.S..............#', '#...............##', '#']), v: [0, 0],
      p: '<p>Reach the chequered line. Your car can’t touch the grass, and the line it drives along can’t cut a corner.</p><p>Look ahead. The time to brake is well <b>before</b> the corner.</p><p>A crash sends you back to the start.</p>',
      say: 'Drive around the corner to the <strong>finish</strong>.', goal: k => k.done, right: 'You made it. Sideways velocity doesn’t vanish by itself. You had to steer against it.' },
    { t: 'Sand halves your velocity', map: open('#..' + 's'.repeat(8) + '.'.repeat(12) + '#', '#..' + 's'.repeat(8) + '.'.repeat(12) + '#'), at: [3, 6], v: [4, -2],
      p: '<p>If you <b>land in sand</b>, your velocity halves before you steer. The direction stays about the same.</p><p><b>Example:</b> (6, −4) becomes (3, −2). Halves lose the extra bit, so 3 becomes 1.</p><p>Only the square you land on counts. A fast car can fly over a thin strip.</p>',
      ask: 'You just landed in sand with velocity (4, 2). You don’t steer. What is your next move?', opts: [['(4, 2)', 'That would be right on road. Sand halves both parts.'], ['(2, 1)', ''], ['(2, 2)', 'Halve both parts, not just the first.'], ['(0, 0)', 'Sand slows you down, but it doesn’t stop you dead.']], ans: 1,
      say: 'Right! Now press <strong>Go</strong> and watch.', lock: true, goal: () => true, right: '(4, 2) halved to (2, 1). The arrow is shorter but points the same way.' },
    { t: 'No steering on ice', map: open('#.....iiiiiiii' + '.'.repeat(9) + '#', '#.....iiiiiiii' + '.'.repeat(9) + '#'), at: [6, 7], v: [3, -1],
      p: '<p>If you <b>land on ice</b>, you can’t change your velocity. With no friction, there is nothing to push against.</p><p>You keep the same velocity until you land on something else. So plan your line <b>before</b> the ice.</p>',
      ask: 'You are on ice with velocity (3, 1). You turn the wheel hard to the left. What is your next move?', opts: [['(2, 1)', 'That is what would happen on road. On ice, the tyres can’t grip.'], ['(3, 1)', ''], ['(0, 0)', 'Nothing pushes on the car, so it can’t slow down or stop.']], ans: 1,
      say: 'Right! Press <strong>Go</strong> until you slide off the ice.', goal: (k, m, n) => n >= 3, right: 'Your velocity was (3, 1) all the way across. Now you can steer again.' },
    { t: 'Wind adds its own vector', map: open('#..' + '^'.repeat(20) + '#', '#..' + '^'.repeat(20) + '#'), at: [4, 7], v: [3, 0],
      p: '<p>If you <b>land in wind</b>, it adds 1 square in the direction of the little arrows, every turn. You add your steering as well.</p><p>So now three vectors add up: old velocity + wind + steering.</p>',
      ask: 'Your velocity is (3, 0) and the wind blows up the page. How do you steer to keep going straight at (3, 0)?', opts: [['No change', 'Then the wind wins. You would get (3, 1).'], ['(0, −1), steer down', ''], ['(−1, 0), steer left', 'That slows you down, but the wind still pushes you up.']], ans: 1,
      say: 'Right! Steer <strong>down</strong> each turn to hold (3, 0) for three turns.', goal: (k, m, n) => n >= 3, check: m => m.v[0] === 3 && m.v[1] === 0, miss: 'The wind changed your velocity. Steer down by 1 every turn: (3, 0) + (0, 1) + (0, −1) = (3, 0).', right: 'The wind and your steering were equal and opposite, so they cancelled.' },
  ];
  const LT = LESSONS.map((l, i) => R.parse({ name: `lesson${i}`, map: l.map }));
  const vsBot = () => !!CAP.hasOwnProperty(opt.vs);

  // ---- a race, a time trial or a lesson: all use the same G ----
  const makeCar = (T, i, bot, name) => ({ i, bot, name, tag: i + 1, s: R.begin(T), log: [], run: [], crashes: 0, done: false, time: 0, note: '' });
  function begin() {
    job++;
    const T = TRACKS[opt.track], cars = mode === 'trial' ? [makeCar(T, 0, null, 'You')] : vsBot() ? [makeCar(T, 0, null, 'You'), makeCar(T, 1, opt.vs, BOT[opt.vs])] : NAMES.slice(0, +opt.vs).map((n, i) => makeCar(T, i, null, n));
    G = { T, S: solve(T), cars, who: 0, sel: [0, 0], phase: 'pick', best: false, on: false };
  }
  function lesson(i) {
    job++; step = Math.max(0, Math.min(LESSONS.length, i)); const L = LESSONS[step]; if (!L) { G = null; return; }
    const T = LT[step], k = makeCar(T.start ? T : { ...T, start: L.at }, 0, null, 'You'); k.s.vx = L.v[0]; k.s.vy = L.v[1];
    G = { T: T.start ? T : { ...T, start: L.at }, S: null, L, cars: [k], who: 0, sel: [0, 0], phase: L.ask && !passed['a' + step] ? 'ask' : 'pick', fb: null };
  }
  const me = () => G.cars[G.who];
  const steerable = () => G.phase === 'pick' && !me().bot && !(G.L && G.L.lock) && R.canSteer(G.T, me().s);

  function go() {
    if (!G || G.phase !== 'pick') return;
    const k = me(), m = R.move(G.T, k.s, k.bot ? R.choose(G.T, solve(G.T, CAP[k.bot]), k.s, k.bot === 'easy' ? Math.random() : 1) : G.sel), my = ++job;
    G.phase = 'move'; G.now = m; k.note = ''; G.fb = null; render(); slide(k, m, () => { if (my === job) { land(k, m); render(); } });
  }
  // Drives the car along its arrow.
  function slide(k, m, then) {
    const el = document.querySelector(`.car[data-car="${k.i}"]`), my = job, end = m.crash || m.finish ? m.t : 1, ms = calm ? 0 : Math.min(750, 260 + 70 * Math.hypot(m.v[0], m.v[1])), t0 = performance.now();
    const over = () => { if (m.crash) { document.querySelector('.map').insertAdjacentHTML('beforeend', D.bang(D.c(m.from.x + m.v[0] * end), D.c(m.from.y + m.v[1] * end))); setTimeout(then, calm ? 700 : 850); } else then(); };
    if (!el || !(m.v[0] || m.v[1])) return setTimeout(then, calm ? 0 : 200);
    if (!ms) { el.setAttribute('transform', `translate(${D.c(m.from.x + m.v[0] * end)} ${D.c(m.from.y + m.v[1] * end)})`); return over(); }
    el.querySelector('.body').setAttribute('transform', `rotate(${Math.atan2(m.v[1], m.v[0]) * 180 / Math.PI})`);
    const tick = now => { if (my !== job) return; const f = Math.min(1, Math.max(0, now - t0) / ms) * end; el.setAttribute('transform', `translate(${D.c(m.from.x + m.v[0] * f)} ${D.c(m.from.y + m.v[1] * f)})`); if (f < end) requestAnimationFrame(tick); else over(); };
    requestAnimationFrame(tick);
  }
  function land(k, m) {
    k.log.push(m); k.run.push(m); k.s = m.state; G.now = null; G.sel = [0, 0]; G.phase = 'pick';
    if (G.L) return learnt(k, m);
    if (m.crash) { k.crashes++; k.note = crashNote(k, m); k.old = k.run; k.run = []; }
    if (m.finish) { k.done = true; k.time = R.time(k.log.length, m.t); if (mode === 'trial') keep(G.T.name, R.stars(k.log.length, G.S.best), k.time); }
    pass();
  }
  function pass() {
    const n = G.cars.length;
    do {
      G.who = (G.who + 1) % n;
      if (G.who === 0 && (G.cars.every(k => k.done) || (!G.on && G.cars.some(k => k.done)))) { G.who = 0; G.phase = 'over'; return; }
    } while (me().done);
    if (me().bot) { const my = job; setTimeout(() => { if (my === job) go(); }, calm ? 250 : 450); }
  }
  // Was the crash already certain before this turn? If so, say when.
  function crashNote(k, m) {
    const i = k.run.findIndex(x => !x.crash && G.S.left(x.state) === Infinity), t = k.log.length, first = t - k.run.length;
    const who = k.name === 'You' ? 'You' : k.name, start = `<strong>Crash!</strong> ${who} ${HIT[m.what]}, and ${who === 'You' ? 'you’re' : 'the car is'} back at the start. The turn count keeps going. `;
    if (i < 0) return start + 'Another choice would have missed it that turn.';
    return start + `The real mistake was on turn ${first + i + 1}. After that, ${R.surface(R.at(G.T, k.run[i].state.x, k.run[i].state.y)) === 'ice' ? 'the ice carried the car' : 'no steering could save the car. It was going too fast'}${R.surface(R.at(G.T, k.run[i].state.x, k.run[i].state.y)) === 'ice' ? ' and nothing could change that' : ''}.`;
  }
  function learnt(k, m) {
    const L = G.L, n = k.log.length;
    const again = words => { const f = ['bad', words]; lesson(step); G.fb = f; };
    if (m.crash) return again(`Crash! You ${HIT[m.what]}. Back to the start. ${step === 3 ? 'Start braking earlier this time.' : ''}`);
    if (m.finish) k.done = true;
    if (L.check && !L.check(m)) return again(L.miss);
    if (L.goal(k, m, n)) { G.phase = 'won'; passed[step] = true; G.fb = ['good', L.right]; return; }
    if (L.max && n >= L.max) return again(L.miss);
  }

  // The human turn that lost the most time, using the solver.
  function costly(k) {
    let worst = null;
    k.log.forEach((m, i) => {
      const was = G.S.left(m.from); if (was === Infinity) return;
      let now = m.finish ? 0 : G.S.left(m.state), extra = 1;
      if (now === Infinity) { const j = k.log.findIndex((x, q) => q > i && x.crash); if (j < 0) return; now = G.S.best; extra = j - i + 1; }
      const lost = now + extra - was; if (lost > 0 && (!worst || lost > worst.lost)) worst = { lost, i, m };
    });
    return worst;
  }

  // ---- drawing ----
  function mapSvg() {
    const T = G.T, k = me(), pick = G.phase === 'pick' && !k.bot, U = D.U; let o = '';
    if (show.trails) G.cars.forEach(q => {
      const l = (r, op) => r.map(m => { const e = m.crash || m.finish ? m.t : 1; return `<path d="M${D.c(m.from.x)} ${D.c(m.from.y)}L${D.c(m.from.x + m.v[0] * e)} ${D.c(m.from.y + m.v[1] * e)}" stroke="${D.COL[q.i]}" stroke-width="3" opacity="${op}"/><circle cx="${D.c(m.from.x)}" cy="${D.c(m.from.y)}" r="3" fill="${D.COL[q.i]}" opacity="${op}"/>`; }).join('');
      o += l(q.old || [], 0.3) + l(q.run, 0.85);
    });
    if (G.best) o += R.line(T, G.S).map(m => { const e = m.finish || 1; return D.arrow(m.from.x, m.from.y, m.from.x + m.v[0] * e, m.from.y + m.v[1] * e, '#ffffff', { w: 2.6 }); }).join('');
    if (pick || G.phase === 'move') {
      const s = k.s, b = R.coast(T, s), a = G.phase === 'move' ? G.now.steer : steerable() ? G.sel : [0, 0], w = [b[0] + a[0], b[1] + a[1]], raw = s.vx !== b[0] || s.vy !== b[1];
      const other = a[0] || a[1];
      if (pick) {
        if (raw) o += D.arrow(s.x, s.y, s.x + s.vx, s.y + s.vy, '#c9ccd6', { w: 2.4, op: 0.55, dash: '3 4' });
        if (other) o += D.arrow(s.x, s.y, s.x + b[0], s.y + b[1], '#ffffff', { w: 2.8, dash: '7 4', op: 0.95 });
      }
      o += D.arrow(s.x, s.y, s.x + w[0], s.y + w[1], D.COL[k.i], { w: 4.4 });
      if (pick && other) o += D.arrow(s.x + b[0], s.y + b[1], s.x + w[0], s.y + w[1], D.STEER, { w: 3.6 });
      if (pick && show.dots) (steerable() ? R.STEER : [[0, 0]]).forEach(d => {
        const x = s.x + b[0] + d[0], y = s.y + b[1] + d[1], on = d[0] === a[0] && d[1] === a[1], m = R.move(T, s, d), out = x < 0 || y < 0 || x >= T.w || y >= T.h; if (out) return;
        o += on ? `<circle cx="${D.c(x)}" cy="${D.c(y)}" r="8" fill="none" stroke="#fff" stroke-width="2.6"/>` : `<circle cx="${D.c(x)}" cy="${D.c(y)}" r="5" fill="#fff" fill-opacity=".85" stroke="#10131a" stroke-width="1.3"/>`;
        if (show.warn && m.crash) o += D.cross(x, y, on ? 5 : 3.4);
      });
      if (pick && show.numbers) {
        const tip = (x, y, dx, dy) => { const L = Math.hypot(dx, dy) || 1; return [D.c(x) + dx / L * 32, D.c(y) + dy / L * 24]; };
        const [X, Y] = w[0] || w[1] ? tip(s.x + w[0], s.y + w[1], w[0], w[1]) : [D.c(s.x), D.c(s.y) - 34]; o += D.tag(T, X + (w[0] ? Math.sign(w[0]) * 10 : 0), Y, vec(w[0], w[1]), D.COL[k.i]);
      }
    }
    const spots = {}; const order = [...G.cars].sort((p, q) => (p === k ? 1 : 0) - (q === k ? 1 : 0));
    order.forEach(q => { // cars that share a square sit slightly apart
      const last = q.log[q.log.length - 1], x = q.done && last ? last.from.x + last.v[0] * last.t : q.s.x, y = q.done && last ? last.from.y + last.v[1] * last.t : q.s.y, key = x.toFixed(1) + ',' + y.toFixed(1), n = spots[key] = (spots[key] || 0) + 1;
      const v = q.s.vx || q.s.vy ? [q.s.vx, q.s.vy] : [0, 0]; o += D.car(q.i, v[0], v[1], q.tag).replace('<g class="car"', `<g transform="translate(${D.c(x) + (n - 1) * 5} ${D.c(y) - (n - 1) * 6})" class="car"`);
    });
    if (steerable()) { const s = k.s, b = R.coast(T, s); R.STEER.forEach(d => { o += `<rect class="dot-hit" data-d="${d}" x="${(s.x + b[0] + d[0]) * U}" y="${(s.y + b[1] + d[1]) * U}" width="${U}" height="${U}" fill="transparent"/>`; }); }
    return `<svg class="map" viewBox="0 0 ${T.w * U} ${T.h * U}" role="img" aria-label="Map of the track. Use the steering pad to choose a move.">${scene(T)}${o}</svg>`;
  }

  const ARW = ['↖', '↑', '↗', '←', '•', '→', '↙', '↓', '↘'];
  function padHtml() {
    const k = me(), live = steerable(), s = k.s, b = R.coast(G.T, s), a = live ? G.sel : [0, 0], w = [b[0] + a[0], b[1] + a[1]], kind = R.surface(R.at(G.T, s.x, s.y)), off = G.phase !== 'pick' || k.bot;
    const pad = `<div class="pad" role="group" aria-label="Steering pad">${R.STEER.map((d, i) => `<button type="button" data-d="${d}" aria-label="${d[0] || d[1] ? 'Steer ' + say(d[0], d[1]) : 'Don’t steer'}" aria-pressed="${live && d[0] === a[0] && d[1] === a[1]}" ${live ? '' : 'disabled'}>${ARW[i]}</button>`).join('')}</div>`;
    const wind = kind === 'wind' ? R.WIND[R.at(G.T, s.x, s.y)] : null, was = kind === 'sand' ? `<br><span class="small muted">halved by sand, was ${vec(s.vx, s.vy)}</span>` : '';
    const row = (sign, v, words) => `<tr><td>${sign}</td><td><b>${v}</b></td><td>${words}</td></tr>`;
    const base = wind ? [s.vx, s.vy] : b;
    return `<h2>${G.L ? 'Steering pad' : `${k.name === 'You' ? 'Your' : k.name + '’s'} next move`}</h2><div class="drive">${pad}<button type="button" class="btn go" data-act="go" ${off ? 'disabled' : ''}>Go</button></div>
      <table class="sum" style="margin-top:12px">${row('', vec(base[0], base[1]), 'velocity now' + was)}${wind ? row('+', vec(wind[0], wind[1]), 'wind') : ''}${row('+', vec(a[0], a[1]), kind === 'ice' ? 'no steering on ice' : 'your change')}<tr class="tot"><td>=</td><td><b>${vec(w[0], w[1])}</b></td><td>new velocity: ${say(w[0], w[1])}</td></tr></table>
      <p class="small muted" style="margin:6px 0 0">Speed ${w[0] && w[1] ? `= √(${Math.abs(w[0])}² + ${Math.abs(w[1])}²) = ${speed(w[0], w[1])}` : `= ${Math.max(Math.abs(w[0]), Math.abs(w[1]))}`} squares per turn. Arrow keys and Enter work too.</p>`;
  }
  const layerBar = () => `<div class="layerbar" role="group" aria-label="Show or hide">${Object.entries(LAYERS).map(([k, w]) => `<label><input type="checkbox" data-layer="${k}" ${show[k] ? 'checked' : ''}>${w}</label>`).join('')}</div>`;
  const RULES = `<ul><li>Each turn, your car repeats its last velocity.</li><li>First you can change it by up to 1 square left or right, and up to 1 square up or down.</li><li>If your path touches grass, a rock or water, you crash. You go back to the start with velocity (0, 0), and the turn count keeps going.</li><li>All cars start on the same square and can drive through each other.</li><li>Everyone gets the same number of turns. If two cars finish in the same round, the one that crossed the line earlier in its turn wins.</li></ul>`;
  const KEY = `<div class="key"><i style="background:#474c57"></i><span><b>Road:</b> steer as normal.</span><i style="background:#dbb469"></i><span><b>Sand:</b> land here and your velocity halves before you steer.</span><i style="background:#a9d9ee"></i><span><b>Ice:</b> land here and you can’t change your velocity.</span><i style="background:#3a5a78"></i><span><b>Wind:</b> land here and the wind adds 1 square its way.</span></div><p class="small muted">Only the square you land on counts. You can fly over a thin strip.</p>`;

  function status(k) {
    if (G.phase === 'move') return k.bot ? `${k.name} is driving…` : '';
    if (k.bot) return `${k.name} is choosing a move…`;
    const s = k.s, b = R.coast(G.T, s), kind = R.surface(R.at(G.T, s.x, s.y)), who = `<strong>${k.name === 'You' ? '' : k.name + ', '}${k.name === 'You' ? 'Turn' : 'turn'} ${k.log.length + 1}.</strong> `;
    const flag = G.T.flags && s.flag < G.T.flags ? ` Head for flag ${s.flag + 1}.` : G.T.flags ? ' Now cross the finish line.' : '';
    if (kind === 'ice') return who + `You’re on ice, so you can’t steer. You’ll move ${say(s.vx, s.vy)} again.`;
    if (kind === 'sand') return who + `You’re in sand. Your velocity halves from ${vec(s.vx, s.vy)} to ${vec(b[0], b[1])} before you steer.${flag}`;
    if (kind === 'wind') return who + `The wind adds ${vec(...R.WIND[R.at(G.T, s.x, s.y)])} to your velocity. Steer as well if you like.${flag}`;
    return who + (s.vx || s.vy ? `Your velocity is ${vec(s.vx, s.vy)}: ${say(s.vx, s.vy)}. Change it or keep it, then press Go.` : 'You’re not moving. Choose a direction, then press Go.') + flag;
  }

  function drawGame() {
    const k = me(), over = G.phase === 'over', T = G.T;
    const cards = G.cars.length > 1 ? `<div class="cars">${G.cars.map(q => `<div class="carcard ${!over && q === k ? 'on' : ''}" style="--p:${D.COL[q.i]}"><span><span class="n">${q.tag}</span>${q.name}</span><small>${q.done ? `Finished: ${q.time.toFixed(1)} turns` : `${turns(q.log.length)}${q.crashes ? `, ${q.crashes} crash${q.crashes > 1 ? 'es' : ''}` : ''}`}</small></div>`).join('')}</div>` : '';
    let words, cls = '', acts = '';
    if (over) {
      const fin = G.cars.filter(q => q.done).sort((p, q) => p.time - q.time), w = fin[0], tie = fin[1] && Math.abs(fin[1].time - w.time) < 1e-6, n = w.log.length;
      if (mode === 'trial') { const st = R.stars(n, G.S.best); words = `<div class="stars" role="img" aria-label="${st} out of 3 stars">${stars(st)}</div>You finished in <strong>${w.time.toFixed(1)} turns</strong>${w.crashes ? ` with ${w.crashes} crash${w.crashes > 1 ? 'es' : ''}` : ''}. ${n <= G.S.best ? 'Nobody can do it in fewer turns!' : `The fastest line takes ${G.S.best} turns.`}`; } else words = `<strong>${tie ? 'It’s a tie!' : w.name === 'You' ? 'You win!' : `${w.name} wins!`}</strong> ${tie ? `${w.name} and ${fin[1].name} both took` : w.name === 'You' ? 'You took' : `${w.name} took`} ${w.time.toFixed(1)} turns. ${fin.length > 1 && !tie ? `${fin.slice(1).map(q => `${q.name} took ${q.time.toFixed(1)}`).join(', ')}. ` : ''}The fastest possible is ${G.S.best} turns.`;
      acts = btn('begin', mode === 'trial' ? 'Try again' : 'Race again') + (G.cars.every(q => q.done) ? '' : btn('on', 'Keep racing', true)) + btn('best', G.best ? 'Hide the fastest line' : 'Show the fastest line', true) + btn('setup', 'Choose a track', true);
    } else {
      const last = G.cars.map(q => q.bot && q.note).filter(Boolean)[0];
      cls = k.note ? 'bad' : ''; words = (k.note ? k.note + '<br>' : last ? last + '<br>' : '') + status(k);
      acts = btn('begin', 'Restart', true) + btn('setup', 'Choose a track', true);
    }
    $('pit').innerHTML = `${cards}<div class="say ${cls}" role="status">${words}</div>${mapSvg()}${layerBar()}<div class="acts">${acts}</div>`;
    if (!over) { $('side').innerHTML = padHtml() + `<details ${k.log.length < 1 ? 'open' : ''}><summary>The rules</summary>${RULES}</details><details ${/[si^v<>]/.test(T.rows.join('')) && k.log.length < 1 ? 'open' : ''}><summary>Surfaces</summary>${KEY}</details>`; return; }
    const look = G.cars.filter(q => !q.bot).map(q => { const c = costly(q), y = q.name === 'You'; return `<p><b>${q.name}:</b> ${c ? `turn ${c.i + 1} cost the most time, about ${turns(c.lost)}. The new velocity was ${vec(c.m.v[0], c.m.v[1])}. ${best(c.m)}` : `${y ? 'you' : 'this driver'} didn’t waste a turn. That was a perfect line.`}</p>`; }).join('');
    const talk = { sand: 'Was the sand worth it? How would you know before you drove it?', ice: 'Where did you have to choose your line across the ice?', wind: 'How did you steer to cancel the wind?' }, kinds = ['sand', 'ice', 'wind'].filter(q => T.rows.some(r => [...r].some(m => R.surface(m) === q)));
    $('side').innerHTML = `<h2>Looking back</h2>${look}<h3>Speed on each turn</h3>${D.speeds(G.cars)}<p class="small muted">Where the line drops, the car was braking, in sand or crashing.</p><h3>Talk about it</h3><ul><li>How many squares before a corner did you need to brake?</li>${kinds.map(q => `<li>${talk[q]}</li>`).join('')}<li>Were you accelerating when your speed stayed the same but you turned?</li></ul>
      <details><summary>Every move</summary><div class="log"><table class="t"><tr><th>Car</th><th>Turn</th><th>Change</th><th>New velocity</th></tr>${G.cars.map(q => q.log.map((m, i) => `<tr><td>${q.tag}</td><td>${i + 1}</td><td>${vec(m.steer[0], m.steer[1])}</td><td>${vec(m.v[0], m.v[1])}${m.crash ? ' crash' : ''}</td></tr>`).join('')).join('')}</table></div></details>`;
  }
  const best = m => { const a = R.choose(G.T, G.S, m.from), b = R.coast(G.T, m.from); return `A better one was ${vec(b[0] + a[0], b[1] + a[1])}. Can you see why?`; };

  function drawLesson() {
    const n = LESSONS.length, dots = `<div class="steps">${[...LESSONS, 0].map((l, i) => `<button type="button" data-step="${i}" ${i === step ? 'aria-current="step"' : ''} aria-label="Step ${i + 1}"></button>`).join('')}</div>`;
    if (!G) {
      $('pit').innerHTML = `<h2>You’re ready to race</h2><p>You can add vectors, brake in time, and handle sand, ice and wind.</p><div class="acts">${btn('torace', 'Race')}${btn('totrial', 'Time trial', true)}${btn('back', 'Back', true)}</div>`;
      $('side').innerHTML = `${dots}<h2>Before you go</h2>${RULES}${KEY}`; return;
    }
    const L = G.L, won = G.phase === 'won', asking = G.phase === 'ask';
    const ask = asking ? `<strong>${L.ask}</strong><div class="acts" style="margin-bottom:8px">${L.opts.map((q, i) => `<button type="button" class="btn ghost" data-ans="${i}">${q[0]}</button>`).join('')}</div>` : L.say;
    $('pit').innerHTML = `<div class="say ${G.fb ? G.fb[0] : ''}" role="status">${G.fb ? G.fb[1] + (won ? '' : '<br>') : ''}${won ? '' : ask}</div>${mapSvg()}<div class="acts">${step ? btn('back', 'Back', true) : ''}${won ? btn('redo', 'Do it again', true) : ''}${won || passed[step] ? btn('next', 'Next') : btn('next', 'Skip', true)}</div>`;
    $('side').innerHTML = `${dots}<p class="small muted" style="margin:0">Step ${step + 1} of ${n + 1}</p><h2>${L.t}</h2>${L.p}${asking || won ? '' : padHtml()}`;
  }
  function drawSetup() {
    const trial = mode === 'trial', T = TRACKS[opt.track];
    $('pit').innerHTML = `<h2>${trial ? 'Time trial: choose a track' : 'Choose a track'}</h2><div class="tracks">${TRACKS.map((t, i) => { const r = saved[t.name]; return `<button type="button" class="track" data-set="track" data-value="${i}" aria-pressed="${i === opt.track}"><svg viewBox="0 0 ${t.w * D.U} ${t.h * D.U}" aria-hidden="true">${scene(t)}</svg><span class="lv">${i + 1}. ${t.level}</span><b>${t.name}</b><small>${t.about}</small>${trial ? `<small><span class="st">${stars(r ? r.stars : 0)}</span> ${r ? `best ${r.time.toFixed(1)}` : ''}</small>` : ''}</button>`; }).join('')}</div>`;
    const who = `<h2>Who is racing?</h2><h3>On this device</h3>${chips('vs', opt.vs, [['2', '2 players'], ['3', '3 players'], ['4', '4 players']])}<h3>Against the computer</h3>${chips('vs', opt.vs, [['easy', 'Cruiser (easy)'], ['medium', 'Racer (medium)'], ['hard', 'Champion (hard)']])}<p class="small muted">${{ easy: 'Cruiser speeds up to 2 squares each way at most, and sometimes takes a poor line.', medium: 'Racer speeds up to 3 squares each way, and looks ahead.', hard: 'Champion always drives the fastest line. Can you tie, or beat it to the line?' }[opt.vs] || 'Take turns on the same screen.'}</p>`;
    $('side').innerHTML = `${trial ? '<h2>Against the clock</h2><p>Race alone. Get 3 stars by finishing within 1 turn of the fastest possible line. Then see that line and compare.</p>' + `<div class="row">${btn('torace', 'Race friends or the computer instead', true)}</div>` : who}<div class="row">${btn('begin', `Start ${T.name}`, false, 'go')}</div><details><summary>The rules</summary>${RULES}</details><details open><summary>Surfaces</summary>${KEY}</details>`;
  }

  function render() {
    const f = document.activeElement, d = f && f.dataset, back = d && f.closest('main') ? ['d', 'act', 'set', 'layer', 'step'].filter(k => d[k]).map(k => `[data-${k}="${d[k]}"]${k === 'set' ? `[data-value="${d.value}"]` : ''}`)[0] : null, inPad = back && f.closest('.card');
    document.querySelectorAll('nav [data-mode]').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (mode === 'start') drawLesson(); else if (G) drawGame(); else drawSetup();
    if (back) { const el = (inPad ? $('side') : document.querySelector('main')).querySelector(back); if (el && !el.disabled) el.focus({ preventScroll: true }); }
  }
  function address() { try { const p = new URLSearchParams(); p.set('mode', mode); if (mode !== 'start') p.set('track', opt.track + 1); if (mode === 'race') p.set('vs', opt.vs); const h = Object.keys(show).filter(k => !show[k]); if (h.length) p.set('hide', h.join(',')); history.replaceState(null, '', '?' + p); } catch (e) { /* a preview without an address */ } }
  const tab = m => { job++; mode = m; G = null; if (m === 'start') lesson(step); };

  const ACT = {
    go, begin, setup: () => { job++; G = null; }, best: () => { G.best = !G.best; }, on: () => { G.on = true; G.best = false; G.phase = 'pick'; G.who = G.cars.length - 1; pass(); },
    next: () => lesson(step + 1), back: () => lesson(step - 1), redo: () => lesson(step), torace: () => tab('race'), totrial: () => tab('trial'),
  };
  function steer(d) { if (!steerable()) return; const same = d[0] === G.sel[0] && d[1] === G.sel[1]; G.sel = d; G.fb = null; return same; }
  document.addEventListener('click', ev => {
    const hit = ev.target.closest('.dot-hit'); if (hit) { if (steer(hit.dataset.d.split(',').map(Number))) go(); else render(); return; }
    const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.act === 'go') return go();
    if (d.mode) tab(d.mode); else if (d.act) ACT[d.act](); else if (d.set) { opt[d.set] = d.set === 'track' ? +d.value : d.value; } else if (d.step) lesson(+d.step); else if (d.d) steer(d.d.split(',').map(Number)); else if (d.ans) {
      if (+d.ans === G.L.ans) { passed['a' + step] = true; G.phase = 'pick'; G.fb = null; } else G.fb = ['bad', G.L.opts[+d.ans][1]];
    } else return;
    render(); address();
  });
  document.addEventListener('change', ev => { const l = ev.target.dataset && ev.target.dataset.layer; if (l) { show[l] = ev.target.checked; if (G && G.phase === 'move') return; render(); address(); } });
  document.addEventListener('keydown', ev => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], f = document.activeElement;
    if (by && steerable()) { ev.preventDefault(); const c = v => Math.max(-1, Math.min(1, v)); steer([c(G.sel[0] + by[0]), c(G.sel[1] + by[1])]); if (f && f.closest && f.closest('.pad')) f.blur(); render(); } else if (ev.key === 'Enter' && G && G.phase === 'pick' && !me().bot && (!f || f === document.body || f.closest('.pad'))) { ev.preventDefault(); go(); }
  });
  if (mode === 'start') lesson(0);
  render();
})();
