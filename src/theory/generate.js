// Endless practice grids. Everything made here is checked by the solver before it is used.
import { bestRows, bestCols, prisonersDilemma, dominantOption, pureEquilibria, eliminate, dominatedOptions, saddlePoints, mixed2x2, eliminateN, dominatedN, backward } from './solver.js';

/** Small repeatable random-number source, so a puzzle can be rebuilt from its seed. */
export function rng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    shuffle: list => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
  };
}

/** Four different numbers, highest first. */
function ladder(r) {
  const lo = r.pick([0, 0, 1, -5, -10]);
  const steps = [r.int(1, 4), r.int(1, 5), r.int(1, 4)];
  const a = lo, b = a + steps[0], c = b + steps[1], d = c + steps[2];
  return [d, c, b, a];
}

/** A symmetric grid from its four values, with "push" as the first option unless flipped. */
export function symmetricGrid({ tempt, hold, race, fooled }, names = ['Push', 'Hold'], flip = false) {
  const g = {
    rows: [...names], cols: [...names],
    cells: [[[race, race], [tempt, fooled]], [[fooled, tempt], [hold, hold]]],
  };
  return flip ? flipBoth(g) : g;
}

export function flipBoth(g) {
  return {
    ...g, rows: [...g.rows].reverse(), cols: [...g.cols].reverse(),
    cells: [...g.cells].reverse().map(l => [...l].reverse()),
  };
}

const SHAPES = {
  dilemma: ([a, b, c, d]) => ({ tempt: a, hold: b, race: c, fooled: d }),
  trust: ([a, b, c, d]) => ({ tempt: b, hold: a, race: c, fooled: d }),
  chicken: ([a, b, c, d]) => ({ tempt: a, hold: b, race: d, fooled: c }),
  restraint: ([a, b, c, d]) => ({ tempt: b, hold: a, race: d, fooled: c }),
  push: ([a, b, c, d]) => ({ tempt: a, hold: c, race: b, fooled: d }),
};

/** kind: 'dilemma' | 'trust' | 'chicken' | 'restraint' | 'push' */
export function makeGrid(kind, r, names) {
  const g = symmetricGrid(SHAPES[kind](ladder(r)), names, r.next() < 0.5);
  if ((kind === 'dilemma') !== !!prisonersDilemma(g)) throw new Error('bad grid ' + kind);
  return g;
}

/** A dilemma where the two sides care about different amounts, so the numbers do not mirror. */
export function makeLopsidedDilemma(r, names) {
  const a = SHAPES.dilemma(ladder(r)), b = SHAPES.dilemma(ladder(r));
  const g = {
    rows: [...names], cols: [...names],
    cells: [[[a.race, b.race], [a.tempt, b.fooled]], [[a.fooled, b.tempt], [a.hold, b.hold]]],
  };
  const out = r.next() < 0.5 ? flipBoth(g) : g;
  if (!prisonersDilemma(out)) throw new Error('bad lopsided grid');
  return out;
}

/** Any 2x2 grid where each player has one always-better option, dilemma or not. */
export function makeDominant(r, names) {
  for (;;) {
    const g = { rows: [...names], cols: [...names], cells: [0, 1].map(() => [0, 1].map(() => [r.int(0, 9), r.int(0, 9)])) };
    if (dominantOption(g, 'row') !== null && dominantOption(g, 'col') !== null && pureEquilibria(g).length === 1) return g;
  }
}

/* ---------- chapter 11 puzzles ---------- */
const table = (r, n, m, f) => Array.from({ length: n }, () => Array.from({ length: m }, f));
const label = (cells, extra) => ({ rows: cells.map((_, i) => 'R' + (i + 1)), cols: cells[0].map((_, i) => 'C' + (i + 1)), cells, plain: true, ...extra });
const until = (make, good) => { for (let i = 0; i < 200000; i++) { const g = make(); if (good(g)) return g; } throw new Error('no puzzle found'); };

