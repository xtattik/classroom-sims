// Rock Cycle Lab model: what each process does to a rock, where the rock has to be, the journeys, and the solver behind the hints.
//
// A rock is { k: kind, at: place, src: the rock that loose bits came from }.
// Nothing here is scripted by order. A process works, or fails for a real reason, because of what the rock is and where it is.
// Simplified on purpose:
//   - two kinds of magma: "light" (rich in silica) and "dark" (rich in iron and magnesium)
//   - minerals decide the sediment: quartz survives as sand; feldspar and dark minerals rot into clay (mud); limestone dissolves and sea animals build shells from it
//   - times are round, order-of-magnitude guesses. Depths use about 25 to 30 degrees C for each km.
(function (root) {
  'use strict';
  // t: ig igneous, sed sedimentary, met metamorphic, loose sediment, mag magma.   sand / mud: what survives weathering.   squeeze, melt: what it turns into.
  const ROCKS = {
    granite: { name: 'Granite', t: 'ig', sand: 1, mud: 1, squeeze: 'gneiss', melt: 'light', look: 'Big crystals in different colours, locked together.' },
    gabbro: { name: 'Gabbro', t: 'ig', mud: 1, squeeze: 'greenstone', melt: 'dark', look: 'Big, dark crystals, locked together.' },
    basalt: { name: 'Basalt', t: 'ig', mud: 1, squeeze: 'greenstone', melt: 'dark', look: 'Dark, with crystals so tiny that you can hardly see them.' },
    pumice: { name: 'Pumice', t: 'ig', mud: 1, squeeze: 'gneiss', melt: 'light', look: 'Pale and full of gas bubbles. It can float on water!' },
    sandstone: { name: 'Sandstone', t: 'sed', sand: 1, squeeze: 'quartzite', melt: 'light', look: 'Rounded grains of sand, glued together.' },
    shale: { name: 'Shale', t: 'sed', mud: 1, squeeze: 'slate', melt: 'light', look: 'Thin, flat layers. The grains are too small to see.' },
    limestone: { name: 'Limestone', t: 'sed', lime: 1, squeeze: 'marble', melt: 'light', look: 'Pale, with bits of shell in it.' },
    quartzite: { name: 'Quartzite', t: 'met', sand: 1, squeeze: null, melt: 'light', look: 'Sugary crystals with no gaps between them. Very hard.' },
    slate: { name: 'Slate', t: 'met', mud: 1, squeeze: 'schist', melt: 'light', look: 'Smooth and grey. It splits into flat sheets.' },
    schist: { name: 'Schist', t: 'met', sand: 1, mud: 1, squeeze: 'gneiss', melt: 'light', look: 'Wavy and glittery. The flat crystals have lined up.' },
    gneiss: { name: 'Gneiss', t: 'met', sand: 1, mud: 1, squeeze: null, melt: 'light', look: 'Light and dark stripes, made of crystals.' },
    marble: { name: 'Marble', t: 'met', lime: 1, squeeze: null, melt: 'light', look: 'White, sparkling crystals. No shells left.' },
    greenstone: { name: 'Greenstone', t: 'met', mud: 1, squeeze: null, melt: 'dark', look: 'Dark green crystals, squashed into line.' },
    bits: { name: 'Broken bits', t: 'loose', look: 'Loose pieces, still on the hillside.' },
    sand: { name: 'Sand', t: 'loose', rock: 'sandstone', look: 'Loose, rounded grains with water between them.' },
    mud: { name: 'Mud', t: 'loose', rock: 'shale', look: 'Tiny, soft flakes of clay, full of water.' },
    shells: { name: 'Shell pieces', t: 'loose', rock: 'limestone', look: 'Loose bits of shell from sea animals.' },
    light: { name: 'Light magma', t: 'mag', slow: 'granite', fast: 'pumice', look: 'Glowing, thick liquid rock with gas trapped in it.' },
    dark: { name: 'Dark magma', t: 'mag', slow: 'gabbro', fast: 'basalt', look: 'Glowing, runny liquid rock. It is rich in iron.' },
  };
  const TYPES = { ig: 'Igneous', sed: 'Sedimentary', met: 'Metamorphic', loose: 'Sediment', mag: 'Magma' };
  const SOLIDS = Object.keys(ROCKS).filter(k => ['ig', 'sed', 'met'].includes(ROCKS[k].t));
  const TOOLS = [
    ['weather', 'Weather it'], ['beach', 'Carry it to a beach'], ['sea', 'Carry it to deep water'],
    ['bury', 'Bury it'], ['squeeze', 'Heat and squeeze it'], ['melt', 'Melt it'],
    ['slow', 'Cool it slowly'], ['erupt', 'Erupt it'], ['lift', 'Lift it up'],
  ];
  const toolName = k => TOOLS.find(t => t[0] === k)[1];
  const YEARS = { weather: 1e6, beach: 1e5, sea: 1e5, bury: 1e7, squeeze: 1e7, melt: 1e6, slow: 1e6, erupt: 0.01, lift: 1e7 };
  const TIME = { weather: 'about a million years', beach: 'about 100 000 years', sea: 'about 100 000 years', bury: 'about 10 million years', squeeze: 'about 10 million years', melt: 'about a million years', slow: 'about a million years', erupt: 'a few days', lift: 'about 10 million years' };
  const rock = s => ROCKS[typeof s === 'string' ? s : s.k];
  const type = s => rock(s).t;
  const solid = s => ['ig', 'sed', 'met'].includes(type(s));
  const up = s => s.at === 'top' || s.at === 'vent';
  const under = s => ['under', 'deep', 'pluton'].includes(s.at);
  const the = s => 'The ' + rock(s).name.toLowerCase();

  // What happens when a process acts on a rock. ok: false means nothing changed, and the note says why.
  function apply(tool, s) {
    const r = rock(s), no = note => ({ ok: false, s, note }), yes = (n, note, arrow) => ({ ok: true, s: n, note, arrow: arrow || null });
    const arrow = k => [r.t, ROCKS[k].t, tool === 'slow' || tool === 'erupt' ? tool : ''].join('>');
    if (tool === 'weather') {
      if (r.t === 'mag') return no('This is liquid rock, deep underground. It has to become solid first.');
      if (r.t === 'loose') return no('It is already in bits. Rain and wind can only make them smaller.');
      if (!up(s)) return no('There is no rain, wind or ice down here. The rock has to be at the surface first.');
      return yes({ k: 'bits', src: s.k, at: s.at }, r.lime ? 'Rain is slightly acidic, so it slowly dissolves this rock. Bits break off too.' : 'Ice, rain and tree roots break the rock into bits. They stay where they are, for now.', arrow('bits'));
    }
    if (tool === 'beach' || tool === 'sea') {
      if (r.t === 'mag') return no('A river can’t carry liquid rock from deep underground.');
      if (solid(s)) return no(up(s) ? 'It is one big, solid rock. A river can’t carry it until it is broken into bits.' : 'It is buried under kilometres of rock. No river can reach it.');
      if (s.k !== 'bits') return no('The bits have already been dropped here. Now they need something on top of them.');
      const m = ROCKS[s.src];
      if (m.lime) return yes({ k: 'shells', at: tool }, 'Most of this rock is carried to the sea dissolved in water, and you can’t see it. Sea animals use it to build new shells!');
      if (tool === 'beach') {
        if (m.sand) return yes({ k: 'sand', at: 'beach' }, m.mud ? 'The water slows down and drops the sand. The lighter mud floats on, further out to sea.' : 'The water slows down and drops the sand on the beach.');
        return no(`Almost nothing settles here. ${ROCKS[s.src].name} breaks down into mud, and the waves keep mud moving. It needs still water.` + (s.src === 'basalt' ? ' (Some volcanoes do have black sand beaches, but that sand soon rots into mud.)' : ''));
      }
      if (m.mud) return yes({ k: 'mud', at: 'sea' }, m.sand ? 'The sand is dropped near the beach. Only the light mud gets this far, and it settles in the still water.' : 'The light mud floats a long way. It settles in the deep, still water.');
      return yes({ k: 'sand', at: 'beach' }, 'Sand is too heavy to get that far. It was dropped at the beach.');
    }
    if (tool === 'bury') {
      if (r.t === 'mag') return no('It is already deep underground.');
      if (s.k === 'bits') return no('Nothing piles up on a steep hillside. The bits have to be carried to a place where they can settle.');
      if (r.rock) return yes({ k: r.rock, at: 'under' }, `More and more layers pile on top. They squash the ${r.name.toLowerCase()} and push the water out. Minerals glue it into solid rock.`, arrow(r.rock));
      if (!up(s)) return no('It is already buried. To change it, you need more heat.');
      return yes({ k: s.k, at: 'under' }, `${the(s)} is pushed down, and new layers pile on top. It was already solid, so it hasn’t changed yet.`);
    }
    if (tool === 'squeeze') {
      if (r.t === 'mag') return no('It has already melted. You can’t squeeze a liquid into stripes.');
      if (r.t === 'loose') return no('It is still loose, and it is at the surface. Bury it first.');
      if (up(s)) return no('It is too cool at the surface, and nothing is pressing on it. Bury it first.');
      if (!r.squeeze) return no(`${the(s)} is already used to these conditions. Its crystals grow a little, but it is still ${r.name.toLowerCase()}.`);
      return yes({ k: r.squeeze, at: 'deep' }, { quartzite: 'The sand grains grow into each other, and the gaps disappear. It never melted.', slate: 'The clay grows into tiny flat crystals. They all line up, so the rock splits into sheets. It never melted.', schist: 'The flat crystals grow big enough to glitter. It never melted.', gneiss: 'The crystals line up in light and dark stripes. It never melted.', marble: 'New white crystals grow, and they wipe out the shells. It never melted.', greenstone: 'New green crystals grow, and the pressure lines them up. It never melted.' }[r.squeeze], arrow(r.squeeze));
    }
    if (tool === 'melt') {
      if (r.t === 'mag') return no('It has already melted.');
      if (!solid(s)) return no('It is nowhere near hot enough at the surface. Bury it first.');
      if (up(s)) return no('Rock melts at 700 °C or more. It is nowhere near that hot at the surface. Bury it first.');
      return yes({ k: r.melt, at: 'chamber' }, r.lime ? 'This rock is hard to melt. It breaks down and mixes into the hot magma around it.' : r.sand && !r.mud ? 'Quartz is hard to melt, so it melts together with the rocks around it.' : 'It is so hot that the crystals come apart. The rock is now a liquid.', arrow(r.melt));
    }
    if (tool === 'slow' || tool === 'erupt') {
      if (r.t !== 'mag') return no(tool === 'slow' ? 'It is already solid. Only melted rock can cool and set.' : 'Only melted rock can erupt.');
      if (tool === 'slow') return yes({ k: r.slow, at: 'pluton' }, 'It cools deep underground, with hot rock all around it like a blanket. The crystals have plenty of time to grow big.', arrow(r.slow));
      return yes({ k: r.fast, at: 'vent' }, r.fast === 'basalt' ? 'Runny lava pours out and sets quickly in the cool air. The crystals have no time to grow.' : 'Gas makes the magma froth up, like a shaken bottle of soft drink. It sets so fast that the bubbles are trapped.', arrow(r.fast));
    }
    // lift
    if (r.t === 'mag') return no('Liquid rock can’t be lifted up like a block. It can cool where it is, or erupt.');
    if (!under(s)) return no('It is already at the surface.');
    return yes({ k: s.k, at: 'top' }, 'Moving plates push the land up. The rock above it wears away, until it can be seen. It hasn’t changed, only moved.');
  }

  // Every arrow on the rock cycle map.
  const ARROWS = ['ig>loose>', 'sed>loose>', 'met>loose>', 'loose>sed>', 'ig>met>', 'sed>met>', 'met>met>', 'ig>mag>', 'sed>mag>', 'met>mag>', 'mag>ig>slow', 'mag>ig>erupt'];

  const seenBy = (seen, s) => (['ig', 'sed', 'met'].includes(type(s)) && !seen.includes(type(s)) ? [...seen, type(s)].sort() : seen);
  // goal: { k, t, up, seen }. seen lists the types made since the start (the start rock doesn't count).
  const met = (g, s, seen) => (!g.k || s.k === g.k) && (!g.t || type(s) === g.t) && (!g.up || up(s)) && (g.seen || []).every(t => seen.includes(t));
  // The shortest list of processes from here to the goal.
  function search(s0, seen0, done, max) {
    let layer = [{ s: s0, seen: seen0, path: [] }]; const been = new Set(), id = n => [n.s.k, n.s.src || '', n.s.at, n.seen.join()].join('|'); been.add(id(layer[0]));
    for (let d = 0; d < (max || 14); d++) {
      const next = [];
      for (const n of layer) for (const [t] of TOOLS) {
        const r = apply(t, n.s); if (!r.ok) continue;
        const m = { s: r.s, seen: seenBy(n.seen, r.s), path: [...n.path, t] };
        if (done(m, r)) return m.path;
        if (!been.has(id(m))) { been.add(id(m)); next.push(m); }
      }
      layer = next;
    }
    return null;
  }
  const solve = (g, s, seen) => (met(g, s, seen || []) ? [] : search(s, seen || [], n => met(g, n.s, n.seen)));
  const findArrow = (s, found) => search(s, [], (n, r) => r.arrow && !found.includes(r.arrow));

  const MISSIONS = [
    { level: 1, title: 'Sandstone for a city', start: { k: 'granite', at: 'top' }, goal: { k: 'sandstone' }, want: 'Make sandstone.', story: 'Many old buildings in Sydney are made of sandstone. Start with a granite mountain.', why: 'Every grain in a sandstone was once part of an older rock. Much of the sand in Sydney’s sandstone came from very old mountains, far to the south.' },
    { level: 1, title: 'A block for a statue', start: { k: 'shells', at: 'beach' }, goal: { k: 'marble', up: 1 }, want: 'Make marble, and bring it to the surface.', story: 'A sculptor wants a block of white marble. You have a beach covered in shells.', why: 'A marble statue can be made of the shells of animals that lived millions of years ago.' },
    { level: 1, title: 'The rock that floats', start: { k: 'granite', at: 'under' }, goal: { k: 'pumice' }, want: 'Make pumice.', story: 'Rafts of floating pumice sometimes wash up on Queensland beaches. Start with granite, deep underground.', why: 'Granite and pumice can be made from the same magma. Only the cooling is different.' },
    { level: 2, title: 'Kitchen bench', start: { k: 'sandstone', at: 'top' }, goal: { k: 'granite', up: 1 }, want: 'Make granite, and bring it to the surface.', story: 'Granite makes a tough kitchen bench. You have a sandstone cliff.', why: 'A rock can’t be melted at the surface. It had to go down before it could come back as granite.' },
    { level: 2, title: 'Going backwards', start: { k: 'marble', at: 'top' }, goal: { k: 'limestone', up: 1 }, want: 'Make limestone, and bring it to the surface.', story: 'Limestone can turn into marble. Can marble turn back into limestone?', why: 'It can’t simply “un-squeeze”. It has to be broken down and built again from the start.' },
    { level: 2, title: 'A slate roof', start: { k: 'basalt', at: 'vent' }, goal: { k: 'slate', up: 1 }, want: 'Make slate, and bring it to the surface.', story: 'Slate splits into thin sheets, which make good roof tiles. You have fresh black basalt from a volcano.', why: 'This rock has been all three types: igneous, then sedimentary, then metamorphic.' },
    { level: 3, title: 'No quick way', start: { k: 'granite', at: 'top' }, goal: { k: 'quartzite', up: 1 }, want: 'Make quartzite, and bring it to the surface.', story: 'Quartzite is one of the toughest rocks. If you squeeze granite, you get stripy gneiss instead. So how can you do it?', why: 'Weathering sorted out the minerals. The river dropped the quartz sand in one place, and the mud in another.' },
    { level: 3, title: 'Earn your stripes', start: { k: 'sandstone', at: 'top' }, goal: { k: 'gneiss', up: 1 }, want: 'Make gneiss, and bring it to the surface.', story: 'Gneiss (say “nice”) has light and dark stripes. Your sandstone has only one kind of grain, so squeezing it won’t make stripes.', why: 'To get stripes, you need more than one mineral. Melting mixed the sandstone with the rocks around it.' },
    { level: 3, title: 'Dark to light', start: { k: 'basalt', at: 'vent' }, goal: { k: 'granite', up: 1 }, want: 'Make granite, and bring it to the surface.', story: 'If you melt dark basalt, you get dark magma. How can you turn it into light granite?', why: 'Weathering changed what the rock was made of. It washed much of the dark material away and left clay, which makes light magma when it melts.' },
    { level: 4, title: 'The grand tour', start: { k: 'sand', at: 'beach' }, goal: { t: 'ig', up: 1, seen: ['ig', 'met', 'sed'] }, want: 'Make a sedimentary rock, a metamorphic rock and then an igneous rock. Finish at the surface.', story: 'Take a handful of sand through all three types of rock, in as few steps as you can.', why: 'A volcano is the fast lift to the surface. It saves you a step, and about 10 million years.' },
    { level: 4, title: 'Not enough sand', start: { k: 'slate', at: 'top' }, goal: { k: 'sandstone' }, want: 'Make sandstone.', story: 'Slate was made from mud, so it only breaks down into mud. Where will you get sand from?', why: 'Grains of sand have to start as crystals that are big enough. They can grow when a rock is squeezed, or when magma cools slowly.' },
    { level: 4, title: 'Full circle', start: { k: 'granite', at: 'top' }, goal: { k: 'granite', up: 1, seen: ['sed', 'met'] }, want: 'Go through a sedimentary and a metamorphic rock, then get back to granite at the surface.', story: 'Can a granite mountain become a granite mountain again?', why: 'The rock cycle recycles the same material again and again. This mountain is made of the last one.' },
  ].map((m, i) => Object.assign(m, { n: i + 1, par: solve(m.goal, m.start, []).length }));
  const stars = (m, steps, hints) => Math.max(1, (steps <= m.par ? 3 : steps <= m.par + 2 ? 2 : 1) - (hints ? 1 : 0));

  // Mystery rocks: [story, right, feedback]
  const MYSTERY = [
    { k: 'granite', clue: 'Crystals that are locked together, like jigsaw pieces, grew as melted rock cooled.', ask: 'Where did it cool?', opts: [['Deep underground, slowly', 1, 'Big crystals need a long time to grow. Hot rock all around the magma kept it warm.'], ['In the air, quickly', 0, 'Crystals this big can’t grow in a few days.'], ['It never melted', 0, 'Look for grains or stripes. There are none: only locked crystals.']] },
    { k: 'sandstone', clue: 'These are rounded grains, with glue between them. They aren’t locked crystals.', ask: 'Why are the grains round?', opts: [['They melted', 0, 'Then the grains would be gone.'], ['They bumped and rolled in water or wind', 1, 'Grains lose their sharp corners as they travel. So this rock began as another rock, somewhere else.'], ['They were squeezed underground', 0, 'Strong heat and pressure would close up the gaps.']] },
    { k: 'basalt', clue: 'It has crystals, but they are tiny. It is dark, and a few gas bubbles are trapped in it.', ask: 'What happened to it?', opts: [['Lava poured out and set quickly', 1, 'Fast cooling gives the crystals no time to grow.'], ['Magma cooled slowly underground', 0, 'Slow cooling gives big crystals. These are tiny.'], ['Mud was buried in a lake', 0, 'Mud would make flat layers, not bubbles.']] },
    { k: 'limestone', clue: 'You can see pieces of shell. Shells don’t survive melting, or strong heat and pressure.', ask: 'Where did it form?', opts: [['In a volcano', 0, 'Lava would destroy the shells.'], ['On the floor of a warm, shallow sea', 1, 'The shells of sea animals piled up, and were squashed and glued. If you find this rock on a hill, that hill was once under the sea!'], ['In a magma chamber', 0, 'Magma would destroy the shells.']] },
    { k: 'gneiss', clue: 'The crystals are lined up in stripes. That is a sign of strong pressure.', ask: 'How hot did it get?', opts: [['So hot that it melted', 0, 'If it had melted, the crystals would point in all directions, as they do in granite.'], ['It never got hot', 0, 'Cold rock would crack. It couldn’t grow new crystals in stripes.'], ['Very hot, but not enough to melt', 1, 'It stayed solid the whole time, while the crystals slowly lined up.']] },
    { k: 'pumice', clue: 'It is full of bubbles, so there was once gas in a liquid. That liquid was magma.', ask: 'Why are there no big crystals?', opts: [['It set too quickly', 1, 'It froze while it was still frothing. Most of it is natural glass.'], ['It is too old', 0, 'Crystals don’t disappear just because a rock is old.'], ['The river wore them away', 0, 'There were never any big crystals in it.']] },
    { k: 'marble', clue: 'It has locked crystals, but they are all the same white mineral. It fizzes in weak acid, just like limestone.', ask: 'What was it before?', opts: [['Granite', 0, 'Granite has several minerals, and it doesn’t fizz.'], ['Limestone', 1, 'Heat and pressure grew new crystals and wiped out the shells. It is still the same substance, so it still fizzes.'], ['Sandstone', 0, 'Sandstone would turn into quartzite, which doesn’t fizz.']] },
    { k: 'slate', clue: 'It is smooth and splits into flat sheets. This one is tricky! Shale is flat too, but slate is harder, and it rings when you tap it.', ask: 'Why does it split into sheets?', opts: [['Each sheet is one layer of lava', 0, 'Lava flows are much thicker, and have bubbles.'], ['The sheets are old tree rings', 0, 'There are no plants in it.'], ['Pressure lined up its tiny flat crystals', 1, 'They are like the pages of a book. The sheets don’t always match the old layers of mud.']] },
  ];

  function ago(y) { if (y < 1000) return y > 0 ? 'a few days' : 'no time yet'; if (y < 1e6) return `about ${Math.round(y / 1e5) * 100} 000 years`; const m = y < 1e7 ? Math.round(y / 1e5) / 10 : Math.round(y / 1e6); return `about ${m} million years`; }
  const api = { ROCKS, TYPES, SOLIDS, TOOLS, YEARS, TIME, ARROWS, MISSIONS, MYSTERY, toolName, rock, type, solid, up, under, apply, solve, met, seenBy, findArrow, stars, ago };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RockModel = api;
})(typeof window !== 'undefined' ? window : this);
