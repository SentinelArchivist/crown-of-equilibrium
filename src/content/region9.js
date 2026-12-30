// Region 9: the Star-Forge. The mask comes off. Five plans, the steps for now, the loudest voice, and the finished Charter.
import { say, ask, panel, el, rich, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { state, save, has, mark } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { pairs } from '../battle/gridview.js';
import { bars } from '../battle/more.js';
import { GRIDS } from './codex.js';
import { BUILD, random } from './practice.js';
import { fight, learn, pick, quiz, claimHtml, results } from './common.js';
import { PLANS, ORDER, BACK, STEPS, CHANGES, clashes, reportTest } from './plans.js';
import { finishCharter, hasCharter } from './charter.js';
import { makeMix } from '../theory/generate.js';

const flag = k => 'plan' + k, tested = () => ORDER.filter(k => has(flag(k))).length;
export function goal(map) {
  if (has('done9')) return 'Your journey is complete. Your Charter is in the Menu.';
  if (map !== 'inside') return map === 'overlook' ? 'Speak to Ilse. She will take you inside the Star-Forge.' : 'Return to the Star-Forge, by any of the high stairs.';
  if (!has('mask')) return 'Speak to Ilse, by the stairs.';
  if (tested() < 5) return `Read the five gates, in any order. ${tested()} of 5 done.`;
  if (!has('torch')) return 'Speak to Ilse about the two plans that ask for a deal.';
  if (!has('steps')) return 'Look at the board of steps, on the right.';
  if (!has('loudest')) return 'The way north is open. Face the Loudest Voice.';
  return 'Write your Charter, at the desk in the north.';
}
/** Beneath the Star-Forge, once all eight regions are finished. */
export async function open() {
  if (!has('inside')) { await say('ilse', ['Eight roads. You have walked every one.', 'There is a door in the light. I have never taken anybody through it before.', 'Inside there are no kingdoms, and nobody wears a crown. Are you ready to see it as it is?']); }
  if (await ask('ilse', 'Shall we go in?', ['Yes. Take off the mask', 'Not yet'])) return;
  mark('inside'); enter('inside', 8, 11, 'up');
}

/* ---------- the mask ---------- */
async function mask() {
  if (has('mask')) {
    if (tested() < 5) return say('ilse', `Each gate is a plan that somebody has seriously proposed. ${5 - tested()} still to read. Any order will do.`);
    if (!has('torch')) return torch(); if (!has('steps')) return say('ilse', 'Plans are for governments. The board on the right has smaller things, which could begin now.');
    return say('ilse', has('loudest') ? 'The desk is yours.' : 'The voice in the north has been waiting for somebody who listens to *reasons*.');
  }
  await say('ilse', ['Look down. There is no Aster, and there is no Vane. There never was.', 'There are the **United States** and **China**, and the companies inside them, and everybody else. And the Star-Forge is AI that would outdo people at everything.', 'You learned this with crowns and carts so that you could think about it before you had to take sides. Now you know the shapes. Four riddles first.']);
  await quiz('before9');
  await panel('What the masks stood for', b => { b.innerHTML = [['The kingdoms of Aster and Vane', 'The two countries in front, the United States and China. Neither one is the villain of this story.'], ['The builders', 'The leading AI companies. They race one another as well as their rivals abroad.'], ['The Star-Forge', 'AI that is more capable than people at everything. Nobody has built it yet.'], ['Everybody in the valley', 'You, and some eight billion others. Most have not been asked.']].map(([a, c]) => `<div class="model"><h3>${a}</h3><p>${c}</p></div>`).join('') + ['race', 'p_shared'].map(claimHtml).join(''); });
  const r = await fight({ foe: 'glass', name: 'The Shape Without a Mask', biome: 'star', intro: 'The light gathers into a shape that you know. But there is more of it than there used to be.', outro: 'It stands still, and lets itself be looked at.', phases: [
    { k: 'sort', skill: 'kinds', ask: 'The simple grid had two players and two choices. What did it leave out?', items: [
      { q: 'The companies, racing each other inside each country.', opts: ['Left out', 'Was in the grid'], ok: 0, why: 'A deal between two countries fails if their own companies do not keep it.' },
      { q: 'That both sides can lose at once.', opts: ['Left out', 'Was in the grid'], ok: 1, why: 'That was the low number in the box where both race.' },
      { q: 'Powerful tools that people control, as a third choice.', opts: ['Left out', 'Was in the grid'], ok: 0, why: 'You met it at the Crossroads. It changes how sure rivals need to be.' },
      { q: 'Everybody who has no seat at the table.', opts: ['Left out', 'Was in the grid'], ok: 0, why: 'A deal that suits two players can still be wrong for the rest.' }] },
    pick('A minister says: \u201cThe grid proves that we must race.\u201d What does a grid really show?', ['What follows, *if* its numbers are right', 'Yes. You have carried that sentence since the first day. Hold on to it in here.'], [['What will happen', 'It says what clear-headed players would do with *those* numbers. Change the numbers, and it changes.'], ['What is right', 'No grid can do that. You learned it in the marsh.']], { grid: GRIDS.sky, skill: 'dilemma' }),
  ] });
  if (!r.won) return;
  mark('mask'); learn('mask'); refresh(); await say('ilse', ['Five gates stand around you, one for each plan. They come from the AI 2040 report. Its authors favor Plan A. I will give you the best that can be said for *each* of them, and the worst.', 'You know what I hope for. I want people to stay in charge. But the choosing is yours, and nobody in here will tell you which gate is right.']);
}

/* ---------- the five gates ---------- */
const G = (k, view) => ({ grid: GRIDS[k], view });
const FIGHTS = {
  D: () => ({ foe: 'hare', name: 'The Runner', intro: 'It is already running. It does not say where.', outro: 'It slows, for the first time, and looks back at you.', phases: [
    pick('In the first grid, the winner can use what it wins. In the second, *nobody* can control it, so winning alone is worth 3 and not 9. What has changed?', ['Racing is no longer better whatever the rival does. It is now a problem of trust', 'Yes. In the first grid, 9 beats 6. In the second, 3 does not. So everything turns on one question: could the winner really control it?'], [['Nothing. Both are still dilemmas', 'Compare the gold numbers when the rival holds back. In the second grid, racing gives 3 and holding back gives 6.'], ['Now nobody would ever race', 'If you expect your rival to race, racing still gives 2, and holding back gives 0.']], { node: () => pairs([['The prize is real', GRIDS.prize], ['The prize is not', GRIDS.noprize]]), skill: 'names' }),
    { k: 'dial', skill: 'risks', label: 'How many are racing?', min: 1, max: 20, step: 1, start: 1, ask: 'Suppose that each racer has a 10 in 100 chance of losing control. Slide to the *smallest* number of racers that makes it more likely than not that **somebody** does.', draw: n => `<p><b>${n} racer${n === 1 ? '' : 's'}</b></p>${bars([['Somebody loses control', Math.round(100 * (1 - .9 ** n))]], 0, 100)}<p class="note">Chances in 100. The 10 is invented.</p>`, test: n => (n === 7 ? true : 1 - .9 ** n < .5 ? 'Still less than 50 in 100. Try more.' : 'That is more than you need. Is there a smaller number that passes 50?'), why: 'Seven racers: about 52 in 100. If *anybody\u2019s* mistake can hurt everybody, then careful builders do not make up for careless ones. A crowded race is more dangerous than its safest runner.' },
    pick('The best argument for racing is: \u201cA side that stops *alone* only hands the lead to others.\u201d What does it really argue against?', ['Stopping alone. It says nothing against a deal that both sides can check', 'Yes. It is a good argument, and it points at the right problem. In a dilemma you do not win by being the one who holds back. You win by changing the game.'], [['Any kind of slowing down', 'Look at the box where both hold back. Nobody is alone there.'], ['Nothing. It is simply false', 'It is true in the grid. Holding back while the rival races is the worst box for you.']], { ...G('sky'), skill: 'talk' }),
  ] }),
  C: () => ({ foe: 'wheel', name: 'The Borrowed Hour', intro: 'Sand runs through a small glass. Somebody has written *soon* on it.', outro: 'The last grain falls. Nothing else has changed.', phases: [
    { k: 'turns', skill: 'turns', take: 'Start again', pass: 'Keep pausing', none: 'If the pause holds to the end', game: { who: ['The leader', 'The rival'], nodes: [{ p: 0, stop: [6, 2] }, { p: 1, stop: [2, 6] }, { p: 0, stop: [5, 3] }, { p: 1, stop: [3, 5] }], end: [4, 4] }, ask: 'A pause, month by month. Whoever starts again first gets ahead. Invented numbers. Work backward: how long does the pause last?', after: 'It does not last at all. Each expects the other to break it later, so nobody waits.' },
    pick('What could make a pause like this one hold?', ['Seeing at once if anybody starts again, so that going first wins nothing', 'Yes. Checking, again. In the report\u2019s story, no way of checking was agreed, and that is why this pause fails.'], [['A longer pause', 'Add ten more months. The last one is still the last one, and the reasoning runs back from there.'], ['A stronger wish for it to hold', 'Both would like it to hold: 4 and 4. The wish moves no numbers.']], { skill: 'turns' }),
    pick('The report\u2019s authors were asked how likely it is that control is lost under this plan. Their guesses run from about 20 to about 70 in 100. What follows from the *lowest* guess?', ['Even the most hopeful of them sees a 1 in 5 chance of losing control', 'Yes. You do not need to know who is right to know that this is a great risk. Would you board a ship that sinks one time in five?'], [['That it is safe enough', 'Would you say so of a bridge that falls one time in five?'], ['Nothing, because they disagree', 'They disagree about *how bad* it is. Not one of them calls it small.']], { node: () => el('div', '', claimHtml('dissent')), skill: 'risks' }),
  ] }),
  B: () => ({ foe: 'rams', name: 'The Drawn Blade', intro: 'Two shapes lean toward each other across a very small table.', outro: 'They lean back, a little.', phases: [
    { k: 'nash', skill: 'nash', grid: GRIDS.blade, ask: 'Two powers. Each can **press on**, sabotage included, or **give way**. If both press on, it may end in war. Invented numbers. Find every steady box.', after: 'Two steady boxes, and each side prefers a different one. You know this shape. It is the game of nerve.' },
    pick('The plan works if the other side gives way. What if the other side is *just as sure* that you will?', ['Both press on, and both reach the worst box', 'Yes. Nobody has to want a war. Two confident guesses are enough.'], [['The stronger side wins', 'In the box where both press on, look at who wins. It says 0 and 0.'], ['They split the difference', 'There is no box for that. Each has to choose without knowing.']], { ...G('blade'), skill: 'names' }),
    pick('Some say: \u201cWe will use the lead to be careful.\u201d What should you ask them?', ['What will make you slow down, once you are ahead and still afraid?', 'Yes. The fear that starts the plan does not go away when you are in front. The authors think that this is how it slides into a plain race.'], [['How large will the lead be?', 'Worth knowing. But a large lead is no use to safety if nobody slows down.'], ['Nothing. Being ahead makes people careful', 'It might. In the report\u2019s story, it does not.']], { node: () => el('div', '', claimHtml('b_slide')), skill: 'talk' }),
  ] }),
  S: () => ({ foe: 'vane', name: 'The Closed Door', intro: 'A plain door, shut. There is no lock on it. There is only an agreement.', outro: 'The door stays shut, and it is quiet enough to think.', phases: [
    { k: 'dial', skill: 'repeat', label: 'How likely is another year of the deal?', min: 0, max: 90, step: 5, start: 15, ask: 'Keeping the deal is worth 6 a year. A cheat gets 10 once, and after that everybody races, for 2 a year. Slide until keeping it is worth as much as cheating.', draw: p => `<p><b>${p} in 100</b></p>${bars([['Keep the deal', Math.round(60 / (1 - p / 100)) / 10], ['Cheat now', Math.round(10 * (10 + 2 * (p / 100) / (1 - p / 100))) / 10]], 0, 60)}<p class="note">Everything added up, year after year. Invented numbers.</p>`, test: p => (p === 50 ? true : p < 50 ? 'Cheating is still ahead. The future is not likely enough yet.' : 'Keeping it is ahead there. Find the point where they are level.'), why: 'At 50 in 100 they are level: 12 and 12. Above that, keeping the deal pays. You know the rule from the port: (10 \u2212 6) \u00f7 (10 \u2212 2) = 1/2.' },
    pick('Now inspectors catch a cheat sooner, so that cheating is worth 7 and not 10. How likely must another year be?', ['Only 20 in 100', 'Yes. (7 \u2212 6) \u00f7 (7 \u2212 2) = 1/5. A deal that is watched well can live through *much* less certain times.'], [['Still 50 in 100', 'The prize for cheating fell from 10 to 7. Put 7 into the rule.'], ['70 in 100', 'It should become easier to keep the deal, and not harder.']], { skill: 'repeat', hints: ['The rule: (cheat \u2212 keep) \u00f7 (cheat \u2212 what comes after).'] }),
    pick('The authors fear that a stop would break down in about ten years. What is the best reply of somebody who backs it?', ['Ten years is time to learn and to plan, and a stop can be ended later. A disaster cannot', 'Yes. That is the bet that you met at the Crossroads. The other side can answer that a race which starts again in worse times could be more dangerous than careful work now. Both are serious.'], [['The deal is certain to last', 'Nobody can promise that. The report gives an example of a treaty that did not.'], ['It does not matter whether it lasts', 'It matters a great deal, if what follows is another race.']], { node: () => el('div', '', claimHtml('s_break')), skill: 'stakes' }),
  ] }),
  A: () => ({ foe: 'lens', name: 'The Open Book', intro: 'A great book lies open, and everybody can read every page. That is the idea of it.', outro: 'The book stays open. One page is still blank.', phases: [
    { k: 'mix', skill: 'mix', only: 'row', grid: GRIDS.watch, ask: { row: 'One inspector cannot be everywhere. Set the inspector\u2019s odds, so that a cheat gains nothing by choosing either one. Use the gap rule. (Invented numbers.)' } },
    { k: 'dial', skill: 'risks', label: 'How many judges?', min: 1, max: 8, step: 1, start: 1, ask: 'Before each new AI, judges must *all* agree that it is safe. Suppose that each one misses a hidden flaw half the time. Slide to the smallest number that lets a flaw through less than **5 times in 100**.', draw: n => `<p><b>${n} judge${n === 1 ? '' : 's'}</b></p>${bars([['A flaw gets past them all', Math.round(1000 * .5 ** n) / 10]], 0, 100)}<p class="note">Chances in 100. The half is invented.</p>`, test: n => (n === 5 ? true : .5 ** n * 100 >= 5 ? 'Still 5 in 100 or more. Add a judge.' : 'That is more than you need. Try fewer.'), why: 'Five judges: about 3 in 100. But only if they judge *separately*. If all five believe the same hopeful story, then five judges are only one.' },
    pick('So what would worry you most about \u201ceach step was approved\u201d?', ['The judges may share the same blind spot, and there will be many steps', 'Yes. Those are two different dangers, and the report names both: judges who lean toward hope, and small risks taken again and again.'], [['That there are too many judges', 'More judges help, if they are truly separate.'], ['That the steps are too slow', 'Some will say so. But slowness is not what lets a flaw through.']], { node: () => el('div', '', claimHtml('onepercent')), skill: 'risks' }),
  ] }),
};
const claimsHtml = l => l.map(claimHtml).join('');
async function gate(k) {
  const p = PLANS[k]; if (!has('mask')) return say('', 'A gate of light, with one letter over it. You will understand it better once Ilse has spoken.');
  if (has(flag(k)) && await ask('', `**${p.title}.** ${p.what}`, ['Look at my answers again', 'Leave it'])) return;
  if (!has(flag(k))) {
    await panel(p.title, b => { b.innerHTML = `<p><b>${p.what}</b></p>${claimsHtml(p.claims)}`; });
    const r = await fight({ biome: 'star', ...FIGHTS[k]() }); if (!r.won) return;
    await panel(`${p.title}: the best case for it`, b => { b.innerHTML = `<p>${rich(p.best[0])}</p>${claimsHtml(p.best[1])}`; });
    await panel(`${p.title}: the strongest objection`, b => { b.innerHTML = `<p>${rich(p.against[0])}</p>${claimsHtml(p.against[1])}`; });
  }
  const old = state.answers.plans?.[k], needs = { ...old?.needs }; let back = old?.back || '';
  await panel(`${p.title}: what do you think?`, (b, close) => {
    const go = button('Keep my answers', () => { if (Object.keys(p.needs).some(n => needs[n] === undefined) || !back) { note.textContent = 'Answer each line first. \u201cI am not sure yet\u201d is an answer too.'; return; } close(); }, 'btn go'), note = el('p', 'note'); note.setAttribute('role', 'status');
    const choice = (options, now, set, cls = 'row') => { const r = el('div', cls); for (const [v, name] of options) { const x = button(name, () => { set(v); [...r.children].forEach(c => c.setAttribute('aria-pressed', c === x)); }); x.setAttribute('aria-pressed', v === now); r.append(x); } return r; };
    b.append(el('p', '', rich('For this plan to work, these would have to be true. There are no right answers here, and only you will see them.')));
    for (const [n, text] of Object.entries(p.needs)) b.append(el('p', 'need', rich(`**${text}**`)), choice([[true, 'I think so'], [false, 'I doubt it']], needs[n], v => { needs[n] = v; }));
    b.append(el('h3', '', 'So, would you back it?'), choice(BACK, back, v => { back = v; }, 'opts pickone'), note, go);
  }, []);
  state.answers.plans = { ...state.answers.plans, [k]: { back, needs } }; save(); if (!has(flag(k))) { mark(flag(k)); sfx('gate'); refresh(); if (tested() === 5) await say('ilse', 'That is all five. Come here a moment. Two of those gates are closer to each other than they look, and one thing about them troubles me.'); }
}

/* ---------- who holds the torch ---------- */
async function torch() {
  await say('ilse', ['Plan S and Plan A both ask rivals for a deal that is checked. Both would end the race. So where do they part?', 'Read these two side by side.']);
  await panel('The end of the story', b => { b.innerHTML = '<h3>How Plan A ends</h3>' + claimHtml('a_hand') + '<h3>What the other group says</h3>' + claimsHtml(['p_aligned', 'p_never']) + '<p>These are not two ways of saying the same thing. One group would hand over control when the machines have earned it. The other says that it should never be handed over, however good the machines may be.</p>'; });
  const q = await ask('ilse', 'What kind of disagreement is that?', ['Mostly about facts: can we know that the machines are good?', 'Mostly about values: should people stay in charge, even then?', 'Both, and it helps to keep them apart']);
  await say('ilse', [q === 2 ? 'Yes. That is Edda\u2019s lesson, and it matters nowhere more than here.' : 'That is half of it. There is a question about facts, *and* a question about values. Keep them apart, as Edda taught you.', 'I shall tell you where I stand. I would not hand it over. A future that we did not choose is not ours, however kind it is. But that is a value. I cannot prove it to you, and I will not pretend that I can.']);
  const stable = !(await ask('ilse', 'The report offers a test for choosing between S and A. First: do you think that a deal between rivals could last for many years?', ['Yes, I think so', 'No, I doubt it'])), helps = !(await ask('ilse', 'Second: would building stronger AI, carefully and step by step, do much to make AI safer?', ['Yes, I think so', 'No, I doubt it']));
  state.answers.test = { stable, helps }; save();
  await panel('The report\u2019s own test', b => { b.innerHTML = claimHtml('a_test') + `<p>${rich(reportTest(stable, helps))}</p><p>${rich('That is what the *report* would say. You may think that it asks the wrong questions. It does not ask who should be in charge at the end.')}</p>`; });
  mark('torch'); learn('plans'); refresh(); await say('ilse', 'Now, something smaller. Great plans are for governments. But there is a board over there of things that could begin this year.');
}

/* ---------- steps for now ---------- */
async function steps() {
  if (!has('torch')) return say('', 'Eight small boards, nailed to a larger one. They will make more sense once you have read all five gates and spoken with Ilse.');
  if (!has('steps')) {
    const sort = l => ({ k: 'sort', skill: 'talk', ask: 'What does each step mainly change?', items: l.map(s => ({ q: `${s.name}.`, opts: CHANGES, ok: s.change, why: s.why })) });
    const r = await fight({ foe: 'urn', name: 'The Smaller Steps', biome: 'star', intro: 'It is made of many small pieces, and none of them is impressive.', outro: 'Put together, they make a kind of stair.', phases: [
      sort(STEPS.slice(0, 4)), sort(STEPS.slice(4)),
      pick('None of these steps ends the race. Why might they still matter?', ['They build what a deal would need: eyes to see with, and hands to stop with', 'Yes. And they are worth having whichever large plan you prefer. That is a good sign in a step.'], [['Together they make AI safe', 'Nobody claims that. They make other things possible.'], ['They do not. Only a treaty matters', 'A treaty that nobody can check would be a promise with trumpets.']], { skill: 'talk' }),
    ] });
    if (!r.won) return;
  }
  const mine = { ...state.answers.steps };
  await panel('Steps for now', b => {
    b.append(el('p', '', rich('Each step has its reason and its strongest objection. Choose the ones that **you** would support. You may choose none.')));
    for (const s of STEPS) { const d = el('div', 'model'), x = button('', () => { mine[s.id] = !mine[s.id]; label(); }), label = () => { x.textContent = mine[s.id] ? 'I support this' : 'Support this?'; x.setAttribute('aria-pressed', !!mine[s.id]); }; label(); d.innerHTML = `<h3>${rich(s.name)}</h3><p>${rich(s.why)}</p>${claimsHtml(s.claims)}<p><b>Against it:</b> ${rich(s.against)}</p>`; d.append(x); b.append(d); }
  }, ['Keep my choices']);
  state.answers.steps = mine; save(); if (!has('steps')) { mark('steps'); sfx('gate'); refresh(); await say('ilse', 'Good. One thing more, before the desk. In the north there is a voice. It has an answer to everything, and it is always *loud*.'); }
}

/* ---------- the Loudest Voice ---------- */
/** Bad arguments from both directions. Each boss fight draws two of each. */
export const LOUD = {
  fast: [
    ['\u201cTHE EXPERTS DISAGREE! SO FULL SPEED AHEAD!\u201d', 'If they disagree, then nobody can promise that it is safe', 'Yes. Doubt is a reason for care, when the mistake cannot be mended.', [['Then we must wait until they all agree', 'You may never get that. You can still ask what is wise across the whole range.'], ['Quite right. Nobody knows anything', 'They know a good deal. They differ about how likely the worst is.']]],
    ['\u201cIF WE DO NOT BUILD IT, THEY WILL! SO WE MUST!\u201d', 'That is a reason not to stop *alone*. Both sides can say it, and that is the trap', 'Yes. It is the voice of the dilemma itself. The way out is a deal that can be checked, and not a faster race.', [['True. There is no other choice', 'What about both holding back, with each able to see the other?'], ['False. They would never build it', 'You cannot know that. The argument has to stand without it.']]],
    ['\u201cTHE RISK IS ONLY ONE IN A HUNDRED!\u201d', 'How many times, and what is lost if it goes wrong?', 'Yes. Small risks add up, and this one cannot be taken back.', [['Then it is safe', 'Would you say so the hundredth time?'], ['Nobody should ever take any risk', 'Then nobody would cross a street. Ask what is at stake, and how often.']]],
    ['\u201cTHE MACHINE WILL BE KIND! WHO CARES WHO IS IN CHARGE?\u201d', 'Being kind is a fact about the machine. Who should be in charge is a question of values', 'Yes. And somebody would have to check that it is kind, while it can still be stopped.', [['Kind machines are impossible', 'Perhaps, perhaps not. The argument fails even if they are possible.'], ['True. Good results are all that count', 'That is a value too, and many people do not share it.']]],
    ['\u201cNOBODY CAN STOP PROGRESS! IT IS FATE!\u201d', 'People have held back dangerous inventions before. It is hard, and it is not impossible', 'Yes. The strongest AI needs rare chips and a great deal of power. That gives people something to hold on to.', [['True. We can only watch', 'Then why does the voice need to shout?'], ['Stopping things is always easy', 'It is not. Most of what you have learned here is about why.']]],
  ],
  slow: [
    ['\u201cTHE GRID PROVES IT! THE RACE IS A PRISONER\u2019S DILEMMA!\u201d', 'It proves what follows *from its numbers*. Somebody had to choose the numbers', 'Yes. With other values, it is a problem of trust, or of nerve. A good cause does not excuse a bad argument.', [['Quite right. Mathematics cannot be wrong', 'The sums are right. The numbers that went in are a judgment.'], ['Grids can never tell us anything', 'They tell you what follows from what. That is a great deal.']]],
    ['\u201cEVERYONE WHO WORKS ON AI IS WICKED!\u201d', 'A trap needs no villains. Sensible people can each do their best and end up there', 'Yes. Rowan and Colm were not wicked either. If you blame the people, you will miss what has to change.', [['True. That explains everything', 'Then replacing them would be enough. Would the next ones face other numbers?'], ['Nobody is ever to blame', 'People still answer for what they do. But blame does not open the trap.']]],
    ['\u201cSIGN ANY TREATY! A PROMISE IS BETTER THAN NOTHING!\u201d', 'A promise that nobody checks moves no numbers. It may even hide the race', 'Yes. Ask how cheats would be seen, and what they would lose.', [['True. Words change the world', 'What did they change for the two prisoners?'], ['Treaties never work', 'Some have held for a long time. Checking is what helps them.']]],
    ['\u201cAI HAS NEVER DONE ANYBODY ANY GOOD!\u201d', 'It already helps in medicine and science. The question is which kind to build, and who controls it', 'Yes. If you want people in charge of powerful tools, you have to admit that the tools are worth having.', [['True. Ban it all', 'Tell that to a doctor who found an illness in time.'], ['It has only ever done good', 'Criminals use it too. You read that at the Crossroads.']]],
    ['\u201cMOST PEOPLE WANT TO WAIT! SO WAITING IS RIGHT!\u201d', 'It shows what people want. That matters, but it does not settle what is wise', 'Yes. Both things count: what people want for themselves, and whether it would work.', [['True. The majority is always right', 'You have seen a vote go around in a circle.'], ['What people want does not matter', 'They will live with the result. It has to count for something.']]],
    ['\u201cIT IS CERTAIN TO KILL US ALL! NOTHING ELSE MATTERS!\u201d', 'Nobody has shown that it is certain. And the case for care does not need it to be', 'Yes. Even a small chance is enough, when the loss cannot be undone. Do not claim more than you know.', [['True. The experts all say so', 'They do not. Their guesses are very far apart.'], ['Then there is no danger', 'Not certain is a long way from *not possible*.']]],
  ],
};
const loud = r => ['fast', 'slow'].flatMap(k => r.shuffle(LOUD[k]).slice(0, 2)).map(([q, good, yes, bad]) => pick(q, [good, yes], bad, { skill: 'talk' }));
async function voice() {
  if (has('loudest')) return;
  if (!has('steps')) return say('', 'Something in the north is shouting. You cannot make out any reasons yet, only the noise.');
  await say('', '\u201cAT LAST!\u201d it booms, from everywhere at once. \u201cANOTHER ONE WHO HAS COME TO AGREE WITH ME!\u201d');
  const r = await fight({ foe: 'speaker', name: 'The Loudest Voice', biome: 'star', insight: 90, strict: true, intro: 'It argues for both sides, badly, and it never stops. Lose every heart and we begin again with fresh puzzles.', outro: 'It opens its mouth, and for once it has nothing to say. Somewhere behind it, you can hear people *talking*.', phases: () => {
    const q = random(), [a, b, c, d] = q.shuffle(loud(q)); return [a, BUILD.names(q)[0], { k: 'mix', skill: 'mix', make: () => makeMix(random()) }, b, BUILD.trust(q)[0], BUILD.risks(q)[0], c, BUILD.repeat(q)[0], BUILD.stakes(q)[0], d];
  } });
  if (r.won) { mark('loudest'); sfx('gate'); refresh(); await say('ilse', 'Listen. That is what it sounds like when nobody is shouting. Go on. The desk is free.'); }
}

/* ---------- the desk ---------- */
async function desk() {
  if (!has('loudest')) return;
  if (has('done9')) return finishCharter('Your Charter');
  await say('ilse', ['Eight lines, from eight roads. Five gates. A handful of small steps. Now put them together, on one page, in your own words.', 'I have told you what I think, all the way here. This page is not for that. If you disagree with me, and can say why, then I have done my work.']);
  const list = clashes(state.answers);
  if (list.length) await panel('Before you write', b => { b.append(el('p', '', rich('These are places where your own answers pull against each other. That does not make them wrong. A strong Charter says how it deals with them.'))); for (const t of list) b.append(el('p', 'model', rich(t))); });
  await finishCharter('Your Charter'); if (!hasCharter() && !(await ask('ilse', 'The page is still empty. Shall we leave it so for now? You can always write it later, in the Menu.', ['Let me write it now', 'Leave it for now']))) return desk();
  await finish();
}
async function finish() {
  await say('ilse', 'Four last riddles. The very last.'); const right = await quiz('after9'); mark('done9'); refresh(); sfx('win');
  await results('The journey is complete', '9', right, ['You can read a grid, spot a trap, test a deal, weigh a bet, and tell a fact from a value. And you can say what you think should be done about AI, and *why*.', 'Your Charter is in the **Menu**. Send it to somebody who will disagree with it, and listen to what they say.', 'The **Strategist\u2019s Table** is there for any other tangle that life hands you. Doubtlings still wander, if you want to stay sharp.']);
  await say('ilse', ['When you came to me, you asked why clever people walk into disaster together. Now you can answer that yourself.', 'It is not fate. It is a game, and people wrote the rules. So people can change them.', 'Go well, Strategist.']); enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  if (map !== 'inside') return [];
  const out = [{ id: 'ilse', person: 'ilse', x: 6, y: 10, dir: 'right', act: mask, bang: !has('mask') || (tested() === 5 && !has('torch')) }];
  for (const [k, x, y] of [['D', 3, 8], ['C', 5, 6], ['B', 9, 8], ['S', 12, 6], ['A', 14, 8]]) out.push({ id: 'gate' + k, look: 'slab', mark: k, lit: has(flag(k)), x, y, act: () => gate(k), bang: has('mask') && !has(flag(k)) });
  out.push({ id: 'steps', look: 'sign', x: 11, y: 10, act: steps, bang: has('torch') && !has('steps') });
  if (!has('loudest')) { out.push({ id: 'voice', look: 'big', foe: 'speaker', x: 8, y: 5, w: 2, act: voice, bang: has('steps') }); for (const x of [8, 9]) out.push({ id: 'ng' + x, look: 'gate', x, y: 3, act: () => say('', 'Behind this gate there is a desk, and a lamp, and a blank page.') }); }
  out.push({ id: 'desk', look: 'desk', x: 8, y: 1, w: 2, act: desk, bang: has('loudest') && !has('done9') });
  for (const x of [8, 9]) out.push({ id: 'io' + x, x, y: 12, solid: false, step: () => enter('overlook', 7, 9, 'down') });
  return out;
}
