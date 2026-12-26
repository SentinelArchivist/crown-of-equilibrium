// Starts the game and joins the parts together.
import { $, el, rich, button, panel, say, ask, toast, initKeys, applySettings, closeLayer, esc, setNoteHook } from './engine/ui.js';
import { initInput, releaseAll } from './engine/input.js';
import { world, cam, initWorld, enter, update, draw, act, tapTile } from './engine/world.js';
import { battle, drawBattle, leaveBattle, puzzle } from './battle/battle.js';
import { gridView } from './battle/gridview.js';
import { wake, music, sfx, setVolume } from './engine/audio.js';
import { load, state, save, reset, restore, saveText, storageWorks, has } from './state.js';
import { sender, isPhoneApple, isInstalled } from './share.js';
import { openNote, notesTab, notesText } from './notes.js';
import { VERSION_NAME } from './version.js';
import { SKILLS, dueCount } from './learning/skills.js';
import { CODEX, GRIDS } from './content/codex.js';
import { EXERCISES } from './content/exercises.js';
import * as R from './content/regions.js';
import { TOOLS, claimHtml, explain, setFight } from './content/common.js';
import { ERRATA } from './content/errata.js';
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
  releaseAll(); const p = mode === 'battle' ? puzzle() : null, where = `${world.map?.name || 'Title'}${p ? `, battle with ${p.name}` : ''}. Goal: ${R.goal().replace(/\.$/, '')}`;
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

/** Story events run one at a time, and the world waits for them. */
async function run(fn) {
  if (world.busy) return; world.busy = true; world.path = []; releaseAll(); $('controls').classList.add('wait');
  try { await fn(); } catch (e) { console.error(e); closeLayer(); if (mode === 'battle') setMode('world'); toast('Something went wrong. Your progress is safe.'); }
  world.busy = false; $('controls').classList.remove('wait'); goal(); save();
}
const tests = {}; // used only by the robot player in tests/play.cjs
initWorld({ speed: () => tests.speed || 165, thingsFor: R.thingsFor, door: R.door, run, onEnter: id => { R.onEnter(id); music(world.map.music); goal(); toast(world.map.name); } });
setFight(async cfg => battle(cfg, setMode));

/* ---------- menu ---------- */
const stars = n => '\u2605'.repeat(n) + '\u2606'.repeat(5 - n);
const TABS = {
  Notebook(b) {
    if (!state.codex.length) b.append(el('p', '', 'Your notebook is empty. Ideas you learn will appear here.'));
    for (const id of state.codex) { const c = CODEX[id]; b.append(el('h3', '', esc(c.title)), el('p', 'note', esc(c.ref))); c.body.forEach(t => b.append(el('p', '', rich(t)))); if (c.grid) b.append(gridView(GRIDS[c.grid])); for (const r of c.errata || []) b.append(el('p', 'model', rich(`**The book differs. ${r}:** ${ERRATA.find(e => e.ref === r).note}`))); if (c.claims) b.append(el('div', '', c.claims.map(claimHtml).join(''))); }
    const done = Object.keys(EXERCISES).filter(k => state.answers[k]).sort((a, z) => a.split('.')[1] - z.split('.')[1]); if (done.length) { b.append(el('h3', '', 'Textbook exercises')); for (const k of done) b.append(EXERCISES[k].calc ? el('p', 'model', rich(`**${EXERCISES[k].ref}, solved.** ${EXERCISES[k].task} ${EXERCISES[k].answer}`)) : button(`${EXERCISES[k].ref}: read or rewrite`, async () => { await explain(k); menu('Notebook'); })); }
  },
  Skills(b) {
    b.append(el('p', '', rich(`**${state.insight} insight.** Stars fill as you answer correctly on *different days*. ${dueCount() ? `${dueCount()} idea${dueCount() > 1 ? 's are' : ' is'} ready to practise with a doubtling.` : 'Nothing is due for practice right now.'}`)));
    for (const [id, s] of Object.entries(SKILLS)) { const k = state.skills[id]; b.append(el('p', '', `<span class="stars" role="img" aria-label="${k?.level || 0} of 5 stars">${stars(k?.level || 0)}</span> ${esc(s.name)} <span class="note">${k ? `${k.right} of ${k.seen} right first time` : 'not met yet'}</span>`)); }
    b.append(el('h3', '', 'Tools')); for (const t of state.tools) b.append(el('p', '', rich(`**${TOOLS[t][0]}.** ${TOOLS[t][1]}`)));
  },
  Settings(b) {
    const s = state.settings, on = (label, get, flip) => { const x = button(`${label}: ${get() ? 'on' : 'off'}`, () => { flip(); save(); applySettings(); setVolume(s); x.textContent = `${label}: ${get() ? 'on' : 'off'}`; }); b.append(x, el('div', '', '&nbsp;')); };
    on('Music', () => s.music > 0, () => { s.music = s.music ? 0 : .6; }); on('Sound effects', () => s.sfx > 0, () => { s.sfx = s.sfx ? 0 : .8; }); on('Reduced motion', () => s.calm, () => { s.calm = !s.calm; }); on('Playtest Note button', () => s.notes, () => { s.notes = !s.notes; noteButton(); });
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
  Notes: notesTab,
  About(b) {
    b.append(el('p', '', rich('**The Crown of Equilibrium** is an independent learning game. Its story, wording, art and music are original.')), el('p', '', rich('Game theory follows the ideas and exercise numbers in Martin Peterson, *An Introduction to Decision Theory*, chapters 11 to 14. Points about AI come from *AI 2040* by the AI Futures Project, with page numbers. Neither has endorsed this game.')), el('p', '', 'It works offline, has no accounts, and sends nothing anywhere by itself.'), el('p', 'note', `Version ${esc(VERSION_NAME)}`));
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
  setMode('title'); const t = el('section', 'title'), go = async fresh => { wake(); if (fresh) reset(); state.started = true; closeLayer(); enter(state.map, state.x, state.y, state.dir); setMode('world'); if (!has('intro')) toast('Arrow keys, touch pad, or tap where you want to go'); };
  t.append(el('h1', '', 'The Crown of Equilibrium'), el('p', '', 'Two kingdoms race to wake a mind greater than their own. Learn why clever people walk into disaster together, and what might stop them.'));
  const o = el('div', 'opts'); if (state.started) o.append(button('Continue', () => go(false), 'btn go'), button('Start again', async () => { const y = await ask('', 'Start again? This erases your progress on this device.', ['Keep my progress', 'Erase it and start again']); if (y) go(true); else title(); })); else o.append(button('Begin', () => go(true), 'btn go'));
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
globalThis.__game = { world, enter, tap: (x, y) => tapTile(x * 16 + 8 - cam.x, y * 16 + 8 - cam.y), state: () => state, mode: () => mode, tests, puzzle, solver, notesText };
