// The one source of truth for every answer in the game.
// A grid is { rows:[name], cols:[name], cells:[[ [rowPay, colPay], ... ], ...] }

const EPS = 1e-9;

export const rowPay = (g, r, c) => g.cells[r][c][0];
export const colPay = (g, r, c) => g.cells[r][c][1];
const range = n => Array.from({ length: n }, (_, i) => i);

/** Build a grid from text such as "1,3 2,2 / 3,2 3,3". */
export function grid(text, rows, cols) {
  const cells = text.trim().split('/').map(line =>
    line.trim().split(/\s+/).map(cell => cell.split(',').map(Number)));
  return {
    rows: rows || cells.map((_, i) => 'R' + (i + 1)),
    cols: cols || cells[0].map((_, i) => 'C' + (i + 1)),
    cells,
  };
}

/** A win-lose grid lists only Row's numbers; Col gets the opposite. */
export function zeroSumGrid(text) {
  const m = text.trim().split('/').map(l => l.trim().split(/\s+/).map(Number));
  return {
    rows: m.map((_, i) => 'R' + (i + 1)),
    cols: m[0].map((_, i) => 'C' + (i + 1)),
    cells: m.map(l => l.map(v => [v, v === 0 ? 0 : -v])),
  };
}

/** The best replies for Row when Col plays column c. */
export function bestRows(g, c, rows = range(g.rows.length)) {
  const top = Math.max(...rows.map(r => rowPay(g, r, c)));
  return rows.filter(r => rowPay(g, r, c) >= top - EPS);
}

/** The best replies for Col when Row plays row r. */
export function bestCols(g, r, cols = range(g.cols.length)) {
  const top = Math.max(...cols.map(c => colPay(g, r, c)));
  return cols.filter(c => colPay(g, r, c) >= top - EPS);
}

/**
 * Does option `a` beat option `b` whatever the other side does?
 * Returns 'strict' (always better), 'weak' (never worse, sometimes better) or null.
 */
export function dominates(g, who, a, b, rows = range(g.rows.length), cols = range(g.cols.length)) {
  const others = who === 'row' ? cols : rows;
  const pay = who === 'row' ? (o, x) => rowPay(g, o, x) : (o, x) => colPay(g, x, o);
  let some = false, all = true;
  for (const x of others) {
    const d = pay(a, x) - pay(b, x);
    if (d < -EPS) return null;
    if (d > EPS) some = true; else all = false;
  }
  return all ? 'strict' : some ? 'weak' : null;
}

/** Every option of `who` that is beaten by another option. */
export function dominatedOptions(g, who, { weak = false, rows, cols } = {}) {
  rows = rows || range(g.rows.length);
  cols = cols || range(g.cols.length);
  const mine = who === 'row' ? rows : cols;
  const out = [];
  for (const b of mine) {
    for (const a of mine) {
      if (a === b) continue;
      const kind = dominates(g, who, a, b, rows, cols);
      if (kind === 'strict' || (weak && kind === 'weak')) { out.push({ option: b, by: a, kind }); break; }
    }
  }
  return out;
}

/** Keep crossing out beaten options until nothing more can go. */
export function eliminate(g, { weak = false } = {}) {
  let rows = range(g.rows.length), cols = range(g.cols.length);
  const steps = [];
  for (;;) {
    // Prefer a strict step, because the order of strict steps never matters.
    let found = null;
    for (const w of weak ? [false, true] : [false]) {
      for (const who of ['row', 'col']) {
        const d = dominatedOptions(g, who, { weak: w, rows, cols })[0];
        if (d) { found = { who, ...d }; break; }
      }
      if (found) break;
    }
    if (!found) break;
    if (found.who === 'row') rows = rows.filter(r => r !== found.option);
    else cols = cols.filter(c => c !== found.option);
    steps.push(found);
  }
  return { rows, cols, steps, solved: rows.length === 1 && cols.length === 1 };
}

