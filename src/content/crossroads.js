// The Crossroads: the short road's last stop. Three ideas, six assumptions, and the strongest objections.
import { say, ask, panel, el, rich, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { state, save, has, mark, short } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { gridView } from '../battle/gridview.js';
import { board, SWITCHES } from '../theory/board.js';
import { bars } from '../battle/more.js';
import { GRIDS } from './codex.js';
import { fight, learn, pick, claimHtml } from './common.js';

const stones = () => ['x1', 'x2', 'x3'].filter(has).length;
export function goal(map) {
  if (has('cross')) return 'The short road is complete. Ilse can start you on the full journey.';
  if (map !== 'crossroads') return 'Speak to Ilse, outside the academy. She will take you to the Crossroads.';
  if (stones() < 3) return `Read the three standing stones. ${stones()} of 3 done.`;
  return 'Step up to the assumptions board, at the north end.';
}
/** Ilse, in the village, once Region 1 is finished. Resolves to true if the player went. */
export async function invite() {
  if (!has('crossSeen')) { await say('ilse', ['There is one more place I want to show you, at the edge of the sky. I call it the **Crossroads**.', 'It asks one question. *If you accept a few things about AI, what follows?* And it shows you every one of those things, so that you can take them away again.']); mark('crossSeen'); }
  if (await ask('ilse', 'Shall we go now?', ['Yes, take me there', 'Not yet'])) return false;
  enter('crossroads', 7, 9, 'up'); return true;
}

/* ---------- the three stones ---------- */
async function stone1() {
  const g = GRIDS.sky;
  const r = await fight({ foe: 'scales', name: 'The Winner\u2019s Shadow', biome: 'star', intro: '\u201cSomebody has to win,\u201d says the stone. Is it so?', outro: 'The shadow looks down at its empty hands.', phases: [
    pick('Aster\u2019s ministers say: \u201cWhatever Vane loses, we win.\u201d Read the grid. Are they right?', ['No. In one box, both of them end up with almost nothing', 'Right. In a **win-lose** game, one side\u2019s loss is always the other\u2019s gain. Here both can lose at once, so this is a different kind of game.'], [['Yes. Rivals can never both lose', 'Look at the box where both race: 1 and 1. Who won that?'], ['Yes. The two numbers in every box add up to the same', 'Add them: 1 and 1 make 2, but 6 and 6 make 12.']], { grid: g, skill: 'dilemma' }),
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
  if (r.won) { mark('x3'); refresh(); if (stones() === 3) await say('ilse', 'Three stones, three ideas. Both can lose. Doubt alone can cause a race. And checking makes less trust enough. Now come and see the board.'); }
}

/* ---------- the assumptions board ---------- */
/** short: the label on the switch. firm: how well supported it is, in plain words. */
export const ASSUMPTIONS = [
  { id: 'control', short: 'Control can be lost', text: 'People could lose control of very capable AI.', firm: 'Experts disagree about how likely this is.', claims: ['s_control', 's_odds'], doubt: 'You might doubt it because today\u2019s systems cannot do it, or because you expect monitoring to catch trouble early.' },
  { id: 'unsure', short: 'Safety cannot be shown yet', text: 'Nobody can yet reliably show that such AI is safe.', firm: 'Well supported.', claims: ['s_assure', 's_tests'], doubt: 'You might doubt that it will *stay* true. Researchers are working on it, and better methods could come.' },
  { id: 'misuse', short: 'Bad actors could misuse it', text: 'Bad actors could use very capable AI to do great harm.', firm: 'Well supported that misuse happens. How large the harm could become is uncertain.', claims: ['s_cyber', 's_bio'], doubt: 'You might doubt the size of it. Making a weapon takes materials and skill, and not only information.' },
  { id: 'shared', short: 'The winner is hurt too', text: 'A disaster would hurt the \u201cwinner\u201d of the race as well.', firm: 'One group\u2019s view. The wider report does not argue the point directly.', claims: ['bothlose', 's_border'], doubt: 'You might doubt it if you think that the side in front could stay safe and in charge.' },
  { id: 'seen', short: 'Cheats are seen in time', text: 'Cheating on a deal could be spotted in time.', firm: 'Uncertain. It is one group\u2019s forecast, and the tools are still young.', claims: ['inspectors', 's_hardware'], doubt: 'You might doubt it because a secret project could be small, or because progress might need less computing power than expected.' },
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
      task.innerHTML = rich(ready ? 'You have seen the answer change. Try any others you like.' : !all ? 'These are *your* answers. Now switch **all six on**.' : 'All six on: this is the argument. Now switch some off. Which ones change the answer?');
      if (ready && done.hidden) { done.hidden = false; sfx('good'); }
    };
    ASSUMPTIONS.forEach((a, i) => { const x = button('', () => { on[a.id] = !on[a.id]; tries++; label(); paint(); }), label = () => { x.innerHTML = `<b>${i + 1}</b> ${rich(a.short)} <span class="state">${on[a.id] ? 'ON' : 'OFF'}</span>`; x.setAttribute('aria-pressed', on[a.id]); }; label(); box.append(x); });
    const how = el('details'); how.innerHTML = `<summary>How the numbers work</summary><p>Holding back together is worth 6 to each side. A race with no danger is worth 7, and winning it alone is worth 10. Losing control takes 4 from a race that both are running, and misuse takes 2. A lone racer has more time to be careful, so it loses half as much. A deal that works takes 5 from a cheat, and nobody is left behind. Losing control counts only when switches 1 and 2 are both on, because a way to show that AI is safe would let builders release only the safe kind.</p>`;
    b.append(task, head, box, grid, text, el('p', 'claim', '<span class="label model">This game\u2019s own model</span> The numbers are invented to show what follows from what. They are not measurements. The light boxes are where clear-headed rulers can settle.'), how, done); paint();
  }, []);
}
async function theBoard() {
  if (stones() < 3) return say('', 'Six lamps on a dark board. They will mean more once you have read all three stones.');
  if (has('cross')) { const v = state.answers.cross?.on || Object.fromEntries(SWITCHES.map(k => [k, true])); await table(v); return; }
  await say('ilse', ['Here is the argument, with nothing hidden. It says: *if* six things are so, then a checked and enforced deal beats a race.', 'You will meet them one at a time. For each, I shall tell you how firm it is. Some are solid. Some are disputed. One is not a fact at all.', 'Accept it for now, or doubt it. Neither answer is wrong.']);
  const on = await cards(), kept = SWITCHES.filter(k => on[k]).length;
  await say('ilse', kept === 6 ? 'You accepted all six. Then the board should not surprise you. But find out which of them the argument *leans* on.' : `You accepted ${kept} of 6. Good. Then the board will show you what your doubts do to the argument.`);
  await table(on);
  const a = await ask('ilse', 'Switch off just one of the six. Which kind breaks the argument by itself?', ['Any of the three dangers', 'Whether the winner is hurt, whether cheats are seen, or whether they pay', 'None of them']);
  await say('ilse', [a === 1 ? 'Yes. You looked closely.' : 'Look again, in your mind. With one danger gone, the others still make a race worse than a deal.', 'The dangers hold each other up. Take one away, and the argument still stands. But take away a shared disaster, or the watching, or the cost, and it falls.', 'And those three are the ones we know *least* about. So that is where an honest person should look hardest.']);
  await objections(); state.answers.cross = { ...state.answers.cross, on }; save();
  await checkpoint(on);
}
async function objections() {
  const list = [
    ['1. Somebody could cheat in secret', 'If a hidden project can win, the deal fails.', ['covert', 's_hardware'], 'The honest position: checking does not have to be perfect. It has to be good enough that hiding is not worth it. Whether it can be is still open.'],
    ['2. Deals end', 'Leaders change, and treaties break.', ['lasting'], 'The honest position: a deal buys time. What matters is what people do with that time.'],
    ['3. Going slowly has a price', 'People who could have been helped by AI wait longer.', ['s_good', 'tooslow'], 'The honest position: holding back is not free. The argument says only that it costs less than a disaster.'],
    ['4. Who checks the checkers?', 'Somebody must have the power to look, and to act.', ['s_coord'], 'The honest position: power to enforce can be abused too. A good deal has to say who holds it, and who can take it away.'],
  ];
  await panel('The strongest objections', b => { b.append(el('p', '', rich('A Strategist who knows only one side of an argument does not know it. Here are the best objections that we found.'))); for (const [t, line, claims, reply] of list) { const d = el('div', 'model'); d.innerHTML = `<h3>${t}</h3><p>${rich(line)}</p>${claims.map(claimHtml).join('')}<p>${rich(reply)}</p>`; b.append(d); } });
  let text = state.answers.cross?.text || ''; const asked = state.answers.charter1?.text?.trim();
  await panel('Your own view', b => { if (asked) b.append(el('p', '', rich('When you first saw the Star-Forge, you wanted to know:')), Object.assign(el('p', 'model'), { textContent: asked })); b.append(el('p', '', rich('*Which assumption or objection matters most to you, and what would change your mind about it?*'))); const t = el('textarea'); t.value = text; t.setAttribute('aria-label', 'Your answer'); t.placeholder = 'A sentence or two is plenty. You can also leave this empty.'; t.oninput = () => { text = t.value; }; b.append(t); }, ['Keep it']);
  state.answers.cross = { ...state.answers.cross, text }; save();
}
async function checkpoint(on) {
  const first = !has('cross'); mark('cross'); learn('cross'); refresh(); sfx('win');
  const go = await panel('You have reached the checkpoint', b => {
    b.append(el('p', '', rich('**You now have what you need to follow this argument about AI.** Here it is in five lines.')), el('ul', '', ['Each side does better by racing, whatever the other does.', 'But if a race can end in disaster for everyone, both would rather that nobody raced.', 'A promise does not fix that, because it moves no numbers.', 'A deal can, if cheating is seen in time and brings a real cost.', 'Then rivals can hold back *without* trusting each other.'].map(x => `<li>${rich(x)}</li>`).join('')),
      el('h3', '', 'It stands on six assumptions'));
    ASSUMPTIONS.forEach((a, i) => b.append(el('p', '', `<b>${i + 1}. ${rich(a.text)}</b> <span class="note">${rich(a.firm)} You ${on[a.id] ? 'accepted' : 'doubted'} it.</span>`)));
    b.append(el('p', 'model', rich('\u201cHolding back\u201d here means not building AI more capable than anyone can show to be safe. It does not mean giving up AI. And this grid has only two players. The real world has many.')), el('p', '', rich('**Going on from here teaches more game theory.** You will also meet these questions about AI again, with better tools: how to inspect without being predictable, how long a deal can last, and what \u201cought\u201d means.')));
  }, short() ? ['Go on with the full journey', 'Stop here for now'] : ['Go on']);
  if (short() && go === 0) { state.road = 'full'; save(); await say('ilse', 'Good. Take the **east road** from the river to the **Hall of Kinds**. And there is a mirror in the keep that you walked past. It is worth going back for.'); }
  else if (short()) await say('ilse', 'Then rest here. You have walked the whole of the short road. If you change your mind, I will be outside the academy.');
  else if (first) await say('ilse', 'Keep that board in mind. Every region from here on tests one of its lamps.');
  enter('village', 7, 6, 'up');
}

export function thingsFor(map) {
  const out = [];
  if (map === 'overlook' && has('done')) out.push({ id: 'signx', look: 'sign', x: 10, y: 6, bang: !has('cross'), act: async () => { if (!(await ask('', 'A new signpost: **The Crossroads.** *If you accept this, what follows?* Go there?', ['Go to the Crossroads', 'Stay here']))) enter('crossroads', 7, 9, 'up'); } });
  if (map !== 'crossroads') return out;
  for (const [id, n, x, y, f] of [['x1', 1, 3, 5, stone1], ['x2', 2, 7, 5, stone2], ['x3', 3, 11, 5, stone3]]) {
    const ready = n === 1 || has(`x${n - 1}`);
    out.push({ id, look: 'slab', mark: n, lit: has(id), x, y, bang: ready && !has(id), act: () => (has(id) ? say('', ['Both sides can lose at once.', 'Doubt alone can cause a race that nobody wants.', 'Checking makes less trust enough.'][n - 1]) : ready ? f() : say('', `The stones are meant to be read in order. Try number ${n - 1} first.`)) });
  }
  out.push({ id: 'board', look: 'board', lit: has('cross') ? 6 : stones() * 2, x: 6, y: 2, w: 3, act: theBoard, bang: stones() === 3 && !has('cross') });
  out.push({ id: 'ilse', person: 'ilse', x: 9, y: 7, dir: 'left', act: () => say('ilse', has('cross') ? 'Come back whenever something new makes you doubt a lamp, or trust one.' : stones() < 3 ? 'Read the stones from left to right.' : 'The board is ready for you.') });
  for (const x of [6, 7, 8]) out.push({ id: 'xo' + x, x, y: 10, solid: false, step: () => enter('village', 7, 6, 'up') });
  return out;
}
