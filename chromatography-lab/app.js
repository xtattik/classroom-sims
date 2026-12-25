// Chromatography Lab. The page: walkthrough, set up a strip, the ink prac, why dyes separate, and measuring Rf.
(function () {
  'use strict';
  const M = window.ChromaModel, D = window.ChromaDraw, S = window.Stage, I = M.INKS, { chips, fb, btn, row } = window.Poe, url = new URLSearchParams(location.search);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const dye = (name, dyes, more) => Object.assign({ name, dyes, cap: M.DYES[Object.keys(dyes)[0]].col, group: 'dye' }, more);

  // Prints a page with the student's results. Only this section is printed.
  window.ChromaReport = (title, body, img) => {
    document.getElementById('report').innerHTML = `<h1>${title}</h1><p>Name: ______________________________    Class: ______________</p>${img ? `<img src="${img}" alt="My strip">` : ''}${body}`;
    document.body.classList.add('report'); const off = () => document.body.classList.remove('report'); window.addEventListener('afterprint', off, { once: true });
    const im = document.querySelector('#report img'), go = () => window.print(); if (im && !im.complete) im.onload = go; else setTimeout(go, 50);
  };
  // Runs one strip from start to finish.
  function runner() {
    const st = { run: null, q: 0, on: false, over: false, lane: 0, seed: 1 };
    return Object.assign(st, {
      set(spec) { Object.assign(st, { run: M.run(spec, ++st.seed), q: 0, on: false, over: false, lane: 0 }); },
      go() { st.q = 0; st.on = true; st.over = false; },
      tick(dt, done) { if (!st.on) return; st.q = Math.min(1, st.q + dt / (S.on('particles') ? 14 : 8)); if (st.q >= 1) { st.on = false; st.over = true; if (done) done(); S.render(); } },
      f() { return M.frontAt(st.q, st.run.front); },
      draw(o) { D.scene(st.run, st.f(), Object.assign({ finish: st.over, dry: st.over, lane: S.on('particles') ? st.lane : undefined }, o)); },
      press(x, y) { if (y < 60) return; const n = st.run.lanes.length, i = Math.round((x - 316) / 92 + (n - 1) / 2); if (i >= 0 && i < n) st.lane = i; },
    });
  }
  const laneTip = () => (S.on('particles') ? '<p class="small muted">Click on a spot in the picture to see its particles.</p>' : '');

  // ---- Start here ----------------------------------------------------------------------------------------------------------
  const demo = M.run({ lanes: [I.magpie] }, 4), race = M.run({ lanes: [dye('Two dyes', { pSky: 1.2, pRed: 1.2 })] }, 9), loop = t => Math.min(1, (t % 11) / 8);
  const intro = [
    { t: 'What happened to this note?', p: '<p>You leave a note on the kitchen bench, written in black pen. A drop of water lands on it. Soon there are rings of blue, yellow and red.</p><p>Where did the colours come from? They were <b>in the black ink all along</b>.</p>', fig: (g, t) => D.note('Mum, I fed the dog. He is lying to you.', { drop: Math.min(1, (t % 9) / 6) }), ask: ['What does this tell you about the black ink?', ['It is a mixture of colours', 'Water turned it into new colours', 'It is a pure substance'], 0, 'Black ink is often a mixture of coloured dyes. The water only pulled them apart.'] },
    { t: 'Some words you need', p: '<ul><li>A <b>mixture</b> is two or more substances that are mixed, but not joined.</li><li>A <b>dye</b> is a substance that gives colour. Ink is dye dissolved in a liquid.</li><li>To <b>dissolve</b> is to spread out through a liquid in particles too small to see.</li><li><b>Chromatography</b> separates dissolved substances, such as dyes, by how far a liquid carries them up paper.</li></ul>', fig: () => D.scene(demo, 0, {}), ask: ['When would you choose chromatography?', ['To get sand out of water', 'To find out which dyes are in an ink', 'To get salt out of sea water'], 1, 'Filter sand out of water, and evaporate or distil salt water. Chromatography is for dissolved substances like dyes.'] },
    { t: 'Watch a strip run', p: '<p>Start with a small spot of ink on a <b>pencil</b> line. Hang the paper so that only the bottom edge is in the liquid.</p><p>The liquid soaks up the paper, like water soaking up a paper towel. It carries the dyes with it.</p>', fig: (g, t) => { const q = loop(t); D.scene(demo, M.frontAt(q, 0.88), { finish: q >= 1 }); }, ask: ['How many dyes are in this ink?', ['1', '2', '3'], 2, 'Each dye makes its own spot: light blue, yellow and red.'] },
    { t: 'Why do they come apart?', p: '<p>Think of a running race where <b>everyone runs at the same speed</b>, but some runners keep stopping to chat. Whoever stops the most finishes last.</p><p>Dye particles are like that. They move with the liquid, stick to the paper for a moment, then move again. Watch the ones with a ring around them. They are stuck.</p>', fig: (g, t) => { const q = Math.min(1, (t % 15) / 12); D.scene(race, M.frontAt(q, 0.88), { tracks: true }); }, ask: ['Which dye sticks to the paper more?', ['The blue one', 'The red one'], 1, 'The red dye is stuck for more of the time, so it gets left behind.'] },
  ];

  // ---- 1. Set up a strip ------------------------------------------------------------------------------------------------------
  const STEPS = [['line', 'Draw the start line with', [['pencil', 'Pencil'], ['pen', 'Pen']]], ['size', 'Make each spot', [['small', 'Small and strong'], ['big', 'Big and wet']]], ['depth', 'Pour in the liquid until it is', [['below', 'Below the spots'], ['above', 'Above the spots']]], ['stop', 'Take the paper out when the liquid is', [['early', 'A quarter of the way up'], ['right', 'Nearly at the top'], ['late', 'All the way at the top']]]];
  const WHY = { line: 'Pencil doesn’t dissolve, so the line stays where you drew it.', size: 'A small spot makes neat spots that don’t run into each other.', depth: 'The liquid has to climb <b>past</b> the spots to carry the dye up.', stop: 'The dyes have had time to separate, and you can still mark where the liquid got to.' };
  const trio = [I.magpie, I.fox, I.swan], BROKEN = S.shuffle(['pen', 'deep', 'big', 'early', 'late']), SPEC = { pen: { line: 'pen' }, deep: { depth: 'above' }, big: { size: 'big' }, early: { stop: 'early' }, late: { stop: 'late' } };
  const FNAME = [['pen', 'The line was drawn in pen'], ['deep', 'The spots were under the liquid'], ['big', 'The spots were too big'], ['early', 'It was taken out too early'], ['late', 'It was left in for too long']];
  const U = { part: 0, set: {}, r: runner(), tried: new Set(), good: false, n: 0, pick: null, first: 0, tries: 0, done: false }; U.r.set({ lanes: trio });
  const broken = BROKEN.map((k, i) => M.run(Object.assign({ lanes: trio }, SPEC[k]), i + 20));
  const setup = {
    draw(dt) { if (U.part === 1) { const b = broken[U.n]; D.scene(b, b.front, { dry: BROKEN[U.n] !== 'deep', finish: true, title: U.done ? '' : `Ruined strip ${U.n + 1}`, noTracks: true, clock: false }); return; } U.r.tick(dt, () => { const f = M.faults(U.set); f.forEach(x => U.tried.add(x)); if (!f.length) U.good = true; }); U.r.draw({ dry: U.r.over && U.set.depth !== 'above' }); },
    press(x, y) { if (U.part === 0) U.r.press(x, y); },
    side() {
      const head = `<div class="parts">${chips('part', U.part, [[0, (U.good ? '✓ ' : '') + 'Set up your own'], [1, (U.done ? '✓ ' : '') + 'What went wrong?']])}</div>`;
      if (U.part === 1) {
        if (U.done) return head + '<h2>What went wrong?</h2>' + S.finished('you can spot a bad strip', `You found ${U.first} of 5 mistakes on your first try. Check for all five before you start your own strip in class.`) + row(btn('data-mode="prac"', 'Next: what’s in the ink?'));
        const k = BROKEN[U.n], ok = U.pick === k;
        return head + `<p class="small muted">Strip ${U.n + 1} of 5</p><h2>What went wrong?</h2><p>Another group used the same three pens, but this is what they got. What did they do?</p>${chips('wrong', U.pick, FNAME, { stack: true, off: ok })}${U.pick ? fb(ok ? 'good' : 'bad', ok ? M.FAULTS[k] : 'That would look different. Look at the line, the size of the spots, and how far the liquid climbed. Try again.') : ''}${ok ? row(btn('data-nextwrong="1"', U.n < 4 ? 'Next strip' : 'Finish')) : ''}`;
      }
      const ready = STEPS.every(s => U.set[s[0]]), f = U.r.over ? M.faults(U.set) : [];
      let h = head + `<h2>Set up a strip</h2><p>You have three black pens. Make four choices, then run your strip. If it goes wrong, change something and try again. It’s only paper.</p>${STEPS.map(([k, t, o]) => `<div class="choice"><b>${t}</b>${chips('s-' + k, U.set[k], o, { off: U.r.on })}</div>`).join('')}`;
      if (!U.r.over) return h + row(btn('data-run="1"', U.r.on ? 'Watch the paper…' : 'Run the strip', false, !ready || U.r.on)) + laneTip();
      h += f.length ? f.map(x => fb('bad', M.FAULTS[x])).join('') + row(btn('data-redo="1"', 'Fix it with new paper')) : `<div class="done"><h3>Well done: a clean strip.</h3><ul class="small">${STEPS.map(s => `<li>${WHY[s[0]]}</li>`).join('')}</ul></div>${row(btn('data-part="1"', 'Next: what went wrong?'), btn('data-redo="1"', 'Try a different set-up', true))}`;
      return h + `<p class="small muted">Mistakes you have seen so far: ${U.tried.size} of 5. Can you ruin a strip in every possible way?</p>`;
    },
    click(d) {
      STEPS.forEach(([k]) => { const v = d['s-' + k] || d['s' + k[0].toUpperCase() + k.slice(1)]; if (v && !U.r.on) { U.set[k] = v; U.r.set(Object.assign({ lanes: trio }, U.set)); } });
      if (d.part !== undefined && !U.r.on) U.part = +d.part; if (d.run && !U.r.on) { U.r.set(Object.assign({ lanes: trio }, U.set)); U.r.go(); } if (d.redo) U.r.set(Object.assign({ lanes: trio }, U.set));
      if (d.wrong) { U.pick = d.wrong; U.tries++; if (d.wrong === BROKEN[U.n] && U.tries === 1) U.first++; }
      if (d.nextwrong) { U.pick = null; U.tries = 0; if (U.n < 4) U.n++; else U.done = true; } if (d.again) { U.done = false; U.n = 0; U.first = 0; }
    },
  };

  // ---- 2. What's in the ink? ------------------------------------------------------------------------------------------------------
  const COUNT = [['0', 'It didn’t move'], ['1', '1 spot'], ['2', '2 spots'], ['3', '3 spots'], ['4', '4 spots']], KIND = [['clear', 'Clear, separate spots'], ['smear', 'A smear'], ['stay', 'It hardly moved']];
  const SETS = {
    black: { name: 'Black pens', lanes: ['magpie', 'fox', 'swan', 'currawong', 'marker'], intro: 'Five black pens, all different brands. They look the same on paper. Are they the same inside?', q: 'How many spots will each pen make?', opts: COUNT,
      learn: 'All five pens are black, but every one gave a different strip. Currawong uses a <b>single black dye</b>, so it isn’t a mixture of colours. The permanent marker didn’t move, because its dyes <b>don’t dissolve in water</b>. Real pens are like this too, so you may have to try a few brands in class.', sum: 'The black inks were not all the same. Magpie, Flying Fox and Black Swan were mixtures of three dyes, but Currawong was one dye. The permanent marker did not move because its dyes do not dissolve in water.' },
    colour: { name: 'Coloured pens', lanes: ['green', 'orange', 'purple', 'brown', 'blue'], intro: 'Now try coloured pens. Which of these colours do you think are made by mixing?', q: 'How many spots will each pen make?', opts: COUNT.slice(1),
      learn: 'Green, purple and brown were <b>mixtures</b>. Orange and blue were <b>one dye</b> each. You can’t tell by looking at the pen. Notice that the same dye, such as dark blue, stops at the same height every time.', sum: 'The green, purple and brown inks were mixtures, because they made more than one spot. The orange and blue inks were one dye each. The dark blue dye travelled the same distance in every ink.' },
    lolly: { name: 'Smarties', lanes: ['smRed', 'smYellow', 'smGreen', 'lolGreen', 'lolPurple'], intro: 'You wet a few Smarties and dab the colour onto the paper. Beside them are two lollies with artificial colours. Smarties sold in Australia use <b>natural colours</b>, from plants and other living things.', q: 'What will each one look like?', opts: KIND,
      learn: 'The artificial colours made clear spots. The natural ones <b>smeared or hardly moved</b>. Natural colours are often made of many slightly different substances, and some don’t dissolve well in water. If your Smarties prac looks messy, this may be why.', sum: 'The lollies with artificial colours separated into clear spots. The Smarties smeared or hardly moved, because natural colours are often made of many substances and some do not dissolve well in water.' },
  };
  const truth = (set, ink) => (set === 'lolly' ? (ink.id === 'smYellow' ? 'stay' : ink.natural ? 'smear' : 'clear') : M.stuck(ink, 'water') ? '0' : String(M.spots(ink, 'water').length));
  const seen = (ink, l) => (M.stuck(ink, l) ? 'stayed on the line' : M.looks(ink, l).join(', ') + (ink.natural ? ' (smeared)' : ''));
  const P = { key: url.get('set') === 'own' || SETS[url.get('set')] ? url.get('set') : 'black', data: {}, own: ['magpie', 'fox', 'green', 'marker'], liquid: 'water' };
  Object.keys(SETS).forEach(k => { const r = runner(); r.set({ lanes: SETS[k].lanes.map(z => I[z]) }); P.data[k] = { r, guess: {}, saw: {}, checked: false, ok: false, text: '', show: false }; });
  const ownRun = runner(), setOwn = () => ownRun.set({ lanes: P.own.map(z => I[z]), liquid: P.liquid }); setOwn();
  const cur = () => (P.key === 'own' ? ownRun : P.data[P.key].r), sel = (id, v, opts, off, blank) => `<select id="${id}" ${off ? 'disabled' : ''} aria-label="${blank || 'Choose'}">${blank ? `<option value="">${blank}</option>` : ''}${opts.map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const prac = {
    draw(dt) { cur().tick(dt); cur().draw(); },
    press(x, y) { cur().press(x, y); },
    side() {
      const head = `<div class="parts">${chips('set', P.key, [...Object.keys(SETS).map(k => [k, (P.data[k].ok ? '✓ ' : '') + SETS[k].name]), ['own', 'Choose your own']], { off: cur().on })}</div>`;
      if (P.key === 'own') return head + `<h2>Choose your own</h2><p>Pick any four and a liquid. Can you find a pen that needs alcohol?</p><div class="pick">${P.own.map((v, i) => `<label>Spot ${D.LETTER[i]} ${sel('own' + i, v, Object.keys(I).map(k => [k, I[k].name]), ownRun.on)}</label>`).join('')}<label>Liquid ${sel('ownL', P.liquid, Object.keys(M.LIQUIDS).map(k => [k, M.LIQUIDS[k].name]), ownRun.on)}</label></div>${row(btn('data-run="1"', ownRun.on ? 'Watch the paper…' : ownRun.over ? 'Run it again' : 'Run the strip', false, ownRun.on))}${ownRun.over ? `<table class="t"><tr><th>Spot</th><th>Colours, from the top down</th></tr>${P.own.map((v, i) => `<tr><td>${D.LETTER[i]}. ${I[v].name}</td><td>${seen(I[v], P.liquid)}</td></tr>`).join('')}</table>` : ''}${laneTip()}`;
      const s = SETS[P.key], p = P.data[P.key], r = p.r, L = s.lanes.map(k => I[k]);
      let h = head + `<h2>${s.name}</h2><p>${s.intro}</p>`;
      if (!r.over) return h + `<h3>1. Predict: ${s.q.toLowerCase()}</h3><div class="pick">${L.map((x, i) => `<label>${D.LETTER[i]}. ${x.name} ${sel('g' + i, p.guess[i], s.opts, r.on, 'I predict…')}</label>`).join('')}</div>${row(btn('data-run="1"', r.on ? 'Watch the paper…' : 'Run the strip', false, r.on || L.some((x, i) => !p.guess[i])))}${L.some((x, i) => !p.guess[i]) ? '<p class="small muted">Make a prediction for each one first. It doesn’t matter if it is wrong.</p>' : laneTip()}`;
      h += `<h3>2. Record what you see</h3><table class="t"><tr><th>Spot</th><th>Predicted</th><th>Result</th>${p.ok ? '<th>Colours, from the top down</th>' : ''}</tr>${L.map((x, i) => { const lab = v => (s.opts.find(o => o[0] === v) || ['', ''])[1], good = p.saw[i] === truth(P.key, x); return `<tr><td>${D.LETTER[i]}. ${x.name}</td><td>${lab(p.guess[i])}</td><td>${p.ok ? lab(p.saw[i]) : sel('r' + i, p.saw[i], s.opts, false, 'I see…') + (p.checked && p.saw[i] ? (good ? ' ✓' : ' ✗') : '')}</td>${p.ok ? `<td>${seen(x, 'water')}</td>` : ''}</tr>`; }).join('')}</table>`;
      if (!p.ok) return h + row(btn('data-check="1"', 'Check my results', false, L.some((x, i) => !p.saw[i])), btn('data-rerun="1"', 'Watch it again', true)) + (p.checked ? fb('bad', 'Look again at the ones marked ✗. Count each colour that is at its own height.') : '') + laneTip();
      h += fb('good', s.learn) + `<h3>3. Write a conclusion</h3><label class="think">What did you find out? Use your results.<textarea id="concl" rows="4" placeholder="The inks that were mixtures were… I know because…">${esc(p.text)}</textarea></label>`;
      h += row(btn('data-print="1"', 'Print my results'), btn('data-model="1"', p.show ? 'Hide the example' : 'Compare with an example', true, !p.show && p.text.trim().length < 15)) + (p.show ? fb('info', `<b>One good answer:</b> ${s.sum}`) : p.text.trim().length < 15 ? '<p class="small muted">Write your own first. Then you can compare it with an example.</p>' : '');
      const all = Object.keys(SETS), nx = all.find(k => !P.data[k].ok);
      if (!nx) h += '<div class="done"><h3>Well done: you have tested every set.</h3><p>One colour can be several dyes, and two inks that look the same can be different inside.</p></div>';
      return h + row(nx ? btn(`data-set="${nx}"`, `Next: ${SETS[nx].name}`) : btn('data-mode="why"', 'Next: why do they spread out?'), btn('data-fresh="1"', 'Do this set again', true));
    },
    input(el) {
      const p = P.data[P.key], m = el.id.match(/^(own|g|r)(\d)$/);
      if (el.id === 'concl') { const was = p.text.trim().length < 15; p.text = el.value; if (was !== (p.text.trim().length < 15)) { const at = el.selectionStart; S.render(); const n = document.getElementById('concl'); n.focus(); n.setSelectionRange(at, at); } return; }
      if (el.id === 'ownL') { P.liquid = el.value; setOwn(); }
      if (m) { const i = +m[2]; if (m[1] === 'own') { P.own[i] = el.value; setOwn(); } else { p[m[1] === 'g' ? 'guess' : 'saw'][i] = el.value; p.checked = false; } }
      const id = el.id; S.render(); const n = document.getElementById(id); if (n) n.focus({ preventScroll: true });
    },
    click(d) {
      const p = P.data[P.key]; if (d.set && !cur().on) P.key = d.set; if ((d.run || d.rerun) && !cur().on) cur().go();
      if (d.check) { p.checked = true; p.ok = SETS[P.key].lanes.every((k, i) => p.saw[i] === truth(P.key, I[k])); } if (d.model) p.show = !p.show;
      if (d.fresh) { Object.assign(p, { guess: {}, saw: {}, checked: false, ok: false, text: '', show: false }); p.r.set({ lanes: SETS[P.key].lanes.map(z => I[z]) }); }
      if (d.print) { const s = SETS[P.key], lab = v => s.opts.find(o => o[0] === v)[1]; window.ChromaReport(`Chromatography: ${s.name}`, `<table><tr><th>Spot</th><th>I predicted</th><th>Result</th><th>Colours, from the top down</th></tr>${s.lanes.map((k, i) => `<tr><td>${D.LETTER[i]}. ${I[k].name}</td><td>${lab(p.guess[i])}</td><td>${lab(p.saw[i])}</td><td>${seen(I[k], 'water')}</td></tr>`).join('')}</table><h2>My conclusion</h2><p>${esc(p.text)}</p>`, D.snap()); }
    },
  };

  // ---- 3. Why do they spread out? ------------------------------------------------------------------------------------------------------
  const six = ['fgreen', 'bblue', 'tart', 'sunset', 'allura'], facts = M.run({ lanes: six.map(k => dye(`${M.DYES[k].look[0].toUpperCase()}${M.DYES[k].look.slice(1)} (${M.DYES[k].code})`, { [k]: 1.3 })) }, 6);
  const IDEAS = [['Paler dyes travel further', false, 'Yellow is the palest, but blue and green went further.', 'Find the palest dye. Did it finish first?'], ['Lighter particles travel further', false, 'The lightest particles (orange, 452) came fourth. The two heaviest, green and blue, went furthest!', 'Use the masses in the table. Which dye has the lightest particles? Did it finish first?'], ['Bluer dyes always travel further', false, 'Green went just as far as blue here. In activity 2, a dark blue dye hardly moved at all.', 'Did blue finish first? Think about the dark blue dye in activity 2 as well.']];
  const TARGETS = [{ t: 'One dye', p: 'Spot A is a real yellow dye. Make spot B, your model dye, finish at the same height.', d: ['tart'] }, { t: 'Two dyes', p: 'Now copy an ink with two dyes. One needs to stick more than the other.', d: ['allura', 'bblue'] }, { t: 'Permanent marker', p: 'This ink has a light blue dye, and a purple dye that doesn’t dissolve in water. What does the purple one do all the time?', d: ['mPurple', 'pSky'] }];
  const Y = { part: url.get('part') === '2' ? 1 : 0, r: runner(), ideas: [null, null, null], ran: false, i: 0, stick: [50, 50], m: runner(), hit: false, end: false, why: null }; Y.r.run = facts;
  const near = () => TARGETS[Y.i].d.every((k, j) => Math.abs((1 - Y.stick[j] / 100) - M.DYES[k].rf[0]) <= 0.055);
  const setModel = () => { const d = TARGETS[Y.i].d, amt = {}, rf = {}; d.forEach((k, j) => { amt[k] = 1.2; rf[k] = 1 - Y.stick[j] / 100; }); Y.m.set({ lanes: [dye('Real ink', amt), dye('Your model', amt, { rf })] }); Y.m.lane = 1; Y.hit = false; }; setModel();
  const NAMEOF = { tart: 'Yellow dye', allura: 'Red dye', bblue: 'Blue dye', mPurple: 'Purple dye', pSky: 'Light blue dye' };
  const why = {
    draw(dt) { if (Y.part === 0) { Y.r.tick(dt, () => { Y.ran = true; }); Y.r.draw(); } else { Y.m.tick(dt, () => { Y.hit = near(); }); Y.m.draw({ tracks: true, lane: Y.m.lane }); } },
    press(x, y) { (Y.part ? Y.m : Y.r).press(x, y); },
    side() {
      const head = `<div class="parts">${chips('part', Y.part, [[0, (Y.ideas.every(v => v === 'n') ? '✓ ' : '') + 'Test the ideas'], [1, (Y.end ? '✓ ' : '') + 'Build a model dye']], { off: Y.r.on || Y.m.on })}</div>`;
      if (Y.part === 0) {
        let h = head + `<h2>What makes a dye go further?</h2><p>Here are three ideas from students. Run five real food colours and use the results to check each one.</p><table class="t"><tr><th>Dye</th><th>Mass of one particle*</th></tr>${six.map((k, i) => `<tr><td>${D.LETTER[i]}. ${M.DYES[k].look} (${M.DYES[k].code})</td><td>${M.DYES[k].mass}</td></tr>`).join('')}</table><p class="small muted">*Compared with a hydrogen atom, which is 1. The number in brackets is the colour’s code on a food label.</p>`;
        if (!Y.ran) return h + row(btn('data-run="1"', Y.r.on ? 'Watch the paper…' : 'Run the strip', false, Y.r.on));
        h += IDEAS.map(([t, , no, tip], i) => `<div class="choice"><b>${i + 1}. ${t}</b>${chips('idea' + i, Y.ideas[i], [['y', 'The results fit this'], ['n', 'The results don’t fit this']], { off: Y.ideas[i] === 'n' })}${Y.ideas[i] ? fb(Y.ideas[i] === 'n' ? 'good' : 'bad', Y.ideas[i] === 'n' ? no : tip) : ''}</div>`).join('');
        if (Y.ideas.every(v => v === 'n')) h += fb('info', 'None of those ideas work. So what <b>does</b> decide it? Build your own dye and find out.') + row(btn('data-part="1"', 'Next: build a model dye'));
        return h;
      }
      const T = TARGETS[Y.i];
      if (Y.end) {
        const O = [['small', 'is smaller'], ['stick', 'sticks to the paper for less of the time'], ['fast', 'moves faster than the liquid']];
        return head + `<h2>So, why do they spread out?</h2><h3>A dye travels further up the paper when it…</h3>${chips('because', Y.why, O, { stack: true, off: Y.why === 'stick' })}${Y.why ? fb(Y.why === 'stick' ? 'good' : 'bad', Y.why === 'stick' ? 'Every dye moves at the speed of the liquid. The only thing that you changed was how much it stuck.' : Y.why === 'small' ? 'You tested that with real dyes. The two heaviest went the furthest.' : 'Nothing got ahead of the liquid. Watch the particles again.') : ''}${Y.why === 'stick' ? S.finished('you built a working model', '<b>Sticks more, travels less.</b> How much a dye sticks depends on the dye, the paper and the liquid. A dye that dissolves well in the liquid spends less time stuck.') + row(btn('data-mode="predict"', 'Next: predict and test')) : ''}`;
      }
      let h = head + `<p class="small muted">Model ${Y.i + 1} of ${TARGETS.length}</p><h2>${T.t}</h2><p>${T.p}</p>${T.d.map((k, j) => `<div class="choice"><b>${NAMEOF[k]}: stuck to the paper <span id="v${j}">${Y.stick[j]}</span>% of the time</b><input type="range" id="stick${j}" min="0" max="100" step="5" value="${Y.stick[j]}" ${Y.m.on ? 'disabled' : ''} aria-label="${NAMEOF[k]}: share of time stuck to the paper"></div>`).join('')}${row(btn('data-run="1"', Y.m.on ? 'Watch the particles…' : 'Run the model', false, Y.m.on))}`;
      if (Y.m.over) h += Y.hit ? fb('good', Y.i === 2 ? 'It matches. A dye that is stuck <b>all</b> of the time never leaves the line.' : 'It matches the real ink.') + row(btn('data-nextmodel="1"', Y.i < 2 ? 'Next model' : 'What did you find out?')) : fb('bad', T.d.map((k, j) => { const x = (1 - Y.stick[j] / 100) - M.DYES[k].rf[0]; return Math.abs(x) <= 0.055 ? `Your ${NAMEOF[k].toLowerCase()} matches.` : `Your ${NAMEOF[k].toLowerCase()} went <b>${x > 0 ? 'too far' : 'not far enough'}</b>.`; }).join(' ') + ' Should it stick more, or less?');
      return h + '<p class="small muted">The panel shows some of the particles from one spot. Click on A or B in the picture to swap.</p>';
    },
    input(el) { const m = el.id.match(/^stick(\d)$/); if (m) { Y.stick[+m[1]] = +el.value; document.getElementById('v' + m[1]).textContent = el.value; setModel(); } },
    click(d) {
      const r = Y.part ? Y.m : Y.r; if (d.part !== undefined && !r.on) Y.part = +d.part; if (d.run && !r.on) r.go(); [0, 1, 2].forEach(i => { if (d['idea' + i]) Y.ideas[i] = d['idea' + i]; });
      if (d.nextmodel) { if (Y.i < 2) { Y.i++; Y.stick = [50, 50]; setModel(); } else Y.end = true; } if (d.because) Y.why = d.because; if (d.again) { Y.i = 0; Y.end = false; Y.why = null; Y.stick = [50, 50]; setModel(); }
    },
  };

  // ---- 6. Measure it ----------------------------------------------------------------------------------------------------------------------
  const pickOne = a => a[Math.floor(Math.random() * a.length)], known = ['bblue', 'tart', 'sunset', 'allura', 'eryth'], G = { i: 0, val: ['', '', ''], msg: null, ok: false, id: null, done: false, guide: 0 };
  function questions() {
    const front = () => pickOne([70, 75, 80, 85, 90]), a = pickOne(['bblue', 'tart']), b = 'sunset', u = pickOne(['tart', 'sunset', 'allura', 'eryth']);
    const q = (t, p, k, f, more) => Object.assign({ t, p, k, front: f, run: M.run({ lanes: [dye(more && more.id ? 'Unknown dye' : `${M.DYES[k].look} dye`, { [k]: 1.6 })], front: f / 100 }, Math.floor(Math.random() * 1e6)) }, more);
    return [q('Your first Rf', 'Measure from the <b>start line</b> to the <b>middle</b> of the spot.', a, front()), q('A short run', 'This orange dye was taken out early.', b, 50), q('A long run', 'This is the same orange dye as last time, but the paper was left in for longer. Will its Rf change?', b, 95, { same: true }), q('Name the dye', 'You don’t know what this one is. Find its Rf, then look for it in the table.', u, front(), { id: true })];
  }
  let Q = questions(); const rf = v => (Math.round(v * 100) / 100).toFixed(2);
  const measure = {
    draw() { const x = Q[Math.min(G.i, 3)]; D.scene(x.run, x.front / 100, { dry: true, finish: true, ruler: true, guide: G.guide, noTracks: true, clock: false }); },
    move(x, y) { G.guide = y; }, press(x, y) { G.guide = y; },
    side() {
      if (G.done) return '<h2>Measure it</h2>' + S.finished('you can calculate and use Rf', 'The same dye on the same paper in the same liquid always has about the same Rf. That is how scientists check a dye against a table.') + row(btn('data-mode="case"', 'Try the forensic cases'));
      const x = Q[G.i], F = [['Liquid travelled', 'mm'], ['Spot travelled', 'mm'], ['Rf', '']];
      let h = `<p class="small muted">Go further: question ${G.i + 1} of ${Q.length}</p><h2>${x.t}</h2><p>${x.p}</p>${fb('info', '<b>Rf = distance the spot travelled ÷ distance the liquid travelled</b><br>The dashed line shows how far the liquid got. Move your pointer over the paper to line up the ruler.')}${F.map(([t, u], j) => `<div class="field"><label for="m${j}">${t}</label><input id="m${j}" inputmode="decimal" value="${esc(G.val[j])}" ${G.ok ? 'disabled' : ''} class="${G.msg && G.msg[j] ? 'no' : G.msg ? 'ok' : ''}"> ${u}</div>`).join('')}`;
      if (!G.ok) return h + row(btn('data-check="1"', 'Check', false, false)) + (G.msg ? fb('bad', G.msg.filter(Boolean).join('<br>')) : '');
      h += fb('good', `${G.val[1]} ÷ ${G.val[0]} = <b>${rf(+G.val[1] / +G.val[0])}</b>. ${x.same ? 'That is almost the same as before. The spot went further, but so did the liquid, so the <b>ratio</b> stays the same.' : 'Rf has no unit, because the millimetres cancel out. It is always between 0 and 1.'}`);
      if (x.id) { const right = G.id === x.k; h += `<table class="t"><tr><th>Food colour</th><th>Rf (slightly salty water)</th></tr>${known.map(k => `<tr><td>${M.DYES[k].name} (${M.DYES[k].code})</td><td>${M.DYES[k].rf[0].toFixed(2)}</td></tr>`).join('')}</table><h3>Which dye is it?</h3>${chips('id', G.id, known.map(k => [k, M.DYES[k].name]), { off: right })}${G.id ? fb(right ? 'good' : 'bad', right ? 'Yes. It is the closest Rf in the table, and the colour fits too.' : 'Which Rf in the table is closest to yours?') : ''}`; if (!right) return h; }
      return h + row(btn('data-next="1"', G.i < Q.length - 1 ? 'Next question' : 'Finish'));
    },
    input(el) { const m = el.id.match(/^m(\d)$/); if (m) G.val[+m[1]] = el.value; },
    click(d) {
      const x = Q[G.i];
      if (d.check) {
        const v = G.val.map(z => parseFloat(z)), want = M.DYES[x.k].rf[0] * x.front;
        G.msg = [!(Math.abs(v[0] - x.front) <= 2) && 'Liquid: read the ruler at the dashed line.', !(Math.abs(v[1] - want) <= 5) && 'Spot: read the ruler at the middle of the spot, not the top edge.', !(Math.abs(v[2] - v[1] / v[0]) <= 0.011) && (v[2] > 1 ? 'Rf: you may have divided the wrong way around. The answer must be less than 1.' : 'Rf: divide the spot distance by the liquid distance. Round to 2 decimal places.')]; G.ok = G.msg.every(z => !z);
      }
      if (d.id) G.id = d.id; if (d.next) { Object.assign(G, { val: ['', '', ''], msg: null, ok: false, id: null }); if (G.i < Q.length - 1) G.i++; else G.done = true; } if (d.again) { Q = questions(); Object.assign(G, { i: 0, done: false }); }
    },
  };

  const predict = window.Poe.predict({ title: 'What did you find out?', rounds: window.ChromaRounds, next: ['Next: who wrote it?', 'case'], done: ['you tested five ideas about chromatography', 'Chromatography separates dyes that are already there. How far they go depends on the dye, the paper and the liquid.'] });
  window.addEventListener('DOMContentLoaded', () => S.start({ modes: { start: window.Lesson.tab(intro, ['Set up your own strip', 'data-mode="setup"']), setup, prac, why, predict, case: window.ChromaDetective.mode, measure } }));
})();
