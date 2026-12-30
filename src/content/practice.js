// Fresh puzzles for wandering monsters, one builder for each idea.
import { makeNash, makeBothMix, makeClash, makeHawks, makeChain, makeStuck, makeThree, makeTurns, makeSaddle, makeNoSaddle, makeMix, makeGrid, makeDominant, makeLopsidedDilemma, rng } from '../theory/generate.js';
import { matchedValue, patience, bestSplit, mixed2x2 } from '../theory/solver.js';
import { GRIDS, RULES } from './codex.js';
import { frac } from '../battle/more.js';
import { rankView } from '../battle/votes.js';
import { champion, circle, majority, totals, best } from '../theory/votes.js';
import { once } from '../theory/prospect.js';
import { num } from '../battle/gridview.js';

const TALES = [
  { a: 'Your village', b: 'The next village', n: ['Fish heavily', 'Fish lightly'] }, { a: 'Your guild', b: 'The rival guild', n: ['Shout', 'Stay calm'] },
  { a: 'Your farm', b: 'The next farm', n: ['Take extra water', 'Take a fair share'] }, { a: 'Your inn', b: 'The other inn', n: ['Open all night', 'Close at dusk'] },
  { a: 'Your ship', b: 'The other ship', n: ['Full sail', 'Half sail'] }, { a: 'Your tower', b: 'The far tower', n: ['Build higher', 'Stop building'] },
];
const dress = (g, t) => ({ ...g, who: [t.a, t.b] });
export const random = () => rng(Math.floor(Math.random() * 2 ** 31));

export const TALKS = [
  { ask: 'Two farms share a well. For each, taking extra water is better whatever the other does. They shake hands on fair shares, once, with no one to enforce it. What do two clear-headed farmers do?', good: 'Both take extra water', bad: [['Both keep the handshake', 'The handshake moved no numbers. Taking extra still pays each of them more.'], ['Only the greedier one takes extra', 'Greed is not the cause. Taking extra is the better choice for *both* of them.']], why: 'Nothing enforces the handshake, so taking extra is still better for each, whatever the other does.' },
  { ask: 'Which of these would really change a one-time dilemma?', good: 'A fine that is always collected from anyone who breaks the deal', bad: [['A second meeting to repeat the promise', 'Repeating a promise still moves no numbers.'], ['A reminder that both would be better off', 'Both already know that. Knowing it does not change either one\u2019s best choice.']], why: 'A fine that is really collected lowers the reward for breaking the deal. New numbers, new game.' },
  { ask: 'A guild master says: \u201cIf only our members were *more* rational, they would escape the dilemma.\u201d Is that right?', good: 'No. Clear thinking is what leads them there', bad: [['Yes. Clever people always find the best ending', 'Each is already choosing well for themselves. That is exactly how they land in the poor ending.'], ['Yes, if they also trust each other', 'Even with full trust that the other will cooperate, not cooperating still pays more.']], why: 'In a dilemma each player reasons correctly. The trouble is the pattern of the numbers.' },
  { ask: 'Someone objects: \u201cBut if I betray my partner, their friends will take revenge!\u201d What should a Strategist say?', good: 'Then the numbers are different, so it is a different game', bad: [['Revenge is not rational, so ignore it', 'If revenge would really happen, it matters to you. It belongs in the numbers.'], ['It makes no difference to the dilemma', 'It would. If betrayal costs enough, it stops being the better choice.']], why: 'Anything a player truly cares about belongs in the grid. Add revenge and the grid may no longer be a dilemma.' },
];
const pickOf = (t, skill) => ({ k: 'pick', skill, ask: t.ask, why: t.why, options: [{ t: t.good, ok: true, say: t.why }, ...t.bad.map(([x, say]) => ({ t: x, say }))] });

