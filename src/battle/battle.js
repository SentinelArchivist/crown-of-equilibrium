// Turn-based battles. Every foe is a puzzle, and every blow is a piece of correct reasoning.
import { $, el, rich, button, panel } from '../engine/ui.js';
import { gridView, num } from './gridview.js';
import { sfx, music } from '../engine/audio.js';
import { foe, person, backdrop } from '../engine/art.js';
import { moreKinds } from './more.js';
import { voteKinds } from './votes.js';
import { mirrorKinds } from './mirror.js';
import { bestRows, bestCols, dominates, dominatedOptions, eliminate, pureEquilibria, rowPay, colPay } from '../theory/solver.js';
import { record } from '../learning/skills.js';
import { state, save } from '../state.js';

const HEARTS = 4;
export const scene = { on: false, foe: 'imp', biome: 'field', shake: 0, flash: 0, lunge: 0, dead: 0, t: 0 };
let S = null; // the current battle
export const puzzle = () => S && { name: S.name, strict: S.strict, cheat: S.cheat }; // for playtest notes and the robot player
const box = (v, r, c) => v.main.querySelectorAll('.grid tbody tr')[r]?.querySelectorAll('td')[c];

/* ---------- wording ---------- */
const cap = s => s[0].toUpperCase() + s.slice(1);
const gets = (w, n) => (w === 'You' ? `you get ${num(n)}` : `${w} gets ${num(n)}`);
const name = w => (w === 'You' ? 'you' : w);
const whoOf = g => g.who || ['Row', 'Col'];
/** Joins a list in words, with a comma before the last item when there are three or more. */
export const list = l => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')}, and ${l[l.length - 1]}`);
const low = w => name(w).replace(/^(The|Your) /, s => s.toLowerCase());
/** Says whose numbers are whose, and where to look for each player's best one. */
export const starTip = g => { const [a, b] = whoOf(g).map(low), them = x => (x === 'you' ? 'you' : 'them'); return `**Gold** numbers belong to ${a}. In each *column*, tap the best one for ${them(a)}. **Blue** numbers belong to ${b}. In each *row*, tap the best one for ${them(b)}.`; };

/** Proof that option `b` is beaten by another, or the reason it is not. `ties` lets "never worse, sometimes better" count. */
export function strikeReason(g, side, b, rows, cols, ties = false) {
  const mine = side === 'row' ? rows : cols, others = side === 'row' ? cols : rows, w = whoOf(g), me = w[side === 'row' ? 0 : 1], they = w[side === 'row' ? 1 : 0];
  const label = side === 'row' ? g.rows : g.cols, their = side === 'row' ? g.cols : g.rows, pay = (o, x) => (side === 'row' ? rowPay(g, o, x) : colPay(g, x, o));
  let by = mine.find(a => a !== b && dominates(g, side, a, b, rows, cols) === 'strict'), tie = false;
  if (by === undefined && ties) { by = mine.find(a => a !== b && dominates(g, side, a, b, rows, cols) === 'weak'); tie = by !== undefined; }
  if (by !== undefined) return { ok: true, by, tie, text: `Whatever ${name(they)} ${they === 'You' ? 'do' : 'does'}, **${label[by]}** ${tie ? 'is never worse than' : 'beats'} **${label[b]}** for ${name(me)}: ${list(others.map(x => `${num(pay(by, x))} ${pay(by, x) === pay(b, x) ? 'ties with' : 'over'} ${num(pay(b, x))}`))}.${tie ? ' There is a tie, so this step counts only because ties are allowed here.' : ''}` };
  const rivals = mine.filter(k => k !== b);
  if (!rivals.length) return { ok: false, text: `**${label[b]}** is the only option left. There is nothing to beat it.` };
  return { ok: false, text: `**${label[b]}** is not beaten. ${rivals.map(a => { const x = others.find(k => pay(b, k) > pay(a, k)) ?? others.find(k => pay(b, k) >= pay(a, k)); return pay(b, x) > pay(a, x) ? `Against ${their[x]} it gives ${num(pay(b, x))}, more than **${label[a]}** (${num(pay(a, x))}).` : `Against ${their[x]} it ties with **${label[a]}** at ${num(pay(b, x))}.`; }).join(' ')}` };
}
/** The whole crossing-out story, step by step. */
function chainStory(g, ties) {
  let R = g.rows.map((_, i) => i), C = g.cols.map((_, i) => i); const out = [];
  for (const s of eliminate(g, { weak: ties }).steps) { out.push(strikeReason(g, s.who, s.option, R, C, ties).text); if (s.who === 'row') R = R.filter(x => x !== s.option); else C = C.filter(x => x !== s.option); }
  return out;
}
/** Why a box is not where the players end up. */
export function boxReason(g, r, c) {
  const w = whoOf(g), br = bestRows(g, c), bc = bestCols(g, r);
  if (!br.includes(r)) return `The players would not stay there. ${cap(name(w[0]))} could switch to **${g.rows[br[0]]}** and go from ${num(rowPay(g, r, c))} to ${num(rowPay(g, br[0], c))}.`;
  if (!bc.includes(c)) return `The players would not stay there. ${cap(name(w[1]))} could switch to **${g.cols[bc[0]]}** and go from ${num(colPay(g, r, c))} to ${num(colPay(g, r, bc[0]))}.`;
  return `Neither ${name(w[0])} nor ${name(w[1])} can do better by switching alone.`;
}

