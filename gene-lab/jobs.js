// Other jobs done by moving a gene: which gene, into what, and what to check first.
(function (root) {
  'use strict';
  const GENES = { calf: ['Calf', '#ff9ec4'], bt: ['Soil bacterium (Bt)', '#ffb35c'], algae: ['Microalgae', '#5fd6a8'], wheat: ['Wheat', '#f2d15c'] };
  const HOSTS = { microbe: 'Microbes in a tank', cotton: 'Cotton cells', canola: 'Canola cells', chestnut: 'Chestnut tree cells' };
  const JOBS = [
    { name: 'Cheese', area: 'Industry', gene: 'calf', host: 'microbe',
      story: 'An enzyme called <b>chymosin</b> turns milk into solid curds, the first step in making cheese. Calves make it in their stomachs to digest milk. A factory wants lots of it without using calves.',
      geneHint: 'Which living thing already makes the enzyme that curdles milk?', hostHint: 'The factory wants a pure enzyme, quickly and in huge amounts. Think of the insulin tank.',
      result: 'Microbes make the calf enzyme in tanks. More than 80% of the cheese in North America is now made with it.',
      ask: ['Eating the cheese will put calf genes into you', 'Should the label tell shoppers that a GM microbe was used?', 'The microbes might get tired of making it'], right: 1,
      why: 'People disagree about what labels should say. The enzyme is purified before it is used, and your body digests DNA in all food, so eating it does not change your genes.' },
    { name: 'Cotton', area: 'Agriculture', gene: 'bt', host: 'cotton',
      story: 'Caterpillars eat cotton plants, so farmers used to spray a lot of insecticide. A bacterium that lives in soil makes a protein that kills these caterpillars.',
      geneHint: 'The useful protein is already made by something in the story.', hostHint: 'Where do you need the protein? In the plant that the caterpillars bite.',
      result: 'The cotton protects itself. With good pest management, this has helped to cut insecticide use on Australian cotton by about 85%.',
      ask: ['Caterpillars could evolve resistance to the protein', 'Cotton shirts will be poisonous to people', 'Each caterpillar will learn to avoid the gene'], right: 0,
      why: 'This is natural selection: any caterpillars that survive the protein breed. Farmers plant some non-GM cotton nearby to slow it down.' },
    { name: 'Omega-3 canola', area: 'Agriculture and health', gene: 'algae', host: 'canola',
      story: 'The omega-3 oil <b>DHA</b> is good for our hearts and brains. We get it from fish, but fish get it from the <b>tiny algae</b> at the start of their food chain. CSIRO wanted a farm crop to make it, so that fewer wild fish are caught.',
      geneHint: 'Fish don’t make most of their DHA. Follow the food chain back to its start.', hostHint: 'Choose the crop that farmers already press to get oil.',
      result: 'Canola seeds with genes from microalgae make DHA oil. It was approved to be grown in Australia in 2018.',
      ask: ['The canola will taste of fish', 'The oil will turn people into algae', 'Pollen could carry the new genes to other canola'], right: 2,
      why: 'Wind and bees move canola pollen. That matters to nearby farmers who sell non-GM canola, so regulators look at it before they approve a crop.' },
    { name: 'Chestnut trees', area: 'Conservation', gene: 'wheat', host: 'chestnut',
      story: 'About 100 years ago, a fungus killed billions of American chestnut trees. The fungus attacks the tree with an <b>acid</b>. Wheat makes an enzyme that <b>breaks down this acid</b>.',
      geneHint: 'Which living thing already has an enzyme that breaks down the acid?', hostHint: 'Which living thing needs protecting?',
      result: 'Trees with the wheat gene can survive the fungus better. The US farming department cleared one type in August 2026. People still disagree about planting it in wild forests.',
      ask: ['The trees will start to grow wheat', 'Once it spreads through a wild forest, it can’t easily be taken back', 'The wheat enzyme will make the trees grow faster than houses'], right: 1,
      why: 'A crop is harvested each year, but a wild tree lives for a long time and spreads by itself. So the evidence needs to be strong before it is planted.' },
  ];
  const api = { GENES, HOSTS, JOBS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GeneJobs = api;
})(typeof window !== 'undefined' ? window : globalThis);
