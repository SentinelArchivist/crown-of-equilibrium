// Region 3: The Duel Arena. Win-lose games, steady boxes, mixing, and the minimax theorem.
import { say, panel, el, rich } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { GRIDS } from './codex.js';
import { random } from './practice.js';
import { fight, learn, showGrid, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';
import { makeSaddle, makeNoSaddle, makeMix } from '../theory/generate.js';

export function goal(map) {
  if (!has('ottoline')) return map === 'arena' ? 'Speak to Marshal Ottoline, outside the arena.' : 'Take the west road from the river to the Duel Arena.';
  if (!has('sable')) return 'Go into the arena. Find Sable, in the room on the left.';
  if (!has('stones')) return 'Solve the scoreboard in Sable\u2019s room.';
  if (!has('fenn')) return 'Speak to Fenn, in the room on the right.';
  if (!has('war')) return 'Join the two generals at their table, in the room on the right.';
  if (!has('champion')) return 'The inner gate is open. Face the Champion.';
  if (!has('done3')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs behind the Champion.';
  return null;
}
async function ottoline() {
  if (has('ottoline')) return say('ottoline', has('champion') ? 'The crowd still talks of it. Beaten by a coin, held by someone who knew *how* to toss it.' : 'Sable first, on the left. Then the dice, on the right.');
  await say('ottoline', ['Halt. This is the Duel Arena. Here there is no sharing, no pacts, and no \u201cbetter for both\u201d. One wins what the other loses.', 'You have spent weeks learning to escape win-lose thinking. Good. Now learn what to do when the game truly *is* win-lose.', 'Four riddles, then steel.']);
  await quiz('before3');
  const g = GRIDS.t11;
  const r = await fight({ foe: 'helm', name: 'The Iron Rival', biome: 'arena', intro: 'It salutes. It does not intend to share.', outro: 'The visor lifts. There is nobody inside.', phases: [
    { k: 'tell', title: 'One number is enough', grid: g, text: 'If I know what Row wins, I know what Col loses. So a win-lose grid shows only *Row\u2019s* number. **Row wants it high. Col wants it low.**' },
    pick('Row plays R1 and Col plays C3. What does Col get?', ['\u22129', 'Yes. Row wins 9, so Col loses 9.'], [['9', 'That is Row\u2019s winning. Col pays for it.'], ['0', 'In a win-lose game somebody pays. Here it is Col.']], { grid: g, view: { mark: [0, 2] }, skill: 'minimax' }),
    pick('Which box does Col like best in the whole grid?', ['\u22125, at (R1, C2)', 'Yes. When Row loses 5, Col wins 5.'], [['9, at (R1, C3)', 'That is Col\u2019s *worst* box. Col wants low numbers.'], ['4, at (R2, C1)', 'Col loses 4 there. There are lower numbers.']], { grid: g, skill: 'minimax' }),
    { k: 'tell', title: 'A steady box', grid: g, view: { mark: [1, 0] }, text: 'Look at (R2, C1), worth 4. If Row stays at R2, the other numbers in that row are 7 and 5, which are worse for Col. If Col stays at C1, the others in that column are \u22122 and 2, which are worse for Row. Neither gains by switching alone. Such a pair is called an **equilibrium**. We shall call the box **steady**.' },
    { k: 'minimax', skill: 'minimax', grid: g, ask: 'There is a quick test. A steady box is the *lowest in its row* and the *highest in its column*. Mark (R2, C1) as both, then declare it.', lead: 'Begin with **Lowest in row**, and tap the lowest number in R2.' },
  ] });
  if (!r.won) return;
  mark('ottoline'); learn('winlose'); sfx('gate'); refresh(); await say('ottoline', 'Lowest in the row, highest in the column. Say it until you dream it. Go in.');
}
async function sable() {
  if (has('sable')) return say('sable', has('stones') ? 'You read a board faster than I do now. Fenn will not like that.' : 'The scoreboard on the wall has four old duels on it. Read them.');
  await say('sable', 'I do not guess, and I do not hope. In a duel I ask one thing of every move: *what is the worst that can happen to me?* Then I take the best of those.');
  const r = await fight({ foe: 'helm', name: 'Sable\u2019s Drill', biome: 'arena', intro: 'Three boards. Mark, then declare.', outro: 'Sable sheathes the blade. That is applause.', phases: [
    { k: 'minimax', skill: 'minimax', grid: GRIDS.t12a, ask: 'Find the steady box, and prove it.' },
    { k: 'minimax', skill: 'minimax', grid: GRIDS.t12b, ask: 'This board has *two* steady boxes. Find either one.', after: 'Both (R1, C2) and (R2, C2) pass the test, and both are worth 2.' },
    pick('With two steady boxes, could the duellists miss each other, each aiming at a different one?', ['It does no harm. All steady boxes in a win-lose grid are worth the same, and mixing them up lands on another', 'Right. In this grid Row may play R1 or R2. With Col at C2, both are worth 2.'], [['Yes. They must agree on one first', 'Try it: Row at either R1 or R2, Col at C2. What is each worth?'], ['Yes. The richer one is better for Row', 'They are never different in value. Compare the two numbers.']], { grid: GRIDS.t12b, skill: 'minimax' }),
    { k: 'minimax', skill: 'minimax', grid: GRIDS.e4, ask: 'Bigger numbers, same test.' },
  ] });
  if (r.won) { mark('sable'); learn('minimax'); solved('11.4'); refresh(); await say('sable', 'Good. There are four more on the scoreboard, there on the wall. One of them is cruel.'); }
}
async function stones() {
  if (!has('sable')) return say('', 'Four old duels are chalked on the board. Sable is watching to see whether you ask first.');
  if (has('stones')) return say('', 'Three steady boxes and one empty line. Under it someone has written: *ask Fenn*.');
  const A = 'Is there a steady box? Prove it either way.';
  const r = await fight({ foe: 'golem', name: 'The Scoreboard', biome: 'arena', intro: 'Four old duels. Not all of them can be settled this way.', outro: 'The chalk lines fade, except one.', phases: [
    { k: 'minimax', skill: 'minimax', grid: GRIDS.e6a, ask: A }, { k: 'minimax', skill: 'minimax', grid: GRIDS.e6b, ask: A },
    { k: 'minimax', skill: 'minimax', grid: GRIDS.e6c, ask: A, after: 'None. The lowest in the rows are \u22124, \u22123, and 0. The highest in the columns are 6, 5, and 2. No box is both. Whatever either side always did, the other could punish.' }, { k: 'minimax', skill: 'minimax', grid: GRIDS.e6d, ask: A },
  ] });
  if (r.won) { mark('stones'); solved('11.6'); refresh(); await say('sable', 'The third one. Yes. My way fails there. I hate it. Go across the hall and see Fenn. Bring nothing you mind losing.'); }
}
async function fenn() {
  if (!has('stones')) return say('fenn', 'Dice! Bones! Fate by the handful! Sable sends people to me when the scoreboard beats them.');
  if (has('fenn')) return say('fenn', 'The generals at the far end want a word. They have a *real* problem.');
  await say('fenn', ['So Sable\u2019s way ran dry. It does, when there is no steady box. Let me show you why. Meet the **Reader**. It never cheats. It only *remembers*.', 'Parry beats thrust. Feint beats parry. Thrust beats feint. Twelve rounds. Try to beat it.']);
  const g = GRIDS.hands, moves = ['Thrust', 'Parry', 'Feint'];
  const r = await fight({ foe: 'dice', name: 'The Habit Reader', biome: 'arena', intro: 'It has no eyes. It has a very long list.', outro: 'The Reader looks through its list and finds nothing there.', phases: [
    { k: 'duel', mode: 'reader', foe: 'The Reader', rounds: 12, moves, ask: 'Parry beats thrust. Feint beats parry. Thrust beats feint.', lead: 'Choose freely. Try to be surprising.', done: ({ guessed, me }) => ({ ok: true, say: `The Reader foresaw your move **${guessed}** times in 12. Pure luck would give about 4. Your score was ${me}. ${guessed > 5 ? 'People who try to look random usually leave a pattern.' : 'You hid your habits well. Over a hundred rounds, that is very hard to keep up.'}` }) },
    { k: 'minimax', skill: 'minimax', grid: g, ask: 'Here is that duel as a grid. Does it have a steady box?' },
    { k: 'tell', title: 'Let the die choose', grid: g, text: 'If any fixed choice can be punished, do not make one. Decide only the **odds**, and let chance make the move. Choosing outright is a *pure* strategy. Choosing by odds is a **mixed** strategy.' },
    pick('You play each move with chance 1 in 3. The Reader always parries. What is your average?', ['0', 'Yes. Read down the Parry column: \u2212100, 0, and 100. A third of each makes 0.'], [['\u2212100', 'That happens only when you thrust. You also feint, one time in three.'], ['33', 'Add the *whole* Parry column, then divide by 3: \u2212100 + 0 + 100.']], { grid: g, view: { look: (a, b) => b === 1 }, skill: 'mix' }),
    pick('And what if the Reader mixes in some cleverer way?', ['Still 0. Every column averages 0 for you, so any mixture of them does too', 'Exactly. There is nothing left for it to read.'], [['It could learn your odds and win', 'Let it learn them. What would it do with them? Every column gives 0.'], ['It depends on its luck', 'In one round, yes. On average, no.']], { grid: g, skill: 'mix' }),
    { k: 'duel', mode: 'reader', foe: 'The Reader', rounds: 12, moves, die: true, ask: 'Again. This time you may roll the die.', lead: 'The Reader still remembers everything. Give it nothing to remember.', done: ({ guessed, me }) => ({ ok: true, say: `It foresaw you ${guessed} times in 12, and your score was ${me}. With a fair die, both are only luck. You cannot be read. But you cannot expect to *win* either: against a die, everyone averages 0.` }) },
    pick('A new grid, with new numbers. Which mix for Row is steady?', ['1/3 each', 'Yes. Check the columns: each one averages 2. By the same arithmetic, Col should also use 1/3 each.'], [['Half R1, half R2', 'Then C3 averages (\u22123 + 0) / 2 = \u22121.5 for Row. Col would always pick C3.'], ['Always R2', 'Then Col always picks C2, and Row loses 3 every time.']], { grid: GRIDS.e7, skill: 'mix', hints: ['Try 1/3 each. Add up any column and divide by 3.'] }),
  ] });
  if (r.won) { mark('fenn'); learn('dice'); solved('11.7'); refresh(); await say('fenn', 'Mind you, one in three only works when the numbers are even. When they are *lopsided*, you must load the dice. Ask the generals.'); }
}
const formula = t => { const d = el('div', 'model', rich(t)); d.style.cssText = 'text-align:center;white-space:pre-line;font-size:1.15em'; return d; };
async function war() {
  if (!has('fenn')) return say('hale', 'We are at war, or at lunch. Either way, not now. See Fenn first.');
  if (has('war')) return say('vey', 'He takes the hill two times in three, and I guard it two times in three. He knows it. I know it. Neither of us can do a thing about it.');
  await say('hale', 'My carts must reach the fort. The hill road or the river road. The numbers show how many get through.'); await say('vey', 'And I can guard only one road at a time. I want as few through as possible. Fewer get through on the road I guard.', showGrid('roads'));
  const g = GRIDS.roads, duel = { ...g, who: ['Hale', 'Vey'] };
  const r = await fight({ foe: 'banner', name: 'The Two Banners', biome: 'arena', intro: 'Two armies stare across one table.', outro: 'Both generals put down their pens at the same moment.', phases: [
    { k: 'minimax', skill: 'minimax', grid: g, ask: 'First, does either road give a steady box?', after: 'None. If Hale always takes one road, Vey guards it. So Hale must mix. But even odds are not best, because the roads are not equal.' },
    { k: 'tell', title: 'Setting the mix', grid: g, text: 'Suppose that Hale tosses a fair coin. If Vey guards the river, Hale averages (3 + 1) \u00f7 2 = **2**. If Vey guards the hill, he averages (2 + 3) \u00f7 2 = **2.5**. Not level! So Vey would guard the river every time. **A mix is safe only when both averages are the same.** Then Vey gains nothing by picking either road.' },
    { k: 'mix', live: true, only: 'row', skill: 'mix', grid: duel, den: 12, ask: { row: 'First, by eye. Set **Hale\u2019s** odds. Slide until the average is the same whichever road Vey guards.' } },
    { k: 'tell', title: 'How to find it without a slider', grid: duel, text: 'There is a short way to work it out by hand. We call it the **gap rule**. For each road that Hale can take, look at its two numbers. How far apart are they? That gap shows how much Vey\u2019s choice matters there.' },
    pick('What are the gaps for Hale\u2019s two roads?', ['Hill road 1, river road 2', 'Yes. 3 \u2212 2 = 1 for the hill, and 3 \u2212 1 = 2 for the river.'], [['Hill road 2, river road 1', 'Read along each row. The hill road has 3 and 2. How far apart are they?'], ['Hill road 5, river road 4', 'Those are the totals. The gap is the larger number minus the smaller one.']], { grid: duel, skill: 'mix' }),
    pick('Vey\u2019s choice matters more on the river road. So how should Hale use that road?', ['Less often. Swap the gaps: hill 2 parts, river 1 part', 'Yes! Two parts and one part make three, so Hale takes the hill 2 times in 3. That is what you found with the slider.'], [['More often. Keep the gaps: hill 1 part, river 2 parts', 'Then Hale is on the river road most of the time, just where a good guess by Vey hurts most.'], ['Equally often', 'That is the fair coin. You saw that its two averages are not level.']], { grid: duel, skill: 'mix' }),
    { k: 'tell', title: 'Check it', grid: duel, text: 'In three days, Hale takes the hill twice and the river once. **If Vey guards the river:** (2 \u00d7 3 + 1 \u00d7 1) \u00f7 3 = 7 \u00f7 3 = 2.33. **If Vey guards the hill:** (2 \u00d7 2 + 1 \u00d7 3) \u00f7 3 = 7 \u00f7 3 = 2.33. Level. **The gap rule:** find the two gaps, swap them, and those are the odds. Always check at the end.' },
    { k: 'mix', only: 'col', skill: 'mix', grid: duel, ask: { col: 'Now set **Vey\u2019s** odds with the gap rule. Vey picks a column, so find the gap in each *column*, and swap.' } },
    { k: 'tell', title: 'The great theorem', text: '**Every win-lose game between two players has a steady pair, once mixing is allowed. If it has several, all are worth the same.** This is the *minimax theorem*. Let us see why it holds for any two-by-two grid.' },
    pick('Call the grid a, d on top, and c, b below. Row plays the top with chance p. Col plays the left with chance q. How often do they land on a?', ['p \u00d7 q', 'Yes. Both must happen, so multiply. The other boxes come out as p(1 \u2212 q), (1 \u2212 p)q and (1 \u2212 p)(1 \u2212 q).'], [['p + q', 'With p and q both 1/2, that would be *always*. But they land on a only one time in four.'], ['p', 'That is how often Row plays the top. Col must also play the left.']], { node: () => formula('a &nbsp; d\nc &nbsp; b'.replace(/&nbsp;/g, '\u00a0\u00a0')), skill: 'mix' }),
    { k: 'tell', title: 'A tidy way to write it', node: () => formula('K(p \u2212 M/K)(q \u2212 L/K) + (KN \u2212 LM)/K'), text: 'Weigh each box by how often it happens, add them up, and rearrange. Row\u2019s average becomes the line above. Here K = a \u2212 d \u2212 c + b, L = b \u2212 d, M = b \u2212 c, and N = b. You need not remember it. Watch what it lets you *do*.' },
    pick('Row sets p to exactly M/K. What happens to the first part?', ['It becomes zero, so nothing Col does can change the result', 'Yes! (p \u2212 M/K) is 0, and 0 times anything is 0. Only the last part is left, and Col is not in it.'], [['It becomes as large as possible', 'Put p = M/K into the first bracket. What is a number minus itself?'], ['Col can still change it through q', 'q is multiplied by the first bracket, and that is 0.']], { node: () => formula('K(p \u2212 M/K)(q \u2212 L/K) + (KN \u2212 LM)/K'), skill: 'mix' }),
    pick('In the same way, Col can set q = L/K. If both do so, why is the pair steady?', ['Whichever one switches alone, the first part stays zero, so the result does not change', 'That is the whole proof. Neither gains by switching alone, and that is what steady means.'], [['Because both get what they want most', 'Row would love more and Col would love less. Steady only means that neither can get it *alone*.'], ['Because they have agreed to it', 'No agreement is needed. Each is simply unable to gain by switching.']], { node: () => formula('K(p \u2212 M/K)(q \u2212 L/K) + (KN \u2212 LM)/K'), skill: 'mix' }),
    pick('Try it on the roads: a = 3, d = 2, c = 1, and b = 3. So K = 3, L = 1, and M = 2. What is p?', ['2/3', 'Yes, M/K = 2/3, just as you found with the gap rule.'], [['1/3', 'That is L/K, which is *Col\u2019s* number, q.'], ['3/2', 'A chance can never be more than 1. It is M divided by K, not the other way around.']], { grid: g, skill: 'mix' }),
    { k: 'mix', skill: 'mix', grid: GRIDS.e8, ask: { row: 'The numbers are 4x, x, 2x, and 3x, with x left open. Set Row\u2019s odds. The sums use x = 1.', col: 'Now set Col\u2019s odds.' } },
    pick('Would a different x change those odds?', ['No. Making every number twice as big doubles both gaps, so the odds stay the same', 'Right. x changes how much is at stake, not how to play.'], [['Yes. Bigger stakes need bolder odds', 'Double all four numbers. Both averages double too, so they stay level.'], ['Yes. The odds would double', 'Then 3/4 would become 3/2, and no chance can be above 1.']], { grid: GRIDS.e8, skill: 'mix' }),
  ] });
  if (!r.won) return;
  mark('war'); learn('mix', 'proof'); solved('11.8'); refresh();
  await say('vey', 'One question before you go, for your own words. It troubles us both at night.'); await explain('11.9'); sfx('gate'); await say('hale', 'The inner gate is open. The Champion has never lost. Perhaps the Champion has only never been *bored*.');
}
async function champion() {
  if (has('champion')) return;
  if (!has('war')) return say('', 'The Champion turns a coin over and over, and does not look up.');
  await say('', '\u201cEveryone who comes here has a favorite move,\u201d says the Champion. \u201cThat is how I win.\u201d');
  const r = await fight({ foe: 'champion', name: 'The Champion', biome: 'arena', insight: 50, strict: true, intro: 'Steady boxes, empty boards, and loaded dice, with no guidance. Lose every heart and we begin again with fresh puzzles.', outro: 'The Champion laughs out loud, and hands you the coin.', phases: () => { const [one, two] = random().shuffle([makeSaddle, makeNoSaddle]).map(m => ({ k: 'minimax', skill: 'minimax', make: () => m(random()), ask: 'Is there a steady box? Prove it either way.' })); return [
    one, { k: 'mix', skill: 'mix', make: () => makeMix(random()) }, two,
    pick('What does the minimax theorem promise?', ['Every two-player win-lose game has a steady pair, if mixing is allowed', 'Yes. And if there are several, all are worth the same.'], [['Every game has a winner', 'It promises a *steady pair*, not a victory. The steady result may even be 0.'], ['Every win-lose game has a steady box without mixing', 'You have just seen a grid with none.'], ['Playing at random is always best', 'Only when no plain pair is steady, and then with carefully chosen odds.']], { skill: 'mix' }),
    pick('My odds are 1/3 each, and you *know* it. In a fair three-way duel, what is that knowledge worth?', ['Nothing. Every reply gives the same average', 'Yes. A steady mix can be shouted from the walls.'], [['Everything. You can plan around it', 'Plan what? Each of your replies has the same average.'], ['A third of the prize', 'Work out any reply against 1/3 each. They all give 0.']], { skill: 'mix' }),
    { k: 'mix', skill: 'mix', make: () => makeMix(random()) },
  ]; } });
  if (r.won) { mark('champion'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
export async function forge() {
  await say('ilse', ['You smell of sand. So you have met a game that really *is* win-lose.', 'The rulers below think that theirs is one too. Read this. Then tell me where they are right, and where they are not.']);
  await panel('From the AI 2040 report', b => { b.innerHTML = ['trap', 'warlike', 'inspectors', 'covert'].map(claimHtml).join(''); });
  const r = await fight({ foe: 'dice', name: 'The Inspector\u2019s Dice', biome: 'star', intro: 'Somewhere inside a deal that helps both sides, there is a small duel: the one who checks, against the one who hides.', outro: 'The dice stop on the edge of the light.', phases: [
    pick('A ruler treats the whole race as win-lose. When is that a mistake?', ['When there are endings that are worse for *both*, or better for both', 'Yes. In a win-lose game no such endings exist. The report claims that they do here. If it is right, win-lose thinking hides the very endings that matter most.'], [['Never. Rivals are rivals', 'Being rivals does not make every loss of theirs your gain.'], ['Always. Nothing between rivals is win-lose', 'Some parts can be, as you are about to see.']], { skill: 'kinds' }),
    { k: 'tell', title: 'The duel inside the deal', grid: GRIDS.inspect, text: 'Suppose there is a deal, and an inspector has time to check only **one** site a day. A cheat hides forbidden work at the great forge or the small one. Missing it at the great forge does more harm. *This is the game\u2019s own model, with invented numbers.*' },
    { k: 'minimax', skill: 'minimax', grid: { ...GRIDS.inspect, plain: true }, ask: 'Can the inspector simply always check the same site?', after: 'No steady box. If the inspector always checks the great forge, the cheat uses the small one, and the reverse.' },
    { k: 'mix', skill: 'mix', grid: GRIDS.inspect, only: 'row', ask: { row: 'Set the inspector\u2019s odds, so that the cheat gains nothing by choosing either site.' } },
    pick('Look at what you found. What is the lesson for checking a deal?', ['Check the more dangerous site more often, but never so regularly that the other is safe', 'Yes. 5 days in 8 at the great forge and 3 in 8 at the small one. Surprise does part of the work that numbers cannot.'], [['Only the dangerous site is worth checking', 'Then the small one becomes perfectly safe to cheat in.'], ['Check both equally, to be fair', 'Then the cheat would lean toward the great forge, where a miss hurts more.']], { grid: GRIDS.inspect, skill: 'mix' }),
    pick('What can the dice *not* do?', ['Decide what happens when a cheat is caught, or prove that two sites are all there are', 'Right. The dice say where to look. Penalties, hidden third sites, and the will to act are other questions. The report\u2019s authors have their own view on hidden projects, and you are free to doubt it.'], [['Keep the cheat guessing', 'That is exactly what they do well.'], ['Work when the cheat knows the odds', 'They still work. That is the beauty of a steady mix.']], { skill: 'mix' }),
  ] });
  if (!r.won) return;
  await charterLine('charter3', 'The third line of your Charter', 'You have seen that a race can be treated as win-lose when it is not, and that checking a deal is a duel which can be played well or badly.', 'What would have to be checked for a deal on AI to be worth signing, and who should do the checking?');
  learn('forge3'); await finish();
}
async function finish() {
  await say('ilse', 'Four last riddles for this road.'); const right = await quiz('after3'); mark('done3'); refresh(); sfx('win');
  await results('Region 3 complete: The Duel Arena', '3', right, ['You can find steady boxes, prove that there are none, be usefully unpredictable, set a mix, and explain the minimax theorem.', 'Next: take the **south road** out of Evenmere to the **Stag Forest**, where both sides can win.']);
  enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map === 'river') for (const y of [15, 16]) out.push({ id: 'w' + y, x: 0, y, solid: false, step: async () => { if (has('done2')) enter('arena', 11, 16, 'up'); else { await say('', 'A guard waves you back. \u201cThe Duel Arena is closed to anyone who has not finished with the Hall of Kinds.\u201d'); enter('river', 2, y, 'right'); } } });
  if (map === 'arena') {
    out.push(P('ottoline', 10, 15, ottoline, { dir: 'right', bang: !has('ottoline') }), P('sable', 4, 10, sable, { bang: has('ottoline') && !has('sable') }), { id: 'board', look: 'slab', mark: 4, lit: has('stones'), x: 7, y: 10, act: stones, bang: has('sable') && !has('stones') },
      P('fenn', 16, 10, fenn, { bang: has('stones') && !has('fenn') }), { id: 'dice', look: 'dice', x: 17, y: 10, act: fenn }, P('hale', 19, 10, war, { dir: 'right', bang: has('fenn') && !has('war') }), P('vey', 21, 10, war, { dir: 'left' }));
    for (const x of [11, 12]) {
      out.push({ id: 'o' + x, x, y: 17, solid: false, step: () => enter('river', 1, 15, 'right') }, { id: 'u' + x, x, y: 0, solid: false, step: () => enter('overlook', x - 4, 10, 'up') });
      if (!has('ottoline')) out.push({ id: 'a' + x, look: 'gate', x, y: 13, act: () => say('ottoline', 'Nobody goes in without a word from me.') });
      if (!has('war')) out.push({ id: 'b' + x, look: 'gate', x, y: 8, act: () => say('', 'The inner gate. The crowd beyond is waiting for someone who has learned *everything* these rooms can teach.') });
      if (!has('champion')) out.push({ id: 'c' + x, look: 'gate', x, y: 1, act: () => say('', 'The stairs are the Champion\u2019s to open.') });
    }
    if (!has('champion')) out.push({ id: 'champion', look: 'big', foe: 'champion', x: 11, y: 3, w: 2, act: champion, bang: has('war') });
    if (has('stones')) out.push(...doubtlings([[4, 15], [18, 15], [6, 5]]));
  }
  return out;
}
