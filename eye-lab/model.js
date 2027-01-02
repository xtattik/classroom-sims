// Eye Lab: focusing, glasses and laser surgery. Powers are in dioptres (D). Sources are listed at the end.
//
// An eye: { error, reach }. error is the glasses prescription that fixes it (negative: short-sighted). reach is how much extra
// power the lens muscles can add comfortably: lots for a child, almost none for an old person.
(function (root) {
  'use strict';
  const FAR = 6, NEAR = 0.35; // metres: a bus number or board, and a book
  const SHARP = 0.4;
  // need: extra power the lens must add to focus at distance d (m) with glasses of power g.
  const need = (eye, d, g) => eye.error + 1 / d - (g || 0);
  // off > 0: light meets in front of the retina. off < 0: it would meet behind it. Blur grows with its size.
  function see(eye, d, g) { const n = need(eye, d, g), add = Math.max(0, Math.min(eye.reach, n)); return { need: n, add, off: add - n, sharp: Math.abs(add - n) <= SHARP }; }
  const offBy = (eye, d, add, g) => add - need(eye, d, g); // when the student sets the lens muscles

  // ---- Focus: the student is the eye's muscles ----
  const ME = { error: 0, reach: 10 };
  const FOCUS_GOALS = [
    { ask: 'Look at the <b>mountains</b> far away. Change the lens until the picture is sharp.', d: 1000, name: 'mountains', start: { add: 4, pupil: 4, light: 2 }, ok: s => Math.abs(offBy(ME, s.d, s.add)) < 0.4, hint: 'Light from far away needs very little extra bending. Make the lens flatter.', done: 'To see far away, the lens is thin and flat. The muscles around it are relaxed, so looking into the distance rests your eyes.', solve: { add: 0 } },
    { ask: 'Now read a <b>message on your phone</b>, 20 cm away.', d: 0.2, name: 'phone', start: { add: 0, pupil: 4, light: 2 }, ok: s => Math.abs(offBy(ME, s.d, s.add)) < 0.4, hint: 'Light from near things is still spreading out. It needs more bending. Make the lens fatter.', done: 'To see near things, a ring of muscle squeezes in and the lens gets fatter. This is hard work, so your eyes get tired.', solve: { add: 5 } },
    { ask: 'You walk out onto a <b>bright beach</b>. Change your pupil so that the light isn’t too strong.', d: 1000, name: 'beach', pupil: true, start: { add: 0, pupil: 7, light: 8 }, ok: s => bright(s) > 0.55 && bright(s) < 1.8, hint: 'Too much light is getting in. Make the hole smaller.', done: 'The iris squeezes the pupil down to about 2 mm. This is a <b>reflex</b>: you can’t stop it.', solve: { pupil: 2 } },
    { ask: 'You walk into a <b>dark cinema</b>. Change your pupil so that you can see.', d: 15, name: 'cinema', pupil: true, start: { add: 0, pupil: 2, light: 0.65 }, ok: s => bright(s) > 0.8 && bright(s) < 1.8, hint: 'Too little light is getting in. Open the hole up.', done: 'A wide pupil lets in up to 16 times more light than a small one. Your rods also become more sensitive, but that takes many minutes.', solve: { pupil: 8 } },
  ];
  const bright = s => s.light * (s.pupil / 5.66) ** 2; // 1 is comfortable

  // ---- Glasses ----
  const PEOPLE = [
    { name: 'Mia, 15', eye: { error: -3, reach: 8 }, says: '“I can read my book, but the number on the bus is a blur until it’s right in front of me.”', kind: 'short', goal: 'both' },
    { name: 'Tom, 13', eye: { error: 4, reach: 5 }, says: '“I can see the bus, but words in my book go blurry, and my eyes ache after school.”', kind: 'long', goal: 'both' },
    { name: 'Lani, 17', eye: { error: -6, reach: 8 }, says: '“Everything past my hand is a blur. I play netball, so I would like contact lenses.”', kind: 'short', goal: 'both', contact: true },
    { name: 'Grandpa Joe, 70', eye: { error: 0, reach: 0.3 }, says: '“I’ve always had great eyes. Now I have to hold the newspaper at arm’s length to read it.”', kind: 'old', goal: 'near' },
  ];
  const KINDS = [['short', 'Short-sighted: light meets in front of the retina'], ['long', 'Long-sighted: light from near things would meet behind the retina'], ['old', 'The lens has gone stiff with age and can’t get fatter']];
  function fit(p, g) { // is this lens right for this person?
    const far = see(p.eye, FAR, g), near = see(p.eye, NEAR, g);
    if (p.goal === 'near') return near.sharp ? { ok: true } : { ok: false, hint: g <= 0 ? 'The book is still blurry. Which kind of lens helps to bring light together?' : near.off < 0 ? 'Better. The light still meets behind the retina. Try a stronger convex lens.' : 'Too strong. Now the light meets in front of the retina.' };
    if (far.sharp && near.sharp && far.add <= 1.2) return { ok: true };
    if (far.sharp && near.sharp) return { ok: false, hint: p.eye.error < 0 ? 'Clear, but the lens is too strong, so the eye muscles have to work all day. Try a slightly weaker one.' : 'Clear, but the eye muscles are still working hard just to look at the bus. Try a slightly stronger lens.' };
    if (!far.sharp) return { ok: false, hint: far.off > 0 ? (g > 0 ? 'The bus is blurry. Light meets in front of the retina. This lens brings light together too soon. Would a concave lens help?' : 'The bus is still blurry. Light meets in front of the retina, so spread it out more first.') : 'The bus is blurry. This lens spreads the light too much, and the eye can’t make up for it.' };
    return { ok: false, hint: g < 0 && p.eye.error > 0 ? 'The book got worse. This eye needs help to bring light together. Which lens does that?' : 'The book is still blurry. Light would meet behind the retina, so help the eye to bring it together more.' };
  }

  // ---- Laser surgery. Thickness in micrometres (1000 µm = 1 mm). ----
  const FLAP = 110, LEAVE = 300, PER_D = 12; // flap, safe thickness to leave under it, tissue removed for each dioptre (6 mm wide zone)
  const PATIENTS = [
    { name: 'Priya, 24', error: -4, thick: 550, facts: ['Short-sighted', 'Glasses haven’t changed for 3 years', 'Healthy eyes'], best: 'centre', why: 'Removing tissue from the centre makes the cornea <b>flatter</b>. It bends light less, so light now meets on the retina.' },
    { name: 'Jack, 29', error: 3, thick: 560, facts: ['Long-sighted', 'Glasses haven’t changed for 5 years', 'Healthy eyes'], best: 'ring', why: 'Removing a ring around the centre leaves the middle <b>steeper</b>. It bends light more, so light now meets on the retina.' },
    { name: 'Ella, 15', error: -3, thick: 545, facts: ['Short-sighted', 'Needs stronger glasses every year', 'Healthy eyes'], best: 'no', why: 'Ella’s eyes are still growing. Surgery would fix today’s eye, but the eye would keep changing. Surgeons wait until at least 18, with no change for a year or more.' },
    { name: 'Sam, 31', error: -9, thick: 490, facts: ['Very short-sighted', 'Glasses haven’t changed for 4 years', 'Thin cornea'], best: 'no', why: 'Sam would need about 108 µm removed. After the flap, that leaves only 272 µm. The cornea could be too weak and bulge forward. Glasses or contact lenses are safer. A surgeon may suggest a different operation.' },
    { name: 'Nan, 68', error: 0, thick: 540, facts: ['Sees far things clearly', 'Needs reading glasses', 'Healthy eyes'], best: 'no', why: 'Nan’s cornea is the right shape. Her <b>lens</b> has gone stiff, and this laser doesn’t change the lens. Reading glasses are the simple fix.' },
  ];
  // where: 'centre' makes the eye weaker, 'ring' makes it stronger. amount in dioptres.
  function laser(p, where, amount) { const error = p.error + (where === 'centre' ? amount : -amount), depth = amount * PER_D; return { error, depth, left: p.thick - FLAP - depth, safe: p.thick - FLAP - depth >= LEAVE, fixed: Math.abs(error) <= 0.5 }; }
  // How deep the laser goes at x mm from the centre, as a share of the deepest part.
  function profile(where, x) { const a = Math.abs(x); if (where === 'centre') return a < 3 ? 1 - (a / 3) ** 2 : 0; return a < 3 ? (a / 3) ** 2 : a < 4.4 ? 0.5 + 0.5 * Math.cos(Math.PI * (a - 3) / 1.4) : 0; }

  // ---- Parts ----
  const PARTS = [
    { id: 'cornea', name: 'Cornea', job: 'The clear front window. It does most of the bending of light.', ask: 'Which part bends light the <b>most</b>?', no: 'The lens helps, but it only does about a third of the bending. Which part does the light meet first?' },
    { id: 'pupil', name: 'Pupil', job: 'The hole that lets light in. It looks black because almost no light comes back out.', ask: 'Which part is really just a <b>hole</b>?', no: 'Look for the gap that the light goes through.' },
    { id: 'iris', name: 'Iris', job: 'The coloured ring of muscle. It changes the size of the pupil.', ask: 'Which part is a ring of <b>muscle</b> that controls how much light gets in?', no: 'It is the part that gives you brown, blue or green eyes.' },
    { id: 'lens', name: 'Lens', job: 'A clear, stretchy lens. It changes shape to focus on near or far things.', ask: 'Which part changes shape so that you can <b>focus</b> on near and far things?', no: 'It sits just behind the pupil.' },
    { id: 'retina', name: 'Retina', job: 'The screen at the back. Its rods and cones absorb light and turn it into electrical signals.', ask: 'Where does the <b>picture</b> land?', no: 'Think of the screen on the Light Bench. It is right at the back.' },
    { id: 'nerve', name: 'Optic nerve', job: 'The cable that carries signals from the retina to the brain.', ask: 'Which part carries the signals to the <b>brain</b>?', no: 'It leaves the back of the eye.' },
  ];

  const api = { FAR, NEAR, SHARP, need, see, offBy, ME, FOCUS_GOALS, bright, PEOPLE, KINDS, fit, FLAP, LEAVE, PER_D, PATIENTS, laser, profile, PARTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EyeModel = api;
})(typeof window === 'undefined' ? globalThis : window);
// Sources (read January 2027)
// LASIK: a flap is lifted and the stroma under it is reshaped. PRK: the surface layer is removed first. Age 18 or over, stable for a year or more,
//   dry eyes, glare and halos: MSD Manual, Refractive Surgery, https://www.msdmanuals.com/professional/eye-disorders/refractive-error/refractive-surgery
// About 12 µm for each dioptre over a 6 mm zone, flap 100 to 120 µm, leave 300 µm or more where possible: https://eyewiki.org/Calculation_for_LASIK_ablation
// Lens gets steeper for near things and stiffens with age: https://www.nationalacademies.org/read/27734/chapter/4
// Time outdoors lowers the chance of short sight in children: https://science.anu.edu.au/news-events/news/we-can-prevent-epidemic-short-sighted-kids-more-time-outdoors
