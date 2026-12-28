// The Strategist's Table: what it says about a game, in plain words. Only ideas that the game teaches.
import { endings, steady, better, always, kind, sureness, cuts, odds, winLose, level, dealFor, breakdown, penalty, inspectors, turns, again } from '../theory/analyze.js';

const list = l => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}`);
const or = l => (l.length < 3 ? l.join(' or ') : `${l.slice(0, -1).join(', ')}, or ${l[l.length - 1]}`);
export const pct = p => `${Math.round(p * 100)} in 100`;
/** An ending in words: "both choose \u201cRace\u201d", or "Aster \u201cRace\u201d, Vane \u201cHold back\u201d". */
export const says = (t, k) => { const c = t.who.map((_, i) => t.opts[i][+k[i]]); return c.every(x => x === c[0]) ? `${t.who.length === 2 ? 'both' : 'all three'} choose \u201c${c[0]}\u201d` : t.who.map((w, i) => `${w} \u201c${c[i]}\u201d`).join(', '); };
/** The same, after a verb: "where both choose \u201cRace\u201d", or "with Aster \u201cRace\u201d and Vane \u201cHold back\u201d". */
const where = (t, k) => { const c = t.who.map((_, i) => t.opts[i][+k[i]]); return c.every(x => x === c[0]) ? `where **${says(t, k)}**` : `with **${list(t.who.map((w, i) => `${w} \u201c${c[i]}\u201d`))}**`; };
const quoted = (t, ks) => or(ks.map(k => `**${says(t, k)}**`));

/** Nothing has been set yet: every ending is worth the same to everybody. */
export const flat = t => endings(t).every(k => t.pay[k].every(x => x === t.pay[endings(t)[0]][0]));
/** The headline: a short name and one sentence. */
export function headline(t) {
  if (flat(t)) return { kind: 'flat', head: 'Every ending is worth the same', text: 'Tap a box in the grid, and say how good that ending is for each player. Do that for every box.' };
  const k = kind(t), s = steady(t), [a, b] = t.who, wl = winLose(t);
  const H = {
    dilemma: ['A prisoner\u2019s dilemma', 'Each side does better with one choice, whatever the other does. Yet both would be better off if both did the opposite.'],
    trust: ['A problem of trust', 'Two endings can last, and one is better for both. Each side goes for it only if it is sure enough of the other.'],
    nerve: ['A game of nerve', 'Two endings can last, and each side prefers a different one. If both push for their favorite, both do badly. If both give way, neither gets the best, but both avoid the worst.'],
    clash: ['A clash of wishes', 'Both sides want to fit their choices together, but each prefers a different fit.'],
    chase: wl ? ['A duel with no resting place', 'What one side wins, the other loses, and wherever they stand, one of them wants to move. Any fixed habit can be used against you.'] : ['A chase with no resting place', 'Wherever the two sides stand, one of them wants to move. No plain pair of choices can last.'],
    clear: ['Clear choices, and nothing wasted', 'Each side has a choice that is best whatever the other does, and no other ending would be better for both.'],
    lead: [`${always(t, 0) !== null ? a : b} has a clear choice`, `One side has a choice that is best whatever happens. The other can count on that, and answer it.`],
    edge: ['On a knife edge', 'Somewhere, two choices are worth exactly the same to somebody. A small change could tip this into a different kind of game.'],
    many: [s.length === 2 ? 'Two endings can last' : `${s.length} endings can last`, 'So steadiness alone does not say where the players will end up. Look for a custom, a signal, or somebody who moves first.'],
    one: ['One ending can last', 'In every other ending, somebody would do better by switching alone.'],
    trap: ['A trap for everybody', 'Only one ending can last, and there is another that would be better for *everybody*.'],
    none: ['No resting place', 'Wherever the players stand, somebody wants to move. No plain set of choices can last.'],
  };
  return { kind: k, head: H[k][0], text: H[k][1] };
}

/** The findings under the headline: [title, what it says, what the idea means]. */
export function findings(t) {
  if (flat(t)) return [['Start with the grid', 'Think of the *best* ending for one player and give it 10. Think of the *worst* and give it 0. Then place the others in between.', 'Often only the order matters. Do not worry about getting the numbers exactly right.']];
  const out = [], s = steady(t), two = t.who.length === 2, everyone = two ? 'both sides' : 'everybody', c = cuts(t), m = odds(t), trust = sureness(t);
  out.push(['Where it can settle', s.length ? `${quoted(t, s)}.${s.length > 1 ? ` That is ${s.length} endings, so the numbers alone do not choose between them.` : ''}` : 'Nowhere, with plain choices. Somebody always wants to move.', 'An ending is **steady** when nobody can do better by switching alone. The light boxes are steady.']);
  if (c.steps.length) out.push(['What can be crossed out', `${c.steps.map((d, i) => `${i ? 'Then ' : ''}**${t.opts[d.player][d.option]}** (${t.who[d.player]}), because **${t.opts[d.player][d.by]}** beats it every time`).join('. ')}.${c.solved ? ' That leaves only one ending.' : ''}`, 'Cross out an option that is worse for its owner whatever the others do. Then look again. The later steps assume that the players know each other to be clear-headed.']);
  else out.push(['What can be crossed out', 'Nothing. Each option does better, or just as well, against something.', 'Cross out an option that is worse for its owner whatever the others do.']);
  const waste = s.filter(k => better(t, k).length);
  out.push([`Could ${everyone} do better?`, waste.length ? waste.map(k => `Yes. They may settle ${where(t, k)}, but ${quoted(t, better(t, k))} would be better for ${everyone}.`).join(' ') : s.length ? `No. From where it can settle, no other ending is better for ${everyone}.` : 'There is no settled ending to improve on.', 'When an ending could be better for everybody, something is being wasted. A deal could help, *if* it can be made to hold.']);
  if (trust) out.push(['How sure is sure enough?', `The better ending is **${says(t, trust.good)}**. ${t.who.map((w, i) => `**${w}:** worth trying if the chance that ${t.who[1 - i]} will do the same is more than **${pct(trust.need[i])}**`).join('. ')}.`, 'Below that chance, the safer choice is better on average. A cautious person may want to be surer still.']);
  if (m && !trust) out.push([s.length ? 'There is also a steady mix' : 'What to do instead: mix', t.who.map((w, i) => `**${w}:** ${list(t.opts[i].map((o, x) => `${o} ${pct(m[i][x])}`))}`).join('. ') + '.', 'Let chance decide, with these odds. They are set so that the *other* side gains nothing by leaning either way.']);
  else if (!m && !s.length) out.push(['What to do instead: mix', 'Some mix of choices, left to chance, is steady here. Working out the odds for a game of this size is beyond this table.', 'When any fixed choice can be used against you, let chance decide.']);
  if (two && winLose(t)) out.push(['Is it win-lose?', 'Yes. Whatever one side gains, the other loses, exactly. There is no deal that helps both.', 'In a win-lose game, the two numbers add up to the same total in every box.']);
  else if (two) out.push(['Is it win-lose?', 'No. Some endings are better or worse for the two sides *together*. Treating it as a fight would hide them.', 'In a win-lose game, the two numbers add up to the same total in every box.']);
  if (level(t)) out.push(['Watch the ties', 'Two choices are exactly level for somebody. Move one slider by a single step, and see whether the answer changes.', 'If a tiny change flips the answer, do not lean on it too hard.']);
  return out;
}

export const WHATIFS = { promise: 'A promise', penalty: 'A penalty', inspectors: 'Inspectors', turns: 'Taking turns', again: 'Again and again' };
/** What a change to the game would do. Returns { game, text, holds } with the changed game when its numbers move. */
export function whatIf(t, id, { deal, size = 4, first = 0, chance = 50 }) {
  const two = t.who.length === 2, off = breakdown(t, deal), was = steady(t).includes(deal);
  const safe = g => endings(g).every(k => t.who.every((_, i) => g.pay[k.slice(0, i) + deal[i] + k.slice(i + 1)][i] >= g.pay[k][i] - 1e-9)); // keeping your part is a best reply to everything
  const verdict = g => (steady(g).includes(deal) ? (steady(g).length === 1 ? `**Now the deal is the only ending that can last.**` : `**Now the deal can last.** So can another ending: ${quoted(g, steady(g).filter(k => k !== deal))}. ${safe(g) ? 'But keeping the deal is never the worse choice.' : 'So the players still have to be sure enough of each other.'}`) : '**The deal still cannot last.** Somebody would do better by breaking it.');
  if (id === 'promise') return { game: null, holds: was, text: `A promise that nobody checks or enforces **moves no numbers**, so nothing changes. ${was ? 'It can still help here, because this ending could already last: a promise tells everybody which ending to expect.' : 'The deal could not last before, and it cannot last now.'}` };
  if (id === 'penalty') { const g = penalty(t, deal, size); return { game: g, holds: steady(g).includes(deal), text: `Anybody who breaks the deal loses **${size}**. ${size ? verdict(g) : 'At zero, this is only a promise.'} *Ask: who collects the penalty, and would they really do it?*` }; }
  if (!two) return { game: null, holds: null, text: 'This one works only with two players.' };
  if (id === 'turns') { const r = turns(t, first), other = t.who[1 - first]; return { game: null, holds: r.end === deal, end: r.end, text: `${t.who[first]} moves first, and ${other} sees it before answering. Thinking backward, they end ${where(t, r.end)}.${r.tie ? ' (There is a tie on the way, so it could go otherwise.)' : ''} ${steady(t).includes(r.end) ? (steady(t).length > 1 ? 'Going first settles *which* ending they reach.' : 'That is where they would have ended anyway.') : 'That is not where they would settle if they moved at the same time.'}` }; }
  if (!off) return { game: null, holds: null, text: `This needs to know where things end up if the deal falls apart, and ${steady(t).length ? 'the only steady ending here is the deal itself, so it needs no help' : 'this game has no steady ending'}.` };
  if (id === 'inspectors') { const g = inspectors(t, deal, off); return { game: g, holds: steady(g).includes(deal), text: `If one side breaks the deal, the other sees it at once and stops keeping it too. Then they end ${where(t, off)}. ${verdict(g)} *Ask: could a cheat stay hidden, and who inspects the inspectors?*` }; }
  const need = again(t, deal, off), p = chance / 100, holds = need.every(x => x !== null && p >= x - 1e-9);
  return { game: null, holds, need, text: `They meet again and again. Each keeps the deal until the other cheats. After that, they are stuck ${where(t, off)}. ${t.who.map((w, i) => (need[i] === 0 ? `**${w}** has no reason to cheat, even once` : need[i] === null ? `**${w}** has no lasting reason to keep it, because the breakdown is no worse for them` : `**${w}** keeps faith if another round is at least **${pct(need[i])}** likely`)).join('. ')}. At ${chance} in 100, the deal **${holds ? 'can hold' : 'does not hold'}**. *Ask: does anybody know which round is the last?*` };
}
export const startDeal = dealFor;
/** The whole reading as plain text, for sending to somebody. */
export function summary(name, t) {
  const plain = x => x.replace(/\*/g, ''), h = headline(t);
  return [`${name || 'A situation'} (from The Strategist\u2019s Table)`, '', ...endings(t).map(k => `${says(t, k)}: ${t.who.map((w, i) => `${w} ${t.pay[k][i]}`).join(', ')}`), '', `${h.head}. ${plain(h.text)}`, ...findings(t).map(([a, b]) => `- ${a}${/\?$/.test(a) ? '' : ':'} ${plain(b)}`), '', 'The numbers are somebody\u2019s judgment, from 0 (worst) to 10 (best). The reading shows what follows from them. It does not show that they are right.'].join('\n');
}
