// Story helpers shared by every region.
import { say, panel, toast, el, rich, button, esc } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { state, save, has } from '../state.js';
import { refresh, world } from '../engine/world.js';
import { gridView } from '../battle/gridview.js';
import { rankView } from '../battle/votes.js';
import { GRIDS, CODEX } from './codex.js';
import { EXERCISES, QUIZ } from './exercises.js';
import { CLAIMS, KINDS, SOURCES } from './ai2040.js';
import { BUILD, random } from './practice.js';
import { nextSkill } from '../learning/skills.js';

let runFight;
export const setFight = f => { runFight = f; };
export const fight = cfg => runFight(cfg);
export const TOOLS = { ledger: ['The Ledger', 'Draws any choice as a payoff grid.'], lens: ['The Lens of Regard', 'Shows the best reply to each thing the other side might do.'], lamp: ['The Lamp of Kinds', 'Shows what kind of game you are in, and lights the caverns.'], chisel: ['The Chisel', 'Crosses out an option that is worse whatever the other side does.'] };
export async function give(tool) { if (state.tools.includes(tool)) return; state.tools.push(tool); save(); sfx('item'); await say('', `You received **${TOOLS[tool][0]}**. ${TOOLS[tool][1]}`); }
export function learn(...ids) { const fresh = ids.filter(i => !state.codex.includes(i)); state.codex.push(...fresh); save(); if (fresh.length) toast(`Notebook: ${fresh.map(i => CODEX[i].title).join(', ')}`); }
export const showGrid = (k, view) => gridView(GRIDS[k], view);
export const pick = (askText, good, bad, extra = {}) => ({ k: 'pick', ask: askText, options: [{ t: good[0], ok: true, say: good[1] }, ...bad.map(([t, s]) => ({ t, say: s }))], why: good[1], ...extra });


/** which: 'before' or 'after' for region 1, then 'before2', 'after2' and so on. */
export async function quiz(which) {
  let right = 0; const mine = [];
  for (const [i, q] of QUIZ[which].entries()) {
    const a = await panel(`Riddle ${i + 1} of ${QUIZ[which].length}`, (b, close) => { b.append(el('p', '', rich(q.ask))); if (q.grid) b.append(gridView(q.grid)); if (q.votes) b.append(rankView(q.votes)); const o = el('div', 'opts'); q.options.forEach((t, k) => o.append(button(t, () => close(k)))); o.append(button('I do not know yet', () => close(-1))); b.append(o); }, []);
    mine.push(a); if (a === q.ok) right++;
  }
  state.quiz[which] = { right, answers: mine }; save(); return right;
}

