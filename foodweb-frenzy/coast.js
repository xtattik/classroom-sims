// Foodweb Frenzy location: the coast of New South Wales, where a kelp forest meets the open sea. Who eats whom is simplified from the real coast.
// The numbers are made up so that a game takes about 15 minutes. What each number means is explained in savanna.js.
//
// Diets come from: Australian Museum (blue groper, Port Jackson shark, Sydney octopus, fur seal, white shark, luderick, turban snail, red rock crab),
// NSW DPI (abalone), NSW Environment (bottlenose dolphin), Fishes of Australia (sardine, kingfish), AFMA (arrow squid), Marine and Freshwater Research
// MF20287 (eastern rock lobster), PeerJ 8700 (little penguin), and the Small Pelagic Fishery expert panel report (jack mackerel).
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else { root.Places = root.Places || {}; root.Places.coast = make(); } })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const SP = {
    plankton: { name: 'Phytoplankton', kind: 'plant', level: 1, start: 260, room: 900, food: 0.35, grow: 1.1 },
    kelp: { name: 'Golden kelp', kind: 'plant', level: 1, start: 170, room: 540, food: 1, grow: 0.7 },
    seaweed: { name: 'Small seaweeds', kind: 'plant', level: 1, start: 190, room: 620, food: 1, grow: 0.9 },
    krill: { name: 'Krill', unit: 'swarms', kind: 'grazer', level: 2, start: 36, room: 135, food: 1.8, need: 0.9, grow: 0.9, eats: { plankton: 1 } },
    luderick: { name: 'Luderick', kind: 'grazer', level: 2, start: 20, room: 85, food: 1.4, need: 2.4, grow: 0.55, eats: { seaweed: 1 } },
    abalone: { name: 'Abalone', kind: 'grazer', level: 2, start: 18, room: 75, food: 1.1, need: 1.6, grow: 0.45, eats: { seaweed: 1, kelp: 0.6 } },
    snail: { name: 'Turban snails', kind: 'grazer', level: 2, start: 26, room: 115, food: 0.9, need: 0.9, grow: 0.65, eats: { seaweed: 1, kelp: 0.4 } },
    urchin: { name: 'Sea urchins', kind: 'grazer', level: 2, start: 26, room: 110, food: 1.4, need: 1.3, grow: 0.65, eats: { kelp: 1, seaweed: 0.6 } },
    crab: { name: 'Red rock crabs', kind: 'grazer', level: 2, start: 24, room: 100, food: 1.2, need: 1.1, grow: 0.65, eats: { seaweed: 1 } },
    sardine: { name: 'Sardines', kind: 'hunter', level: 2.5, start: 22, room: 46, food: 4, need: 1.8, grow: 0.62, eats: { krill: 1, plankton: 0.7 } },
    mackerel: { name: 'Jack mackerel', kind: 'hunter', level: 3, start: 13, room: 52, food: 5, need: 2.5, grow: 0.52, eats: { krill: 1 } },
    lobster: { name: 'Rock lobsters', kind: 'hunter', level: 3, start: 10, room: 36, food: 3, need: 2, grow: 0.45, eats: { snail: 1, urchin: 0.8, abalone: 0.3 } },
    groper: { name: 'Blue gropers', kind: 'hunter', level: 3, start: 9, room: 32, food: 4, need: 2.7, grow: 0.42, eats: { urchin: 1, crab: 0.8, snail: 0.5 } },
    pjshark: { name: 'Port Jackson sharks', kind: 'hunter', level: 3, start: 11, room: 40, food: 1.4, need: 1.2, grow: 0.42, eats: { urchin: 1, snail: 0.7, crab: 0.6, abalone: 0.2 } },
    octopus: { name: 'Octopuses', kind: 'hunter', level: 3, start: 10, room: 36, food: 2.4, need: 2.1, grow: 0.5, eats: { crab: 1, abalone: 0.8, snail: 0.5 } },
    squid: { name: 'Arrow squid', kind: 'hunter', level: 3.5, start: 10, room: 31, food: 4.2, need: 2.6, grow: 0.5, eats: { sardine: 1, krill: 0.6 } },
    penguin: { name: 'Little penguins', kind: 'hunter', level: 3.5, start: 8, room: 19, food: 3, need: 3.1, grow: 0.42, eats: { sardine: 1, mackerel: 0.7, krill: 0.4 } },
    kingfish: { name: 'Kingfish', kind: 'hunter', level: 4, start: 6, room: 26, food: 7, need: 3, grow: 0.42, eats: { sardine: 1, mackerel: 0.8, squid: 0.7 } },
    dolphin: { name: 'Dolphins', kind: 'hunter', level: 4, start: 6, room: 24, food: 5, need: 3.4, grow: 0.4, eats: { mackerel: 1, luderick: 0.8, squid: 0.6 } },
    seal: { name: 'Fur seals', kind: 'hunter', level: 4.5, start: 6, room: 24, food: 8, need: 3.8, grow: 0.4, eats: { mackerel: 1, squid: 0.9, sardine: 0.6, octopus: 0.5 } },
    shark: { name: 'White sharks', kind: 'hunter', level: 5, start: 5, room: 18, food: 6, need: 5.8, grow: 0.38, eats: { seal: 1, kingfish: 0.9, pjshark: 0.35, dolphin: 0.4 } },
  };
  const STARS = {
    krill: { points: 3, hard: 1, why: 'Breeds fast on phytoplankton, but half the open sea eats it.' },
    snail: { points: 5, hard: 1, why: 'Grazes on seaweed. Lobsters, gropers, sharks and octopuses crack its shell.' },
    urchin: { points: 4, hard: 1, why: 'Loves kelp. Too many of them can eat a whole kelp forest.' },
    crab: { points: 6, hard: 1, why: 'Eats small seaweeds. Octopuses and gropers are after it.' },
    luderick: { points: 9, hard: 1, why: 'A fish that eats only small seaweeds. Dolphins hunt it.' },
    abalone: { points: 9, hard: 1, why: 'A big sea snail with few hunters, but it is slow to breed.' },
    sardine: { points: 10, hard: 2, why: 'Eats krill and phytoplankton, so it has back-up food. Nearly every big hunter eats it.' },
    mackerel: { points: 17, hard: 2, why: 'Eats only krill, so everything depends on the plankton.' },
    lobster: { points: 16, hard: 2, why: 'Eats sea snails and urchins, and nothing here hunts it.' },
    groper: { points: 18, hard: 2, why: 'Crunches urchins, crabs and snails, so it can switch.' },
    pjshark: { points: 22, hard: 2, why: 'A small shark that crushes shells. White sharks hunt it.' },
    octopus: { points: 20, hard: 2, why: 'Eats crabs, abalone and snails. Fur seals hunt it.' },
    squid: { points: 23, hard: 3, why: 'Eats sardines and krill. Kingfish, dolphins and seals hunt it.' },
    penguin: { points: 24, hard: 3, why: 'Eats small fish and krill, and nothing here hunts it.' },
    kingfish: { points: 34, hard: 3, why: 'Needs shoals of small fish, and they need krill.' },
    dolphin: { points: 36, hard: 3, why: 'Hunts in the open sea and on the reef, so it can switch.' },
    seal: { points: 48, hard: 4, why: 'Hunts four different animals, but white sharks hunt seals.' },
    shark: { points: 49, hard: 4, why: 'Hunts the hunters. You have to build the longest food chain.' },
  };
  const EVENTS = {
    upwelling: { name: 'Cold water rises', good: true, text: 'Cold water from the deep brings up nutrients, and everything that needs sunlight grows fast.', mul: { plankton: 1.4, kelp: 1.25, seaweed: 1.25 }, sun: 1.6 },
    krillboom: { name: 'Krill boom', good: true, text: 'Millions of krill hatch near the surface.', mul: { krill: 1.9 , sardine: 1.15, mackerel: 1.15 } },
    shoals: { name: 'The shoals arrive', good: true, text: 'Huge shoals of small fish swim in along the coast.', mul: { sardine: 1.6, mackerel: 1.4 }, add: { sardine: 10 } },
    park: { name: 'New marine park', good: true, text: 'Fishing stops here, so more reef animals live long enough to breed.', mul: { groper: 1.3, lobster: 1.35, abalone: 1.4, luderick: 1.35, kingfish: 1.25, octopus: 1.25, pjshark: 1.25 } },
    pups: { name: 'Good breeding season', good: true, text: 'The weather is calm, so more pups, chicks and calves live.', mul: { seal: 1.3, penguin: 1.35, dolphin: 1.3, shark: 1.2, squid: 1.3 } },
    heatwave: { name: 'Marine heatwave', good: false, text: 'The sea stays too warm for weeks. Kelp dies, and there is less plankton.', mul: { kelp: 0.4, plankton: 0.55, seaweed: 0.75, krill: 0.7, abalone: 0.7 }, sun: 0.5 },
    storm: { name: 'Storm swell', good: false, text: 'Huge waves rip kelp and animals off the rocks.', mul: { kelp: 0.35, seaweed: 0.55, urchin: 0.7, snail: 0.7, abalone: 0.75, crab: 0.7 } },
    urchins: { name: 'Urchin plague', good: false, text: 'Hungry urchins spread over the reef and eat the kelp down to bare rock.', mul: { urchin: 1.8, kelp: 0.45, seaweed: 0.6, abalone: 0.8 } },
    overfishing: { name: 'Overfishing', good: false, text: 'Boats catch more animals than can be replaced.', mul: { kingfish: 0.6, sardine: 0.6, mackerel: 0.6, squid: 0.65, lobster: 0.6, abalone: 0.6, luderick: 0.7 } },
    oil: { name: 'Oil spill', good: false, text: 'Oil floats in to shore. It coats feathers and fur, and poisons small animals.', mul: { penguin: 0.55, seal: 0.75, dolphin: 0.8, krill: 0.65, crab: 0.65, snail: 0.7, plankton: 0.8 } },
    nets: { name: 'Lost fishing nets', good: false, text: 'Old nets drift through the water and trap large animals.', mul: { seal: 0.7, shark: 0.65, dolphin: 0.7, pjshark: 0.7, kingfish: 0.75, penguin: 0.75 } },
    flood: { name: 'Muddy floodwater', good: false, text: 'Rivers flood and turn the sea brown. Less sunlight gets through.', mul: { kelp: 0.6, seaweed: 0.55, plankton: 0.7, abalone: 0.7, urchin: 0.7 }, sun: 0.35 },
  };
  const ROWS = [
    [574, 'Producers', ['plankton', 'kelp', 'seaweed']],
    [466, 'Plant eaters', ['krill', 'urchin', 'snail', 'abalone', 'crab', 'luderick']],
    [358, 'Small hunters', ['sardine', 'mackerel', 'lobster', 'groper', 'pjshark', 'octopus']],
    [250, 'Large hunters', ['penguin', 'squid', 'kingfish', 'dolphin'], 16],
    [142, 'Top hunters', ['seal', 'shark']],
  ];
  return { id: 'coast', name: 'NSW coast', land: 'coast', dry: ['heatwave'], cover: ['shark', 'penguin', 'octopus', 'groper', 'seal'], one: 'one stretch of coast', the: 'The coast', sow: ['Grow', 'grew', 'grew'], producer: 'It makes its own food from sunlight.', ask: 'a white shark worth more points than a sea urchin', SP, STARS, EVENTS, ROWS };
});
