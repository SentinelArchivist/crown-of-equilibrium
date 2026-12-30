// Starts the game and joins the parts together.
import { $, el, rich, button, panel, say, ask, toast, initKeys, applySettings, closeLayer, repaintPortrait, esc, setNoteHook } from './engine/ui.js';
import { initInput, releaseAll } from './engine/input.js';
import { world, cam, initWorld, enter, update, draw, act, tapTile, placeName, refresh } from './engine/world.js';
import { repaint, kept } from './engine/art.js';
import { battle, drawBattle, leaveBattle, puzzle } from './battle/battle.js';
import { gridView, threeView } from './battle/gridview.js';
import { wake, music, sfx, setVolume } from './engine/audio.js';
import { load, state, save, reset, restore, saveText, storageWorks, has } from './state.js';
import { sender, isPhoneApple, isInstalled } from './share.js';
import { openNote, notesTab, notesText } from './notes.js';
import { VERSION_NAME } from './version.js';
import { SKILLS, dueCount } from './learning/skills.js';
import { rankView } from './battle/votes.js';
import { curves } from './battle/mirror.js';
import { CODEX, GRIDS, CROWNS, PLANS } from './content/codex.js';
import { EXERCISES } from './content/exercises.js';
import * as R from './content/regions.js';
import { TOOLS, claimHtml, explain, setFight } from './content/common.js';
import * as solver from './theory/solver.js';

const app = $('app'), screen = $('screen'), g = screen.getContext('2d');
let mode = 'title', scale = 3, W = 0, H = 0;
function setMode(m) {
  mode = m; app.dataset.mode = m; $('hud').hidden = $('controls').hidden = m !== 'world'; $('battle').hidden = m !== 'battle';
  for (const id of ['foeBar', 'hearts', 'leaveBtn']) $(id).hidden = m !== 'battle';
  noteButton();
  if (m === 'battle') $('toast').classList.remove('on');
  if (m === 'world') { music(world.map.music); goal(); } releaseAll(); resize();
}
const notesOn = () => state.settings.notes && mode !== 'title';
function noteButton() { $('noteBtn').hidden = !notesOn(); $('hud').classList.toggle('notes', notesOn()); }
/** Taking a note freezes the world, then lets it go on exactly as it was. */
function takeNote() {
  releaseAll(); const p = mode === 'battle' ? puzzle() : null, where = `${placeName()}${p ? `, battle with ${p.name}` : ''}. Goal: ${R.goal().replace(/\.$/, '')}`;
  openNote(where, () => { const was = world.busy; world.busy = true; return () => { world.busy = was; }; });
}
setNoteHook({ on: notesOn, open: takeNote });
const goal = () => { $('goal').textContent = R.goal(); };
function resize() {
  const b = $('stage').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 3), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h) return;
  screen.width = w; screen.height = h;
  scale = mode === 'battle' ? Math.max(1, Math.floor(Math.min(h / (b.width < 700 ? 112 : 84), w / 130))) : Math.max(1, Math.floor(Math.min(w, h) / (11 * 16)));
  W = Math.ceil(w / scale); H = Math.ceil(h / scale);
}
new ResizeObserver(resize).observe($('stage'));
const back = () => { if (document.visibilityState !== 'visible') return; repaint(); repaintPortrait(); resize(); };
document.addEventListener('visibilitychange', back); addEventListener('pageshow', back);

/** Story events run one at a time, and the world waits for them. */
async function run(fn) {
  if (world.busy) return; world.busy = true; world.path = []; releaseAll(); $('controls').classList.add('wait');
  try { await fn(); } catch (e) { console.error(e); closeLayer(); if (mode === 'battle') setMode('world'); toast('Something went wrong. Your progress is safe.'); }
  world.busy = false; $('controls').classList.remove('wait'); goal(); save();
}
const tests = {}; // used only by the robot player in tests/play.cjs
initWorld({ speed: () => tests.speed || 165, thingsFor: R.thingsFor, door: R.door, run, onEnter: id => { R.onEnter(id); music(world.map.music); goal(); toast(placeName()); } });
setFight(async cfg => battle(cfg, setMode));

