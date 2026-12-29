// Flame Tests and Emission walkthroughs, written for a student who has never met the ideas.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  const atom = (g, t, mode) => {
    g.dot(500, 320, 30, '#d6483f'); g.text('nucleus', 500, 385, 16);
    [90, 180].forEach(r => { const pts = []; for (let a = 0; a <= 6.3; a += 0.1) pts.push([500 + r * Math.cos(a), 320 + r * Math.sin(a)]); g.line(pts, '#6f8aa8', 2); });
    const u = t % 6, r = mode === 'up' ? (u > 2 ? 180 : 90) : mode === 'down' ? (u > 3 ? 90 : 180) : (u < 2 ? 90 : u < 4 ? 180 : 90);
    g.dot(500 + r, 320, 13, '#6fc3ff');
    if (r === 180) g.text('excited: higher level', 500, 110, 22, '#ffd166');
    else if (u > 3) g.text('falls back and gives out light', 500, 110, 22, '#8fe38f');
    else g.text('ground state', 500, 110, 22, '#cfe3ef');
    if (r === 90 && u > 4) g.line([[600, 300], [630, 280], [660, 300], [690, 280], [720, 300], [750, 280]], '#ffd166', 4);
  };
  const strip = (g, y, lines, label) => { g.box(150, y, 700, 90, 8, '#000'); lines.forEach(([x, c]) => g.box(150 + x, y, 5, 90, 0, c)); g.text(label, 500, y - 22, 19); };

  const intro = [
    { t: 'Coloured flames', p: '<p>Put a little of a metal salt into a flame and the flame changes colour. Sodium gives yellow, copper blue-green. It is why fireworks are coloured, and a quick way to identify a metal.</p>',
      fig(g) { [[300, '#ffc41e', 'sodium'], [500, '#28cda5', 'copper'], [700, '#ff2d1e', 'strontium']].forEach(([x, c, n]) => { g.dot(x, 300, 50, c); g.text(n, x, 390, 19); }); } },
    { t: 'Electrons live on levels', p: '<p>Electrons in an atom can only have certain energies, like rungs on a ladder. Heat from the flame pushes an electron <b>up</b> a level. It does not stay there.</p>',
      fig(g, t) { atom(g, t, 'cycle'); } },
    { t: 'Falling back makes light', p: '<p>When the electron drops back, it releases the energy difference as a packet of light (a <b>photon</b>). A <b>big drop</b> gives blue or violet light; a <b>small drop</b> gives red.</p><p>Every element has its own set of levels, so its own set of colours.</p>',
      fig(g, t) { atom(g, t, 'cycle'); },
      ask: ['Where does the flame colour come from?', ['Electrons jumping up', 'Electrons falling back down', 'The nucleus splitting'], 1, 'Light is given out on the way down.'] },
    { t: 'Splitting the colour into lines', p: '<p>Your eye sees one mixed colour. A <b>spectroscope</b> spreads it into separate thin lines, a barcode for each element.</p>',
      fig(g) { strip(g, 180, [[390, '#ffc41e'], [396, '#ffc41e']], 'sodium'); strip(g, 360, [[150, '#2fbfff'], [330, '#7dff5a'], [640, '#ff2d1e']], 'a different element: different lines'); } },
  ];
  const flame = [
    { t: 'How to do a flame test', p: '<ol><li>Clean the wire.</li><li>Dip it in the sample.</li><li>Hold it in the flame and record the colour.</li></ol><p>Practise with <b>Known salts</b> first and write down each colour, then try the unknowns.</p>',
      fig(g) { F().flow(g, ['Clean|wire', 'Dip in|sample', 'Into the|flame', 'Record the|colour'], undefined, 250); } },
    { t: 'When sodium gets in the way', p: '<p>Sodium’s yellow is so bright that it hides other colours, even from a tiny trace. <b>Cobalt blue glass</b> blocks yellow, letting you see what is underneath, such as potassium’s lilac.</p>',
      fig(g) { g.dot(300, 300, 60, '#ffc41e'); g.text('by eye: just yellow', 300, 400, 19); g.dot(700, 300, 60, '#c846be'); g.text('through blue glass: potassium too', 700, 400, 19); } },
  ];
  const jumps = [
    { t: 'What to do here', p: '<p>This is hydrogen, the simplest atom. Levels are numbered n = 1, 2, 3… Choose where the electron starts and finishes, then <b>Let it fall</b> and see what light comes out.</p><p>Try to find all four lines you can see. What do they have in common?</p>', fig(g, t) { atom(g, t, 'down'); } },
  ];
  const lines = [
    { t: 'Worked example', p: '<p>The sample shows the lines below. Compare one element at a time. An element is there only if <b>every one</b> of its lines appears in the sample.</p>',
      fig(g) { strip(g, 140, [[150, '#4a6cff'], [390, '#ffc41e'], [396, '#ffc41e'], [440, '#ff8a1e'], [590, '#ff2d1e']], 'sample'); } },
    { t: 'Tick them off', p: '<p><b>Sodium</b>: its two close yellow lines are there. ✓<br><b>Lithium</b>: its three lines (blue, orange, red) are all there. ✓<br>Nothing is left unexplained, so the sample holds <b>sodium and lithium</b>.</p>',
      fig(g) { strip(g, 110, [[150, '#4a6cff'], [390, '#ffc41e'], [396, '#ffc41e'], [440, '#ff8a1e'], [590, '#ff2d1e']], 'sample'); strip(g, 270, [[390, '#ffc41e'], [396, '#ffc41e']], 'sodium'); strip(g, 430, [[150, '#4a6cff'], [440, '#ff8a1e'], [590, '#ff2d1e']], 'lithium'); },
      ask: ['A sample has only one of potassium’s two main lines. Is potassium present?', ['Yes', 'No, both must be there'], 1, 'Every main line of an element must appear.'] },
  ];
  // iron, one sublevel at a time
  const ladder = upto => g => {
    g.text('iron: 26 electrons', 500, 80, 26, '#ffd166', 'center', 800);
    [['1s', 1, 2], ['2s', 1, 2], ['2p', 3, 6], ['3s', 1, 2], ['3p', 3, 6], ['4s', 1, 2], ['3d', 5, 6]].forEach(([n, k, c], i) => {
      const y = 560 - i * 70; g.text(n, 250, y + 25, 22, '#eef6fb', 'center', 800);
      for (let j = 0; j < k; j++) { const v = i < upto ? (c > j ? 1 : 0) + (c > j + k ? 1 : 0) : 0; g.box(300 + j * 62, y, 54, 50, 8, v ? '#2f6f8f' : '#22344a'); if (v) g.text(v === 2 ? '↑↓' : '↑', 327 + j * 62, y + 26, 28, '#fff', 'center', 800); }
    });
  };
  const orbitals = [
    { t: 'Sublevels and orbitals', p: '<p>Each energy level is split into <b>sublevels</b> (s, p, d). Each sublevel has <b>orbitals</b>: s has 1, p has 3, d has 5. One orbital holds <b>2 electrons</b> at most.</p>', fig: ladder(0) },
    { t: 'Lowest energy first', p: '<p>Fill in this order: <b>1s 2s 2p 3s 3p 4s 3d 4p</b>. Iron’s first 18 electrons fill up to 3p.</p><p>Note that 4s comes <b>before</b> 3d.</p>', fig: ladder(5) },
    { t: 'Then 4s, then 3d', p: '<p>Two go into 4s, leaving 6 for 3d. In 3d, put <b>one in each orbital first</b>, then pair (Hund’s rule). Like people taking seats on a bus.</p>', fig: ladder(7) },
    { t: 'Write it down', p: '<p>Iron: <b>1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁶</b>. The small numbers add to 26.</p><p>For an ion such as Fe²⁺, the <b>4s</b> electrons leave first.</p>', fig: ladder(7) },
  ];
  root.FlameLessons = { intro, flame, jumps, lines, orbitals };
})(window);
