// Real examples for students to explain in the five steps used on the Stage 5 site (V, O, C, S, I).
// Each step: { options: [text...], right: index, hint: shown after a wrong choice }
// Sources for the figures are listed beside each case.
(function (root) {
  'use strict';
  const STEPS = [['V', 'Variation'], ['O', 'Over-production'], ['C', 'Competition'], ['S', 'Survival'], ['I', 'Inheritance']];
  const CASES = [
    {
      id: 'rabbits', name: 'Rabbits and a virus',
      story: 'In 1950 a deadly virus (myxoma) was released in Australia to control wild rabbits. At first it killed nearly every rabbit it infected. Within a few years, many more rabbits were surviving.',
      steps: [
        { options: ['The virus gave rabbits new genes to fight it', 'A few rabbits already had genes that helped them survive the virus', 'All the rabbits were the same'], right: 1, hint: 'Variation has to be there before the virus arrives. The virus does not hand out helpful genes.' },
        { options: ['Rabbits had many more young than could survive', 'Rabbits stopped having young when the virus came', 'Each rabbit had exactly one baby to replace it'], right: 0, hint: 'Think about how many young a pair of rabbits can have in a year.' },
        { options: ['The rabbits fought each other over who caught the virus', 'There was no struggle to survive', 'Rabbits struggled against disease, as well as for food and shelter'], right: 2, hint: 'Competition here means the struggle to stay alive. What was the biggest danger to these rabbits?' },
        { options: ['Resistant rabbits were more likely to survive and breed', 'Rabbits that tried hardest became resistant', 'The biggest rabbits always survived'], right: 0, hint: 'A rabbit cannot become resistant by trying. Which rabbits would the virus fail to kill?' },
        { options: ['Survivors taught their young to avoid the virus', 'Survivors passed on resistance genes, so resistance became more common over generations', 'Each rabbit slowly evolved during its life'], right: 1, hint: 'What do parents pass on to their young? And does one rabbit evolve, or the population?' },
      ],
      // Marshall and Fenner's work at Lake Urana, summarised in PMC5584459.
      data: { title: 'Rabbits killed by the same strain of virus (Lake Urana, NSW)', unit: '%', max: 100, bars: [['early on', 90], ['7 years later', 26]] },
      read: 'The same strain of virus killed 90% of rabbits caught at Lake Urana early on, but only 26% seven years later. The virus in this test was the same, so it was the <b>rabbits</b> that had changed. (Out in the wild, the virus changed too: milder strains spread better. That is why the scientists tested with the same strain each time.)',
    },
    {
      id: 'finches', name: 'Finches in a drought',
      story: 'In 1977 a drought hit a small Galápagos island. The small, soft seeds ran out. Mostly large, hard seeds were left, and many of the finches starved.',
      steps: [
        { options: ['Some finches already had deeper, stronger beaks than others', 'The drought made beaks grow deeper', 'Every finch had the same beak'], right: 0, hint: 'Look for a difference that was there before the drought.' },
        { options: ['Finches only laid eggs when seeds ran out', 'Finches laid exactly as many eggs as there was food for', 'More finches hatched than the island could feed'], right: 2, hint: 'Over-production means more young than can survive.' },
        { options: ['There was plenty of food for all', 'Finches competed for the few seeds that were left', 'Finches competed to grow the biggest beak'], right: 1, hint: 'What was in short supply?' },
        { options: ['Finches stretched their beaks by cracking hard seeds', 'Survival was only luck', 'Finches with deeper beaks could crack the hard seeds, so more of them survived'], right: 2, hint: 'A beak does not stretch with use. Which finches could eat what was left?' },
        { options: ['Survivors passed on genes for deeper beaks, so the next generation had deeper beaks on average', 'The young practised on hard seeds until their beaks grew', 'The next generation went straight back to the old average'], right: 0, hint: 'Beak depth is strongly affected by genes. What would the survivors pass on?' },
      ],
      // Peter and Rosemary Grant's data for medium ground finches, Daphne Major (teaching summary, D. Stratton, University of Vermont).
      data: { title: 'Average beak depth of medium ground finches (Daphne Major island)', unit: ' mm', max: 10, min: 9, bars: [['before drought', 9.3], ['survivors', 9.8], ['their young', 9.7]] },
      read: 'The average went from 9.3 mm to 9.8 mm because birds with thinner beaks <b>died</b>, not because any beak grew. The next generation averaged 9.7 mm. The change was <b>inherited</b>, so this is evolution. (Check the axis: it starts at 9 mm, so the bars make the change look bigger than it is.)',
    },
    {
      id: 'toads', name: 'Cane toads on the move',
      story: 'Cane toads were released in Queensland in 1935 and have been spreading ever since. Toads at the front of the spread have longer legs than toads in places settled long ago.',
      steps: [
        { options: ['All toads had the same legs', 'Toads grew longer legs because they wanted to travel', 'Some toads had slightly longer legs than others, partly because of their genes'], right: 2, hint: 'Wanting something does not change genes. What difference was already there?' },
        { options: ['A female toad lays thousands of eggs, far more than can survive', 'Toads lay a single egg each year', 'Toads at the front do not breed'], right: 0, hint: 'Cane toads are pests partly because of how fast they breed.' },
        { options: ['Toads race each other on purpose', 'Toads compete for food, water and space, and a new area has few toads in it', 'Toads have no competition anywhere'], right: 1, hint: 'What would a toad find plenty of in a place with no other toads?' },
        { options: ['Long-legged toads moved further, reached new areas first and bred there with each other', 'Short-legged toads turned into long-legged toads as they walked', 'Birds ate every short-legged toad'], right: 0, hint: 'Who gets to the front of the spread first? So who is there to breed with?' },
        { options: ['Young toads copied the way their parents walk', 'Each toad’s legs grew longer every year', 'Their young inherited genes for long legs, so toads at the front became faster over generations'], right: 2, hint: 'Think genes and generations, not copying.' },
      ],
      // Phillips et al. 2006, Nature 439, 803; Australian Research Council summary.
      data: { title: 'Speed of the toads’ spread across northern Australia', unit: ' km/year', max: 60, bars: [['1940s to 60s', 10], ['2000s', 50]] },
      read: 'The spread sped up from about 10 km a year to more than 50 km a year. Longer legs help to explain it. But careful: <b>climate and landscape also changed</b> along the way, so this graph on its own does not prove that legs were the only cause.',
    },
    {
      id: 'bacteria', name: 'Antibiotic resistance',
      story: 'A patient takes an antibiotic and feels better, but a few days later the infection is back. This time the same antibiotic does nothing.',
      steps: [
        { options: ['The patient’s body became resistant', 'By chance, a few bacteria already had a mutation that made them resistant', 'The antibiotic taught the bacteria to resist it'], right: 1, hint: 'It is the bacteria that are resistant, not the person. And the difference was there before the medicine.' },
        { options: ['Bacteria divide very quickly, making huge numbers', 'Bacteria do not reproduce inside people', 'Bacteria only divide when they are attacked'], right: 0, hint: 'Some bacteria can divide every 20 to 30 minutes.' },
        { options: ['Bacteria compete only with viruses', 'Bacteria work as a team to beat the antibiotic', 'Bacteria compete for food and space, and now the antibiotic is killing them too'], right: 2, hint: 'What makes it hard for a bacterium to stay alive in this patient?' },
        { options: ['All of them survived but were weaker', 'The antibiotic killed most bacteria, but the resistant ones survived', 'The antibiotic killed only the resistant ones'], right: 1, hint: 'Resistant means the antibiotic does not kill it.' },
        { options: ['The survivors divided and passed on the resistance gene, so soon most bacteria were resistant', 'The survivors warned the other bacteria', 'Resistance disappeared when the patient felt better'], right: 0, hint: 'With the others gone, who is left to reproduce?' },
      ],
      data: { title: 'A simple example (not real measurements): resistant bacteria', unit: '%', max: 100, bars: [['before', 8], ['just after antibiotic', 100], ['days later', 100]] },
      read: 'Before treatment 2 of 24 bacteria were resistant (8%). The antibiotic did not <b>make</b> any bacteria resistant. It removed all the others. "Just after", there are only 2 bacteria, but 100% of them are resistant. That is why antibiotics should only be used when they are needed.',
    },
  ];
  const api = { STEPS, CASES };
  if (typeof module !== 'undefined') module.exports = api; else root.SelectionCases = api;
})(typeof window !== 'undefined' ? window : this);
