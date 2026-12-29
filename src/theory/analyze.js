// The Strategist's Table: names any small game, and works out what follows from its numbers.
// A game is { who: [names], opts: [[options of each player]], pay: { '01': [one number each], ... } }. Two or three players.
import { eliminateN, mixed2x2, steadyMix } from './solver.js';

const E = 1e-9;
/** Every ending, written as one digit per player. */
export const endings = t => t.opts.reduce((all, o) => all.flatMap(k => o.map((_, i) => k + i)), ['']);
const swap = (k, i, x) => k.slice(0, i) + x + k.slice(i + 1);
/** What player i can do against the others' choices in k, best first. */
const replies = (t, k, i) => { const list = t.opts[i].map((_, x) => t.pay[swap(k, i, x)][i]), top = Math.max(...list); return list.map((v, x) => (v >= top - E ? x : -1)).filter(x => x >= 0); };
/** Endings where nobody gains by switching alone. */
export const steady = t => endings(t).filter(k => t.who.every((_, i) => replies(t, k, i).includes(+k[i])));
/** Endings that are better for everybody than k. */
export const better = (t, k) => endings(t).filter(q => t.who.every((_, i) => t.pay[q][i] > t.pay[k][i] + E));
/** The option of player i that is best whatever the others do, or null. */
export function always(t, i) { const x = t.opts[i].findIndex((_, a) => endings(t).every(k => { const r = replies(t, k, i); return r.length === 1 && r[0] === a; })); return x < 0 ? null : x; }
/** Whether some player is exactly level between two options somewhere that matters. */
export const level = t => endings(t).some(k => t.who.some((_, i) => replies(t, k, i).length > 1));
/** One side's gain is always the other's loss: the numbers add up to the same total everywhere. */
export function winLose(t) { if (t.who.length !== 2) return false; const s = endings(t).map(k => t.pay[k][0] + t.pay[k][1]), a = endings(t).map(k => t.pay[k][0]); return s.every(x => Math.abs(x - s[0]) < E) && Math.max(...a) - Math.min(...a) > E; }
const small = t => t.who.length === 2 && t.opts.every(o => o.length === 2);
export const asGrid = t => ({ rows: t.opts[0], cols: t.opts[1], who: t.who, cells: t.opts[0].map((_, r) => t.opts[1].map((_, c) => t.pay[`${r}${c}`])) });
/** The steady odds of a two-by-two game, or those of a larger two-player game with no steady ending, or null. */
export function odds(t) {
  if (small(t)) { const m = mixed2x2(asGrid(t)); return m ? [[m.p, 1 - m.p], [m.q, 1 - m.q]] : null; }
  return t.who.length === 2 && !steady(t).length ? steadyMix(asGrid(t)) : null;
}
/**
 * The kind of game. For two players with two options each:
 * dilemma, trust, nerve, clash, chase (no steady ending), clear (each has a best choice and nothing is wasted), lead (one has a best choice), edge (a tie decides it).
 * For larger games: one, many, or none, by the number of steady endings, and trap when one steady ending is worse for everybody than another ending.
 */
