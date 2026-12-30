// Region 5: The Port of Bargains. Dividing a prize, enforceable deals, and repeated games.
import { say, ask, panel, el } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { GRIDS } from './codex.js';
import { BUILD, random } from './practice.js';
import { makeNash } from '../theory/generate.js';
import { bars } from '../battle/more.js';
import { fight, learn, pick, quiz, explain, claimHtml, results, solved, charterLine, doubtlings } from './common.js';

export function goal(map) {
  if (!has('marin')) return map === 'port' ? 'Speak to Harbormaster Marin.' : 'Take the forest path east to the Port of Bargains.';
  if (!has('bargain')) return 'Help Pell and Quoll divide their prize, on the left pier.';
  if (!has('notary')) return 'Visit Inka the Notary, on the green to the left.';
  if (!has('tourney')) return 'Speak to Corin, on the right pier.';
  if (!has('contract')) return 'Return to Marin about the long contract.';
  if (!has('kraken')) return 'The way to the great deck is open. Face what waits there.';
  if (!has('done5')) return map === 'overlook' ? 'Speak to Ilse beneath the Star-Forge.' : 'Climb the stairs beyond the deck.';
  return null;
}
async function marin() {
  if (!has('marin')) {
    await say('marin', ['Welcome to the Port of Bargains! Everything here is for sale, and it was for sale yesterday, and it will be for sale tomorrow. *That* is what makes us honest.', 'In your forest people met once and hoped. Here they meet every morning. It changes everything. Well, almost everything.', 'Four riddles, then make yourself useful.']); await quiz('before5'); mark('marin'); refresh();
    return say('marin', 'There are two partners on the left pier who will *sink* that treasure before they share it. Start there.');
  }
  if (!has('tourney')) return say('marin', !has('bargain') ? 'The left pier. Follow the shouting.' : !has('notary') ? 'Inka the Notary has her desk on the green. She seals things.' : 'Corin runs the tournament on the right pier. Go and be beaten by something simple.');
  if (has('contract')) return say('marin', has('done6') ? 'The great road east is open again. It runs straight to the Council City. Bring patience, and a pen.' : has('kraken') ? 'Quiet out there, now that the deep thing has been answered.' : 'The deck is open. Mind the tentacles.');
  await say('marin', 'So you know that repeating can keep people honest. But *how long* must a thing go on? I have a contract here with no last page. Tell me when I should trust it.');
  const A = 3, C = 1;
  const r = await fight({ foe: 'gull', name: 'The Endless Contract', biome: 'port', intro: 'The parchment unrolls, and unrolls, and unrolls.', outro: 'The contract rolls itself up again, satisfied.', phases: [
    { k: 'tell', title: 'The unforgiving partner', text: 'Imagine that both sides follow the strictest plan: cooperate until the other cheats *once*, then never again. The technical name is the **grim trigger**. Let **A** be what one cheat earns, **B** what each earns per round by keeping faith, and 0 what each earns once trust is broken.' },
    pick('Let p be the chance that there will be another round. Keeping faith earns B now, then B again with chance p, then again with chance p \u00d7 p, and so on. With B = 1 and p = 1/2, what is all of that worth?', ['2', 'Yes: 1 + 1/2 + 1/4 + 1/8 + \u2026 creeps up to 2. In general it comes to B / (1 \u2212 p).'], [['Without end, since it never stops', 'Each later round is less likely than the one before. The sum closes in on a fixed number.'], ['1 1/2', 'That is only the first two rounds.']], { skill: 'repeat', hints: ['Add 1 + 1/2, then 1/4, then 1/8. What does it seem to be heading for?'] }),
    { k: 'dial', skill: 'repeat', label: 'How likely is another round?', min: 0, max: 90, step: 1, start: 20, ask: 'One cheat earns A = 3, once. Faith earns B = 1 a round. Slide until keeping faith is worth just as much as cheating.', draw: p => `<p><b>${p} times in 100</b></p>${bars([['Keep faith forever', C / (1 - p / 100)], ['Cheat once', A]], 0, 10)}`, test: p => (p === 66 || p === 67 ? true : p < 66 ? 'Cheating still pays more. The future must be more likely.' : 'Faith is well ahead there. Find where it *starts* to win.'), why: 'About 67 in 100, or 2/3. In general, faith holds when p is at least **1 \u2212 B/A**. Here that is 1 \u2212 1/3.' },
    BUILD.repeat(random())[0],
    pick('A trader wants a deal to last. Which of these does *not* help?', ['Announcing the exact day on which it will end', 'Right. A known last day starts the unraveling that Corin showed you. The others lower A, raise B, or raise p.'], [['Finding out cheats faster', 'That helps. A cheat found out early earns less, so A is smaller.'], ['Making honest trade more rewarding', 'That helps. It raises B.'], ['Making it likely that the partners meet again', 'That helps. It raises p.']], { skill: 'repeat' }),
    pick('Suppose p is high enough. Is faithful trade now the *only* steady ending?', ['No. If everyone expects cheating forever, that is steady too, and so is much in between', 'Sadly, yes, that is so. The results that show it are called the **folk theorems**. A long future makes good endings *possible*. It does not choose them.'], [['Yes. The math proves it', 'The math shows that faith is steady *if the other side is following the same plan*. What if they always cheat?'], ['Yes, because tit for tat wins tournaments', 'Winning often is not the same as being the only sensible plan.']], { skill: 'repeat' }),
  ] });
  if (r.won) { mark('contract'); learn('patience'); sfx('gate'); refresh(); await say('marin', 'So a long future lets us be decent. It does not *make* us decent. I shall hang that over the door. The way to the great deck is open.'); }
}
async function bargain() {
  if (!has('marin')) return say('pell', 'It is mine! Half of it! At LEAST half! Oh. Are you from the harbormaster?');
  if (has('bargain')) return say('quoll', 'Fifty and fifty. We could have had it in an instant. We had to work out *why* first.');
  await say('pell', 'We raised a chest from the sea bed: 100 coins. It took both of us.'); await say('quoll', 'And here is the law of the port. Each writes a demand in secret. If the two add up to 100 or less, each gets what they wrote. If not, the harbor keeps the lot. You write for Pell.');
  const d = [50, 60, 40, 80], c = await ask('pell', 'What shall we demand?', d.map(x => `${x} coins`));
  await say('quoll', d[c] + 50 > 100 ? `I wrote 50. With your ${d[c]}, that is more than 100. We get *nothing*. I hope that you are proud.` : `I wrote 50. So you get ${d[c]}, and I get 50.${d[c] < 50 ? ' And 10 coins go back to the sea.' : ''}`);
  const g = GRIDS.split;
  const r = await fight({ foe: 'purse', name: 'The Clenched Purse', biome: 'port', intro: 'A fat purse, holding itself shut with both hands.', outro: 'The purse opens with a sigh.', phases: [
    { k: 'tell', title: 'A smaller problem first', grid: g, text: 'Suppose that only two splits are allowed: 80 for one and 20 for the other. If their demands clash, both get nothing.' },
    { k: 'nash', skill: 'nash', grid: g, ask: 'Find every steady box.' },
    pick('Where have you seen this pattern before?', ['The festival: they must fit together, but each prefers a different fit', 'Yes. It is the clash of wishes again, with coins.'], [['The prisoners\u2019 cells', 'There, one option always won. Here the best demand depends on the other\u2019s.'], ['The stag hunt', 'There, both liked the same box best. Here Pell likes one and Quoll the other.']], { grid: g, skill: 'names' }),
    { k: 'mix', skill: 'both', grid: g },
    pick('Now any split is allowed. You are *certain* that Quoll will demand 99. What is Pell\u2019s best demand?', ['1', 'Yes. 1 is better than nothing. So even 99 and 1 is steady, and so is every other full split.'], [['50. It is only fair', '99 and 50 make 149. Both get nothing.'], ['99, to match', 'Then both get nothing.']], { skill: 'bargain' }),
    { k: 'dial', skill: 'bargain', label: 'Coins for Pell', min: 5, max: 95, step: 5, start: 20, ask: 'So being steady does not choose. John Nash proposed a rule: pick the split where the two values, **multiplied together**, are largest. Find it.', draw: x => bars([[`Pell gets ${x}`, x], [`Quoll gets ${100 - x}`, 100 - x]], 0, 100) + `<p>${x} \u00d7 ${100 - x} = <b>${x * (100 - x)}</b></p>`, test: x => (x === 50 ? true : `The product can still grow. Move ${x < 50 ? 'right' : 'left'}.`), why: '50 \u00d7 50 = 2,500, the largest there is. If each values every coin alike, the rule says half each.' },
    { k: 'tell', title: 'What the rule rests on', text: 'Nash did not pull the rule from the air. He showed that it is the *only* one that fits four assumptions. **One:** the result is steady. **Two:** it does not matter on what scale we measure value. **Three:** adding options that nobody would choose changes nothing. **Four:** if the two are alike in what they value, they get the same.' },
    pick('Pell\u2019s child is ill and needs medicine. Quoll is rich. Which assumption says that this makes *no* difference?', ['The fourth: only the pattern of their values counts, not need or merit', 'Yes. This assumes much more than it seems to. You might well think that need *should* count.'], [['The first', 'That one says only that neither gains by changing alone.'], ['The second', 'That one is about scales of measurement, such as coins or half-coins.']], { skill: 'bargain' }),
    BUILD.bargain(random())[0],
  ] });
  if (r.won) { mark('bargain'); learn('split'); refresh(); }
}
async function notary() {
  if (!has('marin')) return say('inka', 'Do you have an appointment? The harbormaster keeps the list.');
  if (!has('bargain')) return say('inka', 'I seal deals. First somebody must *make* one. There are two people on the left pier.');
  if (has('notary')) return say('inka', 'Signed, sealed, and *costly to break*. That is the whole of my art.');
  await say('inka', 'People think that my wax is magic. \u201cInka sealed it, so it is binding.\u201d Come here. I will show you what the wax is made of.');
  const r = await fight({ foe: 'gull', name: 'The Sealed Gull', biome: 'port', intro: 'A gull with a scroll in its wing and a very official look.', outro: 'It stamps your sleeve and flies off.', phases: [
    pick('Rowan and Colm\u2019s sealed pact worked where their promise had failed. Why?', ['Because breaking the seal cost 15 years, and that changed the numbers', 'Yes. The wax is only wax. The *cost* did the work.'], [['Because a seal is more solemn than a promise', 'Solemn words had moved no numbers. What did?'], ['Because they were better people by then', 'They were the same people, with a different grid.']], { grid: GRIDS.bound, skill: 'talk' }),
    pick('A game with enforceable deals is called cooperative. Look at the grid above, where the cost of cheating is written in. What kind of game is *that*?', ['An ordinary noncooperative one, in which keeping faith happens to be best', 'Right! Put the cost in the grid and nothing special is left over.'], [['Still a cooperative one', 'Look at it. Two players, two choices, four boxes. Is there anything else in it?'], ['No game at all', 'It is a perfectly good grid, and you solved it in the keep.']], { grid: GRIDS.bound, skill: 'kinds' }),
    pick('So what do many thinkers conclude?', ['Noncooperative games are the more basic kind: they explain how binding deals can exist', 'Yes. That is what \u201creduced to\u201d means.'], [['Cooperative games are impossible', 'They exist. They can simply be *explained* by the other kind.'], ['Courts are not needed', 'Quite the opposite. The court is what makes the cost real.']], { skill: 'kinds' }),
  ] });
  if (!r.won) return;
  await say('inka', 'Now in writing, if you please. Two short statements for my files.'); await explain('12.6'); await explain('12.4'); mark('notary'); learn('seal'); refresh();
}
async function corin() {
  if (!has('marin')) return say('corin', 'Registration is with the harbormaster!');
  if (has('tourney')) return say('corin', 'The clever plans keep entering. The simple ones keep doing well.');
  if (!has('notary')) return say('corin', 'I am setting up. Try Inka, on the green, in the meantime.');
  await say('corin', ['A tournament! The prisoners\u2019 game, over and over: 3 each if you both cooperate, 2 each if you both refuse, and 4 and 1 if only one refuses.', 'But first, a warning. A merchant sails away on the tenth day, and *everyone knows it*. Work out what that does.']);
  const r = await fight({ foe: 'wheel', name: 'The Returning Wheel', biome: 'port', intro: 'You have met it before. It remembers.', outro: 'The Wheel rolls away down the pier, whistling.', phases: [
    pick('Ten rounds, and both know it. In round ten, what do two clear-headed traders do?', ['Both refuse. There is no tomorrow in which to be punished or rewarded', 'Yes. The last round is just a single dilemma.'], [['Both cooperate, out of habit', 'Refusing still pays more in that round, and nothing comes after it.'], ['It depends on round nine', 'Whatever happened before, refusing wins round ten.']], { grid: GRIDS.pledge, skill: 'repeat' }),
    pick('Then what happens in round *nine*?', ['Both refuse as well. Round ten is lost anyway, so kindness now earns nothing later', 'Yes. And so back to round eight, round seven, and the first. A known ending unravels everything.'], [['Both cooperate, hoping for a good round ten', 'You have just shown that round ten cannot be good.'], ['They take turns', 'Round nine now has no tomorrow either. So it is a single dilemma too.']], { grid: GRIDS.pledge, skill: 'repeat' }),
    pick('Real traders do not usually know which day is their last. What does that change?', ['The argument cannot start, because no round is known to be the last', 'Exactly. It need not go on forever. It is enough that nobody can ever say \u201cthis is the last one\u201d.'], [['Nothing. It must end some day', 'It must, but the argument needs a *known* last round to begin from.'], ['It makes cooperating always best', 'Not always. It makes it *possible*. You will see when, at the harbormaster\u2019s.']], { skill: 'repeat' }),
    { k: 'tourney', ask: 'Now send in your plan. Which one earns the most?', after: 'The plans that begin kindly and answer cheating do best here. Always refusing earns little, because the others stop trusting it. Always cooperating gets used. But another crowd of rivals could change the order, so a tournament is evidence, not proof.' },
    pick('State **tit for tat** exactly.', ['Cooperate in the first round. After that, do whatever the other did in the round before', 'Yes. And an *iterated* game, remember, is one that the same players play several times, and know it.'], [['Cooperate until the other cheats, then never again', 'That is the unforgiving plan. Tit for tat goes back to kindness as soon as the other does.'], ['Refuse first, then copy the other', 'It opens with kindness. Otherwise two of them would refuse forever.']], { skill: 'repeat' }),
    pick('Two traders both play tit for tat. One day, one of them refuses *by accident*. What happens?', ['They answer each other\u2019s refusals in turn, and the feud does not end by itself', 'Yes. One slip echoes forever. Game theorists call this a **trembling hand**: people make mistakes, so it can be wise to forgive now and then.'], [['Nothing. Everyone knows that it was an accident', 'Tit for tat does not ask why. It copies the last move.'], ['Both refuse in every round from then on', 'That is what the unforgiving plan would do. Tit for tat copies: refuse, cooperate, refuse, cooperate\u2026']], { skill: 'repeat' }),
  ] });
  if (r.won) { mark('tourney'); learn('again'); solved('12.7'); refresh(); await say('corin', 'Marin has been asking for someone who can count to forever. I think that is you.'); }
}
async function kraken() {
  if (has('kraken')) return;
  await say('', 'The sea rises beside the deck and opens two yellow eyes. \u201cI HAVE MADE TEN THOUSAND BARGAINS,\u201d it says, \u201cAND KEPT THE ONES THAT PAID. *TELL ME WHICH THOSE WERE.*\u201d');
  const r = await fight({ foe: 'kraken', name: 'The Broker of the Deep', biome: 'port', insight: 60, strict: true, intro: 'No guidance. Lose every heart and we begin again with fresh puzzles.', outro: 'It counts you out one gold coin, and sinks with great dignity.', phases: () => [
    BUILD.repeat(random())[0], BUILD.bargain(random())[0], { k: 'nash', skill: 'nash', make: () => makeNash(random(), 2) },
    pick('\u201cWE SHALL TRADE EXACTLY A HUNDRED TIMES,\u201d it says. \u201cSO SURELY WE CAN COOPERATE FOR NINETY-NINE?\u201d', ['No. With a known last round, it unravels back to the first', 'Yes. A hundred or ten, it makes no difference to the argument.'], [['Yes. A hundred is a long time', 'Length is not the point. What happens in round 100? And so in 99?'], ['Yes, if we both promise', 'Has a promise moved any numbers yet?']], { skill: 'repeat' }),
    BUILD.repeat(random())[0],
    pick('\u201cTHEN IF THE FUTURE IS LONG ENOUGH, FAITH IS CERTAIN.\u201d', ['No. It becomes possible. Cheating forever can be steady too', 'Yes. The folk theorems: a long game has a great many steady endings.'], [['Yes. The math says so', 'It says that faith is steady *if* both follow a plan that rewards it.'], ['No. Faith is never steady', 'It can be, when p is at least 1 \u2212 B/A.']], { skill: 'repeat' }),
    pick('\u201cAND NASH\u2019S SPLIT IS THEREFORE THE JUST ONE.\u201d', ['That does not follow. It says what such bargainers would agree on, not what is right', 'Yes. Keep hold of that. It is the whole business of the marsh.'], [['Yes, if they are clear-headed', 'Clear-headed people can agree on something that ignores need, or that harms a third person.'], ['Yes, because the product is largest', 'The product measures nothing about justice.']], { skill: 'ought' }),
  ] });
  if (r.won) { mark('kraken'); sfx('gate'); refresh(); }
}

