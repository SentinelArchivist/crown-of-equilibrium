// Written questions and set puzzles, plus the riddles before and after each region.
// The keys are only labels that saves depend on. docs/COVERAGE.md explains them; players see the titles.
import { grid } from '../theory/solver.js';
/** A table for a riddle. `mine` shows one player's results only, with a line saying whose they are. */
const T = (who, rows, cols, text) => ({ ...grid(text), who, rows, cols });
const mine = (note, rows, cols, text) => ({ rows, cols, plain: true, single: true, who: ['You', 'They'], note, cells: text.split('/').map(l => l.trim().split(/\s+/).map(n => [+n, 0])) });
/** Everybody's ranking, for riddles about voting. */
const ranks = (names, ...voters) => ({ names, voters: voters.map(v => { const [name, order] = v.split(' '); return { name, order }; }) });
const lake = (who, a, b, text) => T(who, [a, b], [a, b], text);
export const EXERCISES = {
  '11.1': {
    title: 'Why talking changes nothing',
    ask: 'You are a clear-headed player in a dilemma that will be played *once*. Before choosing, you may meet the other player and talk for as long as you like. Explain why the ending will be the same as if you had never met.',
    model: 'No agreement here can be enforced. Whatever we promise, when I choose I still do better by confessing if they stay silent, and still do better by confessing if they confess. Confessing beats silence either way, so the talk changes nothing. The same is true for them, so we both confess.',
    checks: ['I said the promise cannot be enforced (it is not binding).', 'I said confessing is better *whatever* the other player does.', 'I said the same reasoning holds for the other player.'],
  },
  '11.3': {
    title: 'Your choice as evidence',
    grid: 'cells',
    ask: 'Some thinkers say this dilemma is really the mirror problem in disguise. Take someone who treats their *own choice as evidence* of what the other player will do. Would they advise you to confess? What does their answer depend on?',
    model: '**It depends on how strong the evidence is, and on what is at stake.** Suppose that the other player matches my choice 90 times in 100. Then silence averages \u22123.8 and confessing \u22129.1, so they would advise silence. At 60 in 100, silence averages \u22129.2 and confessing \u22126.4, so they would advise confessing. With these years, the tipping point is about 70 in 100, and other years would move it. If two players are truly alike and in the same position, the match may be very strong, and that is why some say that this person stays silent. Someone who asks only what their choice *causes* confesses at any match, because their choice cannot change the other\u2019s.',
    checks: ['I said that it depends on how strong the evidence is (how often our choices match).', 'I said that it depends on the stakes: how much better or worse each ending is.', 'I said that strong evidence points to silence, and weak evidence to confessing.', 'I kept two things apart: what my choice is a *sign* of, and what it *causes*.'],
  },
  '11.2': { title: 'Four slabs: can they be solved?', calc: true, task: 'Four grids: can each be solved by crossing out beaten options?', answer: 'Slab 1: R2, C1. Slab 2: R3, C2. Slab 3: it cannot be solved. Slab 4: R2, C3.' },
  '11.4': { title: 'The big win-lose board', calc: true, task: 'Solve a four-by-four win-lose grid with the lowest-and-highest test.', answer: 'R3, C1, worth 800.' },
  '11.5': {
    title: 'What \u201cnoncooperative\u201d means',
    ask: 'A game is called *noncooperative* when the players cannot make enforceable deals. Why not simply say that a noncooperative game is one in which the players do not cooperate?',
    model: 'Because players may cooperate even when no deal could be enforced, simply because it suits each of them. Sailors on a leaking ship will all bail water without a contract. So whether people *do* cooperate is one question, and whether deals *can be enforced* is another. The name is about the second.',
    checks: ['I said people sometimes cooperate without any enforceable deal.', 'I gave an example, or said it can be in each one\u2019s own interest.', 'I said the term is about enforcement, not about behavior.'],
  },
  '11.6': { title: 'The scoreboard: four duels', calc: true, task: 'Four win-lose grids: which have a steady box?', answer: 'First: R2, C1. Second: R2, C2. Third: none. Fourth: R1, C3.' },
  '11.7': { title: 'Three moves, one steady mix', calc: true, task: 'Find the steady mixes in a three-by-three win-lose grid.', answer: 'Each side plays each option with chance 1/3.' },
  '11.8': { title: 'Setting the mix when x is unknown', calc: true, task: 'Find the steady mixes when the numbers are 4x, x over 2x, 3x.', answer: 'Row: 1/4 and 3/4. Col: 1/2 and 1/2. The size of x makes no difference.' },
  '11.9': {
    title: 'Is a game a choice under uncertainty?',
    ask: 'When you choose alone under uncertainty, the world might turn out one way or another. If you can give each way a chance, that is choosing under *risk*. If you cannot, it is choosing under *ignorance*. In what sense, if any, is a game just another such choice?',
    model: 'I must move without knowing the other player\u2019s move, so I can treat their move as the uncertain state of the world: risk if I can put chances on it, ignorance if I cannot. Usually those chances do not depend on what I choose. The mirror problem shows that sometimes they do. Some thinkers conclude from this that game theory and the theory of single choices are not deeply different.',
    checks: ['I treated the other player\u2019s move as the unknown state of the world.', 'I used risk (chances known) and ignorance (chances unknown).', 'I noted that the chances may depend on my own choice, as in the mirror problem.'],
  },
  '11.10': { title: 'The two Nocks', calc: true, task: 'Your opponent thinks clearly with chance 70 percent, and otherwise tries to do as badly as possible. What should Row play?', answer: 'R2. It is right against both: the ending is (R2, C3) with a clear-headed Col and (R2, C2) with the other.' },
  '12.1': { title: 'Two standing stones', calc: true, task: 'Find every steady box in two small grids.', answer: 'One stone: R2, C2 only. The other: R1, C1 and R2, C2.' },
  '12.2': { title: 'The nine-box stone', calc: true, task: 'Find every steady box in a three-by-three grid.', answer: 'R1, C2 and R3, C1.' },
  '12.3': { title: 'A coordination game', calc: true, task: 'What is a coordination game, and where are the steady boxes in this one?', answer: 'A game with several steady pure boxes, where both gain by fitting their choices together. Here: R1, C2 and R2, C1.' },
  '12.4': {
    title: 'The option nobody wants',
    ask: 'Nash assumed that adding an option *nobody would pick* cannot change how a prize is shared. Describe a realistic case in which it does.',
    model: 'Two partners are ready to split a profit 50\u201350. Then a third contract is mentioned: 90 for her and 5 for him. Nobody would sign it. But now 50 looks like a large step down from 90 to her, and generous to him, so they settle on 60\u201340. The unused option changed what seemed fair, because people judge an offer by what they compare it with.',
    checks: ['I described a bargain with a clear first agreement.', 'I added an option that nobody would choose.', 'I explained why it still changed the result, for example by changing what looks fair.'],
  },
  '12.5': {
    title: 'Is game theory incomplete?',
    ask: 'Many games have several steady boxes. Does that show that game theory, as we know it, is *incomplete*? Argue your view.',
    model: 'This one is open, so your view may differ. **For:** the theory set out to say what clear-headed players will do, and in a stag hunt it only gives a list. Something is missing: a theory of how one steady box gets chosen. **Against:** perhaps there is no more to say from the numbers alone. The rest depends on history, habit, and what people believe about each other, and those are facts to be found out, not gaps in the theory.',
    checks: ['I said that steadiness alone does not pick one box.', 'I gave a reason for my view.', 'I gave the best reason *against* my view.'],
  },
  '12.6': {
    title: 'Where binding deals come from',
    ask: 'It is sometimes said that cooperative games can be *reduced to* noncooperative ones. What does that mean?',
    model: 'A cooperative game lets players make enforceable deals. But a deal is enforceable only because breaking it brings some cost, such as a fine. If we write the signing, the breaking, and the fine into the game as moves and results, no special \u201cdeals\u201d are left. We have an ordinary noncooperative game in which keeping the deal is each player\u2019s best move. In that sense the noncooperative kind is more basic.',
    checks: ['I said what makes a deal enforceable: a cost for breaking it.', 'I said that this cost can be written into an ordinary grid.', 'I concluded that noncooperative games are the more basic kind.'],
  },
  '12.7': { title: 'Tit for tat, stated exactly', calc: true, task: 'What is an iterated game, and what is tit for tat?', answer: 'The same players play the same game several times, and know it. Tit for tat: cooperate first, then do whatever the other side did last time.' },
  '12.8': { title: 'What \u201cevolutionarily stable\u201d means', calc: true, task: 'What does \u201cevolutionarily stable\u201d mean, and what sort of theory is this?', answer: 'Newcomers playing anything else cannot take over. The theory is descriptive: it says what tends to happen.' },
  '12.9': { title: 'Boxes and odds', calc: true, task: 'Find every steady box and mix in two grids.', answer: 'First grid: R1, C2; R2, C1; and both playing their first option with chance 1/3. Second grid: only a mix, R1 with chance 1/4 and C1 with chance 2/5.' },
  '12.10': { title: 'Must animals think?', calc: true, task: 'Does evolutionary game theory assume that animals and plants think clearly?', answer: 'No. It needs only that they behave *as the theory says*, whatever the cause.' },
  '12.11': {
    title: 'Two ideas of steadiness',
    ask: 'You have met two ideas of steadiness: Nash\u2019s (nobody gains by switching alone) and the evolutionary one (newcomers cannot take over). Which makes more sense to you? Could each be right in a different place?',
    model: 'This one is open, so your view may differ. One good answer: Nash\u2019s idea suits players who *choose* and can think about each other, such as firms or governments. The evolutionary idea suits large populations where behavior is copied or inherited, and it is stricter, because it also asks whether a steady state survives small disturbances. So the choice depends on what drives behavior in the case at hand: reasoning, or survival and imitation.',
    checks: ['I explained both ideas in my own words.', 'I said which kind of case suits each.', 'I gave a reason, not only a preference.'],
  },
  '12.12': {
    title: 'From facts to right and wrong',
    ask: 'Hume\u2019s law says that no conclusion about right and wrong follows from facts alone. How, then, could anyone link game theory to ethics?',
    model: 'This one is open, so your view may differ. One way is to add an openly moral premise, a bridge, such as \u201cwhatever clear-headed people would agree to ought to be done\u201d. Then a moral conclusion can follow without breaking Hume\u2019s law, but everything rests on the bridge, which can be doubted: the agreement may harm outsiders or violate rights. Another way is more modest: use game theory only to find out *how* to reach goals that ethics has already chosen.',
    checks: ['I stated Hume\u2019s law correctly.', 'I gave a way to respect it, such as an openly moral premise.', 'I named a weakness of that bridge.'],
  },
  '13.1': { title: 'The budget: three methods, two winners', calc: true, task: 'Five wards rank four plans. Which plan wins by majority, by the best worst place, and by points?', answer: 'The Well wins every pair by three to two. The Bridge has the best worst place (nobody puts it lower than third), and it wins on points, 11 to 9.' },
  '13.2': {
    title: 'What Arrow says about majority voting',
    ask: 'Kenneth Arrow found a fault in deciding everything by majority, one pair at a time. What is the fault? And do you find it convincing?',
    model: 'Majority voting can go in a circle: most people prefer the Lake to the Woods, the Woods to the Fair, and the Fair to the Lake. Then the group has no proper order, and it cannot say what is best. **Is that convincing?** This part is open. *For:* a method that sometimes gives no answer, or lets the order of the votes decide, cannot be a general recipe. *Against:* circles may be rare in practice, and every other method breaks some rule as well, so majority voting may still be the best that we have.',
    checks: ['I said that majority voting can produce a circle.', 'I said why a circle is a problem: the group has no best choice.', 'I gave my own view, with a reason.'],
  },
  '13.3': {
    title: 'Helping the richest person',
    ask: 'The rule about respecting agreement has a stronger form: *if a change helps somebody and harms nobody, make it*. So if we can make the richest person in town even better off, without making anybody worse off, we should. Someone objects: \u201cBut that would make the poor unhappy!\u201d Why is that a weak objection? Can you give a better one?',
    model: 'If the poor would be unhappier, then somebody *is* made worse off, and the rule does not apply. Their unhappiness is already part of the result. A better objection does not depend on anybody\u2019s feelings: it says that the *gap* between people matters in itself. Then a change that helps only the richest can be bad even if nobody is worse off. Somebody who cares about equality has a reason to reject the rule.',
    checks: ['I said that unhappiness counts as being worse off, so the rule would not apply.', 'I gave an objection that works even if *nobody* is worse off.', 'I mentioned equality, or the gap between people.'],
  },
  '13.4': { title: 'What \u201cdecisive\u201d means', calc: true, task: 'What does it mean for a group to be decisive for one thing over another?', answer: 'Whenever everybody in the group puts the first thing higher, so does the town, whatever the people outside the group think.' },
  '13.5': {
    title: 'The scholar\u2019s three theories',
    ask: 'A scholar must choose between three theories. She has five standards: how accurate each is, how well it fits together, how much it covers, how simple it is, and how many new ideas it leads to. Each standard puts the three theories in order. Why might Arrow\u2019s theorem matter to her? And what would change if she could *measure* each theory on every standard, and not only rank them?',
    model: 'The five standards are like five voters, and the theories are the options. She wants one overall order that no single standard dictates, that respects agreement among the standards, and that ranks two theories without looking at the third. Arrow\u2019s theorem says that no method does all of that. If she could measure each theory on a proper scale, she would know *how much* better one is, and not only that it is better. Then she might add up the scores, giving some standards more weight, much as Harsanyi\u2019s Chairperson does. She would still have to defend her weights.',
    checks: ['I compared the standards with voters.', 'I said that Arrow\u2019s theorem rules out a perfect way to combine the *orders*.', 'I said that proper measurements would allow adding up, perhaps with weights.'],
  },
  '13.6': { title: 'Matters that no one person may settle', calc: true, task: 'Can one method keep at least one matter out of any single person\u2019s hands, respect agreement, and always give an order? And can that belief live beside a belief in private rights?', answer: 'Yes, points voting does all three. And yes, the two beliefs can be about different matters.' },
  '13.7': { title: 'A choice that flips', calc: true, task: 'Give a pair of group choices that breaks the rules for choosing sensibly between risky options.', answer: 'Wells for sure over an 80 in 100 chance of a palace, and yet a 20 in 100 chance of the palace over a 25 in 100 chance of the wells. The second pair is the first with both chances cut to a quarter.' },
  '13.8': { title: 'What Harsanyi\u2019s proof rests on', calc: true, task: 'How is Harsanyi\u2019s result tied to the rules for sensible risky choice, and who might reject them?', answer: 'Those rules let well-being be measured on a proper scale, so that it can be added up. Other sets of rules that give such a scale would serve as well. Somebody who puts the worst-off first may reject the rule that any disaster can be made up for by good enough odds.' },
  '13.9': {
    title: 'A right that is never outweighed',
    ask: 'Suppose you believe that nobody may ever be tortured, whatever the reason. Can that belief live together with Harsanyi\u2019s Chairperson, who adds up well-being? If not, describe a case where they clash, and say which of his assumptions is to blame.',
    model: 'No. Imagine that torturing one person would save thousands of lives. The Chairperson compares totals, so a large enough gain on the other side can always outweigh the harm. Somebody with an absolute right says that no gain is large enough. As for blame, no single assumption forbids rights by itself. Sensible choosing, respect for agreement, and treating everybody alike each look harmless. Only *together* do they force the adding up, and adding up is what leaves no room for a right that nothing outweighs.',
    checks: ['I said that the two do not fit together.', 'I gave a case in which many people gain a great deal from violating one person\u2019s right.', 'I said that the assumptions clash with rights only when they are taken together.'],
  },
  '14.1': { title: 'When people break the independence rule', calc: true, task: 'What features of a choice lead people to break the independence rule?', answer: 'When one option is a sure thing, it pulls harder than it should. And when all the chances are tiny, people stop comparing them and look only at the prizes.' },
  '14.2': { title: 'Prospect theory in brief', calc: true, task: 'What are the main ideas of prospect theory?', answer: 'Chances are bent: tiny ones count for too much, and middling and large ones for too little. Results are counted as gains and losses from a starting point, each extra coin matters less, and losses weigh more than equal gains.' },
  '14.3': {
    title: 'Should you choose as prospect theory says?',
    ask: 'Prospect theory describes how most people choose. Would it also be good *advice* about how you should choose?',
    model: 'Probably not. Somebody who chooses that way breaks the independence rule, and can change their mind when only the words change. A clever trader could then offer a chain of deals, each of which looks good at the time, that leaves them with less than they began with. On the other side, some parts of it may be reasonable. It is not foolish to care more about a loss than about an equal gain, if losing really would hurt you more. But that is a reason to be honest about what you value, and not a reason to be led by a frame.',
    checks: ['I said that it is meant as a description, and not as advice.', 'I gave a way in which following it could cost you, such as a chain of losing trades.', 'I thought about whether any part of it might be reasonable.'],
  },
  '14.4': {
    title: 'Does everybody have a preference?',
    ask: 'One rule of clear choosing says that for *any* two things, you either prefer one or like both equally. How could you test whether real people are like that?',
    model: 'Offer people the same two things many times, on different days, and watch what they choose. If somebody always takes the tea, they prefer tea. If they take tea about half the time, that is interesting: they may like both equally, or they may have no settled preference at all. To tell those apart, make one of them slightly better, for example by adding a small coin to the tea. Somebody who liked both *equally* should now take the tea every time. Somebody with no settled preference may go on wavering.',
    checks: ['I described a test that repeats the same choice.', 'I said what random choosing might mean.', 'I noticed how hard it is to tell \u201clikes both equally\u201d from \u201chas no preference\u201d.'],
  },
  '14.5': {
    title: 'Why facts about choosing matter',
    ask: 'Facts about how people *do* choose cannot, by themselves, show how they *should*. So why should anybody who studies good choosing care about those facts?',
    model: 'First, because \u201cought\u201d implies \u201ccan\u201d. If people truly could not follow a rule, then it would be wrong to say that they ought to. So facts about what is possible for us set a limit. Second, because the facts show where we go wrong, and so where practice and good tools would help most. Third, because we must often predict what *others* will do, and they will not always choose as the theory says. None of this lets us argue that something is right because it is common.',
    checks: ['I said that \u201cought\u201d implies \u201ccan\u201d.', 'I kept \u201cpeople do not\u201d apart from \u201cpeople cannot\u201d.', 'I gave another use, such as learning, or predicting others.'],
  },
};
/** The same four ideas, with different numbers, before and after the region. */
export const QUIZ = {
  before: [
    { ask: 'Two bakers choose large or small loaves. If your rival goes **large**, you earn 3 by going large and 1 by going small. If your rival goes **small**, you earn 8 by going large and 6 by going small. What should you do?', grid: mine('Numbers are what you earn.', ['You: large', 'You: small'], ['Rival: large', 'Rival: small'], '3 8/1 6'), options: ['Large, whatever the rival does', 'Small, whatever the rival does', 'Copy whatever the rival did last', 'It depends on what the rival does'], ok: 0 },
    { ask: 'You and a rival sell the same bread. Each can **shout** about it all day or **stay quiet**. Shouting earns each of you more, *whatever the other does*. But if both shout, you get 2 each, and if both stay quiet, you get 5 each. Both are clear-headed, and you choose only once, without talking. What happens?', grid: lake(['You', 'Rival'], 'Shout', 'Stay quiet', '2,2 7,0/0,7 5,5'), options: ['Both get 5', 'Both get 2', 'One gets 5 and the other gets 2', 'Nobody can say'], ok: 1 },
    { ask: 'The same two rivals first shake hands and promise to **stay quiet**. Nobody can punish a broken promise. What happens now?', grid: lake(['You', 'Rival'], 'Shout', 'Stay quiet', '2,2 7,0/0,7 5,5'), options: ['Both get 5, because they promised', 'Both get 2, just as before', 'Whoever promised first wins', 'They refuse to play'], ok: 1 },
    { ask: 'Which change is most likely to let both rivals reach 5?', grid: lake(['You', 'Rival'], 'Shout', 'Stay quiet', '2,2 7,0/0,7 5,5'), options: ['A longer conversation', 'Cleverer players', 'A penalty that really falls on whoever breaks the deal', 'Hiding the numbers from both'], ok: 2 },
  ],
  after: [
    { ask: 'Two ferry owners choose fast or slow boats. If your rival goes **fast**, you earn 1 with fast and 4 with slow. If your rival goes **slow**, you earn 5 with fast and 9 with slow. What should you do?', grid: mine('Numbers are what you earn.', ['You: fast', 'You: slow'], ['Rival: fast', 'Rival: slow'], '1 5/4 9'), options: ['Fast, whatever the rival does', 'It depends on what the rival does', 'Slow, whatever the rival does', 'Copy whatever the rival did last'], ok: 2 },
    { ask: 'Two villages share a lake. Each can fish **heavily** or **lightly**. Fishing heavily brings a village more, *whatever the other does*. But if both fish heavily, they get 4 each, and if both fish lightly, they get 7 each. Both are clear-headed, and they choose only once, without talking. What happens?', grid: lake(['Your village', 'Next village'], 'Fish heavily', 'Fish lightly', '4,4 9,1/1,9 7,7'), options: ['Both get 4', 'Both get 7', 'One gets 7 and the other gets 4', 'Nobody can say'], ok: 0 },
    { ask: 'The same two villages first swear a solemn oath to fish **lightly**. Nobody can enforce the oath. What happens now?', grid: lake(['Your village', 'Next village'], 'Fish heavily', 'Fish lightly', '4,4 9,1/1,9 7,7'), options: ['Both get 7, because they swore', 'The larger village keeps its word', 'They refuse to play', 'Both get 4, just as before'], ok: 3 },
    { ask: 'Which change is most likely to let both villages reach 7?', grid: lake(['Your village', 'Next village'], 'Fish heavily', 'Fish lightly', '4,4 9,1/1,9 7,7'), options: ['Inspectors who catch cheating, and a real cost for it', 'A louder oath', 'More time to think it over', 'Choosing in secret'], ok: 0 },
  ],
  before2: [
    { ask: 'Two smiths send sealed offers to the same buyer. One writes hers on Monday, the other on Thursday. Neither sees the other\u2019s offer. What does the difference in days change?', options: ['The Monday smith has the advantage', 'Nothing. It is as if they chose at the same moment', 'The Thursday smith has the advantage', 'They are now taking turns'], ok: 1 },
    { ask: 'One of your options is worse than another *whatever* I do. I know that you think clearly. What should I assume?', options: ['You might still choose it, so I must plan for it', 'You will choose it to surprise me', 'You will never choose it, so I can ignore it', 'Nothing. Your options are none of my business'], ok: 2 },
    { ask: 'A pot is on the table and you move next to last. Take it now and you get 6. Leave it, and I can take it and you get 5, or I can leave it and you get 8. I gain more by taking. What should you do?', grid: mine('Numbers are what you get.', ['You take it now', 'You leave it, I take it', 'You leave it, I leave it'], ['You get'], '6/5/8'), options: ['Take it now', 'Leave it and hope for 8', 'Toss a coin', 'Ask me to promise'], ok: 0 },
    { ask: 'Two farmers help each other every harvest. No court could make them do so. In the technical sense, is this a *cooperative* game?', options: ['Yes, because they cooperate', 'No, because nothing can enforce a deal', 'Yes, because both gain', 'Only if they are friends'], ok: 1 },
  ],
  after2: [
    { ask: 'Two captains each pick a route. One decides at dawn and tells nobody. The other decides at noon. Which kind of game is this?', options: ['Taking turns, because dawn comes before noon', 'A game with perfect information', 'Hidden moves, as if they chose together', 'It depends on the weather'], ok: 2 },
    { ask: 'I know that you think clearly, and that your first option always loses to your second. Which boxes of the grid should I study?', options: ['Only those where you do not choose the first option', 'All of them, to be safe', 'Only those where you choose the first option', 'Only the box I like best'], ok: 0 },
    { ask: 'You move next to last. Take the pot now and you get 4. Leave it, and I can take it and you get 3, or I can leave it and you get 7. I gain more by taking. What should you do?', grid: mine('Numbers are what you get.', ['You take it now', 'You leave it, I take it', 'You leave it, I leave it'], ['You get'], '4/3/7'), options: ['Leave it and hope for 7', 'Toss a coin', 'Leave it, because 7 is the highest', 'Take it now'], ok: 3 },
    { ask: 'Two guilds loathe each other, but a court will enforce any contract they sign. In the technical sense, is this a *cooperative* game?', options: ['No, because they loathe each other', 'Yes, because deals can be enforced', 'No, because they compete', 'Only after they have signed something'], ok: 1 },
  ],
  before3: [
    { ask: 'In a win-lose game, you win 6. What does your rival get?', options: ['0', '6', '\u22126', 'It cannot be known'], ok: 2 },
    { ask: 'The numbers are what you win and your rival loses. You pick the row and your rival picks the column. In which box would neither of you do better by switching your own choice, if the other\u2019s choice stays the same?', grid: mine('Each number is what you win and your rival loses.', ['Top row', 'Bottom row'], ['Left', 'Right'], '2 9/4 5'), options: ['Bottom row, left (4)', 'Top row, right (9)', 'Top row, left (2)', 'Bottom row, right (5)'], ok: 0 },
    { ask: 'You play rock, paper, scissors against someone who is brilliant at spotting habits. What is your safest plan?', options: ['Always play the same one', 'Repeat a clever pattern', 'Always copy their last move', 'Let a fair die choose each time'], ok: 3 },
    { ask: 'You mix two moves so that your rival does equally well with any reply. What can they gain by knowing your exact odds?', options: ['A great deal', 'Nothing', 'Half your winnings', 'It depends on their luck'], ok: 1 },
  ],
  after3: [
    { ask: 'In a win-lose game, you lose 3. What does your rival get?', options: ['3', '\u22123', '0', 'It cannot be known'], ok: 0 },
    { ask: 'The numbers are what you win and your rival loses. You pick the row and your rival picks the column. In which box would neither of you do better by switching your own choice, if the other\u2019s choice stays the same?', grid: mine('Each number is what you win and your rival loses.', ['Top row', 'Bottom row'], ['Left', 'Right'], '6 3/1 2'), options: ['Top row, left (6)', 'Bottom row, right (2)', 'Top row, right (3)', 'Bottom row, left (1)'], ok: 2 },
    { ask: 'A guard can watch only one of two identical gates each night. A patient thief studies the guard\u2019s habits. What is the guard\u2019s safest plan?', options: ['Always watch the left gate', 'Toss a fair coin every night', 'Swap gates every night', 'Watch whichever gate was robbed last'], ok: 1 },
    { ask: 'Your mix gives your rival an average of 2 from one reply and 5 from the other. What happens next?', grid: mine('Numbers are your rival\u2019s average.', ['Against your mix'], ['One reply', 'The other reply'], '2 5'), options: ['Nothing. A mix is always safe', 'They choose at random too', 'They lose interest', 'They always pick the better reply, so you should change your odds'], ok: 3 },
  ],
  before4: [
    { ask: 'You and a friend can carry a heavy chest together for 10 coins each. Or each can carry a small box alone for 3. Trying the chest alone earns nothing. Where might two clear-headed people end up?', grid: T(['You', 'Friend'], ['Chest', 'Small box'], ['Chest', 'Small box'], '10,10 0,3/3,0 3,3'), options: ['Only at the chest', 'Only at the small boxes', 'At either: both choices together are steady', 'Nobody can ever settle'], ok: 2 },
    { ask: 'In that same case, how sure must you be of your friend before the chest is the better choice on average?', grid: T(['You', 'Friend'], ['Chest', 'Small box'], ['Chest', 'Small box'], '10,10 0,3/3,0 3,3'), options: ['More than 3 in 10', 'Completely sure', 'More than half', 'It does not matter'], ok: 0 },
    { ask: 'Two friends want to spend the evening together. One prefers dancing, the other cards. They trust each other fully and cannot talk. What is the difficulty?', options: ['They do not trust each other enough', 'There are two good answers and no way to know which', 'There is no good answer', 'One of them must be lying'], ok: 1 },
    { ask: 'Two carts race toward a narrow bridge. Each driver wants the other to stop. If neither stops, both are wrecked. What makes this so dangerous?', options: ['The drivers are foolish', 'Each may believe that the other will give way', 'There is no steady ending', 'They both prefer to crash'], ok: 1 },
  ],
  after4: [
    { ask: 'Two villages can build a dam together, worth 8 to each. Or each can dig a well alone, worth 2. Half a dam is worth nothing. Which joint choices are steady?', grid: T(['Your village', 'Other village'], ['Dam', 'Well'], ['Dam', 'Well'], '8,8 0,2/2,0 2,2'), options: ['Only the dam', 'Both the dam and the wells', 'Only the wells', 'Neither'], ok: 1 },
    { ask: 'In that same case, how sure must a village be of the other before the dam is better on average?', grid: T(['Your village', 'Other village'], ['Dam', 'Well'], ['Dam', 'Well'], '8,8 0,2/2,0 2,2'), options: ['More than half', 'Completely sure', 'More than 1 in 4', 'More than 1 in 8'], ok: 2 },
    { ask: 'Two guilds want to use the same measure, but each prefers its own. They trust each other fully and must choose at the same time. What is the difficulty?', options: ['There are two good answers and no way to know which', 'They need more trust', 'One guild gains only if the other loses', 'There is no steady ending'], ok: 0 },
    { ask: 'Two lords press rival claims. Each will press on if he thinks the other will back down. War is the worst result for both. What is the main danger?', options: ['One of them must be irrational', 'Neither wants to win', 'They will both back down', 'Both may expect the other to back down'], ok: 3 },
  ],
  before5: [
    { ask: 'Two people may split 100 coins if their demands add up to 100 or less. Otherwise both get nothing. You are certain that the other will demand 70. What should you demand?', options: ['50, because it is fair', '30', '70, to teach them a lesson', '100'], ok: 1 },
    { ask: 'Two rivals play a dilemma exactly ten times, and both know it. Both are clear-headed. What happens in the first round?', options: ['Both refuse to cooperate, as in a single game', 'Both cooperate until the last round', 'They take turns', 'Nobody can say'], ok: 0 },
    { ask: 'In a game that goes on and on, cheating once earns 4, and keeping faith earns 1 each round. After a cheat, both earn nothing. How likely must another round be for faith to pay?', grid: mine('Numbers are what you earn.', ['Cheat once', 'Keep faith'], ['This round', 'Each later round'], '4 0/1 1'), options: ['At least 1/4', 'At least 1/2', 'At least 3/4', 'It never pays'], ok: 2 },
    { ask: 'Why does a sealed contract work when a promise does not?', options: ['Sealed words are more honest', 'Breaking it brings a real cost', 'It is written down', 'Both sides signed at the same time'], ok: 1 },
  ],
  after5: [
    { ask: 'Two partners may split 60 coins if their demands add up to 60 or less. Otherwise both get nothing. You are certain that the other will demand 45. What should you demand?', options: ['30, because it is half', '45, to match them', '60', '15'], ok: 3 },
    { ask: 'Two merchants will meet in a dilemma exactly five times, and both know it. Both are clear-headed. What happens in the first meeting?', options: ['Both cooperate until the last meeting', 'Both refuse, as in a single game', 'The richer one cooperates', 'Nobody can say'], ok: 1 },
    { ask: 'In a game that goes on and on, cheating once earns 5, and keeping faith earns 2 each round. After a cheat, both earn nothing. How likely must another round be for faith to pay?', grid: mine('Numbers are what you earn.', ['Cheat once', 'Keep faith'], ['This round', 'Each later round'], '5 0/2 2'), options: ['At least 2/5', 'At least 1/5', 'At least 3/5', 'It never pays'], ok: 2 },
    { ask: 'Which change makes it *easier* to keep faith in a repeated game?', options: ['Cheats are found out sooner, so cheating earns less', 'The end date is announced', 'The prize for cheating grows', 'The players may meet only once more'], ok: 0 },
  ],
  before6: [
    { ask: 'In a flock, bold birds do best when most others are meek. Meek birds do best when most others are bold. What happens over many years?', options: ['All become bold', 'All become meek', 'A steady mixture of both', 'The flock dies out'], ok: 2 },
    { ask: 'Must animals think clearly for game theory to describe them?', options: ['Yes', 'No. It is enough that what works becomes more common', 'Only clever animals', 'Only if they live in groups'], ok: 1 },
    { ask: '\u201cIt pays both guilds to sign this deal. *So they ought to sign it.*\u201d What is missing?', options: ['Nothing', 'A larger payment', 'A reason to think that what pays them is also right', 'More facts about the deal'], ok: 2 },
    { ask: 'Two clear-headed lords agree to share a third lord\u2019s land. Is the agreement morally right?', options: ['Yes. Both agreed', 'Yes. It is steady', 'No. Agreements are always wrong', 'That does not follow. Someone who was not asked may be harmed'], ok: 3 },
  ],
  after6: [
    { ask: 'Among frogs, loud callers do best when most are quiet, and quiet ones do best when most are loud. What do you expect after many seasons?', options: ['A steady mixture of both', 'All loud', 'All quiet', 'It changes every year without pattern'], ok: 0 },
    { ask: 'Plants cannot think. Can game theory say anything about how they compete for light?', options: ['No, never', 'Only if they are planted by people', 'Yes, because taller or shorter growth can spread according to how well it does', 'Only in a laboratory'], ok: 2 },
    { ask: '\u201cClear-headed people would accept this rule. *So the rule is just.*\u201d Which extra claim would the argument need?', options: ['That the people are clever', 'That whatever clear-headed people accept is just', 'That the rule is old', 'None'], ok: 1 },
    { ask: 'Two companies make a deal that suits both and poisons a town downstream. What does this show?', options: ['Deals never help anyone', 'The companies were not rational', 'The town should have been cleverer', 'A deal can suit those who make it and still be wrong'], ok: 3 },
  ],
  before7: [
    { ask: 'Three cooks vote on supper, two dishes at a time. Each vote goes to the majority. What happens?', votes: ranks({ a: 'Soup', b: 'Pie', c: 'Fish' }, 'Al abc', 'Bea bca', 'Cy cab'), options: ['Soup beats both of the others', 'Pie beats both of the others', 'It goes in a circle, and every dish loses to another', 'All three dishes tie with one another'], ok: 2 },
    { ask: 'A club gives points for first, second, and third place. The Red flag is ahead of the Blue flag. Then people change their minds about the *Green* flag only. Can the Blue flag now be ahead of the Red one?', options: ['No, because nobody changed their mind about those two', 'Yes, because where the Green flag sits can move the points of the others', 'Only if the Green flag wins', 'Only if somebody cheats'], ok: 1 },
    { ask: 'A group must rank three or more plans. Which of these can it find?', options: ['A method that keeps every reasonable rule', 'A method with no flaws, if the group is small', 'A method with no flaws, if everybody is clever', 'Only methods that break some reasonable rule'], ok: 3 },
    { ask: 'The numbers show how well each person would do. If everybody counts the same, which plan has the largest total?', grid: mine('Each number is how well that person would do.', ['Plan 1', 'Plan 2', 'Plan 3'], ['Kit', 'Lou', 'Max'], '9 1 1/4 5 4/2 2 7'), options: ['Plan 1', 'Plan 2', 'Plan 3', 'They are all the same'], ok: 1 },
  ],
  after7: [
    { ask: 'Three sailors vote on a harbor, two harbors at a time. Each vote goes to the majority. What happens?', votes: ranks({ a: 'North', b: 'East', c: 'West' }, 'Dee acb', 'Eli bac', 'Fay cba'), options: ['It goes in a circle, and every harbor loses to another', 'North beats both of the others', 'East beats both of the others', 'West beats both of the others'], ok: 0 },
    { ask: 'A village gives points for first, second, and third place. The Mill is ahead of the Barn. Then people change their minds about the *Inn* only. Can the Barn now be ahead of the Mill?', options: ['Yes, because where the Inn sits can move the points of the others', 'No, because nobody changed their mind about those two', 'Only if the Inn wins', 'Only if the votes are held in a new order'], ok: 0 },
    { ask: 'A friend says: \u201cI have found a voting method for three plans that breaks no reasonable rule.\u201d What does Arrow\u2019s theorem say?', options: ['That it may be true', 'That it is true only for small groups', 'That it must break at least one of the four rules', 'That the friend must be a dictator'], ok: 2 },
    { ask: 'The numbers show how well each person would do. If everybody counts the same, which plan has the largest total?', grid: mine('Each number is how well that person would do.', ['Plan 1', 'Plan 2', 'Plan 3'], ['Pim', 'Rae', 'Sol'], '3 3 3/8 1 2/2 6 5'), options: ['Plan 1', 'Plan 2', 'Plan 3', 'They are all the same'], ok: 2 },
  ],
  before8: [
    { ask: 'You would rather have **300 coins for sure** than an 80 in 100 chance of 400. Now both chances are cut to a quarter: 25 in 100 for the 300 coins, or 20 in 100 for the 400. Which choice fits your first one?', options: ['The 20 in 100 chance of 400', 'The 25 in 100 chance of 300', 'Either one fits equally well', 'Neither'], ok: 1 },
    { ask: 'A machine fails 1 day in 10. You use it for 10 days. About how likely is it to fail at least once?', options: ['About 10 in 100', 'Certain', 'About 65 in 100', 'About 35 in 100'], ok: 2 },
    { ask: 'One shop says: \u201cPay 20 coins, with 5 off for cash.\u201d Another says: \u201cPay 15 coins, with 5 extra for a card.\u201d How do their prices differ?', options: ['They do not differ', 'The first is cheaper', 'The second is cheaper', 'It depends on what you buy'], ok: 0 },
    { ask: 'Most people make a certain choice. What does that show about what people *should* choose?', options: ['That it is the right choice', 'That it is the wrong choice', 'That nobody can do better', 'Nothing by itself'], ok: 3 },
  ],
  after8: [
    { ask: 'You would rather have a **90 in 100 chance of 200 coins** than a 45 in 100 chance of 400. Now both chances become tiny: 2 in 1,000 for the 200 coins, or 1 in 1,000 for the 400. Which choice fits your first one?', options: ['The 2 in 1,000 chance of 200', 'The 1 in 1,000 chance of 400', 'Either one fits equally well', 'Neither'], ok: 0 },
    { ask: 'A rope breaks 1 time in 100. You climb it 100 times. About how likely is it to break at least once?', options: ['About 1 in 100', 'About 63 in 100', 'Certain', 'About 10 in 100'], ok: 1 },
    { ask: 'One doctor says: \u201c95 people in 100 recover.\u201d Another says: \u201c5 people in 100 do not.\u201d How do the two cures differ?', options: ['The first is better', 'The second is better', 'It depends on the doctor', 'They do not differ'], ok: 3 },
    { ask: 'Nearly everybody is fooled by a certain question. What does that show about whether we *ought* to be?', options: ['That being fooled is reasonable', 'That nobody could learn to do better', 'Nothing by itself, because \u201cdo\u201d is not \u201cshould\u201d', 'That the question is unfair'], ok: 2 },
  ],
  before9: [
    { ask: 'Two countries both want to stop a dangerous race. Neither can see what the other is doing. What is most likely to stand in their way?', options: ['One of them must be wicked', 'Each fears that the other will go on in secret', 'They do not really want to stop', 'Stopping would make both of them worse off'], ok: 1 },
    { ask: 'A builder says: “Each of my towers has a 1 in 10 chance of falling on the town.” Ten builders say the same. How likely is it that at least one tower falls?', options: ['About 10 in 100', 'Certain', 'About 65 in 100', 'About 20 in 100'], ok: 2 },
    { ask: 'Sailing tonight gets you there one day sooner. A storm might sink the ship. What do you gain by sailing tonight, if all goes well?', options: ['The whole journey', 'One day', 'Nothing', 'It cannot be known'], ok: 1 },
    { ask: '“This machine always behaves well. *So people no longer need to be in charge of it.*” What is missing?', options: ['Nothing', 'More examples of good behavior', 'A reason to think that being in charge matters only when things go badly', 'A faster machine'], ok: 2 },
  ],
  after9: [
    { ask: 'Two firms want to end a price war that is ruining both. Neither can see the other\u2019s new prices until weeks later. What would help the most?', options: ['A warmer handshake', 'A way for each to see the other\u2019s prices at once', 'A new owner for one of them', 'Waiting until both are poorer'], ok: 1 },
    { ask: 'A lock has a 1 in 5 chance of failing. A town has four such locks, and one failure floods it. How likely is a flood?', options: ['About 59 in 100', 'About 20 in 100', 'Certain', 'About 5 in 100'], ok: 0 },
    { ask: 'A new bridge can open today, or in a month, after tests. If it falls, nobody can undo it. What does opening today add, if all goes well?', options: ['A bridge that would not exist otherwise', 'Nothing', 'A safer bridge', 'One month of use'], ok: 3 },
    { ask: '“The council is wise and kind. *So nobody should be able to vote it out.*” What kind of step is that?', options: ['A sum that is wrong', 'A leap from a fact to a claim about what ought to be', 'A sound conclusion', 'A guess about the future'], ok: 1 },
  ],
};
