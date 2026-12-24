// Photosynthesis Lab. The page: walkthrough, inside a leaf, count the bubbles, predict and test, life in a jar, fix the greenhouse.
(function () {
  'use strict';
  const M = window.PhotoModel, D = window.PhotoDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166';
  const title = t => S.text(t, 24, 30, 24, GOLD, 'left', 800), lab = () => S.on('labels'), formulas = () => S.on('formulas');
  const icon = (k, x, y, t, f) => { D.ICON[k](x, y, k === 'glucose' ? 14 : 8); S.text(formulas() && f ? `${t} (${f})` : t, x + 32, y, 18, '#fff', 'left', 700); };
  const KEY = { co2: ['Carbon dioxide', 'CO₂'], water: ['Water', 'H₂O'], glucose: ['Glucose, a sugar', 'C₆H₁₂O₆'], oxygen: ['Oxygen', 'O₂'] };

  // ---- Start here --------------------------------------------------------------------------------------------------------
  const leafParts = () => { D.begin(); D.inside({ light: true, co2: false, water: true, green: true }, null); };
  const intro = [
    { t: 'Who makes the food?', p: '<p>Think about a cheeseburger. The bun came from wheat. The beef and cheese came from a cow, and the cow ate grass.</p><p>Follow almost any food back far enough and you reach a <b>plant</b>. So what does the plant eat?</p>',
      fig: () => { D.begin(); D.plant({}); title('What does a plant eat?'); D.chip('no mouth', 790, 200, { size: 22 }); D.chip('no shops', 790, 270, { size: 22 }); D.chip('still growing', 790, 340, { size: 22, col: '#2f6b3c' }); }, ask: ['Where does a plant get its food?', ['It sucks food out of the soil', 'It makes its own food', 'It eats insects'], 1, 'A plant makes its own food, a sugar called glucose. It happens mostly in the leaves. (A few plants do trap insects, but only for extra minerals. They still make their own sugar.)'] },
    { t: 'Look inside a leaf', p: '<p>This is a leaf cut across and seen through a powerful microscope. It is thinner than a fingernail, but there is a lot going on.</p><ul><li><b>Cells</b> are the rounded shapes.</li><li><b>Chloroplasts</b> are the green dots inside them. They hold the green stuff, <b>chlorophyll</b>.</li><li><b>Stomata</b> are tiny holes underneath. They let gases in and out.</li><li>A <b>vein</b> brings water in and takes sugar away.</li></ul>',
      fig: () => { leafParts(); title('A leaf, cut across'); D.chip('chloroplasts', 810, 200, { to: [614, 230], size: 19 }); D.chip('vein', 810, 372, { to: [645, 372], size: 19 }); D.chip('stoma (a hole)', 440, 590, { to: [256, 515], size: 19 }); S.text('top of the leaf', 810, 110, 18, '#cfe3ee'); S.text('underneath', 810, 510, 18, '#cfe3ee'); }, ask: ['Where is the green in a leaf?', ['Spread through the water', 'In tiny dots inside the cells', 'Only on the outside'], 1, 'The green dots are chloroplasts. A single leaf has millions of them.'] },
    { t: 'A leaf is like a kitchen', p: '<p>To bake a cake you need <b>ingredients</b>, and you need an <b>oven</b> to give it energy. The ingredients end up in the cake. The oven doesn’t.</p><p>A leaf works the same way. Some things are ingredients, and one thing gives the energy. Next, you will work out which is which.</p>',
      fig: () => { title('Baking a cake'); [['Ingredients', 'flour, eggs, sugar', 40, '#2f6f8f'], ['Energy', 'heat from the oven', 372, '#8a5a10'], ['Made', 'cake, and steam', 704, '#2f6b3c']].forEach(([a, b, x, col], i) => { S.box(x, 230, 256, 150, 18, col); S.text(a, x + 128, 280, 26, '#fff', 'center', 800); S.text(b, x + 128, 330, 20, '#fff', 'center', 600); if (i) S.text('›', x - 38, 305, 52, '#cfe3ee'); }); S.text('Does the oven end up in the cake?', 500, 470, 24, '#fff', 'center', 700); }, ask: ['Which of these is not an ingredient of a cake?', ['Flour', 'Eggs', 'Heat from the oven'], 2, 'Heat gives the energy to change the ingredients into cake. You can’t eat it, weigh it or find it in the cake.'] },
  ];

  // ---- 1. Inside a leaf ------------------------------------------------------------------------------------------------------
  const NEED = {
    light: ['Light', 'No light, so there was no energy. The ingredients arrived, but nothing was made. It is like a cake mix in a cold oven.'],
    co2: ['Carbon dioxide', 'No carbon dioxide came in through the stomata, so an ingredient was missing. Nothing was made.'],
    water: ['Water', 'No water came along the vein, so an ingredient was missing. Nothing was made.'],
    green: ['Chlorophyll (the green)', 'The light shone on the leaf, but with no chlorophyll there was nothing to catch its energy. Nothing was made.'],
  };
  const NK = Object.keys(NEED);
  const ITEMS = [['co2', 'Carbon dioxide'], ['water', 'Water'], ['light', 'Light'], ['glucose', 'Glucose'], ['oxygen', 'Oxygen']];
  const HINT = {
    'co2:out': 'Watch which way it moved through the stoma.', 'co2:energy': 'It is a gas that got used up, so it is stuff, not energy.', 'water:out': 'It came in along the vein and was used up.', 'water:energy': 'Water got used up to make something new.',
    'light:in': 'Think about the oven. Did it end up in the cake?', 'light:out': 'The light was shining before anything was made.', 'glucose:in': 'Were there any orange shapes before you pressed Run?', 'glucose:energy': 'It holds stored energy, but where did it come from?', 'oxygen:in': 'Watch which way it moved through the stoma.', 'oxygen:energy': 'It is a gas that floated out of the leaf.',
  };
  const L = { s: { light: false, co2: false, water: false, green: false }, t: null, on: false, seen: {}, worked: false, sort: {} };
  const missing = s => NK.filter(k => !s[k]);
  const endLeaf = () => { L.t = 10; L.on = false; const m = missing(L.s); if (!m.length) L.worked = true; else if (m.length === 1) L.seen[m[0]] = true; };
  const EQ = '<p class="eq">carbon dioxide + water → glucose + oxygen<br><span class="small">(using light energy, caught by chlorophyll)</span></p>';
  const leaf = {
    draw(dt) {
      if (L.on) { L.t += dt; if (L.t >= 9.5) { endLeaf(); S.render(); } }
      D.begin(); D.inside(L.s, L.t); title('Inside a leaf');
      const made = L.t !== null && M.works(L.s) ? D.MADE(L.t) : 0;
      S.text('Going in', 690, 90, 19, '#cfe3ee', 'left', 800); if (L.s.co2) icon('co2', 712, 124, ...KEY.co2); if (L.s.water) icon('water', 712, 160, ...KEY.water); if (!L.s.co2 && !L.s.water) S.text('nothing yet', 700, 124, 18, '#9fb4c6', 'left');
      S.text('Made in the leaf', 690, 220, 19, '#cfe3ee', 'left', 800); if (made) { icon('oxygen', 712, 254, ...KEY.oxygen); S.text(`× ${made}`, 975, 254, 20, GOLD, 'right', 800); if (made >= 6) { icon('glucose', 712, 294, ...KEY.glucose); S.text(`× ${Math.floor(made / 6)}`, 975, 294, 20, GOLD, 'right', 800); } } else S.text(L.t === null ? '?' : 'nothing', 700, 254, 18, '#9fb4c6', 'left');
      if (lab()) { D.chip('stoma', 120, 580, { to: [246, 520] }); D.chip('chloroplast', 760, 440, { to: [614, 280] }); D.chip('vein', 760, 490, { to: [645, 388] }); }
      if (formulas() && Object.keys(L.sort).length === 5) S.text('6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', 820, 590, 19, '#fff', 'center', 700);
    },
    side() {
      let h = `<h2>What does a leaf need to make food?</h2><p>Switch on what you think it needs. Then run it and see if anything gets made.</p><div class="chips">${NK.map(k => `<button type="button" class="chip" data-need="${k}" aria-pressed="${L.s[k]}" ${L.on ? 'disabled' : ''}>${L.s[k] ? '✓ ' : ''}${NEED[k][0]}</button>`).join('')}</div>`;
      h += row(btn('data-run="1"', L.on ? 'Watch the leaf…' : 'Run', false, L.on), L.on ? btn('data-skip="1"', 'Skip to the end', true) : ''); if (L.on) return h;
      if (L.t !== null) { const m = missing(L.s); h += !m.length ? fb('good', 'It worked. Carbon dioxide and water were used up. The leaf made <b>glucose</b> (a sugar, which is the plant’s food) and <b>oxygen</b>.') : m.length === 1 ? fb('info', NEED[m[0]][1]) : fb('bad', 'Nothing was made. More than one thing is missing. Try switching something else on.'); }
      if (!L.worked) return h;
      const n = NK.filter(k => L.seen[k]).length;
      h += `<h3>Can it do without one? (${n} of 4 tested)</h3><p class="small">Switch off one thing at a time, and run it again.</p>${NK.map(k => `<div class="goal ${L.seen[k] ? 'done' : ''}">${L.seen[k] ? '✓' : '☐'} No ${NEED[k][0].replace(' (the green)', '').toLowerCase()}${L.seen[k] ? ': nothing made' : ''}</div>`).join('')}`;
      if (n < 4) return h;
      h += '<h3>Now sort them</h3><p>It needs all four. But they don’t all do the same job. Remember the cake.</p>';
      h += ITEMS.map(([k, t]) => { const v = L.sort[k], ok = v === M.WHERE[k]; return `<h3 class="tight">${t}${ok ? ' ✓' : ''}</h3>${chips('sort', k + ':' + v, [['in', 'Ingredient'], ['energy', 'Energy'], ['out', 'Made']].map(([a, b]) => [k + ':' + a, b]), { off: ok })}${v && !ok ? fb('bad', HINT[k + ':' + v]) : ''}`; }).join('');
      if (ITEMS.every(([k]) => L.sort[k] === M.WHERE[k])) h += `<h3>You just wrote the word equation</h3>${EQ}<p><b>Photo</b> means light and <b>synthesis</b> means making. Photosynthesis is making food using light. Chlorophyll isn’t in the word equation as an ingredient, because it catches the light and doesn’t get used up.</p>` + S.finished('you worked out photosynthesis', 'The plant uses glucose for energy, stores some as starch, and builds the rest into new leaves, stems and roots.') + row(btn('data-mode="pond"', 'Next: count the bubbles'));
      return h;
    },
    click(d) {
      if (d.need && !L.on) { L.s[d.need] = !L.s[d.need]; L.t = null; } if (d.run && !L.on) { L.t = 0; L.on = true; } if (d.skip && L.on) endLeaf();
      if (d.sort) { const [k, v] = d.sort.split(':'); L.sort[k] = v; }
      if (d.again) Object.assign(L, { s: { light: false, co2: false, water: false, green: false }, t: null, on: false, seen: {}, worked: false, sort: {} });
    },
  };

  // ---- 2. Count the bubbles --------------------------------------------------------------------------------------------------
  const CO = { low: 'Low', normal: 'Normal', extra: 'Extra' };
  const PARTS = [
    { key: 'light', name: 'Does more light mean more bubbles?', story: 'This is pondweed under water. When it makes oxygen, you can see it as <b>bubbles</b>. More bubbles in a minute means faster photosynthesis.', base: { light: 60, co2: 'normal', temp: 25 }, need: 4, must: [100, 'the brightest lamp'], x: 'light', label: 'Brightness of the lamp (%)', max: 40, step: 4, unit: '%', what: 'lamp brightness', same: 'the carbon dioxide and the temperature',
      shapes: [['up', 'It keeps going up and up'], ['flat', 'It goes up, then levels off'], ['none', 'Light makes no difference']], right: 'flat', no: 'Look at your points again, from the dimmest lamp to the brightest.', yes: 'More light speeds up photosynthesis, but only to a point. After that, a brighter lamp does nothing.' },
    { key: 'stuck', name: 'What gets it moving again?', story: 'With a bright lamp, the bubbles got stuck at about 33 a minute. Something is holding the plant back. Try each change below.', base: { light: 80, co2: 'normal', temp: 25 } },
    { key: 'temp', name: 'Is warmer always better?', story: 'Now there is plenty of light and extra carbon dioxide. This time, change only the <b>temperature</b>.', base: { light: 100, co2: 'extra', temp: 15 }, need: 4, must: [45, '45 °C'], x: 'temp', label: 'Temperature (°C)', max: 60, step: 6, unit: ' °C', what: 'temperature', same: 'the light and the carbon dioxide',
      shapes: [['up', 'The warmer, the faster'], ['none', 'Temperature makes no difference'], ['peak', 'Faster as it warms, then it crashes when it gets too hot']], right: 'peak', no: 'Look at your points again, from the coldest to the hottest.', yes: 'Warmth speeds photosynthesis up. But the parts of the plant that do the work (called enzymes) are damaged when it gets too hot, so it slows down and then stops.' },
  ];
  const TRY = { bright: ['An even brighter lamp', { light: 100 }], warm: ['Warmer water (30 °C)', { temp: 30 }], gas: ['Extra carbon dioxide', { co2: 'extra' }] };
  const W = {}; const loadPart = n => Object.assign(W, { n, s: Object.assign({}, PARTS[n].base), on: false, t: 0, guess: null, pts: {}, shape: null, last: null, tried: {}, trial: null, why: null });
  loadPart(0); W.fin = false;
  const rateNow = () => M.bubbles(W.s), endPond = () => { W.on = false; W.last = rateNow(); if (PARTS[W.n].x) W.pts[W.s[PARTS[W.n].x]] = W.last; else W.tried[W.trial] = W.last; };
  const sorted = o => Object.keys(o).map(Number).sort((a, b) => a - b).map(k => [k, o[k]]);
  const pond = {
    draw(dt) {
      if (W.on) { W.t += dt; if (W.t >= 5) { endPond(); S.render(); } }
      const q = PARTS[W.n], r = rateNow(); D.begin(); D.pondweed(W.s, r); title(q.name);
      if (W.on) { D.chip(`${Math.round(W.t * 12)} seconds`, 330, 100, { size: 18 }); D.chip(`${Math.round(r * W.t / 5)} bubbles`, 330, 140, { size: 22, col: '#1d5f8f' }); } else if (W.last !== null) D.chip(`${W.last} bubbles in 1 minute`, 330, 130, { size: 22, col: '#1d5f8f' });
      if (lab()) { D.chip('pondweed', 110, 470, { to: [262, 440] }); if (r) D.chip('oxygen bubbles', 110, 190, { to: [268, 250] }); }
      if (q.x) D.graph({ x: 620, y: 140, w: 340, h: 370, xs: M.RANGE[q.x], label: q.label, ylabel: 'Bubbles in 1 minute', max: q.max, step: q.step, pts: sorted(W.pts), line: Object.keys(W.pts).length >= q.need, col: '#58c27d', ticks: q.x === 'temp' ? [5, 15, 25, 35, 45] : undefined });
      else D.graph({ x: 620, y: 140, w: 340, h: 370, xs: ['now', 'bright', 'warm', 'gas'], names: { now: 'Stuck', bright: 'Brighter', warm: 'Warmer', gas: 'Extra CO₂' }, cat: true, label: 'What you changed', ylabel: 'Bubbles in 1 minute', max: 60, step: 6, pts: [['now', M.bubbles(q.base)]].concat(Object.entries(W.tried)), col: '#58c27d' });
    },
    side() {
      const q = PARTS[W.n];
      if (W.fin) return `<h2>Count the bubbles</h2><table class="t"><tr><th>More…</th><th>What happens to photosynthesis</th></tr><tr><td>Light</td><td>Faster, then levels off</td></tr><tr><td>Carbon dioxide</td><td>Faster, if there is enough light and warmth</td></tr><tr><td>Warmth</td><td>Faster up to about 30 °C here, then it crashes</td></tr></table>` + S.finished('you ran three investigations', 'The thing in shortest supply sets the speed. To speed a plant up, find what is holding it back.') + row(btn('data-mode="predict"', 'Next: predict and test'));
      let h = `<p class="small muted">Question ${W.n + 1} of 3</p><h2>${q.name}</h2><p>${q.story}</p>`;
      const next = row(btn('data-nextpart="1"', W.n < 2 ? 'Next question' : 'See what you found'));
      if (!q.x) {
        h += `${chips('trial', W.trial, Object.keys(TRY).map(k => [k, `${W.tried[k] !== undefined ? '✓ ' : ''}${TRY[k][0]}`]), { stack: true, off: W.on })}${row(btn('data-run="1"', W.on ? 'Counting…' : 'Count for 1 minute', false, W.on || !W.trial), W.on ? btn('data-skip="1"', 'Skip to the end', true) : '')}`; if (W.on) return h;
        const n = Object.keys(W.tried).length, base = M.bubbles(q.base); if (W.last !== null) h += fb('info', W.last > base + 5 ? `<b>${W.last} bubbles</b>, up from ${base}. That got it moving.` : `<b>${W.last} bubbles</b>. It was ${base} before, so that made almost no difference.`);
        if (n < 3) return h + `<p class="small muted">Try all three changes (${n} of 3 done).</p>`;
        h += `<h3>So why was it stuck?</h3>${chips('why', W.why, [['dark', 'It still needed more light'], ['short', 'It was short of carbon dioxide'], ['tired', 'The plant was tired']], { stack: true })}`;
        if (W.why === 'short') h += fb('good', 'Yes. The plant had plenty of light, but it couldn’t use it without more carbon dioxide.<br><br><b>Think of it like this:</b> a burger shop with one slow cook. Hiring more people to take orders won’t help. The burgers only speed up when you help the cook. Whatever is in shortest supply sets the speed. Scientists call it the <b>limiting factor</b>.') + next;
        else if (W.why) h += fb('bad', W.why === 'dark' ? 'You tried a brighter lamp. Did the count change?' : 'The same plant sped up straight away when you changed one thing. Which one?'); return h;
      }
      h += `<h3>1. Predict: what will the graph look like?</h3>${chips('guess', W.guess, q.shapes, { stack: true, off: !!W.guess })}`; if (!W.guess) return h;
      h += `<h3>2. Test it</h3><p class="small">You only change the ${q.what}. Keep ${q.same} the same, so it is a fair test.</p>${chips('set', W.s[q.x], M.RANGE[q.x].map(v => [v, (W.pts[v] !== undefined ? '✓ ' : '') + v + q.unit]), { off: W.on })}${row(btn('data-run="1"', W.on ? 'Counting…' : 'Count for 1 minute', false, W.on), W.on ? btn('data-skip="1"', 'Skip to the end', true) : '')}`; if (W.on) return h;
      const n = Object.keys(W.pts).length; if (n < q.need) return h + `<p class="small muted">Test at least ${q.need} different settings (${n} done).</p>`; if (W.pts[q.must[0]] === undefined) return h + fb('info', `Good results. Try ${q.must[1]} too, before you decide.`);
      h += `<h3>3. What does your graph show?</h3>${chips('shape', W.shape, q.shapes, { stack: true })}`; if (!W.shape) return h; if (W.shape !== q.right) return h + fb('bad', q.no);
      return h + fb('good', `${W.guess === q.right ? 'Just as you predicted. ' : 'Not what you predicted, and that is useful. '}${q.yes}`) + next;
    },
    click(d) {
      const q = PARTS[W.n]; if (d.guess && !W.guess) W.guess = d.guess; if (d.set && !W.on) { W.s[q.x] = +d.set; W.last = null; } if (d.trial && !W.on) { W.trial = d.trial; W.s = Object.assign({}, q.base, TRY[d.trial][1]); W.last = null; }
      if (d.run && !W.on) { W.on = true; W.t = 0; W.last = null; } if (d.skip && W.on) endPond(); if (d.shape) W.shape = d.shape; if (d.why) W.why = d.why;
      if (d.nextpart) { if (W.n < 2) loadPart(W.n + 1); else W.fin = true; } if (d.again) { W.fin = false; loadPart(0); }
    },
  };

  // ---- 3. Predict and test -----------------------------------------------------------------------------------------------------
  const steps = p => (p < 0.4 ? '1. A sunny day' : p < 0.6 ? '2. The green colour is removed' : p < 0.72 ? '3. Iodine is dripped on' : '4. Wait for the colour');
  const starchKey = p => { S.box(660, 200, 40, 30, 6, '#1b2147'); c2('Blue-black: starch is here', 715, 215); S.box(660, 250, 40, 30, 6, '#c98a3a'); c2('Orange-brown: no starch', 715, 265); S.text(p > 0 ? steps(p) : 'Ready to start', 660, 140, 21, '#fff', 'left', 800); };
  const c2 = (t, x, y) => S.text(t, x, y, 18, '#eef6fb', 'left', 700);
  const IOD = 'A leaf stores spare glucose as <b>starch</b>. <b>Iodine</b> turns blue-black where there is starch, so it shows where the leaf has been making food.';
  const predict = window.Poe.predict({
    title: 'Predict and test', next: ['Next: life in a jar', 'jar'], done: ['you tested four big ideas', 'Leaves need light and chlorophyll, plants are built mostly from air and water, and green light is the colour that leaves use least.'],
    rounds: [
      { title: 'A leaf with a foil belt', secs: 9, intro: `${IOD} This plant was kept in the dark for two days, so its starch is used up. Then a strip of foil is wrapped around one leaf, and it gets a day of sun.`, ask: 'where will the leaf turn blue-black?', options: [['all', 'All over'], ['foil', 'Only under the foil'], ['bare', 'Everywhere except under the foil']], right: 'bare', go: 'Give it a day of sun',
        draw: (g, s) => { D.begin(); D.starch('foil', s.p, true); starchKey(s.p); if (lab() && s.p < 0.42) D.chip('foil', 330, 520, { to: [330, 440] }); }, saw: 'The leaf turned blue-black, except for the strip that was under the foil.', why: [['light', 'No light reached that strip, so it couldn’t make food'], ['cold', 'The foil made that strip cold', 'Foil in the sun doesn’t make a leaf cold. What else does foil block?'], ['water', 'The foil stopped water getting in', 'Water comes along the veins inside the leaf, so foil on the outside doesn’t stop it.']], whyRight: 'light', because: 'Right. No light means no photosynthesis, even when the rest of the same leaf is busy.' },
      { title: 'A green and white leaf', secs: 9, intro: 'Some garden plants have leaves that are green in the middle and white around the edge. The white part has no chlorophyll. The whole leaf gets a day of sun, and then the iodine test.', ask: 'where will it turn blue-black?', options: [['white', 'Only where it was white'], ['green', 'Only where it was green'], ['all', 'All over, because all of it had light']], right: 'green', go: 'Give it a day of sun',
        draw: (g, s) => { D.begin(); D.starch('patchy', s.p, true); starchKey(s.p); if (lab() && s.p < 0.42) { D.chip('no chlorophyll', 460, 540, { to: [420, 402] }); D.chip('chlorophyll', 180, 540, { to: [230, 350] }); } }, saw: 'Only the part that used to be green turned blue-black.', why: [['green', 'Chlorophyll is needed to catch the light'], ['shade', 'The white part was in the shade', 'The whole leaf was in the same sunlight. What is different about the white part?'], ['paint', 'The green colour turned black', 'The green was taken out before the iodine went on. The iodine was reacting with starch.']], whyRight: 'green', because: 'Yes. The white part got the same light, but with no chlorophyll it couldn’t use it. The white part lives on sugar sent from the green part.' },
      { title: 'The five-year tree', secs: 8, intro: 'In the 1600s, Jan Baptist van Helmont planted a small willow in a tub of soil that he had weighed. He gave it only water. After five years, the tree had gained about <b>74 kg</b>, as much as an adult person.', ask: 'how much lighter was the soil?', options: [['all', 'About 74 kg lighter'], ['half', 'About 37 kg lighter'], ['tiny', 'Less than 100 g lighter']], right: 'tiny', go: 'Wait five years',
        draw: (g, s) => { D.begin(); D.willow(s.p); const y = Math.min(5, Math.floor(s.p * 5.01)); S.text(`Year ${y}`, 790, 150, 30, '#fff', 'center', 800); S.text('The tree gained', 790, 225, 19, '#cfe3ee'); S.text(s.p === 0 ? '0 kg' : `about ${Math.round(74 * D.ease(s.p))} kg`, 790, 262, 32, '#7fd68f', 'center', 800); S.text('The soil lost', 790, 345, 19, '#cfe3ee'); S.text(s.over ? '57 g' : '?', 790, 382, 32, GOLD, 'center', 800); if (s.over) S.text('about the mass of an egg', 790, 420, 18, '#eef6fb'); }, saw: 'The tree gained about 74 kg, and the soil lost only 57 g.', whyAsk: 'so what is the tree made from?', why: [['air', 'Water, and carbon dioxide from the air'], ['sun', 'Sunlight', 'Light is energy. It has no mass, so it can’t turn into wood. Think of the oven and the cake.'], ['soil', 'Soil', 'The soil only lost 57 g. That can’t make 74 kg of tree.']], whyRight: 'air', because: 'Yes. Most of the dry stuff in wood starts as carbon dioxide gas. Van Helmont thought it was all water, because nobody knew yet that plants take in carbon dioxide. Plants do take minerals from soil, but only in tiny amounts.' },
      { title: 'A green lamp', secs: 7, intro: 'The pondweed makes 33 bubbles a minute under a bright white lamp. Now swap it for a <b>green</b> lamp that is just as bright.', ask: 'what will happen to the bubbles?', options: [['more', 'More bubbles, because plants love green'], ['same', 'The same number'], ['less', 'Fewer bubbles']], right: 'less', go: 'Switch to green',
        draw: (g, s) => { D.begin(); const green = s.p > 0, r = green ? 11 : 33; D.pondweed({ light: 100, co2: 'normal' }, r, green); S.text(green ? 'Green lamp' : 'White lamp', 740, 170, 26, green ? '#8dff9b' : '#fff6c4', 'center', 800); S.text('Bubbles', 740, 250, 19, '#cfe3ee'); S.text(green ? String(Math.round(r * s.p)) : '33', 740, 300, 54, '#fff', 'center', 800); S.text(green ? `after ${Math.round(s.p * 60)} seconds` : 'in 1 minute', 740, 350, 19, '#cfe3ee'); }, saw: 'Only 11 bubbles in a minute, instead of 33.', why: [['bounce', 'Leaves reflect a lot of green light, so they use less of it'], ['dim', 'The green lamp was dimmer', 'Both lamps were just as bright. Only the colour changed.'], ['hot', 'Green light is too cold', 'The water temperature didn’t change. Think about why a leaf looks green to you.']], whyRight: 'bounce', because: 'Yes. A leaf looks green because green light bounces off it to your eyes. Chlorophyll takes in mostly red and blue light. White light has all of the colours, so it works better.' },
    ],
  });

  // ---- 4. Life in a jar ----------------------------------------------------------------------------------------------------------
  const LV = [[0, 'Dark'], [20, 'Very dim'], [40, 'Dim'], [60, 'Medium'], [80, 'Bright'], [100, 'Full sun']];
  const GO = [
    { ask: 'Make the carbon dioxide go down', story: 'This plant is sealed in a jar. Nothing gets in or out except light. The graph shows how much carbon dioxide is in the air. Set the light so that it goes <b>down</b>.', no: 'It didn’t go down. What does the plant need to take in carbon dioxide?', q: 'Which process takes carbon dioxide in?', o: [['p', 'Photosynthesis'], ['r', 'Respiration']], right: 'p', bad: 'Look at the two bars. Which one takes carbon dioxide in?', yes: 'Photosynthesis uses carbon dioxide as an ingredient. In good light it is fast, so the carbon dioxide falls and oxygen builds up.' },
    { ask: 'Make the carbon dioxide go up', story: 'Same plant, same jar. Now set the light so that the carbon dioxide goes <b>up</b>.', no: 'It didn’t go up. What would switch photosynthesis off?', q: 'In the dark, what is the plant doing?', o: [['n', 'Nothing, it is asleep'], ['r', 'Only respiration'], ['p', 'Only photosynthesis']], right: 'r', bad: 'The carbon dioxide went up, so something is still giving it out. Look at the bars.', yes: 'Plants are alive, so they need energy all day and all night. They get it from <b>respiration</b>: glucose + oxygen → carbon dioxide + water. You are doing it right now.' },
    { ask: 'Keep the carbon dioxide steady', story: 'Can you find a light setting where the carbon dioxide <b>stays about the same</b>?', no: 'It changed too much. Compare the lengths of the two bars. Which one needs to change?', q: 'The line is flat. What is happening?', o: [['s', 'Both have stopped'], ['e', 'Both are going, at the same speed'], ['p', 'Only photosynthesis is going']], right: 'e', bad: 'Look at the two bars. Is either of them empty?', yes: 'It is like a bath with the tap on and the plug out. If water runs in as fast as it drains, the level stays the same.' },
    { ask: 'Keep a snail’s air steady', story: 'A snail moves in, with leaves to eat. Animals only respire, so there is more carbon dioxide going in. Find the light that keeps the air <b>steady</b> now.', no: 'It changed too much. The snail made the orange bar longer. What do you need the green bar to do?', q: 'How do the snail and the plant help each other?', o: [['o', 'The plant gives out oxygen, and the snail gives out carbon dioxide'], ['c', 'They both make oxygen'], ['n', 'They don’t. They only share a jar']], right: 'o', bad: 'Think about what each process uses up, and what it gives out.', yes: 'Each one uses what the other gives out. The whole Earth works like a giant jar: plants, algae and other living things that photosynthesise keep the air breathable for everything else.' },
  ];
  const J = {}; const loadJar = n => Object.assign(J, { n, light: null, on: false, h: 0, run: null, old: [], ans: null, ok: false }); loadJar(0); J.fin = false;
  const jarNow = () => (J.run ? J.run[Math.min(J.run.length - 1, Math.round(J.h * 10))] : 400);
  const endJar = () => { J.on = false; J.h = 6; J.ok = M.GOALS[J.n].ok(J.run[0], J.run[J.run.length - 1]); };
  const jar = {
    draw(dt) {
      if (J.on) { J.h = Math.min(6, J.h + dt * 1.2); if (J.h >= 6) { endJar(); S.render(); } }
      const snail = M.GOALS[J.n].snail, l = J.light || 0, co = jarNow(); D.begin(); D.jar({ light: J.light === null ? 50 : l, snail }, J.run ? M.photo(l, co) : 0, J.run ? M.RESP + (snail ? M.SNAIL : 0) : 0, co); title(GO[J.n].ask);
      const pts = J.run ? J.run.slice(0, Math.round(J.h * 10) + 1).map((v, i) => [i / 10, v]) : [[0, 400]], g = { x: 625, y: 300, w: 330, h: 220, xs: [0, 1, 2, 3, 4, 5, 6], label: 'Hours', ylabel: 'Carbon dioxide (parts per million)', max: 600, step: 3 };
      D.graph(Object.assign({}, g, { pts, line: true, nodots: pts.length > 1, col: GOLD })); J.old.forEach(r => S.line(r.map((v, i) => [g.x + g.w * i / 60, g.y + g.h - g.h * v / 600]), 'rgba(255,255,255,.35)', 2, [6, 5]));
      if (lab()) { D.chip('sealed', 260, 74, { size: 15 }); D.chip('carbon dioxide', 260, 604, { size: 15 }); D.ICON.co2(170, 604, 5); }
    },
    side() {
      if (J.fin) return `<h2>Life in a jar</h2><table class="t"><tr><th></th><th>Photosynthesis</th><th>Respiration</th></tr><tr><td>Who</td><td>plants (and algae)</td><td>plants and animals</td></tr><tr><td>When</td><td>only in the light</td><td>all day and all night</td></tr><tr><td>Uses</td><td>carbon dioxide, water</td><td>glucose, oxygen</td></tr><tr><td>Makes</td><td>glucose, oxygen</td><td>carbon dioxide, water</td></tr><tr><td>Energy</td><td>taken in, as light</td><td>given out, for the cell to use</td></tr></table>` + S.finished('you balanced the air in a jar', 'The two word equations are opposites. Photosynthesis charges the battery by storing energy in glucose, and respiration uses it up.') + row(btn('data-mode="grow"', 'Next: fix the greenhouse'));
      const g = GO[J.n]; let h = `<p class="small muted">Challenge ${J.n + 1} of 4</p><h2>${g.ask}</h2><p>${g.story}</p>${chips('light', J.light, LV, { off: J.on || J.ok })}`;
      if (!J.ok) h += row(btn('data-run="1"', J.on ? 'Watch the graph…' : 'Wait 6 hours', false, J.on || J.light === null || !!J.run), J.on ? btn('data-skip="1"', 'Skip to the end', true) : ''); if (J.on || !J.run) return h;
      const a = J.run[0], b = Math.round(J.run[J.run.length - 1]); h += fb(J.ok ? 'good' : 'bad', `It went from ${a} to <b>${b}</b> parts per million. ${J.ok ? 'You did it.' : g.no}`); if (!J.ok) return h + '<p class="small muted">Choose another light setting to try again.</p>';
      h += `<h3>${g.q}</h3>${chips('ans', J.ans, g.o, { stack: true })}`; if (!J.ans) return h; return h + (J.ans === g.right ? fb('good', g.yes) + row(btn('data-nextjar="1"', J.n < 3 ? 'Next challenge' : 'See what you found')) : fb('bad', g.bad));
    },
    click(d) {
      if (d.light !== undefined && !J.on && !J.ok) { if (J.run) J.old.push(J.run); J.light = +d.light; J.run = null; J.h = 0; } if (d.run && J.light !== null && !J.on) { J.run = M.jarRun(400, J.light, M.GOALS[J.n].snail, 6); J.h = 0; J.on = true; } if (d.skip && J.on) endJar();
      if (d.ans) J.ans = d.ans; if (d.nextjar) { if (J.n < 3) loadJar(J.n + 1); else J.fin = true; } if (d.again) { J.fin = false; loadJar(0); }
    },
  };

  // ---- 5. Fix the greenhouse ---------------------------------------------------------------------------------------------------------
  const FIXES = [['lamps', 'Switch on the lamps'], ['co2', 'Add extra carbon dioxide'], ['heat', 'Turn on the heater (up 14 °C)'], ['cool', 'Shade and cool it (down 14 °C)']];
  const HT = {
    winter: ['It is a clear, sunny winter morning, but it is only 9 °C inside.', 'It was too cold. There was plenty of light and the usual carbon dioxide, but in the cold everything in the leaf runs slowly.'],
    cloudy: ['It has been grey and rainy all week. The greenhouse is a comfortable 25 °C.', 'It was too dark. Lamps gave the leaves the energy they were missing.'],
    sealed: ['It is sunny and warm, but the windows have been shut tight for days. The plants have used up most of the carbon dioxide.', 'An ingredient was running out. Many growers really do pump in extra carbon dioxide to speed up their tomatoes.'],
    hot: ['It is a very hot summer day. It is bright, and it is 43 °C inside.', 'It was too hot. Heat damages the enzymes that do the work, so cooling the plants helped the most.'],
  };
  const NOFIX = { lamps: 'More light didn’t help much. Something else is holding the plants back.', co2: 'More carbon dioxide didn’t help much. Something else is holding the plants back.', heat: 'Heating didn’t help. Is it really too cold in there?', cool: 'Cooling didn’t help. Is it really too hot in there?' };
  const Q = { solved: {} }; const load = i => Object.assign(Q, { i, pick: null, wrong: 0, k: 0 });
  load(D.clamp((+url.get('case') || 1) - 1, 0, 3)); Q.fin = false;
  const grow = {
    draw(dt) {
      const h0 = M.HOUSES[Q.i], h = Q.pick ? Object.assign(M.upgrade(h0, Q.pick), { lampsOn: Q.pick === 'lamps', sky: h0.light }) : Object.assign({ sky: h0.light }, h0); Q.k = Math.min(1, Q.k + dt / 1.5); const from = M.bubbles(h0) / 60, to = M.bubbles(h) / 60;
      D.begin(); const show = !!Q.pick, sc = { light: M.light(h.light), co2: M.CO2[h.co2], temp: M.warmth(h.temp) }, low = M.limit(h);
      D.greenhouse(h, from + (to - from) * D.ease(Q.k), [['Light', h.light > 60 ? 'Bright' : 'Dim', show ? sc.light : 0, low === 'light'], ['Carbon dioxide', CO[h.co2], show ? sc.co2 : 0, low === 'co2'], ['Temperature', `${h.temp} °C`, show ? sc.temp : 0, low === 'temp']]);
      title(h0.name); S.text(show ? 'Orange: what is holding them back now' : 'What is holding the plants back?', 795, 100, 17, '#eef6fb'); S.text('Growth score', 720, 455, 20, '#cfe3ee'); S.text(show ? `${Math.round(from * 60)}  →  ${Math.round(to * 60)}` : String(Math.round(from * 60)), 880, 455, 32, GOLD, 'center', 800); if (lab()) D.chip('tomato plants', 300, 598, {});
    },
    side() {
      if (Q.fin) return '<h2>Fix the greenhouse</h2>' + S.finished('all four greenhouses are growing', `You picked the best change first time in ${Object.values(Q.solved).filter(Boolean).length} of 4. Growers ask the same question every day: what is my crop short of right now?`) + '<p>Next, find out how the sugar gets from the leaves to the tomatoes: <a href="../plant-transport/">Plant Transport Lab</a>.</p>';
      const h0 = M.HOUSES[Q.i], ok = Q.pick === M.best(h0); let h = `<p class="small muted">Greenhouse ${Q.i + 1} of 4</p><h2>${h0.name}</h2><p>${HT[h0.key][0]}</p><h3>You can afford one change. Which will help the most?</h3>${chips('fix', Q.pick, FIXES, { stack: true, off: ok })}`;
      if (!Q.pick) return h; const a = M.bubbles(h0), b = M.bubbles(M.upgrade(h0, Q.pick)); h += ok ? fb('good', `Growth went from ${a} to <b>${b}</b>. ${HT[h0.key][1]}`) + row(btn('data-nexth="1"', Object.keys(Q.solved).length < 4 ? 'Next greenhouse' : 'Finish')) : fb('bad', `Growth went from ${a} to <b>${b}</b>. ${NOFIX[Q.pick]} Look at the orange bar, then try another change.`); return h;
    },
    click(d) {
      if (d.fix && Q.pick !== M.best(M.HOUSES[Q.i])) { Q.pick = d.fix; Q.k = 0; if (d.fix === M.best(M.HOUSES[Q.i])) Q.solved[Q.i] = !Q.wrong; else Q.wrong++; }
      if (d.nexth) { const n = [1, 2, 3].map(k => (Q.i + k) % 4).find(i => Q.solved[i] === undefined); if (n === undefined) Q.fin = true; else load(n); } if (d.again) { Q.solved = {}; Q.fin = false; load(0); }
    },
  };

  window.addEventListener('DOMContentLoaded', () => { S.start({ modes: { start: window.Lesson.tab(intro, ['Go inside a leaf', 'data-mode="leaf"']), leaf, pond, predict, jar, grow } }); });
})();
