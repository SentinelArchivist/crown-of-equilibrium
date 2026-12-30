// The player's notebook. `ref` names the pages of the AI report, where a page uses it. docs/COVERAGE.md says which textbook section each page covers.
import { grid, zeroSumGrid } from '../theory/solver.js';
const G = (t, who, rows, cols = rows, unit) => ({ ...grid(t, rows, cols), who, unit });
const P = t => ({ ...grid(t), plain: true }), Z = (t, extra) => ({ ...zeroSumGrid(t), plain: true, single: true, ...extra });
export const GRIDS = {
  market: G('80,80 0,110/110,0 20,20', ['You', 'Odette'], ['High price', 'Low price'], undefined, 'Numbers are gold.'),
  road: G('2,2 4,1/1,4 3,3', ['You', 'Others'], ['Own cart', 'Shared wagon'], undefined, 'Numbers are ranks: 4 is best.'),
  river: G('2,2 4,1/1,4 3,3', ['You', 'Others'], ['Dump waste', 'Clean up'], undefined, 'Numbers are ranks: 4 is best.'),
  fined: G('0,0 2,1/1,2 3,3', ['You', 'Others'], ['Dump waste', 'Clean up'], undefined, 'Same values, minus 2 for anyone who dumps.'),
  cells: G('-10,-10 -1,-20/-20,-1 -2,-2', ['Rowan', 'Colm'], ['Confess', 'Stay silent'], undefined, 'Years lost, so a number nearer zero is better.'),
  bound: G('-25,-25 -16,-20/-20,-16 -2,-2', ['Rowan', 'Colm'], ['Confess', 'Stay silent'], undefined, 'Same years, plus 15 for breaking the sealed pact.'),
  help: G('6,6 3,2/2,3 1,1', ['You', 'Your partner'], ['Cooperate', 'Do not']),
  t9: P('0,1 0,6 2,0/2,4 8,6 6,7/5,1 7,1 0,4'), t10: P('2,4 5,4 5,1/8,1 3,8 3,6/3,8 5,4 6,9'),
  e2a: P('1,4 7,4 6,5/4,6 8,0 9,0'), e2b: P('7,2 4,5 9,0/9,3 0,9 7,9/2,2 8,4 3,3'), e2c: P('1,2 8,0 4,0/6,5 6,8 2,0/5,0 3,3 9,2'), e2d: P('6,1 4,4 1,8 6,7/7,1 5,4 8,8 6,4/4,3 2,1 7,6 4,0/5,8 6,1 8,3 7,2'),
  sane: P('1,2 1,8 3,8/5,5 3,1 5,6/7,6 1,1 2,7'), mad: P('1,-2 1,-8 3,-8/5,-5 3,-1 5,-6/7,-6 1,-1 2,-7'),
  t11: Z('-2 -5 9/4 7 5/2 -3 8'), t12a: Z('-6 8 -5/4 7 3/9 -1 2'), t12b: Z('3 2 9/11 2 10/4 0 8'), e4: Z('700 450 300 900/650 1300 350 150/800 1100 1050 850/600 200 1450 1500'),
  e6a: Z('1 -3/3 4/-2 -5'), e6b: Z('9 -5 -6/6 1 2/-4 -2 8'), e6c: Z('6 3 -4/-2 -3 2/1 5 0'), e6d: Z('5 8 4 8/-2 -1 -3 9/3 9 -4 7/8 1 3 6'),
  hands: Z('0 -100 100/100 0 -100/-100 100 0', { who: ['You', 'the Reader'], rows: ['Thrust', 'Parry', 'Feint'], cols: ['Thrust', 'Parry', 'Feint'] }), e7: Z('0 9 -3/9 -3 0/-3 0 9'),
  roads: Z('3 2/1 3', { rows: ['Hill road', 'River road'], cols: ['Guard river', 'Guard hill'] }), e8: Z('4 1/2 3', { show: [['4x', 'x'], ['2x', '3x']], unit: 'x is any number above zero.' }),
  inspect: Z('1 -2/-4 1', { who: ['The inspector', 'the cheat'], rows: ['Check great forge', 'Check small forge'], cols: ['Hide in great', 'Hide in small'], unit: 'Invented numbers.' }),
  n1a: P('4,6 1,3/2,1 9,12'), n1b: P('1,7 3,2/6,1 5,4'), n2: P('1,3 4,9 3,1/5,1 3,8 9,2/6,9 2,7 8,5'), n3: P('0,0 5,3/3,6 0,0'), n9a: P('-4,-4 4,0/0,4 2,2'), n9b: P('0,4 5,1/3,2 3,3'),
  stag: G('25,25 0,5/5,0 5,5', ['You', 'Ivo'], ['Hunt stag', 'Hunt hare'], undefined, 'Numbers are kilos of meat.'),
  fest: G('2,1 0,0/0,0 1,2', ['Lyra', 'Tam'], ['Music', 'Match']),
  carts: G('-100,-100 1,-1/-1,1 0,0', ['Dax', 'Roe'], ['Straight', 'Swerve']),
  split: G('0,0 80,20/20,80 0,0', ['Pell', 'Quoll'], ['Ask 80', 'Ask 20'], undefined, 'Numbers are coins.'),
  pledge: G('3,3 1,4/4,1 2,2', ['One', 'The other'], ['Cooperate', 'Refuse']),
  marshes: G('-4,-4 3,0/0,3 2,2', ['One', 'Other'], ['Hawk', 'Dove'], undefined, 'Numbers are chances of raising young, scaled.'),
  careless: G('2,2 5,0/0,5 3,3', ['One', 'Other'], ['Careless', 'Careful'], undefined, 'Invented numbers.'), careful: G('-1,-1 2,0/0,2 3,3', ['One', 'Other'], ['Careless', 'Careful'], undefined, 'Invented numbers: 3 less for the careless.'),
  doors: G('2,2 4,1 4,0/1,4 8,8 6,4/0,4 4,6 5,5', ['You', 'Rival'], ['Race', 'Tools', 'Stop'], undefined, 'Invented numbers.'), stopdoor: G('2,2 4,0/0,4 5,5', ['You', 'Rival'], ['Race', 'Stop'], undefined, 'Invented numbers.'), tooldoor: G('2,2 4,1/1,4 8,8', ['You', 'Rival'], ['Race', 'Tools'], undefined, 'Invented numbers.'),
  prize: G('2,2 9,0/0,9 6,6', ['You', 'Rival'], ['Race', 'Hold back'], undefined, 'Invented numbers.'), noprize: G('2,2 3,0/0,3 6,6', ['You', 'Rival'], ['Race', 'Hold back'], undefined, 'Invented numbers.'), blade: G('0,0 7,2/2,7 5,5', ['United States', 'China'], ['Press on', 'Give way'], undefined, 'Invented numbers.'),
  watch: Z('1 -1/-3 1', { who: ['The inspector', 'a cheat'], rows: ['Check big site', 'Check small site'], cols: ['Hide in big', 'Hide in small'], unit: 'Invented numbers.' }),
  sky: G('1,1 7,0/0,7 6,6', ['Aster', 'Vane'], ['Race', 'Hold back'], undefined, 'Invented numbers.'), doubt: G('3,3 6,0/0,6 8,8', ['Aster', 'Vane'], ['Race', 'Hold back'], undefined, 'Invented numbers.'), watched: G('3,3 3,3/3,3 8,8', ['Aster', 'Vane'], ['Race', 'Hold back'], undefined, 'Invented numbers.'),
  tick1: { rows: ['Sure 2,400', 'Risk'], cols: ['Tickets 1\u201333', '34\u201399', '100'], plain: true, single: true, who: ['You', 'They'], note: 'Coins won, for each group of tickets.', cells: [[2400, 2400, 2400], [2500, 2400, 0]].map(l => l.map(n => [n, 0])), show: [['2,400', '2,400', '2,400'], ['2,500', '2,400', '0']] },
  tick2: { rows: ['Likelier', 'Larger'], cols: ['Tickets 1\u201333', '34\u201399', '100'], plain: true, single: true, who: ['You', 'They'], note: 'Coins won, for each group of tickets.', cells: [[2400, 0, 2400], [2500, 0, 0]].map(l => l.map(n => [n, 0])), show: [['2,400', '0', '2,400'], ['2,500', '0', '0']] },
  plates: G('2,2 4,1/1,4 3,3', ['Left thief', 'Right thief'], ['Grab', 'Share']),
};
export const CROWNS = { who: ['Red', 'Blue', 'Green'], opts: [['A', 'B'], ['F', 'G'], ['X', 'Y']], pay: { '000': [2, 9, 4], '001': [0, 4, 7], '010': [9, 3, 3], '011': [4, 1, 6], 100: [6, 5, 0], 101: [3, 2, 1], 110: [1, 6, 6], 111: [2, 0, 7] } };
export const POT = { who: ['Wren', 'Ash'], nodes: [{ p: 0, stop: [2, 0] }, { p: 1, stop: [1, 3] }, { p: 0, stop: [4, 2] }, { p: 1, stop: [3, 5] }], end: [4, 4] };
/** Rankings for choosing together. Each order lists the options from best to worst. */
const V = (names, ...voters) => ({ names, voters: voters.map(v => { const [name, order] = v.split(' '); return { name, order }; }) });
export const FEST = V({ a: 'Lake', b: 'Woods', c: 'Fair' }, 'Posy abc', 'Jory bca', 'Olwen cab');
export const TOWN = V({ a: 'Bridge', b: 'Well', c: 'Theater' }, 'Ada acb', 'Ben abc', 'Cleo bac', 'Dov bac');
export const DOORS = V({ a: 'Dunstan\u2019s', b: 'Wilma\u2019s', c: 'Neither' }, 'Dunstan cab', 'Wilma abc');
export const WARDS = V({ a: 'Well', b: 'Bridge', c: 'Bath', d: 'Road' }, 'North abcd', 'South abdc', 'East acbd', 'West bcda', 'Dock bdca');
export const BLOCS = V({ a: 'Pause', b: 'Inspect', c: 'License' }, 'Group\u00a01 abc', 'Group\u00a02 bca', 'Group\u00a03 cab');
export const PLANS = { rows: ['Bathhouse', 'Wells', 'Road'], cols: ['Cora', 'Ned', 'Ines'], plain: true, single: true, who: ['You', 'They'], note: 'Each number is how well that person would do.', cells: [[10, 3, 1], [5, 9, 10], [2, 8, 3]].map(l => l.map(n => [n, 0])) };
export const RULES = ['No dictator', 'Always an order', 'Respect agreement', 'Only those two matter'];
export const CODEX = {
  grid: { title: 'The payoff grid', grid: 'market', body: [
    '**Game theory** studies choices where your result depends partly on what others choose.',
    'A **payoff grid** lists every possible ending. Each row is one of your choices. Each column is one of theirs. The first number in a box is what *you* get. The second is what *they* get.',
    'You pick only the row. They pick only the column. Nobody picks the box alone.'] },
  reply: { title: 'Best reply', grid: 'market', body: [
    'Hold the other side\u2019s choice still. Now compare your own numbers in that one column. The higher one is your **best reply**.',
    'Then do the same for their next choice. For the other player, hold a row still and compare the second numbers.',
    '**Real life:** before a pay talk, a chess move, or a price change, ask \u201cif they do this, what is my best answer?\u201d for each thing they might do.'] },
  dominance: { title: 'Crossing out beaten options', grid: 'road', body: [
    'If one option is better *whatever the other side does*, it **dominates** the other. The beaten option can be crossed out.',
    'You do not need to guess what others will do. That is what makes this tool so strong.',
    'Only the order of the results matters here. 4, 3, 2, and 1 work as well as gold or years.'] },
  dilemma: { title: 'The prisoner\u2019s dilemma', grid: 'cells', body: [
    'Two things must both be true. **One:** each player has an option that is better whatever the other does. **Two:** if both follow it, both end up worse off than if both had done the opposite.',
    'So what is sensible for each one can be bad for all. Trying harder to be rational does not help. The trap is in the *pattern* of the numbers.',
    '**Real life:** price wars, traffic jams, and polluted rivers can all have this pattern. Not every group problem does, so check both conditions.',
    'A price pact between sellers would escape their dilemma at the buyers\u2019 expense, which is why many countries ban it. \u201cBetter for both players\u201d is not always \u201cbetter for everyone\u201d.'] },
  talk: { title: 'Why promises alone fail', grid: 'bound', body: [
    'In a one-time dilemma, talking first changes nothing. Once a promise is made, breaking it still pays, whether or not the other side keeps theirs.',
    'It is not that people are wicked. The *numbers* did not move.',
    'What works is something that changes the numbers: a contract that is enforced, a fine that is collected, a cheat that is caught. Then you are playing a different game.'] },
  mirror: { title: 'The mirror problem', grid: 'cells', body: [
    'Suppose the other prisoner thinks so much like you that they match your choice 90 times in 100. The average for confessing is 0.9 \u00d7 \u221210 + 0.1 \u00d7 \u22121 = **\u22129.1**. For silence it is 0.1 \u00d7 \u221220 + 0.9 \u00d7 \u22122 = **\u22123.8**.',
    'So the best *average* says stay silent, while crossing out beaten options says confess. Two good rules disagree.',
    '**It depends on how strong the evidence is, and on the stakes.** With these numbers, silence has the better average only if the match is above about 70 in 100. At 60 in 100, confessing does. Change the years and that tipping point moves.',
    'Someone who treats their own choice as *evidence* about the other\u2019s will stay silent. Someone who asks only what their choice *causes* will confess. Philosophers still argue about it.'] },
  forge: { title: 'The Star-Forge and the real AI race', ref: 'AI 2040 report, pages 2\u20137 and 43', claims: ['race', 'nolead', 'lesser', 'seepause', 'compatible'], body: [
    'The Star-Forge stands for AI that outdoes people at everything. The report below is *one group\u2019s view*, not the last word.',
    'Whether the race is a prisoner\u2019s dilemma depends on how much each side values each ending. If both truly fear a race more than they want to win one, it becomes a problem of *trust* instead.',
    'The grid tells you what follows from the values. It cannot tell you which values are true.'] },
  cross: { title: 'The Crossroads: the argument in short', ref: 'International AI Safety Report 2026, AI 2040, and A Pro-Human Path for AI', grid: 'sky', claims: ['s_assure', 's_odds', 'p_first', 'bothlose', 'inspectors', 's_hardware', 'lasting'], body: [
    'Each side does better by racing, whatever the other does. If a race can end in disaster for everyone, both would rather that nobody raced. A promise does not fix that. A deal can, if cheating is **seen in time** and brings a **real cost**.',
    'It stands on six assumptions: control can be lost, safety cannot be shown yet, bad actors could misuse AI, the winner is hurt too, cheats are seen in time, and cheats pay.',
    'Take away any *one* of the first three, and the argument still stands. Take away any one of the last three, and it falls. So look hardest there. The watching and the cost are things that people would have to build.',
    'The best objections: secret projects, deals that end, the price of going slowly, rivals who go on alone, the dream of a machine with good values, how hard it is to act together, and the question of who checks the checkers.'] },
  mask: { title: 'The race without its mask', ref: 'AI 2040, page 2, and A Pro-Human Path for AI', claims: ['race', 'p_shared'], body: [
    'Aster and Vane stood for the two countries in front, the United States and China. The Star-Forge stood for AI that would outdo people at everything. Neither country is the villain.',
    'The simple grid left out the companies that race inside each country, the third choice of tools that people control, and everybody who has no seat at the table.',
    'A grid shows what follows *if* its numbers are right. It cannot show that they are, and it cannot tell you what is right to do.'] },
  plans: { title: 'Five plans for AI', ref: 'AI 2040, pages 10 to 89, and A Pro-Human Path for AI', claims: ['a_test', 'a_hand', 'p_aligned'], body: [
    '**D, Race:** the benefits come soonest, if the winner can control what it built. If nobody can, there is no prize.',
    '**C, Brief slowdown:** some time is better than none. But with no checking, each side expects the other to start again first.',
    '**B, Sabotage:** a longer lead, bought at the risk of war. It is a game of nerve.',
    '**S, Shutdown:** the simplest, and it can be ended later. It depends on a deal that lasts.',
    '**A, The deal:** the good keeps coming, in the open. It depends on judging every step rightly, and in its own story it ends by handing control to AI.',
    'The game does not rank them. Your own answers are kept in your Charter.'] },
  tools: { title: 'The third door: tools that people control', ref: 'A Pro-Human Path for AI', grid: 'doors', claims: ['p_dials', 'p_five', 'p_design', 'p_convert'], body: [
    '\u201cRace or stop\u201d leaves out a choice. A system can be very **clever** without being free to **act alone**.',
    'In the grid below, Tools beats Stop in every column. And because holding back now gains more and risks less, rivals need to be far less sure of each other: about 20 in 100 instead of 67.',
    'The worry: a powerful tool might be turned into something that acts alone. So somebody has to check that tools stay tools. A full stop may be easier to check.'] },
  bet: { title: 'A bet that you cannot take back', ref: 'A Pro-Human Path for AI, and AI 2040, page 82', claims: ['p_forever', 'dissent'], body: [
    'If two roads can both reach the good ending, then the faster one wins you only the **time** between them. Set that against what it could lose.',
    'A careful start can be sped up later. A disaster cannot be undone. So racing pays only if it is *nearly as safe* as going carefully.',
    '**When experts disagree,** nobody can promise that it is safe. Ask what would be wise across the whole range of their answers, and who should have to prove what.',
    '**The honest other side:** the careful road can fail too. If waiting were nearly as dangerous as racing, the answer would change.'] },
  kinds: { title: 'Kinds of game', grid: 'help', body: [
    '**Win-lose** (the technical name is *zero-sum*): whatever one side gains, the other loses, exactly. The prisoner\u2019s dilemma is *not* win-lose, because both can lose together.',
    '**Cooperative** or **noncooperative**: this asks only whether deals can be *enforced*. In the grid below nobody can enforce anything, so it is noncooperative. Yet both cooperate, because it suits each of them.',
    '**Two players or many:** a guild with a thousand members still counts as one player if it chooses as one.',
    '**Real life:** before arguing about what to do, ask which kind of game you are in. The answer changes which tools work.'] },
  moves: { title: 'Hidden moves and taking turns', body: [
    'Moves are **simultaneous** when nobody knows the other\u2019s choice before making their own. The clock does not matter. Only the *knowing* does.',
    'In a **sequential** game, players take turns and learn at least something about earlier moves.',
    'If everyone sees every earlier move, the game has **perfect information**. Chess has it. Every game with perfect information is sequential, but not every sequential game has perfect information.'] },
  symmetry: { title: 'Symmetric games', grid: 'cells', body: [
    'A game is **symmetric** when the players face the same options and results, so it makes no difference who sits where.',
    'To test a grid, swap the seats. If you do A while I do B, do you get what I would get if I did A while you did B? If that holds everywhere, it is symmetric.'] },
  repeat: { title: 'Once or again, plain or mixed', body: [
    'A game played once is **noniterated**. Played again and again, it is **iterated**. That can change everything.',
    '**Tit for tat:** start by cooperating, then do whatever the other side did last time. In a dilemma repeated many times, this can do far better than always defecting.',
    'A **pure** strategy is one definite choice. A **mixed** strategy lets chance choose, with odds you set. A general who fears a spy can toss a coin: nobody can leak what nobody knows.'] },
  chain: { title: 'Crossing out in turns', grid: 't9', body: [
    'Cross out a beaten option and the grid shrinks. Now look again: something else may have become beaten. Keep going.',
    'Each step leans on more knowledge. Cutting R1 needs only that *Row* thinks clearly. Cutting C1 and C2 next needs Col to think clearly *and to know that Row does*.',
    '**Common knowledge of rationality** is the whole ladder: all think clearly, all know it, all know that all know it, and so on.',
    'Thinking clearly does not mean being selfish. It means acting well for whatever you care about, and that may be other people.'] },
  stuck: { title: 'When nothing can be crossed out', grid: 't10', body: [
    'Many grids have no beaten option at all. Then crossing out cannot even begin, and you need another idea. You will meet one in the Duel Arena.',
    'Watch out for ties. *Always better* is the strict test. *Never worse and sometimes better* is a looser one that cuts more. Say which one you are using.'] },
  three: { title: 'Three players', three: true, body: [
    'Crossing out works with any number of players. Write each ending as a list, one number for each player.',
    'For each player, change only *their* choice and compare *their* number.',
    '**Red** picks the row, **Blue** picks the column, and **Green** picks which table you are in. Each player looks only at the numbers in their own color.',
    'In the grid of the three crowns, the ending that clear-headed players reach adds up to less than every other ending. Adding up different people\u2019s results is itself disputed: is my 3 worth the same as your 3?'] },
  turns: { title: 'Thinking backward', body: [
    'When players take turns and know when the end comes, start at the *last* move. Ask what that player would do. Then step back one move, using that answer.',
    'In the growing-pot game this gives an odd result: the first player takes 2 coins at once, though both could have had 4.',
    'Is the theory broken? Not on one common view: the oddness comes from the *rules of the game*. If someone offers you a fortune only for choosing foolishly, any theory of good choosing will look silly.'] },
  forge2: { title: 'What kind of game is the AI race?', ref: 'AI 2040 report, pages 3, 6, and 10', claims: ['bothlose', 'secrecy', 'noplanner', 'trap'], body: [
    'By the report\u2019s account it has many players, moves that are partly hidden, no authority above them to enforce deals, and endings where everyone loses.',
    'Several of these are not fixed. Openness, inspection, and treaties are ways of changing *what kind of game it is*.'] },
  winlose: { title: 'Win-lose grids and steady boxes', grid: 't11', body: [
    'In a win-lose grid one number is enough: it is what Row wins and Col loses. Row wants it high. Col wants it low.',
    'A box is **steady** when neither side can do better by switching alone. The technical name is an **equilibrium**. Here it is (R2, C1).'] },
  minimax: { title: 'The lowest-and-highest test', grid: 'e4', body: [
    'A box is steady if its number is the **lowest in its row** and the **highest in its column**. The technical name is the **minimax condition**.',
    'Why it works: lowest in the row means Col has nothing better there. Highest in the column means Row has nothing better there.',
    'If there are several steady boxes, all are worth the same, and any mixture of them is steady too. Nobody needs to coordinate.'] },
  dice: { title: 'Being usefully unpredictable', grid: 'hands', body: [
    'Some win-lose grids have no steady box. Any fixed habit can be read and punished.',
    'The way out is a **mixed strategy**: let chance choose. With each move at 1 in 3 here, your average is 0 *whatever the other side does*.',
    'Random does not mean careless. The odds are chosen with care. Only the single move is left to the die.'] },
  mix: { title: 'Setting the mix', grid: 'roads', body: [
    'Choose your odds so that the other side gets the same from *either* reply. Then leaning one way gains them nothing.',
    '**The gap rule**, for two choices against two: (1) For each of your choices, find the gap between its two numbers. (2) Swap the gaps. Those are your odds. (3) Check that both averages are level.',
    'In the grid below, the hill road has 3 and 2, a gap of **1**. The river road has 1 and 3, a gap of **2**. Swapped, that is hill 2 and river 1, so take the hill **2 times in 3**. Both averages are then 7 \u00f7 3 = 2.33.',
    'Why swap? A big gap means that the other side\u2019s choice matters a lot there, so go there less often.',
    'For the other side, read down the columns. The gaps are 2 (guard the river) and 1 (guard the hill). Swapped, they guard the hill **2 times in 3**.',
    'The rule is for grids with *no* steady box. If there is one, use that instead.'] },
  proof: { title: 'The minimax theorem', body: [
    '**Every win-lose game between two players has at least one steady pair, if mixing is allowed. If there are several, all are worth the same.**',
    'The idea for a two-by-two grid with a, d on top, and c, b below: suppose that a is above both c and d, and that b is above both too. Row\u2019s average can then be rewritten as **K(p \u2212 M/K)(q \u2212 L/K) + (KN \u2212 LM)/K**, where K = a \u2212 d \u2212 c + b, L = b \u2212 d, M = b \u2212 c, and N = b.',
    'If Row sets p = M/K, the first part becomes zero, and nothing Col does can change the result. If Col sets q = L/K, nothing Row does can. So neither gains by switching.',
    'This proves the two-by-two case. The theorem also holds for larger win-lose games, but that proof is longer.'] },
  forge3: { title: 'Win-lose thinking and the inspector\u2019s dice', ref: 'AI 2040 report, pages 6, 8, 45, and 79', claims: ['trap', 'warlike', 'inspectors', 'covert'], grid: 'inspect', body: [
    'Win-lose thinking is right for a duel. It is a mistake when both can lose together, and it can make itself come true.',
    'But one small part of keeping a deal *is* a duel: the inspector against the cheat. There, unpredictable checks do better than any fixed habit.',
    'Dice decide *where* to look. They do not decide what happens to a cheat who is caught, or whether checking is enough.'] },
  nash: { title: 'Steady boxes when both can win', grid: 'n1a', body: [
    'A box is steady when neither side can do better by switching *alone*. In games that are not win-lose this is called a **Nash equilibrium**, after John Nash.',
    'To find them all: star the best first number in each *column* and the best second number in each *row*. Any box with two stars is steady.',
    'There may be none, one, or several. When there are several, steadiness alone does not tell you where people will end up.'] },
  trust: { title: 'The stag hunt: a problem of trust', grid: 'stag', body: [
    'Together you can bring down a stag. Alone you can catch only a hare. Both-stag and both-hare are *both* steady.',
    'If you think the other will hunt stag with chance p, stag gives 25p on average and hare gives 5. So stag is better when **p is above 1/5**.',
    'A very cautious person may still choose the hare. So good endings need two things: trust, and people willing to take a fair risk.',
    '**Real life:** joining a strike, adopting a new standard, being first to disarm. Ask what would make each side *sure enough*.'] },
  pareto: { title: 'Nothing wasted: Pareto efficiency', grid: 'stag', body: [
    'A result is **Pareto efficient** if nobody can be made better off without making someone else worse off.',
    'Both-hare fails: moving to both-stag helps each hunter and harms nobody. Both-stag passes.',
    'Sensible people acting alone can get stuck in a result that fails. And passing is only a minimum: one person owning everything can pass too.'] },
  clash: { title: 'Which one? The clash of wishes', grid: 'fest', body: [
    'Both want to be together, but each prefers a different place. An old name for it is the *battle of the sexes*.',
    'Trust does not solve it. Each may trust the other completely and still not know *which* meeting place to choose. If both reason alike, they can miss each other every time.',
    'Games where both gain by matching are **coordination games**. They have several steady pure boxes.'] },
  nerve: { title: 'A game of nerve: chicken', grid: 'carts', body: [
    'Each wants to go straight *if the other swerves*. Both going straight is a disaster. The steady boxes are the ones where they do *different* things, so this is an **anti-coordination** game.',
    'The danger is that each believes the other will swerve. Both can be clear-headed, and both can be wrong.'] },
  both: { title: 'Odds when both sides have their own numbers', grid: 'n9b', body: [
    'A steady mix makes the *other* side indifferent. So **your odds come from their numbers**, and their odds come from yours.',
    'In the grid below, Row plays R1 one time in four, because that makes Col\u2019s two choices equal. Col plays C1 two times in five, because that makes Row\u2019s two choices equal.',
    'The gap rule works here too, with the *other* side\u2019s numbers. For Row\u2019s odds, Col\u2019s numbers have a gap of 3 in R1 and 1 in R2. Swapped, that is R1 one part and R2 three parts.'] },
  forge4: { title: 'Trust and nerve in the AI race', ref: 'AI 2040 report, pages 6, 7, 58, and 66', claims: ['notrust', 'trap', 'nerveclaim', 'certain'], body: [
    'If each side truly prefers that *both* hold back, the race is a stag hunt, and the question is how sure each must be of the other.',
    'If each would rather race on *as long as the other gives way*, it is a game of nerve, and the danger is that both misjudge.',
    'Which it is depends on values and beliefs. The report gives reasons to fear both.'] },
  split: { title: 'Dividing a prize', grid: 'split', body: [
    'Two people must agree how to share, or both get nothing. *Every* full split is steady: if you are sure they will demand 99, your best demand is 1.',
    'Nash\u2019s answer: choose the split where the two values, **multiplied together**, are largest. If both value coins in the same steady way, that is half each.',
    'He built it on four assumptions: the result is steady; it does not depend on the scale used to measure value; adding options that nobody would pick changes nothing; and equal players get equal shares.',
    'The last one quietly says that *need* and *merit* do not count. Many people would dispute that.'] },
  seal: { title: 'Where do enforceable deals come from?', body: [
    'A sealed contract works because breaking it *costs* something. Write that cost into the grid and you have an ordinary noncooperative game again.',
    'So many thinkers hold that noncooperative games are the more basic kind: they explain how binding deals can exist at all.'] },
  again: { title: 'The same game, again and again', body: [
    'If everyone knows which round is *last*, cooperation unravels. Nobody has a reason to cooperate in the last round, so none in the round before, and so on back to the first.',
    'If nobody ever knows that a round is the last, that argument cannot start.',
    '**Tit for tat:** cooperate first, then copy the other side\u2019s last move. It does well in tournaments. That does not prove that it is the *only* sensible plan.',
    'Hands slip. A plan that sometimes forgives can stop one mistake from becoming an endless feud.'] },
  patience: { title: 'When does cooperation hold?', body: [
    'Let **A** be what you get by cheating once, **B** what each gets per round by cooperating, and 0 what each gets once trust is broken for good. Let **p** be the chance of another round.',
    'Keeping faith is worth B + pB + p\u00b2B + \u2026 = **B / (1 \u2212 p)**. Cheating is worth A. So cooperation holds when **p is at least 1 \u2212 B/A**.',
    'With A = 3 and B = 1, p must be at least 2/3. To protect a deal: lower A, raise B, or raise p.',
    '**The catch:** a great many endings can be steady in a repeated game, including everyone cheating forever. These results are called the *folk theorems*.'] },
  forge5: { title: 'Can a deal on AI last?', ref: 'AI 2040 report, pages 3, 13, 18, and 50', claims: ['nolead', 'lasting', 'scuttle', 'shares'], body: [
    'Ask of any proposal: does it lower the prize for cheating, raise the reward for keeping faith, or make another round more likely?',
    'An unknown ending is not the same as a known one. A treaty with a fixed last day invites unraveling. A treaty that *might* end some day need not.',
    'Beware of the lead that ends the game: if one side could win once and for all, there may be no next round.'] },
  ess: { title: 'Strategies that survive', grid: 'marshes', body: [
    'In evolution nobody needs to think. Kinds that do better leave more young, and so become more common.',
    'A strategy is **evolutionarily stable** if a few newcomers playing anything else cannot take over. Against the locals no newcomer does better. If one does equally well, it must do *worse* than the locals when meeting its own kind.',
    'Here the resting point is 1 hawk in 5. There, 3 \u2212 7q = 2 \u2212 2q, so hawks and doves do equally well.',
    'This theory is **descriptive**: it says what tends to happen, not what is good.'] },
  hume: { title: 'From \u201cis\u201d to \u201cought\u201d', body: [
    '**Hume\u2019s law:** you cannot get a conclusion about what *ought* to be from facts alone. At least one premise must already be about right and wrong.',
    'Game theory gives facts of the form \u201cif you want this, do that\u201d. To reach \u201cwe ought to\u201d you need a **bridge**, such as: whatever clear-headed people agree on ought to be done.',
    'Many thinkers reject that bridge. An agreement can harm people who were not at the table, or trample on rights.'] },
  gauthier: { title: 'Is it rational to be moral?', body: [
    'David Gauthier compared two kinds of people. **Straightforward** ones always take the best move for themselves. **Constrained** ones cooperate with others who cooperate, but not with cheats.',
    'He argued that being constrained pays, because such people reach the good ending with one another. It depends on being able to tell who is who.',
    'Even then, \u201cit pays to be moral\u201d is not yet \u201cit is right\u201d. He argued for the bridge separately, and it is still debated.'] },
  forge6: { title: 'Pressure, facts, and values in the AI race', ref: 'AI 2040 report, pages 3, 53, and 82', claims: ['openpay', 'dissent', 'actuallygood'], grid: 'careless', body: [
    'Where carelessness pays, careful builders can be squeezed out, though nobody *chose* that result. Change what pays, and the drift can reverse.',
    'Some disagreements are about facts, such as how likely disaster is. Others are about values, such as how much risk is acceptable, and for whom. Name which one you are having.',
    'No grid and no report can hand you the values. You have to bring them, and say so.'] },
  loop: { title: 'Voting in circles', votes: FEST, body: [
    'Ask a group about two things at a time, and go with the majority. Each person\u2019s list may make perfect sense, and yet the group can go in a **circle**: Lake over Woods, Woods over Fair, and Fair over Lake. This is the **voting paradox**, studied by the Marquis de Condorcet.',
    'If votes are held one after another, whoever sets the *order* can choose the winner. The option that comes in last has the best chance.',
    '**Real life:** when a committee votes in rounds, ask who wrote the order of business.'] },
  rules7: { title: 'Four fair rules for deciding together', votes: TOWN, body: [
    '**No dictator:** no one person\u2019s list always becomes the group\u2019s list. **Always an order:** the group ends with a proper list, with no circles. **Respect agreement:** if everybody puts one thing over another, so does the group. This is also called the **Pareto** rule. **Only those two matter:** how the group ranks two things depends only on how people rank those two. The technical name is **independence of irrelevant alternatives**.',
    'Majority voting in pairs breaks the second rule. Points voting breaks the fourth: moving only the Theater can swap the Bridge and the Well.',
    'The fourth rule is the most disputed, because it throws away hints about how *strongly* people feel.'] },
  arrow: { title: 'Arrow\u2019s theorem', body: [
    '**With at least three options and more than one person, no method keeps all four rules.** Kenneth Arrow proved it.',
    'The proof in short: call a group **decisive** if the town follows it whenever its members agree. Everybody together is decisive. A group that decides one pair decides every pair. And any decisive group of two or more holds a smaller decisive one. Keep opening the doll, and one person is left: a dictator.',
    'It does not show that democracy is impossible. It shows that every method has to bend some rule, so we should choose which one, and say so.',
    'The same thing can happen whenever several *standards* rank the same things, as when a scholar compares theories by accuracy, simplicity, and scope.'] },
  sen: { title: 'Rights against the group', votes: DOORS, body: [
    '**Amartya Sen** proved this: give two people one private matter each, respect agreement, and always demand an order, and you can be driven into a circle. It is called the **liberal paradox**.',
    '**Robert Nozick** answered that rights are not votes. They *limit* what the group may rank at all. Your front door is never put on the ballot.',
    'A person can believe that some matters are private and that others belong to everybody. The hard part is where to draw the line.'] },
  harsanyi: { title: 'The Chairperson: adding up well-being', plans: true, body: [
    '**John Harsanyi** imagined a Chairperson who judges every plan from a moral point of view. If everybody chooses sensibly between risky options, and the Chairperson respects agreement, then the Chairperson must be adding up well-being, with some **weight** for each person. If everybody is treated alike, the weights are equal.',
    'That does not break Hume\u2019s law. \u201cRespect agreement\u201d and \u201ctreat everybody alike\u201d are moral claims already.',
    '**What to doubt:** whether one person\u2019s 3 can be compared with another\u2019s, whether any disaster can be made up for by good enough odds, and whether some *rights* may never be outweighed.'] },
  forge7: { title: 'Who should decide about AI?', ref: 'AI 2040, pages 15, 18, and 36, and the International AI Safety Report 2026, page 103', claims: ['clout', 'novote', 'shares', 's_coord'], body: [
    'Everybody asks what should be done. Ask also *who decides*: who has a vote, how much each vote weighs, who sets the order, and what is kept off the ballot.',
    'No method is free of flaws. That is a reason to choose openly. It is not a reason to let the strongest choose for everybody.'] },
  sure8: { title: 'The pull of a sure thing', grid: 'tick1', body: [
    'Most people take a sure 3,000 coins over an 80 in 100 chance of 4,000. Then, when both chances are cut to a quarter, most of them switch to the larger prize. Daniel Kahneman and Amos Tversky called this pull the **certainty effect**.',
    'It breaks the **independence** rule: whatever is the *same* in both options should not change which one you prefer.',
    'In the table below, the middle column is the same for both rows. It should not matter. But it is what makes one row a sure thing.'] },
  tiny8: { title: 'Tiny chances', body: [
    'We feel the difference between 45 and 90 chances in 100. We barely feel the difference between 1 and 2 in a thousand, though both pairs are twice as much. One in a million and one in a billion feel alike, and one is a thousand times larger.',
    'So when chances are tiny, we ignore them and look only at the prize, or only at the danger.',
    '**Small dangers add up.** Something that goes wrong 1 time in 100 is an even bet after about 69 tries.'] },
  frame8: { title: 'Gain or loss: the frame around a choice', body: [
    'Given 1,000 coins and then a chance to *win*, most people play it safe. Given 2,000 and then a chance to *lose*, most people gamble. The final results are the same. This is the **reflection effect**.',
    'We judge by gains and losses from where we stand, and not by where we end up. So whoever chooses the starting point can move our choice.',
    '**Real life:** say it both ways. \u201c90 in 100 live\u201d and \u201c10 in 100 die\u201d are one fact.'] },
  prospect: { title: 'Prospect theory: two curves', curves: true, body: [
    'Kahneman and Tversky explained all of this with two bent curves. **Chances:** tiny ones feel larger than they are, and middling and large ones feel smaller. **Coins:** we count from a starting point, each extra coin matters a little less, and a loss hurts more than an equal gain pleases.',
    'It is a **descriptive** theory. It says how people do choose. As advice, it is poor: somebody who follows it can be led by words, and can be talked into losing trades.'] },
  ring8: { title: 'Likes that go in a circle', body: [
    'Some people prefer A to B, B to C, and C to A. In one study with lotteries, about 22 in 100 people did. It can happen when things are compared on several points at once, just as a group can go in a circle by voting.',
    'Such a person can be turned into a **money pump**: they pay a little for each trade, and end up where they began, only poorer.',
    'Whether everybody *has* a preference between any two things is hard to test. If you choose tea half the time, do you like both equally, or do you not know?'] },
  can8: { title: '\u201cOught\u201d implies \u201ccan\u201d', body: [
    'That most people break a rule does not show that the rule is wrong. That is Hume\u2019s law again. But nobody has a duty to do the impossible, so if people truly *could not* follow a rule, that would count against it. The studies show only that people often *do not*.',
    '**Bounded rationality** asks what is wise for minds with little time, little memory, and a great deal of noise.',
    'People find dangers harder to accept when they are new, unnatural, forced on them, or able to strike many at once. That tells you how a danger *feels*. It does not tell you how large it is.'] },
  forge8: { title: 'How the danger of AI feels', ref: 'AI 2040, pages 57 and 82, and the International AI Safety Report 2026, page 76', claims: ['onepercent', 'dissent', 'p_forever'], body: [
    'Two pulls work against each other. \u201cOnly 1 in 100\u201d feels like nothing each time, and the times add up. But AI is also new, strange, and not of our choosing, and that makes *any* danger feel larger.',
    'So a feeling cannot settle the question, in either direction. Say it both ways, add up the series, and look at the whole range of what experts say.'] },
};
