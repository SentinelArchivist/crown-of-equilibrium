// Region 8: The Mirror Tower. How people really choose, tested on the player first.
import { say, ask, panel, el, rich, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { state, save, has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { pairs } from '../battle/gridview.js';
import { option, lottery, shown, curves } from '../battle/mirror.js';
import { bars } from '../battle/more.js';
import { PAIRS, circular, once } from '../theory/prospect.js';
import { BUILD, oughtSort, random } from './practice.js';
import { GRIDS } from './codex.js';
import { fight, learn, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';

const mine = () => state.answers.tower?.picks || {};
const ROOMS = ['sure', 'tiny', 'frame', 'shape', 'ring', 'can'];
export function goal(map) {
  if (!has('iris')) return map === 'tower' ? 'Speak to Iris, who keeps the mirrors.' : 'Take the road east from the Council City to the Mirror Tower.';
  if (!has('sure')) return 'Visit Mott, in the room on the lower left.';
  if (!has('tiny')) return 'Visit Pia, in the room on the lower right.';
  if (!has('frame')) return 'Visit Grete the painter, in the room on the upper left.';
  if (!has('shape')) return 'Visit Linus the lens-grinder, in the room on the upper right.';
  if (!has('ring')) return 'Speak to Odo the peddler, in the entrance hall.';
  if (!has('can')) return 'Speak to Ysolde, in the entrance hall.';
  if (!has('self')) return 'The upper gate is open. Face your reflection.';
  if (!has('done8')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs behind the great mirror.';
  return 'All eight regions are complete. The last road is not open yet.';
}

/* ---------- nine choices, before any teaching ---------- */
const SITTING = [['sure', 'pair'], ['loss', 'pair'], ['ab', 'ring'], ['tiny2', 'pair'], ['gain', 'pair'], ['bc', 'ring'], ['sure2', 'pair'], ['tiny', 'pair'], ['ca', 'ring']];
/** Asks for the player's own choices and keeps them. Nothing here is marked. */
async function sitting() {
  const picks = {};
  for (const [i, [key, kind]] of SITTING.entries()) picks[key] = await panel(`Choice ${i + 1} of ${SITTING.length}`, (b, close) => {
    const p = PAIRS[key], two = kind === 'pair' ? [option(p.a), option(p.b)] : [...key].map(lottery);
    b.append(el('p', '', rich(p?.start ? `You have just been **given ${p.start.toLocaleString('en-US')} coins**. Now you must take one of these.` : 'Which would you rather have?'))); const o = el('div', 'opts'), order = i % 2 ? [1, 0] : [0, 1]; for (const k of order) o.append(button(two[k], () => close(k))); b.append(o); // neither side is always first
  }, []);
  state.answers.tower = { picks }; save();
}
async function iris() {
  if (has('iris')) return say('iris', has('self') ? 'The great mirror shows only a mirror now. You must have settled something between you.' : ROOMS.every(has) ? 'The gate is open. Do not be rude to it. It has your temper.' : `Every mirror here shows the same person. ${goal('tower')}`);
  await say('iris', ['Mind your step. Some of these floors are ceilings.', 'You have learned how a clear-headed person *would* choose. I keep the **Mirror Tower**, where people find out how they *do*.', 'Four riddles, and then something better.']);
  await quiz('before8');
  await say('iris', ['Now, before anybody teaches you anything: **nine choices**. Take whichever you would really like. There are no wrong answers, and nobody will mark you.', 'The coins are not real, I am afraid. But answer as if they were. The tower will remember, and each room will show you a little of yourself.']);
  await sitting(); mark('iris'); refresh(); await say('iris', 'Thank you. That is all in the glass now. Begin with Mott, in the room on the lower left. He never takes a risk, and he is very proud of it.');
}
/** How the player's two answers sit together, said without blame. */
const together = (one, two, flip, same) => { const m = mine(); return m[one] === undefined || m[two] === undefined ? '' : (m[one] === PAIRS[one].most && m[two] === PAIRS[two].most ? flip : same); };
const see = (one, two) => () => { const d = el('div'); d.append(shown(one, mine()[one]), shown(two, mine()[two])); return d; };

async function mott() {
  if (!has('iris')) return say('mott', 'I would rather not talk to you until Iris says that it is safe.');
  if (has('sure')) return say('mott', 'I still like a sure thing. I just ask what it *costs* me now.');
  await say('mott', 'Three thousand coins for sure, or a chance at four? I take the sure thing. *Always*. That is just good sense, is it not?');
  const r = await fight({ foe: 'coin', name: 'The Certain Coin', biome: 'tower', intro: 'It sits on a velvet cushion, and it does not move, and it is extremely pleased about that.', outro: 'The coin rolls off its cushion, just to see what it is like.', phases: [
    { k: 'tell', title: 'Two of your choices', node: see('sure', 'sure2'), text: `These questions come from studies by **Daniel Kahneman** and **Amos Tversky**. Most people took the sure 3,000, and then took the *riskier* prize in the second pair. ${together('sure', 'sure2', 'So did you.', 'Your own pair of answers was different from the usual one.')}` },
    pick('Look at the chances in the second pair, and compare them with the first. What was done to them?', ['Both were cut to a quarter', 'Yes. A quarter of 100 is 25, and a quarter of 80 is 20. The prizes did not change. So the second pair is the first one, behind a door that opens one time in four.'], [['Only the larger prize became less likely', 'Look at the other option too: from a sure thing to 25 in 100.'], ['Both were made fair', 'Neither is fairer than before. Divide 100 by 25, and 80 by 20.']], { node: see('sure', 'sure2'), skill: 'same' }),
    pick('A door opens one time in four. Behind it is the choice you like. If it stays shut, you get nothing either way. Should the door change what you want behind it?', ['No. If the door is shut, your choice makes no difference', 'Right. That idea is called the **independence** rule: whatever is the *same* in both options should not change which one you prefer. Most people break it here.'], [['Yes. Now both are risky', 'They are. But the extra risk is the same for both, and you only ever get to choose when the door opens.'], ['Yes. A larger prize is always better when chances are small', 'Then why was it not better before? The chances kept the same proportion.']], { skill: 'same' }),
    { k: 'tell', title: 'The same thing, with tickets', node: () => pairs([['First pair', GRIDS.tick1], ['Second pair', GRIDS.tick2]]), text: 'Here is another pair from the same studies, drawn as 100 tickets. Look at the *middle* column. In each table, both rows are the same there. Cover that column with your thumb, and the two tables are exactly alike.' },
    pick('In the first pair, 82 of 100 people took the sure 2,400. In the second, 83 of 100 took the *other* row. What changed their minds?', ['The middle column, which is the same for both rows', 'Yes. It should not matter, because you get the same there whatever you choose. But in the first table it makes one row a **sure thing**.'], [['The outer columns', 'Compare them. They are the same in both tables.'], ['They found the tables confusing', 'The same thing happens again and again, all over the world, and with simpler questions too.']], { node: () => pairs([['First pair', GRIDS.tick1], ['Second pair', GRIDS.tick2]]), skill: 'same' }),
    pick('What is the pull of a sure thing called?', ['The **certainty effect**: something certain feels worth more than its size', 'Yes. Going from 80 in 100 to 100 in 100 feels like far more than going from 20 to 25, though both make the prize one-quarter more likely.'], [['Greed', 'The sure prize was the *smaller* one.'], ['Caution, plain and simple', 'A cautious person would also be cautious in the second pair. Most people were not.']], { skill: 'pulls' }),
  ] });
  if (r.won) { mark('sure'); learn('sure8'); refresh(); await say('mott', 'So I was not being careful. I was being *charmed*. Across the hall there is a woman who buys one ticket in every lottery. I used to laugh at her.'); }
}

async function pia() {
  if (!has('sure')) return say('pia', 'One in a million! Somebody has to win! Oh. You are not here about the lottery.');
  if (has('tiny')) return say('pia', 'I still buy a ticket. But now I know what I am buying. It is mostly the *feeling*.');
  await say('pia', 'Mott says that I am foolish. But look: my prize is *twice* as big, and the chances are both tiny. What is the difference between one in a thousand and two in a thousand? Hardly anything!');
  const r = await fight({ foe: 'mouse', name: 'The Mouse with a Large Shadow', biome: 'tower', intro: 'The mouse is very small. The shadow behind it fills the wall.', outro: 'Somebody moves the lamp, and the shadow shrinks to the size of a mouse.', phases: [
    { k: 'tell', title: 'Two more of your choices', node: see('tiny', 'tiny2'), text: `In the first pair, most people took the likelier prize. In the second, most took the larger one. ${together('tiny', 'tiny2', 'So did you.', 'You did not follow the usual pattern here.')}` },
    pick('In the first pair, 90 is twice 45. In the second, 2 is twice 1. What does that tell you?', ['The two pairs have the same pattern, so the same choice fits both', 'Yes. In both, one option has twice the prize and half the chance. Nobody is wrong to prefer either one. The odd thing is preferring *one here and the other there*.'], [['The second pair is safer', 'Almost nobody wins anything in the second pair.'], ['The two pairs have nothing in common', 'Compare the prizes: 6,000 and 3,000, both times. Then compare the chances with *each other*.']], { node: see('tiny', 'tiny2'), skill: 'same' }),
    pick('Why do people switch?', ['We *feel* the difference between 45 and 90, but one in a thousand and two in a thousand both feel like \u201ctiny\u201d', 'Yes. So we ignore the chances and look at the prize.'], [['Because the second prizes are larger', 'They are exactly the same prizes.'], ['Because people cannot count to a thousand', 'They can. They just do not *feel* the numbers.']], { skill: 'pulls' }),
    pick('A danger strikes one time in a *million*. Another strikes one time in a *billion*. To most people they feel about the same. How much likelier is the first?', ['A thousand times', 'Yes. A billion is a thousand millions. That is the difference between one day and almost three years.'], [['Twice', 'That was Pia\u2019s case. Here the gap is far wider.'], ['They are the same, near enough', 'That is the feeling. Now do the division.']], { skill: 'risks' }),
    { k: 'dial', skill: 'risks', label: 'How many days in a row?', min: 5, max: 120, step: 1, start: 10, ask: 'A small danger, met often. A bridge holds 99 days in 100. If you cross it every day, after how many days is it as likely as not to have fallen at least once?', draw: d => `<p><b>${d} days</b></p>${bars([['It has fallen at least once, in 100', Math.round(100 * once(.01, d))], ['It has always held, in 100', 100 - Math.round(100 * once(.01, d))]], 0, 100)}`, test: d => (d >= 68 && d <= 70 ? true : d < 68 ? 'It has probably held so far. Try more days.' : 'By then it has probably fallen. Try fewer days.'), why: 'After about 69 days. A chance that feels like nothing on *one* day is an even bet over ten weeks. Remember this one.' },
    BUILD.risks(random())[0],
  ] });
  if (r.won) { mark('tiny'); learn('tiny8'); refresh(); await say('pia', 'So tiny things can feel too big *and* too small. How are you supposed to know which? Ask Grete, upstairs on the left. She says that it is all in the frame.'); }
}

async function grete() {
  if (!has('tiny')) return say('grete', 'Do not touch the frames! They are the most important part.');
  if (has('frame')) return say('grete', 'I have hung the same picture twice. People argue about which one is sadder.');
  await say('grete', 'I paint one picture, and I put it in two frames. In the gold one, people say \u201chow cheerful.\u201d In the black one, \u201chow tragic.\u201d It is the *same picture*. Come and see yours.');
  const ends = () => { const d = el('div', 'gridbox'); d.innerHTML = '<table class="grid"><thead><tr><td class="none"></td><th class="ch">Take the sure one</th><th class="ch">Take the risk</th></tr></thead><tbody><tr><th class="rh">Given 1,000, and then you may win</th><td>1,500</td><td>1,000 or 2,000</td></tr><tr><th class="rh">Given 2,000, and then you may lose</th><td>1,500</td><td>1,000 or 2,000</td></tr></tbody></table>'; return d; };
  const r = await fight({ foe: 'easel', name: 'The Two-Faced Frame', biome: 'tower', intro: 'It smiles at you from the left. From the right, the same face weeps.', outro: 'The frame falls away, and there is only a picture of a coin.', phases: [
    { k: 'tell', title: 'Two more of your choices', node: see('gain', 'loss'), text: `When it was about *winning*, most people played it safe. When it was about *losing*, most people gambled. ${together('gain', 'loss', 'So did you.', 'Your answers did not follow the usual pattern.')}` },
    pick('Work out what you would have at the end. In the first pair you were given 1,000, and in the second, 2,000. How do the two pairs differ?', ['Not at all. The endings are the same: 1,500 for sure, or an even chance of 1,000 or 2,000', 'Yes. The two questions are one question, in two frames.'], [['In the second pair, you end up with less', 'You began with more. 2,000 less 500 is 1,500.'], ['In the first pair, you cannot lose', 'You cannot end below 1,000 in *either* pair.']], { node: ends, skill: 'same' }),
    pick('So why do people choose differently?', ['They judge by *gains and losses* from where they stand, and not by where they end up', 'Yes. A sure gain feels too good to risk. A sure loss feels too bad to accept. This is called the **reflection effect**, because losses are like gains in a mirror.'], [['They added wrong', 'Most would get the sum right if you asked. They do not think to ask.'], ['They enjoy gambling', 'Then they would have gambled in the first pair too.']], { node: ends, skill: 'pulls' }),
    pick('These were questions on paper, with no real money. Could that be the whole explanation?', ['No. Gamblers with real money, in a Las Vegas casino, showed the same patterns', 'Yes. Another group tested it there. So it is hard to say that people were just not trying.'], [['Yes. People would be sensible with real money', 'It was tried, with experienced gamblers. They were not.'], ['Yes. Students are careless', 'So were the experienced gamblers, then.']], { skill: 'pulls' }),
    pick('A healer says: \u201cWith this cure, 90 people in 100 live.\u201d Another says: \u201cWith this cure, 10 people in 100 die.\u201d You feel better about the first one. What should you do?', ['Say it both ways to yourself before you decide', 'Yes. They are the same cure. If your answer changes with the words, then the words are choosing for you.'], [['Trust the first healer', 'They told you the same thing.'], ['Trust the second healer, who is more honest', 'Both sentences are true. Neither one is the whole picture.']], { skill: 'pulls' }),
  ] });
  if (r.won) { mark('frame'); learn('frame8'); refresh(); await say('grete', 'Now you have seen three tricks of the eye. Linus, across the hall, has ground a pair of lenses that explain *all three*. He will not stop talking about them.'); }
}

async function linus() {
  if (!has('frame')) return say('linus', 'Not yet, not yet! The lenses are still wet!');
  if (has('shape')) return say('linus', 'Two curves! That is all! Well, and a great deal of arguing about their exact shape.');
  await say('linus', ['Sure things. Tiny chances. Gains and losses. Three oddities, yes? *No!* One theory! It is called **prospect theory**, and it has just two lenses.', 'The first bends *chances*. The second bends *coins*. Look through both, and people make sense.']);
  const names = { sure: ['Risk 4,000', 'Sure 3,000'], sure2: ['Risk 4,000', 'Risk 3,000'], tiny: ['Win 6,000', 'Win 3,000'], tiny2: ['Win 6,000', 'Win 3,000'], gain: ['Risk the gain', 'Sure gain'], loss: ['Risk the loss', 'Sure loss'] };
  const r = await fight({ foe: 'lens', name: 'The Pair of Lenses', biome: 'tower', intro: 'Two great round eyes of glass swing toward you. One of them bulges.', outro: 'The lenses blink. You had not noticed, until then, that you were wearing them.', phases: [
    { k: 'tell', title: 'The two curves', node: () => curves(7, 5), text: 'The dotted lines show somebody who weighs everything exactly. The solid lines show most of us. **Left:** tiny chances feel larger than they are, and middling and large ones feel smaller. **Right:** we count from where we *stand now*. Each extra coin matters a little less, and a loss hurts more than an equal gain pleases.' },
    pick('In the **Coins** curve, what does the middle point stand for, where the lines cross?', ['Wherever you happen to stand before you choose', 'Yes. Everything to the right is a gain, and everything to the left is a loss. Move the starting point, as Grete did, and the same ending can change sides.'], [['Having no coins at all', 'It is about *change*. You may be rich and still feel a loss.'], ['The fairest result', 'Fairness has no place on this picture.']], { node: () => curves(7, 5), skill: 'pulls' }),
    { k: 'curve', names, mine: mine(), ask: 'Bend the lines until all **six** pairs fit most people. Is one curve enough?', after: 'You needed *both* curves. Bent chances explain the pull of sure things and tiny odds. Bent coins explain gains and losses. (These formulas are the game\u2019s own simple version. The true shape is a matter for study, and it differs from person to person.)' },
    pick('Prospect theory predicts quite well what people *do* choose. What kind of theory is that?', ['A **descriptive** one. It says what happens, not what should', 'Yes, like Maro\u2019s hawks and doves.'], [['A theory of what is wise', 'It describes you when you are being tricked by a frame. Is that wise?'], ['A theory of right and wrong', 'It never mentions either one.']], { skill: 'ought' }),
  ] });
  if (!r.won) return;
  await say('linus', 'And now the question that everybody asks. In your own words, please. I am collecting answers.'); await explain('14.3'); solved('14.1', '14.2');
  mark('shape'); learn('prospect'); refresh(); await say('linus', 'Lovely. Go and see Odo, down in the entrance hall. He will buy anything, sell anything, and *trade* anything. Watch your purse.');
}

async function odo() {
  if (!has('shape')) return say('odo', 'Come back when you know what you like, friend. I trade only with people who know what they like.');
  if (has('ring')) return say('odo', 'You again. You are no use to me at all now. You remember what you *had*.');
  await say('odo', 'Three lotteries, friend, and you have already told Iris how you like them, two at a time. Shall we see what you told her?');
  const m = mine(), done = m.ab !== undefined, round = done && circular(m), won = [['ab', 'a', 'b'], ['bc', 'b', 'c'], ['ca', 'c', 'a']].map(([k, x, y]) => `${lottery(m[k] ? y : x)}, over: ${lottery(m[k] ? x : y).toLowerCase()}`);
  const answers = () => { const d = el('div', 'model'); d.innerHTML = done ? `<p><b>You preferred:</b></p><ul>${won.map(w => `<li>${w}</li>`).join('')}</ul>` : '<p>Iris has no record of your choices.</p>'; return d; };
  const r = await fight({ foe: 'snake', name: 'The Snake That Trades', biome: 'tower', intro: 'It holds its own tail in its mouth, and it offers to swap it for something nicer.', outro: 'The snake lets go of its tail, and is surprised to find that it has an end.', phases: [
    { k: 'tell', title: 'Your three choices', node: answers, text: `${round ? 'Follow them around, and yours go in a **circle**. You are in good company. ' : done ? 'Yours can be put in order, with no circle. Not everybody\u2019s can. ' : ''}In a study of 306 people, about 22 in 100 went around in a circle with these three lotteries.` },
    { k: 'pump', names: { a: 'the 54-coin ticket', b: 'the 24-coin ticket', c: 'the 4-coin ticket' }, ask: `Suppose that you *do* like them in a circle: the 24-coin ticket over the 54, the 4 over the 24, and the 54 over the 4. Odo offers to trade, for one coin each time.`, lead: 'You hold the 54-coin ticket, and you like the 24-coin one better. Will you trade?', after: 'This is called a **money pump**. It is the best-known reason for saying that likes *should not* go in a circle.' },
    pick('How could one person end up with a circle? Think of three horses, judged on speed, strength, and temper.', ['Each horse beats one of the others on two of the three points', 'Yes. It is the friends\u2019 vote from the Council City, inside *one* head. In an old study, 17 of 62 students did this when they compared three imaginary partners in marriage.'], [['Only by being careless', 'Compare them two at a time, and count the points on which each one is better. A very careful person can do this.'], ['It cannot happen', 'You have just seen that it does, to about one person in five.']], { skill: 'pulls' }),
    pick('Somebody chooses tea half the time and coffee half the time. What might that show?', ['Perhaps they like both equally. Or perhaps they have no fixed preference between them at all', 'Yes, and it is hard to tell which. That is what makes this one so difficult to test.'], [['That they are not rational', 'Liking two things equally is perfectly rational.'], ['That they prefer tea', 'Then they would choose it more often.']], { skill: 'pulls' }),
  ] });
  if (!r.won) return;
  await say('odo', 'You owe me nothing. That is a *terrible* way to run a business. Tell me one thing, though, in writing: how would you ever catch somebody who simply does not *know* what they prefer?'); await explain('14.4');
  mark('ring'); learn('ring8'); refresh(); await say('odo', 'Ysolde, over there, will want to argue about all of this. She used to be a judge.');
}

async function ysolde() {
  if (!has('ring')) return say('ysolde', 'I shall hear your case when you have gathered your evidence.');
  if (has('can')) return say('ysolde', 'The court finds that you are only human. The sentence is: *practice*.');
  await say('ysolde', ['So. You have shown that most people break the rules for choosing well. Some say: \u201cThen people are foolish.\u201d Others say: \u201cThen the *rules* are foolish.\u201d', 'I shall hear both sides. Begin.']);
  const r = await fight({ foe: 'owl', name: 'The Owl of the Court', biome: 'tower', intro: 'You have met its cousin in the marsh. This one is wearing a very small wig.', outro: 'The owl adjusts its wig. The court will rise.', phases: [
    pick('\u201cMost people take the sure thing and then flip. *So flipping is fine.*\u201d What would Edda say?', ['That is a fact about what people do. It does not show what they ought to do', 'Yes: Hume\u2019s law. Most people also forget birthdays.'], [['Most people cannot be wrong', 'Most people once thought that the sun went around the earth.'], ['It is true, because it is common', 'Common, yes. The word \u201cfine\u201d does not follow.']], { skill: 'ought' }),
    pick('But there is a better argument. \u201cYou cannot have a duty to do the impossible. **Ought implies can.** So if people truly *cannot* follow a rule, then it is not true that they ought to.\u201d What would that argument need?', ['Proof that people *cannot* follow the rules, and not only that they often *do not*', 'Exactly. The studies show what people did, on one day, without practice. They do not show that nobody can learn.'], [['Nothing more. It is complete', 'Look at the word \u201ccannot\u201d. Which study showed that?'], ['Proof that people do not want to follow them', 'Not wanting to is no excuse in this court.']], { skill: 'ought' }),
    pick('Some thinkers say that a good theory should begin from the limits of real minds: little time, little memory, and a great deal of noise. What is that called?', ['Bounded rationality', 'Yes. You do not have to choose between \u201cperfect\u201d and \u201cfoolish\u201d. You may ask what is wise for somebody with *these* limits.'], [['Common knowledge', 'That is everybody knowing that everybody knows.'], ['A dominant strategy', 'That is an option that wins whatever the other side does.']], { skill: 'ought' }),
    { k: 'sort', skill: 'pulls', ask: 'One more kind of evidence. When people say which dangers are *acceptable*, they seem to ask more than \u201chow likely?\u201d and \u201chow bad?\u201d Which way does each of these push?', items: [
      { q: 'I chose to take this risk myself, as when I go skiing.', opts: ['Feels easier to accept', 'Feels harder to accept'], ok: 0, why: 'Risks that we choose freely bother us less.' },
      { q: 'It comes from a strange new machine.', opts: ['Feels easier to accept', 'Feels harder to accept'], ok: 1, why: 'New and unnatural dangers bother us more than old and natural ones.' },
      { q: 'It could kill a great many people all at once.', opts: ['Feels easier to accept', 'Feels harder to accept'], ok: 1, why: 'One great disaster frightens us more than many small ones, even if the small ones add up to more.' },
      { q: 'It is like the weather. It has always been with us.', opts: ['Feels easier to accept', 'Feels harder to accept'], ok: 0, why: 'Natural and familiar dangers fade into the background.' }] },
    pick('Somebody wants the public to accept a dangerous new machine. They say that it is really quite old and natural, and never mention the numbers. What are they doing?', ['Changing how the danger *feels*, and not how large it is', 'Yes. It works in both directions. Somebody who wants to frighten you can do the same thing. Ask both of them for the numbers.'], [['Making it safer', 'Nothing about the machine has changed.'], ['Giving you better evidence', 'Which number did you learn?']], { skill: 'pulls' }),
  ] });
  if (!r.won) return;
  await say('ysolde', 'I shall need a written opinion.'); await explain('14.5'); mark('can'); learn('can8'); sfx('gate'); refresh();
  await say('ysolde', 'The court is satisfied. The upper gate is open. There is a mirror behind it, and it has been studying *you*.');
}

async function self() {
  if (has('self')) return;
  await say('', 'The great mirror shows you, exactly. Then your reflection steps out of the frame. \u201cI know what you will choose,\u201d it says. \u201cI always do. **Do you?**\u201d');
  const r = await fight({ foe: 'self', name: 'Your Reflection', biome: 'tower', insight: 70, strict: true, intro: 'No guidance. It will try every pull that you have met. Lose every heart and we begin again with fresh puzzles.', outro: 'Your reflection smiles, a moment after you do. Then it steps back into the glass.', phases: () => { const [a, b, c] = BUILD.pulls.three(random()); return [
    a, BUILD.same(random())[0], BUILD.risks(random())[0], b, BUILD.same(random())[0], c, BUILD.risks(random())[0],
    pick('\u201cMost people choose as I do. So this is how people *should* choose.\u201d', ['That does not follow. What people do is one thing, and what is wise is another', 'Yes. But if it could be shown that people *cannot* do better, that would matter.'], [['Yes. Most people cannot be wrong', 'They took a sure thing and then flipped, over a door that made no difference.'], ['No. Whatever most people do must be wrong', 'That does not follow either.']], { skill: 'ought' }),
  ]; } });
  if (r.won) { mark('self'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
export async function forge() {
  await say('ilse', ['You look like somebody who has met themselves. It is not always pleasant. It is always useful.', 'Because now comes the hardest part of judging the Forge. Not what the numbers are. How they *feel*.']);
  await panel('What the sources say', b => { b.innerHTML = ['onepercent', 'dissent', 'p_forever'].map(claimHtml).join(''); });
  const r = await fight({ foe: 'mouse', name: 'The Shadow of the Forge', biome: 'star', intro: 'The light throws your shadow across the whole sky. It looks enormous. Is it?', outro: 'The shadow and the light settle into their true sizes. Neither one is small.', phases: [
    { k: 'dial', skill: 'risks', label: 'How many new machines?', min: 1, max: 60, step: 1, start: 1, ask: 'In one of the report\u2019s stories, each new AI is approved because the chance of disaster is \u201conly about 1 in 100\u201d. Slide until **10** machines have been approved.', draw: k => `<p><b>${k} machine${k === 1 ? '' : 's'} approved</b></p>${bars([['Disaster by now, if it is 1 in 100 each time', Math.round(100 * once(.01, k))], ['Disaster by now, if it is really 10 in 100', Math.round(100 * once(.1, k))]], 0, 100)}<p class="note">Chances in 100.</p>`, test: k => (k === 10 ? true : 'Stop at 10.'), why: 'After 10 machines, the chance is about 10 in 100 if everybody judged the danger correctly. If the true danger was 10 in 100 each time, it is about **65 in 100**. In the story, it *was*, because the people judging it were too hopeful.' },
    pick('What makes \u201conly 1 in 100\u201d so easy to accept?', ['It feels like almost nothing each time, and nobody adds the times together', 'Yes. Each yes feels harmless. It is the *series* that you are really choosing.'], [['It really is almost nothing', 'Once, perhaps. How many times will it be said?'], ['People enjoy danger', 'Nobody in the story wanted a disaster.']], { skill: 'risks' }),
    pick('Now the other direction. AI is new, it is strange, nobody asked most of us, and a disaster could strike everybody at once. What should that make you suspect about your own fear?', ['That it might be larger than the evidence supports, so check the numbers', 'Yes. Those are exactly the things that make *any* danger feel worse. That does not show that the fear is wrong. It shows that the feeling cannot settle it.'], [['That it is certainly right', 'You would feel the same about any new, strange, sudden danger, whether it was likely or not.'], ['That it is certainly wrong', 'A danger can be new, strange, *and* real.']], { skill: 'pulls' }),
    pick('One speaker says: \u201cThere is a 90 in 100 chance that all goes well!\u201d Another says: \u201cThere is a 1 in 10 chance of catastrophe!\u201d Who is right?', ['They are saying the same thing', 'Yes. If you cheer for one and shudder at the other, look at the frame, and not at the picture.'], [['The first', 'And if 90 in 100 go well, how many do not?'], ['The second', 'And if 1 in 10 is a catastrophe, how many are not?']], { skill: 'pulls' }),
    pick('Two builders each take a risk. If the first is wrong, she rebuilds the wall. If the second is wrong, there is nobody left to rebuild it. Both say, \u201cThe chance is small.\u201d Should we treat them alike?', ['No. A mistake that can be mended teaches us something. One that cannot be mended has to be right the first time', 'Yes. Trying things out is a fine way to learn, *as long as you live through the failures*. So ask of any risk: could we take it back?'], [['Yes. A small chance is a small chance', 'The chance is the same. What is lost is not.'], ['Yes. Every risk should be refused', 'Then nobody would ever build a wall.']], { node: () => el('div', '', claimHtml('p_forever')), skill: 'risks' }),
    pick('Experts disagree widely about how likely a disaster is. What is a fair way to use that?', ['Admit the wide range, and ask what would be wise across all of it', 'Yes. That is more honest than picking the number that suits you. Does your plan change between the low end and the high end? If you would refuse the risk even at the *low* end, then you need not wait for the argument to be settled. And \u201cthey disagree\u201d is never a promise that it is safe.'], [['Pick the number in the middle, and forget the rest', 'The width of the range is part of what you know.'], ['Ignore them all, since they disagree', 'Disagreement is not the same as knowing nothing.']], { skill: 'risks' }),
  ] });
  if (!r.won) return;
  await charterLine('charter8', 'The eighth line of your Charter', 'You have seen how sure things charm us, how tiny chances can feel too large or too small, how words change our choices, and how small dangers add up.', 'Which of these pulls on *your own* judgment about AI, and what will you do about it?');
  learn('forge8'); await finish();
}
async function finish() {
  await say('ilse', 'Four riddles. No mirrors.'); const right = await quiz('after8'); mark('done8'); refresh(); sfx('win');
  await results('Region 8 complete: The Mirror Tower', '8', right, ['You can spot the pull of a sure thing, a tiny chance, a clever frame, and a circle. You can say what prospect theory explains, and why \u201cpeople do\u201d is not \u201cpeople should\u201d.', 'You have now walked every road of the craft. One stop is left: the **Star-Forge** itself, where all eight lines of your Charter come together. Climb back to the light, and speak to me there.']);
  enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map === 'city') for (const y of [12, 13]) out.push({ id: 'ce' + y, x: 23, y, solid: false, step: async () => { if (has('done7')) enter('tower', 10, 18, 'up'); else { await say('', 'The road runs on, toward a tower that is hard to look at. A sign says: *Closed while the council is sitting.*'); enter('city', 21, y, 'left'); } } });
  if (map !== 'tower') return out;
  out.push(P('iris', 8, 16, iris, { dir: 'right', bang: !has('iris') }), P('mott', 4, 13, mott, { bang: has('iris') && !has('sure') }), P('pia', 17, 13, pia, { bang: has('sure') && !has('tiny') }), P('grete', 4, 8, grete, { bang: has('tiny') && !has('frame') }), P('linus', 17, 8, linus, { bang: has('frame') && !has('shape') }),
    P('odo', 3, 17, odo, { dir: 'right', bang: has('shape') && !has('ring') }), P('ysolde', 18, 17, ysolde, { dir: 'left', bang: has('ring') && !has('can') }));
  for (const [x, y, t] of [[6, 11, 'You look braver in this one.'], [15, 11, 'In this one, you are the size of a mouse.'], [6, 6, 'It shows you a moment ago.'], [15, 6, 'This one shows everybody except you.']]) out.push({ id: `m${x}-${y}`, look: 'mirror', x, y, act: () => say('', t) });
  for (const x of [10, 11]) {
    out.push({ id: 'tw' + x, x, y: 19, solid: false, step: () => enter('city', 22, 12, 'left') });
    if (!has('can')) out.push({ id: 'tg' + x, look: 'gate', x, y: 5, act: () => say('', 'The upper gate. Your face looks back at you from every bar.') });
    if (has('self')) out.push({ id: 'ts' + x, x, y: 0, solid: false, step: () => enter('overlook', x - 3, 10, 'up') }); else out.push({ id: 'th' + x, look: 'gate', x, y: 0, act: () => say('', 'The great mirror stands before this stair.') });
  }
  if (!has('self')) out.push({ id: 'self', look: 'big', foe: 'self', x: 10, y: 2, w: 2, act: self, bang: has('can') });
  if (has('sure')) out.push(...doubtlings([[6, 18], [15, 18], [10, 9]]));
  return out;
}
