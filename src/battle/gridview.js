// Shows a payoff grid. First number = Row, second number = Col.
import { el, esc } from '../engine/ui.js';

export const num = n => (n < 0 ? '\u2212' + Math.abs(n) : String(n));
/**
 * opt.pick: 'cell' | 'number' | 'head' turns those parts into buttons, reported to opt.on(...)
 * opt.stars: Set of 'row:r,c' / 'col:r,c';  opt.rowsOff / opt.colsOff: crossed-out options
 */
export function gridView(g, opt = {}) {
  const { tags, pick, on, stars = new Set(), rowsOff = [], colsOff = [], mark, look, caption = true, side } = opt;
  const who = g.who || ['Row', 'Col'], box = el('div', 'gridbox'), t = el('table', 'grid' + (g.cols.length > 2 ? ' many' : '')); box.append(t);
  const head = (cls, text, off, fn, scope) => { const h = el('th', cls + (off ? ' off' : '')); h.scope = scope; if (fn && !off) { const b = el('button', '', esc(text)); b.type = 'button'; b.setAttribute('aria-label', 'Cross out ' + text); b.onclick = fn; h.append(b); } else h.textContent = text; return h; };
  const top = el('tr'); top.append(el('td', '')); top.firstChild.style.cssText = 'background:none;border:0';
  const heads = pick === 'head';
  g.cols.forEach((c, j) => top.append(head('ch', g.plain ? c : `${who[1]}: ${c}`, colsOff.includes(j), heads && (() => on('col', j)), 'col')));
  t.append(el('thead')); t.tHead.append(top); const body = el('tbody'); t.append(body);
  g.cells.forEach((line, r) => {
    const tr = el('tr'); tr.append(head('rh', g.plain ? g.rows[r] : `${who[0]}: ${g.rows[r]}`, rowsOff.includes(r), heads && (() => on('row', r)), 'row'));
    line.forEach(([a, b], c) => {
      const off = rowsOff.includes(r) || colsOff.includes(c), td = el('td', off ? 'off' : '');
      if (mark && mark[0] === r && mark[1] === c) td.classList.add('pick');
      if (look?.(r, c)) td.classList.add('look');
      const sa = stars.has(`row:${r},${c}`) ? ' star' : '', sb = stars.has(`col:${r},${c}`) ? ' star' : '';
      const A = `<span class="rp${sa}">${num(a)}</span>`, B = `<span class="cp${sb}">${num(b)}</span>`, name = `${g.rows[r]}, ${g.cols[c]}`, both = (g.single ? (g.show ? `<span class="rp">${esc(g.show[r][c])}</span>` : A) : `${A}, ${B}`) + (tags?.get(`${r},${c}`) ? `<span class="tag">${tags.get(`${r},${c}`)}</span>` : '');
      if (pick === 'cell' && !off) { const x = el('button', '', both); x.type = 'button'; x.setAttribute('aria-label', `${name}: ${who[0]} ${a}${g.single ? '' : `, ${who[1]} ${b}`}${tags?.get(`${r},${c}`) || ''}`); x.onclick = () => on(r, c); td.append(x); }
      else if (pick === 'number' && !off) {
        const p = el('div', 'pair');
        for (const [s, h, v, i] of [['row', A, a, 0], ['col', B, b, 1]]) { const x = el('button', '', h); x.type = 'button'; x.setAttribute('aria-label', `${who[i]} gets ${v} at ${name}`); if (side && side !== s) x.disabled = true; x.onclick = () => on(s, r, c); p.append(x); }
        td.append(p);
      } else td.innerHTML = both;
      tr.append(td);
    });
    body.append(tr);
  });
  if (caption) t.append(el('caption', '', g.note ? esc(g.note) : g.single ? `Each number is what ${who[0] === 'You' ? 'you win' : esc(who[0].replace(/^The /, 'the ')) + ' wins'} and ${esc(who[1])} loses.${g.unit ? ' ' + esc(g.unit) : ''}` : `<span class="rp">First number</span> = ${esc(who[0])}. <span class="cp">Second number</span> = ${esc(who[1])}.${g.unit ? ' ' + esc(g.unit) : ''}`));
  return box;
}

