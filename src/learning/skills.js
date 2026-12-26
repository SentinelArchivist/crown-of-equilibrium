// Remembers what the player can do, and brings each idea back just before it fades.
import { state, save } from '../state.js';

export const SKILLS = {
  read: { name: 'Reading the grid', ref: '11 (opening)' },
  reply: { name: 'Finding the best reply', ref: '11 (opening)' },
  dominant: { name: 'Crossing out beaten options', ref: '11.1' },
  dilemma: { name: 'Spotting a prisoner\u2019s dilemma', ref: '11.1' },
  talk: { name: 'Why promises alone fail', ref: '11.1' },
  mirror: { name: 'The mirror problem', ref: '11.1' },
  kinds: { name: 'Naming the kind of game', ref: '11.2' },
  chain: { name: 'Crossing out in turns', ref: '11.3' },
  three: { name: 'Three players', ref: 'Box 11.1' },
  turns: { name: 'Thinking backwards', ref: '11.3' },
  minimax: { name: 'Finding steady boxes', ref: '11.4' },
  mix: { name: 'Setting the mix', ref: '11.5' },
  nash: { name: 'Finding every steady box', ref: '12.1' },
  trust: { name: 'How sure is sure enough?', ref: '12.1' },
  names: { name: 'Trust, nerve or dilemma?', ref: '12.1\u201312.2' },
  both: { name: 'Odds when both have their own numbers', ref: '12.5' },
  bargain: { name: 'Dividing a prize', ref: '12.3' },
  repeat: { name: 'When cooperation lasts', ref: '12.4' },
  ess: { name: 'Strategies that survive', ref: '12.5' },
  ought: { name: 'Telling facts from values', ref: '12.6' },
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
