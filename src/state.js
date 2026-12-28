// The player's progress. It lives only on this device.
const KEY = 'crown-of-equilibrium';
export const VERSION = 1;
export const fresh = () => ({
  version: VERSION, started: false, map: 'village', x: 6, y: 6, dir: 'down', from: 'keep', road: 'full',
  flags: {}, tools: [], codex: [], insight: 0, skills: {}, answers: {}, quiz: {}, notes: [],
  settings: { music: .6, sfx: .8, text: 1, calm: false, notes: true },
});
export let state = fresh();
export let storageWorks = true;

/** Accept only the shape we expect, so a damaged backup cannot break the game. */
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== VERSION) return null;
  const f = fresh();
  for (const k of Object.keys(f)) {
    const v = raw[k];
    if (v === undefined || v === null || typeof v !== typeof f[k] || Array.isArray(v) !== Array.isArray(f[k])) continue;
    f[k] = k === 'settings' ? { ...f[k], ...v } : v;
  }
  if (f.road !== 'short') f.road = 'full';
  f.notes = f.notes.filter(n => n && typeof n.text === 'string').map(n => Object.fromEntries(['id', 'text', 'where', 'screen', 'version', 'at'].map(k => [k, String(n[k] ?? '')])));
  return f;
}
export function load() {
  try { const s = clean(JSON.parse(localStorage.getItem(KEY))); if (s) state = s; } catch { /* no save yet */ }
  try { localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); } catch { storageWorks = false; }
  return state;
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { storageWorks = false; } }
/** Starting again keeps the settings and the playtest notes. */
export function reset() { const { settings, notes } = state; state = { ...fresh(), settings, notes }; save(); }
export function restore(text) { let s = null; try { s = clean(JSON.parse(text)); } catch { /* not a save file */ } if (!s) return false;
  const known = new Set(s.notes.map(n => n.id)); s.notes.push(...state.notes.filter(n => !known.has(n.id))); // never lose a note
  state = s; save(); return true;
}
export const saveText = () => JSON.stringify(state);
export const has = f => !!state.flags[f];
export const mark = f => { state.flags[f] = true; save(); };
/** On the short road, the player skips side topics that the argument about AI does not need. */
export const short = () => state.road === 'short';
