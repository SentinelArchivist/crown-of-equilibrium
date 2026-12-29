// The Strategist's Table: describe a situation, answer simple questions, set what each ending is worth, and see what kind of game it is and what to do.
import { $, el, rich, esc, button, counter, panel, toast, applySettings, closeLayer } from '../engine/ui.js';
import { noZoom } from '../engine/input.js';
import { gridView, threeView } from '../battle/gridview.js';
import { load as loadGame, state as game } from '../state.js';
import { sender, isPhoneApple, isInstalled } from '../share.js';
import { VERSION_NAME } from '../version.js';
import { asGrid, endings, steady, kind, twins, alike, setPay } from '../theory/analyze.js';
import { CLAIMS, KINDS, SOURCES } from '../content/ai2040.js';
import { EXAMPLES } from './examples.js';
import { interview } from './ask.js';
import { headline, findings, whatIf, WHATIFS, summary, startDeal, says, advice, firm, wording, low, NAMES } from './words.js';

const KEY = 'crown-table', copy = x => JSON.parse(JSON.stringify(x)), cap = x => x[0].toUpperCase() + x.slice(1), MAX = 3;
/** Accepts only a complete table, so that a damaged one cannot break the page. Tables kept by earlier versions still open. */
function good(t) {
  if (!t || !Array.isArray(t.who) || ![2, 3].includes(t.who.length) || !Array.isArray(t.opts) || t.opts.length !== t.who.length) return null;
  if (!t.opts.every(o => Array.isArray(o) && o.length >= 2 && o.length <= MAX && o.every(x => typeof x === 'string')) || !t.who.every(x => typeof x === 'string')) return null;
  const pay = {}; for (const k of endings(t)) { const v = t.pay?.[k]; pay[k] = t.who.map((_, i) => Math.min(10, Math.max(0, Math.round(Number(v?.[i] ?? 5)) || 0))); }
  const x = { name: String(t.name || ''), about: String(t.about || ''), who: t.who.map(String), opts: t.opts.map(o => o.map(String)), pay, link: '', said: t.said in NAMES ? t.said : '', claims: (Array.isArray(t.claims) ? t.claims : []).filter(c => CLAIMS.some(y => y.id === c)) }, link = t.link || (t.same ? 'same' : '');
  if ((link === 'same' && alike(x)) || (link === 'duel' && t.who.length === 2 && endings(x).every(k => pay[k][0] + pay[k][1] === 10))) x.link = link;
  return x;
}
/** Everything lives on this device, apart from the game's own save. */
let saved = { now: null, mine: [], text: null };
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) saved = { now: good(x.now), mine: (x.mine || []).map(good).filter(Boolean), text: x.text || null }; } catch { /* nothing kept yet */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { toast('This browser is not letting the table save.'); } };
let t = saved.now || good(EXAMPLES[0]), at = '', ask = 'promise', set = { deal: startDeal(t), size: 4, first: 0, chance: 50 }, dials = [], cards = new Map(), later;
function use(next) { t = good(next); at = ''; set = { ...set, deal: startDeal(t), first: 0 }; paint(); }