/** Everyday cases for sorting by kind. */
const ASK = {
  gain: ['If one side gains, does the other lose exactly as much?', ['Yes: win-lose', 'No: both can gain or lose']], bind: ['Can a deal between them be enforced?', ['Yes: cooperative', 'No: noncooperative']],
  know: ['When choosing, do they know what the other has just done?', ['Yes: taking turns', 'No: hidden moves']], many: ['How many players?', ['Two', 'More than two']], again: ['Is it played once or repeated?', ['Once', 'Again and again']],
};
export const CASES = [
  ['**Chess.** Two players, one board, everything in plain sight.', { gain: [0, 'One side\u2019s win is the other\u2019s loss.'], know: [0, 'Each move is made in full view, so chess even has perfect information.'], many: [0, 'Two players.'] }],
  ['**Rock, paper, scissors,** a single round. Both hands open together.', { gain: [0, 'One wins exactly what the other loses.'], know: [1, 'Neither knows the other\u2019s hand until both are shown.'], again: [0, 'A single round is played once.'] }],
  ['**The valley road.** Every morning, hundreds of carters choose between their own cart and the shared wagon.', { gain: [1, 'In a jam everyone loses. On a clear road everyone gains.'], many: [1, 'Every carter is a player.'], again: [1, 'They choose anew each morning.'] }],
  ['**Rowan and Colm** in separate cells, choosing whether to confess.', { gain: [1, 'Both can lose ten years, or both only two.'], know: [1, 'They choose apart, without knowing.'], bind: [1, 'No promise between them can be enforced.'] }],
  ['**Two cart-makers.** One sets discounts on odd days, the other on even days, after seeing the latest offer.', { know: [0, 'Each reacts to what the other has just done.'], many: [0, 'Two firms, however many people work there.'], again: [1, 'It goes on day after day.'] }],
  ['**Two guilds** sign a contract, and the town court will hold them to it.', { bind: [0, 'The court enforces it. That is what *cooperative* means here.'], many: [0, 'Each guild chooses as one, so there are two players.'], gain: [1, 'A good contract leaves both better off.'] }],
];
export const sortCase = ([text, a], skill) => ({ k: 'sort', skill, ask: 'What kind of game is this?', text, items: Object.entries(a).map(([k, [ok, why]]) => ({ q: ASK[k][0], opts: ASK[k][1], ok, why })) });
const POT = [['Wren', 'Ash'], ['Mason', 'Baker'], ['Fox', 'Crow']], TRIO = ['Red', 'Blue', 'Green'], TRIO_OPTS = [['A', 'B'], ['F', 'G'], ['X', 'Y']];

const choice = (skill, ask, right, wrong, why, extra = {}) => ({ k: 'pick', skill, ask, why, options: [{ t: right, ok: true, say: why }, ...wrong.map(([t, say]) => ({ t, say }))], ...extra });
const apart = (r, right, list) => r.shuffle([...new Set(list)].filter(x => x !== right)).slice(0, 2);
const KIND_SAY = {
  dilemma: '**A dilemma.** One option is always better for each, yet both would gain if both did the opposite.', trust: '**A problem of trust.** Both boxes on the matching corners are steady, and one is better for *both*.',
  chicken: '**A game of nerve.** The steady boxes are the ones where they do different things, and doing the bold thing together is worst.', clash: '**A clash of wishes.** Matching is steady, but each side prefers a different match.',
};
const KIND_ASK = { dilemma: 'Which one is a prisoner\u2019s **dilemma**?', trust: 'Which one is a problem of **trust**, like the stag hunt?', chicken: 'Which one is a game of **nerve**, like the carts?', clash: 'Which one is a **clash of wishes**, like the festival?' };
export const SAYINGS = [
  ['The careless foundry made more money than the careful one.', 0, 'A claim about what happened. You could check the books.'], ['The careless foundry should be closed.', 1, '\u201cShould\u201d: this says what ought to be done.'],
  ['Two clear-headed bargainers would split the prize evenly.', 0, 'A claim about what such people *would* do. It says nothing yet about what is fair.'], ['An even split is the fair one.', 1, '\u201cFair\u201d is a judgment of right and wrong.'],
  ['Hawks make up a fifth of the flock.', 0, 'You could count them.'], ['It is wrong to break a promise, even when it pays.', 1, '\u201cWrong\u201d: a moral claim, whatever the numbers say.'],
  ['Most people keep promises when someone is watching.', 0, 'A claim about behavior, true or false.'], ['Nobody may be made to carry a risk they never agreed to.', 1, '\u201cMay\u201d here means what is permitted: a moral claim.'],
  ['If you want to win, let the die choose.', 0, 'It says what works *if* you have that aim. It does not say that you ought to have it.'], ['We owe something to people who are not yet born.', 1, '\u201cOwe\u201d: a claim about duty.'],
];
export const oughtSort = (r, list = SAYINGS, n = 4) => ({ k: 'sort', skill: 'ought', ask: 'Fact or value? Decide for each line.', items: r.shuffle(list).slice(0, n).map(([q, ok, why]) => ({ q, opts: ['About what is so', 'About what ought to be'], ok, why })) });

