// The Star-Forge table: change what the rulers value and watch the game itself change.
import { el, rich, button, panel } from '../engine/ui.js';
import { gridView } from '../battle/gridview.js';
import { nameSymmetric, pureEquilibria } from '../theory/solver.js';
import { symmetricGrid } from '../theory/generate.js';
import { sfx } from '../engine/audio.js';

const WHO = ['Aster', 'Vane'], NAMES = ['Race', 'Hold back'];
const TEXT = {
  dilemma: '**A prisoner\u2019s dilemma.** Racing is better for each, whatever the other does. Yet both would prefer that both held back.',
  push: '**Racing wins, and both are content.** Racing is better for each, and they do not even wish they had both held back.',
  trust: '**A problem of trust.** Each would hold back *if sure* the other will. If in doubt, each races. There are two possible endings.',
  chicken: '**A game of nerve.** Each wants to race only if the other backs down. Both racing is the worst ending of all.',
  restraint: '**Holding back wins.** It is better for each, whatever the other does.',
  mirrored: '**A back-to-front dilemma.** Holding back is better for each, yet both would prefer that both raced.',
  tie: '**On a knife edge.** Two values are exactly equal, so at least one ruler does not mind which they choose.',
};
export const LAB_START = { tempt: 9, hold: 7, race: 3, fooled: 1 };
/** Inspectors: if one side is seen racing, the other stops holding back at once, so nobody can be fooled. */
export const withInspectors = v => ({ ...v, tempt: v.race, fooled: v.race });
export function verdict(v, checked) {
  const g = symmetricGrid(checked ? withInspectors(v) : v, NAMES), ends = pureEquilibria(g).map(([r, c]) => (r === c ? (r ? 'both hold back' : 'both race') : r ? 'Vane races, Aster holds back' : 'Aster races, Vane holds back'));
  return { grid: { ...g, who: WHO }, kind: nameSymmetric(v), ends };
}
const DIALS = [['tempt', 'You race, they hold back'], ['hold', 'Both hold back'], ['race', 'Both race'], ['fooled', 'You hold back, they race']];

/** goal(values, mode, kind) returns true when the task is done. */
export function lab(title, task, goal, { modes = false, start = LAB_START } = {}) {
  return panel(title, (b, close) => {
    const v = { ...start }; let mode = 'none', solved = false;
    b.append(el('p', '', rich(task)));
    const box = el('div'), result = el('p'), done = button('Continue', () => close(true), 'btn go'); done.hidden = true; result.setAttribute('role', 'status');
    const dials = el('div');
    for (const [k, label] of DIALS) { const d = el('div', 'dial'), l = el('label', '', `<span>${label}</span><b>${v[k]}</b>`), i = el('input'); i.type = 'range'; i.min = 0; i.max = 10; i.value = v[k]; i.dataset.k = k; i.setAttribute('aria-label', label); i.oninput = () => { v[k] = +i.value; l.lastChild.textContent = i.value; paint(); }; d.append(l, i); dials.append(d); }
    const choose = el('div', 'row');
    if (modes) for (const [id, t] of [['none', 'No agreement'], ['promise', 'A promise'], ['check', 'A deal with inspectors']]) { const x = button(t, () => { mode = id; [...choose.children].forEach(c => c.setAttribute('aria-pressed', c === x)); paint(); }); x.setAttribute('aria-pressed', id === mode); choose.append(x); }
    function paint() {
      const r = verdict(v, mode === 'check'); box.replaceChildren(gridView(r.grid, { look: (i, j) => pureEquilibria(r.grid).some(([a, c]) => a === i && c === j) }));
      const ends = r.ends.length ? `Where clear-headed rulers can settle: **${r.ends.join('** or **')}**.` : 'There is no settled ending.';
      const note = mode === 'promise' ? ' The promise moved no numbers, so nothing changed.' : mode === 'check' ? ` If one races, the other sees it and races too, so nobody can be fooled. ${v.hold > v.race ? 'Holding back is now never the worse choice.' : ''}` : '';
      result.innerHTML = rich(`${mode === 'check' ? '' : TEXT[r.kind] + ' '}${ends}${note}`);
      if (!solved && goal(v, mode, r.kind)) { solved = true; sfx('good'); done.hidden = false; }
    }
    b.append(el('p', 'claim', '<span class="label model">This game\u2019s own model</span> The numbers are invented to explore with. They are not measurements.'), el('h3', '', 'What each ruler feels each ending is worth (0 to 10)'), dials, choose, box, result, done); paint();
  }, []);
}