/** The option that beats every other option of this player, or null. */
export function dominantOption(g, who) {
  const n = who === 'row' ? g.rows.length : g.cols.length;
  for (const a of range(n)) {
    if (range(n).every(b => b === a || dominates(g, who, a, b) === 'strict')) return a;
  }
  return null;
}

/** Boxes where neither player gains by switching alone. */
export function pureEquilibria(g) {
  const out = [];
  for (const r of range(g.rows.length)) for (const c of range(g.cols.length)) {
    if (bestRows(g, c).includes(r) && bestCols(g, r).includes(c)) out.push([r, c]);
  }
  return out;
}

/** Is there another box where someone is better off and nobody is worse off? */
export function paretoImprovements(g, r, c) {
  const out = [];
  for (const i of range(g.rows.length)) for (const j of range(g.cols.length)) {
    const dr = rowPay(g, i, j) - rowPay(g, r, c), dc = colPay(g, i, j) - colPay(g, r, c);
    if (dr >= -EPS && dc >= -EPS && dr + dc > EPS) out.push([i, j]);
  }
  return out;
}

/** The fully mixed equilibrium of a 2x2 grid: p = chance of first row, q = chance of first column. */
export function mixed2x2(g) {
  const [[a, b], [c, d]] = g.cells;
  // Row is indifferent: q*a0+(1-q)*b0 = q*c0+(1-q)*d0
  const qDen = a[0] - b[0] - c[0] + d[0], pDen = a[1] - b[1] - c[1] + d[1];
  if (Math.abs(qDen) < EPS || Math.abs(pDen) < EPS) return null;
  const q = (d[0] - b[0]) / qDen, p = (d[1] - c[1]) / pDen;
  if (p <= EPS || p >= 1 - EPS || q <= EPS || q >= 1 - EPS) return null;
  return { p, q };
}

/**
 * The gap rule for a 2x2 grid with no always-better choice. For each of this side's two choices, the gap between the two numbers of the *other* side.
 * Swap the two gaps, and they are the steady odds. (In a win-lose grid both sides' numbers have the same gaps.)
 */
export const gapsOf = (g, side) => [0, 1].map(a => Math.abs(side === 'row' ? colPay(g, a, 0) - colPay(g, a, 1) : rowPay(g, 0, a) - rowPay(g, 1, a)));

/** Expected payoffs when Row mixes with weights p[] and Col with weights q[]. */
export function expected(g, p, q) {
  let u = 0, v = 0;
  p.forEach((pr, r) => q.forEach((qc, c) => {
    u += pr * qc * rowPay(g, r, c); v += pr * qc * colPay(g, r, c);
  }));
  return [u, v];
}

/** Would either player gain by moving away from this pair of mixes? */
export function isMixedEquilibrium(g, p, q) {
  const [u, v] = expected(g, p, q);
  const unit = (n, i) => range(n).map(k => (k === i ? 1 : 0));
  return p.every((_, i) => expected(g, unit(p.length, i), q)[0] <= u + 1e-7)
    && q.every((_, j) => expected(g, p, unit(q.length, j))[1] <= v + 1e-7);
}

