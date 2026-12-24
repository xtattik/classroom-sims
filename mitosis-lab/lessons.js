// Words and pictures for the walkthrough, the "What if?" tests and the "Why divide?" cases.
(function (root) {
  'use strict';
  const M = root.MitosisModel, D = root.MitosisDraw;
  const say = (g, t, y, size) => g.text(t, 500, y, size || 24, '#ffd166', 'center', 700);
  const clamp = t => Math.min(1, Math.max(0, t));
  // Runs through a list of [u, seconds to reach it, words] and then holds before starting again.
  function loop(t, stops) {
    const total = stops.reduce((s, q) => s + q[1] + 1.4, 0); let v = t % total, from = stops[0][0];
    for (const [u, secs, words] of stops) { if (v < secs) return [M.lerp(from, u, v / secs), words]; v -= secs; if (v < 1.4) return [u, words]; v -= 1.4; from = u; }
    return [from, stops[stops.length - 1][2]];
  }
  const double = (g, t, max) => { const n = Math.min(max, Math.floor(t / 1.5)); D.cluster(500, 320, Math.pow(2, n), [80, 66, 52, 42, 34, 26, 19][n]); return Math.pow(2, n); };

  // A big cell where food only gets in through the outside, next to the same volume in small cells.
  function giant(g, t) {
    const c = g.ctx, grad = c.createRadialGradient(270, 320, 80, 270, 320, 190); grad.addColorStop(0, '#26313d'); grad.addColorStop(0.45, '#26313d'); grad.addColorStop(1, '#1f7a6d');
    c.beginPath(); c.arc(270, 320, 190, 0, 7); c.fillStyle = grad; c.fill(); c.strokeStyle = '#7fe3d2'; c.lineWidth = 6; c.stroke(); g.dot(270, 320, 34, '#a9b4ff');
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 225 - 85 * ((t * 0.16 + i * 0.37) % 1); g.dot(270 + r * Math.cos(a), 320 + r * Math.sin(a), 5, '#ffd166'); }
    [[640, 230], [745, 230], [850, 230], [640, 335], [745, 335], [850, 335], [692, 440], [798, 440]].forEach(([x, y], k) => { D.blob(x, y, 48, { fill: '#1f7a6d' }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + k, r = 56 - 34 * ((t * 0.16 + i * 0.2 + k * 0.13) % 1); g.dot(x + r * Math.cos(a), y + r * Math.sin(a), 4, '#ffd166'); } });
    g.text('one giant cell', 270, 545, 22, '#fff', 'center', 700); g.text('many small cells', 745, 545, 22, '#fff', 'center', 700);
    g.dot(330, 592, 6, '#ffd166'); g.text('food going in', 346, 592, 18, '#cfe3ef', 'left');
  }
  const four = [[1, 1.48, 'Prepare'], [2, 2.7, 'Middle'], [3, 3.7, 'Apart'], [4, 4.72, 'Two nuclei']];

  const intro = [
    { t: 'You started as one cell', p: '<p>Your body has trillions of cells. But you began as just <b>one</b>, smaller than a full stop.</p><p>That cell split into 2. Those split into 4, then 8, then 16, and so on. Cells are still dividing in your body right now.</p>',
      fig(g, t) { const n = double(g, t % 14, 6); say(g, n === 1 ? '1 cell' : `${n} cells`, 580, 30); } },
    { t: 'Why not just grow bigger cells?', p: '<p>A cell gets its food and oxygen through its <b>outside</b> (the cell membrane). In a giant cell, the middle is too far from the outside, so it would starve.</p><p>So living things don’t grow by making giant cells. They grow by making <b>more</b> cells.</p>',
      fig: giant,
      ask: ['An elephant is much bigger than a mouse. What is the main reason?', ['It has much bigger cells', 'It has many more cells', 'Its cells are full of air'], 1, 'Elephant cells and mouse cells are about the same size. The elephant just has far more of them.'] },
    { t: 'Every cell needs the instructions', p: '<p>The <b>nucleus</b> holds the cell’s <b>DNA</b>: the instructions for building and running your body. The DNA is packed in long threads called <b>chromosomes</b>.</p><p>Your cells have <b>46</b> chromosomes. That is hard to follow, so our cell has only <b>4</b>. Each one has its own colour.</p>',
      fig(g, t) { D.cell({ x: 500, y: 320, scale: 0.98, u: 0.2, kind: 'animal', clock: t }); say(g, '4 chromosomes: red, blue, yellow and green', 590); } },
    { t: 'Copy first, then share', p: '<p>Imagine you have the only copy of a recipe book, and you and a friend are each opening a café. If you tear the book in half, neither café can cook the full menu.</p><p>So you <b>photocopy</b> the whole book first. <b>Then</b> you share. A cell does the same with its DNA.</p>',
      fig(g, t) { const [u, w] = loop(t, [[0.3, 0.1, 'one set of DNA'], [0.95, 4, 'the cell copies all of its DNA']]); D.cell({ x: 500, y: 320, scale: 0.98, u, kind: 'animal', clock: t }); say(g, w, 590); },
      ask: ['When does a cell copy its DNA?', ['Before it starts to split', 'While it is being pulled apart', 'After there are two cells'], 0, 'The copying is finished before the sharing starts, so there are always two full sets to share.'] },
    { t: 'The four steps of mitosis', p: '<p><b>Mitosis</b> is how the copied DNA gets shared out equally. Use the first letters to remember the steps: <b>P, M, A, T</b>.</p><ul><li><b>P</b>rophase: <b>P</b>repare. The threads coil up.</li><li><b>M</b>etaphase: <b>M</b>iddle. They line up.</li><li><b>A</b>naphase: <b>A</b>part. The copies are pulled apart.</li><li><b>T</b>elophase: <b>T</b>wo nuclei form.</li></ul><p>Then the cell splits into two.</p>',
      fig(g, t) { four.forEach(([i, u, hook], n) => { const x = n % 2 ? 745 : 255, y = n < 2 ? 160 : 455; D.cell({ x, y, scale: 0.5, u, kind: 'animal', clock: t }); g.text(`${M.STAGES[i].name}: ${hook}`, x, y + 138, 21, '#ffd166', 'center', 700); }); },
      ask: ['In which step are the chromosomes in the middle?', ['Prophase', 'Metaphase', 'Anaphase'], 1, 'M for metaphase, M for middle.'] },
    { t: 'Put it all together', p: '<p>Watch the whole thing. Follow <b>one colour</b>: it is copied, the copies are pulled apart, and one ends up in each new cell.</p><p>The two new cells are called <b>daughter cells</b>, even though they are not girls. It is just the name.</p>',
      fig(g, t) { const [u, w] = loop(t, [[0.3, 0.1, 'one cell'], [0.95, 2.5, 'copy'], [2, 4, 'coil up'], [2.8, 2.5, 'line up'], [3.95, 3, 'pull apart'], [4.7, 2.5, 'two nuclei'], [6, 3, 'two cells']]); D.cell({ x: 500, y: 320, scale: 0.98, u, kind: 'animal', clock: t }); say(g, w, 592, 28); },
      ask: ['Compare the DNA in the two new cells.', ['Each cell has half of the instructions', 'Both cells have the same full set', 'One cell has the old DNA and the other gets none'], 1, 'Each cell gets one copy of every chromosome, so both have all of the instructions.'] },
  ];

  // ---- What if? ------------------------------------------------------------------------------
  const show = (fault, kind) => (g, s) => {
    const u = M.lerp(0.25, 6, s.p); D.cell({ x: 500, y: 325, scale: 1, u, kind: kind || 'animal', fault, clock: s.clock, count: true });
    if (!s.over) return;
    const o = M.outcome(fault);
    if (o.nuclei.length === 1) D.tag('1 cell, still stuck', 500, 600, 24);
    else { D.tag(`${o.nuclei[0]} chromosomes`, 300, 600, 24); D.tag(`${o.nuclei[1]} chromosomes`, 700, 600, 24); }
  };
  const tests = [
    { title: 'Nothing goes wrong', intro: 'This cell has <b>4 chromosomes</b>. It divides by mitosis in the usual way.', ask: 'how many chromosomes will each new cell have?', secs: 16,
      options: [['two', '2 in each'], ['four', '4 in each'], ['eight', '8 in each']], right: 'four', draw: show(), go: 'Divide the cell', saw: 'Each new cell has <b>4 chromosomes</b>: one of each colour.',
      whyAsk: 'why does each new cell still have 4?', why: [['copy', 'The DNA was copied first, then one copy of each went to each cell'], ['half', 'The 4 chromosomes were cut in half', 'Look at the lengths in the new cells. Is each colour whole?'], ['grow', 'The new cells made the missing ones later', 'Watch again. Was anything missing when the cell split?']], whyRight: 'copy',
      because: '4 were copied, so there were 8 copies. Shared equally, that is 4 each. In your body it is 46 copied and shared, so every new cell has 46.' },
    { title: 'What if the DNA isn’t copied?', intro: 'This cell skips the copying in interphase. It still has <b>4 chromosomes</b>, and now it tries to divide.', ask: 'what will each new cell get?', secs: 16,
      options: [['same', 'A full set'], ['part', 'Only part of the set'], ['none', 'No DNA at all']], right: 'part', draw: show('nocopy'), go: 'Divide the cell', saw: 'Each cell has only <b>2 chromosomes</b>. Each one is missing two colours.',
      whyAsk: 'why is that a problem for the new cells?', why: [['small', 'They will be too small', 'They are the same size as usual. What is missing from them?'], ['missing', 'They are missing instructions that they need'], ['fine', 'It isn’t. They can share the instructions', 'The cells are separate now, so they can’t share.']], whyRight: 'missing',
      because: 'This is the torn recipe book. A cell with missing instructions can’t make everything that it needs, so it would probably die. Real cells check that the DNA is copied before they go on.' },
    { title: 'What if no fibres grow?', intro: 'Some medicines stop the <b>fibres</b> from growing. The DNA has already been copied.', ask: 'what will happen to the cell?', secs: 12,
      options: [['normal', 'It divides as usual'], ['stuck', 'It gets stuck and can’t divide'], ['faster', 'It divides faster']], right: 'stuck', draw: show('nofibres'), go: 'Try to divide the cell', saw: 'The chromosomes coiled up, but they never lined up. The cell is <b>stuck</b>.',
      whyAsk: 'what were the fibres needed for?', why: [['move', 'They line up the chromosomes and pull the copies apart'], ['copy', 'They copy the DNA', 'The DNA was copied before the fibres would even grow.'], ['food', 'They feed the cell', 'Look at a normal division. What do the fibres hold on to?']], whyRight: 'move',
      because: 'Without fibres, nothing can move the chromosomes. Doctors use this. <b>Vincristine</b>, a medicine first found in a plant called the Madagascar periwinkle, stops the fibres, so cancer cells can’t keep dividing.' },
    { title: 'What if one pair doesn’t come apart?', intro: 'The fibres pull, but both copies of the <b>blue</b> chromosome go to the <b>same end</b>.', ask: 'what will the new cells have?', secs: 16,
      options: [['equal', '4 chromosomes each'], ['uneven', '3 in one cell and 5 in the other'], ['two', '2 in one cell and 6 in the other']], right: 'uneven', draw: show('lopsided'), go: 'Divide the cell', saw: 'One cell has <b>3</b> chromosomes and no blue. The other has <b>5</b>, with two blues.',
      whyAsk: 'which step should have stopped this?', why: [['inter', 'Interphase, when the DNA is copied', 'The copying was fine here. There were two blues to share.'], ['line', 'Metaphase, when the chromosomes line up with fibres from both ends'], ['telo', 'Telophase, when the nuclei form', 'By then the chromosomes are already at the wrong end.']], whyRight: 'line',
      because: 'Lining up in the middle makes the sharing fair. Real cells wait at this point until every chromosome is held from both ends. Mistakes like this are rare, and most cells with the wrong number die.' },
    { title: 'What if the cell doesn’t split?', intro: 'The chromosomes are shared out perfectly, but the cell never <b>pinches in</b>.', ask: 'what will you see at the end?', secs: 16,
      options: [['twonuc', 'One cell with two nuclei'], ['two', 'Two normal cells'], ['none', 'One cell with no nucleus']], right: 'twonuc', draw: show('nosplit'), go: 'Divide the cell', saw: 'There is <b>one</b> cell with <b>two</b> nuclei, and 4 chromosomes in each nucleus.',
      whyAsk: 'what does this show about mitosis?', why: [['same', 'Sharing the DNA and splitting the cell are two separate jobs'], ['fail', 'The DNA was not copied', 'Count the chromosomes in each nucleus.'], ['fibres', 'The fibres didn’t work', 'They pulled the copies apart, so they did their job.']], whyRight: 'same',
      because: 'Mitosis shares out the DNA. Splitting the cell comes after it. This isn’t always a mistake: many healthy cells in your liver have two nuclei.' },
  ];

  // ---- Why divide? ---------------------------------------------------------------------------
  // Skin drawn as rows of cells with a graze that fills from the edges and from below. healed: 0 to 1.
  function skin(g, healed) {
    g.box(60, 470, 880, 90, 0, '#7c3b3b'); g.text('deeper tissue', 500, 520, 18, '#f3c9bb');
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) {
      const x = 60 + i * 73.3, y = 470 - (r + 1) * 62, open = i > 2 && i < 9, inward = Math.min(i - 3, 8 - i);
      const shown = open ? clamp(healed * 5.2 - inward * 1.2 - r * 0.6) : 1;
      if (shown > 0.05) D.brick(x + (1 - shown) * 30, y + (1 - shown) * 24, 73.3 * shown + 0.01, 62 * shown + 0.01, { fill: open ? '#d98b6f' : '#b9705c' });
    }
  }
  function neuron(g) {
    g.line([[250, 320], [560, 320]], '#8fb7ff', 16); g.line([[630, 320], [900, 320]], '#5f7aa8', 16); g.text('damaged', 595, 380, 22, '#ff9a8f', 'center', 700);
    for (let i = 0; i < 7; i++) { const a = 1.2 + i * 0.63; g.line([[190, 320], [190 + 130 * Math.cos(a), 320 + 130 * Math.sin(a)]], '#8fb7ff', 9); }
    [-50, 0, 50].forEach(v => g.line([[890, 320], [950, 320 + v]], '#8fb7ff', 7)); D.blob(190, 320, 72, { fill: '#2b4d86', edge: '#8fb7ff' });
    g.text('nerve cell', 190, 480, 22, '#fff', 'center', 700);
  }
  function lump(g, t) {
    const n = Math.min(60, Math.floor(Math.pow(1.5, t * 1.3)));
    for (let r = 0; r < 6; r++) for (let i = 0; i < 11; i++) D.brick(60 + i * 80, 110 + r * 72, 80, 72, { fill: '#2c5a68', edge: '#7fc8d3', nuc: '#a9b4ff' });
    for (let i = 0; i < n; i++) { const a = i * 2.39996, d = 24 * Math.sqrt(i); D.blob(500 + d * Math.cos(a), 325 + d * Math.sin(a), 21, { fill: '#8a3f63', edge: '#ffb0cf', nuc: '#ffe0ec' }); }
    g.text('normal cells stop when there are enough', 330, 580, 20, '#7fc8d3', 'center', 700); g.text('these cells don’t stop', 800, 580, 20, '#ffb0cf', 'center', 700);
  }
  const cases = [
    { title: 'A grazed knee', story: 'You fall over and scrape some skin off your knee. A week later the skin is whole again.', ask: 'How did the gap get filled?',
      options: [['Skin cells near the edge divided to make new ones', 'Yes. Cells around the graze divide by mitosis until the gap is closed, and then they stop. This is <b>repair</b>.', true], ['The skin cells next to it stretched to cover the gap', 'Some cells do move across, but stretched cells alone would leave your skin thin and weak.'], ['Dried blood turned into skin', 'The scab only covers and protects the gap. It falls off when the new skin is ready.']],
      draw(g, s) { skin(g, s.ok ? clamp(s.t / 6) : 0); g.text(s.ok ? 'new cells fill the gap' : 'a graze: some cells are gone', 500, 120, 24, '#fff', 'center', 700); } },
    { title: 'Growing taller', story: 'You are taller than you were last year. Your bones, muscles and skin are all bigger.', ask: 'What is the main reason?',
      options: [['Your body has more cells', 'Yes. This is <b>growth</b>. Cells divide, the new cells grow to normal size, and then they can divide too.', true], ['Your cells have all become giants', 'Remember the giant cell. Its middle would starve.'], ['Your cells are further apart', 'Then you would be weaker, with gaps in you.']],
      draw(g, s) { const n = s.ok ? Math.min(6, 2 + Math.floor(s.t / 1.3)) : 2; D.cluster(500, 320, Math.pow(2, n), 30); g.text(`${Math.pow(2, n)} cells`, 500, 590, 26, '#ffd166', 'center', 700); } },
    { title: 'Why skin doesn’t wear out', story: 'Old, dead cells flake off the top of your skin all day, every day.', ask: 'Why don’t you run out of skin?',
      options: [['Cells at the bottom of the skin keep dividing', 'Yes. New cells push up from below as old ones flake off the top. This is <b>replacement</b>.', true], ['You were born with enough skin cells to last', 'You would run out in weeks. Something has to make more.'], ['The dead cells come back to life', 'Dead cells can’t be used again.']],
      draw(g, s) {
        const shift = s.ok ? (s.t * 12) % 62 : 0; g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(60, 96, 880, 384); g.ctx.clip();
        for (let r = 0; r < 7; r++) for (let i = 0; i < 12; i++) { const y = 418 - r * 62 - shift + 62, top = y < 200; D.brick(60 + i * 73.3, y + (top ? (200 - y) * -0.35 : 0), 73.3, 62, { fill: y > 400 ? '#d98b6f' : top ? '#8b7b70' : '#b9705c', alpha: top ? clamp((y - 90) / 110) : 1, bare: top }); }
        g.ctx.restore(); g.box(60, 480, 880, 60, 0, '#7c3b3b'); g.text('old, dead cells flake off', 500, 74, 22, '#fff', 'center', 700); g.text('cells at the bottom divide', 500, 511, 22, '#fff', 'center', 700);
      } },
    { title: 'Same or different?', story: 'One of your skin cells divides by mitosis. Now you have two skin cells.', ask: 'Compare their DNA with the DNA in the first cell.',
      options: [['It is the same in both', 'Yes. Every chromosome was copied, and each cell got one copy of each. That is why the new cell can do the same job.', true], ['It is a new mix, a bit different in each', 'That happens when sperm and egg cells are made, by a different kind of division called meiosis (Stage 5).'], ['Each has half as much', 'Look at the colours in each cell. Is anything missing?']],
      draw(g, s) { D.cell({ x: 500, y: 325, scale: 1, u: 6, kind: 'animal', clock: s.clock }); } },
    { title: 'An injured spine', story: 'A cut on your skin heals in days. But an injury to the nerve cells in the spine often doesn’t heal, so doctors work hard to protect people’s backs and necks.', ask: 'What is one reason for this?',
      options: [['Most nerve cells can’t divide', 'Yes. Once they have grown, nearly all nerve cells stop dividing, so your body can’t easily replace lost ones. That is one reason to wear a helmet and a seatbelt.', true], ['Nerve cells have no DNA', 'They have the same DNA as your other cells.'], ['Nerve cells divide too quickly', 'If they did, the gap would fill in.']],
      draw(g) { neuron(g); } },
    { title: 'When cells don’t stop', story: 'Healthy cells divide only when the body needs more of them. Sometimes the DNA in a cell is damaged, and the cell loses its "stop" signal.', ask: 'What can happen next?',
      options: [['It keeps dividing and can make a lump', 'Yes. This is how <b>cancer</b> can start. Too much sun can damage the DNA in skin cells, so a hat and sunscreen protect you. Most lumps are not cancer, but a doctor should check a new one.', true], ['It can never divide again', 'It lost the "stop" signal, not the "go" signal.'], ['It turns into a different animal’s cell', 'Its DNA is damaged, but it is still a human cell.']],
      draw(g, s) { lump(g, s.ok ? s.t : 0); } },
  ];
  root.MitosisLessons = { intro, tests, cases };
})(window);
