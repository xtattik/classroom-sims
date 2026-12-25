// Foodweb Frenzy location: the African savanna. Who eats whom is simplified from a real savanna. The numbers are made up so that a game takes about 15 minutes.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else { root.Places = root.Places || {}; root.Places.savanna = make(); } })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // start: how many arrive. room: the most the land can hold (plants), or how many before crowding bites (animals). food: energy one of them holds.
  // need: energy one of them needs in a season. grow: fastest growth in a season.
  const SP = {
    grass: { name: 'Grass', kind: 'plant', level: 1, start: 260, room: 900, food: 1, grow: 1.1 },
    shrub: { name: 'Berry bushes', kind: 'plant', level: 1, start: 160, room: 500, food: 1, grow: 0.8 },
    acacia: { name: 'Acacia trees', kind: 'plant', level: 1, start: 150, room: 480, food: 1, grow: 0.65 },
    termite: { name: 'Termites', unit: 'nests', kind: 'grazer', level: 2, start: 30, room: 130, food: 0.6, need: 0.9, grow: 0.7, eats: { grass: 1, acacia: 0.6 } },
    hopper: { name: 'Grasshoppers', unit: 'swarms', kind: 'grazer', level: 2, start: 30, room: 130, food: 0.5, need: 1.1, grow: 0.9, eats: { grass: 1, shrub: 0.5 } },
    hare: { name: 'Hares', kind: 'grazer', level: 2, start: 24, room: 110, food: 0.7, need: 1.5, grow: 0.75, eats: { grass: 1, shrub: 0.6 } },
    warthog: { name: 'Warthogs', kind: 'grazer', level: 2, start: 16, room: 70, food: 4, need: 2.8, grow: 0.55, eats: { grass: 1, shrub: 0.4 } },
    impala: { name: 'Impala', kind: 'grazer', level: 2, start: 20, room: 90, food: 4.2, need: 2.5, grow: 0.55, eats: { grass: 1, shrub: 0.8 } },
    zebra: { name: 'Zebras', kind: 'grazer', level: 2, start: 18, room: 80, food: 6.5, need: 4, grow: 0.45, eats: { grass: 1 } },
    wildebeest: { name: 'Wildebeest', kind: 'grazer', level: 2, start: 20, room: 90, food: 5.2, need: 3.6, grow: 0.5, eats: { grass: 1 } },
    giraffe: { name: 'Giraffes', kind: 'grazer', level: 2, start: 14, room: 55, food: 6, need: 4.2, grow: 0.4, eats: { acacia: 1, shrub: 0.2 } },
    elephant: { name: 'Elephants', kind: 'grazer', level: 2, start: 10, room: 35, food: 10, need: 6, grow: 0.3, eats: { grass: 0.8, acacia: 1, shrub: 0.6 } },
    agama: { name: 'Agama lizards', kind: 'hunter', level: 3, start: 14, room: 33, food: 2, need: 1.3, grow: 0.6, eats: { hopper: 1, termite: 0.8 } },
    aardvark: { name: 'Aardvarks', kind: 'hunter', level: 3, start: 8, room: 27, food: 4, need: 2.6, grow: 0.4, eats: { termite: 1 } },
    mongoose: { name: 'Mongooses', kind: 'hunter', level: 3, start: 10, room: 39, food: 4, need: 2, grow: 0.5, eats: { hopper: 1, termite: 0.8, agama: 0.5 } },
    baboon: { name: 'Baboons', kind: 'hunter', level: 2.5, start: 12, room: 50, food: 8, need: 2.6, grow: 0.4, eats: { shrub: 1, grass: 0.4, hopper: 0.8, hare: 0.2 } },
    cheetah: { name: 'Cheetahs', kind: 'hunter', level: 3, start: 6, room: 26, food: 5, need: 7.8, grow: 0.42, eats: { impala: 1, hare: 0.8, warthog: 0.2 } },
    hyena: { name: 'Hyenas', kind: 'hunter', level: 3, start: 6, room: 28, food: 5, need: 7.8, grow: 0.4, eats: { wildebeest: 1, zebra: 0.7, impala: 0.5, warthog: 0.4 } },
    lion: { name: 'Lions', kind: 'hunter', level: 3, start: 6, room: 26, food: 6, need: 9.1, grow: 0.4, eats: { zebra: 1, wildebeest: 1, warthog: 0.7, giraffe: 0.3 } },
    leopard: { name: 'Leopards', kind: 'hunter', level: 3.5, start: 6, room: 24, food: 5, need: 7.8, grow: 0.4, eats: { impala: 1, baboon: 0.8, warthog: 0.6, hare: 0.3 } },
    python: { name: 'Pythons', kind: 'hunter', level: 3.5, start: 6, room: 30, food: 5.5, need: 3.7, grow: 0.42, eats: { hare: 1, mongoose: 0.8, agama: 0.3 } },
    martial: { name: 'Martial eagles', kind: 'hunter', level: 4, start: 6, room: 22, food: 3, need: 4.7, grow: 0.42, eats: { mongoose: 1, agama: 0.9, python: 0.6, hare: 0.25 } },
  };
  // Every animal can be a player's star. points: for each one alive at the end of every season. The further from the grass, the more it is worth.
  const STARS = {
    termite: { points: 3, hard: 1, why: 'Eats grass and trees. Many animals dig up its nests.' },
    hopper: { points: 2, hard: 1, why: 'Breeds fast, but almost every small hunter eats it.' },
    hare: { points: 4, hard: 1, why: 'Breeds fast on grass and bushes. Many hunters are after it.' },
    warthog: { points: 11, hard: 1, why: 'Digs up grass and roots. Lions and leopards hunt it.' },
    impala: { points: 11, hard: 1, why: 'Eats grass and bushes, but cheetahs and leopards love it.' },
    zebra: { points: 14, hard: 1, why: 'Only needs grass, but lions and hyenas are after it.' },
    wildebeest: { points: 12, hard: 1, why: 'Only needs grass. Big herds, and big hunters.' },
    giraffe: { points: 13, hard: 1, why: 'Reaches the treetops. Few animals can hunt it.' },
    elephant: { points: 6, hard: 1, why: 'Eats every plant, and nothing hunts it. Slow to breed.' },
    baboon: { points: 16, hard: 2, why: 'Eats plants and small animals, so it has back-up food. Watch for leopards.' },
    agama: { points: 18, hard: 2, why: 'A small lizard that needs insects. Eagles hunt it.' },
    mongoose: { points: 20, hard: 2, why: 'Eats insects and lizards. Pythons and eagles hunt it.' },
    aardvark: { points: 18, hard: 2, why: 'Eats only termites, so everything depends on their nests.' },
    cheetah: { points: 24, hard: 3, why: 'Needs hares, impala or warthogs, and they need plants.' },
    hyena: { points: 24, hard: 3, why: 'Hunts four kinds of plant eater, so it can switch.' },
    lion: { points: 23, hard: 3, why: 'Needs big plant eaters, and they need a lot of grass.' },
    leopard: { points: 26, hard: 3, why: 'Hunts four different animals, so it copes if one is lost.' },
    python: { points: 36, hard: 3, why: 'Eats hares, mongooses and lizards. Watch for eagles.' },
    martial: { points: 37, hard: 4, why: 'Hunts the hunters. You have to build the longest food chain.' },
  };

  // Events change numbers straight away (mul), or how fast plants grow this season (sun).
  const EVENTS = {
    rain: { name: 'Good rains', good: true, text: 'Every plant grows fast.', mul: { grass: 1.35, shrub: 1.3, acacia: 1.25 }, sun: 1.6 },
    babies: { name: 'Easy birthing season', good: true, text: 'The weather is mild, so more of the young plant eaters live.', mul: { hare: 1.4, impala: 1.4, zebra: 1.35, wildebeest: 1.4, warthog: 1.4, giraffe: 1.3, elephant: 1.2 } },
    migration: { name: 'The herds arrive', good: true, text: 'Wildebeest and zebras walk in from the south.', mul: { wildebeest: 1.6, zebra: 1.5 }, add: { wildebeest: 10 } },
    rangers: { name: 'Rangers on patrol', good: true, text: 'Poachers stay away. Large animals do well.', mul: { elephant: 1.3, lion: 1.3, leopard: 1.3, cheetah: 1.3, giraffe: 1.2 } },
    insects: { name: 'Insect boom', good: true, text: 'Warm, wet weather hatches millions of insects.', mul: { hopper: 1.9, termite: 1.7 } },
    drought: { name: 'Drought', good: false, text: 'The rain does not come. Plants die back.', mul: { grass: 0.45, shrub: 0.6, acacia: 0.8 }, sun: 0.35 },
    fire: { name: 'Bushfire', good: false, text: 'Fire burns the grass and bushes. Small, slow animals can’t outrun it.', mul: { grass: 0.25, shrub: 0.35, acacia: 0.75, hopper: 0.4, agama: 0.5, hare: 0.7, python: 0.7, mongoose: 0.8 } },
    locusts: { name: 'Locust swarm', good: false, text: 'Locusts strip the plants. They are related to grasshoppers, so insect eaters have a feast.', mul: { grass: 0.5, shrub: 0.6, acacia: 0.8, hopper: 1.8 } },
    poachers: { name: 'Poachers', good: false, text: 'People hunt illegally for tusks, skins and meat.', mul: { elephant: 0.55, lion: 0.7, leopard: 0.6, cheetah: 0.7, zebra: 0.75, giraffe: 0.7, impala: 0.8 } },
    plague: { name: 'Cattle plague', good: false, text: 'A virus spreads from farm cattle to wild animals with hooves.', mul: { wildebeest: 0.4, giraffe: 0.6, warthog: 0.5, impala: 0.7 } },
    distemper: { name: 'Distemper', good: false, text: 'A dog virus spreads to wild hunters.', mul: { lion: 0.65, hyena: 0.7, leopard: 0.75, cheetah: 0.75 } },
    flood: { name: 'Flash flood', good: false, text: 'Burrows and nests fill with water.', mul: { termite: 0.5, hare: 0.6, mongoose: 0.6, aardvark: 0.5, warthog: 0.7, agama: 0.6, python: 0.75 } },
  };

  // Where the badges sit: height on the picture, a name for the row, and the species in it from left to right. A fourth number staggers the row, so arrows along it miss the badges between.
  const ROWS = [
    [560, 'Plants', ['grass', 'shrub', 'acacia']],
    [428, 'Plant eaters', ['termite', 'hopper', 'hare', 'warthog', 'impala', 'zebra', 'wildebeest', 'giraffe', 'elephant']],
    [300, 'Small hunters', ['agama', 'mongoose', 'aardvark', 'baboon']],
    [172, 'Top hunters', ['martial', 'python', 'leopard', 'cheetah', 'hyena', 'lion']],
  ];
  return { id: 'savanna', name: 'African savanna', one: 'one savanna', the: 'The savanna', sow: ['Plant', 'planted', 'was planted'], producer: 'A plant. It makes its own food.', ask: 'a martial eagle worth more points than a zebra', land: 'savanna', dry: ['drought', 'fire'], cover: ['lion', 'zebra', 'elephant', 'martial', 'baboon'], SP, STARS, EVENTS, ROWS };
});