/** Several small grids side by side, each with its own heading: [[title, grid, view], ...]. */
export function pairs(list) { const w = el('div', 'pairs'); for (const [t, g, v] of list) { const d = el('div'); d.append(el('h3', '', esc(t)), gridView(g, v)); w.append(d); } return w; }

/**
 * Three players: one table for each choice of the third. Every player keeps one color throughout.
 * live: options not yet crossed out.  hot: { player, at: ['000', '100'] } lights up that player's number in those boxes.  mark: '101' frames a box.
 */
export function threeView(t, { live = t.opts.map(o => o.map((_, i) => i)), hot, mark, on, last, full } = {}) { // full: write each player's name beside their choices.  on(key) makes every box a button; last: endings to mark as "can last"
  const w = el('div', 'three' + (full ? ' full' : '')), said = (i, o) => esc(full ? `${t.who[i]}: ${o}` : o), cls = ['p1', 'p2', 'p3'];
  for (const k of t.opts[2].keys()) {
    const d = el('div', live[2].includes(k) ? '' : 'cold'), tb = el('table', 'grid' + (t.opts[1].length > 2 ? ' many' : '')); d.append(el('h3', '', `${esc(t.who[2])}: ${esc(t.opts[2][k])}`));
    tb.innerHTML = `<thead><tr><td style="background:none;border:0"></td>${t.opts[1].map((o, j) => `<th class="ch ${live[1].includes(j) ? '' : 'off'}">${said(1, o)}</th>`).join('')}</tr></thead><tbody>${t.opts[0].map((o, i) => `<tr><th class="rh ${live[0].includes(i) ? '' : 'off'}">${said(0, o)}</th>${t.opts[1].map((_, j) => { const key = `${i}${j}${k}`; const inside = t.pay[key].map((n, q) => `<span class="${cls[q]} ${hot?.player === q && hot.at.includes(key) ? 'hot' : ''}">${num(n)}</span>`).join(', ') + (last?.includes(key) ? '<span class="tag">can last</span>' : ''); return `<td class="${live[0].includes(i) && live[1].includes(j) ? '' : 'off'} ${mark === key ? 'pick' : ''} ${last?.includes(key) ? 'look' : ''}">${on ? `<button type="button" data-key="${key}">${inside}</button>` : inside}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
    d.append(tb); w.append(d);
  }
  if (on) for (const b of w.querySelectorAll('[data-key]')) b.onclick = () => on(b.dataset.key);
  const box = el('div', 'threebox'); box.append(w, el('p', 'note', t.who.map((n, q) => `<span class="${cls[q]}">${['First', 'Second', 'Third'][q]} number</span> = ${esc(n)}, who chooses ${['the row', 'the column', 'the table'][q]}`).join('. ') + '.')); return box;
}
/** A finished game of taking turns, written out move by move. */
export function turnsView(t) {
  const w = el('div', 'turns'), show = ([a, b]) => `<span class="rp">${num(a)}</span>, <span class="cp">${num(b)}</span>`;
  t.nodes.forEach((n, i) => { const d = el('div', 'node'); d.append(el('b', '', String(i + 1)), el('span', '', `${esc(t.who[n.p])} moves. Take it: ${show(n.stop)}`), el('span', 'note', '')); w.append(d); });
  const e = el('div', 'node end'); e.append(el('b', '', '\u2691'), el('span', '', `If nobody takes it: ${show(t.end)}`)); w.append(e);
  const box = el('div'); box.append(w, el('p', 'note', `<span class="rp">First number</span> = ${esc(t.who[0])}. <span class="cp">Second number</span> = ${esc(t.who[1])}.`)); return box;
}
