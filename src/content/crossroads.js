// The Crossroads: the short road's last stop. Four ideas, six assumptions, a bet, the strongest objections, and a one-page Charter.
import { say, ask, panel, el, rich, button, counter } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { state, save, has, mark, short } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { gridView, pairs } from '../battle/gridview.js';
import { board, SWITCHES } from '../theory/board.js';
import { bars } from '../battle/more.js';
import { race, careful, tipping, wiser } from '../theory/bet.js';
import { finishCharter, hasCharter } from './charter.js';
import { GRIDS } from './codex.js';
import { fight, learn, pick, claimHtml } from './common.js';

const stones = () => ['x1', 'x2', 'x3', 'x4'].filter(has).length;
export function goal(map) {
  if (has('cross') && map === 'crossroads' && !has('bet')) return stones() < 4 ? 'There is a new stone here. Read the fourth one.' : 'Step up to the board. There is something new on it.';
  if (has('cross')) return 'The short road is complete. Ilse can start you on the full journey.';
  if (map !== 'crossroads') return 'Speak to Ilse, outside the academy. She will take you to the Crossroads.';
  if (stones() < 4) return `Read the four standing stones. ${stones()} of 4 done.`;
  return 'Step up to the assumptions board, at the north end.';
}
/** Ilse, in the village, once Region 1 is finished. Resolves to true if the player went. */
export async function invite() {
  if (!has('crossSeen')) { await say('ilse', ['There is one more place I want to show you, at the edge of the sky. I call it the **Crossroads**.', 'It asks one question. *If you accept a few things about AI, what follows?* And it shows you every one of those things, so that you can take them away again.', 'I have a view of my own, and I shall not hide it. I think that people should stay in charge of what they build. I shall make that case as strongly as I honestly can, and give you the best answers to it. Then *you* decide.']); mark('crossSeen'); }
  if (await ask('ilse', 'Shall we go now?', ['Yes, take me there', 'Not yet'])) return false;
  enter('crossroads', 7, 9, 'up'); return true;
}

