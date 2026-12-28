// The Strategist's Table: describe a situation, set what each ending is worth, and see what kind of game it is.
import { $, el, rich, esc, button, panel, toast, applySettings, closeLayer } from '../engine/ui.js';
import { noZoom } from '../engine/input.js';
import { gridView, threeView } from '../battle/gridview.js';
import { load as loadGame, state as game } from '../state.js';
import { sender, isPhoneApple, isInstalled } from '../share.js';
import { VERSION_NAME } from '../version.js';
import { asGrid, endings, steady } from '../theory/analyze.js';
import { EXAMPLES } from './examples.js';
import { headline, findings, whatIf, WHATIFS, summary, startDeal, says } from './words.js';

const KEY = 'crown-table', copy = x => JSON.parse(JSON.stringify(x));
/** Accepts only a complete table, so that a damaged one cannot break the page. */
function good(t) {
  if (!t || !Array.isArray(t.who) || ![2, 3].includes(t.who.length) || !Array.isArray(t.opts) || t.opts.length !== t.who.length) return null;
  if (!t.opts.every(o => Array.isArray(o) && o.length >= 2 && o.length <= (t.who.length === 3 ? 2 : 3) && o.every(x => typeof x === 'string')) || !t.who.every(x => typeof x === 'string')) return null;
  const pay = {}; for (const k of endings(t)) { const v = t.pay?.[k]; pay[k] = t.who.map((_, i) => Math.min(10, Math.max(0, Math.round(Number(v?.[i] ?? 5)) || 0))); }
  return { name: String(t.name || ''), about: String(t.about || ''), who: t.who.map(String), opts: t.opts.map(o => o.map(String)), pay, same: !!t.same && t.who.length === 2 && t.opts[0].length === t.opts[1].length };
}
/** Everything lives on this device, apart from the game's own save. */
let saved = { now: null, mine: [], text: null };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) saved = { now: good(x.now), mine: (x.mine || []).map(good).filter(Boolean), text: x.text || null }; } catch { /* nothing kept yet */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { toast('This browser is not letting the table save.'); } };
let t = saved.now || good(EXAMPLES[0]), at = endings(t)[0], ask = 'promise', set = { deal: startDeal(t), size: 4, first: 0, chance: 50 };

/** Small clones of the first player's numbers onto the second, for games where both sides feel alike. */
const flip = k => k[1] + k[0];
function put(k, i, v) { t.pay[k][i] = v; if (t.same) t.pay[flip(k)][1 - i] = v; }
function use(next) { t = good(next); at = endings(t)[0]; set = { ...set, deal: startDeal(t), first: 0 }; paint(); }

