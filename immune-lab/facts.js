// Real numbers per 1000 people, from the Australian Immunisation Handbook table
// "Comparison of the effects of diseases and the side effects of vaccines" (checked December 2026).
(function (root) {
  'use strict';
  const REAL = {
    measles: { name: 'Measles', who: 'children', vaccine: 'MMR vaccine',
      ask: ['Out of 1000 children with measles, about how many get pneumonia (a serious lung infection)?', [7, 67, 400], 67, 'About 1 in 15.'],
      disease: [[67, 'pneumonia', '#ff9f43'], [1, 'swelling of the brain', '#ff4d6d']], base: 'fever and rash',
      jab: [[100, 'sore arm or fever', '#ffd166'], [50, 'a rash that you can’t pass on', '#7fd6e0']],
      note: 'About 1 child in 10 with that brain swelling dies. After the first vaccine dose, a short-term drop in the cells that help blood to clot happens in about 1 child in 20 000 to 30 000. That is too rare to show here.' },
    cough: { name: 'Whooping cough', who: 'babies under 6 months', vaccine: 'whooping cough vaccine',
      ask: ['Out of 1000 babies under 6 months with whooping cough, about how many die?', [0, 8, 80], 8, 'About 1 in 125.'],
      disease: [[8, 'die', '#ff4d6d']], base: 'weeks of severe coughing', jab: [[100, 'sore arm or leg, or fever', '#ffd166']],
      note: 'Babies are too young to be fully protected by their own vaccines. This is why the vaccine is recommended in pregnancy: antibodies pass from parent to baby.' },
    tetanus: { name: 'Tetanus', who: 'people', vaccine: 'tetanus vaccine',
      ask: ['You recover from tetanus. Are you now immune to it?', ['Yes, for life', 'Yes, for a year', 'No'], 'No', 'The poison (toxin) that causes tetanus is so strong that the tiny amount in your body is too little for your immune system to learn from. People have caught it twice.'],
      disease: [[20, 'die', '#ff4d6d']], base: 'painful muscle spasms', jab: [[100, 'sore arm or fever', '#ffd166']],
      note: 'The vaccine contains a harmless version of the toxin, in a big enough dose to learn from. Here the vaccine teaches your body something that the disease does not.' },
    pox: { name: 'Chickenpox', who: 'children', vaccine: 'chickenpox vaccine',
      ask: ['This vaccine holds a weakened virus. Out of 1000 children who have it, about how many get a mild rash?', [0, 40, 500], 40, 'About 3 to 5 in every 100.'],
      disease: [], base: 'fever and an itchy rash', jab: [[200, 'sore arm or fever', '#ffd166'], [40, 'a mild rash', '#7fd6e0']],
      note: 'About 1 person in 100 000 with chickenpox gets swelling of the brain. The virus also hides in nerves for life and can come back as shingles. Weakened vaccines aren’t given to people with a very weak immune system.' },
  };
  const api = { REAL, SOURCE: 'https://immunisationhandbook.health.gov.au/resources/handbook-tables/table-comparison-of-the-effects-of-diseases-and-the-side-effects-of' };
  if (typeof module !== 'undefined') module.exports = api; else root.ImmuneFacts = api;
})(typeof window !== 'undefined' ? window : globalThis);