/** Solves a small set of equations, or returns null. `rows` are the numbers on the left, with the right-hand side last. */
function solveLinear(rows) {
  const m = rows.map(r => [...r]), n = m.length;
  for (let i = 0; i < n; i++) {
    let top = i; for (let r = i + 1; r < n; r++) if (Math.abs(m[r][i]) > Math.abs(m[top][i])) top = r;
    if (Math.abs(m[top][i]) < EPS) return null; [m[i], m[top]] = [m[top], m[i]];
    for (let r = 0; r < n; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let c = i; c <= n; c++) m[r][c] -= f * m[i][c]; }
  }
  return m.map((r, i) => r[n] / r[i]);
}
const subsets = (n, k) => range(2 ** n).map(b => range(n).filter(i => b >> i & 1)).filter(l => l.length === k);
/** A steady pair of mixes in any two-player grid without a steady box: tries every equal-sized set of options that could be mixed. Null when only an uneven tie would do. */
export function steadyMix(g) {
  const R = g.rows.length, C = g.cols.length;
  for (let k = 2; k <= Math.min(R, C); k++) for (const rs of subsets(R, k)) for (const cs of subsets(C, k)) {
    // The odds make the other side's mixed options equal in value (the extra unknown), and add up to 1.
    const odds = (mine, theirs, pay) => solveLinear([...theirs.map(o => [...mine.map(a => pay(a, o)), -1, 0]), [...mine.map(() => 1), 0, 1]])?.slice(0, k);
    const p = odds(rs, cs, (r, c) => colPay(g, r, c)), q = odds(cs, rs, (c, r) => rowPay(g, r, c)); if (!p || !q || [...p, ...q].some(x => x < EPS)) continue;
    const full = (n, set, v) => range(n).map(i => (set.includes(i) ? v[set.indexOf(i)] : 0)), P = full(R, rs, p), Q = full(C, cs, q); if (isMixedEquilibrium(g, P, Q)) return [P, Q];
  }
  return null;
}

/** Win-lose games: boxes that are the lowest in their row and the highest in their column. */
export function saddlePoints(g) {
  const out = [];
  for (const r of range(g.rows.length)) for (const c of range(g.cols.length)) {
    const v = rowPay(g, r, c);
    if (v === Math.min(...g.cells[r].map(x => x[0])) && v === Math.max(...g.cells.map(l => l[c][0]))) out.push([r, c]);
  }
  return out;
}

export const isZeroSum = g => g.cells.every(l => l.every(([a, b]) => Math.abs(a + b) < EPS));

/** Swap the two players' seats and the grid looks the same. */
export function isSymmetric(g) {
  const n = g.rows.length;
  return n === g.cols.length && range(n).every(r => range(n).every(c => rowPay(g, r, c) === colPay(g, c, r)));
}

/**
 * Is this 2x2 grid a prisoner's dilemma? Each player must have an option that is always
 * better for them, yet both would be better off if both did the opposite.
 */
export function prisonersDilemma(g) {
  if (g.rows.length !== 2 || g.cols.length !== 2) return null;
  const r = dominantOption(g, 'row'), c = dominantOption(g, 'col');
  if (r === null || c === null) return null;
  const R = 1 - r, C = 1 - c;
  const better = rowPay(g, R, C) > rowPay(g, r, c) + EPS && colPay(g, R, C) > colPay(g, r, c) + EPS;
  return better ? { outcome: [r, c], better: [R, C] } : null;
}

/**
 * Name a symmetric two-option game from four values, seen from one player:
 *   tempt = I push ahead, they hold back     hold  = we both hold back
 *   race  = we both push ahead               fooled = I hold back, they push ahead
 */
export function nameSymmetric({ tempt, hold, race, fooled }) {
  const pushVsHold = Math.sign(tempt - hold), pushVsPush = Math.sign(race - fooled);
  if (pushVsHold > 0 && pushVsPush > 0) return hold > race ? 'dilemma' : 'push';
  if (pushVsHold < 0 && pushVsPush < 0) return race > hold ? 'mirrored' : 'restraint'; // mirrored: holding back is the trap
  if (pushVsHold < 0 && pushVsPush > 0) return 'trust';
  if (pushVsHold > 0 && pushVsPush < 0) return 'chicken';
  return 'tie';
}

/** Average result when the other player matches your choice with chance `match`. */
export function matchedValue(g, r, match) {
  return match * rowPay(g, r, r) + (1 - match) * rowPay(g, r, 1 - r);
}

/* ---------- more than two players ----------
 * t = { who:[names], opts:[[option names]...], pay:{ '010': [one number each], ... } }  */