/* ---------- menu ---------- */
const stars = n => '\u2605'.repeat(n) + '\u2606'.repeat(5 - n);
const TABS = {
  Notebook(b) {
    if (!state.codex.length) b.append(el('p', '', 'Your notebook is empty. Ideas you learn will appear here.'));
    for (const id of state.codex.filter(x => CODEX[x])) { const c = CODEX[id]; b.append(el('h3', '', esc(c.title))); if (c.ref) b.append(el('p', 'note', esc(c.ref))); c.body.forEach(t => b.append(el('p', '', rich(t)))); if (c.grid) b.append(gridView(GRIDS[c.grid])); if (c.three) b.append(threeView(CROWNS)); if (c.votes) b.append(rankView(c.votes)); if (c.plans) b.append(gridView(PLANS)); if (c.curves) b.append(curves(7, 5)); if (c.claims) b.append(el('div', '', c.claims.map(claimHtml).join(''))); }
    const done = Object.keys(EXERCISES).filter(k => state.answers[k]).sort((a, z) => { const [p, q] = a.split('.'), [r, s] = z.split('.'); return p - r || q - s; }); if (done.length) { b.append(el('h3', '', 'Puzzles and answers')); for (const k of done) b.append(EXERCISES[k].calc ? el('p', 'model', rich(`**${EXERCISES[k].title}.** ${EXERCISES[k].task} ${EXERCISES[k].answer}`)) : button(`Read or rewrite: ${EXERCISES[k].title}`, async () => { await explain(k); menu('Notebook'); })); }
  },
  Skills(b) {
    b.append(el('p', '', rich(`**${state.insight} insight.** Stars fill as you answer correctly on *different days*. ${dueCount() ? `${dueCount()} idea${dueCount() > 1 ? 's are' : ' is'} ready to practice with a doubtling.` : 'Nothing is due for practice right now.'}`)));
    for (const [id, s] of Object.entries(SKILLS)) { const k = state.skills[id]; b.append(el('p', '', `<span class="stars" role="img" aria-label="${k?.level || 0} of 5 stars">${stars(k?.level || 0)}</span> ${esc(s.name)} <span class="note">${k ? `${k.right} of ${k.seen} right first time` : 'not met yet'}</span>`)); }
    b.append(el('h3', '', 'Tools')); for (const t of state.tools) b.append(el('p', '', rich(`**${TOOLS[t][0]}.** ${TOOLS[t][1]}`)));
  },
  Settings(b) {
    const s = state.settings, on = (label, get, flip) => { const x = button(`${label}: ${get() ? 'on' : 'off'}`, () => { flip(); save(); applySettings(); setVolume(s); x.textContent = `${label}: ${get() ? 'on' : 'off'}`; }); b.append(x, el('div', '', '&nbsp;')); };
    on('Music', () => s.music > 0, () => { s.music = s.music ? 0 : .6; }); on('Sound effects', () => s.sfx > 0, () => { s.sfx = s.sfx ? 0 : .8; }); on('Reduced motion', () => s.calm, () => { s.calm = !s.calm; }); on('Playtest Note button', () => s.notes, () => { s.notes = !s.notes; noteButton(); });
    b.append(el('h3', '', 'Your road')); const way = el('div', 'row'); for (const [t, k] of [['Short road', 'short'], ['Full journey', 'full']]) { const x = button(t, () => { state.road = k; save(); refresh(); goal(); [...way.children].forEach(c => c.setAttribute('aria-pressed', c === x)); }); x.setAttribute('aria-pressed', state.road === k); way.append(x); } b.append(way, el('p', 'note', 'The short road covers what you need for the argument about AI. You can change your mind at any time and lose nothing.'));
    b.append(el('h3', '', 'Text size')); const r = el('div', 'row'); for (const [t, k] of [['Normal', 1], ['Large', 1.18], ['Largest', 1.36]]) { const x = button(t, () => { s.text = k; save(); applySettings(); [...r.children].forEach(c => c.setAttribute('aria-pressed', c === x)); }); x.setAttribute('aria-pressed', s.text === k); r.append(x); } b.append(r);
  },
  Save(b) {
    b.append(el('p', '', storageWorks ? 'Your progress saves by itself, on this device only. Clearing your browser data would erase it, so send yourself a backup now and then.' : 'This browser is not letting the game save. Send yourself a backup before you close it.'));
    const f = el('input'); f.type = 'file'; f.accept = '.json,.txt,application/json,text/plain'; f.hidden = true; f.onchange = async () => { load(await f.files[0]?.text()); };
    const load = t => { if (t && restore(t)) location.reload(); else toast('That is not a save from this game.'); };
    b.append(el('h3', '', 'Make a backup'), sender('crown-of-equilibrium-save.json', saveText, { send: 'Send a backup file', copy: 'Copy the backup as text', done: 'Backup ready', box: 'Your backup' }));
    const paste = el('textarea'); paste.placeholder = 'Or paste a copied backup here'; paste.setAttribute('aria-label', 'Paste a backup'); const o = el('div', 'opts');
    o.append(button('Load a backup file', () => f.click()), f, paste, button('Load the pasted backup', () => load(paste.value.trim()))); b.append(el('h3', '', 'Bring a backup back'), el('p', 'note', 'This replaces the progress on this device. Your notes are kept.'), o);
  },
  Table(b) {
    b.append(el('p', '', rich('**The Strategist\u2019s Table** is a separate tool. Describe any situation of your own, set what each ending is worth, and see what kind of game it is. Then ask \u201cwhat if?\u201d')), el('p', '', 'It uses ideas from all over this game, and it explains each one. You can use it at any time.'));
    const a = el('a', 'btn go', 'Open the Strategist\u2019s Table'); a.href = 'table.html'; b.append(a, el('p', 'note', 'Your progress is saved first. The table has a link that brings you back.')); save();
  },
  Charter(b) { charterView(b, async () => { await writeCharter(); menu('Charter'); }); },
  Notes: notesTab,
  About(b) {
    b.append(el('p', '', rich('**The Crown of Equilibrium** was vibe-coded by Jeremy Kidd using Claude Code. It is exclusively for educational purposes and is not for commercialization.')),
      el('p', '', rich('The game theory material is heavily inspired by the work of Martin Peterson in *An Introduction to Decision Theory*. The story, wording, puzzles, art, and music were made for this game. Points about AI come from *AI 2040* by the AI Futures Project, from the *International AI Safety Report 2026*, and from the website *A Pro-Human Path for AI* by the Future of Life Institute, saved in December 2026. Each claim says where it comes from, so that you can check it. None of them has endorsed this game.')), el('p', '', rich('**This game has a point of view.** It makes the strongest fair case that it can for keeping people in charge of powerful AI. It also gives the best arguments on the other side, says how firm each claim is, and marks its own numbers as invented. What you conclude is up to you.')), el('p', '', 'It works offline, has no accounts, and sends nothing anywhere by itself.'), el('p', 'note', `Version ${esc(VERSION_NAME)}`));
  },
};
let menuOpen = false;
async function menu(tab = 'Notebook') {
  if (mode !== 'world' || (world.busy && !menuOpen)) return; menuOpen = world.busy = true; releaseAll();
  await panel('Menu', (b, close) => { const t = el('div', 'tabs'), c = el('div'); const open = n => { c.replaceChildren(); TABS[n](c); [...t.children].forEach(x => x.setAttribute('aria-pressed', x.textContent === n)); }; for (const n in TABS) t.append(button(n, () => open(n))); b.append(t, c); open(tab); }, ['Back to the game']);
  menuOpen = world.busy = false;
}