/** Two puzzles that look exactly alike until they are worked out: one can be solved by crossing out, and the other cannot. */
const CAN = 'Can this grid be solved by crossing out? If so, where does it end? If not, say so. (Ties do not count.)';
export const solvable = () => ({ k: 'solve', skill: 'chain', open: true, ask: CAN, make: () => makeChain(random()) });
export const stuck = () => ({ k: 'solve', skill: 'chain', open: true, ask: CAN, make: () => makeStuck(random()), stuckSay: 'Right. Every option does better against something, so crossing out cannot begin.' });

const TRIOS = [['Mill', 'Barn', 'Inn'], ['Bread', 'Soup', 'Pie'], ['Harp', 'Drum', 'Flute'], ['Owl', 'Fox', 'Hare']], VOICES = [['Kit', 'Lou', 'Max'], ['Pim', 'Rae', 'Sol'], ['Una', 'Vic', 'Wes']], ORDERS = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'];
/** Three voters and three options. About four in ten go in a circle, so that nobody can guess. */
export function makeBallot(r) {
  const [a, b, c] = r.shuffle(r.pick(TRIOS)), who = r.pick(VOICES), want = r.next() < .4;
  for (;;) { const voters = who.map(name => ({ name, order: r.pick(ORDERS) })); if (circle(voters) === want && new Set(voters.map(v => v.order)).size > 1) return { voters, names: { a, b, c } }; }
}
/** Ways of deciding, and the one fair rule that each of them breaks. */
const METHODS = [
  ['The oldest member\u2019s list always becomes the group\u2019s list.', 0, 'Only one person counts.'], ['Whatever the queen prefers, the country prefers.', 0, 'The queen\u2019s list always wins.'],
  ['The group votes on pairs, and sometimes ends up with A over B, B over C, and C over A.', 1, 'A circle is not an order.'], ['On hard questions, the method gives no list at all.', 1, 'The group is left without an order.'],
  ['The old plan always stays first, even when everybody prefers the new one.', 2, 'Everybody agrees, and the group ignores it.'], ['The group\u2019s list was carved in stone long ago, and nobody\u2019s wishes can change it.', 2, 'Even if everybody agreed, the list would stay the same.'],
  ['Moving a hopeless third plan up or down can swap the first two.', 3, 'The order of two plans hangs on a third one.'], ['When a new candidate enters, some voters\u2019 points shift, and the leader falls behind, though nobody changed their mind about the first two.', 3, 'A newcomer decided a contest between two others.'],
];
const ruleQ = ([text, k, why]) => ({ k: 'pick', skill: 'rules', keep: true, ask: `\u201c${text}\u201d Which fair rule does that break?`, why, options: RULES.map((t, i) => ({ t, ok: i === k, say: i === k ? `Yes. ${why}` : ['That rule is about one person always getting their way.', 'That rule is about ending with a proper list, with no circles.', 'That rule is about what happens when *everybody* agrees.', 'That rule is about a third option changing the order of two others.'][i] })) });

/** Everyday cases, and the pull at work in each. */
export const PULLS = ['The pull of a sure thing', 'A tiny chance, misjudged', 'Gain or loss: the frame', 'Likes that go in a circle'];
const PULL_CASES = [
  ['A trader turns down a 95 in 100 chance of 1,000 coins, and takes 800 for certain. When the chances are 19 in 100 and 20 in 100 instead, she goes for the 1,000.', 0, 'Both chances were cut to a fifth. Only the certainty was lost.'], ['A town pays a fortune to cut a danger from 1 in 100 to zero. It would pay very little to cut it from 11 in 100 to 10.', 0, 'Both cut the danger by the same amount. But \u201czero\u201d feels special.'],
  ['A man buys a ticket with 1 chance in ten million, because \u201cthe prize is twice as big as last week.\u201d The chance had been halved, and he did not notice.', 1, 'Both chances feel like \u201ctiny\u201d, so only the prize was compared.'], ['A sailor is told of a danger of 1 in a million, and then that it is really 1 in a thousand. \u201cStill tiny,\u201d he says.', 1, 'It became a thousand times more likely, and felt the same.'],
  ['Told that a plan \u201csaves 200 of 600 villagers,\u201d the council loves it. Told that \u201c400 of 600 will be lost,\u201d the council hates it.', 2, 'It is one plan, described twice.'], ['A gambler who is 50 coins down makes a wild bet to get back to zero. On a day when she is 50 up, she would never make it.', 2, 'She judges the bet by where she started, and not by where it leads.'],
  ['A buyer likes the red cart better than the blue, the blue better than the green, and the green better than the red. A seller keeps offering him trades.', 3, 'He can be led around forever, paying each time.'], ['A cook prefers soup to pie, and pie to fish. Offered fish or soup, he takes the fish.', 3, 'Soup over pie, pie over fish, and fish over soup.'],
];
const pullQ = ([text, k, why]) => ({ k: 'pick', skill: 'pulls', keep: true, ask: `${text} *Which pull is at work?*`, why, options: PULLS.map((t, i) => ({ t, ok: i === k, say: i === k ? `Yes. ${why}` : ['Is anything *certain* here, or cut to zero?', 'Is somebody treating two very small chances as if they were alike?', 'Is the same result being described, or felt, in two ways?', 'Try to put the likes in order, from best to worst. Can you?'][i] })) });
const coins = x => x.toLocaleString('en-US');

