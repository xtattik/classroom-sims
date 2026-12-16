// The combustion lab's start screen and router: #metals, #complete and #incomplete.
(function () {
  const { el } = LabKit;
  const SITE = 'https://senior-science-website.pages.dev/chemistry/'; // site-link
  const PARTS = [
    ['metals', 'Combustion of metals', 'Burn magnesium, calcium, sodium, aluminium, zinc, iron and copper, and test the oxides they make. Year 11 Chemical Reactions.', 'Start with metals'],
    ['complete', 'Complete combustion of fuels', 'Clean flames for hydrogen, alkanes and alcohols: their products, balanced equations, and energy per mole and per gram. Year 11 and Year 12.', 'Start with fuels'],
    ['incomplete', 'Incomplete combustion: comparing flames', 'A Bunsen burner from air hole closed to open, a cooktop, a camping stove, a spirit burner, a candle and a wood fire: soot, carbon monoxide and the sliding scale. Year 12 Organic Chemistry.', 'Start comparing flames'],
  ];

  function start(app) {
    app.append(
      el('h1', {}, 'Virtual combustion lab'),
      el('p', { class: 'lead' }, 'Combustion is a reaction with oxygen. Choose a part to explore.'),
      el('div', { class: 'cards' }, PARTS.map(([hash, title, words, button]) => el('section', { class: 'card' },
        el('h2', {}, title), el('p', {}, words),
        el('button', { type: 'button', class: 'primary', onclick: () => { location.hash = hash; } }, button)))),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its results as results from a real practical.'),
      el('p', { class: 'aside' }, el('a', { href: SITE + 'year-12/organic-chemistry/alcohols/#combustion-complete-and-incomplete', target: '_blank', rel: 'noopener' },
        'Complete and incomplete combustion on the Stage 6 Science Companion site')));
  }

  const here = () => { const f = location.hash.replace('#', '').toLowerCase(); return CombustionScreens[f] ? f : 'start'; };
  function render() {
    const app = document.getElementById('app');
    document.body.dataset.mode = here();
    app.replaceChildren();
    if (here() === 'start') start(app); else CombustionScreens[here()](app);
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  render();
})();
