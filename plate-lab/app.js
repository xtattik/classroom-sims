// Plate Boundary Lab. The page: walkthrough, find the edges, move the plates, predict and test, mystery places, sums.
(function () {
  'use strict';
  const M = window.PlateModel, D = window.PlateDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe;
  const url = new URLSearchParams(location.search), GOLD = '#ffd166', CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const title = t => S.text(t, 500, 30, 26, GOLD, 'center', 800), find = (list, k) => (list.find(x => x[0] === k) || [])[1];
  const loop = (t, secs) => Math.min(1, (t % (secs + 2.5)) / secs);

  // ---- Start here ------------------------------------------------------------------------------------------------------
  const intro = [
    { t: 'A cracked shell', p: '<p>Think of a boiled egg. Tap it, and the shell cracks into pieces. The pieces still fit together, but they can move a little.</p><p>The Earth’s hard outer layer is like that. It is broken into giant pieces called <b>tectonic plates</b>. Under them is the <b>mantle</b>: hot, mostly <b>solid</b> rock that can still flow, very, very slowly.</p>', fig: (g, t) => { D.egg(t); title('A shell in pieces'); } },
    { t: 'Slow, but they never stop', p: '<p>Plates move a few <b>centimetres each year</b>. That is about as fast as your fingernails grow. You can’t feel it.</p><p>But a million years is a long time. At 5 cm each year, a plate moves <b>50 km</b> in a million years. In this sim, one second can be more than a million years.</p>', fig: (g, t) => { D.block('slide', loop(t, 8), { pair: 'cc', t, quiet: true }); title('Millions of years in a few seconds'); }, ask: ['Australia moves about 7 cm each year. When will you notice?', ['On a bumpy road trip', 'You won’t, but satellites can measure it', 'It only moves during earthquakes'], 1, 'GPS satellites can measure movements of a few millimetres. Australia is moving north all the time.'] },
    { t: 'Two kinds of crust', p: '<p>The top of a plate is called the <b>crust</b>. There are two kinds.</p><ul><li><b>Ocean crust</b> is thin, but <b>heavier for its size</b> (it is denser).</li><li><b>Land crust</b> is thick, but <b>lighter for its size</b> (it is less dense).</li></ul><p>Think of a wet towel and a foam pool noodle. Which one would you push under the water more easily?</p>', fig: () => D.crusts(), ask: ['One plate has to sink under another. Which kind of crust do you think can sink?', ['Land crust, because it is thicker', 'Ocean crust, because it is denser', 'Neither of them can sink'], 1, 'Denser things sink, and less dense things float. Remember this one. It explains a lot!'] },
    { t: 'Three ways to move', p: '<p>Hold your hands flat, side by side. Your hands are two plates. They can:</p><ul><li><b>pull apart</b></li><li><b>push together</b></li><li><b>slide past</b> each other.</li></ul><p>That’s all! But each one builds something different. The place where two plates meet is called a <b>plate boundary</b>, or a plate edge.</p><p>In the picture, the yellow rings are earthquakes. The flags show how far each plate has moved.</p>', fig: (g, t) => { const k = Math.floor(t / 7) % 3, key = ['ridge', 'mountain', 'slide'][k]; D.block(key, (t % 7) / 7, { pair: k ? 'cc' : 'oo', t, quiet: true }); title(['Pull apart', 'Push together', 'Slide past'][k]); } },
  ];

  // ---- 1. Find the edges --------------------------------------------------------------------------------------------------
  const AREAS = [{ name: 'Japan', w: 129, e: 146, s: 30, n: 46 }, { name: 'Australia', w: 113, e: 154, s: -39, n: -11.5, under: true }, { name: 'Chile', w: -77, e: -67, s: -56, n: -17, dx: 20 }];
  const COUNTS = AREAS.map(a => D.count(a)), TOTAL = window.PlateData.quakes.length / 2;
  const edges = window.Poe.predict({
    title: 'Find the edges', next: ['Next: move the plates', 'move'],
    done: ['you found the plates', 'You used the same evidence as scientists in the 1960s. Earthquakes and volcanoes draw the edges for us. Next, find out what the plates do at those edges.'],
    rounds: [
      { title: 'Where do strong earthquakes happen?', intro: 'You are going to see <b>every strong earthquake</b> in the world for 52 years, from 1965 to 2016. These are real data.', ask: 'what pattern will the dots make?', options: [['all', 'They will be spread evenly over the world'], ['line', 'They will make long, thin lines'], ['land', 'They will be on land, where people live']], right: 'line', go: 'Show the earthquakes', secs: 10,
        draw(g, st) { D.world({ quakes: st.over ? 1 : st.p }); D.key([['dot', '#fff36b', 'Strong earthquake (magnitude 6.5 or more)']], 602); S.text(`${Math.min(2016, 1965 + Math.floor(st.p * 52))}`, 960, 602, 26, GOLD, 'right', 800); },
        saw: `Most of the ${TOTAL} earthquakes made long, thin lines. Many of the lines are under the sea. Big parts of the map have none at all.`, whyAsk: 'what could the lines be?', whyRight: 'crack', because: 'The Earth’s outer layer is broken into <b>plates</b>. The plates push and grind at their edges, so that is where most earthquakes happen.',
        why: [['crack', 'The edges of giant moving pieces'], ['deep', 'The deepest parts of the ocean', 'Look again. Some lines cross land, such as the line from Turkey to the Himalayas.'], ['hot', 'The hottest countries', 'There are lines near icy Alaska and Iceland too.']] },
      { title: 'What about volcanoes?', intro: 'The earthquakes are still on the map, but faint. Now you are going to add the world’s young <b>volcanoes</b>.', ask: 'where will the volcanoes be?', options: [['same', 'Mostly along the same lines'], ['other', 'In different places from the earthquakes'], ['hot', 'Near the equator, where it is hot']], right: 'same', go: 'Show the volcanoes', secs: 5,
        draw(g, st) { D.world({ quakes: 1, faint: true, volcanoes: st.over ? 1 : st.p }); D.key([['dot', '#fff36b', 'Earthquake'], ['tri', '#ff7a3d', 'Volcano']], 602); },
        saw: 'Most volcanoes are along the same lines. But look closely. Some earthquake lines have <b>no</b> volcanoes, such as the Himalayas, north of India.', whyAsk: 'why do so many volcanoes sit on the lines?', whyRight: 'rise', because: 'At <b>some</b> plate edges, rock in the mantle melts, and the magma can get to the surface. You will soon find out which edges make magma and which don’t. (A few volcanoes, such as Hawaii, are in the middle of a plate, above an extra-hot spot.)',
        why: [['shake', 'Earthquakes shake the ground until it melts', 'Shaking doesn’t make enough heat. And some earthquake lines have no volcanoes.'], ['rise', 'At some plate edges, rock melts and magma can rise'], ['sun', 'The Sun heats the ground there', 'Magma comes from deep underground, where sunlight never gets to. Icy Iceland has lots of volcanoes.']] },
      { title: 'Which place is the quietest?', intro: 'Three places are marked: Japan, Australia and Chile. They all have a long coast, and they all have the sea next to them.', ask: 'which one had the fewest strong earthquakes?', options: AREAS.map(a => [a.name, a.name]), right: 'Australia', go: 'Count them, and draw the plate edges', secs: 5,
        draw(g, st) { const q = st.over ? 1 : st.p; D.world({ quakes: q, edges: st.over ? 1 : Math.max(0, st.p * 3 - 2), boxes: AREAS.map((a, i) => Object.assign({}, a, { count: st.on || st.over ? Math.round(COUNTS[i] * q) : undefined })) }); D.key([['dot', '#fff36b', 'Strong earthquake'], ['line', '#ffffff', 'Plate edge']], 602); },
        saw: `Japan had ${COUNTS[0]} and Chile had ${COUNTS[2]}. Australia had only ${COUNTS[1]}, even though it is much bigger.`, whyAsk: 'why is Australia so quiet?', whyRight: 'middle', because: 'Follow the white line. It goes through New Zealand and Indonesia, but not Australia. We are in the <b>middle</b> of a plate, a long way from the edges. That is also why there are no active volcanoes on our mainland.',
        why: [['still', 'Australia doesn’t move', 'It does! It moves north about 7 cm each year, which is fast for a plate.'], ['sea', 'The sea protects it', 'Japan has sea all around it too.'], ['middle', 'It is in the middle of a plate, far from the edges']] },
      { title: 'Are all plate edges the same?', intro: 'Every plate is moving, and each one goes in its own direction. Think about what must happen at the edges.', ask: 'what do the plates do at their edges?', options: [['apart', 'They all pull apart'], ['hit', 'They all crash together'], ['mix', 'It depends on the place']], right: 'mix', go: 'Colour the edges', secs: 4,
        draw(g, st) { D.world({ quakes: 0, edges: 1, types: st.p > 0.4 || st.over }); if (st.p > 0.4 || st.over) D.key([['line', D.EDGE.apart, 'Pulling apart'], ['line', D.EDGE.together, 'Pushing together'], ['line', D.EDGE.past, 'Sliding past']], 602); },
        saw: 'There are three colours. The line down the Atlantic Ocean is mostly pulling apart. Around the Pacific Ocean, the plates are mostly pushing together. The sliding edges are mostly shorter pieces, such as the ones in California and New Zealand.', whyAsk: 'why can’t every edge be the same?', whyRight: 'fit', because: 'The plates cover the whole Earth like a jigsaw, so when one plate moves, it leaves a gap behind it, pushes into the plate in front and <b>slides past</b> the plates beside it.',
        why: [['fit', 'When a plate moves away from one neighbour, it moves towards another'], ['size', 'Big plates pull and small plates push', 'Look at the biggest plate, under the Pacific Ocean. It has all three colours around it.'], ['age', 'Old edges stop moving', 'All of these edges are moving today.']] },
    ],
  });

  // ---- 2. Move the plates ---------------------------------------------------------------------------------------------------
  const CELLS = M.cells(), WHY = {
    ridge: ['Why is there magma here?', [['The plates rub together and get hot', 'They are moving apart, so they aren’t rubbing.'], ['A gap opens, and hot mantle rock rises into it and melts', null], ['The sea water heats the rock', 'Deep sea water is cold. It cools the magma into new rock.']], 1, 'As hot mantle rock rises, there is less pressure on it, so part of it <b>melts</b>. The magma fills the gap, cools and becomes <b>new sea floor</b>. The stripes show new rock being added on both sides.'],
    rift: ['Why did the sea come in?', [['It rained for a million years', 'Rain can make lakes in the valley, but this is the sea.'], ['The volcanoes melted ice', 'There was no ice here. Look at the height of the valley floor.'], ['The land stretched, got thin and sank below sea level', null]], 2, 'Pull on a piece of chewing gum: the middle gets <b>thin and sags</b>. Land does this too. First there is a valley, then a narrow sea, and then a new ocean with new crust in the middle.'],
    trench: ['Why did the ocean plate sink, and not the land?', [['Ocean crust is denser', null], ['Water pushed it down', 'The water sits on the sea floor everywhere, but only this edge sinks.'], ['The land moved faster', 'Speed doesn’t decide it. Think about the towel and the pool noodle.']], 0, 'The <b>denser</b> plate sinks. As it heats up, it lets out <b>water</b>. Water makes the hot rock above it melt more easily, just as salt makes ice melt more easily. The magma rises and makes volcanoes.'],
    arc: ['Both plates have ocean crust. Which one sinks?', [['The older, colder one, because it is denser', null], ['The one with more fish in it', 'Fish don’t change the density of the rock!'], ['They both sink', 'Look again. Only one plate goes down.']], 0, 'Sea floor cools as it gets older, and cold rock is <b>denser</b>. So the older plate sinks. The magma above it builds volcanoes on the sea floor, until they stick out of the water as a curved line of <b>islands</b>.'],
    mountain: ['Why are there no volcanoes here?', [['The mountains are too heavy', 'The Andes are heavy too, and they are full of volcanoes.'], ['Neither plate sinks deep into the mantle, so there is no water to melt the rock', null], ['It is too cold on top', 'Snow on top doesn’t cool rock that is deep underground.']], 1, 'Both sides are thick and light for their size, so <b>neither can sink far</b>. They crumple, like two cars in a crash or a rug pushed against a wall. The crust gets folded and very thick.'],
    slide: ['Why are there earthquakes, but no volcanoes?', [['Volcanoes only happen in hot countries', 'Iceland is freezing, and it has lots of them.'], ['The plates move too slowly', 'They move as fast as the plates that pull apart, and those make magma.'], ['There is no gap for magma, and no plate sinks', null]], 2, 'Nothing opens and nothing sinks, so no rock melts. But the edges are rough. They get <b>stuck</b>, then they suddenly <b>slip</b>. That jump is an earthquake.'],
  };
  const V = { move: M.MOVES.some(m => m[0] === url.get('move')) ? url.get('move') : 'apart', pair: M.PAIRS.some(m => m[0] === url.get('plates')) ? url.get('plates') : 'oo', found: {} };
  const clear = () => Object.assign(V, { guess: null, p: 0, on: false, over: false, why: null }), key = () => M.outcome(V.move, V.pair), cell = () => V.move + V.pair; clear();
  const SHORT = { ridge: 'Ridge', rift: 'Rift valley, new sea', trench: 'Trench, volcanoes', arc: 'Trench, islands', mountain: 'Mountains', slide: 'Fault' };
  const board = () => `<table class="board"><tr><th></th>${M.PAIRS.map(p => `<th>${p[1]}</th>`).join('')}</tr>${M.MOVES.map(([m, n]) => `<tr><th>${n}</th>${M.PAIRS.map(([p, pn]) => { const k = M.outcome(m, p), got = V.found[m + p]; return `<td class="${got ? 'got' : ''} ${m + p === cell() ? 'here' : ''}">${k ? `<button type="button" data-cell="${m}-${p}" ${V.on ? 'disabled' : ''} aria-label="${n}, ${pn}: ${got ? SHORT[k] : 'not tested yet'}">${got ? SHORT[k] : '?'}</button>` : 'rare'}</td>`; }).join('')}</tr>`).join('')}</table>`;
  const nextCell = () => { const i = CELLS.findIndex(q => q.join('') === cell()); return [...CELLS.slice(i + 1), ...CELLS.slice(0, i + 1)].find(q => !V.found[q.join('')]); };
  const mover = {
    draw(dt) {
      const k = key();
      if (V.on) { V.p = Math.min(1, V.p + dt / (CALM ? 4 : 10)); const r = document.getElementById('time'); if (r) r.value = Math.round(V.p * 100); if (V.p >= 1) { V.on = false; V.over = true; V.found[cell()] = true; S.render(); } }
      if (!k) { D.begin(); title('Pull apart: ocean + land'); S.text('This one is rare. Choose another pair of plates.', 500, 320, 26, '#fff', 'center', 700); return; }
      D.block(k, V.p, { pair: V.pair, t: S.clock, moving: V.on || V.p > 0 }); title(`${find(M.MOVES, V.move)}: ${find(M.PAIRS, V.pair).toLowerCase()}`);
    },
    side() {
      const k = key(), n = Object.keys(V.found).length;
      let h = `<h2>Move the plates</h2><p class="small muted">You have tested ${n} of ${CELLS.length}. Can you fill in the whole table?</p>${board()}<h3>1. Choose how the plates move</h3>${chips('move', V.move, M.MOVES, { off: V.on })}<h3>Choose which plates meet</h3>${chips('pair', V.pair, M.PAIRS, { off: V.on })}`;
      if (!k) return h + fb('info', 'New splits nearly always start in the <b>middle</b> of land or in the <b>middle</b> of an ocean. So both sides have the same kind of crust. Choose “Ocean + ocean” or “Land + land”.');
      h += `<h3>2. Predict: what will this make?</h3>${chips('guess', V.guess, M.FORMS, { stack: true, off: V.on || V.over })}`;
      if (V.on) return h + `<p><b>Watch the picture.</b> Each second is about ${(M.SCENES[k].myr / (CALM ? 4 : 10)).toFixed(1)} million years.</p>` + row(btn('data-skip="1"', 'Skip to the end', true));
      if (!V.over) return h + row(btn('data-go="1"', 'Move the plates', false, !V.guess)) + (V.guess ? '' : '<p class="small muted">Make a prediction first. It doesn’t matter if it is wrong.</p>');
      const s = M.SCENES[k], ok = V.guess === s.form, [ask, opts, right, because] = WHY[k];
      h += `<h3>3. What happened?</h3>${fb(ok ? 'good' : 'info', `${ok ? 'You predicted it. ' : 'Not what you predicted, and that is useful. '}<b>${find(M.FORMS, s.form)}.</b>`)}<label class="slide">Drag to go back and forward in time<input type="range" id="time" min="0" max="100" value="${Math.round(V.p * 100)}"></label>`;
      h += `<h3>4. ${ask}</h3>${chips('why', V.why, opts.map((o, i) => [i, o[0]]), { stack: true })}`;
      if (V.why !== null && V.why !== right) h += fb('bad', opts[V.why][1] + ' Try another reason.');
      if (V.why === right) {
        const nx = nextCell(); h += fb('good', because) + `<table class="t"><tr><td><b>It makes</b></td><td>${s.name}</td></tr><tr><td><b>Real example</b></td><td>${s.where}</td></tr><tr><td><b>Earthquakes</b></td><td>${s.quakes}</td></tr><tr><td><b>Volcanoes</b></td><td>${s.magma}</td></tr><tr><td><b>Crust</b></td><td>${s.crust}</td></tr><tr><td><b>Scientists call it</b></td><td>a ${s.kind} boundary</td></tr></table>`;
        if (k === 'slide' && V.pair !== 'cc') h += '<p class="small">Compare the three “Slide past” boxes. Does the kind of crust change the result?</p>';
        h += nx ? row(btn(`data-cell="${nx.join('-')}"`, 'Next one to try')) : `<div class="done"><h3>Well done: you have filled in the whole table.</h3><p>Look at the rows and columns. When the plates <b>push together</b>, the kind of crust makes a big difference, because only ocean crust can sink. When they <b>slide past</b>, it makes no difference.</p></div>` + row(btn('data-mode="predict"', 'Next: predict and test'));
      }
      return h;
    },
    input(el) { if (el.id === 'time') { V.p = +el.value / 100; V.on = false; } },
    click(d) {
      if (d.skip) { V.p = 1; return; } if (V.on) return;
      if (d.move) { V.move = d.move; clear(); } if (d.pair) { V.pair = d.pair; clear(); } if (d.cell) { [V.move, V.pair] = d.cell.split('-'); clear(); }
      if (d.guess && !V.over) V.guess = d.guess; if (d.go && V.guess) { V.on = true; V.p = 0; } if (d.why !== undefined) V.why = +d.why;
    },
  };

  // ---- 3. Predict and test ----------------------------------------------------------------------------------------------------
  const predict = window.Poe.predict({
    title: 'Predict and test', next: ['Next: mystery places', 'mystery'],
    done: ['you can explain what plates do', 'Slow movement can do sudden things, sink a sea floor and lift shells to the top of the world.'],
    rounds: [
      { title: 'How does a fault move?', intro: 'A farmer builds a straight fence across a fault. Two plates are sliding past each other here, at 3 cm each year. Watch the fence for <b>900 years</b>.', ask: 'what will the fence do where it crosses the fault?', options: [['smooth', 'Move a tiny bit every year'], ['jump', 'Stay stuck for a long time, then jump'], ['never', 'Never move at all']], right: 'jump', go: 'Watch 900 years', secs: 15, draw(g, st) { D.fence(st.over ? 930 : st.p * 930); },
        saw: 'Far from the fault, the ground moved smoothly. But at the fault, the fence was stuck. It <b>bent</b>, and then it jumped 9 m in one go. That happened every 300 years.', whyRight: 'stuck', because: 'Rough rock locks together, but the plates keep pushing, so the ground bends like a ruler. When the rock can’t hold any more, it <b>snaps</b> forward. That is an <b>earthquake</b>. New Zealand’s Alpine Fault does this about every 300 years, and the last big one was in 1717. Real faults aren’t this regular, so nobody can say which day the next one will come.',
        why: [['stuck', 'Rough rocks lock together until the push is too strong'], ['rest', 'The plates stop for 300 years, then start again', 'Look at the blue line on the graph. The plates never stopped.'], ['fence', 'The fence holds the ground together', 'A fence is much too weak to hold a plate!']] },
      { title: 'Where are the deepest earthquakes?', intro: 'Here are three kinds of plate edge. You will see how deep the earthquakes are at each one.', ask: 'which edge will have the deepest earthquakes?', options: [['apart', 'Where plates pull apart'], ['sink', 'Where one plate sinks under another'], ['past', 'Where plates slide past']], right: 'sink', go: 'Add the earthquakes', secs: 7, draw(g, st) { D.depths(st.over ? 1 : st.p); },
        saw: 'The other two edges only had shallow earthquakes. Where one plate sinks, they went down more than 600 km, and they made a <b>slope</b>.', whyRight: 'cold', because: 'Most of the mantle is too hot and soft to snap. But a sinking plate stays <b>cold and stiff</b> for a long time, so earthquakes can happen inside it, all the way down. The slope of dots shows us where the plate is.',
        why: [['heavy', 'The sea pushes the earthquakes down', 'There is sea above places where plates pull apart too, but those earthquakes are shallow.'], ['cold', 'The cold, stiff plate goes deep, and it can still crack'], ['magma', 'Volcanoes explode down there', 'The magma forms at about 100 km. Some of these earthquakes are six times deeper.']] },
      { title: 'Which sea floor is the oldest?', intro: 'Two plates are pulling apart under the ocean. A ship will drill into the sea floor at three places: A is at the ridge, B is further away and C is the furthest.', ask: 'where will the oldest rock be?', options: [['A', 'A, at the ridge'], ['B', 'B, in between'], ['C', 'C, the furthest away'], ['same', 'They will all be the same age']], right: 'C', go: 'Pull apart, then drill', secs: 8, draw(g, st) { D.drill(st.over ? 1 : st.p, st.over, S.clock); },
        saw: 'The rock at A is new. The rock gets older as you move away from the ridge.', whyRight: 'carry', because: 'All of the new sea floor is made at the ridge, then the plates <b>carry it away</b>, like boxes on a conveyor belt. The boxes that left first are the furthest away. In the 1960s, this was strong evidence that plates really move.',
        why: [['sink', 'Old rock is heavier, so it rolls downhill', 'Rock doesn’t roll. The whole plate moves.'], ['carry', 'New rock forms at the ridge, and the plates carry it away'], ['sea', 'The water is deeper there, so it makes older rock', 'It is deeper there because the rock is old and cold, not the other way around.']] },
      { title: 'Shells on top of the world', intro: 'Climbers have found the <b>fossils of sea creatures</b> near the top of Mount Everest, more than 8 km above the sea. Watch the rock with the shells in it.', ask: 'how did the shells get there?', options: [['flood', 'The sea was once deep enough to cover Everest'], ['up', 'The sea floor was pushed up'], ['carry', 'Birds or people carried them there']], right: 'up', go: 'Push India into Asia', secs: 9, draw(g, st) { D.block('mountain', st.over ? 1 : st.p, { pair: 'cc', t: S.clock, moving: true, shells: true, bare: true }); },
        saw: 'There was a sea between India and Asia. When the two lands met, the sea floor was squashed and folded, and pushed up to the top.', whyRight: 'squash', because: 'The top of Everest is <b>limestone</b>, a rock made on the sea floor. The land on both sides is too light to sink, so the rock between them had only one way to go: <b>up</b>. The Himalayas are still rising today.',
        why: [['float', 'Shells are light, so they floated up', 'These shells are fossils, locked inside solid rock.'], ['squash', 'The land couldn’t sink, so the rock was squeezed up'], ['volcano', 'A volcano threw them up', 'There are no volcanoes in this picture. Neither plate sank deep enough to make magma.']] },
      { title: 'Is the Earth getting bigger?', intro: 'New crust is being made at ridges all the time. The Atlantic Ocean gets wider every year.', ask: 'does this make the Earth bigger?', options: [['yes', 'Yes, it grows a little every year'], ['no', 'No, it stays the same size']], right: 'no', go: 'Follow the crust', secs: 8, draw(g, st) { D.belt(st.over ? 1 : st.p, S.clock); },
        saw: 'Crust was made at one end and destroyed at the other end. The two numbers stayed the same.', whyRight: 'balance', because: 'It is like an escalator. Steps come out at one end and go back in at the other end. The Atlantic Ocean is getting wider, but the Pacific Ocean is getting <b>smaller</b>, because its floor sinks into trenches all around it.',
        why: [['balance', 'Old crust sinks into trenches as fast as new crust is made'], ['shrink', 'The new crust shrinks to nothing when it cools', 'It does shrink a little, but the sea floor is still there. Look at the other end.'], ['stop', 'Ridges only worked long ago', 'They are working now. Iceland had eruptions in the last few years.']] },
    ],
  });

  // ---- 4. Mystery places -------------------------------------------------------------------------------------------------------
  const CLUES = [['quakes', 'Where are the earthquakes?'], ['volcanoes', 'Are there any volcanoes?'], ['land', 'What shape is the land?'], ['gps', 'Which way do the plates move? (GPS)']], star = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const Q = { best: [], done: false };
  const place = i => Object.assign(Q, { i, seen: { quakes: true }, pick: null, wrong: 0, solved: false, view: 'clues', t: 0 }); place(Math.min(7, Math.max(1, parseInt(url.get('place'), 10) || 1)) - 1);
  const told = pl => ({ quakes: { ridge: 'Shallow, in a thin line', rift: 'Shallow, in a narrow strip', slide: 'Shallow, in a thin line', mountain: 'Mostly shallow, but spread out over a wide area', sink: 'Shallow to very deep, along a slope', none: 'Only a few, with no pattern' }[pl.kind], volcanoes: pl.volc.length ? 'Yes, there is a line of them' : 'None', gps: 'The two sides are ' + pl.gps[1], land: { iceland: 'An island, with sea on both sides', andes: 'A deep trench in the sea, then very high mountains', nz: 'Land with mountains on one side of the line', himalaya: 'Extremely high mountains, with high, flat land behind them', newcastle: 'Low land beside the sea', japan: 'A deep trench, then a mountainous island', rift: 'A long valley with high sides' }[pl.land] });
  const mystery = {
    draw(dt) {
      const pl = M.PLACES[Q.i]; Q.t += dt; if (Q.view === 'map') { D.world({ quakes: 1, faint: true, edges: 0.9, pin: pl }); title(pl.name); D.key([['dot', '#fff36b', 'Strong earthquake'], ['line', '#ffffff', 'Plate edge']], 602); return; }
      if (Q.view === 'move') { D.block(pl.scene, loop(Q.t, 9), { pair: { ridge: 'oo', arc: 'oo', trench: 'oc' }[pl.scene] || 'cc', t: S.clock, moving: true }); title(`${pl.name}: speeded up`); return; }
      D.evidence(pl, Q.seen, Q.solved ? pl.name : `Mystery place ${Q.i + 1}`);
    },
    side() {
      if (Q.done) { const all = Q.best.reduce((a, b) => a + b, 0); return `<h2>Mystery places</h2><table class="t">${M.PLACES.map((p, i) => `<tr><td>${p.name}</td><td>${find(M.ANSWERS, p.answer)}</td><td>${star(Q.best[i] || 0)}</td></tr>`).join('')}</table>` + S.finished('you solved every place', `You got ${all} of ${M.PLACES.length * 3} stars. Scientists use the same clues to work out what is happening deep under the ground, where nobody can go.`) + row(btn('data-mode="numbers"', 'Next: how far, how long?')); }
      const pl = M.PLACES[Q.i], facts = told(pl), used = CLUES.filter(k => Q.seen[k[0]]).length;
      let h = `<p class="small muted">Place ${Q.i + 1} of ${M.PLACES.length}</p><h2>${Q.solved ? pl.name : 'What is happening here?'}</h2>`;
      if (!Q.solved) h += '<p>You start with one clue. Open more if you need them, but don’t open more than you need. Two clues or fewer, and right first time, gets 3 stars.</p>';
      h += `<h3>Clues</h3><table class="t">${CLUES.map(([k, n]) => `<tr><td>${n}</td><td>${Q.seen[k] || Q.solved ? `<b>${facts[k]}</b>` : btn(`data-clue="${k}"`, 'Open', true)}</td></tr>`).join('')}</table>`;
      h += `<h3>Your answer</h3>${chips('ans', Q.pick, M.ANSWERS, { stack: true, off: Q.solved })}`;
      if (Q.pick && !Q.solved) h += fb('bad', hint(pl, Q.pick) + (used < 4 ? ' You could open another clue.' : ''));
      if (Q.solved) h += `<p class="bigstars" aria-label="${Q.best[Q.i]} of 3 stars">${star(Q.best[Q.i])}</p>${fb('good', pl.why)}<h3>Look closer</h3>${chips('view', Q.view, [['clues', 'All the clues'], ['map', 'Find it on the map'], ...(pl.scene ? [['move', 'See it move']] : [])])}` + row(btn('data-nextplace="1"', Q.i < M.PLACES.length - 1 ? 'Next place' : 'Finish'));
      return h;
    },
    click(d) {
      if (d.clue) { Q.seen[d.clue] = true; Q.pick = null; }
      if (d.ans && !Q.solved) { Q.pick = d.ans; if (d.ans === M.PLACES[Q.i].answer) { Q.best[Q.i] = M.stars(Object.keys(Q.seen).length, Q.wrong); Q.solved = true; CLUES.forEach(k => { Q.seen[k[0]] = true; }); } else Q.wrong++; }
      if (d.view) { Q.view = d.view; Q.t = 0; } if (d.nextplace) { if (Q.i < M.PLACES.length - 1) place(Q.i + 1); else Q.done = true; } if (d.again) { Q.best = []; Q.done = false; place(0); }
    },
  };
  function hint(pl, a) {
    if (a === 'sink') return 'A sinking plate makes earthquakes that get deeper and deeper. These ones are all shallow.';
    if (pl.answer === 'sink') return 'Some of these earthquakes are hundreds of kilometres deep. Which kind of edge has a cold plate going down that far?';
    if (pl.answer === 'none') return 'A plate edge has a lot of earthquakes, and they make a pattern. How many can you see here?';
    if (a === 'none') return 'There are a lot of earthquakes here. The middle of a plate is much quieter.';
    if (pl.answer === 'crumple') return 'These earthquakes are spread over hundreds of kilometres, not in a thin line. What gets squashed over a wide area?';
    if (a === 'crumple') return 'When two lands crumple, the earthquakes spread over a wide area. These are close to one line.';
    return 'Both of these edges have shallow earthquakes in a thin line. But only one of them makes magma. Are there any <b>volcanoes</b>?';
  }

  // ---- 5. How far, how long? ------------------------------------------------------------------------------------------------------
  const numbers = window.Poe.numbers({ title: 'How far, how long?', next: ['Back to the plates', 'move'], done: ['you can work out how far plates move', 'Centimetres don’t sound like much. But give them enough time, and they can open an ocean.'], make: M.SUMS.map(f => r => { const q = f(r); q.draw = (g, st) => D.sum(q, st); return q; }) });

  window.addEventListener('DOMContentLoaded', () => { S.start({ modes: { start: window.Lesson.tab(intro, ['Find the edges', 'data-mode="edges"']), edges, move: mover, predict, mystery, numbers } }); });
})();
