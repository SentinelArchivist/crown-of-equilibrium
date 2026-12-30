// The five plans of the AI 2040 report, the steps for now, and where a player's own answers pull against each other.
// Every plan is given its best case and its strongest objection, and none is marked as the right one. Only data and plain reasoning here, so that tests can read it.

/** needs: what would have to be true for the plan to work. The player says "I think so" or "I doubt it" to each. */
export const PLANS = {
  D: { name: 'Race', title: 'Plan D: Race', what: 'Go as fast as possible, with light rules, and try to be first.', claims: ['d_plan'],
    best: ['People who are ill or poor would have the good that AI can do *sooner*. A side that stops alone gives the lead to somebody else. And perhaps safety can be learned only by building.', ['s_good', 'd_dissent']],
    against: ['Control may be lost. Even if it is not, enormous power falls to very few people. And frightened rivals may strike first.', ['d_power', 'd_war', 'p_first']],
    needs: { prize: 'Whoever wins will be able to control what they built.', soon: 'Having AI sooner is worth the added danger.' } },
  C: { name: 'Brief slowdown', title: 'Plan C: A brief slowdown', what: 'The side in front stops for a few months, does safety work, and then goes on.', claims: ['c_plan'],
    best: ['Some time is better than none, and it needs no treaty. If making AI safe turns out to be easier than people fear, a few months could be enough.', ['c_better']],
    against: ['It is probably too short, nobody else has agreed to it, and nobody can check it. The pause ends when a rival gets close, not when the work is done.', ['c_better', 'dissent']],
    needs: { easy: 'A few months of work can make such AI safe.', alone: 'One side can afford to pause while others do not.' } },
  B: { name: 'Sabotage', title: 'Plan B: Sabotage', what: 'One side leads, slows its rivals down by force and trickery, and uses the time to be careful.', claims: ['b_plan'],
    best: ['A longer lead means more time for safety, without having to trust a rival who might cheat. Somebody has to be in front. Better a careful leader than a careless one.', ['b_time']],
    against: ['It walks along the edge of a war. And it is easy to do the attacking and forget the careful part.', ['b_slide', 'b_choice', 'p_unstable']],
    needs: { yield: 'Rivals will back down, and not strike back.', careful: 'The leader will really use the lead to go slowly.' } },
  S: { name: 'Shutdown', title: 'Plan S: Shutdown', what: 'Everybody agrees to stop making AI more capable, and keeps using what exists.', claims: ['s_plan'],
    best: ['It stops the danger first, and leaves the planning for afterward. It is the simplest rule to understand and to check. A stop can be ended later. A disaster cannot.', ['s_like', 's_simple', 'p_never', 'p_until']],
    against: ['The deal may not last, and then the race starts again, perhaps in worse times. The good that stronger AI could do has to wait. And safety work cannot learn from stronger AI, because nobody is building it.', ['s_break', 'tooslow']],
    needs: { seen: 'Cheating on a deal can be spotted in time.', last: 'The deal can last until people have a better plan.' } },
  A: { name: 'The deal', title: 'Plan A: The deal', what: 'Rivals check each other, go slowly in the open, and keep building carefully together.', claims: ['a_plan'],
    best: ['Nobody has to trust anybody, because everything can be seen. The good of AI keeps coming, power is spread among many, and safety work can learn from each careful step.', ['a_open', 'notrust', 'p_road']],
    against: ['One flawed check is enough to lose everything, and there would be many checks. It is hard to build. And in its own story it ends with people handing control to AI.', ['onepercent', 'a_hand', 'p_aligned']],
    needs: { seen: 'Cheating on a deal can be spotted in time.', judge: 'People can tell, each time, whether the next AI is safe enough.' } },
};
export const ORDER = ['D', 'C', 'B', 'S', 'A'];
export const BACK = [['yes', 'I would back it'], ['if', 'Only if something changed'], ['no', 'I would not back it'], ['unsure', 'I am not sure yet']];