/* ---------- the page ---------- */
const page = $('table'), parts = {};
function build() {
  page.replaceChildren();
  const add = (id, tag, cls) => { parts[id] = el(tag, cls); page.append(parts[id]); return parts[id]; };
  page.append(el('h1', '', 'The Strategist\u2019s Table'));
  const top = el('div', 'bar'); top.append(button('New', () => edit(true)), button('Examples', examples), button('My tables', mine), button('More', more)); page.append(top);
  add('what', 'p', 'what'); add('about', 'p', 'note'); add('answer', 'p', 'answer').setAttribute('role', 'status'); add('grid', 'div'); add('edit', 'div', 'edit'); add('text', 'p', 'why');
  const bar = el('div', 'bar wide'); parts.same = button('', () => { t.same = !t.same; if (t.same) for (const k of endings(t)) t.pay[k][1] = t.pay[flip(k)][0]; paint(); }); bar.append(button('Change names and choices', () => edit(false)), parts.same, button('Keep this table', store)); page.append(bar);
  page.append(el('h2', '', 'What follows from these numbers')); add('found', 'div');
  page.append(el('h2', '', 'What if\u2026?'), el('p', 'note', 'Try a change, and see whether a better ending could last.')); add('ifs', 'div', 'bar'); add('deal', 'div'); add('dial', 'div'); add('after', 'div', 'after');
  page.append(el('h2', '', 'What this table cannot tell you'), el('p', '', rich('It shows what *follows* from your numbers. It cannot show that the numbers are right, that you listed every choice, or that nobody was left out. It cannot tell you what anybody *ought* to do. Those parts are yours.')));
}
function paint() { saved.now = t; keep(); parts.what.textContent = t.name || 'A situation'; parts.about.textContent = t.about; parts.about.hidden = !t.about; numbers(); sliders(); wonder(); }
/** Redraws everything that depends on the numbers, but leaves the sliders alone while one is moving. */
function numbers() {
  const h = headline(t), s = steady(t), two = t.who.length === 2; parts.answer.textContent = h.head; parts.answer.dataset.kind = h.kind; parts.text.innerHTML = rich(h.text);
  const tap = k => { at = k; numbers(); sliders(); parts.edit.scrollIntoView({ block: 'nearest' }); };
  parts.grid.replaceChildren(two ? gridView({ ...asGrid(t), unit: 'Tap a box to change it.' }, { pick: 'cell', on: (r, c) => tap(`${r}${c}`), mark: [+at[0], +at[1]], look: (r, c) => s.includes(`${r}${c}`), tags: new Map(s.map(k => [`${k[0]},${k[1]}`, 'can last'])) }) : threeView(t, { mark: at, on: tap, last: s, full: true }));
  parts.found.replaceChildren(...findings(t).map(([title, text, why]) => { const d = el('div', 'finding'); d.innerHTML = `<h3>${esc(title)}</h3><p>${rich(text)}</p><details><summary>What does this mean?</summary><p class="note">${rich(why)}</p></details>`; return d; }));
  parts.same.hidden = !(two && t.opts[0].length === t.opts[1].length); parts.same.textContent = `Both sides feel alike: ${t.same ? 'on' : 'off'}`; parts.same.setAttribute('aria-pressed', t.same);
}
function sliders() {
  parts.edit.replaceChildren(el('p', '', rich(`How good is it when **${says(t, at)}**?`)));
  const twins = t.same && at[0] === at[1], who = twins ? [`${t.who[0]} and ${t.who[1]}`] : t.who;
  who.forEach((w, i) => { const d = el('div', 'dial'), l = el('label', '', `<span>For ${esc(w)}</span><b>${t.pay[at][i]}</b>`), x = el('input'); x.type = 'range'; x.min = 0; x.max = 10; x.step = 1; x.value = t.pay[at][i]; x.setAttribute('aria-label', `How good for ${w}`); x.oninput = () => { put(at, i, +x.value); if (twins) put(at, 1, +x.value); l.lastChild.textContent = x.value; numbers(); wonder(); }; x.onchange = () => { saved.now = t; keep(); }; d.append(l, x); parts.edit.append(d); });
  parts.edit.append(el('div', 'ends', '<span>0 = the worst</span><span>10 = the best</span>'));
}
/** The "what if" part. The deal is the ending that the players would promise one another. */
function wonder() {
  const three = t.who.length === 3; if (three && !['promise', 'penalty'].includes(ask)) ask = 'promise'; if (!t.pay[set.deal]) set.deal = startDeal(t);
  parts.ifs.replaceChildren(...Object.entries(WHATIFS).filter(([k]) => !three || ['promise', 'penalty'].includes(k)).map(([k, name]) => { const b = button(name, () => { ask = k; wonder(); }); b.setAttribute('aria-pressed', k === ask); return b; }));
  const f = el('label', 'field', 'The deal is that:'), s = el('select'); for (const k of endings(t)) { const o = el('option', '', esc(says(t, k))); o.value = k; o.selected = k === set.deal; s.append(o); } s.onchange = () => { set.deal = s.value; result(); }; f.append(s); parts.deal.replaceChildren(f); parts.deal.hidden = ask === 'turns';
  parts.dial.replaceChildren();
  const dial = (label, key, min, max, step, show) => { const d = el('div', 'dial'), l = el('label', '', `<span>${label}</span><b>${show(set[key])}</b>`), x = el('input'); x.type = 'range'; x.min = min; x.max = max; x.step = step; x.value = set[key]; x.setAttribute('aria-label', label); x.oninput = () => { set[key] = +x.value; l.lastChild.textContent = show(set[key]); result(); }; d.append(l, x); parts.dial.append(d); };
  if (ask === 'penalty') dial('How much does a cheat lose?', 'size', 0, 10, 1, x => x); if (ask === 'again') dial('How likely is another round?', 'chance', 0, 99, 1, x => `${x} in 100`);
  if (ask === 'turns') { const b = el('div', 'bar'); t.who.forEach((w, i) => { const x = button(`${w} goes first`, () => { set.first = i; wonder(); }); x.setAttribute('aria-pressed', set.first === i); b.append(x); }); parts.dial.append(b); }
  result();
}
function result() {
  const r = whatIf(t, ask, set), box = parts.after; box.className = `after ${r.holds === null ? '' : r.holds ? 'yes' : 'no'}`; box.replaceChildren(el('p', '', rich(r.text)));
  if (!r.game) return; const s = steady(r.game); box.append(el('p', 'note', 'The numbers would become:'), t.who.length === 2 ? gridView(asGrid(r.game), { look: (a, b) => s.includes(`${a}${b}`), tags: new Map(s.map(k => [`${k[0]},${k[1]}`, 'can last'])) }) : threeView(r.game, { last: s, full: true }));
}