/* ---------- frame ---------- */
function hud() {
  $('foeName').textContent = S.name; $('foeHp').innerHTML = Array.from({ length: S.max }, (_, i) => `<i class="${i < S.hp ? 'on' : ''}"></i>`).join(''); $('foeHp').setAttribute('aria-label', `${S.hp} of ${S.max} steps left`);
  $('shield').textContent = S.shield === null ? '' : S.shield > 0 ? `Shield ${'\u25C6'.repeat(S.shield)}` : 'Shield broken!'; $('shield').setAttribute('aria-label', $('shield').textContent);
  $('hearts').textContent = '\u2665'.repeat(S.hearts) + '\u2661'.repeat(HEARTS - S.hearts); $('hearts').setAttribute('aria-label', `${S.hearts} of ${HEARTS} hearts`);
}
function layout(question) {
  const b = $('battle'); b.replaceChildren(); b.scrollTop = 0;
  const ask = el('p', 'ask', rich(question || '')), msg = el('p', 'msg'), main = el('div'), cmds = el('div', 'cmds'); msg.setAttribute('role', 'status');
  const top = el('div', 'askrow'); top.append(ask); if (S?.past.length) top.append(button('Look back', () => lookBack(), 'small'));
  b.append(top, main, msg, cmds); return { ask, msg, main, cmds };
}
/** Keeps a picture of each finished step, so that nobody has to remember a grid from an earlier screen. */
function remember(v) {
  const parts = [...v.main.querySelectorAll('.gridbox, .threebox, .turns, .score, .log, .crowd, .shown, .plots')]; if (!parts.length) return;
  const nodes = parts.map(n => { const c = n.cloneNode(true); for (const b of c.querySelectorAll('button')) { const s = el('span', '', b.innerHTML); b.replaceWith(s); } return c; }), ask = v.ask.innerHTML, last = S.past[S.past.length - 1];
  const now = { ask, say: v.msg.innerHTML, nodes, key: nodes.map(n => n.textContent).join('|') }; if (last && last.ask === ask && last.key === now.key) S.past.pop(); S.past.push(now); S.past = S.past.slice(-8);
}
const lookBack = () => panel('Earlier in this battle', b => { for (const x of [...S.past].reverse()) { const d = el('div', 'past'); d.append(el('p', '', `<b>${x.ask}</b>`), ...x.nodes.map(n => n.cloneNode(true)), el('p', 'note', x.say)); b.append(d); } }, ['Back to the battle']);
const tell = (v, text, kind = '') => { v.msg.className = 'msg ' + kind; v.msg.innerHTML = rich(text); v.msg.scrollIntoView({ block: 'nearest' }); };
const focus = root => root.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
function blow(strong) { scene.lunge = 1; scene.flash = 1; if (strong) scene.shake = 1; sfx(strong ? 'shatter' : 'hit'); }

