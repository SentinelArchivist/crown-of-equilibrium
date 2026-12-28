// The model behind the assumptions board. Every number is invented, to show what follows from what. It measures nothing.
import { pureEquilibria } from './solver.js';

/** Six switches, in the order the player meets them. */
export const SWITCHES = ['control', 'unsure', 'misuse', 'shared', 'seen', 'cost'];
const HOLD = 6, FINE = 5;

/**
 * on: { control, unsure, misuse, shared, seen, cost }, each true or false.
 * Losing control counts as a danger only if it can happen AND nobody can tell safe AI from unsafe. Misuse counts by itself.
 * Two racers are in more danger than one, because neither has time to be careful.
 */
export function board(on) {
  const lost = on.control && on.unsure, danger = lost || on.misuse, works = on.seen && on.cost;
  const both = (lost ? 4 : 0) + (on.misuse ? 2 : 0), alone = (lost ? 2 : 0) + (on.misuse ? 1 : 0), spared = danger && !on.shared;
  // If disaster would spare the winner, the race is a contest, and Aster, who is ahead, expects to win it.
  const race = spared ? [8, 2] : [7 - both, 7 - both], tempt = spared ? 10 : 10 - alone, fooled = danger ? 0 : 1;
  // A deal that works: a cheat is seen in time, so the other side stops holding back, and the cheat pays a real cost.
  const cheat = works ? tempt - FINE : tempt, left = works ? race : [fooled, fooled];
  const cells = [[[race[0], race[1]], [cheat, left[1]]], [[left[0], cheat], [HOLD, HOLD]]];
  const grid = { rows: ['Race', 'Hold back'], cols: ['Race', 'Hold back'], who: ['Aster', 'Vane'], unit: 'Invented numbers.', cells };
  const wanted = race.every(x => HOLD > x), steady = pureEquilibria(grid);
  return { grid, steady, danger, works, spared, verdict: !danger ? 'calm' : spared ? 'lead' : !wanted ? 'calm' : works ? 'deal' : 'race' };
}
