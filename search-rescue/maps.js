// Search and Rescue: the land. Heights are in metres, positions in cm on the map (x east, y north), as in rules.js.
(function (root) {
  'use strict';
  // hills: [x, y, width, height]. The sea is wherever the height is below 0.
  function land(o) {
    const waves = (x, y) => (Math.sin(x * 1.7 + o.seed) * Math.cos(y * 1.9 - o.seed) + 0.35 * Math.sin(x * 3.1 - y * 2.3 + o.seed * 2) + 0.35 * Math.cos(x * 5.3 + y * 4.7)) * o.rough;
    const height = (x, y) => o.hills.reduce((s, [a, b, w, h]) => s + h * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (w * w)), o.base + (o.tilt || 0) * x) + waves(x, y);
    return Object.assign({ height }, o);
  }
  // Rescue country, one landscape for every two levels
  const COUNTRY = [
    land({ name: 'Banksia Valley', theme: 'bush', seed: 1, rough: 9, base: 90, hills: [[4, 11, 3.2, 190], [15, 11.5, 3.6, 230], [17, 3, 3, 170], [5, 3, 3.4, 130], [10.5, 7, 3, -40]] }),
    land({ name: 'Wombat Range', theme: 'high', seed: 4, rough: 14, base: 140, hills: [[3, 4, 3, 260], [7, 11, 3.2, 300], [13.5, 10.5, 2.6, 250], [17, 5, 3.4, 320], [10, 3, 3, -70]] }),
    land({ name: 'Cormorant Coast', theme: 'bush', seed: 7, rough: 10, base: 175, tilt: -11.5, hills: [[4, 10, 3.4, 170], [6, 3, 3, 150], [13, 11, 2.6, 110], [15, 4, 2.4, 80]] }),
    land({ name: 'Currawong Plains', theme: 'dry', seed: 11, rough: 7, base: 70, hills: [[3, 7, 2.6, 150], [16, 10, 3, 200], [12, 3, 2.6, 120], [8, 12, 2.4, 90]] }),
  ];
  // Treasure islands. Places are the landmarks a clue can use. The last word of the name picks the picture (ICON below).
  const ISLANDS = [
    land({ name: 'Pelican Island', theme: 'chart', seed: 2, rough: 9, base: -95, hills: [[8, 7.5, 4.6, 260], [14.2, 8.4, 3.2, 190], [4.6, 4.8, 2.6, 110], [11.5, 4, 2.6, 90], [8, 8, 1.3, 90], [9.6, 0.6, 1.8, -120], [12.6, 12.6, 1.8, -110]],
      places: { 'Old Pier': [3.4, 4], Lighthouse: [16.6, 9.6], Peak: [8, 8], Well: [12.4, 4.2], 'Tall Palm': [4.8, 9.6], Wreck: [14.9, 5.6], 'Smugglers’ Cave': [11.4, 10.6] } }),
    land({ name: 'Saddleback Island', theme: 'chart', seed: 5, rough: 8, base: -90, hills: [[5.6, 8.6, 3.5, 290], [14, 6.6, 3.6, 310], [10, 5, 3, 130], [10, 9.4, 2.6, 90], [17, 9.6, 1.9, 90], [5.6, 8.8, 1.2, 70], [14, 6.8, 1.2, 60], [12.4, 12.4, 2, -110]],
      places: { 'West Peak': [5.6, 8.8], 'East Peak': [14, 6.8], 'Beach Hut': [9.8, 2.9], Chapel: [10, 10], 'Old Mine': [16.8, 9.8], Jetty: [3, 6.4], 'Lone Pine': [7.2, 5.4] } }),
    land({ name: 'Shark Fin Island', theme: 'chart', seed: 9, rough: 9, base: -90, hills: [[10, 7, 4.2, 300], [4.6, 9, 2.6, 160], [15.4, 4.6, 2.8, 170], [15.6, 10, 2.4, 140], [5.6, 4.4, 2.4, 130], [10, 7.2, 1.3, 120], [12.6, 12.4, 2, -170], [9.4, 1, 1.9, -150], [2.6, 6.8, 1.3, -120], [18, 7.2, 1.4, -130]],
      places: { 'Shark Fin Peak': [10, 7.2], 'Skull Rock': [3.6, 9.6], 'Boat Shed': [16.4, 3.9], Lighthouse: [16.4, 10.4], 'Twin Palms': [5.2, 3.9], Spring: [8.4, 10.2], 'Sunken Cannon': [12.2, 3.6] } }),
  ];
  const ICON = { Pier: 'pier', Jetty: 'pier', Lighthouse: 'light', Peak: 'peak', Well: 'well', Palm: 'palm', Palms: 'palm', Wreck: 'wreck', Cave: 'cave', Hut: 'hut', Shed: 'hut', Chapel: 'chapel', Mine: 'cave', Pine: 'pine', Rock: 'rock', Spring: 'well', Cannon: 'cannon', Tower: 'tower', Station: 'tower', Lookout: 'peak' };
  const icon = n => (n === 'Ranger Station' ? 'hut' : n === 'Trig Station' ? 'trig' : ICON[n.split(' ').pop()] || 'peak');
  // The twelve treasure maps, easy to hard. Clue types are explained in rules.js. Distances are in cm on the map.
  const TREASURE = [
    { name: 'First steps', skill: 'Compass directions and a scale', level: 1, island: 0, scale: 1, tale: 'Found in a biscuit tin. The writing is neat and the clues are kind.', clues: [{ at: 'Old Pier' }, { point: 'E', d: 6 }, { point: 'N', d: 4.5 }] },
    { name: 'The Chapel map', skill: 'Compass points between the main four', level: 1, island: 1, scale: 1, tale: 'Drawn on the back of a hymn sheet.', clues: [{ at: 'Chapel' }, { point: 'SW', d: 4 }, { point: 'E', d: 5 }] },
    { name: 'Numbers on the edge', skill: 'Grid references, and a new scale', level: 1, island: 2, scale: 0.5, tale: 'The captain numbered the lines. Read across first, then up.', clues: [{ grid: [23, 42] }, { point: 'N', d: 5 }, { point: 'E', d: 6 }] },
    { name: 'By the compass', skill: 'Two bearings in a row', level: 2, island: 1, scale: 1, tale: 'The first mate didn’t trust words like “sort of north”.', clues: [{ at: 'Jetty' }, { b: 70, d: 6 }, { b: 160, d: 4 }] },
    { name: 'Meet in the middle', skill: 'Halfway points and bearings', level: 2, island: 2, scale: 0.5, tale: 'Two crews couldn’t agree where to start, so they split the difference.', clues: [{ mid: ['Skull Rock', 'Shark Fin Peak'] }, { b: 125, d: 6 }] },
    { name: 'Two lines cross', skill: 'Triangulation from two landmarks', level: 2, island: 0, scale: 2, tale: 'No distances at all. The captain said you wouldn’t need them.', clues: [{ from: ['Tall Palm', 110, 'Well', 335] }] },
    { name: 'What the captain saw', skill: 'Finding where you are from what you can see', level: 3, island: 2, scale: 1, tale: 'The captain stood on the spot, looked around and wrote this down.', clues: [{ seen: ['Spring', 296, 'Sunken Cannon', 190] }] },
    { name: 'Until it lines up', skill: 'Follow a bearing until a landmark lines up', level: 3, island: 1, scale: 0.5, tale: 'The captain lost the tape measure and used the scenery.', clues: [{ at: 'Beach Hut' }, { b: 35, until: { due: ['W', 'Lone Pine'] } }, { b: 320, d: 4 }] },
    { name: 'Up the hill', skill: 'Contour lines', level: 3, island: 2, scale: 0.2, tale: 'Watch the brown lines. Each one joins places at the same height.', clues: [{ at: 'Twin Palms' }, { b: 60, until: { height: 200 } }, { b: 100, d: 5 }] },
    { name: 'Swing the rope', skill: 'Two distances, then equal distances', level: 4, island: 1, scale: 0.5, tale: 'Two crew, two ropes and a lot of arguing.', clues: [{ rings: ['Lone Pine', 4, 'Beach Hut', 4, 'E'] }, { b: 65, until: { equal: ['East Peak', 'Old Mine'] } }] },
    { name: 'Twice as far', skill: 'Follow a bearing until the distances fit a ratio', level: 4, island: 1, scale: 1, tale: 'The captain was rather proud of this one.', clues: [{ at: 'Beach Hut' }, { b: 30, until: { ratio: ['Beach Hut', 'East Peak', 2] } }, { b: 285, d: 3 }] },
    { name: 'The captain’s last map', skill: 'Everything at once', level: 4, island: 2, scale: 0.1, tale: 'Nobody has ever finished this map. The ink is smudged with old tears.', clues: [{ grid: [21.8, 44.2] }, { b: 95, until: { ratio: ['Skull Rock', 'Spring', 2] } }, { b: 140, until: { due: ['E', 'Boat Shed'] } }] },
  ];
  const GROUPS = [null, 'Deckhand', 'First mate', 'Navigator', 'Captain'];
  const API = { COUNTRY, ISLANDS, TREASURE, GROUPS, icon, countryFor: l => COUNTRY[Math.min(3, Math.floor((l - 1) / 2))] };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SarMaps = API;
})(typeof self !== 'undefined' ? self : this);
