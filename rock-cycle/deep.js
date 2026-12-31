// Rock Cycle Lab, Stage 6 part: the numbers for cooking a mudstone, and the rock key.
//   Depths and temperatures follow the usual textbook sequence for mudstone. Real boundaries are gradual and depend on the rock.
//   Heating with depth: about 30 degrees C per km in ordinary crust, about 45 under a volcanic mountain range, about 10 in a slab sinking at a trench (rounded).
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.DeepModel = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PLACES = {
    normal: { n: 'Buried under an ordinary continent', g: 30 }, arc: { n: 'Under a volcanic mountain range', g: 45 },
    slab: { n: 'Dragged down in a sinking plate', g: 10 }, magma: { n: 'Near a body of magma, 3 km down', g: null },
  };
  // v: depth in km, or for magma the distance from it in metres. Returns [temperature in degrees C, depth in km].
  const spot = (place, v) => (place === 'magma' ? [105 + 595 * Math.exp(-v / 300), 3] : [15 + PLACES[place].g * v, v]);
  const pressure = km => km * 0.275; // thousands of atmospheres (kbar), for rock of density 2.8
  function rock(T, km) {
    const r = km > 0.05 ? (T - 15) / km : 0;
    if (km > 5 && r < 5) return 'none';
    if (r > 70) return T >= 900 ? 'magma' : T >= 750 ? 'migmatite' : T >= 400 ? 'hornfels' : T >= 200 ? 'baked' : 'mudstone';
    if (r < 15 && km >= 15 && T >= 150 && T < 550) return 'blueschist';
    return T >= 900 ? 'magma' : T >= 750 ? 'migmatite' : T >= 600 ? 'gneiss' : T >= 450 ? 'schist' : T >= 300 ? 'phyllite' : T >= 150 ? 'slate' : 'mudstone';
  }
  // line: how well the crystals line up (0 to 1). size: crystal size. bands: light and dark stripes.
  const ROCKS = {
    mudstone: { n: 'Mudstone', col: '#8b8375', line: 0.25, size: 0.25, look: 'Clay, still soft enough to scratch with a fingernail or a coin.' },
    slate: { n: 'Slate', col: '#5b6572', line: 0.95, size: 0.4, look: 'Clay has turned into tiny flakes of mica, all lying the same way. It splits into flat sheets.' },
    phyllite: { n: 'Phyllite', col: '#7d8794', line: 0.9, size: 0.7, look: 'The flakes are bigger. The rock has a silky shine.' },
    schist: { n: 'Schist', col: '#9a8f86', line: 0.85, size: 1.2, garnet: 1, look: 'The mica flakes are big enough to see and glitter. Dark red garnets may grow too.' },
    gneiss: { n: 'Gneiss', col: '#b9a99a', line: 0.8, size: 1.5, bands: 1, look: 'The minerals have separated into light and dark bands.' },
    migmatite: { n: 'Migmatite', col: '#d8a07c', line: 0.5, size: 1.6, bands: 1, melt: 1, look: 'It has started to melt. Pale streaks were liquid. It is part metamorphic, part igneous.' },
    magma: { n: 'Magma', col: '#e8622f', line: 0, size: 0, melt: 2, look: 'Nearly all of it has melted. When it cools, it will be an igneous rock.' },
    blueschist: { n: 'Blueschist', col: '#4d6fa8', line: 0.85, size: 1, blue: 1, look: 'Squeezed hard while still cool, so a blue mineral called glaucophane has grown.' },
    baked: { n: 'Baked mudstone', col: '#8f7f72', line: 0.2, size: 0.35, spots: 1, look: 'Harder and darker, with small spots where new minerals have begun to grow.' },
    hornfels: { n: 'Hornfels', col: '#4f4a4c', line: 0, size: 0.6, look: 'Very hard and fine-grained. The new crystals point every way, so it has no layers.' },
    none: { n: 'Not found on Earth', col: '#0c1520' },
  };
  // The key. Each specimen: the answers at steps 1 to 3, where 0 is the first choice.
  const STEP1 = ['Pieces or remains, pressed and glued together', 'Crystals locked together, pointing every way', 'Changed in the solid state by heat or pressure'], TYPE = ['sedimentary', 'igneous', 'metamorphic'];
  const STEP2 = [['Clastic: bits of older rock', 'Non-clastic: shells, plants or crystals from water'], ['Intrusive: crystals big enough to see', 'Extrusive: crystals too small to see'], ['Regional: the minerals line up in layers', 'Contact: no layers']];
  const KEY = {
    sandstone: { a: [0, 0], clues: 'Rounded grains like sugar, rough to touch. Some rub off.', use: 'Sydney is built on it, and out of it.' },
    limestone: { a: [0, 1], clues: 'Pale, with bits of shell. It fizzes when acid is dripped on it.', use: 'It is quarried to make cement. Jenolan Caves formed in it.' },
    shale: { a: [0, 0], clues: 'Thin, crumbly layers. The grains are too small to see. It smells earthy when wet.', use: 'It is made of clay, and is used for bricks.' },
    granite: { a: [1, 0], clues: 'Pink, white and black crystals, each a few millimetres across.', use: 'It cooled slowly, deep underground. You can see it at Bald Rock, near Tenterfield.' },
    basalt: { a: [1, 1], clues: 'Dark, heavy and dull. Only a microscope shows the crystals.', use: 'It cooled quickly at the surface. It is crushed for roads and railways.' },
    slate: { a: [2, 0], clues: 'Grey. It splits into thin, flat sheets that ring when you tap them.', use: 'It was once mudstone or shale. It is used for roofs and floors.' },
    gneiss: { a: [2, 0], clues: 'Light and dark stripes, made of crystals you can see.', use: 'The oldest rocks known on Earth are gneisses, in Canada.' },
    hornfels: { a: [2, 1], clues: 'Very hard, dark and fine-grained, with no layers. It was found touching granite.', use: 'Magma baked it. Collectors look for it around the edges of granite.' },
  };
  return { PLACES, spot, pressure, rock, ROCKS, STEP1, STEP2, TYPE, KEY };
});
