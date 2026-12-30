// Joins the regions: who stands where, what to do next, and which Star-Forge scene plays.
import { say } from '../engine/ui.js';
import { state, has, short } from '../state.js';
import { enter } from '../engine/world.js';
import * as R1 from './region1.js';
import * as R2 from './region2.js';
import * as R3 from './region3.js';
import * as R4 from './region4.js';
import * as R5 from './region5.js';
import * as R6 from './region6.js';
import * as R7 from './region7.js';
import * as R8 from './region8.js';
import * as R9 from './region9.js';
import * as X from './crossroads.js';
import { forgetGone } from './common.js';

const ALL = [R1, R2, R3, R4, R5, R6, R7, R8, R9], DONE = ['done', 'done2', 'done3', 'done4', 'done5', 'done6', 'done7', 'done8', 'done9'], BOSS = [null, 'colossus', 'champion', 'king', 'kraken', 'heron', 'speaker', 'self', null];
/** The region being played now, counted from 0. Eight is the Star-Forge itself, and nine means that everything is finished. */
const stage = () => { const i = DONE.findIndex(d => !has(d)); return i < 0 ? ALL.length : i; };
export const goal = () => (state.map === 'crossroads' || (short() && has('done')) ? X.goal(state.map) : ALL[Math.min(stage(), ALL.length - 1)].goal(state.map));
// Where each Star-Forge stair leads back to: [steps across, row, facing].
const LEAVE = { keep: [3, 2, 'down'], cavern: [4, 2, 'down'], arena: [4, 2, 'down'], forest: [6, 19, 'up'], port: [6, 17, 'up'], marsh: [1, 3, 'down'], city: [4, 2, 'down'], tower: [3, 2, 'down'] };
const WAY = ['', 'Take the east road from the river to the Hall of Kinds, and come back by the lower stairs.', 'Take the west road from the river to the Duel Arena, and come back by the high stairs.', 'Take the south road from Evenmere to the Stag Forest, and come back by the glade.', 'Go east through the forest to the Port of Bargains, and come back from the great deck.', 'Go west through the forest to the Living Marsh, and come back by the causeway.', 'Go east through the Port of Bargains to the Council City, and come back from the council chamber.', 'Go east through the Council City to the Mirror Tower, and come back from behind the great mirror.'];
const ready = () => stage() > 0 && stage() < ALL.length && has(BOSS[stage()]);
async function forge() { if (stage() === 8) return R9.open(); if (ready()) return ALL[stage()].forge(); return say('ilse', stage() >= ALL.length ? 'It is only a light now, is it not? It always was. What people do with it is the rest of the story.' : `Not yet. ${WAY[stage()]}`); }
export function thingsFor(map) {
  const all = [...ALL, X].flatMap(r => r.thingsFor(map)); if (map !== 'overlook') return all;
  // The Star-Forge is shared: leaving takes you back to the stairs you came up.
  const out = all.filter(t => !(t.step && t.y === 11)), from = LEAVE[state.from] ? state.from : 'keep', [dx, y, face] = LEAVE[from];
  for (const x of [7, 8]) out.push({ id: 'd' + x, x, y: 11, solid: false, step: () => enter(from, x + dx, y, face) });
  if (stage() > 0) for (const t of out) if (t.id === 'ilse') { t.act = forge; t.bang = ready() || stage() === 8; }
  return out;
}
export const door = R1.door;
export function onEnter(map) { if (LEAVE[map]) state.from = map; if (!['river', 'cavern', 'arena', 'forest', 'port', 'marsh', 'city', 'tower'].includes(map)) forgetGone(); }
