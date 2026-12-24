// Digestion Lab. The facts and numbers behind the page. No drawing here.
// A meal is followed through seven stops. At each stop some of it is cut into small molecules, and some moves into the blood.
//
// Sources for the numbers used:
//   Surface area of the small intestine (2.5 cm wide, folds x1.57, villi x6.5, microvilli x13, about 30 m2):
//     Helander and Fandriks 2014, https://bionumbers.hms.harvard.edu/bionumber.aspx?id=111126
//   Water: 9 to 10 L a day enters the gut (food, drink and digestive juices), about 0.2 L leaves in faeces:
//     Brandis, Fluid Physiology 3.5 (LibreTexts)
//   Classroom model: The Kids Research Institute Australia, "Making poo" lesson plan.
// The shares cut up at each stop are rounded, sensible values, not measurements.
(function (root) {
  'use strict';

  // ---- organs ------------------------------------------------------------------------------------------------
  // tube: food passes through it. letter: the marker on the picture (mixed up on purpose, so that it gives nothing away).
  const ORGANS = [
    { k: 'mouth', name: 'Mouth', letter: 'F', tube: true, job: 'Teeth cut and crush food here, and saliva makes it wet.', more: 'Teeth break food into smaller pieces. Saliva wets it, and starts to cut up starch.' },
    { k: 'oeso', name: 'Oesophagus', letter: 'C', tube: true, job: 'Muscles squeeze food along this tube, down to the stomach.', more: 'You say it “uh-SOFF-a-gus”. Some people call it the food pipe. The squeezing is called peristalsis.' },
    { k: 'stomach', name: 'Stomach', letter: 'H', tube: true, job: 'This stretchy bag churns food and mixes it with acid.', more: 'The acid kills most germs. An enzyme here starts to cut up protein.' },
    { k: 'small', name: 'Small intestine', letter: 'A', tube: true, job: 'Most food is cut up here, and it goes into the blood here.', more: 'It is about 6 metres long when it is stretched out. It is “small” because it is narrow.' },
    { k: 'large', name: 'Large intestine', letter: 'J', tube: true, job: 'This wide tube takes back water. Helpful bacteria live here.', more: 'It is about 1.5 metres long, but much wider than the small intestine.' },
    { k: 'rectum', name: 'Rectum', letter: 'B', tube: true, job: 'Faeces (poo) are stored here until you go to the toilet.', more: 'When it stretches, nerves tell your brain that it is time to go.' },
    { k: 'anus', name: 'Anus', letter: 'G', tube: true, job: 'This is the opening where faeces leave the body.', more: 'A ring of muscle keeps it closed until you choose to open it.' },
    { k: 'liver', name: 'Liver', letter: 'D', tube: false, job: 'This large organ makes bile, which helps you to digest fat.', more: 'It does hundreds of other jobs too, such as storing glucose and cleaning the blood.' },
    { k: 'gall', name: 'Gall bladder', letter: 'I', tube: false, job: 'This small green bag stores bile until you eat.', more: 'It squeezes bile into the small intestine when a fatty meal arrives.' },
    { k: 'pancreas', name: 'Pancreas', letter: 'E', tube: false, job: 'This organ makes most of your digestive enzymes, and sends them to the small intestine.', more: 'Its enzymes cut up starch, protein and fat.' },
  ];
  const organ = k => ORGANS.find(o => o.k === k);
  const PATH = ORGANS.filter(o => o.tube).map(o => o.k), HELPERS = ORGANS.filter(o => !o.tube).map(o => o.k);

  // ---- the digestion model -------------------------------------------------------------------------------------
  const STOPS = [['mouth', 'Mouth'], ['oeso', 'Oesophagus'], ['stomach', 'Stomach'], ['si1', 'Small intestine (start)'], ['si2', 'Small intestine (rest)'], ['large', 'Large intestine'], ['out', 'Faeces']];
  const HEALTHY = { pancreas: 1, bile: 1, villi: 1, lactase: 1, colon: 1 };
  // The share of what is left that is cut into small molecules at each stop.
  const CUT = {
    starch: { mouth: 0.05, si1: 0.6, si2: 0.95 }, protein: { stomach: 0.15, si1: 0.6, si2: 0.92 }, fat: { si1: 0.5, si2: 0.94 },
    lactose: { si2: 0.97 }, fibre: {}, water: {}, glucose: {},
  };
  const SMALL = ['water', 'glucose']; // already small enough
  // How much of a cut depends on juices from the pancreas or the liver.
  function cutShare(nut, stop, c) {
    const f = CUT[nut][stop] || 0;
    if (nut === 'lactose') return f * c.lactase;
    if (stop !== 'si1' && stop !== 'si2') return f;
    const p = nut === 'starch' ? 0.35 + 0.65 * c.pancreas : nut === 'protein' ? 0.3 + 0.7 * c.pancreas : 0.1 + 0.9 * c.pancreas;
    return f * p * (nut === 'fat' ? 0.3 + 0.7 * c.bile : 1);
  }
  function soakShare(nut, stop, c) {
    if (stop === 'si1') return 1 - Math.exp(-0.35 * c.villi);
    if (stop === 'si2') return 1 - Math.exp(-(nut === 'water' ? 1.9 : 4) * c.villi);
    if (stop === 'large') return nut === 'water' ? 0.9 * c.colon : 0;
    return 0;
  }
  // Follow 100 parts of one nutrient. Returns, for each stop, { big, small, blood } after that stop, adding to 100.
  function follow(nut, cond) {
    const c = Object.assign({}, HEALTHY, cond);
    let big = SMALL.includes(nut) ? 0 : 100, small = 100 - big, blood = 0;
    return STOPS.map(([stop]) => {
      const cut = big * cutShare(nut, stop, c); big -= cut; small += cut;
      const soak = small * soakShare(nut, stop, c); small -= soak; blood += soak;
      return { stop, cut, soak, big, small, blood };
    });
  }
  const absorbed = (nut, cond) => { const r = follow(nut, cond); return r[r.length - 1].blood; };
  // Where the first and biggest changes happen (used to mark predictions).
  const PLACE = { mouth: 'mouth', oeso: 'oeso', stomach: 'stomach', si1: 'small', si2: 'small', large: 'large', out: 'out' };
  function firstCut(nut) { const s = follow(nut).find(x => x.cut > 0.5); return s ? PLACE[s.stop] : 'none'; }
  function mainSoak(nut) {
    const sum = {}; follow(nut).forEach(s => { sum[PLACE[s.stop]] = (sum[PLACE[s.stop]] || 0) + s.soak; });
    const best = Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0]; return sum[best] > 0.5 ? best : 'none';
  }

  // ---- foods to track ------------------------------------------------------------------------------------------
  const FOODS = [
    { k: 'starch', food: 'Bread', nut: 'Starch', small: 'glucose', what: 'Bread is mostly starch. Starch is a long chain of glucose molecules.',
      cutWhy: 'Saliva has an enzyme that cuts starch, so it starts in the mouth. Most of it is cut later, in the small intestine.', soakWhy: 'Once it is glucose, it is small enough to pass through the wall of the small intestine.',
      try: 'Chew plain bread for a minute. It starts to taste sweeter, because saliva is cutting the starch into sugar.' },
    { k: 'protein', food: 'Chicken', nut: 'Protein', small: 'amino acids', what: 'Chicken is mostly protein. Protein is a long, folded chain of amino acids.',
      cutWhy: 'Saliva can’t cut protein. The stomach has the first enzyme that can.', soakWhy: 'Protein is cut into amino acids, and they pass into the blood in the small intestine.',
      try: 'Your body joins amino acids together again to build its own proteins, such as muscle and hair.' },
    { k: 'fat', food: 'Butter', nut: 'Fat', small: 'fatty acids', what: 'Butter is mostly fat. Fat doesn’t mix with water, so it sticks together in blobs.',
      cutWhy: 'Hardly any fat is cut up until the small intestine. Bile splits the blobs into tiny drops there, and an enzyme from the pancreas does the cutting.', soakWhy: 'The small pieces go through the villi. Most of them travel in the lymph vessels first, and then join the blood.',
      try: 'Bile works like dishwashing liquid on a greasy plate.' },
    { k: 'fibre', food: 'Celery strings', nut: 'Fibre', small: '', what: 'The strings in celery are fibre. Fibre is the tough part of plants.',
      cutWhy: 'Humans don’t make an enzyme that can cut fibre, so it stays whole.', soakWhy: 'It is too big to get through the wall, so it goes all the way and leaves in faeces. Bacteria in the large intestine do feed on some of it.',
      try: 'Fibre isn’t useless. It gives the muscles something to push, so that everything keeps moving.' },
    { k: 'water', food: 'A glass of water', nut: 'Water', small: 'water', what: 'Water molecules are tiny.',
      cutWhy: 'Water is already small enough. Nothing needs to be cut.', soakWhy: 'Surprise! Most of the water is taken in by the small intestine. The large intestine takes back most of what is left.',
      try: 'Your body adds about 7 litres of juices to your food each day, and it takes nearly all of that water back.' },
    { k: 'glucose', food: 'A glucose lolly', nut: 'Glucose', small: 'glucose', what: 'Some lollies are made of pure glucose. It is one single sugar molecule.',
      cutWhy: 'Glucose is already small. There is nothing to cut.', soakWhy: 'It can go through the wall of the small intestine straight away.',
      try: 'This is why athletes use glucose for fast energy, and why bread gives you energy more slowly.' },
  ];
  const CUT_AT = [['mouth', 'In the mouth'], ['stomach', 'In the stomach'], ['small', 'In the small intestine'], ['none', 'Nowhere: it is never cut up']];
  const SOAK_AT = [['stomach', 'In the stomach'], ['small', 'In the small intestine'], ['large', 'In the large intestine'], ['none', 'It never gets into the blood']];

  // ---- villi -----------------------------------------------------------------------------------------------------
  const TUBE = { wide: 0.025, long: 2.91 }; // metres, in a living person (it stretches to about 6 m)
  const WALLS = [
    { k: 'flat', name: 'A flat wall', times: 1, note: 'Smooth, like the inside of a hose.' },
    { k: 'folds', name: 'Add folds', times: 1.57, note: 'The wall is folded, like a curtain.' },
    { k: 'villi', name: 'Add villi', times: 6.5, note: 'Tiny “fingers”, about 1 mm tall, cover every fold.' },
    { k: 'micro', name: 'Add microvilli', times: 13, note: 'Every cell on every villus has its own tiny fingers.' },
  ];
  const flatArea = Math.PI * TUBE.wide * TUBE.long;
  const wallTimes = i => WALLS.slice(0, i + 1).reduce((a, w) => a * w.times, 1), wallArea = i => flatArea * wallTimes(i);
  const caught = i => Math.round(100 * (1 - Math.exp(-0.022 * wallTimes(i)))); // of 100 nutrients that float past

  // ---- mystery patients ---------------------------------------------------------------------------------------------
  // Every patient chooses from the same list of causes, so the evidence has to decide.
  const CAUSES = [['villi', 'The villi are damaged and flat'], ['lactase', 'One enzyme is missing, so milk sugar isn’t cut up'], ['bile', 'Bile can’t reach the small intestine'], ['pancreas', 'Enzymes from the pancreas can’t get out'], ['watery', 'The large intestine takes back too little water'], ['slow', 'The large intestine takes back too much water']];
  const PATIENTS = [
    { k: 'watery', who: 'Priya', cond: { colon: 0.15, villi: 0.6 }, scene: 'watery', show: 'water',
      story: 'Priya, 12, caught a stomach bug at camp. Since last night she has been to the toilet nine times. She is thirsty and dizzy.',
      tests: { look: 'The lining of the intestines is red and sore. Food rushes past.', toilet: 'Faeces are almost all water.', diary: 'She was well until yesterday. Four friends from her cabin are also sick.' },
      wrong: { slow: 'Then her faeces would be hard and dry. Look at the toilet test.', villi: 'Damaged villi cause problems for months. Priya was well until yesterday.', other: 'Look at the toilet test. What is she losing?' },
      name: 'Gastroenteritis (“gastro”)', why: 'A germ has irritated her intestines. Food moves too fast, and the water isn’t taken back.',
      ask: 'Why does Priya feel dizzy?', opts: [['Her body has lost a lot of water', true, 'Yes. Blood is mostly water. If she loses too much, less blood reaches her brain.'], ['Her stomach is empty', false, 'She may be hungry, but look at what she is losing the most of.'], ['The germ is in her brain', false, 'The germ is in her intestines. What is her whole body short of?']],
      help: 'She takes small sips of a rehydration drink (water with some salts and glucose). Most people get better in a few days. Washing hands stops it from spreading.' },
    { k: 'villi', who: 'Lachlan', cond: { villi: 0.18 }, scene: 'flatvilli', show: 'starch',
      story: 'Lachlan, 13, eats a lot, but he is always tired. He isn’t growing as fast as before. His stomach hurts after toast, pasta or pizza.',
      tests: { look: 'The wall of the small intestine is nearly smooth.', toilet: 'There is starch, protein and fat in his faeces, even though they were cut up properly.', diary: 'The bad days are the days with bread, pasta or cake. A blood test shows that he is low in iron.' },
      wrong: { pancreas: 'His food was cut up properly. The problem comes after that.', lactase: 'Milk isn’t in his diary. Which foods are?', other: 'Look at the close-up. What should the wall look like?' },
      name: 'Coeliac disease', why: 'When he eats gluten (a protein in wheat, rye and barley), his immune system attacks his own villi. They become flat.',
      ask: 'Lachlan eats plenty. Why is he tired?', opts: [['Less glucose and iron gets into his blood', true, 'Yes. Flat villi have much less surface, so his cells don’t get enough glucose, and his blood is short of iron.'], ['His stomach is too small', false, 'His stomach is fine. Look at the close-up of the small intestine.'], ['Gluten makes everybody tired', false, 'Gluten is safe for most people. In Lachlan it sets off his immune system.']],
      help: 'He must stop eating gluten for life. Then the villi grow back. About 1 in 70 Australians has coeliac disease, and many don’t know.' },
    { k: 'slow', who: 'Mr Costa', cond: {}, scene: 'slow', show: 'none',
      story: 'Mr Costa, 58, drives a truck. He sits all day, eats mostly pies and white bread, and doesn’t drink much water. He hasn’t been to the toilet for five days.',
      tests: { look: 'Hard lumps are moving very slowly through the large intestine.', toilet: 'Faeces are dry, hard and difficult to push out.', diary: 'He eats almost no fruit, vegetables or wholegrain bread.' },
      wrong: { watery: 'Then his faeces would be runny. His are dry and hard.', other: 'His food is cut up and taken in normally. Look at the last part of the journey.' },
      name: 'Constipation', why: 'There is little fibre for the muscles to push, so everything moves slowly. The large intestine has extra time, so it takes out too much water.',
      ask: 'Fibre isn’t digested. So why would it help him?', opts: [['It adds bulk and holds water, so the muscles can push', true, 'Yes. Softer, bulkier faeces move along more easily.'], ['It gives him glucose for energy', false, 'We can’t cut fibre into glucose. It stays in the tube. How could that be useful?'], ['It kills the bacteria in his intestines', false, 'The bacteria like fibre! Some of them feed on it.']],
      help: 'He eats more fruit, vegetables and wholegrains, drinks more water, and goes for a walk every day.' },
    { k: 'lactase', who: 'Mei', cond: { lactase: 0.08 }, scene: 'gas', show: 'lactose',
      story: 'Mei, 15, gets cramps, gas and runny faeces about an hour after a milkshake. She feels fine at other times.',
      tests: { look: 'The villi look normal. Bacteria in the large intestine are making lots of gas.', toilet: 'There is milk sugar in the sample. Starch, protein and fat are normal.', diary: 'Milk and ice cream cause trouble. Hard cheese, bread and nuts don’t.' },
      wrong: { villi: 'The villi look normal, and starch and protein are getting in. Only one thing isn’t.', bile: 'Bile helps with fat. Her fat test is normal.', pancreas: 'Those enzymes cut starch, protein and fat. All three are normal.', other: 'Look at the food diary. What do the bad days have in common?' },
      name: 'Lactose intolerance', why: 'Milk sugar (lactose) must be cut in two before it can get into the blood. Mei makes very little of the enzyme that does this.',
      ask: 'Where does the gas come from?', opts: [['Bacteria in her large intestine feed on the milk sugar', true, 'Yes. The sugar wasn’t cut up or taken in, so it reached the bacteria. They ate it and made gas.'], ['She swallowed bubbles in the milkshake', false, 'She has the same problem with ice cream. What lives in the large intestine?'], ['Her stomach acid is boiling', false, 'Acid in the stomach doesn’t boil. What lives in the large intestine?']],
      help: 'She has less milk, or buys lactose-free milk (the enzyme has already been added). She can also take the enzyme as a tablet. Most adults in the world make less of this enzyme as they grow up.' },
    { k: 'bile', who: 'Mrs Haddad', cond: { bile: 0.05 }, scene: 'stone', show: 'fat',
      story: 'Mrs Haddad, 46, gets a terrible pain under her right ribs after fish and chips. Today her skin and eyes look a little yellow.',
      tests: { look: 'A small stone is stuck in the tube that joins the gall bladder to the small intestine.', toilet: 'Faeces are pale and greasy, and they float. Starch and protein are normal.', diary: 'The pain comes after fatty meals. She feels fine after fruit, rice or lentils.' },
      wrong: { pancreas: 'Close, because both cause fat problems. But then starch and protein would be affected too, and hers are normal.', villi: 'Then starch and protein would be affected too. Only her fat is.', other: 'Which nutrient is not being digested? What helps with that one?' },
      name: 'A gallstone', why: 'The stone blocks the bile. Without bile, fat stays in big blobs, and the enzyme can’t reach most of it.',
      ask: 'Doctors may take out her gall bladder. What will happen?', opts: [['She can still digest fat, because her liver makes the bile', true, 'Yes. The gall bladder only stores bile. Without it, bile drips straight from the liver into the small intestine.'], ['She will never digest fat again', false, 'Which organ makes the bile? Is that the one being taken out?'], ['Food will fall out of the gap', false, 'Food never goes through the gall bladder. It is a helper organ.']],
      help: 'Doctors remove the stone, and often the gall bladder too. Most people then eat normally.' },
    { k: 'pancreas', who: 'Tom', cond: { pancreas: 0.05 }, scene: 'mucus', show: 'fat',
      story: 'Tom, 9, was born with cystic fibrosis. His body makes mucus that is thick and sticky. He eats huge meals, but he finds it hard to put on weight.',
      tests: { look: 'Thick mucus blocks the tube from the pancreas.', toilet: 'There is a lot of fat in his faeces, and some starch and protein. None of it has been cut up properly.', diary: 'It happens with every meal, whatever he eats.' },
      wrong: { bile: 'Close. That would explain the fat, but starch and protein are not being cut up either.', villi: 'With flat villi, food is cut up but not taken in. Tom’s food isn’t being cut up.', lactase: 'It happens with every meal, not only with milk.', other: 'Which organ makes most of the enzymes?' },
      name: 'Cystic fibrosis, in the pancreas', why: 'Enzymes from the pancreas can’t get through the mucus. Large molecules stay large, so they can’t get into the blood.',
      ask: 'Which treatment would help the most at each meal?', opts: [['Capsules that contain enzymes', true, 'Yes. The capsules do the job that his pancreas can’t.'], ['Capsules that contain fibre', false, 'Fibre can’t cut up his food. What is he missing?'], ['Eating less fat', false, 'He needs the energy in fat. There is a way to help him digest it.']],
      help: 'He swallows enzyme capsules with every meal and snack. Cystic fibrosis affects his lungs too, because the same mucus blocks his airways.' },
  ];

  // ---- the classroom model -------------------------------------------------------------------------------------------
  // Each part: three things to choose from. [key, label, what happens, right?]
  const PARTS = [
    { k: 'teeth', part: 'Teeth', need: 'Something that turns crackers and banana into small pieces.', opts: [['fork', 'A fork, to mash', 'The fork squashes the food into small pieces, like teeth do.', true], ['sieve', 'A sieve', 'Whole crackers just sit in the sieve. Nothing is crushed.'], ['funnel', 'A funnel', 'The lumps get stuck in the neck of the funnel. Nothing is crushed.']] },
    { k: 'bag', part: 'Stomach', need: 'Something that holds food while you squeeze and churn it.', opts: [['zip', 'A zip-lock bag', 'You can squeeze it from outside, and it doesn’t leak.', true], ['jar', 'A glass jar', 'It holds the food, but its walls can’t squeeze. A stomach is a bag of muscle.'], ['paper', 'A paper bag', 'It gets wet, and then it tears. A stomach must hold liquid.']] },
    { k: 'juice', part: 'Stomach juice', need: 'A liquid that is a safe, weak acid.', opts: [['vinegar', 'Vinegar', 'It is a weak acid, so it is a good stand-in for stomach acid.', true], ['water', 'Water', 'Water makes the food runny, but it isn’t an acid.'], ['oil', 'Cooking oil', 'The oil floats on top. It isn’t an acid, and it doesn’t mix.']] },
    { k: 'gut', part: 'Small intestine', need: 'A long tube that lets liquid out, but keeps lumps in.', opts: [['stocking', 'One leg of a stocking', 'The tiny holes let liquid through, and the lumps stay inside.', true], ['hose', 'A piece of garden hose', 'It is the right shape, but nothing can get out through the wall. No food would reach the blood!'], ['net', 'A net bag for onions', 'The holes are too big. The lumps fall straight out.']] },
    { k: 'towel', part: 'Large intestine', need: 'Something that takes water out of what is left.', opts: [['paper', 'Paper towels', 'They soak up water, and the leftovers get drier and firmer.', true], ['plastic', 'Plastic wrap', 'Plastic doesn’t soak up any water. The leftovers stay wet.'], ['cup', 'A cup of water', 'This adds water. The large intestine takes water away.']] },
    { k: 'end', part: 'Rectum and anus', need: 'Something that holds the leftovers, with a small opening.', opts: [['hole', 'A paper cup with a hole in the base', 'You can push the leftovers out through the hole.', true], ['lid', 'A box with a lid', 'It stores the leftovers, but there is no way out.'], ['colander', 'A colander', 'It has dozens of openings. You only need one!']] },
  ];
  // Judge the model: is each statement something it shows well, or something it gets wrong or leaves out?
  const JUDGE = [
    ['Hands squeeze the bag, so the food is churned.', 'well', 'Stomach muscles churn food in the same way.'],
    ['Liquid passes through the stocking, but lumps can’t.', 'well', 'Only small molecules can pass through the wall of the real small intestine.'],
    ['Vinegar cuts big molecules into small ones.', 'poor', 'Vinegar makes the food soft, but it has no enzymes. The starch is still starch. This is the biggest thing that the model leaves out.'],
    ['The stocking has villi on the inside.', 'poor', 'The stocking is smooth. A real small intestine has millions of villi.'],
    ['The leftovers get drier near the end.', 'well', 'The large intestine takes water back.'],
    ['The liquid that comes out is carried away by blood.', 'poor', 'In the model it drips into a tray. In your body, blood carries nutrients to every cell.'],
    ['Food goes through the parts in the right order.', 'well', 'Mouth, stomach, small intestine, large intestine, rectum, anus. (We skipped the oesophagus. Did you notice?)'],
    ['The model takes the same time as real digestion.', 'poor', 'The model takes about 10 minutes. The real journey usually takes 1 to 3 days.'],
  ];
  const IMPROVE = [
    ['villi', 'It has no villi', 'Sew or tape loops of wool inside the tube, or line it with a fluffy towel. Then test it: does more liquid come out in the same time?'],
    ['blood', 'It has no blood', 'Wrap a thin plastic tube of red water around the stocking to show the blood. To make it better still, think about how the nutrients would get in.'],
    ['enzyme', 'It has no enzymes', 'Start with a chain of paper clips. Your hands are the enzymes, and they take the chain apart. Only single clips fit through the holes.'],
    ['helpers', 'It has no liver or pancreas', 'Add a small bottle that squirts dishwashing liquid (bile) into the start of the stocking. Add some oil to the food to see what it does.'],
  ];

  const api = { ORGANS, organ, PATH, HELPERS, STOPS, HEALTHY, follow, absorbed, firstCut, mainSoak, FOODS, CUT_AT, SOAK_AT, WALLS, TUBE, wallTimes, wallArea, caught, CAUSES, PATIENTS, PARTS, JUDGE, IMPROVE };
  if (typeof module !== 'undefined') module.exports = api; else root.GutModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
