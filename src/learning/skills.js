// Remembers what the player can do, and brings each idea back just before it fades.
import { state, save } from '../state.js';

export const SKILLS = {
  read: { name: 'Reading the grid' },
  reply: { name: 'Finding the best reply' },
  dominant: { name: 'Crossing out beaten options' },
  dilemma: { name: 'Spotting a prisoner\u2019s dilemma' },
  talk: { name: 'Why promises alone fail' },
  mirror: { name: 'The mirror problem' },
  kinds: { name: 'Naming the kind of game' },
  chain: { name: 'Crossing out in turns' },
  three: { name: 'Three players' },
  turns: { name: 'Thinking backward' },
  minimax: { name: 'Finding steady boxes' },
  mix: { name: 'Setting the mix' },
  nash: { name: 'Finding every steady box' },
  trust: { name: 'How sure is sure enough?' },
  names: { name: 'Trust, nerve, or dilemma?' },
  both: { name: 'Odds when both have their own numbers' },
  bargain: { name: 'Dividing a prize' },
  repeat: { name: 'When cooperation lasts' },
  ess: { name: 'Strategies that survive' },
  ought: { name: 'Telling facts from values' },
  vote: { name: 'Votes, pairs, and circles' },
  rules: { name: 'Testing a way of deciding' },
  group: { name: 'Adding up, and the worst-off' },
  same: { name: 'Spotting the same choice twice' },
  risks: { name: 'Small risks, many times' },
  pulls: { name: 'Naming the pull on a choice' },
  stakes: { name: 'Weighing a bet you cannot take back' },
};
const MIN = 60e3, DAY = 864e5;
export const GAPS = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];

/** Right first time moves the idea up a level; a slip moves it down one. */
export function record(id, right, now = Date.now()) {
  if (!SKILLS[id]) return;
  const s = state.skills[id] || { level: 0, seen: 0, right: 0, due: 0 };
  s.seen++; if (right) s.right++;
  // Repeating an idea before it is due is good practice, but it does not prove it will last.
  if (!right) s.level = Math.max(0, s.level - 1);
  else if (now >= s.due) s.level = Math.min(GAPS.length - 1, s.level + 1);
  s.due = now + GAPS[s.level];
  state.skills[id] = s; save();
}
/** The idea that most needs practice: overdue first, then weakest. */
export function nextSkill(allowed, now = Date.now()) {
  const known = allowed.filter(id => state.skills[id]);
  if (!known.length) return allowed[0];
  const late = id => now - state.skills[id].due;
  const due = known.filter(id => late(id) >= 0).sort((a, b) => late(b) - late(a));
  return due[0] || [...known].sort((a, b) => state.skills[a].level - state.skills[b].level || late(b) - late(a))[0];
}
export const dueCount = (now = Date.now()) => Object.values(state.skills).filter(s => now >= s.due).length;
