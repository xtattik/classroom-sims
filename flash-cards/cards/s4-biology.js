// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 4 Biology starter questions, written from the Stage 4 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, table } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Biology', S = 4;

  unit({ id: 's4-living-things', stage: S, branch: B, title: 'Living things', page: 'biology/living-things/', cards: [
    recall('What does <b>MRS GREN</b> stand for?', '<b>M</b>ovement, <b>R</b>espiration, <b>S</b>ensitivity,', '<b>G</b>rowth, <b>R</b>eproduction, <b>E</b>xcretion, <b>N</b>utrition.', 'All living things do all seven.'),
    recall('What is the difference between <b>dead</b> and <b>non-living</b>?', 'Dead: it was <b>once alive</b>, like a wooden chair.', 'Non-living: it was <b>never alive</b>, like a rock.'),
    recall('What is every living thing made of?', '<b>Cells.</b>', 'Some have just one cell. You have about 30 trillion.'),
    recall('What do <b>unicellular</b> and <b>multicellular</b> mean? Give an example of each.', 'Unicellular: made of <b>one cell</b>, like bacteria or yeast.', 'Multicellular: made of <b>many cells</b>, like a dog or a gum tree.'),
    recall('What is <b>excretion</b>?', 'Getting rid of <b>waste made by the body’s cells</b>.', 'Example: breathing out carbon dioxide.'),
    explain('Respiration and breathing are not the same thing. What is the difference?', 'Breathing moves <b>air in and out</b> of the lungs.', 'Respiration happens <b>inside cells</b>. It releases energy from food.'),
    explain('A fire moves, grows and “feeds”. Why isn’t it alive?', 'It is <b>not made of cells</b>.', 'Something must pass <b>all</b> of the tests, not just some of them.'),
    explain('A car moves, uses fuel and gives off waste. Name two reasons it is not alive.', 'It is not made of <b>cells</b>.', 'It can’t <b>reproduce</b> or grow.'),
    explain('A dry seed sits in a packet for a year and does nothing. Is it alive?', '<b>Yes.</b> It is dormant, which means resting.', 'It is made of cells, and it will grow when it gets water.'),
    explain('Plants don’t walk around. How do they show movement and sensitivity?', 'Movement: they turn towards <b>light</b>, and flowers open and close.', 'Sensitivity: they respond to light, water and gravity.'),
    explain('A mule can’t have babies. Is it still a living thing?', '<b>Yes.</b> It is made of living cells and does all the other life processes.', 'Its cells still reproduce when it grows and heals.'),
    explain('Why do scientists argue about whether a <b>virus</b> is alive?', 'It is <b>not made of cells</b>.', 'It can only make copies of itself <b>inside a living cell</b>.'),
    explain('Is a wool jumper living, dead or non-living? Explain.', '<b>Dead.</b> The wool grew on a sheep, so it came from a living thing.', 'It does not do any life processes now.'),
    calc(r => { const list = [['a mushroom', 'living'], ['a gum tree', 'living'], ['yeast', 'living'], ['a wooden desk', 'dead'], ['a fallen leaf', 'dead'], ['a leather belt', 'dead'], ['a glass window', 'non-living'], ['a river', 'non-living'], ['a robot', 'non-living'], ['a cloud', 'non-living']], p = r.shuffle(list).slice(0, 4); return [`Sort these into living, dead and non-living: <b>${p.map(x => x[0]).join(', ')}</b>.`, ...['living', 'dead', 'non-living'].map(k => [k, p.filter(x => x[1] === k).map(x => x[0]).join(', ')]).filter(x => x[1]).map(([k, v]) => `<b>${k[0].toUpperCase() + k.slice(1)}:</b> ${v}`)]; }),
    calc(r => { const p = r.pick([['A plant bends towards a window.', 'Sensitivity', 'It responds to light.'], ['A dog has a litter of puppies.', 'Reproduction', 'It makes more dogs.'], ['A kangaroo eats grass.', 'Nutrition', 'It takes in food.'], ['You breathe out carbon dioxide.', 'Excretion', 'Your body gets rid of waste made by your cells.'], ['A tadpole gets bigger.', 'Growth', 'It makes more cells.'], ['A muscle cell releases energy from sugar.', 'Respiration', 'Cells release energy from food.'], ['You blink when dust flies at your eye.', 'Sensitivity', 'You respond to a change around you.']]); return [`Which life process is this? “${p[0]}”`, `<b>${p[1]}</b>`, p[2]]; }),
    calc(r => { const h = r.int(2, 5); return [`One bacterium splits into 2 every 20 minutes. How many are there after ${h * 20} minutes?`, `${h * 20} ÷ 20 = ${h} splits`, `Double each time: 1, ${Array.from({ length: h }, (_, i) => 2 ** (i + 1)).join(', ')}`, `<b>${2 ** h} bacteria</b>`]; })
  ] });

  unit({ id: 's4-cells', stage: S, branch: B, title: 'Cells', page: 'biology/cells/', cards: [
    recall('What are the three ideas in <b>cell theory</b>?', '1. All living things are made of <b>one or more cells</b>.', '2. The cell is the <b>basic unit of life</b>.', '3. All cells come from <b>other cells</b>.'),
    recall('What do the <b>nucleus</b> and the <b>mitochondria</b> do?', 'Nucleus: holds the <b>DNA</b> and controls the cell.', 'Mitochondria: release <b>energy</b> from food.'),
    recall('What do the <b>cell membrane</b> and the <b>ribosomes</b> do?', 'Membrane: controls what goes <b>in and out</b>.', 'Ribosomes: make <b>proteins</b>.'),
    recall('Name three parts that a plant cell has and an animal cell doesn’t.', '<b>Cell wall</b>, <b>chloroplasts</b> and a <b>large vacuole</b>.'),
    recall('What do <b>chloroplasts</b> do?', 'They use light to make food (<b>photosynthesis</b>).', 'They are green, because they contain chlorophyll.'),
    recall('Put the stages of <b>mitosis</b> in order: telophase, anaphase, prophase, metaphase.', '<b>Prophase, metaphase, anaphase, telophase</b>', 'The result is two identical cells.'),
    recall('What is <b>mitosis</b> for?', '<b>Growth</b> and <b>repair</b>.', 'One cell makes two identical daughter cells.'),
    explain('Why does a plant cell keep its shape better than an animal cell?', 'It has a stiff <b>cell wall</b> around the membrane.', 'Its full <b>vacuole</b> also pushes outwards on the wall.'),
    explain('Cells in an onion bulb have no chloroplasts. Why not?', 'The bulb grows <b>underground</b>, where there is no light.', 'Chloroplasts need light, so they would be no use there.'),
    explain('How does the shape of a <b>root hair cell</b> suit its job?', 'It has a long, thin hair, which gives it a <b>large surface area</b>.', 'So it can take in more <b>water and minerals</b>.'),
    explain('Why do <b>muscle cells</b> have lots of mitochondria?', 'Muscles need a lot of <b>energy</b> to move.', 'Mitochondria release that energy from food.'),
    explain('Red blood cells have no nucleus. How does this help them?', 'It leaves more room for <b>haemoglobin</b>, which carries oxygen.'),
    explain('Your skin cells and your nerve cells have the same DNA. How can they look so different?', 'They <b>use different parts</b> of the same DNA.', 'Becoming a special type of cell is called <b>differentiation</b>.'),
    explain('Which microscope lens do you start with, and why?', 'The <b>lowest power</b> objective.', 'It shows the biggest area, so the specimen is easier to find and focus.'),
    explain('How is a <b>bacterial cell</b> different from an animal cell?', 'It has <b>no nucleus</b>. Its DNA floats in the cytoplasm.', 'It is also much smaller, and it has a cell wall.'),
    calc(r => { const o = r.pick([4, 10, 40]), e = r.pick([10, 15]); return [`The eyepiece is ×${e} and the objective is ×${o}. What is the total magnification?`, `eyepiece × objective = ${e} × ${o}`, `<b>×${e * o}</b>`]; }),
    calc(r => { const o = r.pick([4, 10, 40]); return [`The total magnification is ×${o * 10}. The eyepiece is ×10. Which objective lens is in use?`, `${o * 10} ÷ 10 = ${o}`, `The <b>×${o}</b> objective`]; }),
    calc(r => { const n = r.pick([4, 5, 8, 10]), s = r.pick([0.05, 0.1, 0.2]); return [`The field of view is ${num(n * s)} mm wide. ${n} cells fit across it. How wide is one cell?`, `field width ÷ number of cells = ${num(n * s)} ÷ ${n}`, `<b>${s} mm</b>, which is ${num(s * 1000)} micrometres`]; })
  ] });

  unit({ id: 's4-classification', stage: S, branch: B, title: 'Classification', page: 'biology/classification/', cards: [
    recall('Put these in order from the biggest group to the smallest: genus, class, kingdom, species, order, phylum, family.', '<b>Kingdom, phylum, class, order, family, genus, species</b>'),
    recall('Name the <b>five kingdoms</b>.', 'Animals, plants, fungi, protists and monera (bacteria).'),
    recall('Why do scientists <b>classify</b> living things? Give two reasons.', 'To <b>identify</b> and name them clearly.', 'To see how they are <b>related</b>.', 'Other answers are possible.'),
    recall('The red kangaroo is <i>Macropus rufus</i>. What does each word tell you?', '<i>Macropus</i> is the <b>genus</b>. It starts with a capital letter.', '<i>rufus</i> is the <b>species</b>. It is all lower case.'),
    recall('What is a <b>dichotomous key</b>?', 'A set of questions that each have <b>two choices</b>.', 'You follow the answers until you know what the living thing is.'),
    recall('Name two features that all <b>mammals</b> have.', 'They have <b>fur or hair</b>.', 'They feed their young on <b>milk</b>.'),
    explain('Why do scientists use <b>scientific names</b> instead of common names?', 'One animal can have many common names, and one common name can mean many animals.', 'A scientific name is the <b>same all over the world</b>.'),
    explain('A platypus lays eggs. Why is it still a mammal?', 'It has <b>fur</b> and makes <b>milk</b> for its young.', 'Mammals that lay eggs are called monotremes.'),
    explain('Mushrooms grow in the ground like plants. Why aren’t they plants?', 'They have <b>no chloroplasts</b>, so they can’t make their own food.', 'They are fungi. Their cell walls are made of chitin.'),
    explain('“Is it big?” Why is this a poor question for a key? Write a better one.', 'People don’t agree on what “big” means.', 'Better: <b>“Is it longer than 30 cm?”</b> Everyone gets the same answer.'),
    explain('Scientists sometimes move a species into a new group. Why?', 'They find <b>new evidence</b>, such as DNA.', 'DNA can show that two species are closer than they look, or further apart.'),
    explain('The Yolŋu word <b>miyapunu</b> covers turtles, dugongs, dolphins and whales. What might this group be based on?', 'They are all large animals that live in the <b>sea</b>.', 'Yolŋu groups use form, place and use. There is more than one useful way to classify.'),
    explain('A bat flies like a bird. Why is it grouped with humans instead?', 'It has <b>fur</b> and feeds its young <b>milk</b>, so it is a mammal.', 'Flying is only one feature. Birds have <b>feathers</b> and lay eggs.'),
    calc(r => { const key = table([['', 'Yes', 'No'], ['1. Has fur?', 'go to 2', 'go to 3'], ['2. Lays eggs?', 'platypus', 'kangaroo'], ['3. Has feathers?', 'emu', 'frog']], 'data'), p = r.pick([['It has fur and lays eggs.', '1 yes, 2 yes', 'Platypus'], ['It has fur and doesn’t lay eggs.', '1 yes, 2 no', 'Kangaroo'], ['It has feathers and no fur.', '1 no, 3 yes', 'Emu'], ['It has no fur and no feathers.', '1 no, 3 no', 'Frog']]); return [`${p[0]} Use the key to identify it.` + key, `Path: ${p[1]}`, `<b>${p[2]}</b>`]; }),
    calc(r => { const p = r.pick([['red kangaroo', 'eastern grey kangaroo', 'koala', 'genus', 'order'], ['dog', 'wolf', 'cat', 'genus', 'order'], ['lion', 'tiger', 'dog', 'genus', 'order']]); return [`The ${p[0]} and the ${p[1]} share a <b>${p[3]}</b>. The ${p[0]} and the ${p[2]} only share an <b>${p[4]}</b>. Which pair is more closely related?`, `The <b>${p[0]} and ${p[1]}</b>.`, 'The smaller the group they share, the closer they are.']; }),
    calc(r => { const n = r.int(2, 4); return [`A key splits a group in two at every question. After ${n} questions, how many different animals could it separate?`, `Double for each question: ${Array.from({ length: n }, () => 2).join(' × ')} = ${2 ** n}`, `<b>${2 ** n} animals</b>`]; }),
    calc(r => { const p = r.pick([['homo Sapiens', '<i>Homo sapiens</i>'], ['Canis Lupus', '<i>Canis lupus</i>'], ['macropus rufus', '<i>Macropus rufus</i>'], ['EUCALYPTUS Regnans', '<i>Eucalyptus regnans</i>']]); return [`Fix this scientific name: <b>${p[0]}</b>`, `<b>${p[1]}</b>`, 'Capital for the genus, lower case for the species. Use italics, or underline it when you write by hand.']; })
  ] });

  unit({ id: 's4-body-systems', stage: S, branch: B, title: 'Body systems', page: 'biology/body-systems/', cards: [
    recall('Put these in order from smallest to biggest: organ, cell, organism, tissue, system.', '<b>Cell, tissue, organ, system, organism</b>', 'Example: muscle cell, muscle tissue, heart, circulatory system, you.'),
    recall('What do <b>arteries</b>, <b>veins</b> and <b>capillaries</b> do?', 'Arteries carry blood <b>away</b> from the heart.', 'Veins carry it <b>back</b>.', 'Capillaries swap substances with the cells.'),
    recall('Name the four parts of <b>blood</b> and what they do.', '<b>Red cells</b> carry oxygen. <b>White cells</b> fight germs.', '<b>Platelets</b> help blood to clot. <b>Plasma</b> is the liquid that carries it all.'),
    recall('Trace a breath of air from your nose to your blood.', 'Nose, <b>trachea, bronchi, bronchioles, alveoli</b>, blood'),
    recall('Name the organs that food passes through, in order.', 'Mouth, <b>oesophagus, stomach, small intestine, large intestine</b>, rectum, anus'),
    recall('What do the <b>kidneys</b> do?', 'They <b>filter the blood</b>. They take out waste and extra water to make urine.'),
    recall('What is the difference between a <b>tendon</b> and a <b>ligament</b>?', 'Tendon: joins <b>muscle to bone</b>.', 'Ligament: joins <b>bone to bone</b>.'),
    recall('Name a <b>hinge joint</b> and a <b>ball and socket joint</b>.', 'Hinge: elbow or knee. It moves one way, like a door.', 'Ball and socket: shoulder or hip. It moves in all directions.'),
    explain('How are <b>alveoli</b> suited to swapping gases? Give two ways.', 'There are millions of them, so the <b>surface area is huge</b>.', 'Their walls are <b>one cell thick</b>, so gases cross quickly.'),
    explain('What does your <b>diaphragm</b> do when you breathe in?', 'It contracts and <b>moves down</b>.', 'This makes more room in the chest, so air rushes in.'),
    explain('Why do muscles work in <b>pairs</b>?', 'Muscles can only <b>pull</b>. They can’t push.', 'The biceps bends your arm, and the triceps straightens it.'),
    explain('Chewing and stomach juices both digest food. How are they different?', 'Chewing is <b>mechanical</b>: it makes the pieces smaller.', 'Stomach juices are <b>chemical</b>: they turn food into new, simpler substances.'),
    explain('Why does the small intestine have millions of tiny <b>villi</b>?', 'They give it a very <b>large surface area</b>.', 'So nutrients pass into the blood quickly.'),
    explain('Why is a <b>reflex</b> so fast?', 'The message goes through the <b>spinal cord</b>.', 'It doesn’t wait for the brain to decide.'),
    explain('Why are artery walls thicker than vein walls?', 'The heart pumps blood into arteries at <b>high pressure</b>.', 'Thick, stretchy walls stop them from bursting.'),
    explain('Your heart beats faster when you run. Why?', 'Your muscles need more <b>oxygen and glucose</b>.', 'Faster blood flow brings these, and takes away carbon dioxide.'),
    calc(r => { const b = r.int(15, 30), t = r.pick([15, 30]), k = 60 / t, n = t === 30 ? b * 2 : b; return [`You count ${n} pulse beats in ${t} seconds. What is your heart rate in beats per minute?`, `60 ÷ ${t} = ${k} lots`, `${n} × ${k} = <b>${n * k} bpm</b>`]; }),
    calc(r => { const v = r.pick([60, 70, 80]), h = r.pick([60, 70, 75]); return [`A heart pumps ${v} mL of blood with each beat. It beats ${h} times a minute. How much blood does it pump in one minute?`, `${v} × ${h} = ${num(v * h)} mL`, `<b>${num(v * h / 1000)} L</b>`]; }),
    calc(r => { const b = r.int(12, 18), v = 0.5, t = r.int(2, 5); return [`You take ${b} breaths a minute. Each breath is 0.5 L of air. How much air do you breathe in ${t} minutes?`, `${b} × 0.5 × ${t}`, `<b>${num(b * v * t)} L</b>`]; })
  ] });

  unit({ id: 's4-plants', stage: S, branch: B, title: 'Plant systems', page: 'biology/plant-systems/', cards: [
    recall('Write the word equation for <b>photosynthesis</b>.', 'carbon dioxide + water → <b>glucose + oxygen</b>', 'It needs light and chlorophyll.'),
    recall('What do <b>xylem</b> and <b>phloem</b> carry?', 'Xylem: <b>water and minerals</b>, up from the roots.', 'Phloem: <b>food</b> (sugar), both up and down.'),
    recall('What are two jobs of <b>roots</b>?', 'They take in <b>water and minerals</b>.', 'They <b>hold the plant</b> in the ground.'),
    recall('What are <b>stomata</b>?', 'Tiny holes in leaves that let <b>gases in and out</b>.', '<b>Guard cells</b> open and close them.'),
    recall('What is <b>transpiration</b>?', 'Water <b>evaporating from the leaves</b>.', 'It pulls more water up through the xylem.'),
    recall('How do you test a leaf for <b>starch</b>? What will you see?', 'Add <b>iodine</b>.', 'It turns <b>blue-black</b> if there is starch.'),
    explain('Most of a tree’s dry mass doesn’t come from the soil. Where does it come from?', '<b>Carbon dioxide</b> in the air.', 'The tree turns it into glucose, then uses that to build wood.'),
    explain('Do plants respire at night? Explain.', '<b>Yes.</b> They respire all day and all night.', 'Their cells always need energy. Only photosynthesis stops in the dark.'),
    explain('A ring of bark is cut off all the way around a tree. Why does the tree die?', 'This cuts the <b>phloem</b>, so food can’t get down.', 'The <b>roots starve</b>, and then the whole tree dies.'),
    explain('A plant wilts faster on a hot, windy day. Why?', 'Heat and wind make <b>transpiration faster</b>.', 'It loses water faster than its roots can take it in.'),
    explain('Many gum leaves hang straight down. How does this help the tree?', 'The midday sun hits only the thin edge of the leaf.', 'The leaf stays cooler and <b>loses less water</b>.'),
    explain('A cactus has spines instead of flat leaves. Give two ways this helps.', 'Less surface area, so it <b>loses less water</b>.', 'Spines <b>stop animals from eating it</b>.'),
    explain('Why are most leaves <b>wide and thin</b>?', 'Wide: they catch <b>more light</b>.', 'Thin: carbon dioxide reaches the cells quickly.'),
    explain('A white flower stands in blue dye. The petals turn blue. What does this show?', 'The dye travelled up the stem with the water.', 'It moved through the <b>xylem</b>.'),
    calc(r => { const h = r.pick([2, 3, 4, 5]), k = r.int(2, 6); return [`A potted plant loses ${h * k} g of water in ${h} hours. How much does it lose each hour?`, `${h * k} ÷ ${h}`, `<b>${k} g per hour</b>`]; }),
    calc(r => { const a = r.int(10, 20), b = a * r.pick([2, 3]); return [`Pondweed makes ${a} bubbles a minute in dim light and ${b} in bright light. How many times faster is it? What does this show?`, `${b} ÷ ${a} = <b>${b / a} times</b> faster`, 'More light means <b>more photosynthesis</b>, so more oxygen bubbles.']; }),
    calc(r => { const p = r.pick([['A dye travels', 'stem'], ['Coloured water moves', 'celery stalk']]), d = r.int(2, 6), t = r.pick([5, 10, 20]); return [`${p[0]} ${num(d * t)} mm up a ${p[1]} in ${t} minutes. How fast does it move?`, `${num(d * t)} ÷ ${t}`, `<b>${d} mm per minute</b>`]; })
  ] });

  unit({ id: 's4-ecosystems', stage: S, branch: B, title: 'Ecosystems', page: 'biology/ecosystems/', cards: [
    recall('What is the difference between <b>biotic</b> and <b>abiotic</b> factors? Give an example of each.', 'Biotic: <b>living</b> parts, such as plants and fungi.', 'Abiotic: <b>non-living</b> parts, such as sunlight and water.'),
    recall('What do <b>producers</b>, <b>consumers</b> and <b>decomposers</b> do?', 'Producers make their own food.', 'Consumers eat other living things.', 'Decomposers break down dead things and waste.'),
    recall('What do the <b>arrows</b> in a food chain show?', 'The way the <b>energy</b> goes, from the food to the eater.', 'grass → kangaroo means the kangaroo eats the grass.'),
    recall('About how much energy passes from one level of a food chain to the next?', 'About <b>10%</b>.', 'The rest is used for living and is lost as heat, or stays in waste.'),
    recall('What is an <b>introduced species</b>? Name one in Australia.', 'A species that people brought to a <b>new place</b>.', 'Examples: cane toads, rabbits, foxes, feral cats.'),
    recall('What do <b>endangered</b> and <b>extinct</b> mean?', 'Endangered: at high risk of <b>dying out</b>.', 'Extinct: there are <b>none left</b> anywhere.'),
    explain('Energy <b>flows</b> through an ecosystem, but matter <b>cycles</b>. What does this mean?', 'Energy leaves as heat, so the Sun must keep supplying it.', 'Matter, such as carbon, is <b>used again and again</b>.'),
    explain('What would happen in an ecosystem with no <b>decomposers</b>?', 'Dead things and waste would <b>pile up</b>.', 'Nutrients would stay locked inside them, so plants would run out.'),
    explain('grass → kangaroo → dingo. All the dingoes are removed. What happens to the kangaroos and the grass?', 'Kangaroos <b>increase</b> at first, because nothing eats them.', 'They eat more, so the grass <b>decreases</b>. Then many kangaroos starve.'),
    explain('Why are there usually only four or five links in a food chain?', 'Only about 10% of the energy is passed on at each link.', 'After a few links, there is <b>too little energy left</b>.'),
    explain('Why did <b>cane toads</b> spread so fast in Australia? Give two reasons.', 'Few animals here can eat them, because they are <b>poisonous</b>.', 'They breed quickly and eat almost anything.'),
    explain('How does the number of predators change after the number of prey goes up? Why?', 'Predators go up too, but <b>a little later</b>.', 'More food means that more of their young survive.'),
    explain('Name one way carbon <b>leaves</b> the air and two ways it <b>gets back</b>.', 'Leaves: <b>photosynthesis</b> in plants.', 'Gets back: <b>respiration</b>, and <b>burning</b> or rotting.'),
    calc(r => { const g = r.pick([10000, 20000, 30000, 50000]); return [`Grass stores ${num(g)} kJ of energy. About how much reaches a kookaburra?<br><small>grass → grasshopper → kookaburra</small>`, `Grasshopper: 10% of ${num(g)} = ${num(g / 10)} kJ`, `Kookaburra: 10% of ${num(g / 10)} = <b>${num(g / 100)} kJ</b>`]; }),
    calc(r => { const g = r.int(20, 90, 10); return [`An eagle gets ${g} kJ from the snakes it eats. About how much energy did the snakes have to take in?`, 'Only about 10% is passed on, so go backwards: × 10', `${g} × 10 = <b>${num(g * 10)} kJ</b>`]; }),
    calc(r => { const c = r.pick([['grass', 'grasshopper', 'bearded dragon', 'kookaburra'], ['algae', 'snail', 'fish', 'pelican'], ['gum leaves', 'caterpillar', 'honeyeater', 'goshawk']]); return [`${c.join(' → ')}<br>Name the producer, the first consumer and the top predator.`, `Producer: <b>${c[0]}</b>`, `First consumer: <b>${c[1]}</b>`, `Top predator: <b>${c[3]}</b>`]; }),
    calc(r => { const a = r.int(40, 80, 10), k = r.pick([10, 20]); return [`Five squares of 1 m² hold ${a / 10 * 5} plants in total. Estimate how many plants are in a ${k * 10} m² field.`, `Average: ${a / 10 * 5} ÷ 5 = ${a / 10} per m²`, `${a / 10} × ${k * 10} = <b>${num(a * k)} plants</b>`]; })
  ] });

  unit({ id: 's4-microbes', stage: S, branch: B, title: 'Microbes and disease (extension)', page: 'biology/microbes-and-disease/', cards: [
    recall('Name three types of <b>microbe</b>.', '<b>Bacteria</b>, <b>viruses</b> and <b>fungi</b>.', 'You need a microscope to see most of them.'),
    recall('What is a <b>pathogen</b>?', 'Something that <b>causes disease</b>, such as some bacteria and viruses.'),
    recall('What is the difference between an <b>infectious</b> and a <b>non-infectious</b> disease?', 'Infectious: it can <b>spread</b>, like the flu.', 'Non-infectious: it <b>can’t be caught</b>, like asthma.'),
    recall('Name three ways that germs spread.', 'Through the <b>air</b>, by <b>touch</b>, and in <b>food or water</b>.', 'Insects, such as mosquitoes, can carry them too.'),
    recall('What is a <b>vector</b> in disease? Give an example.', 'An animal that <b>carries a pathogen</b> from one host to another.', 'Example: a mosquito.'),
    recall('Who discovered <b>penicillin</b>, and what kind of microbe makes it?', '<b>Alexander Fleming</b>, in 1928.', 'It is made by a <b>fungus</b> (a mould).'),
    explain('Name two ways that microbes <b>help</b> us.', '<b>Yeast</b> makes bread rise.', 'Bacteria in your <b>gut</b> help you to digest food.', 'Decomposers and yoghurt also count.'),
    explain('Why won’t <b>antibiotics</b> cure a cold?', 'A <b>virus</b> causes a cold.', 'Antibiotics only work on <b>bacteria</b>.'),
    explain('“I’ve become resistant to antibiotics.” What is wrong with this?', 'The <b>bacteria</b> become resistant, not the person.', 'The ones that survive the medicine multiply.'),
    explain('How does a <b>vaccine</b> protect you?', 'It shows your body a harmless part or form of a pathogen.', 'Your body makes <b>memory cells</b>, so it fights the real one much faster.'),
    explain('Why does a <b>fever</b> happen when you are sick?', 'Your body <b>raises its temperature</b> to help fight the germs.', 'Fever is part of your defence, not the germ itself.'),
    explain('How does washing your hands with soap for 20 seconds stop disease from spreading?', 'It lifts the germs off your skin and <b>rinses them away</b>.', 'So they don’t reach your mouth, your food or other people.'),
    explain('How can vaccinated people protect a baby who is too young for a vaccine?', 'If most people are immune, the disease <b>can’t spread easily</b>.', 'This is called <b>herd immunity</b>.'),
    explain('Is <b>ringworm</b> a worm? Explain.', '<b>No.</b> It is a <b>fungus</b> that grows on the skin.', 'It often makes a red ring.'),
    calc(r => { const n = r.int(1, 9), h = r.pick([1, 2]); return [`Some food has ${n} ${n === 1 ? 'bacterium' : 'bacteria'} on it. They double every 20 minutes. How many are there after ${h} hour${h > 1 ? 's' : ''}?`, `${h * 60} ÷ 20 = ${h * 3} doublings`, `${n} × ${2 ** (h * 3)} = <b>${num(n * 2 ** (h * 3))} bacteria</b>`]; }),
    calc(r => { const a = r.int(2, 4); return [`One person gives a disease to ${a} others. Each of them gives it to ${a} more. How many people have it now?`, `1 + ${a} + ${a * a}`, `<b>${1 + a + a * a} people</b>`]; }),
    calc(r => { const p = r.pick([80, 90, 95]), n = r.pick([400, 600, 800, 1000]); return [`A school has ${num(n)} students. ${p}% are vaccinated against measles. How many are not?`, `100 − ${p} = ${100 - p}% are not`, `${100 - p}% of ${num(n)} = <b>${n * (100 - p) / 100} students</b>`]; })
  ] });
})();
