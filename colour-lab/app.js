// Colour Lab: the page. Walkthrough, mixing lights, filters, coloured lights on objects, predict and test, questions, secret messages, real life.
(function () {
  'use strict';
  const M = window.ColourModel, S = window.Stage, D = window.ColourDraw, { chips, fb, btn, row } = window.Poe, { text, box, line } = S;
  const { R, G, B, WHITE, BLACK, YELLOW, CYAN, MAGENTA, name, list, through } = M, { PURE, SHOW, GOLD, PALE, lit, wall, put, trace, mixRgb } = D;
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const swatch = m => `<span class="dot" style="background:${m === null ? '#fff' : SHOW[m]}"></span>`;
  const colourChips = (key, value, masks, none) => chips(key, value === null ? 'none' : value, [...(none ? [['none', none]] : []), ...masks.map(m => [m, `${swatch(m)}${cap(name(m))}`])]);
  const readMask = v => (v === 'none' ? null : +v);
  const title = t => text(t, 500, 28, 26, GOLD, 'center', 800);
  // One big object on a white wall, lit by a lamp. p: 0 = white light, 1 = the new light.
  const show = (id, m, p, fill, k) => lit(150, 60, 700, 300, () => { wall(150, 60, 700, 300, 300); put(id, 500, 322, k || 1.45, fill); }, [mixRgb(m, p)]);
  const stop = (x, mask, kind, label) => ({ x, mask, kind, name: label });

  // ---- Start here ---------------------------------------------------------------------------
  const rainbow = ['#ff3b3b', '#ff9a3b', '#ffe93b', '#3bdc62', '#3bc8ff', '#4a5bff', '#a14bff'];
  const intro = [
    { t: 'White light is a mixture', p: '<p>Light from the Sun looks white. A glass prism spreads it out, and all the colours of the rainbow come out. They were in the white light all along.</p>',
      fig() {
        line([[80, 400], [420, 330]], '#fff', 12); D.on(c => { rainbow.forEach((col, i) => { c.beginPath(); c.moveTo(560, 325); c.lineTo(920, 250 + i * 34); c.lineTo(920, 284 + i * 34); c.closePath(); c.fillStyle = col; c.globalAlpha = 0.85; c.fill(); }); c.globalAlpha = 1; c.beginPath(); c.moveTo(490, 190); c.lineTo(610, 420); c.lineTo(370, 420); c.closePath(); c.fillStyle = 'rgba(190,225,245,.35)'; c.fill(); c.strokeStyle = '#dff0fa'; c.lineWidth = 3; c.stroke(); });
        text('white light', 180, 340, 22, '#fff', 'center', 700); text('prism', 490, 450, 22, PALE, 'center', 700); text('all the colours', 800, 520, 22, PALE, 'center', 700);
      },
      ask: ['Where did the colours come from?', ['The prism made them', 'They were already in the white light'], 1, 'The prism only spreads them out, so that you can see each one.'] },
    { t: 'Three colours are enough', p: '<p>Your eye has three kinds of colour-detecting cell. They respond mostly to <b>red</b>, <b>green</b> and <b>blue</b> light.</p><p>So in this lab, white light is red, green and blue light travelling together.</p>',
      fig() { text('white light = red + green + blue', 500, 130, 30, '#fff', 'center', 800); trace({ y: 330, gap: 60, x0: 190, x1: 830, light: WHITE }); },
      ask: ['A lamp gives out only red and green light. What is missing?', ['Blue', 'White', 'Nothing'], 0, 'White light needs all three.'] },
    { t: 'Why is an apple red?', p: '<p>All three colours land on the apple. Its skin <b>absorbs</b> the green and blue light, which warms it up a tiny bit. It <b>reflects</b> the red light to your eye.</p><p>A cross means that the light was absorbed.</p>',
      fig() { show('apple', WHITE, 1); trace({ y: 480, x0: 160, light: WHITE, stops: [stop(500, R, 'object', 'apple')] }); },
      ask: ['What does the apple do to blue light?', ['Reflects it', 'Absorbs it', 'Turns it red'], 1, 'Only red light leaves the apple.'] },
    { t: 'Take away the red light', p: '<p>Now the lamp gives out only blue light. The apple hasn’t changed. It still absorbs blue.</p><p>There is no red light for it to reflect, so nothing comes from the apple to your eye. We see that as <b>black</b>.</p>',
      fig(g, t) { show('apple', B, Math.min(1, t / 2)); trace({ y: 480, x0: 160, light: B, stops: [stop(500, R, 'object', 'apple')] }); },
      ask: ['The same apple is in green light. How does it look?', ['Red', 'Green', 'Black'], 2, 'It absorbs green too. It can only reflect red, and there isn’t any.'] },
    { t: 'What does a filter do?', p: '<p>A <b>filter</b> is a sheet of clear coloured plastic. A red filter lets red light through and absorbs the rest.</p><p>Think of a train station gate that only opens for red tickets. It can stop people with blue tickets. It can’t turn a blue ticket red.</p>',
      fig() { trace({ y: 310, gap: 60, x0: 190, x1: 800, light: WHITE, stops: [stop(480, R, 'filter')], end: 'screen' }); },
      ask: ['Blue light hits a red filter. What comes out?', ['Red light', 'Purple light', 'No light'], 2, 'The filter absorbs blue. It can’t add any red.'] },
    { t: 'Things that reflect two colours', p: '<p>A banana reflects red light <b>and</b> green light. When both reach your eye together, your brain sees <b>yellow</b>.</p><p>This surprises most people, because mixing <b>paint</b> works differently. You will test it next.</p>',
      fig() { show('banana', WHITE, 1); trace({ y: 480, x0: 160, light: WHITE, stops: [stop(500, YELLOW, 'object', 'banana')] }); },
      ask: ['Which colour does the banana absorb?', ['Red', 'Green', 'Blue'], 2, 'Red and green are reflected, so only blue is absorbed.'] },
    { t: 'You are ready', p: '<p>To explain any colour, ask three questions:</p><ol><li>Which colours <b>arrive</b>?</li><li>Which are <b>absorbed</b>?</li><li>Which <b>reach your eye</b>?</li></ol><p>If nothing reaches your eye, it looks black.</p>',
      fig() { window.Lesson.Fig.flow(S, ['1. What|arrives?', '2. What is|absorbed?', '3. What reaches|your eye?'], undefined, 160); trace({ y: 430, gap: 50, x0: 190, x1: 830, light: WHITE, stops: [stop(500, G, 'object', 'leaf')] }); } },
  ];

  // ---- 1. Mix lights ----------------------------------------------------------------------------
  const mx = {};
  const mxReset = () => Object.assign(mx, { lv: [0, 0, 0], goal: 0, msg: null, ok: false, q: null });
  mxReset();
  const mix = {
    draw() {
      title('Three torches on a dark wall'); D.torches(mx.lv, S.on('labels'));
      const n = M.mixName(mx.lv); text('middle:', 440, 590, 20, PALE, 'right', 700);
      box(452, 572, 60, 36, 7, `rgb(${mx.lv.map(v => [0, 128, 255][v])})`); line([[452, 572], [512, 572], [512, 608], [452, 608], [452, 572]], '#dfeef5', 2); if (S.on('labels')) text(n, 526, 590, 22, '#fff', 'left', 800);
    },
    side() {
      const done = mx.goal >= M.MIX.length, dim = done || M.MIX[mx.goal].dim, opts = dim ? [[0, 'Off'], [1, 'Dim'], [2, 'Bright']] : [[0, 'Off'], [2, 'On']];
      let h = `<h2>Mix lights</h2><p>Turn on the torches. Look at the place where their circles overlap.</p>${M.PRIMARIES.map((p, i) => `<div class="torch"><span>${swatch(p)} ${cap(name(p))}</span>${chips('t' + i, mx.lv[i], opts)}</div>`).join('')}`;
      if (!done) {
        h += `<h3>Challenge ${mx.goal + 1} of ${M.MIX.length}</h3><p>${M.MIX[mx.goal].ask}</p>${mx.msg ? fb(mx.ok ? 'good' : 'bad', mx.msg) : ''}`;
        return h + row(mx.ok ? btn('data-nextgoal="1"', mx.goal < M.MIX.length - 1 ? 'Next challenge' : 'One last question') : btn('data-check="1"', 'Check'));
      }
      h += `<h3>Red paint mixed with green paint looks brown. Why does red light with green light look yellow?</h3>${chips('last', mx.q, [['more', 'Lights add together, so more light reaches your eye. Paints each absorb light, so less does.'], ['strong', 'The torches are stronger than paint'], ['bend', 'The two lights turn into a new kind of light']], { stack: true })}`;
      if (mx.q === 'more') h += fb('good', 'Yes. Each <b>light</b> you add sends more light to your eye. Each <b>paint</b> you add takes some away.') + S.finished('you can mix light', 'Red + green = yellow. Green + blue = cyan. Red + blue = magenta. All three = white.') + row(btn('data-mode="filters"', 'Next: filters'));
      else if (mx.q) h += fb('bad', mx.q === 'strong' ? 'Dim torches would still make yellow, only darker. Does adding paint send more light to your eye, or less?' : 'The red light and green light don’t change. Your eye detects both at once. What does paint do to light?');
      return h;
    },
    click(d) {
      [0, 1, 2].forEach(i => { if (d['t' + i] !== undefined) { mx.lv[i] = +d['t' + i]; if (!mx.ok) mx.msg = null; } });
      if (d.check) { const g = M.MIX[mx.goal]; mx.ok = M.same(mx.lv, g.want); mx.msg = mx.ok ? g.done : M.mixHint(g, mx.lv); }
      if (d.nextgoal) { mx.goal++; mx.ok = false; mx.msg = null; mx.lv = [0, 0, 0]; }
      if (d.last) mx.q = d.last;
      if (d.again) mxReset();
    },
  };

  // ---- 2. Filters ---------------------------------------------------------------------------------
  const ft = {};
  const ftReset = () => Object.assign(ft, { f: [null, null], goal: 0, msg: null, ok: false, q: null });
  ftReset();
  const filters = {
    draw() {
      title('Filters in a beam of white light');
      const stops = ft.f.map((m, i) => (m === null ? null : stop([380, 600][i], m, 'filter'))).filter(Boolean);
      if (S.on('path')) trace({ y: 300, gap: 62, x0: 170, x1: 830, light: WHITE, stops, end: 'screen' });
      else {
        let m = WHITE, x = 200; const beam = to => { if (m) D.on(c => { c.shadowColor = SHOW[m]; c.shadowBlur = 20; box(x, 262, to - x, 76, 0, SHOW[m]); }); };
        stops.forEach(s => { beam(s.x); m &= s.mask; x = s.x; }); beam(796); D.lamp(170, 300, WHITE);
        stops.forEach(s => { box(s.x - 13, 200, 26, 200, 5, SHOW[s.mask]); if (S.on('labels')) text(`${name(s.mask)} filter`, s.x, 424, 18, PALE, 'center', 700); });
        box(796, 170, 16, 260, 4, '#8a97a3'); D.on(c => { c.beginPath(); c.ellipse(868, 300, 46, 62, 0, 0, 7); c.fillStyle = SHOW[m]; c.fill(); c.strokeStyle = '#8a97a3'; c.lineWidth = 2; c.stroke(); }); if (S.on('labels')) text(`${name(m)} spot`, 868, 390, 20, '#fff', 'center', 800);
      }
      text('Each filter only takes light away.', 500, 530, 22, PALE, 'center', 600); if (S.on('path')) text('× = absorbed by the filter', 500, 566, 19, '#fff', 'center', 700);
    },
    side() {
      const out = through(WHITE, ...ft.f), done = ft.goal >= M.FILTER_GOALS.length;
      let h = `<h2>Filters</h2><p>The lamp gives white light. Choose filters and watch what gets through to the screen.</p>
        <h3>First filter</h3>${colourChips('f0', ft.f[0], M.FILTERS, 'None')}<h3>Second filter</h3>${colourChips('f1', ft.f[1], M.FILTERS, 'None')}
        <p class="small"><b>Gets through:</b> ${out ? `${list(out)} light` : 'nothing'}. The spot looks <b>${name(out)}</b>.</p>`;
      if (!done) {
        h += `<h3>Challenge ${ft.goal + 1} of ${M.FILTER_GOALS.length}</h3><p>${M.FILTER_GOALS[ft.goal].ask}</p>${ft.msg ? fb(ft.ok ? 'good' : 'bad', ft.msg) : ''}`;
        return h + row(ft.ok ? btn('data-nextgoal="1"', ft.goal < M.FILTER_GOALS.length - 1 ? 'Next challenge' : 'One last question') : btn('data-check="1"', 'Check'));
      }
      h += `<h3>You put a second red filter behind the first one. What colour is the spot?</h3>${chips('last', ft.q, [['red', 'Still red'], ['black', 'Black'], ['white', 'White again']], { stack: true })}`;
      if (ft.q === 'red') h += fb('good', 'Yes. The green and blue are already gone, and the second filter lets red through too. A real one would make it a little darker, because no filter is perfect.') + S.finished('you know what filters do', 'A filter lets some colours through and <b>absorbs</b> the rest. It never adds a colour.') + row(btn('data-mode="objects"', 'Next: coloured lights'));
      else if (ft.q) h += fb('bad', ft.q === 'black' ? 'Red light reaches the second filter. Does a red filter absorb red light?' : 'The green and blue light were absorbed by the first filter. Can a second filter bring them back?');
      return h;
    },
    click(d) {
      [0, 1].forEach(i => { if (d['f' + i] !== undefined) { ft.f[i] = readMask(d['f' + i]); if (!ft.ok) ft.msg = null; } });
      if (d.check) { ft.ok = M.FILTER_GOALS[ft.goal].ok(ft.f); ft.msg = ft.ok ? M.FILTER_GOALS[ft.goal].done : M.filterHint(ft.goal, ft.f); }
      if (d.nextgoal) { ft.goal++; ft.ok = false; ft.msg = null; ft.f = [null, null]; }
      if (d.last) ft.q = d.last;
      if (d.again) ftReset();
    },
  };

  // ---- 3. Coloured lights on objects -----------------------------------------------------------------
  const FREE = new URLSearchParams(location.search).get('free') === '1';
  const ob = {};
  const obReset = free => Object.assign(ob, { light: WHITE, filter: null, sel: 'apple', goal: 0, msg: null, ok: false, free });
  obReset(FREE);
  const SPOTS = { apple: 125, banana: 280, leaf: 432, ball: 575, shirt: 722, boot: 872 };
  const objects = {
    draw() {
      const big = !S.on('path'), y = big ? 330 : 236, k = big ? 1.15 : 0.98, h = big ? 420 : 285;
      title(`${cap(name(ob.light))} light${ob.filter === null ? '' : `, seen through a ${name(ob.filter)} filter`}`);
      lit(30, 52, 940, h, () => { wall(30, 52, 940, h, y - 16); M.OBJECTS.forEach(o => put(o.id, SPOTS[o.id], y, k)); }, [PURE[ob.light], ...(ob.filter === null ? [] : [PURE[ob.filter]])]);
      M.OBJECTS.forEach(o => { const x = SPOTS[o.id], on = o.id === ob.sel; if (S.on('labels')) { box(x - 66, y + 26, 132, 52, 9, on ? '#2f6f8f' : 'rgba(6,14,22,.86)'); text(o.name, x, y + 40, 16, PALE, 'center', 600); text(`looks ${name(M.looks(o.id, ob))}`, x, y + 62, 16, '#fff', 'center', 800); } else if (on) text('▲', x, y + 46, 22, GOLD); });
      if (big) return;
      const o = M.obj(ob.sel); text(`Follow the light: the ${o.name}`, 500, 366, 21, GOLD, 'center', 800);
      trace({ y: 480, gap: 38, x0: 170, x1: 850, light: ob.light, stops: [stop(ob.filter === null ? 500 : 420, o.mask, 'object', o.name), ...(ob.filter === null ? [] : [stop(640, ob.filter, 'filter')])] });
    },
    side() {
      const done = ob.free || ob.goal >= M.OBJECT_GOALS.length, g = M.OBJECT_GOALS[ob.goal], glasses = done || g.glasses;
      let h = `<h2>Coloured lights</h2><h3>Lamp</h3>${colourChips('light', ob.light, M.LIGHTS)}`;
      if (glasses) h += `<h3>Filter glasses</h3>${colourChips('glass', ob.filter, M.FILTERS, 'None')}`;
      h += `<h3>Follow the light from…</h3>${chips('sel', ob.sel, M.OBJECTS.map(o => [o.id, cap(o.name)]))}<p class="small muted">You can also click an object in the picture.</p>`;
      if (!done) h += `<h3>Challenge ${ob.goal + 1} of ${M.OBJECT_GOALS.length}</h3><p>${g.ask}</p>${ob.msg ? fb(ob.ok ? 'good' : 'bad', ob.msg) : ''}${row(ob.ok ? btn('data-nextgoal="1"', ob.goal < M.OBJECT_GOALS.length - 1 ? 'Next challenge' : 'Finish') : btn('data-check="1"', 'Check'))}`;
      else if (ob.free) h += '<p>Try any lamp with any filter. Before you change something, say what you think each object will look like.</p>' + row(btn('data-again="1"', 'Do the challenges', true));
      else h += S.finished('you can control how things look', 'An object can only reflect colours that <b>land on it</b>. A filter then takes away some of what is left. The lamp and the filter glasses are still yours to play with.') + row(btn('data-mode="predict"', 'Next: predict and test'));
      return h;
    },
    click(d) {
      const touched = d.light !== undefined || d.glass !== undefined;
      if (d.light !== undefined) ob.light = +d.light;
      if (d.glass !== undefined) ob.filter = readMask(d.glass);
      if (touched && !ob.ok) ob.msg = null;
      if (d.sel) ob.sel = d.sel;
      if (d.check) { const g = M.OBJECT_GOALS[ob.goal]; ob.ok = g.ok(ob); ob.msg = ob.ok ? g.done : g.hint; }
      if (d.nextgoal) { ob.goal++; ob.ok = false; ob.msg = null; ob.light = WHITE; ob.filter = null; }
      if (d.again) obReset(false);
    },
    press(x, y) { if (y < 40 || y > (S.on('path') ? 330 : 440)) return; let best = null; M.OBJECTS.forEach(o => { const d = Math.abs(SPOTS[o.id] - x); if (d < 75 && (!best || d < best[0])) best = [d, o.id]; }); if (best) ob.sel = best[1]; },
  };

  // ---- 4. Predict and test ------------------------------------------------------------------------------
  const lightRound = (id, m, light) => (g, s) => {
    const o = M.obj(id); show(id, light, Math.min(1, s.p * 1.6));
    text(s.p === 0 ? 'white light' : `${name(light)} light`, 500, 385, 22, '#fff', 'center', 800);
    if (s.over) trace({ y: 500, x0: 170, x1: 850, light, stops: [stop(500, m, 'object', o.name)] });
  };
  const rounds = [
    { title: 'A red apple in blue light', intro: 'A red apple is sitting in white light. We will change the lamp to pure blue light.', ask: 'what colour will the apple look?', go: 'Change the lamp', secs: 4,
      options: [['purple', 'Purple'], ['red', 'Still red'], ['black', 'Black'], ['blue', 'Blue']], right: 'black', draw: lightRound('apple', R, B),
      saw: 'The apple turned black. The wall behind it turned blue.',
      why: [['none', 'The apple absorbs blue, and there is no red light for it to reflect'], ['mix', 'Red and blue mix to make black', 'Red light and blue light together make magenta. Is there any red light here?'], ['dark', 'The blue lamp isn’t bright enough', 'Look at the wall. It is bright blue, so there is plenty of light.']], whyRight: 'none',
      because: 'The apple isn’t a source of red light. It can only reflect red light that <b>arrives</b>. Here none does.' },
    { title: 'A white T-shirt in red light', intro: 'This time a white T-shirt is under the lamp. We will change it to pure red light.', ask: 'what colour will the T-shirt look?', go: 'Change the lamp', secs: 4,
      options: [['white', 'Still white'], ['red', 'Red'], ['black', 'Black'], ['pink', 'Pink']], right: 'red', draw: lightRound('shirt', WHITE, R),
      saw: 'The T-shirt looked red, just like the wall.',
      why: [['all', 'White reflects every colour, and only red arrived'], ['stain', 'The lamp dyed the shirt', 'Change the lamp back and it is white again. The shirt itself hasn’t changed.'], ['abs', 'White absorbs red light', 'If it absorbed the red, no light would reach your eye. What would that look like?']], whyRight: 'all',
      because: 'A white object looks the same colour as the light on it. That is why a white screen works for movies.' },
    { title: 'A banana in green light', intro: 'Remember that a banana reflects two colours: red and green. We will change the lamp to pure green light.', ask: 'what colour will the banana look?', go: 'Change the lamp', secs: 4,
      options: [['yellow', 'Still yellow'], ['green', 'Green'], ['black', 'Black'], ['red', 'Red']], right: 'green', draw: lightRound('banana', YELLOW, G),
      saw: 'The banana looked green.',
      why: [['half', 'It can reflect red and green, but only green arrived'], ['unripe', 'Green light makes it reflect green instead of yellow', 'The banana hasn’t changed. What two colours could it always reflect?'], ['mix', 'Yellow and green mix to make green', 'There is no yellow light here. Only green light leaves the lamp.']], whyRight: 'half',
      because: 'Yellow needs red <b>and</b> green light. Take away the red and only green is left to reach your eye.' },
    { title: 'Blue light meets a red filter', intro: 'A lamp gives out pure blue light. We will slide a red filter into the beam.', ask: 'what will you see on the screen?', go: 'Slide in the filter', secs: 4,
      options: [['red', 'A red spot'], ['purple', 'A purple spot'], ['none', 'Nothing. The screen goes dark'], ['blue', 'A blue spot']], right: 'none',
      draw(g, s) {
        if (s.over) trace({ y: 300, gap: 62, x0: 170, x1: 830, light: B, stops: [stop(500, R, 'filter')], end: 'screen' });
        else { trace({ y: 300, gap: 62, x0: 170, x1: 830, light: B, end: 'screen' }); D.on(c => { c.globalAlpha = 0.72; box(487, -170 + Math.min(1, s.p * 1.1) * 370, 26, 200, 5, SHOW[R]); }); }
      },
      saw: 'The screen went dark. No light came out of the filter.',
      why: [['stop', 'The filter absorbs blue light, and there was no red to let through'], ['cancel', 'Red and blue cancel each other out', 'The filter doesn’t give out any red light. What does it do to blue light?'], ['thick', 'The filter was too thick for light', 'Red light would get through it easily.']], whyRight: 'stop',
      because: 'Filters take light away. They can’t change blue light into red light.' },
    { title: 'Two T-shirts in the sun', intro: 'A black T-shirt and a white T-shirt lie in the sun for 20 minutes. They are the same size and made of the same cloth.', ask: 'which one will be hotter?', go: 'Wait 20 minutes', secs: 5,
      options: [['black', 'The black one'], ['white', 'The white one'], ['same', 'Both the same']], right: 'black',
      draw(g, s) {
        lit(80, 60, 840, 380, () => { wall(80, 60, 840, 380, 350); put('shirt', 300, 370, 1.5, '#1a1a1a'); put('shirt', 700, 370, 1.5); }, []);
        [[300, 0.85, 'black'], [700, 0.42, 'white']].forEach(([x, end, n]) => { const y = 510, w = 260, f = 0.15 + (end - 0.15) * s.p; box(x - w / 2, y, w, 26, 13, '#e9f1f6'); box(x - w / 2 + 5, y + 5, (w - 10) * f, 16, 8, '#e0322b'); text('cooler', x - w / 2, y + 46, 16, PALE, 'left'); text('hotter', x + w / 2, y + 46, 16, PALE, 'right'); text(n, x, 474, 20, '#fff', 'center', 800); });
      },
      saw: 'The black T-shirt got hotter.',
      why: [['abs', 'Black absorbs every colour, and the energy in the light heats the cloth'], ['attract', 'Black attracts more sunlight', 'The same amount of light lands on both. What happens to it next?'], ['make', 'Black makes its own heat', 'It wouldn’t heat up in the dark. Where does the energy come from?']], whyRight: 'abs',
      because: 'Absorbed light doesn’t vanish. Its energy becomes <b>heat</b>. White cloth reflects most of the light, so it takes in less energy.' },
  ];

  // ---- 5. Work it out ----------------------------------------------------------------------------------------
  const wk = {};
  const wkLoad = i => Object.assign(wk, { i, q: M.QUESTIONS[i](Math.random), step: 0, set: null, msg: null, slip: false, tries: 0, note: '' });
  const wkReset = () => { Object.assign(wk, { first: 0, done: false }); wkLoad(0); };
  wkReset();
  const lampText = q => (q.filter === null ? `The lamp gives out <b>${name(q.light)}</b> light.` : `The lamp gives out <b>white</b> light. There is a <b>${name(q.filter)} filter</b> in front of it.`);
  const wkStops = q => [...(q.filter === null ? [] : [stop(350, q.filter, 'filter')]), stop(590, q.mask, 'object', q.thing.split(' ').slice(1).join(' '))];
  const askSet = v => chips('band', null, [...M.PRIMARIES.map(p => [p, `${v !== null && v & p ? '☑' : '☐'} ${swatch(p)} ${cap(name(p))}`]), [0, `${v === 0 ? '☑' : '☐'} None`]]);
  // Pictures for the questions show how the object looks in white light, and its real look only once the student has worked it out.
  const SHAPES = { apple: 'apple', car: 'car', banana: 'banana', leaf: 'leaf', ball: 'ball', 'T-shirt': 'shirt', boot: 'boot' };
  function wkScene(q, solved) {
    const noun = q.thing.split(' ').slice(1).join(' '), id = SHAPES[noun], fill = (id === 'shirt' && q.mask !== WHITE) || id === 'car' ? ['', '#e01212', '#12b32c', '#f5dd10', '#1616e0', '#ee18d8', '#18dff0', '#ffffff'][q.mask] : undefined;
    [['in white light', 90, WHITE], [solved ? 'in this question' : 'in this question: ?', 530, solved ? through(q.light, q.filter) : null]].forEach(([t, x, m]) => {
      if (m === null) { box(x, 70, 380, 230, 14, '#1c2f42'); text('?', x + 190, 185, 90, GOLD, 'center', 800); } else lit(x, 70, 380, 230, () => { wall(x, 70, 380, 230, 250); put(id, x + 190, 270, id === 'car' ? 0.95 : 1.15, fill); }, [PURE[m]]);
      text(t, x + 190, 322, 19, PALE, 'center', 700);
    });
  }
  const work = {
    draw() {
      const q = wk.q, n = q.filter === null ? 0 : 1; title(cap(q.thing)); wkScene(q, wk.step > 2);
      const shown = wk.step === 0 ? 0 : wk.step === 1 ? n : n + 1;
      trace({ y: 470, gap: 40, x0: 170, x1: 850, light: q.light, stops: wkStops(q), shown, hideEnd: wk.step < 3 });
    },
    side() {
      if (wk.done) return `<h2>Work it out</h2>${S.finished('six colours explained', `You got ${wk.first} of ${M.QUESTIONS.length} with no wrong steps. Start again for new questions.`)}${row(btn('data-mode="secret"', 'Next: secret messages'))}`;
      const q = wk.q, reflects = q.mask === WHITE ? 'White things reflect all three colours.' : q.mask === BLACK ? 'Black things reflect nothing.' : `In white light it is ${name(q.mask)}${M.parts(q.mask).length === 2 ? `, so it reflects ${list(q.mask)}` : ''}.`;
      let h = `<p class="small muted">Question ${wk.i + 1} of ${M.QUESTIONS.length}</p><h2>What colour does the ${q.thing} look?</h2><p>${lampText(q)} ${reflects}</p>`;
      if (wk.step > 0) h += fb('good', `<b>1.</b> ${cap(list(q.arrive))} light reaches the ${q.thing}.`);
      if (wk.step > 1) h += fb('good', `<b>2.</b> It reflects ${q.reflect ? list(q.reflect) : 'nothing'}${q.arrive & ~q.mask ? ` and absorbs ${list(q.arrive & ~q.mask)}` : ''}.`);
      if (wk.step === 0) h += `<h3>Step 1. Which colours reach it?</h3><p class="small muted">Tick every colour that you need.</p>${askSet(wk.set)}`;
      if (wk.step === 1) h += `<h3>Step 2. Which of those does it reflect to your eye?</h3>${askSet(wk.set)}`;
      if (wk.step === 2) h += `<h3>Step 3. So what colour does it look?</h3>${colourChips('final', null, [R, G, B, YELLOW, CYAN, MAGENTA, WHITE, BLACK])}`;
      if (wk.msg) h += fb('bad', wk.msg);
      if (wk.step < 2) h += row(btn('data-check="1"', 'Check', false, wk.set === null), wk.tries > 1 ? btn('data-showstep="1"', 'Show me this step', true) : '');
      if (wk.step === 2 && wk.tries > 1) h += row(btn('data-showstep="1"', 'Show me this step', true));
      if (wk.step === 3) h += fb('good', `<b>3.</b> ${q.reflect ? `${cap(list(q.reflect))} light reaches your eye, so it looks <b>${name(q.reflect)}</b>.` : 'No light reaches your eye, so it looks <b>black</b>.'}`) + row(btn('data-nextq="1"', wk.i < M.QUESTIONS.length - 1 ? 'Next question' : 'Finish'));
      return h;
    },
    click(d) {
      const q = wk.q, next = () => { wk.step++; wk.set = null; wk.msg = null; wk.tries = 0; }, wrong = t => { wk.msg = t; wk.tries++; wk.slip = true; };
      if (d.band !== undefined) { const b = +d.band; wk.set = b === 0 ? 0 : (wk.set || 0) ^ b; if (b && wk.set === 0) wk.set = null; wk.msg = null; }
      if (d.check && wk.set !== null) {
        const want = wk.step === 0 ? q.arrive : q.reflect, extra = wk.set & ~want, missing = want & ~wk.set;
        if (!extra && !missing) next();
        else if (wk.step === 0) wrong(q.filter !== null ? (!wk.set ? `Some light gets past the ${name(q.filter)} filter. Which colours are in it?` : extra ? `Does a ${name(q.filter)} filter let ${list(extra)} light through?` : `The filter also lets ${list(missing)} through.`) : extra ? `Look at the lamp. Does it give out any ${list(extra)} light?` : wk.set ? `The lamp gives out ${list(missing)} light too.` : 'The lamp is on, so some light does arrive. Which colours are in it?');
        else wrong(extra & ~q.arrive ? `There is no ${list(extra & ~q.arrive)} light here. It can only reflect light that arrives.` : extra ? `It absorbs ${list(extra)} light.` : `${cap(list(missing))} light arrives, and this object can reflect it.`);
      }
      if (d.final !== undefined && wk.step === 2) { if (+d.final === q.reflect) next(); else wrong(q.reflect === 0 ? 'No light comes from it at all. What do we see when no light reaches the eye?' : M.parts(q.reflect).length > 1 ? `${cap(list(q.reflect))} light reach your eye together. Think back to mixing the torches.` : `Only ${list(q.reflect)} light reaches your eye.`); }
      if (d.showstep) { wk.slip = true; next(); }
      if (d.nextq) { if (!wk.slip) wk.first++; if (wk.i < M.QUESTIONS.length - 1) wkLoad(wk.i + 1); else wk.done = true; }
      if (d.again) wkReset();
    },
  };
  const ex = { light: WHITE, filter: G, mask: YELLOW, thing: 'yellow banana' };
  const exFig = shown => () => { wkScene(ex, shown > 2); trace({ y: 470, gap: 40, x0: 170, x1: 850, light: WHITE, stops: wkStops(ex), shown: Math.min(2, shown), hideEnd: shown < 3 }); };
  const help = [
    { t: 'The question', p: '<p>A yellow banana reflects red and green. The lamp gives out white light, with a <b>green filter</b> in front of it.</p><p><b>What colour does the banana look?</b></p>', fig: exFig(0) },
    { t: 'Step 1: what reaches it?', p: '<p>White light is red, green and blue. The green filter absorbs the red and the blue.</p><p>Only <b>green</b> light reaches the banana.</p>', fig: exFig(1), ask: ['Which light would reach it through a red filter?', ['Red', 'Red and green', 'None'], 0, 'A red filter lets only red through.'] },
    { t: 'Step 2: what does it reflect?', p: '<p>The banana can reflect red and green. No red light arrived.</p><p>So it reflects only <b>green</b>.</p>', fig: exFig(2) },
    { t: 'Step 3: what do you see?', p: '<p>Only green light reaches your eye, so the banana looks <b>green</b>.</p><p><b>Check:</b> the colour you see can only contain colours that got past every step.</p>', fig: exFig(3) },
  ];

  // ---- 6. Secret messages ----------------------------------------------------------------------------------------
  const sm = {};
  const INKS = [R, G, B, YELLOW, CYAN, MAGENTA];
  const smReset = () => { const w = S.shuffle(M.WORDS); Object.assign(sm, { stage: 0, words: w, filter: null, pick: null, msg: null, ok: false, read: [], ink: G, scr: R, own: 'HELLO', seed: 1 + Math.floor(Math.random() * 9999), tested: false }); };
  smReset();
  const smPage = () => {
    if (sm.stage === 0) return { words: [{ t: sm.words[0], ink: CYAN, colour: '#8cffff', size: 78, dx: (sm.seed % 5 - 2) * 70, dy: (sm.seed % 3 - 1) * 60 }], scribble: R, dense: true };
    if (sm.stage === 1) return { words: [{ t: sm.words[1], ink: R }, { t: sm.words[2], ink: G }], scribble: null };
    return { words: [{ t: sm.stage === 2 ? sm.words[3] : sm.own || ' ', ink: sm.ink }], scribble: sm.scr };
  };
  const optionsFor = (right, i) => { if (sm.opts && sm.opts.i === i) return sm.opts.list; sm.opts = { i, list: S.shuffle([right, ...sm.words.slice(4 + i * 2, 6 + i * 2)]) }; return sm.opts.list; };
  const inkSays = (m, f, what) => ({ hidden: `The ${what} disappears. It sends the same light to your eye as the paper.`, black: `The ${what} looks black.`, faint: `The ${what} shows, but not as black.` }[M.ink(m, f)]);
  const inkResult = () => (sm.filter === null ? '' : `${inkSays(sm.ink, sm.filter, 'message')} ${inkSays(sm.scr, sm.filter, 'scribble')}`);
  const secret = {
    draw() {
      title(['Find the hidden word', 'Two words on one page', 'Hide a word yourself', 'Your own message'][Math.min(3, sm.stage)]);
      D.paper(Object.assign({ x: 80, y: 80, w: 840, h: 400, seed: sm.seed + sm.stage * 31, filter: sm.filter }, smPage()));
      text(sm.filter === null ? 'no filter' : `through a ${name(sm.filter)} filter`, 500, 520, 24, sm.filter === null ? PALE : SHOW[sm.filter], 'center', 800);
      if (S.on('path') && sm.filter !== null) text(`The white paper now looks ${name(sm.filter)}, so ${name(sm.filter)} ink disappears.`, 500, 566, 19, PALE);
    },
    side() {
      const f = `<h3>Look through a filter</h3>${colourChips('flt', sm.filter, M.PRIMARIES, 'None')}`;
      if (sm.stage === 0) {
        let h = `<p class="small muted">Puzzle 1 of 3</p><h2>Find the hidden word</h2><p>A word is printed in pale cyan ink on white paper. Someone has scribbled over it in red. Find the filter that hides the scribble.</p>${f}<h3>What is the word?</h3>${chips('guess', sm.pick, optionsFor(sm.words[0], 0).map(w => [w, w]), { off: sm.ok })}`;
        if (sm.msg) h += fb(sm.ok ? 'good' : 'bad', sm.msg);
        return h + (sm.ok ? row(btn('data-nextp="1"', 'Next puzzle')) : '');
      }
      if (sm.stage === 1) {
        let h = `<p class="small muted">Puzzle 2 of 3</p><h2>Two words on one page</h2><p>One word is in red ink and one is in green ink, on top of each other. Use filters to read the <b>green</b> word.</p>${f}<h3>What is the green word?</h3>${chips('guess', sm.pick, optionsFor(sm.words[2], 1).concat(sm.words[1]).sort().map(w => [w, w]), { off: sm.ok })}`;
        if (sm.msg) h += fb(sm.ok ? 'good' : 'bad', sm.msg);
        return h + (sm.ok ? row(btn('data-nextp="1"', 'Next puzzle')) : '');
      }
      if (sm.stage === 2) {
        let h = `<p class="small muted">Puzzle 3 of 3</p><h2>Hide a word yourself</h2><p>Your partner has a <b>blue</b> filter. Choose inks so that the scribble disappears through it, but the message can still be read.</p><h3>Message ink</h3>${colourChips('ink', sm.ink, INKS)}<h3>Scribble ink</h3>${colourChips('scr', sm.scr, INKS)}`;
        if (sm.msg) h += fb(sm.ok ? 'good' : 'bad', sm.msg);
        return h + row(sm.ok ? btn('data-nextp="1"', 'Make your own') : btn('data-testp="1"', 'Try the blue filter'));
      }
      return `<h2>Your own message</h2><p>Type a word, choose your inks, then ask a partner which filter reads it.</p><label class="field">Message <input class="word" id="ownWord" maxlength="9" value="${sm.own.replace(/[^A-Z0-9 ]/g, '')}"></label><h3>Message ink</h3>${colourChips('ink', sm.ink, INKS)}<h3>Scribble ink</h3>${colourChips('scr', sm.scr, INKS)}${f}${sm.filter === null ? '' : fb('info', inkResult())}
        ${S.finished('you can hide and read messages', 'Ink disappears when it reflects the same light as the paper around it. It looks black when it reflects none of the light that gets through.')}
        <p class="small"><b>Try it for real:</b> write with a light blue pencil and scribble over it in red or orange. Look through clear red plastic, such as red cellophane.</p>${row(btn('data-mode="real"', 'Next: real life'))}`;
    },
    input(el) { if (el.id === 'ownWord') { el.value = el.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ''); sm.own = el.value; } },
    click(d) {
      if (d.flt !== undefined) sm.filter = readMask(d.flt);
      if (d.guess && !sm.ok) {
        sm.pick = d.guess; const right = sm.stage === 0 ? sm.words[0] : sm.words[2], known = d.guess === right; sm.ok = known && sm.filter === R;
        if (known && !sm.ok) sm.msg = `That is the word. Now find the filter that hides the ${sm.stage === 0 ? 'scribble' : 'red word'}, then choose the word again.`;
        else if (sm.stage === 0) sm.msg = sm.ok ? 'Yes. Through the red filter, the white paper looks red, and so does the red scribble. They match, so the scribble disappears. Cyan ink absorbs red light, so the word looks dark.' : 'Not that word. You want the scribble to disappear. Which filter makes white paper look the same as red ink?';
        else sm.msg = sm.ok ? 'Yes. The red filter hides the red word and turns the green word black. A green filter does the opposite.' : d.guess === sm.words[1] ? 'That is the red word. A green filter hides green ink and turns red ink black. Which filter does the opposite?' : 'Not that word. You want the red word to disappear. Which filter does that?';
      }
      if (d.ink !== undefined) sm.ink = +d.ink; if (d.scr !== undefined) sm.scr = +d.scr;
      if (sm.stage === 2 && (d.ink !== undefined || d.scr !== undefined)) { sm.ok = false; sm.msg = null; sm.filter = null; }
      if (d.testp) { sm.filter = B; sm.ok = M.readable(sm.ink, sm.scr, B); sm.msg = sm.ok ? `It works. ${inkResult()}` : `Your partner can’t read it. ${inkResult()} ${M.ink(sm.scr, B) !== 'hidden' ? 'The scribble must reflect blue light, like the paper does.' : 'The message ink must not reflect blue light.'}`; }
      if (d.nextp) { sm.stage++; sm.filter = null; sm.pick = null; sm.msg = null; sm.ok = false; }
      if (d.again) smReset();
    },
  };

  // ---- 7. Real life ----------------------------------------------------------------------------------------------------
  const before = (id, fill, light, s, labels) => {
    [[60, WHITE, labels[0]], [520, s.ok ? light : null, labels[1]]].forEach(([x, m, t]) => { if (m === null) { box(x, 90, 420, 320, 14, '#1c2f42'); text('?', x + 210, 250, 100, GOLD, 'center', 800); } else lit(x, 90, 420, 320, () => { wall(x, 90, 420, 320, 340); put(id, x + 210, 366, 1.3, fill); }, [PURE[m]]); text(t, x + 210, 440, 22, PALE, 'center', 700); });
  };
  const real = [
    { title: 'The school musical', story: 'In one scene, a red dress must suddenly look black. Nobody has time to change clothes.', ask: 'What should the lighting crew do?',
      options: [['Switch from white light to red light', 'The dress reflects red, so it would look bright red.'], ['Switch from white light to green light', 'The dress absorbs green, and there is no red light for it to reflect. It looks black.', true, G], ['Make the white light brighter', 'White light has red in it. The dress would only look a brighter red.']],
      draw(g, s) { before('dress', null, G, s, ['white light', s.ok ? 'green light' : 'your choice']); } },
    { title: 'The witness', story: 'A witness saw a <b>black</b> car drive away at night. The old street lights there gave out only yellow light. Police find the car, and in daylight it is blue.', ask: 'Could it be the same car?',
      options: [['No, the witness must be wrong', 'What light was there for a blue car to reflect?'], ['Yes, a blue car looks black in yellow light', 'Yellow light has no blue in it. Blue paint absorbs it, so almost no light comes back.', true], ['Yes, because everything looks black at night', 'The street lights were on. A white car would have looked yellow.']],
      draw(g, s) { before('car', '#1414e6', YELLOW, s, ['daylight', 'yellow street light']); } },
    { title: 'Hiding in the deep sea', story: 'Sea water absorbs red light first. Deep down, the only sunlight left is blue.', ask: 'Which fish is hardest to see down there?',
      options: [['A red fish', 'There is no red light to reflect, so it looks black against dark water. Many deep-sea animals really are red.', true], ['A blue fish', 'It would reflect the blue light and stand out.'], ['A white fish', 'White reflects blue light too, so it would be easy to see.']],
      draw(g, s) { const p = s.ok ? Math.min(1, s.t / 2) : 0; const deep = (a, z) => Math.round(a + (z - a) * p); lit(60, 60, 880, 480, () => { D.on(c => { c.fillStyle = `rgb(${deep(92, 24)},${deep(130, 26)},${deep(170, 46)})`; c.fillRect(60, 60, 880, 480); }); put('fish', 250, 370, 1.15, '#f01818'); put('fish', 520, 370, 1.15, '#1c1cff'); put('fish', 790, 370, 1.15, '#ffffff'); }, [mixRgb(B, p)]); [['red', 250], ['blue', 520], ['white', 790]].forEach(([n, x]) => { if (S.on('labels')) text(`${n} fish`, x, 440, 20, '#fff', 'center', 700); }); text(s.ok ? 'deep down: only blue light' : 'near the surface: white light', 500, 575, 22, PALE, 'center', 700); } },
    { title: 'Yellow ski goggles', story: 'Some ski goggles have yellow lenses. They absorb blue light. You look at a blue sign on white snow.', ask: 'What do you see?',
      options: [['A green sign on white snow', 'A lens can’t turn blue light green. It lets some light through and absorbs the rest.'], ['A black sign on yellow snow', 'The sign sends you only blue light, and the lenses absorb it. The snow sends you red, green and blue, and the red and green get through.', true], ['A blue sign on yellow snow', 'You are right about the snow. Can the blue light from the sign get through?']],
      draw(g, s) { const p = s.ok ? Math.min(1, s.t / 1.5) : 0; lit(100, 70, 800, 440, () => { D.on(c => { c.fillStyle = '#e4ecf4'; c.fillRect(100, 70, 800, 440); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(100, 400); c.quadraticCurveTo(400, 270, 900, 390); c.lineTo(900, 510); c.lineTo(100, 510); c.fill(); c.fillStyle = '#555'; c.fillRect(490, 260, 20, 170); c.fillStyle = '#1818ee'; c.beginPath(); c.roundRect(370, 140, 260, 130, 14); c.fill(); }); }, [mixRgb(YELLOW, p)]); text(s.ok ? 'through the goggles' : 'without goggles', 500, 550, 22, PALE, 'center', 700); } },
    { title: 'Zoom in on your phone', story: 'A phone screen is made of tiny red, green and blue lights. There are no yellow ones. A photo of a banana is on the screen.', ask: 'Which tiny lights are on in the yellow part?',
      options: [['Red and green', 'Both reach your eye together, and you see yellow. The lights are too small and close for you to see one at a time.', true], ['Red and blue', 'Red and blue light together make magenta.'], ['Only the green ones', 'Then it would look green. Yellow needs one more colour.']],
      draw(g, s) { D.on(c => { box(110, 90, 250, 430, 28, '#05080c'); box(124, 112, 222, 386, 14, '#fff'); c.beginPath(); c.roundRect(124, 112, 222, 386, 14); c.clip(); put('banana', 232, 350, 1.15); }); line([[262, 300], [470, 100]], PALE, 2); line([[262, 312], [470, 520]], PALE, 2); box(470, 100, 430, 420, 16, '#05080c'); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) M.PRIMARIES.forEach((p, i) => { const on = s.ok && p !== B; box(484 + q * 103 + i * 32, 114 + r * 100, 26, 88, 7, on ? SHOW[p] : '#1c2834'); }); text('zoomed in on the yellow part', 685, 552, 20, PALE, 'center', 700); } },
    { title: 'The indoor farm', story: 'An indoor farm grows lettuce under lamps that give out only red and blue light. The farmer says the green leaves look almost black.', ask: 'What does that tell you?',
      options: [['The plants are dying', 'Take them out into daylight and they are green. Think about what light they are getting.'], ['The leaves absorb the red and blue light', 'They use that light for photosynthesis. There is no green light to reflect, so very little comes back to your eye.', true], ['The leaves are reflecting all of the light', 'Then they would look magenta, like a white wall would.']],
      draw(g, s) { lit(60, 70, 880, 400, () => { wall(60, 70, 880, 400, 390); [180, 340, 500, 660, 820].forEach(x => put('leaf', x, 420, 1.35)); }, [mixRgb(MAGENTA, s.ok ? Math.min(1, s.t / 1.5) : 0)]); [260, 500, 740].forEach(x => { box(x - 70, 60, 140, 16, 6, s.ok ? SHOW[MAGENTA] : '#fff'); }); text(s.ok ? 'red and blue lamps' : 'white light', 500, 510, 22, PALE, 'center', 700); } },
  ];

  // ---- Page --------------------------------------------------------------------------------------------------------
  const { tab, withHelp } = window.Lesson, P = window.Poe;
  S.start({ modes: {
    start: tab(intro, ['Mix some lights', 'data-mode="mix"']),
    mix, filters, objects,
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested five ideas about colour', 'Objects and filters only take light away. What you see is whatever is left when it reaches your eye.'], next: ['Next: work it out', 'work'] }),
    work: withHelp(work, help),
    secret,
    real: P.cases({ title: 'Real life', word: 'Case', list: real, done: ['six real cases explained', 'Ask the same three questions every time. What arrives? What is absorbed? What reaches your eye?'] }),
  } });
})();
