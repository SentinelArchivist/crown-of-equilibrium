// More kinds of battle step: sorting, three players, taking turns, win-lose grids, mixing, and duels.
import { el, rich, esc, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { gridView, num } from './gridview.js';
import { rowPay, colPay, bestRows, bestCols, pureEquilibria, season, PLANS, tourney, saddlePoints, mixed2x2, dominatedN, eliminateN, backward } from '../theory/solver.js';

export const frac = (x, max = 12) => { for (let d = 1; d <= max; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) { const n = Math.round(x * d); return n === 0 ? '0' : d === 1 ? String(n) : `${n}/${d}`; } return x.toFixed(2); };
const denominator = x => { for (let d = 1; d <= 60; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return d; return 60; };
const lcm = (a, b) => { let x = a; while (x % b) x += a; return x; };
const tidy = x => num(+x.toFixed(2)).replace('-', '\u2212');
export function bars(list, lo, hi) { return `<div class="bars">${list.map(([t, n]) => `<div class="true"><i style="width:${Math.max(1, Math.min(100, Math.round(100 * (n - lo) / Math.max(1e-9, hi - lo))))}%"></i><span>${esc(t)}: <b>${tidy(n)}</b></span></div>`).join('')}</div>`; }

export const moreKinds = B => ({
  /** Answer several either-or questions about one case, then check them together. */
  async sort(p) {
    const v = B.layout(p.ask); if (p.text) v.main.append(el('p', 'msg', rich(p.text)));
    const chosen = p.items.map(() => null), rows = [];
    p.items.forEach((it, i) => { const d = el('div', 'sort'), r = el('div', 'row'); d.append(el('p', '', rich(it.q))); it.opts.forEach((t, k) => r.append(button(t, () => { chosen[i] = k; [...r.children].forEach((b, n) => { b.setAttribute('aria-pressed', n === k); b.classList.remove('no'); }); }))); d.append(r); v.main.append(d); rows.push(r); });
    B.S.cheat = () => { p.items.forEach((it, i) => rows[i].children[it.ok].click()); v.cmds.querySelector('.go')?.click(); };
    p.why = p.items.map(it => `*${it.q}* **${it.opts[it.ok]}.** ${it.why}`).join(' ');
    await new Promise(ok => v.cmds.append(button('Check my answers', async () => {
      if (chosen.includes(null)) return B.tell(v, 'Answer every line first.');
      const bad = p.items.map((it, i) => (chosen[i] === it.ok ? -1 : i)).filter(i => i >= 0); if (!bad.length) return ok();
      bad.forEach(i => rows[i].children[chosen[i]].classList.add('no')); B.tell(v, bad.map(i => p.items[i].why).join(' '), 'bad'); await B.hurt(p);
    }, 'btn go')));
    p.items.forEach((it, i) => [...rows[i].children].forEach((b, k) => { b.disabled = true; if (k === it.ok) b.classList.add('yes'); }));
    B.blow(); B.tell(v, p.say || p.items.map(it => it.why).join(' '), 'good'); await B.next(v);
  },

  /** Three players, two options each. Two tables, one for each choice of the third player. */
  async three(p) {
    let t = p.game || p.make(), live = t.opts.map(() => [0, 1]); const v = B.layout(p.ask); B.S.shield = 3; B.hud();
    const story = () => { p.why = eliminateN(t).steps.map(d => `**${t.opts[d.player][d.by]}** always beats **${t.opts[d.player][d.option]}** for ${t.who[d.player]} (${d.pairs.map(([a, b]) => `${a} over ${b}`).join(', ')}).`).join(' Then '); }; story();
    const cls = ['rp', 'cp', 'p3']; let finish; const over = new Promise(ok => { finish = ok; });
    const paint = () => {
      const w = el('div', 'three');
      for (const k of [0, 1]) { const d = el('div', live[2].includes(k) ? '' : 'off'), tb = el('table', 'grid'); d.style.opacity = live[2].includes(k) ? 1 : .3; d.append(el('h3', '', `${esc(t.who[2])}: ${esc(t.opts[2][k])}`));
        tb.innerHTML = `<thead><tr><td style="background:none;border:0"></td>${t.opts[1].map((o, j) => `<th class="ch ${live[1].includes(j) ? '' : 'off'}">${esc(o)}</th>`).join('')}</tr></thead><tbody>${t.opts[0].map((o, i) => `<tr><th class="rh ${live[0].includes(i) ? '' : 'off'}">${esc(o)}</th>${[0, 1].map(j => `<td class="${live[0].includes(i) && live[1].includes(j) ? '' : 'off'}">${t.pay[`${i}${j}${k}`].map((n, q) => `<span class="${cls[q]}">${n}</span>`).join(', ')}</td>`).join('')}</tr>`).join('')}</tbody>`; d.append(tb); w.append(d); }
      v.main.replaceChildren(w, el('p', 'note', t.who.map((n, q) => `<span class="${cls[q]}">${['First', 'Second', 'Third'][q]} number</span> = ${esc(n)}`).join('. ') + '.'));
      v.cmds.replaceChildren(...t.opts.flatMap((o, i) => o.map((n, k) => { const b = button(`${n} (${t.who[i]})`, () => cut(i, k)); b.dataset.k = `${i}${k}`; b.disabled = !live[i].includes(k) || live[i].length < 2; return b; })), B.hinter(v, { hints: ['Pick one player. Compare their own number in each pair of boxes where only *their* choice changes.', p.why], get slipped() { return p.slipped; }, set slipped(x) { p.slipped = x; } }));
    };
    const cut = async (i, k) => {
      const d = dominatedN(t, live).find(x => x.player === i && x.option === k);
      if (d) { live[i] = live[i].filter(x => x !== k); B.S.shield--; B.hud(); B.blow(B.S.shield === 0); B.tell(v, `**${t.opts[i][d.by]}** beats **${t.opts[i][k]}** for ${t.who[i]} in every case still standing: ${d.pairs.map(([a, b]) => `${a} over ${b}`).join(', ')}.`, 'good'); paint(); if (live.every(l => l.length === 1)) finish(); return; }
      B.tell(v, `**${t.opts[i][k]}** cannot be crossed out yet. For ${t.who[i]}, it does at least as well as **${t.opts[i][1 - k]}** in some case still standing.`, 'bad'); if (await B.hurt(p) && p.make) { t = p.make(); live = t.opts.map(() => [0, 1]); B.S.shield = 3; B.hud(); story(); } paint();
    };
    B.S.cheat = () => { const d = dominatedN(t, live)[0]; if (d) v.cmds.querySelector(`[data-k="${d.player}${d.option}"]`)?.click(); };
    B.tell(v, 'Tap an option below to cross it out, when it is worse for its owner in every case still standing.'); paint(); await over; B.S.shield = null; B.hud(); const e = live.map(l => l[0]);
    B.tell(v, `They end at **${e.map((x, i) => t.opts[i][x]).join(', ')}**, worth ${t.pay[e.join('')].join(', ')}. ${p.after || ''}`, 'good'); v.cmds.replaceChildren(); await B.next(v);
  },

  /** Taking turns. Start from the last move and work back to the first. */
  async turns(p) {
    let t = p.game || p.make(), now = t.nodes.length - 1, plan = []; const v = B.layout(p.ask), W = i => t.who[t.nodes[i].p]; let finish; const over = new Promise(ok => { finish = ok; });
    const valueAfter = i => { let x = t.end; for (let k = t.nodes.length - 1; k > i; k--) if (plan[k] === 'stop') x = t.nodes[k].stop; return x; };
    const story = () => { p.why = 'Start at the last move. Ask what that player would do. Then step back one move, using the answer.'; }; story();
    const show = ([a, b]) => `<span class="rp">${num(a)}</span>, <span class="cp">${num(b)}</span>`;
    const paint = () => {
      const w = el('div', 'turns');
      t.nodes.forEach((n, i) => { const d = el('div', 'node' + (i === now ? ' now' : '')); d.append(el('b', '', String(i + 1)), el('span', '', `${esc(W(i))} moves. Take it: ${show(n.stop)}`)); if (i === now) { const r = el('div', 'opts'); r.style.margin = 0; for (const [x, l] of [['stop', p.take || 'Take it'], ['go', p.pass || 'Leave it']]) { const b = button(l, () => choose(x)); b.dataset.k = x; r.append(b); } d.append(r); } else d.append(el('span', 'note', plan[i] ? (plan[i] === 'stop' ? 'would take it' : 'would leave it') : i < now ? 'not worked out yet' : '')); w.append(d); });
      const e = el('div', 'node end'); e.append(el('b', '', '\u2691'), el('span', '', `If nobody takes it: ${show(t.end)}`)); w.append(e); v.main.replaceChildren(w, el('p', 'note', `<span class="rp">First number</span> = ${esc(t.who[0])}. <span class="cp">Second number</span> = ${esc(t.who[1])}.`));
    };
    const choose = async x => {
      const n = t.nodes[now], after = valueAfter(now), good = backward(t).plan[now], me = W(now);
      const line = `${me} can take **${num(n.stop[n.p])}** now, or leave it and end up with **${num(after[n.p])}**.`;
      if (x !== good) { B.tell(v, `${line} Which is more for ${me}?`, 'bad'); if (await B.hurt(p) && p.make) { t = p.make(); now = t.nodes.length - 1; plan = []; } return paint(); }
      plan[now] = x; now--; B.blow(); B.tell(v, line, 'good'); paint(); if (now < 0) finish();
    };
    B.S.cheat = () => v.main.querySelector(`[data-k="${backward(t).plan[now]}"]`)?.click();
    B.tell(v, `Begin at move ${t.nodes.length}, the last one.`); paint(); await over; const b = backward(t);
    B.tell(v, `${b.stopsAt < 0 ? 'Nobody stops it' : `**${W(b.stopsAt)}** ends it at move ${b.stopsAt + 1}`}, and they get ${show(b.value).replace(/<[^>]+>/g, '')}. ${p.after || ''}`, 'good'); await B.next(v);
  },

  /** Win-lose grids: find a box that is lowest in its row and highest in its column, or show there is none. */
  async minimax(p) {
    let g, low, high, tool = 'low'; const v = B.layout(p.ask); const [rw, cl] = (p.grid?.who || ['Row', 'Col']).map(n => (n === 'You' ? 'you' : n.replace(/^The /, 'the '))), Cap = n => n[0].toUpperCase() + n.slice(1); let finish, none = false; const over = new Promise(ok => { finish = ok; });
    const minR = r => Math.min(...g.cells[r].map(x => x[0])), maxC = c => Math.max(...g.cells.map(l => l[c][0]));
    const reset = () => { g = p.grid || p.make(); low = new Set(); high = new Set(); const s = saddlePoints(g); p.why = `Lowest in each row: ${g.rows.map((n, r) => `${n} ${num(minR(r))}`).join(', ')}. Highest in each column: ${g.cols.map((n, c) => `${n} ${num(maxC(c))}`).join(', ')}. ${s.length ? `They meet at (${s.map(([r, c]) => `${g.rows[r]}, ${g.cols[c]}`).join(') and (')}).` : 'No box is both, so no pair of plain choices is steady.'}`; };
    reset(); let hints = 0;
    const tags = () => { const m = new Map(); g.rows.forEach((_, r) => g.cols.forEach((_, c) => { const k = `${r},${c}`, t = (low.has(k) ? '\u25BC low ' : '') + (high.has(k) ? '\u25B2 high' : ''); if (t) m.set(k, t.trim()); })); return m; };
    const paint = () => {
      v.main.replaceChildren(gridView(g, { pick: 'cell', tags: tags(), on: tap }));
      const t = (id, l, say) => { const b = button(l, () => { tool = id; B.tell(v, say); paint(); }); b.dataset.id = id; b.setAttribute('aria-pressed', tool === id); return b; }, dead = button('No steady box', () => noBox()); dead.dataset.id = 'dead';
      v.cmds.replaceChildren(t('low', 'Lowest in row', 'Tap the lowest number in a row. That is the worst ' + cl + ' can do to ' + rw + ' there.'), t('high', 'Highest in column', 'Tap the highest number in a column. That is the best ' + rw + ' can do there.'), t('end', 'Declare', 'Tap a box that is both lowest in its row and highest in its column.'), dead, button('Hint', () => { B.tell(v, ['Do every row first. Then every column. Then look for a box with both marks.', p.why][Math.min(hints, 1)]); if (hints++) p.slipped = true; }));
    };
    const fail = async m => { B.tell(v, m, 'bad'); if (await B.hurt(p) && !p.grid) { reset(); hints = 0; tool = 'low'; } paint(); };
    const tap = async (r, c) => {
      const x = rowPay(g, r, c), k = `${r},${c}`;
      if (tool === 'low') { if (x > minR(r)) return fail(`Row **${g.rows[r]}** holds something lower than ${num(x)}: ${num(minR(r))}.`); low.add(k); sfx('step'); B.tell(v, `Yes. ${num(x)} is the lowest in ${g.rows[r]}.`, 'good'); return paint(); }
      if (tool === 'high') { if (x < maxC(c)) return fail(`Column **${g.cols[c]}** holds something higher than ${num(x)}: ${num(maxC(c))}.`); high.add(k); sfx('step'); B.tell(v, `Yes. ${num(x)} is the highest in ${g.cols[c]}.`, 'good'); return paint(); }
      if (!saddlePoints(g).some(([a, b]) => a === r && b === c)) return fail(x > minR(r) ? `Not steady. ${Cap(cl)} would leave ${g.cols[c]} for a lower number in that row: ${num(minR(r))} instead of ${num(x)}.` : `Not steady. ${Cap(rw)} would leave ${g.rows[r]} for a higher number in that column: ${num(maxC(c))} instead of ${num(x)}.`);
      if (!low.has(k) || !high.has(k)) return B.tell(v, 'You may be right. Prove it: mark that box as lowest in its row *and* highest in its column first.');
      v.main.replaceChildren(gridView(g, { tags: tags(), mark: [r, c] })); finish();
    };
    const noBox = async () => {
      const s = saddlePoints(g); if (s.length) return fail('There is one. Mark the lowest in each row and the highest in each column, and look for a box with both marks.');
      if (g.rows.some((_, r) => !g.cols.some((_, c) => low.has(`${r},${c}`))) || g.cols.some((_, c) => !g.rows.some((_, r) => high.has(`${r},${c}`)))) return B.tell(v, 'You may be right. Prove it: mark the lowest in *every* row and the highest in *every* column first.');
      none = true; finish();
    };
    B.S.cheat = () => {
      const go = id => (tool === id ? null : [...v.cmds.children].find(b => b.dataset.id === id)?.click() ?? true), hit = (r, c) => B.box(v, r, c)?.querySelector('button')?.click();
      const s = saddlePoints(g), rs = s.length ? [s[0][0]] : g.rows.map((_, i) => i), cs = s.length ? [s[0][1]] : g.cols.map((_, i) => i);
      for (const r of rs) { const c = s.length ? s[0][1] : g.cells[r].findIndex(x => x[0] === minR(r)); if (!low.has(`${r},${c}`)) return go('low') || hit(r, c); }
      for (const c of cs) { const r = s.length ? s[0][0] : g.cells.findIndex(l => l[c][0] === maxC(c)); if (!high.has(`${r},${c}`)) return go('high') || hit(r, c); }
      if (!s.length) return [...v.cmds.children].find(b => b.dataset.id === 'dead')?.click(); return go('end') || hit(...s[0]);
    };
    B.tell(v, p.lead || 'Tap the lowest number in a row.'); paint(); await over; B.S.cheat = null; B.blow(true);
    B.tell(v, none ? p.after || 'No box is both. If either side always made the same choice, the other could take advantage. Something new is needed.' : p.after || 'Neither side can do better by switching alone. That is what makes the box steady.', 'good'); await B.next(v);
  },

  /** Set the mix: slide each side's chances until the other side cannot gain by choosing either way. */
  async mix(p) {
    let g, m, den; const v = B.layout(''), reset = () => { g = p.grid || p.make(); m = mixed2x2(g); den = p.den || Math.min(60, lcm(denominator(m.p), denominator(m.q))); }; reset();
    const own = () => !g.single, w = () => B.whoOf(g);
    for (const side of p.only ? [p.only] : ['row', 'col']) {
      const row = side === 'row', mine = () => (row ? g.rows : g.cols), them = () => (row ? g.cols : g.rows);
      const val = (x, o) => (row && own() ? x * colPay(g, 0, o) + (1 - x) * colPay(g, 1, o) : row ? x * rowPay(g, 0, o) + (1 - x) * rowPay(g, 1, o) : x * rowPay(g, o, 0) + (1 - x) * rowPay(g, o, 1));
      p.why = 'A mix is steady when the two bars are level. Then the other side gains nothing by leaning either way.';
      for (let good = false; !good;) {
        v.ask.innerHTML = rich(p.ask ? p.ask[side] : own() ? `Set the odds for **${w()[row ? 0 : 1]}**. Slide until **${w()[row ? 1 : 0]}** does equally well with either choice.` : row ? `Set the mix for **${w()[0]}**. Slide until the average is the same whichever column ${w()[1]} picks.` : `Now set the mix for **${w()[1]}**. Slide until the average is the same whichever row ${w()[0]} picks.`);
        const d = el('div', 'dial'), i = el('input'), l = el('label'), out = el('div'); i.type = 'range'; i.min = 0; i.max = den; i.step = 1; i.value = side === 'row' ? den : 0; i.setAttribute('aria-label', `${mine()[0]} chance`); d.append(l, i); v.main.replaceChildren(gridView(g), d, out); v.msg.textContent = '';
        const paint = () => { const x = +i.value / den; l.innerHTML = `<span>${esc(mine()[0])}: <b>${i.value} in ${den}</b></span><span>${esc(mine()[1])}: <b>${den - i.value} in ${den}</b></span>`; out.innerHTML = `<p class="note">Average for ${esc(w()[row && own() ? 1 : 0])}, if ${esc(w()[row ? 1 : 0])} picks:</p>` + bars([[them()[0], val(x, 0)], [them()[1], val(x, 1)]], ...(z => [Math.min(...z), Math.max(...z)])(g.cells.flat().map(c => c[row && own() ? 1 : 0]))); }; i.oninput = paint; paint();
        const want = Math.round((row ? m.p : m.q) * den); B.S.cheat = () => { i.value = want; paint(); v.cmds.querySelector('.go')?.click(); };
        good = await new Promise(ok => v.cmds.replaceChildren(button('That is steady', async () => {
          if (+i.value === want) return ok(true); const x = +i.value / den, a = val(x, 0), b = val(x, 1), k = row && !own() ? (a < b ? 0 : 1) : (a > b ? 0 : 1);
          B.tell(v, `Not level. Then ${w()[row ? 1 : 0]} would notice and always pick **${them()[k]}**, which makes that average ${tidy(Math[row && !own() ? 'min' : 'max'](a, b))}. Move until the bars match.`, 'bad'); if (await B.hurt(p) && !p.grid) { reset(); ok(false); }
        }, 'btn go')));
        i.disabled = true;
      }
      B.S.cheat = null; B.blow(); const x = row ? m.p : m.q; B.tell(v, `Level at ${tidy(val(x, 0))}. **${mine()[0]} ${frac(x, 60)}, ${mine()[1]} ${frac(1 - x, 60)}.** ${own() ? (row ? `Now ${w()[1]} does equally well either way.` : 'Now neither side gains by changing its odds alone, so this pair of mixes is steady.') : row ? `Now ${w()[1]} can no longer take advantage.` : 'Neither side can take advantage now, so this pair of mixes is steady.'}`, 'good'); await B.next(v); v.cmds.replaceChildren();
    }
  },

  /** Star every best reply, then declare every box with two stars. There may be none, one or several. */
  async nash(p) {
    let g, stars, found, tool = 'lens'; const v = B.layout(p.ask || 'Find *every* steady box. There may be none, one or several.'); let finish; const over = new Promise(ok => { finish = ok; }); let hints = 0;
    const N = () => pureEquilibria(g), nm = i => { const n = B.whoOf(g)[i]; return n === 'You' ? 'you' : n; };
    const reset = () => { g = p.grid || p.make(); stars = new Set(); found = new Set(); const e = N(); p.why = `Star the best first number in each column and the best second number in each row. A box with *two* stars is steady. ${e.length ? `Here: ${e.map(([r, c]) => `(${g.rows[r]}, ${g.cols[c]})`).join(' and ')}.` : 'Here no box has two.'}`; }; reset();
    const need = () => { const l = []; g.cols.forEach((_, c) => bestRows(g, c).forEach(r => l.push(`row:${r},${c}`))); g.rows.forEach((_, r) => bestCols(g, r).forEach(c => l.push(`col:${r},${c}`))); return l; };
    const paint = () => {
      v.main.replaceChildren(gridView(g, { stars, pick: tool === 'lens' ? 'number' : 'cell', on: tool === 'lens' ? star : declare, tags: new Map([...found].map(k => [k, 'steady'])) }));
      const t = (id, l, say) => { const b = button(l, () => { tool = id; B.tell(v, say); paint(); }); b.dataset.id = id; b.setAttribute('aria-pressed', tool === id); return b; }, end = button('That is all of them', () => all()); end.dataset.id = 'all';
      v.cmds.replaceChildren(t('lens', 'Best reply', 'In each column, tap the best first number. In each row, tap the best second number.'), t('end', 'Steady box', 'Tap a box where *both* numbers have a star.'), end, button('Hint', () => { B.tell(v, ['Work through the columns for the first numbers, then the rows for the second numbers.', p.why][Math.min(hints, 1)]); if (hints++) p.slipped = true; }));
    };
    const bad = async m => { B.tell(v, m, 'bad'); if (await B.hurt(p) && !p.grid) { reset(); hints = 0; tool = 'lens'; } paint(); };
    const star = async (s, r, c) => {
      const best = s === 'row' ? bestRows(g, c) : bestCols(g, r), k = `${s}:${r},${c}`; if (stars.has(k)) return B.tell(v, 'That one already has its star.');
      if (!best.includes(s === 'row' ? r : c)) return bad(s === 'row' ? `In column **${g.cols[c]}**, ${nm(0)} can get ${num(rowPay(g, best[0], c))} instead of ${num(rowPay(g, r, c))}.` : `In row **${g.rows[r]}**, ${nm(1)} can get ${num(colPay(g, r, best[0]))} instead of ${num(colPay(g, r, c))}.`);
      stars.add(k); sfx('step'); B.tell(v, 'A best reply.', 'good'); paint();
    };
    const declare = async (r, c) => {
      const k = `${r},${c}`; if (found.has(k)) return B.tell(v, 'You have already declared that one.');
      if (!N().some(([a, b]) => a === r && b === c)) { const x = bestRows(g, c), y = bestCols(g, r); return bad(!x.includes(r) ? `Not steady. ${nm(0)} would move to **${g.rows[x[0]]}** and get ${num(rowPay(g, x[0], c))} instead of ${num(rowPay(g, r, c))}.` : `Not steady. ${nm(1)} would move to **${g.cols[y[0]]}** and get ${num(colPay(g, r, y[0]))} instead of ${num(colPay(g, r, c))}.`); }
      if (!stars.has(`row:${k}`) || !stars.has(`col:${k}`)) return B.tell(v, 'You may be right. Prove it: put a star on *both* of its numbers first.');
      found.add(k); B.blow(); B.tell(v, `Steady. Neither can gain by moving alone from (${g.rows[r]}, ${g.cols[c]}). Are there any more?`, 'good'); paint();
    };
    const all = async () => { if (need().some(k => !stars.has(k))) return B.tell(v, 'Finish the stars first: one best reply in every column and one in every row. (Ties get a star each.)'); if (N().length > found.size) return bad('There is still a box with two stars that you have not declared.'); finish(); };
    B.S.cheat = () => { const go = id => (tool === id ? null : ([...v.cmds.children].find(b => b.dataset.id === id)?.click(), true)), k = need().find(x => !stars.has(x)); if (k) { if (go('lens')) return; const [s, q] = k.split(':'), [r, c] = q.split(',').map(Number); return B.box(v, r, c)?.querySelectorAll('button')[s === 'row' ? 0 : 1]?.click(); } const e = N().find(([r, c]) => !found.has(`${r},${c}`)); if (e) return go('end') || B.box(v, ...e)?.querySelector('button')?.click(); [...v.cmds.children].find(b => b.dataset.id === 'all')?.click(); };
    B.tell(v, p.lead || 'Begin with the stars.'); paint(); await over; B.S.cheat = null; B.blow(true); const n = N().length;
    B.tell(v, p.after || (n === 0 ? 'No steady box. Wherever they stand, someone wants to move. Only a mix can be steady here.' : n === 1 ? 'Exactly one steady box.' : `${n} steady boxes. So steadiness alone does not say where the players will end up.`), 'good'); await B.next(v);
  },

  /** Hunt with a wary partner. Each choice you make changes how far they trust you. Costs no hearts. */
  async hunt(p) {
    const v = B.layout(p.ask), sc = el('div', 'score'), bar = el('div'), log = el('p', 'log'); v.main.append(sc, bar, log); let i = 0, meat = 0, trust = 40, marks = ''; const n = 8; let finish; const over = new Promise(ok => { finish = ok; });
    const paint = () => { sc.innerHTML = `<span>Day <b>${Math.min(i + 1, n)}</b> of ${n}</span><span>Your meat: <b>${meat}</b></span>`; bar.innerHTML = bars([[`${p.foe}\u2019s trust in you, out of 100`, trust]], 0, 100); log.textContent = marks; };
    const play = x => { if (i >= n) return; const y = trust >= 50 ? 0 : 1, got = x ? 5 : y ? 0 : 25; meat += got; marks += x ? '\u25CB' : y ? '\u00B7' : '\u25CF'; trust = Math.max(0, Math.min(100, trust + (x ? -30 : 20))); B.tell(v, `You hunted **${x ? 'hare' : 'stag'}**. ${p.foe} hunted **${y ? 'hare' : 'stag'}**. You bring home ${got}. ${x ? 'Trust falls.' : y ? 'You went hungry, but it was noticed. Trust rises.' : 'A feast! Trust rises.'}`, got === 25 ? 'good' : ''); i++; sfx('step'); paint(); if (i >= n) finish(); };
    v.cmds.replaceChildren(button('Hunt the stag', () => play(0)), button('Hunt a hare', () => play(1))); B.S.cheat = () => v.cmds.children[0]?.click(); paint(); B.tell(v, p.lead); await over; B.S.cheat = null;
    const ok = meat >= 150; B.blow(ok); B.tell(v, ok ? `You brought home ${meat}. Hare every day would have given 40. Someone had to go hungry *first*, and after that it paid for both of you.` : `You brought home ${meat}. It is possible to bring home 175. Watch the trust bar: ${p.foe} joins the stag hunt only when it reaches 50.`, ok ? 'good' : ''); await B.next(v, ok ? 'Continue' : 'Play again'); return ok ? 'free' : this.hunt(p);
  },

  /** Choose a plan for a long repeated dilemma and send it into a tournament. Costs no hearts. */
  async tourney(p) {
    const v = B.layout(p.ask), field = ['tit', 'grim', 'soft', 'hard', 'kind'], n = 20, tried = new Set(); let finish; const over = new Promise(ok => { finish = ok; }), out = el('div'); v.main.append(el('p', 'note', `Your plan meets five others, ${n} rounds each: ${field.map(f => PLANS[f].name.toLowerCase()).join(', ')}. Both cooperate: 3 each. Both refuse: 2 each. One refuses alone: 4 and 1.`), out);
    const go = k => { tried.add(k); const scores = [...tried].map(x => [PLANS[x].name, tourney(x, field, n)]).sort((a, b) => b[1] - a[1]); out.innerHTML = bars(scores, 0, 300); sfx('step'); B.tell(v, `**${PLANS[k].name}** earns ${tourney(k, field, n)} in all. ${tried.size < 3 ? 'Try another plan and compare.' : 'You may go on, or try the rest.'}`, 'good'); if (tried.size >= 3) paint(true); };
    const paint = done => { v.cmds.replaceChildren(...Object.keys(PLANS).map(k => { const b = button(PLANS[k].name, () => go(k)); b.setAttribute('aria-pressed', tried.has(k)); return b; }), ...(done ? [button('I have seen enough', () => finish(), 'btn go')] : [])); }; paint(); B.S.cheat = () => (v.cmds.querySelector('.go') || [...v.cmds.children].find(b => b.getAttribute('aria-pressed') !== 'true'))?.click();
    B.tell(v, 'Choose at least three plans, one after another.'); await over; B.S.cheat = null; B.blow(true); B.tell(v, p.after, 'good'); await B.next(v); return 'free';
  },

  /** Release a population and watch which kind grows. Costs no hearts. */
  async marsh(p) {
    const v = B.layout(p.ask), g = p.grid, out = el('div'), tried = new Set(); let finish, busy = false; const over = new Promise(ok => { finish = ok; }); v.main.append(gridView(g), out);
    const show = (s, y) => { out.innerHTML = `<p class="note">After ${y} season${y === 1 ? '' : 's'}</p>` + bars([[`${p.names?.[0] || g.rows[0] + 's'} in 100`, Math.round(s * 100)], [`${p.names?.[1] || g.rows[1] + 's'} in 100`, 100 - Math.round(s * 100)]], 0, 100); };
    const go = async s0 => { if (busy) return; busy = true; let s = s0; show(s, 0); for (let y = 1; y <= 60; y++) { s = season(g, s, p.speed || .2); if (y % 4 === 0) { show(s, y); await new Promise(r => setTimeout(r, 45)); } } tried.add(s0); busy = false; sfx('step'); B.tell(v, `It began with ${Math.round(s0 * 100)} in 100 and settled near **${Math.round(s * 100)} in 100**. ${tried.size < 2 ? 'Now begin somewhere else.' : ''}`, 'good'); if (tried.size >= 2) paint(true); };
    const paint = done => { v.cmds.replaceChildren(...p.starts.map(s => button(`Begin with ${Math.round(s * 100)} in 100`, () => go(s))), ...(done ? [button('I see the pattern', () => finish(), 'btn go')] : [])); }; paint(); B.S.cheat = () => { if (!busy) (v.cmds.querySelector('.go') || v.cmds.children[tried.size])?.click(); };
    B.tell(v, `Choose how many ${(p.names?.[0] || g.rows[0] + 's').toLowerCase()} there are at the start.`); await over; B.S.cheat = null; B.blow(true); B.tell(v, p.after, 'good'); await B.next(v); return 'free';
  },

  /** Play against someone who studies your habits, or who answers in kind. Costs no hearts. */
  async duel(p) {
    const v = B.layout(p.ask), n = p.rounds, sc = el('div', 'score'), log = el('p', 'log'); v.main.append(sc, log); let i = 0, me = 0, they = 0, guessed = 0, marks = ''; const past = []; let finish; const over = new Promise(ok => { finish = ok; });
    const paint = () => { sc.innerHTML = `<span>Round <b>${Math.min(i + 1, n)}</b>${p.hidden ? '' : ` of ${n}`}</span><span>You: <b>${tidy(me)}</b></span><span>${esc(p.foe)}: <b>${tidy(they)}</b></span>`; log.textContent = marks; };
    const guess = () => { // what does this player usually do after their last move?
      const c = [0, 0, 0], last = past[past.length - 1]; past.forEach((m, k) => { c[m] += .5; if (k && past[k - 1] === last) c[m] += 1.5; if (k > past.length - 4) c[m] += .3; }); const top = Math.max(...c), best = [0, 1, 2].filter(x => c[x] === top); return best[Math.floor(Math.random() * best.length)];
    };
    const play = (x, rolled) => {
      if (i >= n) return; let y;
      if (p.mode === 'reader') { const g = guess(); y = (g + 1) % 3; if (g === x) guessed++; const w = x === y ? 0 : x === (y + 1) % 3 ? 1 : -1; me += w; they -= w; marks += w > 0 ? '\u25CF' : w < 0 ? '\u25CB' : '\u00B7'; B.tell(v, `${rolled ? 'The die says ' : 'You: '}**${p.moves[x]}**. ${p.foe}: **${p.moves[y]}**. ${w > 0 ? 'Your point.' : w < 0 ? 'Their point.' : 'No point.'}`, w > 0 ? 'good' : w < 0 ? 'bad' : ''); }
      else { y = past.length ? past[past.length - 1] : 0; const a = [[3, 1], [4, 2]][x][y], b = [[3, 1], [4, 2]][y][x]; me += a; they += b; marks += x ? '\u25CB' : '\u25CF'; B.tell(v, `You: **${p.moves[x]}**. ${p.foe}: **${p.moves[y]}**. You get ${a} and ${p.foe} gets ${b}.`); }
      past.push(x); i++; sfx('step'); paint(); if (i >= n) finish();
    };
    v.cmds.replaceChildren(...p.moves.map((m, k) => button(m, () => play(k))), ...(p.die ? [button('Roll the die', () => play(Math.floor(Math.random() * 3), true), 'btn go')] : [])); B.S.cheat = () => v.cmds.children[p.die ? 3 : 0]?.click();
    paint(); if (p.lead) B.tell(v, p.lead); await over; B.S.cheat = null; const r = p.done({ me, they, guessed, n, past });
    B.blow(!!r.ok); B.tell(v, r.say, r.ok ? 'good' : ''); if (!r.ok && p.again) { await B.next(v, 'Play again'); return this.duel(p); } await B.next(v); return 'free';
  },
});
