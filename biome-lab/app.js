// Biomes and Habitats Lab. The page: walkthrough, grow a biome, read the climate, find a safe spot, swap homes, survey a shore, mystery creatures.
(function () {
  'use strict';
  const M = window.BiomeModel, C = window.BiomeCases, D = window.BiomeDraw, S = window.Stage, K = window.Kit;
  const { chips, fb, btn, row } = window.Poe, { chip, title, quiz, clamp, ease } = K, url = new URLSearchParams(location.search);
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]), low = s => s[0].toLowerCase() + s.slice(1);
  const caseAt = (mode, max) => (url.get('mode') === mode ? clamp(Math.round(+url.get('case')) || 1, 1, max) - 1 : 0), signed = v => String(Math.round(v)).replace('-', '−');
  const bar = t => { S.box(0, 0, 1000, 56, 0, 'rgba(8,16,30,.72)'); title(t); }, night = b => [0.62, 0.32, 0, 0, 0.12, 0.6][b];
  const done = (h, p) => `<div class="done"><h3>${h}</h3><p>${p}</p></div>`;

  // ---- Start here ------------------------------------------------------------------------------------------------------
  const desert = t => { D.scene('desert', 0, 0, 1000, 640, { r: 0 }); bar(t); };
  const intro = [
    { t: 'Meet the hopping mouse', p: '<p>This is a spinifex hopping mouse. It lives in the Australian desert, where it can be 40 °C in the shade and hardly ever rains.</p><p>It weighs about as much as a chicken egg, or less. So how does it stay alive out there?</p>', fig: (g, t) => { desert('A very hot day near Alice Springs'); D.thing('hopper2', 480, 470 - Math.abs(Math.sin(t * 2.4)) * 36, 110); } },
    { t: 'Biome or habitat?', p: '<p>A <b>biome</b> is a huge region with a similar climate, plants and animals. The mouse’s biome is <b>desert</b>.</p><p>A <b>habitat</b> is the particular place where something lives. The mouse’s habitat includes the sand it feeds on and its <b>burrow</b>.</p><p>Think of a biome as a whole suburb. A habitat is one house in it.</p>',
      fig: () => { desert('One biome, and a habitat inside it'); K.oval(660, 560, 130, 50, '#6b3216'); K.oval(660, 566, 116, 40, '#43200f'); K.tube([[470, 452], [500, 500], [570, 545]], '#43200f', 34); D.thing('hopper2', 660, 560, 46); chip('BIOME: the whole desert', 270, 130, { size: 24, col: '#a54f28' }); chip('HABITAT: its burrow and the sand nearby', 660, 622, { size: 19, col: '#2f6b3a' }); },
      ask: ['A frog lives in one pond in a rainforest. What is the pond?', ['Its biome', 'Its habitat'], 1, 'The rainforest is the biome. The pond is the frog’s habitat.'] },
    { t: 'Every place sets problems', p: '<p>The bars show how the mouse is going. Watch what happens if it sits in the sun at midday.</p>', fig: (g, t) => { const p = Math.min(1, t / 7); desert('Sitting in the sun'); D.thing('hopper2', 480, 460, 105); D.glow(480, 440, 220, '255,120,40', 0.45 * p); D.meter(60, 90, 270, 'Coolness', 1 - 0.97 * p); D.meter(670, 90, 270, 'Water', 0.9 - 0.5 * p, 0.25, '#4aa8e0'); if (p >= 1) chip('Too hot! Back to the burrow.', 480, 590, { size: 22, col: '#b3401e' }); },
      ask: ['Which problem gets it first?', ['Running out of water', 'Getting too hot'], 1, 'Its water dropped too, but the heat got to it first. Heat and dryness are the two big problems in a hot desert.'] },
    { t: 'Features solve problems', p: '<p>An <b>adaptation</b> is a feature that helps a living thing survive and reproduce where it lives.</p><p>To explain one, use three steps:</p><ol><li><b>Name the feature:</b> the mouse makes very concentrated urine.</li><li><b>Name the problem:</b> there is hardly any water.</li><li><b>Join them with “so”:</b> it loses very little water, <b>so</b> it doesn’t dry out.</li></ol>',
      fig: () => { desert('Feature, problem, so'); D.thing('hopper2', 500, 190, 78); [['1. Feature', 'very concentrated urine', '#2f6b3a'], ['2. Problem', 'hardly any water', '#a54f28'], ['3. So…', 'it doesn’t dry out', '#24689c']].forEach(([a, b, k], i) => { const x = 175 + i * 325; S.box(x - 150, 330, 300, 120, 16, k); S.text(a, x, 366, 25, '#fff', 'center', 800); S.text(b, x, 412, 21, '#fff'); if (i) S.text('›', x - 162, 388, 40, '#fff'); }); } },
    { t: 'Three kinds of adaptation', p: '<ul><li><b>Structural:</b> a body part or shape, such as thick fur.</li><li><b>Behavioural:</b> something it does, such as hiding in a burrow.</li><li><b>Physiological:</b> how its body works on the inside, such as making concentrated urine.</li></ul>',
      fig: () => { desert('What it has, what it does, how it works inside'); [['Structural', 'big ears hear', 'danger coming'], ['Behavioural', 'comes out', 'only at night'], ['Physiological', 'very concentrated', 'urine']].forEach(([a, b, d], i) => { const x = 180 + i * 320; S.box(x - 145, 110, 290, 400, 18, 'rgba(8,16,30,.72)'); S.text(a, x, 146, 24, K.GOLD, 'center', 800); if (i === 1) { S.dot(x + 74, 210, 24, '#f7f2d0'); S.dot(x + 64, 204, 21, '#1a2433'); } D.thing('hopper2', x, 290, 78); if (i === 2) { S.dot(x - 12, 316, 13, '#d5763f'); S.dot(x - 24, 380, 4, '#ffd166'); } S.text(b, x, 446, 21); S.text(d, x, 474, 21); }); },
      ask: ['The mouse sleeps in its burrow all day. Which kind is that?', ['Structural', 'Behavioural', 'Physiological'], 1, 'It is something the mouse <b>does</b>, so it is behavioural.'] },
    { t: 'They can’t change on purpose', p: '<p>If you move a mouse somewhere cold, it can’t decide to grow thicker fur to suit the place.</p><p>Adaptations develop over <b>many generations</b>. Animals that happen to have a helpful feature survive more often and pass it on.</p><p>In this lab, <b>you</b> will swap the features. The animal never does it for itself.</p>',
      fig: () => { D.scene('tundra', 0, 0, 1000, 640, { r: 0 }); bar('The wrong place'); D.thing('hopper2', 480, 460 + Math.sin(S.clock * 40) * 1.6, 100); chip('It can’t just decide to grow a coat', 480, 590, { size: 22 }); } },
    { t: 'You are ready', p: '<p>First you will find out what makes a biome. Then you will look for safe spots inside one. After that, you get to send things to the wrong place.</p><p>Make a prediction before each test. A wrong one is fine. It shows you what to look for.</p>', fig: () => { ['desert', 'tropical', 'tundra', 'savanna'].forEach((id, i) => { D.scene(id, 8 + (i % 2) * 496, 64 + Math.floor(i / 2) * 288, 488, 280); }); title('Where will you go first?'); [['koala', 252, 230], ['fox', 748, 282], ['cactus', 252, 480], ['hopper2', 748, 500]].forEach(a => D.thing(a[0], a[1], a[2], 70)); } },
  ];

  // ---- 1. Grow a biome ---------------------------------------------------------------------------------------------------
  const G = { t: null, r: null, p: 0, on: false, seen: {}, ice: false }, key = (t, r) => t + '-' + r, boxes = M.TEMPS.flatMap(t => M.RAINS.map(r => key(t.k, r.k)));
  const nSeen = () => boxes.filter(k => G.seen[k]).length, whole = () => nSeen() === 12, now = () => (G.ice ? { res: {}, biome: 'ice' } : G.t && G.r ? M.box(G.t, G.r) : null);
  const ORDER = ['spinifex', 'conifer', 'grass', 'rain', 'moss', 'gum', 'sav', 'beech'], FAIL = { cold: 0.36, warm: 0.7, dry: 0.44, season: 0.55, shade: 0.72, crowd: 0.68 };
  const plantsIn = r => { const w = M.winners(r); return w.length ? list(w.map(k => low(M.PLANTS.find(p => p.k === k).name) + 's')).replace('grasss', 'grass').replace('spinifexs', 'spinifex').replace('shrubss', 'shrubs').replace('myrtle beechs', 'myrtle beech trees') : 'nothing at all'; };
  const boxAt = i => [676 + (i % 3) * 106, 116 + Math.floor(i / 3) * 126];
  const growMode = {
    draw(dt) {
      const o = now(); if (G.on) { G.p = Math.min(1, G.p + dt / 6.5); if (G.p >= 1) { G.on = false; if (G.ice) G.iceSeen = true; else G.seen[key(G.t, G.r)] = true; S.render(); } }
      const T = M.TEMPS.find(x => x.k === G.t), grown = o && G.p > 0; D.scene('bare', 8, 56, 584, 576);
      if (o) { const b = G.p > 0.86 ? (G.p - 0.86) / 0.14 : 0; if (G.ice) { S.ctx.save(); D.scene('ice', 8, 56, 584, 576); S.ctx.restore(); } else if (G.t === 'freezing') { S.box(8, 56, 584, 576, 12, 'rgba(225,238,247,.35)'); }
        const tags = []; S.ctx.save(); S.ctx.beginPath(); S.ctx.rect(8, 56, 584, 576); S.ctx.clip();
        if (grown) ORDER.forEach((k, i) => { const x = 46 + i * 72.5, why = o.res[k] || 'cold', big = ['grass', 'spinifex', 'moss'].includes(k) ? 1.35 : 1.25, y = 500 + (i % 2) * 76; if (b >= 1) return;
          if (why === 'lives') D.plant(k, x, y, big, clamp((G.p - 0.08) / 0.7), 0); else { const f = FAIL[why], g = clamp((Math.min(G.p, f) - 0.08) / 0.7), d = clamp((G.p - f) / 0.12); D.plant(k, x, y, big, G.ice ? 0 : Math.max(0.12, g), d); if (d > 0.4 && S.on('labels')) tags.push([M.WHY[G.ice ? 'cold' : why], x, y + 24]); } });
        else ORDER.forEach((k, i) => S.dot(46 + i * 72.5, 500 + (i % 2) * 76, 5, '#4a3524'));
        S.ctx.restore(); tags.forEach(([t, x, y]) => chip(t, x, y, { size: 12.5, col: 'rgba(120,50,20,.92)' }));
        if (grown && !G.ice && b < 1 && G.r !== 'low' && G.on) for (let i = 0; i < (G.r === 'high' ? 90 : 30); i++) { const x = 12 + K.rnd(i) * 570, y = 60 + ((K.rnd(i + 50) * 560 + S.clock * 620) % 560); S.line([[x, y], [x - 3, y + 14]], G.t === 'freezing' || G.t === 'cold' ? 'rgba(255,255,255,.6)' : 'rgba(170,215,245,.55)', 1.6); }
        if (b > 0) { D.scene(o.biome, 8, 56, 584, 576, { alpha: b }); if (S.on('labels') && whole()) chip(M.BIOMES[o.biome].name, 300, 600, { size: 24, col: '#2f6b3a' }); }
      }
      title(!o ? 'Eight kinds of seed are ready to plant' : G.ice ? 'Inland Antarctica' : `${T.name} with ${G.r} rain`);
      if (S.on('numbers') && o) chip(G.ice ? 'about −28 °C in summer, about 50 mm a year' : `${T.about}, ${M.RAINS.find(r => r.k === G.r).mm} mm of rain a year`, 300, 84, { size: 16 });
      S.box(604, 56, 388, 576, 12, 'rgba(255,255,255,.07)'); M.RAINS.forEach((r, i) => S.text(r.name, 720 + i * 106, 88, 17, '#a5d4f5', 'center', 700)); S.text('Rain ›', 640, 88, 15, '#a5d4f5', 'center', 700);
      M.TEMPS.forEach((t, i) => S.text(t.name, 640, 172 + i * 126, 15, '#ffc09a', 'center', 700));
      boxes.forEach((k, i) => { const [x, y] = boxAt(i), [t, r] = k.split('-'), here = !G.ice && t === G.t && r === G.r; if (here) S.box(x - 4, y - 4, 106, 122, 13, K.GOLD); S.box(x, y, 98, 114, 10, '#16283a'); if (G.seen[k]) { const b = M.box(t, r); D.scene(b.biome, x, y, 98, 114, { r: 10, top: 0.8 }); if (whole() && S.on('labels')) { S.box(x, y + 80, 98, 34, 8, 'rgba(8,16,30,.8)'); M.BIOMES[b.biome].name.split(' ').forEach((w, n, a) => S.text(w, x + 49, y + 97 + (n - (a.length - 1) / 2) * 14, 13, '#fff', 'center', 700)); } } else S.text('?', x + 49, y + 58, 34, 'rgba(255,255,255,.35)', 'center', 800); });
    },
    press(x, y) { if (G.on) return; boxes.forEach((k, i) => { const [a, b] = boxAt(i); if (x > a && x < a + 98 && y > b && y < b + 114) { const [t, r] = k.split('-'); Object.assign(G, { t, r, ice: false, p: G.seen[k] ? 1 : 0 }); } }); },
    side() {
      const o = now(), n = nSeen(); let h = `<p class="small muted">You have filled ${n} of 12 boxes.</p><h2>Grow a biome</h2><p>Choose a temperature and an amount of rain. Then plant all eight kinds of seed and see which ones can live there.</p>`;
      h += `<h3>Temperature</h3>${chips('temp', G.ice ? null : G.t, M.TEMPS.map(t => [t.k, t.name]), { off: G.on })}<h3>Rain</h3>${chips('rainfall', G.ice ? null : G.r, M.RAINS.map(r => [r.k, r.name]), { off: G.on })}`;
      if (!G.ice) h += row(btn('data-plant="1"', G.on ? 'Growing…' : G.p >= 1 ? 'Plant them again' : 'Plant the seeds', G.p >= 1, !o || G.on));
      if (o && G.p >= 1) h += fb('info', G.ice ? '<b>Nothing grew.</b> It is far below zero, and only about 50 mm of snow falls in a year. That makes Antarctica a <b>desert</b>. A desert is a place that is very dry. It doesn’t have to be hot.' : `<b>What lived:</b> ${plantsIn(o.res)}.<br>${Object.entries(o.res).filter(([, v]) => v !== 'lives').map(([k, v]) => `${M.PLANTS.find(p => p.k === k).name}: ${M.WHY[v]}`).join('. ')}.`);
      if (!whole()) return h + (n >= 6 ? row(btn('data-fill="1"', 'Fill in the rest for me', true)) + '<p class="small muted">Before you press it, can you predict what will be in the empty boxes?</p>' : n ? '<p class="small muted">Change one thing at a time. What happens if only the rain changes?</p>' : '<p class="small muted">You can also click a box in the grid.</p>');
      h += done('The grid is full.', 'Now the boxes have their biome names. Use the grid to answer these.');
      h += quiz('g1', 'Look along the hot row. What changes the plants?', [['The temperature', 'Every box in that row has the same temperature.'], ['The amount of rain', ''], ['The kind of seeds', 'We planted the same eight seeds every time.']], 1, 'With more rain, hot places go from desert, to savanna, to tropical rainforest.');
      if (!quiz.ok('g1')) return h;
      h += quiz('g2', 'Look along the freezing row. Why doesn’t more rain bring trees?', [['It is too cold for trees, even in summer', ''], ['The rain washes the seeds away', 'The moss had no trouble staying put. What do all three boxes share?'], ['There is no light', 'There is plenty of light in summer. Look at the reasons on the plants.']], 0, 'Water isn’t the problem there. A plant needs enough of <b>everything</b>. In the coldest places, warmth is what runs short.');
      if (!quiz.ok('g2')) return h;
      h += quiz('g3', 'Moss could live in many boxes. Why did we only see it do well in the freezing row?', [['It likes the cold best', 'Watch the mild, medium box again. What happened to the moss there?'], ['It can’t grow anywhere warm', 'Check its reason in the mild, medium box.'], ['In other places, taller plants take the light', '']], 2, 'Living things <b>compete</b>. The climate decides what <b>can</b> grow, and competition helps decide what <b>does</b>.');
      if (!quiz.ok('g3')) return h;
      return h + `<h3>One more test</h3><p>What about inland Antarctica? It is about −28 °C there, even in summer.</p>${row(btn('data-ice="1"', 'Plant seeds in Antarctica', true, G.on))}` + (G.iceSeen ? done('You found the pattern.', 'Temperature and rain decide which plants can grow. The plants then help to decide which animals can live there.') + row(btn('data-mode="climate"', 'Next: read the climate')) : '');
    },
    click(d) {
      quiz.on(d); if (d.temp || d.rainfall) { G.ice = false; if (d.temp) G.t = d.temp; if (d.rainfall) G.r = d.rainfall; G.p = G.t && G.r && G.seen[key(G.t, G.r)] ? 1 : 0; }
      if (d.plant && now()) { G.p = 0.001; G.on = true; } if (d.fill) { boxes.forEach(k => { G.seen[k] = true; }); G.on = false; if (now()) G.p = 1; } if (d.ice) { G.ice = true; G.p = 0.001; G.on = true; }
    },
  };

  // ---- 2. Read the climate -------------------------------------------------------------------------------------------------
  const R = { i: 0, pick: null, tries: 0, first: 0, last: false, end: false }, PAIR = [M.PLACES.cairns, M.PLACES.darwin], ABC = ['A', 'B', 'C'], mm = p => (S.on('numbers') ? `: about ${Math.round(M.total(p) / 10) * 10} mm of rain a year` : '');
  const help = [
    { t: 'What a climate graph shows', p: '<p>This is the climate graph for Alice Springs. It shows two things at once, for every month from January to December.</p><p>The <b>blue bars</b> show rain. Read them on the left. The <b>red line</b> shows how hot the days get. Read it on the right.</p>', fig: () => { D.graph(M.PLACES.alice, 100, 70, 800, 540); } },
    { t: 'Step 1: is it hot, mild or cold?', p: '<p>Follow the red line. In Alice Springs it is above 30 °C for five months, and never gets near zero. That is <b>hot</b>.</p>', fig: () => { D.graph(M.PLACES.alice, 100, 70, 800, 540); S.box(168, 150, 672, 120, 10, 'rgba(255,209,102,.28)'); } },
    { t: 'Step 2: how much rain?', p: '<p>Look at the blue bars, and check the scale. The tallest bar is only about 40 mm. That is <b>very dry</b>.</p>', fig: () => { D.graph(M.PLACES.alice, 100, 70, 800, 540); S.box(162, 375, 682, 205, 10, 'rgba(74,151,210,.22)'); }, ask: ['Hot and very dry. Which plants would you expect?', ['Thick rainforest', 'Spinifex and tough shrubs', 'Moss and tiny shrubs'], 1, 'That matches the hot, low-rain box in your grid.'] },
  ];
  const climate = {
    draw() {
      if (R.end || R.last) { const ok = quiz.ok('dry'); PAIR.forEach((p, i) => D.graph(p, 8 + i * 496, 62, 488, 340, { rainMax: 500, title: (ok ? p.name : 'Town ' + ABC[i]) + mm(p) })); ['tropical', 'savanna'].forEach((id, i) => { D.scene(id, 8 + i * 496, 412, 488, 220); if (!ok) { S.box(8 + i * 496, 412, 488, 220, 12, 'rgba(8,16,30,.9)'); S.text('?', 252 + i * 496, 522, 70, 'rgba(255,255,255,.4)', 'center', 800); } else chip(M.BIOMES[id].name, 252 + i * 496, 606, { size: 20 }); }); return title('Two hot, wet towns'); }
      const g = M.GRAPHS[R.i], p = M.PLACES[g.id], ok = R.pick !== null && g.options[R.pick] === M.climateOf(p).biome; D.graph(p, 150, 60, 700, 352, { title: (ok ? p.name : 'Mystery town ' + (R.i + 1)) + mm(p) });
      title('Which plants grow here?');
      g.options.forEach((id, k) => { const x = 8 + k * 330; if (R.pick === k) S.box(x - 5, 419, 334, 221, 15, ok ? '#5fd08a' : '#ff8a5c'); D.scene(id, x, 424, 324, 208); S.dot(x + 28, 450, 18, 'rgba(8,16,30,.88)'); S.text(ABC[k], x + 28, 451, 20, '#fff', 'center', 800); if (S.on('labels')) chip(M.BIOMES[id].plants, x + 162, 610, { size: 15 }); });
    },
    press(x, y) { if (!R.last && !R.end && y > 420) this.choose(clamp(Math.floor((x - 4) / 330), 0, 2)); },
    choose(k) { const g = M.GRAPHS[R.i], right = g.options.indexOf(M.climateOf(M.PLACES[g.id]).biome); if (R.pick === right) return; R.pick = k; R.tries++; if (k === right && R.tries === 1) R.first++; },
    side() {
      if (!R.last) {
        const g = M.GRAPHS[R.i], p = M.PLACES[g.id], b = M.climateOf(p).biome, ok = R.pick !== null && g.options[R.pick] === b; let h = `<p class="small muted">Graph ${R.i + 1} of ${M.GRAPHS.length + 1}</p><h2>Read the climate</h2><p>These are real averages. Use the graph to work out which plants grow near this town.</p><h3>Which picture matches?</h3>${chips('pic', R.pick, g.options.map((id, k) => [k, `${ABC[k]}: ${M.BIOMES[id].plants}`]), { stack: true, off: ok })}`;
        if (R.pick !== null) h += ok ? fb('good', `<b>${p.name}: ${low(M.BIOMES[b].name)}.</b> ${g.because}`) : fb('bad', g.tip);
        return h + (ok ? row(btn('data-nextg="1"', R.i < M.GRAPHS.length - 1 ? 'Next graph' : 'Last one: two towns')) : '');
      }
      let h = `<p class="small muted">Graph 7 of 7</p><h2>Two hot, wet towns</h2><p>One of these towns has tropical rainforest nearby. The other has savanna, which is grass with scattered trees. Both are hot, and both get well over 1.5 metres of rain a year.</p>`;
      h += quiz('dry', 'Which town has the savanna?', [['Town A', 'Town A gets some rain in every month. Compare June, July and August.'], ['Town B', '']], 1, 'It is town B, which is Darwin. Town A is Cairns.'); if (!quiz.ok('dry')) return h;
      h += quiz('dry2', 'What is the important difference between the two graphs?', [['Darwin is much colder', 'Darwin is actually a little hotter.'], ['Darwin gets hardly any rain in a year', 'It gets about 1.7 metres. That is far more than Katoomba.'], ['Darwin has almost no rain for months', '']], 2, 'Darwin gets only about 7 mm from June to August. Cairns gets about 106 mm. Tall rainforest trees can’t get through a long dry season. Grass can dry out, burn and grow back.'); if (!quiz.ok('dry2')) return h;
      return h + done('You can read a climate graph.', `You matched ${R.first} of ${M.GRAPHS.length} on your first try. It matters how much rain falls, and also <b>when</b> it falls. Fire and soil make a difference too.`) + row(btn('data-mode="spot"', 'Next: find a safe spot'), btn('data-regraph="1"', 'Start again', true));
    },
    click(d) { quiz.on(d); if (d.pic !== undefined) this.choose(+d.pic); if (d.nextg) { if (R.i < M.GRAPHS.length - 1) Object.assign(R, { i: R.i + 1, pick: null, tries: 0 }); else R.last = true; } if (d.regraph) Object.assign(R, { i: 0, pick: null, tries: 0, first: 0, last: false }); },
  };

  // ---- 3. Find a safe spot ---------------------------------------------------------------------------------------------------
  const ANIMALS = Object.keys(M.HABITATS), P = { id: ANIMALS.includes(url.get('animal')) ? url.get('animal') : 'mouse', p: 0, on: false, over: false, solved: {}, tries: {} };
  const plans = { mouse: Array(6).fill('open'), koala: Array(6).fill('leaves'), possum: Array(6).fill('snow') }, PIC = { mouse: 'hopper2', koala: 'koala', possum: 'possum' };
  const POS = { mouse: { open: [230, 470], bush: [500, 452], burrow: [770, 556] }, koala: { ground: [180, 530], leaves: [478, 206], trunk: [800, 400] }, possum: { snow: [180, 366], shrub: [490, 402], rocks: [780, 560] } }, SIZE = { mouse: 48, koala: 62, possum: 44 };
  function habitat(id, dark) {
    const c = S.ctx;
    if (id === 'mouse') { D.scene('desert', 0, 0, 1000, 640, { r: 0, night: dark }); K.path([[0, 500], [1000, 500], [1000, 640], [0, 640]], '#96471f'); S.line([[0, 500], [1000, 500]], '#d98a55', 4); [0, 1, 2].forEach(i => D.plant('spinifex', 450 + i * 52, 502, 1.9, 1, 0)); K.tube([[690, 500], [700, 550], [745, 566]], '#2f160b', 40); K.oval(775, 568, 78, 42, '#2f160b'); K.oval(775, 598, 60, 8, '#a58a4a'); }
    if (id === 'koala') { D.scene('forest', 0, 0, 1000, 640, { r: 0, night: dark }); S.box(452, 200, 34, 420, 12, K.grad(452, 0, 486, 0, '#efe8da', '#b9ac96')); K.tube([[470, 260], [560, 200], [640, 150]], '#d0c5b2', 14); K.tube([[470, 300], [390, 230], [320, 190]], '#d0c5b2', 14); [[330, 170, 74], [420, 120, 84], [540, 110, 88], [640, 140, 72], [480, 170, 66]].forEach(([x, y, r]) => { K.oval(x, y + 8, r, r * 0.56, '#44654e'); K.oval(x - 6, y - 4, r * 0.9, r * 0.46, '#6b9474'); K.oval(x - 16, y - 14, r * 0.5, r * 0.22, '#9dbb98'); }); S.box(832, 90, 62, 530, 20, K.grad(832, 0, 894, 0, '#6b5a4a', '#3a2f27')); for (let i = 0; i < 9; i++) S.line([[846 + (i % 3) * 14, 200 + i * 44], [848 + (i % 3) * 14, 236 + i * 44]], '#2c231c', 3); [[820, 80, 80], [900, 90, 70], [862, 60, 80]].forEach(([x, y, r]) => { K.oval(x, y + 6, r, r * 0.5, '#24452f'); K.oval(x - 5, y - 6, r * 0.85, r * 0.38, '#3f6d48'); }); K.path([[0, 610], [1000, 600], [1000, 640], [0, 640]], '#4b5630'); }
    if (id === 'possum') { D.scene('ice', 0, 0, 1000, 640, { r: 0, night: dark }); K.path([[0, 400], [260, 392], [540, 402], [1000, 388], [1000, 640], [0, 640]], K.grad(0, 390, 0, 640, '#fbfdff', '#bcd2e2')); [[520, 380], [470, 384], [555, 390]].forEach(([x, y]) => D.plant('saltbush', x, y + 30, 0.95, 1, 0)); [[640, 620, 80], [720, 610, 56], [860, 618, 74], [940, 622, 66], [670, 528, 44], [890, 530, 50], [780, 500, 50]].forEach(([x, y, r], i) => { K.oval(x, y, r, r * 0.68, ['#6c7780', '#7c8790', '#5f6a72'][i % 3]); K.oval(x - r * 0.18, y - r * 0.22, r * 0.62, r * 0.32, 'rgba(255,255,255,.16)'); }); K.oval(780, 566, 58, 32, '#2b343b'); }
    c.lineCap = 'butt';
  }
  const simOf = () => M.day(P.id, plans[P.id]);
  const spot = {
    draw(dt) {
      const a = M.HABITATS[P.id], r = simOf(), n = r.log.length; if (P.on) { P.p = Math.min(n, P.p + dt / 1.5); if (P.p >= n) { P.on = false; P.over = true; P.tries[P.id] = (P.tries[P.id] || 0) + 1; if (r.ok) P.solved[P.id] = true; S.render(); } }
      const b = Math.min(P.p >= n ? n - 1 : Math.floor(P.p), 5), u = P.p - b, live = P.on || P.over, L = r.log[b], prev = b ? r.log[b - 1] : { water: 60, energy: 60, food: 0 }, m = k => prev[k] + (L[k] - prev[k]) * clamp(u);
      habitat(P.id, live && night(b) > 0.3); D.tint(`rgba(10,20,55,${live ? night(b) : 0.1})`);
      Object.entries(a.spots).forEach(([k, sp]) => { const [x, y] = POS[P.id][k], t = sp.temp[live ? b : 3], dy = P.id === 'koala' && k === 'leaves' ? 74 : 62; if (S.on('labels')) chip(sp.name, x, y + dy, { size: 16, col: live && plans[P.id][b] === k ? '#2f6b3a' : undefined }); if (S.on('numbers')) chip(`${signed(t)} °C`, x, y - (P.id === 'koala' ? 84 : 66), { size: 19, col: t >= 38 ? '#b3401e' : t < 0 ? '#24689c' : '#2f6b3a' }); });
      const from = POS[P.id][plans[P.id][Math.max(0, b - 1)]], to = POS[P.id][plans[P.id][b]], w = live && b ? ease(u * 4) : 1, q = live ? [from[0] + (to[0] - from[0]) * w, from[1] + (to[1] - from[1]) * w - Math.sin(Math.PI * w) * (from === to ? 0 : 26)] : POS[P.id][plans[P.id][3]];
      D.thing(PIC[P.id], q[0], q[1], SIZE[P.id]); if (live && L.stop === 'hot') D.glow(q[0], q[1], 130, '255,90,40', .5);
      bar(live ? M.BLOCKS[b] : `${a.name}: plan its day`);
      if (live) { let x = 16; if (a.meters.includes('water')) { D.meter(x, 66, 200, 'Water', m('water') / 100, 0.25, '#4aa8e0'); x += 210; } if (a.meters.includes('food')) { D.meter(x, 66, 200, 'Food found', m('food') / 4, 0.5, '#e0b84a'); x += 210; } if (a.meters.includes('energy')) D.meter(x, 66, 200, 'Stored energy', m('energy') / 60, 0.41, '#e0b84a'); } else S.text('The temperatures are for noon to 4 pm', 984, 78, 15, '#fff', 'right', 700);
    },
    side() {
      const a = M.HABITATS[P.id], r = simOf(), plan = plans[P.id]; let h = `${chips('animal', P.id, ANIMALS.map(k => [k, (P.solved[k] ? '✓ ' : '') + M.HABITATS[k].name]), { off: P.on })}<h2>${a.place}</h2><p>${a.intro}</p><h3>Where should it be at each time?</h3><table class="plan">${M.BLOCKS.map((t, i) => `<tr class="${P.over && r.log[i] && r.log[i].stop ? 'bad' : ''}"><th scope="row">${t}</th><td><select data-block="${i}" aria-label="${t}" ${P.on ? 'disabled' : ''}>${Object.entries(a.spots).map(([k, s]) => `<option value="${k}" ${plan[i] === k ? 'selected' : ''}>${s.name}</option>`).join('')}</select></td></tr>`).join('')}</table>`;
      h += row(btn('data-day="1"', P.on ? 'Watch the screen…' : P.over ? 'Try this plan' : 'Run the day', false, P.on)); if (!P.over) return h;
      if (!r.ok) { const last = r.log[r.log.length - 1], b = r.log.length - 1; return h + fb('bad', `<b>${M.ISSUE[r.issue]}</b>${r.log[b].stop ? ` It happened in the block from ${low(M.BLOCKS[b])}, when it was ${signed(last.T)} °C in that spot.` : ''} Change the plan and try again.`) + ((P.tries[P.id] || 0) > 2 ? `<p class="small"><b>Hint:</b> ${{ mouse: 'When can it find food? Is the sand cool enough then? Where is it coolest at noon?', koala: 'It only needs a few hours to eat. When are the leaves cool? Where would you go at noon?', possum: 'It doesn’t need to find food. Which spot stays above zero all day?' }[P.id]}</p>` : ''); }
      h += fb('good', `<b>It worked.</b> ${a.good}`);
      h += { mouse: quiz('s-mouse', 'The mouse moved between the sand and its burrow. Did it leave its biome?', [['Yes, a burrow isn’t desert', 'The burrow is one metre under the desert sand.'], ['No, it only moved within its habitat', '']], 1, 'The whole region is desert. The burrow is a small part of it with very different conditions.'),
        koala: quiz('s-koala', 'Hugging a cool tree trunk is which kind of adaptation?', [['Behavioural', ''], ['Structural', 'A structural adaptation is a body part. Hugging is something it does.'], ['Physiological', 'That is how the body works on the inside. You can see the koala doing this.']], 0, 'It is something the koala <b>does</b>. It saves water, because the koala doesn’t have to pant as much.'),
        possum: quiz('s-possum', 'What would happen to the possum in a winter with hardly any snow?', [['It would be warmer, because snow is cold', 'Compare the temperature on top of the snow with the temperature under it.'], ['Nothing would change', 'What was keeping the cold air away from the boulders?'], ['It would get colder down in the boulders', '']], 2, 'Snow traps air, like a doona does. Less snow lets the freezing air in. That is one reason why climate change is a danger to this endangered animal.') }[P.id];
      if (!quiz.ok('s-' + P.id)) return h; const nx = ANIMALS.find(k => !P.solved[k]);
      return h + (nx ? row(btn(`data-animal="${nx}"`, `Next: ${low(M.HABITATS[nx].name)}`)) : done('All three are safe.', 'A biome isn’t the same all over. The safest spot can be only a metre or two from a deadly one, and knowing when to move is an adaptation too.') + row(btn('data-mode="swap"', 'Next: swap homes')));
    },
    input(el) { if (el.dataset.block !== undefined) { plans[P.id][+el.dataset.block] = el.value; const was = P.over; P.over = false; P.p = 0; if (was) { const b = el.dataset.block; S.render(); const s = document.querySelector(`[data-block="${b}"]`); if (s) s.focus({ preventScroll: true }); } } },
    click(d) { quiz.on(d); if (d.animal) Object.assign(P, { id: d.animal, p: 0, on: false, over: false }); if (d.day && !P.on) Object.assign(P, { p: 0, on: true, over: false }); },
  };

  // ---- 4. Swap homes ---------------------------------------------------------------------------------------------------------
  const W = {}, log = [], think = { a: '', b: '' };
  const loadW = i => Object.assign(W, { i, guess: null, p: 0, on: false, over: false, fix: null, q: 0, run: false, end: false }); loadW(caseAt('swap', C.SWAPS.length));
  const back = id => (id === 'desert' || id === 'tundra' || id === 'tropical' || id === 'grassland' || id === 'forest' || id === 'sea' || id === 'river' ? id : 'bare'), PLACE = { desert: 'Desert', tundra: 'Arctic tundra', tropical: 'Rainforest floor', grassland: 'Grassland', forest: 'Gum forest', sea: 'Salty mud', river: 'Freshwater river' };
  const swap = {
    draw(dt) {
      const s = C.SWAPS[W.i], right = W.fix !== null && W.fix === s.fix; if (W.on) { W.p = Math.min(1, W.p + dt / 5); if (W.p >= 1) { W.on = false; W.over = true; S.render(); } } if (W.run) { W.q = Math.min(1, W.q + dt / 3.5); if (W.q >= 1) { W.run = false; S.render(); } }
      const moved = W.on || W.over; D.scene(moved && s.to === 'tundra' ? 'ice' : back(moved ? s.to : s.from), 0, 0, 1000, 640, { r: 0 }); if (moved && s.to === 'tundra') D.tint('rgba(190,215,240,.25)'); if (moved && s.dark) D.tint('rgba(4,20,14,.55)');
      const hurt = moved ? (W.fix === null ? W.p : right ? 1 - W.q : 1) : 0, plant = ['leaf', 'cactus', 'mangrove'].includes(s.id), pic = right && W.q > 0.12 ? s.fixPic : s.pic, y = plant ? 440 : 450, shake = s.id === 'mouse' && hurt > 0.4 ? Math.sin(S.clock * 45) * 2.4 : 0;
      K.oval(500, plant ? 566 : 552, 150, 18, 'rgba(0,0,0,.25)'); D.thing(pic, 500 + shake, y, plant ? (s.id === 'mangrove' && right ? 190 : 176) : 140, { d: right ? (1 - W.q) * 0.5 : hurt });
      if (s.id === 'fox' && moved) D.glow(500, y, 250, '255,100,40', 0.42 * hurt); if (s.id === 'mouse' && moved) D.glow(500, y, 240, '120,190,255', 0.4 * hurt); if (moved && s.to === 'tundra') for (let i = 0; i < 60; i++) S.dot((K.rnd(i) * 1000 + S.clock * 60) % 1000, (K.rnd(i + 80) * 640 + S.clock * 90) % 640, 2.2, 'rgba(255,255,255,.8)');
      bar(s.title); if (S.on('labels')) chip(PLACE[moved ? s.to : s.from], 500, 612, { size: 20, col: moved ? '#a54f28' : '#2f6b3a' });
      if (moved) s.bars.forEach(([n, v], k) => { const at = 0.9 + (v - 0.9) * W.p, f = right ? at + (s.fixed[k][1] - at) * ease(W.q) : at; D.meter(k ? 716 : 24, 74, 260, n, f); });
    },
    side() {
      if (W.end) return `<h2>What you found</h2><table class="t"><tr><th>Swap</th><th>You predicted</th><th>What happened</th></tr>${C.SWAPS.map((s, i) => (log[i] === undefined ? '' : `<tr><td>${s.title}</td><td>${s.predict[log[i]][0]}</td><td>${log[i] === s.right ? '✓ ' : ''}${s.predict[s.right][0]}</td></tr>`)).join('')}</table><h3>Has your thinking changed?</h3><p class="small">Finish both sentences. Then compare with a partner.</p><label class="think">I used to think…<textarea id="wA" rows="2">${esc(think.a)}</textarea></label><label class="think">Now I think…<textarea id="wB" rows="2">${esc(think.b)}</textarea></label>` + S.finished('you put six living things in the wrong place', 'No feature is good everywhere. An adaptation helps because it solves a problem in the place where something lives.') + row(btn('data-mode="shore"', 'Next: survey a shore'));
      const s = C.SWAPS[W.i], lock = W.on || W.over; let h = `<p class="small muted">Swap ${W.i + 1} of ${C.SWAPS.length}</p><h2>${s.title}</h2><p>${s.intro}</p><h3>1. Predict: ${s.ask}</h3>${chips('guessw', W.guess, s.predict.map((o, k) => [k, o[0]]), { stack: true, off: lock })}`;
      if (!W.over) return h + row(btn('data-send="1"', W.on ? 'Watch the screen…' : 'Send it there', false, W.guess === null || W.on)) + (W.guess === null ? '<p class="small muted">Choose a prediction first. It doesn’t matter if it is wrong.</p>' : '');
      h += `<h3>2. Observe</h3>${fb(W.guess === s.right ? 'good' : 'info', `${W.guess === s.right ? 'You predicted it. ' : 'Not what you predicted. ' + s.predict[W.guess][1] + '<br>'}${s.saw}`)}<h3>3. Change one feature. Which would help here?</h3><p class="small muted">Remember that it can’t do this for itself. In nature, a change like this takes many generations.</p>${chips('fixw', W.fix, s.fixes.map((o, k) => [k, o[0]]), { stack: true, off: W.fix === s.fix })}`;
      if (W.fix !== null && W.fix !== s.fix) h += fb('bad', s.fixes[W.fix][1] + ' Try another one.'); if (W.fix !== s.fix) return h; if (W.run) return h + '<p class="small muted">Watch the screen…</p>';
      return h + fb('good', s.so) + `<h3>4. But everything has a cost</h3><p>${s.cost}</p>` + row(btn('data-nextw="1"', W.i < C.SWAPS.length - 1 ? 'Next swap' : 'See what you found'));
    },
    input(el) { if (el.id === 'wA') think.a = el.value; if (el.id === 'wB') think.b = el.value; },
    click(d) {
      const s = C.SWAPS[W.i]; if (d.guessw !== undefined && !W.on && !W.over) W.guess = +d.guessw; if (d.send && W.guess !== null && !W.over) { W.on = true; log[W.i] = W.guess; } if (d.fixw !== undefined && W.fix !== s.fix) { W.fix = +d.fixw; if (W.fix === s.fix) { W.run = true; W.q = 0; } }
      if (d.nextw) { if (W.i < C.SWAPS.length - 1) loadW(W.i + 1); else W.end = true; } if (d.again) { log.length = 0; think.a = think.b = ''; loadW(0); }
    },
  };

  // ---- 5. Survey a shore --------------------------------------------------------------------------------------------------------
  const seed = () => { let a = Math.floor(Math.random() * 1e9); return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; };
  const newShore = () => ({ i: 0, hoops: [[], [], [], []], rand: seed(), t: 0, text: ['', '', '', ''], shown: false, copied: false }); let H = newShore();
  const KINDS = Object.keys(M.SHORE), RX = [170, 395, 620, 840], RY = [250, 335, 392, 452], ready = () => H.hoops.every(a => a.length === 3), avg = i => M.average(H.hoops[i]);
  const REPORT = [['Aim', 'To find out how … changes from … to …'], ['What I found', 'The … was most common … , where … . Near the water …'], ['Why (feature, problem, so)', 'The … has … . High on the rocks the problem is … , so …'], ['How I would improve the survey', 'Next time I would … , because …']];
  const MODEL = ['To find out how the living things change from high on the rocks to the water’s edge, and why.', 'Blue periwinkles were most common high on the rocks, which are out of the water for about 21 hours in this day and get very hot. Barnacles were most common a bit lower. Cunjevoi were most common near the water.', 'High on the rocks the problem is drying out. A periwinkle can shut water inside its shell and hide in cracks, so it loses less water while the tide is out. A cunjevoi feeds by filtering sea water, so it does best where it is covered for most of the day.', 'I would use more hoops at each height and repeat the survey on another day, because three hoops might miss some animals and one day might be unusual.'];
  // The rocky shore, also used as the clampet's home.
  function rocks() {
    const c = S.ctx; c.fillStyle = K.grad(0, 0, 0, 640, '#8cc4e4', '#d6ecf2'); c.fillRect(0, 0, 1000, 640);
    const sea = 474 + Math.sin(S.clock * 1.3) * 5; c.fillStyle = K.grad(0, sea, 0, 640, '#3f9dbb', '#14506b'); c.beginPath(); c.moveTo(600, 640); for (let x = 600; x <= 1000; x += 10) c.lineTo(x, sea + Math.sin(x / 26 + S.clock * 2) * 3); c.lineTo(1000, 640); c.fill();
    K.path([[0, 225], [120, 238], [250, 252], [285, 318], [480, 336], [520, 380], [710, 394], [745, 436], [930, 458], [1000, 540], [1000, 640], [0, 640]], K.grad(0, 220, 0, 640, '#b29a78', '#5a4a3c')); [[60, 330], [210, 420], [380, 470], [560, 520], [720, 560], [140, 540], [470, 590]].forEach(([x, y], i) => S.line([[x, y], [x + 120, y + 10 - i * 3]], 'rgba(40,28,20,.25)', 4));
  }
  const shore = {
    draw(dt) {
      H.t = Math.min(1, H.t + dt / 0.7); const c = S.ctx; rocks();
      RX.forEach((x, i) => { K.oval(x, RY[i], 78, 20, 'rgba(60,45,32,.28)'); if (i === H.i) { c.beginPath(); c.ellipse(x, RY[i], 82, 23, 0, 0, 7); c.lineWidth = 6; c.strokeStyle = '#ffd166'; c.stroke(); } const n = H.hoops[i].length; const o = n ? H.hoops[i][n - 1] : M.SPOTS[i].count; let k = 0; KINDS.forEach(id => { for (let j = 0; j < Math.min(5, Math.ceil(o[id] / 6)); j++, k++) { const a = k * 2.4 + n, r = Math.sqrt((k + 0.5) / 15); D.thing(id, x + Math.cos(a) * r * 66, RY[i] - 5 + Math.sin(a) * r * 13, 13); } }); if (S.on('labels')) chip(M.SPOTS[i].name, x, RY[i] - 50, { size: 16, col: i === H.i ? '#2f6b3a' : undefined }); if (S.on('numbers') && H.hoops[i].length) chip(`${M.SPOTS[i].temp} °C, dry for ${M.SPOTS[i].out} h`, x, RY[i] - 82, { size: 14 }); });
      bar('A rocky shore in NSW at low tide'); S.box(10, 456, 420, 174, 14, 'rgba(8,16,30,.86)'); const a = H.hoops[H.i], o = a[a.length - 1];
      if (!o) { S.text('Lay a hoop to see what is inside it', 220, 543, 18, '#dfeaf2'); return; } S.text(`Hoop ${a.length}: ${low(M.SPOTS[H.i].name)}`, 220, 476, 16, K.GOLD, 'center', 700);
      KINDS.forEach((id, k) => { const x = 82 + (k % 3) * 138, y = 522 + Math.floor(k / 3) * 68; D.thing(id, x - 34, y - 4, 19 * ease(H.t), { alpha: o[id] ? 1 : 0.3 }); S.text(String(o[id]), x + 14, y - 6, 22, o[id] ? '#fff' : 'rgba(255,255,255,.4)', 'center', 800); S.text(M.SHORE[id].name, x, y + 24, 12.5, '#cfdde6'); });
    },
    press(x, y) { const i = RX.findIndex((q, k) => Math.abs(x - q) < 90 && Math.abs(y - RY[k]) < 60); if (i >= 0) H.i = i; },
    side() {
      const n = H.hoops.reduce((s, a) => s + a.length, 0), a = H.hoops[H.i]; let h = `<p class="small muted">You have used ${n} of 12 hoops.</p><h2>Survey a rocky shore</h2><p>The tide comes in and out twice a day, so the high rocks stay dry for longer. Lay a hoop <b>three times</b> at each height, and count what is inside.</p>${chips('height', H.i, M.SPOTS.map((s, i) => [i, `${H.hoops[i].length === 3 ? '✓ ' : ''}${s.name} (${H.hoops[i].length}/3)`]))}${a.length < 3 ? row(btn('data-hoop="1"', `Lay hoop ${a.length + 1}`)) : ''}`;
      if (n) h += `<h3>Your results: averages for each hoop</h3><div class="scroll"><table class="t data"><tr><th></th>${M.SPOTS.map(s => `<th>${s.name}</th>`).join('')}</tr><tr><td>Rock temperature (°C)</td>${M.SPOTS.map((s, i) => `<td>${H.hoops[i].length ? s.temp : ''}</td>`).join('')}</tr><tr><td>Hours out of the water that day</td>${M.SPOTS.map((s, i) => `<td>${H.hoops[i].length ? s.out : ''}</td>`).join('')}</tr>${KINDS.map(k => `<tr><td>${M.SHORE[k].name}</td>${M.SPOTS.map((_, i) => `<td>${H.hoops[i].length ? avg(i)[k] : ''}</td>`).join('')}</tr>`).join('')}</table></div>`;
      if (!ready()) return h + `<p class="small muted">${n ? 'The counts change from hoop to hoop. That is why you do three and find the average.' : KINDS.map(k => `<b>${M.SHORE[k].name}</b>: ${M.SHORE[k].about}`).join('. ') + '.'}</p>`;
      h += quiz('h1', 'What changes as you go up the rocks?', [['They get cooler and wetter', 'Read along the temperature row again.'], ['They stay the same, but the animals change', 'Compare the first two rows of your table from left to right.'], ['They get hotter and stay dry for longer', '']], 2, 'These are <b>abiotic</b> (non-living) factors: temperature, and time out of the water.'); if (!quiz.ok('h1')) return h;
      h += quiz('h2', 'A blue periwinkle can shut sea water inside its shell and hide in cracks. How does that help?', [['It loses less water, so it can live high on the rocks', ''], ['It can swim faster', 'It hardly swims at all. What is the problem up high?'], ['It scares off crabs', 'Maybe the shell helps with that. But what does the water inside do?']], 0, 'Feature: it shuts water in. Problem: long, hot, dry hours. <b>So</b> it doesn’t dry out.'); if (!quiz.ok('h2')) return h;
      h += quiz('h3', 'A cunjevoi eats by filtering sea water. Why is it found near the bottom?', [['It is scared of the light', 'It has no eyes to see much light. Think about how it feeds.'], ['It needs to be covered by water for long enough to feed', ''], ['It is too heavy to climb', 'Adults never move at all. They stay where they settled.']], 1, 'It can only feed when it is under water. Near the bottom, that is most of the day.'); if (!quiz.ok('h3')) return h;
      h += `<h3>Write your report</h3><p class="small">Use your results table. Write one or two sentences for each part.</p>${REPORT.map(([t, p], i) => `<label class="think">${t}<textarea data-rep="${i}" rows="3" placeholder="${p}">${esc(H.text[i])}</textarea></label>`).join('')}${row(btn('data-copy="1"', H.copied ? 'Copied' : 'Copy my report', true), H.shown ? '' : btn('data-model="1"', 'Compare with ours'))}`;
      if (H.copied === 'no') h += '<p class="small">Your browser blocked copying. Select your sentences and copy them by hand.</p>';
      if (!H.shown) return h; return h + fb('info', REPORT.map(([t], i) => `<b>${t}:</b> ${MODEL[i]}`).join('<br>')) + done('You surveyed a habitat.', 'A few metres up the rocks is a different habitat, with different living things. You can do the same survey at school. Compare a shady spot with a sunny one.') + row(btn('data-mode="mystery"', 'Next: mystery creatures'), btn('data-reshore="1"', 'Survey again', true));
    },
    input(el) { if (el.dataset.rep !== undefined) { H.text[+el.dataset.rep] = el.value; H.copied = false; } },
    click(d) {
      quiz.on(d); if (d.height !== undefined) { H.i = +d.height; H.t = 0; } if (d.hoop && H.hoops[H.i].length < 3) { H.hoops[H.i].push(M.hoop(H.i, H.rand)); H.t = 0; } if (d.model) H.shown = true; if (d.reshore) H = newShore();
      if (d.copy) { const rows = [['', ...M.SPOTS.map(s => s.name)], ['Rock temperature (°C)', ...M.SPOTS.map(s => s.temp)], ['Hours out of the water', ...M.SPOTS.map(s => s.out)], ...KINDS.map(k => [M.SHORE[k].name, ...M.SPOTS.map((_, i) => avg(i)[k])])], text = REPORT.map(([t], i) => `${t}\n${H.text[i]}\n`).join('\n') + '\nResults (average for each hoop)\n' + rows.map(r => r.join('\t')).join('\n');
        const say = v => { H.copied = v; S.render(); }; try { navigator.clipboard.writeText(text).then(() => say(true), () => say('no')); } catch (e) { H.copied = 'no'; } }
    },
  };

  // ---- 6. Mystery creatures ------------------------------------------------------------------------------------------------------
  const Y = { first: 0, end: false }, loadY = i => Object.assign(Y, { i, pick: null, tries: 0, f: [] }); loadY(caseAt('mystery', C.MYSTERY.length));
  const HOME_SCENE = { snow: 'ice', floor: 'tropical', burrow: 'desert', mud: 'sea', dune: 'desert', canopy: 'tropical', river: 'river', grassy: 'savanna' };
  const mystery = {
    draw() {
      const m = C.MYSTERY[Y.i], ok = Y.pick === m.home; const dark = ['burrow', 'dune'].includes(m.home); if (ok) m.home === 'rocks' ? rocks() : D.scene(HOME_SCENE[m.home], 0, 0, 1000, 640, { r: 0, night: dark }); if (ok && m.home === 'floor') D.tint('rgba(4,20,14,.4)'); if (ok && dark) D.tint('rgba(10,20,55,.5)');
      if (!ok) { D.glow(500, 340, 330, '120,200,150', .28); K.oval(500, 520, 230, 32, 'rgba(255,255,255,.1)'); } else K.oval(500, 508, 190, 24, 'rgba(0,0,0,.25)'); D.thing(m.pic, 500, 350 + Math.sin(S.clock * 1.4) * (['saltspike', 'glimmer', 'clampet'].includes(m.pic) ? 0 : 5), 205);
      ok ? bar(m.name) : title(m.name); if (S.on('labels')) { m.features.forEach((f, k) => chip(`${Y.f[k] === f.right ? '✓ ' : ''}${f.f}`, [190, 810, 500][k], [150, 190, 94][k], { size: 18, col: Y.f[k] === f.right ? '#2f6b3a' : undefined })); if (ok) chip(`${C.HOMES[m.home][0]}: ${C.HOMES[m.home][1]}`, 500, 604, { size: 21, col: '#a54f28' }); }
    },
    side() {
      if (Y.end) return '<h2>Mystery creatures</h2>' + S.finished('you placed all six creatures', `You chose the right home first time in ${Y.first} of ${C.MYSTERY.length}. Features are evidence. One clue can fool you, so look for several that point to the same place.`) + '<h3>Now make your own</h3><p>Pick a biome and a habitat. Draw a creature with three features that suit it. Can a partner work out where it lives?</p>';
      const m = C.MYSTERY[Y.i], ok = Y.pick === m.home; let h = `<p class="small muted">Creature ${Y.i + 1} of ${C.MYSTERY.length}</p><h2>${m.name}</h2><p>${m.clue}</p><h3>1. Where does it live?</h3>${chips('home', Y.pick, m.places.map(p => [p, `<span><b>${C.HOMES[p][0]}</b>: ${C.HOMES[p][1]}</span>`]), { stack: true, off: ok })}`;
      if (Y.pick && !ok) return h + fb('bad', m.no[Y.pick] + ' Try another place.'); if (!ok) return h; h += fb('good', 'Yes. Now give your reasons.');
      for (let k = 0; k < m.features.length; k++) { const f = m.features[k], v = Y.f[k]; h += `<h3>${k + 2}. ${f.f}: how does it help?</h3>${chips('feat' + k, v, f.options.map((o, j) => [j, o]), { stack: true, off: v === f.right })}`; if (v === undefined) return h; if (v !== f.right) return h + fb('bad', f.hint + ' Try again.'); }
      return h + fb('good', 'Three features, and they all point to the same place. That is strong evidence.') + row(btn('data-nexty="1"', Y.i < C.MYSTERY.length - 1 ? 'Next creature' : 'Finish'));
    },
    click(d) {
      const m = C.MYSTERY[Y.i]; if (d.home && Y.pick !== m.home) { Y.pick = d.home; Y.tries++; if (d.home === m.home && Y.tries === 1) Y.first++; } m.features.forEach((f, k) => { if (d['feat' + k] !== undefined && Y.f[k] !== f.right) Y.f[k] = +d['feat' + k]; });
      if (d.nexty) { if (Y.i < C.MYSTERY.length - 1) loadY(Y.i + 1); else Y.end = true; } if (d.again) { Y.first = 0; Y.end = false; loadY(0); }
    },
  };

  S.start({ modes: { start: window.Lesson.tab(intro, ['Grow a biome', 'data-mode="grow"']), grow: growMode, climate: window.Lesson.withHelp(climate, help), spot, swap, shore, mystery } });
})();
