// Walkthroughs for the Gene Cut and Paste Lab, for a student who has never met the idea.
(function (root) {
  'use strict';
  const M = root.GeneModel, D = root.GeneDraw;
  const say = (g, t, y, size) => g.text(t, 500, y, size || 24, '#ffd166', 'center', 700);
  const sleepy = t => Math.min(1, Math.max(0, t));
  const TWO = 'TCGAATTCAT', PART = [{ a: 0, b: 3, c: 0, d: 7 }, { a: 3, b: 10, c: 7, d: 10 }];

  const intro = [
    { t: 'The problem: not enough insulin', p: '<p><b>Insulin</b> is a protein that controls the sugar in your blood. People with type 1 diabetes can’t make it, so they inject it.</p><p>It used to come from the pancreases of pigs and cows. That was slow, and it was not quite the same as human insulin.</p><p>Could something else make <b>human</b> insulin for us, quickly and cheaply?</p>',
      fig(g, t) { D.flask(g, 260, 330, 230); g.text('?', 500, 320, 90, '#ffd166', 'center', 800); D.bacterium(g, 750, 320, 130, { insulin: Math.min(9, Math.floor(t * 2)) }); say(g, 'Could bacteria make it?', 530, 28); } },
    { t: 'The idea: give bacteria the instructions', p: '<p>A <b>gene</b> is a section of DNA with the instructions for making a protein. All living things read DNA in the same way.</p><p>So if we put the human <b>insulin gene</b> into a bacterium, it can follow the instructions and make human insulin. This is <b>genetic modification</b>.</p>',
      fig(g) { D.bar(g, 60, 120, 880, 40, [0.4, 0.6]); g.text('human DNA', 210, 90, 20, D.HUMAN, 'center', 700); g.text('insulin gene', 500, 90, 22, D.GENE, 'center', 800); D.bacterium(g, 500, 390, 170, { plasmid: 'gene' }); [[230, 330], [215, 430], [300, 500], [420, 510], [580, 510], [700, 500], [785, 430], [770, 330]].forEach(([x, y]) => D.insulin(g, x, y, 14)); g.line([[500, 180], [500, 285]], '#ffd166', 5); g.line([[486, 267], [500, 287], [514, 267]], '#ffd166', 5); say(g, 'same instructions, same protein', 570); },
      ask: ['Why can a bacterium make a human protein?', ['It turns into a human cell', 'It reads DNA in the same way that our cells do', 'It already has the insulin gene'], 1, 'The code is shared by all living things, so the instructions still work in a new home.'] },
    { t: 'The carrier: a plasmid', p: '<p>A loose gene would be lost or destroyed inside a bacterium. It needs a carrier.</p><p>Many bacteria have small extra rings of DNA called <b>plasmids</b>. They copy them and pass them on when they divide. We can open a ring, paste in a gene, and put it back.</p><p>Our plasmid also has a gene for <b>antibiotic resistance</b>. You will see later why that is so useful.</p>',
      fig(g) { D.bacterium(g, 260, 320, 190, { plasmid: 'empty' }); g.text('its own DNA', 195, 440, 20, '#d5f5ea'); g.text('plasmid', 355, 440, 20, D.RING, 'center', 800); g.line([[415, 300], [520, 260]], '#ffd166', 3, [8, 6]); g.line([[415, 345], [520, 400]], '#ffd166', 3, [8, 6]); D.ring(g, 720, 320, 180, { names: true }); } },
    { t: 'The scissors: enzymes that cut DNA', p: '<p>A <b>restriction enzyme</b> is a protein that cuts DNA. Each one looks for its own short code and cuts only there.</p><p><b>EcoRI</b> (say "eco R one") looks for <b>GAATTC</b>. It cuts in a step, which leaves a few <b>loose bases</b> on each side. We call these <b>sticky ends</b>.</p>',
      fig(g, t) {
        const u = sleepy((t % 6 - 1.5) / 1.5), w = 62, x = 500 - 5 * w;
        if (u < 0.02) { D.strip(g, TWO, { a: 0, b: 10, c: 0, d: 10 }, x, 230, w, { h: 62, lit: new Set([2, 3, 4, 5, 6, 7]) }); D.cutLine(g, 'eco', x + 2 * w, 230, w, 62); }
        else { D.strip(g, TWO, PART[0], x - u * 70, 230, w, { h: 62 }); D.strip(g, TWO, PART[1], x + 3 * w + u * 70, 230, w, { h: 62 }); }
        say(g, u < 0.02 ? 'EcoRI finds GAATTC' : 'snip! the loose ends are sticky ends', 470, 26);
      },
      ask: ['Where does EcoRI cut?', ['Anywhere on the DNA', 'Only where it finds GAATTC', 'Only in human DNA'], 1, 'It cuts at that code in DNA from any living thing, human or bacterial.'] },
    { t: 'Why the ends stick', p: '<p>Bases always pair the same way: <b>A with T</b>, and <b>C with G</b>.</p><p>If you cut the gene <b>and</b> the plasmid with the <b>same enzyme</b>, their loose bases match, so they pair up. Then an enzyme called <b>ligase</b> joins the backbones, like glue.</p>',
      fig(g, t) {
        const u = 1 - sleepy((t % 6 - 1) / 1.5), w = 62, x = 500 - 5 * w;
        D.strip(g, TWO, PART[0], x - u * 80, 230, w, { h: 62, back: D.RING }); D.strip(g, TWO, PART[1], x + 3 * w + u * 80, 230, w, { h: 62, gene: [0, 10] });
        g.text('plasmid', x + w - u * 80, 190, 22, D.RING, 'center', 800); g.text('gene', x + 7.5 * w + u * 80, 190, 22, D.GENE, 'center', 800); say(g, u ? 'A pairs with T' : 'they match', 470, 26);
      },
      ask: ['You cut the gene with EcoRI. What should you cut the plasmid with?', ['Any enzyme will do', 'A different enzyme', 'EcoRI again'], 2, 'The same enzyme leaves matching sticky ends. Different enzymes leave ends that don’t pair.'] },
    { t: 'Finding the bacteria that worked', p: '<p>Next, a quick burst of warmth (a <b>heat shock</b>) helps bacteria to take in plasmids. But only a few of them do.</p><p>How do we find those few? We grow them all on a plate with an <b>antibiotic</b>, which kills ordinary bacteria. The plasmid carries the <b>resistance gene</b>, so only bacteria with a plasmid survive.</p>',
      fig(g) { D.plate(g, 270, 310, 170, { kind: 'lawn', antibiotic: false }); D.plate(g, 730, 310, 170, { kind: 'colonies' }); g.text('no antibiotic', 270, 100, 24); g.text('with antibiotic', 730, 100, 24); g.text('everything grows', 270, 520, 20, '#ffd166'); g.text('only those with a plasmid grow', 730, 520, 20, '#ffd166'); },
      ask: ['Why does the plasmid need a resistance gene?', ['It lets us find the bacteria that took in a plasmid', 'It makes the insulin work better', 'It cures infections'], 0, 'It is a marker. Surviving the antibiotic shows that a plasmid is inside.'] },
    { t: 'Growing and collecting', p: '<p>Pick bacteria with the gene and grow them in a big warm tank. They copy the plasmid each time they divide, so every new cell can make insulin.</p><p>Finally, the insulin is <b>collected and purified</b>, so that no bacteria are left in the medicine.</p><p><b>All together:</b> cut, cut, join, put in, find, grow, collect.</p>',
      fig(g, t) { D.tank(g, 180, 130, 260, 370, { full: 0.8, kind: 'lots', clock: t }); g.line([[480, 320], [600, 320]], '#ffd166', 6); g.line([[580, 304], [602, 320], [580, 336]], '#ffd166', 6); D.flask(g, 740, 330, 230); } },
  ];

  // Three-panel result, used by the worked example and by "What went wrong?".
  function result(g, o, choices) {
    const T = { gene: 'rings, most with the gene', empty: 'rings closed without the gene', open: 'pieces that never joined', part: 'rings with half a gene' };
    const P = { colonies: 'some colonies', none: 'nothing grew', lawn: 'bacteria everywhere' };
    const K = { lots: 'lots of insulin', trace: 'hardly any insulin', none: 'no insulin', dead: 'dead bacteria, no insulin', empty: 'nothing to put in the tank' };
    [['1. In the tube', T[o.tube]], ['2. On the plate', P[o.plate]], ['3. In the tank', K[o.tank]]].forEach(([a, b], i) => {
      g.box(18 + i * 326, 80, 312, 480, 14, '#1b3044'); g.text(a, 174 + i * 326, 112, 23, '#fff', 'center', 800); D.wrap(g, b, 174 + i * 326, 520, 290, 20, '#ffd166', 'center', 700);
    });
    [[110, 210], [240, 260], [120, 350], [235, 420]].forEach(([x, y], i) => {
      if (i < 3 && (o.tube === 'open' || o.tube === 'empty')) D.bar(g, x - 20, y + 52, 40, 11, [0, 1]);
      if (o.tube === 'open') D.ring(g, x, y, 42, { kind: 'open' }); else D.ring(g, x, y, 42, { kind: o.tube === 'gene' && i === 3 ? 'empty' : o.tube });
    });
    D.plate(g, 500, 310, 128, { kind: o.plate, antibiotic: choices.antibiotic });
    if (o.tank === 'empty') g.text('–', 826, 310, 60, '#8aa0b2'); else D.tank(g, 726, 170, 200, 300, { full: 0.7, kind: o.tank, clock: g.clock });
  }
  const HALF = Object.assign({}, M.GOOD, { gene: 'pst' });
  const wrongHelp = [
    { t: 'Example: read the evidence in order', p: '<p>A group cut the human DNA with <b>PstI</b>. Here is what they saw. Start at the left.</p><p><b>1. In the tube.</b> The rings closed up, but the gene is <b>not</b> in them. Loose pink pieces are floating around. So ligase worked, but the gene never went in.</p>',
      fig(g) { result(g, M.outcome(HALF), HALF); } },
    { t: 'Example: match it to a step', p: '<p><b>2. On the plate.</b> Some colonies grew. So the bacteria took in plasmids, and the antibiotic did its job.</p><p><b>3. In the tank.</b> The bacteria are alive, but there is no insulin. They have no whole insulin gene to read.</p><p><b>So the fault is early:</b> it happened when the gene was cut. PstI cuts through the <b>middle</b> of the insulin gene, and its ends don’t match the plasmid.</p>',
      fig(g) { result(g, M.outcome(HALF), HALF); },
      ask: ['Colonies grew on the antibiotic plate. What does that prove?', ['The bacteria have the insulin gene', 'The bacteria have a plasmid', 'The bacteria make insulin'], 1, 'Surviving only shows that a plasmid is inside. The plasmid may be empty.'] },
  ];
  root.GeneLessons = { intro, wrongHelp, result };
})(window);
