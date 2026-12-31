// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 4 Physics starter questions, written from the Stage 4 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, frac, forces } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Physics', S = 4;

  unit({ id: 's4-forces', stage: S, branch: B, title: 'Forces', page: 'physics/forces/', cards: [
    recall('What is a <b>force</b>? What can it change?', 'A <b>push, pull or twist</b>, measured in newtons (N).', 'It can change an object’s <b>speed, direction or shape</b>.'),
    recall('Name three <b>contact</b> forces and three <b>non-contact</b> forces.', 'Contact: friction, air resistance, tension, buoyancy, normal force.', 'Non-contact: <b>gravity, magnetic, electrostatic</b>.'),
    recall('What are <b>balanced</b> forces?', 'Forces that are <b>equal and opposite</b>, so they cancel out.', 'The motion doesn’t change.'),
    recall('Which way does <b>friction</b> act?', '<b>Opposite</b> to the way the object is sliding, or trying to slide.'),
    recall('What is the difference between <b>mass</b> and <b>weight</b>?', 'Mass: how much <b>matter</b> is in you (kg). It is the same everywhere.', 'Weight: the <b>pull of gravity</b> on you (N). It can change.'),
    recall('What do magnetic poles do? What do electric charges do?', '<b>Like</b> poles repel, and <b>opposite</b> poles attract.', 'Charges follow the same rule.'),
    recall('Name three ways to make an <b>electromagnet</b> stronger.', 'More <b>turns</b> of wire', 'More <b>current</b>', 'An <b>iron core</b> inside the coil'),
    explain('A book sits still on a desk. Are there any forces on it?', '<b>Yes.</b> Gravity pulls it down and the desk pushes it up.', 'They are <b>balanced</b>, so the book doesn’t move.'),
    explain('A car drives along a straight road at a steady 100 km/h. What is the net force on it?', '<b>Zero.</b>', 'The push from the wheels is balanced by friction and air resistance.'),
    explain('Give one example where friction <b>helps</b> and one where it is a <b>problem</b>.', 'Helps: your shoes <b>grip</b> the ground. Brakes work too.', 'Problem: parts in an engine <b>heat up and wear out</b>.'),
    explain('Why does a <b>parachute</b> slow a skydiver down?', 'It has a big area, so it hits <b>more air particles</b>.', 'This makes a much bigger <b>air resistance</b> force upwards.'),
    explain('You rub a balloon on your hair and the balloon becomes <b>negative</b>. What moved?', '<b>Electrons</b> moved from your hair to the balloon.', 'Your hair lost electrons, so it is now positive.'),
    explain('Why does a scrapyard crane use an <b>electromagnet</b>, not a permanent magnet?', 'It can be <b>turned off</b>, so the crane can drop the car.'),
    explain('Why do astronauts float in the International Space Station?', 'They and the station are <b>falling around Earth together</b>.', 'Gravity there is still about 90% as strong as on the ground.'),
    calc(r => { let a = r.int(10, 90, 10), b = r.int(10, 90, 10); if (a === b) b += 10; return ['The box starts at rest. What is the net force, and which way does the box go?' + forces(a, b), `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`, `<b>${Math.abs(a - b)} N to the ${a > b ? 'left' : 'right'}</b>. It speeds up that way.`]; }),
    calc(r => { const a = r.int(20, 60, 10), b = r.int(20, 60, 10), f = r.int(10, a + b - 10, 10); return [`Two friends push a trolley to the right with ${a} N and ${b} N. Friction is ${f} N to the left. What is the net force?`, `Right: ${a} + ${b} = ${a + b} N`, `${a + b} − ${f} = <b>${a + b - f} N to the right</b>`]; }),
    calc(r => { const p = r.pick([['Earth', 9.8], ['the Moon', 1.6], ['Mars', 3.7]]), m = r.pick([2, 5, 10, 20, 50]); return [`What is the weight of a ${m} kg object on ${p[0]}?<br><small>Use g = ${p[1]} N/kg.</small>`, `weight = m × g = ${m} × ${p[1]}`, `<b>${num(m * p[1])} N</b>`]; }),
    calc(r => { const w = r.int(5, 15) * 60; return [`An astronaut weighs ${w} N on Earth. Gravity on the Moon is about one-sixth as strong. What do they weigh there? What happens to their mass?`, `${w} ÷ 6 = <b>${w / 6} N</b>`, 'Their mass <b>stays the same</b>.']; })
  ] });

  unit({ id: 's4-energy', stage: S, branch: B, title: 'Energy', page: 'physics/energy/', cards: [
    recall('State the <b>law of conservation of energy</b>.', 'Energy can’t be <b>created or destroyed</b>.', 'It only changes form or moves from place to place.'),
    recall('What is <b>kinetic energy</b>? What two things give an object more of it?', 'The energy of <b>movement</b>.', 'More <b>speed</b> and more <b>mass</b> both give more kinetic energy.'),
    recall('Name three kinds of <b>stored</b> (potential) energy, with an example of each.', '<b>Gravitational:</b> a book on a high shelf', '<b>Elastic:</b> a stretched rubber band', '<b>Chemical:</b> food or a battery'),
    recall('Name the three ways that <b>heat</b> moves.', '<b>Conduction</b>: particles pass it on to their neighbours.', '<b>Convection</b>: warm liquid or gas rises.', '<b>Radiation</b>: it travels as waves.'),
    recall('What is energy measured in?', '<b>Joules</b> (J)', '1 kilojoule (kJ) = 1000 J'),
    recall('What does a <b>wide arrow</b> in a Sankey diagram mean?', 'A <b>lot</b> of energy.', 'A thin arrow means a little energy.'),
    explain('Heat from the Sun reaches us through empty space. Which type of heat transfer is this? Why not the others?', '<b>Radiation.</b> It doesn’t need particles.', 'Conduction and convection both need particles.'),
    explain('Why are saucepans made of <b>metal</b>, but their handles made of <b>plastic</b> or wood?', 'Metal is a good <b>conductor</b>, so the food heats quickly.', 'Plastic and wood are <b>insulators</b>, so you don’t burn your hand.'),
    explain('Why can’t <b>convection</b> happen in a solid?', 'The particles are held in place, so they <b>can’t flow</b>.'),
    explain('“Close the door, you’re letting the cold in!” What is really happening?', 'There is no “cold energy”.', '<b>Heat moves out</b>, from the warm room to the cold air outside.'),
    explain('A ball bounces lower each time. Where does its energy go?', 'It changes into <b>heat and sound</b> with each bounce.', 'The total amount of energy is still the same.'),
    explain('How does a wool jumper keep you warm?', 'It traps <b>air</b>, which is a poor conductor.', 'So your <b>body heat</b> escapes more slowly. The jumper doesn’t make heat.'),
    explain('Where does a roller coaster have the most <b>stored</b> energy? Where is it <b>fastest</b>?', 'Most stored energy: at the <b>top</b> of the highest hill.', 'Fastest: at the <b>bottom</b>, where that energy has become kinetic.'),
    calc(r => { const p = r.pick([['a torch', 'chemical → electrical → <b>light</b> (+ heat)'], ['a wind turbine', 'kinetic → <b>electrical</b> (+ heat + sound)'], ['a toaster', 'electrical → <b>heat</b> (+ light)'], ['a person running', 'chemical → <b>kinetic</b> (+ heat)'], ['a plant in sunlight', 'light → <b>chemical</b>'], ['a falling apple', 'gravitational potential → <b>kinetic</b>'], ['a speaker', 'electrical → <b>sound</b> (+ heat)'], ['a solar panel', 'light → <b>electrical</b> (+ heat)']]); return [`Write the energy changes for <b>${p[0]}</b>.`, p[1]]; }),
    calc(r => { const u = r.int(20, 60, 5), s = r.int(5, 15, 5), h = r.int(10, 40, 5), t = u + s + h; return [`A fan uses ${t} J. ${u} J becomes moving air and ${s} J becomes sound. The rest is heat. How much heat is there?`, `Energy in = energy out`, `${t} − ${u} − ${s} = <b>${h} J</b>`]; }),
    calc(r => { const t = r.pick([50, 100, 200, 500]), e = r.pick([10, 20, 40, 50, 80]); return [`A lamp takes in ${t} J and gives out ${t * e / 100} J of light. How much is wasted? What percentage is useful?`, `Wasted: ${t} − ${t * e / 100} = <b>${t - t * e / 100} J</b> of heat`, `Useful: ${frac(t * e / 100, t)} × 100 = <b>${e}%</b>`]; }),
    calc(r => { const p = r.pick([['A spoon gets hot in a cup of tea.', 'Conduction', 'The particles in the spoon pass the energy along.'], ['The Sun warms your face.', 'Radiation', 'The energy travels as waves.'], ['Hot air rises above a heater.', 'Convection', 'Warm air is less dense, so it rises.'], ['You feel the glow of a campfire from the side.', 'Radiation', 'The energy travels as waves.'], ['Your feet feel cold on a tiled floor.', 'Conduction', 'Heat moves from your feet into the tiles by touch.'], ['Hot water rises from the bottom of a pot.', 'Convection', 'Hot water is less dense, so it rises.']]); return [`Conduction, convection or radiation? “${p[0]}”`, `<b>${p[1]}</b>`, p[2]]; })
  ] });

  unit({ id: 's4-machines', stage: S, branch: B, title: 'Simple machines', page: 'physics/simple-machines/', cards: [
    recall('Name the <b>six</b> simple machines.', '<b>Lever, pulley, inclined plane, wedge, screw, wheel and axle</b>'),
    recall('What are the <b>load</b>, the <b>effort</b> and the <b>fulcrum</b>?', 'Load: the thing you <b>move</b>.', 'Effort: the force you <b>put in</b>.', 'Fulcrum: the point that a lever <b>turns around</b>.'),
    recall('What is in the <b>middle</b> of a first, a second and a third class lever?', '1, 2, 3 = F, L, E', 'First: <b>fulcrum</b>. Second: <b>load</b>. Third: <b>effort</b>.'),
    recall('Write the formula for <b>mechanical advantage</b>. What does an answer of 3 mean?', `mechanical advantage = ${frac('load', 'effort')}`, 'The machine makes your push <b>3 times as strong</b>.'),
    recall('What is a <b>compound machine</b>? Give an example.', 'It joins <b>two or more simple machines</b>.', 'Example: scissors are two levers with wedges for blades.'),
    recall('What does a single <b>fixed pulley</b> do for you?', 'It <b>changes the direction</b> of the force.', 'You pull down to lift the load up. The effort is not any smaller.'),
    explain('A ramp makes a heavy box easier to load. What do you have to give up?', 'You push it over a <b>longer distance</b>.', 'The machine swaps force for distance. It doesn’t give you free energy.'),
    explain('Why is a door handle on the side <b>furthest from the hinges</b>?', 'The hinges are the <b>fulcrum</b>.', 'Further from the fulcrum, you need <b>less force</b> to open the door.'),
    explain('A small child wants to balance an adult on a seesaw. What should the adult do?', 'Sit <b>closer to the fulcrum</b> (the middle).', 'This makes the adult’s turning effect smaller.'),
    explain('How does a <b>woomera</b> throw a spear faster?', 'It is a lever that makes the arm <b>longer</b>.', 'The far end moves <b>faster</b> than the hand, so the spear leaves with more speed.'),
    explain('Why does a real pulley system need more effort than you calculate?', 'Some energy is lost as heat, because of <b>friction</b>.', 'You also have to lift the <b>pulley</b> itself.'),
    explain('Tweezers need more effort than the force they give. Why use them?', 'They are a <b>third class lever</b>.', 'They give you <b>control</b> to pick up small things.'),
    explain('How is a <b>screw</b> like a ramp?', 'It is an <b>inclined plane wrapped around a rod</b>.', 'A long, gentle slope means you need less force.'),
    calc(r => { const m = r.int(2, 6), e = r.int(50, 200, 25); return [`You lift a ${m * e} N rock with a crowbar. You push with ${e} N. What is the mechanical advantage?`, `${frac('load', 'effort')} = ${frac(num(m * e), e)}`, `<b>${m}</b>. Your push is made ${m} times as strong.`]; }),
    calc(r => { const n = r.pick([2, 4, 5]), w = r.int(2, 8) * 100, h = r.int(1, 4); return [`${n} ropes share a ${w} N load. Ignore friction. How much effort do you need? How much rope do you pull to lift the load ${h} m?`, `Effort: ${w} ÷ ${n} = <b>${w / n} N</b>`, `Rope: ${h} × ${n} = <b>${h * n} m</b>`]; }),
    calc(r => { const m = r.int(2, 5), e = r.int(40, 200, 20); return [`A lever has a mechanical advantage of ${m}. You push with ${e} N. How big a load can you lift?`, `load = effort × mechanical advantage = ${e} × ${m}`, `<b>${num(e * m)} N</b>`]; }),
    calc(r => { const p = r.pick([['A seesaw', 'Lever', 'It turns around a fulcrum.'], ['An axe blade', 'Wedge', 'It turns a push into a sideways force that splits wood.'], ['A wheelchair ramp', 'Inclined plane', 'It is a flat surface with a slope.'], ['A door knob', 'Wheel and axle', 'A wide knob turns a thin rod.'], ['A jar lid', 'Screw', 'It has a slope wrapped around it.'], ['The top of a flagpole', 'Pulley', 'A rope runs over a wheel with a groove.'], ['A wheelbarrow handle', 'Lever', 'The wheel is the fulcrum and the load is in the middle.']]); return [`Which simple machine is this? <b>${p[0]}</b>`, `<b>${p[1]}</b>`, p[2]]; }),
    calc(r => { const p = r.pick([['a wheelbarrow', 'second', 'load'], ['a seesaw', 'first', 'fulcrum'], ['a fishing rod', 'third', 'effort'], ['a pair of scissors', 'first', 'fulcrum'], ['a bottle opener', 'second', 'load'], ['your forearm', 'third', 'effort'], ['a pair of tweezers', 'third', 'effort'], ['a nutcracker', 'second', 'load']]); return [`Which class of lever is <b>${p[0]}</b>? What is in the middle?`, `<b>${p[1][0].toUpperCase() + p[1].slice(1)} class</b>`, `The <b>${p[2]}</b> is in the middle.`]; })
  ] });

  unit({ id: 's4-circuits', stage: S, branch: B, title: 'Electrical circuits (extension)', page: 'physics/electrical-circuits/', cards: [
    recall('What three things does a circuit need for current to flow?', 'An <b>energy source</b>, such as a cell', 'A <b>complete loop</b>', '<b>Conductors</b>, such as copper wire'),
    recall('What are <b>conductors</b> and <b>insulators</b>? Give two examples of each.', 'Conductors <b>let electricity flow</b>: copper, aluminium.', 'Insulators <b>don’t</b>: plastic, rubber.'),
    recall('What do <b>current</b>, <b>voltage</b> and <b>resistance</b> mean?', 'Current: how much charge <b>flows</b> each second (amps, A)', 'Voltage: the <b>push</b> (volts, V)', 'Resistance: how much a part <b>slows the current</b> (ohms, Ω)'),
    recall('Which meter goes in <b>series</b>, and which goes in <b>parallel</b>?', '<b>Ammeter</b>: in series, in the main loop.', '<b>Voltmeter</b>: in parallel, across a component.'),
    recall('What is the difference between a <b>cell</b> and a <b>battery</b>?', 'A cell is a <b>single</b> unit, like one AA.', 'A battery is <b>two or more cells</b> joined together.'),
    recall('How many paths does the current have in a <b>series</b> circuit? What about a <b>parallel</b> one?', 'Series: <b>one</b> path.', 'Parallel: <b>more than one</b>. Each branch is a path.'),
    explain('One lamp breaks in a <b>series</b> circuit. What happens to the others?', 'They all <b>go out</b>.', 'The only loop is broken, so no current can flow.'),
    explain('Why are the lights in a house wired in <b>parallel</b>?', 'You can turn one off and the <b>others stay on</b>.', 'Each one also gets the <b>full voltage</b>, so they are all bright.'),
    explain('You add a second lamp in <b>series</b>. Why do both lamps get dimmer?', 'The lamps <b>share</b> the voltage.', 'There is more resistance, so <b>less current</b> flows.'),
    explain('“The first lamp uses up the current.” What is wrong with this?', 'Current is <b>the same all the way around</b> a series circuit.', 'Lamps transfer <b>energy</b>. They don’t use up current.'),
    explain('Why does a power cord have <b>copper</b> inside and <b>plastic</b> outside?', 'Copper is a conductor, so it <b>carries the current</b>.', 'Plastic is an insulator, so it <b>keeps you safe</b>.'),
    explain('What is a <b>short circuit</b>, and why is it dangerous?', 'The current takes an easy path that <b>skips the components</b>.', 'A huge current flows, so wires get hot and can start a <b>fire</b>.'),
    calc(r => { const i = r.int(1, 5), R = r.int(2, 6); return [`A ${i * R} V battery is joined to a ${R} Ω resistor. What current flows?`, `I = ${frac('V', 'R')} = ${frac(i * R, R)}`, `<b>${i} A</b>`]; }),
    calc(r => { const n = r.int(2, 6); return [`${n} cells of 1.5 V are joined end to end. What is the total voltage?`, `${n} × 1.5`, `<b>${num(n * 1.5)} V</b>`]; }),
    calc(r => { const n = r.pick([2, 3, 4]), v = r.pick([1.5, 2, 3]); return [`${n} identical lamps are in <b>series</b> with a ${num(n * v)} V battery. What is the voltage across each lamp? What if they were in <b>parallel</b>?`, `Series: they share it. ${num(n * v)} ÷ ${n} = <b>${v} V</b> each`, `Parallel: each one gets the full <b>${num(n * v)} V</b>`]; }),
    calc(r => { const a = r.int(1, 5), b = r.int(1, 5); return [`Two lamps are on separate branches. The current is ${a} A in one and ${b} A in the other. What current leaves the battery?`, 'The branches join back together, so add them.', `${a} + ${b} = <b>${a + b} A</b>`]; })
  ] });
})();