/** A wrong move costs a heart. Running out never costs progress: you regroup and the answer is explained. */
async function hurt(phase) {
  S.slips++; phase.slipped = true; S.hearts--; scene.shake = 1; sfx('bad'); hud();
  if (S.hearts > 0) return false;
  if (S.strict) { // a mastery fight: no guessing through. Learn from the slip, then face fresh puzzles.
    await panel(`${S.name} raises a hand`, b => { b.append(el('p', '', rich('\u201cNot yet. Look at this one with me, then we begin again with fresh puzzles.\u201d'))); if (phase.why) b.append(el('p', 'model', rich(phase.why))); b.append(el('p', 'note', 'You may also leave, read your Notebook, and practice with doubtlings.')); }, ['Begin again']);
    S.restart(); return new Promise(() => {}); // the old fight stops here
  }
  await panel('You fall back and catch your breath', b => { b.append(el('p', '', rich('Nothing is lost. Let us look at it slowly.'))); if (phase.why) b.append(el('p', '', rich(phase.why))); }, ['Try again']);
  S.hearts = HEARTS; hud(); return true;
}
const next = (v, label = 'Continue') => new Promise(ok => { v.cmds.replaceChildren(button(label, () => { remember(v); ok(); }, 'btn go')); focus(v.cmds); v.cmds.scrollIntoView({ block: 'nearest' }); });
const hinter = (v, phase) => { let n = 0; const h = phase.hints || []; return h.length ? button('Hint', () => { tell(v, h[Math.min(n, h.length - 1)]); if (n++ >= 1) phase.slipped = true; }) : null; };