/* ---------- the Star-Forge ---------- */
export async function forge() {
  await say('ilse', ['Salt on your boots. Then you know what the rulers fear most. Not signing a deal. *Outliving* it.', 'Here is what the report says about that.']);
  await panel('From the AI 2040 report', b => { b.innerHTML = ['lasting', 'scuttle', 'nolead', 'shares'].map(claimHtml).join(''); });
  const T = ['Raises the reward for faith (B)', 'Lowers the prize for cheating (A)', 'Makes another round likelier (p)'];
  const r = await fight({ foe: 'kraken', name: 'The Treaty in the Tide', biome: 'star', intro: 'A treaty floats on the dark, its ink already running. What would keep it afloat?', outro: 'The ink dries.', phases: [
    { k: 'sort', skill: 'repeat', ask: 'Four ideas for making a deal on AI last. What would each one mainly change?', items: [
      { q: 'Cheats are found out in days, not years.', opts: T, ok: 1, why: 'A cheat who is caught early gains little before the others respond, so A shrinks.' },
      { q: 'Everyone who keeps the deal shares in what safe AI earns.', opts: T, ok: 0, why: 'Keeping faith now pays more each year, so B grows.' },
      { q: 'If the deal breaks, the newest computing centers are destroyed.', opts: T, ok: 1, why: 'Someone who walks out cannot sprint away with them, so breaking the deal earns less.' },
      { q: 'The deal is hard to cancel, and new leaders inherit it.', opts: T, ok: 2, why: 'It is likelier that there will be another year of it, so p grows.' }] },
    pick('The report says that treaties end some day. Does that alone make this one unravel from the start?', ['No. An ending that nobody can date is not a *known* last round', 'Right. But a treaty that announced its last day would be in trouble. The report\u2019s worry is a different one: that p is not high enough.'], [['Yes. Everything that ends unravels', 'Corin\u2019s argument needs everyone to *know* which round is the last.'], ['No, because treaties last forever', 'The report gives an example of one that did not.']], { skill: 'repeat' }),
    pick('Here is another kind of ending. A ban that is lifted only when scientists broadly agree that the work is safe, *and* the public wants it. How is that different from a ban that ends on a set day?', ['Nobody can count down to it, and cheating does not bring it closer. Only good evidence does', 'Yes. An end that depends on a *condition* gives no known last round, and it rewards the safety work itself. The hard part is agreeing who judges when the condition is met.'], [['There is no difference. Both end', 'With a set day, everybody can prepare to break away on the last one. What would they prepare for here?'], ['It can never end', 'It ends when the evidence and the public are there. That may take long, but it is not *never*.']], { node: () => el('div', '', claimHtml('p_until')), skill: 'repeat' }),
    pick('A builder says: \u201cIf I get far enough ahead, nobody can answer me any more.\u201d What does that do to the hope of tit for tat?', ['It weakens it. If a cheat can end the game, there may be no next round in which to answer', 'Yes. This is the hardest point. Answering in kind works only while answers are still possible. So it matters to act *before* anyone is that far ahead.'], [['Nothing. Cheats are always punished', 'By whom, if nobody can catch up?'], ['It strengthens it', 'A larger prize for cheating and a smaller chance of another round both make faith harder.']], { skill: 'repeat' }),
    pick('In the report\u2019s story the shares are 35, 20, and 45. Someone says: \u201cThat is what clear-headed bargainers would accept, so it is fair.\u201d What is your answer?', ['It may be what they would accept. Whether it is fair is a separate question', 'Yes. You can ask who was at the table, who needs most, and who bears the risk. None of that is in the product of two numbers.'], [['Then it is fair', 'Recall the fourth assumption: need and merit were left out from the start.'], ['Then it is unfair', 'That does not follow either. The bargain leaves the question open.']], { skill: 'ought' }),
  ] });
  if (!r.won) return;
  await charterLine('charter5', 'The fifth line of your Charter', 'A deal lasts when cheating earns little, faith earns much, and tomorrow is likely.', 'Which of those three is weakest for a deal on AI today, and what one step would you argue for to strengthen it?');
  learn('forge5'); await finish();
}
async function finish() {
  await say('ilse', 'Four riddles. The tide is going out.'); const right = await quiz('after5'); mark('done5'); refresh(); sfx('win');
  await results('Region 5 complete: The Port of Bargains', '5', right, ['You can divide a prize as Nash would and say what that leaves out, show why known endings unravel, and work out how likely tomorrow must be for faith to hold.', 'Next: go back through the forest and take the path **west** into the **Living Marsh**.']);
  enter('forest', 13, 11, 'down');
}
export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map !== 'port') return out;
  out.push(P('marin', 12, 9, marin, { dir: 'right', bang: !has('marin') || (has('tourney') && !has('contract')) }), P('pell', 4, 13, bargain, { dir: 'right', bang: has('marin') && !has('bargain') }), P('quoll', 7, 13, bargain, { dir: 'left' }), P('inka', 6, 9, notary, { bang: has('bargain') && !has('notary') }), P('corin', 22, 13, corin, { bang: has('notary') && !has('tourney') }),
    { id: 'sign5', look: 'sign', x: 16, y: 6, act: () => say('', '**HARBOR RULES.** 1. No shouting. 2. No sinking of treasure. 3. *You will see these people again tomorrow. Behave accordingly.*') });
  for (const y of [7, 8]) out.push({ id: 'pw' + y, x: 0, y, solid: false, step: () => enter('forest', 26, 11, 'left') });
  for (const x of [13, 14]) {
    out.push({ id: 'ps' + x, x, y: 19, solid: false, step: () => enter('overlook', x - 6, 10, 'up') });
    if (!has('contract')) out.push({ id: 'pg' + x, look: 'gate', x, y: 15, act: () => say('', 'A locked water-gate. Beyond it, something large is breathing. Marin has the key.') }); if (!has('kraken')) out.push({ id: 'pk' + x, look: 'gate', x, y: 18, act: () => say('', 'Dark water covers the stair.') });
  }
  if (!has('kraken')) out.push({ id: 'kraken', look: 'big', foe: 'kraken', x: 13, y: 17, w: 2, act: kraken, bang: has('contract') });
  if (has('bargain')) out.push(...doubtlings([[10, 6], [21, 9], [19, 5]]));
  return out;
}
