// "The bet": race now, or go carefully and speed up later? Every number is invented by the player. It measures nothing.
// The scale: today's world is 0, and a good future with AI is worth 100, whichever road leads there.

/**
 * sooner: how much more the good future is worth if it comes early (0 to 50).
 * harm:   how far below today a disaster would be (0 to 1000).
 * wait:   the chance, in 100, that the careful road ends in the same disaster, because a deal breaks or somebody else races.
 * risk:   the chance, in 100, that racing ends in disaster.
 */
export const race = ({ sooner, harm, risk }) => ((100 - risk) * (100 + sooner) - risk * harm) / 100;
export const careful = ({ harm, wait }) => ((100 - wait) * 100 - wait * harm) / 100;
/** The chance of disaster, in 100, above which racing is the worse bet. Always at least as large as `wait`. */
export const tipping = ({ sooner, harm, wait }) => (100 * sooner + wait * (100 + harm)) / (100 + sooner + harm);
export const wiser = b => { const d = race(b) - careful(b); return Math.abs(d) < 1e-9 ? 'level' : d > 0 ? 'race' : 'careful'; };
/** The short form: going early gains `gain` over waiting if all goes well, and loses `loss` if it does not. */
export const oneIn = (gain, loss) => gain / (gain + loss);
