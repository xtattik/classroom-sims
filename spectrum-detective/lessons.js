// Spectrum Detective walkthroughs, for a student who has never seen an absorption spectrum.
(function (root) {
  'use strict';
  const M = () => root.SpectrumModel;
  // A rainbow band with dark lines, drawn with its top-left at (x, y).
  function band(g, x, y, w, h, lines) {
    const c = g.ctx, m = M();
    for (let i = 0; i < w; i += 3) { c.fillStyle = `rgb(${m.rgb(m.LO + (i / w) * (m.HI - m.LO)).join(',')})`; c.fillRect(x + i, y, 3.5, h); }
    (lines || []).forEach(v => { const px = x + (v - m.LO) / (m.HI - m.LO) * w; c.fillStyle = '#05080c'; c.fillRect(px - 2, y, 4, h); });
  }
  const H = () => M().ELEMENTS.H.lines;
  const intro = [
    { t: 'Splitting light', p: '<p>White light is a mix of colours. A <b>prism</b> or <b>spectroscope</b> spreads them into a rainbow called a <b>spectrum</b>.</p><p>Each colour has its own <b>wavelength</b>, measured in nanometres (nm). Violet is short (about 400 nm) and red is long (about 700 nm).</p>',
      fig(g) { band(g, 100, 240, 800, 130); g.text('short wavelength', 170, 400, 20); g.text('long wavelength', 830, 400, 20); g.text('400 nm', 143, 215, 18, '#9fb4c6'); g.text('700 nm', 792, 215, 18, '#9fb4c6'); },
      ask: ['Which colour has the longest wavelength?', ['Violet', 'Green', 'Red'], 2, 'Red light has the longest wavelength you can see.'] },
    { t: 'Dark lines in starlight', p: '<p>Look closely at sunlight or starlight and there are thin <b>dark lines</b> in the rainbow.</p><p>Gas in the star’s outer layers <b>absorbs</b> some exact colours as the light passes through. Those colours are missing when the light reaches us.</p>',
      fig(g) { g.dot(150, 200, 70, '#ffd166'); g.box(260, 140, 90, 120, 40, 'rgba(160,200,255,.35)'); g.text('hot star', 150, 300, 18); g.text('cooler gas', 305, 300, 18); g.line([[360, 200], [860, 200]], '#fff', 6); g.text('to Earth →', 800, 170, 18); band(g, 100, 400, 800, 110, H()); g.text('some colours are missing', 500, 545, 22, '#ffd166'); },
      ask: ['A dark line means that colour…', ['was absorbed by gas on the way out', 'was never made by any star', 'is brighter than the rest'], 0, 'Atoms in the gas took that exact colour out of the light.'] },
    { t: 'Every element has its own barcode', p: '<p>Electrons in an atom can only jump between certain <b>energy levels</b>, so each element absorbs only certain colours.</p><p>That makes a pattern of lines that belongs to that element alone, like a <b>barcode</b>. We measure the patterns in a lab, then look for them in stars.</p>',
      fig(g) { [['Hydrogen', 'H'], ['Helium', 'He'], ['Sodium', 'Na']].forEach(([n, k], i) => { g.text(n, 130, 185 + i * 130, 22, '#eef6fb', 'right'); band(g, 160, 150 + i * 130, 760, 70, M().ELEMENTS[k].lines); }); } },
    { t: 'Worked example: is hydrogen there?', p: '<p>To say an element is in a star, <b>all</b> of its lines must be there.</p><ol><li>Take the lab pattern for hydrogen: 4 lines.</li><li>Look straight up into the star’s spectrum from each one.</li><li>All 4 have a partner, so <b>hydrogen is present</b>.</li></ol><p>One matching line on its own could be a coincidence.</p>',
      fig(g) { g.text('the star', 130, 235, 22, '#eef6fb', 'right'); band(g, 160, 200, 760, 70, H().concat(M().ELEMENTS.Ca.lines)); g.text('lab hydrogen', 130, 415, 22, '#eef6fb', 'right'); band(g, 160, 380, 760, 70, H()); H().forEach(v => { const x = 160 + (v - 380) / 370 * 760; g.line([[x, 270], [x, 380]], '#ffd166', 3, [8, 6]); }); },
      ask: ['The star has 3 extra lines that hydrogen does not explain. What does that mean?', ['Hydrogen is not there after all', 'There is at least one other element as well', 'The star is broken'], 1, 'Extra lines belong to other elements. Hydrogen still has every one of its lines.'] },
    { t: 'When the pattern moves: redshift', p: '<p>If a galaxy is moving <b>away</b> from us, its light is stretched to longer wavelengths. The whole barcode slides towards the <b>red</b> end. This is <b>redshift</b>.</p><p>If it is coming <b>towards</b> us, the pattern slides towards blue: <b>blueshift</b>.</p><p>The spacing still looks like the same element, so we know how far it has moved.</p>',
      fig(g, t) { const z = 0.05 * (1 - Math.cos(t * 0.7)) / 2; g.text('in the lab', 130, 235, 22, '#eef6fb', 'right'); band(g, 160, 200, 760, 70, H()); g.text('galaxy', 130, 395, 22, '#eef6fb', 'right'); band(g, 160, 360, 760, 70, H().map(v => v * (1 + z))); g.text('the further it slides to the right, the faster it is moving away', 500, 500, 22, '#ffd166'); },
      ask: ['A galaxy’s hydrogen lines have moved towards the red end. The galaxy is…', ['coming towards us', 'moving away from us', 'turning red hot'], 1, 'Stretched light means the source is moving away. It says nothing about its temperature.'] },
  ];
  root.SpectrumLessons = { intro, band };
})(window);
