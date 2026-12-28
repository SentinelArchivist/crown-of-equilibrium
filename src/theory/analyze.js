// The Strategist's Table: names any small game, and works out what follows from its numbers.
// A game is { who: [names], opts: [[options of each player]], pay: { '01': [one number each], ... } }. Two or three players.
import { eliminateN, mixed2x2, isMixedEquilibrium } from './solver.js';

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
/** The steady odds of a two-by-two game, or equal odds if those are steady in a larger one, or null. */
export function odds(t) {
  if (small(t)) { const m = mixed2x2(asGrid(t)); return m ? [[m.p, 1 - m.p], [m.q, 1 - m.q]] : null; }
  if (t.who.length !== 2) return null; const flat = t.opts.map(o => o.map(() => 1 / o.length)); return isMixedEquilibrium(asGrid(t), ...flat) && !steady(t).length ? flat : null;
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