/* ---------- the kinds of step ---------- */
const KINDS = {
  /** Teaching between blows. */
  async tell(p) { const v = layout(p.title || ''); if (p.grid) v.main.append(gridView(p.grid, p.view)); if (p.node) v.main.append(p.node()); tell(v, p.text); await next(v); return 'free'; },
  /** Tap the right box. */
  async cell(p) {
    const v = layout(p.ask); await new Promise(ok => {
      const paint = () => { v.main.replaceChildren(gridView(p.grid, { pick: 'cell', on: async (r, c) => { if (r === p.target[0] && c === p.target[1]) { v.main.replaceChildren(gridView(p.grid, { mark: [r, c] })); ok(); } else { tell(v, (p.wrong && p.wrong(r, c)) || `That box is where ${name(whoOf(p.grid)[0])} ${whoOf(p.grid)[0] === 'You' ? 'choose' : 'chooses'} **${p.grid.rows[r]}** and ${name(whoOf(p.grid)[1])} chooses **${p.grid.cols[c]}**.`, 'bad'); await hurt(p); } } })); };
      paint(); S.cheat = () => box(v, ...p.target)?.querySelector('button')?.click(); const h = hinter(v, p); if (h) v.cmds.append(h);
    });
    blow(); tell(v, p.why, 'good'); await next(v);
  },
  /** Choose one answer. Each wrong answer explains its own mistake. */
  async pick(p) {
    const v = layout(p.ask); if (p.grid) v.main.append(gridView(p.grid, p.view)); if (p.node) v.main.append(p.node());
    const o = el('div', 'opts'); v.main.append(o); const order = p.keep ? p.options : [...p.options].sort(() => Math.random() - .5);
    await new Promise(ok => { for (const x of order) o.append(button(x.t, async b => { if (x.ok) { b.classList.add('yes'); for (const k of o.children) k.disabled = true; tell(v, x.say || p.why, 'good'); ok(); } else { b.classList.add('no'); b.disabled = true; tell(v, x.say, 'bad'); await hurt(p); } })); S.cheat = () => o.children[order.findIndex(x => x.ok)]?.click(); const h = hinter(v, p); if (h) v.cmds.append(h); focus(o); });
    blow(); await next(v);
  },
  /** With the other side's choice held still, tap the better number. */
  async reply(p) {
    const g = p.grid, w = whoOf(g), row = p.side === 'row', me = w[row ? 0 : 1], they = w[row ? 1 : 0], held = (row ? g.cols : g.rows)[p.given], best = row ? bestRows(g, p.given) : bestCols(g, p.given);
    p.why ||= `Hold ${name(they)} still at **${held}** and compare only ${me === 'You' ? 'your' : me + '\u2019s'} numbers there.`;
    const v = layout(p.ask || `Suppose ${name(they)} ${they === 'You' ? 'choose' : 'chooses'} ${held}. Tap ${me === 'You' ? 'your' : me + '\u2019s'} better number.`), stars = S.starGrid === g ? S.stars : (S.starGrid = g, S.stars = new Set());
    const inPlay = (r, c) => (row ? c : r) === p.given; S.cheat = () => box(v, row ? best[0] : p.given, row ? p.given : best[0])?.querySelectorAll('button')[row ? 0 : 1]?.click();
    await new Promise(ok => v.main.append(gridView(g, { pick: 'number', side: p.side, stars, look: inPlay, on: async (s, r, c) => {
      if (!inPlay(r, c)) { tell(v, `That number belongs to a different choice by ${name(they)}. Look only where ${name(they)} ${they === 'You' ? 'choose' : 'chooses'} **${held}**.`, 'bad'); await hurt(p); return; }
      if (!best.includes(row ? r : c)) { const b = best[0]; tell(v, `There ${gets(me, row ? rowPay(g, r, c) : colPay(g, r, c))}. The other choice gives ${num(row ? rowPay(g, b, c) : colPay(g, r, b))}, which is higher.`, 'bad'); await hurt(p); return; }
      stars.add(`${p.side}:${r},${c}`); v.main.replaceChildren(gridView(g, { stars, look: inPlay })); ok();
    } })));
    blow(); tell(v, p.say || `Yes. When ${name(they)} ${they === 'You' ? 'choose' : 'chooses'} **${held}**, the best reply for ${name(me)} is **${(row ? g.rows : g.cols)[best[0]]}**. The star marks it.`, 'good'); await next(v);
  },
  /** Which of these grids fits? */
  async grids(p) {
    const v = layout(p.ask), o = el('div', 'grids'); v.main.append(o); S.cheat = () => o.children[p.ok]?.click();
    await new Promise(ok => p.grids.forEach((g, i) => { const b = el('button', 'btn'); b.type = 'button'; b.setAttribute('aria-label', `Grid ${i + 1}`); b.append(el('b', '', `Grid ${i + 1}`), gridView(g, { caption: false })); b.onclick = async () => { if (i === p.ok) { b.classList.add('yes'); for (const k of o.children) k.disabled = true; tell(v, p.say[i], 'good'); ok(); } else { b.classList.add('no'); b.disabled = true; tell(v, p.say[i], 'bad'); await hurt(p); } }; o.append(b); }));
    blow(); await next(v);
  },
  /** Put outcomes in order, best first. */
  async rank(p) {
    const v = layout(p.ask), o = el('div', 'opts'); v.main.append(o); let want = p.items.length; S.cheat = () => [...o.children].find(b => b.textContent === p.items.find(i => i.rank === want)?.t)?.click();
    await new Promise(ok => { for (const it of [...p.items].sort((a, b) => a.t.localeCompare(b.t))) o.append(button(it.t, async b => { if (it.rank === want) { b.innerHTML = `<b>${want}</b> &nbsp; ${rich(it.t)}`; b.classList.add('yes'); b.disabled = true; sfx('step'); tell(v, want > 1 ? `That is worth **${want}**. Next best?` : ''); if (--want === 0) ok(); } else { tell(v, it.say, 'bad'); await hurt(p); } })); focus(o); });
    blow(); tell(v, p.why, 'good'); await next(v);
  },
  /** Slide a dial until something is true. */
  async dial(p) {
    const v = layout(p.ask), d = el('div', 'dial'), i = el('input'), out = el('div'); i.type = 'range'; i.min = p.min; i.max = p.max; i.step = p.step; i.value = p.start; i.setAttribute('aria-label', p.label); d.append(el('label', '', rich(p.label)), i); v.main.append(d, out);
    const paint = () => { out.innerHTML = p.draw(+i.value); }; i.oninput = paint; paint(); S.cheat = () => { for (let x = +p.min; x <= +p.max; x += +p.step) if (p.test(x) === true) { i.value = x; paint(); } v.cmds.querySelector('.go')?.click(); };
    await new Promise(ok => v.cmds.append(button('That is it', async () => { const m = p.test(+i.value); if (m === true) ok(); else { tell(v, m, 'bad'); await hurt(p); } }, 'btn go')));
    i.disabled = true; blow(); tell(v, p.why, 'good'); await next(v);
  },
  /**
   * The full fight. The player picks the tool: star best replies, cross out beaten options,
   * then declare where the players end up. The shield falls only to real proof.
   * p.chain: crossing out only, one step at a time.  p.ties: ties count.
   * p.open: the question is *whether* it can be solved. The buttons are the same whatever the answer is, and there is no shield, because its size would give the answer away.
   */
  async solve(p) {
    let g, stars, R, C, tool; const fixed = p.grid;
    const reset = () => {
      g = fixed || p.make(); stars = new Set(); R = g.rows.map((_, i) => i); C = g.cols.map((_, i) => i); tool = null; const e = eliminate(g, { weak: p.ties });
      S.shield = p.open ? null : p.chain ? e.steps.length : p.shield ?? 2;
      p.why = e.solved ? `${chainStory(g, p.ties).join(' ')} That leaves (${g.rows[e.rows[0]]}, ${g.cols[e.cols[0]]}).` : p.stuckSay || 'Test each option against every other. Each one does better against *something*, so none can be crossed out.';
    };
    reset(); hud(); const v = layout(p.ask || 'Where will two clear-headed players end up?');
    const strike = p.chain || p.chisel || state.tools.includes('chisel'); let done, hints = 0, stuck = false;
    const finished = new Promise(ok => { done = ok; });
    const crack = n => { if (S.shield !== null) S.shield = Math.max(0, S.shield - n); hud(); blow(n > 1 || S.shield === 0); };
    const off = () => ({ rowsOff: g.rows.map((_, i) => i).filter(i => !R.includes(i)), colsOff: g.cols.map((_, i) => i).filter(i => !C.includes(i)) });
    const cmd = n => [...v.cmds.children].find(b => b.dataset.id === n);
    const paint = () => {
      v.main.replaceChildren(gridView(g, { stars, ...off(), pick: { lens: 'number', chisel: 'head', end: 'cell' }[tool], on: MOVES[tool] }));
      const t = (id, label, say) => { const b = button(label, () => { tool = id; tell(v, say); paint(); }); b.dataset.id = id; b.setAttribute('aria-pressed', tool === id); return b; };
      const dead = button('It cannot be solved', () => MOVES.dead()); dead.dataset.id = 'dead';
      v.cmds.replaceChildren(...(p.chain || p.open ? [] : [t('lens', 'Best reply', starTip(g))]), ...(strike ? [t('chisel', 'Cross out', `Tap an option that is worse for its owner *whatever the other side does*.${p.ties ? ' Here, never better and sometimes worse is enough.' : ''}`)] : []), ...(p.open ? [dead] : []), t('end', 'Declare the end', 'Tap the box where both players will end up.'), button('Hint', () => hint()));
    };
    S.cheat = () => {
      const step = [false, true].flatMap(weak => (weak && !p.ties ? [] : ['row', 'col'].flatMap(w => dominatedOptions(g, w, { weak, rows: R, cols: C }).map(d => ({ w, o: d.option })))))[0];
      const open = R.length * C.length > 1, want = p.open && open && !step ? 'dead' : (p.chain || p.open ? open : S.shield > 0) ? 'chisel' : 'end';
      if (want === 'dead' || tool !== want) return cmd(want)?.click();
      if (want === 'chisel') return (step.w === 'col' ? v.main.querySelectorAll('thead th')[step.o] : v.main.querySelectorAll('tbody th')[step.o])?.querySelector('button')?.click();
      const e = pureEquilibria(g), [r, c] = e.find(([a, b]) => R.includes(a) && C.includes(b)) || e[0]; box(v, r, c)?.querySelector('button')?.click();
    };
    const hint = () => {
      const s = ['row', 'col'].flatMap(w => dominatedOptions(g, w, { weak: p.ties, rows: R, cols: C }).map(d => ({ w, ...d })))[0], w = whoOf(g), lab = s && (s.w === 'row' ? g.rows : g.cols);
      const h = [strike ? 'Look for an option that loses against *every* choice still standing.' : `Pick one column. Which gold number there is best for ${low(w[0])}?`, s ? `Look at ${name(w[s.w === 'row' ? 0 : 1])}\u2019s options, one ${s.w === 'row' ? 'column' : 'row'} at a time. Compare **${lab[s.option]}** with **${lab[s.by]}**.` : p.open ? 'Test each option against every other. Does each one do better against something?' : 'Star the best reply in each column and each row.', p.why];
      tell(v, h[Math.min(hints, 2)]); if (hints++ >= 1) p.slipped = true;
    };
    const fail = async text => { tell(v, text, 'bad'); if (await hurt(p) && !fixed) { reset(); hud(); hints = 0; tell(v, 'A fresh grid. Take your time.'); } paint(); };
    const MOVES = {
      async lens(s, r, c) {
        const w = whoOf(g), best = s === 'row' ? bestRows(g, c, R) : bestCols(g, r, C), k = `${s}:${r},${c}`;
        if (stars.has(k)) return tell(v, 'You have already starred that one.');
        if (!best.includes(s === 'row' ? r : c)) return fail(s === 'row' ? `If ${name(w[1])} chooses **${g.cols[c]}**, ${gets(w[0], rowPay(g, r, c))} here but ${num(rowPay(g, best[0], c))} with **${g.rows[best[0]]}**.` : `If ${name(w[0])} ${w[0] === 'You' ? 'choose' : 'chooses'} **${g.rows[r]}**, ${gets(w[1], colPay(g, r, c))} here but ${num(colPay(g, r, best[0]))} with **${g.cols[best[0]]}**.`);
        stars.add(k); crack(1); tell(v, `A best reply. ${S.shield ? 'The shield cracks.' : 'The shield is broken: you may declare the end.'}`, 'good'); paint();
      },
      async chisel(s, i) {
        const why = strikeReason(g, s, i, R, C, p.ties); if (!why.ok) return fail(why.text);
        if (s === 'row') R = R.filter(x => x !== i); else C = C.filter(x => x !== i);
        crack(p.chain ? 1 : 2); tell(v, why.text, 'good'); paint();
      },
      async dead() {
        if (R.length * C.length === 1) return fail('Only one box is left standing, so this grid *is* solved. Declare it.');
        const s = ['row', 'col'].flatMap(w => dominatedOptions(g, w, { weak: p.ties, rows: R, cols: C }).map(d => ({ w, ...d })))[0];
        if (s) return tell(v, `You may be right, but it is too early to say. At least one option can still be crossed out. Cut everything that can go, and then decide.${p.ties ? ' Remember that here a tie counts: never better and sometimes worse is enough.' : ''}`);
        stuck = true; done();
      },
      async end(r, c) {
        if (p.chain || p.open) { if (R.length * C.length > 1) return tell(v, `Several boxes are still standing. Keep crossing out${p.open ? ', or say that it cannot be solved' : ''}.`); }
        else if (S.shield > 0) return tell(v, 'The shield holds. Show your reasoning first: star best replies' + (strike ? ' or cross out a beaten option.' : '.'));
        const good = p.chain || p.open ? r === R[0] && c === C[0] : pureEquilibria(g).some(([a, b]) => a === r && b === c); if (!good) return fail(boxReason(g, r, c));
        v.main.replaceChildren(gridView(g, { stars, mark: [r, c], ...off() })); done();
      },
    };
    paint(); if (p.lead) tell(v, p.lead); await finished; S.shield = null; hud(); blow(true); S.cheat = null;
    if (stuck) tell(v, p.stuckSay || p.why, 'good');
    else { const [r, c] = p.chain || p.open ? [R[0], C[0]] : pureEquilibria(g)[0]; tell(v, (p.after && p.after(g)) || `**${g.rows[r]}, ${g.cols[c]}.** ${boxReason(g, r, c)}`, 'good'); }
    await next(v);
    if (p.then) { const more = p.then(g); if (more) await run(more); }
  },
};
const tools = {
  get S() { return S; }, starTip, layout, tell, hurt, next, blow, hud, hinter, box, name, whoOf,
};
Object.assign(KINDS, moreKinds(tools), voteKinds(tools), mirrorKinds(tools));
async function run(phase) {
  const p = { ...phase }; S.phase = p; S.shield = null; hud();
  S.cheat = null; const mine = S, free = await KINDS[p.k](p); if (mine.over) return;
  if (free !== 'free') { if (p.skill) record(p.skill, !p.slipped); }
}