export function dominatedN(t, live) {
  const out = [], n = t.who.length;
  const others = i => live.reduce((acc, l, k) => (k === i ? acc : acc.flatMap(a => l.map(o => ({ ...a, [k]: o })))), [{}]);
  for (let i = 0; i < n; i++) for (const b of live[i]) for (const a of live[i]) {
    if (a === b) continue;
    const at = (o, x) => t.pay[Array.from({ length: n }, (_, k) => (k === i ? x : o[k])).join('')][i];
    if (others(i).every(o => at(o, a) > at(o, b))) { out.push({ player: i, option: b, by: a, pairs: others(i).map(o => [at(o, a), at(o, b)]) }); break; }
  }
  return out;
}
export function eliminateN(t) {
  const live = t.opts.map(o => o.map((_, i) => i)), steps = [];
  for (let d; (d = dominatedN(t, live)[0]);) { live[d.player] = live[d.player].filter(x => x !== d.option); steps.push(d); }
  return { live, steps, solved: live.every(l => l.length === 1) };
}

/** Taking turns: nodes = [{ p: who moves, stop: [pay, pay] }], end = [pay, pay]. Works from the last move back. */
export function backward({ nodes, end }) {
  let value = end; const plan = [];
  for (let i = nodes.length - 1; i >= 0; i--) { const { p, stop } = nodes[i], takes = stop[p] > value[p]; plan[i] = takes ? 'stop' : 'go'; if (takes) value = stop; }
  return { plan, value, stopsAt: plan.indexOf('stop') };
}

/* ---------- Regions 4 to 6 ---------- */
/** Nash's way to split a prize: the split whose two values, multiplied together, are largest. */
export function bestSplit(splits) { let best = 0; splits.forEach(([a, b], i) => { if (a * b > splits[best][0] * splits[best][1] + EPS) best = i; }); return best; }

/** A dilemma played on and on. Cooperating holds if the chance of another round is at least this. */
export const patience = (A, B) => 1 - B / A;

/** Average result of playing the first option with chance p against someone who plays it with chance q. */
export const meet = (g, p, q) => expected(g, [p, 1 - p], [q, 1 - q])[0];

/** Is x a strategy that newcomers cannot push out? Uses the usual conditions, tested over a fine grid of rivals. */
export function isStable(g, x) {
  for (let i = 0; i <= 200; i++) {
    const y = i / 200; if (Math.abs(y - x) < 1e-6) continue; const home = meet(g, x, x), away = meet(g, y, x);
    if (away > home + 1e-9) return false;
    if (Math.abs(away - home) <= 1e-9 && meet(g, x, y) <= meet(g, y, y) + 1e-12) return false;
  }
  return true;
}
/** One season in a mixed population: the kind that does better grows. */
export function season(g, share, speed = .12) {
  const a = meet(g, 1, share), b = meet(g, 0, share); return Math.min(1, Math.max(0, share + speed * share * (1 - share) * (a - b)));
}

/** Plans for a repeated dilemma. Each sees both past moves; 0 = cooperate, 1 = refuse. */
export const PLANS = {
  kind: { name: 'Always cooperate', play: () => 0 }, hard: { name: 'Always refuse', play: () => 1 },
  tit: { name: 'Tit for tat', play: (me, you) => (you.length ? you[you.length - 1] : 0) },
  grim: { name: 'Never forgive', play: (me, you) => (you.includes(1) ? 1 : 0) },
  soft: { name: 'Forgive one slip', play: (me, you) => (you.length > 1 && you[you.length - 1] && you[you.length - 2] ? 1 : 0) },
};
const ROUND = [[[3, 3], [1, 4]], [[4, 1], [2, 2]]];
/** slips: rounds in which the first player's hand trembles and does the opposite. */
export function playPlans(a, b, rounds, slips = []) {
  const x = [], y = []; let u = 0, v = 0;
  for (let i = 0; i < rounds; i++) { let m = PLANS[a].play(x, y); const n = PLANS[b].play(y, x); if (slips.includes(i)) m = 1 - m; x.push(m); y.push(n); u += ROUND[m][n][0]; v += ROUND[m][n][1]; }
  return { u, v, x, y };
}
/** Total for `mine` against a list of rivals. */
export const tourney = (mine, field, rounds) => field.reduce((s, f) => s + playPlans(mine, f, rounds).u, 0);
