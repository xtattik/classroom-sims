// Colour Lab: how light, filters and objects combine, plus the challenges and questions. No page code in here.
// A colour is a set of light: RED, GREEN and BLUE added together, so WHITE is 7 and BLACK is 0.
// Anything in the light's way (a filter or an object) keeps some of the set and absorbs the rest, which is a bitwise AND.
(function (root) {
  'use strict';
  const R = 1, G = 2, B = 4, WHITE = 7, BLACK = 0, YELLOW = R | G, CYAN = G | B, MAGENTA = R | B;
  const NAMES = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
  const PRIMARIES = [R, G, B], FILTERS = [R, G, B, YELLOW, CYAN, MAGENTA];
  const name = m => NAMES[m];
  const parts = m => PRIMARIES.filter(p => m & p).map(name);
  const list = m => { const p = parts(m); return p.length === 0 ? 'none' : p.length === 1 ? p[0] : p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1]; };
  const through = (light, ...things) => things.reduce((m, t) => (t === null || t === undefined ? m : m & t), light);

  // ---- Mixing light: each torch is off (0), dim (1) or bright (2) ----
  const MIXED = { '210': 'orange', '120': 'lime green', '021': 'sea green', '012': 'sky blue', '102': 'violet', '201': 'hot pink', '211': 'pink', '121': 'pale green', '112': 'pale blue', '221': 'pale yellow', '122': 'pale cyan', '212': 'pale magenta' };
  function mixName(lv) {
    const top = Math.max(...lv); if (!top) return 'black';
    if (lv.every(v => v === 0 || v === top)) return (top === 1 ? 'dim ' : '') + name(lv.reduce((m, v, i) => m | (v ? PRIMARIES[i] : 0), 0));
    return MIXED[lv.join('')];
  }
  const same = (a, b) => a.every((v, i) => v === b[i]);
  const count = lv => lv.filter(Boolean).length;
  const MIX = [
    { ask: 'Make <b>yellow</b> light in the middle.', want: [2, 2, 0], done: 'Red light and green light make <b>yellow</b>. Your eye gets both at once, and your brain calls that yellow.' },
    { ask: 'Make <b>cyan</b>. It is a bright blue-green.', want: [0, 2, 2], done: 'Green and blue light make <b>cyan</b>.' },
    { ask: 'Make <b>magenta</b>. It is a bright pink-purple.', want: [2, 0, 2], done: 'Red and blue light make <b>magenta</b>.' },
    { ask: 'Make <b>white</b>.', want: [2, 2, 2], done: 'All three together look <b>white</b>. White light is a mixture.' },
    { ask: 'The torches now have a dim setting. Make <b>orange</b>.', want: [2, 1, 0], done: 'Orange is mostly red light with a little green. Phone screens make millions of colours this way.', dim: true },
  ];
  function mixHint(goal, lv) {
    if (goal.dim) return !lv[0] || !lv[1] || lv[2] ? 'Orange is close to yellow. Start with the two torches that make yellow.' : lv[0] === lv[1] ? 'That is yellow. Orange is a bit redder than yellow. Which torch should be dim?' : 'Close. Orange needs more red than green.';
    const n = count(lv), w = count(goal.want);
    if (n === 0) return 'All the torches are off, so the wall is black. Turn some on.';
    if (n < w) return `That needs more light. Try ${w === 3 ? 'all three torches' : 'two torches'}.`;
    if (n > w) return 'That is too many torches. All three make white.';
    return `Two torches is right, but this pair makes ${mixName(lv)}. Try a different pair.`;
  }

  // ---- Filters in a white beam: up to two ----
  const FILTER_GOALS = [
    { ask: 'Make a <b>red</b> spot on the screen. Use one filter.', ok: f => f.filter(x => x !== null).length === 1 && through(WHITE, ...f) === R, done: 'The red filter absorbed the green and blue light. Only the red got through.' },
    { ask: 'Make a <b>yellow</b> spot. Use one filter.', ok: f => f.filter(x => x !== null).length === 1 && through(WHITE, ...f) === YELLOW, done: 'A yellow filter lets red <b>and</b> green through. It only absorbs blue.' },
    { ask: 'Make the screen <b>black</b>. Use two filters.', ok: f => f.every(x => x !== null) && through(WHITE, ...f) === BLACK, done: 'The first filter absorbed some colours. The second absorbed all of the rest.' },
    { ask: 'Make a <b>green</b> spot, without using the green filter.', ok: f => !f.includes(G) && through(WHITE, ...f) === G, done: 'Yellow lets red and green through. Cyan lets green and blue through. Only <b>green</b> gets through both.' },
  ];
  function filterHint(i, f) {
    const used = f.filter(x => x !== null).length, out = through(WHITE, ...f);
    if (!used) return 'There are no filters yet, so all of the light gets through.';
    if (i < 2 && used > 1) return 'Use only one filter for this one. Set the other to None.';
    if (i === 2 && used < 2) return 'One filter always lets something through. Add a second one.';
    if (i === 3 && f.includes(G)) return 'No green filter this time. Which other filters let green through?';
    if (i === 3 && !(out & G)) return 'The green light has been absorbed. Choose two filters that both let green through.';
    return `The spot is ${name(out)}, because ${list(out)} light gets through. ${i === 2 ? 'Choose a second filter that absorbs what is left.' : i === 3 ? 'You need to absorb the extra colour as well.' : 'Try another filter.'}`;
  }

  // ---- Coloured lights on objects ----
  const OBJECTS = [
    { id: 'apple', name: 'apple', mask: R }, { id: 'banana', name: 'banana', mask: YELLOW }, { id: 'leaf', name: 'leaf', mask: G },
    { id: 'ball', name: 'ball', mask: B }, { id: 'shirt', name: 'T-shirt', mask: WHITE }, { id: 'boot', name: 'boot', mask: BLACK },
  ];
  const obj = id => OBJECTS.find(o => o.id === id);
  const LIGHTS = [WHITE, R, G, B, YELLOW];
  const looks = (id, s) => through(s.light, s.filter, obj(id).mask);
  const OBJECT_GOALS = [
    { ask: 'Make the red <b>apple look black</b>.', ok: s => looks('apple', s) === BLACK, hint: 'The apple can only reflect red. Which lights have no red in them?', done: 'There was no red light for the apple to reflect. It absorbed everything, so no light came from it to your eye.' },
    { ask: 'Make the white <b>T-shirt look blue</b>.', ok: s => looks('shirt', s) === B, hint: 'White things reflect any colour that lands on them. What light would you need?', done: 'White reflects every colour. Only blue arrived, so only blue came back.' },
    { ask: 'Make the yellow <b>banana look red</b>.', ok: s => looks('banana', s) === R, hint: 'The banana reflects red and green. You need the red without the green.', done: 'The banana can reflect red and green. Only red arrived, so it looked red.' },
    { ask: 'Now you have filter glasses. Keep the <b>white light</b>. Make the <b>apple and the T-shirt look the same</b>.', glasses: true, ok: s => s.light === WHITE && looks('apple', s) === looks('shirt', s), hint: 'The light must be white. The T-shirt reflects everything and the apple reflects only red. Which filter would let the same light through from both?', done: 'Through the red filter, only red light reaches your eye. Both objects reflect red, so you can’t tell them apart.' },
    { ask: 'Make <b>everything look black</b>, with the lamp still on.', glasses: true, ok: s => OBJECTS.every(o => looks(o.id, s) === BLACK), hint: 'The white T-shirt is the hardest one. Choose a light, then a filter that absorbs all of it.', done: 'The filter absorbed every colour that the lamp gave out. Nothing reached your eye.' },
  ];

  // ---- Work it out: three steps for each question ----
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const not = m => WHITE & ~m;
  const THINGS = { 1: ['red apple', 'red car'], 2: ['green leaf', 'green T-shirt'], 4: ['blue ball', 'blue car'], 3: ['yellow banana', 'yellow car'], 5: ['magenta T-shirt'], 6: ['cyan T-shirt', 'cyan car'], 7: ['white T-shirt', 'white car'] };
  const thing = (r, m) => ({ mask: m, thing: pick(r, THINGS[m]) });
  const QUESTIONS = [
    r => Object.assign(thing(r, pick(r, PRIMARIES)), { light: WHITE, filter: null }),
    r => { const m = pick(r, PRIMARIES); return Object.assign(thing(r, m), { light: pick(r, PRIMARIES.filter(p => p !== m)), filter: null }); },
    r => Object.assign(thing(r, WHITE), { light: pick(r, PRIMARIES), filter: null }),
    r => Object.assign(thing(r, YELLOW), { light: pick(r, [R, G]), filter: null }),
    r => { const m = pick(r, [WHITE, YELLOW]); return Object.assign(thing(r, m), { light: WHITE, filter: pick(r, m === WHITE ? PRIMARIES : [R, G, B]) }); },
    r => { const [m, f] = pick(r, [[YELLOW, CYAN], [YELLOW, MAGENTA], [CYAN, YELLOW], [MAGENTA, YELLOW], [CYAN, MAGENTA], [MAGENTA, CYAN]]); return Object.assign(thing(r, m), { light: WHITE, filter: f }); },
  ].map(make => r => { const q = make(r); q.arrive = through(q.light, q.filter); q.reflect = q.arrive & q.mask; return q; });

  // ---- Secret messages: ink on white paper, seen through a filter ----
  // Ink disappears if it looks the same as the paper. It shows up best if it looks black.
  const ink = (m, f) => { const v = m & f; return v === f ? 'hidden' : v === BLACK ? 'black' : 'faint'; };
  const readable = (word, scribble, f) => ink(word, f) !== 'hidden' && ink(scribble, f) === 'hidden';
  const WORDS = ['PLANET', 'ROCKET', 'KOALA', 'MAGNET', 'WOMBAT', 'PRISM', 'TIGER', 'COMET', 'GALAXY', 'LASER', 'ATOM', 'QUOKKA'];

  const api = { R, G, B, WHITE, BLACK, YELLOW, CYAN, MAGENTA, PRIMARIES, FILTERS, NAMES, name, list, parts, through, mixName, same, MIX, mixHint, FILTER_GOALS, filterHint, OBJECTS, obj, LIGHTS, looks, OBJECT_GOALS, QUESTIONS, not, ink, readable, WORDS };
  if (typeof module !== 'undefined') module.exports = api; else root.ColourModel = api;
})(typeof window === 'undefined' ? globalThis : window);
