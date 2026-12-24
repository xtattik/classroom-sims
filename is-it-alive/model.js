// Is It Alive? The items, the evidence for each MRS GREN test, and the rules that students build.
// A test result is 2 (yes), 1 (sort of) or 0 (no). Everything is tested as it is right now, so a dry seed is tested dry.
(function (root) {
  'use strict';
  const TESTS = [
    { k: 'M', letter: 'M', name: 'Movement', ask: 'Can it move itself, or move parts of itself?' },
    { k: 'R', letter: 'R', name: 'Respiration', ask: 'Does it release energy from food?' },
    { k: 'S', letter: 'S', name: 'Sensitivity', ask: 'Does it notice changes around it and respond?' },
    { k: 'G', letter: 'G', name: 'Growth', ask: 'Does it grow?' },
    { k: 'P', letter: 'R', name: 'Reproduction', ask: 'Can this one make more of its own kind?' },
    { k: 'E', letter: 'E', name: 'Excretion', ask: 'Does it get rid of waste?' },
    { k: 'N', letter: 'N', name: 'Nutrition', ask: 'Does it take in food, or make its own?' },
  ];
  const KEYS = TESTS.map(t => t.k);
  const CALLS = [[2, 'Yes'], [1, 'Sort of'], [0, 'No']];
  const VERDICTS = [['living', 'Living'], ['dead', 'Dead (it was living once)'], ['non', 'Non-living (never alive)']];

  // t: test -> [result, what you see, the reason for the result]. cells and kind are the two extra tests for the rule builder.
  const ITEMS = {
    dog: { name: 'Dog', about: 'A kelpie in the backyard.', truth: 'living', need: 2, cells: 2, kind: 2, zoom: ['cells', 'Living cells, and lots of them'],
      t: { M: [2, 'It runs across the yard.', 'Its own muscles move it.'], R: [2, 'Its body is warm, and it has energy to run.', 'Its cells release energy from food all day and night.'], S: [2, 'You whistle. Its ears go up.', 'It heard you and responded.'], G: [2, 'It was once a tiny puppy.', 'It grew by making more cells.'], P: [2, 'She has a litter of puppies.', 'Dogs make more dogs.'], E: [2, 'It breathes out carbon dioxide, and it wees on your fence.', 'Both are ways to get rid of waste.'], N: [2, 'It eats a bowl of dog food.', 'Food gives it energy and what it needs to grow.'] },
      end: 'A dog passes all seven tests. MRS GREN works well for animals like this.' },
    rock: { name: 'Rock', about: 'A lump of granite.', truth: 'non', need: 2, cells: 0, kind: 0, zoom: ['lattice', 'Mineral crystals. No cells.'],
      t: { M: [0, 'You watch it for a whole day.', 'It only moves if something pushes it.'], R: [0, 'It is as cold as the air around it.', 'It doesn’t release any energy.'], S: [0, 'You poke it, shout at it and shine a torch on it.', 'It doesn’t respond.'], G: [0, 'You come back a year later. It is the same size.', 'It doesn’t grow.'], P: [0, 'There are no baby rocks.', 'It can break, but it can’t make new rock.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [0, 'You leave a sandwich beside it. It doesn’t touch it.', 'It takes nothing in.'] },
      end: 'A rock fails every test, and it was never alive.' },
    tree: { name: 'Gum tree', about: 'A river red gum. It hasn’t walked anywhere in 200 years.', truth: 'living', need: 3, cells: 2, kind: 2, zoom: ['plant', 'Living plant cells with walls and chloroplasts'],
      t: { M: [2, 'You film it for weeks and speed it up. Its shoots bend and its roots push through the soil.', 'It moves parts of itself, but very slowly.'], R: [2, 'Its cells use sugar and oxygen, day and night.', 'Plants respire too. They don’t need lungs to do it.'], S: [2, 'One side is in shade. New shoots grow towards the light.', 'It noticed the light and responded.'], G: [2, 'It is taller every year.', 'It keeps making new cells.'], P: [2, 'It drops thousands of seeds.', 'Each seed could become a new gum tree.'], E: [2, 'Gases pass out of tiny holes in its leaves.', 'It gets rid of gases it doesn’t need.'], N: [2, 'Its leaves use sunlight, water and carbon dioxide to make sugar.', 'It makes its own food.'] },
      end: 'A tree passes every test. It is just slow, so you have to be patient.' },
    leaf: { name: 'Dry brown leaf', about: 'You found it on the footpath.', truth: 'dead', need: 3, cells: 2, kind: 0, zoom: ['empty', 'Empty cells. They stopped working.'],
      t: { M: [0, 'It skips along the path in the wind.', 'The wind moves it. It doesn’t move itself.'], R: [0, 'Its cells have stopped.', 'It no longer releases any energy from food.'], S: [0, 'You shine a bright light on it.', 'It doesn’t respond.'], G: [0, 'A month later it is the same size, only more crumbly.', 'It has stopped growing for good.'], P: [0, 'You plant it. Nothing comes up.', 'It can’t make more.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [0, 'It is brown. The green parts that made food are gone.', 'It can’t make food any more.'] },
      hint: { living: 'It moves only when the wind pushes it. Did it pass any of the tests?', non: 'It isn’t alive now. But where did it come from?' },
      end: 'It fails every test, just like the rock. The difference is its <b>past</b>. It was once part of a living tree, so it is <b>dead</b>, not non-living.' },

    seed: { name: 'Seed in a packet', about: 'It has been in a drawer for two years.', truth: 'living', need: 3, cells: 2, kind: 2, zoom: ['cells', 'Living cells, on pause'],
      t: { M: [0, 'You watch it for a week.', 'It doesn’t move.'], R: [1, 'A very sensitive meter picks up a tiny trace of activity.', 'It respires, but incredibly slowly.'], S: [0, 'You poke it and shine a torch on it.', 'It doesn’t respond while it is dry.'], G: [0, 'Two years later it is the same size.', 'It isn’t growing right now.'], P: [0, 'One seed is still one seed.', 'It can’t make more seeds yet.'], E: [1, 'The meter finds a tiny trace of carbon dioxide.', 'There is some waste, but hardly any.'], N: [1, 'Inside is a small store of food.', 'It uses its stored food very slowly.'] },
      hint: { dead: 'Imagine that you plant it and water it. What could happen? Could that happen to a dead thing?', non: 'Where did the seed come from, and what is stored inside it?' },
      end: 'Add water and it sprouts. The seed was alive all along, but <b>dormant</b> (on pause). It got a very low score, and it is still a living thing.' },
    chair: { name: 'Wooden chair', about: 'It is made of pine.', truth: 'dead', need: 2, cells: 2, kind: 0, zoom: ['empty', 'Empty wood cells. They stopped working.'],
      t: { M: [0, 'It stays where you left it.', 'It can’t move itself.'], R: [0, 'It is the same temperature as the room.', 'It releases no energy.'], S: [0, 'You sit on it. It creaks.', 'Creaking is only the wood bending. It didn’t notice you.'], G: [0, 'It is the same size as last year.', 'It doesn’t grow.'], P: [0, 'You leave two chairs together. You still have two chairs.', 'Chairs don’t make chairs. People do.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [0, 'It takes nothing in.', 'It doesn’t need food.'] },
      hint: { living: 'Did it pass any of the tests?', non: 'A person built the chair. But what was the wood before that?' },
      end: 'The wood grew as part of a living pine tree. So the wood is <b>dead</b>. A plastic chair would be different: plastic is non-living.' },
    car: { name: 'Self-driving car', about: 'It runs on petrol, and nobody is steering.', truth: 'non', need: 4, cells: 0, kind: 0, zoom: ['metal', 'Metal, plastic and computer chips. No cells.'],
      t: { M: [2, 'It drives down the road with nobody steering.', 'It moves itself.'], R: [1, 'Petrol burns in the engine and releases energy.', 'Energy is released from fuel, but not inside cells.'], S: [2, 'A child runs out. The car brakes.', 'Its sensors noticed the child, and it responded.'], G: [0, 'It never gets any bigger.', 'It doesn’t grow.'], P: [0, 'It can’t make a baby car.', 'New cars are built in factories.'], E: [2, 'Exhaust comes out of the back.', 'It gets rid of waste gases.'], N: [2, 'It fills up with petrol.', 'It takes in fuel, a bit like food.'] },
      hint: { living: 'It passes five tests, and that is a lot. But which two does it fail?', dead: 'Dead means that it was alive once. Was this car ever alive?' },
      end: 'It passes or sort of passes <b>five</b> of the seven tests. That is more than the seed, but it was never alive. MRS GREN is starting to struggle.' },

    coral: { name: 'Coral', about: 'It is stuck to the Great Barrier Reef, like a rock.', truth: 'living', need: 3, cells: 2, kind: 2, zoom: ['cells', 'Living animal cells'],
      t: { M: [1, 'It never leaves its spot, but its tiny tentacles wave.', 'It moves parts of itself, but it can’t go anywhere.'], R: [2, 'It takes in oxygen from the water.', 'Its cells use the oxygen to release energy from food.'], S: [2, 'A fish brushes past. The tentacles pull in.', 'It felt the touch and responded.'], G: [2, 'A year later the branches are longer.', 'It grows, but slowly.'], P: [2, 'On a few nights each year, it releases eggs and sperm into the sea.', 'They join to make new coral.'], E: [2, 'Waste passes out into the water.', 'It gets rid of waste.'], N: [2, 'Its tentacles catch tiny animals floating past.', 'It eats. Tiny algae living inside it share food with it too.'] },
      hint: { non: 'Rocks don’t catch food or pull away when they are touched. Look at your results again.', dead: 'Its tentacles are still moving. Look at your results again.' },
      end: 'Coral looks like a rock or a plant, but it is a group of tiny <b>animals</b> living together.' },
    crystal: { name: 'Growing crystal', about: 'A salt crystal hanging in a jar of salty water.', truth: 'non', need: 4, cells: 0, kind: 1, zoom: ['lattice', 'Particles in a neat pattern. No cells.'],
      t: { M: [0, 'It hangs still.', 'It doesn’t move.'], R: [0, 'It doesn’t use any food or oxygen.', 'It doesn’t respire.'], S: [0, 'You shine a torch on it.', 'The light goes through. The crystal doesn’t respond.'], G: [2, 'Each day it is bigger, and its sides stay flat.', 'It grows. More salt sticks to the outside.'], P: [1, 'A chip breaks off. The chip grows into a new crystal.', 'There are now two, but only because one broke.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [1, 'It takes salt out of the water to grow.', 'It takes something in, but it doesn’t use it for energy.'] },
      hint: { living: 'It grows, but how? Does it make anything new, or does salt just stick to the outside?', dead: 'Dead means that it was alive once. Was salt ever alive?' },
      end: 'Growing doesn’t prove that something is alive. A crystal grows the way that a sandcastle does: more is added to the outside.' },
    cloud: { name: 'Cloud', about: 'A storm cloud on a hot afternoon.', truth: 'non', need: 4, cells: 0, kind: 1, zoom: ['drops', 'Tiny drops of water. No cells.'],
      t: { M: [1, 'It drifts across the sky.', 'It moves, but the wind is pushing it.'], R: [0, 'It doesn’t use any food.', 'It doesn’t respire.'], S: [1, 'The air gets colder. More drops form.', 'It changes, but it doesn’t notice anything.'], G: [2, 'In one hour it gets ten times bigger.', 'It really does grow.'], P: [1, 'It splits into two clouds.', 'There are now two, but it only got pulled apart.'], E: [1, 'Rain falls out of it.', 'Something leaves it, but rain isn’t waste.'], N: [1, 'It takes in water vapour from the air.', 'It takes something in, but it isn’t food.'] },
      hint: { living: 'You used “sort of” a lot. Is anything inside the cloud making those things happen?', dead: 'Dead means that it was alive once. Was water ever alive?' },
      end: 'A cloud passes or sort of passes <b>six</b> tests, but it is only drops of water being pushed around.' },
    bee: { name: 'Worker bee', about: 'She will probably never have any young.', truth: 'living', need: 4, cells: 2, kind: 2, zoom: ['cells', 'Living animal cells'],
      t: { M: [2, 'She flies from flower to flower.', 'She moves herself.'], R: [2, 'Her flight muscles use a lot of energy.', 'Her cells release energy from sugar.'], S: [2, 'She finds a flower by its colour and smell.', 'She senses it and flies to it.'], G: [2, 'She grew from an egg, to a larva, to an adult.', 'She has finished growing now, but she did grow.'], P: [0, 'Queens lay the eggs. Most workers never do.', 'This bee can’t make more bees by herself.'], E: [2, 'She leaves the hive to do a poo.', 'She gets rid of waste.'], N: [2, 'She drinks nectar and eats pollen.', 'She takes in food.'] },
      hint: { non: 'She fails only one test. Does that make her a non-living thing?', dead: 'She is flying around!' },
      end: 'She fails the <b>reproduction</b> test, but she is clearly alive. Her <b>kind</b> can reproduce, even if she can’t. Remember this one. You will need it later.' },

    fire: { name: 'Fire', about: 'A campfire.', truth: 'non', need: 7, cells: 0, kind: 1, zoom: ['gas', 'Hot, glowing gas. No cells.'],
      t: { M: [2, 'The flames dance. A bushfire can race across a paddock.', 'It moves and spreads.'], R: [1, 'It uses oxygen and releases energy.', 'That is a lot like respiration, but it doesn’t happen in cells.'], S: [1, 'The wind changes. The flames lean over.', 'It reacts to the wind, but it doesn’t notice it.'], G: [2, 'A spark can become a huge fire.', 'It grows.'], P: [1, 'A spark floats off and starts a new fire.', 'One fire can make another, a bit like reproduction.'], E: [2, 'It gives off smoke and leaves ash.', 'It makes waste.'], N: [2, 'It “eats” wood. Without fuel, it goes out.', 'It takes in fuel.'] },
      hint: { living: 'MRS GREN agrees with you! Fire passes or sort of passes <b>all seven</b> tests. Now try the magnifier. What is fire made of?', dead: 'Dead means that it was alive once. The wood was, but was the flame?' },
      end: 'Fire passes or sort of passes <b>all seven</b> tests, and it still isn’t alive. The seven tests missed something. What does every living thing have that fire doesn’t?' },
    bear: { name: 'Dried-out water bear', about: 'A tiny animal, smaller than a grain of sand. It dried up ten years ago.', truth: 'living', need: 4, cells: 2, kind: 2, zoom: ['cells', 'Cells, dry but not broken'],
      t: { M: [0, 'It is curled into a ball. Nothing moves.', 'It doesn’t move.'], R: [0, 'You try to measure it. You can’t find anything.', 'Its body has almost completely stopped.'], S: [0, 'You poke it. You shine a light on it.', 'It doesn’t respond.'], G: [0, 'It is the same size as ten years ago.', 'It isn’t growing.'], P: [0, 'It can’t lay eggs like this.', 'It can’t make more right now.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [0, 'It hasn’t eaten for ten years.', 'It takes nothing in.'] },
      hint: { dead: 'That is a very fair guess. Try the magnifier. Are its cells broken, or are they waiting?', non: 'It is an animal, so it was certainly alive once. The question is whether it still is.' },
      end: 'Add one drop of water. Soon it uncurls and walks away! Water bears (tardigrades) can pause their bodies for years. It scored <b>zero</b>, the same as a rock, and it is a living thing.' },
    virus: { name: 'Flu virus', about: 'One virus, sitting on a door handle.', truth: 'non', also: 'living', need: 4, cells: 0, kind: 1, zoom: ['coat', 'A coat with instructions inside. No cells.'],
      t: { M: [0, 'It sits there.', 'It can’t move itself. Sneezes and hands move it.'], R: [0, 'It uses no food and no oxygen.', 'It doesn’t respire.'], S: [0, 'You shine a light on it.', 'It doesn’t respond.'], G: [0, 'It never gets bigger.', 'Viruses are put together at full size.'], P: [1, 'It gets into one of your cells. The cell makes hundreds of copies.', 'It is copied, but your cell does all the work.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [0, 'It takes nothing in.', 'It doesn’t eat.'] },
      hint: { dead: 'Dead means that it was alive once and has stopped. A virus on a door handle hasn’t stopped. It can still make you sick.' },
      alsoSay: 'Some scientists agree with you, because viruses carry instructions and get copied. <b>Most</b> scientists say non-living, because a virus isn’t made of cells and can’t do anything on its own.',
      end: 'Most scientists say that viruses are <b>non-living</b>, but some disagree. A virus isn’t made of cells, and it needs a living cell to copy it.' },

    light: { name: 'Light', about: 'A beam from a torch. You can’t even pick it up.', truth: 'non', need: 7, cells: 0, kind: 1, zoom: ['nothing', 'Only energy. It isn’t made of matter at all.'],
      t: { M: [2, 'It crosses the room faster than you can blink.', 'Nothing moves faster than light.'], R: [0, 'It carries energy, but it has no food.', 'Carrying energy isn’t the same as releasing it from food.'], S: [1, 'It hits a mirror and changes direction.', 'It changes, but it doesn’t notice the mirror.'], G: [1, 'The beam gets wider as it travels.', 'It spreads out, but it gets dimmer. Nothing is added.'], P: [1, 'It hits a disco ball. One beam becomes hundreds.', 'There are more beams, but each one is weaker.'], E: [1, 'It leaves some heat in everything it hits.', 'Something is left behind, but it isn’t waste.'], N: [0, 'It takes nothing in on the way.', 'It doesn’t eat.'] },
      hint: { living: 'It passes or sort of passes five tests. Use the magnifier. What is light made of?', dead: 'Dead means that it was alive once. Was light ever alive?' },
      end: 'Light passes or sort of passes <b>five</b> tests. The dry seed managed only three. But light isn’t even made of matter, so it can’t be made of cells.' },
    yeast: { name: 'Brown dust in a packet', about: 'It looks like sand, and it was in the kitchen cupboard.', truth: 'living', need: 3, cells: 2, kind: 2, zoom: ['yeast', 'Tiny round cells, on pause'],
      t: { M: [0, 'It sits there.', 'It doesn’t move.'], R: [1, 'A very sensitive meter picks up a tiny trace of activity.', 'It respires, but incredibly slowly.'], S: [0, 'You poke it and shine a torch on it.', 'It doesn’t respond while it is dry.'], G: [0, 'It is the same size as last month.', 'It isn’t growing right now.'], P: [0, 'You still have the same amount.', 'It isn’t making more while it is dry.'], E: [1, 'The meter finds a tiny trace of carbon dioxide.', 'There is some waste, but hardly any.'], N: [0, 'It hasn’t eaten since it was dried.', 'It takes nothing in while it is dry.'] },
      hint: { non: 'It looks like sand. But does sand look like this under the magnifier?', dead: 'What do bakers do with the brown dust in this packet? Could dead dust do that?' },
      end: 'It is dry <b>yeast</b>, which is a fungus. Add warm water and sugar, and it wakes up, makes gas bubbles and helps bread to rise.' },
    rumour: { name: 'Rumour', about: '“Did you hear about the canteen?” It is going around the school.', truth: 'non', need: 4, cells: 0, kind: 2, zoom: ['nothing', 'Only an idea. It isn’t made of matter at all.'],
      t: { M: [1, 'It goes from Year 7 to Year 12 before recess.', 'It spreads, but people carry it.'], R: [0, 'It doesn’t use any food.', 'It doesn’t respire. The people who tell it do.'], S: [1, 'Each person changes it a little.', 'It changes, but the people are changing it.'], G: [2, 'By lunch the story is much bigger.', 'It grows every time someone tells it.'], P: [2, 'One person tells three. Those three each tell three more.', 'It makes copies of itself very quickly.'], E: [0, 'Nothing comes out of it.', 'It makes no waste.'], N: [0, 'It needs people to listen, but that isn’t food.', 'It takes nothing in.'] },
      hint: { living: 'It copies itself very well. But what is it made of?', dead: 'Dead means that it was alive once. Is a story ever alive?' },
      end: 'A rumour copies itself better than most animals do! People even say that a video “goes viral”. But an idea isn’t made of cells.' },
    bot: { name: 'AI chatbot', about: 'You type to it, and it answers.', truth: 'non', need: 4, cells: 0, kind: 1, zoom: ['code', 'Computer code running on chips. No cells.'],
      t: { M: [0, 'Words appear on the screen, but nothing moves.', 'It has no body to move.'], R: [1, 'It uses a lot of energy to answer you.', 'The energy comes from electricity, not food.'], S: [2, 'You type a question. It answers.', 'It takes in your words and responds to them.'], G: [1, 'Each new version knows more.', 'It gets bigger, but only when people build a bigger one.'], P: [1, 'The program can be copied onto another computer.', 'There are now two, but copying isn’t having young.'], E: [1, 'The computers give off heat.', 'It makes waste heat, but it doesn’t get rid of waste from a body.'], N: [1, 'It needs electricity to work.', 'It takes in energy, but it isn’t food.'] },
      hint: { living: 'It can talk about being alive. Does saying it make it true? Try the magnifier.', dead: 'Dead means that it was alive once. Was a computer program ever alive?' },
      end: 'It answers you better than a dog can, but it is a computer program. Being clever and being alive are different things.' },
  };
  const LEVELS = [
    { name: 'Warm up', items: ['dog', 'rock', 'tree', 'leaf'] },
    { name: 'Tricky', items: ['seed', 'chair', 'car'] },
    { name: 'Hard', items: ['coral', 'crystal', 'cloud', 'bee'] },
    { name: 'Very hard', items: ['bear', 'fire', 'virus'] },
    { name: 'Brain-benders', items: ['light', 'yeast', 'rumour', 'bot'] },
  ];
  const IDS = Object.keys(ITEMS);
  const living = id => ITEMS[id].truth === 'living';
  const value = (id, k) => (k === 'cells' || k === 'kind' ? ITEMS[id][k] : ITEMS[id].t[k][0]);
  const count = id => ({ yes: KEYS.filter(k => value(id, k) === 2).length, sort: KEYS.filter(k => value(id, k) === 1).length });
  // Out of 7: one point for yes, half a point for sort of.
  const score = id => { const c = count(id); return c.yes + c.sort / 2; };
  const byScore = () => [...IDS].sort((a, b) => score(b) - score(a) || IDS.indexOf(a) - IDS.indexOf(b));
  // Which items does a sorting method get wrong? In: called living but isn't. Out: living, but left out.
  const errors = says => ({ in: IDS.filter(id => says(id) && !living(id)), out: IDS.filter(id => !says(id) && living(id)) });
  const passMark = mark => errors(id => score(id) >= mark);
  // A rule is a list of tests. A living thing must pass (or sort of pass) every one.
  const obeys = (id, rule) => rule.length > 0 && rule.every(k => value(id, k) > 0);
  const rule = list => errors(id => obeys(id, list));

  const EXTRA = [
    { k: 'cells', name: 'Made of cells' },
    { k: 'kind', name: 'Its kind can make more of its own kind' },
  ];
  const DEBATES = [
    { id: 'fish', name: 'A fish at the fish shop', story: 'It is made of cells, and its kind can reproduce. So our two-question rule says <b>living</b>. Do you agree?',
      yes: 'The rule says so. It is made of cells, and fish make more fish.', no: 'Its cells have stopped working. No amount of water will bring it back.',
      say: '<b>Scientists agree on this one:</b> it is dead. So we add one word to the rule. A living thing is made of <b>working</b> cells. That word also covers the seed and the water bear, because their cells can start again.' },
    { id: 'mule', name: 'A mule', story: 'A mule has a horse and a donkey as its parents. Almost every mule is unable to have young. Not just one mule, but nearly all of them!',
      yes: 'It eats, runs and kicks. Its working cells keep making new cells.', no: 'If living things must reproduce, a mule fails. So do nearly all other mules.',
      say: '<b>Scientists agree:</b> a mule is alive. Its parents’ kinds can reproduce, and its own cells make new cells. But it does show that “can reproduce” needs careful wording.' },
    { id: 'virus', name: 'A virus', story: 'It has instructions, and it makes copies. But it isn’t made of cells, and it only works inside a living cell.',
      yes: 'It carries genetic instructions, makes copies and changes over time, just as living things do.', no: 'It has no cells. On its own it does nothing. The living cell does all the work.',
      say: '<b>Scientists still argue about this.</b> Most say non-living, because of the cell test. Some say that viruses are at the edge of life. Both sides have good reasons.' },
    { id: 'robot', name: 'A robot that builds copies of itself', story: 'Nobody has built one yet. Imagine a robot that digs up metal, makes the parts and builds more robots just like itself.',
      yes: 'It moves, senses, uses energy and makes more of its own kind. What else could you ask for?', no: 'It isn’t made of cells, and people designed the first one.',
      say: '<b>Our rule says non-living</b>, because it has no cells. But if one were ever built, scientists would argue about it. Some would want to change the rule.' },
    { id: 'alien', name: 'A blob on another planet', story: 'A space probe finds a blob. It eats, grows and splits into new blobs. But it isn’t made of cells.',
      yes: 'It does everything that living things do. Maybe life there works in another way.', no: 'Every living thing we have ever found is made of cells. This isn’t.',
      say: '<b>Nobody knows.</b> Our rule was made from life on <b>Earth</b>, because that is the only life we have ever seen. A new discovery could change the rule. That is how science works.' },
  ];
  const api = { TESTS, KEYS, CALLS, VERDICTS, ITEMS, LEVELS, IDS, EXTRA, DEBATES, living, value, count, score, byScore, passMark, obeys, rule };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AliveModel = api;
})(typeof window !== 'undefined' ? window : this);