export function kind(t) {
  const s = steady(t);
  if (!small(t)) return !s.length ? 'none' : s.length === 1 ? (better(t, s[0]).length ? 'trap' : 'one') : 'many';
  if (level(t)) return 'edge';
  const d = [always(t, 0), always(t, 1)];
  if (d.every(x => x !== null)) return better(t, `${d[0]}${d[1]}`).length ? 'dilemma' : 'clear';
  if (d.some(x => x !== null)) return 'lead';
  if (!s.length) return 'chase';
  const [a, b] = s; if (better(t, a).includes(b) || better(t, b).includes(a)) return 'trust';
  // Each side prefers a different steady ending. What if both give way to the other's favorite?
  const fav = [0, 1].map(i => (t.pay[a][i] > t.pay[b][i] ? a : b)); if (fav[0] === fav[1]) return 'many';
  const yielding = `${fav[1][0]}${fav[0][1]}`, worse = [0, 1].map(i => Math.min(t.pay[a][i], t.pay[b][i])), up = [0, 1].map(i => t.pay[yielding][i] - worse[i]);
  return up.every(x => x > E) ? 'nerve' : up.every(x => x < -E) ? 'clash' : 'many';
}
const E2 = 1e-3;
/** When somebody is exactly level between two best options: the kinds of game that this could tip into. */
export function between(t) {
  const same = t.link === 'same', ties = [], seen = new Set(); // when all feel alike, they lean the same way
  t.who.forEach((_, i) => endings(t).forEach(k => { const r = replies(t, k, i), id = twins(t, k, i).join('/'); if (k[i] !== '0' || r.length < 2 || (same && seen.has(id))) return; seen.add(id); ties.push([k, i, r]); }));
  let list = [t]; for (const [k, i, r] of ties.slice(0, 6)) list = list.flatMap(g => r.map(x => { const at = swap(k, i, x), pay = { ...g.pay }; for (const [q, j] of same ? twins(t, at, i) : [[at, i]]) pay[q] = pay[q].map((v, n) => (n === j ? v + E2 : v)); return { ...g, pay }; }));
  return [...new Set(list.map(kind))].filter(k => k !== 'edge');
}
/** Every place that must hold the same number when all players feel alike: the same choice, against the same choices by the others. */
export function twins(t, k, i) {
  const others = (q, j) => [...q].filter((_, n) => n !== j).sort().join(''), want = others(k, i);
  return endings(t).flatMap(q => t.who.map((_, j) => [q, j]).filter(([, j]) => q[j] === k[i] && others(q, j) === want));
}
/** Whether swapping the players' seats would change nothing. */
export const alike = t => t.opts.every(o => o.length === t.opts[0].length) && endings(t).every(k => t.who.every((_, i) => twins(t, k, i).every(([q, j]) => t.pay[q][j] === t.pay[k][i])));
/** Sets one number, and whatever is linked to it. link: 'same' = all feel alike, 'duel' = what one gains, the other loses. */
export function setPay(t, k, i, v) {
  const pay = Object.fromEntries(endings(t).map(q => [q, [...t.pay[q]]]));
  if (t.link === 'same') for (const [q, j] of twins(t, k, i)) pay[q][j] = v; else pay[k][i] = v; if (t.link === 'duel') pay[k][1 - i] = 10 - v;
  return { ...t, pay };
}
/** The smallest single change, up to `far` steps, that turns this into each other kind of game: [{ k, i, to, kind }]. */
export function tips(t, far = 3) {
  const now = kind(t), found = new Map();
  for (let d = 1; d <= far; d++) for (const k of endings(t)) t.who.forEach((_, i) => { for (const to of [t.pay[k][i] - d, t.pay[k][i] + d]) { if (to < 0 || to > 10) continue; const n = kind(setPay(t, k, i, to)); if (n !== now && n !== 'edge' && !found.has(n)) found.set(n, { k, i, to, kind: n }); } });
  return [...found.values()];
}
/** The option whose worst result is best, for player i. */
export function safest(t, i) {
  const worst = t.opts[i].map((_, x) => Math.min(...endings(t).filter(k => +k[i] === x).map(k => t.pay[k][i]))), top = Math.max(...worst);
  return { options: worst.flatMap((v, x) => (v >= top - E ? [x] : [])), worst: top };
}
/** In a game of trust: the better ending, and how likely each side's partner must be to go for it. */
export function sureness(t) {
  if (kind(t) !== 'trust') return null; const [a, b] = steady(t), good = better(t, a).includes(b) ? b : a, m = odds(t); if (!m) return null;
  return { good, need: [m[1][+good[1]], m[0][+good[0]]] };
}
export const cuts = t => eliminateN(t);
/** The ending that a sensible deal would aim for: better for everybody than some steady ending if there is one, otherwise the largest total. */
export function dealFor(t) {
  const all = endings(t), sum = k => t.pay[k].reduce((a, b) => a + b, 0), up = [...new Set(steady(t).flatMap(k => better(t, k)))], pool = up.length ? up : all;
  return pool.reduce((a, b) => (sum(b) > sum(a) + E ? b : a));
}
/** What happens if the deal falls apart: the steady ending that is worst in total, or null if there is none. */
export function breakdown(t, deal) { const s = steady(t).filter(k => k !== deal), sum = k => t.pay[k].reduce((a, b) => a + b, 0); return s.length ? s.reduce((a, b) => (sum(b) < sum(a) ? b : a)) : null; }

/* ---------- what if ---------- */
const change = (t, f) => ({ ...t, pay: Object.fromEntries(endings(t).map(k => [k, f(k, t.pay[k])])) });
/** Anybody who does not do their part of the deal loses `size`. */
export const penalty = (t, deal, size) => change(t, (k, v) => v.map((x, i) => (k[i] === deal[i] ? x : x - size)));
/** If only one side breaks the deal, the other sees it in time, and both end up where a breakdown leads. */
export const inspectors = (t, deal, off) => change(t, (k, v) => (t.who.filter((_, i) => k[i] !== deal[i]).length === 1 ? t.pay[off] : v));
/** One side moves first, and the other sees it. Returns the ending, and what each first move leads to. Ties go to the mover's partner's loss, and are flagged. */
export function turns(t, first) {
  const second = 1 - first, plan = t.opts[first].map((_, x) => { const r = replies(t, first ? `0${x}` : `${x}0`, second), y = r[0]; return { end: first ? `${y}${x}` : `${x}${y}`, tie: r.length > 1 }; });
  const top = Math.max(...plan.map(p => t.pay[p.end][first])), best = plan.filter(p => t.pay[p.end][first] >= top - E); return { end: best[0].end, plan, tie: best.length > 1 || plan.some(p => p.tie) };
}
/**
 * The same game again and again. Each side keeps the deal as long as the other does, and goes to the breakdown for good after a cheat.
 * Returns, for each side, how likely another round must be: 0 means that the deal pays anyway, and null means that the breakdown is no worse for that side, so no future is long enough.
 */
export function again(t, deal, off) {
  return t.who.map((_, i) => {
    const keep = t.pay[deal][i], cheat = Math.max(...t.opts[i].map((_, x) => t.pay[swap(deal, i, x)][i])), after = t.pay[off][i];
    if (after > keep + E) return null; if (cheat <= keep + E) return 0; if (after >= keep - E) return null; return (cheat - keep) / (cheat - after);
  });
}
