// Microscope Lab: the page. Walkthrough, parts, focusing, making a slide, sizes, predict and test, drawings, fixing problems, slide hunt.
(function () {
  'use strict';
  const M = window.ScopeModel, S = window.Stage, D = window.ScopeDraw, { chips, fb, btn, row } = window.Poe, { text, box, line, dot } = S, { GOLD, PALE } = D;
  const $ = id => document.getElementById(id), params = new URLSearchParams(location.search);
  const title = t => text(t, 500, 28, 26, GOLD, 'center', 800);
  const cap = t => t[0].toUpperCase() + t.slice(1);
  // A cheek cell with plenty of space around it, for close-up pictures.
  const LONE = (() => { let best = null; for (let r = -12; r < 12; r++) for (let i = -12; i < 12; i++) { const c = M.cheekCell(r, i); if (!c) continue; let near = 9; for (let a = r - 2; a <= r + 2; a++) for (let b = i - 2; b <= i + 2; b++) { const o = (a !== r || b !== i) && M.cheekCell(a, b); if (o) near = Math.min(near, Math.hypot(o.x - c.x, o.y - c.y)); } if (!best || near > best[0]) best = [near, c]; } return best[1]; })();
  const good = (spec, obj, more) => ({ spec, obj, x: 0, y: 0, z: M.LENSES[obj].focus, light: M.LENSES[obj].light, stain: spec === 'onion' || spec === 'cheek', ...more });

  // ---- Start here ---------------------------------------------------------------------------
  const intro = [
    { t: 'Too small to see', p: '<p>Most cells are smaller than the width of a hair. Your eyes can’t pick out anything that small.</p><p>A <b>light microscope</b> makes tiny things look bigger. This is a human hair, made to look 400 times as big.</p>',
      fig() { D.view(330, 330, 240, good('hair', 40)); text('a human hair', 780, 290, 26, '#fff', 'center', 800); text('looks 400 times as big', 780, 330, 21, PALE); } },
    { t: 'Follow the light', p: '<p>Light shines <b>up</b> through a hole in the stage. It goes through the slide, through a lens near the slide, up the tube, and through a second lens into your eye.</p><p>Light has to get <b>through</b> the thing you are looking at. So it must be very thin.</p>',
      fig(g, t) { D.scope(330, 70, 1.08, { obj: 4, z: 0, light: 4, on: { light: true } }); const c = S.ctx, y = 530 - (t * 130 % 470); c.globalAlpha = 0.95; dot(465, y, 9, '#fff3a6'); c.globalAlpha = 1; text('eye', 465, 58, 20, PALE); },
      ask: ['Why must the sample be thin?', ['So that light can get through it', 'So that it fits under the clips'], 0, 'A thick piece blocks the light, so all you see is a dark lump.'] },
    { t: 'Two lenses work together', p: '<p>The <b>eyepiece</b> makes things look 10 times as big. We write <b>×10</b>.</p><p>The <b>objective lens</b> is the one near the slide. You can choose ×4, ×10 or ×40.</p><p>Each lens magnifies the picture from the one before, so you <b>multiply</b>.</p>',
      fig() { D.scope(120, 70, 1.08, { obj: 4, z: 0, light: 3, on: { eyepiece: true, objectives: true } }); text('eyepiece ×10', 720, 200, 28, '#fff', 'center', 800); text('×', 720, 250, 28, GOLD, 'center', 800); text('objective ×4', 720, 300, 28, '#fff', 'center', 800); line([[600, 335], [840, 335]], PALE, 3); text('looks 40 times as big', 720, 375, 28, GOLD, 'center', 800); },
      ask: ['With the ×10 objective, how many times as big does it look?', ['20', '100', '1000'], 1, '10 × 10 = 100.'] },
    { t: 'Getting it sharp', p: '<p>Every lens has one height where the picture is sharp. The focus knobs move the stage up and down to find it.</p><ul><li>The big <b>coarse focus</b> knob moves the stage a long way. Use it to <b>find</b> the picture.</li><li>The small <b>fine focus</b> knob moves it a tiny bit. Use it to make the picture <b>sharp</b>.</li></ul>',
      fig(g, t) { const z = 0.8 * Math.cos(t * 0.7); D.view(270, 330, 215, good('onion', 4, { z })); D.scope(600, 80, 1.05, { obj: 4, z: z * 3, light: 2, on: { coarse: true, fine: true } }); },
      ask: ['The picture is nearly sharp. Which knob do you turn?', ['Coarse focus', 'Fine focus'], 1, 'A tiny change is all you need now.'] },
    { t: 'Start with the lowest lens', p: '<p>The ×4 lens shows you a wide area, so it is easy to find things.</p><p>A stronger lens makes things look bigger, but you see <b>less</b> of the slide. It is like zooming in on a map on your phone.</p>',
      fig() { [[4, 180], [10, 500], [40, 820]].forEach(([o, x]) => { D.view(x, 320, 125, good('onion', o)); text(`×${o} lens`, x, 500, 24, '#fff', 'center', 800); text(`${M.field(o)} mm wide`, x, 532, 19, PALE); }); text('The same onion skin through each lens', 500, 120, 24, GOLD, 'center', 800); },
      ask: ['You want to find a cell on a new slide. Which lens is best to start with?', ['×4', '×10', '×40'], 0, 'It shows the most of the slide, and it stays far away from the glass.'] },
    { t: 'You are ready', p: '<ol><li>Start with the <b>lowest</b> lens.</li><li><b>Coarse</b> focus to find it. <b>Fine</b> focus to make it sharp.</li><li>Put it in the <b>centre</b> before you change lens.</li><li>With a stronger lens, use <b>only the fine focus</b>.</li></ol>',
      fig() { window.Lesson.Fig.flow(S, ['Lowest|lens', 'Coarse|focus', 'Fine|focus', 'Centre|it', 'Next lens,|fine only'], undefined, 270); } },
  ];

  // ---- 1. Parts --------------------------------------------------------------------------------
  const PX = 325, PY = 45, PK = 1.15, pt = {};
  const ptLoad = (round, i) => Object.assign(pt, { round, i, pick: null, tries: 0, opts: null }, i === 0 ? { list: S.shuffle(M.PARTS.map(p => p.id)) } : {});
  const ptReset = () => { Object.assign(pt, { first: [0, 0], done: false }); ptLoad(0, 0); };
  ptReset();
  const ptChoices = id => pt.opts || (pt.opts = S.shuffle([id, ...S.shuffle(M.PARTS.map(p => p.id).filter(p => p !== id)).slice(0, 3)]));
  const parts = {
    draw() {
      const id = pt.list[pt.i], ok = pt.pick === id, on = {};
      if (pt.done) { title('The parts of a microscope'); D.scope(PX, PY, PK, { obj: 4, light: 3, z: 0 }); names(); return; }
      title(pt.round ? 'Which part does this job?' : 'What is the glowing part called?');
      if (!pt.round || ok) on[id] = true; D.scope(PX, PY, PK, { obj: 4, light: 3, z: 0, on });
      if (ok) text(M.part(id).name, 160, 330, 26, GOLD, 'center', 800);
    },
    side() {
      if (pt.done) return `<h2>Parts of the microscope</h2>${S.finished('you know your way around a microscope', `First try: ${pt.first[0]} of 9 names, and ${pt.first[1]} of 9 jobs. Can you beat that?`)}${row(btn('data-mode="focus"', 'Next: use the microscope'))}`;
      const id = pt.list[pt.i], p = M.part(id), ok = pt.pick === id;
      let h = `<p class="small muted">Round ${pt.round + 1} of 2: ${pt.round ? 'jobs' : 'names'}. Part ${pt.i + 1} of 9</p>`;
      h += pt.round ? `<h2>Find the part that does this job</h2><p class="job">${p.job}</p><p>Click the part in the picture, or choose its name.</p>${chips('part', pt.pick, M.PARTS.map(q => [q.id, cap(q.name)]), { off: ok })}` : `<h2>Name the glowing part</h2>${chips('part', pt.pick, ptChoices(id).map(q => [q, cap(M.part(q).name)]), { stack: true, off: ok })}`;
      if (pt.pick && !ok) h += fb('bad', `Not that one. ${pt.round ? `The ${M.part(pt.pick).name} does a different job: ${M.part(pt.pick).job.charAt(0).toLowerCase() + M.part(pt.pick).job.slice(1)}` : `Think about where the ${M.part(pt.pick).name} would be.`} Try again.`);
      if (ok) h += fb('good', `Yes, the <b>${p.name}</b>. ${pt.round ? '' : p.job}`) + row(btn('data-nextpart="1"', pt.i < 8 ? 'Next part' : pt.round ? 'Finish' : 'Round 2: jobs'));
      return h;
    },
    choose(id) { const want = pt.list[pt.i]; if (pt.done || !id || pt.pick === want) return; pt.pick = id; pt.tries++; if (id === want && pt.tries === 1) pt.first[pt.round]++; },
    click(d) {
      if (d.part) parts.choose(d.part);
      if (d.nextpart) { if (pt.i < 8) ptLoad(pt.round, pt.i + 1); else if (!pt.round) ptLoad(1, 0); else pt.done = true; }
      if (d.again) ptReset();
    },
    press(x, y) { if (pt.round) parts.choose(D.hit(PX, PY, PK, x, y)); },
  };
  const NAMES = { eyepiece: [200, 70, 'left'], objectives: [180, 345, 'left'], clips: [180, 402, 'left'], stage: [180, 450, 'left'], light: [180, 525, 'left'], arm: [800, 190], coarse: [800, 380], fine: [800, 460], base: [800, 590] };
  const AT = { eyepiece: [100, 28], objectives: [102, 270], clips: [58, 327], stage: [26, 347], light: [90, 446], arm: [258, 160], coarse: [300, 305], fine: [294, 369], base: [288, 488] };
  function names() { Object.keys(NAMES).forEach(id => { const [x, y, l] = NAMES[id]; line([[x + (l ? 0 : -8), y], [PX + AT[id][0] * PK, PY + AT[id][1] * PK]], PALE, 2); text(cap(M.part(id).name), x + (l ? -8 : 0), y, 21, '#fff', l ? 'right' : 'left', 700); }); }

  // ---- the working microscope, shared by "Use it" and "Slide hunt" ----------------------------------
  const VX = 315, VY = 325, VR = 250;
  const clamp = v => Math.max(-3, Math.min(3, v));
  function operate(b, ctl) {
    const [what, v] = ctl.split(':'); if (b.broken) return;
    b.note = '';
    const crash = () => { b.broken = true; b.breaks = (b.breaks || 0) + 1; };
    if (what === 'obj') { const o = +v; if (o !== b.obj) { if (b.z >= M.LENSES[o].crash) crash(); b.obj = o; b.swap = 0; } }
    if (what === 'coarse' || what === 'fine') { const r = M.turn(b.obj, b.z, what, +v); b.z = r.z; if (r.crash) crash(); else if (r.stop) b.note = 'The stage has stopped. It can’t go any higher.'; }
    if (what === 'light') b.light = Math.max(1, Math.min(5, b.light + +v));
    if (what === 'move') { const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[v], q = M.field(b.obj) * 0.06; b.x = clamp(b.x - dx * q); b.y = clamp(b.y - dy * q); }
  }
  function drawBench(b, opts) {
    b.swap = Math.min(1, (b.swap === undefined ? 1 : b.swap) + 0.05);
    D.view(VX, VY, VR, { ...b, bubbles: !!M.BUBBLES[b.spec].length, cover: b.swap < 1 ? 1 - Math.abs(b.swap * 2 - 1) * 0.98 : 0 });
    D.scope(655, 95, 1, { obj: b.obj, z: b.z, light: b.light, x: b.x, broken: b.broken, skew: (1 - b.swap) * 0.5 });
    const inFocus = M.sharp(b.obj, b.z) && !b.broken;
    if (S.on('labels') && inFocus && !(opts && opts.quiet)) D.labels(VX, VY, VR, b);
    if (S.on('scale')) D.scaleBar(VX, VY, VR, b.obj);
    if (S.on('numbers')) text(`×${M.total(b.obj)}   circle ${M.field(b.obj)} mm wide`, VX, 619, 19, '#fff', 'center', 700);
    if (S.on('labels')) { text('down the eyepiece', 16, 64, 16, PALE, 'left'); text('from the side', 780, 76, 16, PALE); }
  }
  const crashBox = () => fb('bad', '<b>Crack!</b> The ×40 lens almost touches the slide, and the coarse focus moves the stage a long way. The lens went through the glass. With the ×40 lens, use only the fine focus.') + row(btn('data-newslide="1"', 'Get a new slide'));
  const mend = b => Object.assign(b, { broken: false, obj: 4, z: -1.65, note: '' });

  // ---- 2. Use the microscope --------------------------------------------------------------------------
  const isSharp = b => M.sharp(b.obj, b.z), centred = b => Math.abs(b.x) < 0.24 && Math.abs(b.y) < 0.24;
  const wayHelp = b => (M.blur(b.obj, b.z) < 3.7 ? '' : 'If it gets more blurry, turn the knob the other way.');
  const MISSIONS = [
    { name: 'The letter e', start: { spec: 'e', stain: false, obj: 40, z: -4.05, x: 0.6, y: 0.45, light: 2 },
      intro: 'There is a letter <b>e</b>, cut from a newspaper, on the slide. The last class left the microscope on the ×40 lens.',
      steps: [
        ['Turn to the <b>×4</b> lens.', b => b.obj === 4, () => 'Always start with the lowest lens. It’s the shortest one.'],
        ['Look at the side view. <b>Raise</b> the stage with the coarse focus until it stops.', b => b.z >= M.TOP, () => 'Hold the coarse ▲ button down. Now the lens and slide are close, but not touching.'],
        ['Look in the eyepiece. <b>Lower</b> the stage with the coarse focus until you can see something.', b => b.obj === 4 && M.visible(4, b.z), () => 'Go one click at a time with coarse ▼.'],
        ['Make it <b>sharp</b> with the fine focus.', b => b.obj === 4 && isSharp(b), b => (Math.abs(b.z) > 0.6 ? 'You have gone a long way past. Come back with the coarse focus.' : wayHelp(b) || 'A few clicks will do it.')],
        ['Move the slide to put the <b>e in the centre</b> of the circle.', b => b.obj === 4 && centred(b), () => 'Watch which way the picture moves. Is it what you expected?'],
        ['Turn to the <b>×10</b> lens. Make it sharp with the <b>fine focus only</b>.', b => b.obj === 10 && isSharp(b), b => (b.obj === 4 ? 'It is in the centre, so the next lens will find it.' : b.obj === 40 ? 'That is ×40. Go back to ×10.' : `It only needs a few clicks. ${wayHelp(b)}`)],
      ],
      ask: ['The e on the slide is the right way up: <span class="bige">e</span> How does it look down the microscope?', [['same', 'The right way up'], ['down', 'Upside down, but not back to front'], ['both', 'Upside down <b>and</b> back to front']], 'both',
        { same: 'Look at the gap in the e. On the page, it is at the bottom right. Where is it now?', down: 'It is upside down. Now look at the gap. On the page it is on the right. Which side is it on now?' }, 'The lenses turn the picture right around, like a half turn. That is also why the picture moves the opposite way to the slide.'] },
    { name: 'Onion skin', start: { spec: 'onion', stain: true, obj: 4, z: -1.65, x: 0.6, y: -0.5, light: 2 },
      intro: 'This is one thin layer of onion skin, stained with iodine. Work your way up to the <b>×40</b> lens. There is less help this time.',
      steps: [
        ['With the <b>×4</b> lens, find the cells and make them sharp.', b => b.obj === 4 && isSharp(b), b => (b.obj !== 4 ? 'Start with the ×4 lens.' : b.z < -0.4 || b.z > 0.4 ? 'Use the coarse focus first.' : 'Now use the fine focus. ' + wayHelp(b))],
        ['Turn to the <b>×10</b> lens and make it sharp.', b => b.obj === 10 && isSharp(b), b => (b.obj === 10 ? 'Fine focus only. ' + wayHelp(b) : 'Click the ×10 lens.')],
        ['Turn to the <b>×40</b> lens and make it sharp. Which knob is safe?', b => b.obj === 40 && isSharp(b), b => (b.obj === 40 ? 'The lens is almost touching the glass. Go one fine click at a time.' : 'Click the ×40 lens.')],
        ['It is hard to see. Fix the <b>light</b>.', b => b.obj === 40 && isSharp(b) && M.lightOk(40, b.light), () => 'It is too dark. Turn the light up.'],
        ['Move the slide until there is a <b>nucleus</b> (a dark brown dot) near the centre.', b => { if (b.obj !== 40 || !isSharp(b)) return false; const c = M.brickAt(M.ONION, b.x, b.y); for (let r = c.r - 2; r <= c.r + 2; r++) for (let i = c.i - 1; i <= c.i + 1; i++) { const n = M.onionNucleus(r, i); if (Math.hypot(n.x - b.x, n.y - b.y) < 0.07) return true; } return false; }, () => 'Follow the cells along. Each one has a nucleus, often against the wall.'],
      ],
      ask: ['Why was the picture darker with the ×40 lens?', [['small', 'Light comes from a much smaller part of the slide'], ['far', 'The lens is further from the light'], ['bulb', 'The light gets weaker when you change lens']], 'small',
        { far: 'Look at the side view. The slide and the light are in the same places as before.', bulb: 'The light itself didn’t change. How much of the slide can you see now, compared with ×10?' }, 'You see a circle only 0.45 mm wide, so only the light from that tiny spot reaches your eye. Turn the light up when you go to a stronger lens.'] },
  ];
  const fo = {};
  const foLoad = m => Object.assign(fo, { m, step: 0, pick: null, done: false, b: { ...MISSIONS[m].start } });
  foLoad(params.get('mode') === 'focus' && params.get('slide') === 'onion' ? 1 : 0);
  const foCheck = () => { const s = MISSIONS[fo.m].steps; if (fo.b.broken) return; while (fo.step < s.length && s[fo.step][1](fo.b)) fo.step++; };
  const focus = {
    bench: () => fo.b,
    draw() { title(MISSIONS[fo.m].name); drawBench(fo.b); },
    side() {
      const m = MISSIONS[fo.m], b = fo.b;
      if (fo.done) return `<h2>Use the microscope</h2>${S.finished('you can focus a microscope', `Lowest lens, coarse, fine, centre it, next lens, fine only. ${b.breaks || fo.broke ? 'You cracked a slide on the way. Everyone does it once, and here the glass is free.' : 'You didn’t crack a single slide.'}`)}${row(btn('data-mode="slide"', 'Next: make a slide'))}`;
      let h = `<p class="small muted">Slide ${fo.m + 1} of 2</p><h2>${m.name}</h2><p>${m.intro}</p>`;
      if (b.broken) return h + crashBox();
      h += `<ol class="todo">${m.steps.slice(0, fo.step + 1).map((s, i) => `<li class="${i < fo.step ? 'ok' : 'now'}">${i < fo.step ? '✓ ' : ''}${s[0]}</li>`).join('')}</ol>`;
      if (fo.step < m.steps.length) return h + fb('info', b.note ? b.note : m.steps[fo.step][2](b)) + '<p class="small muted">The controls are under the picture. Hold a button down to keep turning.</p>';
      const [q, list, right, hints, why] = m.ask;
      h += `<h3>${q}</h3>${chips('ans', fo.pick, list, { stack: true, off: fo.pick === right })}`;
      if (fo.pick && fo.pick !== right) h += fb('bad', hints[fo.pick]);
      if (fo.pick === right) h += fb('good', 'Yes. ' + why) + row(btn('data-nextmission="1"', fo.m ? 'Finish' : 'Next slide: onion skin'));
      return h;
    },
    ctl(c) { operate(fo.b, c); foCheck(); },
    click(d) {
      if (d.newslide) { mend(fo.b); }
      if (d.ans) fo.pick = d.ans;
      if (d.nextmission) { fo.broke = fo.broke || fo.b.breaks; if (fo.m) fo.done = true; else foLoad(1); }
      if (d.again) { fo.broke = 0; foLoad(0); }
    },
  };

  // ---- 3. Make a slide --------------------------------------------------------------------------------
  const mk = {}; const ORDER = ['onion', 'weed'];
  const mkLoad = i => Object.assign(mk, { i, cut: null, drop: null, cover: null, p: 0, look: false, q: null });
  const mkReset = () => { mk.done = false; mk.goes = 0; mkLoad(0); }; mkReset();
  const mkState = () => { const s = ORDER[mk.i]; return { ...good(s, 10), stain: mk.drop === 'iodine', thick: mk.cut === 'thick', dry: mk.drop === 'none', open: mk.cover === 'none', bubbles: mk.cover === 'flat' ? [[0.35, 0.2, 0.2], [-0.4, 0.35, 0.14], [-0.2, -0.4, 0.25], [0.5, -0.45, 0.1], [0.02, 0.62, 0.1]] : null, light: 3 }; };
  const slide = {
    draw(dt) {
      if (mk.done) { title('Two good slides'); D.view(265, 320, 210, good('onion', 10)); D.view(735, 320, 210, good('weed', 10)); text('onion skin, in iodine', 265, 590, 21, '#fff', 'center', 700); text('pondweed leaf, in water', 735, 590, 21, '#fff', 'center', 700); return; }
      const s = M.SAMPLES[ORDER[mk.i]]; title(mk.look ? `Your ${s.name} at ×100` : `Making a slide of ${s.name}`);
      if (mk.look) { D.view(500, 330, 262, mkState()); return; }
      if (mk.cover) mk.p = Math.min(1, mk.p + dt / 1.6);
      D.bench(mk, ORDER[mk.i]); text('The slide from the side (much thicker than in real life)', 500, 90, 20, PALE);
      [['sample', mk.cut], ['drop', mk.drop], ['cover slip', mk.cover]].forEach(([t, v], i) => text(`${v ? '✓' : '○'} ${t}`, 260 + i * 240, 580, 20, v ? '#8fe0a5' : PALE, 'center', 700));
    },
    side() {
      const id = ORDER[mk.i], s = M.SAMPLES[id];
      if (mk.done) return `<h2>Make a slide</h2>${S.finished('two clear slides', 'Thin sample, a drop of liquid, and a cover slip lowered slowly from one edge. Use a stain only when the parts are hard to see without it.')}${row(btn('data-mode="size"', 'Next: size it up'))}`;
      const bad = M.slideProblems(id, mk), off = mk.look;
      let h = `<p class="small muted">Slide ${mk.i + 1} of 2</p><h2>Make a slide: ${s.name}</h2><p>${id === 'onion' ? 'You want to see the cells clearly, with their walls and nuclei.' : 'This leaf comes from a green water plant. You want to see living cells with their green chloroplasts.'}</p>
        <h3>1. The sample</h3>${chips('cut', mk.cut, id === 'onion' ? [['thick', 'A thick chunk of onion'], ['thin', 'One see-through layer of skin']] : [['thick', 'A clump of leaves'], ['thin', 'One thin leaf']], { stack: true, off })}`;
      if (mk.cut) h += `<h3>2. The drop</h3>${chips('drop', mk.drop, [['none', 'No liquid'], ['water', 'Water'], ['iodine', 'Iodine (a brown stain)']], { off })}`;
      if (mk.drop === 'iodine' && !off) h += '<p class="small muted">Iodine stains skin and clothes. In the real prac, wear gloves and safety glasses.</p>';
      if (mk.drop) h += `<h3>3. The cover slip</h3>${chips('cover', mk.cover, [['none', 'Leave it off'], ['flat', 'Drop it flat on top'], ['slow', 'Touch one edge down, then lower it slowly']], { stack: true, off })}`;
      if (mk.cover && !mk.look) h += row(btn('data-look="1"', 'Look down the microscope'));
      if (mk.look && bad.length) h += `<h3>What went wrong?</h3>${bad.map(b => fb('bad', b[1])).join('')}${row(btn('data-redo="1"', 'Change my slide'))}`;
      if (mk.look && !bad.length) {
        h += fb('good', id === 'onion' ? 'A clear slide. The iodine turns the nuclei dark brown, so they stand out.' : 'A clear slide. The green dots are chloroplasts, and you didn’t need a stain to see them.');
        h += `<h3>${id === 'onion' ? 'Why did you add a stain?' : 'Why was water better than iodine this time?'}</h3>`;
        const list = id === 'onion' ? [['bigger', 'It makes the cells bigger'], ['colour', 'It colours parts that are almost clear'], ['alive', 'It keeps the cells alive']] : [['green', 'The parts already have a colour, and iodine would kill the cells'], ['cheap', 'Water makes the picture bigger'], ['iod', 'Iodine only works on animals']], right = id === 'onion' ? 'colour' : 'green';
        h += chips('why', mk.q, list, { stack: true, off: mk.q === right });
        if (mk.q && mk.q !== right) h += fb('bad', { bigger: 'Only the lenses change the size. What was hard to see without the stain?', alive: 'Iodine kills cells. Compare the picture with a slide made with water.', cheap: 'Only the lenses change the size. What colour are the chloroplasts?', iod: 'You just used it on an onion, and that is a plant.' }[mk.q]);
        if (mk.q === right) h += fb('good', 'Yes.') + row(btn('data-nextslide="1"', mk.i ? 'Finish' : 'Next slide: pondweed'));
      }
      return h;
    },
    click(d) {
      if (!mk.look) { if (d.cut) mk.cut = d.cut; if (d.drop) mk.drop = d.drop; if (d.cover) { mk.cover = d.cover; mk.p = 0; } }
      if (d.look) { mk.look = true; mk.goes++; }
      if (d.redo) { mk.look = false; mk.p = 1; }
      if (d.why) mk.q = d.why;
      if (d.nextslide) { if (mk.i) mk.done = true; else mkLoad(1); }
      if (d.again) mkReset();
    },
  };

  // ---- 4. Size it up -------------------------------------------------------------------------------------
  const sized = q => (g, s) => {
    if (q.kind === 'total' || q.kind === 'back') {
      D.scope(100, 90, 1.02, { obj: q.obj === 4 || q.solvedOnly ? 4 : q.kind === 'back' && !s.solved ? 4 : q.obj, z: 0, light: 3, on: { eyepiece: true, objectives: true } });
      const rows = q.kind === 'total' ? [`eyepiece ×${q.eye}`, `objective ×${q.obj}`, s.solved ? `total ×${q.answer}` : 'total ×?'] : [`eyepiece ×${q.eye}`, s.solved ? `objective ×${q.obj}` : 'objective ×?', `total ×${q.eye * q.obj}`];
      rows.forEach((t, i) => { box(560, 170 + i * 105, 330, 76, 14, i === 2 ? '#2f6f8f' : '#24384c'); text(t, 725, 208 + i * 105, 27, t.endsWith('?') ? GOLD : '#fff', 'center', 800); }); return;
    }
    const cx = 500, cy = 325, r = 255, V = { ruler: good('ruler', 4), cells: good('onion', 10, { even: true, kind: { L: 1.8 / (q.n || 6), H: 0.09 } }), hair: good('hair', 40, { kind: { w: 0.45 / q.n } }), micro: q.v < 0.1 ? good('cheek', 40, { x: LONE.x, y: LONE.y }) : good('onion', 40) }[q.kind];
    D.view(cx, cy, r, V);
    if (q.kind === 'ruler' || q.kind === 'cells') line([[cx - r, cy], [cx + r, cy]], GOLD, 4);
    if (s.solved && q.kind === 'cells') for (let i = 0; i < q.n; i++) { dot(cx - r + (i + 0.5) * 2 * r / q.n, cy + 24, 14, '#10202c'); text(i + 1, cx - r + (i + 0.5) * 2 * r / q.n, cy + 25, 16, '#fff', 'center', 800); }
    if (s.solved && q.kind === 'ruler') { [0, 1, 2, 3].forEach(i => { const x = cx + (i - 1.5) * 2 * r / 4.5; dot(x, cy + 24, 15, '#10202c'); text(i + 1, x, cy + 25, 17, '#fff', 'center', 800); }); }
    if (s.solved && q.kind === 'hair') for (let i = 0; i < q.n; i++) line([[cx - 12, cy - r + i * 2 * r / q.n], [cx + 12, cy - r + i * 2 * r / q.n]], GOLD, 4);
  };
  const size = window.Poe.numbers({ title: 'Size it up', make: M.QUESTIONS.map(f => r => { const q = f(r); return { ...q, draw: sized(q) }; }), done: ['you can measure things that are too small to see', 'Total magnification = eyepiece × objective. Size of one thing = width of the circle ÷ how many fit across.'], next: ['Next: predict and test', 'predict'] });
  const ex = n => () => { D.view(400, 325, 250, good('onion', 10, { even: true, kind: { L: 0.36, H: 0.09 } })); line([[150, 325], [650, 325]], GOLD, 4); if (n > 0) for (let i = 0; i < 5; i++) { dot(200 + i * 100, 350, 15, '#10202c'); text(i + 1, 200 + i * 100, 351, 17, '#fff', 'center', 800); } if (n > 1) { text('1.8 mm', 830, 230, 28, '#fff', 'center', 800); text('÷ 5 cells', 830, 275, 28, '#fff', 'center', 800); text('= 0.36 mm', 830, 330, 30, GOLD, 'center', 800); } };
  const sizeHelp = [
    { t: 'The question', p: '<p>With the ×10 lens, the circle is <b>1.8 mm</b> wide. How long is one cell?</p><p>You can’t put a ruler on a cell. But you can count how many fit across the circle.</p>', fig: ex(0) },
    { t: 'Step 1: count', p: '<p>Follow the yellow line. Count each cell that it crosses.</p><p>There are <b>5 cells</b> across the circle.</p>', fig: ex(1) },
    { t: 'Step 2: share', p: '<p>The 5 cells share the 1.8 mm between them.</p><p><b>1.8 ÷ 5 = 0.36 mm</b></p><p><b>Check:</b> one cell must be smaller than the whole circle. 0.36 is less than 1.8, so it makes sense.</p>', fig: ex(2), ask: ['If 10 cells fitted across the same circle, how long would each one be?', ['0.18 mm', '0.36 mm', '18 mm'], 0, '1.8 ÷ 10 = 0.18 mm. More cells across means that each one is smaller.'] },
  ];

  // ---- 5. Predict and test ----------------------------------------------------------------------------------
  const ease = p => p * p * (3 - 2 * p);
  const slideTop = (dx, spec) => { box(80, 230, 330, 200, 12, '#22364a'); text('the slide, from above', 245, 210, 19, PALE); const x = 245 + dx; box(x - 130, 295, 260, 70, 4, 'rgba(196,232,248,.92)'); box(x - 30, 301, 60, 58, 3, 'rgba(255,255,255,.75)'); if (spec === 'e') text('e', x, 328, 36, '#16202a', 'center', 800); dot(245, 330, 5, GOLD); };
  const rounds = [
    { title: 'Move the slide to the right', intro: 'You are looking at the letter e with the ×10 lens. You push the slide a little to the <b>right</b>.', ask: 'which way will the picture move?', go: 'Push the slide', secs: 4,
      options: [['right', 'Right'], ['left', 'Left'], ['stay', 'It won’t move']], right: 'left',
      draw(g, s) { const q = ease(s.p); slideTop(q * 46, 'e'); D.view(720, 330, 220, good('e', 10, { x: 0.3 - q * 0.6 })); if (s.on || s.over) { text('→', 245, 470, 50, GOLD, 'center', 800); text('←', 720, 592, 50, GOLD, 'center', 800); } text('down the eyepiece', 720, 80, 19, PALE); },
      saw: 'The slide went right. The picture went left.',
      why: [['turn', 'The lenses turn the picture right around, so every direction is reversed'], ['eye', 'My eyes moved', 'Keep your eyes still and watch it again. What do the lenses do to the letter e?'], ['stick', 'The slide slipped back', 'Look at the slide from above. It moved right and stayed there.']], whyRight: 'turn',
      because: 'Up and down are swapped too. To move the picture right, push the slide <b>left</b>. It feels strange at first, and then your hands learn it.' },
    { title: 'Change from ×10 to ×40', intro: 'You have sharp onion cells with the ×10 lens. You change to the ×40 lens and focus again.', ask: 'how many cells will you see?', go: 'Change the lens', secs: 5,
      options: [['more', 'More cells'], ['fewer', 'Fewer cells'], ['same', 'The same number, but bigger']], right: 'fewer',
      draw(g, s) { const hi = s.p > 0.45, k = (s.p - 0.35) / 0.2; D.view(370, 325, 245, good('onion', hi ? 40 : 10, { light: 3, z: hi ? 0.03 + Math.max(0, 0.75 - s.p) * 0.12 : 0.08, cover: k > 0 && k < 1 ? 1 - Math.abs(k * 2 - 1) : 0 })); text(hi ? '×40 lens' : '×10 lens', 810, 290, 32, '#fff', 'center', 800); text(hi ? 'circle: 0.45 mm wide' : 'circle: 1.8 mm wide', 810, 335, 22, PALE); },
      saw: 'You see only a few cells, and each one looks much bigger. The picture is darker too.',
      why: [['zoom', 'Each cell looks bigger, so fewer of them fit in the circle'], ['gone', 'The strong lens pushed the cells away', 'The lens never touches the cells. Do they still look the same size?'], ['hide', 'It is too dark to see the rest', 'It is darker, but turning the light up wouldn’t show you more cells. What happened to the width of the circle?']], whyRight: 'zoom',
      because: 'Four times the magnification means that the circle is only <b>a quarter as wide</b>: 1.8 mm becomes 0.45 mm.' },
    { title: 'Change lens without centring', intro: 'With the ×4 lens, the letter e is sharp but near the <b>edge</b> of the circle. You change to the ×10 lens without moving the slide.', ask: 'what will you see?', go: 'Change the lens', secs: 5,
      options: [['big', 'A bigger e at the edge'], ['middle', 'A bigger e in the middle'], ['none', 'Just paper, with no e']], right: 'none',
      draw(g, s) { const hi = s.p > 0.45, k = (s.p - 0.35) / 0.2; D.view(370, 325, 245, good('e', hi ? 10 : 4, { x: 1.4, y: 0.75, cover: k > 0 && k < 1 ? 1 - Math.abs(k * 2 - 1) : 0 })); if (!hi && s.p < 0.35) { S.ctx.setLineDash([10, 8]); S.ctx.beginPath(); S.ctx.arc(370, 325, 98, 0, 7); S.ctx.strokeStyle = GOLD; S.ctx.lineWidth = 3; if (s.over || s.on) S.ctx.stroke(); S.ctx.setLineDash([]); } text(hi ? '×10 lens' : '×4 lens', 810, 290, 32, '#fff', 'center', 800); if (s.on && !hi) text('dashed: what ×10 can see', 810, 335, 20, GOLD); },
      saw: 'The e has gone. All you can see is paper.',
      why: [['edge', 'The stronger lens shows only the middle, and the e was outside it'], ['blur', 'The e is out of focus', 'The paper is sharp, so the focus is fine. Where was the e before you changed lens?'], ['fell', 'The slide moved', 'Nobody touched the slide. Watch it again and look at the dashed circle.']], whyRight: 'edge',
      because: 'Each stronger lens zooms in on the <b>centre</b>. So centre the thing you want before you change lens.' },
    { title: 'Coarse focus with the ×40 lens', intro: 'You are using the ×40 lens. The picture is a little blurry. Someone turns the <b>coarse</b> focus to raise the stage.', ask: 'what will happen?', go: 'Turn the coarse focus', secs: 5,
      options: [['sharp', 'The picture will become sharp'], ['none', 'Nothing much'], ['crash', 'The lens will hit the slide']], right: 'crash',
      draw(g, s) { const z = Math.min(0.75, 0.06 + Math.floor(s.p * 5) * 0.3), br = z >= 0.5; D.view(300, 330, 235, good('onion', 40, { z, broken: br })); D.scope(620, 90, 1, { obj: 40, z, light: 5, broken: br, on: { coarse: s.on } }); if (br) text('Crack!', 770, 70, 30, '#ff9d8a', 'center', 800); },
      saw: 'The slide cracked. A scratched ×40 lens is expensive too.',
      why: [['gap', 'The long ×40 lens is almost touching the slide, and one coarse turn moves the stage a long way'], ['heavy', 'The ×40 lens is heavy', 'Look from the side. How big is the gap between the lens and the glass?'], ['fast', 'They turned it too fast', 'Even a slow turn moves the stage by more than the gap.']], whyRight: 'gap',
      because: 'With the ×40 lens, use <b>only the fine focus</b>. If you get lost, go back to ×4 and start again.' },
  ];
  const predict = window.Poe.predict({ title: 'Predict and test', rounds, done: ['four predictions tested', 'The picture is turned around, stronger lenses show less, and the ×40 lens sits very close to the glass.'], next: ['Next: fix the drawing', 'drawing'] });

  // ---- 6. Fix the drawing ----------------------------------------------------------------------------------------
  const dw = kind => (g, s) => { D.view(245, 320, 190, good('cheek', 40, { x: LONE.x, y: LONE.y })); text('what the student saw (×400)', 245, 560, 19, PALE); D.drawing(510, 70, 440, 500, s.ok ? null : kind); text(s.ok ? 'fixed' : 'the student’s drawing', 730, 596, 19, s.ok ? '#8fe0a5' : PALE); };
  const O = { shade: 'Don’t shade or colour it in', tiny: 'Make the drawing bigger', nomag: 'Write the magnification', invent: 'Draw only what they could see', sketchy: 'Use one clear, single line', title: 'Add a title' };
  const wr = { shade: 'There is no shading here.', tiny: 'It already fills more than half of the page.', nomag: 'Look at the bottom of the page.', invent: 'Compare it with the view. Each part they drew is really there.', sketchy: 'The lines are clear and single.', title: 'Look at the top of the page.' };
  const drawCase = (t, kind, story, why, others) => ({ title: t, story, ask: 'What should they fix?', options: [[O[kind], why, true], ...others.map(o => [O[o], wr[o], false])], draw: dw(kind) });
  const drawing = window.Poe.cases({ title: 'Fix the drawing', word: 'Drawing', list: [
    drawCase('Drawing 1', 'shade', 'This student looked at a stained cheek cell and drew it with a sharp pencil.', 'Yes. Shading hides the details, and it can look like a part that isn’t there. Scientific drawings use clear lines only.', ['title', 'nomag', 'tiny']),
    drawCase('Drawing 2', 'nomag', 'This drawing looks neat. Something important is missing.', 'Yes. Without <b>×400</b>, nobody can tell whether the cell was big or tiny.', ['title', 'shade', 'sketchy']),
    drawCase('Drawing 3', 'tiny', 'This student has saved a lot of paper.', 'Yes. A drawing should fill at least half a page, so that there is room to show each part.', ['nomag', 'shade', 'invent']),
    drawCase('Drawing 4', 'invent', 'This student knows a lot about cells. Look carefully at the parts they drew, and then at the view.', 'Yes. The cell does have mitochondria, but they are too small to make out here. The student copied them from a book. Draw only what you <b>see</b>.', ['nomag', 'tiny', 'sketchy']),
    drawCase('Drawing 5', 'sketchy', 'This student draws beautiful horses in art class.', 'Yes. Sketchy lines are great in art. In science, one clear line shows exactly where the edge is.', ['title', 'invent', 'nomag']),
  ], done: ['five drawings fixed', 'Sharp pencil, single lines, no shading, big, only what you see, with a title, labels and the magnification.'], next: ['Next: fix the problem', 'fix'] });

  // ---- 7. Fix the problem ------------------------------------------------------------------------------------------
  const fx = (bad, okState) => (g, s) => { const v = s.ok ? okState : bad; D.view(500, 325, 258, v); if (v.half) { S.ctx.save(); S.ctx.beginPath(); S.ctx.arc(500, 325, 258, 0, 7); S.ctx.clip(); dot(500 + 250, 325 + 30, 300, '#040608'); S.ctx.restore(); } };
  const fix = window.Poe.cases({ title: 'Fix the problem', word: 'Problem', list: [
    { title: 'Big black rings', story: 'A student is looking at onion skin. “I found the nucleus! It is a big circle with a thick black edge.”', ask: 'What are the rings?', draw: fx(good('onion', 10, { bubbles: [[0.3, 0.15, 0.2], [-0.42, 0.3, 0.13], [-0.15, -0.42, 0.24]] }), good('onion', 10)),
      options: [['Air bubbles under the cover slip', 'Yes. Air bubbles are the most common “discovery” in any class. They are perfectly round, with a thick black edge. Lower the cover slip slowly to keep them out.', true], ['Nuclei', 'The nuclei are the small brown dots, one in each cell. These rings cover several cells at once.', false], ['Very large cells', 'The cells are the long boxes. What is perfectly round, clear in the middle, and gets trapped under glass?', false]] },
    { title: 'Blurry after changing lens', story: 'It was sharp with the ×10 lens. The student changed to ×40, and now it looks like this.', ask: 'What should they do?', draw: fx(good('onion', 40, { z: 0.1 }), good('onion', 40)),
      options: [['Turn the fine focus a little', 'Yes. Each lens needs a slightly different height. A few fine clicks will do it.', true], ['Turn the coarse focus', 'Careful. With the ×40 lens, one coarse turn can crack the slide.', false], ['Make a new slide', 'The slide is fine. It was sharp a moment ago.', false]] },
    { title: 'Half a moon', story: 'The student has just turned the lenses. Now half of the circle is black.', ask: 'What is wrong?', draw: fx(good('cheek', 10, { half: true }), good('cheek', 10)),
      options: [['The lens hasn’t clicked into place', 'Yes. Turn the lenses until you feel a click. Then the lens is lined up with the hole.', true], ['The light is broken', 'The other half is bright, so the light is working. What could be half in the way?', false], ['The slide is upside down', 'That wouldn’t block the light. What did the student just touch?', false]] },
    { title: 'Almost nothing there', story: 'These are cheek cells in plain water. The student can only just see their edges.', ask: 'What would help most?', draw: fx(good('cheek', 10, { stain: false }), good('cheek', 10)),
      options: [['Add a stain', 'Yes. Cheek cells are almost clear. A blue stain (methylene blue) makes the nucleus stand out.', true], ['Turn the light up', 'Then the clear cells would be even harder to see. They need more contrast, and not more light.', false], ['Move the slide', 'All the cells on this slide look like this.', false]] },
    { title: 'A dark lump', story: 'The student put a chunk of onion on the slide. The light is on, and the lens has clicked in.', ask: 'What is the problem?', draw: fx(good('onion', 10, { thick: true }), good('onion', 10)),
      options: [['The sample is too thick', 'Yes. Light can’t get through that many layers. Peel off one see-through layer.', true], ['The lens is too weak', 'A stronger lens would make it even darker. How does light reach your eye?', false], ['There is too much stain', 'Look at the shapes behind the dark ones. There are several layers of cells here.', false]] },
    { title: 'White-out', story: 'The student went back from the ×40 lens to the ×4 lens. Now everything looks washed out.', ask: 'What should they do?', draw: fx(good('onion', 4, { light: 5 }), good('onion', 4)),
      options: [['Turn the light down', 'Yes. The ×4 lens lets in light from a much wider circle, so it needs a dimmer light.', true], ['Add more stain', 'The slide looked fine before. What did they have to turn up for the ×40 lens?', false], ['Focus again', 'You can see that the edges are sharp. They are just too bright.', false]] },
  ], done: ['six problems solved', 'When something looks wrong, check the light, the lens click, the focus, and then the slide.'], next: ['Next: slide hunt', 'hunt'] });

  // ---- 8. Slide hunt -----------------------------------------------------------------------------------------------------
  const SLIDES = [['onion', 'Onion skin'], ['cheek', 'Cheek cells'], ['weed', 'Pondweed'], ['pond', 'Pond water'], ['hair', 'Human hair'], ['e', 'Letter e']];
  const ABOUT = { onion: 'Plant cells, stained with iodine. An onion grows underground, so these cells have no chloroplasts.', cheek: 'Animal cells from inside a cheek, stained blue. They have no cell wall, so their shapes are uneven.', weed: 'Living leaf cells in water. With the ×40 lens you can watch the chloroplasts drift around the cell.', pond: 'A drop of pond water with <i>Paramecium</i>, which is a whole living thing made of one cell. The green threads are algae.', hair: 'A hair is made of dead cells. The lines are tiny scales that overlap like roof tiles.', e: 'A letter from a newspaper. Look at how rough the paper is.' };
  const HUNTS = [
    { spec: 'cheek', want: 'nucleus', min: 10, ask: 'Find the <b>nucleus</b> of a cheek cell, and click it.', done: 'That dark spot is the nucleus. It controls the cell.', other: { cell: 'You are on the cell. The nucleus is the small dark blue spot inside it.', bubble: 'That is an air bubble. Look for a small blue shape.' } },
    { spec: 'onion', want: 'wall', min: 10, ask: 'Find a <b>cell wall</b> in the onion skin, and click it.', done: 'The cell wall gives plant cells their boxy shape. Cheek cells don’t have one.', other: { nucleus: 'That is a nucleus. The wall goes around the outside of the cell.', cell: 'That is the middle of a cell. The wall is the line around the outside.', bubble: 'That is an air bubble. Look for the lines between the cells.' } },
    { spec: 'weed', want: 'chloroplast', min: 40, ask: 'Use the ×40 lens to find a <b>chloroplast</b> in the pondweed, and click it.', done: 'Chloroplasts are green because they are full of chlorophyll. Watch them drift around the cell.', other: { wall: 'That is the cell wall. Chloroplasts are the green dots.', cell: 'Close. Click on one of the green dots.', bubble: 'That is an air bubble.' } },
    { spec: 'onion', want: 'bubble', min: 4, ask: 'Find an <b>air bubble</b> on the onion slide, and click it. You may need to search.', done: 'Perfectly round with a thick black edge: an air bubble. Now nobody can fool you.', other: { cell: 'That is an onion cell. Look for something perfectly round, with a thick black edge.' } },
    { spec: 'pond', want: 'creature', min: 10, ask: 'Something is swimming in the pond water. Follow it with the <b>×10</b> lens or stronger, and click it.', done: 'You caught a <i>Paramecium</i>. It is one single cell, and it swims by beating tiny hairs called cilia.', other: {} },
  ];
  const hu = {};
  const huLoad = i => { hu.i = i; hu.msg = null; hu.ok = false; hu.b = { ...benchFor(HUNTS[i].spec), z: [-0.75, 0.75, -0.55, 0.6, -0.75][i] }; };
  function benchFor(spec) { return { spec, stain: spec === 'onion' || spec === 'cheek', obj: 4, z: -0.45, x: 0.1, y: spec === 'hair' ? 0.4 : 0.1, light: 2 }; }
  const huReset = free => { hu.free = free; hu.miss = 0; hu.done = false; if (free) { const s = params.get('slide'); hu.b = { ...benchFor(SLIDES.some(x => x[0] === s) ? s : 'onion') }; hu.msg = null; } else huLoad(0); };
  huReset(params.get('free') === '1');
  const FOUND = { nucleus: 'a <b>nucleus</b>', wall: 'a <b>cell wall</b>', chloroplast: 'a <b>chloroplast</b>', cell: 'the inside of a <b>cell</b>', bubble: 'an <b>air bubble</b>', creature: 'a <b><i>Paramecium</i></b>', hair: 'a <b>hair</b>' };
  const hunt = {
    bench: () => hu.b,
    draw() { title(hu.free || hu.done ? SLIDES.find(s => s[0] === hu.b.spec)[1] : `Slide hunt ${hu.i + 1} of ${HUNTS.length}`); drawBench(hu.b, { quiet: !hu.free && !hu.ok && !hu.done }); if (hu.mark && S.clock - hu.mark[2] < 1.6) { const c = S.ctx; c.beginPath(); c.arc(hu.mark[0], hu.mark[1], 18, 0, 7); c.strokeStyle = hu.mark[3] ? '#46d077' : '#ffb84d'; c.lineWidth = 4; c.stroke(); } },
    side() {
      const free = hu.free || hu.done; let h = '';
      if (hu.done && !hu.free) h += `<h2>Slide hunt</h2>${S.finished('you found all five', `You had ${hu.miss} wrong ${hu.miss === 1 ? 'click' : 'clicks'}. Try to beat that, or keep exploring the slides below.`)}`;
      if (free) h += `<h2>Choose a slide</h2>${chips('spec', hu.b.spec, SLIDES)}<p>${ABOUT[hu.b.spec]}</p><p class="small muted">Click anything in the circle to find out what it is.</p>`;
      else h += `<p class="small muted">Hunt ${hu.i + 1} of ${HUNTS.length}</p><h2>${SLIDES.find(s => s[0] === HUNTS[hu.i].spec)[1]}</h2><p>${HUNTS[hu.i].ask}</p><p class="small muted">Focus first, then centre it, then choose your lens. The labels stay hidden until you find it.</p>`;
      if (hu.b.broken) return h + crashBox();
      if (hu.b.note) h += fb('info', hu.b.note);
      if (hu.msg) h += fb(hu.ok ? 'good' : free ? 'info' : 'bad', hu.msg);
      if (!free && hu.ok) h += row(btn('data-nexthunt="1"', hu.i < HUNTS.length - 1 ? 'Next hunt' : 'Finish'));
      if (hu.free) h += row(btn('data-again="1"', 'Do the slide hunt', true));
      return h;
    },
    ctl(c) { operate(hu.b, c); if (!hu.ok) hu.msg = null; },
    press(x, y) {
      const b = hu.b, R = Math.hypot(x - VX, y - VY); if (R > VR || b.broken || (hu.ok && !hu.free && !hu.done)) return;
      const free = hu.free || hu.done; if (!M.sharp(b.obj, b.z)) { hu.msg = 'The picture is blurry. Focus first, so that you can be sure what you are clicking.'; return; }
      const [sx, sy] = D.toSlide(VX, VY, VR, b, x, y), at = M.whatIsAt(b.spec, sx, sy, Math.min(0.007, 12 * M.field(b.obj) / (2 * VR)), S.clock), H = free ? null : HUNTS[hu.i];
      if (free) { hu.msg = at.length ? `That is ${b.obj === 4 && at[0] !== 'bubble' && at[0] !== 'creature' && at[0] !== 'hair' ? 'part of a <b>cell</b>. Use a stronger lens to see its parts' : FOUND[at[0]]}.` : 'There is nothing special there.'; return; }
      const hit = at.includes(H.want);
      if (hit && b.obj < H.min) { hu.msg = `Good spot, but it is hard to be sure at this size. Centre it, then use the ×${H.min} lens.`; return; }
      hu.mark = [x, y, S.clock, hit];
      if (hit) { hu.ok = true; hu.msg = 'Found it! ' + H.done; } else { hu.miss++; hu.msg = H.other[at[0]] || 'Nothing there. Keep looking.'; }
    },
    click(d) {
      if (d.newslide) mend(hu.b);
      if (d.spec) { hu.b = benchFor(d.spec); hu.msg = null; }
      if (d.nexthunt) { if (hu.i < HUNTS.length - 1) huLoad(hu.i + 1); else { hu.done = true; hu.msg = null; } }
      if (d.again) huReset(false);
    },
  };

  // ---- the control bar under the picture --------------------------------------------------------------------------------
  const modes = { start: window.Lesson.tab(intro, ['Next: the parts', 'data-mode="parts"']), parts, focus, slide, size: window.Lesson.withHelp(size, sizeHelp), predict, drawing, fix, hunt };
  const bar = $('controls');
  function syncBar(m) {
    const b = m.bench && !(m === focus && fo.done) ? m.bench() : null; bar.hidden = !b; document.querySelector('.stagebar').hidden = !b; if (!b) return;
    bar.querySelectorAll('[data-ctl^="obj"]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ctl === `obj:${b.obj}`)); bar.querySelectorAll('button').forEach(x => { x.disabled = !!b.broken; }); $('lightLevel').textContent = `${b.light} of 5`;
  }
  Object.values(modes).forEach(m => { const side = m.side, click = m.click; m.side = () => { syncBar(m); return side(); }; if (m.ctl) m.click = d => { if (d.ctl) { if (held) held = false; else m.ctl(d.ctl); } else click(d); }; });
  // Hold a button to keep turning. The click that ends a hold doesn't count as an extra turn.
  let timer = 0, held = false;
  const stop = () => { clearTimeout(timer); clearInterval(timer); timer = 0; };
  bar.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-hold]'); held = false; stop(); if (!b || b.disabled) return;
    timer = setTimeout(() => { held = true; timer = setInterval(() => { const m = modes[S.mode]; if (!m.ctl || m.bench().broken) return stop(); S.started = true; $('startOverlay').hidden = true; m.ctl(b.dataset.ctl); S.render(); }, b.dataset.ctl.startsWith('coarse') ? 170 : 75); }, 350);
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(n => window.addEventListener(n, stop)); bar.addEventListener('pointerleave', stop); bar.addEventListener('contextmenu', e => e.preventDefault());
  S.start({ modes });
})();
