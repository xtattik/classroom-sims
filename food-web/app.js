// Food Web Lab. The page: walkthrough, draw a web, follow the energy, pull a string, predict and test. The game is in game.js.
(function () {
  'use strict';
  const M = window.WebModel, D = window.WebDraw, S = window.Stage, P = window.Poe, { chips, fb, btn, row } = P;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', SP = M.SPECIES;
  const title = t => S.text(t, 24, 30, 24, GOLD, 'left', 800), on = k => S.on(k), low = s => s.toLowerCase(), cap = s => s[0].toUpperCase() + s.slice(1);
  const num = v => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, '\u202f');
  const energy = v => (v >= 1 ? num(v) : String(+v.toPrecision(1))) + ' kJ';
  const partBar = (name, cur, list) => `<div class="parts">${chips(name, cur, list.map((t, i) => [i, `${i + 1}. ${t}`]))}</div>`;
  const startPart = (mode, n) => (url.get('mode') === mode ? Math.max(0, Math.min(n - 1, (parseInt(url.get('part'), 10) || 1) - 1)) : 0);

  // ---- Start here ----------------------------------------------------------------------------------------------------------
  const chain = (list, y, r, o) => { o = o || {}; const gap = o.gap || 860 / list.length, x0 = 500 - gap * (list.length - 1) / 2, at = i => [x0 + i * gap, y];
    list.forEach((id, i) => { if (i && !o.noArrows) D.string(at(i - 1), at(i), { ra: r, rb: r, width: 5, flow: true, col: GOLD }); }); list.forEach((id, i) => { D.badge(id, ...at(i), r); D.label(SP[id] ? SP[id].name : o.names[id], at(i)[0], y + r + 24, { size: 19 }); }); };
  const MINI = { grass: [330, 540], gum: [720, 540], kangaroo: [150, 390], hopper: [420, 390], caterpillar: [720, 390], lizard: [600, 235], eagle: [310, 130], kookaburra: [830, 200] };
  const MINIL = [['grass', 'kangaroo'], ['grass', 'hopper'], ['gum', 'caterpillar'], ['hopper', 'lizard'], ['caterpillar', 'lizard'], ['caterpillar', 'kookaburra'], ['lizard', 'kookaburra'], ['lizard', 'eagle'], ['kangaroo', 'eagle']];
  const mini = o => { o = o || {}; MINIL.forEach(([a, b]) => D.string(MINI[a], MINI[b], { ra: 42, rb: 42, col: o.lit && !o.lit.includes(a + b) ? 'rgba(233,217,166,.3)' : '#e9d9a6', flow: o.lit && o.lit.includes(a + b) })); Object.keys(MINI).forEach(i => { D.badge(i, ...MINI[i], 42); if (on('labels')) D.label(SP[i].name, MINI[i][0], MINI[i][1] + 58); }); };
  const intro = [
    { t: 'Everything has to eat', p: '<p>A kangaroo eats grass. A dingo eats the kangaroo. We can draw that as a <b>food chain</b>.</p><p>Every living thing needs <b>energy</b>. Plants catch theirs from sunlight, so they are called <b>producers</b>. Animals can’t do that. They get energy by eating, so they are called <b>consumers</b>.</p>',
      fig: () => { D.land('bush'); title('A food chain'); chain(['grass', 'kangaroo', 'dingo'], 300, 82, { gap: 310 }); }, ask: ['Where did the dingo’s energy come from in the first place?', ['The kangaroo', 'The grass', 'The Sun'], 2, 'The dingo got it from the kangaroo, which got it from the grass, which caught it from the Sun.'] },
    { t: 'Which way does the arrow point?', p: '<p>The arrow points <b>from the food to the eater</b>. Read it as “<b>is eaten by</b>”.</p><p>Grass → kangaroo means “grass is eaten by the kangaroo”.</p><p>The arrow shows which way the energy goes. Think of it as food going into a mouth: the arrowhead is at the mouth.</p>',
      fig: () => { D.land('bush'); title('The arrowhead is at the mouth'); chain(['caterpillar', 'kookaburra'], 280, 100, { gap: 430 }); D.label('is eaten by', 500, 215, { size: 22, col: '#7a5312' }); D.label('energy goes this way', 500, 480, { size: 20, col: 'rgba(8,16,24,.6)' }); }, ask: ['A snake eats a mouse. Which one is right?', ['snake → mouse', 'mouse → snake'], 1, 'The mouse is the food, so the arrow starts at the mouse and points to the snake.'] },
    { t: 'Chains join up into a web', p: '<p>Most animals eat more than one thing, and most are eaten by more than one thing. When you join all the food chains together, you get a <b>food web</b>.</p><p>Each animal is drawn only <b>once</b>, however many arrows it has.</p>',
      fig: () => { D.land('bush'); title('A food web'); mini({ lit: Math.floor(S.clock / 3) % 2 ? ['gumcaterpillar', 'caterpillarlizard', 'lizardeagle'] : ['grasskangaroo', 'kangarooeagle'] }); }, ask: ['The caterpillar has two arrows leaving it. What does that mean?', ['It eats two things', 'Two animals eat it', 'It is counted twice'], 1, 'Arrows leaving an animal go to the things that eat it. Arrows arriving come from its food.'] },
    { t: 'Levels', p: '<p>Each step up from the plants is called a <b>trophic level</b> (“trophic” means to do with feeding).</p><table class="t"><tr><td>Level 1</td><td>Producers (plants)</td></tr><tr><td>Level 2</td><td>Primary consumers: they eat plants</td></tr><tr><td>Level 3</td><td>Secondary consumers: they eat level 2</td></tr><tr><td>Level 4</td><td>Tertiary consumers: they eat level 3</td></tr></table>',
      fig: () => { D.land('bush'); title('Trophic levels'); [['grass', 'Level 1'], ['hopper', 'Level 2'], ['lizard', 'Level 3'], ['snake', 'Level 4']].forEach(([id, t], i) => { const y = 548 - i * 145; if (i) D.string([420, y + 145], [420, y], { ra: 52, rb: 52, flow: true, col: GOLD, width: 5 }); D.badge(id, 420, y, 52); S.text(t, 510, y - 12, 25, GOLD, 'left', 800); S.text(SP[id].name, 510, y + 18, 21, '#fff', 'left', 600); }); }, ask: ['A hawk eats the snake. Which level is the hawk on in this chain?', ['Level 1', 'Level 4', 'Level 5'], 2, 'It is one step above the snake.'] },
    { t: 'The clean-up crew', p: '<p>When anything dies, <b>decomposers</b> such as fungi and bacteria feed on it. They put nutrients back in the soil, and plants use them again.</p><p>Decomposers feed on every level, so they would need an arrow from everything. To keep a web easy to read, people often leave them out or draw them at the side. They are still there.</p>',
      fig: () => { D.land('bush'); title('Decomposers eat what is left'); ['grass', 'kangaroo', 'eagle'].forEach((id, i) => { const a = [250, 520 - i * 180]; D.string(a, [710, 340], { ra: 60, rb: 92, col: '#c98a5a', width: 4, dash: [10, 8], bend: (i - 1) * 30 }); D.badge(id, ...a, 60); }); D.badge('fungi', 710, 340, 90); D.label('Fungi and bacteria', 710, 458, { size: 20 }); }, ask: ['What would happen without decomposers?', ['Dead things would pile up, and plants would run short of nutrients', 'Nothing much'], 0, 'They keep the matter going around. Energy is different: it can’t be used again.'] },
  ];

  // ---- 1. Draw a web ---------------------------------------------------------------------------------------------------------
  const POS = { grass: [290, 556], gum: [760, 556], kangaroo: [110, 420], mouse: [330, 410], hopper: [550, 420], caterpillar: [810, 410], lizard: [680, 262], snake: [440, 218], eagle: [190, 128] };
  const WANT = [['grass', 'kangaroo'], ['grass', 'mouse'], ['grass', 'hopper'], ['gum', 'caterpillar'], ['hopper', 'lizard'], ['caterpillar', 'lizard'], ['mouse', 'snake'], ['lizard', 'snake'], ['snake', 'eagle'], ['kangaroo', 'eagle']];
  const CLUES = [['Kangaroos, hopping mice and grasshoppers eat grass.', [0, 1, 2]], ['Caterpillars eat gum leaves.', [3]], ['Bearded dragons eat grasshoppers and caterpillars.', [4, 5]], ['Brown snakes eat hopping mice and bearded dragons.', [6, 7]], ['Wedge-tailed eagles eat brown snakes and kangaroos.', [8, 9]]];
  const CHAINS = [['grass', 'kangaroo', 'eagle'], ['grass', 'mouse', 'snake', 'eagle'], ['grass', 'hopper', 'lizard', 'snake', 'eagle'], ['gum', 'caterpillar', 'lizard', 'snake', 'eagle']];
  const PLACED = [['grass', [1]], ['kangaroo', [2]], ['caterpillar', [2]], ['lizard', [3]], ['snake', [3, 4]], ['eagle', [3, 4, 5]]];
  const PNAME = ['', 'Producers', 'Primary consumers', 'Secondary consumers', 'Tertiary consumers', 'Quaternary consumers'];
  const A = { part: startPart('draw', 3) };
  const resetA = () => Object.assign(A, { from: null, done: [], bad: null, msg: '', count: null, hover: null, k: 0, pick: [], res: null }); resetA();
  const hit = (pos, x, y, r) => Object.keys(pos).find(i => Math.hypot(pos[i][0] - x, pos[i][1] - y) < r);
  const all = () => A.done.length === WANT.length;
  function link(id) {
    if (all()) return; if (!A.from || A.from === id) { A.from = A.from ? null : id; A.bad = null; A.msg = ''; return; }
    const a = A.from, b = id, w = WANT.findIndex(l => l[0] === a && l[1] === b), back = WANT.some(l => l[0] === b && l[1] === a); A.from = null; A.bad = null;
    if (w >= 0) { if (!A.done.includes(w)) A.done.push(w); A.msg = fb('good', `<b>${SP[a].name} → ${low(SP[b].name)}</b>: “${low(SP[a].name)} is eaten by ${low(SP[b].name)}”.`); return; }
    A.bad = [a, b]; A.msg = back ? fb('bad', `That arrow says the <b>${low(SP[a].name)}</b> is eaten by the <b>${low(SP[b].name)}</b>! Turn it around. Start at the food.`) : fb('bad', M.arrow(a, b) === 'right' ? 'That really can happen, but it isn’t in the clues for this web.' : `None of the clues says that ${low(SP[a].name)} is eaten by ${low(SP[b].name)}.`);
  }
  const FIX = P.cases({
    title: 'Fix the web', word: 'Web', next: ['Next: follow the energy', 'energy'], done: ['you can spot a badly drawn web', 'Before you hand in a food web, check it for these five mistakes.'],
    list: [
      { title: 'Web A', story: 'A student drew this food chain. Something is wrong with it.', ask: 'What is the mistake?', draw: () => { D.land('bush'); const p = [[210, 320], [500, 320], [790, 320]]; ['grass', 'mouse', 'snake'].forEach((i, k) => { D.badge(i, ...p[k], 74); D.label(SP[i].name, p[k][0], 420, { size: 19 }); }); D.string(p[0], p[1], { ra: 74, rb: 74, width: 5 }); D.string(p[2], p[1], { ra: 74, rb: 74, width: 5, col: '#ff9a7a' }); },
        options: [['One arrow is backwards', 'Yes. Snake → mouse says that the snake is eaten by the mouse.', true], ['Grass shouldn’t be there', 'Grass is the producer. Every chain has to start with one.'], ['The snake should be at the bottom', 'Position on the page helps, but it isn’t the mistake. Read each arrow as “is eaten by”.']] },
      { title: 'Web B', story: 'This food chain has its arrows the right way around. But something is missing.', ask: 'What is missing?', draw: () => { D.land('bush'); chain(['hopper', 'lizard', 'eagle'], 320, 74, { gap: 290 }); },
        options: [['A producer', 'Yes. What does the grasshopper eat? Without a plant at the start, no energy gets into this chain.', true], ['A bigger animal at the top', 'A chain can stop at any animal that nothing else hunts.'], ['Nothing', 'Look at the first living thing. Where does it get its energy?']] },
      { title: 'Web C', story: 'This web has two food chains in it.', ask: 'How should it be fixed?', draw: () => { D.land('bush'); const p = { a: [180, 200, 'grass'], b: [500, 200, 'kangaroo'], c: [820, 200, 'eagle'], d: [180, 450, 'grass'], e: [500, 450, 'mouse'], f: [820, 450, 'eagle'] }; [['a', 'b'], ['b', 'c'], ['d', 'e'], ['e', 'f']].forEach(([x, y]) => D.string(p[x], p[y], { ra: 66, rb: 66, width: 5 })); Object.values(p).forEach(([x, y, i]) => { D.badge(i, x, y, 66); D.label(SP[i].name, x, y + 86, { size: 18 }); }); },
        options: [['Draw each species only once, and join the chains', 'Yes. One grass and one eagle, with two arrows each. Now it is a web.', true], ['Take out one of the chains', 'Both chains are true, so keep them both.'], ['Turn the bottom chain around', 'Those arrows are the right way around.']] },
      { title: 'Web D', story: 'The student who drew this said: “Kookaburras nest in gum trees, so I joined them.”', ask: 'Is that arrow right?', draw: () => { D.land('bush'); const p = { gum: [300, 460], caterpillar: [700, 440], kookaburra: [500, 180] }; D.string(p.gum, p.caterpillar, { ra: 70, rb: 70, width: 5 }); D.string(p.caterpillar, p.kookaburra, { ra: 70, rb: 70, width: 5 }); D.string(p.gum, p.kookaburra, { ra: 70, rb: 70, width: 5, col: '#ff9a7a' }); Object.keys(p).forEach(i => { D.badge(i, ...p[i], 70); D.label(SP[i].name, p[i][0], p[i][1] + 90, { size: 18 }); }); },
        options: [['No, a food web only shows feeding', 'Yes. The nest matters to the kookaburra, but it doesn’t eat the tree. Food web arrows only ever mean “is eaten by”.', true], ['Yes, they are linked', 'They are linked, but what do food web arrows mean?'], ['No, it should point the other way', 'That would say that the kookaburra is eaten by the tree.']] },
      { title: 'Web E', story: 'This student put the Sun in the web, with an arrow to the kangaroo.', ask: 'What would you tell them?', draw: () => { D.land('bush'); const p = { sun: [500, 160], grass: [240, 440], kangaroo: [760, 440] }; D.string(p.grass, p.kangaroo, { ra: 74, rb: 74, width: 5 }); D.string(p.sun, p.grass, { ra: 74, rb: 74, width: 5, dash: [10, 8] }); D.string(p.sun, p.kangaroo, { ra: 74, rb: 74, width: 5, col: '#ff9a7a' }); Object.keys(p).forEach(i => { D.badge(i, ...p[i], 74, i === 'sun' ? { fill: '#3a5a78', top: '#4d7698' } : {}); D.label(i === 'sun' ? 'The Sun' : SP[i].name, p[i][0], p[i][1] + 96, { size: 18 }); }); },
        options: [['Only plants can catch the Sun’s energy. The kangaroo gets it by eating', 'Yes. You can show the Sun giving energy to plants, but it isn’t a living thing, so many food webs leave it out.', true], ['The kangaroo does warm up in the sun, so it is fine', 'It gets warmer, but it can’t make food from sunlight.'], ['The Sun should be eaten by the grass and the eagle', 'What can plants do that animals can’t?']] },
    ],
  });
  const shelfY = l => 580 - (l - 1) * 112;
  const draw = {
    draw(dt) {
      if (A.part === 2) return FIX.draw(dt);
      D.land('bush');
      if (A.part === 0) {
        title(all() ? 'Your finished food web' : 'Draw the arrows'); const lit = A.count === 4 ? CHAINS[Math.floor(S.clock / 2.5) % 4] : null;
        A.done.forEach(i => { const [a, b] = WANT[i], k = lit && lit.indexOf(a) >= 0 && lit[lit.indexOf(a) + 1] === b; D.string(POS[a], POS[b], { ra: 42, rb: 42, width: k ? 6 : 4, col: k ? GOLD : lit ? 'rgba(233,217,166,.35)' : '#e9d9a6', flow: k }); });
        if (A.bad) D.string(POS[A.bad[0]], POS[A.bad[1]], { ra: 42, rb: 42, width: 4, col: '#ff8a6a', dash: [9, 8] });
        if (A.from && A.hover) D.string(POS[A.from], A.hover, { ra: 42, rb: 0, width: 4, col: '#fff', dash: [6, 6] });
        Object.keys(POS).forEach(i => { D.badge(i, ...POS[i], 42, { ring: A.from === i ? GOLD : undefined, width: A.from === i ? 7 : 3 }); D.label(SP[i].name, POS[i][0], POS[i][1] + 58); }); return;
      }
      title('Which level?'); for (let l = 1; l <= 5; l++) { const y = shelfY(l); S.box(30, y - 48, 940, 100, 14, A.pick.includes(l) ? 'rgba(255,209,102,.28)' : 'rgba(255,255,255,.08)'); S.text(`Level ${l}`, 50, y - 10, 21, GOLD, 'left', 800); S.text(PNAME[l], 50, y + 16, 17, '#fff', 'left', 600); }
      const seen = {}; PLACED.slice(0, A.k + (A.res ? 1 : 0)).forEach(([id, ls]) => ls.forEach(l => { seen[l] = (seen[l] || 0) + 1; D.badge(id, 250 + seen[l] * 100, shelfY(l), 42, { alpha: 1 }); }));
    },
    side() {
      const bar = partBar('part', A.part, ['Draw the arrows', 'Find the levels', 'Fix the web']); if (A.part === 2) return bar + FIX.side();
      if (A.part === 0) {
        let h = bar + `<h2>Draw the arrows</h2><p>Read the clues. Tap the <b>food</b>, then tap <b>what eats it</b>.</p>${CLUES.map(([t, w]) => { const ok = w.every(i => A.done.includes(i)); return `<div class="goal ${ok ? 'done' : ''}">${ok ? '✓' : '☐'} ${t}</div>`; }).join('')}${A.msg}`;
        if (!all()) return h + `<p class="small"><b>${A.from ? `${SP[A.from].name} → is eaten by…` : 'Start with a food:'}</b></p><div class="chips">${Object.keys(POS).map(i => `<button type="button" class="chip small" data-node="${i}" aria-pressed="${A.from === i}">${SP[i].name}</button>`).join('')}</div><p class="small muted">${A.done.length} of ${WANT.length} arrows drawn.</p>`;
        h += `<h3>How many different food chains end at the eagle?</h3><p class="small">Start at a plant each time, and follow the arrows.</p>${chips('count', A.count, [[2, '2'], [3, '3'], [4, '4'], [5, '5']])}`; if (A.count === null) return h;
        return h + (A.count === 4 ? fb('good', `There are four. Watch them light up.<br>${CHAINS.map(c => c.map(i => low(SP[i].name)).join(' → ')).join('<br>')}`) + row(btn('data-part="1"', 'Next: find the levels')) : fb('bad', 'Not quite. Begin at the eagle and work backwards: what does it eat, and what does that eat?'));
      }
      const cur = PLACED[A.k];
      if (!cur) return bar + `<h2>Find the levels</h2><table class="t"><tr><th>Level</th><th>Name</th><th>Who</th></tr>${[1, 2, 3, 4, 5].map(l => `<tr><td>${l}</td><td>${PNAME[l]}</td><td>${PLACED.filter(p => p[1].includes(l)).map(p => low(SP[p[0]].name)).join(', ')}</td></tr>`).join('')}</table>` + fb('info', 'An animal can feed at more than one level. That is one reason we draw webs: a single chain can’t show it.') + S.finished('you sorted the web into levels', 'To find a level, count the steps up from a plant.') + row(btn('data-part="2"', 'Next: fix the web'));
      const [id, ls] = cur, foods = WANT.filter(l => l[1] === id).map(l => low(SP[l[0]].name)), many = ls.length > 1, ok = A.res === 'ok';
      let h = bar + `<p class="small muted">${A.k + 1} of ${PLACED.length}</p><h2>${SP[id].name}</h2><p>${foods.length ? `Eats: <b>${foods.join('</b> and <b>')}</b>.` : 'Makes its own food from sunlight.'}</p><h3>${many ? `It feeds at ${ls.length} levels. Choose them all.` : 'Which level is it on?'}</h3><div class="chips">${[1, 2, 3, 4, 5].map(l => `<button type="button" class="chip" data-lev="${l}" aria-pressed="${A.pick.includes(l)}" ${ok ? 'disabled' : ''}>Level ${l}</button>`).join('')}</div>`;
      if (!ok) h += row(btn('data-levcheck="1"', 'Check', false, !A.pick.length)); if (A.res && !ok) h += fb('bad', id === 'snake' ? 'Take each food in turn. The mouse eats grass. The bearded dragon eats grasshoppers. The snake is one step above each of them.' : id === 'eagle' ? 'It eats kangaroos (level 2) and brown snakes (levels 3 and 4). It is one step above each of those.' : 'Find what it eats, then go up one step.');
      return ok ? h + fb('good', many ? 'Yes. It depends which food it is eating, so it belongs on more than one level.' : `Yes. ${PNAME[ls[0]].replace(/s$/, '')}.`) + row(btn('data-levnext="1"', 'Next')) : h;
    },
    press(x, y) { if (A.part === 0) { const id = hit(POS, x, y, 56); if (id) link(id); else A.from = null; } else if (A.part === 1 && A.res !== 'ok' && PLACED[A.k]) { const l = [1, 2, 3, 4, 5].find(k => Math.abs(y - shelfY(k) - 2) < 50); if (l) lev(l); } },
    move(x, y) { A.hover = [x, y]; },
    click(d) {
      if (d.part) { A.part = +d.part; resetA(); return; } if (A.part === 2) return FIX.click(d);
      if (d.node) link(d.node); if (d.count) A.count = +d.count; if (d.lev) lev(+d.lev);
      if (d.levcheck) A.res = String([...A.pick].sort()) === String(PLACED[A.k][1]) ? 'ok' : 'no'; if (d.levnext) { A.k++; A.pick = []; A.res = null; } if (d.again) { A.k = 0; A.pick = []; A.res = null; }
    },
    input(e) { if (A.part === 2 && FIX.input) FIX.input(e); },
  };
  function lev(l) { A.res = null; if (PLACED[A.k][1].length === 1) A.pick = [l]; else A.pick = A.pick.includes(l) ? A.pick.filter(k => k !== l) : A.pick.concat(l); }

  // ---- 2. Follow the energy ----------------------------------------------------------------------------------------------------
  const LADDER = ['grass', 'hopper', 'lizard', 'snake', 'eagle'];
  const E = { part: startPart('energy', 3) }; const resetE = () => Object.assign(E, { n: 0, t: null, guess: null, where: null, lvl: 3, pass: 0.1, plants: 1, best: null, seen: {}, end: null }); resetE();
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rung = i => 575 - i * 118;
  const landNow = () => M.land(E.lvl, { n: M.POP, pass: E.pass, plants: E.plants }), topNow = () => M.top({ pass: E.pass, plants: E.plants });
  const usual = () => E.pass === 0.1 && E.plants === 1;
  const LANDGOALS = [['Find the highest level that still fits, with 10% passed on and normal grassland', () => E.seen.a], ['Give the plants 10 times the energy. See how many more levels that buys', () => E.seen.b], ['Go back to normal grassland, and change how much is passed on', () => E.seen.c]];
  const mark = () => { const t = topNow(); if (E.lvl !== t && E.lvl !== t + 1) return; const key = usual() ? 'a' : E.plants > 1 && E.pass === 0.1 ? 'b' : E.plants === 1 ? 'c' : null; if (!key) return; E.tried = E.tried || {}; const k = key + E.pass; E.tried[k] = Object.assign({}, E.tried[k], { [E.lvl === t ? 'fit' : 'no']: 1 }); if (E.tried[k].fit && E.tried[k].no) E.seen[key] = t; };
  const sq = v => (v < 1 ? +v.toPrecision(1) : num(v));
  const SUMS = P.numbers({
    title: 'Energy sums', next: ['Next: pull a string', 'pull'], done: ['you can follow energy up and down a food chain', 'Going up a level, divide by 10. Going down a level, multiply by 10.'],
    make: [
      r => { const k = 2 + Math.floor(r() * 8), v = k * 10000; return { title: 'Going up', story: `The grass in a paddock stores <b>${num(v)} kJ</b>. About 10% is passed on at each level.`, ask: 'How much energy is stored in the animals on level 3?', answer: v / 100, unit: 'kJ', tip: 'Divide by 10 for each step up. How many steps are there from level 1 to level 3?', work: `Level 2: ${num(v)} ÷ 10 = ${num(v / 10)} kJ. Level 3: ${num(v / 10)} ÷ 10 = <b>${num(v / 100)} kJ</b>.`, draw: (g, s) => sums([v, v / 10, v / 100], 2, s) }; },
      r => { const k = 3 + Math.floor(r() * 6); return { title: 'Going down', story: `The eagles on level 4 store <b>${k} kJ</b> for each square metre of land.`, ask: 'How much energy did the plants need to store?', answer: k * 1000, unit: 'kJ', tip: 'You are going down the chain, so the numbers should get bigger. Multiply by 10 for each step.', work: `Level 3: ${k * 10} kJ. Level 2: ${k * 100} kJ. Level 1: <b>${num(k * 1000)} kJ</b>.`, draw: (g, s) => sums([k * 1000, k * 100, k * 10, k], 0, s) }; },
      r => { const a = [20000, 40000, 50000][Math.floor(r() * 3)], p = [5, 8, 12, 15][Math.floor(r() * 4)]; return { title: 'Not always 10%', story: `Scientists measured a real pond. The plants stored <b>${num(a)} kJ</b>, and the tadpoles that ate them stored <b>${num(a * p / 100)} kJ</b>.`, ask: 'What percentage was passed on?', answer: p, unit: '%', tol: 0.05, tip: 'Divide what the tadpoles got by what the plants had. Then multiply by 100.', work: `${num(a * p / 100)} ÷ ${num(a)} × 100 = <b>${p}%</b>. The 10% rule is a rough average, so real food chains are a bit above or below it.`, draw: (g, s) => sums([a, a * p / 100], -1, s) }; },
      r => { const v = [6000, 8000, 9000][Math.floor(r() * 3)]; return { title: 'Skip a step', story: `A field of wheat stores <b>${num(v)} kJ</b>. People could eat the wheat (so the people are on level 2). Or they could feed it to chickens and eat the chickens (so the people are on level 3).`, ask: 'Using the 10% rule, how much more energy is stored in people if they eat the wheat?', answer: v / 10 - v / 100, unit: 'kJ', tip: 'Work out both. Eating wheat: one step. Eating chickens: two steps. Then find the difference.', work: `Eat the wheat: ${num(v / 10)} kJ. Eat the chickens: ${num(v / 100)} kJ. The difference is <b>${num(v / 10 - v / 100)} kJ</b>. The same field can feed about ten times as many people when there is one less step.`, draw: (g, s) => { D.land('bush'); S.text('One step', 280, 210, 24, '#fff', 'center', 800); S.text('wheat → people', 280, 260, 26, GOLD); S.text('Two steps', 720, 210, 24, '#fff', 'center', 800); S.text('wheat → chickens → people', 720, 260, 26, GOLD); if (s.solved) { S.text(`${num(v / 10)} kJ`, 280, 360, 40, '#fff', 'center', 800); S.text(`${num(v / 100)} kJ`, 720, 360, 40, '#fff', 'center', 800); } } }; },
    ],
  });
  function sums(list, ask, s) { D.land('bush'); list.forEach((v, i) => { const y = 560 - i * 125, w = 560 - i * 130; S.box(500 - w / 2, y - 50, w, 100, 12, ['#4f8a3c', '#b98a2c', '#b4602c', '#97402c'][i]); const hide = !s.solved && (ask === -1 ? false : ask === 0 ? i < list.length - 1 : i > 0); S.text(`Level ${i + 1}`, 500, y - 16, 19, '#fff', 'center', 700); S.text(hide ? '?' : `${num(v)} kJ`, 500, y + 16, 27, '#fff', 'center', 800); }); }

  function climbPic() {
    D.land('bush'); title('One square metre of grassland, for one year'); const t = E.t;
    LADDER.forEach((id, i) => {
      const y = rung(i), v = M.energyAt(i + 1), show = i < E.n || i === 0 || (i === E.n && t > 0.8), max = 330, w = Math.max(3, max * Math.pow(10, -i));
      if (i) D.string([90, rung(i - 1)], [90, y], { ra: 44, rb: 44, width: 4, alpha: show ? 1 : 0.35 }); D.badge(id, 90, y, 44, { alpha: show || i === E.n ? 1 : 0.35 });
      if (on('labels')) S.text(SP[id].name, 146, y - 24, 18, show ? '#fff' : '#9fb4c6', 'left', 700); if (show) { S.box(146, y - 8, w, 32, 5, ['#6fbf4d', '#e0b13c', '#e08a3c', '#d8603c', '#c94040'][i]); S.text(energy(v), 146 + w + 12, y + 8, 20, '#fff', 'left', 800); }
    });
    S.text('Lost as heat', 800, 90, 21, '#ff9a7a', 'center', 800); S.text('Droppings and leftovers', 800, 610, 21, '#d8b98a', 'center', 800);
    // 100 dots: 10 go up, about 60 leave as heat, about 30 go to the decomposers.
    if (t !== null && E.n < 5 && E.n > 0) for (let i = 0; i < 100; i++) { const y0 = rung(E.n - 1) + 8, x0 = 150 + rnd(i) * 320, q = D.clamp((t - rnd(i + 200) * 0.35) / 0.65); if (q <= 0 || q >= 1) continue; const e = q * q * (3 - 2 * q), end = i < 10 ? [150 + i * 4, rung(E.n) + 8] : i < 70 ? [640 + rnd(i + 50) * 320, 120 + rnd(i + 90) * 60] : [640 + rnd(i + 50) * 320, 580], col = i < 10 ? GOLD : i < 70 ? '#ff7a5a' : '#b08a5a'; S.dot(x0 + (end[0] - x0) * e, y0 + (end[1] - y0) * e + Math.sin(q * 3.1) * -30, 6, col); }
    if (E.n > 1 || t >= 1) { S.dot(655, 330, 7, GOLD); S.text('10 in every 100 go up', 675, 330, 18, '#fff', 'left'); S.dot(655, 364, 7, '#ff7a5a'); S.text('about 60 leave as heat', 675, 364, 18, '#fff', 'left'); S.dot(655, 398, 7, '#b08a5a'); S.text('about 30 aren’t eaten or digested', 675, 398, 18, '#fff', 'left'); }
  }
  const lx = km2 => 60 + (Math.log10(Math.max(0.01, km2)) + 2) / 10.4 * 880;
  function landPic() {
    D.land('bush'); title('How much land would they need?'); const km = landNow(), fits = km <= M.PARK, y = 400;
    const pal = ['#6fbf4d', '#e0b13c', '#e08a3c', '#d8603c', '#c94040', '#a83058', '#7c2a6a', '#4a2a6a']; for (let l = 1; l <= E.lvl; l++) { const w = 90 - l * 8, yy = 330 - (l - 1) * 32; S.box(170 - w, yy - 13, w * 2, 27, 5, pal[l - 1]); S.text(`${l}`, 170, yy + 1, 16, '#fff', 'center', 800); }
    S.text(`500 hunters on level ${E.lvl}`, 330, 120, 25, '#fff', 'left', 800); S.text(`need at least ${sq(km)} km²`, 330, 166, 34, fits ? '#8dff9b' : '#ff9a7a', 'left', 800);
    const c = M.compare(km); if (c) S.text(c.n > 0.94 && c.n < 1.06 ? `about the size of ${c.name}` : `about ${c.n < 9.5 ? +c.n.toFixed(1) : num(+c.n.toPrecision(2))} times the size of ${c.name}`, 330, 212, 20, '#cfe3ee', 'left', 600);
    S.text(fits ? 'It fits in Australia’s biggest national park.' : 'Too big for Australia’s biggest national park.', 330, 256, 20, fits ? '#8dff9b' : '#ff9a7a', 'left', 700);
    S.box(60, y - 8, 880, 16, 8, 'rgba(255,255,255,.16)'); S.box(60, y - 8, Math.max(8, Math.min(880, lx(km) - 60)), 16, 8, fits ? '#6fbf4d' : '#d8603c');
    const marks = [[0.02, 'a football oval', 0], [151, 'Royal National Park', 0], [2700, 'Blue Mountains National Park', 1], [36000, 'Australia’s biggest national park', 2], [801000, 'NSW', 0], [7690000, 'Australia', 1], [149000000, 'all land on Earth', 0]];
    marks.forEach(([v, t, k]) => { const x = lx(v), yy = y + 46 + k * 38; S.line([[x, y - 14], [x, yy - 14]], v === 36000 ? GOLD : 'rgba(255,255,255,.5)', v === 36000 ? 3 : 1.5); D.label(t, x, yy, { size: 15, col: v === 36000 ? '#7a5312' : undefined }); });
    S.text('Each step along this line is many times bigger than the last.', 500, 596, 17, '#cfe3ee');
  }
  const energyTab = {
    draw(dt) { if (E.part === 0) { if (E.t !== null && E.t < 1) { E.t = Math.min(1, E.t + dt / 3.2); if (E.t >= 1) { E.n++; if (E.n < 5) E.t = null; S.render(); } } return climbPic(); } if (E.part === 1) return landPic(); return SUMS.draw(dt); },
    side() {
      const bar = partBar('epart', E.part, ['Climb the chain', 'Why so few levels?', 'Energy sums']); if (E.part === 2) return bar + SUMS.side();
      if (E.part === 0) {
        let h = bar + `<h2>How much energy gets to the top?</h2><p>The grass in one square metre of good grassland stores about <b>10 000 kJ</b> in a year. That is a bit more than a person eats in a day.</p><h3>Predict: how much ends up stored in the grasshoppers?</h3>${chips('eg', E.guess, [[9000, '9000 kJ'], [5000, '5000 kJ'], [1000, '1000 kJ']], { off: !!E.guess })}`; if (!E.guess) return h;
        if (E.n < 5) { const busy = E.t !== null && E.t < 1; h += row(btn('data-feed="1"', busy ? 'Watch the dots…' : E.n < 2 ? 'Feed the grasshoppers' : `Feed the ${SP[LADDER[E.n]].many}`, false, busy)); if (E.n > 1) h += fb(E.n === 2 && E.guess === '1000' ? 'good' : 'info', `${E.n === 2 ? (E.guess === '1000' ? 'You predicted it. ' : 'Less than you predicted. ') : ''}The ${SP[LADDER[E.n - 1]].many} store only <b>${energy(M.energyAt(E.n))}</b>. That is about a tenth of the level below.`); return h; }
        h += fb('info', 'Out of 10 000 kJ in the grass, the eagles store about <b>1 kJ</b>.') + `<h3>Where did the other nine tenths go each time?</h3>${chips('where', E.where, [['gone', 'It was used up and no longer exists'], ['heat', 'Most was used for living and left as heat. Some was never eaten or digested'], ['body', 'It is stored in the animal’s fat']], { stack: true })}`;
        if (E.where === 'heat') return h + fb('good', 'Yes. Moving, growing and staying warm all release heat to the air. Bones, fur and droppings go to the decomposers.<br><br><b>Think of it like this:</b> you get $100 a week. Rent, food and bus fares take $90, so you can give away only $10. The next person has the same problem.') + row(btn('data-epart="1"', 'Next: why so few levels?'));
        return E.where ? h + fb('bad', E.where === 'gone' ? 'Energy can’t be destroyed. It has to go somewhere. Look at the red dots.' : 'That part is the tenth that <b>does</b> get passed on.') : h;
      }
      const t = topNow(), n = Object.keys(E.seen).length;
      let h = bar + `<h2>Why not ten levels?</h2><p>Imagine a hunter the size of a lion. It needs about 5 kg of meat a day, and it catches about 1 in 10 of the animals on the level below. A healthy population needs about <b>500</b> of them.</p><h3>Predict: what is the highest level with enough food for them in Australia’s biggest national park?</h3>${chips('best', E.best, [4, 5, 6, 8, 10].map(v => [v, `Level ${v}`]), { off: E.best !== null })}`; if (E.best === null) return h;
      h += `<h3>Test it</h3><p class="small">Put the hunters on level:</p>${chips('lvl', E.lvl, [3, 4, 5, 6, 7, 8].map(v => [v, String(v)]))}<p class="small">Passed on at each level:</p>${chips('pass', E.pass, [[0.05, '5%'], [0.1, '10%'], [0.2, '20%']])}<p class="small">Plants:</p>${chips('plants', E.plants, [[1, 'Normal grassland'], [10, '10 times the energy']])}<p class="small muted">To be sure of a limit, find the last level that fits and the first one that doesn’t.</p>`;
      h += LANDGOALS.map(([g, ok], i) => `<div class="goal ${ok() ? 'done' : ''}">${ok() ? '✓' : '☐'} ${g}.${ok() ? ` <b>${i === 0 ? 'Level 5' : i === 1 ? 'Only one more: level 6' : `Level ${ok()}`}</b>` : ''}</div>`).join(''); if (n < 3) return h;
      h += `<h3>So why are food chains short?</h3>${chips('end', E.end, [['big', 'Because big animals are lazy'], ['energy', 'Because so little energy is left that the top hunters would need far too much land'], ['plants', 'Because there aren’t enough plants on Earth']], { stack: true })}`;
      if (E.end === 'energy') return h + fb('good', 'Yes. Ten times as much plant food buys only <b>one</b> more level, because each level passes on just a tenth.') + `<table class="t"><tr><th>Real place</th><th>Levels in its longest usual chains</th></tr><tr><td>African savanna</td><td>3 or 4</td></tr><tr><td>Lakes</td><td>about 3 to 5</td></tr><tr><td>Arctic and Antarctic seas</td><td>5, sometimes 6</td></tr></table><p class="small">Sea chains can be longer. They start with tiny algae, so there is room for more steps, and most of the animals are cold-blooded, so they waste less energy as heat. Scientists think other things limit chains too. Bigger lakes have longer chains, and a top hunter with few animals to spare is the first to vanish after a bad year.</p>` + row(btn('data-epart="2"', 'Next: energy sums'));
      return E.end ? h + fb('bad', E.end === 'plants' ? 'You tried ten times the plants. How many more levels did it buy?' : 'Look at what happened to the land they need at each level.') : h;
    },
    click(d) {
      if (d.epart) { E.part = +d.epart; resetE(); E.tried = {}; return; } if (E.part === 2) return SUMS.click(d);
      if (d.eg) { E.guess = d.eg; E.n = 1; } if (d.feed && (E.t === null || E.t >= 1) && E.n < 5) E.t = 0; if (d.where) E.where = d.where;
      if (d.best) E.best = +d.best; if (d.lvl) E.lvl = +d.lvl; if (d.pass) E.pass = +d.pass; if (d.plants) E.plants = +d.plants; if (d.end) E.end = d.end; if ((d.lvl || d.pass || d.plants) && E.best !== null) mark();
    },
    input(e) { if (E.part === 2) SUMS.input(e); },
  };

  // ---- 3. Pull a string ------------------------------------------------------------------------------------------------------------
  const WP = { grass: [330, 566], gum: [800, 566], kangaroo: [110, 428], mouse: [330, 428], hopper: [570, 428], caterpillar: [840, 428], dingo: [90, 246], lizard: [640, 282], kookaburra: [890, 262], snake: [430, 226], eagle: [250, 108] };
  const LV = { grass: 1, gum: 1, kangaroo: 2, mouse: 2, hopper: 2, caterpillar: 2, dingo: 3, lizard: 3, kookaburra: '3–4', snake: '3–4', eagle: '3–5' };
  const YEARS = 12, FRAMES = YEARS * 10;
  // Draws the web with every species at its amount. from: species that were changed. y: years since.
  function web(x, o) {
    o = o || {}; const d = o.steps || {}, r = i => 20 + 21 * Math.sqrt(Math.min(2.2, x[i]));
    M.LINKS.forEach(([a, b]) => { const near = d[a] !== undefined ? Math.max(d[a], d[b]) : 9, q = o.t === undefined ? 0 : Math.max(0, 1 - Math.abs(o.t - near * 0.9) / 0.9), dead = !x[a] || !x[b], lit = o.focus && (a === o.focus || b === o.focus); D.string(WP[a], WP[b], { ra: r(a) + 2, rb: r(b) + 2, pluck: q, width: 2 + 1.6 * Math.min(1.6, x[a] * x[b]) + (lit ? 2 : 0), col: q > 0.05 || lit ? GOLD : '#d9c998', alpha: dead ? 0.15 : o.focus && !lit ? 0.3 : 0.85 }); });
    M.ids.forEach(i => { const gone = !x[i], k = M.trend(x[i]); D.badge(i, ...WP[i], r(i), { alpha: gone ? 0.28 : 1, ring: (o.from || []).includes(i) ? '#ff7a4a' : k === 'up' ? '#4fc46a' : k === 'down' ? '#e2705a' : '#8a7a5a', width: (o.from || []).includes(i) || k !== 'same' ? 6 : 3 });
      const yy = WP[i][1] + r(i) + 13, t = on('numbers') && o.show !== false ? (gone ? 'gone' : `${k === 'up' ? '▲ ' : k === 'down' ? '▼ ' : ''}${Math.round(x[i] * 100)}%`) : ''; if (on('labels') || t || on('levels')) D.label([on('labels') ? SP[i].name : '', on('levels') ? `(level ${LV[i]})` : '', t].filter(Boolean).join(' '), WP[i][0], yy, { size: 14, col: t && k === 'up' ? '#1d6a34' : t && k === 'down' ? '#8f2f22' : undefined }); });
  }
  const PULLS = [['dingo', 'Dingoes'], ['snake', 'Brown snakes'], ['mouse', 'Hopping mice'], ['hopper', 'Grasshoppers'], ['caterpillar', 'Caterpillars'], ['kangaroo', 'Kangaroos'], ['lizard', 'Bearded dragons'], ['kookaburra', 'Kookaburras'], ['eagle', 'Eagles'], ['rain', 'The rain (all plants)']];
  const SIZE = { less: ['A little less (−20%)', 0.8], half: ['Half', 0.5], none: ['All gone', 0], more: ['Half as many again (+50%)', 1.5] };
  const RAIN = { less: ['A bit dry', 0.8], half: ['Drought', 0.5], more: ['Good rain', 1.3] };
  const W = {}; const resetW = keep => Object.assign(W, { who: null, size: null, ask: [], guess: {}, run: null, y: 0, going: false, focus: null, seen: keep ? W.seen : {} }); resetW();
  const srcs = () => (W.who === 'rain' ? ['grass', 'gum'] : [W.who]);
  function setAsk() { W.ask = []; W.guess = {}; if (!W.who) return; const s = M.steps(srcs()); [1, 2, 3].forEach(k => { const o = M.ids.filter(i => s[i] === k); if (o.length) W.ask.push(S.shuffle(o)[0]); }); if (W.ask.length < 3) { const o = S.shuffle(M.ids.filter(i => s[i] > 0 && !W.ask.includes(i))); W.ask.push(...o.slice(0, 3 - W.ask.length)); } }
  const last = () => W.run[W.run.length - 1], TW = { up: '▲ up', down: '▼ down', same: 'about the same' };
  const because = (x, id) => {
    const r = M.reasons(x, id), t = M.trend(x[id]), say = p => p.kind === 'food' ? `${x[p.who] > 1 ? 'more' : p.who === 'grass' ? 'less' : 'fewer'} ${SP[p.who].many} to eat` : `${x[p.who] > 1 ? 'more' : 'fewer'} ${SP[p.who].many} eating ${id === 'grass' ? 'it' : 'them'}`; if (!r.length) return '';
    const other = M.pushes(x, id).filter(p => (t === 'up' ? p.v < -0.06 : p.v > 0.06)).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0];
    return r.slice(0, 2).map(say).join(', and ') + (other ? ` (even though there ${other.who === 'grass' ? 'is' : 'are'} ${say(other)})` : '');
  };
  function endPull() { W.y = YEARS; W.going = false; const x = last(), changed = M.ids.filter(i => M.trend(x[i]) !== 'same'), s = M.steps(srcs()); W.focus = null;
    if (W.size === 'less') W.seen.small = true; if (changed.length >= 9) W.seen.many = true; if (changed.some(i => s[i] >= 2 && M.trend(x[i]) === 'up')) W.seen.far = true; if (W.size === 'none' && changed.length <= 5) W.seen.few = true; }
  const PGOALS = [['small', 'Make a small change (20%). Does anything else move?'], ['far', 'Make a species go up without touching its neighbours'], ['many', 'Find a change that moves at least 9 of the 11 species'], ['few', 'Remove a species completely, but move 5 species or fewer (count the one you removed)']];
  function lines(ids, y) { const g = { x: 640, y: 40, w: 340, h: 150 }; S.box(g.x - 12, g.y - 14, g.w + 26, g.h + 44, 10, 'rgba(8,16,24,.88)'); [0, 1, 2].forEach(v => { const yy = g.y + g.h - g.h * v / 2; S.line([[g.x + 34, yy], [g.x + g.w, yy]], v === 1 ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.18)', 1, v === 1 ? [5, 5] : null); S.text(`${v * 100}%`, g.x + 28, yy, 13, '#cfe3ee', 'right'); });
    const col = ['#ffd166', '#6fd0ff', '#ff9a7a', '#9be07a']; ids.forEach((id, k) => { const pts = W.run.slice(0, Math.round(y * 10) + 1).map((x, i) => [g.x + 34 + (g.w - 34) * i / FRAMES, g.y + g.h - g.h * Math.min(2, x[id]) / 2]); if (pts.length > 1) S.line(pts, col[k], 3); S.text(SP[id].name.split(' ').pop(), g.x + 60 + k * 82, g.y + g.h + 17, 13, col[k], 'center', 700); }); }
  const pull = {
    draw(dt) {
      if (W.going) { W.y = Math.min(YEARS, W.y + dt * 1.5); if (W.y >= YEARS) { endPull(); S.render(); } }
      D.land('bush', W.who === 'rain' && W.run && W.size !== 'more' ? 0.8 : 0); title(W.run ? `${W.who === 'rain' ? RAIN[W.size][0] : `${cap(SP[W.who].many)}: ${low(SIZE[W.size][0])}`}. Year ${Math.floor(W.y)}` : 'A grassland in balance');
      const usualX = {}; M.ids.forEach(i => { usualX[i] = 1; }); const x = W.run ? W.run[Math.min(W.run.length - 1, Math.round(W.y * 10))] : usualX;
      web(x, { from: W.who ? srcs() : [], steps: W.who ? M.steps(srcs()) : {}, t: W.going ? W.y : undefined, focus: W.focus });
      if (W.run && on('graph')) lines([W.who === 'rain' ? 'grass' : W.who].concat(W.ask).slice(0, 4), W.y);
    },
    side() {
      let h = '<h2>Pull a string</h2>';
      if (!W.run) {
        h += `<p>A food web is like a spider’s web. Touch one thread, and the others shake. 100% means the usual number.</p><h3>1. What will you change?</h3><div class="chips">${PULLS.map(([k, t]) => `<button type="button" class="chip small" data-who="${k}" aria-pressed="${W.who === k}">${t}</button>`).join('')}</div>`; if (!W.who) return h + goals();
        h += `<h3>2. By how much?</h3>${chips('size', W.size, Object.entries(W.who === 'rain' ? RAIN : SIZE).map(([k, v]) => [k, v[0]]))}`; if (!W.size) return h;
        h += `<h3>3. Predict: what will happen to these?</h3>${W.ask.map(i => `<div class="guess"><b>${SP[i].name}</b><div class="chips">${[['up', '▲ Up'], ['down', '▼ Down'], ['same', 'Same']].map(([v, t]) => `<button type="button" class="chip small" data-g="${i}:${v}" aria-pressed="${W.guess[i] === v}">${t}</button>`).join('')}</div></div>`).join('')}<p class="small muted">Follow the arrows one step at a time. At each step, ask: does it have more or less food? Are there more or fewer things that eat it?</p>`;
        return h + row(btn('data-go="1"', 'Pull the string', false, W.ask.some(i => !W.guess[i])));
      }
      if (W.going) return h + '<p>Watch the strings shake. The change starts at the orange ring and spreads outwards.</p><p class="small muted">Green ring: more than usual. Red ring: fewer than usual.</p>' + row(btn('data-skip="1"', 'Skip to year 12', true));
      const x = last(), s = M.steps(srcs()), list = M.ids.filter(i => !srcs().includes(i)).sort((a, b) => s[a] - s[b]), right = W.ask.filter(i => W.guess[i] === M.trend(x[i])).length, moved = list.filter(i => M.trend(x[i]) !== 'same').length;
      h += fb(right === W.ask.length ? 'good' : 'info', `You predicted <b>${right} of ${W.ask.length}</b>. The change moved <b>${moved}</b> other species.`) + `<table class="t"><tr><th>Species</th><th>Year 12</th><th>Why</th></tr>${list.map(i => { const t = M.trend(x[i]); return `<tr><td>${W.ask.includes(i) ? (W.guess[i] === t ? '✓ ' : '✗ ') : ''}${SP[i].name}</td><td class="${t}">${t === 'same' ? 'same' : `${t === 'up' ? '▲' : '▼'} ${Math.round(x[i] * 100)}%`}</td><td>${because(x, i)}</td></tr>`; }).join('')}</table>`;
      if (W.size === 'less' || W.size === 'half') h += fb('info', 'The effect usually gets weaker further along the web, but it doesn’t stop at the neighbours.');
      return h + row(btn('data-new="1"', 'Change something else'), btn('data-replay="1"', 'Watch it again', true)) + goals();
    },
    press(x, y) { const id = hit(WP, x, y, 46); if (W.run && !W.going) W.focus = W.focus === id ? null : id || null; else if (!W.run && id && PULLS.some(p => p[0] === id)) { W.who = id; W.size = null; setAsk(); } },
    click(d) {
      if (d.who) { W.who = d.who; W.size = null; setAsk(); } if (d.size) W.size = d.size; if (d.g) { const [i, v] = d.g.split(':'); W.guess[i] = v; }
      if (d.go) { const o = { years: YEARS }; if (W.who === 'rain') o.sun = RAIN[W.size][1]; else o.hold = { [W.who]: SIZE[W.size][1] }; W.run = M.run(o); W.y = 0; W.going = true; }
      if (d.skip) endPull(); if (d.replay) { W.y = 0; W.going = true; } if (d.new) resetW(true);
    },
  };
  const goals = () => { const n = PGOALS.filter(g => W.seen[g[0]]).length; return `<h3>Things to find (${n} of 4)</h3>${PGOALS.map(([k, t]) => `<div class="goal ${W.seen[k] ? 'done' : ''}">${W.seen[k] ? '✓' : '☐'} ${t}</div>`).join('')}` + (n === 4 ? S.finished('you found all four', 'In a food web, everything is joined, even species that never meet.').replace(/<div class="row">.*$/, '') + row(btn('data-mode="predict"', 'Next: predict and test')) : ''); };

  // ---- 4. Predict and test ----------------------------------------------------------------------------------------------------------
  const RUN = { dingo: M.run({ years: YEARS, hold: { dingo: 0 } }), mouse: M.run({ years: YEARS, hold: { mouse: 0.5 } }), dry: M.run({ years: YEARS, sun: 0.5 }), gone: M.run({ years: YEARS, hold: { mouse: 0 } }), small: M.run({ years: YEARS, hold: { mouse: 0 }, ids: ['grass', 'mouse', 'snake'], links: [['grass', 'mouse', 1, 0.5], ['mouse', 'snake', 1, 0.5]] }) };
  const at = (r, p) => r[Math.min(r.length - 1, Math.round(p * FRAMES))];
  const big = (k, from) => (g, s) => { D.land('bush', k === 'dry' && s.p > 0 ? 0.8 : 0); web(at(RUN[k], s.p > 0 ? s.p : 0), { from: s.p > 0 ? from : [], steps: s.p > 0 ? M.steps(from) : {}, t: s.on ? s.p * YEARS : undefined }); if (s.p > 0) S.text(`Year ${Math.floor(s.p * YEARS)}`, 976, 70, 24, '#fff', 'right', 800); };
  function smallWeb(p) {
    const a = at(RUN.small, p), b = at(RUN.gone, p); D.land('bush'); S.text('Simple web', 200, 90, 23, '#fff', 'center', 800); S.text('Bigger web', 680, 90, 23, '#fff', 'center', 800); S.line([[380, 80], [380, 610]], 'rgba(255,255,255,.3)', 2);
    const draw = (pos, links, x) => { const r = i => 18 + 24 * Math.sqrt(Math.min(1.6, x[i])); links.forEach(([f, e]) => D.string(pos[f], pos[e], { ra: r(f), rb: r(e), alpha: x[f] && x[e] ? 0.9 : 0.15 })); Object.keys(pos).forEach(i => { D.badge(i, ...pos[i], r(i), { alpha: x[i] ? 1 : 0.25, ring: i === 'mouse' ? '#ff7a4a' : undefined, width: i === 'snake' || i === 'mouse' ? 6 : 3 }); D.label(`${SP[i].name} ${x[i] ? Math.round(x[i] * 100) + '%' : 'gone'}`, pos[i][0], pos[i][1] + r(i) + 14); }); };
    draw({ grass: [200, 540], mouse: [200, 370], snake: [200, 190] }, [['grass', 'mouse'], ['mouse', 'snake']], a);
    draw({ grass: [520, 540], gum: [860, 540], mouse: [480, 370], hopper: [660, 390], caterpillar: [870, 370], snake: [560, 190], lizard: [770, 230] }, [['grass', 'mouse'], ['grass', 'hopper'], ['gum', 'caterpillar'], ['hopper', 'lizard'], ['caterpillar', 'lizard'], ['mouse', 'snake'], ['lizard', 'snake']], b);
  }
  function serengeti(p) {
    D.land('savanna'); const q = p, w = 0.45 + 0.75 * D.clamp(q / 0.35), g = 1.15 - 0.4 * D.clamp((q - 0.25) / 0.25), f = 1.1 - 0.7 * D.clamp((q - 0.45) / 0.25), t = 0.6 + 0.6 * D.clamp((q - 0.65) / 0.35);
    const N = [['wildebeest', 'Wildebeest', 170, 230, w], ['grass', 'Dry grass left over', 390, 440, g], ['fire', 'Grass fires', 610, 230, f], ['acacia', 'Trees', 830, 440, t]];
    N.forEach(([, , x, y, v], i) => { if (i < 3) { const n = N[i + 1]; D.string([x, y], [n[2], n[3]], { ra: 40 + 32 * v, rb: 40 + 32 * n[4], width: 5, dash: [10, 8], alpha: q > i * 0.2 ? 1 : 0.2 }); } }); N.forEach(([id, n, x, y, v], i) => { D.badge(id, x, y, 38 + 32 * v, id === 'fire' ? { top: '#5a4040', fill: '#3a2a30' } : {}); D.label(n, x, y + 58 + 32 * v, { size: 18 }); });
    S.text(q < 0.02 ? 'Early 1960s' : q < 0.99 ? 'The years go by…' : 'Decades later', 500, 85, 23, '#fff', 'center', 800);
  }
  const UDS = [['up', 'More'], ['down', 'Less'], ['same', 'No change']];
  const predict = P.predict({
    title: 'Predict and test', next: ['Next: play Savanna Rivals', 'game'], done: ['you tested five changes', 'Effects travel along the web, sometimes to species that never meet. Bigger webs cope better, and top hunters often feel a change last.'],
    rounds: [
      { title: 'No more dingoes', secs: 8, intro: 'All the dingoes are removed from this grassland to protect sheep. Dingoes don’t eat grass.', ask: 'what will happen to the amount of grass?', options: UDS, right: 'down', draw: big('dingo', ['dingo']), saw: `Kangaroos went up to about ${Math.round(at(RUN.dingo, 1).kangaroo * 100)}% of usual, and the grass went down to about ${Math.round(at(RUN.dingo, 1).grass * 100)}%.`, why: [['roo', 'With fewer hunters, there are more kangaroos, and they eat more grass'], ['dung', 'Dingo droppings feed the grass', 'Droppings do help plants a little. But look at which animal changed the most.'], ['sheep', 'Dingoes eat the grass eaters’ food', 'Look at the arrows. What does a dingo eat?']], whyRight: 'roo', because: 'A top hunter protects plants it never touches. Scientists have a name for an effect that runs down the levels like this: a <b>trophic cascade</b>. It is one reason that removing dingoes is argued about in Australia.' },
      { title: 'Half the hopping mice', secs: 8, intro: 'Feral cats move in and halve the number of hopping mice. Bearded dragons don’t eat mice, and mice don’t eat bearded dragons.', ask: 'what will happen to the number of bearded dragons?', options: UDS, right: 'up', draw: big('mouse', ['mouse']), saw: `Brown snakes fell to about ${Math.round(at(RUN.mouse, 1).snake * 100)}%, and bearded dragons rose to about ${Math.round(at(RUN.mouse, 1).lizard * 100)}%.`, why: [['food', 'The dragons ate the mice’s grass', 'Look at the arrows. Dragons eat insects.'], ['snake', 'There were fewer snakes, so fewer dragons were eaten'], ['cat', 'The cats were kind to dragons', 'The model only changed the mice. What else eats both?']], whyRight: 'snake', because: 'The mice and the dragons never meet, but they share a hunter. Real cats would eat dragons as well, so the real result might be different. To predict it, you would add the cats to the web.' },
      { title: 'A long drought', secs: 9, intro: 'It stops raining for years. Watch the plants, and watch the eagles at the top.', ask: 'when will the eagles feel it?', options: [['now', 'Straight away, at the same time as the plants'], ['later', 'Later than the plants'], ['never', 'Never, because eagles don’t eat plants']], right: 'later', draw: big('dry', ['grass', 'gum']), saw: 'The plants dropped quickly. The eagles kept going for a while, then they went down too.', why: [['step', 'The shortage has to pass up one level at a time'], ['fly', 'Eagles can fly to find water', 'Some real eagles would move away. But in the model they stayed, and they still felt it late.'], ['old', 'Eagles store grass for later', 'Eagles don’t eat grass.']], whyRight: 'step', because: 'Each level has to run short before the next one does. Eagles also live a long time and breed slowly, so their numbers change slowly, and they take longer to come back.' },
      { title: 'Simple web, bigger web', secs: 8, intro: 'Here are two places with brown snakes. In one, the snakes eat only mice. In the other, they eat mice and bearded dragons. A disease kills <b>all</b> the mice in both.', ask: 'where will the snakes do better?', options: [['small', 'In the simple web'], ['big', 'In the bigger web'], ['both', 'The same in both']], right: 'big', draw: (g, s) => smallWeb(s.p), saw: 'In the simple web, the snakes died out. In the bigger web, their numbers fell a lot, but some survived.', why: [['other', 'They had something else to eat'], ['room', 'There was more space', 'Both places have the same space. Count the arrows going into each snake.'], ['luck', 'It was only luck', 'Run it again and you will get the same result.']], whyRight: 'other', because: '<b>Think of it like this:</b> if your street has one shop and it closes, you are in trouble. If there are five, you walk to the next one. An ecosystem with more kinds of living things (more <b>biodiversity</b>) usually copes better with change.' },
      { title: 'The Serengeti: a true story', secs: 10, intro: 'For decades a virus called rinderpest killed wildebeest in East Africa. In the 1960s, vaccinating farm cattle got rid of it. Wildebeest went from about 250 000 to more than 1.3 million. They eat grass, not trees.', ask: 'what happened to the number of trees over the next few decades?', options: UDS.map(([k, t]) => [k, k === 'up' ? 'More trees' : k === 'down' ? 'Fewer trees' : t]), right: 'up', draw: (g, s) => serengeti(s.p), saw: 'There were more trees. A vaccine for cows grew trees.', why: [['fire', 'More grass was eaten, so there were fewer fires, and young trees survived'], ['seed', 'Wildebeest planted the trees', 'They didn’t need to. Look at the step between the grass and the trees.'], ['shade', 'Wildebeest like shade', 'That doesn’t make trees grow. What did all that grass eating change?']], whyRight: 'fire', because: 'Long, dry grass is fuel. The wildebeest ate it, so fires burned less land. Notice that the last two links aren’t feeding links, so you wouldn’t find them in a food web. Real ecosystems are joined in other ways too.' },
    ],
  });

  S.start({ modes: { start: window.Lesson.tab(intro, ['Next: draw a web', 'data-mode="draw"']), draw, energy: energyTab, pull, predict, game: window.SavannaGame(url) } });
})();
