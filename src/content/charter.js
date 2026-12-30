// The player's Charter: five parts, in their own words. The short road writes it once. The full journey gathers eight lines first.
import { panel, el, rich, button, toast } from '../engine/ui.js';
import { state, save, short, has } from '../state.js';
import { sender } from '../share.js';
import { PLANS, ORDER, BACK, STEPS } from './plans.js';

export const PARTS = [
  { id: 'values', name: 'What I value', ask: 'What about the future with AI matters most to you? Who, or what, must not be lost?' },
  { id: 'reading', name: 'How I see it', ask: 'What is really going on in the race to build AI? What makes it so hard to stop?' },
  { id: 'support', name: 'What I would support', ask: 'What should be done, who should do it, and what would make it hold?' },
  { id: 'objection', name: 'The strongest objection', ask: 'What is the best argument against you? Put it so that somebody who believes it would say, \u201cYes, that is what I mean.\u201d' },
  { id: 'change', name: 'What would change my mind', ask: 'What could you learn that would make you think again?' },
];
/** The questions that the regions ask along the way, and the part of the Charter that each one feeds. */
export const LINES = [['charter1', 'What you wanted to know', 'reading'], ['charter2', 'What you would change about the game', 'reading'], ['charter3', 'What a deal would have to check', 'support'], ['charter4', 'What could make rivals sure enough', 'support'], ['charter5', 'What would make a deal last', 'support'], ['charter6', 'What you hold to be right or wrong', 'values'], ['charter7', 'Who should decide', 'values'], ['charter8', 'What pulls on your own judgment', 'change']];
const said = k => state.answers[k]?.text?.trim() || '';
export const charter = () => state.answers.charter || {};
export const hasCharter = () => PARTS.some(p => charter()[p.id]?.trim());
export const anyLine = () => LINES.some(([k]) => said(k)) || hasCharter() || has('cross');
/** Earlier answers that may help with one part: [[title, text], ...]. */
export function notesFor(id) {
  const out = LINES.filter(([k, , part]) => part === id && said(k)).map(([k, t]) => [t, said(k)]), cross = state.answers.cross; if (id === 'objection' && cross?.text?.trim()) out.push(['What you wrote at the Crossroads', cross.text.trim()]);
  if (id === 'support') { const plans = ORDER.filter(k => state.answers.plans?.[k]?.back).map(k => `${PLANS[k].title}. ${BACK.find(([v]) => v === state.answers.plans[k].back)[1]}.`); if (plans.length) out.push(['What you said at the five gates', plans.join('\n')]); if (chosen().length) out.push(['The steps that you support', chosen().join('\n')]); }
  return out;
}
/** The steps for now that the player chose to support. They are printed under the Charter. */
const chosen = () => STEPS.filter(s => state.answers.steps?.[s.id]).map(s => s.name);
/** Everything the player types is shown as plain text, never as page code. */
const words = (tag, cls, text) => { const e = el(tag, cls); e.textContent = text; return e; };
export async function writeCharter(title = 'Your Charter') {
  const mine = { ...charter() };
  await panel(title, b => {
    b.append(el('p', '', rich('One page, in your own words. Nothing here is marked, and no answer is the right one. You can come back and change it at any time, in **Menu, Charter**.')));
    for (const p of PARTS) {
      const t = el('textarea'); t.value = mine[p.id] || ''; t.dataset.part = p.id; t.setAttribute('aria-label', p.name); t.placeholder = 'A sentence or two is plenty.'; t.oninput = () => { mine[p.id] = t.value; };
      b.append(words('h3', '', p.name), words('p', '', p.ask)); const old = notesFor(p.id); if (old.length) { const d = el('details'); d.append(words('summary', '', 'What you wrote earlier')); for (const [name, text] of old) d.append(words('p', 'note', name), words('p', 'model own', text)); b.append(d); } b.append(t);
    }
  }, ['Keep it']);
  state.answers.charter = mine; save();
}
export function charterText() { return ['My Charter on AI', '', ...PARTS.flatMap(p => [p.name.toUpperCase(), charter()[p.id]?.trim() || '(not written yet)', '']), ...(chosen().length ? ['STEPS I WOULD SUPPORT NOW', ...chosen().map(x => `- ${x}`), ''] : []), 'Written with The Crown of Equilibrium, a game about game theory and AI. These are the player\u2019s own views.'].join('\n'); }
/** Prints only the Charter. Some phones do not print from an installed app, so sending and copying are always offered too. */
function printCharter() {
  const page = el('div', 'printed'); page.append(words('h1', '', 'My Charter on AI')); for (const p of PARTS) page.append(words('h2', '', p.name), words('p', '', charter()[p.id]?.trim() || '(not written yet)')); if (chosen().length) page.append(words('h2', '', 'Steps I would support now'), words('p', '', chosen().join('\n'))); page.append(words('p', 'small-print', 'Written with The Crown of Equilibrium. These are the player\u2019s own views.'));
  document.querySelector('.printed')?.remove(); document.body.append(page); try { window.print(); } catch { toast('Printing did not work here. Send or copy it instead.'); }
}
/** Shows the finished page with the ways to take it along. Used by the menu and at the end of each road. */
export function charterView(b, edit) {
  if (!hasCharter()) b.append(el('p', '', rich('Your **Charter** is one page: what you value, how you see the race to build AI, what you would support, the best argument against you, and what would change your mind.')));
  else { for (const p of PARTS) b.append(words('h3', '', p.name), words('p', 'model own', charter()[p.id]?.trim() || 'Not written yet.')); if (chosen().length) b.append(words('h3', '', 'Steps I would support now'), words('p', 'model own', chosen().join('\n'))); }
  b.append(button(hasCharter() ? 'Change it' : 'Write it now', edit, hasCharter() ? 'btn' : 'btn go'));
  if (hasCharter()) b.append(el('h3', '', 'Take it with you'), sender('my-charter.txt', charterText, { send: 'Send as text', copy: 'Copy as text', done: 'Sent', box: 'Your Charter in words' }), button('Print', printCharter), el('p', 'note', 'If Print does nothing on your phone, send or copy the Charter, and print it from there.'));
  const lines = LINES.filter(([k]) => said(k)); if (lines.length) { b.append(el('h3', '', 'Lines from your journey')); for (const [k, name] of lines) b.append(words('p', 'note', name), words('p', 'model own', said(k))); }
  if (!short() && lines.length < LINES.length) b.append(el('p', 'note', `Each region adds one line. You have ${lines.length} of ${LINES.length}.`));
}
export async function finishCharter(title) { await writeCharter(title); if (hasCharter()) for (let again = true; again;) { again = false; await panel('Your Charter', (b, close) => charterView(b, () => { again = true; close(); }), ['Done']); if (again) await writeCharter(title); } }
