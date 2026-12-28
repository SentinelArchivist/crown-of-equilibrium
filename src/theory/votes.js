// Choosing together: every answer about votes, points, and shared plans comes from here.
// A voter is { name, order }, where order lists options from best to worst, such as 'abc'.

const place = (v, x) => v.order.indexOf(x);
/** Above zero if most voters put x over y, below zero if most put y over x, and zero for a tie. */
export const majority = (voters, x, y) => voters.reduce((s, v) => s + Math.sign(place(v, y) - place(v, x)), 0);
/** How many voters put x over y. */
export const backers = (voters, x, y) => voters.filter(v => place(v, x) < place(v, y));
/** The option that beats every other one by majority, or null. */
export function champion(voters) { const all = [...voters[0].order].sort(); return all.find(x => all.every(y => x === y || majority(voters, x, y) > 0)) ?? null; }
/** With three options: true if majority voting goes around in a circle. */
export const circle = voters => voters[0].order.length === 3 && champion(voters) === null && [['a', 'b'], ['b', 'c'], ['c', 'a']].every(([x, y]) => majority(voters, x, y) !== 0);
/** Votes held one after another: the first two meet, and the winner meets the next. */
export function agenda(voters, order) { const steps = []; let on = order[0]; for (const y of [...order].slice(1)) { const w = majority(voters, on, y) >= 0 ? on : y; steps.push({ x: on, y, w }); on = w; } return { winner: on, steps }; }
/** Points: with n options, first place earns n - 1 and last place earns 0. The highest total wins. */
export function points(voters) { const n = voters[0].order.length, t = {}; for (const x of [...voters[0].order].sort()) t[x] = voters.reduce((s, v) => s + n - 1 - place(v, x), 0); return t; }
/** The options whose worst place on anybody's list is best. */
export function kindest(voters) { const all = [...voters[0].order].sort(), worst = x => Math.max(...voters.map(v => place(v, x))), low = Math.min(...all.map(worst)); return all.filter(x => worst(x) === low); }
/** Moves one option up (-1) or down (+1) on one voter's list, leaving the others in the same order. */
export function shift(voters, i, x, by) { const o = [...voters[i].order], k = o.indexOf(x), j = k + by; if (j < 0 || j >= o.length) return voters; [o[k], o[j]] = [o[j], o[k]]; return voters.map((v, n) => (n === i ? { ...v, order: o.join('') } : v)); }
/** Well-being added up. plans: [[each person's number], ...]; weights: how much each person counts. */
export const totals = (plans, weights) => plans.map(p => p.reduce((s, x, i) => s + x * (weights?.[i] ?? 1), 0));
export const best = list => { const top = Math.max(...list); return list.map((x, i) => (x === top ? i : -1)).filter(i => i >= 0); };
