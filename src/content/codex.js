// The player's notebook. Every page is written afresh; `ref` says where the idea lives in the textbook.
import { grid, zeroSumGrid } from '../theory/solver.js';
const G = (t, who, rows, cols = rows, unit) => ({ ...grid(t, rows, cols), who, unit });
const P = t => ({ ...grid(t), plain: true }), Z = (t, extra) => ({ ...zeroSumGrid(t), plain: true, single: true, ...extra });
export const GRIDS = {
  market: G('100,100 0,120/120,0 10,10', ['You', 'Odette'], ['High price', 'Low price'], undefined, 'Numbers are gold.'),
  road: G('2,2 4,1/1,4 3,3', ['You', 'Others'], ['Own cart', 'Shared wagon'], undefined, 'Numbers are ranks: 4 is best.'),
  river: G('2,2 4,1/1,4 3,3', ['You', 'Others'], ['Dump waste', 'Clean up'], undefined, 'Numbers are ranks: 4 is best.'),
  fined: G('0,0 2,1/1,2 3,3', ['You', 'Others'], ['Dump waste', 'Clean up'], undefined, 'Same values, minus 2 for anyone who dumps.'),
  cells: G('-10,-10 -1,-20/-20,-1 -2,-2', ['Rowan', 'Colm'], ['Confess', 'Stay silent'], undefined, 'Years lost, so a number nearer zero is better.'),
  bound: G('-25,-25 -16,-20/-20,-16 -2,-2', ['Rowan', 'Colm'], ['Confess', 'Stay silent'], undefined, 'Same years, plus 15 for breaking the sealed pact.'),
  help: G('5,5 2,1/1,2 1,1', ['You', 'Your partner'], ['Cooperate', 'Do not']),
  t9: P('1,3 2,2 1,0/3,2 3,3 2,7/1,1 8,2 1,4'), t10: P('1,3 2,4 1,0/3,3 3,3 0,1/4,2 2,0 1,3'),
  e2a: P('1,9 2,9 0,9/3,1 5,2 2,1'), e2b: P('1,3 8,2 1,4/3,2 3,1 2,7/1,5 9,2 1,4'), e2c: P('1,3 2,4 1,0/3,3 5,2 0,1/2,5 2,0 1,8'), e2d: P('1,1 1,1 1,4 2,2/3,0 5,2 2,3 3,3/1,1 2,2 1,4 8,2/0,6 2,4 1,7 2,8'),
  sane: P('0,2 1,1 0,0/2,1 2,2 1,6/0,0 7,1 0,3'), mad: P('0,-2 1,-1 0,0/2,-1 2,-2 1,-6/0,0 7,-1 0,-3'),
  t11: Z('3 -3 7/4 5 6/2 7 -1'), t12a: Z('9 8 7/7 -5 6/4 1 -2'), t12b: Z('4 1 2/5 1 9/2 -3 -2'), e4: Z('400 300 350 200/250 700 400 600/500 2000 650 800/0 1200 0 250'),
  e6a: Z('2 -3/5 7/1 7'), e6b: Z('4 -3 -7/5 3 7/3 2 -1'), e6c: Z('0 -1 1/1 0 -1/-1 1 0'), e6d: Z('1 4 -1 1/-2 3 -2 0/3 6 -4 8/-4 1 -3 7'),
  hands: Z('0 -100 100/100 0 -100/-100 100 0', { who: ['You', 'the Reader'], rows: ['Thrust', 'Parry', 'Feint'], cols: ['Thrust', 'Parry', 'Feint'] }), e7: Z('-20 20 0/20 0 -20/0 -20 20'),
  roads: Z('3 2/1 3', { rows: ['Hill road', 'River road'], cols: ['Guard hill', 'Guard river'] }), e8: Z('3 2/1 3', { show: [['3x', '2x'], ['x', '3x']], unit: 'x is any number above zero.' }),
  inspect: Z('1 -2/-4 1', { who: ['The inspector', 'the cheat'], rows: ['Check great forge', 'Check small forge'], cols: ['Hide in great', 'Hide in small'], unit: 'Invented numbers.' }),
  n1a: P('3,5 0,4/1,0 20,30'), n1b: P('0,8 2,2/8,0 3,3'), n2: P('0,2 2,2 2,3/4,4 3,3 1,2/3,2 1,3 0,2'), n3: P('1,1 4,2/2,4 1,1'), n9a: P('-3,-3 3,0/0,3 1,1'), n9b: P('0,3 4,2/6,2 3,3'),
  stag: G('25,25 0,5/5,0 5,5', ['You', 'Ivo'], ['Hunt stag', 'Hunt hare'], undefined, 'Numbers are kilos of meat.'),
  fest: G('2,1 0,0/0,0 1,2', ['Lyra', 'Tam'], ['Music', 'Match']),
  carts: G('-100,-100 1,-1/-1,1 0,0', ['Dax', 'Roe'], ['Straight', 'Swerve']),
  split: G('0,0 80,20/20,80 0,0', ['Pell', 'Quoll'], ['Ask 80', 'Ask 20'], undefined, 'Numbers are coins.'),
  pledge: G('3,3 1,4/4,1 2,2', ['One', 'The other'], ['Cooperate', 'Refuse']),
  marshes: G('-4,-4 3,0/0,3 2,2', ['One', 'Other'], ['Hawk', 'Dove'], undefined, 'Numbers are chances of raising young, scaled.'),
  careless: G('2,2 5,0/0,5 3,3', ['One', 'Other'], ['Careless', 'Careful'], undefined, 'Invented numbers.'), careful: G('-1,-1 2,0/0,2 3,3', ['One', 'Other'], ['Careless', 'Careful'], undefined, 'Invented numbers: 3 less for the careless.'),
  plates: G('2,2 4,1/1,4 3,3', ['Left thief', 'Right thief'], ['Grab', 'Share']),
};
export const CODEX = {
  grid: { title: 'The payoff grid', ref: 'Chapter 11, opening', grid: 'market', body: [
    '**Game theory** studies choices where your result depends partly on what others choose.',
    'A **payoff grid** lists every possible ending. Each row is one of your choices. Each column is one of theirs. The first number in a box is what *you* get. The second is what *they* get.',
    'You pick only the row. They pick only the column. Nobody picks the box alone.'] },
  reply: { title: 'Best reply', ref: 'Chapter 11, opening', grid: 'market', body: [
    'Hold the other side\u2019s choice still. Now compare your own numbers in that one column. The higher one is your **best reply**.',
    'Then do the same for their next choice. For the other player, hold a row still and compare the second numbers.',
    '**Real life:** before a pay talk, a chess move or a price change, ask \u201cif they do this, what is my best answer?\u201d for each thing they might do.'] },
  dominance: { title: 'Crossing out beaten options', ref: 'Sections 11.1 and 11.3', grid: 'road', body: [
    'If one option is better *whatever the other side does*, it **dominates** the other. The beaten option can be crossed out.',
    'You do not need to guess what others will do. That is what makes this tool so strong.',
    'Only the order of the results matters here. 4, 3, 2, 1 works as well as gold or years.'] },
  dilemma: { title: 'The prisoner\u2019s dilemma', ref: 'Section 11.1', grid: 'cells', body: [
    'Two things must both be true. **One:** each player has an option that is better whatever the other does. **Two:** if both follow it, both end up worse off than if both had done the opposite.',
    'So what is sensible for each one can be bad for all. Trying harder to be rational does not help. The trap is in the *shape* of the numbers.',
    '**Real life:** price wars, traffic jams and polluted rivers can all have this shape. Not every group problem does, so check both conditions.',
    'A price pact between sellers would escape their dilemma at the buyers\u2019 expense, which is why many countries ban it. \u201cBetter for both players\u201d is not always \u201cbetter for everyone\u201d.'] },
  talk: { title: 'Why promises alone fail', ref: 'Section 11.1, Exercise 11.1', grid: 'bound', body: [
    'In a one-time dilemma, talking first changes nothing. Once a promise is made, breaking it still pays, whether or not the other side keeps theirs.',
    'It is not that people are wicked. The *numbers* did not move.',
    'What works is something that changes the numbers: a contract that is enforced, a fine that is collected, a cheat that is caught. Then you are playing a different game.'] },
  mirror: { title: 'The mirror problem', ref: 'Section 11.1, Exercise 11.3', grid: 'cells', body: [
    'Suppose the other prisoner thinks so much like you that they match your choice 95 times in 100. The average for confessing is 0.95 \u00d7 \u221210 + 0.05 \u00d7 \u22121 = **\u22129.55**. For silence it is 0.05 \u00d7 \u221220 + 0.95 \u00d7 \u22122 = **\u22122.9**.',
    'So the best *average* says stay silent, while crossing out beaten options says confess. Two good rules disagree.',
    'Someone who treats their own choice as *evidence* about the other\u2019s will stay silent. Someone who asks only what their choice *causes* will confess. Philosophers still argue about it.'] },
  forge: { title: 'The Star-Forge and the real AI race', ref: 'AI 2040 report, pages 2\u20137 and 43', claims: ['race', 'nolead', 'lesser', 'seepause', 'compatible'], body: [
    'The Star-Forge stands for AI that outdoes people at everything. The report below is *one group\u2019s view*, not the last word.',
    'Whether the race is a prisoner\u2019s dilemma depends on how much each side values each ending. If both truly fear a race more than they want to win one, it becomes a problem of *trust* instead.',
    'The grid tells you what follows from the values. It cannot tell you which values are true.'] },
  kinds: { title: 'Kinds of game', ref: 'Section 11.2', grid: 'help', body: [
    '**Win-lose** (the textbook says *zero-sum*): whatever one side gains, the other loses, exactly. The prisoner\u2019s dilemma is *not* win-lose, because both can lose together.',
    '**Cooperative** or **noncooperative**: this asks only whether deals can be *enforced*. In the grid below nobody can enforce anything, so it is noncooperative. Yet both cooperate, because it suits each of them.',
    '**Two players or many:** a guild with a thousand members still counts as one player if it chooses as one.',
    '**Real life:** before arguing about what to do, ask which kind of game you are in. The answer changes which tools work.'] },
  moves: { title: 'Hidden moves and taking turns', ref: 'Section 11.2', body: [
    'Moves are **simultaneous** when nobody knows the other\u2019s choice before making their own. The clock does not matter. Only the *knowing* does.',
    'In a **sequential** game, players take turns and learn at least something about earlier moves.',
    'If everyone sees every earlier move, the game has **perfect information**. Chess has it. Every game with perfect information is sequential, but not every sequential game has perfect information.'] },
  symmetry: { title: 'Symmetric games', ref: 'Section 11.2', grid: 'cells', errata: ['Table 11.8'], body: [
    'A game is **symmetric** when the players face the same options and results, so it makes no difference who sits where.',
    'To test a grid, swap the seats. If you do A while I do B, do you get what I would get if I did A while you did B? If that holds everywhere, it is symmetric.'] },
  repeat: { title: 'Once or again, plain or mixed', ref: 'Section 11.2', body: [
    'A game played once is **noniterated**. Played again and again, it is **iterated**. That can change everything.',
    '**Tit for tat:** start by cooperating, then do whatever the other side did last time. In a dilemma repeated many times, this can do far better than always defecting.',
    'A **pure** strategy is one definite choice. A **mixed** strategy lets chance choose, with odds you set. A general who fears a spy can toss a coin: nobody can leak what nobody knows.'] },
  chain: { title: 'Crossing out in turns', ref: 'Section 11.3, Exercise 11.2', grid: 't9', errata: ['Exercise 11.2(d)'], body: [
    'Cross out a beaten option and the grid shrinks. Now look again: something else may have become beaten. Keep going.',
    'Each step leans on more knowledge. Cutting R1 needs only that *Row* thinks clearly. Cutting C1 and C2 next needs Col to think clearly *and to know that Row does*.',
    '**Common knowledge of rationality** is the whole ladder: all think clearly, all know it, all know that all know it, and so on.',
    'Thinking clearly does not mean being selfish. It means acting well for whatever you care about, and that may be other people.'] },
  stuck: { title: 'When nothing can be crossed out', ref: 'Section 11.3', grid: 't10', errata: ['Table 11.10'], body: [
    'Many grids have no beaten option at all. Then crossing out cannot even begin, and you need another idea. You will meet one in the Duel Arena.',
    'Watch out for ties. *Always better* is the strict test. *Never worse and sometimes better* is a looser one that cuts more. Say which one you are using.'] },
  three: { title: 'Three players', ref: 'Box 11.1', body: [
    'Crossing out works with any number of players. Write each ending as a list, one number for each player.',
    'For each player, change only *their* choice and compare *their* number.',
    'In the textbook\u2019s example, the sensible ending adds up to less than every other ending. Adding up different people\u2019s results is itself disputed: is my 3 worth the same as your 3?'] },
  turns: { title: 'Thinking backwards', ref: 'Section 11.3, Figure 11.1', body: [
    'When players take turns and know when the end comes, start at the *last* move. Ask what that player would do. Then step back one move, using that answer.',
    'In the growing-pot game this gives an odd result: the first player takes 1 coin at once, though both could have had 3.',
    'Is the theory broken? The textbook thinks the oddness comes from the *rules of the game*. If someone offers you a fortune only for choosing foolishly, any theory of good choosing will look silly.'] },
  forge2: { title: 'What kind of game is the AI race?', ref: 'AI 2040 report, pages 3, 6 and 10', claims: ['bothlose', 'secrecy', 'noplanner', 'trap'], body: [
    'By the report\u2019s account it has many players, moves that are partly hidden, no authority above them to enforce deals, and endings where everyone loses.',
    'Several of these are not fixed. Openness, inspection and treaties are ways of changing *what kind of game it is*.'] },
  winlose: { title: 'Win-lose grids and steady boxes', ref: 'Section 11.4', grid: 't11', body: [
    'In a win-lose grid one number is enough: it is what Row wins and Col loses. Row wants it high. Col wants it low.',
    'A box is **steady** when neither side can do better by switching alone. The textbook calls this an **equilibrium**. Here it is (R2, C1).'] },
  minimax: { title: 'The lowest-and-highest test', ref: 'Section 11.4, Exercises 11.4 and 11.6', grid: 'e4', errata: ['Section 11.4'], body: [
    'A box is steady if its number is the **lowest in its row** and the **highest in its column**. The textbook calls this the **minimax condition**.',
    'Why it works: lowest in the row means Col has nothing better there. Highest in the column means Row has nothing better there.',
    'If there are several steady boxes, all are worth the same, and any mixture of them is steady too. Nobody needs to coordinate.'] },
  dice: { title: 'Being usefully unpredictable', ref: 'Section 11.5, Exercise 11.7', grid: 'hands', body: [
    'Some win-lose grids have no steady box. Any fixed habit can be read and punished.',
    'The way out is a **mixed strategy**: let chance choose. With each move at 1 in 3 here, your average is 0 *whatever the other side does*.',
    'Random does not mean careless. The odds are chosen with care. Only the single move is left to the die.'] },
  mix: { title: 'Setting the mix', ref: 'Section 11.5, Exercise 11.8', grid: 'roads', body: [
    'Choose your odds so that the other side gets the same from *either* reply. Then leaning one way gains them nothing.',
    'In the grid below, let p be the chance of the hill road. Guarding the hill gives 3p + 1(1 \u2212 p). Guarding the river gives 2p + 3(1 \u2212 p). They are level when **p = 2/3**.',
    'Do the same for the other side: their chance of guarding the hill is **1/3**.'] },
  proof: { title: 'The minimax theorem', ref: 'Box 11.2', errata: ['Box 11.2, line 3', 'Box 11.2, starting conditions'], body: [
    '**Every win-lose game between two players has at least one steady pair, if mixing is allowed. If there are several, all are worth the same.**',
    'The idea for a two-by-two grid with a, d on top and c, b below: Row\u2019s average can be rewritten as **K(p \u2212 M/K)(q \u2212 L/K) + (KN \u2212 LM)/K**, where K = a \u2212 d \u2212 c + b, L = b \u2212 d, M = b \u2212 c and N = b.',
    'If Row sets p = M/K, the first part becomes zero, and nothing Col does can change the result. If Col sets q = L/K, nothing Row does can. So neither gains by switching.',
    'The textbook gives this proof for the two-by-two case and only sketches how larger games follow.'] },
  forge3: { title: 'Win-lose thinking and the inspector\u2019s dice', ref: 'AI 2040 report, pages 6, 8, 45 and 79', claims: ['trap', 'warlike', 'inspectors', 'covert'], grid: 'inspect', body: [
    'Win-lose thinking is right for a duel. It is a mistake when both can lose together, and it can make itself come true.',
    'But one small part of keeping a deal *is* a duel: the inspector against the cheat. There, unpredictable checks do better than any fixed habit.',
    'Dice decide *where* to look. They do not decide what happens to a cheat who is caught, or whether checking is enough.'] },
  nash: { title: 'Steady boxes when both can win', ref: 'Section 12.1, Exercises 12.1 and 12.2', grid: 'n1a', errata: ['Exercise 12.2(a)'], body: [
    'A box is steady when neither side can do better by switching *alone*. In games that are not win-lose this is called a **Nash equilibrium**, after John Nash.',
    'To find them all: star the best first number in each *column* and the best second number in each *row*. Any box with two stars is steady.',
    'There may be none, one or several. When there are several, steadiness alone does not tell you where people will end up.'] },
  trust: { title: 'The stag hunt: a problem of trust', ref: 'Section 12.1', grid: 'stag', body: [
    'Together you can bring down a stag. Alone you can catch only a hare. Both-stag and both-hare are *both* steady.',
    'If you think the other will hunt stag with chance p, stag gives 25p on average and hare gives 5. So stag is better when **p is above 1/5**.',
    'A very cautious person may still choose the hare. So good endings need two things: trust, and people willing to take a fair risk.',
    '**Real life:** joining a strike, adopting a new standard, being first to disarm. Ask what would make each side *sure enough*.'] },
  pareto: { title: 'Nothing wasted: Pareto efficiency', ref: 'Section 12.1', grid: 'stag', body: [
    'A result is **Pareto efficient** if nobody can be made better off without making someone else worse off.',
    'Both-hare fails: moving to both-stag helps each hunter and harms nobody. Both-stag passes.',
    'Sensible people acting alone can get stuck in a result that fails. And passing is only a minimum: one person owning everything can pass too.'] },
  clash: { title: 'Which one? The clash of wishes', ref: 'Section 12.2, Exercise 12.3', grid: 'fest', body: [
    'Both want to be together, but each prefers a different place. The textbook uses the old name *battle of the sexes*.',
    'Trust does not solve it. Each may trust the other completely and still not know *which* meeting place to choose. If both reason alike, they can miss each other every time.',
    'Games where both gain by matching are **coordination games**. In Exercise 12.3 the textbook sums them up as games with several steady pure boxes.'] },
  nerve: { title: 'A game of nerve: chicken', ref: 'Section 12.2', grid: 'carts', body: [
    'Each wants to go straight *if the other swerves*. Both going straight is a disaster. The steady boxes are the ones where they do *different* things, so this is an **anti-coordination** game.',
    'The danger is that each believes the other will swerve. Both can be clear-headed, and both can be wrong.'] },
  both: { title: 'Odds when both sides have their own numbers', ref: 'Sections 12.1, 12.2 and 12.5, Exercise 12.9', grid: 'n9b', body: [
    'A steady mix makes the *other* side indifferent. So **your odds come from their numbers**, and their odds come from yours.',
    'In the grid below, Row plays R1 half the time, because that makes Col\u2019s two choices equal. Col plays C1 one time in seven, because that makes Row\u2019s two choices equal.'] },
  forge4: { title: 'Trust and nerve in the AI race', ref: 'AI 2040 report, pages 6, 7, 58 and 66', claims: ['notrust', 'trap', 'nerveclaim', 'certain'], body: [
    'If each side truly prefers that *both* hold back, the race is a stag hunt, and the question is how sure each must be of the other.',
    'If each would rather race on *as long as the other gives way*, it is a game of nerve, and the danger is that both misjudge.',
    'Which it is depends on values and beliefs. The report gives reasons to fear both.'] },
  split: { title: 'Dividing a prize', ref: 'Section 12.3, Exercise 12.4', grid: 'split', errata: ['Section 12.3, first axiom'], body: [
    'Two people must agree how to share, or both get nothing. *Every* full split is steady: if you are sure they will demand 99, your best demand is 1.',
    'Nash\u2019s answer: choose the split where the two values, **multiplied together**, are largest. If both value coins in the same steady way, that is half each.',
    'He built it on four assumptions: the result is steady; it does not depend on the scale used to measure value; adding options that nobody would pick changes nothing; and equal players get equal shares.',
    'The last one quietly says that *need* and *merit* do not count. Many people would dispute that.'] },
  seal: { title: 'Where do enforceable deals come from?', ref: 'Section 12.3, Exercise 12.6', body: [
    'A sealed contract works because breaking it *costs* something. Write that cost into the grid and you have an ordinary noncooperative game again.',
    'So many thinkers hold that noncooperative games are the more basic kind: they explain how binding deals can exist at all.'] },
  again: { title: 'The same game, again and again', ref: 'Section 12.4, Exercise 12.7', body: [
    'If everyone knows which round is *last*, cooperation unravels. Nobody has a reason to cooperate in the last round, so none in the round before, and so on back to the first.',
    'If nobody ever knows that a round is the last, that argument cannot start.',
    '**Tit for tat:** cooperate first, then copy the other side\u2019s last move. It does well in tournaments. That does not prove that it is the *only* sensible plan.',
    'Hands slip. A plan that sometimes forgives can stop one mistake from becoming an endless feud.'] },
  patience: { title: 'When does cooperation hold?', ref: 'Section 12.4', body: [
    'Let **A** be what you get by cheating once, **B** what each gets per round by cooperating, and 0 what each gets once trust is broken for good. Let **p** be the chance of another round.',
    'Keeping faith is worth B + pB + p\u00b2B + \u2026 = **B / (1 \u2212 p)**. Cheating is worth A. So cooperation holds when **p is at least 1 \u2212 B/A**.',
    'With A = 3 and B = 1, p must be at least 2/3. To protect a deal: lower A, raise B, or raise p.',
    '**The catch:** a great many endings can be steady in a repeated game, including everyone cheating for ever. These results are called the *folk theorems*.'] },
  forge5: { title: 'Can a deal on AI last?', ref: 'AI 2040 report, pages 3, 13, 18 and 50', claims: ['nolead', 'lasting', 'scuttle', 'shares'], body: [
    'Ask of any proposal: does it lower the prize for cheating, raise the reward for keeping faith, or make another round more likely?',
    'An unknown ending is not the same as a known one. A treaty with a fixed last day invites unravelling. A treaty that *might* end some day need not.',
    'Beware of the lead that ends the game: if one side could win once and for all, there may be no next round.'] },
  ess: { title: 'Strategies that survive', ref: 'Section 12.5, Exercises 12.8 and 12.10', grid: 'marshes', errata: ['Section 12.5, condition (i)', 'Section 12.5, the newcomer rats'], body: [
    'In evolution nobody needs to think. Kinds that do better leave more young, and so become more common.',
    'A strategy is **evolutionarily stable** if a few newcomers playing anything else cannot take over. Against the locals no newcomer does better. If one does equally well, it must do *worse* than the locals when meeting its own kind.',
    'Here the resting point is 1 hawk in 5. There, 3 \u2212 7q = 2 \u2212 2q, so hawks and doves do equally well.',
    'This theory is **descriptive**: it says what tends to happen, not what is good.'] },
  hume: { title: 'From \u201cis\u201d to \u201cought\u201d', ref: 'Section 12.6, Exercise 12.12', body: [
    '**Hume\u2019s law:** you cannot get a conclusion about what *ought* to be from facts alone. At least one premise must already be about right and wrong.',
    'Game theory gives facts of the form \u201cif you want this, do that\u201d. To reach \u201cwe ought to\u201d you need a **bridge**, such as: whatever clear-headed people agree on ought to be done.',
    'The textbook\u2019s author rejects that bridge. An agreement can harm people who were not at the table, or trample on rights.'] },
  gauthier: { title: 'Is it rational to be moral?', ref: 'Section 12.6', body: [
    'David Gauthier compared two kinds of people. **Straightforward** ones always take the best move for themselves. **Constrained** ones cooperate with others who cooperate, but not with cheats.',
    'He argued that being constrained pays, because such people reach the good ending with one another. It depends on being able to tell who is who.',
    'Even then, \u201cit pays to be moral\u201d is not yet \u201cit is right\u201d. He argued for the bridge separately, and it is still debated.'] },
  forge6: { title: 'Pressure, facts and values in the AI race', ref: 'AI 2040 report, pages 3, 53 and 82', claims: ['openpay', 'dissent', 'actuallygood'], grid: 'careless', body: [
    'Where carelessness pays, careful builders can be squeezed out, though nobody *chose* that result. Change what pays, and the drift can reverse.',
    'Some disagreements are about facts, such as how likely disaster is. Others are about values, such as how much risk is acceptable, and for whom. Name which one you are having.',
    'No grid and no report can hand you the values. You have to bring them, and say so.'] },
};
