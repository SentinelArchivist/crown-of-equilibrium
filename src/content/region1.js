// Region 1: The Twin Cells. Grids, best replies, dominance, the dilemma, promises, and the mirror problem.
import { say, ask, panel, el, rich, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { state, save, has, mark, short } from '../state.js';
import { enter, refresh } from '../engine/world.js';
import { GRIDS } from './codex.js';
import { QUIZ } from './exercises.js';
import { BUILD, TALKS, random, makeLopsidedDilemma, dress, TALES } from './practice.js';
import { boxReason } from '../battle/battle.js';
import { matchedValue, prisonersDilemma as isDilemma } from '../theory/solver.js';
import { lab } from './lab.js';
import { invite } from './crossroads.js';
import { fight, give, learn, showGrid, pick, quiz, explain, claimHtml, doubtlings, results } from './common.js';

const seals = () => ['sealMarket', 'sealRoad', 'sealRiver'].filter(has).length;
/** The gate below the Magistrate opens for the mirror. The short road does not need it, and it never closes behind anyone. */
const pastMirror = () => has('mirror') || has('judge') || (short() && has('oath'));
/** One line telling the player what to do next. */
export function goal() {
  if (!has('intro')) return 'Talk to Ilse, outside the academy.';
  if (!has('sealMarket')) return 'Help Bram at the red stall in the market.';
  if (!has('sealRoad')) return 'Go north to the river land. Find Old Tansy by the jammed road.';
  if (!has('sealRiver')) return 'Cross the bridge. Speak to Foreman Gudge at the foundries.';
  if (!has('gate1')) return 'Three seals won. Open the gate of the keep, to the north.';
  if (!has('gate2')) return 'In the keep, read the plaque, and stand on the right floor plate.';
  if (!has('rowan')) return 'Speak to Rowan, in the cell on the left.';
  if (!has('colm')) return 'Speak to Colm, in the cell on the right.';
  if (!has('oath')) return 'Find the Warden, in the room on the lower right.';
  if (!has('mirror') && !pastMirror()) return 'Face the mirror, in the room on the lower left.';
  if (!has('judge')) return 'The upper gate is open. Face the Magistrate.';
  if (!has('parting')) return 'Answer the Magistrate\u2019s parting questions.';
  if (state.map === 'overlook' && !has('done')) return 'Speak to Ilse beneath the Star-Forge.';
  if (!has('echo')) return 'Climb the stairs behind the Magistrate.';
  if (!has('done')) return 'Speak to Ilse beneath the Star-Forge.';
  return null;
}

/* ---------- Evenmere ---------- */
async function ilse() {
  if (!has('intro')) {
    await say('ilse', ['You are awake. Good. The sky has been wrong for three nights.',
      'Two kingdoms, Aster and Vane, are racing to wake the **Star-Forge**: a mind greater than any person\u2019s.',
      'Both rulers are clever. Both are afraid. And clever people walk into disaster together more often than you would think.',
      'I want you to learn why. The craft is called **game theory**: the study of choices where your result depends on what *others* choose too.',
      'First, four quick riddles. Guess freely, or say you do not know. We will try four like them at the end, so you can see how far you have come.']);
    await quiz('before');
    await say('ilse', ['I will keep those answers safe. No, I will not tell you which were right. That is what the road is for.', 'Take this. It draws any choice as a grid.']);
    await give('ledger'); mark('intro');
    await say('ilse', 'Now go south to the market. Bram and Odette are at war over healing potions, and Bram could use a clear head.');
  } else if (!has('sealMarket')) await say('ilse', 'Bram keeps the **red** stall in the market, just south of here.');
  else if (!has('done')) await say('ilse', ['You are learning to look at the numbers before you look at the people. Keep going.', goal()]);
  else if (!has('cross')) { if (!(await invite())) await say('ilse', 'It will keep. Come and find me when you are curious.'); }
  else if (short()) { if (!(await ask('ilse', 'You have walked the short road. Shall we go on, and learn the rest of the craft?', ['Start the full journey', 'Not yet']))) { state.road = 'full'; save(); refresh(); await say('ilse', 'Then take the **east road** from the river to the **Hall of Kinds**. And look for the mirror in the west room of the keep. You walked past it.'); } }
  else await say('ilse', 'Ideas fade unless you use them. When a doubtling floats by, let it test you. It will choose what you most need.');
}
async function market() {
  if (!has('intro')) return say('bram', 'Not now, friend. Ilse is looking for you, up by the academy.');
  if (has('sealMarket')) return say('bram', ['Twenty gold again. Odette too. We both know that eighty each is *right there*.', 'And I still chalk up **low** every morning. What else can I do?']);
  await say('bram', ['Strategist\u2019s apprentice! Odette sells the same healing potion as me. Each dawn we both chalk up a price, **high** or **low**. Neither can see the other\u2019s board until it is done.',
    'Both high? We make 80 gold each. One low, one high? The cheap stall gets every customer and makes 110. The other makes nothing. Both low? A miserable 20 each.', 'My throat is sore today. You chalk the board for me.']);
  const c = await ask('bram', 'High or low?', ['High price', 'Low price']);
  await say('odette', 'Mine says **low**. Good morning to you both.');
  await say('bram', c === 0 ? 'Then I make nothing, and she makes 110! Oh, my poor purse.' : 'Then we make 20 each. Twenty! We could have had *eighty* each.');
  await say('hero', 'The Ledger grows warm in your hands. A grid draws itself on the page.', showGrid('market'));
  const g = GRIDS.market;
  const r = await fight({ foe: 'imp', name: 'Haggle Imp', biome: 'field', intro: 'The price war turns into a small, grinning imp and hops onto the counter! Answer it with clear reasoning. A wrong answer costs a heart, but never your progress.', outro: 'The imp counts to ten, sighs, and pops.', phases: [
    { k: 'tell', title: 'How to read the grid', grid: g, text: 'You choose the **row**. Odette chooses the **column**. Together you land in one box. The *first* number is yours and the second is hers.' },
    { k: 'cell', skill: 'read', grid: g, ask: 'You go **high**. Odette goes **low**. Tap the box where you land.', target: [0, 1], why: 'Yes. You get 0 and she gets 110. That is the worst day Bram can have.', hints: ['Find your row first: High price is the top row.'] },
    pick('In that same box, what does Odette make?', ['110 gold', 'Yes. The second number always belongs to the column player.'], [['0 gold', 'That is *your* number. The first number is yours, the second is hers.'], ['80 gold', 'That is what she makes when *both* prices are high.']], { grid: g, skill: 'read', view: { mark: [0, 1] } }),
    { k: 'tell', title: 'The Lens of Regard', grid: g, text: 'Something glints under the counter: a lens. It lets you hold the other side\u2019s choice *still*. Then you compare only your own numbers in that column.' },
    { k: 'reply', skill: 'reply', grid: g, side: 'row', given: 0, ask: 'Suppose Odette goes **high**. Tap your better number in that column.' },
    { k: 'reply', skill: 'reply', grid: g, side: 'row', given: 1, ask: 'Now suppose Odette goes **low**. Tap your better number in that column.', say: 'Yes: 20 beats 0. So **low** is your best reply to *both* of her choices.' },
    { k: 'reply', skill: 'reply', grid: g, side: 'col', given: 0, ask: 'Now be Odette. Suppose you go **high**. Tap *her* better number in that row.', say: 'Yes. The second numbers are hers, and 110 beats 80. The same holds in the lower row, so low suits her too.' },
    { k: 'cell', skill: 'dominant', grid: g, ask: 'So where do two clear-headed sellers end up?', target: [1, 1], wrong: (a, b) => boxReason(g, a, b), why: 'Both low, 20 each. Each of them reasoned well, and together they did badly.', hints: ['Low is better for you whatever she does. Is the same true for her?'] },
    pick('Both would love 80 each. Why can they not simply land there?', ['From there, each could gain by going low', 'Exactly. At 80 each, either seller could switch to low and make 110. That pull never goes away.'], [['They are too foolish to see it', 'They see it perfectly well. Seeing it does not remove the pull toward 110.'], ['They hate each other', 'Even good friends who care only about their own gold would face the same numbers.']], { grid: g, view: { look: (a, b) => !a && !b }, skill: 'dilemma' }),
  ] });
  if (!r.won) return;
  await give('lens'); mark('sealMarket'); learn('grid', 'reply'); refresh();
  await say('bram', ['So I am not a fool. I am just *stuck*.', 'Odette did once whisper that we should fix our prices together. But then every sick person in Evenmere would pay more. The town forbids it, and rightly.']);
  await say('', 'You earned the **Seal of the Market**, 1 of 3.');
  await say('ilse', 'Well done. You will see this same pattern of numbers again, in a different story. Take the north road to the river. Look for Old Tansy, stuck in the carts.');
}

/* ---------- The Brown River ---------- */
const RANKS = {
  road: [['Comfortable seat, clear road', 4, 'You did not notice the clear road *and* the comfort? Look for the ending with both.'], ['Hard bench, clear road', 3, 'Compare how much each ending gives you: a clear road matters more than a soft seat.'], ['Comfortable seat, jammed road', 2, 'Not yet. A clear road, even on a hard bench, beats any jam.'], ['Hard bench, jammed road', 1, 'That is the worst of both. Leave it until last.']],
  river: [['Large profit, clean river', 4, 'Look for the ending with the most of *both* good things.'], ['Small profit, clean river', 3, 'The owners say a clean river is worth more to them than the extra profit.'], ['Large profit, dirty river', 2, 'Not yet. The owners say they would give up the extra profit for a clean river.'], ['Small profit, dirty river', 1, 'That is the worst of both. Leave it until last.']],
};
const ranking = k => RANKS[k].map(([t, rank, say]) => ({ t, rank, say }));
async function tansy() {
  if (!has('sealMarket')) return say('carter', 'Mind the wheels! If you are the Strategist, Bram needs you in the village first.');
  if (has('sealRoad')) return say('carter', 'Still jammed. Still in my own cart. Still *comfortable*, mind you.');
  await say('carter', ['Every soul in the valley takes their own cart to market. So the road jams, and nobody moves.', 'There is a shared wagon. If most of us rode it, the road would be clear. But the bench is hard, and my cart has cushions.', 'One cart more or less never makes the jam. That depends on *everybody else*.']);
  const c = await ask('carter', 'Tomorrow, how would you travel?', ['In my own cart', 'On the shared wagon']);
  await say('carter', c ? 'Good of you. You will sit on a hard bench, in the same jam, watching my cushions go by.' : 'Me too. And so says everyone else, which is why we are sitting here.');
  const g = GRIDS.road;
  const r = await fight({ foe: 'beetle', name: 'Rut Beetle', biome: 'river', intro: 'The jam grinds its wheels together and becomes a beetle with a cartwheel for a shell!', outro: 'The beetle rolls off down the empty road.', phases: [
    { k: 'rank', skill: 'read', ask: 'No numbers this time, so make your own. Tap the endings from best to worst for one traveler.', items: ranking('road'), why: 'That order gives us numbers: 4 for best, down to 1 for worst. Only the *order* matters.' },
    { k: 'tell', title: 'The same pattern again', grid: g, text: 'Put those ranks in a grid. Look down each column at *your* numbers, the gold ones. When others take carts, 2 beats 1. When others ride the wagon, 4 beats 3.' },
    { k: 'tell', title: 'The Chisel', grid: g, text: 'Old Tansy pulls a chisel from the mud. When an option is worse *whatever the others do*, it is **beaten**, and you may strike it out. You no longer need to guess what the others will do.', view: { rowsOff: [1] } },
    { k: 'solve', skill: 'dominant', grid: g, chisel: true, ask: 'Your turn. Break the shield with proof, then declare where the travelers end up.', lead: 'Choose **Cross out** and strike a beaten option. Or choose **Best reply** and star the best numbers: first yours (gold), and then theirs (blue).', after: () => 'Everyone in their own cart, and everyone stuck: **2 each**, when **3 each** was possible.' },
    { k: 'solve', skill: 'dominant', chisel: true, ask: 'The beetle changes its shell. The two sides now care about different amounts. Solve it.', make: () => { const x = random(), t = x.pick(TALES); return dress(makeLopsidedDilemma(x, t.n), t); } },
    pick('Suppose the best ending were worth 1,000 instead of 4. Would a traveler choose differently?', ['No. Only the order of the endings matters here', 'Right. Own cart still wins in both columns. For this tool, bigger gaps change nothing.'], [['Yes. 1,000 is far more tempting', 'It is more tempting, but own cart was *already* the better choice in both columns.'], ['Yes. Then the wagon becomes better', 'Look at each column again. Raising the best ending only helps the cart.']], { grid: g, skill: 'dominant' }),
  ] });
  if (!r.won) return;
  await give('chisel'); mark('sealRoad'); learn('dominance'); refresh();
  await say('carter', 'So the jam is made of sensible people. That is the saddest thing I ever heard. Keep the chisel.');
  await say('', 'You earned the **Seal of the Road**, 2 of 3.');
}
async function gudge() {
  if (!has('sealRoad')) return say('foreman', 'Busy! If you want to be useful, help Old Tansy unjam the road south of the bridge.');
  if (has('sealRiver')) return say('foreman', 'The inspector comes on market days now, and the fine is real. Funny how fast we all remembered where the filters were kept.');
  await say('foreman', ['Ten foundries on this river. Cleaning our waste costs money, so dumping makes a larger profit.', 'One foundry more or less makes no difference to the water. It is filthy only if *most* of us dump.', 'And here is the odd part. Every owner has children who used to swim here. Each of us would gladly give up the extra profit for a clean river.']);
  const c = await ask('foreman', 'So if every owner wants a clean river, what do you think happens?', ['They all clean up', 'They all dump']);
  await say('foreman', c === 0 ? 'Look at the river, friend. It is brown.' : 'Sharp eyes. The river is brown, and we are all sorry about it.');
  const r = await fight({ foe: 'smog', name: 'The Smoulder', biome: 'river', intro: 'Smoke from ten chimneys gathers itself into a grin.', outro: 'Rain falls. The smoke thins, and for a moment the river shows its stones.', phases: [
    { k: 'rank', skill: 'read', ask: 'Rank the endings for one owner, from best to worst.', items: ranking('river'), why: 'The owners do care about the river: a clean one with small profit (3) beats a dirty one with large profit (2).' },
    { k: 'solve', skill: 'dominant', grid: GRIDS.river, ask: 'Where do ten sensible owners end up?', after: () => 'Everyone dumps, though every one of them would prefer that nobody did.' },
    pick('Every owner truly wants a clean river. Why does that not save it?', ['One owner\u2019s choice barely changes the river, but always changes their own profit', 'Exactly. What *they* do does not decide whether the river is clean. It does decide their profit.'], [['They are lying about wanting it clean', 'We ranked a clean river above extra profit, and still they all dump. No lying is needed.'], ['They do not know the river is dirty', 'They can all see it. Knowing does not change which choice pays.']], { grid: GRIDS.river, skill: 'dilemma' }),
    pick('Which of these would really change the game?', ['A fine, always collected, that is bigger than the extra profit', 'Yes. A fine changes the *numbers*, so it changes the best choice.'], [['A speech about the beauty of rivers', 'They already want it clean. A speech moves no numbers.'], ['A public vow by every owner to stop', 'If nobody checks, breaking the vow still pays.'], ['Cleverer owners', 'Clear thinking is what got them here.']], { grid: GRIDS.river, skill: 'talk' }),
    { k: 'solve', skill: 'dominant', grid: GRIDS.fined, ask: 'The town now takes 2 from anyone who dumps. Solve the new grid.', after: () => 'With the fine, **Clean up** is better whatever the others do. The owners reach 3 each, and nobody even pays the fine.' },
  ] });
  if (!r.won) return;
  mark('sealRiver'); learn('dilemma'); refresh();
  await say('foreman', 'A fine that nobody ends up paying. I will take that to the town council tonight.');
  await say('', 'You earned the **Seal of the River**, 3 of 3. Within the hour, the brown water begins to run clear. Far to the north, a gate shudders.');
}
async function gate1() {
  if (seals() < 3) return say('', `Three empty hollows are carved in the gate: a coin, a wheel, and a wave. You have ${seals()} of the 3 seals.`);
  sfx('gate'); mark('gate1'); refresh(); await say('', 'The seals sink into the stone. The gate grinds open.');
}

/* ---------- The keep ---------- */
async function plaque() { await say('', 'Carved in the wall: \u201cTwo thieves, one treasure. Each may **grab** or **share**. They will never meet again. *Stand where they will end, not where they should.*\u201d Each floor plate is one box of this grid.', showGrid('plates')); }
async function plate(t) {
  const [r, c] = t.box, g = GRIDS.plates;
  const y = await ask('', `This plate reads **${t.pay}**: left thief **${g.rows[r].toLowerCase()}s**, right thief **${g.cols[c].toLowerCase()}s**. Is this where they end?`, ['Yes, press the plate', 'Not this one']);
  if (y) return;
  if (r === 0 && c === 0) { sfx('gate'); mark('gate2'); refresh(); await say('', 'The plate sinks. Whatever the other thief does, grabbing pays more. So both grab, and both get 2. The inner gate opens.'); }
  else { sfx('bad'); await say('', r === 1 && c === 1 ? 'The plate springs back. It is the best box *for both*. But from here either thief could grab and go from 3 to 4.' : `The plate springs back. ${boxReason(g, r, c)}`); }
}
async function rowan() {
  if (has('oath')) return say('rowan', 'I meant that promise when I made it. I want you to know that.');
  if (has('rowan')) return say('rowan', 'Ten years, when it could have been two. Go and see if Colm is any wiser.');
  await say('rowan', ['We only *borrowed* the royal lanterns. Now Colm sits in one cell and I sit in the other, and we cannot speak.', 'The prosecutor gives us one hour. If we both confess, ten years each. If only one confesses, that one serves 1 year and the other serves 20.', 'And if we both stay silent, they can prove only a small theft: 2 years each. What do I do?']);
  await say('hero', 'You open the Ledger. Years *lost* are written with a minus sign, so \u22121 is better than \u221210.', showGrid('cells'));
  const r = await fight({ foe: 'dread', name: 'Rowan\u2019s Dread', biome: 'keep', intro: 'The fear in the cell takes form, dragging its chains.', outro: 'The chains fall quiet. The answer is clear, even if it is bitter.', phases: [
    pick('Which result would Rowan rather have?', ['\u221210', 'Yes. Losing 10 years is better than losing 20.'], [['\u221220', 'With a minus sign, a bigger figure means more years lost. \u221220 is the worse one.']], { skill: 'read', keep: false }),
    { k: 'solve', skill: 'dominant', grid: GRIDS.cells, ask: 'Advise Rowan. Where will two clear-headed prisoners end up?', after: () => 'Both confess: ten years each.' },
    { k: 'cell', skill: 'dilemma', grid: GRIDS.cells, ask: 'Tap the box that would be better for **both** of them.', target: [1, 1], why: 'Both silent, 2 years each. This story gave the whole pattern its name: the **prisoner\u2019s dilemma**.', wrong: (a, b) => (a === b ? 'That is where they end up. Is there a box where *both* lose fewer years?' : 'That box is wonderful for one of them and terrible for the other.') },
  ] });
  if (r.won) { mark('rowan'); learn('dilemma'); refresh(); await say('rowan', 'So I confess, he confesses, and we rot for ten years, with a better ending *in plain sight*. Colm is across the hall. Tell him\u2026 tell him I am sorry.'); }
}
async function colm() {
  if (!has('rowan')) return say('colm', 'Rowan and I are in the same trouble. Hear Rowan\u2019s side first, across the hall.');
  if (has('oath')) return say('colm', 'We shook hands on it. *Shook hands!* And then I sat down alone with the numbers.');
  if (has('colm')) return say('colm', 'Ask the Warden to let us talk. Just once. Surely if we could *talk*\u2026');
  await say('colm', ['Rowan says to confess. But Rowan is not always sensible, you know. Once ate a candle on a bet.', 'My whole plan rests on what Rowan does. How can I choose if I am not sure Rowan is thinking straight?']);
  const g = GRIDS.cells;
  const r = await fight({ foe: 'dread', name: 'Colm\u2019s Dread', biome: 'keep', intro: 'A second shadow rises. This one keeps asking \u201cbut what if?\u201d', outro: 'The shadow runs out of questions.', phases: [
    { k: 'reply', skill: 'reply', grid: g, side: 'col', given: 1, ask: 'Suppose Rowan is a fool and stays silent. Tap Colm\u2019s better number in that row.', say: 'Yes. Even against a silent Rowan, confessing is better: 1 year rather than 2.' },
    pick('So how sure must Colm be that Rowan is thinking clearly?', ['Not sure at all. Confessing is better either way', 'Right. When an option wins whatever the other does, you need no opinion about them.'], [['Completely sure', 'Check both rows. Does Colm\u2019s best choice ever change?'], ['At least half sure', 'Half would matter only if the best choice changed from row to row. It does not.']], { grid: g, skill: 'dominant' }),
    { k: 'tell', title: 'A second road to the same place', grid: g, text: 'Colm could also reason like this: \u201cRowan is clear-headed, so Rowan will confess. My best reply to that is to confess.\u201d This needs more. It assumes that both think clearly, that each *knows* it, and that each knows the other knows it. That chain is called **common knowledge of rationality**.' },
    pick('In which kind of game would you really need that second road?', ['One where your best choice depends on what they do', 'Yes. Then you must work out what they will do, and that means thinking about how *they* think. You will need it in the next region.'], [['One where an option beats the rest whatever they do', 'There you can choose without thinking about them at all.'], ['One played with friends', 'Friendship is not the point. What matters is whether your best reply changes.']], { skill: 'reply' }),
  ] });
  if (r.won) { mark('colm'); refresh(); await say('colm', 'Then I confess too, whatever I think of Rowan. But if they let us *talk*, just for an hour, we could promise each other silence! Ask the Warden, down the hall on the right.'); }
}
async function warden() {
  if (!has('colm')) return say('warden', 'Visitors speak to the prisoners first. Then to me.');
  if (has('oath')) return say('warden', 'A pact with a seal and a cost. I have written to the court about it.');
  await say('warden', 'They want an hour together? I have seen this before. Very well. Bring them out.');
  await say('rowan', 'Colm! Listen. We both stay silent. Two years each. I swear it on my mother\u2019s lantern.');
  await say('colm', 'And I swear it on mine. Silence. We have a deal.');
  const c = await ask('warden', 'Touching. Now they go back to their cells, alone, to choose. What do you say will happen?', ['Both keep the promise', 'One keeps it, one breaks it', 'Both confess anyway']);
  await say('warden', c === 2 ? 'You have been studying. Both confessed. Ten years each.' : 'I hoped so too, my first year. Both confessed. Ten years each.');
  await say('colm', 'I sat down and thought: \u201cIf Rowan keeps the promise, confessing gets me 1 year, not 2. If Rowan breaks it, confessing saves me from 20.\u201d The promise was real. It just was not *in the numbers*.');
  const t = TALKS[3];
  const r = await fight({ foe: 'doubt', name: 'The Broken Oath', biome: 'keep', intro: 'The empty promise drifts up from the table and asks what it did wrong.', outro: 'The oath folds itself into a proper contract, seal and all.', phases: [
    pick('Why did talking change nothing?', ['Nobody could enforce the promise, so confessing still paid more', 'Yes. An agreement that nobody can enforce is not **binding**. The grid is exactly what it was.'], [['They did not talk for long enough', 'A year of talking would leave the same numbers on the page.'], ['They secretly disliked each other', 'They meant every word. Look at the grid: did any number move?'], ['They forgot the promise', 'They remembered it well. Confessing was still better whatever the other did.']], { grid: GRIDS.cells, skill: 'talk' }),
    { k: 'pick', skill: 'talk', ask: t.ask, why: t.why, options: [{ t: t.good, ok: true, say: t.why }, ...t.bad.map(([x, s]) => ({ t: x, say: s }))] },
    pick('What could the Warden offer that would really help them?', ['A sealed pact: whoever breaks it serves 15 more years', 'Yes. Now breaking the promise has a cost that will truly be paid.'], [['A nicer room to talk in', 'Comfort moves no numbers.'], ['A holy book to swear on', 'If breaking the oath costs nothing, it is still only words.'], ['A longer visit', 'They have already said all there is to say.']], { grid: GRIDS.cells, skill: 'talk' }),
    { k: 'solve', skill: 'dominant', grid: GRIDS.bound, ask: 'Here is the grid with the sealed pact. Confessing now costs 15 more years. Solve it.', after: () => 'Now **silence** is better whatever the other does. Two years each. The binding pact did what the promise could not.' },
  ] });
  if (r.won) { mark('oath'); learn('talk'); refresh(); if (short()) { sfx('gate'); return say('warden', 'So it is not better people we need. It is better *rules*. The upper gate is open. The Magistrate has been asking about you.'); } await say('warden', 'So it is not better people we need. It is better *rules*. One more thing: there is a mirror in the west room that talks back. The guards will not go near it. Perhaps you will.'); }
}
async function mirror() {
  if (!has('oath')) return say('', 'Your reflection is a half-second late. It is not ready to speak to you yet.');
  if (has('mirror')) return say('twin', 'Was it your choice that moved me? Or did we only ever move together?');
  await say('twin', ['I am not your reflection. I am a prisoner who thinks *exactly as you think*.', 'I shall confess or stay silent, alone, in secret. But 90 times in 100, I choose what you choose.', 'So. What will *we* do?']);
  const g = GRIDS.cells.cells, eg = { ...GRIDS.cells, who: ['You', 'The twin'] };
  const v = (r, p) => matchedValue({ cells: g }, r, p / 100);
  const bar = (t, n) => `<div><span style="width:${Math.max(24, 100 + n * 4.4)}%">${t}: <b>${n.toFixed(2).replace('-', '\u2212')}</b></span></div>`;
  const r = await fight({ foe: 'twin', name: 'The Mirror Twin', biome: 'keep', intro: 'It steps up to the glass at the same moment you do.', outro: 'The twin bows, exactly when you do.', phases: [
    pick('If you confess, how often will the twin confess too?', ['90 times in 100', 'Yes. It matches you 90 times in 100. So you land on \u221210 that often, and on \u22121 the other 10 times.'], [['10 times in 100', 'That is how often it does *not* match you.'], ['Half the time', 'It is not a coin. It thinks as you do.']], { grid: eg, skill: 'mirror' }),
    { k: 'tell', title: 'Working out an average', grid: eg, text: 'Weigh each result by how often it happens. Confessing: 0.9 \u00d7 \u221210 plus 0.1 \u00d7 \u22121 = \u22129 \u2212 0.1 = **\u22129.1**. This is called the **expected** result.' },
    pick('Now you do silence. Weigh \u221220 and \u22122 by how often each happens.', ['\u22123.8', 'Yes: 0.1 \u00d7 \u221220 = \u22122, and 0.9 \u00d7 \u22122 = \u22121.8. Together, \u22123.8.'], [['\u221218.2', 'You swapped the weights. When you stay silent, the twin is *silent* 90 times in 100, which gives \u22122.'], ['\u221211', 'That is the average if both results were equally likely.']], { grid: eg, skill: 'mirror', hints: ['The twin matches you 90 times in 100. Matching silence with silence gives \u22122.', '0.1 \u00d7 \u221220 is \u22122. Then add 0.9 \u00d7 \u22122.'] }),
    pick('Average says silence (\u22123.8 beats \u22129.1). What does your Chisel say?', ['Confess. It is still better in each column', 'Right, and this is the puzzle. The Chisel looks at each column by itself and ignores that the twin moves *with* you.'], [['Silence, just the same', 'Look down each column: \u221210 against \u221220, then \u22121 against \u22122. Which row wins?'], ['It cannot be used here', 'It can. Compare the two rows in each column.']], { grid: eg, skill: 'mirror' }),
    { k: 'tell', title: 'Two good rules disagree', grid: eg, text: 'If you treat your choice as *evidence* of what the twin will do, and the evidence is this strong, stay silent. If you ask only what your choice *causes*, confess, since it cannot reach through the glass. Thinkers still argue over which is right. A Strategist knows both, and says which one they are using.' },
    { k: 'dial', skill: 'mirror', label: 'How often does the twin match you?', min: 50, max: 100, step: 1, start: 90, ask: 'How alike must you be before silence has the better average? Slide until the two averages are as level as you can get them.', draw: p => `<p><b>${p} times in 100</b></p><div class="bars">${bar('Confess', v(0, p))}${bar('Silent', v(1, p))}</div>`, test: p => (p === 70 ? true : v(1, p) > v(0, p) ? `At ${p}, silence is still clearly ahead. Try lower.` : `At ${p}, confessing is ahead. Try higher.`), why: 'About 70 in 100. Above that, silence has the better average. Below it, confessing does. So even for someone who trusts the evidence, the advice *depends* on how strong the evidence is, and on how many years are at stake.' },
  ] });
  if (r.won) { mark('mirror'); learn('mirror'); refresh(); sfx('gate'); await say('', 'Somewhere above, a heavy gate rolls open.'); }
}
async function gate3() { await say('', 'A gate with a two-faced mask. Three hollows wait for three voices: two prisoners\u2019, and one that is your own.'); }

async function judge() {
  if (has('judge')) { if (!has('parting')) return parting(); if (!state.answers['11.1'] && !(await ask('judge', 'I once kept two questions back from you. No scales, no hearts, only your own words. Will you hear them now?', ['Yes, ask me', 'Another time']))) { await explain('11.1'); if (has('mirror')) await explain('11.3'); return say('judge', 'A thing you can explain is a thing you own.'); } return say('judge', 'You see both faces now. The stairs are open.'); }
  await say('judge', ['I have two faces, Strategist. One sees what is good for *each*. One sees what is good for *all*.', 'For three hundred years they have not agreed. Show me that you know why.']);
  const r = await fight({ foe: 'judge', name: 'The Magistrate of Two Minds', biome: 'keep', insight: 40, strict: true, intro: 'No guidance this time. Choose your own tools. Lose every heart and we begin again with fresh puzzles, so think rather than guess.', outro: 'For the first time in three hundred years, both faces nod.', phases: () => [
    { k: 'solve', skill: 'dominant', shield: 2, ask: 'A game with no name. Where does it end?', make: () => { const y = random(), t = y.pick(TALES); return dress(makeLopsidedDilemma(y, t.n), t); } },
    BUILD.dilemma(random())[0],
    pick('What makes a game a prisoner\u2019s dilemma?', ['Each has an always-better option, and both would gain if both did the opposite', 'Both conditions, exactly.'], [['The two players are enemies', 'The best of friends can face this grid. It is about numbers, not feelings.'], ['One side wins what the other side loses', 'In a dilemma *both* can lose together. If one side always won what the other lost, there would be no shared loss to regret.'], ['There is no good ending at all', 'There is one, and both can see it. The trouble is staying there.']], { skill: 'dilemma' }),
    { k: 'solve', skill: 'dominant', shield: 2, ask: 'Another. Solve it, then I shall ask you to name it.', make: BUILD.dominant()[0].make, then: g => nameIt(g) },
    pick('I am generous. I give the two players a whole week to talk it over, once, with no way to enforce a deal. What changes?', ['Nothing. Their best choices are the same', 'Nothing at all. Words that cannot be enforced move no numbers.'], [['They reach the better ending', 'What would stop either of them from breaking the deal the moment they are alone?'], ['The more honest one wins', 'The one who keeps the promise while the other breaks it gets the *worst* result.']], { skill: 'talk' }),
    ...(has('mirror') ? [BUILD.mirror(random(), 80)[0]] : []),
  ] });
  if (!r.won) return;
  mark('judge'); refresh(); if (!short()) await say('judge', 'Then I have two parting questions. No scales. No hearts. Only your own words.'); await parting();
}
function nameIt(g) {
  const pd = !!isDilemma(g);
  return pick('So, is this one a prisoner\u2019s dilemma?', pd ? ['Yes', 'Yes. Both would gain if both did the opposite, yet neither can afford to.'] : ['No', 'Right. Each has an always-better option, but doing the opposite would *not* be better for both. There is no dilemma.'], [pd ? ['No', 'Compare the ending with the opposite box. Would *both* be better off there?'] : ['Yes', 'Check the opposite box. Is it better for **both** sides? If not, there is nothing to regret.']], { grid: g, skill: 'dilemma', keep: true });
}
async function parting() {
  if (!short()) { await explain('11.1'); if (has('mirror')) await explain('11.3'); } mark('parting'); sfx('gate'); refresh();
  await say('judge', [short() ? 'Then you see both faces now.' : 'Good. A thing you can explain is a thing you own.', 'The prisoners\u2019 pact has been sealed by the court: 2 years each. Climb the stairs behind me. Someone is waiting, and the sky is *very* bright.']);
}

/* ---------- The Star-Forge ---------- */
async function forge() {
  if (!has('parting')) return;
  if (has('echo')) return say('', 'The Forge hums. It does not know yet whether it is a promise or a warning.');
  await say('ilse', ['There it is. Below us stand the Queen of Aster and the King of Vane. Each has builders working day and night.', 'I must be honest with you. This is a story, but the Star-Forge is not only a story.', 'In your own world, companies and countries are trying to build AI that outdoes people at everything. Some who study it are frightened. Here is what one group of them says.']);
  await panel('From the AI 2040 report', b => { b.innerHTML = '<p>This report has one point of view: its authors want a slower, checked race. Each line shows how firmly they say it.</p>' + ['race', 'nolead', 'lesser', 'seepause'].map(claimHtml).join(''); });
  await say('queen', 'If I stop and Vane does not, my people will live under Vane\u2019s machine. So I race.');
  await say('king', 'I would stop tomorrow, if I could *see* that Aster had stopped. I cannot. So I race.');
  const c = await ask('ilse', 'You have seen this pattern before, I think. What would you call it?', ['A prisoner\u2019s dilemma', 'It depends on what they value', 'Something else']);
  await say('ilse', c === 1 ? 'That is the answer I hoped for. Let us find out *how* it depends.' : 'Perhaps. But we have not yet asked what each ending is truly worth to them. Let us find out.');
  await lab('The Star-Forge table', 'These values make a prisoner\u2019s dilemma. Now imagine that both rulers come to fear a woken Forge that obeys nobody, *even their own*. Lower one value until the game becomes **a problem of trust**.', (v, m, kind) => kind === 'trust');
  await panel('Why might a ruler fear winning?', b => { b.innerHTML = ['p_first', 'p_trapped'].map(claimHtml).join('') + '<p>The first claim comes from a group that wants people to stay in charge of AI. It argues for a cause, so the label says *opinion*. Ask yourself whether the reason is a good one.</p>'.replace(/\*(.+?)\*/g, '<em>$1</em>'); });
  await say('ilse', ['You did not make them kinder. You changed what they *believe* about winning. Then holding back became a sensible answer to holding back.', 'But only if each is sure of the other. That is the next question.']);
  await lab('The Star-Forge table', 'Back to the dilemma. Compare **a promise** with **a deal with inspectors**. Find the one that makes \u201cboth hold back\u201d a place where clear-headed rulers can settle.', (v, m) => m === 'check' && verdictHolds(v), { modes: true });
  await panel('What the report expects', b => { b.innerHTML = claimHtml('seepause') + claimHtml('compatible') + '<p>Our table agrees with the first idea in a simple way: checking helped where a promise did not. But notice what the table left out. Could a cheat stay hidden? Who inspects the inspectors? How long would a deal last? Can two rulers speak for everyone? You will test each of these with better tools in later regions.</p>'; });
  const q = await ask('ilse', 'So what have you truly shown today?', ['That the AI race is a prisoner\u2019s dilemma', 'That the answer depends on what each side values and what can be checked', 'That a treaty would solve everything']);
  await say('ilse', q === 1 ? 'Yes. The grid shows what *follows* from the values. It does not say which values are true. Guard that difference. Many loud people do not.' : 'Careful. With other values, you saw the same race become a problem of trust. The grid shows what *follows* from the values. It does not say which are true.');
  let text = state.answers.charter1?.text || '';
  await panel('The first line of your Charter', b => { b.append(el('p', '', rich('By the end of your journey you will write a **Charter**: what you believe should be done about AI, and why. Start with a question, not an answer.')), el('p', '', rich('*What would you want to know before calling the real AI race a prisoner\u2019s dilemma?*'))); const t = el('textarea'); t.value = text; t.setAttribute('aria-label', 'Your question'); t.oninput = () => { text = t.value; }; b.append(t); }, ['Keep it']);
  state.answers.charter1 = { text }; learn('forge'); mark('echo'); refresh(); await finish();
}
const verdictHolds = v => v.hold > v.race;
async function finish() {
  await say('ilse', 'One last thing. Four riddles, like the ones on the first day.');
  const right = await quiz('after'), n = QUIZ.after.length; mark('done'); refresh(); sfx('win');
  if (short()) await results('The Twin Cells are behind you', '', right, ['You can read a payoff grid, find best replies, cross out beaten options, name a prisoner\u2019s dilemma, and say why promises alone fail.', 'One stop is left on the short road. Speak to **Ilse**, and she will take you to the **Crossroads**.']);
  else await results('Region 1 complete: The Twin Cells', '', right, ['You can read a payoff grid, find best replies, cross out beaten options, name a prisoner\u2019s dilemma, and say why promises alone fail. You also explained, in your own words, why talking changes nothing and what it means to treat your own choice as evidence.', 'Next: speak to **Ilse** about the **Crossroads**, or take the **east road** from the river to the **Hall of Kinds**.']);
  enter('village', 7, 6, 'up');
}

/* ---------- who and what stands where ---------- */
export function thingsFor(map) {
  const P = (id, x, y, act, extra) => ({ id, person: id, x, y, act, ...extra }), out = [];
  if (map === 'village') {
    out.push(P('ilse', 7, 5, ilse, { bang: !has('intro') || (has('done') && !has('cross')) }), { id: 'stallA', look: 'stallA', x: 10, y: 10, w: 2, act: market }, P('bram', 9, 10, market, { bang: has('intro') && !has('sealMarket') }),
      { id: 'stallB', look: 'stallB', x: 14, y: 10, w: 2, act: odette }, P('odette', 16, 10, odette), P('child', 20, 10, () => say('child', has('sealRiver') ? 'The river is *clear*! I saw a fish. I am going swimming before anybody changes their mind.' : 'I used to swim in the river. Now it smells of pennies.')),
      { id: 'sign1', look: 'sign', x: 11, y: 2, act: () => say('', has('sealRiver') ? '**North:** the Clear River (somebody has crossed out \u201cBrown\u201d) and the keep. **South:** the market.' : '**North:** the Brown River and the keep. **South:** the market.') });
    for (const x of [12, 13]) out.push({ id: 'n' + x, x, y: 0, solid: false, step: async () => { if (!has('sealMarket')) { await say('', 'Bram is waving from the market behind you. Better see to that first.'); enter('village', x, 2, 'down'); } else enter('river', x + 2, 20, 'up'); } });
  }
  if (map === 'river') {
    for (const x of [14, 15]) { out.push({ id: 's' + x, x, y: 21, solid: false, step: () => enter('village', x - 2, 1, 'down') }, { id: 'k' + x, x, y: 0, solid: false, step: () => enter('keep', x - 4, 22, 'up') }); if (!has('gate1')) out.push({ id: 'g' + x, look: 'gate', x, y: 2, act: gate1, bang: x === 14 && seals() === 3 }); }
    out.push(P('carter', 12, 14, tansy, { bang: has('sealMarket') && !has('sealRoad') }), { id: 'c1', look: 'cart', x: 8, y: 15, w: 2 }, { id: 'c2', look: 'cart', x: 4, y: 16, w: 2 }, { id: 'c3', look: 'cart', x: 18, y: 15, w: 2 }, { id: 'c4', look: 'cart', x: 22, y: 16, w: 2 }, { id: 'c5', look: 'cart', x: 11, y: 16, w: 2 },
      P('foreman', 7, 6, gudge, { bang: has('sealRoad') && !has('sealRiver') }), ...[4, 5, 8, 9].map(x => ({ id: 'ch' + x, look: 'chimney', x, y: 4 })), { id: 'sign2', look: 'sign', x: 13, y: 18, act: () => say('', '**North:** the bridge, the foundries, and the keep. **Beware doubtlings.** They ask questions.') });
    out.push(...doubtlings([[5, 13], [24, 13], ...(has('sealRoad') ? [[20, 8], [25, 5]] : [])]));
  }
  if (map === 'keep') {
    for (const x of [10, 11]) {
      out.push({ id: 'x' + x, x, y: 23, solid: false, step: () => enter('river', x + 4, 1, 'down') }, { id: 'u' + x, x, y: 0, solid: false, step: () => enter('overlook', x - 3, 10, 'up') });
      if (!has('gate2')) out.push({ id: 'i' + x, look: 'gate', x, y: 17, act: () => say('', 'The inner gate. It will open to the right floor plate.') });
      if (!pastMirror()) out.push({ id: 'j' + x, look: 'gate', x, y: 7, act: gate3 });
      if (!has('parting')) out.push({ id: 'z' + x, look: 'gate', x, y: 1, act: () => say('', 'The stairs beyond are barred. The Magistrate holds the key.') });
    }
    if (!has('gate2')) [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([r, c]) => out.push({ id: `p${r}${c}`, look: 'plate', flat: true, solid: false, x: 10 + c, y: 19 + r, box: [r, c], pay: GRIDS.plates.cells[r][c].join(','), act: plate }));
    out.push({ id: 'plaque', look: 'sign', x: 8, y: 20, act: plaque, bang: !has('gate2') }, P('rowan', 2, 10, rowan, { dir: 'right', bang: has('gate2') && !has('rowan') }), P('colm', 19, 10, colm, { dir: 'left', bang: has('rowan') && !has('colm') }), P('warden', 18, 15, warden, { dir: 'left', bang: has('colm') && !has('oath') }),
      { id: 'mirror', look: 'mirror', x: 3, y: 14, act: mirror, bang: has('oath') && !has('mirror') }, P('judge', has('parting') ? 8 : 10, 3, judge, { bang: pastMirror() && !has('parting') }));
  }
  if (map === 'overlook') {
    out.push({ id: 'forge', look: 'forge', x: 6, y: 2, w: 4, h: 2, act: forge }, P('ilse', 8, 6, () => (has('echo') && !has('done') ? finish() : forge()), { bang: !has('done') }), P('queen', 4, 5, () => say('queen', 'Vane\u2019s chimneys glow all night. What would *you* do?'), { dir: 'right' }), P('king', 11, 5, () => say('king', 'I sleep an hour a night. I dream of her builders.'), { dir: 'left' }));
    for (const x of [7, 8]) out.push({ id: 'd' + x, x, y: 11, solid: false, step: () => enter('keep', x + 3, 2, 'down') });
  }
  return out;
}
async function odette() {
  if (!has('sealMarket')) return say('odette', 'I chalk **low** every day. If Bram goes high, I do very well. If Bram goes low, at least I make twenty. You would do the same.');
  await say('odette', 'You drew my own thoughts on your page! A little unnerving. Bram and I have tea on Sundays, you know. The grid does not care.');
}
export async function door(map, x, y) {
  if (map === 'village' && y === 4 && x === 6) return say('', 'The academy. Chalk dust and quiet. Ilse does her teaching outdoors.');
  return say('', 'Nobody answers. There is a smell of soup.');
}