/** 3x3, solved only by crossing out in turns: each cut makes the next one possible. */
export const makeChain = r => until(() => label(table(r, 3, 3, () => [r.int(0, 9), r.int(0, 9)])), g => {
  const e = eliminate(g); if (!e.solved || pureEquilibria(g).length !== 1) return false;
  return new Set(e.steps.map(s => s.who)).size === 2 && dominatedOptions(g, 'row').length + dominatedOptions(g, 'col').length <= 2;
});
/** 3x3 where nothing can be crossed out, even if ties count. */
export const makeStuck = r => until(() => label(table(r, 3, 3, () => [r.int(0, 9), r.int(0, 9)])), g => !dominatedOptions(g, 'row', { weak: true }).length && !dominatedOptions(g, 'col', { weak: true }).length);
const winLose = cells => label(cells.map(l => l.map(v => [v, v ? -v : 0])), { single: true });
export const makeSaddle = (r, n = 3, m = 3) => until(() => winLose(table(r, n, m, () => r.int(-7, 9))), g => saddlePoints(g).length === 1 && !eliminate(g).solved);
export const makeNoSaddle = (r, n = 3, m = 3) => until(() => winLose(table(r, n, m, () => r.int(-7, 9))), g => !saddlePoints(g).length);
/** 2x2 win-lose grid with tidy fractions for both mixes. */
export const makeMix = r => until(() => winLose(table(r, 2, 2, () => r.int(-4, 8))), g => {
  const m = mixed2x2(g); if (!m || saddlePoints(g).length) return false; const [[a, d], [c, b]] = g.cells.map(l => l.map(x => x[0]));
  return Math.abs(a - d - c + b) <= 8 && Math.abs(m.p - m.q) > .01;
});
export const makeThree = (r, who, opts) => until(() => ({ who, opts, pay: Object.fromEntries(['000', '001', '010', '011', '100', '101', '110', '111'].map(k => [k, [r.int(0, 9), r.int(0, 9), r.int(0, 9)]])) }), t => { const e = eliminateN(t); return e.solved && dominatedN(t, t.opts.map(() => [0, 1])).length < 3; });
export const makeTurns = (r, who) => until(() => ({ who, nodes: [0, 1, 0, 1].map(p => ({ p, stop: [r.int(0, 9), r.int(0, 9)] })), end: [r.int(0, 9), r.int(0, 9)] }), t => {
  const all = [...t.nodes.map(n => n.stop), t.end]; if ([0, 1].some(i => new Set(all.map(x => x[i])).size < 5)) return false; const b = backward(t); return b.stopsAt === 1 || b.stopsAt === 2;
});

/* ---------- chapter 12 puzzles ---------- */
export const makeNash = (r, want) => until(() => label(table(r, 3, 3, () => [r.int(0, 9), r.int(0, 9)])), g => {
  // No ties for best, so every column and row has exactly one star each.
  const one = [0, 1, 2].every(i => bestRows(g, i).length === 1 && bestCols(g, i).length === 1); return one && pureEquilibria(g).length === want;
});
/** Two options each, no steady pure box, and tidy odds. The two sides' numbers are unrelated. */
export const makeBothMix = r => until(() => label(table(r, 2, 2, () => [r.int(0, 8), r.int(0, 8)])), g => { const m = mixed2x2(g); return m && !pureEquilibria(g).length && [m.p, m.q].every(x => [2, 3, 4, 5, 6].some(d => Math.abs(x * d - Math.round(x * d)) < 1e-9)) && Math.abs(m.p - m.q) > .01; });
/** Both want to match, but each prefers a different match. */
export function makeClash(r, names) { const lo = r.int(0, 2), a = lo + r.int(1, 3), b = a + r.int(1, 4); const g = { rows: [...names], cols: [...names], cells: [[[b, a], [lo, lo]], [[lo, lo], [a, b]]] }; return r.next() < .5 ? flipBoth(g) : g; }
/** Hawk and dove with a tidy resting share. */
export function makeHawks(r) { const [v, c] = r.pick([[2, 4], [2, 8], [4, 10], [6, 10], [2, 10], [6, 8], [4, 8]]); return { rows: ['Hawk', 'Dove'], cols: ['Hawk', 'Dove'], cells: [[[(v - c) / 2, (v - c) / 2], [v, 0]], [[0, v], [v / 2, v / 2]]] }; }
