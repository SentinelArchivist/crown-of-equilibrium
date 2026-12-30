// Windows, talk boxes and menus.
import { person } from './art.js';
import { sfx } from './audio.js';
import { state } from '../state.js';

export const $ = id => document.getElementById(id);
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Safe text with **bold** and *slanted* words. */
export const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
export const button = (text, fn, cls = 'btn') => { const b = el('button', cls, rich(text)); b.type = 'button'; b.addEventListener('click', () => { sfx('tap'); fn(b); }); return b; };

/** A number with a minus and a plus button, and a slider between them if asked. The words are always plain text. */
export function counter(label, { min = 0, max = 10, value = min, step: by = 1, slider = false, on }) {
  const d = el('div', 'counter' + (slider ? ' wide' : '')), name = el('span', 'name'), n = el('b'), less = button('\u2212', () => step(-1), 'step'), plus = button('+', () => step(1), 'step'), bar = slider ? el('input') : null; let now = value;
  const paint = () => { n.textContent = String(now).replace('-', '\u2212'); less.disabled = now <= min; plus.disabled = now >= max; if (bar) bar.value = now; }, step = k => { d.set(Math.min(max, Math.max(min, now + k * by))); };
  d.set = (k, quiet) => { now = k; paint(); if (!quiet) on?.(now); };
  name.textContent = label; less.setAttribute('aria-label', `Less: ${label}`); plus.setAttribute('aria-label', `More: ${label}`); n.setAttribute('aria-live', 'polite');
  if (bar) { bar.type = 'range'; bar.min = min; bar.max = max; bar.step = by; bar.setAttribute('aria-label', label); bar.oninput = () => d.set(Number(bar.value)); }
  d.append(name, less, ...(bar ? [bar] : []), n, plus); paint(); return d;
}

export const WHO = {
  ilse: 'Ilse the Reckoner', bram: 'Bram', odette: 'Odette', rowan: 'Rowan', colm: 'Colm', warden: 'The Warden', foreman: 'Foreman Gudge',
  carter: 'Old Tansy', child: 'Pip', queen: 'The Queen of Aster', king: 'The King of Vane', twin: 'The Mirror Twin', judge: 'The Magistrate', hero: 'You',
  quill: 'Quill the Archivist', dorrin: 'Dorrin', crownA: 'The Red Crown', crownB: 'The Blue Crown', crownC: 'The Green Crown', nock: 'Old Nock', wren: 'Wren', ash: 'Ash', sorrel: 'Sorrel',
  ottoline: 'Marshal Ottoline', harl: 'Harl', ivo: 'Ivo', lyra: 'Lyra', tam: 'Tam', dax: 'Dax', roe: 'Roe', moss: 'Moss, keeper of stones', marin: 'Harbormaster Marin', pell: 'Pell', quoll: 'Quoll', inka: 'Inka the Notary', corin: 'Corin', maro: 'Maro the Watcher', edda: 'Edda the Hermit', gwen: 'Gwen', brock: 'Brock',
  sable: 'Sable', fenn: 'Fenn', hale: 'General Hale', vey: 'General Vey',
  aldith: 'Aldith, Clerk of the Council', posy: 'Posy', jory: 'Jory', olwen: 'Olwen', tobias: 'Tobias the Teller', kell: 'Kell', dunstan: 'Dunstan', wilma: 'Wilma', ansel: 'Ansel the Almoner',
  iris: 'Iris, keeper of mirrors', mott: 'Mott', pia: 'Pia', grete: 'Grete the painter', linus: 'Linus the lens-grinder', odo: 'Odo the peddler', ysolde: 'Ysolde, once a judge',
};
const layer = $('layer');
function show(node, mid) { layer.replaceChildren(node); layer.classList.toggle('mid', !!mid); if (mid) $('toast').classList.remove('on'); }
/** Draws the speaker's portrait again after the phone has had the game in the background. */
let portrait = null;
export function repaintPortrait() { if (portrait?.c.isConnected) drawFace(portrait.c, portrait.who); }
function drawFace(c, who) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16); g.drawImage(person(who), 0, 1, 16, 15, 0, 1, 16, 15); }
export function closeLayer() { layer.replaceChildren(); layer.classList.remove('mid'); }

