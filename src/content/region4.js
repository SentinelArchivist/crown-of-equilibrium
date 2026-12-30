// Region 4: The Stag Forest. Nash equilibrium, trust, clash of wishes, and nerve.
import { say, panel, el } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { GRIDS } from './codex.js';
import { BUILD, random } from './practice.js';
import { makeNash, makeBothMix, symmetricGrid } from '../theory/generate.js';
import { bars } from '../battle/more.js';
import { fight, learn, showGrid, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';

const jobs = () => ['stagh', 'twins', 'fest', 'carts'].filter(has).length;
export function goal(map) {
  if (!has('moss')) return map === 'forest' ? 'Speak to Moss, keeper of the stones.' : 'Take the south road out of Evenmere to the Stag Forest.';
  if (!has('stagh')) return 'Find the hunters Harl and Ivo, in the upper left clearing.';
  if (!has('twins')) return 'Read the standing stone in the upper right clearing.';
  if (!has('fest')) return 'Help Lyra and Tam, in the lower left clearing.';
  if (!has('carts')) return 'Stop the two carters, in the lower right clearing.';
  if (!has('grove')) return 'Return to Moss.';
  if (!has('king')) return 'The southern gate is open. Face the Stag King.';
  if (!has('done4')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs beyond the Stag King.';
  return null;
}
async function moss() {
  if (!has('moss')) {
    await say('moss', ['Softly. The deer are listening.', 'You come from the Arena, where one must lose for the other to win. Here it is not so. Here both may feast, and both may starve, and *both can be clever while they do it*.', 'Four riddles, and then I shall show you the old stones.']); await quiz('before4');
    const r = await fight({ foe: 'golem', name: 'The Waystone', biome: 'forest', intro: 'The stone turns its face to you. It has been waiting for someone who can read.', outro: 'The stone turns back toward the sun.', phases: [
      { k: 'tell', title: 'Steady, once more', grid: GRIDS.cells, text: 'You know what steady means: neither side can do better by switching *alone*. In games where both can win or both can lose, it is called a **Nash equilibrium**. Rowan and Colm\u2019s \u201cboth confess\u201d is one.' },
      { k: 'nash', skill: 'nash', grid: GRIDS.n1b, ask: 'Find every steady box.', lead: 'Choose **Best reply**. In each column, tap Row\u2019s best number (gold). In each row, tap Col\u2019s best number (blue). A box with two stars is steady.' },
      { k: 'nash', skill: 'nash', grid: GRIDS.n1a, ask: 'And here? Find every steady box.', after: 'Two steady boxes! (R1, C1) gives 4 and 6. (R2, C2) gives 9 and 12. Both are steady, though one is far better for *both* of them.' },
      pick('If both would love (R2, C2), why is (R1, C1) steady at all?', ['From (R1, C1), switching *alone* makes things worse for whoever switches', 'Yes. To reach the better box they would have to switch together.'], [['Because they do not know about the better box', 'They can see the whole grid. Try switching only Row\u2019s choice from (R1, C1): what does Row get?'], ['It is not really steady', 'Check it. By switching alone, Row would go from 4 to 2, and Col would go from 6 to 3.']], { grid: GRIDS.n1a, skill: 'nash' }),
      { k: 'nash', skill: 'nash', make: () => makeNash(random(), 2), ask: 'A larger stone. Find every steady box.' },
    ] });
    if (!r.won) return;
    mark('moss'); learn('nash'); solved('12.1'); refresh(); return say('moss', ['So one game can have *two* resting places. Then which will people reach? That is what this forest is about.', 'There are four clearings. Two hunters, a stone, a festival, and a bridge. Go and see.']);
  }
  if (jobs() < 4) return say('moss', `Four clearings, and ${jobs()} understood. Each hides a different reason why good people miss the better ending.`);
  if (!has('grove')) {
    await say('moss', 'Trust. Choice. Nerve. You have met all three. Then answer the question that the old stones never settled.'); await explain('12.5');
    mark('grove'); sfx('gate'); refresh(); return say('moss', 'The southern gate is open. The King of this wood keeps both faces of the hunt. Be kind to him.');
  }
  return say('moss', has('done5') ? 'There is a path west of here, into the marsh. Mind where you step, and what you conclude.' : has('done4') ? 'The path east leads to the sea, where people sell the same thing to each other every day.' : 'He is waiting, down in the southern glade.');
}
async function hunters() {
  if (!has('moss')) return say('harl', 'Hush! You will scare the hares. Moss, by the path, looks after visitors.');
  if (has('stagh')) return say('ivo', 'Stag again tonight. It all turned on that first hungry day, did it not?');
  await say('harl', ['There is a great stag in this wood. Two can bring it down: 25 kilos each. One alone goes home with nothing.', 'Or there are hares. Anyone can catch a hare alone. Five kilos.']); await say('ivo', 'Harl twisted his ankle, so you will hunt with me. No offense, but I do not *know* you.');
  const g = GRIDS.stag;
  const r = await fight({ foe: 'hare', name: 'The Wary Hare', biome: 'forest', intro: 'It sits just out of reach, looking like a safe supper.', outro: 'The hare hops off, unhurried. It was never really the point.', phases: [
    { k: 'hunt', foe: 'Ivo', ask: 'Eight days of hunting with Ivo. Together on the stag: 25 each. Alone on the stag: 0. A hare: always 5.', lead: 'Ivo joins the stag hunt only when his trust in you reaches 50.' },
    { k: 'nash', skill: 'nash', grid: g, ask: 'Here is a single day, as a grid. Find every steady box.', after: 'Both-stag and both-hare are *both* steady. Being clear-headed does not choose between them.' },
    { k: 'dial', skill: 'trust', label: 'How likely is Ivo to hunt the stag?', min: 0, max: 100, step: 5, start: 80, ask: 'How sure must you be before the stag is the better choice on average? Slide until the two averages are level.', draw: p => `<p><b>${p} times in 100</b></p>${bars([['Hunt stag', 25 * p / 100], ['Hunt hare', 5]], 0, 25)}`, test: p => (p === 20 ? true : p > 20 ? 'The stag is still well ahead there. Try lower.' : 'Below that, the hare is better. Try higher.'), why: '20 in 100, or 1 in 5. If you are more sure of Ivo than that, the stag is better on average, because 25 \u00d7 1/5 = 5.' },
    pick('Suppose Ivo cannot bear the thought of a day with nothing. What will he do?', ['Hunt hares, even if he is fairly sure of you', 'Yes. The 1 in 5 assumes that he cares only about the average. Someone very cautious needs to be much surer.'], [['Hunt the stag, because 1 in 5 is enough', 'That is enough for someone who goes by averages. Ivo minds an empty day more than that.'], ['Stop hunting', 'The hare is always there, and always 5.']], { grid: g, skill: 'trust' }),
    pick('Compare both-hare (5 and 5) with both-stag (25 and 25). What is wrong with both-hare?', ['Both could be better off, and nobody would be worse off', 'Yes. The name for that is not **Pareto efficient**: something is being wasted.'], [['It is not steady', 'It is. Alone, neither gains by switching.'], ['One hunter is cheated', 'They get the same. The trouble is what *both* are missing.']], { grid: g, skill: 'trust' }),
    pick('What would help this village to eat stag more often?', ['Ways to build trust, and to make an empty day less frightening', 'Yes. Raise the chance that the others turn up, or soften the blow if they do not. Then the better box is within reach.'], [['Cleverer hunters', 'They are clever already, and both boxes are steady for clever people.'], ['A rule that nobody may ever hunt hares alone', 'It might work if it were enforced. But notice that here, unlike in the dilemma, enforcement is not the *only* way.']], { grid: g, skill: 'trust' }),
  ] });
  if (r.won) { mark('stagh'); learn('trust', 'pareto'); refresh(); await say('harl', 'It is a strange thing. In the prisoners\u2019 cells no promise would have helped. Here one might.'); }
}
async function stone() {
  if (!has('moss')) return say('', 'A large grid is carved in the stone. Moss would know what it means.');
  if (has('twins')) return say('', 'The grid is quiet now. Somebody\u2019s wrong answer has been scratched out beneath it.');
  const r = await fight({ foe: 'golem', name: 'The Boastful Stone', biome: 'forest', intro: 'Nine boxes, and beneath them, in very confident letters, somebody\u2019s answer.', outro: 'The stone settles, a little embarrassed.', phases: [
    { k: 'nash', skill: 'nash', grid: GRIDS.n2, ask: 'Nine boxes. Find every steady one.' },
    pick('The answer carved beneath the grid says: \u201cThe steady boxes are (R1, C1) and (R1, C2).\u201d It looks very old and very sure of itself. What should you make of it?', ['Test it against the grid. (R1, C1) is not steady, so the carving is wrong', 'Right. From (R1, C1), Row could go from 1 to 6. A Strategist checks every answer, however official it looks.'], [['Old carvings are right, so my stars are wrong', 'Check: in column C1, the first numbers are 1, 5, and 6. Is 1 the best?'], ['Both answers can be right', 'For one grid, a box is either steady or it is not.']], { grid: GRIDS.n2, skill: 'nash' }),
    { k: 'nash', skill: 'nash', make: () => makeNash(random(), 1), ask: 'One more, freshly carved.' },
  ] });
  if (r.won) { mark('twins'); solved('12.2'); refresh(); }
}
async function festival() {
  if (!has('moss')) return say('lyra', 'We are arguing. Come back when Moss has shown you round.');
  if (has('fest')) return say('tam', 'We put up a noticeboard. \u201cOdd days, music. Even days, the match.\u201d It was not about love at all. It was about a *noticeboard*.');
  await say('lyra', 'We lost each other in the festival crowd! I will be at the music or at the stone-throwing. I like the music best. But I would rather be *with Tam* than anywhere.'); await say('tam', 'And I like the match best, but I would rather be with Lyra. So where do I go? Where will *she* go?', showGrid('fest'));
  const g = GRIDS.fest;
  const r = await fight({ foe: 'lute', name: 'The Tune and the Drum', biome: 'forest', intro: 'A lute and a drum, playing two different songs at once.', outro: 'For a moment they share a beat.', phases: [
    { k: 'nash', skill: 'nash', grid: g, ask: 'Find every steady box.' },
    pick('Both hunters had two steady boxes as well. What is different here?', ['There, both liked the same box best. Here, each prefers a different one', 'Yes. Among the hunters the only question was trust. Here it is *which*.'], [['Here they do not trust each other', 'They trust each other completely. Look at who likes which box.'], ['Here neither box is good', 'Both boxes beat missing each other.']], { grid: g, skill: 'names' }),
    pick('Lyra thinks: \u201cI prefer music, so I will go there.\u201d Tam reasons in exactly the same way. What happens?', ['Lyra at the music, Tam at the match: 0 and 0', 'Yes. The same sensible thought, in both heads, makes them miss each other.'], [['They meet at the music', 'That needs Tam to reason differently from Lyra. Why would he?'], ['They meet at the match', 'That needs Lyra to give way. But she is thinking as Tam does.']], { grid: g, skill: 'names' }),
    pick('And if each kindly goes to the *other\u2019s* favorite?', ['They miss each other again', 'Yes! Lyra goes to the match and Tam to the music. Kindness does not solve it either. They need something to point at *one* of the two: a custom, a sign, a turn.'], [['They meet, because both were kind', 'Put them in the grid: Lyra at the match, Tam at the music.'], ['Lyra gets 2', 'Only when both are at the music.']], { grid: g, skill: 'names' }),
    { k: 'tell', title: 'Odds, when each has their own numbers', grid: g, text: 'There is a third steady pair, made of odds. In the Arena you set your odds so that the *other side* could not gain by leaning. Do the same here, but look at **their** numbers, because it is they who must not mind. The gap rule still works. For Lyra\u2019s odds, find the gaps between *Tam\u2019s* numbers in each row, and swap them.' },
    { k: 'mix', skill: 'both', grid: g },
    { k: 'nash', skill: 'nash', grid: GRIDS.n3, ask: 'The same kind of game, with other numbers. Find every steady box.' },
    pick('What is a **coordination game**?', ['One where both gain by fitting their choices together, with several steady boxes', 'Yes. Played only once, nobody can foresee which box people will reach, and that causes trouble in practice.'], [['One where somebody gives orders', 'Nobody does here. That is rather the problem.'], ['One where a single option always wins', 'Then there would be nothing to fit together.']], { grid: GRIDS.n3, skill: 'names' }),
  ] });
  if (r.won) { mark('fest'); learn('clash'); solved('12.3'); refresh(); }
}
async function carters() {
  if (!has('moss')) return say('dax', 'Out of the way! This is between me and Roe.');
  if (has('carts')) return say('roe', 'We both stopped. Then we both apologized. Then we both waited for the other to go first.');
  await say('dax', 'One bridge, two carts. I go *straight*. Roe will swerve. Roe always swerves.'); await say('roe', 'I heard that. I shall go straight. *Dax* will swerve. Obviously.', showGrid('carts'));
  const g = GRIDS.carts;
  const r = await fight({ foe: 'rams', name: 'The Two Rams', biome: 'forest', intro: 'They lower their heads. Each is quite sure that the other will step aside.', outro: 'The rams look at the bridge, then at the river far below, and sit down.', phases: [
    { k: 'nash', skill: 'nash', grid: g, ask: 'Find every steady box.', after: 'The steady boxes are the ones where they do *different* things.' },
    pick('Dax and Roe are both clear-headed, and each expects the other to swerve. What happens?', ['Both go straight, and both lose 100', 'Yes. Each made a good choice for what they *believed*. The beliefs did not fit together.'], [['One of them swerves in time', 'Neither expects to need to. Each believes that the other will.'], ['Both swerve', 'If you expect the other to swerve, what is your best reply?']], { grid: g, skill: 'names' }),
    pick('How does this differ from the stag hunt?', ['There, matching was best for both. Here, each wants to do the *opposite* of the other', 'Yes. The technical name is an **anti-coordination** game. Its everyday name is *chicken*.'], [['There is no difference', 'Compare the steady boxes: matching corners there, opposite corners here.'], ['Here one option is always better', 'It is not. If the other goes straight, you had better swerve.']], { grid: g, skill: 'names' }),
    pick('There is a steady mix too. Going straight averages \u2212100q + (1 \u2212 q), and swerving averages \u2212q, where q is the other\u2019s chance of going straight. When are they level?', ['q = 1/100', 'Yes: 1 \u2212 101q = \u2212q, so 100q = 1. The worse the crash, the more rarely anyone dares.'], [['q = 1/2', 'At one half, going straight averages about \u221250 and swerving only \u22120.5.'], ['q = 99/100', 'That is the chance of *swerving*.']], { grid: g, skill: 'both' }),
    { k: 'nash', skill: 'nash', grid: GRIDS.n9a, ask: 'Another game of nerve. First, find every steady box.' }, { k: 'mix', skill: 'both', grid: GRIDS.n9a },
    { k: 'nash', skill: 'nash', grid: GRIDS.n9b, ask: 'And here? Are there any steady boxes?' }, { k: 'mix', skill: 'both', grid: GRIDS.n9b },
    BUILD.names(random())[0],
  ] });
  if (r.won) { mark('carts'); learn('nerve', 'both'); solved('12.9'); refresh(); }
}
async function king() {
  if (has('king')) return;
  if (!has('grove')) return say('', 'Two great eyes watch you from the southern glade. The gate between you is shut.');
  await say('', '\u201cI am what they hunt, and I am why they fail,\u201d says the Stag King. \u201cTell me what stands between them. Is it trust? Is it choice? Is it nerve?\u201d');
  const r = await fight({ foe: 'stagking', name: 'The Stag King', biome: 'forest', insight: 60, strict: true, intro: 'No guidance. Lose every heart and we begin again with fresh puzzles.', outro: 'The King lowers his antlers, and a stair of light opens behind him.', phases: () => [
    { k: 'nash', skill: 'nash', make: () => makeNash(random(), 2) }, BUILD.names(random())[0], BUILD.trust(random())[0],
    { k: 'mix', skill: 'both', make: () => makeBothMix(random()) }, BUILD.names(random())[0], { k: 'nash', skill: 'nash', make: () => makeNash(random(), 1) },
    pick('A result is Pareto efficient. What does that tell you?', ['Nobody can be made better off without making someone worse off', 'Exactly, and no more than that.'], [['It is fair', 'One person owning everything can pass this test. Fairness is another question.'], ['It is steady', 'Not always. Both silent passes the test in the prisoners\u2019 cells, yet it is not steady.'], ['Everyone is content', 'It says only that no change would help someone *for free*.']], { skill: 'trust' }),
  ] });
  if (r.won) { mark('king'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
export async function forge() {
  await say('ilse', ['You smell of pine. And you have two new words: *trust* and *nerve*.', 'On your first visit you changed one ruler\u2019s values and turned a dilemma into something gentler. Now you can say what that something is, and what it needs.']);
  await panel('What the sources say', b => { b.innerHTML = ['notrust', 'trap', 'nerveclaim', 'p_unstable'].map(claimHtml).join(''); });
  const v = { hold: 7, tempt: 5, race: 3, fooled: 1 }, table = x => ({ ...symmetricGrid(x, ['Race', 'Hold back']), who: ['Aster', 'Vane'], unit: 'Invented values.' }), before = table(v), after = table({ ...v, tempt: 3, fooled: 3 });
  const r = await fight({ foe: 'stagking', name: 'The Two Forests', biome: 'star', intro: 'The great light splits in two. On one side, a hunt that needs trust. On the other, two carts on a bridge.', outro: 'The two lights drift back together. They were always one question.', phases: [
    pick('Suppose both rulers would truly rather that *both* held back than win the race. Which game are they in?', ['A stag hunt. Holding back is best, if each is sure enough of the other', 'Yes. Then the enemy is doubt, not greed.'], [['A prisoner\u2019s dilemma', 'In a dilemma racing is better *whatever* the other does. Here, if the other holds back, each prefers to hold back too.'], ['A win-lose game', 'Both gain by holding back together.']], { grid: before, skill: 'names' }),
    { k: 'dial', skill: 'trust', label: 'How likely is Vane to hold back?', min: 0, max: 100, step: 5, start: 90, ask: 'Invented values for Aster: both hold back 7, race alone 5, both race 3, be fooled 1. How sure must Aster be of Vane? Slide until the averages are level.', draw: p => `<p><b>${p} times in 100</b></p>${bars([['Hold back', (v.hold * p + v.fooled * (100 - p)) / 100], ['Race', (v.tempt * p + v.race * (100 - p)) / 100]], 0, 8)}`, test: p => (p === 50 ? true : p > 50 ? 'Holding back is ahead there. Try lower.' : 'Racing is ahead there. Try higher.'), why: 'About even. Above 50 in 100, holding back is better on average. (These numbers are the game\u2019s own, made up to explore with.)' },
    pick('Now inspectors arrive. If Vane races, Aster sees it at once and races too, so nobody can be fooled for long: whenever only one of them races, both end up at 3. How sure must Aster be now?', ['Hardly sure at all. Holding back is never worse, and better if Vane does the same', 'Yes. Good checking does not *create* trust. It makes less trust enough. That is the report\u2019s point about signing without it.'], [['Still 50 in 100', 'Work it out again with 3 in place of 1. If Vane races, both choices now give 3.'], ['Completely sure', 'The opposite. The cost of being wrong has gone.']], { grid: after, skill: 'trust' }),
    pick('The report also tells of a bolder government that presses on, betting that the others will not dare to stop it. Which game is that?', ['A game of nerve, like the carts on the bridge', 'Yes. And the danger is the same: each may be sure that the *other* will swerve.'], [['A stag hunt', 'Nobody here is hoping to act together. One hopes that the other gives way.'], ['A clash of wishes', 'There both would rather match than miss. Here each wants the other to do the opposite.']], { skill: 'names' }),
    pick('In a game of nerve, a wrong guess is what brings disaster. Why might a race for AI invite wrong guesses?', ['Each side works in secret, and falling behind could be final, so each has reason to strike or sabotage early', 'Yes. The race is dangerous *before* anybody reaches the end of it. That is a reason to change the game, whoever is ahead.'], [['Because rulers enjoy danger', 'The carters did not enjoy it either. Each only misjudged the other.'], ['It does not. Rivals always know what the others will do', 'Then no two carts would ever meet on a bridge.']], { node: () => el('div', '', claimHtml('p_unstable')), skill: 'names' }),
    pick('So is the AI race a problem of trust or a game of nerve?', ['It depends on what each side values and believes, and it could shift from one to the other', 'That is the careful answer. The two call for different help: trust needs checking and time, nerve needs ways to step back without shame. If you do not know which it is, say so.'], [['Trust, certainly', 'Only if both truly prefer holding back together. You would have to show that.'], ['Nerve, certainly', 'Only if each would rather press on whenever the other gives way. You would have to show that.']], { skill: 'names' }),
  ] });
  if (!r.won) return;
  await charterLine('charter4', 'The fourth line of your Charter', 'Trust can be built, or made less necessary by checking. Nerve can be cooled by leaving each side a way to step back.', 'What could make rivals sure enough of each other to hold back on AI? And what should happen if one of them does not?');
  learn('forge4'); await finish();
}
async function finish() {
  await say('ilse', 'Four riddles, by firelight.'); const right = await quiz('after4'); mark('done4'); refresh(); sfx('win');
  await results('Region 4 complete: The Stag Forest', '4', right, ['You can find every steady box, tell trust from choice from nerve, work out how sure is sure enough, and set odds from the *other* side\u2019s numbers.', 'Next: take the path **east** through the forest to the **Port of Bargains**.']);
  enter('forest', 13, 11, 'down');
}
export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map === 'village') for (const x of [11, 12]) out.push({ id: 'so' + x, x, y: 19, solid: false, step: async () => { if (has('done3')) enter('forest', x + 2, 1, 'down'); else { await say('', 'The south road runs into a dark wood. A sign says: *Finish your lessons at the Arena first.*'); enter('village', x, 17, 'up'); } } });
  if (map === 'forest') {
    out.push(P('moss', 12, 5, moss, { dir: 'right', bang: !has('moss') || (jobs() === 4 && !has('grove')) }), P('harl', 4, 4, hunters, { bang: has('moss') && !has('stagh') }), P('ivo', 6, 4, hunters), { id: 'twin', look: 'slab', mark: 2, lit: has('twins'), x: 22, y: 4, act: stone, bang: has('moss') && !has('twins') },
      P('lyra', 5, 11, festival, { bang: has('moss') && !has('fest'), dir: 'right' }), P('tam', 7, 11, festival, { dir: 'left' }), P('dax', 20, 10, carters, { bang: has('moss') && !has('carts') }), P('roe', 22, 12, carters));
    for (const x of [13, 14]) {
      out.push({ id: 'no' + x, x, y: 0, solid: false, step: () => enter('village', x - 2, 18, 'up') }, { id: 'st' + x, x, y: 21, solid: false, step: () => enter('overlook', x - 6, 10, 'up') });
      if (!has('grove')) out.push({ id: 'gv' + x, look: 'gate', x, y: 14, act: () => say('', 'A gate of woven branches. Moss knows the word that opens it.') }); if (!has('king')) out.push({ id: 'kg' + x, look: 'gate', x, y: 20, act: () => say('', 'The stair beyond is the King\u2019s to open.') });
    }
    if (!has('king')) out.push({ id: 'king', look: 'big', foe: 'stagking', x: 13, y: 17, w: 2, act: king, bang: has('grove') });
    out.push({ id: 'ea', x: 27, y: 11, solid: false, step: async () => { if (has('done4')) enter('port', 1, 7, 'right'); else { await say('', 'You can smell the sea. But the forest is not finished with you yet.'); enter('forest', 25, 11, 'left'); } } }, { id: 'we', x: 0, y: 11, solid: false, step: async () => { if (has('done5')) enter('marsh', 24, 10, 'left'); else { await say('', 'Mist, and the sound of frogs. The marsh is no place for anyone who has not yet been to the port.'); enter('forest', 2, 11, 'right'); } } });
    if (has('stagh')) out.push(...doubtlings([[8, 17], [19, 17], [5, 6]]));
  }
  return out;
}
