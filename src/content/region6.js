// Region 6: The Living Marsh. Evolutionary stability, facts, and values.
import { say, panel, el } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { GRIDS } from './codex.js';
import { BUILD, oughtSort, random } from './practice.js';
import { makeBothMix } from '../theory/generate.js';
import { bars } from '../battle/more.js';
import { fight, learn, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';

export function goal(map) {
  if (!has('maro')) return map === 'marsh' ? 'Speak to Maro, who watches the birds.' : 'Take the forest path west into the Living Marsh.';
  if (!has('rats')) return 'Talk to Maro again about the hawks and doves.';
  if (!has('stele')) return 'Read the old pillar, in the upper right of the marsh.';
  if (!has('pledge')) return 'Meet Gwen and Brock, on the left island.';
  if (!has('edda')) return 'Visit Edda the Hermit, in the lower left of the marsh.';
  if (!has('heron')) return 'The northern causeway is open. Face the Two-Natured Heron.';
  if (!has('done6')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs behind the Heron.';
  return null;
}
async function maro() {
  if (!has('maro')) {
    await say('maro', ['Shh. Watch. That one fights for every scrap. That one gives way. Neither of them has ever had a *thought* in its life.', 'And yet they play your games, traveler, and play them well. Shall I tell you how? First, four riddles. The frogs insist.']); await quiz('before6'); mark('maro'); refresh();
    return say('maro', 'Good. Speak to me again when you are ready to watch the birds.');
  }
  if (has('rats')) return say('maro', has('heron') ? 'One in five. I counted them again this morning. One in five.' : 'An old pillar stands to the north of here. Gwen and Brock are out west, and Edda is beyond them, in the south.');
  await say('maro', 'A *hawk* fights for food. A *dove* shares it, or gives way. Two hawks tear each other to pieces. A hawk meets a dove, and eats everything. What will the marsh fill up with?');
  const g = GRIDS.marshes;
  const r = await fight({ foe: 'rat', name: 'The Marsh Rat', biome: 'marsh', intro: 'It has no plan, no theory, and excellent teeth.', outro: 'It scurries off, having learned nothing, and done quite well.', phases: [
    { k: 'marsh', grid: g, starts: [.05, .5, .95], ask: 'Fill a pool, then let the seasons pass. Whichever kind does better leaves more young.', after: 'Wherever it begins, the pool settles near **20 hawks in 100**. Nobody planned it, and nobody chose it.' },
    { k: 'dial', skill: 'ess', label: 'Hawks in every 100', min: 0, max: 100, step: 5, start: 60, ask: 'Why there? Slide until a hawk and a dove do equally well.', draw: q => `<p><b>${q} hawks in 100</b></p>${bars([['A hawk\u2019s average', 3 - 7 * q / 100], ['A dove\u2019s average', 2 - 2 * q / 100]], -4, 3)}`, test: q => (q === 20 ? true : q > 20 ? 'Too many hawks. Doves do better there, so doves would spread.' : 'Few hawks. Hawks do better there, so hawks would spread.'), why: 'With q as the share of hawks, a hawk averages \u22124q + 3(1 \u2212 q) = 3 \u2212 7q, and a dove averages 2 \u2212 2q. They are level at **q = 1/5**.' },
    pick('Imagine a pool of nothing but doves. One hawk wanders in. What happens?', ['The hawk does better (3 against 2), so hawks spread. All-dove does not last', 'Yes. And in an all-hawk pool, one dove gets 0 while the hawks get \u22124, so doves spread there.'], [['The doves drive it out', 'Doves give way. The hawk eats everything: 3.'], ['Nothing. One hawk cannot matter', 'It leaves more young than the doves do. Next year there are more hawks.']], { grid: g, skill: 'ess' }),
    { k: 'tell', title: 'Strategies that survive', text: 'A strategy is **evolutionarily stable** if a few newcomers doing anything else cannot take over. Two tests. *First:* against the locals, no newcomer does better than the locals do. *Second:* if a newcomer does just as well against the locals, then it must do worse than they do when it meets its *own* kind.' },
    pick('In a pool that sits at one hawk in five, newcomers arrive who always fight. Against the locals they do exactly as well as the locals do. Why do they not take over?', ['Because they do badly when they meet *one another*, and the more of them there are, the more often that happens', 'Yes. That is the second test.'], [['Because the locals attack them', 'The locals do not even know that they are different.'], ['They do take over', 'Two always-fighters meeting get \u22124 each. What happens as they become common?']], { grid: g, skill: 'ess' }),
    pick('Do the rats need to *think* for any of this to work?', ['No. It is enough that what does better becomes more common', 'Right. They behave *as the theory says*, whatever the reason.'], [['Yes. Otherwise it is not a game', 'Look at your pools. Nobody in them chose anything.'], ['Only the clever ones do', 'Not even those. Survival does the choosing.']], { skill: 'ess' }),
    pick('The theory says that a fifth of them will be hawks. Does it say that a fifth *should* be?', ['No. It describes what tends to happen. It does not say what is good', 'Yes. The word for that is **descriptive**. Remember it when you meet Edda.'], [['Yes. Nature knows best', 'Nature does not know anything. It only counts who is left.'], ['Yes, because it is stable', 'A plague can be stable too.']], { skill: 'ought' }),
    { ...BUILD.ess(random())[0], ask: 'A different marsh, with different numbers. What share of hawks is stable?' },
  ] });
  if (r.won) { mark('rats'); learn('ess'); solved('12.8', '12.10'); refresh(); }
}
async function stele() {
  if (!has('rats')) return say('', 'Two spirals are carved in the pillar, one made by a chisel and one by the rain. Maro might explain.');
  if (has('stele')) return say('', 'Two spirals: one made by a hand, one by the rain. They are very nearly the same.');
  await say('', 'The pillar shows two spirals. One was carved by someone who *thought*. The other was worn by rain that did not. Beneath them is a question.'); await explain('12.11'); mark('stele'); refresh();
}
async function pledge() {
  if (!has('rats')) return say('gwen', 'You have mud on your boots. Has Maro shown you the birds yet?');
  if (has('pledge')) return say('brock', 'They will not trade with me. Everyone can *tell*. How can they tell?');
  await say('brock', 'I take the best move for myself. Every time. It is called being *sensible*. Gwen here has \u201cprinciples\u201d.'); await say('gwen', 'I cooperate with people who cooperate. Not with Brock.');
  const r = await fight({ foe: 'twin', name: 'The Pledge and the Grab', biome: 'marsh', intro: 'Two reflections in still water. One has an open hand and one a closed fist.', outro: 'The water ripples, and only one of them is still smiling.', phases: [
    { k: 'tell', title: 'Two ways to look after yourself', text: 'The philosopher David Gauthier compared two kinds of people. **Straightforward** ones, like Brock, always make the move that pays best. **Constrained** ones, like Gwen, cooperate with others of their own sort, and refuse to be used by the rest.' },
    pick('Everyone plays the dilemma: 3 each if both cooperate, 2 each if both refuse. Suppose that people can *tell* who is who. What does Gwen get from others like her, and what does Brock get from anyone?', ['Gwen gets 3 and Brock gets 2', 'Yes. Brock makes the \u201cbest move\u201d every time, and ends up with less.'], [['Gwen gets 1 and Brock gets 4', 'That would happen if Gwen trusted Brock. But she can tell.'], ['Both get 2', 'Gwen cooperates with her own sort. They get 3 each.']], { grid: GRIDS.pledge, skill: 'ought' }),
    pick('What does this argument lean on most heavily?', ['That people can tell the two kinds apart, at least fairly often', 'Yes. If Brock could pass for Gwen, he would get 4 each time. Reputation, honesty, and openness all matter here.'], [['That Gwen is cleverer', 'She need not be. She needs only to recognize her own sort.'], ['That there are more Gwens than Brocks', 'Two Gwens who can find each other are enough to get 3.']], { grid: GRIDS.pledge, skill: 'ought' }),
    pick('So it can *pay* to be the cooperating kind. Has Gauthier now shown that cooperating is *right*?', ['Not yet. That it pays is one thing. That it is right needs another premise', 'Yes. He knew that, and argued for the missing step separately. Whether he succeeded is still debated.'], [['Yes. What pays is right', 'Then robbing someone in secret would be right whenever it paid.'], ['No. Cooperating is wrong', 'Nothing here suggests that.']], { skill: 'ought' }),
  ] });
  if (r.won) { mark('pledge'); learn('gauthier'); refresh(); await say('gwen', 'Edda lives across the water to the south. She has been grumpy about the word \u201cought\u201d for forty years. Be polite.'); }
}
async function edda() {
  if (!has('pledge')) return say('edda', 'Go away. Come back when you have met someone who thinks that being good is *profitable*.');
  if (has('edda')) return say('edda', 'You may sit. You are the first in a year who has not tried to sell me an \u201cought\u201d with no \u201cought\u201d in the box.');
  await say('edda', ['So. You have grids. You have odds. You have *equilibria*. And I suppose that you think they tell you how to live.', 'Every fool who comes here does the same trick. They say is, is, is, is, and then, very quickly: **ought**. And they hope that I will not notice.']);
  const r = await fight({ foe: 'owl', name: 'The Owl of Is and Ought', biome: 'marsh', intro: 'It turns its head all the way around, and does not blink.', outro: 'The owl closes one eye. From an owl, that is a compliment.', phases: [
    oughtSort(random()),
    { k: 'tell', title: 'Hume\u2019s law', text: 'The philosopher David Hume noticed that you cannot reach a conclusion about what *ought* to be from facts alone. However many facts you pile up, at least one premise must already be about right and wrong.' },
    pick('\u201cNash proved that clear-headed bargainers would split the prize this way. So the prize *ought* to be split this way.\u201d What is wrong with that?', ['Every premise is a fact, and the conclusion is an \u201cought\u201d. A step is missing', 'Yes. That is the trick that Edda warned you about.'], [['Nash\u2019s proof is mistaken', 'The proof is fine. It proves what such bargainers *would do*.'], ['Nothing. It is a good argument', 'Find the word \u201cought\u201d in the premises. It is not there.']], { skill: 'ought' }),
    pick('Which extra premise would make that argument complete?', ['Whatever clear-headed people agree on ought to be done', 'Yes. Call it a **bridge**. Now the argument is complete, and everything rests on whether you believe the bridge.'], [['Clear-headed people are rare', 'That is one more fact. It has no \u201cought\u201d in it.'], ['The prize is large', 'Also a fact.']], { skill: 'ought' }),
    pick('Pell and Quoll agree, quite clear-headedly, to dump their waste upstream of the village. What does this do to the bridge?', ['It gives a reason to reject it. An agreement can harm people who were never asked', 'Yes. Many thinkers reject the bridge partly for this reason. Rights and duties are another reason.'], [['Nothing. They both agreed', 'And the village?'], ['It shows that they were not clear-headed', 'It suited both of them perfectly well. That is the trouble.']], { skill: 'ought' }),
    pick('Then is game theory useless to someone who wants to do right?', ['No. Once you have chosen a good goal, it shows what will and will not reach it', 'Yes. It cannot give you the goal. It can stop you from fooling yourself about the way there.'], [['Yes. It is only about selfish people', 'It is about people with *aims*. Those aims may be generous.'], ['No. It tells you what is right', 'You have spent this whole battle showing that it does not.']], { skill: 'ought' }),
  ] });
  if (!r.won) return;
  await say('edda', 'Hm. Now write it down, so that I know you did not merely guess.'); await explain('12.12'); mark('edda'); learn('hume'); sfx('gate'); refresh(); await say('edda', 'The causeway to the north is open. The Heron has two natures. See that you know which one is talking.');
}
async function heron() {
  if (has('heron')) return;
  await say('', 'Half of it is a hunter. Half of it is at peace. It speaks with both halves at once. \u201cWe *are*. Tell us whether we *should be*.\u201d');
  const r = await fight({ foe: 'heron', name: 'The Two-Natured Heron', biome: 'marsh', insight: 60, strict: true, intro: 'No guidance. Lose every heart and we begin again with fresh puzzles.', outro: 'The Heron folds both wings, the fierce one and the gentle one, and steps aside.', phases: () => [
    BUILD.ess(random())[0], oughtSort(random()), { k: 'mix', skill: 'both', make: () => makeBothMix(random()) },
    pick('\u201cWe have been like this for a thousand years. Therefore it is right that we are.\u201d', ['That does not follow. Lasting is a fact. Right is a judgment', 'Yes. What survives is not always what is good.'], [['Yes. What lasts is good', 'Feuds last. So do plagues.'], ['No. It must be wrong, then', 'That does not follow either. The fact settles nothing by itself.']], { skill: 'ought' }),
    pick('\u201cWhat makes a way of life *evolutionarily stable*?\u201d', ['A few newcomers who live otherwise cannot take over', 'Yes.'], [['Everyone in it is content', 'Contentment is not counted. Young are.'], ['Everyone in it has agreed to it', 'Nobody agreed to anything. It simply lasted.'], ['It is the best way for the whole flock', 'Not so. All-dove would give everyone 2, but it does not last.']], { skill: 'ess' }),
    BUILD.ess(random())[0], BUILD.repeat(random())[0],
  ] });
  if (r.won) { mark('heron'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
const AI_SAYINGS = [
  ['The authors\u2019 guesses about losing control run from about 20 to about 70 percent.', 0, 'A claim about what the authors think. You can look it up.'], ['A one-in-five chance of disaster is too high to accept.', 1, '\u201cToo high to accept\u201d is a judgment about what risk is permissible.'],
  ['If research were public, secret breakthroughs would earn less.', 0, 'A forecast. It may be right or wrong, but it is about what *would* happen.'], ['Nobody should be able to risk everyone\u2019s future without asking them.', 1, 'A claim about what people are entitled to.'],
  ['Checking would find most large secret projects.', 0, 'A claim about how well checking works. Evidence could settle it.'], ['The gains from AI ought to be shared with everyone.', 1, '\u201cOught\u201d: a claim about fairness.'],
];
export async function forge() {
  await say('ilse', ['You have been to see Edda. I can tell. You are frowning at my *shoulds*.', 'Good. Then we can do the hardest thing. Two questions about the race below. What is happening, whether anyone wants it or not? And what do *you* say ought to happen?']);
  await panel('From the AI 2040 report', b => { b.innerHTML = ['openpay', 'dissent', 'actuallygood'].map(claimHtml).join(''); });
  const names = ['Careless builders', 'Careful builders'];
  const r = await fight({ foe: 'heron', name: 'The Drift', biome: 'star', intro: 'Hundreds of small lights: builders, some careless and some careful. Nobody is steering them.', outro: 'The lights hold still for a moment, as though someone had finally asked them where they were going.', phases: [
    { k: 'marsh', grid: GRIDS.careless, names, starts: [.05, .4], ask: 'This is the game\u2019s own model, with invented numbers. Cutting corners wins customers, unless everyone does it. Let the years pass.', after: 'Even from 5 in 100, carelessness takes over. No builder had to be wicked. The careful ones were simply squeezed out.' },
    { k: 'marsh', grid: GRIDS.careful, names, starts: [.95, .4], ask: 'Now cutting corners costs 3: customers can see it, or a law forbids it. Let the years pass.', after: 'Now care spreads, even from 5 in 100. The builders did not change. *What paid* changed.' },
    pick('What does this small model show about the real race?', ['What *could* happen if carelessness pays, and that changing what pays can matter more than blaming people', 'Yes. Whether it pays in fact, and by how much, is a question for evidence. The report expects open research to shift it. You may ask how sure that is.'], [['That real companies are careless', 'We made up the numbers. They cannot tell us that.'], ['That nothing can be done', 'The second pool says the opposite.']], { skill: 'ess' }),
    oughtSort(random(), AI_SAYINGS),
    pick('The report\u2019s own authors guess anywhere from about 20 to about 70 percent for the danger. Two readers disagree about what to do. One says 20, the other 70. What should they find out first?', ['Whether they differ about the *odds*, or about how much risk is acceptable', 'Yes. If both would refuse a risk of even 20 percent, the argument about odds hardly matters. If not, it matters a great deal.'], [['Which of them is right about the odds', 'It would help. But they may agree on what to do at either number, or disagree even at the same one.'], ['Which of them is the better person', 'That will not end well.']], { skill: 'ought' }),
    pick('Suppose that builders succeed, and the machine truly is kind and wise. It decides everything, and nobody can follow its reasons. Someone says: \u201cIt is good, so all is well.\u201d What has been left out?', ['Whether people should still be in charge of their own future. That is a question of values', 'Yes. \u201cIt behaves well\u201d is a fact about the machine. \u201cSo we should hand over to it\u201d needs a value as well. You may hold that value or not, but say it aloud. And ask how anybody would *check* that it is good.'], [['Nothing. Good results are all that matters', 'That is itself a value, and many people do not share it.'], ['Whether the machine is clever enough', 'We supposed that it is. The question is about us.']], { node: () => el('div', '', claimHtml('p_aligned')), skill: 'ought' }),
    pick('Two great powers make a deal on AI that suits them both. Before you call it *good*, what else must you ask?', ['Who was not at the table, and what the deal does to them', 'Yes. That is what broke Edda\u2019s bridge. Agreement among the powerful is not the same as right.'], [['Whether it is steady', 'A good question, but it is about whether the deal will *last*.'], ['Nothing. Both agreed', 'So did Pell and Quoll, about the waste.']], { skill: 'ought' }),
  ] });
  if (!r.won) return;
  await charterLine('charter6', 'The sixth line of your Charter', 'No grid can give you your values. A Charter that hides them is not honest, so here you say one of them aloud.', 'Name one thing about the future of AI that you hold to be right or wrong, whatever the numbers say. Why do you hold it?');
  learn('forge6'); await finish();
}
async function finish() {
  await say('ilse', 'Four riddles, and then you may dry your boots.'); const right = await quiz('after6'); mark('done6'); refresh(); sfx('win');
  await results('Region 6 complete: The Living Marsh', '6', right, ['You can say which strategies survive, find the resting share, and catch an \u201cought\u201d that has been slipped in among facts.', 'Next: go east through the **Port of Bargains**, and take the great road to the **Council City**, where many people must choose *together*.']);
  enter('forest', 13, 11, 'down');
}
export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map !== 'marsh') return out;
  out.push(P('maro', 19, 10, maro, { bang: !has('rats') }), { id: 'stele', look: 'slab', mark: 0, lit: has('stele'), x: 19, y: 4, act: stele, bang: has('rats') && !has('stele') }, P('gwen', 5, 10, pledge, { dir: 'right', bang: has('rats') && !has('pledge') }), P('brock', 7, 10, pledge, { dir: 'left' }), P('edda', 6, 16, edda, { bang: has('pledge') && !has('edda') }));
  for (const y of [9, 10]) out.push({ id: 'me' + y, x: 25, y, solid: false, step: () => enter('forest', 1, 11, 'right') });
  for (const x of [7, 8]) if (!(has('edda') && has('stele'))) out.push({ id: 'mg' + x, look: 'gate', x, y: 8, act: () => say('', 'The causeway is under water. Perhaps it will rise once the marsh has nothing left to teach you here in the south.') });
  for (const x of [8, 9]) { if (has('heron')) out.push({ id: 'ms' + x, x, y: 1, solid: false, step: () => enter('overlook', x - 1, 10, 'up') }); else out.push({ id: 'mh' + x, look: 'gate', x, y: 1, act: () => say('', 'The Heron stands guard over this stair.') }); }
  if (!has('heron')) out.push({ id: 'heron', look: 'big', foe: 'heron', x: 8, y: 4, w: 2, act: heron, bang: has('edda') && has('stele') });
  if (has('rats')) out.push(...doubtlings([[9, 11], [18, 16], [22, 11]]));
  return out;
}