/* ---------- the four stones ---------- */
async function stone1() {
  const g = GRIDS.sky;
  const r = await fight({ foe: 'scales', name: 'The Winner\u2019s Shadow', biome: 'star', intro: '\u201cSomebody has to win,\u201d says the stone. Is it so?', outro: 'The shadow looks down at its empty hands.', phases: [
    pick('Aster\u2019s ministers say: \u201cWhatever Vane loses, we win.\u201d Read the grid. Are they right?', ['No. In one box, both of them end up with almost nothing', 'Right. In a **win-lose** game, one side\u2019s loss is always the other\u2019s gain. Here both can lose at once, so this is a different kind of game.'], [['Yes. Rivals can never both lose', 'Look at the box where both race: 1 and 1. Who won that?'], ['Yes. The two numbers in every box add up to the same', 'Add them: 1 and 1 make 2, but 6 and 6 make 12.']], { grid: g, skill: 'dilemma' }),
    { k: 'tell', title: 'What does the winner win?', node: () => el('div', '', ['p_first', 'bothlose'].map(claimHtml).join('')), text: 'Two groups that study the race make the same point in different words. The prize in a race is worth something only if the winner can *use* it.' },
    { k: 'cell', skill: 'read', grid: g, ask: 'Tap the box where **both** do badly.', target: [0, 0], why: 'Both race, and both get 1. It is also where clear-headed rulers end up, because racing is better for each, whatever the other does.', wrong: (a, b) => (a && b ? 'That is the best box for both together: 6 and 6.' : 'One of them does very well there. Find the box where neither does.') },
    pick('Suppose the Forge wakes and obeys *nobody*. Who has won the race?', ['Nobody. If it is outside anyone\u2019s control, then it is outside the winner\u2019s control too', 'Yes. That is why the numbers for a race are so low in this grid. If you do not believe that such a thing could happen, the numbers should be different. We shall come to that.'], [['Whoever woke it first', 'They were first to lose control of it.'], ['Whoever held back', 'They live under the same sky.']], { grid: g, skill: 'dilemma' }),
    pick('Both rulers can see the bad box coming. Why do they still race?', ['Each does better by racing, whatever the other does', 'Yes. It is the prisoner\u2019s dilemma again. Seeing the trap does not open it. Something has to change the numbers.'], [['They have not understood the danger', 'They understand it perfectly. Compare the gold numbers in each column: 1 beats 0, and 7 beats 6.'], ['They want to destroy each other', 'Look at the numbers. Each cares only about its own.']], { grid: g, skill: 'talk' }),
  ] });
  if (r.won) { mark('x1'); refresh(); }
}
async function stone2() {
  const g = GRIDS.doubt;
  const r = await fight({ foe: 'hare', name: 'The Shadow of Doubt', biome: 'star', intro: 'Something small and fast circles the stone, always just out of sight.', outro: 'It sits still at last, and it is only a hare.', phases: [
    { k: 'tell', title: 'When both would rather stop', grid: g, text: 'Now suppose that both rulers fear the race so much that each would rather *both* hold back (8) than win alone (6). Nobody is greedy here. Is the trouble over?' },
    pick('Aster is **sure** that Vane will hold back. What is Aster\u2019s best choice?', ['Hold back', 'Yes: 8 beats 6. So both holding back can last, once they are there.'], [['Race', 'Look only at the column where Vane holds back. Racing gives Aster 6, and holding back gives 8.']], { grid: g, skill: 'reply' }),
    pick('And if Aster is **sure** that Vane will race?', ['Race', 'Yes: 3 beats 0. So both racing can last too. The game has *two* endings that hold, and one is far better for both.'], [['Hold back', 'Look only at the column where Vane races. Holding back gives Aster 0, and racing gives 3.']], { grid: g, skill: 'reply' }),
    { k: 'dial', skill: 'reply', label: 'How likely is Vane to hold back?', min: 0, max: 100, step: 5, start: 90, ask: 'So everything turns on what each believes. How sure must Aster be before holding back is the better choice on average? Slide until the two are level.', draw: p => `<p><b>${p} times in 100</b></p>${bars([['Hold back', 8 * p / 100], ['Race', (6 * p + 3 * (100 - p)) / 100]], 0, 8)}`, test: p => (p === 60 ? true : p > 60 ? 'Holding back is ahead there. Try lower.' : 'Racing is ahead there. Try higher.'), why: 'About 60 in 100. If Aster is less sure than that, racing is better on average, even though *neither of them wants a race*.' },
    pick('Aster is half sure of Vane. Vane is half sure of Aster. Both would love to stop. What happens?', ['Both race, out of doubt', 'Yes. This is called a **stag hunt**, after an old story about two hunters. The enemy is not greed. It is not being sure enough.'], [['Both hold back, because both want to', 'Wanting is not enough. At 50 in 100, holding back averages 4 and racing averages 4.5.'], ['They take turns', 'Nothing here lets them take turns.']], { grid: g, skill: 'reply' }),
  ] });
  if (r.won) { mark('x2'); refresh(); }
}
async function stone3() {
  const g = GRIDS.watched;
  const r = await fight({ foe: 'dice', name: 'The Open Window', biome: 'star', intro: 'The third stone has a hole cut clean through it. You can see the other side.', outro: 'Light comes through the stone from both sides.', phases: [
    { k: 'tell', title: 'Now add a window', grid: g, text: 'The same two rulers. But now, if one starts to race, the other sees it at once and races too. Nobody can be left behind. So wherever only one races, both end up at 3. Compare this with the grid on the last stone.' },
    pick('How sure must Aster be of Vane *now*?', ['Hardly sure at all. Holding back is never worse, and it is better if Vane does the same', 'Yes. Checking does not *create* trust. It makes less trust enough. That is the whole reason for inspectors.'], [['Still 60 in 100', 'If Vane races, Aster now gets 3 either way. Being too trusting costs nothing.'], ['Completely sure', 'It is the other way around. The cost of being wrong has gone.']], { grid: g, skill: 'reply' }),
    { k: 'sort', skill: 'talk', ask: 'Which of these would really change the numbers?', items: [
      { q: 'Both rulers sign a promise, with trumpets.', opts: ['Changes them', 'Changes nothing'], ok: 1, why: 'A promise that nobody checks or enforces moves no numbers.' },
      { q: 'Inspectors find any hidden forge within days, and then the deal is off.', opts: ['Changes them', 'Changes nothing'], ok: 0, why: 'A cheat who is caught in days gains almost nothing.' },
      { q: 'Inspectors find a hidden forge, write a report, and nobody acts on it.', opts: ['Changes them', 'Changes nothing'], ok: 1, why: 'Being seen costs a cheat nothing unless something happens next.' },
      { q: 'A cheat loses the metals that every forge needs.', opts: ['Changes them', 'Changes nothing'], ok: 0, why: 'A real cost makes cheating worth less, as long as the cheat is caught.' }] },
    pick('So what two things does a deal need, if rivals are to sign it *without* trusting each other?', ['Cheating is seen in time, and it brings a real cost', 'Exactly. People who work on this call the first one **verification** and the second one **enforcement**.'], [['Good will, and a fine speech', 'They would be nice to have. They move no numbers.'], ['Secrecy, and speed', 'Those are what a race needs.']], { skill: 'talk' }),
  ] });
  if (r.won) { mark('x3'); refresh(); }
}
/** Race, build tools that people control, or stop. The third choice changes how sure rivals must be. */
async function stone4() {
  const g = GRIDS.doors, both = () => pairs([['Race or Stop', GRIDS.stopdoor], ['Race or Tools', GRIDS.tooldoor]]);
  const r = await fight({ foe: 'glass', name: 'The Door Nobody Mentioned', biome: 'star', intro: 'Two doors stand in the dark: *Race* and *Stop*. Everybody argues about which one to take. Nobody has looked behind you.', outro: 'The third door was open the whole time.', phases: [
    { k: 'tell', title: 'Clever is not the same as free', node: () => el('div', '', ['p_dials', 'p_tools'].map(claimHtml).join('')), text: 'People often speak as if there were two choices: build ever stronger AI that acts alone, or give up on AI. This group says that there is another one: build powerful **tools**, and keep people in charge of them.' },
    { k: 'sort', skill: 'kinds', ask: 'Which of these is a tool in that sense, and which has all three dials turned up?', items: [
      { q: 'It reads ten thousand medical papers, and a doctor decides what to do.', opts: ['A tool', 'All three high'], ok: 0, why: 'Very clever, but it does not act alone.' },
      { q: 'It runs a warehouse all night with no help, and can do nothing else.', opts: ['A tool', 'All three high'], ok: 0, why: 'It acts alone, but only at one narrow job, inside limits that people set.' },
      { q: 'It can do any job that a person can, better, and it sets its own plans.', opts: ['A tool', 'All three high'], ok: 1, why: 'Clever, general, and free to act alone. That is what the race is aiming at.' }] },
    pick('Here are all three choices for two rivals. Compare **Tools** with **Stop**, one column at a time. What do you find?', ['Tools is better than Stop whatever the rival does, so Stop can be crossed out', 'Yes. In this grid, 1 beats 0, 8 beats 4, and 6 beats 5. People get much of the good of AI *and* stay in charge.'], [['Stop is better than Tools', 'Look at the gold numbers. In the middle column, Tools gives 8 and Stop gives 4.'], ['Neither beats the other', 'Check all three columns. Is there one where Stop gives more?']], { grid: g, skill: 'dominant' }),
    pick('If the only choices were Race and Stop, each side would need to be about **67 in 100** sure of the other before holding back paid. With Tools in place of Stop, it is about **20 in 100**. Why so much less?', ['Holding back is no longer a sacrifice. There is more to gain, and less to lose', 'Exactly. The third door does not make rivals kinder. It makes the safe choice *worth more*. That is why it matters so much for a deal.'], [['Because the rivals trust each other more', 'Their trust did not change. The numbers did.'], ['Because racing has become impossible', 'It is still there, and if the rival races, racing is still the best reply. Look at the first column.']], { node: both, skill: 'trust' }),
    pick('What is the strongest worry about the third door?', ['A powerful tool might be turned into something that acts alone', 'Yes, and the group that argues for tools admits it. So somebody has to check that tools *stay* tools. People who prefer to stop outright say that a full stop is easier to check.'], [['Tools can never be useful', 'Much of the good that AI does today is done by tools.'], ['Nobody would want them', 'People want help that they can rely on.']], { node: () => el('div', '', claimHtml('p_convert')), skill: 'talk' }),
  ] });
  if (r.won) { mark('x4'); refresh(); await say('ilse', has('cross') ? 'So the choice was never only *race* or *stop*. Come and look at the board again. There is something new on it.' : 'Four stones, four ideas. Both can lose. Doubt alone can cause a race. Checking makes less trust enough. And there is a door between *race* and *stop*. Now come and see the board.'); }
}