/** Runs a battle. Resolves to { won, slips }. */
export async function battle(cfg, setMode) {
  const make = cfg.phases; if (typeof make === 'function') cfg = { ...cfg, phases: make() };
  const steps = cfg.phases.filter(p => p.k !== 'tell').length;
  S = { name: cfg.name, max: steps, hp: steps, hearts: HEARTS, slips: 0, shield: null, stars: new Set(), past: [], over: false, strict: !!cfg.strict };
  Object.assign(scene, { on: true, foe: cfg.foe, biome: cfg.biome || 'field', shake: 0, flash: 0, lunge: 0, dead: 0 });
  setMode('battle'); music('battle'); hud();
  const leave = new Promise(ok => { S.leave = () => { S.over = true; ok('left'); }; });
  const again = new Promise(ok => { S.restart = () => { S.over = true; ok('again'); }; });
  const fight = (async () => {
    if (cfg.intro && !cfg.retry) { const v = layout(cfg.name); tell(v, cfg.intro); await next(v, 'Begin'); }
    const mine = S;
    for (const p of cfg.phases) { if (mine.over) return 'left'; await run(p); if (mine.over) return 'left'; if (p.k !== 'tell') { S.hp--; hud(); } }
    return 'won';
  })();
  const end = await Promise.race([fight, leave, again]);
  if (end === 'again') return battle({ ...cfg, phases: make, retry: true }, setMode);
  if (end === 'won') {
    scene.dead = .01; sfx('win'); const gain = cfg.insight ?? 10 + Math.max(0, 5 - S.slips); state.insight += gain; save();
    const v = layout(`${cfg.name} is answered!`); tell(v, `${cfg.outro || 'Clear thinking wins.'} You gain **${gain} insight**.`); await next(v);
  }
  scene.on = false; $('battle').replaceChildren(); setMode('world');
  return { won: end === 'won', slips: S.slips };
}
export const leaveBattle = () => S?.leave?.();

