/* Inspiration Cards: the questions. Edit, add or remove cards here.

   Each card is [question, what to do next, example, stuck, 'make'].
     {a|b|c} in a question  one of these is picked at random, and students can tap it to swap it
     stuck                  which "I'm stuck because" choices show the card. Any mix of:
                              n no ideas yet, o the idea feels ordinary, m too many ideas, w it isn't working
     'make'                 only for things you build. Leave it out if the card also suits an app, event, story or investigation
   The questions are our own wording of well-known idea starters (SCAMPER, constraints, worst idea first, biomimicry). */
(function (root) {
  'use strict';
  const KINDS = [
    { id: 'who', name: 'Who it’s for', colour: '#a3264f', cards: [
      ['What if it was for {a toddler|a teenager|a busy parent|a retiree|a tourist who doesn’t speak English}?', 'What’s the first thing you’d have to change? Would that change help your real user too?', 'A lunch box for a toddler needs a lid that’s easy to open. Plenty of adults would like that as well.', 'now'],
      ['What if your user could {only use one hand|not see it|not hear it|only reach as high as a wheelchair seat}?', 'Go through each step of using it. Where would they get stopped?', 'A jar that opens with one hand suits someone with a broken arm, and someone who’s holding a baby.', 'ow'],
      ['Who would never use this? What would it take to change their mind?', 'Write down their best reason for saying no. Design for that reason.', '“I’d never carry a water bottle. They’re too bulky.” So what if it folded flat when it was empty?', 'ow'],
      ['What would annoy your user, even if it worked?', 'List three small annoyances. Fix the one they’d meet most often.', 'An alarm that wakes you up on time, and wakes the whole house with you.', 'nw'],
      ['What if {ten|a hundred|a thousand} people used it in the same day?', 'What would wear out, run out or cause a queue first?', 'A sign-up table works for ten people. For a thousand, they could scan a code and sign up while they wait.', 'ow'],
      ['What does your user do now, without your idea?', 'Watch someone do it, or act it out. Note each time they stop, sigh or start again.', 'Someone props a door open with their foot while they carry boxes. That foot is a clue.', 'nw'],
      ['How do you want your user to feel: {calm|proud|brave|curious|like they belong}?', 'Change one thing so that they’re more likely to feel that way.', 'To help new students feel that they belong, a school map could show where people sit at lunch.', 'nom'],
      ['What if the person paying for it isn’t the person using it?', 'What does each of them care about? Which idea suits them both?', 'A child wants a fun toothbrush. The parent wants one that lasts.', 'om'],
    ] },
    { id: 'limits', name: 'Money, time and tools', colour: '#8a5300', cards: [
      ['What if your budget was {halved|doubled|ten times bigger|zero}?', 'What would you change first? That shows you what matters most in your idea.', 'With no money, a poster campaign turns into chalk drawings on the path. People might notice those more.', 'nomw'],
      ['What if you had to finish it {today|by tomorrow|in one lesson}?', 'What’s the smallest version that would still help someone? Could you make that one first?', 'You don’t have time to build an app, but you could test the idea with six paper screens.', 'mw'],
      ['What if you had a whole year?', 'What would you add? Is there a small piece of it that you could do now?', 'With a year, you’d test your garden design in every season. This week, you could ask a gardener about each one.', 'no'],
      ['What if you lost the one tool, app or skill that you’re relying on?', 'Find two other ways to get the same result.', 'No laser cutter? Use a craft knife and a template, or change the shape so that it only needs straight cuts.', 'ow'],
      ['What if you could only use what’s in this room?', 'Pick up three things near you. What could each one do for your idea?', 'A ruler, a rubber band and a paper cup could be a tiny catapult, a phone amplifier or a plant pot holder.', 'no'],
      ['What if it had to do its job in {five seconds|one minute|one step}?', 'Which steps could you join, skip or do beforehand?', 'A first aid kit is faster to use if each pocket holds everything for one kind of injury.', 'ow'],
      ['What if you could only keep one feature?', 'Choose it. Now make that one thing really good before you add anything else.', 'A study app with one brilliant timer is better than one with ten features that don’t quite work.', 'mw'],
      ['Who could do one part of this better than you?', 'What would you ask them? Could they help, teach you or give you feedback?', 'An aunt who sews could show you which stitch won’t pull apart.', 'mw'],
    ] },
    { id: 'stuff', name: 'Materials and making', colour: '#a8420f', cards: [
      ['What if you made it from {card|fabric|metal|timber|something you’d normally throw away}?', 'What would that do to the cost, the way you make it and how strong it is?', 'A timber phone stand is heavier than a card one, so it’s harder to knock over. But it takes longer to make.', 'now', 'make'],
      ['Which material could you swap for a cheaper one without your user noticing?', 'What would you have to test, to be sure that it still works?', 'The back of a picture frame could be thick card, because nobody sees it.', 'ow', 'make'],
      ['What if you couldn’t use any {glue|screws|plastic|electricity}?', 'How else could it hold together or do its job?', 'Without glue, two pieces of plywood can slot into each other. Then it also packs flat.', 'ow', 'make'],
      ['Where will it break first?', 'Point to the exact spot. Make it thicker, change its shape or spread out the load.', 'Bag straps often tear where they’re sewn on. A stitched square spreads the pull over more fabric.', 'w', 'make'],
      ['What if it had to be {waterproof|soft|see-through|light enough to post}?', 'Which material would do that? What else would have to change?', 'A see-through pencil case has one more use. You can take it into an exam.', 'no', 'make'],
      ['What if it was made from only one piece?', 'Could you fold, bend, cut or print it, instead of joining parts?', 'A card box can be one flat shape with clever folds.', 'ow', 'make'],
      ['What if somebody else had to put it together?', 'What could go wrong? Could the parts only fit the right way?', 'If each corner has a different shape, you can’t join the wrong two.', 'ow', 'make'],
      ['How could you test the risky part with card and tape first?', 'Which part are you least sure about? Make just that part, in ten minutes.', 'You don’t need the whole lamp to find out if the hinge will hold.', 'mw', 'make'],
    ] },
    { id: 'planet', name: 'Planet', colour: '#1d6b45', cards: [
      ['What would change if it had to be more sustainable?', 'Think about what it’s made of, how it gets here, how long it lasts and where it ends up. Improve one.', 'A party kit could be washed and lent to the next family, instead of thrown away.', 'now'],
      ['What would you change if sustainability wasn’t a requirement?', 'What does that version do better? Can you get the same result in a way that’s kinder to the planet?', 'Without that limit you’d use thick foam to protect it. Could folded card do the same job?', 'ow'],
      ['What if it had to last for {one day|ten years|a hundred years}?', 'What would you choose differently? How long does it really need to last?', 'A sign for a one-day event could be chalk. A sign for a walking track can’t.', 'no'],
      ['What happens to it when nobody wants it any more?', 'Could it be repaired, passed on, taken apart or turned into something else?', 'If it’s held together with screws, somebody can open it and replace the worn part.', 'ow'],
      ['What if people borrowed it or shared it, instead of owning it?', 'Where would it be kept? Who would look after it?', 'One good drill in a street library could save twenty families from buying one.', 'no'],
      ['What if it made no waste at all?', 'List everything that’s left over. Can you find a use for the biggest item?', 'Offcuts from a big cushion could be the stuffing for a small one.', 'ow'],
      ['What if it ran on {sunlight|a person moving|no power at all}?', 'What would you gain? What would you lose?', 'A sundial never needs a battery, but it’s no use at night.', 'no'],
      ['Could you solve the problem without making anything new?', 'What if you changed a rule, a habit or a place, or fixed something that’s already there?', 'If people keep missing the bin, moving it might work better than designing a new one.', 'nmw'],
    ] },
    { id: 'mix', name: 'Mix', colour: '#5b3aa0', cards: [
      ['Which two ideas on your list could you combine to make a new one?', 'Take the best part of each. What’s the new idea good at that the old ones weren’t?', 'A reading corner and a worm farm could become a garden seat with the worm farm underneath.', 'om'],
      ['Number your ideas. What do you get if you join {1 and 2|1 and 3|2 and 3|2 and 4|1 and 4|the first and the last}?', 'No swapping allowed until you’ve drawn it. Give it two minutes.', 'The strange pairs are useful, because nobody would have thought of them on purpose.', 'om'],
      ['What if it did a second job?', 'What is your user doing just before or just after they use it? Could it help with that too?', 'A hook for your bag could also hold your keys and charge your phone.', 'ow'],
      ['What would you get if you crossed it with {a backpack|a board game|a bicycle|a kitchen|a playground}?', 'List three things that are good about the second one. Borrow one of them.', 'Cross a fire drill with a board game, and teams could earn points for finding the safest way out.', 'no'],
      ['What are you good at outside school? How could it help here?', 'Name one skill from sport, music, games, cooking or family life. Use it on this problem.', 'If you play netball, you know how to signal across a noisy room. That could help a group project in a workshop.', 'n'],
      ['What if you added {sound|light|movement|a smell|a surprise}?', 'Would it help your user, or just decorate? Keep it only if it helps.', 'A soft click tells you that the lid is shut, so you don’t need to look.', 'no'],
      ['What if two people had to use it together?', 'What would each person do? Would that make it safer, faster or more fun?', 'A quiz where only one of you can see the question and only the other can answer.', 'no'],
      ['What’s missing from your mix?', 'Write what you know, what you have and who could help. Which list is shortest? Add to that one.', 'If you have plenty of materials but don’t know much about dogs, talk to a dog owner next.', 'nw'],
    ] },
    { id: 'flip', name: 'Flip it', colour: '#9b1c1c', cards: [
      ['If you had to make the problem worse, what would you do?', 'List five ways. Then write the opposite of each one. Is there an idea there?', 'To make a queue worse, you’d hide how long the wait is. So show people how long it will be.', 'now'],
      ['What’s the worst idea you can think of?', 'Write three terrible ones. What’s one good thing hiding inside each?', 'A chair made of ice is terrible. But a seat that disappears when nobody needs it might be useful.', 'no'],
      ['What if it did the opposite of what people expect?', 'Write down what everybody assumes about it. Turn one of those around.', 'Everyone assumes that the audience sits and the show moves. What if the audience moved?', 'o'],
      ['What if you {turned it upside down|turned it inside out|started at the end|swapped the big and small parts}?', 'Draw it quickly, even if it looks silly. What does it do better now?', 'A sauce bottle that stands on its lid is always ready to pour.', 'ow'],
      ['What if you took away the most important part?', 'How else could the job get done?', 'Take the pages out of a diary, and you might think of thirty-second voice notes.', 'o'],
      ['What if the user came to it, or it went to the user?', 'Which one happens now? Try the other one.', 'If people won’t walk to the library, a book trolley could visit the lunch area.', 'no'],
      ['What if the thing you’re trying to hide was the best feature?', 'Name the part you don’t like. How could you show it off?', 'Instead of hiding a repair in a jumper, mend it in bright thread.', 'ow'],
      ['What would somebody do to break it, cheat it or use it wrongly?', 'Pretend to be that person for two minutes. Now design for what you found.', 'People will lean on a display stand, even if there’s a sign asking them not to.', 'w'],
    ] },
    { id: 'borrow', name: 'Borrow', colour: '#0b6472', cards: [
      ['How does nature {grip|float|fold|keep cool|stay dry|send a warning}?', 'Pick one plant or animal that does it well. Copy how it works, not how it looks.', 'Velcro came from looking closely at the tiny hooks on burrs that stuck to a dog’s fur.', 'no'],
      ['Who has already solved a problem like this one?', 'Look somewhere very different, such as a hospital, a farm, a kitchen or a racing team. What do they do?', 'Kitchens put the same item in the same place every time. A messy tool cupboard could do that too.', 'nw'],
      ['How would {a chef|a nurse|a game designer|a farmer|a magician} solve this?', 'What do they care about most? Start from that.', 'A game designer would start with a level that’s easy to win. Could your instructions do that?', 'no'],
      ['How did people do this before {electricity|phones|plastic|cars}?', 'What was good about the old way? Is any of it worth bringing back?', 'Before fridges, people kept food cool in a box with wet cloth around it. It needed no power.', 'no'],
      ['What’s the best version of this you’ve ever used?', 'Name the exact part that made it good. How could yours have something like it?', 'You may love one pair of headphones because you can find the buttons without looking.', 'nw'],
      ['What other problem has the same shape as yours?', 'Describe yours without naming the object: “Keep … from …” or “Get … to …”. What else fits that sentence?', '“Keep small things from rolling away” fits beads, marbles, pills and peas.', 'nw'],
      ['What could you learn from something that already failed?', 'Find one, or remember one. What went wrong, and how will yours be different?', 'If last year’s event was empty by 2 pm, find out what people left to do.', 'w'],
      ['What if this had to work in {the desert|a submarine|a crowded train|a space station}?', 'What would that place force you to do? Would that change also help here?', 'In space, things float away. So every part is tied on, which also helps if you lose things.', 'o'],
    ] },
    { id: 'change', name: 'Change it', colour: '#1c5a9c', cards: [
      ['What if it was {tiny|huge|paper-thin|as long as the room}?', 'What could it do at that size that it can’t do now?', 'A tiny stage for finger puppets could travel to a hospital bed.', 'o'],
      ['What can you take away?', 'Remove one thing at a time. Stop when it no longer works, and put the last thing back.', 'If a form asks for ten things and you only use three, ask for three.', 'mw'],
      ['What if it could {fold|stack|roll up|come apart|clip onto something}?', 'Where would it live when nobody’s using it?', 'Chairs that stack turn a dining room into a dance floor.', 'ow', 'make'],
      ['What if it changed as you used it?', 'Could it get easier, harder, bigger or more personal over time?', 'A bike seat that moves up lets one bike last for years.', 'o'],
      ['What if you could adjust it?', 'Which one thing differs most between your users? Let them change that.', 'People have different-sized hands, so the strap needs more than one setting.', 'ow'],
      ['What if the order was different?', 'Write each step on its own piece of paper. Shuffle them. Is there an order that works better?', 'Starting a story at the most exciting moment makes people ask how it got there.', 'ow'],
      ['What if it had no words?', 'Could a shape, a colour, a picture or a sound explain it?', 'A flat plate on a door tells you to push. A handle tells you to pull.', 'ow'],
      ['What if you made {three|five|ten} different versions?', 'Change only one thing each time. Which one would your user pick, and why?', 'Draw the same logo in ten ways. The first three are usually the ones everybody thinks of.', 'nom'],
    ] },
    { id: 'again', name: 'Look again', colour: '#475569', cards: [
      ['Are you solving the real problem?', 'Ask “Why does that happen?” five times in a row. Write down each answer.', 'Students are late. Why? The bus is late. Why? It’s stuck at the school gate. So look at the gate.', 'nmw'],
      ['How would you explain the problem to a six-year-old?', 'Say it out loud in one sentence. Which part was hard to explain?', '“Grandad can’t hear the doorbell.” That’s shorter and clearer than “an accessible alert system”.', 'nmw'],
      ['Which idea would you be sad to throw away?', 'Why that one? Write the reason down, because it tells you what you care about.', 'If the best thing about it is that it would make your brother laugh, keep that in the next version.', 'm'],
      ['Which idea best meets your most important need?', 'Cover the others for now. What’s one thing you could do in ten minutes to test it?', 'If being quiet matters most, compare how loud each one is. Don’t compare how they look.', 'm'],
      ['What are you assuming that you haven’t checked?', 'List three things you think are true. How could you check the riskiest one today?', 'You assume that people will download it. Ask five people before you build it.', 'mw'],
      ['Which part already works?', 'Name it exactly, and keep it. Now change only the part next to it.', 'The handle is comfortable, but the lid leaks. You don’t need to start again. You need a new lid.', 'w'],
      ['If you started again now, what would you do differently?', 'What have you learned since you began? Is it a small change or a new start?', 'You’d measure the bag first this time. You can still measure it now.', 'w'],
      ['What would you try if nobody was ever going to see it?', 'Make that one. You can decide later if you want to show anyone.', 'Rough, silly drawings are quick, so you can afford to make a lot of them.', 'no'],
    ] },
  ];
  const ALL = KINDS.flatMap(k => k.cards.map((c, i) => ({ id: k.id + ':' + i, kind: k, q: c[0], next: c[1], eg: c[2], stuck: c[3], make: c[4] === 'make' })));
  const SLOT = /\{([^}]+)\}/;
  const IDEAS = {
    KINDS, ALL, byId: id => ALL.find(c => c.id === id),
    // stuck: '' or n, o, m, w. project: '', 'make' or 'other'. kind: '' or a kind id.
    pool: f => ALL.filter(c => (!f.stuck || c.stuck.includes(f.stuck)) && !(f.project === 'other' && c.make) && (!f.kind || c.kind.id === f.kind)),
    options: c => { const m = c.q.match(SLOT); return m ? m[1].split('|') : []; },
    parts: c => c.q.split(SLOT).filter((x, i) => i !== 1), // the words on each side of the slot
    text: (c, pick) => c.q.replace(SLOT, () => IDEAS.options(c)[pick || 0]),
    // The next card: one that hasn't been seen lately, and a different kind from the last one if possible.
    next(f, seen, rnd) {
      const pool = IDEAS.pool(f); if (!pool.length) return null;
      const last = IDEAS.byId(seen[seen.length - 1]);
      let left = pool.filter(c => !seen.includes(c.id));
      if (!left.length) left = pool.slice().sort((a, b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id)).slice(0, Math.ceil(pool.length / 2));
      const other = last ? left.filter(c => c.kind !== last.kind) : left;
      const from = other.length ? other : left;
      return from[Math.floor((rnd || Math.random)() * from.length)];
    },
  };
  if (typeof module !== 'undefined') module.exports = IDEAS; else root.IDEAS = IDEAS;
})(this);
