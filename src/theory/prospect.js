// How people really choose: the study pairs, prospect theory's two curves, circles, and small risks taken many times.

/**
 * Pairs from the studies by Daniel Kahneman and Amos Tversky. a and b are [amount, chance in 1,000].
 * most: which one most people chose (0 or 1), and what share of how many people.
 */
export const PAIRS = {
  sure: { a: [4000, 800], b: [3000, 1000], most: 1, share: 80, of: 95 },
  sure2: { a: [4000, 200], b: [3000, 250], most: 0, share: 65, of: 95 },
  tiny: { a: [6000, 450], b: [3000, 900], most: 1, share: 86, of: 66 },
  tiny2: { a: [6000, 1], b: [3000, 2], most: 0, share: 73, of: 66 },
  gain: { a: [1000, 500], b: [500, 1000], most: 1, share: 84, of: 70, start: 1000 },
  loss: { a: [-1000, 500], b: [-500, 1000], most: 0, share: 69, of: 68, start: 2000 },
};
/** Three lotteries on 100 tickets, from a study by Graham Loomes and colleagues: [prize, winning tickets]. */
export const LOTTERIES = { a: [54, 30], b: [24, 60], c: [4, 100] };

/** The average result of an option. */
export const average = ([x, p]) => x * p / 1000;
/** bend 0 leaves chances as they are. More bend blows up tiny chances and shrinks middling and large ones. A sure thing stays sure. */
export const weigh = (p, bend) => { if (p <= 0 || p >= 1) return Math.min(1, Math.max(0, p)); const g = 1 - bend * .05, a = p ** g; return a / (a + (1 - p) ** g) ** (1 / g); };
/** fade 0 counts every coin alike. More fade means that each extra coin, won or lost, matters less. Losses weigh `pain` times as much as gains. */
export const feel = (x, fade, pain = 2) => { const v = Math.abs(x) ** (1 - fade * .05); return x < 0 ? -pain * v : v; };
export const worth = ([x, p], bend, fade) => weigh(p / 1000, bend) * feel(x, fade);
/** Which option a given shape would choose: 0, 1, or null when the two are level. */
export function chooses({ a, b }, bend, fade) { const u = worth(a, bend, fade), v = worth(b, bend, fade); return Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(u)) ? null : u > v ? 0 : 1; }
/** Whether a shape chooses like most people in every pair. */
export const likeMost = (bend, fade) => Object.values(PAIRS).every(p => chooses(p, bend, fade) === p.most);

/** picks: { ab, bc, ca }, each 0 for the first letter or 1 for the second. True if they go around in a circle. */
export const circular = ({ ab, bc, ca }) => (ab === 0 && bc === 0 && ca === 0) || (ab === 1 && bc === 1 && ca === 1);
/** The chance that something with chance p happens at least once in n tries. */
export const once = (p, n) => 1 - (1 - p) ** n;
