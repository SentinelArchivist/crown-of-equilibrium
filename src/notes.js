// Playtest notes. They stay on this device until the player sends them.
import { $, el, rich, button, toast, esc } from './engine/ui.js';
import { state, save } from './state.js';
import { sender } from './share.js';
import { VERSION_NAME } from './version.js';

const DONE = ['done', 'done2', 'done3', 'done4', 'done5', 'done6', 'done7', 'done8', 'done9'];
const squash = s => String(s || '').replace(/\s+/g, ' ').trim();
/** Every note as plain text, with a short summary of how the player got on. */
export function notesText(s = state) {
  const regions = DONE.map((d, i) => (s.flags[d] ? i + 1 : 0)).filter(Boolean), quiz = Object.entries(s.quiz).map(([k, v]) => `${k} ${v.right}/4`).join(', ');
  return [`PLAYTEST NOTES, The Crown of Equilibrium, version ${VERSION_NAME}`, `Regions finished: ${regions.join(', ') || 'none yet'}. Insight: ${s.insight}. Riddles: ${quiz || 'none yet'}.`,
    `Right first time: ${Object.entries(s.skills).map(([k, v]) => `${k} ${v.right}/${v.seen}`).join(', ') || 'nothing yet'}.`, '',
    ...s.notes.map((n, i) => `${i + 1}. ${squash(n.text)}\n   Where: ${n.where}\n   On screen: ${n.screen || 'the map'}\n   Version ${n.version}, ${n.at}`)].join('\n');
}
/** Opens over anything, even a battle, without disturbing it. */
export function openNote(where, pause) {
  const L = $('noteLayer'); if (!L.hidden) return;
  const showing = $('layer').firstChild ? $('layer') : $('battle').hidden ? null : $('battle'), screen = squash(showing?.innerText).slice(0, 700), back = document.activeElement, resume = pause();
  const p = el('section', 'win panel'), t = el('textarea'), r = el('div', 'row'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Playtest note'); t.setAttribute('aria-label', 'Your note'); t.placeholder = 'What did you notice? Confusing, fun, too hard, too wordy\u2026';
  const close = () => { L.hidden = true; L.replaceChildren(); resume(); if (back?.isConnected) back.focus({ preventScroll: true }); };
  r.append(button('Keep note', () => { if (t.value.trim()) { state.notes.push({ id: `${Date.now()}-${state.notes.length}`, text: t.value.trim(), where, screen, version: VERSION_NAME, at: new Date().toISOString().slice(0, 16).replace('T', ' ') }); save(); toast(`Note kept. ${state.notes.length} so far.`); } close(); }, 'btn go'), button('Cancel', close));
  p.append(el('h2', '', 'Playtest note'), t, r, el('p', 'note', `The game adds where you are (${esc(where)}) and what is on the screen. Read or send your notes from Menu, Notes.`)); L.replaceChildren(p); L.hidden = false; t.focus();
}
/** The Notes tab in the menu. */
export function notesTab(b) {
  b.append(el('p', '', state.notes.length ? rich(`You have **${state.notes.length}** note${state.notes.length > 1 ? 's' : ''}. They stay on this device until you send them.`) : 'No notes yet. Tap Note at any time while you play.'));
  if (state.notes.length) b.append(sender('crown-playtest-notes.txt', () => notesText(), { send: 'Send all my notes', copy: 'Copy all my notes', done: 'Notes sent', box: 'All your notes' }));
  for (const n of [...state.notes].reverse()) {
    const d = el('div', 'noteitem'), t = el('textarea'); t.value = n.text; t.setAttribute('aria-label', 'Note'); t.oninput = () => { n.text = t.value; save(); };
    const x = button('Delete this note', () => { if (x.dataset.sure) { state.notes = state.notes.filter(k => k !== n); save(); b.replaceChildren(); notesTab(b); } else { x.dataset.sure = 1; x.textContent = 'Tap again to delete'; } });
    d.append(el('p', 'note', `${esc(n.where)}. ${esc(n.at)}`), t, x); b.append(d);
  }
}
