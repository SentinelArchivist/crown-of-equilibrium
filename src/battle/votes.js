// Battle steps for choosing together: ballots, the order of votes, points, and Arrow's shrinking group.
import { el, rich, esc, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { bars } from './more.js';
import { majority, backers, circle, champion, agenda, points, shift } from '../theory/votes.js';

const PLACES = ['1st', '2nd', '3rd', '4th', '5th'];
const list = l => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}`);
/** Everybody's ranking in one table. Each option keeps its own color. pair: dims the options that are not being compared. */
export function rankView({ voters, names }, { pair, move } = {}) {
  const box = el('div', `gridbox ranks${move ? ' movable' : ''}${voters[0].order.length > 3 ? ' four' : ''}`), t = el('table', 'grid'), n = voters[0].order.length; box.append(t);
  t.innerHTML = `<thead><tr><td class="none"></td>${PLACES.slice(0, n).map(p => `<th scope="col">${p}</th>`).join('')}${move ? '<td class="none"></td>' : ''}</tr></thead><tbody>${voters.map(v => `<tr><th class="who" scope="row">${esc(v.name)}</th>${[...v.order].map(x => `<td class="o-${x} ${pair && !pair.includes(x) ? 'dim' : ''}">${esc(names[x])}</td>`).join('')}</tr>`).join('')}</tbody>`;
  if (move) [...t.tBodies[0].rows].forEach((r, i) => { const d = el('td', 'moves'); for (const [by, sign, say] of [[-1, '\u25C0', 'up'], [1, '\u25B6', 'down']]) { const b = button(sign, () => move.on(i, by)); b.className = ''; b.dataset.m = `${i}${by}`; b.setAttribute('aria-label', `Move ${names[move.x]} ${say} on ${voters[i].name}\u2019s list`); b.disabled = shift(voters, i, move.x, by) === voters; d.append(b); } r.append(d); });
  return box;
}

export const voteKinds = B => ({
  /** Compare the options two at a time, counting heads, and see what the group prefers. */
  async ballot(p) {
    const q = p.make ? p.make() : p, { voters, names } = q, prs = q.pairs || [['a', 'b'], ['b', 'c'], ['c', 'a']], v = B.layout(p.ask), log = el('p', 'note'), won = [];
    p.why = `Count heads, one pair at a time. ${prs.map(([x, y]) => { const m = majority(voters, x, y); return m ? `Most people put **${names[m > 0 ? x : y]}** over ${names[m > 0 ? y : x]}` : `${names[x]} and ${names[y]} are tied`; }).join('. ')}.`;
    for (const [x, y] of prs) {
      const m = majority(voters, x, y), right = m > 0 ? 0 : m < 0 ? 1 : 2;
      v.ask.innerHTML = rich(p.title ? `${p.title} **${names[x]} or ${names[y]}?** Which one do more people put higher?` : `**${names[x]} or ${names[y]}?** Which one do more people put higher?`);
      v.main.replaceChildren(rankView(q, { pair: [x, y] }), log); if (!won.length) v.msg.textContent = '';
      await new Promise(ok => {
        const pickIt = async k => { if (k === right) return ok(); const a = backers(voters, x, y), b = backers(voters, y, x); B.tell(v, `Look only at those two. **${names[x]}** is higher for ${a.length ? list(a.map(z => z.name)) : 'nobody'}. **${names[y]}** is higher for ${b.length ? list(b.map(z => z.name)) : 'nobody'}.`, 'bad'); await B.hurt(p); };
        v.cmds.replaceChildren(button(names[x], () => pickIt(0)), button(names[y], () => pickIt(1)), button('A tie', () => pickIt(2)), B.hinter(v, Object.assign(p, { hints: ['Cover up every other option. For each person, which of the two comes first?', p.why] }))); B.S.cheat = () => v.cmds.children[right]?.click();
      });
      won.push(right === 2 ? `${names[x]} ties with ${names[y]}` : `${names[right ? y : x]} beats ${names[right ? x : y]}`); log.textContent = `So far: ${won.join('; ')}.`; sfx('step');
    }
    B.S.cheat = null; v.main.replaceChildren(rankView(q)); B.blow(true); v.ask.innerHTML = rich(p.title || 'Every pair has been voted on.');
    B.tell(v, `${won.map(w => `**${w}**`).join('. ')}. ${p.after || (circle(voters) ? 'It goes in a **circle**. Whatever the group picks, most people would rather have something else.' : champion(voters) ? `So **${names[champion(voters)]}** beats every other option, and here a majority vote gives a clear answer.` : '')}`, 'good'); v.cmds.replaceChildren(); await B.next(v);
  },

  /** Choose the order of the votes so that a given option wins. Costs no hearts. */
  async agenda(p) {
    const { voters, names, target } = p, v = B.layout(p.ask); v.main.append(rankView(p)); const orders = ['abc', 'bca', 'cab']; let finish; const over = new Promise(ok => { finish = ok; });
    const go = o => { const r = agenda(voters, o), line = r.steps.map(s => `${names[s.x]} against ${names[s.y]}: **${names[s.w]}** wins.`).join(' Then '), good = r.winner === target; sfx('step'); B.tell(v, `${line} ${good ? '' : `So the group ends with ${names[r.winner]}. Try another order.`}`, good ? 'good' : ''); if (good) finish(); };
    v.cmds.replaceChildren(...orders.map(o => button(`First ${names[o[0]]} against ${names[o[1]]}, and then ${names[o[2]]}`, () => go(o)))); const right = orders.findIndex(o => agenda(voters, o).winner === target); B.S.cheat = () => v.cmds.children[right]?.click();
    B.tell(v, p.lead || 'Each choice is an order of voting. The winner of the first vote meets the third option.'); await over; B.S.cheat = null; B.blow(true); B.tell(v, `${v.msg.innerText.trim()} ${p.after}`, 'good'); await B.next(v); return 'free';
  },

  /** Move one option about on people's lists until the points order of the other two changes. Costs no hearts. */
  async shift(p) {
    const { names, x } = p, v = B.layout(p.ask), rest = [...p.voters[0].order].filter(o => o !== x).sort(), lead = t => Math.sign(t[rest[0]] - t[rest[1]]), first = lead(points(p.voters)); let voters = p.voters, finish; const over = new Promise(ok => { finish = ok; });
    const say = t => { const s = lead(t); return s ? `**${names[rest[s > 0 ? 0 : 1]]}** is ahead of ${names[rest[s > 0 ? 1 : 0]]}.` : `${names[rest[0]]} and ${names[rest[1]]} are level.`; };
    const paint = () => { const t = points(voters), out = el('div'); out.innerHTML = bars(Object.keys(t).map(o => [names[o], t[o]]), 0, voters.length * 2); v.main.replaceChildren(rankView({ voters, names }, { move: { x, on } }), out); return t; };
    const on = (i, by) => { voters = shift(voters, i, x, by); const t = paint(); sfx('step'); const s = lead(t); B.tell(v, say(t), s && s !== first ? 'good' : ''); if (s && s !== first) finish(); };
    // The robot looks for the shortest way there.
    B.S.cheat = () => { const seen = new Set(), key = z => z.map(k => k.order).join(); const q = [[voters, null]]; for (const [z, step] of q) { const s = lead(points(z)); if (s && s !== first) return v.main.querySelector(`[data-m="${step}"]`)?.click(); if (seen.has(key(z))) continue; seen.add(key(z)); z.forEach((_, i) => { for (const by of [-1, 1]) { const n = shift(z, i, x, by); if (n !== z) q.push([n, step ?? `${i}${by}`]); } }); } };
    B.tell(v, `${say(paint())} Use the arrows to move only **${names[x]}**.`); await over; B.S.cheat = null; for (const b of v.main.querySelectorAll('button')) b.disabled = true;
    B.blow(true); B.tell(v, p.after, 'good'); await B.next(v); return 'free';
  },

  /** Arrow's proof as a machine: a group that decides everything always holds a smaller one that does. Costs no hearts. */
  async shrink(p) {
    const v = B.layout(p.ask), box = el('div', 'crowd'); v.main.append(box); let group = p.people.map((_, i) => i), finish; const over = new Promise(ok => { finish = ok; });
    const paint = () => { box.innerHTML = p.people.map((n, i) => `<span class="${group.includes(i) ? 'in' : ''}">${esc(n)}</span>`).join(''); };
    const split = () => { const half = Math.ceil(group.length / 2), a = group.slice(0, half), b = group.slice(half); group = Math.random() < .5 ? a : b; sfx('step'); paint(); B.tell(v, group.length > 1 ? `One of the two halves must decide everything by itself: **${list(group.map(i => p.people[i]))}**. That is a smaller group, so split it again.` : `Only **${p.people[group[0]]}** is left. One person decides everything.`, group.length > 1 ? '' : 'good'); if (group.length === 1) finish(); };
    v.cmds.replaceChildren(button('Split the group in two', split, 'btn go')); B.S.cheat = () => v.cmds.querySelector('.go')?.click(); paint(); B.tell(v, p.lead); await over; B.S.cheat = null; B.blow(true); B.tell(v, `${v.msg.innerText.trim()} ${p.after}`, 'good'); v.cmds.replaceChildren(); await B.next(v); return 'free';
  },
});
