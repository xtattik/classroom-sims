// Explain it: puzzles from outside the lab. Options: the first is right; the page shuffles them.
(function (root) {
  'use strict';
  const CASES = [
    { key: 'fire', name: 'The campfire', claim: 'We burnt 5 kg of dry wood and only 0.1 kg of ash was left. Almost all the mass was destroyed.', before: '5 kg wood', after: '0.1 kg ash',
      gasIn: ['oxygen'], gasOut: ['carbon dioxide', 'water vapour', 'a little smoke'],
      options: ['The wood joined with oxygen and most of the products left as gases.', 'The wood turned into heat and light energy.', 'The ash is packed more tightly, so it weighs less.', 'Fire destroys most atoms and leaves only the heavy ones.'],
      why: 'Wood is mostly carbon, hydrogen and oxygen atoms. They left as carbon dioxide and water vapour. If you trapped and weighed it all, you would find <b>more</b> than 5 kg, because oxygen from the air joined in too.' },
    { key: 'nail', name: 'The rusty nail', claim: 'My iron nail was 5.0 g. After months outside it is rusty and 5.4 g. Rust must create mass.', before: '5.0 g nail', after: '5.4 g nail and rust',
      gasIn: ['oxygen', 'water'], gasOut: [],
      options: ['Oxygen and water from outside joined with the iron.', 'The iron atoms grew bigger as they rusted.', 'New iron atoms were made in the reaction.', 'Rust is denser than iron, so the same atoms weigh more.'],
      why: 'Rusting is slow, but it works like the burning steel wool. The extra 0.4 g is the mass of the oxygen and water that joined the iron.' },
    { key: 'tree', name: 'The willow in the pot', claim: 'In the 1600s, Jan van Helmont grew a willow in a pot for five years. The tree gained about 74 kg, but the soil lost only about 0.06 kg. Where did the tree\u2019s mass come from?', before: '2 kg tree', after: '76 kg tree',
      gasIn: ['carbon dioxide', 'water'], gasOut: ['oxygen'],
      options: ['Water, and carbon dioxide from the air.', 'Mostly from the soil.', 'From sunlight, which turned into wood.', 'Living things can make new atoms as they grow.'],
      why: 'Photosynthesis joins carbon dioxide and water to make sugars, and the tree builds wood from them. Van Helmont thought it was all water. He didn\u2019t know the tree was also taking in carbon dioxide from the air.' },
    { key: 'car', name: 'The petrol tank', claim: 'A car burns 10 kg of petrol and puts out about 31 kg of carbon dioxide. That can\u2019t be right. You can\u2019t get 31 kg out of 10 kg.', before: '10 kg petrol', after: '31 kg carbon dioxide',
      gasIn: ['35 kg oxygen'], gasOut: ['31 kg carbon dioxide', '14 kg water vapour'],
      options: ['It is right. Most of the mass of carbon dioxide is oxygen that came from the air.', 'It is wrong. The products can\u2019t have more mass than the fuel.', 'It is right, because gases weigh more than liquids.', 'It is right, because the engine creates mass when it gets hot.'],
      why: 'Count both reactants: 10 kg of petrol + 35 kg of oxygen = 45 kg. The products are 31 kg of carbon dioxide + 14 kg of water = 45 kg. Mass is conserved.' },
    { key: 'glow', name: 'The glow stick', claim: 'A sealed glow stick shines all night. It gave out light, so in the morning it must be lighter.', before: '24.6 g', after: '?',
      gasIn: [], gasOut: [],
      options: ['The reading will be the same, because no atoms got out of the sealed stick.', 'The reading will go down, because light carries atoms away.', 'The reading will go up, because light is made inside.', 'You can\u2019t tell, because light can\u2019t be weighed.'],
      why: 'The chemicals inside react and release energy as light. Light is not made of atoms. Every atom is still in the sealed stick, so the balance reads the same.' },
    { key: 'leak', name: 'The sealed flask that lost mass', claim: 'Our flask had a stopper in it, but the reading still fell from 152.4 g to 151.9 g while it fizzed. So the law is wrong.', before: '152.4 g', after: '151.9 g',
      gasIn: [], gasOut: ['0.5 g carbon dioxide'],
      options: ['Some gas probably leaked past the stopper. Check the seal and repeat the test.', 'The law is wrong for reactions that make gas.', 'Gas has no mass, so the reading should fall when gas forms.', 'Some of the mass turned into bubbles.'],
      why: 'A result that breaks a well-tested law is a clue to check the method first. Try a tighter seal, less bicarb, and repeat the test. If the leak was the cause, the reading will stay the same.' },
  ];
  root.MassCases = CASES;
})(window);