/* ---------- title ---------- */
function title() {
  setMode('title'); const t = el('section', 'title'), go = async road => { wake(); if (road) { reset(); state.road = road; } state.started = true; closeLayer(); enter(state.map, state.x, state.y, state.dir); setMode('world'); if (!has('intro')) toast('Arrow keys, touch pad, or tap where you want to go'); };
  /** A new game asks which road to take. Either one can be changed later, in Settings. */
  const begin = async () => { wake(); go(await panel('Which road?', (b, close) => { const w = el('div', 'opts'); for (const [k, name, about] of [['short', 'The short road', 'Just enough game theory to follow one argument: why an AI race is so hard to stop, what might stop it, and why people should stay in charge.'], ['full', 'The full journey', 'All of the game theory, region by region, with the questions about AI along the way.']]) { const x = button(name, () => close(k)); x.dataset.road = k; x.append(el('span', 'about', about)); w.append(x); } b.append(w, el('p', 'note', 'The full journey includes the short road. You can switch at any time, in Menu, Settings, and keep your progress.')); }, [])); };
  t.append(el('h1', '', 'The Crown of Equilibrium'), el('p', '', 'Two kingdoms race to wake a mind greater than their own. Learn why clever people walk into disaster together, and what might stop them.'));
  const o = el('div', 'opts'); if (state.started) o.append(button('Continue', () => go(), 'btn go'), button('Start again', async () => { const y = await ask('', 'Start again? This erases your progress on this device.', ['Keep my progress', 'Erase it and start again']); if (y) begin(); else title(); })); else o.append(button('Begin', begin, 'btn go'));
  t.append(o); if (isPhoneApple() && !isInstalled()) t.append(el('p', 'model', rich('**To install on your iPhone:** in Safari, tap the Share button, then **Add to Home Screen**. Then play from the new icon, because progress made here may not carry over.')));
  const ready = el('p', 'note', ''); t.append(ready); if (navigator.serviceWorker?.controller) ready.textContent = 'Stored on this device. Ready to play offline.'; else navigator.serviceWorker?.ready.then(() => { ready.textContent = 'Stored on this device. Ready to play offline.'; });
  $('layer').replaceChildren(t); $('layer').classList.remove('mid'); o.firstChild.focus({ preventScroll: true });
}

