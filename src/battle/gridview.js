// Shows a payoff grid. First number = Row, second number = Col, exactly as in the textbook.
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
  if (caption) t.append(el('caption', '', g.single ? `Each number is what ${who[0] === 'You' ? 'you win' : esc(who[0].replace(/^The /, 'the ')) + ' wins'} and ${esc(who[1])} loses.${g.unit ? ' ' + esc(g.unit) : ''}` : `<span class="rp">First number</span> = ${esc(who[0])}. <span class="cp">Second number</span> = ${esc(who[1])}.${g.unit ? ' ' + esc(g.unit) : ''}`));
  return box;
}