/** change: what the step mainly does. 0 = shows more, 1 = makes racing pay less, 2 = helps people to stop or step in. */
export const CHANGES = ['Shows more', 'Racing pays less', 'People can step in'];
export const STEPS = [
  { id: 'open', name: 'Companies must say what their strongest inside systems can do', change: 0, why: 'You cannot answer a danger that you are not told about.', claims: ['n_open'], against: 'Rivals and thieves would learn from it too, and a company may say only what sounds good.' },
  { id: 'verify', name: 'Pay for better ways to check a deal', change: 0, why: 'A deal needs cheats to be seen in time. This builds the eyes.', claims: ['n_verify', 'p_verify'], against: 'Tools for a deal that nobody signs would do little.' },
  { id: 'track', name: 'Keep track of the special chips', change: 0, why: 'A secret project needs chips, so missing chips are a warning.', claims: ['n_track', 'p_choke'], against: 'It gives governments more to watch, and AI may come to need fewer chips.' },
  { id: 'export', name: 'Enforce the rules on selling chips abroad, or drop them', change: 0, why: 'Its main use for a deal is that fewer chips go missing. As a way to win, it can heat up the race.', claims: ['n_export'], against: 'A rival may see it as an attack, and race harder.' },
  { id: 'budget', name: 'Limit how much computing power goes into making AI stronger', change: 1, why: 'If less can be spent on racing, less can be won by it.', claims: ['n_budget', 'p_fines'], against: 'A side that limits only itself could fall behind.' },
  { id: 'kids', name: 'Test AI companions before children use them', change: 1, why: 'A company that skips the tests could not sell, so cutting corners would stop paying.', claims: ['p_kids'], against: 'Testing takes time, and some children who could be helped would wait.' },
  { id: 'off', name: 'Off-switches that work without the machine\u2019s help', change: 2, why: 'Being able to stop is what makes a mistake one that can be mended.', claims: ['p_off', 'p_five'], against: 'A switch is no use if nobody dares to use it, or if too much depends on the machine.' },
  { id: 'talent', name: 'Bring more AI experts into government', change: 2, why: 'Somebody has to understand what they are looking at before they can step in.', claims: ['n_talent'], against: 'Experts often come from the companies, and may go back to them.' },
];

/**
 * Places where the player's own answers pull against each other. It says so for every plan, in the same way, and calls none of them wrong.
 * a: the saved answers { plans: { D: { back, needs } }, cross: { on }, steps, bet }.
 */
export function clashes(a = {}) {
  const out = [], P = a.plans || {}, on = a.cross?.on || {}, backs = k => P[k]?.back === 'yes';
  for (const k of ORDER) if (backs(k)) for (const [n, text] of Object.entries(PLANS[k].needs)) if (P[k].needs?.[n] === false) out.push(`You would back **${PLANS[k].title}**. But it needs this, and you doubted it: *${text}* How do you answer that?`);
  if (backs('D') && on.shared) out.push('You would back **Plan D: Race**. At the Crossroads, you accepted that a disaster would hurt the winner too. What makes the race worth that risk?');
  if (backs('C') && on.unsure) out.push('You would back **Plan C: A brief slowdown**. At the Crossroads, you accepted that nobody can yet show that such AI is safe. What would you do if the few months run out first?');
  if (backs('B') && on.shared) out.push('You would back **Plan B: Sabotage**. At the Crossroads, you accepted that a disaster would hurt the winner too. How does being in front protect the leader?');
  for (const k of ['S', 'A']) if (backs(k) && on.seen === false) out.push(`You would back **${PLANS[k].title}**. At the Crossroads, you doubted that cheats could be seen in time. How would the deal hold?`);
  if (backs('S') && P.A?.needs?.judge === true) out.push('You would back **Plan S: Shutdown**. But you also think that people can tell whether the next AI is safe enough. Then why stop, and not go on carefully?');
  if (backs('A') && on.unsure) out.push('You would back **Plan A: The deal**. At the Crossroads, you accepted that nobody can yet show that such AI is safe. Who would judge each new step, and what would they need to see?');
  const firm = ORDER.filter(backs); if (firm.length > 1) out.push(`You would back more than one plan: ${firm.map(k => `**${PLANS[k].name}**`).join(firm.length > 2 ? ', ' : ' and ')}. Which would you choose if they could not both be done?`);
  const steps = STEPS.filter(s => a.steps?.[s.id]); if (backs('D') && steps.some(s => s.id === 'budget')) out.push('You would back **Plan D: Race**, and also a limit on computing power for stronger AI. Those two pull in opposite directions. Which matters more to you?');
  return out;
}
/** The report's own test for choosing between A and S, applied to two answers. The report leaves the mixed cases open, and so does the game. */
export const reportTest = (stable, helps) => (stable && !helps ? 'By the report\u2019s own test, those two answers point toward **Plan S**.' : !stable && helps ? 'By the report\u2019s own test, those two answers point toward **Plan A**.' : stable ? 'The report\u2019s test does not settle this one. A lasting deal is a reason for S, and helpful careful work is a reason for A.' : 'The report\u2019s test does not settle this one. If the deal is shaky *and* stronger AI does little for safety, then each plan loses one of its main reasons.');