/** Shows how the player did on the first day and today. */
export async function results(title, region, right, lines) {
  const list = QUIZ['after' + region];
  await panel(title, b => {
    b.append(el('p', '', rich(`First day: **${state.quiz['before' + region]?.right ?? 0} of ${list.length}**. Today: **${right} of ${list.length}**.`)));
    list.forEach((q, i) => { const a = state.quiz['after' + region].answers[i]; if (a === q.ok) return; const d = el('div', 'model'); d.append(el('p', '', rich(`**Riddle ${i + 1}.** ${q.ask}`))); if (q.grid) d.append(gridView(q.grid)); if (q.votes) d.append(rankView(q.votes)); d.append(el('p', '', rich(`The answer is **${q.options[q.ok]}**.`))); b.append(d); });
    lines.forEach(t => b.append(el('p', '', rich(t))));
  });
}
/** Marks a set puzzle as solved. */
export function solved(...ids) { for (const id of ids) state.answers[id] = { ...state.answers[id], done: true }; save(); toast(`Solved, and kept in your Notebook: ${ids.map(i => EXERCISES[i].title).join('; ')}`); }
/** One question kept for the player's Charter. */
export async function charterLine(key, title, intro, question) {
  let text = state.answers[key]?.text || '';
  await panel(title, b => { b.append(el('p', '', rich(intro)), el('p', '', rich(`*${question}*`))); const t = el('textarea'); t.value = text; t.setAttribute('aria-label', 'Your answer'); t.oninput = () => { text = t.value; }; b.append(t); }, ['Keep it']);
  state.answers[key] = { text }; save();
}
export async function explain(id) {
  const x = EXERCISES[id], old = state.answers[id];
  let text = old?.text || '';
  await panel(`In your own words: ${x.title}`, b => { b.append(el('p', '', rich(x.ask))); if (x.grid) b.append(gridView(GRIDS[x.grid])); const t = el('textarea'); t.value = text; t.setAttribute('aria-label', 'Your answer'); t.placeholder = 'Two or three sentences is plenty.'; t.oninput = () => { text = t.value; }; b.append(t, el('p', 'note', 'The game cannot mark free writing. Next you will see a good answer and judge your own against it. Putting it in your own words is what makes it stick.')); }, ['Compare my answer']);
  const met = x.checks.map((_, i) => !!old?.met?.[i]);
  await panel(`Compare: ${x.title}`, b => {
    if (x.grid) b.append(gridView(GRIDS[x.grid])); b.append(el('h3', '', 'You wrote'), el('p', 'model', esc(text.trim() || 'Nothing this time. Try saying it aloud.')), el('h3', '', 'A good answer'), el('p', 'model', rich(x.model)), el('h3', '', 'Be honest: which points did you make?'));
    x.checks.forEach((c, i) => { const l = el('label', 'check'), k = el('input'); k.type = 'checkbox'; k.checked = met[i]; k.onchange = () => { met[i] = k.checked; }; l.append(k, el('span', '', rich(c))); b.append(l); });
  }, ['Done']);
  state.answers[id] = { text, met }; save();
}
export const claimHtml = id => { const c = CLAIMS.find(x => x.id === id); return `<p class="claim"><span class="label ${c.kind}">${KINDS[c.kind]}</span>${rich(c.text)} <span class="note">${SOURCES[c.src || 'plan']}, page ${c.page}</span></p>`; };
/* ---------- wandering practice ---------- */
function unlocked() {
  const s = ['read', 'reply']; if (has('sealRoad')) s.push('dominant'); if (has('sealRiver')) s.push('dilemma', 'talk'); if (has('mirror')) s.push('mirror');
  for (const [f, k] of [['hall', 'kinds'], ['chain', 'chain'], ['crowns', 'three'], ['pot', 'turns'], ['stones', 'minimax'], ['war', 'mix'], ['moss', 'nash'], ['stagh', 'trust'], ['carts', 'names'], ['grove', 'both'], ['bargain', 'bargain'], ['contract', 'repeat'], ['rats', 'ess'], ['edda', 'ought'], ['loop', 'vote'], ['rules', 'rules'], ['chair', 'group'], ['sure', 'same'], ['tiny', 'risks'], ['ring', 'pulls']]) if (has(f)) s.push(k);
  return s;
}
export function practicePhases(skills = unlocked()) {
  const r = random(), first = nextSkill(skills), rest = r.shuffle(skills.filter(s => s !== first));
  // The weakest idea comes first, then different ones mixed in, so the player must recognize which tool fits.
  return [first, ...rest].slice(0, 3).flatMap(s => BUILD[s](r)).slice(0, 4);
}
export async function doubt(t) {
  const r = await fight({ foe: 'doubt', name: 'Doubtling', biome: world.map.biome, intro: 'A doubtling drifts up. \u201cDo you *still* remember?\u201d', outro: 'The doubtling is quite convinced.', phases: practicePhases() });
  if (r.won) { gone.add(t.id); refresh(); }
}


const gone = new Set();
export const forgetGone = () => gone.clear();
/** Wandering monsters. Each one answered stays away until the player leaves the area. */
export const doubtlings = spots => spots.map(([x, y], i) => ({ id: `d${x}-${y}`, look: 'doubt', x, y, roam: 2, act: doubt, touch: doubt, i })).filter(d => !gone.has(d.id));
