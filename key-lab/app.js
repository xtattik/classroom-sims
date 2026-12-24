// Dichotomous Key Lab: the page. Walkthrough, one key in seven layouts, using a key, copying mistakes, good questions and building a key.
(function () {
  'use strict';
  const M = window.KeyModel, S = window.Stage, V = window.KeyView, PX = window.KeyPics;
  const { chips, fb, btn, row } = window.Poe, { text } = S, { GOLD } = V, AREA = [20, 62, 960, 562];
  const q = new URLSearchParams(location.search), title = t => text(t, 500, 32, 26, GOLD, 'center', 800);
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const VIEWS = Object.keys(M.VIEWS), views = (cur, list, seen) => chips('view', cur, (list || VIEWS).map(v => [v, M.VIEWS[v].name + (seen && seen[v] ? ' ✓' : '')]));
  const about = v => { const o = M.VIEWS[v]; return `<div class="fb info"><b>${o.name}.</b> ${o.how}<br><b>Good:</b> ${o.good}<br><b>Watch out:</b> ${o.watch}</div>`; };
  const card = (id, name, cap) => `<figure class="spec">${PX.img(id, 150, name)}<figcaption>${cap}</figcaption></figure>`;
  const pair = (key, path) => { const st = M.at(key, path); return [[path + 'a', esc(st.a.s)], [path + 'b', esc(st.b.s)]]; };
  // Items standing in a row or two, each sliding to its place.
  function crowd() {
    const at = {};
    return { draw(dt, place, names) { const c = S.ctx, k = S.started ? 1 - Math.exp(-5 * dt) : 1; Object.keys(place).forEach(id => { const p = place[id], l = at[id] || (at[id] = [...p]); [0, 1, 2].forEach(i => { l[i] += (p[i] - l[i]) * k; }); PX.draw(c, id, l[0], l[1], l[2]); if (names) text(M.nameOf(id), l[0], l[1] + l[2] / 2 + 14, 17, '#14242e', 'center', 700); }); } };
  }
  const grid = (ids, x, y, w, h, max) => { const n = ids.length, out = {}; if (!n) return out; let cols = 1; while (Math.ceil(n / cols) * (w / cols) > h && cols < n) cols++; const s = Math.min(w / cols, h / Math.ceil(n / cols), max || 150), rows = Math.ceil(n / cols); ids.forEach((id, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols); out[id] = [x + w / 2 + (i % cols - (inRow - 1) / 2) * s, y + h / 2 + (r - (rows - 1) / 2) * s, s * 0.92]; }); return out; };
  const pale = (x, y, w, h) => S.box(x, y, w, h, 18, '#e4eff2');

  // ---- Start here -------------------------------------------------------------------------------------------------
  const BUGS = Object.keys(M.SETS.bugs.items), introView = V.viewer(AREA), bugCards = M.cards(M.KEYS.bugs), herd = crowd();
  const showKey = (path, view, o) => (g, t) => { introView.draw(1 / 60, { view: view || 'tree', cards: bugCards, path: typeof path === 'function' ? path(t) : path, next: true, pics: true, nums: S.on('nums'), ...o }); };
  const piles = split => () => {
    pale(20, 70, split ? 380 : 960, 520); if (split) { pale(420, 70, 560, 520); text('No legs', 210, 102, 26, '#14242e', 'center', 800); text('Has legs', 700, 102, 26, '#14242e', 'center', 800); }
    const no = ['worm', 'snail'], yes = BUGS.filter(b => !no.includes(b)); herd.draw(1 / 60, split ? { ...grid(no, 30, 130, 360, 440), ...grid(yes, 430, 130, 540, 440) } : grid(BUGS, 40, 80, 920, 500, 215));
  };
  const intro = [
    { t: 'What did you find?', p: '<p>You lift up a log and find eight small animals. You want to know what each one is.</p><p>You could flick through a whole book of pictures. Or you could use a <b>key</b>, which finds the answer with a few quick questions.</p>', fig: piles(false), ask: ['What does a key help you do?', ['Lock a door', 'Work out what something is', 'Count things'], 1, 'Scientists use keys to identify plants, animals, rocks and more.'] },
    { t: 'Split the group in two', p: '<p>First, find a <b>feature</b> that some of them have and the others don’t.</p><p>Do they have legs? Now there are two smaller groups.</p><p>That is why it’s called a <b>dichotomous</b> key (say <i>die-KOT-uh-mus</i>). It means “cut into two”.</p>', fig: piles(true), ask: ['How many choices do you get at each step of a dichotomous key?', ['One', 'Two', 'As many as you like'], 1, 'Always two, and only one of them fits.'] },
    { t: 'Keep splitting', p: '<p>Now split each group again, and again, until everything is on its own.</p><p>Draw all of your splits together and you have a key. This one is drawn as a tree.</p>', fig: showKey(undefined), ask: ['Where are the names in this key?', ['At the start of every branch', 'At the end of a branch', 'In the middle'], 1, 'When you get to a name, you’re finished.'] },
    { t: 'Worked example: follow the key', p: `<div class="mini">${PX.img('ladybird', 90, 'A round red bug with black spots')}<p>What is this? Watch the gold path.</p></div><ol><li>It has legs, so go right.</li><li>Count them: <b>six</b>.</li><li>There are <b>no large wings showing</b>.</li><li>It has a <b>round body with spots</b>.</li></ol><p>It’s a <b>ladybird</b>.</p>`, fig: (g, t) => showKey(u => 'baba'.slice(0, Math.min(4, Math.floor((u % 11) / 1.6))))(g, t), ask: ['A bug has legs, and it has more than eight of them. Its body is long and thin. What is it?', ['Slater', 'Spider', 'Centipede'], 2, 'Has legs, more than six legs, more than eight legs, long and thin.'] },
    { t: 'The same key can look different', p: '<p>Here is the <b>same key</b> as a numbered table. The questions and the answers haven’t changed. Only the layout has.</p><p>Each pair of choices keeps its colour, so you can find it again.</p>', fig: (g, t) => showKey(undefined, t % 9 < 1.2 ? 'tree' : 'table')(g, t), ask: ['In the table, you choose 1b. Where do you go next?', ['Step 2', 'Step 3', 'The next line down'], 1, 'Row 1b says “Step 3”, so jump to step 3.'] },
    { t: 'You are ready', p: '<p>Next you’ll use one key in <b>seven</b> different layouts. Later, you’ll choose your favourite layout and build a key of your own.</p>', fig: (g, t) => showKey(undefined, ['circle', 'boxes', 'side', 'nested'][Math.floor(t / 3) % 4])(g, t) },
  ];

  // ---- 1. Same key, seven ways --------------------------------------------------------------------------------------------
  const sameV = V.viewer(AREA), sm = { view: M.VIEWS[q.get('view')] ? q.get('view') : 'tree', bag: S.shuffle(BUGS), n: 0, path: '', msg: null, seen: {}, found: 0, what: null, jobs: false };
  const bug = () => sm.bag[sm.n % sm.bag.length], smEnd = () => M.isItem(M.at(M.KEYS.bugs, sm.path)), smReady = () => VIEWS.filter(v => sm.seen[v]).length >= 5 && sm.found >= 2;
  function smChoose(p) {
    if (smEnd() || !p) return;
    if (p.slice(0, -1) !== sm.path) { sm.msg = ['info', 'Choose one of the two cards with a flashing white edge.']; return; }
    if (M.pathTo(M.KEYS.bugs, bug()).startsWith(p)) { sm.path = p; sm.msg = null; if (smEnd()) { sm.found++; sm.seen[sm.view] = true; } } else sm.msg = ['bad', `Look at the picture again. ${M.at(M.KEYS.bugs, sm.path).hint}`];
  }
  const jobsV = V.viewer(AREA), jobs = window.Poe.cases({ title: 'Which layout suits the job?', word: 'Job', list: M.JOBS.map(([t, story, right, no]) => ({ title: t, story, ask: 'Which layout would you use?', options: [[M.VIEWS[right].name, `Good choice. ${M.VIEWS[right].good}`, true, right], ...Object.keys(no).map(v => [M.VIEWS[v].name, no[v], false, v])], draw(g, o) { jobsV.draw(1 / 60, { view: o.pick || 'nested', cards: bugCards, path: o.pick === 'one' ? '' : undefined, next: true, pics: true }); } })),
    done: ['you can choose a layout for the job', 'The questions in a key never depend on the layout. Pick the layout that suits the people who will use it.'], next: ['Next: use a key', 'use'] });
  const same = {
    draw(dt) { if (sm.jobs) return jobs.draw(dt); sameV.draw(dt, { view: sm.view, cards: bugCards, path: sm.path, next: true, pics: S.on('pics'), nums: S.on('nums') }); title(M.VIEWS[sm.view].name); },
    press(x, y) { if (!sm.jobs) smChoose(sameV.hit(x, y)); },
    side() {
      if (sm.jobs) return jobs.side();
      const end = smEnd(), count = VIEWS.filter(v => sm.seen[v]).length;
      let h = `<h2>Same key, seven ways</h2><div class="mini">${PX.img(bug(), 110, end ? M.nameOf(bug()) : 'Your mystery bug')}<div>`;
      h += end ? `<p><b>It’s ${/^[aeiou]/i.test(M.nameOf(bug())) ? 'an' : 'a'} ${M.nameOf(bug()).toLowerCase()}.</b></p><p class="small">${M.story(M.KEYS.bugs, bug()).join(' → ')}</p>` : `<p><b>What is this bug?</b> Click the choice that fits, in the picture or here.</p>`;
      h += '</div></div>';
      if (!end) h += chips('choose', null, pair(M.KEYS.bugs, sm.path), { stack: true }) + (sm.msg ? fb(...sm.msg) : '');
      else h += `<p>Now change the layout below. Can you still find the <b>gold path</b>?</p>${row(btn('data-another="1"', 'Find another bug', smReady()))}`;
      h += `<h3>Choose a layout</h3>${views(sm.view, null, sm.seen)}${about(sm.view)}`;
      if (!smReady()) h += `<p class="small muted">Goal: look at 5 layouts (${Math.min(5, count)} so far) and identify 2 bugs (${Math.min(2, sm.found)} so far).</p>`;
      else {
        h += `<h3>What changed when you changed the layout?</h3>${chips('what', sm.what, [['q', 'The questions'], ['a', 'The answer for each bug'], ['l', 'Only the way it was set out']], { stack: true, off: sm.what === 'l' })}`;
        if (sm.what === 'l') h += `<div class="done"><h3>Yes. It was the same key every time.</h3><p>The same questions sent each bug to the same name.</p></div>${row(btn('data-jobs="1"', 'Next: which layout suits the job?'))}`;
        else if (sm.what) h += fb('bad', sm.what === 'q' ? 'Check the words on one of the coloured pairs, then change the layout. Are they different?' : 'Follow the gold path in two layouts. Does it end at a different name?');
      }
      return h;
    },
    click(d) {
      if (sm.jobs) return jobs.click(d);
      if (d.choose) smChoose(d.choose);
      if (d.view) { sm.view = d.view; sm.msg = null; if (smEnd()) sm.seen[d.view] = true; }
      if (d.another) { sm.n++; sm.path = ''; sm.msg = null; }
      if (d.what) sm.what = d.what; if (d.jobs) sm.jobs = true;
    },
  };

  // ---- 2. Use a key --------------------------------------------------------------------------------------------------------------
  const K = M.KEYS.critters, critCards = M.cards(K), useV = V.viewer(AREA), us = {};
  const BACK = [
    ['tazzle', [['One eye, four legs and a tail', true], ['One eye, two legs and horns', false], ['Two eyes, four legs and stripes', false]]],
    ['quib', [['Three eyes and a tail', false], ['More than one eye, no legs and stripes', true], ['One eye, no legs and stripes', false]]],
  ].map(([id, o]) => [id, S.shuffle(o)]);
  const usReset = () => { Object.assign(us, { list: [...S.shuffle(Object.keys(M.SETS.critters.items)).slice(0, 4), 'stranger'], n: 0, path: '', slips: 0, clean: 0, view: us.view || 'table', what: null, back: -1, pick: null, done: false }); }; usReset();
  const usId = () => us.list[us.n], usEnd = () => M.isItem(M.at(K, us.path)), usRight = () => us.path === (usId() === 'stranger' ? M.STRANGER.ends : M.pathTo(K, usId()));
  const use = {
    draw(dt) { const back = us.back >= 0; useV.draw(dt, { view: us.view, cards: critCards, path: back || us.done ? undefined : us.path, next: true, pics: us.done, nums: S.on('nums') }); title(us.done ? 'The whole key' : back ? 'Read the key backwards' : `Critter ${us.n + 1} of ${us.list.length}`); },
    press(x, y) { const p = useV.hit(x, y); if (us.back < 0 && !us.done && p && !usEnd() && p.slice(0, -1) === us.path) us.path = p; },
    side() {
      const pickView = `<h3>Layout</h3>${views(us.view)}`;
      if (us.done) return `<h2>Use a key</h2>${S.finished('you can use a key forwards and backwards', `You identified ${us.clean} of 5 critters without a wrong turn. A key only works for the things that it was made for, so always check your answer against a picture or a description.`)}${row(btn('data-mode="mistake"', 'Next: spot the mistake'))}`;
      if (us.back >= 0) {
        const [id, o] = BACK[us.back], p = us.pick === null ? null : o[us.pick];
        return `<p class="small muted">Backwards ${us.back + 1} of 2</p><h2>What does the key tell you about ${M.nameOf(id)}?</h2><p>There is no picture this time. Find the name, then trace the path back to the start.</p>${chips('pick', us.pick, o.map((x, i) => [i, x[0]]), { stack: true, off: p && p[1] })}${p ? fb(p[1] ? 'good' : 'bad', p[1] ? `Yes. The key says: ${M.story(K, id).join(', ').toLowerCase()}. A key describes things as well as naming them.` : 'Trace the path from the name back to the start, and read each card on the way.') : ''}${p && p[1] ? `<div class="mini">${PX.img(id, 100, id)}<p>Here it is.</p></div>${row(btn('data-nextback="1"', us.back ? 'Finish' : 'Next one'))}` : ''}${pickView}`;
      }
      const id = usId(), end = usEnd() ? M.at(K, us.path) : null;
      let h = `<p class="small muted">Critter ${us.n + 1} of ${us.list.length}</p><h2>Use a key</h2>`;
      if (!end) return h + `<div class="mini">${PX.img(id, 130, 'Your mystery critter')}<p>Nobody on Earth has seen these before, so you’ll need the key. Which statement fits?</p></div>${chips('choose', null, pair(K, us.path), { stack: true })}${us.path ? row(btn('data-undo="1"', 'Go back one step', true)) : ''}${pickView}`;
      h += `<p>The key says <b>${M.nameOf(end)}</b>. Now check it.</p><div class="specs">${card(id, 'Your critter', 'Your critter')}${card(end, M.nameOf(end), `${M.nameOf(end)}, from the guidebook`)}</div>`;
      if (!usRight()) return h + fb('bad', 'They don’t match, so there was a wrong turn on the way. Go back until you find the statement that doesn’t fit your critter.') + row(btn('data-undo="1"', 'Go back one step'));
      if (id !== 'stranger') return h + fb('good', `They match. You found ${M.nameOf(end)}!`) + row(btn('data-nextcrit="1"', 'Next critter'));
      h += `<h3>You chose the right statement every time. What should you decide?</h3>${chips('what', us.what, [['snorf', 'It is a Snorf, because the key says so'], ['new', 'It isn’t in this key'], ['half', 'It is a Snorf that grew horns']], { stack: true, off: us.what === 'new' })}`;
      if (us.what === 'new') h += fb('good', 'Yes. This one has horns and spots, and Snorf has neither. <b>A key always gives you a name, even for something it doesn’t include.</b> That is why you check at the end.') + row(btn('data-toback="1"', 'Next: read it backwards'));
      else if (us.what) h += fb('bad', 'Look at both pictures. Check the horns, the skin and the tail. Are they the same kind of critter?');
      return h;
    },
    click(d) {
      if (d.view) us.view = d.view;
      if (d.choose && !usEnd()) us.path = d.choose;
      if (d.undo && us.path) { if (usEnd() && !usRight()) us.slips++; us.path = us.path.slice(0, -1); }
      if (d.nextcrit && usRight()) { if (!us.slips) us.clean++; us.n++; us.path = ''; us.slips = 0; }
      if (d.what) us.what = d.what;
      if (d.toback) { if (!us.slips) us.clean++; us.back = 0; us.pick = null; }
      if (d.pick !== undefined) us.pick = +d.pick;
      if (d.nextback) { if (us.back) { us.done = true; us.back = -1; } else { us.back = 1; us.pick = null; } }
      if (d.again) usReset();
    },
  };

  // ---- 3. Spot the mistake -----------------------------------------------------------------------------------------------------------
  const leftV = V.viewer([12, 104, 480, 510]), rightV = V.viewer([510, 104, 478, 510]), mk = { first: 0 };
  const mkLoad = i => Object.assign(mk, { i, tries: 0, pick: null, ok: false, done: false }); mkLoad(0);
  const copyOf = () => { const r = M.COPIES[mk.i]; return M.cards(M.KEYS[r.key]).map(c => (mk.ok || !r.edit[c.path] ? c : { ...c, ...r.edit[c.path] })); };
  const mkPick = p => { if (!p || mk.ok || mk.done) return; mk.pick = p; mk.tries++; if (M.COPIES[mk.i].bad.includes(p)) { mk.ok = true; if (mk.tries === 1) mk.first++; } };
  const mistake = {
    draw(dt) {
      const r = M.COPIES[mk.i], o = { pics: false, nums: true }; S.line([[500, 70], [500, 615]], 'rgba(255,255,255,.18)', 2);
      text('Original', 250, 78, 21, '#fff', 'center', 750); text(mk.ok ? 'Copy (fixed)' : 'Student’s copy', 750, 78, 21, mk.ok ? '#7be0a0' : '#fff', 'center', 750);
      leftV.draw(dt, { ...o, view: 'side', cards: M.cards(M.KEYS[r.key]) }); const mark = {}; if (mk.ok) r.bad.forEach(p => { mark[p] = 'good'; }); else if (mk.pick) mark[mk.pick] = 'bad';
      rightV.draw(dt, { ...o, view: r.to, cards: copyOf(), mark }); title('Spot the mistake');
    },
    press(x, y) { mkPick(rightV.hit(x, y)); },
    side() {
      if (mk.done) return `<h2>Spot the mistake</h2>${S.finished('you found every copying mistake', `You got ${mk.first} of ${M.COPIES.length} on your first try. When you make a key, test it: take each thing and follow it from the start.`)}${row(btn('data-mode="ask"', 'Next: good questions'))}`;
      const r = M.COPIES[mk.i]; let h = `<p class="small muted">Key ${mk.i + 1} of ${M.COPIES.length}</p><h2>Same key, or is it?</h2><p>A student copied the tree into ${{ table: 'a numbered table', nested: 'a nested list', boxes: 'boxes', circle: 'a circle' }[r.to]}. They made <b>one mistake</b>.</p><p>Click the part of the <b>copy</b> that is wrong, or choose its number.</p><div class="chips">${copyOf().map(c => `<button type="button" class="chip" data-card="${c.path}" aria-pressed="${mk.pick === c.path}" ${mk.ok ? 'disabled' : ''}>${c.step}${c.side}</button>`).join('')}</div>`;
      if (mk.ok) return h + fb('good', `You found it. ${r.why}`) + row(btn('data-nextcopy="1"', mk.i < M.COPIES.length - 1 ? 'Next key' : 'Finish'));
      if (mk.pick) h += fb('bad', `That part matches the original. ${mk.tries > 1 ? `<b>Clue:</b> ${r.clue}` : 'Keep looking.'}`);
      return h;
    },
    click(d) { if (d.card) mkPick(d.card); if (d.nextcopy && mk.ok) { if (mk.i < M.COPIES.length - 1) mkLoad(mk.i + 1); else mk.done = true; } if (d.again) { mk.first = 0; mkLoad(0); } },
  };

  // ---- 4. Good questions ------------------------------------------------------------------------------------------------------------------
  const herds = M.ASK.map(() => crowd());
  const ask = window.Poe.cases({ title: 'Good questions', word: 'Question', list: M.ASK.map((r, n) => ({ title: r.title, story: r.story, ask: r.ask, options: r.o.map(o => [o[0], o[3], o[2], o[1]]),
    draw(g, o) {
      const ids = Object.keys(M.SETS[r.set].items);
      if (!o.pick) { pale(20, 70, 960, 540); herds[n].draw(1 / 60, grid(ids, 40, 80, 920, 520, 215)); return; }
      const to = { y: [], n: [], '?': [] }; ids.forEach(i => to[M.goes(r.set, o.pick, i)].push(i)); const vague = to['?'].length;
      if (vague) { pale(20, 130, 200, 400); pale(780, 130, 200, 400); S.box(240, 90, 520, 480, 18, '#f7dcc0'); text('Yes?', 120, 100, 26, '#fff', 'center', 800); text('No?', 880, 100, 26, '#fff', 'center', 800); const pl = grid(ids, 250, 120, 500, 430); ids.forEach((i, k) => { pl[i][0] += 7 * Math.sin(o.clock * 3 + k * 1.7); }); herds[n].draw(1 / 60, pl); text('It depends who you ask!', 500, 592, 24, GOLD, 'center', 750); return; }
      const f = Math.max(0.24, Math.min(0.76, to.y.length / 8)), w = 940 * f; pale(20, 116, w, 440); pale(40 + w, 116, 940 - w, 440); text(`Yes: ${to.y.length}`, 20 + w / 2, 92, 26, '#fff', 'center', 800); text(`No: ${to.n.length}`, 40 + w + (940 - w) / 2, 92, 26, '#fff', 'center', 800);
      herds[n].draw(1 / 60, { ...grid(to.y, 28, 126, w - 16, 420, 200), ...grid(to.n, 48 + w, 126, 924 - w, 420, 200) }); text(`At worst, you still have ${Math.max(to.y.length, to.n.length)} to choose from.`, 500, 592, 24, GOLD, 'center', 750);
    } })),
    done: ['you know what makes a good question', '<b>1.</b> Everyone can check it, by looking, counting or measuring. <b>2.</b> The answer doesn’t change from day to day. <b>3.</b> It splits the group close to half.'], next: ['Next: build your own key', 'build'] });

  // ---- 5. Build your own ----------------------------------------------------------------------------------------------------------------------
  const BV = VIEWS.filter(v => v !== 'one'), buildV = V.viewer(AREA), pool = crowd();
  const bd = { phase: 'setup', set: M.SETS[q.get('set')] ? q.get('set') : 'critters', n: [4, 6, 8].includes(+q.get('n')) ? +q.get('n') : 6, view: BV.includes(q.get('view')) ? q.get('view') : 'tree' };
  const theSet = () => M.SETS[bd.set], ids = () => Object.keys(theSet().items).slice(0, bd.n);
  const clearOwn = () => { bd.own = { yes: '', no: '', ids: [] }; }, nextPile = () => { const p = M.piles(bd.key); if (!p.includes(bd.sel)) bd.sel = p.length ? p[0] : null; };
  function startBuild() { Object.assign(bd, { phase: 'build', key: M.begin(ids()), past: [], sel: '', msg: null, writing: false, test: null, tested: false, order: S.shuffle([...Object.keys(theSet().f), ...Object.keys(theSet().weak)]) }); clearOwn(); }
  function took(key, sizes) { bd.past.push(bd.key); const n = sizes[0] + sizes[1]; bd.key = key; bd.tested = false; bd.msg = ['good', n > 3 && Math.min(...sizes) === 1 ? `Split ${sizes[0]} and ${sizes[1]}. That works, but a more even split would mean fewer questions later.` : `Split ${sizes[0]} and ${sizes[1]}.`]; bd.writing = false; clearOwn(); nextPile(); }
  const testId = () => bd.test && bd.test.id, bCards = () => (M.isOpen(bd.key) ? [] : M.cards(bd.key));
  const build = {
    draw(dt) {
      if (bd.phase === 'setup') { pale(20, 70, 960, 540); pool.draw(dt, grid(ids(), 50, 84, 900, 480, 210), true); title(`${bd.n} ${theSet().name.toLowerCase()} to sort`); return; }
      const cards = bCards(), t = bd.test, open = !M.finished(bd.key);
      if (!cards.length) { S.box(150, 90, 700, 480, 18, '#e4eff2'); const c = S.ctx; c.setLineDash([9, 6]); c.strokeStyle = '#d9480f'; c.lineWidth = 5; c.beginPath(); c.roundRect(150, 90, 700, 480, 18); c.stroke(); c.setLineDash([]); pool.draw(dt, grid(ids(), 180, 104, 640, 440, 190)); title('One big pile. Find a way to split it.'); return; }
      buildV.draw(dt, { view: bd.view, cards, path: t ? t.path : undefined, next: !!t, pics: t ? S.on('pics') && t.over : S.on('pics'), nums: S.on('nums'), sel: open ? bd.sel : null }); title(t ? 'Testing your key' : open ? 'Your key so far' : 'Your finished key');
    },
    press(x, y) { if (bd.phase !== 'build' || M.isOpen(bd.key)) return; const p = buildV.hit(x, y); if (!p) return; if (bd.test) step(p); else if (M.piles(bd.key).includes(p)) { bd.sel = p; bd.msg = null; clearOwn(); } },
    side() {
      if (bd.phase === 'setup') return `<h2>Build your own key</h2><h3>1. What will you sort?</h3>${chips('set', bd.set, Object.keys(M.SETS).map(s => [s, M.SETS[s].name]))}<h3>2. How many?</h3>${chips('num', bd.n, [[4, '4 (easier)'], [6, '6'], [8, '8 (challenge)']])}<h3>3. Which layout will you build it in?</h3>${views(bd.view, BV)}${about(bd.view)}${row(btn('data-begin="1"', 'Start building'))}<p class="small muted">You can change the layout at any time. Your key stays the same.</p>`;
      const open = !M.finished(bd.key), tools = row(bd.past.length ? btn('data-undo="1"', 'Undo last split', true) : '', btn('data-setup="1"', 'Start a new key', true)), look = M.isOpen(bd.key) ? '' : `<h3>Layout</h3>${views(bd.view, BV)}`;
      if (bd.test) return testing();
      if (!open) return finished(tools, look);
      const s = theSet(), group = M.at(bd.key, bd.sel).open, left = M.piles(bd.key).length;
      let h = `<h2>${M.isOpen(bd.key) ? 'Make your first split' : 'Split the next pile'}</h2>${bd.msg ? fb(...bd.msg) : ''}<p>${left > 1 ? `${left} piles still need sorting. This is the one with the <b>orange edge</b>. Click another pile to swap.` : 'Choose a feature that <b>some</b> of these have and the others don’t.'}</p><div class="strip">${group.map(i => PX.img(i, 62, M.nameOf(i))).join('')}</div>`;
      if (!bd.writing) h += `<h3>Which feature will you use?</h3><div class="chips stack tight">${bd.order.map(f => `<button type="button" class="chip" data-feat="${f}">${s.f[f] ? s.f[f][0] : s.weak[f][0]}</button>`).join('')}</div>${row(btn('data-write="1"', 'Write my own instead', true))}`;
      else h += `<h3>Write your own pair</h3><label class="think">First choice<input id="ownYes" maxlength="40" placeholder="Has a round body" value="${esc(bd.own.yes)}"></label><label class="think">Second choice<input id="ownNo" maxlength="40" placeholder="Has a square body" value="${esc(bd.own.no)}"></label><p class="small">Click every ${s.one} that fits your <b>first</b> choice.</p><div class="chips">${group.map(i => `<button type="button" class="chip" data-own="${i}" aria-pressed="${bd.own.ids.includes(i)}">${PX.img(i, 40)} ${M.nameOf(i)}</button>`).join('')}</div>${row(btn('data-useown="1"', 'Split the pile'), btn('data-write="0"', 'Back to the list', true))}`;
      return h + look + tools;
    },
    input(el) { if (el.id === 'ownYes') bd.own.yes = el.value; if (el.id === 'ownNo') bd.own.no = el.value; },
    click(d) {
      if (d.set) bd.set = d.set; if (d.num) bd.n = +d.num; if (d.view) bd.view = d.view;
      if (d.begin) startBuild();
      if (d.setup) bd.phase = 'setup';
      if (d.feat && bd.sel !== null) { const r = M.tryFeature(bd.set, bd.key, bd.sel, d.feat); if (r.key) took(r.key, r.sizes); else bd.msg = ['bad', r.why]; }
      if (d.write) { bd.writing = d.write === '1'; bd.msg = null; }
      if (d.own) { const i = bd.own.ids.indexOf(d.own); if (i < 0) bd.own.ids.push(d.own); else bd.own.ids.splice(i, 1); }
      if (d.useown) {
        const o = bd.own, y = o.yes.trim(), n = o.no.trim(), size = M.at(bd.key, bd.sel).open.length;
        if (!y || !n) bd.msg = ['bad', 'Write both choices first.']; else if (y.toLowerCase() === n.toLowerCase()) bd.msg = ['bad', 'Your two choices say the same thing. They need to be different.'];
        else { const k = M.split(bd.key, bd.sel, y, n, o.ids); if (k) { took(k, [o.ids.length, size - o.ids.length]); bd.msg = ['good', `${bd.msg[1]} Could a partner check your words just by looking?`]; } else bd.msg = ['bad', o.ids.length ? 'You clicked all of them, so nothing gets split. Leave out the ones that fit your second choice.' : `Click the ones that fit “${esc(y)}”.`]; }
      }
      if (d.undo && bd.past.length) { bd.key = bd.past.pop(); bd.msg = null; bd.sel = null; clearOwn(); nextPile(); }
      if (d.test) { const list = ids().filter(i => i !== testId()); bd.test = { id: list[Math.floor(Math.random() * list.length)], path: '', over: false }; }
      if (d.choose) step(d.choose);
      if (d.back) { bd.test.path = bd.test.path.slice(0, -1); bd.test.over = false; }
      if (d.stop) bd.test = null;
      if (d.save) save();
    },
  };
  function step(p) { const t = bd.test; if (t.over || p.slice(0, -1) !== t.path) return; t.path = p; if (M.isItem(M.at(bd.key, p))) { t.over = true; if (M.at(bd.key, p) === t.id) bd.tested = true; } }
  function testing() {
    const t = bd.test, end = t.over ? M.at(bd.key, t.path) : null; let h = `<h2>Test your key</h2><div class="mini">${PX.img(t.id, 120, `Mystery ${theSet().one}`)}<p>${end ? `Your key says <b>${M.nameOf(end)}</b>.` : `Follow your key for this ${theSet().one}. Better still, ask a partner to do it <b>without your help</b>.`}</p></div>`;
    if (!end) h += chips('choose', null, pair(bd.key, t.path), { stack: true });
    else h += end === t.id ? fb('good', 'That is right, so this path works.') + row(btn('data-test="1"', 'Test another one'), btn('data-stop="1"', 'Finish testing', true)) : fb('bad', `It’s really ${M.nameOf(t.id)}. Was it a wrong turn, or is one of the statements hard to follow? You can go back, or stop and change your key.`);
    return h + (end !== t.id ? row(t.path ? btn('data-back="1"', 'Go back one step', true) : '', btn('data-stop="1"', 'Stop testing', true)) : '');
  }
  function finished(tools, look) {
    const s = M.score(bd.key), r = x => (Number.isInteger(x) ? x : x.toFixed(1)), top = s.mean - s.best < 0.01;
    const table = `<table class="t"><tr><th>Step</th><th>Statement</th><th>Go to</th></tr>${M.cards(bd.key).map(c => `<tr><td>${c.step}${c.side}</td><td>${esc(c.s)}</td><td>${c.go ? `Step ${c.go}` : `<b>${M.nameOf(c.item)}</b>`}</td></tr>`).join('')}</table>`;
    return `<div class="done"><h3>Well done: your key is finished.</h3><p>It takes <b>${r(s.mean)}</b> questions on average to find one ${theSet().one}. ${top ? `That is the best possible for ${bd.n}.` : `The best possible for ${bd.n} is ${r(s.best)}. More even splits would get you closer.`}</p></div>${bd.tested ? fb('good', 'Tested, and it works.') : '<p>Now find out if it works.</p>'}${row(btn('data-test="1"', bd.tested ? 'Test it again' : 'Test my key', bd.tested), btn('data-save="1"', 'Save as a picture', !bd.tested))}${bd.saveMsg ? `<p class="small muted">${bd.saveMsg}</p>` : ''}<h3>See it another way</h3>${views(bd.view, BV)}<details><summary>My key in words</summary>${table}</details>${tools}`;
  }
  function save() { try { const a = document.createElement('a'); a.href = document.getElementById('stage').toDataURL('image/png'); a.download = `my-key-${bd.set}.png`; document.body.append(a); a.click(); a.remove(); bd.saveMsg = 'Look in your downloads. If it isn’t there, take a screenshot instead.'; } catch (e) { bd.saveMsg = 'This browser won’t save the picture. Take a screenshot instead.'; } }

  // Worked example: four critters, three splits.
  const exV = V.viewer(AREA), exPool = crowd(), four = ['zib', 'plonk', 'snorf', 'wumple'], k0 = M.begin(four), k1 = M.split(k0, '', 'One eye', 'More than one eye', ['zib', 'plonk']), k2 = M.split(k1, 'a', 'Has horns', 'No horns', ['zib']), k3 = M.split(k2, 'b', 'Has legs', 'No legs', ['wumple']);
  const exFig = (k, sel) => () => exV.draw(1 / 60, { view: 'tree', cards: M.cards(k), pics: true, nums: false, sel });
  const example = [
    { t: 'Look before you ask', p: '<p>Here are four critters. Start by looking for <b>differences</b>: eyes, legs, horns, tails and patterns.</p><p>You want a feature that about <b>half</b> of them have.</p>', fig: () => { pale(20, 70, 960, 540); exPool.draw(1 / 60, grid(four, 60, 90, 880, 480, 230), true); }, ask: ['Which feature splits them 2 and 2?', ['One eye', 'Three eyes', 'Has a mouth'], 0, 'Zib and Plonk have one eye. Snorf and Wumple have more.'] },
    { t: 'Make the first split', p: '<p>Write two statements that are <b>opposites</b>: “One eye” and “More than one eye”.</p><p>Now there are two small piles with dashed edges. They still need sorting.</p>', fig: exFig(k1, 'a') },
    { t: 'Split each pile again', p: '<p>Look only at the pile that you are working on. What is different about Zib and Plonk?</p><p>Zib has horns and Plonk doesn’t, so that is the next split.</p>', fig: exFig(k2, 'b'), ask: ['What could split Snorf and Wumple?', ['Both have a tail', 'Wumple has legs and Snorf doesn’t', 'Wumple looks sad'], 1, 'You can see it, and it won’t change.'] },
    { t: 'Finished, so test it', p: '<p>Every critter is on its own, so the key is finished.</p><p>To test it, take one critter and follow it from the start. Do you end up at the right name?</p>', fig: exFig(k3) },
  ];

  // The switches only belong to the activities that use them.
  const bar = document.querySelector('.stagebar'), wrap = (m, layers) => ({ ...m, draw(dt) { bar.hidden = !layers; bar.classList.toggle('nopics', layers === 'nums'); m.draw(dt); } });
  document.addEventListener('DOMContentLoaded', () => S.render());
  S.start({ modes: { start: wrap(window.Lesson.tab(intro, ['Start: same key, seven ways', 'data-mode="same"'])), same: wrap(same, 'all'), use: wrap(use, 'nums'), mistake: wrap(mistake), ask: wrap(ask), build: wrap(window.Lesson.withHelp(build, example), 'all') } });
})();