function speechBox(who, text, extra) {
  const box = el('section', 'win talk'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', WHO[who] || 'Message');
  if (WHO[who]) {
    const c = el('canvas'); c.width = c.height = 16; drawFace(c, who); portrait = { c, who };
    const right = el('div'); right.append(el('p', 'who', esc(WHO[who])), el('p', 'text', rich(text))); box.append(c, right);
  } else box.append(el('p', 'text full', rich(text)));
  // Words appear one after another, like an old adventure game.
  let n = 0; const p = box.querySelector('.text'), walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), list = [];
  while (walk.nextNode()) list.push(walk.currentNode);
  for (const t of list) { const f = document.createDocumentFragment(); for (const w of t.data.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const s = el('span', 'word', esc(w)); s.style.animationDelay = n++ * 38 + 'ms'; f.append(s); } t.replaceWith(f); }
  const until = performance.now() + n * 38;
  if (extra) { const d = el('div', 'full'); d.append(extra); box.append(d); }
  return { box, finish: () => { const done = box.classList.contains('done') || performance.now() > until; box.classList.add('done'); return done; } };
}
/** One or more lines of speech. Resolves when the player moves on. */
export async function say(who, lines, extra) {
  const all = [].concat(lines);
  for (const [i, line] of all.entries()) await new Promise(ok => {
    const { box, finish } = speechBox(who, line, i === all.length - 1 ? extra : null);
    const next = button('Next', () => finish() && ok(), 'btn go full'); box.append(next); show(box); next.focus({ preventScroll: true });
    box.addEventListener('click', e => { if (!e.target.closest('button')) finish(); });
  });
  closeLayer();
}
/** A question in a talk box. Resolves to the number of the chosen answer. */
export function ask(who, text, options, extra) {
  return new Promise(ok => {
    const { box } = speechBox(who, text, extra), o = el('div', 'opts full');
    options.forEach((t, i) => o.append(button(t, () => { closeLayer(); ok(i); }))); box.append(o); show(box); o.firstChild.focus({ preventScroll: true });
  });
}
let noteHook = null;
/** While playtesting, every window carries its own Note button. */
export const setNoteHook = f => { noteHook = f; };
/** A larger window. `fill(body, close)` adds the contents. */
export function panel(title, fill, buttons = ['Continue']) {
  return new Promise(ok => {
    const p = el('section', 'win panel'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', title);
    const close = v => { closeLayer(); ok(v); }, body = el('div');
    const top = el('div', 'paneltop'); top.append(el('h2', '', esc(title))); if (noteHook?.on()) top.append(button('Note', () => noteHook.open(), 'small'));
    p.append(top, body); fill(body, close, p);
    if (buttons.length) { const r = el('div', 'row'); buttons.forEach((t, i) => r.append(button(t, () => close(i), i ? 'btn' : 'btn go'))); p.append(r); }
    show(p, true); (p.querySelector('.go') || p.querySelector('button'))?.focus({ preventScroll: true }); p.scrollTop = 0;
  });
}
let toastTimer;
export function toast(text) { const t = $('toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200); }

/** Arrow keys jump between buttons, so the whole game can be played from a keyboard. */
export function initKeys(mode) {
  addEventListener('keydown', e => {
    if (e.repeat && ['Enter', ' '].includes(e.key) && mode() !== 'world') { e.preventDefault(); return; } // a held key must not skip lines
    if (mode() === 'world' || e.target.matches?.('textarea, input[type=range]')) return;
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!d) return;
    const root = !$('noteLayer').hidden ? $('noteLayer') : layer.firstChild ? layer : $('battle'), all = [...root.querySelectorAll('button:not(:disabled), input, textarea')].filter(b => b.offsetParent); if (!all.length) return;
    e.preventDefault(); const cur = all.includes(document.activeElement) ? document.activeElement : null; if (!cur) { all[0].focus(); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, score = 1e9;
    for (const b of all) { if (b === cur) continue; const r = b.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay, along = dx * d[0] + dy * d[1], off = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (along > 4 && along + off * 2 < score) { score = along + off * 2; best = b; } }
    best?.focus();
  });
}
export function applySettings() { const s = state.settings; document.documentElement.style.setProperty('--k', s.text); document.body.classList.toggle('calm', !!s.calm); }
