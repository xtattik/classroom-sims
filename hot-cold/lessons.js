// Hot or Cold walkthrough, for a student who has never met the words exothermic or endothermic.
(function (root) {
  'use strict';
  const S = () => root.Stage;
  function thermo(g, x, temp, label) {
    g.box(x - 16, 150, 32, 300, 16, '#e8eef2'); g.dot(x, 460, 34, '#e8eef2');
    const h = temp / 50 * 260;
    g.box(x - 7, 440 - h, 14, h + 20, 7, '#ff6b6b'); g.dot(x, 460, 24, '#ff6b6b');
    g.text(temp + ' °C', x, 120, 30, '#fff', 'center', 800); g.text(label, x, 530, 22, '#cfe3ef', 'center', 700);
  }
  const before = (g, after) => { thermo(g, 320, 21, 'before'); thermo(g, 680, after, 'after'); g.text('→', 500, 300, 60, '#ffd166'); };
  const intro = [
    { t: 'Reactions move energy', p: '<p>In a <b>chemical reaction</b>, new substances are made. Every reaction also moves some <b>energy</b>, often as heat.</p><p>We can’t see heat, but a <b>thermometer</b> can tell us which way it went.</p>',
      fig(g) { g.text('reactants  →  products  (+ energy moving in or out)', 500, 300, 30, '#ffd166', 'center', 750); } },
    { t: 'Exothermic: heat gets out', p: '<p>If the temperature around the reaction goes <b>up</b>, the reaction is giving <b>out</b> heat. We call it <b>exothermic</b>.</p><p>Think <b>ex</b>it: heat exits. A campfire is exothermic.</p>',
      fig(g) { before(g, 34); g.text('warmer: heat came OUT of the reaction', 500, 590, 26, '#ffb36b', 'center', 750); },
      ask: ['A tube feels hot after two chemicals are mixed. The reaction is…', ['exothermic', 'endothermic'], 0, 'Heat came out of the reaction into the tube, and into your hand.'] },
    { t: 'Endothermic: heat goes in', p: '<p>If the temperature goes <b>down</b>, the reaction is taking heat <b>in</b> from the water around it. We call it <b>endothermic</b>.</p><p>Think <b>en</b>ter: heat enters the reaction. The surroundings are left colder.</p>',
      fig(g) { before(g, 14); g.text('colder: heat went IN to the reaction', 500, 590, 26, '#9fd0ff', 'center', 750); },
      ask: ['The water gets colder. Where did the heat go?', ['It was destroyed', 'Into the reaction', 'Cold was created'], 1, 'Energy isn’t destroyed. It moved from the water into the reacting chemicals.'] },
    { t: 'Worked example: the change', p: '<p>Water starts at <b>21 °C</b>. After mixing it reads <b>14 °C</b>.</p><ol><li>Change = after − before</li><li>14 − 21 = <b>−7 °C</b></li><li>It went down, so heat went <b>in</b>.</li><li>Answer: <b>endothermic</b>.</li></ol>',
      fig(g) { before(g, 14); g.text('14 − 21 = −7 °C', 500, 590, 32, '#ffd166', 'center', 800); },
      ask: ['Now you: 21 °C before and 29 °C after.', ['−8 °C, endothermic', '+8 °C, exothermic', '+50 °C, exothermic'], 1, '29 − 21 = +8, so heat came out.'] },
    { t: 'A careful scientist says…', p: '<p>A temperature change is a <b>clue</b> that a reaction happened, not proof. Some things that are <b>not</b> reactions also get hot or cold: many substances change temperature just by <b>dissolving</b>.</p><p>Real cold packs often work that way. You will meet this in the design task.</p>',
      fig(g) { g.text('reaction: new substance made', 500, 250, 30, '#6fdc8c', 'center', 750); g.text('dissolving: same substance, spread through water', 500, 340, 30, '#9fd0ff', 'center', 750); g.text('BOTH can change the temperature', 500, 450, 30, '#ffd166', 'center', 800); } },
  ];
  root.HotColdLessons = { intro };
})(window);
