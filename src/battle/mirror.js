// Battle steps for the Mirror Tower: bending the two curves, and being led in a circle. Neither costs hearts.
import { el, rich, esc, button } from '../engine/ui.js';
import { sfx } from '../engine/audio.js';
import { PAIRS, LOTTERIES, weigh, feel, chooses, likeMost } from '../theory/prospect.js';

const n = x => Math.abs(x).toLocaleString('en-US'), odds = p => (p % 10 ? `${p} in 1,000` : `${p / 10} in 100`);
/** An option in words: "Win 3,000 coins for sure", or "An 80 in 100 chance to win 4,000 coins". */
export const option = ([x, p]) => (p === 1000 ? `${x < 0 ? 'Lose' : 'Win'} ${n(x)} coins for sure` : `${/^8/.test(odds(p)) ? 'An' : 'A'} ${odds(p)} chance to ${x < 0 ? 'lose' : 'win'} ${n(x)} coins`);
export const lottery = k => { const [x, t] = LOTTERIES[k]; return t === 100 ? `Win ${x} coins on every ticket` : `Win ${x} coins on tickets 1 to ${t} of 100`; };
/** The two options of one pair, the player's own choice, and what most people chose. */
export function shown(key, mine) {
  const p = PAIRS[key], w = el('div', 'shown'), of = i => (i === p.most ? p.share : 100 - p.share);
  if (p.start) w.append(el('p', 'note', `You have just been given ${n(p.start)} coins. Then:`));
  [p.a, p.b].forEach((o, i) => { const d = el('div', 'true' + (mine === i ? ' mine' : '')); d.innerHTML = `<i style="width:${of(i)}%"></i><span><b>${esc(option(o))}</b><small>Chosen by ${of(i)} of every 100 people${mine === i ? ', <em>and by you</em>' : ''}</small></span>`; w.append(d); });
  w.append(el('p', 'note', `The bars show how many chose each one, in a study of ${p.of} people.`)); return w;
}
/** A small plot. f gives the height for x; both axes run over the given range and cross at their true zero. */
function plot(title, f, [x0, x1], [y0, y1], labels, straight) {
  const W = 150, H = 104, X = x => 8 + (x - x0) / (x1 - x0) * (W - 16), Y = y => H - 8 - (y - y0) / (y1 - y0) * (H - 16), path = g => Array.from({ length: 61 }, (_, i) => x0 + (x1 - x0) * i / 60).map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(g(x)).toFixed(1)}`).join('');
  const d = el('div', 'plot'); d.innerHTML = `<b>${esc(title)}</b><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><path d="M${X(x0)} ${Y(0)}H${X(x1)}M${X(0)} ${Y(y0)}V${Y(y1)}" class="axis"/><path d="${path(straight)}" class="plain"/><path d="${path(f)}" class="curve"/></svg><span class="note">${esc(labels)}</span>`; return d;
}
export function curves(bend, fade, pain = 2) {
  const w = el('div', 'plots'), top = feel(100, fade), scale = x => feel(x, fade, pain) / top * 100;
  w.append(plot('Chances', p => weigh(p, bend), [0, 1], [0, 1], 'Across: the true chance. Up: how it feels.', p => p), plot('Coins', scale, [-100, 100], [-100 * pain, 100], 'Across: coins lost or won. Up: how it feels.', x => x)); return w;
}

export const mirrorKinds = B => ({
  /** Bend the two curves until they choose as most people did. */
  async curve(p) { // the sliders and the score stay in sight while the curves and the table scroll beneath them
    const v = B.layout(p.ask), names = p.names, top = el('div'), tally = el('p', 'tally'), dials = el('div'), out = el('div'), pinned = el('div', 'pinned'); pinned.append(dials, tally); v.main.append(pinned, top, out); let set = { bend: 0, fade: 0 }, finish; const over = new Promise(ok => { finish = ok; }), inputs = {};
    const paint = () => {
      top.replaceChildren(curves(set.bend, set.fade)); let hit = 0;
      const rows = Object.entries(PAIRS).map(([k, pair]) => { const c = chooses(pair, set.bend, set.fade), good = c === pair.most; if (good) hit++; const say = i => (i === null ? 'either' : names[k][i]); return `<tr><td>${say(c)} <b class="${good ? 'ok' : 'no'}">${good ? '\u2713' : '\u2717'}</b></td><td>${say(pair.most)}</td><td>${p.mine?.[k] === undefined ? '\u2013' : say(p.mine[k])}</td></tr>`; }).join('');
      out.innerHTML = `<table class="grid fits"><thead><tr><th>This shape picks</th><th>Most people</th><th>You</th></tr></thead><tbody>${rows}</tbody></table>`;
      const mine = p.mine ? Object.keys(PAIRS).filter(k => chooses(PAIRS[k], set.bend, set.fade) === p.mine[k]).length : null; tally.innerHTML = rich(`Agrees with most people: **${hit} of 6**.${mine === null ? '' : ` With you: **${mine}**.`}`); tally.classList.toggle('all', hit === 6); v.msg.textContent = hit === 6 ? 'All six pairs fit.' : ''; // set quietly, so that the page does not jump while a slider moves
      done.disabled = hit < 6;
    };
    const done = button('It chooses like most people', () => finish(), 'btn go');
    for (const [k, label] of [['bend', 'Blow up tiny chances'], ['fade', 'Let each extra coin matter less']]) { const d = el('div', 'dial'), i = el('input'); i.type = 'range'; i.min = 0; i.max = 10; i.value = 0; i.setAttribute('aria-label', label); i.oninput = () => { set[k] = +i.value; paint(); }; inputs[k] = i; d.append(el('label', '', label), i); dials.append(d); }
    v.cmds.replaceChildren(done); B.S.cheat = () => { if (!likeMost(set.bend, set.fade)) { inputs.bend.value = 6; inputs.bend.oninput(); inputs.fade.value = 4; inputs.fade.oninput(); } else done.click(); };
    paint(); await over; B.S.cheat = null; for (const i of Object.values(inputs)) i.disabled = true; B.blow(true); B.tell(v, p.after, 'good'); await B.next(v); return 'free';
  },

  /** Someone whose likes go in a circle keeps paying a coin to trade, and gets nowhere. */
  async pump(p) {
    const v = B.layout(p.ask), box = el('div', 'score'), log = el('p', 'log'); log.style.letterSpacing = 0; v.main.append(box, log); const ring = ['a', 'b', 'c'], names = p.names; let i = 0, coins = 12, trades = 0, finish; const over = new Promise(ok => { finish = ok; });
    const paint = () => { box.innerHTML = `<span>You hold: <b>${esc(names[ring[i]])}</b></span><span>Coins: <b>${coins}</b></span><span>Trades: <b>${trades}</b></span>`; };
    const trade = () => { const from = names[ring[i]]; i = (i + 1) % 3; coins--; trades++; sfx('step'); paint(); log.textContent = `You liked ${names[ring[i]]} better than ${from}, so you paid 1 coin and traded.`; if (trades >= 3) stop.hidden = false; if (trades % 3 === 0) B.tell(v, `You are back where you began, holding ${names[ring[i]]}, with **${trades} fewer coins**.`, 'bad'); else B.tell(v, `And the peddler already holds something that you like better.`); if (coins === 0) finish(); };
    const stop = button('Stop trading', () => finish(), 'btn go'); stop.hidden = true; v.cmds.replaceChildren(button('Pay 1 coin to trade up', trade), stop); B.S.cheat = () => (stop.hidden ? v.cmds.children[0] : stop).click();
    paint(); B.tell(v, p.lead); await over; B.S.cheat = null; B.blow(true); B.tell(v, `You made ${trades} trades. Every one of them was an improvement, by your own lights, and you lost ${trades} coins. ${p.after}`, 'good'); await B.next(v); return 'free';
  },
});
