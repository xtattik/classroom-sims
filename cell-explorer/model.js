// Cell Explorer: what is in each cell, what each part does, the build, mystery and specialised cell questions, and the quiz rules.
(function (root) {
  'use strict';
  // Parts marked extra (ribosomes, ER, Golgi, lysosomes) only show with the "Extra parts" layer or quiz option.
  // jobs: quiz level 3 wording. clues: quiz level 4 wording. Neither may contain the name of the part.
  const PARTS = {
    membrane: { name: 'Cell membrane', job: 'Controls what goes in and out of the cell.', like: 'the security gate of a factory',
      stop: 'Useful things would leak out, and harmful things could get in.', look: 'A thin, bendy layer around the cell. In a cell with a wall, it sits just inside the wall.',
      jobs: ['Controls what goes in and out of the cell', 'Lets food and oxygen in, and lets wastes out'],
      clues: ['Useful things are leaking out of this cell, and harmful things are getting in. Which part is damaged?', 'Oxygen has reached the cell from outside. Which thin layer does it pass through to get into the cytoplasm?'] },
    cytoplasm: { name: 'Cytoplasm', job: 'Jelly that fills the cell. Many chemical reactions happen in it.', like: 'the factory floor, where the work gets done',
      stop: 'The other parts would have nothing to sit in, and many reactions would stop.', look: 'The jelly in between all of the other parts. It is mostly water.',
      jobs: ['The jelly that fills the cell, where many chemical reactions happen', 'Holds the other parts in place and lets things move between them'],
      clues: ['Food has just come into the cell. Which jelly does it drift through to reach the other parts?', 'This part is mostly water, and all the smaller parts sit in it. Which part is it?'] },
    nucleus: { name: 'Nucleus', job: 'Holds the DNA, which has the instructions for the cell.', like: 'the manager’s office, where the plans are kept',
      stop: 'The cell would have no instructions, so it couldn’t repair itself or make new parts for long.', look: 'A large ball, often the easiest part to see with a microscope.',
      jobs: ['Holds the DNA and controls the cell', 'Keeps the instructions for everything the cell makes'],
      clues: ['A scientist wants to collect DNA from this cell. Which part should they look in?', 'This cell has lost its instructions, so it can’t make new parts. Which part is missing?'] },
    mitochondria: { name: 'Mitochondria', one: 'mitochondrion', job: 'Release energy from food. This is called cellular respiration.', like: 'the power station of the factory',
      stop: 'The cell would run very low on energy, and most of its work would stop.', look: 'Small bean shapes with a folded layer inside. A busy cell has lots of them.',
      jobs: ['Release energy from food', 'Where cellular respiration happens'],
      clues: ['The cell has plenty of food and oxygen, but it is running out of energy. Which part isn’t working?', 'Muscle cells need lots of energy, so they are packed with these. Which part is it?'] },
    chloroplast: { name: 'Chloroplasts', one: 'chloroplast', job: 'Use sunlight to make food. This is called photosynthesis.', like: 'a solar-powered kitchen',
      stop: 'The cell couldn’t make its own food.', look: 'Green ovals. The green colour is chlorophyll, which takes in light.',
      jobs: ['Use sunlight to make food', 'Where photosynthesis happens'],
      clues: ['The plant is in bright sunlight, but this cell can’t make any sugar. Which part isn’t working?', 'A leaf cell has lots of these. An onion cell grows in the dark and has none. Which part is it?'] },
    vacuole: { name: 'Vacuole', job: 'Stores water and other substances.', like: 'the storeroom and water tank',
      stop: 'The cell would have nowhere to store water. A plant cell would go floppy.', look: 'A clear bubble of watery liquid. It is huge in most plant cells, and small or missing in animal cells.',
      jobs: ['Stores water and other substances', 'The cell’s storage space'],
      clues: ['The cell has taken in extra water and needs somewhere to store it. Which part does it use?', 'Nobody watered this plant, and it is drooping. Which water store inside the cell has shrunk?'] },
    wall: { name: 'Cell wall', job: 'A stiff outer layer that supports and protects the cell.', like: 'the brick walls of the factory',
      stop: 'The cell would lose its firm shape, and it could burst if it took in too much water.', look: 'A thick layer around the outside. Animal cells don’t have one.',
      jobs: ['A stiff outer layer that supports the cell', 'Protects the cell and helps to keep its shape'],
      clues: ['The cell took in lots of water, but it didn’t burst. Which stiff layer held it in?', 'A tree has no bones, but it stands up tall. Which stiff part of its cells helps?'] },
    ribosome: { name: 'Ribosomes', one: 'ribosome', extra: true, job: 'Build proteins.', like: 'the assembly line',
      stop: 'The cell couldn’t make any proteins, so it couldn’t grow or repair itself.', look: 'Tiny dots. Some float in the cytoplasm, and some sit on the ER.',
      jobs: ['Build proteins', 'Follow the instructions from the DNA to join up proteins'],
      clues: ['The instructions have arrived, but no proteins are being built. Which part isn’t working?', 'These tiny dots join small pieces into long protein chains. Which part is it?'] },
    er: { name: 'Endoplasmic reticulum (ER)', extra: true, job: 'A folded network that helps to make proteins and move them around.', like: 'a workshop with conveyor belts',
      stop: 'New proteins would not get folded or moved to where they are needed.', look: 'Folded sheets close to the nucleus. The part with ribosomes on it is called rough ER.',
      jobs: ['A folded network that moves new proteins through the cell', 'Folds new proteins and carries them away from the nucleus'],
      clues: ['New proteins are stuck beside the nucleus and can’t travel. Which folded network isn’t working?', 'This network has ribosomes all over its surface. Which part is it?'] },
    golgi: { name: 'Golgi apparatus', extra: true, job: 'Packs proteins into bubbles and sends them where they are needed.', like: 'the mail room',
      stop: 'Finished proteins would pile up and never be sent out.', look: 'A stack of curved, flat sacs with small bubbles around it.',
      jobs: ['Packs proteins and sends them where they are needed', 'Sorts finished proteins into small bubbles for delivery'],
      clues: ['Finished proteins are piling up because nothing is packing them. Which part isn’t working?', 'A gland cell sends lots of packages out of the cell. Which part wraps them?'] },
    lysosome: { name: 'Lysosomes', one: 'lysosome', extra: true, job: 'Break down old cell parts, waste and germs.', like: 'the recycling centre',
      stop: 'Waste and worn-out parts would build up.', look: 'Small round bags filled with digestive enzymes.',
      jobs: ['Break down old cell parts and waste', 'Small bags that digest waste and germs'],
      clues: ['Worn-out parts are building up, and nothing is recycling them. Which part isn’t working?', 'A white blood cell has swallowed some bacteria. Which part digests them?'] },
    dna: { name: 'Loop of DNA', job: 'Holds the instructions for the cell. It floats in the cytoplasm, because there is no nucleus.', like: 'a set of plans pinned up in the middle of the workshop',
      stop: 'The cell would have no instructions.', look: 'A long, tangled loop in the middle of the cell.',
      jobs: ['Holds the instructions, with no nucleus around it', 'One long tangle that tells the bacterium what to make'],
      clues: ['This cell has no nucleus. So where are its instructions?', 'Before this cell splits in two, it must copy its instructions. Which part does it copy?'] },
    flagellum: { name: 'Flagellum', job: 'A long tail that spins to push the cell along.', like: 'the propeller on a boat',
      stop: 'The bacterium couldn’t swim.', look: 'A long, thin tail. Some bacteria have one, some have many, and some have none.',
      jobs: ['Spins to push the cell along', 'Helps the cell to swim'],
      clues: ['There is food nearby, but this cell can’t swim to it. Which part is broken?', 'This cell moves through water like a boat with a propeller. Which part pushes it?'] },
    pili: { name: 'Pili', job: 'Tiny hairs that stick to surfaces and to other cells.', like: 'the hooks on a strip of Velcro',
      stop: 'The bacterium would be washed off surfaces more easily.', look: 'Short, thin hairs all around the outside.',
      jobs: ['Tiny hairs that stick to surfaces', 'Help the cell to hold on to things'],
      clues: ['This cell keeps being washed off your teeth. Which part usually holds it on?', 'Two bacteria want to stick to each other. Which tiny hairs do they use?'] },
  };
  const CELLS = {
    animal: { name: 'Animal cell', short: 'Animal', parts: ['membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'vacuole', 'ribosome', 'er', 'golgi', 'lysosome'],
      about: 'Animals are built from cells like this. It has no stiff wall, so it can have almost any shape.', notes: { vacuole: 'Animal cells have only a few small vacuoles, or none.' } },
    plant: { name: 'Plant cell', short: 'Plant', parts: ['wall', 'membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'chloroplast', 'vacuole', 'ribosome', 'er', 'golgi'],
      about: 'This one is from a leaf. It has a stiff wall, so it is boxy. It makes its own food.', notes: { wall: 'In plants, the wall is made of cellulose.', vacuole: 'A plant cell usually has one large vacuole. When it is full of water, it pushes outwards and keeps the cell firm.', mitochondria: 'Plant cells need these too. The chloroplasts make the food, and the mitochondria release the energy from it.' } },
    fungus: { name: 'Fungal cell', short: 'Fungus', ext: true, parts: ['wall', 'membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'vacuole', 'ribosome', 'er', 'golgi'],
      about: 'This is yeast, a fungus used to make bread. The bump is a new yeast cell growing on its side.', notes: { wall: 'In fungi, the wall is made of chitin. Insect shells have chitin in them too.' } },
    bacterium: { name: 'Bacterial cell', short: 'Bacterium', ext: true, parts: ['wall', 'membrane', 'cytoplasm', 'dna', 'flagellum', 'pili', 'ribosome'],
      about: 'Bacteria are much smaller and simpler than the other cells. They have no nucleus.', notes: { wall: 'Nearly all bacteria have a wall. It is not made of cellulose or chitin.', membrane: 'Bacteria have no mitochondria. Many release energy from food at their membrane.' } },
  };
  const partsOf = (cell, extra) => CELLS[cell].parts.filter(p => extra || !PARTS[p].extra);
  const has = (cell, p) => CELLS[cell].parts.includes(p);

  // ---- Build a cell. "big" and "small" are the two vacuole pieces. --------------------------------
  const TRAY = { core: ['membrane', 'wall', 'cytoplasm', 'nucleus', 'mitochondria', 'chloroplast', 'big', 'small'], ext: ['membrane', 'wall', 'cytoplasm', 'nucleus', 'dna', 'mitochondria', 'chloroplast', 'big', 'small', 'flagellum', 'pili'] };
  const trayName = p => ({ big: 'One large vacuole', small: 'Small vacuoles' }[p] || PARTS[p].name);
  const drawnAs = p => (p === 'big' || p === 'small' ? 'vacuole' : p);
  const BUILDS = [
    { cell: 'animal', ask: 'Build an animal cell', need: ['membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'small'],
      no: { wall: 'Animal cells have no cell wall. That is why they can bend and change shape.', chloroplast: 'Animals can’t make food from sunlight. They get their food by eating.', big: 'That is far too big for an animal cell. It has small vacuoles, or none.' } },
    { cell: 'plant', ask: 'Build a plant leaf cell', need: ['wall', 'membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'chloroplast', 'big'],
      no: { small: 'Close. A plant cell usually has one large vacuole in place of lots of small ones.' } },
    { cell: 'fungus', ext: true, ask: 'Build a yeast cell (a fungus)', need: ['wall', 'membrane', 'cytoplasm', 'nucleus', 'mitochondria', 'small'],
      no: { chloroplast: 'Fungi can’t make their own food. They soak it up from things around them.', big: 'One vacuole that fills most of the cell is a plant feature. Yeast vacuoles are smaller.', dna: 'A fungus keeps its DNA in a nucleus, like plants and animals do.', flagellum: 'Yeast can’t swim. It has no tail.', pili: 'Pili belong to a much smaller kind of cell.' } },
    { cell: 'bacterium', ext: true, ask: 'Build a bacterium', need: ['wall', 'membrane', 'cytoplasm', 'dna', 'flagellum', 'pili'],
      no: { nucleus: 'Bacteria have no nucleus. Their DNA is loose in the cytoplasm.', mitochondria: 'Bacteria have no mitochondria. They are about the size of one!', chloroplast: 'Bacteria have no chloroplasts. (A few kinds can still use sunlight, but in their membranes.)', big: 'There is no room for that. The whole bacterium is tiny.', small: 'Most bacteria have no vacuoles.' } },
  ];
  // What happens when a piece is added: ok, or a reason it bounced out.
  function tryPart(build, placed, p) {
    if (placed.includes(p)) return { ok: false, why: 'That part is already in.', repeat: true };
    if (!build.need.includes(p)) return { ok: false, why: build.no[p] };
    if (p !== 'membrane' && p !== 'wall' && !placed.includes('membrane')) return { ok: false, early: true, why: 'That does belong, but there is nothing to hold it in yet. Which thin layer goes around every cell?' };
    return { ok: true, why: PARTS[drawnAs(p)].job };
  }
  const builtAll = (build, placed) => build.need.every(p => placed.includes(p));

  // ---- Mystery cells ---------------------------------------------------------------------------------
  const MYSTERY = [
    { title: 'Mystery cell 1', from: 'This cell was rubbed off with a cotton bud.', cell: 'animal', opts: ['plant', 'animal'], look: { flip: true },
      ev: [['It has no cell wall', true], ['It has a nucleus', false, 'Plant cells have a nucleus too, so this doesn’t rule out a plant.'], ['It has mitochondria', false, 'Both plant and animal cells have them. Which part is missing here?']],
      wrong: 'Look at the edge of the cell. Is there a thick wall?', done: 'It is a cheek cell, from the inside of someone’s mouth.' },
    { title: 'Mystery cell 2', from: 'This cell is part of something growing in the school garden.', cell: 'plant', opts: ['plant', 'animal'], look: {},
      ev: [['It has a cell membrane', false, 'Every cell has a membrane. Find something that only plants have.'], ['It has green chloroplasts', true], ['It has cytoplasm', false, 'Every cell has cytoplasm. Find something that only plants have.']],
      wrong: 'Look at the green parts. Which cells can make food from sunlight?', done: 'It is a leaf cell. The chloroplasts give leaves their green colour.' },
    { title: 'Mystery cell 3', from: 'This cell came from a kitchen. It has no green parts at all.', cell: 'plant', opts: ['plant', 'animal'], look: { skip: ['chloroplast'], flip: true },
      ev: [['It has no chloroplasts', false, 'That would point to an animal cell. What do you see that an animal cell never has?'], ['It has a cell wall and one large vacuole', true], ['It has a nucleus', false, 'Both kinds have a nucleus, so this doesn’t help.']],
      wrong: 'It isn’t green, but look at the thick wall and the shape.', done: 'It is an onion cell. Onions grow under the ground, where there is no light, so chloroplasts would be no use there. <b>Not every plant cell is green.</b>' },
    { title: 'Mystery cell 4', from: 'This cell came from a sick puppy at the vet. The vet can count more than twice as many mitochondria as usual.', cell: 'animal', opts: ['plant', 'animal'], look: { more: true },
      ev: [['It is colourful', false, 'The colours here are only added to help you. What about the parts?'], ['It has lots of mitochondria', false, 'Plant cells can have lots too. That tells you how busy the cell is.'], ['It has no cell wall and no chloroplasts', true]],
      wrong: 'Is there a cell wall? Are there any chloroplasts?', done: 'It is a liver cell. The liver does hundreds of jobs, so it needs lots of mitochondria to release energy.' },
    { title: 'Mystery cell 5', ext: true, from: 'This cell came from a tub of yoghurt. It is far smaller than the others.', cell: 'bacterium', opts: ['plant', 'animal', 'fungus', 'bacterium'], look: { skip: ['flagellum'] },
      ev: [['It has a cell wall', false, 'Plants and fungi have walls too. What is missing in the middle?'], ['Its DNA is loose, with no nucleus', true], ['It has cytoplasm', false, 'Every cell has cytoplasm.']],
      wrong: 'Look in the middle. Is there a nucleus?', done: 'It is a bacterium. Friendly bacteria turn milk into yoghurt. Not all bacteria have a tail.' },
    { title: 'Mystery cell 6', ext: true, from: 'This cell was in some bread dough that was starting to rise.', cell: 'fungus', opts: ['plant', 'animal', 'fungus', 'bacterium'], look: {},
      ev: [['It has a nucleus and a wall, but no chloroplasts or large vacuole', true], ['It has a nucleus', false, 'Plants and animals have one too. You need more than one clue.'], ['It has a cell wall', false, 'That rules out animals, but plants and bacteria have walls too.']],
      wrong: 'Check three things: nucleus, cell wall, chloroplasts.', done: 'It is yeast, a fungus. It makes the gas that puts bubbles in bread.' },
    { title: 'Mystery cell 7', ext: true, from: 'This cell was cut from something that was growing under the soil.', cell: 'plant', opts: ['plant', 'animal', 'fungus', 'bacterium'], look: { skip: ['chloroplast'] },
      ev: [['It is boxy, with a wall and one large vacuole', true], ['It has no chloroplasts', false, 'Fungi have no chloroplasts either. What makes this one a plant?'], ['It has mitochondria', false, 'Fungi and animals have them too.']],
      wrong: 'Fungi have a wall too. Look at the shape, and at the size of the vacuole.', done: 'It is from a carrot. A carrot is a root, so it gets no light and has no chloroplasts.' },
  ];

  // ---- Specialised cells ------------------------------------------------------------------------------
  const SPECIAL = {
    red: { name: 'Red blood cell', where: 'animal' }, nerve: { name: 'Nerve cell', where: 'animal' }, muscle: { name: 'Muscle cell', where: 'animal' },
    sperm: { name: 'Sperm cell', where: 'animal' }, root: { name: 'Root hair cell', where: 'plant' }, palisade: { name: 'Leaf (palisade) cell', where: 'plant' },
  };
  const JOBS = [
    { title: 'Carry oxygen', cell: 'red', ask: 'Your body needs a cell that <b>carries oxygen</b> through tiny blood vessels. Which cell suits the job?',
      hint: 'It has to be small and round enough to squeeze along, with lots of room inside.',
      why: [['It has no nucleus, so there is more room to carry oxygen', true], ['It has no nucleus, so it can grow faster', false, 'Without a nucleus, it can’t grow or divide at all. What could fill that space?'], ['Its red colour attracts oxygen', false, 'The red comes from haemoglobin, the protein that holds the oxygen. Think about the space inside.']] },
    { title: 'Send a message', cell: 'nerve', ask: 'You decide to wiggle your toes. Which cell can carry that <b>message a long way</b>, from your spine to your foot?',
      hint: 'Look for something shaped like a cable.',
      why: [['It is long and stretchy, so it can pull', false, 'Pulling is what muscles do. What would a long cable be good for?'], ['It has one very long fibre, with branches that connect to other cells', true], ['It can swim through your blood', false, 'It stays in place. The message moves along it.']] },
    { title: 'Pull on a bone', cell: 'muscle', ask: 'You kick a ball. Which cell can <b>shorten and pull</b> on a bone?',
      hint: 'It is long, and it needs plenty of energy. Which parts release energy?',
      why: [['It has lots of vacuoles to store water', false, 'Look again at the small orange parts. What do they do?'], ['It is long, and it has lots of mitochondria to release energy', true], ['It has a stiff wall to push against', false, 'Animal cells have no wall.']] },
    { title: 'Reach the egg', cell: 'sperm', ask: 'Which cell can <b>swim</b> to an egg cell, carrying DNA from the father?',
      hint: 'What would help something this small to swim?',
      why: [['It has a tail to push it and a smooth, narrow head', true], ['It has branches to grab the egg', false, 'Those branches belong to a different cell. How does this one move?'], ['It is flat, so it floats', false, 'It has to push itself along. Which part does that?']] },
    { title: 'Drink from the soil', cell: 'root', ask: 'Which cell is best at <b>taking in water</b> from the soil?',
      hint: 'It should touch as much soil as it can.',
      why: [['Its long arm gives it more surface touching the soil', true], ['Its chloroplasts soak up the water', false, 'There are no chloroplasts here, because it is dark in the soil. Look at the shape.'], ['Its long arm holds a message', false, 'That is a nerve cell. What does this arm touch?']] },
    { title: 'Make food for a tree', cell: 'palisade', ask: 'Which cell is best at <b>making food from sunlight</b>?',
      hint: 'Which green parts make food?',
      why: [['It is tall, so it can store more water', false, 'It does store water, but its job here is making food. What is it full of?'], ['It has no nucleus, so more light gets in', false, 'It does have a nucleus. What are all the green parts for?'], ['It is packed with chloroplasts, which catch the light', true]] },
    { title: 'Predict: hummingbird', only: 'muscle', ask: 'A hummingbird beats its wings about 50 times a second. What would you expect to see <b>lots of</b> in its wing muscle cells?',
      why: [['Chloroplasts', false, 'A bird can’t make food from light. What releases energy from food?'], ['Mitochondria', true], ['Vacuoles', false, 'Those store water. What does fast movement use up?']],
      done: 'Fast wings need lots of energy, and mitochondria release it. Hummingbird flight muscle has some of the most crowded mitochondria of any animal with a backbone.' },
    { title: 'Predict: bottom of a leaf', only: 'palisade', ask: 'The top of a leaf gets more light than the bottom. Where would you expect cells to have the <b>most chloroplasts</b>?',
      why: [['Near the top', true], ['Near the bottom', false, 'Chloroplasts need light to make food. Where is there more light?'], ['In the roots under the tree', false, 'There is no light down there.']],
      done: 'The tall cells near the top of the leaf have the most chloroplasts, because they get the most light. That is why the top of a leaf often looks greener.' },
  ];

  // ---- Quiz -----------------------------------------------------------------------------------------------
  // fast and slow: seconds for the full speed bonus, and for none.
  const LEVELS = {
    1: { name: 'Spot it', about: 'You get a name. Find the part.', type: 'find', fast: 2, slow: 10 },
    2: { name: 'Name it', about: 'A part lights up. Choose its name.', type: 'name', fast: 3, slow: 12 },
    3: { name: 'What does it do?', about: 'You get a job. Find the part that does it.', type: 'find', fast: 5, slow: 20 },
    4: { name: 'Cell detective', about: 'You get a problem or a clue. Work out which part it is about.', type: 'find', fast: 7, slow: 28 },
  };
  const COUNT = 10, FIRST = 100, SECOND = 50, BONUS = 50, MAX = COUNT * (FIRST + BONUS);
  const shuffle = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  function choicesFor(part, cells, extra, r) {
    let pool = [...new Set(cells.flatMap(c => partsOf(c, extra)))];
    if (pool.length < 7) pool = [...new Set([...pool, 'wall', 'chloroplast'])];
    // The DNA loop and the nucleus are easy to mix up, so they are offered together.
    if (part === 'dna') pool = [...new Set([...pool, 'nucleus'])];
    const near = { wall: 'membrane', membrane: 'wall', dna: 'nucleus', mitochondria: 'chloroplast', chloroplast: 'mitochondria' }[part];
    const rest = shuffle(pool.filter(p => p !== part && p !== near), r);
    return shuffle([part, ...(near ? [near] : []), ...rest].slice(0, 4), r);
  }
  // Some clues are about one kind of living thing, so they only go with that cell.
  const CLUE_ONLY = { vacuole: ['plant'], wall: ['plant'], mitochondria: ['animal'], golgi: ['animal'] };
  function makeQuestion(level, cell, part, cells, extra, r, v) {
    const p = PARTS[part]; let variant = v === undefined ? Math.floor(r() * 2) : v;
    if (level === 4 && variant === 1 && CLUE_ONLY[part] && !CLUE_ONLY[part].includes(cell)) variant = 0;
    const q = { level, cell, part, variant, type: LEVELS[level].type };
    q.text = level === 1 ? `Find the <b>${p.name.toLowerCase().replace('golgi', 'Golgi').replace('dna', 'DNA').replace('(er)', '(ER)')}</b>` : level === 2 ? 'What is the glowing part called?' : level === 3 ? p.jobs[variant] : p.clues[variant];
    if (q.type === 'name') q.choices = choicesFor(part, cells, extra, r);
    return q;
  }
  // Every part comes up once before any part repeats, and never twice in a row.
  function makeQuiz(level, cells, extra, r, count) {
    count = count || COUNT;
    const seen = {}, out = [];
    const all = [...new Set(cells.flatMap(c => partsOf(c, extra)))];
    while (out.length < count) {
      let round = shuffle(all, r);
      if (out.length && round[0] === out[out.length - 1].part) round = [...round.slice(1), round[0]];
      round.forEach(part => {
        if (out.length >= count) return;
        const homes = cells.filter(c => has(c, part)), last = out.length ? out[out.length - 1].cell : null;
        const pick = homes.length > 1 && homes.includes(last) && r() < 0.6 ? homes.filter(c => c !== last) : homes;
        const s = seen[part] = seen[part] || { n: 0, v: Math.floor(r() * 2) };
        out.push(makeQuestion(level, pick[Math.floor(r() * pick.length)], part, cells, extra, r, (s.v + s.n++) % 2));
      });
    }
    return out;
  }
  const speedBonus = (level, secs) => { const { fast, slow } = LEVELS[level]; return Math.round(BONUS * Math.max(0, Math.min(1, (slow - secs) / (slow - fast)))); };
  // tries: 1 = right first time, 2 = right second time, 0 = not found.
  const points = (level, tries, secs, clock) => (tries === 1 ? FIRST + (clock ? speedBonus(level, secs) : 0) : tries === 2 ? SECOND : 0);
  const scoreKey = o => `cell-explorer|${o.level}|${[...o.cells].sort().join('+')}|${o.extra ? 'extra' : 'core'}|${o.clock ? 'clock' : 'calm'}`;
  const maxScore = clock => (clock ? MAX : COUNT * FIRST);

  const api = { PARTS, CELLS, partsOf, has, TRAY, trayName, drawnAs, BUILDS, tryPart, builtAll, MYSTERY, SPECIAL, JOBS, LEVELS, COUNT, makeQuiz, makeQuestion, choicesFor, speedBonus, points, scoreKey, maxScore };
  if (typeof module !== 'undefined') module.exports = api; else root.CellModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
