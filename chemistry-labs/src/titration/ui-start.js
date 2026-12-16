// The start screen: two clearly different choices, the lab code, and the simulation notice.
(function () {
  const { el, safeStore } = LabKit;
  const SITE_PAGE = 'https://senior-science-website.pages.dev/chemistry/year-12/acid-base-reactions/quantitative-analysis/#practical-titrations'; // site-link

  function savedCode() {
    return LabApp.store('perform').get('code') || LabApp.store('learn').get('code') || '';
  }

  function startScreen(app) {
    const code = el('input', { id: 'lab-code', type: 'text', value: savedCode(), autocomplete: 'off', maxlength: '60' });
    const choose = mode => {
      LabApp.store(mode).set('code', code.value);
      LabApp.show(mode);
    };

    app.append(
      el('h1', { text: 'Virtual titration lab' }),
      el('p', { class: 'lead' }, 'Practise the Year 12 titration practical: make a primary standard, standardise an unknown strong acid, then find the concentration of a strong base. Perform mode picks the acid and base from your lab code.'),
      el('div', { class: 'field' },
        el('label', { for: 'lab-code' }, 'Lab code'),
        code,
        el('p', { class: 'aside' }, 'Choose any code word you like. It does not need to be a special one. If you get interrupted, come back on this device and type the same word to carry on where you left off. The same word always gives the same unknown solutions.')),
      el('div', { class: 'cards' },
        el('section', { class: 'card' },
          el('h2', { text: 'Learn how to titrate' }),
          el('p', {}, 'A guided walkthrough. Each step is explained, and a wrong choice is flagged straight away.'),
          el('button', { type: 'button', class: 'primary', onclick: () => choose('learn') }, 'Learn how to titrate')),
        el('section', { class: 'card' },
          el('h2', { text: 'Perform a titration' }),
          el('p', {}, 'The real thing: you make every decision, and you find out how you went when you submit your answer.'),
          el('button', { type: 'button', class: 'primary', onclick: () => choose('perform') }, 'Perform a titration'),
          el('p', { class: 'aside' }, 'New to this? ', el('a', { href: '#learn', onclick: () => LabApp.store('learn').set('code', code.value) }, 'Learn first'))),
        el('section', { class: 'card' },
          el('h2', { text: 'Advanced: vinegar' }),
          el('p', {}, 'Standardise hydrochloric acid, use it to standardise sodium hydroxide, then dilute some vinegar and find its ethanoic acid. Three titrations, and a weak acid.'),
          el('button', { type: 'button', class: 'primary', onclick: () => choose('advanced') }, 'Advanced: vinegar'))),
      el('p', { class: 'notice' }, 'This is a simulation, not measured data. Do not report its numbers as results from a real practical.'),
      el('p', { class: 'aside' }, el('a', { href: SITE_PAGE, target: '_blank', rel: 'noopener' }, 'Back to the practical on the Stage 6 Science Companion site')));
  }

  function placeholder(title) {
    return app => {
      app.append(
        el('button', { type: 'button', onclick: () => LabApp.show('start') }, 'Back to start'),
        el('h1', { text: title }),
        el('p', {}, 'This part of the lab is still being built.'));
    };
  }

  LabApp.register('start', startScreen);
  for (const [name, title] of [['learn', 'Learn how to titrate'], ['perform', 'Perform a titration']]) {
    if (!LabApp.has(name)) LabApp.register(name, placeholder(title));   // until that mode's own file registers itself
  }
})();
