// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 5 Biology starter questions, written from the Stage 5 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, round, frac, table, offspring, punnett } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Biology', S = 5;
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }, strand = (r, n) => Array.from({ length: n }, () => r.pick(['A', 'T', 'G', 'C']));
  const TRAITS = [
    { D: 'P', d: 'p', one: 'pea plant', many: 'pea plants', dom: 'purple', rec: 'white', what: 'purple flowers (P) are dominant to white (p)' },
    { D: 'B', d: 'b', one: 'guinea pig', many: 'guinea pigs', dom: 'black', rec: 'white', what: 'black fur (B) is dominant to white (b)' }
  ];

  unit({ id: 's5-homeostasis', stage: S, branch: B, title: 'Coordination and homeostasis', page: 'biology/coordination-and-homeostasis/', cards: [
    recall('What is <b>homeostasis</b>?', 'Keeping conditions <b>inside the body stable</b>, even when the outside changes.', 'Temperature, water and blood sugar are examples.'),
    recall('Put these in order: effector, stimulus, control centre, response, receptor.', 'stimulus → receptor → control centre → effector → <b>response</b>'),
    recall('What do <b>sensory neurons</b> and <b>motor neurons</b> do?', 'Sensory: carry messages from receptors <b>to</b> the brain and spinal cord.', 'Motor: carry messages <b>from</b> them to muscles and glands.'),
    recall('What is a <b>synapse</b>? How does a message cross it?', 'The tiny <b>gap</b> between two neurons.', 'Chemicals called <b>neurotransmitters</b> carry the message across.'),
    recall('What do <b>insulin</b> and <b>glucagon</b> do? Which organ makes them?', 'Insulin <b>lowers</b> blood sugar. Glucagon <b>raises</b> it.', 'The <b>pancreas</b> makes both.'),
    recall('Give two differences between the <b>nervous</b> and <b>endocrine</b> systems.', 'Nervous: electrical signals along neurons, <b>very fast</b>, short effect.', 'Endocrine: hormones in the blood, <b>slower</b>, longer effect.'),
    explain('You get too hot. Describe two ways your body cools down.', 'You <b>sweat</b>. As it evaporates, it takes heat away.', 'Blood vessels near the skin <b>widen</b>, so more heat is lost.'),
    explain('You get too cold. Describe two ways your body warms up.', 'You <b>shiver</b>. Working muscles release heat.', 'Blood vessels near the skin <b>narrow</b>, so less heat is lost.'),
    explain('Why does a reflex go through the spinal cord instead of waiting for the brain?', 'The path is <b>shorter</b>, so you respond faster.', 'Moving sooner means less damage to your body.'),
    explain('What is <b>negative feedback</b>? Give an example.', 'The response <b>reverses</b> the change, then switches off when things are normal.', 'Example: you get hot, you sweat, you cool down, you stop sweating.'),
    explain('A hormone travels everywhere in the blood. Why does it change only some organs?', 'Only <b>target cells</b> have the receptor that fits it, like a lock that fits one key.'),
    explain('You smell dinner and your mouth waters. Name the stimulus, receptor and effector.', 'Stimulus: the <b>smell</b> of food.', 'Receptor: smell receptors in your <b>nose</b>.', 'Effector: your <b>salivary glands</b>.'),
    explain('What goes wrong in <b>type 1 diabetes</b>, and how is it treated?', 'The pancreas <b>can’t make insulin</b>, so blood sugar stays too high.', 'People inject insulin or use a pump.'),
    calc(r => { const m = r.int(14, 22), a = r.int(1, 3), t = r.shuffle([m - a, m, m + a]); return [`In a ruler drop test, the ruler falls ${t.join(' cm, ')} cm. Find the average.`, `${t.join(' + ')} = ${3 * m}`, `${3 * m} ÷ 3 = <b>${m} cm</b>`]; }),
    calc(r => { const v = r.pick([50, 100]), d = r.pick([0.5, 1, 2]); return [`A nerve signal travels at ${v} m/s. How long does it take to go ${d} m?`, `t = ${frac('d', 'v')} = ${frac(d, v)}`, `<b>${num(d / v)} s</b>`]; })
  ] });

  unit({ id: 's5-disease', stage: S, branch: B, title: 'Disease', page: 'biology/disease/', cards: [
    recall('What is the difference between <b>infectious</b> and <b>non-infectious</b> disease?', 'Infectious: caused by a <b>pathogen</b> and can spread.', 'Non-infectious: <b>can’t be caught</b>. Caused by genes, lifestyle, environment or age.'),
    recall('Sort these: flu, asthma, chickenpox, skin cancer, malaria, type 2 diabetes.', '<b>Infectious:</b> flu, chickenpox, malaria.', '<b>Non-infectious:</b> asthma, skin cancer, type 2 diabetes.'),
    recall('Name four types of <b>pathogen</b>.', 'Any four: <b>bacteria, viruses, fungi, protists, parasites</b>.'),
    recall('What do <b>endemic</b>, <b>epidemic</b> and <b>pandemic</b> mean?', 'Endemic: <b>always present</b> in a region, at a steady level.', 'Epidemic: a sudden rise in one region or country.', 'Pandemic: spread across many countries and continents.'),
    recall('What is a <b>vector</b> in disease? Give an example.', 'An animal that <b>carries a pathogen</b> from host to host.', 'Example: a mosquito carrying malaria.'),
    recall('Name three ways a pathogen can spread.', 'Any three: <b>droplets in air, touch, surfaces, food or water, vectors, body fluids</b>.'),
    recall('What is a <b>risk factor</b>? Name one you can change and one you can’t.', 'Something that makes a disease <b>more likely</b>.', 'Can change: smoking or diet. Can’t change: genes or age.'),
    explain('Why don’t antibiotics work on a cold?', 'Colds are caused by <b>viruses</b>.', 'Antibiotics attack parts that only <b>bacteria</b> have.'),
    explain('“A pandemic is a very deadly disease.” What is wrong with this?', '“Pandemic” means how <b>far</b> it has spread, not how deadly it is.', 'A mild disease can be a pandemic.'),
    explain('Heart disease runs in a family. Does that make it infectious?', '<b>No.</b> There is no pathogen.', 'Families share genes, diets and homes.'),
    explain('Many sailors on one ship got scurvy. Why was it not infectious?', 'They all <b>lacked vitamin C</b>, because they had no fresh fruit or vegetables.', 'They shared a cause, not a germ.'),
    explain('Give two reasons a new flu could spread quickly around the world.', 'Any two: nobody is <b>immune</b> yet, it spreads through the <b>air</b>, people pass it on before they feel sick, or people <b>travel by plane</b>.'),
    calc(r => { const k = r.int(2, 3), n = r.int(3, 4), rows = []; let c = 1; for (let i = 0; i < n; i++) { c *= k; rows.push(c); } return [`One person has a virus. Each infected person infects ${k} new people per round. How many <b>new</b> people are infected in round ${n}?`, `Multiply by ${k} each round: 1 → ${rows.join(' → ')}`, `<b>${c} people</b>`]; }),
    calc(r => { const n = r.pick([500, 1000, 2000]), p = r.int(2, 18); return [`${num(n * p / 100)} of ${num(n)} people surveyed have a disease. What percentage is that?`, `${frac(num(n * p / 100), num(n))} × 100`, `<b>${p}%</b>`]; }),
    calc(r => { const a = r.int(100, 300, 50), k = r.int(5, 9); return [`A region usually has about ${a} cases of dengue a year. This year it has ${num(a * k)}. No other country is affected. How many times higher is this, and what is it called?`, `${num(a * k)} ÷ ${a} = <b>${k} times higher</b>`, 'A sudden rise in one region is an <b>epidemic</b>.']; })
  ] });

  unit({ id: 's5-immunity', stage: S, branch: B, title: 'Immunity and preventing disease', page: 'biology/immunity-and-prevention/', cards: [
    recall('Name three <b>barriers</b> that keep pathogens out of your body.', 'Any three: <b>skin, mucus and cilia, stomach acid, tears and saliva, blood clotting</b>.'),
    recall('What do <b>phagocytes</b> do? What do <b>lymphocytes</b> do?', 'Phagocytes: <b>surround and digest</b> any pathogen.', 'Lymphocytes: make <b>antibodies</b> that fit one kind of pathogen.'),
    recall('What is the difference between an <b>antigen</b> and an <b>antibody</b>?', 'Antigen: a molecule on the <b>surface of the pathogen</b>.', 'Antibody: a Y-shaped <b>protein your body makes</b> to fit it.'),
    recall('What is the difference between <b>antibodies</b> and <b>antibiotics</b>?', 'Antibodies: proteins made by <b>your own white blood cells</b>.', 'Antibiotics: <b>medicines</b> that kill bacteria.'),
    recall('Put these in order: memory cells stay, vaccine is given, antibodies are made, lymphocytes recognise antigens.', 'vaccine given → lymphocytes recognise antigens → antibodies made → <b>memory cells stay</b>'),
    recall('What causes the redness, heat and swelling around an infected cut?', '<b>Inflammation.</b> More blood flows there and brings white blood cells.'),
    explain('Why do you usually catch chickenpox only once?', '<b>Memory cells</b> stay after the first infection.', 'Next time they make antibodies fast, before you feel sick.'),
    explain('“A vaccine gives you a mild case of the disease.” What is wrong with this?', 'Most vaccines hold only dead pathogens, parts of one, or instructions for one antigen, so they <b>can’t cause the disease</b>.', 'A sore arm or mild fever is your immune system responding.'),
    explain('How can vaccinating other people protect a newborn baby?', 'This is <b>herd immunity</b>.', 'The pathogen can’t find enough people to infect, so it is less likely to reach the baby.'),
    explain('Why does measles need about 95% of people to be immune, but some diseases need fewer?', 'Measles spreads <b>very easily</b>.', 'Even a small group without immunity is enough to keep it spreading.'),
    explain('Cholera spreads in dirty water. Which is best: masks, clean water or insect nets? Why?', '<b>Clean water.</b> It breaks the chain where cholera spreads.', 'Masks stop droplets and nets stop insects.'),
    explain('Why do we need a new flu vaccine each year?', 'Flu viruses <b>mutate</b> quickly, so their antigens change shape.', 'Last year’s antibodies may not fit.'),
    calc(r => { const n = r.int(2000, 9000, 1000), p = r.pick([80, 90, 95]); return [`A disease stops spreading when ${p}% of people are immune. How many is that in a town of ${num(n)}?`, `${num(p / 100)} × ${num(n)}`, `<b>${num(n * p / 100)} people</b>`]; }),
    calc(r => { const a = r.int(88, 94), n = r.pick([200, 300, 500]); return [`${a}% of ${n} children in a town are fully immunised. How many are <b>not</b>?`, `100 − ${a} = ${100 - a}%`, `${num((100 - a) / 100)} × ${n} = <b>${num(n * (100 - a) / 100)} children</b>`]; }),
    calc(r => { const lo = r.int(2, 6), hi = r.int(30, 45); return ['Describe the link in this practice data.' + table([['Year', 'Immunised', 'Measles cases'], ['1', '94%', lo], ['2', '91%', lo + 8], ['3', '88%', hi]], 'data'), 'As immunisation <b>fell</b>, measles cases <b>rose</b>.', 'A link doesn’t prove a cause on its own.']; })
  ] });

  unit({ id: 's5-dna', stage: S, branch: B, title: 'DNA and genes', page: 'biology/dna-and-genes/', cards: [
    recall('Put these in order from smallest to biggest: chromosome, gene, genome, base.', 'base → gene → chromosome → <b>genome</b>'),
    recall('Which DNA bases pair together?', '<b>A with T</b> (Apple in the Tree)', '<b>G with C</b> (Car in the Garage)'),
    recall('What is a <b>gene</b>?', 'A <b>section of DNA</b> that holds the instruction for one protein.', 'The protein helps produce a trait.'),
    recall('What shape is DNA? What are its sides and its rungs made of?', 'A <b>double helix</b>, like a twisted ladder.', 'Sides: sugar and phosphate. Rungs: <b>pairs of bases</b>.'),
    recall('What did <b>Rosalind Franklin</b> contribute to the discovery of DNA’s structure?', 'Clear <b>X-ray images</b> of DNA, including Photo 51.', 'They showed a helix with the backbone on the outside.'),
    recall('What did <b>Watson and Crick</b> do in 1953?', 'They built the <b>double helix model</b>, using Franklin’s data and Chargaff’s rules.'),
    recall('Name three jobs DNA must do.', '<b>Store</b> information, <b>copy</b> itself, and stay <b>stable</b>.'),
    explain('How does the structure of DNA help it copy itself?', 'The two strands <b>unzip</b>.', 'A only fits T and G only fits C, so each strand is a <b>template</b> for a new partner.'),
    explain('Two genes are the same length but make different proteins. How?', 'The <b>order</b> of the bases is different.', 'Like <i>listen</i> and <i>silent</i>: same letters, different word.'),
    explain('Compare a genome to a recipe book. What would a chromosome and a gene be?', 'Genome: the whole <b>book</b>.', 'Chromosome: one <b>chapter</b>. Gene: one <b>recipe</b>.'),
    explain('“Genes and chromosomes are different chemicals.” What is wrong with this?', 'Both are made of <b>DNA</b>.', 'A gene is a short section along a chromosome.'),
    calc(r => { const s = strand(r, 6); return [`One strand of DNA reads<br><b class="dna">${s.join(' ')}</b><br>Write the matching strand.`, 'A pairs with T. G pairs with C.', `<b class="dna">${s.map(b => PAIR[b]).join(' ')}</b>`]; }),
    calc(r => { const s = strand(r, 5), i = r.int(0, 4), m = s.map(b => PAIR[b]), right = m[i]; m[i] = r.pick(['A', 'T', 'G', 'C'].filter(b => b !== right)); return [`Find the mistake in these strands.<br><b class="dna">${s.join(' ')}<br>${m.join(' ')}</b>`, `Look at pair ${i + 1}: ${s[i]} with ${m[i]}.`, `${s[i]} pairs with <b>${right}</b>, not ${m[i]}.`]; }),
    calc(r => { const a = r.int(10, 40, 5), b = r.pick(['A', 'G']), o = b === 'A' ? ['G', 'C'] : ['A', 'T']; return [`In some DNA, ${a}% of the bases are ${b}. What percentage are ${PAIR[b]}, ${o[0]} and ${o[1]}?`, `${PAIR[b]} pairs with ${b}, so ${PAIR[b]} = <b>${a}%</b>`, `Left over: 100 − ${a} − ${a} = ${100 - 2 * a}%`, `${o[0]} and ${o[1]} share it: <b>${50 - a}% each</b>`]; }),
    calc(r => { const n = r.int(20, 50, 10), at = r.int(6, n - 6); return [`A piece of DNA has ${n} base pairs. ${at} of them are A–T. How many G bases does it have?`, `G–C pairs: ${n} − ${at} = ${n - at}`, `Each has one G, so <b>${n - at}</b>`]; })
  ] });

  unit({ id: 's5-inheritance', stage: S, branch: B, title: 'Inheritance and variation', page: 'biology/inheritance/', cards: [
    recall('What is the difference between <b>genotype</b> and <b>phenotype</b>?', 'Genotype: the <b>alleles</b>, such as Pp.', 'Phenotype: the <b>trait you can see</b>, such as purple.'),
    recall('What do <b>homozygous</b> and <b>heterozygous</b> mean? Give examples.', 'Homozygous: two <b>same</b> alleles (PP or pp).', 'Heterozygous: two <b>different</b> alleles (Pp).'),
    recall('What is the difference between a <b>dominant</b> and a <b>recessive</b> allele?', 'Dominant: shows with only <b>one</b> copy.', 'Recessive: shows only with <b>two</b> copies.'),
    recall('Compare the products of <b>mitosis</b> and <b>meiosis</b>.', 'Mitosis: two <b>identical</b> body cells.', 'Meiosis: sex cells with <b>half</b> the chromosomes, all different.'),
    recall('What is a <b>mutation</b>? Name one thing that can cause one.', 'A change in the <b>DNA code</b>.', 'Causes: UV light, X-rays, cigarette smoke, some chemicals, or chance.'),
    recall('In a pedigree, what do <b>squares</b>, <b>circles</b> and <b>shading</b> mean?', 'Squares: males. Circles: females.', 'Shaded: the person <b>has the trait</b>.'),
    explain('Two parents without a disease have a child with it. Is the allele dominant or recessive? How do you know?', '<b>Recessive.</b> It was hidden in both parents.', 'Both parents are <b>carriers</b>.'),
    explain('“Dominant traits are always more common.” What is wrong with this?', 'Dominant only means that <b>one copy is enough to show</b>.', 'Having six fingers can be dominant, but it is rare.'),
    explain('A mutation in a skin cell can’t be passed to your children. Why?', 'Only DNA in <b>sex cells</b> (sperm and eggs) is passed on.'),
    explain('Identical twins have the same genes. Why might they have different heights?', 'The <b>environment</b> also affects traits.', 'Diet and health can be different.'),
    explain('Give one advantage of sexual reproduction and one of asexual reproduction.', 'Sexual: <b>variation</b> helps a species survive change.', 'Asexual: it is <b>fast</b> and needs only one parent.'),
    explain('Two carriers have three children without the disease. Will the fourth child have it?', 'Not for sure. The chance is <b>1 in 4 for every child</b>.', 'Earlier children don’t change it.'),
    calc(r => { const t = r.pick(TRAITS), [p, q] = r.pick([[t.D + t.d, t.D + t.d], [t.D + t.d, t.d + t.d], [t.D + t.D, t.d + t.d], [t.D + t.D, t.D + t.d]]), w = offspring(p, q).flat().filter(g => g === t.d + t.d).length; return [`In ${t.many}, ${t.what}. Cross <b>${p} × ${q}</b>. What percentage of the offspring should be ${t.rec}?`, punnett(p, q), `${w} in 4 are ${t.d + t.d}, so <b>${w * 25}%</b>`]; }),
    calc(r => { const a = r.pick([['human', 46], ['dog', 78], ['cat', 38], ['horse', 64], ['koala', 16]]); return [`A ${a[0]} has ${a[1]} chromosomes in most cells. How many are in its sperm or egg cells?`, `Sex cells have half: ${a[1]} ÷ 2`, `<b>${a[1] / 2}</b>`]; }),
    calc(r => { const t = r.pick(TRAITS), n = r.int(20, 200, 20); return [`Two <b>${t.D + t.d}</b> ${t.many} have ${n} offspring over time. About how many should be ${t.rec}?`, `${t.D + t.d} × ${t.D + t.d} gives 1 in 4 ${t.d + t.d}`, `${n} ÷ 4 = about <b>${n / 4}</b>`]; }),
    calc(r => { const t = r.pick(TRAITS); return [`In ${t.many}, ${t.what}. A ${t.dom} ${t.one} has one ${t.rec} parent. What is its genotype?`, `It is ${t.dom}, so it has a ${t.D}.`, `Its ${t.rec} parent (${t.d + t.d}) could only pass on ${t.d}.`, `<b>${t.D + t.d}</b>`]; })
  ] });

  unit({ id: 's5-genetech', stage: S, branch: B, title: 'Genetic technologies', page: 'biology/genetic-technologies/', cards: [
    recall('What is <b>genetic modification</b>?', 'Moving a gene <b>directly</b> into an organism to give it a new trait.', 'The gene is often from a different species.'),
    recall('What does <b>CRISPR</b> do?', 'It <b>cuts DNA at an exact spot</b>, so a gene can be removed, fixed or changed.', 'It is like “find and replace”.'),
    recall('What is a <b>plasmid</b>?', 'A small <b>ring of DNA</b> in bacteria.', 'Scientists use it to carry a new gene.'),
    recall('Put these in order: bacteria multiply, gene goes into a plasmid, insulin gene is cut out, plasmid goes into a bacterium.', 'cut out gene → put it into a plasmid → put plasmid into a bacterium → <b>bacteria multiply</b> and make insulin'),
    recall('Name two uses of <b>DNA profiling</b>.', '<b>Solving crimes</b>, and identifying people or their relatives.'),
    recall('What is a <b>clone</b>?', 'A <b>genetically identical</b> copy of an organism, cell or gene.'),
    explain('Give two differences between selective breeding and genetic modification.', 'Selective breeding takes <b>many generations</b>. GM takes <b>one step</b>.', 'Breeding uses genes from the same or a close species. GM can use <b>any</b> species.'),
    explain('How does GM cotton help farmers and the environment?', 'It makes its own protection against <b>caterpillars</b>.', 'Farmers <b>spray far less insecticide</b>.'),
    explain('Give one benefit and one concern about genetic testing.', 'Benefit: a disease can be found and treated <b>early</b>.', 'Concern: <b>privacy</b>, worrying results, cost, or what it tells you about relatives.'),
    explain('A frog population is made only of clones. Why is this risky?', 'They are genetically <b>identical</b>, so there is no variation.', 'One disease could <b>kill them all</b>.'),
    explain('How can scientists find out whether a platypus lives in a river without seeing one?', 'Test the water for <b>environmental DNA</b> (eDNA), which living things leave behind.'),
    explain('What was unfair about how Henrietta Lacks’ cells were used?', 'They were taken <b>without her consent</b>.', 'Companies made money, but her family got nothing and weren’t told for decades.'),
    explain('Give one argument for and one against a police DNA database of everyone.', 'For: <b>crimes</b> could be solved faster.', 'Against: everyone loses <b>privacy</b>, without having agreed to it.'),
    calc(r => { const m = r.pick([20, 30]), h = r.int(1, 2), n = h * 60 / m; return [`One GM bacterium divides every ${m} minutes. How many are there after ${h} hour${h > 1 ? 's' : ''}?`, `${h * 60} ÷ ${m} = ${n} divisions`, `Double 1, ${n} times: <b>${2 ** n}</b>`]; }),
    calc(r => { const n = r.pick([10, 20]), k = r.pick([50, 60, 80]); return [`A cotton farm sprays insecticide ${n} times a year. After it changes to GM cotton, this falls by ${k}%. How many times does it spray now?`, `${k}% of ${n} = ${n * k / 100}`, `${n} − ${n * k / 100} = <b>${n - n * k / 100} times</b>`]; })
  ] });

  unit({ id: 's5-evolution', stage: S, branch: B, title: 'Evolution and natural selection', page: 'biology/evolution/', cards: [
    recall('What do the letters <b>V-O-C-S-I</b> stand for in natural selection?', '<b>V</b>ariation, <b>O</b>ver-production, <b>C</b>ompetition, <b>S</b>urvival of the best suited, <b>I</b>nheritance'),
    recall('What is <b>evolution</b>?', 'Change in the <b>inherited features of a population</b> over many generations.'),
    recall('What is an <b>adaptation</b>? Give an example.', 'A feature that <b>helps an organism survive</b> in its environment.', 'Example: a stick insect that looks like a twig.'),
    recall('Name three types of evidence for evolution.', 'Any three: <b>fossils, comparative anatomy, DNA, embryos</b>, or evolution we can see, like antibiotic resistance.'),
    recall('How do we know when two groups have become <b>separate species</b>?', 'They <b>can’t breed together</b> and have fertile offspring.'),
    recall('Who worked out natural selection at about the same time as Darwin?', '<b>Alfred Russel Wallace.</b>', 'Their ideas were presented together in 1858.'),
    explain('“Giraffes stretched their necks, so their babies had longer necks.” Correct this.', 'Some giraffes <b>already had</b> longer necks.', 'They got more food and had more offspring, so long-neck genes became more common.'),
    explain('Why do antibiotics stop working on some bacteria?', 'A few bacteria already had a <b>mutation</b> that let them survive.', 'The rest died. The survivors <b>multiplied</b> and passed on resistance.'),
    explain('Rising seas split a population across two islands. How could two species form?', 'The groups are <b>isolated</b>, so they can’t swap genes.', 'Different mutations and environments change each group, until they can’t breed together.'),
    explain('What does <i>Archaeopteryx</i> tell us?', 'It has feathers and wings like a bird, but teeth and a bony tail like a <b>dinosaur</b>.', 'It shows an in-between form.'),
    explain('A human arm, a bat wing and a whale flipper have the same bone pattern. What does this suggest?', 'They share a <b>common ancestor</b>.'),
    explain('“Evolution is just a theory.” How would you reply?', 'In science, a theory is a <b>well-tested explanation</b> with lots of evidence.', 'It is not a guess.'),
    explain('Why did myxomatosis kill fewer rabbits as the years passed?', 'A few rabbits had genes that helped them <b>survive</b> it.', 'They bred and passed on those genes, so more rabbits were resistant.'),
    calc(r => { const n = r.pick([1000, 2000, 5000]), p = r.pick([1, 2]); return [`${p}% of ${num(n)} head lice are resistant to a chemical. It kills all the others. How many survive? What will their offspring be like?`, `${num(p / 100)} × ${num(n)} = <b>${num(n * p / 100)} lice</b>`, 'Most offspring will inherit the <b>resistance</b>.']; }),
    calc(r => { const a = r.int(10, 30, 5), b = r.int(60, 90, 5); return [`Dark moths went from ${a} in 100 to ${b} in 100 after smoke darkened the trees. By how much did the percentage change, and why?`, `${b} − ${a} = <b>up ${b - a} percentage points</b>`, 'Dark moths were harder for birds to see, so <b>more survived to breed</b>.']; })
  ] });
})();
