// Dichotomous Key Lab: the things to sort, their features, the keys, and the rules for building one. No drawing here.
(function (root) {
  'use strict';
  // A step is { a: choice, b: choice, hint }. A choice is { s: statement, to: step | item id | { open: [ids] } }.
  // Every choice has a path such as 'ba': b at the first step, then a at the next.
  const step = (as, ato, bs, bto, hint) => ({ a: { s: as, to: ato }, b: { s: bs, to: bto }, hint });
  const isItem = to => typeof to === 'string', isOpen = to => !!to.open, isStep = to => !isItem(to) && !isOpen(to);

  // f: [yes statement, no statement, items that are a yes]. weak: a question that can't work in a key, and why.
  const SETS = {
    bugs: { name: 'Backyard bugs', one: 'bug', items: { worm: 'Earthworm', spider: 'Spider', snail: 'Snail', ant: 'Ant', dragonfly: 'Dragonfly', centipede: 'Centipede', ladybird: 'Ladybird', slater: 'Slater' },
      f: {
        legs: ['Has legs', 'No legs', 'spider ant dragonfly centipede ladybird slater'],
        shell: ['Has a coiled shell', 'No coiled shell', 'snail'],
        six: ['Exactly six legs', 'Not six legs', 'ant dragonfly ladybird'],
        over: ['More than eight legs', 'Eight legs or fewer', 'centipede slater'],
        wings: ['Large wings showing', 'No large wings showing', 'dragonfly'],
        long: ['Body over five times longer than wide', 'Body shorter than that', 'worm dragonfly centipede'],
        spots: ['Spots on its back', 'No spots', 'ladybird'],
      },
      weak: { scary: ['Looks scary', 'People don’t agree on what is scary. You need a feature that everyone can check.'], moving: ['Is moving', 'That changes. The same bug could be moving now and still in a minute.'] } },
    critters: { name: 'Space critters', one: 'critter', items: { mervo: 'Mervo', quib: 'Quib', dribbit: 'Dribbit', tazzle: 'Tazzle', plonk: 'Plonk', snorf: 'Snorf', zib: 'Zib', wumple: 'Wumple' },
      f: {
        oneeye: ['One eye', 'More than one eye', 'zib plonk mervo tazzle'],
        three: ['Three eyes', 'Fewer than three eyes', 'snorf quib'],
        legs: ['Has legs', 'No legs', 'zib plonk wumple mervo tazzle dribbit'],
        four: ['Four legs', 'Not four legs', 'wumple mervo tazzle'],
        horns: ['Has horns', 'No horns', 'zib tazzle quib wumple'],
        tail: ['Has a tail', 'No tail', 'plonk tazzle snorf wumple'],
        stripes: ['Has stripes', 'No stripes', 'plonk quib wumple'],
        spots: ['Has spots', 'No spots', 'zib mervo dribbit'],
      },
      weak: { cute: ['Is cute', 'That is an opinion. Your partner might say no.'], happy: ['Is in a good mood', 'Moods change, so the key would give a different answer tomorrow.'] } },
    leaves: { name: 'Leaves', one: 'leaf', items: { gum: 'Gum leaf', clover: 'Clover', oak: 'Oak leaf', wattle: 'Silver wattle', banksia: 'Saw banksia', ivy: 'Ivy', lily: 'Waterlily', grass: 'Grass blade' },
      f: {
        leaflets: ['Made of smaller leaflets', 'One single blade', 'clover wattle'],
        three: ['Exactly three leaflets', 'Not three leaflets', 'clover'],
        lobes: ['Deep lobes (bumps) at the edge', 'No deep lobes', 'oak ivy'],
        points: ['Lobes with pointed tips', 'No pointed lobes', 'ivy'],
        teeth: ['Edge like a saw', 'Edge not like a saw', 'banksia'],
        long: ['Over four times longer than wide', 'Shorter and wider than that', 'gum banksia grass'],
        lines: ['Straight veins side by side', 'Veins that branch', 'grass'],
        round: ['Round, with one cut to the middle', 'Not round', 'lily'],
      },
      weak: { nice: ['Looks nice', 'People don’t agree on what looks nice.'], big: ['Is big', 'Big compared with what? A young leaf is small and an old one is large.'] } },
    gear: { name: 'Lab equipment', one: 'piece of equipment', items: { beaker: 'Beaker', bunsen: 'Bunsen burner', tube: 'Test tube', tripod: 'Tripod', cylinder: 'Measuring cylinder', basin: 'Evaporating basin', flask: 'Conical flask', thermo: 'Thermometer' },
      f: {
        clear: ['You can see through it', 'You can’t see through it', 'beaker tube cylinder flask thermo'],
        scale: ['Has scale lines', 'No scale lines', 'beaker cylinder flask thermo'],
        holds: ['Can hold a liquid you pour in', 'Can’t hold a liquid you pour in', 'beaker tube cylinder basin flask'],
        tall: ['Over four times taller than wide', 'Shorter and wider than that', 'tube cylinder thermo'],
        spout: ['Has a pouring spout', 'No pouring spout', 'beaker cylinder basin'],
        legs: ['Has three legs', 'No legs', 'tripod'],
        slope: ['Narrow neck and sloping sides', 'No sloping sides like that', 'flask'],
      },
      weak: { heavy: ['Is heavy', 'Heavy compared with what? You would need a number, such as “more than 100 g”.'], used: ['Is being used', 'That changes from lesson to lesson.'] } },
  };
  const yes = (set, f, id) => SETS[set].f[f][2].split(' ').includes(id);
  const nameOf = id => { for (const s in SETS) if (SETS[s].items[id]) return SETS[s].items[id]; return id; };

  // ---- the ready-made keys ----------------------------------------------------------------------------
  const KEYS = {
    bugs: step('No legs', step('Has a shell', 'snail', 'No shell', 'worm', 'Is it carrying a shell?'),
      'Has legs', step('Six legs', step('Large wings showing', 'dragonfly', 'No large wings showing', step('Round body with spots', 'ladybird', 'Narrow waist, no spots', 'ant', 'Look at the shape of its body.'), 'Can you see big wings?'),
        'More than six legs', step('Eight legs', 'spider', 'More than eight legs', step('Short, oval body', 'slater', 'Long, thin body', 'centipede', 'Look at the shape of its body.'), 'Count the legs on one side, then double it.'), 'Count the legs on one side, then double it.'), 'Look for legs along its sides.'),
    critters: step('One eye', step('Two legs', step('Has horns', 'zib', 'No horns', 'plonk'), 'Four legs', step('Has a tail', 'tazzle', 'No tail', 'mervo')),
      'More than one eye', step('No legs', step('Has stripes', 'quib', 'No stripes', 'snorf'), 'Has legs', step('Has spots', 'dribbit', 'Has stripes', 'wumple'))),
    gear5: step('You can see through it', step('Has scale lines', step('Tall and narrow', 'cylinder', 'About as wide as it is tall', 'beaker'), 'No scale lines', 'tube'), 'You can’t see through it', step('Has three legs', 'tripod', 'No legs', 'bunsen')),
    bugs5: step('No legs', step('Has a shell', 'snail', 'No shell', 'worm'), 'Has legs', step('Six legs', 'ant', 'More than six legs', step('Eight legs', 'spider', 'More than eight legs', 'centipede'))),
    leaves5: step('Made of leaflets', step('Three leaflets', 'clover', 'Many leaflets', 'wattle'), 'One single blade', step('Has deep lobes', step('Rounded lobes', 'oak', 'Pointed lobes', 'ivy'), 'No lobes', 'gum')),
    critters5: step('One eye', step('Has horns', 'zib', 'No horns', 'plonk'), 'More than one eye', step('No legs', 'snorf', 'Has legs', step('Has spots', 'dribbit', 'Has stripes', 'wumple'))),
  };
  // A visitor that is not in the critter key. Following the key still ends at a name: Snorf.
  const STRANGER = { eyes: 3, legs: 0, horns: 1, tail: 0, skin: 'spots', ends: 'bab', looks: 'snorf' };

  // ---- reading a key ----------------------------------------------------------------------------------------
  // Steps are numbered level by level, so step 1 is first and the numbers only ever go up along a path.
  function cards(key) {
    const out = [], line = [[key, '']]; let n = 0;
    const num = new Map();
    for (let i = 0; i < line.length; i++) { const [st, p] = line[i]; num.set(st, ++n); ['a', 'b'].forEach(k => { if (isStep(st[k].to)) line.push([st[k].to, p + k]); }); }
    line.forEach(([st, p]) => ['a', 'b'].forEach(k => {
      const to = st[k].to;
      out.push({ path: p + k, parent: p, depth: p.length + 1, step: num.get(st), side: k, s: st[k].s, item: isItem(to) ? to : null, open: isOpen(to) ? to.open : null, go: isStep(to) ? num.get(to) : null });
    }));
    return out;
  }
  const at = (key, path) => { let to = key; for (const k of path) to = to[k].to; return to; };
  const items = key => cards(key).filter(c => c.item).map(c => c.item);
  const pathTo = (key, id) => { const c = cards(key).find(x => x.item === id); return c ? c.path : null; };
  // What the key tells you about an item, read back from the start.
  const story = (key, id) => { const p = pathTo(key, id); return [...p].map((k, i) => at(key, p.slice(0, i))[k].s); };

  // ---- building a key -------------------------------------------------------------------------------------------
  // The whole group starts as one open pile. Each split replaces a pile with a step.
  const begin = ids => ({ open: ids });
  const pile = ids => (ids.length === 1 ? ids[0] : { open: ids });
  function split(key, path, yesText, noText, yesIds) {
    const group = at(key, path).open, y = group.filter(i => yesIds.includes(i)), n = group.filter(i => !yesIds.includes(i));
    if (!y.length || !n.length) return null;
    return put(key, path, step(yesText, pile(y), noText, pile(n)));
  }
  function put(key, path, to) {
    if (!path) return to;
    const copy = { ...key, [path[0]]: { ...key[path[0]], to: put(key[path[0]].to, path.slice(1), to) } };
    return copy;
  }
  const idsUnder = to => (isItem(to) ? [to] : isOpen(to) ? to.open : [...idsUnder(to.a.to), ...idsUnder(to.b.to)]);
  // Takes a step (and everything after it) back to a pile.
  const undo = (key, path) => put(key, path, { open: idsUnder(at(key, path)) });
  const piles = key => (isOpen(key) ? [''] : cards(key).filter(c => c.open).map(c => c.path));
  const finished = key => !piles(key).length;
  function tryFeature(set, key, path, f) {
    const S = SETS[set], group = at(key, path).open;
    if (S.weak[f]) return { why: S.weak[f][1] };
    const y = group.filter(i => yes(set, f, i));
    if (!y.length || y.length === group.length) return { why: `Every ${S.one} in this pile gives the same answer, so nothing gets split. Look for something that is different.` };
    return { key: split(key, path, S.f[f][0], S.f[f][1], y), sizes: [y.length, group.length - y.length] };
  }
  const best = n => { const k = Math.floor(Math.log2(n)); return (n * k + 2 * (n - 2 ** k)) / n; };
  function score(key) { const d = cards(key).filter(c => c.item).map(c => c.depth); return { most: Math.max(...d), mean: d.reduce((a, b) => a + b, 0) / d.length, best: best(d.length) }; }

  // ---- the layouts -------------------------------------------------------------------------------------------------
  const VIEWS = {
    tree: { name: 'Branched tree', how: 'Start at the top. Follow the branch that fits.', good: 'You can see the whole key at once.', watch: 'It gets very wide when there are lots of things.' },
    side: { name: 'Sideways tree', how: 'Start on the left and move to the right.', good: 'There is more room for words on each branch.', watch: 'It gets very tall when there are lots of things.' },
    nested: { name: 'Nested list', how: 'Read down. Each new pair is pushed in under the choice you made.', good: 'Easy to type, and groups stay together.', watch: 'The two halves of a pair can end up far apart.' },
    table: { name: 'Numbered table', how: 'Choose a or b, then jump to the step number that it gives you.', good: 'It stays neat, even with hundreds of steps. Field guides often use it.', watch: 'You have to jump around, so it’s easy to lose your place.' },
    boxes: { name: 'Boxes in boxes', how: 'Start with the biggest boxes. Move into the box that fits.', good: 'It shows which things belong in the same group.', watch: 'The inside boxes get tiny.' },
    circle: { name: 'Circle', how: 'Start in the middle and move outwards.', good: 'It fits a lot into a small space.', watch: 'Some of the words are sideways.' },
    one: { name: 'One at a time', how: 'You only see the pair that you need now, like in a phone app.', good: 'Nothing else gets in the way.', watch: 'You can’t see the whole key.' },
  };
  const JOBS = [
    ['A poster of six animals', 'Your class wants a poster for the wall. Students should be able to see the <b>whole key</b> at once.', 'tree', { table: 'It would work, but people would have to jump from number to number. Which one shows the paths as a picture?', one: 'A poster can’t change pages, and this layout hides most of the key.' }],
    ['A field guide to 300 plants', 'You are writing a <b>printed book</b>. The key has 299 steps, and it has to fit on normal pages.', 'table', { tree: 'A tree with 300 ends would be many metres wide!', one: 'Paper can’t change when you tap it, so you would need a page for every step.' }],
    ['A phone app for bushwalkers', 'The screen is <b>small</b>, and people are walking. They need to tap one answer after another.', 'one', { tree: 'The whole tree on a phone would be too small to read.', table: 'Tiny rows and lots of scrolling. What could the phone do for you instead?' }],
  ];

  // ---- spot the copying mistake -------------------------------------------------------------------------------------
  // edit: what the copy shows instead. bad: paths that count as finding it.
  const COPIES = [
    { set: 'gear', key: 'gear5', to: 'table', edit: { ba: { item: 'bunsen' }, bb: { item: 'tripod' } }, bad: ['ba', 'bb'], clue: 'Follow one path to its end in the tree. Then follow the same path in the copy.', why: 'Two names were <b>swapped</b>. The copy said that a Bunsen burner has three legs.' },
    { set: 'gear', key: 'gear5', to: 'table', edit: { b: { go: 2 } }, bad: ['b'], clue: 'The names are all right this time. Check the numbers that tell you where to go.', why: 'Step 1b sent you to <b>the wrong number</b>. It should say “Go to 3”. In the copy, nobody could ever reach step 3.' },
    { set: 'bugs', key: 'bugs5', to: 'nested', edit: { bbb: { s: 'Eight legs' } }, bad: ['bbb'], clue: 'The two choices in a pair must be different from each other.', why: 'Both halves of the pair said <b>the same thing</b>. With eight legs, you wouldn’t know which one to pick, and a centipede wouldn’t fit at all.' },
    { set: 'leaves', key: 'leaves5', to: 'boxes', edit: { aa: { item: 'gum' }, bb: { item: 'clover' } }, bad: ['aa', 'bb'], clue: 'Read all the boxes around each leaf. Is every one true?', why: 'Two leaves were in <b>each other’s boxes</b>. A clover leaf has three leaflets, and a gum leaf is one single blade.' },
    { set: 'critters', key: 'critters5', to: 'circle', edit: { ba: { s: 'Has legs' }, bb: { s: 'No legs' } }, bad: ['ba', 'bb'], clue: 'Start in the middle and find Snorf. Do you pass the same words as in the tree?', why: 'The two statements were <b>the wrong way around</b>, so every critter after that step came out wrong.' },
  ];

  // ---- good questions -----------------------------------------------------------------------------------------------------
  // o: [question, feature or item or 'vague', right?, feedback]
  const ASK = [
    { set: 'critters', title: 'Your first question', story: 'You need to sort eight space critters. You want to find any critter with <b>as few questions as possible</b>.', ask: 'Which question should come first?', o: [
      ['Does it have one eye?', 'oneeye', true, 'It splits the group in half. Whatever the answer is, four critters are gone. Three questions will find any of them.'],
      ['Is it Zib?', '=zib', false, 'It works, but it only rules out one critter. If the answer is no, you still have seven to go.'],
      ['Is it cute?', 'vague', false, 'Nobody can agree on that, so the critters get stuck in the middle.'],
      ['Does it have three eyes?', 'three', false, 'You can check it, so it’s a fair question. But six critters could be left. Can you find a more even split?']] },
    { set: 'bugs', title: 'Bugs under a log', story: 'You found eight bugs under a log. Your partner will use your key <b>tomorrow</b>, without you there to help.', ask: 'Which question should come first?', o: [
      ['Is it moving?', 'vague', false, 'That changes. The spider might be moving today and still tomorrow.'],
      ['Does it have exactly six legs?', 'six', true, 'Everyone gets the same answer when they count, and it splits the group 3 and 5. That is close to half.'],
      ['Is it creepy?', 'vague', false, 'That is an opinion. Your partner might love spiders.'],
      ['Does it have a coiled shell?', 'shell', false, 'You can check it, but only the snail has one. Seven bugs would be left.']] },
    { set: 'leaves', title: 'Fix a weak question', story: 'A student wrote “Is the leaf long?”. Their partner asked, “Long compared with what?”', ask: 'Which question fixes the problem?', o: [
      ['Is the leaf very long?', 'vague', false, 'How long is “very” long? People still won’t agree.'],
      ['Is it longer than most leaves?', 'vague', false, 'Which leaves? Your partner hasn’t seen the same ones as you.'],
      ['Is it over four times longer than it is wide?', 'long', true, 'Now you can measure it with a ruler, so everyone gets the same answer.']] },
    { set: 'gear', title: 'The prep room', story: 'You are making a key to help Year 7 put equipment back in the right cupboard.', ask: 'Which question should come first?', o: [
      ['Is it a beaker?', '=beaker', false, 'It works, but it only rules out one thing. It’s a guess, not a feature.'],
      ['Can you see through it?', 'clear', true, 'Easy to check, never changes, and it splits the group 5 and 3.'],
      ['Is it heavy?', 'vague', false, 'Heavy compared with what? A feature needs to be something that you can check.'],
      ['Is it being used?', 'vague', false, 'That changes all day long.']] },
  ];
  // Where each item goes for a question: 'y', 'n' or '?' (people can't agree).
  const goes = (set, f, id) => (f === 'vague' ? '?' : f[0] === '=' ? (f.slice(1) === id ? 'y' : 'n') : yes(set, f, id) ? 'y' : 'n');

  const api = { SETS, KEYS, STRANGER, VIEWS, JOBS, COPIES, ASK, yes, nameOf, cards, at, items, pathTo, story, begin, split, undo, piles, finished, tryFeature, score, best, idsUnder, goes, isItem, isOpen, isStep };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KeyModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
