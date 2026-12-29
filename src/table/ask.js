// The Strategist's Table: simple questions that work out what kind of game this is, and starting numbers that fit the answers.
// No screen code here. `interview(t)` hands out one question at a time, and tests run it on every possible two-by-two game.
import { endings, kind, steady } from '../theory/analyze.js';

const LEVELS = { 1: [5], 2: [3, 7], 3: [2, 5, 8], 4: [2, 4, 6, 8] }; // never at the ends of the scale, so there is always room to move a slider
const KEYS = ['00', '01', '10', '11'];
/** Every way to put four endings in order, ties included, as numbers from the scale above: 75 of them. */
const ORDERS = (() => {
  const out = []; for (let n = 0; n < 256; n++) { const r = [n & 3, n >> 2 & 3, n >> 4 & 3, n >> 6 & 3], top = Math.max(...r); if (r.some((_, i) => i <= top && !r.includes(i))) continue; out.push(r.map(x => LEVELS[top + 1][x])); } return out;
})();
const MIRROR = [0, 2, 1, 3]; // where each ending sits when the players swap seats
/** Every two-by-two game with these orders, and its kind. Worked out once for each way the players can be linked. */
const GAMES = new Map();
function gamesFor(link) {
  if (!GAMES.has(link)) GAMES.set(link, (link === 'same' ? ORDERS.map(a => [a, MIRROR.map(n => a[n])]) : link === 'duel' ? ORDERS.map(a => [a, a.map(v => 10 - v)]) : ORDERS.flatMap(a => ORDERS.map(b => [a, b]))).map(([a, b]) => [a, b, kind({ who: ['A', 'B'], opts: [['0', '1'], ['0', '1']], pay: Object.fromEntries(KEYS.map((k, n) => [k, [a[n], b[n]]])) })]));
  return GAMES.get(link);
}
/** Questions already worked out, so that the same answers never need the same sums twice. */
const ASKED = new Map();
const small = t => t.who.length === 2 && t.opts.every(o => o.length === 2);
const names = l => l.map(x => x.trim().toLowerCase()).join('|');
/** Do the players choose from the same list? Only then can one set of answers stand for everybody. */
export const sameChoices = t => t.opts.every(o => names(o) === names(t.opts[0]));
const others = (t, i, c) => { let n = 0; return t.who.map((_, j) => (j === i ? null : c[n++])); };
const combos = (t, i) => t.opts.filter((_, j) => j !== i).reduce((all, o) => all.flatMap(c => o.map((_, x) => [...c, x])), [[]]);
const join = (c, i, x) => { const l = [...c]; l.splice(i, 0, x); return l.join(''); };
/** With more cases than this, setting the numbers is quicker than answering. */
const MOST = 12;

/**
 * A question is { type, ... }:
 *   'link'   { ask: 'duel' | 'same' }                     answers 'yes' or 'no'
 *   'better' { i, k, q }: is ending k better for player i than ending q?   answers 'yes', 'no', or 'tie'
 *   'best'   { i, given, at: [ending for each option] }   answers the number of the option, or 'tie'
 *   'all'    { from, list }: is any of these endings better for everybody?  answers an ending, or 'none'
 */
