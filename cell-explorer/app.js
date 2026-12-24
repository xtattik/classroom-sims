// Cell Explorer: the page. Walkthrough, explore, build a cell, specialised cells, mystery cells and the quiz.
(function () {
  'use strict';
  const M = window.CellModel, S = window.Stage, D = window.CellDraw, SCENES = window.CellScenes, special = window.CellSpecial;
  const { chips, fb, btn, row } = window.Poe, { text, dot } = S, { GOLD, PALE } = D, P = M.PARTS, C = M.CELLS;
  const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
  const title = t => text(t, 500, 34, 26, GOLD, 'center', 800);
  const ext = '<span class="tagx">Extension</span>';
  const plural = p => ['mitochondria', 'chloroplast', 'ribosome', 'lysosome', 'pili'].includes(p);
  const theName = p => (P[p].name.startsWith('Golgi') || P[p].name.startsWith('Loop of DNA') || p === 'er' ? P[p].name.replace(/^(Loop|Endo)/, m => m.toLowerCase()) : P[p].name.toLowerCase());
  const The = p => `the ${theName(p)}`;

  // ---- Start here ------------------------------------------------------------------------------------------
  const show = (id, lit, o) => () => { D.cell(id, { lit, ...o }); if (lit) D.labels(id, { lit, skip: M.partsOf(id, false).filter(p => p !== lit && !(o && o.also || []).includes(p)) }); };
  const intro = [
    { t: 'Every living thing is made of cells', p: '<p>You are made of trillions of them. So are dogs, trees and mushrooms. Some living things, such as bacteria, are just <b>one</b> cell.</p><p>Most cells are too small to see without a microscope. About ten of your skin cells would fit across a full stop.</p>',
      fig: show('animal'), ask: ['What are all living things made of?', ['Bacteria', 'Cells', 'Organs'], 1, 'Some have one cell, and some have trillions.'] },
    { t: 'A cell is like a tiny factory', p: '<p>A factory has rooms and machines, and each one has its own job. A cell has parts too. The parts are called <b>organelles</b>.</p><p>The big purple ball is the <b>nucleus</b>. It is like the manager’s office, where all the plans are kept. The plans are the cell’s <b>DNA</b>.</p>',
      fig: show('animal', 'nucleus'), ask: ['What does the nucleus keep safe?', ['Food', 'Water', 'The instructions (DNA)'], 2, 'The rest of the cell follows those instructions.'] },
    { t: 'Every factory needs energy', p: '<p>The orange beans are <b>mitochondria</b> (say <i>my-toe-KON-dree-uh</i>). They release energy from your food, like a power station.</p><p>One is called a mitochondr<b>ion</b>. Two or more are mitochondr<b>ia</b>.</p>',
      fig: show('animal', 'mitochondria'), ask: ['A muscle cell works hard. How many mitochondria would you expect in it?', ['Lots', 'Only one', 'None'], 0, 'Hard work needs lots of energy.'] },
    { t: 'Plant cells have more', p: '<p>This is a plant cell. It has all the parts you have met so far, and some new ones.</p><p>The green ovals are <b>chloroplasts</b>. They use sunlight to make food.</p>',
      fig: show('plant', 'chloroplast'), ask: ['Why don’t you have chloroplasts?', ['You get food by eating', 'You are too small', 'You live indoors'], 0, 'Plants make their own food, so they need chloroplasts. You don’t.'] },
    { t: 'How to work out a part from its job', p: '<p>Here is a worked example. You will do this in the quiz.</p><p><b>Clue:</b> “A tree has no bones, but it stands up tall. Which part of its cells helps?”</p><ol><li><b>Find the job.</b> Something holds the tree up, so the job is <b>support</b>.</li><li><b>Think of a part like that.</b> A stiff outer layer would give support.</li><li><b>Check the picture.</b> There is a thick layer around the outside: the <b>cell wall</b>.</li></ol>',
      fig: show('plant', 'wall'), ask: ['Try one. “This cell needs somewhere to store its water.” Which part?', ['Vacuole', 'Nucleus', 'Cell wall'], 0, 'The job is storage, and the vacuole is the storeroom.'] },
    { t: 'You are ready', p: '<p>Start with <b>Explore</b>. Click each part to find out what it does, and press <b>See it working</b> to watch it.</p><p>Fungi and bacteria are extension. Try them after plants and animals.</p>', fig: show('plant', null, { also: M.partsOf('plant') }) },
  ];

  // ---- 1. Explore ----------------------------------------------------------------------------------------------
  const ex = { cell: C[q.get('cell')] ? q.get('cell') : 'animal', sel: null, work: false, t: 0, seen: { animal: {}, plant: {}, fungus: {}, bacterium: {} } };
  const pick = p => { if (!p) return; ex.sel = p; ex.work = false; ex.seen[ex.cell][p] = true; };
  const extraOn = () => S.on('extra');
  const explore = {
    draw(dt) {
      ex.t += dt;
      if (ex.sel && P[ex.sel].extra && !extraOn()) { ex.sel = null; ex.work = false; }
      if (ex.work) { SCENES[ex.sel](ex.t); return; }
      D.cell(ex.cell, { extra: extraOn(), lit: ex.sel }); if (S.on('labels')) D.labels(ex.cell, { extra: extraOn(), lit: ex.sel }); title(C[ex.cell].name);
    },
    side() {
      const c = C[ex.cell], parts = M.partsOf(ex.cell, extraOn()), seen = parts.filter(p => ex.seen[ex.cell][p]).length, p = ex.sel && P[ex.sel];
      let h = `<h2>Explore a cell</h2>${chips('cell', ex.cell, Object.keys(C).filter(k => !C[k].ext).map(k => [k, C[k].name]))}<p class="small" style="margin-bottom:0">${ext} Two more kinds:</p>${chips('cell', ex.cell, Object.keys(C).filter(k => C[k].ext).map(k => [k, C[k].name]))}<p class="small">${c.about}</p>`;
      if (p) {
        h += `<div class="fb info"><h3 style="margin-top:0">${p.name}</h3><p class="fact"><b>Job:</b> ${p.job}</p><p class="fact"><b>It’s like</b> ${p.like}.</p><p class="fact"><b>What it looks like:</b> ${p.look}</p>${c.notes[ex.sel] ? `<p class="fact"><b>In this cell:</b> ${c.notes[ex.sel]}</p>` : ''}<p class="fact"><b>If ${plural(ex.sel) ? 'they' : 'it'} stopped working:</b> ${p.stop}</p>${row(btn('data-work="1"', ex.work ? 'Back to the cell' : 'See it working', ex.work))}</div>`;
      } else h += '<p><b>Click a part in the picture</b>, or choose one here.</p>';
      h += `<h3>Parts you have looked at: ${seen} of ${parts.length}</h3><div class="chips">${parts.map(k => `<button type="button" class="chip${ex.seen[ex.cell][k] ? ' seen' : ''}" data-part="${k}" aria-pressed="${ex.sel === k}">${P[k].name}</button>`).join('')}</div>`;
      if (seen === parts.length) h += `<div class="done"><h3>You have met every part of the ${c.name.toLowerCase()}.</h3><p>${{ animal: 'Now look at the plant cell. Which parts are new?', plant: 'Three things make it different from the animal cell: a cell wall, chloroplasts and one large vacuole.', fungus: 'It has a wall like a plant, but it has no chloroplasts, so it can’t make its own food.', bacterium: 'The big difference is the missing nucleus.' }[ex.cell]}</p></div>`
        + row(ex.cell === 'animal' ? btn('data-cell="plant"', 'Look at the plant cell') : btn('data-mode="build"', 'Next: build a cell'));
      return h;
    },
    click(d) { if (d.cell) { ex.cell = d.cell; ex.sel = null; ex.work = false; } if (d.part) pick(d.part); if (d.work) { ex.work = !ex.work; ex.t = 0; } },
    press(x, y) { if (!ex.work) pick(D.hit(ex.cell, x, y, extraOn())); },
  };

  // ---- 2. Build a cell -------------------------------------------------------------------------------------------
  const bd = {};
  const bdLoad = i => Object.assign(bd, { i, placed: [], grow: {}, msg: null, wrong: 0, fly: null, ask: null });
  bdLoad(Math.max(0, M.BUILDS.findIndex(b => b.cell === q.get('cell')))); bd.done = {};
  const FLY = 1.5, build = {
    draw(dt) {
      const b = M.BUILDS[bd.i], full = M.builtAll(b, bd.placed);
      Object.keys(bd.grow).forEach(p => { bd.grow[p] = Math.min(1, bd.grow[p] + dt * 1.8); });
      if (!bd.placed.length) { text('An empty dish. Which thin layer goes around every cell?', 500, 320, 24, PALE); }
      D.cell(b.cell, { only: bd.placed.map(M.drawnAs), grow: bd.grow });
      if (S.on('labels')) D.labels(b.cell, { skip: M.partsOf(b.cell).filter(p => !bd.placed.map(M.drawnAs).includes(p)) });
      if (bd.fly) {
        // Flies in from the right, hits the edge of the cell and bounces away.
        const f = bd.fly; f.t += dt; const u = f.t / FLY; if (u >= 1) bd.fly = null;
        else { const k = u < 0.4 ? u / 0.4 : (u - 0.4) / 0.6, x = u < 0.4 ? 1040 - 260 * k * k : 780 + 250 * k, y = u < 0.4 ? 300 : 300 - 190 * Math.sin(k * 2.2) + 330 * k * k; D.on(c => { c.translate(x, y); c.rotate(u < 0.4 ? 0 : k * 4); c.translate(-x, -y); D.icon(M.drawnAs(f.p), x, y, f.p === 'big' ? 2.4 : 1.3); }); }
      }
      title(full ? `Finished: ${C[b.cell].name.toLowerCase()}` : b.ask);
    },
    side() {
      const b = M.BUILDS[bd.i], full = M.builtAll(b, bd.placed), tray = b.ext ? M.TRAY.ext : M.TRAY.core;
      let h = `<h2>Build a cell</h2>${chips('build', bd.i, M.BUILDS.map((x, i) => [i, `${C[x.cell].short}${x.ext ? ' (extension)' : ''}`]))}`;
      if (!full) {
        h += `<p>${b.ask}. Choose the parts it needs. If a part doesn’t belong, it will bounce out.</p><div class="chips">${tray.map(p => `<button type="button" class="chip" data-add="${p}" ${bd.placed.includes(p) ? 'disabled' : ''}>${M.trayName(p)}${bd.placed.includes(p) ? ' ✓' : ''}</button>`).join('')}</div><p class="small muted">${bd.placed.length} of ${b.need.length} parts in.</p>`;
        return h + (bd.msg ? fb(bd.msg[0], bd.msg[1]) : '');
      }
      h += fb('good', `<b>${C[b.cell].name} finished.</b> ${bd.wrong ? `${bd.wrong} ${bd.wrong === 1 ? 'part' : 'parts'} bounced out on the way.` : 'Nothing bounced out!'}`);
      if (b.cell === 'animal') h += row(btn('data-build="1"', 'Now build a plant cell'), btn('data-again="1"', 'Build it again', true));
      else if (b.cell === 'fungus') h += row(btn('data-build="3"', 'Now build a bacterium'), btn('data-again="1"', 'Build it again', true));
      else h += compare(b);
      return h;
    },
    click(d) {
      if (d.build !== undefined) return bdLoad(+d.build);
      if (d.again) return bdLoad(bd.i);
      if (d.cmp) bd.ask = d.cmp;
      if (!d.add) return;
      const r = M.tryPart(M.BUILDS[bd.i], bd.placed, d.add);
      if (r.ok) { bd.placed.push(d.add); bd.grow[M.drawnAs(d.add)] = 0; bd.msg = ['good', `<b>${M.trayName(d.add)}:</b> in. ${r.why}`]; }
      else { bd.msg = ['bad', r.why]; if (!r.early) bd.wrong++; bd.fly = { p: d.add, t: 0 }; }
    },
  };
  const tick = v => (v ? 'Yes' : 'No');
  function compare(b) {
    const ids = b.ext ? ['animal', 'plant', 'fungus', 'bacterium'] : ['animal', 'plant'], rows = ['membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'wall', 'chloroplast'];
    const table = `<table class="t"><tr><th>Part</th>${ids.map(i => `<th class="c">${C[i].short}</th>`).join('')}</tr>${rows.map(p => `<tr><td>${P[p].name}</td>${ids.map(i => `<td class="c">${tick(M.has(i, p))}</td>`).join('')}</tr>`).join('')}<tr><td>Large vacuole</td>${ids.map(i => `<td class="c">${tick(i === 'plant')}</td>`).join('')}</tr></table>`;
    const ask = b.ext ? ['Which two parts does <b>every</b> cell here have?', [['a', 'Nucleus and cell wall', 'The bacterium has no nucleus, and the animal cell has no wall.'], ['b', 'Cell membrane and cytoplasm'], ['c', 'Mitochondria and cytoplasm', 'You are half right. The bacterium was too small for mitochondria.']], 'b', 'Every living cell has a membrane to hold it together and cytoplasm for its reactions. It also needs DNA.']
      : ['Which parts did the plant cell need that the animal cell did not?', [['a', 'Nucleus, mitochondria and cytoplasm', 'You put those into both cells.'], ['b', 'Cell wall, chloroplasts and a large vacuole'], ['c', 'Cell membrane and cell wall', 'Half right. The animal cell needed one of those too.']], 'b', 'A plant can’t move to find food or lean on a skeleton. It makes its own food and holds itself up.'];
    let h = `<h3>${ask[0]}</h3>${chips('cmp', bd.ask, ask[1], { stack: true })}`;
    if (bd.ask === ask[2]) h += fb('good', `Yes. ${ask[3]}`) + table + S.finished(b.ext ? 'you can build four kinds of cell' : 'you can build both cells', b.ext ? 'No nucleus? It is a bacterium.' : 'Both kinds share most of their parts. The plant has three extras.') + row(btn('data-mode="special"', 'Next: special jobs'));
    else if (bd.ask) h += fb('bad', ask[1].find(x => x[0] === bd.ask)[2] + ' Try again.');
    return h;
  }

  // ---- 3. Specialised cells -----------------------------------------------------------------------------------------
  const IDS = Object.keys(M.SPECIAL), SPOT = i => [180 + (i % 3) * 320, 190 + Math.floor(i / 3) * 285];
  const sp = {};
  const spLoad = i => Object.assign(sp, { i, choice: null, right: !!M.JOBS[i].only, why: null, tries: 0, opts: S.shuffle(M.JOBS[i].why) });
  const spReset = () => { Object.assign(sp, { order: S.shuffle(IDS), done: false, first: 0 }); spLoad(0); };
  spReset();
  const chooseCell = id => { if (sp.right) return; sp.choice = id; sp.tries++; if (id === M.JOBS[sp.i].cell) { sp.right = true; if (sp.tries === 1) sp.first++; } };
  const spec = {
    draw() {
      const j = M.JOBS[sp.i], id = j.cell || j.only;
      if (sp.right && !sp.done) { special(id, 500, 330, id === 'palisade' ? 2.1 : 2.5, S.clock); title(j.only ? (id === 'muscle' ? 'Think of a muscle cell' : 'Think of a leaf cell') : M.SPECIAL[id].name); return; }
      title(sp.done ? 'Six cells, six jobs' : 'Which cell suits the job?');
      sp.order.forEach((k, i) => { const [x, y] = SPOT(i); S.box(x - 152, y - 130, 304, 268, 14, sp.choice === k && !sp.right ? 'rgba(232,163,61,.28)' : 'rgba(255,255,255,.055)'); special(k, x, y - 4, k === 'palisade' ? 0.95 : k === 'nerve' ? 0.84 : 0.92, S.clock); if (sp.done) text(M.SPECIAL[k].name, x, y + 120, 19, '#fff', 'center', 750); else { dot(x - 128, y - 106, 17, '#f2f8fc'); text('ABCDEF'[i], x - 128, y - 105, 19, '#10202e', 'center', 800); } });
    },
    side() {
      if (sp.done) return `<h2>Special jobs</h2>${S.finished('you matched the cells to their jobs', `You chose the right cell first time in ${sp.first} of 6. A cell’s <b>structure</b> (its shape and parts) suits its <b>function</b> (its job).`)}<p class="small">Nearly all of your cells have the same DNA. Different cells use different parts of it.</p>${row(btn('data-mode="mystery"', 'Next: mystery cells'))}`;
      const j = M.JOBS[sp.i]; let h = `<p class="small muted">Job ${sp.i + 1} of ${M.JOBS.length}</p><h2>${j.title}</h2><p>${j.ask}</p>`;
      if (!j.only) { h += `<p class="small muted">Click a cell, or choose its letter.</p>${chips('choose', sp.choice, sp.order.map((k, i) => [k, 'ABCDEF'[i]]), { off: sp.right })}`; if (sp.choice && !sp.right) h += fb('bad', `That is a ${M.SPECIAL[sp.choice].name.toLowerCase()}. ${j.hint}`); }
      if (sp.right) {
        const w = sp.why === null ? null : sp.opts[sp.why];
        if (!j.only) h += fb('good', `Yes, it’s a <b>${M.SPECIAL[j.cell].name.toLowerCase()}</b>.`) + '<h3>How does its structure help?</h3>';
        h += chips('why', sp.why, sp.opts.map((o, i) => [i, o[0]]), { stack: true, off: w && w[1] });
        if (w) h += w[1] ? fb('good', j.done || 'Yes. Its structure suits its job.') + row(btn('data-nextjob="1"', sp.i < M.JOBS.length - 1 ? 'Next job' : 'Finish')) : fb('bad', w[2]);
      }
      return h;
    },
    click(d) { if (d.choose) chooseCell(d.choose); if (d.why !== undefined) sp.why = +d.why; if (d.nextjob) { if (sp.i < M.JOBS.length - 1) spLoad(sp.i + 1); else sp.done = true; } if (d.again) spReset(); },
    press(x, y) { if (sp.done || sp.right) return; sp.order.forEach((k, i) => { const [a, b] = SPOT(i); if (Math.abs(x - a) < 152 && Math.abs(y - b) < 134) chooseCell(k); }); },
  };

  // ---- 4. Mystery cells -------------------------------------------------------------------------------------------------
  const my = {}, CORE = M.MYSTERY.filter(m => !m.ext).length;
  const myLoad = i => Object.assign(my, { i, kind: null, ev: null, tries: 0, evTries: 0, opts: S.shuffle(M.MYSTERY[i].ev), pause: false });
  const myReset = () => { Object.assign(my, { first: 0, done: false }); myLoad(0); };
  myReset();
  const mystery = {
    draw() {
      const m = M.MYSTERY[my.i], small = { bacterium: 0.8, plant: 0.8, animal: 0.92, fungus: 0.86 }[m.cell];
      D.on(c => { c.beginPath(); c.arc(500, 346, 282, 0, D.TAU); c.clip(); const g = c.createRadialGradient(500, 336, 60, 500, 336, 300); g.addColorStop(0, '#e9f0e6'); g.addColorStop(0.85, '#c3d0c8'); g.addColorStop(1, '#7d8b88'); c.fillStyle = g; c.fillRect(200, 40, 600, 600); c.translate(500, 346); c.scale(small, small); c.translate(-500, -330); D.cell(m.cell, m.look); });
      title(my.pause || my.done ? 'Mystery cells' : m.title);
    },
    side() {
      if (my.done || my.pause) return `<h2>Mystery cells</h2>${S.finished(my.done ? 'you can tell four kinds of cell apart' : 'you can tell plant and animal cells apart', `You got ${my.first} of ${my.done ? M.MYSTERY.length : CORE} right first time. ${my.done ? 'Ask three questions: Is there a nucleus? A wall? Chloroplasts?' : 'Look for the cell wall first. Don’t rely on green, because some plant cells have no chloroplasts.'}`)}${row(my.done ? '' : btn('data-more="1"', 'Extension: four kinds of cell'), btn('data-mode="quiz"', 'Next: quiz challenge', !my.done))}`;
      const m = M.MYSTERY[my.i], ok = my.kind === m.cell, e = my.ev === null ? null : my.opts[my.ev];
      let h = `<p class="small muted">Cell ${m.ext ? my.i - CORE + 1 : my.i + 1} of ${m.ext ? M.MYSTERY.length - CORE : CORE} ${m.ext ? ext : ''}</p><h2>${m.title}</h2><p>${m.from}</p><h3>What kind of cell is it?</h3>${chips('kind', my.kind, m.opts.map(k => [k, C[k].short]), { off: ok })}`;
      if (my.kind && !ok) h += fb('bad', `Not quite. ${m.wrong}`);
      if (ok) h += `<h3>What is your best evidence?</h3>${chips('ev', my.ev, my.opts.map((o, i) => [i, o[0]]), { stack: true, off: e && e[1] })}`;
      if (ok && e) h += e[1] ? fb('good', `Good evidence. ${m.done}`) + row(btn('data-nextcell="1"', my.i === CORE - 1 || my.i === M.MYSTERY.length - 1 ? 'Finish' : 'Next cell')) : fb('bad', e[2]);
      return h;
    },
    click(d) {
      const m = M.MYSTERY[my.i];
      if (d.kind) { my.kind = d.kind; my.tries++; }
      if (d.ev !== undefined) { my.ev = +d.ev; my.evTries++; if (my.opts[my.ev][1] && my.tries === 1 && my.evTries === 1) my.first++; }
      if (d.nextcell && my.kind === m.cell) { if (my.i === CORE - 1) my.pause = true; else if (my.i === M.MYSTERY.length - 1) my.done = true; else myLoad(my.i + 1); }
      if (d.more) myLoad(CORE);
      if (d.again) myReset();
    },
  };

  // ---- 5. Quiz ------------------------------------------------------------------------------------------------------------
  const memory = {};
  const best = { get(k) { try { return JSON.parse(localStorage.getItem(k)) || memory[k] || null; } catch (e) { return memory[k] || null; } }, set(k, v) { memory[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window: keep it for this visit only */ } },
    clear() { Object.keys(memory).forEach(k => delete memory[k]); try { Object.keys(localStorage).filter(k => k.startsWith('cell-explorer|')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* nothing stored */ } } };
  const askedCells = (q.get('cells') || 'plant,animal').split(',').filter(k => C[k]);
  const qz = { phase: 'menu', level: M.LEVELS[q.get('level')] ? +q.get('level') : 1, cells: askedCells.length ? askedCells : ['plant', 'animal'], extra: q.get('extra') === '1', clock: q.get('clock') !== '0', list: [], practice: false };
  const now = () => performance.now() / 1000, cur = () => qz.list[qz.n];
  const secsNow = () => (qz.shown ? qz.spent : now() - qz.from), total = () => qz.log.reduce((s, l) => s + l.points, 0);
  function begin(list, practice) { Object.assign(qz, { phase: 'play', list, practice, n: 0, log: [] }); ask(); }
  const ask = () => Object.assign(qz, { from: now(), spent: 0, tries: 0, marks: {}, shown: false, msg: null, clear: false });
  function answer(p) {
    if (qz.phase !== 'play' || qz.shown || !p || qz.marks[p]) return;
    const c = cur(); qz.tries++;
    if (p === c.part) return settle(qz.tries);
    qz.marks[p] = 'bad';
    if (qz.tries >= 2) return settle(0);
    qz.msg = `That is ${The(p)}. Its job: ${P[p].job.charAt(0).toLowerCase()}${P[p].job.slice(1)} One more try.`;
    if (c.level < 3) qz.msg = c.type === 'find' ? `That is ${The(p)}. One more try.` : 'Not that one. One more try.';
  }
  function settle(tries) {
    const c = cur(); qz.spent = now() - qz.from; qz.shown = true; qz.marks[c.part] = 'good';
    const pts = M.points(c.level, tries, qz.spent, qz.clock && !qz.practice); qz.log.push({ q: c, tries, secs: qz.spent, points: pts });
  }
  function next() {
    if (!qz.shown) return;
    if (qz.n < qz.list.length - 1) { qz.n++; return ask(); }
    qz.phase = 'end'; if (qz.practice) return;
    const k = M.scoreKey(qz), old = best.get(k), s = total(); qz.old = old ? old.score : null; qz.record = !old || s > old.score;
    if (qz.record) best.set(k, { score: s, right: qz.log.filter(l => l.tries === 1).length, secs: qz.log.reduce((a, l) => a + l.secs, 0) });
  }
  const bestText = o => { const b = best.get(M.scoreKey(o)); return b ? b.score : '–'; };
  const quiz = {
    draw() {
      if (qz.phase !== 'play') { const id = qz.phase === 'end' ? 'plant' : qz.cells[Math.floor(S.clock / 5) % qz.cells.length]; D.cell(id, { extra: qz.extra }); title(qz.phase === 'end' ? 'Quiz finished' : 'Quiz challenge'); return; }
      const c = cur(), find = c.type === 'find';
      D.cell(c.cell, { extra: qz.extra, lit: qz.shown || !find ? c.part : null });
      if (find) D.drawPins(c.cell, qz.extra, qz.marks); else if (qz.shown) D.labels(c.cell, { extra: qz.extra, lit: c.part, skip: M.partsOf(c.cell, qz.extra).filter(p => p !== c.part) });
      title(C[c.cell].name); text(`${qz.n + 1} / ${qz.list.length}`, 24, 34, 22, PALE, 'left', 700);
      if (qz.clock && !qz.practice) { const s = secsNow(), left = M.speedBonus(c.level, s) / 50; text(`${s.toFixed(1)} s`, 976, 34, 22, PALE, 'right', 700); S.box(796, 52, 180, 9, 4, 'rgba(255,255,255,.15)'); if (left > 0) S.box(796, 52, 180 * left, 9, 4, GOLD); }
    },
    side() {
      if (qz.phase === 'menu') return menu();
      if (qz.phase === 'end') return end();
      const c = cur(), last = qz.log[qz.log.length - 1];
      let h = `<p class="small muted">${qz.practice ? 'Practice: no clock and no score' : `Level ${qz.level}: ${M.LEVELS[qz.level].name} | Score: ${total()}`}</p>${c.level === 3 ? '<p style="margin-bottom:0">Which part does this job?</p>' : ''}<p class="bigq">${c.text}</p>`;
      if (c.type === 'find') h += `<p class="small muted">Click the part in the picture, or choose its number.</p><div class="chips">${D.pins(c.cell, qz.extra).map(l => `<button type="button" class="chip" data-ans="${l.p}" ${qz.shown || qz.marks[l.p] ? 'disabled' : ''}><span class="n">${l.n}</span></button>`).join('')}</div>`;
      else h += `<div class="chips stack">${c.choices.map((p, i) => `<button type="button" class="chip" data-ans="${p}" ${qz.shown || qz.marks[p] ? 'disabled' : ''}><span class="n">${i + 1}</span> ${P[p].name}</button>`).join('')}</div>`;
      if (qz.shown) {
        const lead = last.tries === 1 ? 'Correct.' : last.tries === 2 ? 'Correct on your second try.' : 'Not this time.', gain = qz.practice ? '' : ` <b>+${last.points}</b>${last.tries === 1 && qz.clock ? ` (100 + ${last.points - 100} for speed)` : ''}`;
        h += fb(last.tries ? 'good' : 'bad', `${lead}${gain}<br>It is <b>${The(c.part)}</b>. ${P[c.part].job}`) + row(btn('data-next="1"', qz.n < qz.list.length - 1 ? 'Next question' : 'See my result')) + `<p class="small muted">${qz.clock && !qz.practice ? 'The clock is stopped while you read. ' : ''}You can also press Enter.</p>`;
      } else if (qz.msg) h += fb('bad', qz.msg);
      return h;
    },
    click(d) {
      if (d.level) qz.level = +d.level;
      if (d.qcell) { const i = qz.cells.indexOf(d.qcell); if (i < 0) qz.cells.push(d.qcell); else if (qz.cells.length > 1) qz.cells.splice(i, 1); }
      if (d.extra) qz.extra = d.extra === 'y';
      if (d.clock) qz.clock = d.clock === 'y';
      if (d.clear) { if (qz.sure) best.clear(); qz.sure = !qz.sure; } else qz.sure = false;
      if (d.go) begin(M.makeQuiz(qz.level, qz.cells, qz.extra, Math.random), false);
      if (d.ans) answer(d.ans);
      if (d.next) next();
      if (d.missed) begin(S.shuffle(qz.log.filter(l => l.tries !== 1).map(l => l.q)), true);
      if (d.menu) qz.phase = 'menu';
      if (d.up) { qz.level++; qz.phase = 'menu'; }
    },
    press(x, y) { if (qz.phase !== 'play' || qz.shown || cur().type !== 'find') return; const c = cur(); answer(D.pinHit(c.cell, qz.extra, x, y) || D.hit(c.cell, x, y, qz.extra)); },
  };
  function menu() {
    const cells = ['plant', 'animal', 'fungus', 'bacterium'].map(k => `<button type="button" class="chip" data-qcell="${k}" aria-pressed="${qz.cells.includes(k)}">${C[k].short}${C[k].ext ? ' ' + ext : ''}</button>`).join('');
    return `<h2>Quiz challenge</h2><p style="margin:0">Ten questions. Can you beat your own best score?</p><div class="chips stack">${Object.keys(M.LEVELS).map(l => `<button type="button" class="chip" data-level="${l}" aria-pressed="${+l === qz.level}"><span><b>${l}. ${M.LEVELS[l].name}</b><br><span class="small">${M.LEVELS[l].about} Best: <b>${bestText({ ...qz, level: +l })}</b></span></span></button>`).join('')}</div>
      <h3>Cells</h3><div class="chips">${cells}</div>
      <h3>Parts</h3>${chips('extra', qz.extra ? 'y' : 'n', [['n', 'Main parts'], ['y', 'Add the extra parts']])}
      <h3>Clock</h3>${chips('clock', qz.clock ? 'y' : 'n', [['y', 'On: speed scores more'], ['n', 'Off: take your time']])}
      ${row(btn('data-go="1"', 'Start quiz'))}
      <p class="small muted">Right first time: 100 points${qz.clock ? ', plus up to 50 for speed' : ''}. Right on your second try: 50. Top score: ${M.maxScore(qz.clock)}. Each mix of settings has its own best score, saved in this browser only.</p>
      ${row(btn('data-clear="1"', qz.sure ? 'Press again to clear them all' : 'Clear best scores', true))}`;
  }
  function end() {
    const right = qz.log.filter(l => l.tries === 1).length, secs = qz.log.reduce((a, l) => a + l.secs, 0), missed = qz.log.filter(l => l.tries !== 1), s = total();
    const table = missed.length ? `<h3>Worth another look</h3><table class="t"><tr><th>Part</th><th>Job</th></tr>${[...new Set(missed.map(l => l.q.part))].map(p => `<tr><td>${P[p].name}</td><td>${P[p].job}</td></tr>`).join('')}</table>` : '';
    if (qz.practice) return `<h2>Practice finished</h2><p>You got ${right} of ${qz.log.length} right first time.</p>${table}${row(btn('data-go="1"', 'Play the quiz again'), btn('data-menu="1"', 'Change level', true))}`;
    const news = qz.old === null ? 'That is your first score here. Now try to beat it.' : qz.record ? `<b>New best score!</b> Your old best was ${qz.old}.` : s === qz.old ? 'You matched your best score.' : `Your best is ${qz.old}. You were ${qz.old - s} points away.`;
    const tip = right >= 9 && qz.level < 4 ? row(btn('data-up="1"', `Try level ${qz.level + 1}: ${M.LEVELS[qz.level + 1].name}`)) : '';
    return `<h2>Level ${qz.level}: ${M.LEVELS[qz.level].name}</h2><p class="score">${s} <span class="small muted">of ${M.maxScore(qz.clock)}</span></p>${fb(qz.record ? 'good' : 'info', news)}
      <p><b>Accuracy:</b> ${right} of ${qz.log.length} right first time${qz.clock ? `<br><b>Time:</b> ${secs.toFixed(1)} seconds` : ''}</p>${table}${missed.length ? row(btn('data-missed="1"', 'Practise the ones I missed')) : ''}${tip}${row(btn('data-go="1"', 'Play again', !!(tip || missed.length)), btn('data-menu="1"', 'Change level', true))}`;
  }
  document.addEventListener('keydown', e => {
    if (S.mode !== 'quiz' || qz.phase !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && qz.shown && !(e.target.closest && e.target.closest('button, a, input'))) { next(); S.render(); }
    const n = +e.key; if (n >= 1 && !qz.shown) { const c = cur(), p = c.type === 'name' ? c.choices[n - 1] : (D.pins(c.cell, qz.extra)[n - 1] || {}).p; if (p) { answer(p); S.render(); } }
  });

  // The Labels and Extra parts switches only belong to the activities that use them.
  const bar = document.querySelector('.stagebar'), wrapMode = (m, layers) => ({ ...m, draw(dt) { bar.hidden = !layers; bar.classList.toggle('noextra', m === build); m.draw(dt); } });
  // The switches are set up from the address just after this script runs, so draw the panel again then.
  document.addEventListener('DOMContentLoaded', () => S.render());
  S.start({ modes: { start: wrapMode(window.Lesson.tab(intro, ['Start exploring', 'data-mode="explore"'])), explore: wrapMode(explore, true), build: wrapMode(build, true), special: wrapMode(spec), mystery: wrapMode(mystery), quiz: wrapMode(quiz) } });
})();
