// Is It Alive? The page: walkthrough, test the items, pass mark, build a better rule, argue it out.
(function () {
  'use strict';
  const M = window.AliveModel, D = window.AliveDraw, S = window.Stage, I = M.ITEMS;
  const { chips, fb, btn, row } = window.Poe, GOLD = '#ffd166';
  const url = new URLSearchParams(location.search), MARK = { 2: '✓', 1: '~', 0: '✗' }, SAY = { 2: 'yes', 1: 'sort of', 0: 'no' };
  const TINT = { 2: '#2f8f5b', 1: '#9a7420', 0: '#7a3b45' }, TRUTH = { living: 'living', dead: 'dead', non: 'non-living' };
  const title = t => S.text(t, 500, 32, 27, GOLD, 'center', 800);
  const names = ids => ids.map(id => I[id].name.toLowerCase().replace(/^ai/, 'AI')).join(', ');
  const fmt = v => String(v).replace('.5', '½').replace(/^0½/, '½');

  // Seven tiles along the bottom of the picture. calls: test -> 2, 1, 0
  function tiles(calls, now, magnifier) {
    const n = magnifier ? 8 : 7, w = 960 / n;
    M.TESTS.forEach((t, i) => tile(i, t.letter, t.name, calls[t.k], now === t.k)); if (magnifier) tile(7, '🔍', 'Magnifier', undefined, now === 'Z');
    function tile(i, letter, name, v, on) { const x = 20 + i * w; D.start(); D.rect(x + 3, 540, w - 6, 86, 10, v === undefined ? '#22384c' : TINT[v]); if (on) { S.line([[x + 10, 630], [x + w - 10, 630]], GOLD, 5); } S.text(letter, x + w / 2 - (v === undefined ? 0 : 16), 568, 32, '#fff', 'center', 800); if (v !== undefined) S.text(MARK[v], x + w / 2 + 22, 568, 30, '#fff', 'center', 800); S.text(name, x + w / 2, 606, magnifier ? 16 : 17, '#dbe8f1', 'center', 600); }
  }
  const tileAt = (x, y, n) => (y > 536 && x > 20 && x < 980 ? Math.floor((x - 20) / (960 / n)) : -1);

  // ---- Start here ----------------------------------------------------------------------------------------------
  const trio = (list) => g => list.forEach(([id, label, col], i) => { const x = 180 + i * 320; D.item(id, x, 300, 0.8, { k: null, t: g.clock }); if (label) S.text(label, x, 470, 30, col, 'center', 800); });
  const intro = [
    { t: 'Which of these is alive?', p: '<p>A dog is alive. A rock isn’t. That was easy!</p><p>But how do you <b>know</b>? What about fire? It moves, it grows and it eats wood.</p><p>In this lab you will test 18 things. They start easy and get much harder. Then you will build your own rule for what “alive” means.</p>', fig: trio([['dog'], ['rock'], ['fire']]) },
    { t: 'Three groups, not two', p: '<ul><li><b>Living:</b> it is alive now.</li><li><b>Dead:</b> it was once living, or part of something living, but it has stopped.</li><li><b>Non-living:</b> it was never alive.</li></ul><p>A wooden chair is made from a tree, so the wood is <b>dead</b>. A rock was never alive, so it is <b>non-living</b>.</p>', fig: trio([['tree', 'Living', D.COLOUR.living], ['chair', 'Dead', D.COLOUR.dead], ['rock', 'Non-living', '#b5c8da']]),
      ask: ['A leather shoe is made from the skin of a cow. Which group is the leather in?', ['Living', 'Dead', 'Non-living'], 1, 'The skin was part of a living cow. It has stopped working, so it is dead.'] },
    { t: 'The MRS GREN checklist', p: `<p>Living things do seven things. The first letters spell <b>MRS GREN</b>.</p><ul>${M.TESTS.map(t => `<li><b>${t.name}:</b> ${t.ask.toLowerCase().replace(/\?$/, '')}?</li>`).join('')}</ul>`, fig: () => { D.item('tree', 500, 290, 1.25, { k: null, t: S.clock }); tiles({}, null); },
      ask: ['Which one means “releasing energy from food”?', ['Excretion', 'Respiration', 'Nutrition'], 1, 'Respiration isn’t the same as breathing. It happens inside cells, and plants do it too.'] },
    { t: 'Worked example: test a dog', p: '<p>Watch the picture. We do one test at a time, look at what happens, and then mark the tile.</p><p>The dog gets seven ticks, so MRS GREN says that it is <b>living</b>.</p>', fig: (g, t) => { const n = Math.min(7, Math.floor(t / 2.4)), calls = {}; M.KEYS.slice(0, n).forEach(k => { calls[k] = 2; }); const k = M.KEYS[n] || null; D.bench('dog', k, k ? t % 2.4 : S.clock, 500, 290, 1.15); tiles(calls, k); title(k ? `Testing: ${M.TESTS[n].name}` : 'Seven out of seven: living'); } },
    { t: 'You can say “sort of”', p: '<p>Some results are not a clear yes or no. Then you can choose <b>sort of</b>.</p><p>A cloud moves across the sky, but the wind is pushing it. Is that a pass? We would say <b>sort of</b>. You and a friend might not agree, and that is fine. Give your reasons.</p>', fig: () => { D.item('cloud', 500, 280, 1.2, { k: 'M', t: S.clock }); title('It moves… sort of?'); },
      ask: ['A leaf blows along a path. Did the leaf move <b>itself</b>?', ['Yes', 'No'], 1, 'The wind moved it. When you test movement, always ask what is doing the pushing.'] },
    { t: 'You are ready', p: '<p>For each thing:</p><ol><li>Make a <b>first guess</b>.</li><li><b>Test it</b> and mark the results.</li><li><b>Decide</b>: living, dead or non-living.</li></ol><p>Your first guess doesn’t have to be right. Watch for the ones that trick you.</p>', fig: trio([['seed'], ['bear'], ['light']]) },
  ];

  // ---- 1. Test it ------------------------------------------------------------------------------------------------
  const log = {}, T = { id: 'dog', t: 0 };
  const rec = id => log[id] || (log[id] = { gut: null, calls: {}, cur: null, zoomed: false, final: null, slips: 0, done: false });
  const levelOf = id => M.LEVELS.findIndex(l => l.items.includes(id));
  const load = id => { T.id = id; T.t = 0; rec(id).cur = null; };
  const lv = parseInt(url.get('level'), 10); load(I[url.get('item')] ? url.get('item') : (M.LEVELS[lv - 1] || M.LEVELS[0]).items[0]);
  const hasZoom = id => levelOf(id) >= 3, levelDone = n => M.LEVELS[n].items.every(id => rec(id).done);
  const testMode = {
    draw(dt) {
      T.t += dt; const r = rec(T.id), t = M.TESTS.find(q => q.k === r.cur), won = r.done && !r.cur;
      if (won && T.id === 'bear') { D.item('bearAwake', 500, 290, 1.15, { k: 'M', t: S.clock }); D.chip('after one drop of water', 500, 100); }
      else D.bench(T.id, r.cur, r.cur ? T.t : S.clock, 500, 290, 1.15);
      title(r.cur === 'Z' ? 'What is it made of?' : t ? `Testing: ${t.name}` : won ? `${I[T.id].name}: ${TRUTH[I[T.id].truth]}` : I[T.id].name);
      tiles(r.calls, r.cur, hasZoom(T.id));
    },
    side() {
      const id = T.id, it = I[id], r = rec(id), n = levelOf(id), L = M.LEVELS[n], made = Object.keys(r.calls).length, t = M.TESTS.find(q => q.k === r.cur);
      let h = `${chips('lev', n, M.LEVELS.map((l, i) => [i, `${i + 1}. ${l.name}${levelDone(i) ? ' ✓' : ''}`]))}<p class="small muted" style="margin-bottom:0">In this level:</p>${chips('item', id, L.items.map(k => [k, I[k].name + (rec(k).done ? ' ✓' : '')]))}<h2>${it.name}</h2><p>${it.about}</p>`;
      if (!r.gut) return h + `<h3>1. What is your first guess?</h3>${chips('gut', null, M.VERDICTS, { stack: true })}`;
      if (!r.done) {
        h += `<h3>2. Test it</h3><p class="small">${made < it.need ? `Do at least ${it.need} tests${it.need === 7 ? ' (all of them, for this one)' : ''}. You have done ${made}.` : 'Test more if you like, or decide below.'}</p><div class="chips">${M.TESTS.map(q => `<button type="button" class="chip" data-test="${q.k}" aria-pressed="${r.cur === q.k}">${r.calls[q.k] !== undefined ? MARK[r.calls[q.k]] + ' ' : ''}${q.name}</button>`).join('')}${hasZoom(id) ? `<button type="button" class="chip" data-test="Z" aria-pressed="${r.cur === 'Z'}">🔍 Magnifier</button>` : ''}</div>`;
        if (n === 3 && !r.zoomed) h += '<p class="small"><b>New tool:</b> the magnifier shows you what something is made of.</p>';
        if (r.cur === 'Z') h += fb('info', `<b>What is it made of?</b> ${it.zoom[1].replace(/\.?$/, '.')}`);
        if (t) {
          const [v, see, why] = it.t[t.k], call = r.calls[t.k];
          h += `<div class="fb info"><b>${t.ask}</b><br>${see}</div>${chips('call', call, M.CALLS)}`;
          if (call !== undefined) h += call === v ? fb('good', why) : Math.abs(call - v) === 1 ? fb('good', `Fair call. We said “${SAY[v]}”. ${why}`) : fb('bad', `Look again. ${why} You can change your answer.`);
        }
        if (made >= it.need) { h += `<h3>3. Decide: what is it?</h3>${chips('final', r.final, M.VERDICTS, { stack: true })}`; if (r.final) h += fb('bad', (it.hint && it.hint[r.final]) || (r.final === 'living' ? 'How many tests did it pass? Look at the tiles again.' : r.final === 'dead' ? 'Dead means that it was living once. Is that true here?' : 'Look at the tiles again. How many tests did it pass?')); }
        return h;
      }
      const s = M.count(id), same = r.gut === r.final, other = r.final !== it.truth;
      h += fb('good', `${other ? it.alsoSay : `<b>Yes, it is ${TRUTH[it.truth]}.</b> ${it.end}`}`) + `<p class="small">Our results: ${s.yes} yes, ${s.sort} sort of, ${7 - s.yes - s.sort} no. ${same ? 'You kept your first guess.' : `Your first guess was “${TRUTH[r.gut]}”, and the evidence changed your mind. That is good science.`}</p>`;
      const next = L.items.find(k => !rec(k).done);
      if (next) h += row(btn(`data-item="${next}"`, `Next: ${I[next].name.toLowerCase()}`), btn('data-redo="1"', 'Test it again', true));
      else if (n < 4) h += `<div class="done"><h3>Level ${n + 1} finished.</h3><p>${['Those were clear. The next ones are not.', 'A car passed more tests than a living seed. Strange!', 'A cloud passed six tests, and a living bee also passed six. Hmm.', 'Fire passed all seven tests. The water bear passed none. Is MRS GREN broken?'][n]}</p></div>` + row(btn(`data-lev="${n + 1}"`, `Go to level ${n + 2}: ${M.LEVELS[n + 1].name}`));
      else h += '<div class="done"><h3>You finished the brain-benders.</h3><p>Now line all 18 things up and see how well MRS GREN really works.</p></div>' + row(btn('data-mode="score"', 'Next: does MRS GREN work?'));
      return h;
    },
    click(d) {
      const r = rec(T.id);
      if (d.lev !== undefined) { const L = M.LEVELS[+d.lev].items; load(L.find(k => !rec(k).done) || L[0]); }
      if (d.item) load(d.item);
      if (d.gut) r.gut = d.gut;
      if (d.test) { r.cur = d.test; T.t = 0; if (d.test === 'Z') r.zoomed = true; }
      if (d.call !== undefined && r.cur && r.cur !== 'Z') r.calls[r.cur] = +d.call;
      if (d.final) { r.final = d.final; if ([I[T.id].truth, I[T.id].also].includes(d.final)) { r.done = true; r.cur = null; } }
      if (d.redo) { delete log[T.id]; load(T.id); }
    },
    press(x, y) { const r = rec(T.id), i = tileAt(x, y, hasZoom(T.id) ? 8 : 7); if (r.gut && !r.done && i >= 0) testMode.click({ test: i < 7 ? M.KEYS[i] : 'Z' }); },
  };

  // ---- 2. Does MRS GREN work? -----------------------------------------------------------------------------------
  const P = { guess: null, seen: false, t: 0, mark: 4, tried: new Set(), ans: null }, ORDER = M.byScore();
  const scoreMode = {
    draw(dt) {
      if (!P.seen) { title('Which one scores higher on MRS GREN?'); D.item('seed', 290, 290, 1.1, { k: null, t: S.clock }); D.item('fire', 710, 290, 1.1, { k: null, t: S.clock }); S.text('A living seed in a packet', 290, 500, 26, '#fff', 'center', 700); S.text('A campfire', 710, 500, 26, '#fff', 'center', 700); return; }
      P.t += dt; D.start(); const y0 = 66, h = 30, x0 = 262, u = 88, bad = M.passMark(P.mark), wrong = [...bad.in, ...bad.out], g = D.ease(P.t / 1.8);
      title('MRS GREN scores out of 7');
      ORDER.forEach((id, i) => { const y = y0 + i * h, s = M.count(id), col = D.COLOUR[I[id].truth]; S.text(I[id].name, x0 - 12, y + 12, 18, '#eef6fb', 'right', 650); D.rect(x0, y, 7 * u, 24, 4, 'rgba(255,255,255,.06)'); if (s.yes) D.rect(x0, y, s.yes * u * g, 24, 4, col); if (s.sort) { S.ctx.globalAlpha = 0.5; D.rect(x0 + s.yes * u * g, y, s.sort * u / 2 * g, 24, 4, col); S.ctx.globalAlpha = 1; }
        if (P.tried.size) S.text(wrong.includes(id) ? '✗ wrong' : '✓', x0 + 7 * u + 12, y + 12, 17, wrong.includes(id) ? '#ff9d8c' : '#7fe0a8', 'left', 700); });
      const mx = x0 + P.mark * u; if (P.tried.size) { S.line([[mx, 54], [mx, 608]], GOLD, 4, [10, 7]); S.text(`pass mark ${fmt(P.mark)}`, Math.min(mx, 850), 622, 18, GOLD, 'center', 800); }
    },
    side() {
      let h = '<h2>Does MRS GREN work?</h2>';
      if (!P.seen) return h + `<p>We gave every item a score out of 7: <b>1 point</b> for each yes, and <b>half a point</b> for each “sort of”.</p><h3>Predict: which one scores higher?</h3>${chips('guess', P.guess, [['seed', 'The living seed'], ['same', 'They get the same score'], ['fire', 'The campfire']], { stack: true })}` + row(btn('data-reveal="1"', 'Show me the scores', false, !P.guess));
      const e = M.passMark(P.mark), n = e.in.length + e.out.length;
      h += fb(P.guess === 'fire' ? 'good' : 'info', `${P.guess === 'fire' ? 'You predicted it. ' : 'Surprise! '}The fire scores ${fmt(M.score('fire'))}. The living seed scores only ${fmt(M.score('seed'))}.`);
      h += `<p class="small"><span class="key living"></span>living <span class="key dead"></span>dead <span class="key non"></span>non-living. The paler part is “sort of”.</p><h3>Can you find a pass mark that works?</h3><p>Everything at or above the pass mark counts as “living”. Move it and try to get <b>zero</b> wrong.</p>
        <label class="scrub">Pass mark: <b id="markOut">${fmt(P.mark)}</b><input type="range" id="mark" min="0.5" max="7" step="0.5" value="${P.mark}"></label>`;
      if (P.tried.size) h += `<div class="fb info"><b>${n} wrong.</b><br>Called living, but isn’t: ${e.in.length ? names(e.in) : 'none'}.<br>Living, but left out: ${e.out.length ? names(e.out) : 'none'}.</div>`;
      if (P.tried.size < 3) return h + `<p class="small muted">Try at least three pass marks. You have tried ${P.tried.size}.</p>`;
      h += `<h3>Which pass mark gets everything right?</h3>${chips('ans', P.ans, [['5', 'A pass mark of 5'], ['7', 'A pass mark of 7'], ['none', 'None of them'], ['1', 'A pass mark of 1']], { stack: true })}`;
      if (P.ans && P.ans !== 'none') { const b = M.passMark(+P.ans); h += fb('bad', `With a pass mark of ${P.ans}, ${b.in.length + b.out.length} are wrong. Move the pass mark to ${P.ans} and look.`); }
      if (P.ans === 'none') h += fb('good', 'Right. The best you can do is 3 wrong. MRS GREN makes <b>two kinds of mistake</b>: it lets in things that only <b>act</b> alive (fire), and it leaves out living things that are <b>on pause</b> (the water bear).')
        + '<p>Think of a rule for birds: “it can fly”. A plane passes. A penguin fails. Checking what something <b>does</b> isn’t enough. Maybe we should also check what it <b>is</b>.</p><p>MRS GREN is still a useful first check, especially for animals.</p>' + row(btn('data-mode="rule"', 'Next: build a better rule'));
      return h;
    },
    click(d) { if (d.guess) P.guess = d.guess; if (d.reveal && P.guess) { P.seen = true; P.t = 0; } if (d.ans) P.ans = d.ans; },
    input(el) { if (el.id === 'mark') { P.mark = +el.value; P.tried.add(P.mark); document.getElementById('markOut').textContent = fmt(P.mark); } },
  };

  // ---- 3. Build a better rule --------------------------------------------------------------------------------------
  const R = { rule: [], pos: {}, tries: 0, won: false, why: null }, short = k => (M.TESTS.find(t => t.k === k) || M.EXTRA.find(t => t.k === k)).name;
  const ruleMode = {
    draw(dt) {
      D.start(); D.rect(8, 56, 484, 576, 14, 'rgba(78,194,127,.13)'); D.rect(508, 56, 484, 576, 14, 'rgba(143,166,187,.13)');
      title(R.rule.length ? 'What your rule says' : 'Choose a test to start your rule'); S.text('LIVING', 250, 78, 22, '#8fe6b4', 'center', 800); S.text('NOT LIVING', 750, 78, 22, '#c3d4e3', 'center', 800);
      const inn = M.IDS.filter(id => M.obeys(id, R.rule)), out = M.IDS.filter(id => !inn.includes(id)), k = Math.min(1, dt * 5);
      [[inn, 8], [out, 508]].forEach(([list, x0]) => list.forEach((id, i) => {
        const rows = Math.max(4, Math.ceil(list.length / 4)), ch = 536 / rows, x = x0 + 62 + (i % 4) * 120, y = 96 + ch * (Math.floor(i / 4) + 0.5), p = R.pos[id] || (R.pos[id] = [x, y]);
        p[0] += (x - p[0]) * k; p[1] += (y - p[1]) * k; const bad = R.rule.length && M.living(id) !== inn.includes(id);
        if (bad) { D.rect(p[0] - 58, p[1] - ch / 2 + 2, 116, ch - 4, 10, 'rgba(255,110,90,.34)'); S.text('✗', p[0] + 46, p[1] - ch / 2 + 16, 20, '#ffb3a6', 'center', 800); }
        D.item(id, p[0], p[1] - 12, 0.24, { k: null, t: S.clock }); const nm = I[id].name, size = nm.length > 14 ? 11.5 : 14; if (nm.length > 17) { const w = nm.split(' '), h = Math.ceil(w.length / 2); S.text(w.slice(0, h).join(' '), p[0], p[1] + 28, 12.5, '#fff', 'center', 650); S.text(w.slice(h).join(' '), p[0], p[1] + 41, 12.5, '#fff', 'center', 650); } else S.text(nm, p[0], p[1] + 34, size + 0.5, '#fff', 'center', 650);
      }));
    },
    side() {
      const e = M.rule(R.rule), n = e.in.length + e.out.length, has = k => R.rule.includes(k);
      let h = `<h2>Build a better rule</h2><p>Choose the tests that you want in your rule. To count as living, a thing must pass <b>every</b> test you choose. (“Sort of” counts as a pass.)</p><p><b>Goal:</b> get all 18 things right, with zero wrong.</p><h3>A living thing…</h3><div class="chips">${M.TESTS.map(t => `<button type="button" class="chip" data-rule="${t.k}" aria-pressed="${has(t.k)}">${t.name}</button>`).join('')}</div><p class="small" style="margin:8px 0 0"><b>Two new tests:</b></p><div class="chips">${M.EXTRA.map(t => `<button type="button" class="chip" data-rule="${t.k}" aria-pressed="${has(t.k)}">${t.name}</button>`).join('')}</div>`;
      if (!R.rule.length) return h + '<p class="small muted">Click a test to add it. Click it again to take it out.</p>';
      h += fb(n ? 'info' : 'good', `<b>${n ? n + ' wrong.' : 'Zero wrong!'}</b><br>Called living, but isn’t: ${e.in.length ? names(e.in) : 'none'}.<br>Living, but left out: ${e.out.length ? names(e.out) : 'none'}.`) + row(btn('data-clear="1"', 'Clear my rule', true));
      if (n && has('P') && e.out.includes('bee')) h += '<p class="small"><b>Hint:</b> the worker bee can’t reproduce, but bees can. Is there a better way to say it?</p>';
      else if (n && R.tries > 5) h += `<p class="small"><b>Hint:</b> ${e.out.length ? 'Your rule leaves out living things. Which test does the dried-out water bear fail? Take that one out.' : 'Your rule lets too much in. Is everything on the left made of cells? Can its kind reproduce?'}</p>`;
      if (n) return h;
      h += `<div class="done"><h3>You found it.</h3><p>A living thing is <b>made of cells</b>, and <b>its kind can reproduce</b>. There are 511 ways to choose from these tests, and this is the only one that gets everything right.</p></div><h3>Why do you need <b>both</b> tests? What goes wrong if you only use “made of cells”?</h3>${chips('why', R.why, [['fire', 'Fire gets in'], ['dead', 'Dead things, such as the chair, get in'], ['bee', 'The worker bee is left out']], { stack: true })}`;
      if (R.why && R.why !== 'dead') h += fb('bad', R.why === 'fire' ? 'Fire isn’t made of cells, so that test keeps it out. Take out the other test and look.' : 'The bee is made of cells, so she stays in. Take out the other test and look.');
      if (R.why === 'dead') h += fb('good', 'Yes. Wood is made of cells, but a chair can’t make more chairs. And with only “its kind can make more”, fire and rumours get in. Each test covers the gap in the other.') + '<h3>So was MRS GREN wrong?</h3><p>Not really. MRS GREN describes what working <b>cells do</b>. The new rule says what living things <b>are</b>. That is why it is harder to trick.</p><p>But is even this rule perfect?</p>' + row(btn('data-mode="debate"', 'Next: argue it out'));
      return h;
    },
    click(d) { if (d.rule) { R.rule = R.rule.includes(d.rule) ? R.rule.filter(k => k !== d.rule) : [...R.rule, d.rule]; R.tries++; R.why = null; } if (d.clear) { R.rule = []; R.why = null; } if (d.why) R.why = d.why; },
  };

  // ---- 4. Argue it out ---------------------------------------------------------------------------------------------
  const A = { i: 0, log: M.DEBATES.map(() => ({})), end: false, mine: '' }, esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const VOTE = [['yes', 'Living'], ['no', 'Not living'], ['unsure', 'I can’t decide']], RULES = { fish: [1, 1], mule: [1, 0], virus: [0, 1], robot: [0, 2], alien: [0, 2] };
  const debateMode = {
    draw() {
      if (A.end) { title('What is a living thing?'); [['dog', 200, 220], ['tree', 500, 230], ['bee', 800, 220], ['seed', 200, 460], ['coral', 500, 470], ['bearAwake', 800, 470]].forEach(([id, x, y]) => D.item(id, x, y, 0.62, { k: null, t: S.clock })); return; }
      const q = M.DEBATES[A.i], [cells, kind] = RULES[q.id]; title(q.name); D.item(q.id, 500, 280, 1.25, { k: null, t: S.clock });
      [[260, 'Made of cells?', cells ? 'Yes' : 'No', cells], [740, 'Can its kind reproduce?', ['Almost never', 'Yes', 'It makes copies'][kind], kind]].forEach(([x, a, b, ok]) => { D.start(); D.rect(x - 205, 520, 410, 90, 14, '#22384c'); S.text(a, x, 545, 20, '#c9d9e5', 'center', 650); S.text(q.id === 'virus' && x > 500 ? 'Only inside a living cell' : b, x, 583, 26, ok ? '#8fe6b4' : '#ffb3a6', 'center', 800); });
    },
    side() {
      if (A.end) {
        return `<h2>Write your own definition</h2><p>Finish the sentence. Then swap with a partner, and try to find something that <b>breaks</b> their rule.</p><label class="think">A living thing is something that…<textarea id="mine" rows="4">${esc(A.mine)}</textarea></label><p class="small">Useful words: <b>made of cells</b>, <b>working</b>, <b>its kind</b>, <b>reproduce</b>, <b>MRS GREN</b>.</p>
          ${chips('model', A.model ? 1 : 0, [[1, 'Compare with ours']])}${A.model ? fb('info', '<b>Ours:</b> A living thing is made of one or more working cells, and its kind can reproduce. It works for all the life we know on Earth. Scientists still argue about viruses, and about what we might find on other planets.') : ''}`
          + S.finished('you tested what “alive” means', 'You showed that a well-known checklist has problems, and you built a rule that works better. That is what scientists do.');
      }
      const q = M.DEBATES[A.i], v = A.log[A.i], name = k => VOTE.find(x => x[0] === k)[1].toLowerCase();
      let h = `<p class="small muted">Argument ${A.i + 1} of ${M.DEBATES.length}. ${A.i ? '' : 'Nobody is marking these. Talk about them with a partner.'}</p><h2>${q.name}</h2><p>${q.story}</p><h3>What do you think?</h3>${chips('vote', v.a, VOTE, { off: !!v.a })}`;
      if (!v.a) return h;
      h += `<h3>Now read both sides</h3><div class="fb good"><b>It is living:</b> ${q.yes}</div><div class="fb bad"><b>It isn’t:</b> ${q.no}</div><h3>What do you think now?</h3>${chips('again2', v.b, VOTE)}`;
      if (!v.b) return h;
      return h + `<p class="small">${v.a === v.b ? 'You kept your answer. Which reason was the strongest?' : `You changed from “${name(v.a)}” to “${name(v.b)}”. Which reason changed your mind?`}</p>${fb('info', q.say)}` + row(btn('data-nextd="1"', A.i < M.DEBATES.length - 1 ? 'Next argument' : 'Write your own definition'));
    },
    input(el) { if (el.id === 'mine') A.mine = el.value; },
    click(d) { const v = A.log[A.i]; if (d.vote) v.a = d.vote; if (d.again2) v.b = d.again2; if (d.nextd) { if (A.i < M.DEBATES.length - 1) A.i++; else A.end = true; } if (d.model) A.model = true; if (d.again) Object.assign(A, { i: 0, log: M.DEBATES.map(() => ({})), end: false, model: false }); },
  };

  S.start({ modes: { start: window.Lesson.tab(intro, ['Start testing', 'data-mode="test"']), test: testMode, score: scoreMode, rule: ruleMode, debate: debateMode } });
})();
