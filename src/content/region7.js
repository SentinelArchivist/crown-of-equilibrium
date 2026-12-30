// Region 7: The Council City. Choosing together: votes, fair rules, Arrow, rights, and adding up well-being.
import { say, ask, panel, el } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { gridView } from '../battle/gridview.js';
import { rankView } from '../battle/votes.js';
import { bars } from '../battle/more.js';
import { BUILD, makeBallot, random } from './practice.js';
import { FEST, TOWN, DOORS, WARDS, BLOCS, PLANS, RULES } from './codex.js';
import { fight, learn, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';

const table = (d, o) => () => rankView(d, o), plans = () => gridView(PLANS);
/** A made-up ranking table for one step of a proof. */
const lists = (rows, names = TOWN.names) => table({ names, voters: rows.map(([name, order]) => ({ name, order })) });
export function goal(map) {
  if (!has('aldith')) return map === 'city' ? 'Speak to Aldith, Clerk of the Council, in the square.' : 'Take the great road east from the Port of Bargains to the Council City.';
  if (!has('loop')) return 'Help Posy, Jory, and Olwen, on the grass to the southwest.';
  if (!has('rules')) return 'Visit Tobias the Teller, on the left side of the square.';
  if (!has('shrink')) return 'Find Kell, in the garden to the southeast.';
  if (!has('rights')) return 'Settle the scarlet door, by the house on the right.';
  if (!has('chair')) return 'Speak to Ansel, by the house on the left.';
  if (!has('clerk')) return 'Return to Aldith for the last ballot.';
  if (!has('speaker')) return 'The council chamber is open, to the north. Face the Speaker of Every Voice.';
  if (!has('done7')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs behind the Speaker.';
  return null;
}

async function aldith() {
  if (!has('aldith')) {
    await say('aldith', ['Name? Business? Grievance? Everybody here has a grievance. This is the **Council City**, where nobody decides alone.', 'So far you have studied players who each choose for themselves. Here, many people must make *one* choice, together. You would think that is easier.', 'Four riddles, for my records.']);
    await quiz('before7'); mark('aldith'); refresh();
    return say('aldith', 'Thank you. There are three friends shouting on the grass to the southwest. They have been voting since breakfast. Do make it stop.');
  }
  const open = ['loop', 'rules', 'shrink', 'rights', 'chair'].filter(f => !has(f)).length;
  if (open) return say('aldith', `The council will hear you when you have dealt with ${open} more ${open === 1 ? 'matter' : 'matters'}. ${goal('city')}`);
  if (has('clerk')) return say('aldith', has('speaker') ? 'The Speaker has asked for a glass of water. In forty years, I have never seen that.' : 'The chamber is open. Speak clearly. It repeats everything.');
  await say('aldith', 'Good. Then you may count the budget. Five wards, four plans, and enough money for one.');
  const r = await fight({ foe: 'urn', name: 'The Long Ballot', biome: 'city', intro: 'The ballot unrolls across the desk, over the edge, and down the steps.', outro: 'The ballot rolls itself up, looking thoughtful.', phases: [
    pick('Each plan meets every other plan in a majority vote. Which one beats all the others?', ['The Well', 'Yes. North, South, and East put it first, so it wins every pair by three to two.'], [['The Bridge', 'Compare it with the Well. Who puts the Bridge higher? Only West and Dock.'], ['None. It goes in a circle', 'Not this time. Count the wards that put the Well first.']], { node: table(WARDS), skill: 'vote' }),
    pick('A different method: choose the plan whose *worst* place on anybody\u2019s list is best. Which plan wins?', ['The Bridge', 'Yes. Nobody puts it lower than third. The Well is somebody\u2019s very last choice.'], [['The Well', 'Look at West and Dock. The Well is last on both lists.'], ['The Bath', 'South puts the Bath last.']], { node: table(WARDS), skill: 'group' }),
    pick('And by points? First place earns 3, second 2, third 1, and last 0.', ['The Bridge, with 11', 'Yes: 2 + 2 + 1 + 3 + 3 = 11. The Well earns 3 + 3 + 3 + 0 + 0 = 9.'], [['The Well, with 9', 'The 9 is right. But add up the Bridge too.'], ['The Well, with 15', 'It earns 3 from only three wards, and nothing from West and Dock.']], { node: table(WARDS), skill: 'vote' }),
    pick('Three reasonable methods, and two different winners. What should the council learn from that?', ['To choose its method openly, *before* it sees who would win', 'Yes. Each method cares about something real: how many, how badly off, and how strongly. No count can tell you which of those matters most.'], [['That only majority voting is fair', 'It is fair in one way. It also gave two wards their very last choice.'], ['That the wards made a mistake', 'Every list is perfectly clear. It is the *methods* that differ.']], { node: table(WARDS), skill: 'rules' }),
  ] });
  if (!r.won) return;
  await say('aldith', 'One matter for the record, in your own words. A scholar has written to us, and I do not understand scholars.'); solved('13.1'); await explain('13.5');
  mark('clerk'); sfx('gate'); refresh(); await say('aldith', 'Filed. The chamber doors are open.');
}

async function friends() {
  if (!has('aldith')) return say('posy', 'Lake! Woods! Fair! Lake! Oh. Sorry. Are you here to vote? Ask Aldith, in the square, for a form.');
  if (has('loop')) return say('jory', 'We take turns now. This year Posy picks, next year me, and then Olwen. It is not a *vote*. It is just fair.');
  await say('posy', 'We get one day off together, and we have three ideas. We voted, and the Lake beat the Woods. Settled!'); await say('jory', 'So then we checked the Woods against the Fair, and the Woods won.'); await say('olwen', 'And the Fair beats the Lake. So we started again. That was at *breakfast*.');
  const c = await ask('posy', 'Somebody must have counted wrong. Mustn\u2019t they?', ['Yes, somebody miscounted', 'Perhaps nobody did']);
  await say('olwen', c ? 'That is what I am afraid of.' : 'We counted eleven times.');
  const r = await fight({ foe: 'vane', name: 'The Weathervane', biome: 'city', intro: 'A rooster made of iron spins above the grass. It never points the same way twice.', outro: 'The rooster stops, points at nothing in particular, and looks relieved.', phases: [
    { k: 'tell', title: 'Everybody\u2019s list', node: table(FEST), text: 'Read each line from left to right. Posy likes the Lake best, then the Woods, and then the Fair. To compare two places, cover up the third one and ask who puts which higher.' },
    { k: 'ballot', skill: 'vote', ...FEST, title: 'Count for them, one pair at a time.' },
    pick('Each friend\u2019s own list makes perfect sense. So where does the circle come from?', ['From putting the lists together by majority', 'Yes. Clear people can make a muddled group. This is called the **voting paradox**, and it was studied by the Marquis de Condorcet in the 1700s.'], [['From a friend who keeps changing their mind', 'Nobody changed anything. Read the three lists again.'], ['From a mistake in the counting', 'You counted it yourself: two to one, every time.']], { node: table(FEST), skill: 'vote' }),
    { k: 'agenda', ...FEST, target: 'b', ask: 'They ask you to run the votes. You may choose the *order*. Make the **Woods** win.', after: 'Nobody changed their mind. Only the order changed, and the place that came in *last* won every time. Whoever sets the order of the votes holds real power.' },
    pick('Jory says: \u201cThen let us roll a die.\u201d What is good about that, and what is missing?', ['It gives an answer, but no *reason* why that place is better', 'Yes. It ends the shouting. But \u201cthe die said so\u201d does not explain why the group should prefer the Lake.'], [['It gives the best answer', 'Roll it again, and it may give another one. Were both the best?'], ['It is unfair', 'Each place gets the same chance. Fairness is not the trouble.']], { skill: 'vote' }),
    { k: 'ballot', skill: 'vote', make: () => makeBallot(random()), title: 'Three neighbors, with a different question.' },
  ] });
  if (r.won) { mark('loop'); learn('loop'); refresh(); await say('posy', 'So nobody was wrong, and we were still stuck. Tobias counts votes for a living. He should hear about this. He is in the square, on the left.'); }
}

async function tobias() {
  if (!has('loop')) return say('tobias', 'Four hundred and six, four hundred and seven\u2026 Please! Not while I am counting.');
  if (has('rules')) return say('tobias', 'I still use points. I just write *what is wrong with it* at the bottom of the page now.');
  await say('tobias', ['A circle? Oh, I know about circles. That is why I gave up on pairs. I use *points*. First place earns 2, second earns 1, and last earns nothing. It always gives an answer!', 'The town will build a Bridge, a Well, or a Theater. Look at my method, and tell me it is not perfect.']);
  const r = await fight({ foe: 'urn', name: 'The Ballot Urn', biome: 'city', intro: 'The urn swallows a slip of paper, burps politely, and holds out a hand for yours.', outro: 'The urn closes its lid, a little less sure of itself.', phases: [
    { k: 'tell', title: 'Four fair rules', text: `What should we ask of *any* way to turn people\u2019s lists into one list for the group? Here are four rules that most people find reasonable. **${RULES[0]}:** nobody\u2019s list always becomes the group\u2019s list. **${RULES[1]}:** the group always ends up with a proper list, with no circles. **${RULES[2]}:** if everybody puts one thing over another, so does the group. **${RULES[3]}:** how the group ranks two things depends only on how people rank *those two*.` },
    pick('The three friends voted in pairs and went around in a circle. Which rule did that break?', [RULES[1], 'Yes. Majority voting keeps the other three, but it can leave the group with no list at all.'], [[RULES[0], 'No single friend got their way every time.'], [RULES[2], 'They never all agreed on anything, so it was never tested.'], [RULES[3], 'Each pair was decided by looking only at that pair.']], { node: table(FEST), skill: 'rules' }),
    pick('\u201cWhatever is on the mayor\u2019s list becomes the town\u2019s list.\u201d Which rule does that break?', [RULES[0], 'Yes. It always gives an order, and it respects agreement. But only one person counts.'], [[RULES[1], 'The mayor\u2019s list is a perfectly good order.'], [RULES[2], 'If everybody agrees, then the mayor does too.'], [RULES[3], 'It depends only on how the mayor ranks those two.']], { skill: 'rules' }),
    { k: 'tell', title: 'Points', node: table(TOWN), text: 'Now for the points. First place earns 2, second earns 1, and last earns 0. Add up each column of your own, and the highest total wins.' },
    pick('How many points does the **Bridge** earn?', ['6', 'Yes: 2 + 2 + 1 + 1. The Well earns 0 + 1 + 2 + 2 = 5. So the town puts the Bridge over the Well.'], [['5', 'That is the Well\u2019s total. For the Bridge, two people put it first and two put it second.'], ['8', 'That would need a first place from everybody.']], { node: table(TOWN), skill: 'vote', hints: ['Ada and Ben put it first: 2 each. Cleo and Dov put it second: 1 each.'] }),
    { k: 'shift', ...TOWN, x: 'c', ask: 'The Bridge leads the Well, 6 to 5. Nobody may change their mind about *those two*. Move only the **Theater**. Can you put the Well ahead?', after: 'Look closely. Ada and Ben still put the Bridge over the Well. Cleo and Dov still put the Well over the Bridge. *Nobody* changed their mind about those two, and yet the town did, because of a theater.' },
    pick('Which rule do points break, then?', [RULES[3], 'Yes. Points always give an order, respect agreement, and have no dictator. But a third option can swing the other two.'], [[RULES[0], 'All four people counted the same.'], [RULES[1], 'Points always put everything in order, though there may be ties.'], [RULES[2], 'If everybody put the Bridge over the Well, it would earn more points.']], { node: table(TOWN), skill: 'rules' }),
    pick('Is that fourth rule obviously right?', ['It is the most disputed of the four. Where the Theater sits may tell us how *strongly* people feel', 'Yes. Somebody who puts the Theater between the Bridge and the Well may care more about the difference. Points try to use that, and the rule forbids it.'], [['Yes. Nobody could doubt it', 'Many people do. It throws away every hint about how strongly people feel.'], ['No. It is simply wrong', 'It has a good reason behind it: it stops people from swinging a vote with an option that nobody will choose.']], { skill: 'rules' }),
  ] });
  if (!r.won) return;
  await say('tobias', 'So my method has a flaw. And so does the other one. There must be a *perfect* one somewhere. Before you look for it, help me with a letter.'); await explain('13.3');
  mark('rules'); learn('rules7'); refresh(); await say('tobias', 'If anybody knows a perfect method, it is Kell. She has been in the garden with a wooden doll for eleven years, and she says that she has the answer.');
}

async function kell() {
  if (!has('rules')) return say('kell', 'Not yet. First learn to want something. Then I shall tell you why you cannot have it.');
  if (has('shrink')) return say('kell', 'People say that it is a sad result. I find it restful. You may stop looking for the perfect rule, and start *choosing* which flaw you can live with.');
  await say('kell', ['You want a method that keeps all four rules. So did I. Then I read a proof by **Kenneth Arrow**, and I bought this doll.', 'Open it. There is always a smaller one inside. That is the whole proof. Come, I shall show you.']);
  const people = ['Ada', 'Ben', 'Cleo', 'Dov', 'Ettie', 'Fitz', 'Gus', 'Hal'];
  const r = await fight({ foe: 'doll', name: 'The Nesting Doll', biome: 'city', intro: 'It smiles. Inside it, something else is smiling too.', outro: 'The smallest doll is the size of a bean, and it is wearing a crown.', phases: [
    { k: 'tell', title: 'The claim', text: '**If there are at least three options and more than one person, no method keeps all four rules.** Not \u201cnobody has found one yet\u201d. There cannot be one. To see why, we shall assume that a method keeps the last three rules, and watch the first one break.' },
    { k: 'tell', title: 'A group that decides', text: 'We say that a group **decides** the Bridge over the Well if this holds: whenever *everybody in the group* puts the Bridge higher, the town does too, whatever the people outside the group think. Such a group is called **decisive** for that pair.' },
    pick('Rule three says: if everybody agrees, so does the town. So which group surely decides *everything*?', ['Everybody together', 'Yes. That is our first doll, the biggest one.'], [['Nobody', 'If all eight people agree, rule three makes the town agree.'], ['Any five of the eight', 'That is how majority voting works. We may not assume it here.']], { skill: 'rules' }),
    pick('Suppose that a group decides the Bridge over the Well. Its members, and everybody else, rank things as shown. *Everybody* puts the Theater over the Bridge, so the town does too. What must the town say about the Theater and the Well?', ['The Theater is over the Well, because the town\u2019s list may not go in a circle', 'Right: Theater over Bridge, and Bridge over Well, so Theater over Well. But everybody *outside* the group wanted the opposite! So the group decides that pair as well, and in the same way, every other pair. **A group that decides one pair decides them all.**'], [['The Well is over the Theater', 'Then the town would say Theater over Bridge, Bridge over Well, and Well over Theater. That is a circle.'], ['It could be either', 'Follow the chain: Theater over Bridge (all agree), and Bridge over Well (the group decides).']], { node: lists([['The group', 'cab'], ['All others', 'bca']]), skill: 'rules' }),
    pick('Now split that group in two. The town still puts the Bridge over the Well, because the whole group does. Suppose that the town also puts the **Bridge over the Theater**. Who wanted that?', ['Only the first half', 'Yes. So the first half decides that pair alone, and therefore every pair. And if the town does *not* put the Bridge over the Theater? Then the Theater is over the Well too, and only the *second* half wanted that. Either way, **one half decides everything**.'], [['Both halves', 'Look at the second half. They put the Theater first.'], ['All the others', 'They put the Theater over the Bridge as well.']], { node: lists([['First half', 'abc'], ['Second half', 'cab'], ['All others', 'bca']]), skill: 'rules' }),
    { k: 'shrink', people, ask: 'Eight people, who together decide everything. One half always decides everything too. Keep opening the doll.', lead: 'The lit names are the group that decides.', after: 'That is a **dictator**, and it breaks the first rule. So no method can keep all four.' },
    pick('What does Arrow\u2019s theorem really show?', ['Every method must give up at least one of the four rules', 'Yes. So the useful question is not \u201cwhich method is perfect?\u201d but \u201cwhich rule are we willing to bend, and why?\u201d'], [['Democracy is impossible', 'People said so at first. But a method that bends one rule a little may still be very good.'], ['A dictator is the best answer', 'It shows only that a dictator keeps the other three rules. Would you give up the first one to save them?'], ['Voting is pointless', 'It shows that no method is perfect. Some are still far better than others.']], { skill: 'rules' }),
  ] });
  if (!r.won) return;
  await say('kell', 'Good. Now say it without the doll.'); await explain('13.2');
  mark('shrink'); learn('arrow'); solved('13.4'); refresh(); await say('kell', 'There are two neighbors by the house on the right who have found a *different* impossible thing, using one pot of paint.');
}

async function doors() {
  if (!has('shrink')) return say('dunstan', 'Is she looking? She has been standing there with that paint since Tuesday.');
  if (has('rights')) return say('wilma', 'I painted *mine*. He has asked to borrow the brush. He says that it is for the fence.');
  await say('wilma', 'I found a pot of scarlet paint. There is enough for exactly one front door. I would like mine to be scarlet. But oh, I would give *anything* to see it on Dunstan\u2019s.');
  await say('dunstan', 'It is a dreadful color. Nobody should have it. But if somebody must, then better me than her. I would at least keep the door *shut*.');
  const r = await fight({ foe: 'doors', name: 'The Scarlet Door', biome: 'city', intro: 'Two doors stand side by side and glare at each other through their keyholes.', outro: 'One of the doors opens, just a little.', phases: [
    { k: 'tell', title: 'Three endings', node: table(DOORS), text: 'There are three endings: Dunstan\u2019s door is scarlet, Wilma\u2019s is, or neither is. Notice one thing. They disagree about nearly everything, but *both* put \u201cDunstan\u2019s\u201d over \u201cWilma\u2019s\u201d.' },
    pick('Your own front door is your own business. So who should settle \u201cDunstan\u2019s\u201d against \u201cneither\u201d?', ['Dunstan alone. So \u201cneither\u201d goes over \u201cDunstan\u2019s\u201d', 'Yes. The only difference between those two endings is the color of *his* door.'], [['The whole street', 'Would you want the street to vote on your front door?'], ['Wilma, because she has the paint', 'It is her paint, but it is his door.']], { node: table(DOORS, { pair: ['a', 'c'] }), skill: 'rules' }),
    pick('And \u201cWilma\u2019s\u201d against \u201cneither\u201d?', ['Wilma alone. So \u201cWilma\u2019s\u201d goes over \u201cneither\u201d', 'Yes, by the same reasoning. The only difference is her own door.'], [['Dunstan alone', 'It is not his door.'], ['Nobody. It is a tie', 'Wilma has a clear view, and it is her door.']], { node: table(DOORS, { pair: ['b', 'c'] }), skill: 'rules' }),
    pick('Now use the rule about respecting agreement. Both of them put \u201cDunstan\u2019s\u201d over \u201cWilma\u2019s\u201d. Put all three results together. What do you get?', ['A circle: Dunstan\u2019s over Wilma\u2019s, Wilma\u2019s over neither, and neither over Dunstan\u2019s', 'Yes! **Amartya Sen** proved that this is no accident. Give just *two* people one private matter each, respect agreement, and always demand an order, and sooner or later you get a circle.'], [['Dunstan\u2019s door should be scarlet', 'Then his own say about his own door counts for nothing.'], ['Neither door should be scarlet', 'Then Wilma\u2019s say about her own door counts for nothing.']], { node: table(DOORS), skill: 'rules' }),
    pick('**Robert Nozick** answered Sen. Which answer escapes the circle and still protects both doors?', ['Rights come first. They limit what the group may rank at all', 'Yes. On this view a front door is never put on the ballot. The group ranks only what is left. Many people like that answer. It means giving up the idea that the group\u2019s list must cover *everything* that people care about.'], [['Rights are just very strong votes', 'Then they would still be part of the ranking, and the circle would come back.'], ['Nobody has rights', 'That escapes the circle, but it protects neither door.']], { skill: 'rules' }),
    pick('Now a rule that points the other way: *at least one question may never be settled by a single person*. Could one method keep that rule, respect agreement, and always give an order?', ['Yes. Points voting does all three', 'Right. Points always give an order. If everybody agrees, the points agree. And no one person settles anything, if others disagree strongly enough.'], [['No, for the same reason as before', 'Sen\u2019s circle needed *two people who each settle something alone*. This rule asks for the opposite.'], ['Only if somebody is a dictator', 'A dictator would break this rule at once.']], { node: table(TOWN), skill: 'rules' }),
    pick('So can one person believe that some matters are private, *and* that some belong to everybody?', ['Yes. They can be different matters', 'Of course. The front door is Wilma\u2019s. The bridge is the town\u2019s. The hard part is where to draw the line.'], [['No. You must choose one', 'Nothing stops you from holding both, as long as they are about different questions.']], { skill: 'rules' }),
  ] });
  if (r.won) { mark('rights'); learn('sen'); solved('13.6'); refresh(); await say('dunstan', 'So it is *hers* to decide. Hm. I shall draw my curtains. Ansel, across the square, says that he can settle anything by adding up. I should like to see him add up *that*.'); }
}

async function ansel() {
  if (!has('rights')) return say('ansel', 'One loaf, two loaves\u2026 Forgive me. I hand out what the city can spare, and it never comes out even.');
  if (has('chair')) return say('ansel', 'I still add. But there are things that I do not put on the scale any more.');
  await say('ansel', ['You have seen what is wrong with lists. A list says that Cora puts the bathhouse first. It does not say whether she wants it *a little*, or needs it to stay alive.', 'So I do not use lists. I ask how well each person would *do*. Sit there, please. No, in the empty chair.']);
  const level = w => [['Bathhouse', 10 * w + 4], ['Wells', 5 * w + 19], ['Road', 2 * w + 11]];
  const r = await fight({ foe: 'chair', name: 'The Empty Chair', biome: 'city', intro: 'The chair is very old, very plain, and is looking at you.', outro: 'The chair creaks, as chairs do when somebody has thought hard in them.', phases: [
    { k: 'tell', title: 'The Chairperson', node: plans, text: 'This idea comes from **John Harsanyi**. Imagine a **Chairperson**, who judges every plan from a moral point of view, and takes no one\u2019s side. The numbers show how well each person would do under each plan. What would the Chairperson choose?' },
    pick('Suppose that everybody counts the same. Which plan has the largest total?', ['The wells: 24', 'Yes: 5 + 9 + 10. The bathhouse makes 14, and the road makes 13.'], [['The bathhouse: 14', 'It is wonderful for Cora. But add up the whole row, and then add up the others.'], ['The road: 13', 'Add up the other two rows as well.']], { node: plans, skill: 'group' }),
    { k: 'dial', skill: 'group', label: 'How many times over should Cora count?', min: 1, max: 6, step: 1, start: 1, ask: 'Cora is rich, and she says that she should count for more. Slide until the bathhouse has just caught up with the wells.', draw: w => `<p><b>Cora counts ${w} time${w === 1 ? '' : 's'}</b></p>${bars(level(w), 0, 70)}`, test: w => (w === 3 ? true : w < 3 ? 'The wells are still ahead there.' : 'The bathhouse is already past the wells there. Find where they meet.'), why: 'At 3 times over, both make 34. So the *weights* decide everything, and somebody has to choose them.' },
    { k: 'tell', title: 'What Harsanyi proved', text: 'Suppose that every person, and the Chairperson too, chooses sensibly between risky options. And suppose that the Chairperson respects agreement. Then, Harsanyi proved, the Chairperson *must* be adding up well-being, with **some** weight for each person. If we also demand that everybody is treated alike, then the weights are **equal**.' },
    pick('Harsanyi seems to get a moral rule out of mathematics. Does that break Hume\u2019s law, which you learned from Edda?', ['No. \u201cRespect agreement\u201d and \u201ctreat everybody alike\u201d are already moral claims', 'Yes. The \u201cought\u201d was in the box from the start. That is honest, as long as you say so.'], [['Yes. He got an \u201cought\u201d from facts alone', 'Look at his assumptions again. Are they all facts?'], ['No, because mathematics is always moral', 'Mathematics does not tell anybody what to value.']], { skill: 'group' }),
    pick('\u201cChooses sensibly\u201d has a price. The city would rather have the wells *for sure* than an 80 in 100 chance of a palace. But it would rather have a 20 in 100 chance of the palace than a 25 in 100 chance of the wells. What is odd about that?', ['The second pair is the first pair with both chances cut to a quarter, so the choice should not flip', 'Right. A quarter of 100 is 25, and a quarter of 80 is 20. The rules for sensible choosing do not allow such a flip. In the Mirror Tower, you will find out whether *you* do it.'], [['Nothing. Sure things are always better', 'In the second pair, nothing is sure. So why should the order change?'], ['A palace is too expensive', 'That could be a reason to prefer the wells *both* times.']], { skill: 'group' }),
    pick('A critic cares most about whoever is worst off. Which of Harsanyi\u2019s assumptions might that critic refuse?', ['That any disaster can be made up for by a good enough chance of something better', 'Yes. Those rules say that even a terrible result is worth risking if the chance of it is small enough. Somebody who puts the worst-off first may say: *no chance is small enough*.'], [['That people have preferences', 'The critic agrees that people have them.'], ['That 5 + 9 + 10 makes 24', 'The arithmetic is not the trouble.']], { node: plans, skill: 'group' }),
    pick('What does adding up take for granted about the numbers?', ['That one person\u2019s 3 can be compared with another person\u2019s 3', 'Yes. You met this with the three crowns. Sometimes it seems clear: medicine is worth more to the sick than to the healthy. But nobody has a ruler for it.'], [['That everybody wants the same things', 'They may want different things. But the amounts have to be comparable.'], ['That nobody is lying', 'A real worry, but it would trouble any method.']], { node: plans, skill: 'group' }),
    pick('A healer has five dying patients, and one healthy traveler asleep next door. The traveler\u2019s organs would save all five. The sum says: *do it*. Nearly everybody says: *never*. What does that show?', ['Adding up leaves no room for a right that nothing may outweigh', 'Yes. Either the sum is wrong, or our feeling is. Harsanyi would trust the sum, if there were truly no other bad effects. Many others say that a person is not a pile of spare parts.'], [['Five is less than one', 'It is more. That is why the sum says yes.'], ['Healers cannot add', 'The healer added correctly.']], { skill: 'group' }),
  ] });
  if (!r.won) return;
  await say('ansel', 'That last one keeps me awake. Write it down for me, would you? In your own words.'); solved('13.7', '13.8'); await explain('13.9');
  mark('chair'); learn('harsanyi'); refresh(); await say('ansel', 'Thank you. I believe that Aldith has a ballot for you. It is a *long* one.');
}

async function speaker() {
  if (has('speaker')) return;
  await say('', 'A figure rises at the end of the chamber. It has a hundred mouths, and they all speak at once. \u201cWE WANT THIS. WE WANT THAT. **WHAT DO WE WANT?**\u201d');
  const r = await fight({ foe: 'speaker', name: 'The Speaker of Every Voice', biome: 'city', insight: 60, strict: true, intro: 'No guidance. Lose every heart and we begin again with fresh puzzles.', outro: 'A hundred mouths close, one after another. The last one says, very quietly, \u201cThank you.\u201d', phases: () => { const [one, two] = BUILD.rules.pair(random()); return [
    BUILD.vote(random())[0], one, { k: 'ballot', skill: 'vote', make: () => makeBallot(random()), title: 'Three voices. What do they want?' }, BUILD.group(random())[0],
    pick('\u201cTHERE IS A METHOD WITHOUT A FLAW. WE HAVE ONLY TO FIND IT.\u201d', ['There is not. With three or more options, every method breaks at least one of the four rules', 'Yes. Better to know which rule yours breaks.'], [['True. Keep looking', 'Kell\u2019s doll says otherwise. What was inside the last one?'], ['There is not, because people are foolish', 'Every list may be perfectly sensible. The trouble is in putting them together.']], { skill: 'rules' }), two,
    pick('What does it mean for a group to be **decisive** for the Bridge over the Well?', ['Whenever everybody in the group puts the Bridge higher, so does the town', 'Yes, whatever the people outside the group think.'], [['The group is larger than half', 'It need not be. In Kell\u2019s proof, it could shrink to one person.'], ['The group always gets its first choice', 'It is about one pair, and only when the group agrees.'], ['The town likes the group', 'Liking has nothing to do with it.']], { skill: 'rules' }),
  ]; } });
  if (r.won) { mark('speaker'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
export async function forge() {
  await say('ilse', ['You have ink on your sleeves. Then you have been to the city, and you know that \u201c*we* should decide\u201d is the beginning of a question, not the end of one.', 'Look down there. Everybody asks **what** should be done about the Forge. Almost nobody asks **who** should decide. Here is what the reports say.']);
  await panel('What the sources say', b => { b.innerHTML = ['clout', 'novote', 'p_power', 's_coord'].map(claimHtml).join(''); });
  const r = await fight({ foe: 'speaker', name: 'The Question of Who', biome: 'star', intro: 'The great light speaks in many voices, and for once it seems to be asking.', outro: 'The voices grow quiet. They are waiting to hear what *you* would say.', phases: [
    pick('In the plan that the AI 2040 report favors, a way of training AI is banned if most nations think it unsafe, but strong nations count for more. What should you ask about that rule?', ['Who chose the weights, and who counts for little', 'Yes. You moved Cora\u2019s weight, and it changed the winner. It may be the only rule that strong nations would sign. That is a reason. It is not the same as being fair.'], [['Nothing. Majority rule is fair', 'This is not one person, one vote. Some votes weigh more.'], ['Nothing. Strong nations know best', 'Strength shows who *can* insist. It does not show who is right.']], { skill: 'group' }),
    { k: 'agenda', ...BLOCS, target: 'b', ask: 'Three groups of nations rank three plans. *This is the game\u2019s own model, with invented lists.* You write the order of the votes. Make **Inspect** win.', after: 'The same three lists could have ended with any of the three. In real talks, ask who writes the order of business.' },
    pick('In the report\u2019s far-future story, the question is how to share out space. The AIs reject a simple vote, because clever voting could leave many people with nothing. They give every person an equal share instead. Which idea from the city is that?', ['A right that no vote may take away', 'Yes. It is Nozick\u2019s move: take something off the ballot. You may still ask who gave the AIs the right to choose *that*.'], [['A dictator\u2019s list', 'Everybody gets the same share, so no one person\u2019s list wins.'], ['Points voting', 'Nobody counted any points. The shares were fixed first.']], { skill: 'rules' }),
    pick('In a survey of 2,000 adults in the United States, 64 percent said that superhuman AI should wait until somebody has shown that it is safe and can be controlled. What does that show?', ['What many of those people *want*. It does not show, by itself, what is wise', 'Yes. Many people can be wrong. But this choice falls on everybody, so what they want has to count for something. If a few builders make it *for* everybody without asking, that fails a test that this whole city cares about. (The survey comes from a group that wants a slower road, so ask how the questions were put.)'], [['That waiting is right, because most people say so', 'A majority can settle what we *do*. It cannot make a fact true.'], ['Nothing at all. Only experts should have a say', 'Experts know about dangers. Which dangers to accept is a question for everyone who will live with them.']], { node: () => el('div', '', claimHtml('p_poll')), skill: 'rules' }),
    pick('A minister says: \u201cEvery way of voting has a flaw. So let the experts decide.\u201d What is wrong with that?', ['It does not follow. Rule by experts has flaws too, and it gives up the rule against dictators', 'Yes. Arrow shows that you must choose which flaw to accept. He does not choose for you.'], [['Nothing. Arrow proved it', 'Arrow proved that no method keeps all four rules. That includes this one.'], ['Experts are always wrong', 'They may well be right about facts. Who should decide is another question.']], { skill: 'rules' }),
  ] });
  if (!r.won) return;
  await charterLine('charter7', 'The seventh line of your Charter', 'You have seen that no way of deciding together is perfect, that whoever sets the order or the weights holds power, and that some things may not belong on a ballot at all.', 'Who should have a say in how powerful AI is built? And is there anything that no majority should be allowed to decide?');
  learn('forge7'); await finish();
}
async function finish() {
  await say('ilse', 'Four riddles. All in favor? Good.'); const right = await quiz('after7'); mark('done7'); refresh(); sfx('win');
  await results('Region 7 complete: The Council City', '7', right, ['You can find circles in majority voting, test a method against four fair rules, explain why no method keeps them all, and say what adding up well-being leaves out.', 'Next: take the road **east** through the city to the **Mirror Tower**, where you will study how people *really* choose, starting with yourself.']);
  enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map === 'port') for (const y of [7, 8]) out.push({ id: 'pc' + y, x: 27, y, solid: false, step: async () => { if (has('done6')) enter('city', 1, 12, 'right'); else { await say('', 'The great road runs east to the Council City. A sign says: *Closed until the marsh has been crossed.*'); enter('port', 25, y, 'left'); } } });
  if (map !== 'city') return out;
  const five = ['loop', 'rules', 'shrink', 'rights', 'chair'].every(has);
  out.push(P('aldith', 14, 11, aldith, { dir: 'left', bang: !has('aldith') || (five && !has('clerk')) }), P('posy', 4, 15, friends, { dir: 'right', bang: has('aldith') && !has('loop') }), P('jory', 7, 15, friends, { dir: 'left' }), P('olwen', 5, 17, friends, { dir: 'up' }),
    P('tobias', 7, 11, tobias, { bang: has('loop') && !has('rules') }), { id: 'urn', look: 'chest', x: 6, y: 11, act: tobias }, P('kell', 18, 16, kell, { dir: 'left', bang: has('rules') && !has('shrink') }),
    P('dunstan', 17, 10, doors, { dir: 'right', bang: has('shrink') && !has('rights') }), P('wilma', 20, 10, doors, { dir: 'left' }), P('ansel', 3, 11, ansel, { dir: 'right', bang: has('rights') && !has('chair') }),
    { id: 'sign7', look: 'sign', x: 9, y: 9, act: () => say('', '**THE COUNCIL CITY.** *All in favor of this sign, say aye.* (Carried, 212 to 211.)') });
  for (const y of [12, 13]) out.push({ id: 'cw' + y, x: 0, y, solid: false, step: () => enter('port', 26, 7, 'left') });
  for (const x of [11, 12]) {
    if (!has('clerk')) out.push({ id: 'cg' + x, look: 'gate', x, y: 6, act: () => say('', 'The doors of the council chamber. Aldith has the key, and a form that you have not filled in.') });
    if (has('speaker')) out.push({ id: 'cs' + x, x, y: 0, solid: false, step: () => enter('overlook', x - 4, 10, 'up') }); else out.push({ id: 'ch' + x, look: 'gate', x, y: 0, act: () => say('', 'The Speaker stands before this stair.') });
  }
  if (!has('speaker')) out.push({ id: 'speaker', look: 'big', foe: 'speaker', x: 11, y: 3, w: 2, act: speaker, bang: has('clerk') });
  if (has('loop')) out.push(...doubtlings([[10, 16], [15, 17], [17, 13]]));
  return out;
}
