// COPY: edit this in teacher-tools/lesson-starter, then run flash-cards/sync-cards.js
// Stage 5 Physics starter questions, written from the Stage 5 site pages. How to add cards: ../README.md
(function () {
  const { unit, recall, explain, calc, num, round, frac, graph, dots, wave, forces } = typeof module !== 'undefined' ? require('./engine.js') : window.STARTER;
  const B = 'Physics', S = 5;

  unit({ id: 's5-motion', stage: S, branch: B, title: 'Motion', page: 'physics/motion/', cards: [
    recall('What is the difference between <b>distance</b> and <b>displacement</b>?', 'Distance is how far you actually travelled along your path.', 'Displacement is how far you end up from the start, in a straight line, <b>with a direction</b>.'),
    recall('What is the difference between <b>speed</b> and <b>velocity</b>?', 'Speed is how fast something moves, like 60 km/h.', 'Velocity is speed <b>in a direction</b>, like 60 km/h north.'),
    recall('What are the three ways an object can <b>accelerate</b>?', 'Speed up, slow down, or <b>change direction</b>.', 'Acceleration is any change in velocity, measured in m/s².'),
    recall('What does a <b>flat line</b> mean on a distance–time graph? What about on a speed–time graph?', 'Distance–time: the object has <b>stopped</b>.', 'Speed–time: it moves at a <b>steady speed</b>.', 'Always read the y-axis first.'),
    explain('Dots are made every second. Describe this motion.' + dots([10, 18, 26, 34, 42]), 'The gaps get <b>bigger</b>, so it goes further each second.', 'It is <b>speeding up</b>.'),
    explain('Dots are made every second. Describe this motion.' + dots([42, 34, 26, 18, 10]), 'The gaps get <b>smaller</b>, so it goes less far each second.', 'It is <b>slowing down</b>.'),
    explain('A car drives around a roundabout at a steady 30 km/h. Is its velocity changing? Why?', '<b>Yes.</b> Its speed is constant, but its <b>direction</b> keeps changing.', 'Velocity includes direction, so the velocity changes.'),
    explain('A plane cruises in a straight line at a steady 900 km/h. What is its acceleration?', '<b>Zero.</b>', 'Acceleration is how quickly velocity <b>changes</b>, not how fast something is going.'),
    explain('Why does using a phone make a car’s stopping distance longer?', 'The driver takes longer to react.', 'The car keeps going at full speed during that time, so the <b>reaction distance</b> is longer.', 'The braking distance stays the same.'),
    calc(r => { const v = r.int(2, 12), t = r.int(5, 20, 5), who = r.pick(['A cyclist rides', 'A dog runs', 'A drone flies', 'A kayaker paddles']); return [`${who} ${num(v * t)} m in ${t} s. What is the average speed?`, `v = ${frac('d', 't')} = ${frac(v * t, t)}`, `<b>${v} m/s</b>`]; }),
    calc(r => { const v = r.int(8, 30), t = r.int(10, 60, 10); return [`A bus travels at ${v} m/s for ${t} s. How far does it go?`, `d = v × t = ${v} × ${t}`, `<b>${num(v * t)} m</b>`]; }),
    calc(r => { const v = r.int(3, 9), t = r.int(20, 90, 10); return [`How long does it take to run ${num(v * t)} m at ${v} m/s?`, `t = ${frac('d', 'v')} = ${frac(v * t, v)}`, `<b>${t} s</b>`]; }),
    calc(r => { const m = r.int(1, 6) * 5; return r.pick([0, 1]) ? [`Change ${m * 3.6} km/h to m/s.`, `km/h to m/s: <b>divide</b> by 3.6`, `${m * 3.6} ÷ 3.6 = <b>${m} m/s</b>`] : [`Change ${m} m/s to km/h.`, `m/s to km/h: <b>multiply</b> by 3.6`, `${m} × 3.6 = <b>${m * 3.6} km/h</b>`]; }),
    calc(r => { const b = r.int(10, 40, 10), a = b + r.int(20, 60, 10), d = r.pick([['east', 'west'], ['north', 'south']]); return [`A dog runs ${a} m ${d[0]}, then ${b} m ${d[1]}. Find its distance and its displacement.`, `Distance: ${a} + ${b} = <b>${a + b} m</b>`, `Displacement: ${a} − ${b} = <b>${a - b} m ${d[0]}</b>`]; }),
    calc(r => { const a = r.int(2, 5), t = r.int(3, 8), u = r.int(0, 10, 2), v = u + a * t; return [u ? `A car speeds up from ${u} m/s to ${v} m/s in ${t} s. What is its acceleration?` : `A car starts from rest and reaches ${v} m/s in ${t} s. What is its acceleration?`, `a = ${frac('v − u', 't')} = ${frac(`${v} − ${u}`, t)}`, `<b>${a} m/s²</b>`]; }),
    calc(r => { const a = r.int(2, 4), t = r.int(2, 5), v = r.int(0, 6, 2), u = v + a * t; return [`A cyclist slows from ${u} m/s to ${v ? v + ' m/s' : 'a stop'} in ${t} s. What is their acceleration?`, `a = ${frac('v − u', 't')} = ${frac(`${v} − ${u}`, t)}`, `<b>−${a} m/s²</b>. The minus sign means slowing down.`]; }),
    calc(r => { const v1 = r.int(1, 2), t1 = r.int(20, 40, 20), stop = r.int(10, 20, 10), v2 = r.int(3, 6), t2 = 20, d1 = v1 * t1, d2 = d1 + v2 * t2, T = t1 + stop + t2; return [`Which part of this trip was fastest? Find its speed.` + graph([[0, 0], [t1, d1], [t1 + stop, d1], [T, d2]], 'time (s)', 'distance (m)', 10, 20), `The <b>last</b> part, because it is the steepest.`, `speed = ${frac('rise', 'run')} = ${frac(`${d2} − ${d1}`, `${T} − ${t1 + stop}`)} = <b>${v2} m/s</b>`]; }),
    calc(r => { const v = r.int(10, 30, 5), t = r.pick([1, 1.5, 2]), b = r.int(10, 40, 5); return [`A car travels at ${v} m/s. The driver takes ${t} s to react, then brakes for ${b} m. Find the stopping distance.`, `Reaction distance = ${v} × ${t} = ${num(v * t)} m`, `Stopping distance = ${num(v * t)} + ${b} = <b>${num(v * t + b)} m</b>`]; })
  ] });

  unit({ id: 's5-forces', stage: S, branch: B, title: 'Forces and Newton’s laws', page: 'physics/forces-and-newtons-laws/', cards: [
    recall('State <b>Newton’s first law</b>.', 'An object stays still, or keeps moving at a constant speed in a straight line, <b>unless a net force acts on it</b>.'),
    recall('State <b>Newton’s third law</b>.', 'When object A pushes on object B, B pushes back on A with an <b>equal and opposite</b> force.'),
    recall('What is <b>inertia</b>? What gives an object more of it?', 'The tendency of an object to keep doing what it is already doing.', 'More <b>mass</b> means more inertia.'),
    recall('What is the difference between <b>mass</b> and <b>weight</b>? Give the units.', 'Mass is how much matter is in an object, in <b>kilograms</b>.', 'Weight is the force of gravity on it, in <b>newtons</b>.'),
    recall('A force is a <b>vector</b>. What two things does its arrow show?', 'Its <b>size</b> (the length of the arrow).', 'Its <b>direction</b> (the arrowhead).'),
    explain('A bus brakes suddenly and you lurch forwards. Which law explains this, and how?', '<b>First law.</b> Your body was moving, so it keeps moving forwards.', 'The bus slows down, but nothing has slowed you down yet.'),
    explain('How can a rocket speed up in space, with no air to push on?', '<b>Third law.</b> The rocket pushes hot gas backwards.', 'The gas pushes the rocket <b>forwards</b> with an equal force. No air is needed.'),
    explain('Use Newton’s laws to explain how an airbag protects you.', 'It makes your body take <b>longer to stop</b>.', 'So the deceleration is smaller, and by F = ma the <b>force on you is smaller</b>.'),
    explain('Action and reaction forces are equal and opposite. Why don’t they cancel out?', 'They act on <b>different objects</b>.', 'Your push acts on the wall. The wall’s push acts on you.'),
    explain('A skydiver falls at terminal velocity. What can you say about the forces?', 'Air resistance is <b>equal</b> to weight.', 'The net force is zero, so the speed stays the same.'),
    explain('Your foot pushes the ground backwards. Name the other force in the pair.', 'The <b>ground pushes your foot forwards</b>.', 'Swap the two objects and turn the arrow around.'),
    calc(r => { let a = r.int(20, 90, 10), b = r.int(20, 90, 10); if (a === b) b += 10; return ['Find the net force on this box.' + forces(a, b), `${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}`, `<b>${Math.abs(a - b)} N to the ${a > b ? 'left' : 'right'}</b>`]; }),
    calc(r => { const a = r.int(100, 300, 50), b = r.int(100, 300, 50), f = r.int(50, a + b - 50, 50); return [`Two people push a car right with ${a} N and ${b} N. Friction is ${f} N to the left. Find the net force.`, `${a} + ${b} − ${f}`, `<b>${a + b - f} N to the right</b>`]; }),
    calc(r => { const m = r.int(800, 1600, 100), a = r.int(2, 5); return [`What net force accelerates a ${num(m)} kg car at ${a} m/s²?`, `F = ma = ${num(m)} × ${a}`, `<b>${num(m * a)} N</b>`]; }),
    calc(r => { const a = r.int(2, 6), m = r.int(40, 80, 5); return [`A ${m} kg skater is pushed with a net force of ${num(m * a)} N. What is their acceleration?`, `a = ${frac('F', 'm')} = ${frac(num(m * a), m)}`, `<b>${a} m/s²</b>`]; }),
    calc(r => { const m = r.int(2, 6), a = r.int(2, 5), f = r.int(2, 8); return [`A ${m} kg box is pulled right with ${m * a + f} N. Friction is ${f} N. Find its acceleration.`, `Net force first: ${m * a + f} − ${f} = ${m * a} N`, `a = ${frac('F', 'm')} = ${frac(m * a, m)} = <b>${a} m/s² to the right</b>`]; }),
    calc(r => { const m = r.int(5, 90, 5), p = r.pick([['Earth', 9.8], ['the Moon', 1.6]]); return [`What is the weight of a ${m} kg object on ${p[0]}? (g = ${p[1]} m/s²)`, `W = mg = ${m} × ${p[1]}`, `<b>${num(m * p[1])} N</b>`]; })
  ] });

  unit({ id: 's5-energy', stage: S, branch: B, title: 'Energy and efficiency', page: 'physics/energy/', cards: [
    recall('State the <b>law of conservation of energy</b>.', 'Energy can’t be created or destroyed. It can only be <b>transferred or transformed</b>.', 'The total in a closed system stays the same.'),
    recall('What is the difference between an energy <b>transfer</b> and a <b>transformation</b>?', 'Transfer: energy moves to a new place or object, in the same form.', 'Transformation: energy <b>changes form</b>.'),
    recall('What does the <b>width</b> of each arrow show in a Sankey diagram?', '<b>How much energy</b> it carries.', 'The widths going out add up to the width going in.'),
    recall('Name the energy input, the useful output and the wasted output of a <b>car engine</b>.', 'Input: <b>chemical</b> (fuel).', 'Useful: <b>kinetic</b>.', 'Wasted: <b>thermal and sound</b>.'),
    recall('What is a <b>closed system</b>?', 'A system where no energy can get in or out, so the <b>total energy stays the same</b>.'),
    recall('Write the energy flow chart for a <b>torch</b>.', 'chemical (battery) → electrical (wires) → <b>light + thermal</b> (globe)'),
    explain('“My phone battery used up all its energy.” What really happened to the energy?', 'It was <b>transformed</b>, not destroyed.', 'Most of it is now thermal energy, spread out in the surroundings.'),
    explain('A dropped ball never bounces back to its starting height. Why?', 'Some energy became <b>heat and sound</b> when it hit the ground.', 'Less energy is left to lift it, but the total has not changed.'),
    explain('An ad says a new motor is <b>110% efficient</b>. What is wrong with this?', 'It would give out more energy than it takes in.', 'That breaks the <b>law of conservation of energy</b>. Real machines are below 100%.'),
    explain('Give two ways to make a machine more efficient, and say why each one works.', '<b>Oil the moving parts:</b> less friction, so less wasted heat.', '<b>Use better wires:</b> less electrical resistance, so less wasted heat.', 'Other answers are possible.'),
    calc(r => { const e = r.int(20, 90, 5), t = r.pick([200, 400, 600, 1000, 2000]); return [`A ${r.pick(['motor', 'fan', 'pump'])} takes in ${num(t)} J and gives out ${num(t * e / 100)} J of useful energy. Find its efficiency.`, `${frac('useful out', 'total in')} × 100 = ${frac(num(t * e / 100), num(t))} × 100`, `<b>${e}%</b>`]; }),
    calc(r => { const t = r.int(400, 1000, 100), u = r.int(100, t - 100, 50); return [`A machine takes in ${num(t)} J. ${u} J is useful. How much is wasted?`, 'total in = useful out + wasted out', `${num(t)} − ${u} = <b>${t - u} J</b>`]; }),
    calc(r => { const e = r.pick([30, 40, 50]), t = r.int(200, 900, 100); return [`An LED globe is ${e}% efficient. It takes in ${t} J. How much light energy does it give out?`, `${e}% = ${num(e / 100)}`, `${num(e / 100)} × ${t} = <b>${num(e * t / 100)} J</b>`]; }),
    calc(r => { const e = r.pick([25, 50, 75, 80]), t = r.int(2000, 8000, 1000); return [`A motor is ${e}% efficient. It gives ${num(t * e / 100)} J of useful energy. How much energy does it take in?`, `energy in = ${num(t * e / 100)} ÷ ${num(e / 100)}`, `<b>${num(t)} J</b>. It must be more than the useful energy.`]; }),
    calc(r => { const t = r.int(200, 800, 100), w = r.pick([10, 20, 25, 40]); return [`A charger takes in ${t} J and wastes ${num(t * w / 100)} J as heat. What is its efficiency?`, `Useful = ${t} − ${num(t * w / 100)} = ${num(t - t * w / 100)} J`, `${frac(num(t - t * w / 100), t)} × 100 = <b>${100 - w}%</b>`]; }),
    calc(r => { const top = r.int(1000, 5000, 500), p = r.int(200, top - 200, 100); return [`A skater on a frictionless ramp has ${num(top)} J of potential energy at the top. Partway down, ${num(p)} J of it is left. How much kinetic energy do they have?`, `The total stays ${num(top)} J.`, `${num(top)} − ${num(p)} = <b>${num(top - p)} J</b>`]; })
  ] });

  unit({ id: 's5-circuits', stage: S, branch: B, title: 'Electrical circuits', page: 'physics/electrical-circuits/', cards: [
    recall('Name the unit for <b>current</b>, <b>voltage</b> and <b>resistance</b>.', 'Current: <b>amps (A)</b>', 'Voltage: <b>volts (V)</b>', 'Resistance: <b>ohms (Ω)</b>'),
    recall('How do you connect an <b>ammeter</b>? How do you connect a <b>voltmeter</b>?', 'Ammeter: <b>in series</b>, in the loop.', 'Voltmeter: <b>in parallel</b>, across the component.'),
    recall('In a <b>series</b> circuit, what happens to the current and the voltage?', 'Current is the <b>same everywhere</b>.', 'Voltage is <b>shared</b> between the components.'),
    recall('In a <b>parallel</b> circuit, what happens to the current and the voltage?', 'Current <b>splits</b> between the branches.', 'Each branch gets the <b>full supply voltage</b>.'),
    recall('Name three things every working circuit needs.', 'An <b>energy source</b>, <b>conducting wires</b> in a complete loop, and a <b>load</b> such as a lamp.', 'Most also have a switch.'),
    explain('One lamp breaks in a series circuit, and one breaks in a parallel circuit. What happens to the other lamps?', 'Series: they all go <b>off</b>, because the only loop is broken.', 'Parallel: they stay <b>on</b>, because their loops are still complete.'),
    explain('“There is less current after a lamp, because the lamp uses some up.” What is wrong with this?', 'Current is the <b>same</b> before and after the lamp.', 'The lamp transforms the <b>energy</b> that the charges carry.'),
    explain('Why are homes wired in parallel?', 'Every appliance gets the full <b>230 V</b>.', 'You can switch one off, or one can break, and the rest <b>keep working</b>.'),
    explain('You add more identical lamps in series. What happens to their brightness, and why?', 'They get <b>dimmer</b>.', 'The lamps share the supply voltage, so each one gets less.'),
    calc(r => { const i = r.int(1, 5), R = r.int(2, 12); return [`A ${i * R} V supply is connected to a ${R} Ω resistor. What current flows?`, `I = ${frac('V', 'R')} = ${frac(i * R, R)}`, `<b>${i} A</b>`]; }),
    calc(r => { const i = r.pick([0.2, 0.5, 2, 3]), R = r.int(5, 40, 5); return [`A current of ${i} A flows through a ${R} Ω resistor. What is the voltage across it?`, `V = IR = ${i} × ${R}`, `<b>${num(i * R)} V</b>`]; }),
    calc(r => { const i = r.pick([0.1, 0.2, 0.5, 2]), R = r.int(10, 60, 10); return [`A lamp has ${num(i * R)} V across it and ${i} A through it. What is its resistance?`, `R = ${frac('V', 'I')} = ${frac(num(i * R), i)}`, `<b>${R} Ω</b>`]; }),
    calc(r => { const v = r.pick([6, 9, 12]), a = r.int(1, v - 2); return [`A lamp and a buzzer are in <b>series</b> with a ${v} V battery. The lamp has ${a} V across it. What is the voltage across the buzzer?`, 'In series, the voltages add up to the supply.', `${v} − ${a} = <b>${v - a} V</b>`]; }),
    calc(r => { const a = r.int(2, 9) / 10, b = r.int(2, 9) / 10; return [`Two lamps are in <b>parallel</b>. One carries ${a} A and the other carries ${b} A. What current leaves the battery?`, 'In parallel, the branch currents add up.', `${a} + ${b} = <b>${num(a + b)} A</b>`]; }),
    calc(r => { const v = r.pick([12, 24, 230]), i = r.int(2, 9); return [`A heater runs at ${v} V and draws ${i} A. What is its power?`, `P = VI = ${v} × ${i}`, `<b>${num(v * i)} W</b>`]; }),
    calc(r => { const p = r.int(1, 3, 0.5), h = r.int(2, 8), c = r.pick([30, 40]); return [`A ${num(p * 1000)} W heater runs for ${h} hours. Electricity costs ${c} cents per kWh. What does it cost?`, `Energy = ${p} kW × ${h} h = ${num(p * h)} kWh`, `${num(p * h)} × ${c} = ${num(p * h * c)} cents = <b>$${(p * h * c / 100).toFixed(2)}</b>`]; }),
    calc(r => { const p = r.int(20, 100, 20), m = r.int(1, 5); return [`How much energy does a ${p} W lamp transform in ${m} minute${m > 1 ? 's' : ''}?`, `Time in seconds: ${m} × 60 = ${m * 60} s`, `E = Pt = ${p} × ${m * 60} = <b>${num(p * m * 60)} J</b>`]; })
  ] });

  unit({ id: 's5-sources', stage: S, branch: B, title: 'Energy sources and the future', page: 'physics/energy-sources/', cards: [
    recall('Sort these: wind, coal, solar, gas, hydro, uranium.', '<b>Renewable:</b> wind, solar, hydro.', '<b>Non-renewable:</b> coal, gas, uranium.'),
    recall('What does <b>non-renewable</b> mean?', 'It is <b>used up much faster than nature can replace it</b>.', 'Coal, oil, gas and uranium are examples.'),
    recall('Write the energy chain for a <b>coal</b> power station.', 'chemical → thermal → kinetic → <b>electrical</b>'),
    recall('Write the energy chain for a <b>hydro</b> power station.', 'gravitational potential → kinetic → <b>electrical</b>'),
    recall('What are the jobs of the <b>turbine</b> and the <b>generator</b>?', 'Turbine: steam, wind or water <b>spins</b> it.', 'Generator: magnets spin past coils of wire, which pushes a <b>current</b> through the wire.'),
    recall('How is a <b>solar panel</b> different from most other power sources?', 'It has no turbine and no moving parts.', 'It turns <b>light directly into electrical energy</b>.'),
    explain('“Renewable energy makes no pollution at all.” How would you correct this?', 'Renewable means it <b>won’t run out</b>.', 'Building the panels and turbines still needs mining and factories, but they release almost no greenhouse gases while running.'),
    explain('Why does a grid with lots of solar and wind need storage?', 'Their output changes with the <b>weather and time of day</b>, but people always need power.', 'Batteries and pumped hydro save energy for later.'),
    explain('Describe how <b>pumped hydro</b> stores energy.', 'Spare electricity pumps water <b>uphill</b> into a dam.', 'When power is needed, the water flows back down <b>through turbines</b>.'),
    explain('Why is hydro (about 90%) more efficient than coal (35 to 40%)?', 'Coal must be burned to make steam, and a lot of that <b>heat escapes</b>.', 'Hydro has fewer steps and no burning.'),
    explain('Give one advantage and one disadvantage of <b>wind</b> power.', 'Advantage: free fuel, or no CO₂ while running.', 'Disadvantage: only works when the wind blows, or noise, or harm to birds.'),
    explain('Suggest a power source for a remote, sunny farm that needs power day and night.', '<b>Solar panels with a battery</b> for the night.', 'A small backup generator covers several cloudy days in a row.'),
    calc(r => { const e = r.pick([35, 40]), c = r.int(200, 1000, 100); return [`A coal station is ${e}% efficient. How much electrical energy comes from ${num(c)} MJ of coal?`, `${num(e / 100)} × ${num(c)} = <b>${num(c * e / 100)} MJ</b>`, 'The rest is wasted, mostly as heat.']; }),
    calc(r => { const k = r.pick([5, 6, 8, 10]), h = r.int(3, 6), u = r.int(5, 14); return [`Rooftop panels make ${k} kW for ${h} hours. The home uses ${u} kWh in that time. How much energy is left to store or sell?`, `Made: ${k} × ${h} = ${k * h} kWh`, `${k * h} − ${u} = <b>${k * h - u} kWh</b>`]; }),
    calc(r => { const a = r.int(20, 40, 5), up = r.int(2, 4), y = r.int(3, 6); return [`A country gets ${a}% of its electricity from renewables. This rises by ${up} percentage points each year. Predict the share in ${y} years.`, `${y} × ${up} = ${y * up}`, `${a} + ${y * up} = <b>${a + y * up}%</b>, if the trend stays the same.`]; })
  ] });

  unit({ id: 's5-waves', stage: S, branch: B, title: 'Waves', page: 'physics/waves/', cards: [
    recall('What does a wave carry from place to place? What does it not carry?', 'It carries <b>energy</b>.', 'It does not carry the <b>particles</b> along. They move back and forth around the same spot.'),
    recall('What is the difference between a <b>transverse</b> and a <b>longitudinal</b> wave?', 'Transverse: particles vibrate <b>at right angles</b> to the direction of travel.', 'Longitudinal: particles vibrate <b>along</b> the direction of travel.'),
    recall('Give one example of a transverse wave and one of a longitudinal wave.', 'Transverse: light, water waves or a rope.', 'Longitudinal: <b>sound</b>, or a slinky being pushed and pulled.'),
    recall('What do <b>amplitude</b>, <b>wavelength</b> and <b>frequency</b> mean?', 'Amplitude: height of a crest from the <b>middle</b> line.', 'Wavelength: distance from one crest to the next.', 'Frequency: waves per second, in hertz.'),
    recall('List the electromagnetic spectrum from longest to shortest wavelength.', 'Radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma', 'Raging Martians Invaded Venus Using X-ray Guns'),
    recall('Which waves need a <b>medium</b>: mechanical or electromagnetic?', '<b>Mechanical</b> waves, such as sound.', 'Electromagnetic waves, such as light, can cross empty space.'),
    explain('You hear nothing from a ringing phone in a jar with no air, but you see its screen light up. Why?', 'Sound is <b>mechanical</b>, so it needs air particles.', 'Light is <b>electromagnetic</b>, so it can cross a vacuum.'),
    explain('A ball floats far out at sea. What does it do as waves pass?', 'It <b>bobs up and down</b> in about the same place.', 'The energy moves along. The water mostly doesn’t.'),
    explain('Why can UV and X-rays damage your cells when radio waves can’t?', 'They have a <b>higher frequency</b>, so they carry more energy.'),
    explain('A wave’s speed stays the same, but its frequency goes up. What happens to its wavelength?', 'It gets <b>shorter</b>.', 'More waves fit into each second, so each one must be shorter.'),
    explain('Which electromagnetic wave would you use to find a person lost in the bush at night? Why?', '<b>Infrared.</b> Warm bodies give it out, even in the dark.'),
    calc(r => { const f = r.int(2, 12), l = r.pick([0.5, 2, 3, 4, 5]); return [`A wave has a frequency of ${f} Hz and a wavelength of ${l} m. How fast is it?`, `v = fλ = ${f} × ${l}`, `<b>${num(f * l)} m/s</b>`]; }),
    calc(r => { const f = r.pick([85, 170, 340, 680]); return [`Sound travels at 340 m/s in air. What is the wavelength of a ${f} Hz note?`, `λ = ${frac('v', 'f')} = ${frac(340, f)}`, `<b>${num(340 / f)} m</b>`]; }),
    calc(r => { const f = r.int(2, 8), l = r.pick([0.5, 1.5, 2, 3]); return [`A wave travels at ${num(f * l)} m/s. Its wavelength is ${l} m. What is its frequency?`, `f = ${frac('v', 'λ')} = ${frac(num(f * l), l)}`, `<b>${f} Hz</b>`]; }),
    calc(r => { const a = r.int(2, 9), l = r.int(4, 20, 2); return ['Find the amplitude and the wavelength.' + wave(a, l), `Amplitude: middle to crest = <b>${a} cm</b>`, `Wavelength: crest to crest = <b>${l} cm</b>`]; }),
    calc(r => { const f = r.int(2, 6), t = r.int(3, 10); return [`${f * t} waves pass a jetty in ${t} s. What is the frequency?`, `${f * t} ÷ ${t}`, `<b>${f} Hz</b>`]; })
  ] });

  unit({ id: 's5-sound', stage: S, branch: B, title: 'Sound', page: 'physics/sound/', cards: [
    recall('What sets the <b>pitch</b> of a sound? What sets its <b>loudness</b>?', 'Pitch: <b>frequency</b>.', 'Loudness: <b>amplitude</b>.'),
    recall('What are <b>compressions</b> and <b>rarefactions</b>?', 'Compression: particles are <b>squashed together</b>.', 'Rarefaction: particles are <b>spread out</b>.'),
    recall('What range of frequencies can humans hear? What do we call sound above it?', 'About <b>20 Hz to 20 000 Hz</b>.', 'Above that is <b>ultrasound</b>.'),
    recall('Put these in order: cochlea, eardrum, auditory nerve, ear canal, three tiny bones.', 'ear canal → eardrum → three tiny bones → cochlea → <b>auditory nerve</b> → brain'),
    recall('Does sound travel fastest in a solid, a liquid or a gas?', 'Usually a <b>solid</b>.', 'The particles are close together and strongly linked, so they pass on each push quickly.'),
    explain('Why can’t sound travel through space?', 'Sound passes from <b>particle to particle</b>.', 'Space is a vacuum, so there are almost no particles to pass it on.'),
    explain('An ambulance drives past you. What happens to the pitch of the siren, and why?', 'Towards you: waves are squashed together, so the pitch is <b>higher</b>.', 'Away from you: waves are stretched out, so the pitch is <b>lower</b>.', 'This is the Doppler effect.'),
    explain('You pluck a guitar string harder. What changes, and what stays the same?', 'The <b>amplitude</b> is bigger, so it is louder.', 'The <b>frequency</b> and pitch stay the same.'),
    explain('Why can loud music damage your hearing for good?', 'It damages the <b>hair cells</b> in the cochlea.', 'They don’t grow back.'),
    explain('How does ultrasound show how deep something is inside the body?', 'The sound <b>reflects</b> where two tissues meet.', 'The <b>time</b> the echo takes shows the depth: a longer time means deeper.'),
    explain('A longer yidaki (didgeridoo) gives a lower note. Why?', 'The <b>air column</b> inside is longer.', 'It vibrates at a lower frequency, so the pitch is lower.'),
    calc(r => { const t = r.int(2, 9); return [`You hear thunder ${t} s after the lightning. How far away was it? (Sound: 340 m/s)`, `d = v × t = 340 × ${t}`, `<b>${num(340 * t)} m</b>, about ${num(round(0.34 * t, 1))} km`]; }),
    calc(r => { const t = r.int(1, 4) * 2; return [`You clap and hear the echo from a cliff ${t} s later. How far away is the cliff? (Sound: 340 m/s)`, `The sound goes there <b>and back</b>, so one way takes ${t / 2} s.`, `d = 340 × ${t / 2} = <b>${num(170 * t)} m</b>`]; }),
    calc(r => { const t = r.pick([0.2, 0.4, 0.6, 0.8, 1.2]); return [`A ship’s sound pulse returns from the sea floor after ${t} s. How deep is the water? (Sound in water: 1500 m/s)`, `Time to go down: ${t} ÷ 2 = ${num(t / 2)} s`, `d = 1500 × ${num(t / 2)} = <b>${num(750 * t)} m</b>`]; }),
    calc(r => { const n = r.int(2, 8), t = r.pick([0.01, 0.02]); return [`An oscilloscope shows ${n} whole waves in ${t} s. What is the frequency?`, `f = ${n} ÷ ${t}`, `<b>${num(n / t)} Hz</b>`]; })
  ] });

  unit({ id: 's5-light', stage: S, branch: B, title: 'Light', page: 'physics/light/', cards: [
    recall('Name four things that can happen when light hits a material.', '<b>Absorption, reflection, refraction</b> and <b>scattering</b>.'),
    recall('State the <b>law of reflection</b>. Where are the angles measured from?', 'Angle of incidence = angle of reflection.', 'Measure both from the <b>normal</b>, the line at 90° to the surface.'),
    recall('What do <b>transparent</b>, <b>translucent</b> and <b>opaque</b> mean?', 'Transparent: lets light through clearly.', 'Translucent: lets some through, but blurry.', 'Opaque: lets <b>no</b> light through.'),
    recall('What do the <b>pupil</b> and the <b>retina</b> do?', 'Pupil: lets light into the eye.', 'Retina: <b>absorbs</b> the light and turns it into signals for the brain.'),
    recall('What is the difference between a <b>convex</b> and a <b>concave</b> lens?', 'Convex: thicker in the middle, brings light <b>together</b>.', 'Concave: thinner in the middle, spreads light <b>apart</b>.'),
    recall('What is <b>refraction</b>? What causes it?', 'Light <b>changes direction</b> as it enters a new material at an angle.', 'It happens because its <b>speed changes</b>.'),
    explain('Light goes from air into glass at an angle. Which way does it bend, and why?', '<b>Towards the normal</b>, because it slows down.', 'FAST: Faster → Away, Slower → Towards.'),
    explain('Why does a red apple look <b>black</b> in pure blue light?', 'The apple absorbs blue light and reflects only red.', 'There is no red light to reflect, so <b>no light</b> reaches your eye.'),
    explain('Why is the sky blue?', 'Gas molecules in the air <b>scatter blue light</b> much more than red.', 'The scattered blue light reaches us from every part of the sky.'),
    explain('Why does a swimming pool look shallower than it is?', 'Light from the bottom <b>bends away from the normal</b> as it leaves the water.', 'Your brain assumes it came in a straight line, from a higher place.'),
    explain('White light shines through a red filter. What comes out, and why?', 'Only <b>red</b> light.', 'The filter <b>absorbs</b> the other colours. It doesn’t add red.'),
    explain('A person sees near things clearly, but far things are blurry. Which lens helps, and how?', 'They are short-sighted: light focuses <b>in front of</b> the retina.', 'A <b>concave</b> lens spreads the light so that it focuses on the retina.'),
    calc(r => { const a = r.int(15, 75, 5); return [`A ray hits a mirror at ${a}° from the <b>normal</b>. What is the angle of reflection?`, 'Angle of reflection = angle of incidence', `<b>${a}°</b>, on the other side of the normal`]; }),
    calc(r => { const a = r.int(15, 75, 5); return [`A ray makes an angle of ${a}° with the <b>mirror</b>. What is the angle of reflection?`, `Measure from the normal: 90 − ${a} = ${90 - a}°`, `Angle of reflection = <b>${90 - a}°</b>`]; }),
    calc(r => { const c = r.pick([['red and green', 'yellow'], ['green and blue', 'cyan'], ['red and blue', 'magenta'], ['red, green and blue', 'white']]); return [`${c[0][0].toUpperCase() + c[0].slice(1)} torches shine on the same spot of a white wall. What colour do you see?`, `The wall reflects all of them into your eye.`, `<b>${c[1][0].toUpperCase() + c[1].slice(1)}</b>`]; })
  ] });
})();
