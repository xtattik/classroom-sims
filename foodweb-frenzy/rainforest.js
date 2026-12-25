// Foodweb Frenzy location: the Daintree rainforest in north Queensland. Who eats whom is simplified from the real rainforest.
// The numbers are made up so that a game takes about 15 minutes. What each number means is explained in savanna.js.
//
// Leaf litter isn't a producer. It is dead leaves and wood, so it only builds up while there are trees to drop it (from), and rots away without them.
//
// Diets come from: Australian Museum (cassowary, long-nosed bandicoot), Wet Tropics Management Authority (cassowary, melomys, wood-eating beetles),
// Rainforest CRC (spotted-tailed quoll), Australian Wildlife Society (Lumholtz's tree-kangaroo), JCU 13131 (dingo), Iguana 14 (amethystine python),
// Australian Journal of Zoology ZO08091 (slaty-grey snake), Mary Cairncross Reserve (melomys) and Wikipedia (red-legged pademelon, rufous owl,
// grey goshawk, wompoo fruit dove, Boyd's forest dragon, green ringtail possum, white-lipped tree frog).
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else { root.Places = root.Places || {}; root.Places.rainforest = make(); } })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SP = {
    fruit: { name: 'Fruit trees', kind: 'plant', level: 1, start: 200, room: 700, food: 1, grow: 0.95 },
    leaf: { name: 'Leafy trees', kind: 'plant', level: 1, start: 200, room: 700, food: 1, grow: 0.9 },
    litter: { name: 'Leaf litter', kind: 'plant', level: 1, start: 170, room: 600, food: 1, grow: 1, from: ['fruit', 'leaf'], note: 'Dead leaves and wood. It isn’t alive, so it can’t make food. It builds up while there are trees to drop it.' },
    worm: { name: 'Earthworms', kind: 'grazer', level: 2, start: 34, room: 140, food: 0.55, need: 1, grow: 0.8, eats: { litter: 1 } },
    beetle: { name: 'Beetles', kind: 'grazer', level: 2, start: 32, room: 130, food: 0.6, need: 1, grow: 0.8, eats: { litter: 1 } },
    caterpillar: { name: 'Caterpillars', kind: 'grazer', level: 2, start: 32, room: 130, food: 0.45, need: 1.1, grow: 0.9, eats: { leaf: 1 } },
    melomys: { name: 'Melomys', kind: 'grazer', level: 2, start: 24, room: 100, food: 0.9, need: 1.4, grow: 0.75, eats: { fruit: 1, leaf: 0.6 } },
    dove: { name: 'Fruit doves', kind: 'grazer', level: 2, start: 22, room: 90, food: 1.8, need: 1.8, grow: 0.6, eats: { fruit: 1 } },
    pademelon: { name: 'Pademelons', kind: 'grazer', level: 2, start: 18, room: 78, food: 4.5, need: 2.6, grow: 0.55, eats: { litter: 1, fruit: 0.6 } },
    cassowary: { name: 'Cassowaries', kind: 'grazer', level: 2, start: 10, room: 38, food: 8, need: 5.2, grow: 0.32, eats: { fruit: 1 } },
    bat: { name: 'Flying foxes', kind: 'grazer', level: 2, start: 20, room: 85, food: 3, need: 2.3, grow: 0.55, eats: { fruit: 1 } },
    possum: { name: 'Ringtail possums', kind: 'grazer', level: 2, start: 18, room: 80, food: 3.8, need: 2.2, grow: 0.52, eats: { leaf: 1, fruit: 0.3 } },
    treekang: { name: 'Tree-kangaroos', kind: 'grazer', level: 2, start: 14, room: 56, food: 5, need: 3.6, grow: 0.42, eats: { leaf: 1 } },
    bandicoot: { name: 'Bandicoots', kind: 'hunter', level: 3, start: 12, room: 46, food: 4.8, need: 1.6, grow: 0.52, eats: { worm: 1, beetle: 0.8 } },
    frog: { name: 'Tree frogs', kind: 'hunter', level: 3, start: 14, room: 48, food: 2.4, need: 1.4, grow: 0.62, eats: { caterpillar: 1, beetle: 0.8 } },
    dragon: { name: 'Forest dragons', kind: 'hunter', level: 3, start: 12, room: 42, food: 2.6, need: 1.4, grow: 0.55, eats: { worm: 1, beetle: 0.7, caterpillar: 0.5 } },
    goshawk: { name: 'Grey goshawks', kind: 'hunter', level: 3.5, start: 6, room: 24, food: 4, need: 6.2, grow: 0.42, eats: { dove: 1, possum: 0.7, bat: 0.5, dragon: 0.4 } },
    owl: { name: 'Rufous owls', kind: 'hunter', level: 3.5, start: 6, room: 24, food: 4, need: 5.6, grow: 0.42, eats: { bat: 1, possum: 0.9, melomys: 0.4, bandicoot: 0.4 } },
    quoll: { name: 'Quolls', kind: 'hunter', level: 3.5, start: 6, room: 26, food: 5, need: 5.6, grow: 0.42, eats: { possum: 1, bandicoot: 0.8, melomys: 0.7 } },
    python: { name: 'Scrub pythons', kind: 'hunter', level: 3.5, start: 6, room: 23, food: 5, need: 6, grow: 0.4, eats: { pademelon: 1, bandicoot: 0.7, bat: 0.6, melomys: 0.4 } },
    slaty: { name: 'Slaty-grey snakes', kind: 'hunter', level: 4, start: 7, room: 26, food: 4, need: 2.6, grow: 0.42, eats: { frog: 1, dragon: 0.8 } },
    dingo: { name: 'Dingoes', kind: 'hunter', level: 4, start: 5, room: 18, food: 6, need: 8.2, grow: 0.4, eats: { pademelon: 1, bandicoot: 0.9, melomys: 0.6, treekang: 0.5, quoll: 0.3 } },
  };
  const STARS = {
    worm: { points: 3, hard: 1, why: 'Eats leaf litter, so it needs trees. Bandicoots and forest dragons dig it up.' },
    beetle: { points: 3, hard: 1, why: 'Eats dead leaves and wood. Three small hunters are after it.' },
    caterpillar: { points: 3, hard: 1, why: 'Breeds fast on leaves, but tree frogs love it.' },
    melomys: { points: 4, hard: 1, why: 'A small native rodent. It breeds fast, but many hunters eat it.' },
    dove: { points: 7, hard: 1, why: 'Eats only fruit. Goshawks hunt it.' },
    bat: { points: 9, hard: 1, why: 'Eats only fruit. Owls and pythons hunt it.' },
    pademelon: { points: 9, hard: 1, why: 'A small wallaby that eats fallen leaves and fruit. Pythons and dingoes hunt it.' },
    possum: { points: 12, hard: 1, why: 'Lives in the treetops on leaves. Three hunters can reach it.' },
    cassowary: { points: 9, hard: 1, why: 'Nothing hunts the adults, but it needs a lot of fruit and breeds slowly.' },
    treekang: { points: 11, hard: 1, why: 'Eats only leaves, high in the trees. Dingoes catch it on the ground.' },
    bandicoot: { points: 21, hard: 2, why: 'Digs for worms and beetles. Four hunters are after it.' },
    frog: { points: 19, hard: 2, why: 'Eats caterpillars and beetles. Snakes hunt it.' },
    dragon: { points: 20, hard: 2, why: 'A lizard that waits on tree trunks for insects and worms.' },
    goshawk: { points: 24, hard: 3, why: 'Hunts doves, possums, flying foxes and lizards, so it can switch.' },
    owl: { points: 25, hard: 3, why: 'Hunts at night for flying foxes and possums.' },
    quoll: { points: 28, hard: 3, why: 'A spotted hunter that climbs. It eats possums, bandicoots and melomys.' },
    python: { points: 24, hard: 3, why: 'Swallows whole pademelons, but copes with smaller food.' },
    slaty: { points: 33, hard: 4, why: 'Eats tree frogs and the eggs of forest dragons. You have to build a long chain.' },
    dingo: { points: 30, hard: 4, why: 'Hunts four kinds of mammal, and sometimes quolls.' },
  };
  const EVENTS = {
    fruiting: { name: 'Heavy fruiting year', good: true, text: 'The fruit trees are loaded, so fruit eaters have a feast.', mul: { fruit: 1.45, bat: 1.25, dove: 1.3, cassowary: 1.15, melomys: 1.2 }, sun: 1.3 },
    wet: { name: 'Good wet season', good: true, text: 'Warm rain falls for months. Trees grow fast, and frogs and worms do well.', mul: { fruit: 1.25, leaf: 1.35, frog: 1.4, worm: 1.4 }, sun: 1.5 },
    corridor: { name: 'New wildlife corridor', good: true, text: 'People plant trees that join two pieces of forest, so animals can move and find mates.', mul: { cassowary: 1.3, treekang: 1.35, pademelon: 1.3, quoll: 1.3, possum: 1.3, bandicoot: 1.2 } },
    rangers: { name: 'Feral pigs removed', good: true, text: 'Rangers trap the pigs that dig up the forest floor.', mul: { worm: 1.35, dragon: 1.4, bandicoot: 1.3, cassowary: 1.2, litter: 1.25 } },
    hatch: { name: 'Insect hatch', good: true, text: 'Millions of insects hatch at once.', mul: { caterpillar: 1.9, beetle: 1.7 } },
    cyclone: { name: 'Cyclone', good: false, text: 'Wind strips the trees. The leaves and branches land on the forest floor.', mul: { fruit: 0.35, leaf: 0.45, litter: 1.7, bat: 0.65, dove: 0.6, possum: 0.75, treekang: 0.75 } },
    dry: { name: 'Long dry season', good: false, text: 'The rain comes months late. The forest floor dries out.', mul: { fruit: 0.65, leaf: 0.7, worm: 0.5, frog: 0.5 }, sun: 0.4 },
    toads: { name: 'Cane toads arrive', good: false, text: 'Hunters that try to eat a cane toad are poisoned. The toads eat beetles too.', mul: { quoll: 0.5, slaty: 0.7, beetle: 0.7 } },
    pigs: { name: 'Feral pigs', good: false, text: 'Pigs dig up the forest floor and eat what they find.', mul: { litter: 0.55, worm: 0.55, dragon: 0.65, cassowary: 0.8, bandicoot: 0.8 } },
    clearing: { name: 'Land clearing', good: false, text: 'Part of the forest is cut down for farms and houses.', mul: { fruit: 0.5, leaf: 0.5, cassowary: 0.7, treekang: 0.65, possum: 0.7, dove: 0.75 } },
    heat: { name: 'Heatwave', good: false, text: 'It gets too hot for animals that live in the treetops.', mul: { bat: 0.5, possum: 0.55, treekang: 0.8, frog: 0.75, leaf: 0.85 } },
    roads: { name: 'Cars and pet dogs', good: false, text: 'A new road brings traffic and dogs into the forest.', mul: { cassowary: 0.65, treekang: 0.65, pademelon: 0.7, bandicoot: 0.75, quoll: 0.75 } },
  };
  const ROWS = [
    [574, 'Trees and leaf litter', ['leaf', 'litter', 'fruit']],
    [466, 'Small plant eaters', ['caterpillar', 'beetle', 'worm', 'melomys', 'dove']],
    [358, 'Large plant eaters', ['treekang', 'possum', 'pademelon', 'cassowary', 'bat']],
    [250, 'Small hunters', ['frog', 'dragon', 'bandicoot']],
    [142, 'Large hunters', ['slaty', 'goshawk', 'quoll', 'dingo', 'python', 'owl'], 14],
  ];
  return { id: 'rainforest', name: 'Daintree rainforest', land: 'rainforest', dry: ['dry', 'heat'], cover: ['cassowary', 'python', 'frog', 'treekang', 'quoll'], one: 'one patch of rainforest', the: 'The rainforest', sow: ['Grow', 'grew', 'grew'], producer: 'It makes its own food from sunlight.', grazers: 'Plant and leaf litter eaters', ask: 'a dingo worth more points than a caterpillar', SP, STARS, EVENTS, ROWS };
});