export function drawBattle(g, W, H, dt) {
  const s = scene, calm = state.settings.calm; s.t += dt; for (const k of ['shake', 'flash', 'lunge']) s[k] = Math.max(0, s[k] - dt / 380); if (s.dead) s.dead = Math.min(1, s.dead + dt / 900);
  g.drawImage(backdrop(s.biome, W, H), 0, 0); const floor = Math.round(H * .86), j = calm ? 0 : Math.round(Math.sin(s.t / 28) * 3 * s.shake), bob = calm ? 0 : Math.round(Math.sin(s.t / 420) * 1.6);
  const size = Math.min(64, H - 16), fx = Math.round(W * .32 - size / 2);
  g.fillStyle = 'rgba(15,8,30,.35)'; g.fillRect(fx + 8, floor - 3, size - 16, 5);
  g.globalAlpha = 1 - s.dead; if (s.flash > .55 && !calm) g.globalAlpha = .45; g.drawImage(foe(s.foe), fx + j, floor - size + bob + Math.round(s.dead * 12), size, size); g.globalAlpha = 1;
  const hx = Math.round(W * .74 - (calm ? 0 : Math.sin(s.lunge * Math.PI) * 26)); g.fillStyle = 'rgba(15,8,30,.35)'; g.fillRect(hx + 4, floor - 2, 24, 4); g.drawImage(person('hero', 'left', s.lunge > .3 ? 1 : 0), hx, floor - 40, 32, 40);
  if (s.lunge > .25 && s.lunge < .8) { g.fillStyle = '#fff6c9'; for (let i = 0; i < 9; i++) g.fillRect(fx + size - 14 - i * 3, floor - size + 12 + i * 4, 5, 2); }
}