/* ---------- loop ---------- */
let last = 0;
function frame(now) {
  const dt = Math.min(50, now - last); last = now; g.setTransform(scale, 0, 0, scale, 0, 0); g.imageSmoothingEnabled = false;
  if (mode === 'battle') drawBattle(g, W, H, dt);
  else if (mode === 'world') { update(dt); draw(g, W, H); }
  else { world.map || enterTitle(); world.time += dt; world.hero.px = 136; world.hero.py = 60; draw(g, W, H); }
  requestAnimationFrame(frame);
}
import { charterView, writeCharter } from './content/charter.js';
import { MAPS } from './content/maps.js';

function enterTitle() { world.id = 'overlook'; world.map = MAPS.overlook; world.things = [{ look: 'forge', x: 6, y: 2, w: 4, h: 2 }]; }

load(); applySettings(); setVolume(state.settings);
initInput({ onAct: act, onMenu: () => menu(), isWalking: () => mode === 'world' && !world.busy }); initKeys(() => (mode === 'world' && !world.busy ? 'world' : mode === 'world' ? 'talk' : mode));
$('leaveBtn').onclick = () => { leaveBattle(); };
$('noteBtn').onclick = () => { wake(); takeNote(); };
screen.addEventListener('pointerdown', e => { wake(); if (mode !== 'world' || world.busy) return; const b = screen.getBoundingClientRect(), k = screen.width / b.width / scale; tapTile((e.clientX - b.left) * k, (e.clientY - b.top) * k); });
addEventListener('pointerdown', wake); addEventListener('keydown', wake); addEventListener('pagehide', () => state.started && save());
title(); requestAnimationFrame(frame);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const old = navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (old) toast('A new version is ready. Close the game and open it again.'); });
  navigator.storage?.persist?.().catch(() => {}); // ask the device to keep the save
}
globalThis.__game = { world, enter, tap: (x, y) => tapTile(x * 16 + 8 - cam.x, y * 16 + 8 - cam.y), state: () => state, mode: () => mode, tests, puzzle, solver, notesText, kept };