/* ---------- the page ---------- */
const page = $('table'), parts = {};
function build() {
  page.replaceChildren();
  const add = (id, tag, cls) => { parts[id] = el(tag, cls); page.append(parts[id]); return parts[id]; };
  page.append(el('h1', '', 'The Strategist\u2019s Table'));
  const top = el('div', 'bar'); top.append(button('New', () => edit(true)), button('Examples', examples), button('My tables', mine), button('More', more)); page.append(top);
  page.append(el('h2', '', '1. The situation')); add('what', 'p', 'what'); add('about', 'p', 'note'); add('cast', 'p', ''); add('claims', 'details', '');
  const b1 = el('div', 'bar wide'); b1.append(button('Change names and choices', () => edit(false)), button('Answer simple questions', () => question(t)), button('Keep this table', store)); page.append(b1);
  page.append(el('h2', '', '2. What kind of game is it?')); add('answer', 'p', 'answer').setAttribute('role', 'status'); add('text', 'p', 'why'); add('clash', 'p', 'model clash'); add('grid', 'div');
  page.append(el('h2', '', '3. What is each ending worth?'), el('p', 'note', '0 is the worst, and 10 is the best. Set every number that you can. Often only the order matters.')); add('link', 'div'); add('edit', 'div', 'endings');
  page.append(el('h2', '', 'What should each player do?'), el('p', 'note', 'This goes by the numbers alone.')); add('advice', 'div');
  page.append(el('h2', '', 'How firm is this answer?')); add('firm', 'div');
  page.append(el('h2', '', 'What follows from these numbers')); add('found', 'div');
  page.append(el('h2', '', 'What if\u2026?'), el('p', 'note', 'Try a change, and see whether a better ending could last.')); add('ifs', 'div', 'bar'); add('deal', 'div'); add('dial', 'div'); add('after', 'div', 'after');
  page.append(el('h2', '', 'What this table cannot tell you'), el('p', '', rich('It shows what *follows* from your numbers. It cannot show that the numbers are right, that you listed every choice, or that nobody was left out. It cannot tell you what anybody *ought* to do. Those parts are yours.')));
}
const claim = id => { const c = CLAIMS.find(x => x.id === id); return `<p class="claim"><span class="label ${c.kind}">${KINDS[c.kind]}</span>${rich(c.text)} <span class="note">${SOURCES[c.src || 'plan']}, page ${c.page}</span></p>`; };
function paint() {
  saved.now = t; keep(); parts.what.textContent = t.name || 'A situation'; parts.about.textContent = t.about; parts.about.hidden = !t.about;
  parts.cast.innerHTML = t.who.map((w, i) => `<b>${esc(w)}</b> can choose ${t.opts[i].map(o => `\u201c${esc(o)}\u201d`).join(' or ')}.`).join(' ');
  parts.claims.hidden = !t.claims.length; parts.claims.open = false; parts.claims.innerHTML = t.claims.length ? `<summary>What the reports say about this</summary><p class="note">These claims bear on this view. They do not show that its numbers are right.</p>${t.claims.map(claim).join('')}` : '';
  sliders(); numbers(); wonder();
}
/** Redraws everything that depends on the numbers, but leaves the sliders alone while one is moving. */
function numbers() {
  const h = headline(t), s = steady(t), two = t.who.length === 2; parts.answer.textContent = h.head; parts.answer.dataset.kind = h.kind; parts.text.innerHTML = rich(h.text);
  const off = t.said && h.kind !== t.said && h.kind !== 'flat'; parts.clash.hidden = !off; if (off) parts.clash.innerHTML = rich(h.kind === 'edge' ? `Your answers described **${NAMES[t.said]}**. These numbers now sit on an exact tie.` : `Your answers described **${NAMES[t.said]}**. Your numbers now describe **${NAMES[h.kind]}**. Which one is closer to what you believe?`);
  const tap = k => { at = k; numbers(); const c = cards.get(k), fold = c.closest('details'); if (fold) fold.open = true; c.scrollIntoView({ block: 'center' }); };
  parts.grid.replaceChildren(two ? gridView({ ...asGrid(t), unit: 'Tap a box to find its sliders.' }, { pick: 'cell', on: (r, c) => tap(`${r}${c}`), mark: at ? [+at[0], +at[1]] : null, look: (r, c) => s.includes(`${r}${c}`), tags: new Map(s.map(k => [`${k[0]},${k[1]}`, 'can last'])) }) : threeView(t, { mark: at, on: tap, last: s, full: true }));
  for (const [k, c] of cards) { c.classList.toggle('pick', k === at); c.querySelector('.tag').hidden = !s.includes(k); }
  const all = advice(t), one = all.length && all.every(a => a.act === all[0].act && a.why === all[0].why); // the same advice is given once
  parts.advice.replaceChildren(...(one ? [{ ...all[0], who: two ? 'Both sides' : 'All three' }] : all).map(a => { const d = el('div', 'finding'); d.innerHTML = `<h3>${esc(a.who)}</h3><p>${rich(a.act)}</p><p class="note">${rich(a.why)}</p>`; return d; })); if (!parts.advice.firstChild) parts.advice.append(el('p', '', 'Set some numbers first.'));
  parts.found.replaceChildren(...findings(t).map(([title, text, why]) => { const d = el('div', 'finding'); d.innerHTML = `<h3>${esc(title)}</h3><p>${rich(text)}</p><details><summary>What does this mean?</summary><p class="note">${rich(why)}</p></details>`; return d; }));
  clearTimeout(later); later = setTimeout(() => { const f = firm(t); parts.firm.replaceChildren(...(f ? f.text : ['Set some numbers first.']).map(x => el('p', '', rich(x)))); }, 120); // this tries many changes, so it waits for the slider to rest
}
/** One card for every ending, with a slider and two buttons for every player. Nothing is hidden behind a tap. */
function sliders() {
  dials = []; cards = new Map(); const three = t.who.length === 3, two = !three, level = t.opts.every(o => o.length === t.opts[0].length);
  const card = k => {
    const c = el('div', 'ending'), h = el('h3', '', esc(cap(says(t, k)))); h.append(el('span', 'tag', 'can last')); c.append(h);
    t.who.forEach((w, i) => { const d = counter(`For ${low(w)}`, { min: 0, max: 10, value: t.pay[k][i], slider: true, on: v => { t = setPay(t, k, i, v); saved.now = t; for (const x of dials) x.d.set(t.pay[x.k][x.i], true); numbers(); wonder(); clearTimeout(keeping); keeping = setTimeout(keep, 200); } }); dials.push({ k, i, d }); c.append(d); });
    cards.set(k, c); return c;
  };
  if (endings(t).length > 9) parts.edit.replaceChildren(...t.opts[2].map((o, z) => { const d = el('details', 'fold'); d.open = !z; d.append(el('summary', '', esc(`When ${low(t.who[2])} ${t.who[2] === 'You' ? 'choose' : 'chooses'} \u201c${o}\u201d`)), ...endings(t).filter(k => +k[2] === z).map(card)); return d; }));
  else parts.edit.replaceChildren(...endings(t).map(card));
  const f = el('label', 'field', 'How are the players\u2019 numbers linked?'), s = el('select'); for (const [v, name] of [['', 'Not linked. Set each one by itself'], ...(level ? [['same', 'The players feel alike']] : []), ...(two ? [['duel', 'One gains what the other loses']] : [])]) { const o = el('option', '', name); o.value = v; o.selected = v === t.link; s.append(o); }
  s.onchange = () => { const link = s.value, pay = copy(t.pay); if (link === 'same') for (const k of endings(t)) t.who.forEach((_, i) => { pay[k][i] = t.pay[twins(t, k, i).find(([, j]) => j === 0)[0]][0]; }); if (link === 'duel') for (const k of endings(t)) pay[k][1] = 10 - pay[k][0]; t = { ...t, link, pay }; paint(); }; f.append(s); parts.link.replaceChildren(f);
}
let keeping;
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
/** Stars would turn into bold type, so they are left out of names. */
const plain = x => x.replace(/\*/g, '').trim();
const field = (label, value, max = 24) => { const f = el('label', 'field', esc(label)), i = el('input'); i.type = 'text'; i.maxLength = max; i.value = value; f.append(i); return [f, i]; };
/** Names, players, and choices. Numbers that still fit are kept. */
async function edit(fresh) {
  const d = fresh ? { name: '', about: '', who: ['You', 'The other side'], opts: [['Go ahead', 'Hold back'], ['Go ahead', 'Hold back']], pay: {} } : copy(t); let read = () => {};
  const ok = await panel(fresh ? 'A new situation' : 'Names and choices', b => {
    const draw = () => {
      b.replaceChildren(); const [f, name] = field('What is it about?', d.name, 60); b.append(f); const got = [];
      const count = el('div', 'bar'); for (const n of [2, 3]) { const x = button(`${n} players`, () => { read(); while (d.who.length < n) { d.who.push('Third'); d.opts.push([...d.opts[0]]); } d.who.length = d.opts.length = n; draw(); }); x.setAttribute('aria-pressed', d.who.length === n); count.append(x); } b.append(count);
      d.who.forEach((w, i) => {
        b.append(el('h3', '', `Player ${i + 1}`)); const [a, who] = field('Name', w, 16), row = { who, opts: [] }; b.append(a); d.opts[i].forEach((o, k) => { const [c, x] = field(`Choice ${k + 1}`, o, 20); row.opts.push(x); b.append(c); }); got.push(row);
        b.append(d.opts[i].length < MAX ? button('Add a third choice', () => { read(); d.opts[i].push('Something else'); draw(); }) : button('Remove the third choice', () => { read(); d.opts[i].pop(); draw(); }));
      });
      const n = d.opts.reduce((a, o) => a * o.length, 1); if (n > 9) b.append(el('p', 'note', `That makes ${n} endings to think about. If you can, leave out the choices that matter least.`));
      read = () => { d.name = plain(name.value); got.forEach((g, i) => { d.who[i] = plain(g.who.value) || `Player ${i + 1}`; d.opts[i] = g.opts.map((x, k) => plain(x.value) || `Choice ${k + 1}`); }); };
    }; draw();
  }, [fresh ? 'Next: simple questions' : 'Use this', 'Cancel']);
  if (ok !== 0) return; read(); if (fresh) return question(d); if ( JSON.stringify(d.opts.map(o => o.length)) !== JSON.stringify(t.opts.map(o => o.length))) d.pay = Object.fromEntries(endings(d).map(k => [k, d.who.map((_, i) => (t.pay[k] || t.pay[k.slice(0, 2)])?.[i] ?? 5)])), d.link = '', d.said = ''; use(d); scrollTo(0, 0);
}
/** The simple questions, one at a time. They end with starting numbers that match the answers. */
async function question(of) {
  const d = { ...copy(of), pay: of.pay && Object.keys(of.pay).length ? of.pay : Object.fromEntries(endings(of).map(k => [k, of.who.map(() => 5)])) }, iv = interview(d), fresh = of !== t;
  const how = await panel('Simple questions', (b, close) => {
    const draw = () => {
      const q = iv.next(); if (!q) return close(iv.short() ? 'short' : 'done'); const w = wording({ ...d, link: iv.fit().link }, q), o = el('div', 'opts');
      b.replaceChildren(el('p', 'note', `Question ${iv.log.length + 1}${iv.log.length || fresh ? '' : '. When you finish, your answers replace the numbers in this table.'}`), el('p', 'ask', rich(w.ask))); if (w.note) b.append(el('p', 'note', w.note));
      for (const [name, x] of w.options) o.append(button(cap(name), () => { iv.answer(q, x); draw(); })); b.append(o);
      const r = el('div', 'row'); if (iv.log.length) r.append(button('Back one question', () => { iv.back(); draw(); })); r.append(button(fresh ? 'Skip, and set the numbers myself' : 'Stop, and keep my numbers', () => close('skip'))); b.append(r); b.querySelector('.opts .btn').focus({ preventScroll: true });
    }; draw();
  }, []);
  if (how === 'skip') { if (fresh) { use(d); scrollTo(0, 0); } return; }
  const g = iv.fit(); use({ ...g, claims: [], said: how === 'done' ? kind(g) : '' }); if (how === 'short') toast('That is enough questions for a game of this shape. Now set the numbers.'); parts.answer.previousSibling.scrollIntoView({ block: 'start' });
}
const choose = (title, note, items, last) => panel(title, (b, close) => { if (note) b.append(el('p', 'note', note)); const o = el('div', 'opts'); for (const [name, about, act] of items) { const x = button(name, () => { close(); act(); }); if (about) x.append(el('span', 'about', esc(about))); o.append(x); } b.append(o); last?.(b, close); }, ['Close']);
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
