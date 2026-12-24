// Separation Lab. The page: walkthrough, explore the techniques, pick one, does order matter?, missions.
(function () {
  'use strict';
  const M = window.SepModel, D = window.SepDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', TOOLS = M.TOOLS, SECS = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 1.2 : 6;
  const title = t => S.text(t, 24, 32, 24, GOLD, 'left', 800);
  const upto = (n, of, word) => `<p class="small muted">${word} ${n} of ${of}</p>`;
  const toolName = t => TOOLS[t].name, say = p => M.cap(M.describe(p));
  const kind = r => (r.status === 'ok' ? 'good' : r.status === 'mess' ? 'bad' : 'info');
  const skipBtn = () => row(btn('data-skip="1"', 'Skip to the end', true));

  // Runs one technique: counts q from 0 to 1, then calls done.
  function runner() {
    const st = { on: false, q: 0, tool: null, parts: null, r: null, done: null };
    return Object.assign(st, {
      go(tool, parts, done) { Object.assign(st, { on: true, q: 0, tool, parts, r: M.apply(tool, parts), done }); },
      tick(dt) { if (!st.on) return; st.q = Math.min(1, st.q + dt / SECS); if (st.q >= 1) { st.on = false; if (st.done) st.done(st.r); S.render(); } },
      skip() { if (st.on) { st.q = 1; st.on = false; if (st.done) st.done(st.r); } },
      clear() { st.on = false; st.tool = null; st.r = null; },
      draw() { D.scene(st.tool, st.parts, st.r, st.q); title(toolName(st.tool)); },
    });
  }
  const results = r => (r.status === 'none' ? r.out.map(o => ({ parts: o.parts, name: say(o.parts) })) : r.out.map(o => ({ parts: o.parts, name: `${o.where}: ${M.describe(o.parts)}` })));

  // ---- Start here ------------------------------------------------------------------------------------------------------
  const loop = (t, secs) => Math.min(1, (t % (secs + 2)) / secs), show = (tool, p, secs) => (g, t) => { D.begin(); D.scene(tool, p, M.apply(tool, p), loop(t, secs || 6)); title(toolName(tool)); };
  const three = M.jar('iron', 'sand', 'salt');
  const props = (g, t) => {
    D.begin(); S.text('How are they different?', 500, 50, 30, GOLD, 'center', 800); const rows = [['iron', 'Iron filings', 'yes', 'no'], ['sand', 'Sand', 'no', 'no'], ['salt', 'Salt', 'no', 'yes']];
    S.text('Magnetic?', 600, 130, 24, '#cfe0ee', 'center', 700); S.text('Dissolves?', 820, 130, 24, '#cfe0ee', 'center', 700);
    rows.forEach(([k, n, a, b], i) => { const y = 235 + i * 140; D.small({ [k]: M.START[k] }, 130, y + 30, 0.62); S.text(n, 230, y, 28, '#fff', 'left', 700); [a, b].forEach((v, j) => { const x = 600 + j * 220; D.rect(x - 60, y - 30, 120, 60, 14, v === 'yes' ? '#2b8a3e' : '#24384c'); S.text(v === 'yes' ? 'Yes' : 'No', x, y + 1, 25, '#fff', 'center', 800); }); });
  };
  const chain = (g, t) => {
    D.begin(); S.text('One part at a time', 500, 44, 30, GOLD, 'center', 800); const steps = M.runPlan(three, ['magnet', 'water', 'filter', 'evaporate']).steps, n = Math.min(4, Math.floor((t % 12) / 2) + 1);
    steps.slice(0, n).forEach((s, i) => { const y = 190 + i * 132; D.rect(30, y - 82, 940, 122, 16, 'rgba(255,255,255,.05)'); D.rect(56, y - 46, 210, 50, 25, '#5a4fb8'); S.text(`${i + 1}. ${toolName(s.tool)}`, 161, y - 20, 21, '#fff', 'center', 800); s.r.out.forEach((o, j) => { const x = 420 + j * 330; D.small(o.parts, x, y + 24, 0.46); S.text(M.describe(o.parts), x + 70, y - 14, 20, '#fff', 'left', 700); }); });
  };
  const intro = [
    { t: 'Un-mixing things', p: '<p>Imagine that your little brother tips sand, salt and iron filings into one jar. Can you get them back?</p><p>Yes! In a <b>mixture</b>, the parts are mixed together but <b>not joined</b>. Sand is still sand, and salt is still salt. So you can always pull them apart again, if you find the right way.</p>', fig: () => { D.begin(); D.idle(three); title('A mixture of three solids'); D.shelf([]); } },
    { t: 'Look for a difference', p: '<p>The secret is to find a <b>physical property</b> that is different for each part. A physical property is something that you can see or test without making a new substance.</p><p>It is like finding a friend in a crowd. You look for what is different about them, such as a red hat.</p>', fig: props, ask: ['Which part would a magnet pull out?', ['Sand', 'Iron filings', 'Salt'], 1, 'Only the iron is magnetic, so a magnet can take it out and leave the rest.'] },
    { t: 'Match the property to a tool', p: '<ul><li>Different <b>sizes</b>? Use a sieve or filter paper.</li><li>One is <b>magnetic</b>? Use a magnet.</li><li>One <b>dissolves</b>? Add water, then filter.</li><li>One <b>floats</b>, or sinks? Skim, decant, or use a separating funnel.</li><li>Different <b>boiling points</b>? Evaporate or distil.</li></ul><p>Watch the filter. The sand is caught, but dissolved salt goes through.</p>', fig: show('filter', M.jar('sand', 'salt', 'water')), ask: ['Where is the salt now?', ['On the filter paper', 'It has disappeared', 'In the water that dripped through'], 2, 'Dissolved salt is still there. Its particles are far smaller than the holes in the paper.'] },
    { t: 'Then think about the order', p: '<p>With three or more parts, you need more than one step. Take out <b>one part at a time</b>.</p><p>Watch this method. Each jar goes on to the next step until every part is on its own.</p>', fig: chain, ask: ['What do you think would happen if you added the water first?', ['Nothing. The order never matters', 'The iron would get wet and start to rust', 'The sand would dissolve'], 1, 'Before each step, ask: will this spoil something that I need later? You will test this soon.'] },
  ];

  // ---- 1. Explore the techniques ------------------------------------------------------------------------------------------
  const ORDER = ['sieve', 'magnet', 'water', 'filter', 'evaporate', 'decant', 'skim', 'funnel', 'distil', 'centrifuge', 'chroma', 'winnow'];
  const X = { tool: TOOLS[url.get('tool')] ? url.get('tool') : 'sieve', j: 0, guess: null, tried: {}, run: runner() };
  const tryJar = () => M.TRY[X.tool][X.j], triedAll = t => (X.tried[t] || []).length === 3, doneTools = () => ORDER.filter(triedAll).length;
  const pickJar = (t, j) => { X.tool = t; X.j = j; X.guess = null; X.run.clear(); };
  const ASK = { water: 'Will adding water help to separate these?', chroma: 'Will you see more than one spot?', evaporate: 'Will you get a clean, dry solid?' };
  const explore = {
    draw(dt) {
      D.begin(); X.run.tick(dt); const over = X.run.r && !X.run.on;
      if (X.run.r) X.run.draw(); else { D.idle(tryJar(), 'Jar to test'); title(toolName(X.tool)); }
      D.shelf(over ? results(X.run.r) : [], -1, over ? (X.run.r.status === 'none' ? 'Nothing was separated' : 'What you have now') : '');
    },
    side() {
      const t = TOOLS[X.tool], over = X.run.r && !X.run.on, seen = X.tried[X.tool] || [], useful = M.useful(X.tool, tryJar());
      let h = `<h2>Explore the techniques</h2><p class="small muted">You have fully tested ${doneTools()} of ${ORDER.length}.</p><div class="tools">${ORDER.map(k => `<button type="button" class="tool" data-xtool="${k}" aria-pressed="${k === X.tool}">${triedAll(k) ? '✓ ' : ''}${toolName(k)}</button>`).join('')}</div>`;
      h += `<h3>${t.name}</h3><p><b>Property used:</b> ${t.property.toLowerCase()}</p><p>${t.does}</p><p class="small"><b>Think of it like this:</b> ${t.like}</p>`;
      h += `<h3>1. Choose a jar to test</h3>${chips('xjar', X.j, M.TRY[X.tool].map((p, i) => [i, (seen.includes(i) ? '✓ ' : '') + say(p)]), { off: X.run.on })}`;
      h += `<h3>2. Predict: ${ASK[X.tool] || 'will it separate this jar?'}</h3>${chips('guess', X.guess, [['yes', 'Yes'], ['no', 'No']], { off: X.run.on || over })}`;
      if (X.run.on) return h + skipBtn();
      if (!over) return h + row(btn('data-run="1"', 'Test it', false, !X.guess)) + (X.guess ? '' : '<p class="small muted">Make a prediction first. It doesn’t matter if it is wrong.</p>');
      h += `<h3>3. What happened?</h3>${fb((X.guess === 'yes') === useful ? 'good' : 'info', ((X.guess === 'yes') === useful ? 'You predicted it. ' : 'Not what you predicted, and that is useful. ') + X.run.r.note)}`;
      if (triedAll(X.tool)) h += `<p class="small"><b>In real life:</b> ${t.real}</p>`;
      const nj = [0, 1, 2].find(i => !(X.tried[X.tool] || []).includes(i)), nt = ORDER.find(k => !triedAll(k));
      h += row(btn('data-replay="1"', 'Watch it again', true), nj !== undefined ? btn(`data-xjar="${nj}"`, 'Next jar') : nt ? btn(`data-xtool="${nt}"`, `Next: ${toolName(nt).toLowerCase()}`) : btn('data-mode="pick"', 'Next: pick one'));
      if (!nt) h += '<div class="done"><h3>Well done: you have tested all 12 techniques.</h3><p>You know what each one can do, and what it can’t do.</p></div>';
      return h;
    },
    click(d) {
      if (d.xtool) pickJar(d.xtool, 0); if (d.xjar !== undefined && !X.run.on) pickJar(X.tool, +d.xjar); if (d.guess && !X.run.r) X.guess = d.guess; if (d.skip) X.run.skip();
      if ((d.run && X.guess) || d.replay) { const t = X.tool, j = X.j; X.run.go(t, tryJar(), () => { const s = X.tried[t] = X.tried[t] || []; if (!s.includes(j)) s.push(j); }); }
    },
  };

  // ---- 2. Pick one -----------------------------------------------------------------------------------------------------------
  const K = { run: runner() };
  const loadPick = i => { Object.assign(K, { i, pick: null, tries: 0, opts: S.shuffle(M.PICK[i].opts) }); K.run.clear(); };
  Object.assign(K, { first: 0, done: false }); loadPick(0);
  const WRONG = { evaporate: { 3: 'The water escaped into the air! You are left with salt, and you are still thirsty.', 5: 'The water escaped into the air. You only got the oil back, and hot oil is dangerous.' } };
  const pickMode = {
    draw(dt) { D.begin(); K.run.tick(dt); const q = M.PICK[K.i], over = K.run.r && !K.run.on; if (K.run.r) K.run.draw(); else { D.idle(q.parts); title('Which technique?'); } D.shelf(over ? results(K.run.r) : []); },
    side() {
      if (K.done) return '<h2>Pick one</h2>' + S.finished('you matched a technique to every mixture', `You chose well first time in ${K.first} of ${M.PICK.length}. Each time, you found a property that was different. Next, find out what happens when you need more than one step.`) + row(btn('data-mode="order"', 'Next: does order matter?'));
      const q = M.PICK[K.i], over = K.run.r && !K.run.on, right = K.pick === q.right;
      let h = `${upto(K.i + 1, M.PICK.length, 'Job')}<h2>Pick one technique</h2><p class="bigq">${q.job}</p><p class="small">In the jar: <b>${M.describe(q.parts)}</b>.</p>${chips('pick', K.pick, K.opts.map(o => [o, toolName(o)]), { stack: true, off: K.run.on || (over && right) })}`;
      if (K.run.on) return h + skipBtn();
      if (over) h += fb(right ? 'good' : 'bad', right ? `${K.run.r.note} <b>Property used:</b> ${TOOLS[q.right].property.toLowerCase()}.` : `${(WRONG[K.pick] || {})[K.i] || K.run.r.note} Try another one.`) + (right ? row(btn('data-next="1"', K.i < M.PICK.length - 1 ? 'Next job' : 'Finish')) : '');
      return h;
    },
    click(d) {
      if (d.pick && !K.run.on) { K.pick = d.pick; K.tries++; if (d.pick === M.PICK[K.i].right && K.tries === 1) K.first++; K.run.go(d.pick, M.PICK[K.i].parts); }
      if (d.skip) K.run.skip(); if (d.next) { if (K.i < M.PICK.length - 1) loadPick(K.i + 1); else { K.done = true; } } if (d.again) { K.first = 0; K.done = false; loadPick(0); }
    },
  };

  // ---- 3. Does order matter? ---------------------------------------------------------------------------------------------------
  const TALK = [
    { saw: 'Plan A gave clean sand and clean salt. In Plan B, the sand and salt ended up mixed together again.', whyAsk: 'why did Plan B fail?', whyRight: 'dry', because: 'When the water evaporated, the salt turned back into a solid, still mixed with the sand. A filter can only catch the sand while the salt is <b>dissolved</b>.', why: [['paper', 'The filter paper had a hole in it', 'The paper was fine. Look at what was in the jar when it was filtered.'], ['dry', 'The salt wasn’t dissolved any more when the filter was used'], ['hot', 'The sand melted', 'Sand melts at about 1700 °C. A burner under a basin can’t do that here.']] },
    { saw: 'Both plans pulled the iron out. But in Plan A the iron got wet, so it came out rusty.', whyAsk: 'why was Plan B better?', whyRight: 'rust', because: 'Rust is a <b>new substance</b>, so you can’t separate it to get the iron back. Take the iron out <b>before</b> you add water.', why: [['work', 'Magnets don’t work after water has been added', 'The magnet did work in Plan A. Look at what was stuck to it.'], ['rust', 'The iron stayed dry, so it didn’t rust'], ['fast', 'It had fewer steps', 'Both plans have four steps.']] },
    { saw: 'In Plan A, sand blocked the tap of the separating funnel. In Plan B, the sand was already gone, so the liquids ran out easily.', whyAsk: 'why does the filter come first?', whyRight: 'block', because: 'Sand is the densest part, so it sinks into the narrow tap. Take out solids <b>before</b> you use a separating funnel.', why: [['block', 'Solids block the tap, so they have to come out first'], ['mix', 'Filtering makes the oil and water mix', 'They still make two layers after filtering.'], ['oil', 'Oil can’t go through a filter', 'The oil did go through, slowly. Look at the jars.']] },
    { saw: 'Both plans worked. All three parts are clean and separate each time.', whyAsk: 'why didn’t the order matter this time?', whyRight: 'apart', because: 'Sieving doesn’t change the iron, and the magnet doesn’t change the gravel. When neither step <b>spoils</b> the other, you can do them in any order.', why: [['easy', 'It never matters when there are only two steps', 'The oil and sand plans had two steps, and the order mattered there.'], ['apart', 'Neither step changes or spoils what the other step needs'], ['size', 'All of the parts are the same size', 'Gravel is much bigger. That is why the sieve worked.']] },
  ];
  const planRuns = M.PLANS.map(p => ({ a: M.runPlan(p.start, p.a), b: M.runPlan(p.start, p.b) })), words = a => a.map(t => toolName(t).toLowerCase()).join(', then ');
  const orderMode = window.Poe.predict({
    title: 'Does the order matter?', next: ['Next: separation missions', 'missions'],
    done: ['you know when the order matters', 'Before each step, ask yourself: <b>will this spoil something that I need later?</b> If neither step spoils the other, the order doesn’t matter.'],
    rounds: M.PLANS.map((p, i) => Object.assign({
      title: p.title, intro: `Two students want to get <b>${M.names(p.want)}</b> back, clean and separate. They use the same steps in a different order.</p><p><b>Plan A:</b> ${words(p.a)}.<br><b>Plan B:</b> ${words(p.b)}.`,
      ask: 'which plan will work best?', options: [['a', 'Plan A'], ['b', 'Plan B'], ['both', 'Both work equally well']], right: p.right, go: 'Run both plans', secs: p.a.length * 2.4,
      draw(g, st) { D.begin(); D.plans(p, planRuns[i], st.over ? 1 : st.p, st.over); },
    }, TALK[i])),
  });

  // ---- 4. Separation missions ---------------------------------------------------------------------------------------------------
  let best = {}; try { best = JSON.parse(localStorage.getItem('separation-lab-stars')) || {}; } catch (e) { /* scores just aren't kept */ }
  const star = n => '★'.repeat(n) + '☆'.repeat(3 - n), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const N = { run: runner(), facts: true };
  function loadMission(m) {
    Object.assign(N, { m, lv: m.level, jars: [{ letter: 'A', parts: m.start }], next: 1, sel: 'A', steps: [], undo: [], note: null, res: null, found: null, tries: 0, hint: null, why: null, method: null }); N.run.clear();
  }
  loadMission(M.MISSIONS[Math.min(M.MISSIONS.length, Math.max(1, parseInt(url.get('mission'), 10) || 1)) - 1]);
  const jarOf = l => N.jars.find(j => j.letter === l), wanted = p => { const k = M.keys(p).filter(x => x !== 'rust'); return k.length === 1 && N.m.want.includes(k[0]) && !N.m.identify; };
  function runStep(tool) {
    const j = jarOf(N.sel); if (!j || N.run.on || N.res) return; N.hint = null; N.note = null;
    N.run.go(tool, j.parts, r => {
      N.note = { r, tool, letter: j.letter };
      if (r.status === 'none') return;
      N.undo.push({ jars: N.jars, next: N.next, sel: N.sel, steps: N.steps, found: N.found });
      if (r.found) { N.found = r.found; N.steps = [...N.steps, { tool, from: j.letter, input: j.parts, to: [], found: r.found }]; return; }
      const made = r.out.map(o => ({ letter: LET[N.next++ % 26], parts: o.parts, where: o.where })), i = N.jars.indexOf(j);
      N.steps = [...N.steps, { tool, from: j.letter, input: j.parts, to: made }]; N.jars = [...N.jars.slice(0, i), ...made, ...N.jars.slice(i + 1)];
      const more = made.filter(z => M.keys(z.parts).length > 1 && !wanted(z.parts)); N.sel = (more[more.length - 1] || made[made.length - 1]).letter;
    });
  }
  const HINT = {
    sieve: p => `the bits in it are very different sizes`, magnet: () => 'something in it is made of iron or steel', water: () => 'one part would dissolve and another part wouldn’t', filter: () => 'it has solid bits in a liquid', skim: () => 'something is floating', funnel: () => 'it has two liquid layers',
    evaporate: p => (N.m.identify ? 'the ink is too weak' : 'there is a dissolved solid, and you don’t need the water'), distil: () => 'you want to keep a liquid that has other things in it', chroma: () => 'the ink is now strong and has no bits in it', centrifuge: () => 'the solid bits are too fine for filter paper',
  };
  function giveHint() {
    const s = M.solve(N.m, N.jars.map(j => j.parts), 7);
    if (s === null) { N.hint = 'You can’t get a perfect result from here, because one of your steps spoiled something. Use <b>Undo</b> to go back, and watch what each step does to every part.'; return; }
    if (!s.length) { N.hint = 'Everything is separate. Check your jars!'; return; }
    const j = N.jars[s[0].jar], why = HINT[s[0].tool](j.parts); N.hint = N.hint && N.hint.startsWith('Look') ? `Try this on jar ${j.letter}: <b>${toolName(s[0].tool).toLowerCase()}</b>.` : `Look at jar ${j.letter}: ${why}. Which tool uses that?`;
  }
  function finish() {
    N.res = M.check(N.m, N.jars.map(j => j.parts), N.found); N.tries++; N.run.clear();
    if (N.m.n && N.res.stars > (best[N.m.n] || 0)) { best[N.m.n] = N.res.stars; try { localStorage.setItem('separation-lab-stars', JSON.stringify(best)); } catch (e) { /* not kept */ } }
  }
  const marks = () => { const o = {}; if (!N.m.identify) N.res.parts.forEach(x => { if (x.level === 'no') return; const j = N.jars.filter(z => M.has(z.parts, x.k)).sort((a, b) => b.parts[x.k] / M.total(b.parts) - a.parts[x.k] / M.total(a.parts))[0]; if (j) o[j.letter] = x.level; }); return o; };
  const yes = (v, a, b) => `<td class="${v ? 'y' : 'n'}">${v ? a || 'Yes' : b || 'No'}</td>`;
  function facts() {
    const ks = N.m.parts, sol = ks.filter(k => !M.SUB[k].liquid), liq = ks.filter(k => M.SUB[k].liquid), U = M.SUB; let h = '';
    if (sol.length) h += `<table class="t facts"><tr><th>Solid</th><th>Size</th><th>Magnetic?</th><th>In water</th></tr>${sol.map(k => `<tr><td>${M.cap(U[k].name)}</td><td>${{ big: 'big', small: 'small', tiny: 'very, very fine' }[U[k].size] || 'powder'}</td>${yes(U[k].magnetic)}<td>${U[k].soluble ? 'dissolves' : U[k].paste ? 'turns into dough' : U[k].floats ? 'floats' : U[k].size === 'tiny' ? 'sinks very slowly' : k === 'iron' || k === 'clips' ? 'sinks, and rusts' : 'sinks'}</td></tr>`).join('')}</table>`;
    if (liq.length) h += `<table class="t facts"><tr><th>Liquid</th><th>Boils at</th><th>Mixes with water?</th></tr>${liq.map(k => `<tr><td>${M.cap(U[k].name)}</td><td>${U[k].boils ? U[k].boils + ' °C' : 'much hotter than water'}</td><td>${k === 'water' ? '–' : k === 'oil' ? 'no, it floats on top' : 'yes'}</td></tr>`).join('')}</table>`;
    return h;
  }
  const missions = {
    draw(dt) {
      D.begin(); N.run.tick(dt); const sel = N.jars.findIndex(j => j.letter === N.sel);
      if (N.res) { if (N.steps.length) D.flow(N.steps.map(s => Object.assign({}, s, { to: s.to })), marks()); else { D.idle(N.m.start); title(N.m.title); } return; }
      if (N.run.r && (N.run.on || N.note)) { N.run.draw(); } else { const j = jarOf(N.sel); D.idle(j.parts, `Jar ${j.letter}`); title(N.m.title); }
      const m = N.jars.map(j => ({ letter: j.letter, parts: j.parts, mark: wanted(j.parts) ? (M.has(j.parts, 'rust') ? 'ok' : 'clean') : null })); D.shelf(m, sel, 'Your jars. Click on one to use it.');
    },
    press(x, y) { if (N.run.on || N.res) return; const i = D.hit(x, y); if (N.jars[i]) { N.sel = N.jars[i].letter; N.run.clear(); N.note = null; N.hint = null; } },
    side() {
      const m = N.m, lvChips = [...M.LEVELS, 'Surprise!'].map((l, i) => [i, i < 4 ? `${i + 1}. ${l}` : l]);
      let h = `<h2>Separation missions</h2>${chips('level', N.lv, lvChips, { off: N.run.on })}`;
      if (N.lv < 4) h += `<div class="tools three">${M.MISSIONS.filter(z => z.level === N.lv).map(z => `<button type="button" class="tool" data-mission="${z.n}" aria-pressed="${z.n === m.n}" ${N.run.on ? 'disabled' : ''}>${z.title}<br><span class="stars" aria-label="${best[z.n] || 0} of 3 stars">${star(best[z.n] || 0)}</span></button>`).join('')}</div>`;
      h += `<h3 class="mt">${m.n ? `Mission ${m.n}: ` : ''}${m.title}</h3><p>${m.story}</p><p class="small"><b>You need:</b> ${m.identify ? 'to see each dye as a clear, separate spot' : `${M.names(m.want)}, each in its own jar`}.</p>`;
      if (N.res) return h + review();
      const factTable = `<h3>What do you know about each part?</h3><div class="row tight">${btn('data-facts="1"', N.facts ? 'Hide the fact table' : 'Show the fact table', true)}</div>${N.facts ? facts() : ''}`, method = N.steps.length ? `<h3>Your method so far</h3><ol class="method">${N.steps.map(s => `<li><b>${toolName(s.tool)}</b> (jar ${s.from})${s.to.length ? ` → ${s.to.map(o => `${o.letter}: ${M.describe(o.parts)}`).join(' | ')}` : ''}</li>`).join('')}</ol>` : '';
      if (N.run.on) return h + `<p><b>${toolName(N.run.tool)}</b> on jar ${N.sel}…</p>` + skipBtn() + method + factTable;
      if (N.note) h += fb(kind(N.note.r), `<b>${toolName(N.note.tool)}, jar ${N.note.letter}.</b> ${N.note.r.note}`);
      h += `<h3>1. Choose a jar</h3>${chips('jar', N.sel, N.jars.map(j => [j.letter, `${j.letter}: ${M.describe(j.parts)}`]))}<h3>2. Choose a technique</h3><div class="tools">${m.tools.map(t => `<button type="button" class="tool" data-use="${t}">${toolName(t)}</button>`).join('')}</div>`;
      if (N.hint) h += fb('info', `<b>Hint.</b> ${N.hint}`);
      return h + row(btn('data-finish="1"', 'I’m finished: check my jars', false, !N.steps.length), btn('data-undo="1"', 'Undo', true, !N.undo.length), btn('data-hint="1"', 'Hint', true), btn('data-restart="1"', 'Start again', true, !N.steps.length && !N.note)) + method + factTable;
    },
    click(d) {
      if (d.skip) return N.run.skip(); if (N.run.on) return;
      if (d.level !== undefined) { const l = +d.level; if (l === 4) { loadMission(M.surprise(Math.random)); } else loadMission(M.MISSIONS.find(m => m.level === l)); }
      if (d.mission) loadMission(M.MISSIONS[+d.mission - 1]); if (d.surprise) loadMission(M.surprise(Math.random)); if (d.facts) N.facts = !N.facts;
      if (d.jar) { N.sel = d.jar; N.run.clear(); N.note = null; N.hint = null; } if (d.use) runStep(d.use); if (d.hint) giveHint(); if (d.finish) finish();
      if (d.undo && N.undo.length) { Object.assign(N, N.undo.pop(), { note: null, hint: null }); N.run.clear(); }
      if (d.restart) { const t = N.tries; loadMission(N.m); N.tries = t; } if (d.back) { N.res = null; N.note = null; } if (d.why !== undefined) N.why = +d.why; if (d.method) N.method = M.solve(N.m, [N.m.start], 7);
    },
  };
  function review() {
    const m = N.m, r = N.res, s = r.stars, shortest = M.solve(m, [m.start], 7).length, nx = m.n && m.n < M.MISSIONS.length ? M.MISSIONS[m.n] : null;
    let h = `<p class="bigstars" aria-label="${s} of 3 stars">${star(s)}</p><table class="t">${r.parts.map(x => `<tr><td>${x.level === 'clean' ? '✓' : x.level === 'ok' ? '~' : '✗'}</td><td><b>${x.k === 'dyes' ? 'Dyes' : M.cap(M.SUB[x.k].name)}</b></td><td>${x.why}</td></tr>`).join('')}</table>`;
    if (s === 3) {
      h += `<div class="done"><h3>Well done: mission complete.</h3><p>${N.steps.length <= shortest ? `You used ${N.steps.length} steps, and nobody can do it in fewer.` : `You used ${N.steps.length} steps. It can be done in ${shortest}. Can you find out how?`} The picture shows your method as a flow chart. You could copy it into your book.</p></div>`;
      if (m.why) { const [q, opts, right] = m.why; h += `<h3>${q}</h3>${chips('why', N.why, opts.map((o, i) => [i, o[0]]), { stack: true })}`; if (N.why !== null) h += fb(N.why === right ? 'good' : 'bad', opts[N.why][1]); }
      if (m.n === M.MISSIONS.length && M.MISSIONS.every(z => best[z.n] === 3)) h += '<div class="done"><h3>All 12 missions, 3 stars each!</h3><p>You can plan a separation like a chemist. Now try a surprise mixture.</p></div>';
      return h + row(m.n ? (nx ? btn(`data-mission="${nx.n}"`, `Next: ${nx.title}`) : btn('data-level="4"', 'Try a surprise mixture')) : btn('data-surprise="1"', 'Another surprise'), btn('data-restart="1"', 'Do it again', true));
    }
    h += fb('info', s === 2 ? 'Every part is separate, but not perfectly clean. Which step spoiled it? <b>Would a different order help?</b>' : 'Not separated yet. Read the reasons above. Is it the wrong technique, or the <b>right technique at the wrong time</b>?');
    if (N.method) h += fb('good', `<b>One method that works:</b> ${N.method.map(z => toolName(z.tool).toLowerCase()).join(', then ')}. Try it, and work out why each step comes where it does.`);
    return h + row(btn('data-back="1"', 'Go back and fix it'), btn('data-restart="1"', 'Start again', true), N.tries > 1 && !N.method ? btn('data-method="1"', 'Show me a method', true) : '');
  }

  window.addEventListener('DOMContentLoaded', () => {
    S.start({ modes: { start: window.Lesson.tab(intro, ['Explore the techniques', 'data-mode="explore"']), explore, pick: pickMode, order: orderMode, missions } });
  });
})();