/* ---------- windows ---------- */
const field = (label, value, max = 24) => { const f = el('label', 'field', esc(label)), i = el('input'); i.type = 'text'; i.maxLength = max; i.value = value; f.append(i); return [f, i]; };
/** Names, players, and choices. Numbers that still fit are kept. */
async function edit(fresh) {
  const d = fresh ? { name: '', about: '', who: ['You', 'Them'], opts: [['Yes', 'No'], ['Yes', 'No']], pay: {} } : copy(t); let read = () => {};
  const ok = await panel(fresh ? 'A new situation' : 'Names and choices', b => {
    const draw = () => {
      b.replaceChildren(); const [f, name] = field('What is it about?', d.name, 60); b.append(f); const got = [];
      const count = el('div', 'bar'); for (const n of [2, 3]) { const x = button(`${n} players`, () => { read(); while (d.who.length < n) { d.who.push('Third'); d.opts.push([...d.opts[0].slice(0, 2)]); } d.who.length = d.opts.length = n; if (n === 3) d.opts = d.opts.map(o => o.slice(0, 2)); draw(); }); x.setAttribute('aria-pressed', d.who.length === n); count.append(x); } b.append(count);
      d.who.forEach((w, i) => {
        b.append(el('h3', '', `Player ${i + 1}`)); const [a, who] = field('Name', w, 16), row = { who, opts: [] }; b.append(a); d.opts[i].forEach((o, k) => { const [c, x] = field(`Choice ${k + 1}`, o, 20); row.opts.push(x); b.append(c); }); got.push(row);
        if (d.who.length === 2) b.append(d.opts[i].length < 3 ? button('Add a third choice', () => { read(); d.opts[i].push('Something else'); draw(); }) : button('Remove the third choice', () => { read(); d.opts[i].pop(); draw(); }));
      });
      read = () => { d.name = name.value.trim(); got.forEach((g, i) => { d.who[i] = g.who.value.trim() || `Player ${i + 1}`; d.opts[i] = g.opts.map((x, k) => x.value.trim() || `Choice ${k + 1}`); }); };
    }; draw();
  }, ['Use this', 'Cancel']);
  if (ok !== 0) return; read(); if (!fresh && JSON.stringify(d.opts.map(o => o.length)) !== JSON.stringify(t.opts.map(o => o.length))) d.pay = Object.fromEntries(endings(d).map(k => [k, d.who.map((_, i) => t.pay[k]?.[i] ?? 5)])); use(d); scrollTo(0, 0);
}
const choose = (title, note, items, last) => panel(title, (b, close) => { if (note) b.append(el('p', 'note', note)); const o = el('div', 'opts'); for (const [name, about, act] of items) { const x = button(esc(name), () => { close(); act(); }); if (about) x.append(el('span', 'about', esc(about))); o.append(x); } b.append(o); last?.(b, close); }, ['Close']);
const examples = () => choose('Examples', 'The numbers are invented. Change them to what you believe.', EXAMPLES.map(e => [e.name, e.about, () => { use(e); scrollTo(0, 0); }]));
function store() { const name = t.name || 'A situation', i = saved.mine.findIndex(x => x.name === name); if (i >= 0) saved.mine[i] = copy(t); else saved.mine.unshift({ ...copy(t), name }); keep(); toast(i >= 0 ? 'Updated in My tables' : 'Kept in My tables'); }
function mine() {
  return choose('My tables', saved.mine.length ? 'These are kept on this device only.' : 'Nothing here yet. Tap \u201cKeep this table\u201d to store one.', saved.mine.map(m => [m.name, headline(m).head, () => { use(copy(m)); scrollTo(0, 0); }]), (b, close) => {
    if (saved.mine.length) { b.append(el('h3', '', 'Remove one')); const s = el('select'); s.setAttribute('aria-label', 'Table to remove'); saved.mine.forEach((m, i) => { const o = el('option', '', esc(m.name)); o.value = i; s.append(o); }); const x = button('Remove it', () => { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Tap again to remove it'; return; } saved.mine.splice(+s.value, 1); keep(); close(); mine(); }); b.append(s, el('p', '', ''), x); }
  });
}
function more() {
  return panel('More', b => {
    b.append(el('h3', '', 'Send this table to somebody'), sender('strategists-table.txt', () => summary(t.name, t), { send: 'Send as text', copy: 'Copy as text', done: 'Sent', box: 'This table in words' }), el('h3', '', 'Text size'));
    const r = el('div', 'row'); for (const [name, k] of [['Normal', 1], ['Large', 1.18], ['Largest', 1.36]]) { const x = button(name, () => { game.settings.text = saved.text = k; keep(); applySettings(); [...r.children].forEach(c => c.setAttribute('aria-pressed', c === x)); }); x.setAttribute('aria-pressed', game.settings.text === k); r.append(x); }
    b.append(r, el('h3', '', 'About'), el('p', '', rich('A companion to **The Crown of Equilibrium**. Vibe-coded by Jeremy Kidd using Claude Code. It is exclusively for educational purposes and is not for commercialization. It uses only ideas that the game teaches.')), el('p', '', 'It works offline, has no accounts, and sends nothing anywhere by itself.'), el('p', 'note', `Version ${esc(VERSION_NAME)}`));
    if (isPhoneApple() && !isInstalled()) b.append(el('p', 'model', rich('**To install this on your iPhone:** in Safari, tap the Share button, and then **Add to Home Screen**. It gets its own icon.')));
    const l = el('p', 'links', '<a href="./">Open the game</a>'); b.append(l);
  }, ['Back to the table']);
}

/* ---------- start ---------- */
loadGame(); if (saved.text) game.settings.text = saved.text; applySettings(); noZoom(); build(); paint(); closeLayer(); // the game's text size is borrowed, and the game's save is never written from here
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
globalThis.__table = { now: () => t, use, saved: () => saved };