/* ---------- the assumptions board ---------- */
/** short: the label on the switch. firm: how well supported it is, in plain words. */
export const ASSUMPTIONS = [
  { id: 'control', short: 'Control can be lost', text: 'People could lose control of very capable AI.', firm: 'Nobody can rule it out, and nobody can show that it will not happen. Experts put the odds very far apart.', claims: ['s_control', 's_odds'], doubt: 'You might doubt it because today\u2019s systems cannot do it, or because you expect monitoring to catch trouble early.' },
  { id: 'unsure', short: 'Safety cannot be shown yet', text: 'Nobody can yet reliably show that such AI is safe.', firm: 'Solid. Scientists say so themselves.', claims: ['s_assure', 's_tests'], doubt: 'You might doubt that it will *stay* true. Researchers are working on it, and better methods could come.' },
  { id: 'misuse', short: 'Bad actors could misuse it', text: 'Bad actors could use very capable AI to do great harm.', firm: 'Misuse is already happening. How bad it could become is still being studied.', claims: ['s_cyber', 's_bio'], doubt: 'You might doubt the size of it. Making a weapon takes materials and skill, and not only information.' },
  { id: 'shared', short: 'The winner is hurt too', text: 'A disaster would hurt the \u201cwinner\u201d of the race as well.', firm: 'Two groups argue it strongly, and the reason is simple: a machine that nobody controls is not controlled by the winner either. The International AI Safety Report does not take up the question.', claims: ['p_first', 'bothlose', 's_border'], doubt: 'You might doubt it if you think that the side in front could stay safe and in charge.' },
  { id: 'seen', short: 'Cheats are seen in time', text: 'Cheating on a deal could be spotted in time.', firm: 'It has to be built. The strongest AI needs rare chips and huge power, which are hard to hide. The tools for checking are young, and none of them catches everything.', claims: ['p_choke', 'inspectors', 'p_verify', 's_hardware'], doubt: 'You might doubt it because a secret project could be small, or because progress might need less computing power than expected.' },
  { id: 'cost', short: 'Cheats pay a real cost', text: 'Breaking the deal would bring a real cost.', firm: 'This is not a fact about the world. It is something that a deal would have to build.', claims: ['scuttle', 'lasting'], doubt: 'You might doubt that governments would really act against a powerful rival when the day came.' },
];
/** What the board says for each verdict: a headline that stays in sight, and the reason. */
const WHY = {
  deal: ['A checked deal is the best play', 'A deal that is checked *and* enforced beats a race for both sides. Under it, holding back is never the worse choice, and it is better whenever the other side holds back too.'],
  calm: ['No reason to hold back', 'With no serious danger left, racing simply pays, and both sides are content with that. A deal would have nothing to prevent.'],
  lead: ['The side in front will not sign', 'If a disaster would spare the winner, this becomes a contest. Aster is ahead and expects to win, so a race is worth 8 to Aster and a deal only 6.'],
};
export function reading(on) {
  const b = board(on); if (b.verdict !== 'race') return { ...b, head: WHY[b.verdict][0], text: WHY[b.verdict][1] };
  const gap = !on.seen && !on.cost ? 'cheating would not be seen in time, and it would cost nothing' : !on.seen ? 'cheating would not be seen in time' : 'a cheat who is caught loses nothing';
  return { ...b, head: 'Back to the dilemma: both race', text: `Both sides would gain from holding back. But the deal has no teeth, because ${gap}. So racing is better for each, whatever the other does.` };
}
const firmLine = a => `<p class="firm"><b>How firm is it?</b> ${rich(a.firm)}</p>`;
async function cards() {
  const mine = {};
  for (const [i, a] of ASSUMPTIONS.entries()) {
    const c = await panel(`Assumption ${i + 1} of ${ASSUMPTIONS.length}`, b => { b.innerHTML = `<p><b>${rich(a.text)}</b></p>${firmLine(a)}${a.claims.map(claimHtml).join('')}`; b.append(el('p', 'model', rich(a.doubt))); }, ['Accept it for now', 'Doubt it']);
    mine[a.id] = c === 0;
  }
  return mine;
}
function table(mine) {
  return panel('The board', (b, close) => {
    const on = { ...mine }, seen = new Set(); let tries = 0;
    const task = el('p'), head = el('p', 'verdict'), box = el('div', 'toggles'), text = el('p'), grid = el('div'), done = button('I have seen enough', () => close(on), 'btn go'); head.setAttribute('role', 'status'); done.hidden = true;
    const paint = () => {
      const r = reading(on); seen.add(r.verdict); if (SWITCHES.every(k => on[k])) seen.add('all');
      head.textContent = r.head; head.dataset.kind = r.verdict; text.innerHTML = rich(r.text); grid.replaceChildren(gridView(r.grid, { look: (i, j) => r.steady.some(([a, c]) => a === i && c === j) }));
      const all = seen.has('all'), kinds = [...seen].filter(k => k !== 'all').length, ready = all && kinds >= 2 && tries >= 3;
      task.innerHTML = rich(ready ? 'You have seen the answer change. Try some others.' : !all ? 'These are *your* answers. Now switch **all six on**.' : 'All six on. Now switch some off. Which ones matter?');
      if (ready && done.hidden) { done.hidden = false; sfx('good'); }
    };
    ASSUMPTIONS.forEach((a, i) => { const x = button('', () => { on[a.id] = !on[a.id]; tries++; label(); paint(); }), label = () => { x.innerHTML = `<b>${i + 1}</b> ${rich(a.short)} <span class="state">${on[a.id] ? 'ON' : 'OFF'}</span>`; x.setAttribute('aria-pressed', on[a.id]); }; label(); box.append(x); });
    const how = el('details'); how.innerHTML = `<summary>How the numbers work</summary><p>Holding back together is worth 6 to each side. A race with no danger is worth 7, and winning it alone is worth 10. Losing control takes 4 from a race that both are running, and misuse takes 2. A lone racer has more time to be careful, so it loses half as much. A deal that works takes 5 from a cheat, and nobody is left behind. Losing control counts only when switches 1 and 2 are both on, because a way to show that AI is safe would let builders release only the safe kind.</p>`;
    b.append(task, head, box, grid, text, el('p', 'claim', '<span class="label model">This game\u2019s own model</span> The numbers are invented to show what follows from what. They are not measurements. The light boxes are where clear-headed rulers can settle.'), how, done); paint();
  }, []);
}
async function theBoard() {
  if (stones() < 4) return say('', `Six lamps on a dark board. They will mean more once you have read ${has('cross') ? 'the new stone, the fourth one' : 'all four stones'}.`);
  if (has('cross')) {
    if (!has('bet')) { await theBet(); refresh(); if (!hasCharter()) await finishCharter('A Charter on one page'); return; }
    const what = await ask('', 'The board is lit. What would you like to look at?', ['The six assumptions', 'The bet', 'My Charter', 'Nothing now']);
    if (what === 0) await table(state.answers.cross?.on || Object.fromEntries(SWITCHES.map(k => [k, true]))); if (what === 1) await bet(); if (what === 2) await finishCharter('Your Charter'); return;
  }
  await say('ilse', ['Here is the argument, with nothing hidden. It says: *if* six things are so, then a checked and enforced deal beats a race.', 'You will meet them one at a time. For each, I shall tell you how firm it is. Some are solid. Some are unsettled. One is not a fact at all.', 'Accept it for now, or doubt it. Neither answer is wrong.']);
  const on = await cards(), kept = SWITCHES.filter(k => on[k]).length;
  await say('ilse', kept === 6 ? 'You accepted all six. Then the board should not surprise you. But find out which of them the argument *leans* on.' : `You accepted ${kept} of 6. Good. Then the board will show you what your doubts do to the argument.`);
  await table(on);
  const a = await ask('ilse', 'Switch off just one of the six. Which kind breaks the argument by itself?', ['Any of the three dangers', 'Whether the winner is hurt, whether cheats are seen, or whether they pay', 'None of them']);
  await say('ilse', [a === 1 ? 'Yes. You looked closely.' : 'Look again, in your mind. With one danger gone, the others still make a race worse than a deal.', 'The dangers hold each other up. Take one away, and the argument still stands. But take away a shared disaster, or the watching, or the cost, and it falls.', 'So look hardest at those three. But notice something. The watching and the cost are not like the weather. People can *build* them, or fail to.']);
  await theBet(); await objections(); state.answers.cross = { ...state.answers.cross, on }; save();
  await checkpoint(on);
}
/* ---------- the bet ---------- */
const BET = { sooner: 10, harm: 100, wait: 5, risk: 30 };
const DIALS = [['sooner', 'What is gained by having it sooner (a good future is worth 100)', 50, 5], ['harm', 'How bad a disaster would be (100 = as bad as a good future is good)', 1000, 50], ['wait', 'How risky the careful road is, in 100', 60, 5], ['risk', 'How risky racing is, in 100', 100, 5]];
const tidy = n => (Math.round(n * 10) / 10).toString().replace('-', '\u2212');
export function betText(v) {
  const t = tipping(v), w = wiser(v), at = `Racing pays only if its risk is below **${tidy(t)} in 100**`;
  return { head: w === 'race' ? 'With these numbers, race' : w === 'careful' ? 'With these numbers, go carefully' : 'Exactly level', text: `${at}, and you put it at ${v.risk}. The careful road carries ${v.wait}. So to be the better bet, racing may be at most **${tidy(t - v.wait)} in 100** more dangerous than going carefully.` };
}
function bet() {
  return panel('The bet', (b, close) => {
    const v = { ...BET, ...state.answers.bet }, seen = new Set(), done = button('I have seen enough', () => { state.answers.bet = v; save(); close(); }, 'btn go'), task = el('p'), head = el('p', 'verdict'), text = el('p'), out = el('div'), dials = el('div', 'bet'); done.hidden = true; head.setAttribute('role', 'status');
    const paint = () => {
      const r = betText(v), a = race(v), c = careful(v); seen.add(wiser(v)); head.textContent = r.head; head.dataset.kind = wiser(v) === 'race' ? 'lead' : 'deal'; text.innerHTML = rich(r.text); out.innerHTML = `<p class="note">On average, compared with today (0) and a good future with AI (100):</p>${`<p><b>Race now:</b> ${tidy(a)}</p><p><b>Go carefully:</b> ${tidy(c)}</p>`}`;
      const both = seen.has('race') && seen.has('careful'); task.innerHTML = rich(both ? 'You have seen both answers. Now set the numbers to what *you* believe.' : `Move the sliders until the answer changes to **${seen.has('race') ? 'go carefully' : 'race'}**. What did you have to believe?`); if (both && done.hidden) { done.hidden = false; sfx('good'); }
    };
    for (const [k, name, max, step] of DIALS) dials.append(counter(name, { min: 0, max, step, value: v[k], slider: true, on: n => { v[k] = n; paint(); } }));
    const how = el('details'); how.innerHTML = '<summary>How the numbers work</summary><p>Today counts as 0, and a good future with AI counts as 100, *whichever* road leads there. Going sooner adds a little more. A disaster at 100 is as far below today as the good future is above it. At 1000, it is ten times as bad. Both roads can fail. The careful road can fail because a deal breaks, or because somebody else races.</p>'.replace(/\*(.+?)\*/g, '<em>$1</em>');
    b.append(task, head, text, dials, out, el('p', 'claim', '<span class="label model">This game\u2019s own model</span> The numbers are yours. They are not measurements.'), how, done); paint();
  }, []);
}
async function theBet() {
  await say('ilse', ['One more thing, and I think it is the most important. You will hear: \u201cThe experts disagree about the danger. So let us get on with it.\u201d', 'Turn that over. If they disagree, then *nobody can promise you that it is safe*. The question is not who wins the argument. It is what a sensible person does **before** the argument is settled.', 'So look at it as a bet. One road can be sped up later, if it was too slow. The other cannot be undone.']);
  await panel('A bet that you cannot take back', b => { b.innerHTML = ['p_forever', 'dissent'].map(claimHtml).join(''); });
  await bet();
  const a = await ask('ilse', 'What does the good future add to the case for *racing*?', ['All of it. We want that future', 'Only what is gained by having it sooner', 'Nothing at all']);
  await say('ilse', [a === 1 ? 'Yes. That is the heart of it.' : 'Look again. The careful road leads to that future too, only later.', 'If both roads can reach the good future, then racing wins you only the *time* between them. Time matters. People are ill now. But it is a small thing to set against everything.', 'Here is the honest other side. If waiting is nearly as dangerous as racing, the answer changes, and you have seen it change. So anyone who tells you to race should have to show you *that*. The burden of proof belongs to whoever is betting with other people\u2019s lives.']);
  mark('bet'); learn('bet', 'tools');
}
async function objections() {
  const list = [
    ['1. Somebody could cheat in secret', 'If a hidden project can win, the deal fails.', ['covert', 's_hardware'], 'The honest position: checking does not have to be perfect. It has to be good enough that hiding is not worth it. Whether it can be is still open.'],
    ['2. Deals end', 'Leaders change, and treaties break.', ['lasting'], 'The honest position: a deal buys time. What matters is what people do with that time.'],
    ['3. Going slowly has a price', 'People who could have been helped by AI wait longer.', ['s_good', 'tooslow'], 'The honest position: holding back is not free. The argument says only that it costs less than a disaster.'],
    ['4. Somebody else will build it anyway', 'If one side holds back alone, it only loses. China, or some other rival, will win.', ['nolead', 'p_china', 'p_shared'], 'The honest position: holding back *alone* really can be a mistake. The grids say so. That is a reason to make a deal that is checked. It is not a reason to race toward something that nobody can control.'],
    ['5. A machine with good values could give us everything', 'If it can be made safe, then every year of delay throws away a wonderful future.', ['p_dream'], 'The honest position: this is the best argument on the other side, and it may be sincere. It rests on being able to *check* that the machine is good before it is too late to change our minds.'],
    ['6. People may not manage to act together', 'The forces behind the race are strong, and agreement is hard.', ['p_hard', 'p_before'], 'The honest position: this may be true. It tells you how hard the path is, not whether it is the right one.'],
    ['7. Who checks the checkers?', 'Somebody must have the power to look, and to act.', ['s_coord'], 'The honest position: power to enforce can be abused too. A good deal has to say who holds it, and who can take it away.'],
  ];
  await panel('The strongest objections', b => { b.append(el('p', '', rich('A Strategist who knows only one side of an argument does not know it. Here are the best objections that we found.'))); for (const [t, line, claims, reply] of list) { const d = el('div', 'model'); d.innerHTML = `<h3>${t}</h3><p>${rich(line)}</p>${claims.map(claimHtml).join('')}<p>${rich(reply)}</p>`; b.append(d); } });
  let text = state.answers.cross?.text || ''; const asked = state.answers.charter1?.text?.trim();
  await panel('Your own view', b => { if (asked) b.append(el('p', '', rich('When you first saw the Star-Forge, you wanted to know:')), Object.assign(el('p', 'model'), { textContent: asked })); b.append(el('p', '', rich('*Which assumption or objection matters most to you, and what would change your mind about it?*'))); const t = el('textarea'); t.value = text; t.setAttribute('aria-label', 'Your answer'); t.placeholder = 'A sentence or two is plenty. You can also leave this empty.'; t.oninput = () => { text = t.value; }; b.append(t); }, ['Keep it']);
  state.answers.cross = { ...state.answers.cross, text }; save();
}
async function checkpoint(on) {
  const first = !has('cross'); mark('cross'); learn('cross'); refresh(); sfx('win');
  const go = await panel('You have reached the checkpoint', b => {
    b.append(el('p', '', rich('**You now have what you need to follow this argument about AI.** Here it is in six lines.')), el('ul', '', ['Each side does better by racing, whatever the other does.', 'But if a race can end in disaster for everyone, both would rather that nobody raced.', 'A promise does not fix that, because it moves no numbers.', 'A deal can, if cheating is seen in time and brings a real cost. Then rivals can hold back *without* trusting each other.', 'Holding back does not mean giving up AI. Powerful tools that people control are a third choice, and they make a deal easier.', 'And because a disaster cannot be undone, whoever wants to race should have to show that it is safe. Nobody can, yet.'].map(x => `<li>${rich(x)}</li>`).join('')),
      el('h3', '', 'It stands on six assumptions'));
    ASSUMPTIONS.forEach((a, i) => b.append(el('p', '', `<b>${i + 1}. ${rich(a.text)}</b> <span class="note">${rich(a.firm)} You ${on[a.id] ? 'accepted' : 'doubted'} it.</span>`)));
    b.append(el('p', 'model', rich('That is the case, made as strongly as I honestly can. It is still a case, and not a proof. It rests on the six assumptions above, and these grids have only two players. The real world has many.')), el('p', '', rich('**Going on from here teaches more game theory.** You will also meet these questions about AI again, with better tools: how to inspect without being predictable, how long a deal can last, and what \u201cought\u201d means.')));
  }, short() ? ['Go on with the full journey', 'Stop here for now'] : ['Go on']);
  if (!hasCharter()) { await say('ilse', 'Before you go, write it down, in your own words. One page. Whether you agree with me or not.'); await finishCharter('A Charter on one page'); }
  if (short() && go === 0) { state.road = 'full'; save(); await say('ilse', 'Good. Take the **east road** from the river to the **Hall of Kinds**. And there is a mirror in the keep that you walked past. It is worth going back for.'); }
  else if (short()) await say('ilse', 'Then rest here. You have walked the whole of the short road. If you change your mind, I will be outside the academy.');
  else if (first) await say('ilse', 'Keep that board in mind. Every region from here on tests one of its lamps.');
  enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  const out = [];
  if (map === 'overlook' && has('done')) out.push({ id: 'signx', look: 'sign', x: 10, y: 6, bang: !has('cross') || !has('bet'), act: async () => { if (!(await ask('', 'A signpost: **The Crossroads.** *If you accept this, what follows?* Go there?', ['Go to the Crossroads', 'Stay here']))) enter('crossroads', 7, 9, 'up'); } });
  if (map !== 'crossroads') return out;
  for (const [id, n, x, y, f] of [['x1', 1, 3, 5, stone1], ['x2', 2, 6, 5, stone2], ['x3', 3, 9, 5, stone3], ['x4', 4, 12, 5, stone4]]) {
    const ready = n === 1 || has(`x${n - 1}`);
    out.push({ id, look: 'slab', mark: n, lit: has(id), x, y, bang: ready && !has(id), act: () => (has(id) ? say('', ['Both sides can lose at once.', 'Doubt alone can cause a race that nobody wants.', 'Checking makes less trust enough.', 'Between *race* and *stop* there is a third door: powerful tools that people control.'][n - 1]) : ready ? f() : say('', `The stones are meant to be read in order. Try number ${n - 1} first.`)) });
  }
  out.push({ id: 'board', look: 'board', lit: has('cross') ? 6 : Math.floor(stones() * 1.5), x: 6, y: 2, w: 3, act: theBoard, bang: stones() === 4 && !(has('cross') && has('bet')) });
  out.push({ id: 'ilse', person: 'ilse', x: 9, y: 7, dir: 'left', act: () => say('ilse', has('cross') ? 'Come back whenever something new makes you doubt a lamp, or trust one.' : stones() < 4 ? 'Read the stones from left to right.' : 'The board is ready for you.') });
  for (const x of [6, 7, 8]) out.push({ id: 'xo' + x, x, y: 10, solid: false, step: () => enter('village', 7, 6, 'up') });
  return out;
}
