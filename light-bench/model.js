// Light Bench: pieces in the kit, bench challenges, the focus table, images and telescopes. Light rays are in shared/optics.js.
(function (root) {
  'use strict';
  const O = typeof module !== 'undefined' && module.exports ? require('../shared/optics.js') : root.Optics;
  const CM = 25; // bench scale: 25 pixels = 1 cm

  // ---- The kit. Focal lengths in cm. lo is the strongest curve the shape allows. ----
  const KIT = {
    flat: { name: 'Flat mirror', kind: 'flat' },
    concaveM: { name: 'Concave mirror', kind: 'mirror', sign: 1, lo: 4, hi: 20, f: 8 },
    convexM: { name: 'Convex mirror', kind: 'mirror', sign: -1, lo: 4, hi: 20, f: 8 },
    convex2: { name: 'Double convex lens', kind: 'lens', sign: 1, lo: 4, hi: 20, f: 8 },
    convex1: { name: 'Flat-sided convex lens', kind: 'lens', flat: true, sign: 1, lo: 8, hi: 24, f: 12 },
    concave2: { name: 'Double concave lens', kind: 'lens', sign: -1, lo: 4, hi: 20, f: 8 },
    concave1: { name: 'Flat-sided concave lens', kind: 'lens', flat: true, sign: -1, lo: 8, hi: 24, f: 12 },
    block: { name: 'Glass block', kind: 'block' },
    prism: { name: 'Triangle prism', kind: 'prism' },
    right: { name: 'Right-angled prism', kind: 'right' },
  };
  const ALL = Object.keys(KIT);
  const make = (id, x, y, a, f) => { const k = KIT[id]; return { id, kind: k.kind, flat: !!k.flat, x, y, a: a || 0, f: k.sign ? k.sign * (f || k.f) * CM : undefined }; };
  const setF = (p, cm) => { const k = KIT[p.id]; p.f = k.sign * Math.max(k.lo, Math.min(k.hi, cm)) * CM; };
  const wall = (x, y, w, h) => ({ id: 'wall', kind: 'wall', x, y, a: 0, w, h });
  const BOX = { x: 120, y: 320, a: 0, rays: 1, gap: 22, spread: false, white: false };

  // Trace the whole bench. White light gives one trace per colour, each with its rgb.
  function run(box, pieces, opts) {
    const rays = O.fan(box), o = opts || {};
    if (!box.white) return rays.map(r => O.trace(r, pieces, o));
    return rays.flatMap(r => O.SPECTRUM.map(s => Object.assign(O.trace(r, pieces, Object.assign({}, o, { n: s.n })), { rgb: s.rgb, colour: s.name })));
  }
  // Newton's test: a prism splits white light, a lens brings the colours back to one spot, and a second prism there sends them on together.
  // Two prisms alone can't do this with a thin beam: they leave the colours parallel but side by side.
  const REJOIN = { box: Object.assign({}, BOX, { x: 123, y: 363.7, a: -39.585, white: true }), pieces: [make('prism', 240.4, 281.9, -30.585), make('convex2', 472.1, 280.4, 6.19, 3.55), make('prism', 764.95, 311.48, 27.02)] };
  const ang = t => Math.atan2(t.dy, t.dx) / O.RAD;
  const gap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  const spreadOf = ts => { const a = ts.map(ang); let m = 0; a.forEach(x => a.forEach(y => { m = Math.max(m, gap(x, y)); })); return m; };
  const did = (t, kind) => t.hits.some(h => h.kind === kind);
  const all = (ts, f) => ts.length > 0 && ts.every(f);
  const meets = ts => { const f = O.focus(ts); return f && f.ahead && f.miss < 12 ? f : null; };
  const out = t => !t.stopped;

  // ok(traces, pieces) gives true when the job is done. solve() is one answer, used by the tests.
  const GOALS = [
    { title: 'Bounce a ray', ask: 'Add a flat mirror. Turn it until the ray hits the star.', box: {}, kit: ['flat'], star: [620, 110],
      ok: (t, p, g) => did(t[0], 'reflect') && O.nearest(t[0], ...g.star, 1) < 18,
      hint: t => (did(t[0], 'reflect') ? 'The ray bounces, but it misses the star. Turn the mirror a little.' : 'The ray has to hit the shiny side of the mirror. Move the mirror into its path.'),
      done: 'The ray bounces off at the same angle that it came in. This is the <b>law of reflection</b>. Switch on <b>Angles</b> to check it.',
      solve: () => [make('flat', 500, 320, 60)] },
    { title: 'Over the wall', ask: 'Use two flat mirrors to send the light over the wall to the star. This is how a <b>periscope</b> works.', box: { y: 480 }, kit: ['flat'], star: [880, 130], walls: [wall(560, 410, 24, 460)],
      ok: (t, p, g) => t[0].hits.filter(h => h.kind === 'reflect').length >= 2 && O.nearest(t[0], ...g.star, 2) < 18,
      hint: t => (t[0].hits.length ? 'Use the first mirror to send the light straight up. Use the second to send it across.' : 'Put a mirror in the path, then turn it to 45°.'),
      done: 'Two mirrors, each at 45°. The light turns a corner twice and ends up going the same way that it started.',
      solve: () => [make('flat', 340, 480, 45), make('flat', 340, 130, -135)] },
    { title: 'Bring rays together with a mirror', ask: 'Three rays leave the ray box side by side. Choose a mirror that brings them to one point.', box: { rays: 3 }, kit: ['flat', 'concaveM', 'convexM'],
      ok: t => all(t, x => did(x, 'reflect') && out(x)) && !!meets(t),
      hint: t => (!all(t, x => did(x, 'reflect')) ? 'All three rays need to hit the shiny side of the mirror.' : 'The rays don’t cross in front of this mirror. Try one that curves the other way.'),
      done: 'A <b>concave</b> mirror curves in, like a cave. It brings parallel rays to one point, called the <b>focus</b>.',
      solve: () => [make('concaveM', 700, 320, 0)] },
    { title: 'Spread rays with a mirror', ask: 'Now choose a mirror that spreads the three rays apart.', box: { rays: 3 }, kit: ['flat', 'concaveM', 'convexM'],
      ok: t => { const f = O.focus(t); return all(t, x => did(x, 'reflect') && out(x)) && spreadOf(t) > 3 && f && !f.ahead; },
      hint: t => (!all(t, x => did(x, 'reflect')) ? 'All three rays need to hit the shiny side of the mirror.' : spreadOf(t) > 3 ? 'These rays cross first. We want them to spread straight away.' : 'The rays are still side by side. Try a curved mirror.'),
      done: 'A <b>convex</b> mirror bulges out. It spreads light, so you can see a wide area in it. Shops and driveways use them.',
      solve: () => [make('convexM', 600, 320, 0)] },
    { title: 'Hit the target with a lens', ask: 'Use one lens to bring all five rays to the star. You can move the lens or change its thickness.', box: { rays: 5, gap: 17 }, kit: ['convex2', 'convex1', 'concave2', 'concave1'], star: [700, 320],
      ok: (t, p, g) => all(t, x => did(x, 'in') && O.nearest(x, ...g.star, 2) < 10) && spreadOf(t) > 5,
      hint: t => { const f = O.focus(t); return !all(t, x => did(x, 'in')) ? 'All five rays need to go through the lens.' : f && f.ahead ? `The rays meet too ${f.x < 700 ? 'early. Use a thinner lens, or move it closer to the star' : 'late. Use a thicker lens, or move it away from the star'}.` : 'This lens spreads the light. Which lens is thicker in the middle?'; },
      done: 'A <b>convex</b> lens is thicker in the middle. It bends light in to a <b>focus</b>.',
      solve: () => [make('convex2', 500, 320, 0, 8)] },
    { title: 'Spread rays with a lens', ask: 'Choose a lens that spreads the three rays apart.', box: { rays: 3 }, kit: ['convex2', 'convex1', 'concave2', 'concave1'],
      ok: t => { const f = O.focus(t); return all(t, x => did(x, 'in') && out(x)) && spreadOf(t) > 3 && f && !f.ahead; },
      hint: t => (!all(t, x => did(x, 'in')) ? 'All three rays need to go through the lens.' : 'These rays come together before they spread. Which lens is thinner in the middle?'),
      done: 'A <b>concave</b> lens is thinner in the middle. It spreads light out.',
      solve: () => [make('concave2', 500, 320, 0)] },
    { title: 'Make a rainbow', ask: 'The ray box now gives white light. Use one piece to split it into colours.', box: { white: true, y: 400, a: -12 }, kit: ['flat', 'convex2', 'block', 'prism', 'right'],
      ok: t => all(t, out) && all(t, x => x.hits.length > 1) && spreadOf(t) > 2,
      hint: t => (!all(t, x => x.hits.length > 1) ? 'The ray needs to go through the glass.' : 'The colours are still close together. Try a shape with sloping sides, and turn it slowly.'),
      done: 'Glass bends violet light a little more than red light. The two sloping sides of a <b>prism</b> both bend the light the same way, so the colours spread apart.',
      solve: () => [make('prism', 460, 325, 0)] },
    { title: 'Squeeze the beam', ask: 'Use two lenses to turn a wide beam into a narrow one. The rays must leave <b>side by side</b>, and much closer together.', box: { rays: 3, gap: 30 }, kit: ['convex2', 'concave2'],
      ok: t => all(t, x => x.hits.length >= 4 && out(x)) && spreadOf(t) < 2.5 && width(t) < 42,
      hint: t => (!all(t, x => x.hits.length >= 4) ? 'All three rays need to go through both lenses.' : spreadOf(t) >= 2.5 ? 'The rays still spread or cross. Slide the second lens, or change its thickness.' : 'They are side by side, but the beam is still wide. Use a thin lens first, then a thicker one.'),
      done: 'The first lens brings the rays together. The second makes them parallel again. You have just built the inside of a <b>telescope</b>.',
      solve: () => [make('convex2', 300, 320, 0, 12), make('convex2', 300 + 17 * CM, 320, 0, 4)] },
  ];
  // Distance between the two outside rays as they leave.
  function width(t) { const a = t[0], b = t[t.length - 1], p = a.pts[a.pts.length - 2], q = b.pts[b.pts.length - 2]; return Math.abs((q[0] - p[0]) * a.dy - (q[1] - p[1]) * a.dx); }

  // ---- Find the focus: where do the rays meet? ----
  const FOCUS = [
    { id: 'convex2', f: 12, name: 'Thin convex lens' }, { id: 'convex2', f: 8, name: 'Medium convex lens' }, { id: 'convex2', f: 5, name: 'Thick convex lens' },
    { id: 'concaveM', f: 10, name: 'Concave mirror, gentle curve' }, { id: 'concaveM', f: 5, name: 'Concave mirror, strong curve' },
    { id: 'concave2', f: 8, name: 'Concave lens', virtual: true },
  ].map(r => {
    const mirror = r.id === 'concaveM', piece = make(r.id, mirror ? 760 : r.virtual ? 600 : 380, 300, 0, r.f), box = Object.assign({}, BOX, { y: 300, rays: 5, gap: 15 });
    const at = O.focus(run(box, [piece]));
    return Object.assign(r, { mirror, piece, box, dir: mirror || r.virtual ? -1 : 1, answer: Math.round(Math.abs(at.x - piece.x) / CM * 2) / 2 });
  });

  // ---- Images: a candle, one lens or mirror. Distances in cm. ----
  const DEVICES = {
    convex: { name: 'Convex lens', sign: 1 }, concave: { name: 'Concave lens', sign: -1 },
    concaveM: { name: 'Concave mirror', sign: 1, mirror: true }, convexM: { name: 'Convex mirror', sign: -1, mirror: true }, flat: { name: 'Flat mirror', mirror: true },
  };
  function picture(dev, f, d) {
    const k = DEVICES[dev], im = O.image(k.sign ? k.sign * f : Infinity, d), size = Math.abs(im.m);
    return { v: im.v, m: im.m, real: im.v > 0, upright: im.m > 0, none: !isFinite(im.v) || size > 40, size: size > 1.06 ? 'bigger' : size < 0.94 ? 'smaller' : 'the same size' };
  }
  // Blur on a screen s cm from a convex lens, from 0 (sharp): width of the light spot from one point, as a share of the lens width.
  const screenBlur = (f, d, s) => { const v = O.image(f, d).v; return isFinite(v) ? Math.abs(1 - s / v) : 1; };
  const sharp = (f, d, s) => screenBlur(f, d, s) < 0.06;
  const IMAGE_GOALS = [
    { ask: 'Slide the <b>screen</b> until the candle on it is sharp.', dev: ['convex'], start: { dev: 'convex', f: 12, d: 30, s: 42 }, ok: s => sharp(s.f, s.d, s.s), hint: 'Watch the picture of the screen. Keep sliding while it gets sharper.', screen: true,
      done: 'The picture is <b>upside down</b>. Light from the top of the candle goes through the lens and lands at the bottom. Cameras and your eyes work this way too.', solve: { s: 20 } },
    { ask: 'Make a sharp picture on the screen that is <b>bigger</b> than the candle.', dev: ['convex'], start: { dev: 'convex', f: 12, d: 30, s: 20 }, ok: s => sharp(s.f, s.d, s.s) && picture('convex', s.f, s.d).m < -1.06, hint: 'Move the candle closer to the lens. Then move the screen to find the sharp picture again.', screen: true,
      done: 'A movie projector works this way. The small picture is close to the lens and the screen is far away.', solve: { d: 18, s: 36 } },
    { ask: 'Use the lens as a <b>magnifying glass</b>. Make an image that is the right way up and at least twice as big.', dev: ['convex'], start: { dev: 'convex', f: 12, d: 30, s: 20 }, ok: s => { const p = picture(s.dev, s.f, s.d); return !p.none && p.upright && p.m >= 2; }, hint: 'Move the candle closer to the lens than its focus, which is the dot marked F.',
      done: 'The rays never meet. Your eye follows them back, and sees a big candle behind the lens. This is a <b>virtual</b> image. It can’t be caught on a screen.', solve: { d: 7 } },
    { ask: 'You want to use a mirror to put on make-up or shave. Choose one that makes your face look <b>bigger</b> and the right way up.', dev: ['concaveM', 'convexM', 'flat'], start: { dev: 'flat', f: 14, d: 30, s: 20 }, ok: s => { const p = picture(s.dev, s.f, s.d); return !p.none && p.upright && p.m > 1.2; }, hint: 'Which mirror can bring light together? Stay closer to it than its focus.',
      done: 'A concave mirror makes a bigger, upright image, but only when you are closer than its focus. Step back and you turn upside down.', solve: { dev: 'concaveM', d: 6 } },
    { ask: 'A shop wants a mirror that fits <b>a wide view</b> into a small space. The image must be smaller and <b>always</b> the right way up, near or far.', dev: ['concaveM', 'convexM', 'flat'], start: { dev: 'flat', f: 10, d: 30, s: 20 }, ok: s => s.dev === 'convexM' && picture(s.dev, s.f, s.d).m < 0.94, hint: 'Try each mirror, and slide the candle near and far. Does the image ever flip over?',
      done: 'A convex mirror always gives a smaller, upright image. Things look further away than they are, so some car mirrors have a warning on them.', solve: { dev: 'convexM' } },
  ];

  // ---- Telescope: distances in cm, sizes in degrees ----
  const FRONT = [100, 60, 40], EYEPIECE = [20, 10, 5, -5, -10], WIDE = [3, 6, 12];
  function scope(fo, fe, sep) {
    const u = sep - fo; // from the first image to the eyepiece
    const wrong = Math.abs(u) < 1e-6 ? 99 : 100 / fe - 100 / u; // dioptres: 0 when parallel light leaves the eyepiece
    return { mag: fo / Math.abs(fe), flip: fe > 0, best: fo + fe, wrong: u / fe < 0 ? 99 : wrong, sharp: u / fe > 0 && Math.abs(wrong) < 1.15 };
  }
  const SKY = {
    ship: { name: 'A ship', note: 'on the horizon' }, moon: { name: 'The Moon', note: 'half a degree wide' },
    jupiter: { name: 'Jupiter', note: 'and its four big moons' }, stars: { name: 'A star cluster', note: 'the Pleiades' },
  };
  const SCOPE_GOALS = [
    { ask: 'Look at the Moon. Slide the eyepiece until it is <b>sharp</b>.', start: { target: 'moon', fo: 60, fe: 10, sep: 50, wide: 6 }, lock: true, ok: s => s.sharp, hint: 'Watch the round view. Slide slowly when it starts to get sharp.', done: 'The distance is 70 cm: 60 + 10. The two focal lengths <b>add up</b>. Look at the Moon too. It is upside down.', solve: { sep: 70 } },
    { ask: 'Make the Moon look <b>as big as you can</b>, and sharp.', start: { target: 'moon', fo: 60, fe: 10, sep: 70, wide: 6 }, ok: s => s.sharp && s.mag === 20, hint: 'Try other front lenses and eyepieces. Then focus again. Remember to add the two focal lengths.', done: 'You used a long focal length at the front and a short one at the eye: 100 ÷ 5 = <b>20 times bigger</b>.', solve: { fo: 100, fe: 5, sep: 105 } },
    { ask: 'A sailor wants to look at a ship, but this telescope turns it upside down. Build one that shows the ship <b>the right way up</b>.', start: { target: 'ship', fo: 60, fe: 10, sep: 70, wide: 6 }, ok: s => s.sharp && !s.flip, hint: 'Try a concave eyepiece. Its focal length is negative, so the tube gets shorter.', done: 'A concave eyepiece catches the rays <b>before</b> they cross, so nothing flips over. Galileo used this kind in 1609.', solve: { fe: -10, sep: 50 } },
    { ask: 'In 1610, Galileo saw four moons next to Jupiter. Build a telescope that shows them clearly: at least <b>15 times</b> bigger, and sharp.', start: { target: 'jupiter', fo: 40, fe: 20, sep: 60, wide: 6 }, ok: s => s.sharp && s.mag >= 15, hint: 'Magnification = focal length of front lens ÷ focal length of eyepiece. Which pair gives 15 or more?', done: 'Four dots in a line. Galileo saw that they moved from night to night. They were circling Jupiter, not Earth.', solve: { fo: 100, fe: 5, sep: 105 } },
    { ask: 'Look at a star cluster. Keep the same lenses, and find a way to see <b>more stars</b>.', start: { target: 'stars', fo: 60, fe: 10, sep: 70, wide: 3 }, ok: (s, t) => s.sharp && t.wide === 12, hint: 'Faint stars need more light. Which part of the telescope collects the light?', done: 'A wider front lens collects more light, like a wider bucket catches more rain. This is why astronomers build huge telescopes.', solve: { wide: 12 } },
  ];

  const api = { CM, KIT, ALL, make, setF, wall, BOX, run, REJOIN, GOALS, spreadOf, width, FOCUS, DEVICES, picture, screenBlur, sharp, IMAGE_GOALS, FRONT, EYEPIECE, WIDE, scope, SKY, SCOPE_GOALS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BenchModel = api;
})(typeof window === 'undefined' ? globalThis : window);
