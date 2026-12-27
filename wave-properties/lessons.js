// Walkthrough and worked example for the Wave Properties Lab.
(function (root) {
  'use strict';
  const M = () => root.WPModel, P = () => root.WPDraw.plot, D = () => root.WaveDraw;
  const W = { A: 4, L: 4, T: 2 };
  const RED = '#ff5d73';
  function rope(g, t, y0, lit) {
    const d = D(), fn = x => M().y({ A: 0.5, L: 4, T: 2 }, x, t);
    d.rope(y0, fn); d.bead(d.X(3), y0 - fn(3) * d.PX);
    if (lit) g.text('wave moves →', 880, y0 - 80, 18, '#ffd166', 'right', 700);
  }
  const photo = (t, o) => P()(Object.assign({ x: 60, y: 90, w: 880, h: 230, xmax: 10, xstep: 1, ymax: 8, ystep: 4, title: 'displacement–distance (a photo)', xlabel: 'distance along the rope, x (m)', ylabel: 'y (cm)', curves: [[x => M().y(W, x, t), '#7fd6ff']] }, o));
  const video = (t, o) => P()(Object.assign({ x: 60, y: 350, w: 880, h: 230, xmax: 8, xstep: 1, ymax: 8, ystep: 4, title: 'displacement–time (a video of one bead)', xlabel: 'time, t (s)', ylabel: 'y (cm)', curves: [[s => M().y(W, 3, s), RED]] }, o));
  const intro = [
    { t: 'One wave, two questions', p: '<p>A wave moves along a rope. Each bit of rope only moves up and down, around its rest position.</p><p>We can ask two different things: <b>what does the whole rope look like right now?</b> and <b>what does this one bead do as time passes?</b> Each question has its own graph.</p>',
      fig(g, c) { rope(g, c * 0.6, 320, true); } },
    { t: 'The photo: displacement–distance', p: '<p>Freeze time, like taking a photo. The graph shows every particle at <b>one instant</b>.</p><p>The distance from one crest to the next is the <b>wavelength</b>, λ (here 4 m). The height from the middle line to a crest is the <b>amplitude</b> (here 4 cm).</p>',
      fig(g) { const a = photo(0, { y: 200, points: [[3, x => M().y(W, x, 0), RED]] }); D().span(a.X(3), a.X(7), a.Y(5.5), 'λ = 4 m'); },
      ask: ['Can you read the period from this graph?', ['Yes, crest to crest', 'No, there is no time axis', 'Yes, it is the amplitude'], 1, 'A photo has no time in it.'] },
    { t: 'The video: displacement–time', p: '<p>Now watch just the <b>red bead</b> and record its height as the seconds go by.</p><p>The time from one crest to the next is the <b>period</b>, T (here 2 s). The <b>frequency</b> is how many happen each second: f = 1/T = 0.5 Hz.</p>',
      fig(g) { const a = video(0, { y: 200 }); const c = []; for (let s = 0.02; s < 8; s += 0.01) if (M().y(W, 3, s) > M().y(W, 3, s - 0.01) && M().y(W, 3, s) >= M().y(W, 3, s + 0.01)) c.push(s); D().span(a.X(c[0]), a.X(c[1]), a.Y(5.5), 'T = 2 s'); },
      ask: ['On this graph, the gap between crests is…', ['the wavelength', 'the period', 'the speed'], 1, 'The axis along the bottom is time, so the gap is a time.'] },
    { t: 'Put them together', p: '<p>In one period, the wave moves forward exactly one wavelength. So</p><p style="text-align:center"><b>v = λ / T = f λ</b></p><p>Here v = 4 m ÷ 2 s = <b>2 m/s</b>. You needed <b>both</b> graphs to find it.</p>',
      fig(g, c) { photo(c % 8, { points: [[3, x => M().y(W, x, c % 8), RED]] }); video(0, { points: [[c % 8, s => M().y(W, 3, s), RED]] }); } },
    { t: 'Longitudinal waves use the same graphs', p: '<p>In a slinky pushed back and forth, each coil moves <b>along</b> the wave. We plot that movement: <b>positive means pushed forward</b> (right), negative means pushed back.</p><p>Where coils crowd together is a <b>compression</b>. On the graph it is where the line <b>crosses zero going down</b>, not at a peak.</p>',
      fig(g) { const d = D(), w = { A: 0.3, L: 4, T: 2 }, fn = x => M().y(w, x, 0); d.slinky(150, fn); const a = P()({ x: 34, y: 260, w: 932, h: 260, left: d.X(0), right: d.X(10), xmax: 10, xstep: 1, ymax: 40, ystep: 20, title: 'displacement–distance', xlabel: 'rest position, x (m)', ylabel: 'displacement (cm)', curves: [[x => fn(x) * 100, '#ffb454']] });
        M().crossings(w, 0, 10, true).forEach(x => { g.line([[a.X(x), 100], [a.X(x), 480]], 'rgba(255,209,102,.8)', 2, [6, 6]); g.text('C', a.X(x), 82, 24, '#ffd166', 'center', 800); });
        M().crossings(w, 0, 10, false).forEach(x => g.text('R', a.X(x), 82, 24, '#cfe3ef', 'center', 800)); },
      ask: ['At a peak of this graph, the coil is…', ['in the middle of a compression', 'as far forward as it ever gets', 'not moving along the slinky at all'], 1, 'The graph shows how far each coil has moved, not how crowded it is.'] },
  ];
  const example = [
    { t: 'Step 1: check the bottom axis', p: '<p>Two graphs of one wave. Find the speed.</p><p>First read the horizontal axis of each. <b>Metres</b> gives wavelength. <b>Seconds</b> gives period.</p>',
      fig() { photo(0); video(0); } },
    { t: 'Step 2: read each one', p: '<p>Top graph: crest to crest is <b>λ = 4 m</b>.</p><p>Bottom graph: crest to crest is <b>T = 2 s</b>.</p>',
      fig() { const a = photo(0); D().span(a.X(3), a.X(7), a.Y(5.5), 'λ = 4 m'); const b = video(0); D().span(b.X(2), b.X(4), b.Y(5.5), 'T = 2 s'); } },
    { t: 'Step 3: calculate', p: '<p>f = 1 / T = 1 / 2 = <b>0.5 Hz</b>.</p><p>v = f λ = 0.5 × 4 = <b>2 m/s</b>.</p>',
      fig(g) { g.text('v = f λ = 0.5 × 4 = 2 m/s', 500, 320, 40, '#ffd166', 'center', 800); } },
  ];
  root.WPLessons = { intro, example };
})(window);
