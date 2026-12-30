// Region 2: The Hall of Kinds and the Sunken Caverns. Kinds of game, crossing out in turns, three players, and thinking backward.
import { say, ask, panel, el } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { GRIDS, CROWNS, POT } from './codex.js';
import { pairs, threeView, turnsView } from '../battle/gridview.js';
import { BUILD, CASES, sortCase, solvable, stuck, random, makeChain, makeThreeGame, dress } from './practice.js';
import { fight, give, learn, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';
import { symmetricGrid } from '../theory/generate.js';

const cases = () => ['c1', 'c2', 'c3', 'c4'].filter(has).length;
const slabs = () => ['s1', 's2', 's3', 's4'].filter(has).length;
export function goal(map) {
  if (!has('quill')) return map === 'hall' ? 'Speak to Quill, the archivist.' : 'Take the east road from the river to the Hall of Kinds.';
  if (cases() < 4) return `Study the four glass cases in the Hall. ${cases()} of 4 done.`;
  if (!has('hall')) return 'Return to Quill.';
  if (!has('chain')) return 'Climb down the stairs at the north of the Hall. Find Dorrin.';
  if (slabs() < 4) return `Solve the four carved slabs in the caverns. ${slabs()} of 4 done.`;
  if (!has('crowns')) return 'Help the three crowns, on the left side of the caverns.';
  if (!has('nock')) return 'Speak to Old Nock, on the right side of the caverns.';
  if (!has('pot')) return 'Speak to Wren and Ash, by the bridge.';
  if (!has('colossus')) return 'Cross the bridge. Face the Colossus.';
  if (!has('done2')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs behind the Colossus.';
  return null;
}

/* ---------- the Hall ---------- */
async function quill() {
  if (!has('quill')) {
    await say('quill', ['Ah. Ilse\u2019s apprentice. You have learned *one* kind of game, the dilemma, and now you see it everywhere. Everyone does, at first.', 'By a **game** I mean any situation where your result depends on what others choose. This is the Hall of Kinds, and every game ever studied sleeps here in glass. Before you solve a game, you must know what *kind* it is.', 'Four riddles first, as Ilse likes it. Guess freely.']);
    await quiz('before2'); mark('quill'); refresh();
    return say('quill', 'Now visit the four cases, two on each side of the red carpet. Tap the glass gently. They bite.');
  }
  if (cases() < 4) return say('quill', `${4 - cases()} still to go. Each case holds one way of telling games apart.`);
  if (!has('hall')) {
    await say('quill', 'All four! One question then, for your own words. It is the one that visitors always get wrong.'); await explain('11.5');
    mark('hall'); await give('lamp'); sfx('gate'); refresh();
    return say('quill', ['The stairs behind me lead down to the caverns. The old games are kept there, the ones that need more than one step.', 'Find Dorrin near the bottom. Mind the echo.']);
  }
  return say('quill', has('done2') ? 'So you looked at the greatest game of all and asked what *kind* it was. I shall have a glass case made.' : 'Down the stairs, to the north. Dorrin will show you how to cut in turns.');
}
async function scales() {
  const g = GRIDS.help, pd = GRIDS.cells;
  const zero = dress({ rows: ['Left', 'Right'], cols: ['Left', 'Right'], cells: [[[2, -2], [-1, 1]], [[-3, 3], [4, -4]]] }, { a: 'Row', b: 'Col' }), share = dress(symmetricGrid({ tempt: 3, hold: 5, race: 1, fooled: 2 }, ['Dig', 'Rest']), { a: 'Row', b: 'Col' });
  const r = await fight({ foe: 'scales', name: 'The Tug Twins', biome: 'hall', intro: 'Two faces share one rope. Whatever one gains, the other loses. Or so they claim.', outro: 'The twins drop the rope and look at each other for the first time.', phases: [
    { k: 'tell', title: 'Win-lose games', text: 'In a **win-lose** game, one side gains exactly what the other loses. The technical name is **zero-sum**, because the two results always add up to zero. A bet between two people is one.' },
    pick('Two people bet. One wins 4 coins. What is the other\u2019s result?', ['\u22124', 'Yes. 4 and \u22124 add up to zero.'], [['4', 'Then coins would have appeared from nowhere.'], ['0', 'The 4 coins came from somewhere: the other player\u2019s purse.']], { skill: 'kinds' }),
    { k: 'grids', skill: 'kinds', ask: 'Which of these grids is win-lose?', grids: [dress({ ...pd }, { a: 'Row', b: 'Col' }), zero, share], ok: 1, why: 'Add the two numbers in every box. In a win-lose grid the sum is always zero.', say: ['Add the numbers in the first box: \u221210 and \u221210 make \u221220, not zero. Here both can lose together.', 'Yes. In every box, one number is the other with its sign flipped.', 'Look at a box where both numbers are above zero. Both gain there, so nobody has lost.'] },
    pick('So can the prisoner\u2019s dilemma be won *against* the other prisoner?', ['That misses the point. Both can lose together, or both do well', 'Right. It is not win-lose. Treating it as a contest hides the ending that is better for both.'], [['Yes. If I do well, the other must do badly', 'Look at both silent: 2 years each. Both do well there.'], ['Yes. The totals are always the same', 'Both confess: 20 years in all. Both silent: 4 in all. The totals differ.']], { grid: pd, skill: 'kinds' }),
    { k: 'solve', skill: 'dominant', grid: g, ask: 'A new grid. Nobody can enforce a deal here. Where will two clear-headed players end up?', after: () => 'Both cooperate, 6 each, with no promise and no law. It simply suits each of them, whatever the other does.' },
    pick('They cooperated. Does that make it a *cooperative* game, in the technical sense?', ['No. The word asks whether deals can be *enforced*, and here they cannot', 'Exactly. It is a **noncooperative** game in which the players happen to cooperate.'], [['Yes. They cooperated, after all', 'The everyday word misleads here. The technical one is about enforceable deals.'], ['Yes, because both got their best result', 'A good result is not the test. Could a court have held them to a deal?']], { grid: g, skill: 'kinds' }),
  ] });
  if (r.won) { mark('c1'); learn('kinds'); refresh(); }
}
async function glass() {
  const r = await fight({ foe: 'glass', name: 'The Hourglass', biome: 'hall', intro: 'Sand runs up as well as down. \u201cWho moved first?\u201d it asks. \u201cAnd does it *matter*?\u201d', outro: 'The sand settles, perfectly level.', phases: [
    pick('Bram writes his price on Monday and hides it. Odette writes hers on Thursday, without seeing his. Are they taking turns?', ['No. Neither knows the other\u2019s choice, so it is as if they moved together', 'Right. The technical name for such moves is **simultaneous**. The clock does not matter. Only the *knowing* does.'], [['Yes. Monday comes before Thursday', 'What could Odette do differently on Thursday? She has learned nothing new.'], ['Yes, because both write', 'Writing is not the point. Does either one know what the other chose?']], { skill: 'kinds' }),
    pick('Rock, paper, scissors is played with hidden hands. What if you always saw my hand first?', ['You would win every time, and the game would be pointless', 'Yes. That game lives on not knowing.'], [['Nothing would change', 'If you see scissors coming, what would you show?'], ['It would become a dilemma', 'It would still be win-lose. You would simply always win.']], { skill: 'kinds' }),
    { k: 'tell', title: 'Taking turns', text: 'In a **sequential** game, players take turns and learn at least *something* about earlier moves. If everyone sees *every* earlier move, the game has **perfect information**.' },
    pick('Two cart-makers change their discounts in turn. Each remembers only the other\u2019s latest offer. Is this still taking turns?', ['Yes. Knowing *some* of what came before is enough', 'Yes. It is sequential. It just does not have perfect information.'], [['No. They must remember everything', 'Everything would make it perfect information. Turn-taking needs only some.'], ['No. They are rivals', 'Rivals can take turns. Chess players do.']], { skill: 'kinds' }),
    pick('Every game with perfect information is played in turns. Is the reverse true?', ['No. Turns can be taken while some moves stay hidden', 'Right. The cart-makers have just shown it.'], [['Yes. The two always go together', 'Think of the cart-makers. They take turns, yet forget the older offers.']], { skill: 'kinds' }),
    sortCase(CASES[0], 'kinds'),
  ] });
  if (r.won) { mark('c2'); learn('moves'); refresh(); }
}
async function moth() {
  const cells = dress({ ...GRIDS.cells }, { a: 'Row', b: 'Col' }), lop = dress({ rows: ['One', 'Two'], cols: ['One', 'Two'], cells: [[[0, 1], [0, 0]], [[0, 0], [0, 1]]] }, { a: 'Row', b: 'Col' });
  const r = await fight({ foe: 'moth', name: 'The Mirror Moth', biome: 'hall', intro: 'Its left wing copies its right wing. Almost.', outro: 'The moth folds its wings. They match.', phases: [
    { k: 'tell', title: 'The swapped-seats test', grid: cells, text: 'A game is **symmetric** if it makes no difference who sits where. Test it: if Row confesses while Col stays silent, Row gets \u22121. If Col confesses while Row stays silent, Col gets \u22121 too. The same holds in every box.' },
    { k: 'grids', skill: 'kinds', ask: 'One of these is *not* symmetric. Which?', grids: [cells, lop, dress(symmetricGrid({ tempt: 4, hold: 6, race: 2, fooled: 1 }, ['Row boat', 'Rest']), { a: 'Row', b: 'Col' })], ok: 1, why: 'Swap the seats. Would Row then get what Col gets now?', say: ['This one passes. Swap the prisoners and nothing changes.', 'Yes. Col can win 1 here and Row never can. Col has the better seat.', 'Swap the seats and each still gets the same. This one passes.'] },
    pick('The Weavers\u2019 Guild has a thousand members and the Dyers\u2019 Guild has two hundred. Each guild votes, then acts as one. How many players?', ['Two', 'Yes. What counts is how many *choosers* there are, not how many people.'], [['Twelve hundred', 'They do not each choose separately. Each guild makes one choice.'], ['A thousand and one', 'Count the choosers: one guild, and another guild.']], { skill: 'kinds' }),
    pick('Why are games with many players harder to study?', ['They do not fit in a flat grid, and there are far more endings to compare', 'Right. Three players already need a stack of grids. You will meet one below.'], [['Many players are always less clever', 'The number of players says nothing about how clever they are.'], ['Many players can never cooperate', 'They sometimes do. It is only harder to work out.']], { skill: 'kinds' }),
    sortCase(CASES[2], 'kinds'),
  ] });
  if (r.won) { mark('c3'); learn('symmetry'); refresh(); }
}
async function wheel() {
  await say('', 'The bronze wheel turns by itself. A brass voice says: \u201cYou know the dilemma. You know that you should always refuse. *Play me, then. Again, and again, and again.*\u201d');
  const again = { k: 'duel', mode: 'tit', again: true, foe: 'The Wheel', hidden: true, rounds: 8, moves: ['Cooperate', 'Refuse'], ask: 'Both cooperate: 3 each. Both refuse: 2 each. One refuses alone: 4 for them, 1 for the other. The Wheel does not say when it will stop.', lead: 'Earn as much as you can. Watch how the Wheel answers you.',
    done: ({ me }) => (me >= 23 ? { ok: true, say: `You earned ${me} in 8 rounds. Refusing every time would have earned 18. The Wheel simply copied your last move, so your kindness came back to you, and so would your refusals.` } : { ok: false, say: `You earned ${me} in 8 rounds. It is possible to earn 24. Look at what the Wheel does right after *you* refuse.` }) };
  const r = await fight({ foe: 'wheel', name: 'The Turning Wheel', biome: 'hall', intro: 'This foe does not strike. It *remembers*.', outro: 'The Wheel slows, content.', phases: [
    again,
    pick('What was the Wheel\u2019s plan?', ['Begin by cooperating, then copy whatever you did last', 'Yes. The plan is called **tit for tat**.'], [['Always cooperate', 'It answered a refusal with a refusal. It is kind, not blind.'], ['Choose by chance', 'It was perfectly regular. Compare each of its moves with your move just before.'], ['Always refuse', 'It opened by cooperating.']], { skill: 'kinds' }),
    pick('In a one-time dilemma you should refuse. Why did cooperating pay here?', ['Because the game goes on, so today\u2019s choice changes what the other side does tomorrow', 'Right. A game played again and again is called **iterated**. The Port of Bargains, farther on, is all about it.'], [['Because the Wheel is friendly', 'It is not friendly. It copies. Refuse, and see.'], ['Because the numbers were different', 'They were a dilemma\u2019s numbers: 4, 3, 2, and 1.']], { grid: GRIDS.pledge, skill: 'kinds' }),
    { k: 'tell', title: 'Plain choices and mixed ones', text: 'One more distinction. A **pure** strategy is one definite choice. A **mixed** strategy lets chance decide, with odds you set yourself. Some games never end, at least in theory. Others, like chess, must stop, since a position that comes back three times is a draw.' },
    pick('A general fears that a spy reads her plans. She can attack by either of two passes. What should she do?', ['Toss a coin at the last moment', 'Yes. Nobody can leak what nobody knows. That is a mixed strategy, and in the Duel Arena it becomes a weapon.'], [['Pick the better pass and keep quiet', 'She fears that quiet will not be enough. The spy reads her plans.'], ['Attack by the pass she used last time', 'A habit is the easiest plan of all to leak.']], { skill: 'kinds' }),
    sortCase(CASES[5], 'kinds'),
  ] });
  if (r.won) { mark('c4'); learn('repeat'); refresh(); }
}

/* ---------- the Caverns ---------- */
async function dorrin() {
  if (has('chain')) return say('dorrin', slabs() < 4 ? 'Four slabs, two on each side of the lower hall. Cut in turns, and look again after every cut.' : 'You cut cleanly. The old games farther up need more than a chisel.');
  await say('dorrin', ['Hush. Hear that? Say a thing down here and it comes back. Say \u201cI know\u201d, and the dark says \u201cI know that you know\u201d.', 'That is the trick of these caves. One cut is never enough. You cut, then you look *again*, because now something else has come loose.']);
  const r = await fight({ foe: 'bat', name: 'The Echo Bat', biome: 'cave', intro: '\u201cI know that you know that I know\u2026\u201d', outro: 'For once, the echo has nothing to add.', phases: [
    pick('We say a player is **rational**. Does that mean selfish?', ['No. It means acting well for whatever they care about, even if that is someone else', 'Right. A parent, a healer, and a thief can all be rational.'], [['Yes. Rational players care only for themselves', 'Someone who loves others and acts well for them is rational too.'], ['It means they never make mistakes', 'It means that they choose well for what they care about, given what they know.']], { skill: 'chain' }),
    { k: 'solve', skill: 'chain', chain: true, grid: GRIDS.t9, ask: 'Nine boxes. Cross out one beaten option at a time, and look again after each cut.', lead: 'Begin with Row. Compare R1 with R2, column by column.', after: () => '(R2, C3), worth 6 and 7. No single glance would have shown you that.' },
    pick('Your first cut was R1. What did you have to assume?', ['Only that Row thinks clearly', 'Yes. R1 is worse than R2 whatever Col does.'], [['That both think clearly', 'Row\u2019s cut does not depend on Col at all.'], ['That Row can read Col\u2019s mind', 'Row needs no opinion about Col. R2 beats R1 in every column.']], { grid: GRIDS.t9, skill: 'chain' }),
    pick('Then you cut C1 and C2. What *more* did that need?', ['Col thinks clearly, and knows that Row does', 'Yes. Those cuts work only once R1 is gone, so Col must be sure that Row will not play it.'], [['Nothing more', 'With R1 still there, C1 gives Col 1 and C3 gives 0. Col must know that R1 is out.'], ['That Col has seen Row\u2019s move', 'Col has not seen it. Col has *worked it out*.']], { skill: 'chain', grid: GRIDS.t9 }),
    { k: 'tell', title: 'The ladder of knowing', grid: GRIDS.t9, view: { rowsOff: [0], colsOff: [0, 1] }, text: 'The last cut, R3, needs Row to know that Col knows that Row thinks clearly. Each step climbs one rung. If the ladder has no end, it is called **common knowledge of rationality**. Real people may climb only a rung or two.' },
    { k: 'solve', skill: 'chain', chain: true, make: () => makeChain(random()), ask: 'A fresh one. Cut until one box is left.' },
    { k: 'solve', skill: 'chain', open: true, grid: GRIDS.t10, ask: 'Now this one. Can it be solved by crossing out? If so, where does it end? If not, say so.', stuckSay: 'Right. No option is *always* worse here, so crossing out cannot even begin. Some games need a different tool. (If ties were allowed to count, R1 could go, because R3 is never worse and sometimes better. So always say whether ties count.)' },
  ] });
  if (r.won) { mark('chain'); learn('chain', 'stuck'); refresh(); await say('dorrin', 'Not every rock splits, then. Good. The people who trouble me are the ones who hit harder. There are four carved slabs in this hall. Try them.'); }
}
/** The four slabs all look alike, so that nothing but the grid itself hints at the answer. */
const SLABS = {
  A: ['s1', { grid: GRIDS.e2a }], B: ['s2', { grid: GRIDS.e2b }],
  C: ['s3', { grid: GRIDS.e2c, stuckSay: 'Right. This one cannot be solved by crossing out. Even though ties count, only C3 and then R3 can go, and four boxes are left standing.' }],
  D: ['s4', { grid: GRIDS.e2d, after: () => '(R2, C3). One cut needed a tie: when Col plays C3, R2 and R4 give Row the same.' }],
};
const slab = id => async () => {
  const [flag, p] = SLABS[id], n = 'ABCD'.indexOf(id) + 1;
  if (!has('chain')) return say('', 'Carved numbers, worn smooth. Dorrin, back near the entrance, may know how to read them.');
  if (has(flag)) return say('', `Slab ${n} glows softly. It is solved.`);
  const r = await fight({ foe: 'golem', name: `Slab ${n}`, biome: 'cave', intro: 'The slab stands up. Some of these four can be solved by crossing out, and some may not be. On these slabs, a tie counts: you may cross out an option that is never better and sometimes worse.', outro: 'The slab sits down again, glowing.', phases: [{ k: 'solve', skill: 'chain', open: true, ties: true, ask: 'Can this be solved by crossing out? If so, where does it end? If not, say so.', ...p }] });
  if (r.won) { mark(flag); if (slabs() === 4) solved('11.2'); refresh(); }
};
async function crowns() {
  if (!has('chain')) return say('crownA', 'We are *not* taking visitors. Go and trouble Dorrin.');
  if (has('crowns')) return say('crownB', 'We agreed, in the end. We agree that it is terrible.');
  await say('crownA', 'I choose **A** or **B**. And I will not be told!'); await say('crownB', 'I choose **F** or **G**, whatever that one does!'); await say('crownC', 'And I choose **X** or **Y**. Nobody ever asks *me*.');
  const game = CROWNS, see = view => () => threeView(game, view), end = '101';
  const r = await fight({ foe: 'hydra', name: 'The Three-Crowned Hydra', biome: 'cave', intro: 'Three heads, one body, and no agreement.', outro: 'Three heads sigh as one.', phases: [
    { k: 'tell', title: 'Three players need two tables', node: see(), text: '**Red** picks the row: A or B. **Blue** picks the column: F or G. **Green** picks which *table* you are in: X or Y. Every box holds three numbers, always in the order Red, Blue, Green, and each player\u2019s numbers keep that player\u2019s color.' },
    pick('Red plays A, Blue plays G, and Green plays X. What does **Blue** get?', ['3', 'Yes. Table X, row A, column G holds 9, 3, 3. The second number is Blue\u2019s.'], [['9', 'That is Red\u2019s number, the first one. Blue\u2019s is the second, in blue.'], ['1', 'That is in table Y. Green played X, so stay in the first table.']], { node: see(), skill: 'three', hints: ['Find the table first (X). Then find the row (A), and then the column (G).'] }),
    { k: 'tell', title: 'Testing one player at a time', node: see({ hot: { player: 2, at: ['000', '001'] } }), text: 'To test an option, hold the other two players still and move only one. Here Red stays at A and Blue stays at F, so only Green moves, from table X to table Y. Compare Green\u2019s two lit numbers: **4** in X and **7** in Y. In this case, Y is better for Green.' },
    pick('Is X worse for Green *every* time? The other three cases are A with G, B with F, and B with G. Compare the green numbers in the same place in the two tables.', ['Yes. Y is higher in all four cases', 'Right: 7 over 4, 6 over 3, 1 over 0, and 7 over 6. So X is beaten, whatever Red and Blue do.'], [['No. X is higher in at least one case', 'Compare only the third numbers. A with G: 3 and 6. B with F: 0 and 1. B with G: 6 and 7.'], ['It cannot be compared across two tables', 'It can. The two tables differ only in what Green does, and that is exactly what we are testing.']], { node: see({ hot: { player: 2, at: ['010', '011', '100', '101', '110', '111'] } }), skill: 'three' }),
    { k: 'three', skill: 'three', game, ask: 'Now cross out beaten options until one ending is left. You already know the first cut.', after: 'Each crown reasoned well.' },
    pick('Add up the three numbers at that ending: 3, 2, and 1 make 6. Now add up a few other boxes. What do you find?', ['Every other ending adds up to more', 'Yes. Good reasoning by each led to the poorest total. It is the dilemma\u2019s lesson again, with three.'], [['It is the richest ending', 'Red A, Blue G, Green X gives 9, 3, and 3. That makes 15.'], ['All the endings add up to the same', 'Try Red B, Blue G, Green Y: 2, 0, and 7 make 9.']], { node: see({ mark: end }), skill: 'three' }),
    pick('A careful thinker objects to that adding-up. What could be wrong with it?', ['It assumes that one crown\u2019s 3 is worth the same as another\u2019s 3', 'Right. Comparing different people\u2019s results is disputed. You will meet that argument again in the Council City.'], [['The sum was wrong', 'It was correct. The question is what the total *means*.'], ['Nothing at all', 'Is a gold coin worth as much to a king as to a beggar?']], { node: see({ mark: end }), skill: 'three' }),
    { k: 'three', skill: 'three', make: makeThreeGame, ask: 'The heads shuffle their crowns. Solve this one.' },
  ] });
  if (r.won) { mark('crowns'); learn('three'); refresh(); }
}
async function nock() {
  if (!has('chain')) return say('nock', 'Left foot, right foot, *third* foot. Oh! A visitor. Dorrin first, me later. Or never. Or both.');
  if (has('nock')) return say('nock', 'Seven days I am wise and three days I am not. Today? Guess!');
  await say('nock', ['I play Col! Seven days in ten I think clearly. The other three I try to do as *badly* as I possibly can. It is restful.', 'You play Row. You will not know which Nock you have got. What will you play?']);
  const both = () => pairs([['Clear-headed Nock (7 days in 10): ends at R2, C3', GRIDS.sane, { mark: [1, 2] }], ['The other Nock (3 days in 10): ends at R2, C2', GRIDS.mad, { mark: [1, 1] }]]);
  const why = 'With a clear-headed Nock, use the numbers as they are. With the other Nock, turn every one of his numbers upside down, because he wants the lowest.';
  const r = await fight({ foe: 'twin', name: 'The Two Nocks', biome: 'cave', intro: 'Two reflections of Old Nock blink at you from the crystal.', outro: 'Both Nocks bow. One falls over on purpose.', phases: [
    pick('How can you study an opponent who wants the *lowest* result for himself?', ['Draw a second grid with all his numbers turned upside down', 'Yes. In row R2 his numbers are 5, 1, and 6. Wanting the lowest of those is the same as wanting the highest of \u22125, \u22121, and \u22126.'], [['You cannot. He is mad', 'He is odd, but perfectly regular. He always wants his lowest number.'], ['Ignore him and hope', 'Three days in ten is too often for hope.']], { why, grid: GRIDS.sane, skill: 'chain' }),
    { k: 'solve', skill: 'chain', chain: true, grid: GRIDS.sane, ask: 'First, the clear-headed Nock. Solve it.', after: () => '(R2, C3). Against the clear-headed Nock, play R2.' },
    { k: 'solve', skill: 'chain', chain: true, grid: GRIDS.mad, ask: 'Now the other Nock, with his numbers turned upside down.', after: () => '(R2, C2). He ends up somewhere else, but look at *your* row.' },
    pick('So what should Row play, given chances of 70 and 30 in 100?', ['R2. It is right against both Nocks, so the chances do not matter', 'Yes. When the same row wins in every case, you need no odds at all.'], [['R2 seven days, R3 three days', 'You do not know which day it is, and R2 is right on every one of them.'], ['It cannot be worked out', 'You have just worked out both cases. Which row did each give?']], { node: both, skill: 'chain' }),
    pick('And if the two grids had pointed to *different* rows?', ['Then weigh each row\u2019s results by the chances, and take the best average', `Right${has('mirror') ? ', as you did with the Mirror Twin' : ''}. That is when 70 and 30 would matter.`], [['Then always trust the likelier Nock', 'Not always. A rare disaster can outweigh a common small gain.'], ['Then refuse to play', 'Sometimes you must choose anyway. Averages help.']], { node: both, skill: 'mirror' }),
  ] });
  if (r.won) { mark('nock'); solved('11.10'); refresh(); }
}
async function pot() {
  if (!has('chain')) return say('sorrel', 'We are playing a family game. Do not lean on the bridge.');
  if (has('pot')) return say('wren', 'I took the two coins. Ash is still sulking. We could have had *four each*!');
  await say('sorrel', ['I put two coins in the pot. Wren may take them and end the game, or leave them. If Wren leaves them, I add more, and Ash may take most of the pot or leave it.', 'And so on, four moves in all, with a little more each time. Nobody may speak.']);
  const c = await ask('wren', 'You be me! There are two coins in the pot. What do I do?', ['Take the coins', 'Leave them, and let the pot grow']);
  await say('ash', c ? 'Ha! I take **three**, and Wren gets only one. What? It is the *game*.' : 'What? You could have let it grow!');
  const game = POT, all = () => turnsView(POT);
  const r = await fight({ foe: 'worm', name: 'The Hundred-Legged Pot', biome: 'cave', intro: 'The pot sprouts legs, one for every move not yet made.', outro: 'It curls up, tail first.', phases: [
    { k: 'tell', title: 'Start at the tail', node: all, text: 'When players take turns and know when the end will come, start from the *last* move. The last player has nobody left to worry about, so their choice is easy. Then step back to the move before it.' },
    { k: 'turns', skill: 'turns', game, ask: 'Work backward from move 4. At each move, what would that player do?', after: 'Wren takes two coins at once. Yet both could have had 4.' },
    pick('Each step was sound, and yet the result is odd. Where does the oddness come from?', ['From the rules of the game, not from bad reasoning', 'That is the usual answer. Under these rules, only someone who does *not* reason this way can end up with more than 2.'], [['From a hidden mistake in the reasoning', 'Check each step. At every move, taking gives that player more than leaving would.'], ['From players who are too greedy', 'Someone who wanted the *fewest* coins could be trapped in the same way by other rules.']], { node: all, skill: 'turns' }),
    pick('A stranger offers you a fortune, but only if you choose *foolishly*. What does that show?', ['Some rules can make any theory of good choosing look silly', 'Right. The prize is for being foolish, so the trouble lies in the offer.'], [['That being foolish is wise', 'It pays only because of one strange offer. It is no guide to anything else.'], ['That theories of choosing are worthless', 'It shows that you can invent a rule to embarrass *any* theory.']], { skill: 'turns' }),
    { k: 'turns', skill: 'turns', make: () => BUILD.turns(random())[0].make(), ask: 'A different pot, with different numbers. Work backward.' },
  ] });
  if (r.won) { mark('pot'); learn('turns'); refresh(); }
}
const ready = () => slabs() === 4 && has('crowns') && has('nock') && has('pot');
async function bridge() { await say('', ready() ? 'The chain falls away.' : 'A chain bars the bridge. Four links are missing: the slabs, the crowns, Old Nock, and the pot.'); }
async function colossus() {
  if (has('colossus')) return;
  await say('', 'The far wall opens three eyes. \u201cOne cut is luck. Two is habit. Show me the **whole chain**.\u201d');
  const r = await fight({ foe: 'colossus', name: 'The Colossus', biome: 'cave', insight: 50, strict: true, intro: 'Every tool from the Hall and the Caverns, with no guidance. Lose every heart and we begin again with fresh puzzles.', outro: 'The Colossus bows, and the stair behind it catches the starlight.', phases: () => { const [one, two] = random().shuffle([solvable(), stuck()]); return [
    one, sortCase(CASES[Math.floor(Math.random() * 3) + 1], 'kinds'), two,
    { k: 'three', skill: 'three', make: makeThreeGame, ask: 'Three rulers, one ending. Find it.' },
    BUILD.turns(random())[0],
    pick('What does **common knowledge of rationality** mean?', ['All think clearly, all know it, all know that all know it, and so on', 'Yes, the whole endless ladder.'], [['Everyone has read the same books', 'It is about what the players know of *each other*.'], ['Everyone thinks clearly', 'That is only the first rung. Do they know it of each other?'], ['Everyone is selfish and knows it', 'Rational does not mean selfish.']], { skill: 'chain' }),
  ]; } });
  if (r.won) { mark('colossus'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
export async function forge() {
  await say('ilse', ['You came by the lower road. Good. Then you can answer what the rulers cannot: what *kind* of game are they in?', 'Listen to the report again. As before, it is one group\u2019s view, and each line says how firmly it is meant.']);
  await panel('From the AI 2040 report', b => { b.innerHTML = ['bothlose', 'secrecy', 'noplanner', 'trap'].map(claimHtml).join(''); });
  const r = await fight({ foe: 'glass', name: 'The Question of Kinds', biome: 'star', intro: 'The Star-Forge has no glass case. You will have to make one. Answer *as the report describes the race*.', outro: 'The shape of the thing is clearer now. So are its loose bolts.', phases: [
    { k: 'sort', skill: 'kinds', ask: 'The race to build AI, as this report describes it', items: [
      { q: 'How many players?', opts: ['Two', 'More than two'], ok: 1, why: 'Several companies and many countries, though the report often treats the US and China as the main pair.' },
      { q: 'Is it win-lose?', opts: ['Yes', 'No'], ok: 1, why: 'The report fears endings where nearly everyone loses together. That cannot happen in a win-lose game.' },
      { q: 'Is there someone above all the players who can enforce a deal?', opts: ['Yes', 'No'], ok: 1, why: 'The report says no such authority exists, even under its own favored plan.' },
      { q: 'Can each player see everything the others are doing?', opts: ['Yes', 'No'], ok: 1, why: 'The report expects more secrecy as the race tightens. So this is not perfect information.' }] },
    pick('In a dilemma played *again and again*, answering in kind can pay. Does that hope apply here?', ['Partly. There are many rounds, but one round could be the last', 'That is an honest answer. If someone\u2019s lead grows large enough, there may be no next round in which to answer. You will study this properly in the Port of Bargains.'], [['Fully. There will always be another round', 'The report fears a point after which some players can no longer answer back.'], ['Not at all. It is a single move', 'Companies and countries choose again every month. There are many rounds before any last one.']], { skill: 'kinds' }),
    pick('A ruler says: \u201cIt is us or them. One wins and one loses.\u201d What should a Strategist say?', ['Check that. If both can lose together, thinking win-lose hides the endings that are better for both', 'Yes. The report calls such thinking a trap that can make itself come true. Whether it *is* one here is a question about the facts, so ask for them.'], [['Agree. Rivals are always in a win-lose game', 'Rowan and Colm were rivals of a sort. Could both do better at once?'], ['Disagree. Rivals can always be trusted', 'That goes too far the other way. You have seen promises fail.']], { skill: 'kinds' }),
    pick('One group says that AI companies run four races: for our attention, for our attachment, for our work, and for power. Suppose that in each one, a company that holds back alone loses ground to those that do not, and that most people end up worse off. What kind of shape is that?', ['A trap like the prisoner\u2019s dilemma, with many players', 'Yes, *if* the group is right about what each company gains. Notice that nobody has to be wicked. The group itself says that many people in these companies want to help.'], [['A win-lose game between two companies', 'There are many players, and the people who are worse off are not even at the table.'], ['Clear choices, with nothing wasted', 'Look again: most people end up worse off. Something is being wasted.']], { node: () => el('div', '', ['p_four', 'p_trapped'].map(claimHtml).join('')), skill: 'kinds' }),
    pick('Which of these would change *what kind of game it is*?', ['Letting rivals see each other\u2019s work, or making deals enforceable', 'Right. The first turns hidden moves into visible ones. The second turns a noncooperative game into a cooperative one. Whether either is wise, or possible, is still to be argued.'], [['Asking every ruler to be wiser', 'Clear thinking changes no rules. Remember the three crowns.'], ['Racing faster', 'That is a move *within* the game.']], { skill: 'kinds' }),
  ] });
  if (!r.won) return;
  await charterLine('charter2', 'The second line of your Charter', 'You found several features of the AI race that are not fixed: who can see what, what can be enforced, how many players there are, whether there is a next round.', 'If you could change one feature of this game, which would it be, and what might go wrong with changing it?');
  learn('forge2'); await finish();
}
async function finish() {
  await say('ilse', 'Four riddles, as before. Then rest.'); const right = await quiz('after2'); mark('done2'); refresh(); sfx('win');
  await results('Region 2 complete: Hall and Caverns', '2', right, ['You can name the kind of a game, cross out options in turns, see when that tool fails, handle three players, and think backward.', 'Next: take the **west road** from the river to the **Duel Arena**.']);
  enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map === 'river') for (const y of [15, 16]) out.push({ id: 'e' + y, x: 29, y, solid: false, step: async () => { if (has('done')) enter('hall', 10, 16, 'up'); else { await say('', 'The east road is jammed with carts as far as you can see. Finish your work at the keep first.'); enter('river', 27, y, 'left'); } } });
  if (map === 'hall') {
    out.push(P('quill', 8, 14, quill, { bang: !has('quill') || (cases() === 4 && !has('hall')) }));
    for (const [id, icon, x, y, f] of [['c1', 'scales', 4, 3, scales], ['c2', 'glass', 17, 3, glass], ['c3', 'moth', 4, 9, moth], ['c4', 'wheel', 17, 9, wheel]]) out.push({ id, look: 'case', icon, x, y, bang: has('quill') && !has(id), act: () => (!has('quill') ? say('', 'Something stirs behind the glass. Perhaps you should ask the archivist first.') : has(id) ? say('', 'It is asleep. A brass plate says: *understood*.') : f()) });
    for (const x of [10, 11]) { out.push({ id: 'b' + x, x, y: 17, solid: false, step: () => enter('river', 28, 15, 'left') }, { id: 't' + x, x, y: 0, solid: false, step: () => enter('cavern', x + 1, 20, 'up') }); if (!has('hall')) out.push({ id: 'g' + x, look: 'gate', x, y: 1, act: () => say('', 'Beyond the bars, stairs lead down into the dark. Quill keeps the key.') }); }
  }
  if (map === 'cavern') {
    out.push(P('dorrin', 10, 18, dorrin, { dir: 'right', bang: !has('chain') }), ...[['A', 4, 14], ['B', 7, 14], ['C', 16, 14], ['D', 19, 14]].map(([m, x, y]) => ({ id: 'sl' + m, look: 'slab', mark: 'ABCD'.indexOf(m) + 1, lit: has(SLABS[m][0]), x, y, act: slab(m), bang: has('chain') && !has(SLABS[m][0]) })),
      P('crownA', 4, 10, crowns, { bang: has('chain') && !has('crowns') }), P('crownB', 6, 10, crowns), P('crownC', 5, 9, crowns), P('nock', 18, 9, nock, { bang: has('chain') && !has('nock') }),
      P('wren', 10, 10, pot, { dir: 'right' }), P('ash', 13, 10, pot, { dir: 'left' }), P('sorrel', 15, 9, pot, { bang: has('chain') && !has('pot') }), { id: 'pot', look: 'pot', x: 9, y: 10, act: pot });
    for (const x of [11, 12]) {
      out.push({ id: 'dn' + x, x, y: 21, solid: false, step: () => enter('hall', x - 1, 2, 'down') }, { id: 'up' + x, x, y: 0, solid: false, step: () => enter('overlook', x - 4, 10, 'up') });
      if (!ready()) out.push({ id: 'ch' + x, look: 'gate', x, y: 8, act: bridge }); if (!has('colossus')) out.push({ id: 'w' + x, look: 'gate', x, y: 1, act: () => say('', 'The Colossus holds this stair.') });
    }
    if (!has('colossus')) out.push({ id: 'colossus', look: 'big', foe: 'colossus', x: 11, y: 3, w: 2, act: colossus, bang: ready() });
    if (has('chain')) out.push(...doubtlings([[6, 16], [18, 15], [16, 11]]));
  }
  return out;
}