export function interview(t) {
  const log = [], two = small(t);
  const said = (type, f = () => true) => log.find(([q]) => q.type === type && f(q))?.[1];
  const link = () => (said('link', q => q.ask === 'duel') === 'yes' ? 'duel' : said('link', q => q.ask === 'same') === 'yes' ? 'same' : '');
  /** All two-by-two games that still fit: [first player's numbers, second player's numbers, kind]. */
  function possible() {
    return log.filter(([q]) => q.type === 'better').reduce((all, [q, x]) => all.filter(g => compare(g, q) === x), gamesFor(link()));
  }
  const compare = (g, q) => { const d = g[q.i][KEYS.indexOf(q.k)] - g[q.i][KEYS.indexOf(q.q)]; return d > 0 ? 'yes' : d < 0 ? 'no' : 'tie'; };
  const people = () => (link() ? [0] : [...t.who.keys()]);
  function nextSmall() {
    const id = link() + log.filter(([q]) => q.type === 'better').map(([q, x]) => q.i + q.k + q.q + x).join(); if (!ASKED.has(id)) ASKED.set(id, workOut()); return ASKED.get(id);
  }
  function workOut() {
    const left = possible(); if (new Set(left.map(g => g[2])).size <= 1) return null;
    const open = q => new Set(left.map(g => compare(g, q))).size > 1;
    // First, what each side would do against each choice of the other. That settles most of it.
    for (const i of people()) for (const o of [1, 0]) { const q = { type: 'better', i, k: join([o], i, 0), q: join([o], i, 1) }; if (open(q)) return q; }
    // Then whichever comparison leaves the fewest kinds of game.
    let best = null, low = Infinity;
    for (const i of people()) for (const [k, q] of [['11', '00'], ['01', '10'], ['00', '01'], ['00', '10'], ['11', '01'], ['11', '10']]) {
      const c = { type: 'better', i, k, q }; if (!open(c)) continue; let cost = 0; for (const x of ['yes', 'no', 'tie']) { const l = left.filter(g => compare(g, c) === x); cost += l.length * (new Set(l.map(g => g[2])).size - 1); }
      if (cost < low - 1e-9) { low = cost; best = c; }
    }
    return best;
  }
  const cases = () => people().flatMap(i => { const seen = new Set(); return combos(t, i).filter(c => { const id = link() === 'same' ? [...c].sort().join('') : c.join(''); return seen.has(id) ? false : seen.add(id); }).map(c => ({ type: 'best', i, given: others(t, i, c), at: t.opts[i].map((_, x) => join(c, i, x)) })); });
  function nextLarge() {
    const list = cases(); if (list.length > MOST) return null; const id = q => q.type + q.i + q.at, done = new Set(log.filter(([q]) => q.type === 'best').map(([q]) => id(q))), open = list.find(q => !done.has(id(q))); if (open) return open;
    if (said('all') !== undefined || endings(t).length > 9) return null; const s = steady(fit()); if (s.length !== 1) return null;
    const far = endings(t).filter(k => t.who.filter((_, i) => k[i] !== s[0][i]).length > 1); return far.length ? { type: 'all', from: s[0], list: far } : null; // an ending that differs in one choice cannot be better for whoever made it
  }
  /** Starting numbers that match every answer so far. */
  function fit() {
    if (two) { const left = possible(), rank = g => new Set(g[0]).size + new Set(g[1]).size, g = left.reduce((a, b) => (rank(b) > rank(a) ? b : a)); return { ...t, link: link(), pay: Object.fromEntries(KEYS.map((k, n) => [k, [g[0][n], g[1][n]]])) }; }
    const best = new Map(), same = link() === 'same', id = (i, c) => (same ? [...c].sort().join('') : `${i}:${c.join('')}`), up = new Set(), pick = said('all');
    for (const [q, x] of log) if (q.type === 'best') best.set(id(q.i, q.given.filter(o => o !== null)), x);
    if (pick && pick !== 'none') t.who.forEach((_, i) => up.add(id(i, [...pick].map(Number).filter((_, j) => j !== i))));
    const pay = Object.fromEntries(endings(t).map(k => [k, t.who.map((_, i) => { const c = id(i, [...k].map(Number).filter((_, j) => j !== i)), b = best.get(c); return (b === undefined || b === 'tie' ? 5 : b === +k[i] ? 6 : 4) + (up.has(c) ? 3 : 0); })])); return { ...t, link: link(), pay };
  }
  const next = () => {
    if (t.who.length === 2 && said('link', q => q.ask === 'duel') === undefined) return { type: 'link', ask: 'duel' };
    if (!link() && sameChoices(t) && said('link', q => q.ask === 'same') === undefined) return { type: 'link', ask: 'same' };
    return two ? nextSmall() : link() === 'duel' ? null : nextLarge();
  };
  return { next, fit, log, answer: (q, x) => { log.push([q, x]); }, back: () => !!log.pop(), short: () => !two && (link() === 'duel' || cases().length > MOST) };
}
