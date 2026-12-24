// Mitosis Lab: the page. Start here, watch, order the stages, name the stage, what if, why divide.
(function () {
  'use strict';
  const M = window.MitosisModel, D = window.MitosisDraw, G = window.Stage, L = window.MitosisLessons, P = window.Poe;
  const { chips, fb, btn, row } = P, S = M.STAGES, low = s => s[0].toLowerCase() + s.slice(1), cap = s => s[0].toUpperCase() + s.slice(1);

  // ---- 1. watch a cell divide ----------------------------------------------------------------
  const w = { u: 0, kind: 'animal', to: null, slow: false, seen: new Set([0]) };
  const END = [1, 2, 3, 4, 5, 6].map((v, i) => (i === 5 ? 6 : v - 0.03));
  const at = () => M.stageAt(w.u);
  const COUNT = [
    ['4 chromosomes', 'not copied yet'], ['4 chromosomes', 'each is 2 copies joined'], ['4 chromosomes', 'each is 2 copies joined'],
    ['8 chromosomes', '4 going to each end'], ['8 chromosomes', '4 in each nucleus'], ['4 in each new cell', 'the same as at the start'],
  ];
  function watchNumbers(i) {
    let [a, b] = COUNT[i]; if (i === 0 && w.u > 0.85) b = 'now copied: 2 of each'; if (i === 3 && w.u < 3.1) [a, b] = COUNT[2];
    G.box(384, 556, 232, 58, 12, 'rgba(8,18,30,.85)'); G.text(a, 500, 575, 21, '#fff', 'center', 800); G.text(b, 500, 599, 16, '#cfe3ef', 'center', 600);
  }
  const watchMode = {
    draw(dt) {
      if (w.to !== null) {
        const i = at(), before = i; w.u = Math.min(w.to, w.u + dt / S[i].secs * (w.slow ? 0.4 : 1));
        const now = at(); w.seen.add(now); if (w.u >= w.to) { w.to = null; G.render(); } else if (now !== before) G.render();
        const r = document.getElementById('scrub'); if (r) r.value = w.u;
      }
      const i = at(), numbers = G.on('numbers'), y = numbers ? 312 : 330, k = numbers ? 0.94 : 1;
      D.cell({ x: 500, y, scale: k, u: w.u, kind: w.kind, clock: G.clock });
      if (G.on('labels')) D.drawLabels(D.labels(w.u, w.kind, G.on('extra'), G.clock), 500, y, k);
      if (numbers) watchNumbers(i);
      if (G.on('names')) G.text(G.on('extra') && w.u > 1.75 && w.u < 2 ? 'Prometaphase (between prophase and metaphase)' : `${S[i].name}: ${S[i].hook}`, 500, 30, 28, '#ffd166', 'center', 800);
    },
    side() {
      const i = at(), s = S[i], names = G.on('names'), playing = w.to !== null, last = w.u >= 6;
      let h = `<h2>Watch a cell divide</h2>${chips('kind', w.kind, [['animal', 'Animal cell'], ['plant', 'Plant cell']])}
        <div class="stages">${S.map((q, k) => `<button type="button" class="chip" data-stage="${k}" aria-pressed="${k === i}" aria-label="${names ? q.name : 'Part ' + (k + 1)}"><span class="num">${k + 1}</span>${names ? ' ' + q.name : ''}</button>`).join('')}</div>
        <label class="scrub"><span class="small">Drag to move through time</span><input type="range" id="scrub" min="0" max="6" step="0.01" value="${w.u}" aria-label="Time through the division" aria-valuetext="${names ? s.name : 'Part ' + (i + 1)}"></label>`;
      h += row(playing ? btn('data-pause="1"', 'Pause') : btn('data-play="1"', last ? 'Start from the beginning' : `Play ${w.u > i + 0.9 ? 'the next stage' : 'this stage'}`), playing || last ? '' : btn('data-all="1"', 'Play it all', true), btn('data-slow="1"', w.slow ? 'Normal speed' : 'Slow motion', true));
      if (G.on('why')) h += `<h3>${names ? s.name + ': w' : 'W'}hat is happening?</h3><p>${s.what}${i === 5 ? ' ' + M.SPLIT[w.kind] : ''}</p><h3>Why does this help the cell?</h3><p>${s.why}</p>`;
      else h += fb('info', '<b>Your turn.</b> Say what is happening here, and why it helps the cell. Then switch on <b>Explanations</b> under the picture to check.');
      if (G.on('numbers')) h += '<p class="small"><b>How long?</b> For many human cells, one full cycle takes about a day. Mitosis is only about 1 hour of that. The rest is interphase.</p>';
      if (G.on('extra') && G.on('why') && names) h += fb('info', `<b>Extra detail.</b> ${s.extra}${w.kind === 'plant' && i > 0 && i < 4 ? ' Plant cells have no centrosomes, but they still make a spindle.' : ''}`);
      if (last && !playing) h += `<div class="done"><h3>One cell is now two.</h3><p>${w.kind === 'animal' ? 'Try the <b>plant cell</b> and look for the difference at the end. ' : ''}When you are ready, see if you can put the stages in order.</p></div>` + row(btn('data-mode="order"', 'Order the stages'));
      return h;
    },
    click(d) {
      if (d.kind) w.kind = d.kind;
      if (d.stage !== undefined) { w.u = +d.stage; w.to = END[+d.stage]; }
      if (d.play) { if (w.u >= 6) w.u = 0; const i = at(); if (w.u > i + 0.9 && i < 5) { w.u = i + 1; w.to = END[i + 1]; } else w.to = END[i]; }
      if (d.all) { if (w.u >= 6) w.u = 0; w.to = 6; }
      if (d.pause) w.to = null;
      if (d.slow) w.slow = !w.slow;
    },
    input(el) { if (el.id === 'scrub') { w.to = null; w.u = +el.value; } },
  };

  // ---- 2. order the stages -------------------------------------------------------------------
  const PIC = [0.7, 1.46, 2.7, 3.65, 4.72, 6], ABC = 'ABCDEF';
  const TELL = ['The cell grows and copies its DNA', 'The threads coil into short, thick chromosomes', 'The chromosomes line up across the middle', 'The copies are pulled to opposite ends', 'A new nucleus forms around each group', 'The cell splits into two'];
  const o = { level: 'pics' };
  function orderNew() { let c; do c = G.shuffle([0, 1, 2, 3, 4, 5]); while (M.rightSoFar(c) > 0); Object.assign(o, { cards: c, placed: [], fixed: 0, tries: 0, hint: '', done: false }); }
  orderNew();
  const slot = i => [92 + i * 163.2, 480], card = i => [170 + (i % 3) * 330, i < 3 ? 122 : 300];
  const thumb = (i, x, y, k) => D.cell({ x, y, scale: k, u: PIC[i], kind: 'animal', clock: 0 });
  const orderMode = {
    draw() {
      const pics = o.level === 'pics';
      for (let i = 0; i < 6; i++) {
        const [x, y] = card(i), used = o.placed.includes(o.cards[i]);
        if (!o.done) {
          G.box(x - 150, y - 84, 300, 168, 14, used ? '#14212f' : '#1b3044');
          if (!used) { if (pics) thumb(o.cards[i], x + 12, y, 0.34); else D.wrap(TELL[o.cards[i]], x + 12, y, 220, 20, '#fff'); G.dot(x - 128, y - 62, 15, '#ffd166'); G.text(ABC[i], x - 128, y - 61, 18, '#10202e', 'center', 800); }
        }
        const [sx, sy] = slot(i), p = o.placed[i], ok = i < o.fixed || o.done;
        G.box(sx - 78, sy - 68, 156, 172, 12, ok ? '#1f4a5e' : '#182a3b'); G.text(i + 1, sx, sy + 84, 22, ok ? '#5fd6a8' : '#ffd166', 'center', 800);
        if (p !== undefined) { if (pics || ok) thumb(p, sx, sy, 0.205); else D.wrap(TELL[p], sx, sy, 140, 16, '#fff'); if (ok) G.text(S[p].name, sx, sy + 58, 17, '#fff', 'center', 700); }
      }
      if (o.done) { G.text('One cell becomes two', 500, 60, 30, '#ffd166', 'center', 800); const t = (G.clock * 0.42) % 7.2; D.cell({ x: 500, y: 235, scale: 0.62, u: Math.min(6, t), kind: 'animal', clock: G.clock }); }
    },
    side() {
      const pics = o.level === 'pics';
      let h = `<h2>Order the stages</h2>${chips('level', o.level, [['pics', 'Pictures'], ['words', 'Sentences']])}`;
      if (o.done) return h + `<ol>${S.map((s, i) => `<li><b>${s.name}</b>: ${low(TELL[i])}.</li>`).join('')}</ol>` + G.finished('that is the right order', `${o.tries === 1 ? 'You got it on your first check.' : `It took ${o.tries} checks.`} ${pics ? 'Now try it with <b>sentences</b>, or go on to <b>Name the stage</b>.' : 'Next, try <b>Name the stage</b>.'}`) + row(pics ? btn('data-level="words"', 'Try the sentences') : '', btn('data-mode="name"', 'Name the stage'));
      h += `<p><b>Your job:</b> put the six ${pics ? 'pictures' : 'sentences'} in order, from one cell to two. Click ${pics ? 'a picture' : 'a card'}, or use the buttons.</p>`;
      h += `<h3>${o.placed.length < 6 ? (o.placed.length ? 'What comes next?' : 'What comes first?') : 'All six are placed'}</h3><div class="chips${pics ? '' : ' stack'}">${o.cards.map((c, i) => (o.placed.includes(c) ? '' : `<button type="button" class="chip" data-put="${c}" aria-label="${ABC[i]}: ${pics ? S[c].look : TELL[c]}"><b>${ABC[i]}</b>${pics ? '' : ' ' + TELL[c]}</button>`)).join('')}</div>`;
      if (o.hint) h += fb('bad', o.hint);
      return h + row(btn('data-check="1"', 'Check my order', false, o.placed.length < 6), btn('data-undo="1"', 'Take one back', true, o.placed.length <= o.fixed));
    },
    put(c) { if (!o.done && !o.placed.includes(c)) { o.placed.push(c); o.hint = ''; } },
    press(x, y) { if (!o.done) for (let i = 0; i < 6; i++) { const [a, b] = card(i); if (Math.abs(x - a) < 150 && Math.abs(y - b) < 84) orderMode.put(o.cards[i]); } },
    click(d) {
      if (d.level) { o.level = d.level; orderNew(); }
      if (d.again) orderNew();
      if (d.put !== undefined) orderMode.put(+d.put);
      if (d.undo && o.placed.length > o.fixed) o.placed.pop();
      if (d.check) {
        o.tries++; const n = M.rightSoFar(o.placed);
        if (n === 6) o.done = true;
        else { o.hint = `${n ? `The first ${n === 1 ? 'one is' : n + ' are'} right, so ${n === 1 ? 'it stays' : 'they stay'}. ` : ''}Look at number ${n + 1} again. You need the one where <b>${low(TELL[n])}</b>.`; o.placed = o.placed.slice(0, n); o.fixed = n; }
      }
    },
  };

  // ---- 3. name the stage ---------------------------------------------------------------------
  const CLUE = [
    ['The DNA is being copied. You can only see loose threads inside the nucleus.', 'The cell is doing its normal job and getting ready to divide.'],
    ['Short, thick chromosomes have appeared, and the nucleus is breaking down.', 'The long threads coil up so that they will be easy to move.'],
    ['Every chromosome is held by fibres from both ends, halfway across the cell.', 'The chromosomes wait in one line, ready to be shared fairly.'],
    ['The two copies of each chromosome are being pulled away from each other.', 'The fibres get shorter, and V-shaped chromosomes move to the ends.'],
    ['One cell has two nuclei, and the chromosomes are uncoiling.', 'A new nucleus is forming around each full set of DNA.'],
    ['The parent cell has gone. In its place are two smaller cells with the same DNA.', 'The splitting is finished.'],
  ];
  const n = { level: 'pics' }, rand = (a, b) => a + (b - a) * Math.random(), COLS = 6, ROWS = 5;
  function nameNew() {
    const list = G.shuffle([0, 1, 2, 3, 4, 5]);
    Object.assign(n, { i: 0, first: 0, slips: 0, pick: null, done: false, q: list.map(s => ({ s, u: rand(...M.CLEAR[s]), kind: Math.random() < 0.5 ? 'animal' : 'plant', clue: CLUE[s][Math.floor(Math.random() * 2)] })) });
    if (n.level === 'slide') { n.field = M.field(Math.random); n.q = G.shuffle([1, 2, 3, 4]).map(s => ({ s })); n.q.push({ s: 0, count: true }); }
  }
  nameNew();
  const spot = i => { const r = Math.floor(i / COLS); return [90 + (i % COLS) * 164 + [-10, 9, -3, 12, 2][r], 92 + r * 114]; };
  const ok = () => { const q = n.q[n.i]; return n.pick !== null && (q.count ? n.pick === 'long' : n.level === 'slide' ? n.field[n.pick].stage === q.s : n.pick === q.s); };
  const nameMode = {
    draw() {
      const q = n.q[n.i];
      if (n.level === 'slide') {
        G.box(0, 0, 1000, 640, 0, '#f7eef4');
        n.field.forEach((f, i) => { const [x, y] = spot(i); D.cell({ x, y, scale: 0.3, u: f.u, kind: 'plant', stain: true, tilt: f.tilt }); G.text(i + 1, x - 66, y - 40, 14, '#5b3a6e', 'center', 700); });
        if (n.pick !== null && !q.count) { const [x, y] = spot(n.pick), c = G.ctx; c.beginPath(); c.roundRect(x - 82, y - 57, 164, 114, 10); c.strokeStyle = ok() ? '#2b8a3e' : '#d9480f'; c.lineWidth = 6; c.stroke(); }
        return;
      }
      if (n.level === 'pics' || ok() || n.done) {
        D.cell({ x: 500, y: 325, scale: 1.05, u: q.u, kind: q.kind, clock: G.clock });
        if (ok()) G.text(S[q.s].name, 500, 34, 30, '#ffd166', 'center', 800); else G.text('Which stage is this?', 500, 34, 28, '#fff', 'center', 800);
      } else { G.box(120, 170, 760, 260, 20, '#1b3044'); D.wrap('“' + q.clue + '”', 500, 300, 660, 32, '#fff'); G.text('Which stage is this?', 500, 90, 28, '#ffd166', 'center', 800); }
    },
    side() {
      const q = n.q[n.i], slide = n.level === 'slide', right = ok();
      let h = `<h2>Name the stage</h2>${chips('level', n.level, [['pics', '1. Pictures'], ['clues', '2. Clues'], ['slide', '3. Microscope']])}`;
      if (n.done) {
        const nx = { pics: ['clues', 'Level 2: Clues'], clues: ['slide', 'Level 3: Microscope'] }[n.level];
        return h + G.finished('you finished this level', `You were right first time in <b>${n.first} of ${n.q.length}</b>. ${n.first === n.q.length ? 'A perfect score.' : 'Play again to beat your score.'}`) + (nx ? row(btn(`data-level="${nx[0]}"`, nx[1])) : row(btn('data-mode="whatif"', 'Next: What if?')));
      }
      h += `<p class="small muted">Question ${n.i + 1} of ${n.q.length} · right first time: ${n.first}</p>`;
      if (slide && !q.count) {
        h += `<p>This is a drawing of the tip of an onion root under a microscope. A purple stain shows the DNA. Real slides are messier, but the clues are the same.</p><h3>Click a cell in <b>${low(S[q.s].name)}</b>.</h3><p class="small">Hint: ${S[q.s].hook}.</p>`;
        h += `<details class="small" ${n.byNum ? 'open' : ''}><summary>Choose by number instead</summary><div class="field"><input id="cellNum" type="number" min="1" max="30" aria-label="Cell number, 1 to 30"> ${btn('data-cellgo="1"', 'Choose')}</div></details>`;
        if (n.pick !== null) { const s = n.field[n.pick].stage; h += right ? fb('good', `Yes, that is ${low(S[s].name)}: ${S[s].look}.`) : fb('bad', `That cell is in ${low(S[s].name)}: ${S[s].look}. You are looking for a cell where ${S[q.s].look}.`); }
      } else if (slide) {
        const c = M.MIX.inter; h += `<h3>Look at the whole slide. ${c} of the 30 cells are in interphase. What does that tell you?</h3>${chips('pick', n.pick, [['long', 'Interphase takes the longest'], ['dead', 'Most of the cells are dead'], ['quick', 'Interphase is very quick']], { stack: true, off: right })}`;
        if (right) h += fb('good', 'Yes. If you take a photo at a random moment, you catch most cells doing the thing that takes the longest. It is like a photo of your class at school: most people are sitting down, and only a few are walking through the door.');
        else if (n.pick !== null) h += fb('bad', 'Think of a photo of your class at a random moment. Do you catch people doing the quick things or the slow things?');
      } else {
        h += chips('pick', n.pick, S.map((s, i) => [i, s.name]), { off: right });
        if (right) h += fb('good', `Yes. ${cap(S[q.s].hook)}: ${S[q.s].look}.`);
        else if (n.pick !== null) h += fb('bad', `In ${low(S[n.pick].name)}, ${S[n.pick].look}. ${n.level === 'pics' ? 'Is that what you see?' : 'Does that fit the clue?'} Try again.`);
      }
      if (right) h += row(btn('data-nextq="1"', n.i < n.q.length - 1 ? 'Next' : 'Finish'));
      return h;
    },
    choose(v) { if (n.done || ok() || v === n.pick) return; n.pick = v; if (ok()) { if (!n.slips) n.first++; } else n.slips++; },
    press(x, y) { if (n.level !== 'slide' || n.q[n.i].count) return; for (let i = 0; i < COLS * ROWS; i++) { const [a, b] = spot(i); if (Math.abs(x - a) < 82 && Math.abs(y - b) < 57) nameMode.choose(i); } },
    click(d) {
      if (d.level) { n.level = d.level; n.byNum = false; nameNew(); }
      if (d.again) nameNew();
      if (d.pick !== undefined) nameMode.choose(n.q[n.i].count ? d.pick : +d.pick);
      if (d.cellgo) { const v = Math.round(+document.getElementById('cellNum').value); n.byNum = true; if (v >= 1 && v <= 30) nameMode.choose(v - 1); }
      if (d.nextq && ok()) { if (n.i < n.q.length - 1) { n.i++; n.pick = null; n.slips = 0; } else n.done = true; }
    },
  };

  // The Show buttons belong to the watch activity, so they only appear there.
  const bar = document.querySelector('.stagebar'), tidy = () => { bar.hidden = G.mode !== 'watch'; };
  G.start({ modes: {
    start: window.Lesson.tab(L.intro, ['Watch a cell divide', 'data-mode="watch"']),
    watch: watchMode, order: orderMode, name: nameMode,
    whatif: P.predict({ title: 'What if something goes wrong?', rounds: L.tests, done: ['you tested all five', 'Every step has a job. Skip one, and the new cells don’t get a full set of instructions.'], next: ['Next: Why divide?', 'why'] }),
    why: P.cases({ title: 'Why do cells divide?', list: L.cases, done: ['you explained all six', 'Cells divide for <b>growth</b>, <b>repair</b> and <b>replacement</b>, and each new cell gets the same DNA.'] }),
  } });
  document.addEventListener('click', tidy); tidy();
  document.addEventListener('DOMContentLoaded', G.render); // the Show buttons are ready by now
})();