export const BUILD = {
  same(r) {
    // The first choice is given. The second pair is the first with both chances cut in the same proportion.
    const [p, k] = r.pick([[80, 4], [80, 5], [90, 2], [75, 5], [60, 4], [90, 10], [50, 5]]), big = r.pick([400, 600, 1000, 1500]), small = r.pick([.5, .6, .75]) * big, sure = r.next() < .5, first = 100 / k, second = p / k;
    const A = `The ${first} in 100 chance of ${coins(small)}`, B = `The ${second} in 100 chance of ${coins(big)}`, why = `Both chances were cut in the same proportion: 100 to ${first}, and ${p} to ${second}. So the second pair is the first one, behind a door that opens 1 time in ${k}.`;
    return [{ k: 'pick', skill: 'same', keep: true, ask: `Somebody would rather have **${sure ? `${coins(small)} coins for sure` : `a ${p} in 100 chance of ${coins(big)} coins`}** than ${sure ? `a ${p} in 100 chance of ${coins(big)}` : `${coins(small)} for sure`}. Which of these fits that choice?`, why, hints: ['Divide each new chance by the old one. What do you get?', why], options: [[A, sure], [B, !sure], ['Neither. The two pairs have nothing to do with each other', false]].map(([t, ok]) => ({ t, ok, say: ok ? `Yes. ${why}` : why })) }];
  },
  risks(r) {
    const [p, n] = r.pick([[1, 10], [1, 50], [1, 100], [2, 20], [2, 50], [5, 10], [5, 20], [10, 5], [10, 10], [20, 5]]), right = Math.round(100 * once(p / 100, n)), wrong = [...new Set([p, Math.min(100, p * n), 100 - right, Math.round(right / 3)])].filter(x => Math.abs(x - right) > 3).slice(0, 3), why = `Staying safe every time has a chance of ${100 - p} in 100, multiplied by itself ${n} times. That leaves about ${100 - right} in 100. So the chance of at least one failure is about ${right} in 100.`;
    return [{ k: 'pick', skill: 'risks', ask: `Something goes wrong **${p} time${p === 1 ? '' : 's'} in 100**. You do it **${n} times**. About how likely is it to go wrong at least once?`, why, hints: ['It is more than one try\u2019s chance, and a little less than all the tries added up.', why], options: [right, ...wrong].map(x => ({ t: `About ${x} in 100`, ok: x === right, say: x === right ? `Yes. ${why}` : x === p ? `That is the chance for *one* try. ${why}` : x === Math.min(100, p * n) ? `Adding the chances goes too far, because it counts some failures twice. ${why}` : why })) }];
  },
  pulls: Object.assign(r => [pullQ(r.pick(PULL_CASES))], { three: r => r.shuffle([0, 1, 2, 3]).slice(0, 3).map(k => pullQ(r.pick(PULL_CASES.filter(c => c[1] === k)))) }),
  nash(r) { const n = r.pick([1, 2, 2]); return [{ k: 'nash', skill: 'nash', make: () => makeNash(random(), n) }]; },
  names(r) {
    const kinds = r.shuffle(['dilemma', 'trust', 'chicken', 'clash']).slice(0, 3), want = r.pick(kinds), t = r.pick(TALES), who = { a: 'Row', b: 'Col' };
    return [{ k: 'grids', skill: 'names', ask: KIND_ASK[want], grids: kinds.map(k => dress(k === 'clash' ? makeClash(r, t.n) : makeGrid(k, r, t.n), who)), ok: kinds.indexOf(want), say: kinds.map(k => KIND_SAY[k]), why: 'Star the best replies. Are the steady boxes on matching choices, on different choices, or is there only one? Then ask who likes which.' }];
  },
  trust(r) {
    const [a, b] = r.pick([[10, 2], [20, 5], [12, 4], [10, 4], [8, 6], [30, 10], [25, 5]]), right = frac(b / a), w = apart(r, right, [frac(1 - b / a), '1/2', '1/3', '3/5', '1/10']);
    return [choice('trust', `Together: ${a} each. Alone and safe: ${b}. Trying the big thing alone: 0. How sure must you be of the other before the big thing is better on average?`, `More than ${right}`, w.map(x => [`More than ${x}`, `Compare averages. The big thing gives ${a} \u00d7 your chance. The safe thing gives ${b}. When are they level?`]), `The big thing averages ${a}p and the safe thing gives ${b}. They are level at p = ${b}/${a}${right === `${b}/${a}` ? '' : ` = ${right}`}.`)];
  },
  both() { return [{ k: 'mix', skill: 'both', make: () => makeBothMix(random()) }]; },
  bargain(r) {
    for (;;) {
      const n = r.pick([60, 80, 100]), cut = [n * .25, n * .5, n * .75], bend = r.pick([1, 1, .5]), val = cut.map(x => [x, Math.round((n - x) ** bend * (bend === 1 ? 1 : 10))]), i = bestSplit(val), p = val.map(([x, y]) => x * y); if (p.filter(x => x === p[i]).length > 1) continue;
      return [choice('bargain', `Three ways to split ${n} coins. The numbers show how much each split is *worth* to the two people. Which would Nash choose?`, `Worth ${val[i][0]} and ${val[i][1]}`, val.map((v, k) => [v, k]).filter(x => x[1] !== i).map(([v]) => [`Worth ${v[0]} and ${v[1]}`, `Multiply the two values: ${v[0]} \u00d7 ${v[1]} = ${v[0] * v[1]}. Is there a split with a larger product?`]), `Multiply each pair: ${val.map(v => `${v[0]} \u00d7 ${v[1]} = ${v[0] * v[1]}`).join(', ')}. The largest product wins.`)];
    }
  },
  repeat(r) {
    const [A, C] = r.pick([[4, 1], [5, 1], [3, 2], [4, 2], [5, 2], [6, 2], [5, 4], [10, 3]]), right = frac(patience(A, C)), w = apart(r, right, [frac(C / A), '1/2', '2/3', '1/4', '9/10', '1/5']);
    return [choice('repeat', `A game that goes on and on. Cheating once earns ${A}, then nothing ever again. Keeping faith earns ${C} every round. How likely must another round be for faith to hold?`, `At least ${right}`, w.map(x => [`At least ${x}`, `Use 1 \u2212 B/A, where A = ${A} is the prize for cheating and B = ${C} is the reward for faith.`]), `1 \u2212 ${C}/${A} = ${right}. At that chance, faith is worth ${C} \u00f7 (1 \u2212 p) = ${A}, just as much as cheating.`)];
  },
  ess(r) {
    const g = { ...makeHawks(r), who: ['One', 'Other'] }, q = mixed2x2(g).q, right = frac(q), w = apart(r, right, [frac(1 - q), '1/2', '1/3', '2/3', '1/10', '1']);
    return [choice('ess', 'Hawks and doves share a marsh. What share of hawks is stable?', right, w.map(x => [x, `At that share, work out the average for a hawk and for a dove. One of them would do better, and so would spread.`]), `At a share of ${right}, hawks and doves do equally well: ${num(+(q * g.cells[0][0][0] + (1 - q) * g.cells[0][1][0]).toFixed(2))} each.`, { grid: g })];
  },
  ought(r) { return [oughtSort(r)]; },
  vote(r) {
    const d = makeBallot(r), w = champion(d.voters), all = ['a', 'b', 'c'], why = `Count heads: ${[['a', 'b'], ['b', 'c'], ['c', 'a']].map(([x, y]) => (majority(d.voters, x, y) > 0 ? `${d.names[x]} beats ${d.names[y]}` : `${d.names[y]} beats ${d.names[x]}`)).join(', ')}.`;
    return [{ k: 'pick', skill: 'vote', keep: true, node: () => rankView(d), ask: 'Every pair is put to a majority vote. Which one beats both of the others?', why, options: [...all.map(x => ({ t: d.names[x], ok: x === w, say: why })), { t: 'None. It goes in a circle', ok: w === null, say: why }] }];
  },
  rules: Object.assign(r => [ruleQ(r.pick(METHODS))], { pair: r => { const [a, b] = r.shuffle([0, 1, 2, 3]); return [a, b].map(k => ruleQ(r.pick(METHODS.filter(m => m[1] === k)))); } }),
  group(r) {
    const who = r.pick(VOICES), rows = ['Plan 1', 'Plan 2', 'Plan 3'], worst = r.next() < .5;
    for (;;) {
      const cells = rows.map(() => who.map(() => r.int(0, 10))), sum = totals(cells), low = cells.map(l => Math.min(...l)), a = best(sum), b = best(low); if (a.length > 1 || b.length > 1 || a[0] === b[0]) continue;
      const k = worst ? b[0] : a[0], why = worst ? `The lowest number in each row: ${low.map((n, i) => `${rows[i]} ${n}`).join(', ')}.` : `Each row added up: ${sum.map((n, i) => `${rows[i]} ${n}`).join(', ')}.`;
      return [{ k: 'pick', skill: 'group', keep: true, grid: { rows, cols: who, plain: true, single: true, who: ['You', 'They'], note: 'Each number is how well that person would do.', cells: cells.map(l => l.map(n => [n, 0])) }, ask: worst ? 'Which plan is best for *whoever ends up worst off*?' : 'If everybody counts the same, which plan has the largest *total*?', why, options: rows.map((t, i) => ({ t, ok: i === k, say: `${why}${i !== k && i === (worst ? a[0] : b[0]) ? (worst ? ' That plan has the largest total, but look for the row whose lowest number is highest.' : ' That plan is best for the worst-off, but add up the whole row.') : ''}` })) }];
    }
  },
  stakes(r) {
    const [what, gain, bad] = r.pick([['A captain can sail tonight, before the storm has passed, or wait for morning', 'sailing tonight', 'the ship is lost'], ['A builder can open a bridge today, or test it for a month first', 'opening today', 'the bridge falls'], ['A healer can use a new medicine now, or finish the trials first', 'using it now', 'it harms the village']]), g = r.pick([1, 2, 3]), n = r.pick([10, 20, 25, 50]), loss = g * (n - 1), at = `1 in ${n}`;
    const why = `At ${at}, the gains and losses cancel out: ${n - 1} good results at ${g} make ${loss}, and one bad result loses ${loss}.`;
    return [{ k: 'pick', skill: 'stakes', ask: `${what}. If all goes well, ${gain} gains **${g}**. If ${bad}, it loses **${loss}**. How likely can that be before waiting is the better bet?`, why, hints: [`Imagine doing it ${n} times, with one bad result. What is won, and what is lost?`],
      options: [[at, true, `Yes. ${why}`], ['1 in 2', false, `Far too likely. Half the time you would win ${g}, and half the time you would lose ${loss}. ${why}`], [`1 in ${n * 4}`, false, `It would have to be rarer than it needs to be. ${why}`]].map(([t, ok, say]) => ({ t, ok, say })) }];
  },
  kinds(r) { return [sortCase(r.pick(CASES), 'kinds')]; },
  chain(r) { return [r.next() < .6 ? solvable() : stuck()]; },
  three() { return [{ k: 'three', skill: 'three', ask: 'Three rulers. Cross out beaten options until one ending is left.', make: () => makeThree(random(), TRIO, TRIO_OPTS) }]; },
  turns(r) { const who = r.pick(POT); return [{ k: 'turns', skill: 'turns', ask: 'Work backward. Who ends the game, and when?', make: () => makeTurns(random(), who) }]; },
  minimax(r) { return [r.next() < .65 ? { k: 'minimax', skill: 'minimax', ask: 'Is there a steady box? Prove it.', make: () => makeSaddle(random()) } : { k: 'minimax', skill: 'minimax', ask: 'Is there a steady box? Prove it.', make: () => makeNoSaddle(random()) }]; },
  mix() { return [{ k: 'mix', skill: 'mix', make: () => makeMix(random()) }]; },
  read(r) {
    const t = r.pick(TALES), g = dress(makeDominant(r, t.n), t), i = r.int(0, 1), j = r.int(0, 1), side = r.int(0, 1);
    const right = g.cells[i][j][side], all = [...new Set(g.cells.flat(2))].filter(n => n !== right), other = r.shuffle(all).slice(0, 2);
    const flip = g.cells[i][j][1 - side];
    if (flip !== right && !other.includes(flip)) other[0] = flip;
    return [{ k: 'pick', skill: 'read', grid: g, ask: `${t.a} chooses **${t.n[i].toLowerCase()}**. ${t.b} chooses **${t.n[j].toLowerCase()}**. What does ${side ? t.b.toLowerCase() : t.a.toLowerCase()} get?`, why: `Find the row **${t.n[i]}** and the column **${t.n[j]}**. The ${side ? 'second' : 'first'} number is for ${side ? 'the column' : 'the row'} player.`,
      options: [right, ...other].map(n => ({ t: num(n), ok: n === right, say: n === right ? `Yes: row **${t.n[i]}**, column **${t.n[j]}**, ${side ? 'second' : 'first'} number.` : n === flip ? 'That is the other side\u2019s number. The first number is for the row player, the second for the column player.' : 'That number is in a different box. Find the row first, then the column.' })) }];
  },
  reply(r) { const t = r.pick(TALES), g = dress(makeGrid(r.pick(['trust', 'chicken', 'dilemma', 'restraint']), r, t.n), t), s = r.pick(['row', 'col']); return [0, 1].map(given => ({ k: 'reply', skill: 'reply', grid: g, side: s, given })); },
  dominant() { return [{ k: 'solve', skill: 'dominant', make: () => { const r = random(), t = r.pick(TALES); return dress(makeDominant(r, t.n), t); } }]; },
  dilemma(r) {
    const t = r.pick(TALES), kinds = r.shuffle(['dilemma', ...r.shuffle(['trust', 'chicken', 'restraint', 'push']).slice(0, 2)]);
    const SAY = { dilemma: 'Yes. Each has an option that is always better, and both would gain if both did the opposite.', trust: 'Not this one. The best reply changes with what the other side does, so no option is always better.', chicken: 'Not this one. Here each wants to do the *opposite* of the other, so no option is always better.', restraint: 'Each does have an always-better option here. But it leads to the ending both like best, so there is no dilemma.', push: 'Each does have an always-better option here. But both doing the opposite would be *worse* for them, so there is no dilemma.' };
    return [{ k: 'grids', skill: 'dilemma', ask: 'Which one is a prisoner\u2019s dilemma?', grids: kinds.map(k => dress(makeGrid(k, r, t.n), { a: 'Row', b: 'Col' })), ok: kinds.indexOf('dilemma'), say: kinds.map(k => SAY[k]), why: 'Check two things. Does each side have an option that is better whatever the other does? Would *both* be better off if both did the opposite?' }];
  },
  talk(r) { return [pickOf(r.pick(TALKS), 'talk')]; },
  mirror(r, forced) {
    const pc = forced || r.pick([80, 90, 60]), m = pc / 100, g = GRIDS.cells, a = +matchedValue(g, 0, m).toFixed(2), b = +matchedValue(g, 1, m).toFixed(2), silent = b > a;
    return [{ k: 'pick', skill: 'mirror', grid: g, view: { caption: false }, keep: true, ask: `The other prisoner matches your choice ${pc} times in 100. Which choice has the better *average*?`, hints: [`Confessing: ${m} \u00d7 \u221210 plus ${+(1 - m).toFixed(2)} \u00d7 \u22121.`, `Silence: ${+(1 - m).toFixed(2)} \u00d7 \u221220 plus ${m} \u00d7 \u22122.`],
      why: `Confessing averages ${num(a)}. Silence averages ${num(b)}.`, options: [['Confess', !silent], ['Stay silent', silent]].map(([t, ok]) => ({ t, ok, say: `Confessing averages **${num(a)}** and silence averages **${num(b)}**, so ${silent ? 'silence' : 'confessing'} is better on average.${ok ? '' : ' Weigh each result by how often it happens.'}` })) }];
  },
};
export const makeThreeGame = () => makeThree(random(), TRIO, TRIO_OPTS);
export { makeLopsidedDilemma, makeChain, dress, TALES };
