// Connected Blocks Lab: the page. Walkthrough, a line to build, predictions, questions.
(function () {
  'use strict';
  const M = window.BlockModel, G = window.Stage, P = window.Poe, Les = window.Lesson, F = window.ForceFig;
  const { text, line, box, dot } = G, { C, arrow, chip, rope } = F, { chips, fb, btn, row } = P, g = M.g;
  const NAMES = 'ABCD', f1 = v => +v.toFixed(1), n1 = v => `${f1(v)} N`, COLS = ['#5b7ea6', '#6a9a7b', '#9a7ba8'];
  const width = m => 74 + m * 7;
  const block = (x, floor, m, i, label) => { const w = width(m), h = 62 + m * 3; box(x, floor - h, w, h, 8, COLS[i % 3]); box(x, floor - h, w, 9, 4, 'rgba(255,255,255,.28)'); text(NAMES[i], x + w / 2, floor - h / 2 - 9, 22, '#fff', 'center', 800); text(label || `${m} kg`, x + w / 2, floor - h / 2 + 15, 16, '#fff', 'center', 700); return h; };
  // o: { masses, F, R, mu, strings, x (px slid), show(kind, i) -> false draws "?", labels }
  function scene(o) {
    const s = M.solve(o), n = o.masses.length, show = o.show || (() => true), val = (kind, i, v) => (G.on('numbers') ? (show(kind, i) ? n1(v) : '? N') : '');
    const arrows = G.on('forces'), len = v => Math.min(130, 24 + v * 1.7), floor = 250, gapx = o.strings ? 66 : 2;
    const total = o.masses.reduce((t, m) => t + width(m), 0) + gapx * (n - 1); let x = 500 - total / 2 + (o.x || 0);
    box(16, floor, 968, 12, 4, o.mu ? '#6b5642' : '#41576d'); for (let i = -1; i < 26; i++) line([[20 + i * 40 - ((o.x || 0) % 40), floor + 26], [34 + i * 40 - ((o.x || 0) % 40), floor + 14]], 'rgba(255,255,255,.22)', 2);
    text(o.mu ? `rough floor, μ = ${o.mu}` : 'smooth floor, no friction', 500, floor + 44, 16, C.PALE, 'center', 700);
    const x0 = x;
    o.masses.forEach((m, i) => { block(x, floor, m, i); if (o.strings && i < n - 1) rope([[x + width(m), floor - 36], [x + width(m) + gapx, floor - 36]]); x += width(m) + gapx; });
    const x1 = x - gapx;
    if (arrows) {
      if (o.F) { const L = len(o.F); if (o.strings) { arrow(x1, floor - 36, L, 0, C.P, 11); chip(`pull ${val('F', 0, o.F)}`, x1 + L / 2 + 8, floor - 74, { col: '#ffd2a6' }); } else { arrow(x0 - L, floor - 36, L, 0, C.P, 11); chip(`push ${val('F', 0, o.F)}`, x0 - L / 2, floor - 74, { col: '#ffd2a6' }); } }
      if (o.R) { const L = len(o.R); if (o.strings) { arrow(x0, floor - 36, -L, 0, C.F, 11); chip(`back ${val('R', 0, o.R)}`, x0 - L / 2 - 8, floor - 74, { col: '#ffc2c8' }); } else { arrow(x1 + L, floor - 36, -L, 0, C.F, 11); chip(`back ${val('R', 0, o.R)}`, x1 + L / 2, floor - 74, { col: '#ffc2c8' }); } }
    }
    chip(s.moves || (o.F !== o.R && !o.mu) ? (show('a', 0) ? `a = ${s.a.toFixed(2)} m/s²` : 'a = ?') : (o.mu ? 'friction holds it: a = 0' : 'balanced: a = 0'), 500, 90, { size: 22, col: C.NET });
    if (!G.on('apart')) return s;
    box(16, 320, 968, 306, 14, C.PANEL); text('Pulled apart: the sideways forces on each block', 500, 342, 17, C.PALE, 'center', 700);
    const slot = 940 / n, y = 500;
    o.masses.forEach((m, i) => {
      const cx = 30 + slot * (i + 0.5), w = width(m) * 0.75, h = 56, end = slot / 2 - w / 2 - 6, al = v => Math.min(end, 18 + v * 1.4);
      box(cx - w / 2, y - h / 2, w, h, 8, COLS[i % 3]); text(NAMES[i], cx, y, 22, '#fff', 'center', 800);
      // [value, kind, index, name, goes rightwards, colour]
      const list = [], last = i === n - 1, link = k => (s.links[k] ? s.links[k][o.strings ? 'pull' : 'push'] : null);
      if (!o.strings) {
        if (!i) { if (o.F) list.push([o.F, 'F', 0, 'push', true, C.P]); } else list.push([link(i - 1), 'link', i - 1, `${NAMES[i - 1]} on ${NAMES[i]}`, true, C.T]);
        if (last) { if (o.R) list.push([o.R, 'R', 0, 'back', false, C.F]); } else list.push([link(i), 'link', i, `${NAMES[i + 1]} on ${NAMES[i]}`, false, C.T]);
      } else {
        if (last) { if (o.F) list.push([o.F, 'F', 0, 'pull', true, C.P]); } else list.push([link(i), 'link', i, 'string', true, C.T]);
        if (!i) { if (o.R) list.push([o.R, 'R', 0, 'back', false, C.F]); } else list.push([link(i - 1), 'link', i - 1, 'string', false, C.T]);
      }
      list.forEach(([v, kind, k, name, right, col]) => {
        const L = v === null ? end * 0.7 : al(v), dir = right ? 1 : -1;
        // push forces come from behind the block, string forces pull away from it
        if (!o.strings) arrow(cx - dir * (w / 2 + L), y, dir * L, 0, col, 8); else arrow(cx + dir * w / 2, y, dir * L, 0, col, 8);
        const side = o.strings ? dir : -dir;
        chip(name, cx + side * (w / 2 + L / 2), y - 56, { size: 14 }); const t = v === null ? 'not fixed' : val(kind, k, v); if (t) chip(t, cx + side * (w / 2 + L / 2), y - 30, { size: 15, col: '#fff' });
      });
      if (o.mu && s.moves) { const fr = s.friction[i], dir = o.F > (o.R || 0) ? -1 : 1; arrow(cx, y + h / 2 + 12, dir * al(fr), 0, '#ff9aa8', 7); chip(`friction ${val('fr', i, fr)}`, cx, y + h / 2 + 40, { size: 15, col: '#ffc2c8' }); }
      chip(s.moves || !o.mu ? (show('net', i) ? `net = ${m} × ${s.a.toFixed(2)} = ${n1(m * s.a)}` : 'net = ?') : 'net = 0 N', cx, 600, { size: 15, col: C.NET });
    });
    return s;
  }
  // slide from rest, and start again before leaving the picture
  const slid = (a, t) => { const T = Math.sqrt(2 * 150 / Math.max(0.2, Math.abs(a))), u = t % (T + 0.8); return Math.sign(a) * 0.5 * Math.abs(a) * Math.min(u, T) ** 2; };

  // ---- walkthrough ---------------------------------------------------------------------------
  const two = { masses: [2, 1], F: 30 };
  const run = (o, show) => (gg, t) => { scene(Object.assign({ x: slid(M.solve(o).a, t), show }, o)); };
  const steps = [
    { t: 'One system first', p: '<p>Two blocks touch on a smooth floor. You push block A with 30 N.</p><p>The blocks move together, so first treat them as <b>one object</b>. Its mass is 2 + 1 = 3 kg.</p><p><b>a = F ÷ total mass = 30 ÷ 3 = 10 m/s²</b></p><p>The forces between A and B are <b>inside</b> this object, so they don’t appear yet.</p>', fig: run(two, k => k === 'F' || k === 'a'), ask: ['A 24 N push moves a 1 kg and a 3 kg block together on a smooth floor. What is the acceleration?', ['24 m/s²', '8 m/s²', '6 m/s²'], 2, '24 ÷ (1 + 3) = 6 m/s².'] },
    { t: 'Then one block', p: '<p>Now look at <b>block B on its own</b>. Only one sideways force acts on it: the push from A.</p><p>So that push must be B’s whole net force: <b>m × a = 1 × 10 = 10 N</b>.</p><p><b>Think of it like this:</b> B only needs enough force for itself. A is given all 30 N, keeps what it needs, and passes the rest on.</p>', fig: run(two, () => true), ask: ['How hard does B push back on A?', ['10 N', '20 N', '30 N'], 0, 'Newton’s third law: A pushes B with 10 N, so B pushes A with 10 N the other way.'] },
    { t: 'Check the other block', p: '<p>Block A: 30 N forwards and 10 N back, so the net force is 20 N.</p><p>And m × a = 2 × 10 = 20 N. It matches, so the answer is right.</p><p>The method: <b>whole system for a, then one block for the force between</b>.</p>', fig: run(two, () => true), ask: ['Which block is the quickest to use to find the force between them?', ['The one with fewer forces on it', 'The heavier one'], 0, 'Fewer forces means less to add up.'] },
  ];

  // ---- 1. build a line -----------------------------------------------------------------------
  const E = { n: 2, m: [4, 2, 3], F: 30, R: 0, mu: 0, strings: false, t: 0, got: {}, seen: {} };
  const setup = () => ({ masses: E.m.slice(0, E.n), F: E.F, R: E.R, mu: E.mu, strings: E.strings });
  const GOALS = [
    ['half', 'Make the force between A and B exactly <b>half</b> of your push or pull (with nothing pushing back).', (o, s) => E.R === 0 && s.links[0] && E.F > 0 && Math.abs(s.links[0][E.strings ? 'pull' : 'push'] - E.F / 2) < 1e-6, 'Half the mass is on each side of that join.'],
    ['still', 'Smooth floor: get <b>zero acceleration</b> while you push or pull with at least 20 N.', (o, s) => E.mu === 0 && E.F >= 20 && E.F === E.R, 'The net force on the system is zero, but the blocks still push or pull on each other.'],
    ['mu', 'Keep everything the same and <b>change the floor</b>, with the blocks still moving. Watch the force between them.', (o, s) => { if (!s.moves) return false; const key = JSON.stringify([o.masses, o.F, o.R, o.strings]); if (E.seen[key] !== undefined && E.seen[key] !== E.mu) return true; E.seen[key] = E.mu; return false; }, 'Friction slows the blocks, but on the same floor it doesn’t change the force passed between them.'],
  ];
  const slide = (id, label, v, min, max, step, unit) => `<label class="slide">${label}: <b id="${id}v">${v}${unit}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const explore = {
    draw(dt) { E.t += dt; const o = setup(); o.x = slid(M.solve(o).a, E.t); scene(o); },
    side() {
      const o = setup(), s = M.solve(o); GOALS.forEach(([k, , met]) => { if (met(o, s)) E.got[k] = true; });
      return `<h2>Build a line</h2><h3>Blocks</h3>${chips('n', E.n, [[2, 'Two'], [3, 'Three']])}${chips('way', E.strings ? 's' : 'p', [['p', 'Pushed (touching)'], ['s', 'Pulled (strings)']])}${E.m.slice(0, E.n).map((m, i) => slide('m' + i, `Mass of ${NAMES[i]}`, m, 1, 10, 1, ' kg')).join('')}${slide('F', E.strings ? 'Pull forwards' : 'Push forwards', E.F, 0, 60, 2, ' N')}${slide('R', 'Force pushing back', E.R, 0, 60, 2, ' N')}<h3>Floor</h3>${chips('mu', E.mu, [[0, 'Smooth'], [0.2, 'Wood, μ = 0.2'], [0.4, 'Rubber, μ = 0.4']])}${s.moves || !o.mu ? '' : fb('info', `Friction can be as big as ${n1(s.grip)}, more than the ${n1(Math.abs(E.F - E.R))} left to drive the blocks, so they stay still. While they are still, the force between them depends on how they were put down, so we don’t give it.`)}<h3>Can you do these?</h3>${GOALS.map(([k, t, , why]) => `<div class="goal ${E.got[k] ? 'done' : ''}">${E.got[k] ? '✓ ' : ''}${t}${E.got[k] ? `<br><span class="small">${why}</span>` : ''}</div>`).join('')}${GOALS.every(x => E.got[x[0]]) ? G.finished('you did all three', 'Find a from the whole system, then look at one block.') : ''}`;
    },
    input(el) { const v = +el.value; if (el.id[0] === 'm' && el.id.length === 2) E.m[+el.id[1]] = v; else E[el.id] = v; E.t = 0; const l = document.getElementById(el.id + 'v'); if (l) l.textContent = `${v}${el.id[0] === 'm' ? ' kg' : ' N'}`; },
    click(d) { if (d.n) E.n = +d.n; if (d.way) E.strings = d.way === 's'; if (d.mu !== undefined) E.mu = +d.mu; if (d.again) { E.got = {}; E.seen = {}; } E.t = 0; },
  };

  // ---- 2. predict and test -------------------------------------------------------------------
  const test = (o, st) => { const s = M.solve(o); scene(Object.assign({ x: st.on || st.over ? Math.sign(s.a) * Math.min(150, 150 * st.p * st.p) : 0, show: k => st.over || k === 'F' || k === 'R' }, o)); };
  const predict = P.predict({ title: 'What did you find out?', next: ['Next: solve some', 'solve'], done: ['you tested four ideas about connected blocks', 'Ask what each join has to move.'], rounds: [
    { title: 'Three in a row', intro: 'Three 2 kg blocks sit on a smooth floor. You push block A with 30 N.', ask: 'which push is bigger: A on B, or B on C?', options: [['ab', 'A on B'], ['bc', 'B on C'], ['same', 'Both are 30 N']], right: 'ab', secs: 3, go: 'Push', draw: (gg, st) => test({ masses: [2, 2, 2], F: 30 }, st), saw: 'A pushes B with 20 N, and B pushes C with 10 N.', why: [['move', 'A on B has to speed up two blocks; B on C only one'], ['lost', 'Force gets used up as it travels', 'Nothing is used up. Each join just has less mass in front of it.'], ['near', 'B is closer to your hand', 'Distance from the hand doesn’t matter.']], whyRight: 'move', because: 'a = 30 ÷ 6 = 5 m/s². The A–B push moves 4 kg: 20 N. The B–C push moves 2 kg: 10 N.' },
    { title: 'Swap the order', intro: 'A 6 kg and a 2 kg block are pushed with 40 N. First the heavy one is at the front (you push the 2 kg). Then you walk round and push the 6 kg instead.', ask: 'when is the force between the blocks bigger?', options: [['light', 'When you push the 2 kg block (the 6 kg is in front)'], ['heavy', 'When you push the 6 kg block'], ['same', 'The same both ways']], right: 'light', secs: 3, go: 'Push the 2 kg block', draw: (gg, st) => { test({ masses: [2, 6], F: 40 }, st); if (st.over) chip('Pushing the 6 kg instead, the force between is only 10 N', 500, 130, { size: 18 }); }, saw: 'Between them: 30 N when pushing the light block, 10 N when pushing the heavy one. The acceleration was 5 m/s² both times.', why: [['front', 'The force between only has to move the block in front'], ['weight', 'The heavy block pushes down harder', 'Weight acts downwards, not along the floor.'], ['acc', 'The acceleration is different', 'It is 40 ÷ 8 = 5 m/s² both ways.']], whyRight: 'front', because: '6 kg in front needs 6 × 5 = 30 N. 2 kg in front needs only 10 N.' },
    { title: 'Rough floor', intro: 'A 4 kg and a 2 kg block are pushed with 48 N. You move them from a smooth floor to a rough one (μ = 0.4). They still speed up, but more slowly.', ask: 'what happens to the force between the blocks?', options: [['up', 'It gets bigger'], ['down', 'It gets smaller'], ['same', 'It stays the same']], right: 'same', secs: 3, go: 'Push on the rough floor', draw: (gg, st) => test({ masses: [4, 2], F: 48, mu: 0.4 }, st), saw: 'It stayed at 16 N, exactly as on a smooth floor.', why: [['split', 'B needs less force to speed up, but now also needs force to beat its friction, and the two changes cancel'], ['nof', 'Friction only acts on the block you push', 'Both blocks slide, so both have friction.'], ['slow', 'Speed doesn’t matter to forces', 'Acceleration certainly does: it changed from 8 to 4.1 m/s².']], whyRight: 'split', because: 'B: force − μ × 2 × 9.8 = 2 × a, and a = 48 ÷ 6 − μ × 9.8. Put a in, and the μ terms cancel: force = 2 × 48 ÷ 6 = 16 N.' },
    { title: 'Something pushes back', intro: 'A 4 kg and a 2 kg block on a smooth floor are pushed with 30 N. Then a second person pushes back on B with 12 N.', ask: 'what happens to the force between the blocks?', options: [['up', 'It gets bigger'], ['down', 'It gets smaller'], ['same', 'It stays the same']], right: 'up', secs: 3, go: 'Push from both ends', draw: (gg, st) => test({ masses: [4, 2], F: 30, R: 12 }, st), saw: 'The force between rose from 10 N to 18 N, although the blocks sped up less.', why: [['squash', 'B must now be pushed hard enough to beat the 12 N as well as to speed up'], ['fast', 'The blocks go faster', 'They speed up more slowly: 3 m/s² instead of 5.'], ['add', 'Forces between blocks always add the two pushes', '30 + 12 would be 42 N. Look at block B’s own forces.']], whyRight: 'squash', because: 'a = (30 − 12) ÷ 6 = 3 m/s². Block B: force − 12 = 2 × 3, so force = 18 N.' },
  ] });

  // ---- 3. solve ------------------------------------------------------------------------------
  const pick = (r, l) => l[Math.floor(r() * l.length)];
  const fig = (o, known) => (gg, st) => { const s = M.solve(o); scene(Object.assign({ x: st.solved ? slid(s.a, G.clock) : 0, show: k => st.solved || k === 'F' || k === 'R' || (st.hint && known === 'a' && k === 'a') }, o)); };
  const make = [
    r => { const [a, b, a_] = pick(r, [[3, 2, 4], [5, 3, 5], [4, 1, 6], [6, 4, 3]]), f = (a + b) * a_; return { title: 'The whole system', story: `A <b>${a} kg</b> and a <b>${b} kg</b> block are pushed with <b>${f} N</b> on a smooth floor.`, ask: 'What is the acceleration?', answer: a_, unit: 'm/s²', tol: 0.05, tip: 'Treat both blocks as one object.', work: `${f} ÷ ${a + b} = <b>${a_} m/s²</b>.`, draw: fig({ masses: [a, b], F: f }) }; },
    r => { const [a, b, a_] = pick(r, [[3, 2, 4], [5, 3, 5], [4, 1, 6], [2, 6, 3]]), f = (a + b) * a_; return { title: 'Between the blocks', story: `A <b>${a} kg</b> block A and a <b>${b} kg</b> block B are pushed with <b>${f} N</b> on A. The floor is smooth.`, ask: 'How hard does A push B?', answer: a_ * b, unit: 'N', tol: 0.2, tip: 'Find a for the system, then look at B alone.', work: `a = ${a_} m/s², so F on B = ${b} × ${a_} = <b>${a_ * b} N</b>.`, draw: fig({ masses: [a, b], F: f }, 'a') }; },
    r => { const k = pick(r, [2, 3, 4]); return { title: 'Strings', story: `Three blocks, A <b>2 kg</b>, B <b>3 kg</b> and C <b>5 kg</b>, are joined by strings. C is pulled with <b>${10 * k} N</b> on a smooth floor.`, ask: 'What is the tension in the string between B and C?', answer: 5 * k, unit: 'N', tol: 0.2, tip: 'That string has to accelerate everything behind it: A and B.', work: `a = ${10 * k} ÷ 10 = ${k} m/s². The B–C string pulls A and B: 5 × ${k} = <b>${5 * k} N</b>.`, draw: fig({ masses: [2, 3, 5], F: 10 * k, strings: true }, 'a') }; },
    r => { const [a, b, f] = pick(r, [[4, 2, 48], [3, 2, 40], [5, 5, 60]]), x = f / (a + b) - 0.2 * g; return { title: 'With friction', story: `A <b>${a} kg</b> and a <b>${b} kg</b> block are pushed with <b>${f} N</b> across a floor with <b>μ = 0.2</b>.`, ask: 'What is the acceleration?', answer: +x.toFixed(2), unit: 'm/s²', tol: 0.06, tip: 'Friction on the system is μ × total mass × 9.8. Take it away from the push first.', work: `Friction = 0.2 × ${a + b} × 9.8 = ${f1(0.2 * (a + b) * g)} N. a = (${f} − ${f1(0.2 * (a + b) * g)}) ÷ ${a + b} = <b>${x.toFixed(2)} m/s²</b>.`, draw: fig({ masses: [a, b], F: f, mu: 0.2 }) }; },
    r => { const R = pick(r, [10, 20]), F_ = R + pick(r, [30, 40, 50]), a = (F_ - R) / 10, n = R + 4 * a; return { title: 'Pushed from both ends', story: `On a smooth floor, block A (<b>6 kg</b>) is pushed forwards with <b>${F_} N</b>. Block B (<b>4 kg</b>) is pushed back with <b>${R} N</b>.`, ask: 'How hard does A push B?', answer: n, unit: 'N', tol: 0.2, tip: 'a comes from the difference of the two pushes. Then block B: (push from A) − (push back) = m × a.', work: `a = (${F_} − ${R}) ÷ 10 = ${a} m/s². Block B: N − ${R} = 4 × ${a}, so N = <b>${n} N</b>.`, draw: fig({ masses: [6, 4], F: F_, R }, 'a') }; },
    r => { const mu = pick(r, [0.2, 0.4]), f = f1(mu * 8 * g); return { title: 'Just enough', story: `A <b>5 kg</b> and a <b>3 kg</b> block slide at a <b>steady speed</b> across a floor with <b>μ = ${mu}</b>.`, ask: 'How hard is the push on the 5 kg block?', answer: f, unit: 'N', tol: 0.2, tip: 'Steady speed means zero net force, so the push equals the total friction.', work: `Push = ${mu} × 8 × 9.8 = <b>${f} N</b>.`, draw: (gg, st) => { scene({ masses: [5, 3], F: f, mu, x: st.solved ? (G.clock * 60) % 150 : 0, show: k => st.solved }); if (st.solved) chip('already sliding: steady speed', 500, 130, { size: 18 }); } }; },
  ];
  const solve = P.numbers({ title: 'Connected blocks', next: null, done: ['you can solve connected block problems', 'The same two steps work for trains with carriages, a car towing a trailer and masses joined over pulleys.'], make });

  G.start({ modes: { start: Les.tab(steps, ['Start activity 1', 'data-mode="explore"']), explore, predict, solve } });
})();
