// Small chip-tune player. All tunes were written for this game.
let ctx, master, song = null, timer = 0, step = 0, at = 0, wanted = null;
let volume = { music: .6, sfx: .8 };
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
const T = (bpm, lead, bass, wave = 'triangle') => ({ bpm, wave, lead: lead.trim().split(/\s+/), bass: bass.trim().split(/\s+/) });
const SONGS = {
  village: T(96, `G4 - B4 D5 E5 - D5 - B4 - G4 A4 B4 - - - C5 - B4 A4 G4 - E4 - F#4 - A4 - G4 - - -
    G4 - B4 D5 G5 - E5 - D5 - B4 G4 A4 - - - C5 - E5 D5 B4 - A4 - G4 - F#4 - G4 - - -`,
  `G2 - D3 - G2 - D3 - G2 - D3 - E2 - B2 - C3 - G2 - C3 - G2 - D3 - A2 - G2 - D3 -`),
  field: T(118, `D4 - A4 - F4 G4 A4 - C5 - A4 G4 F4 - E4 - D4 - F4 - G4 - A4 - G4 F4 E4 C4 D4 - - -
    D5 - C5 A4 C5 - A4 - G4 - F4 G4 A4 - - - F4 - G4 F4 E4 - C4 - D4 - E4 C4 D4 - - -`,
  `D3 - A2 - D3 - A2 - F2 - C3 - F2 - C3 - G2 - D3 - G2 - D3 - A2 - E3 - D3 - A2 -`),
  keep: T(72, `A3 - - - C4 - - - B3 - - - E3 - - - A3 - C4 - E4 - D4 - B3 - - - - - - -
    F4 - - - E4 - - - D4 - C4 - B3 - - - C4 - B3 - A3 - G#3 - A3 - - - - - - -`,
  `A2 - - - E2 - - - A2 - - - G#2 - - - F2 - - - C3 - - - E2 - - - A2 - - -`),
  hall: T(84, `E4 - G4 B4 - A4 G4 - F#4 - A4 - D4 - - - E4 - G4 B4 - D5 C#5 - B4 - G4 - A4 - - -
    C5 - B4 G4 - A4 E4 - G4 - F#4 - E4 - D4 - B3 - D4 E4 - G4 F#4 - E4 - - - - - - -`,
  `E3 - B2 - E3 - B2 - D3 - A2 - D3 - A2 - C3 - G2 - C3 - G2 - B2 - F#3 - E3 - B2 -`),
  cave: T(66, `D4 - - - - - F4 - E4 - - - - - - - D4 - - - - - A3 - C4 - - - - - - -
    A#3 - - - D4 - F4 - E4 - - - C#4 - - - D4 - - - - - - - - - - - - - - -`,
  `D2 - - - A2 - - - C3 - - - G2 - - - A#2 - - - F2 - - - A2 - - - D2 - - -`),
  arena: T(126, `C4 - E4 G4 C5 - G4 - A4 - F4 A4 C5 - - - B4 - G4 B4 D5 - B4 - C5 - G4 E4 G4 - - -
    A4 - C5 E5 - D5 C5 - B4 - G4 - D4 - - - F4 - A4 C5 - B4 A4 - G4 - B4 D5 C5 - - -`,
  `C3 - G2 - C3 - G2 - F2 - C3 - F2 - C3 - G2 - D3 - G2 - D3 - C3 - G2 - C3 - G2 -`),
  forest: T(88, `A4 - C5 E5 - D5 C5 - A4 - G4 - E4 - - - F4 - A4 C5 - B4 A4 - G4 - E4 - A4 - - -
    A4 - C5 E5 - G5 E5 - F5 - E5 D5 C5 - - - D5 - C5 A4 - G4 E4 - G4 - B4 - A4 - - -`,
  `A2 - E3 - A2 - E3 - F2 - C3 - E2 - B2 - D3 - A2 - F2 - C3 - E2 - B2 - A2 - E3 -`),
  port: T(112, `F4 - A4 C5 F5 - C5 - D5 - C5 A4 C5 - - - A#4 - D5 F5 - D5 C5 - A4 - G4 - F4 - - -
    F4 G4 A4 - C5 - A4 - A#4 - G4 - E4 - C4 - F4 G4 A4 - C5 - D5 C5 A4 - G4 - F4 - - -`,
  `F2 - C3 - F2 - C3 - A#2 - F3 - A#2 - F3 - C3 - G2 - C3 - G2 - F2 - C3 - F2 - C3 -`),
  marsh: T(74, `E4 - - G4 - - F#4 - - D4 - - E4 - - - B3 - - E4 - - G4 - F#4 - D4 - E4 - - -
    A4 - - B4 - - G4 - - F#4 - - E4 - - - D4 - - F#4 - - A4 - G4 - F#4 - E4 - - -`,
  `E2 - - - B2 - - - C3 - - - G2 - - - A2 - - - E2 - - - B2 - - - E2 - - -`),
  city: T(104, `D4 - F#4 A4 D5 - A4 - B4 - A4 F#4 G4 - - - E4 - G4 B4 A4 - F#4 - E4 - F#4 - D4 - - -
    F#4 - A4 D5 F#5 - D5 - E5 - C#5 A4 B4 - - - G4 - B4 D5 C#5 - A4 - B4 - C#5 - D5 - - -`,
  `D3 - A2 - D3 - A2 - G2 - D3 - G2 - D3 - E2 - B2 - A2 - E3 - A2 - C#3 - D3 - A2 -`),
  tower: T(80, `F#4 - - C#5 - - A4 - G#4 - F#4 - E4 - - - D4 - - A4 - - F#4 - E4 - C#4 - F#4 - - -
    A4 - - E5 - - C#5 - B4 - A4 - G#4 - - - F#4 - A4 - B4 - G#4 - E4 - C#4 - F#4 - - -`,
  `F#2 - C#3 - F#2 - C#3 - D3 - A2 - D3 - A2 - A2 - E3 - A2 - E3 - C#3 - G#2 - F#2 - C#3 -`),
  battle: T(150, `E4 E4 G4 E4 B4 - A4 G4 E4 E4 G4 E4 D4 - E4 F#4 E4 E4 G4 E4 B4 - D5 B4 C5 B4 A4 F#4 G4 - - -
    B4 - D5 - E5 - D5 B4 A4 - G4 A4 B4 - - - C5 - B4 A4 G4 - F#4 G4 A4 G4 F#4 D#4 E4 - - -`,
  `E2 E3 E2 E3 E2 E3 E2 E3 C2 C3 C2 C3 D2 D3 D2 D3 A2 A3 A2 A3 C3 C2 C3 C2 B2 B3 B2 B3 E2 E3 E2 B2`, 'square'),
  star: T(60, `E5 - - - B4 - - - G#4 - - - F#4 - - - E4 - - - B4 - - - A4 - - - - - - -
    C#5 - - - G#4 - - - E5 - - - D#5 - - - B4 - - - - - - - F#4 - - - - - - -`,
  `E2 - - - - - - - C#3 - - - - - - - A2 - - - - - - - B2 - - - - - - -`, 'sine'),
};
function tone(f, t, len, wave, vol, slide) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = wave; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(master); o.start(t); o.stop(t + len + .02);
}
function schedule() {
  if (!song || !ctx) return;
  const s = SONGS[song], d = 30 / s.bpm;
  while (at < ctx.currentTime + .25) {
    const v = volume.music * .11, l = s.lead[step % s.lead.length], b = s.bass[step % s.bass.length];
    if (v > 0) { if (l !== '-') tone(hz(l), at, d * 2.2, s.wave, s.wave === 'square' ? v * .4 : v); if (b !== '-') tone(hz(b), at, d * 1.9, 'triangle', v * 1.2); }
    at += d; step++;
  }
}
/** Browsers only allow sound after the player has touched something. */
export function wake() {
  if (!ctx) { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; ctx = new C(); master = ctx.createGain(); master.connect(ctx.destination); timer = setInterval(schedule, 90); if (wanted) music(wanted); }
  // After a phone call an iPhone reports 'interrupted' rather than 'suspended', so check for anything but running.
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
export function music(name) { wanted = name; if (!ctx || song === name) return; song = name; step = 0; at = ctx.currentTime + .08; }
export const setVolume = v => { volume = { ...volume, ...v }; };
const FX = {
  tap: t => tone(660, t, .05, 'square', .05), step: t => tone(880, t, .04, 'square', .04),
  good: t => [523, 659, 784].forEach((f, i) => tone(f, t + i * .06, .14, 'square', .07)),
  bad: t => tone(220, t, .28, 'sawtooth', .08, 110), hit: t => { tone(160, t, .16, 'sawtooth', .12, 50); tone(900, t, .06, 'square', .05, 300); },
  shatter: t => [1200, 900, 1400, 700].forEach((f, i) => tone(f, t + i * .04, .1, 'square', .07, f / 2)),
  win: t => [392, 523, 659, 784, 659, 1047].forEach((f, i) => tone(f, t + i * .11, .24, 'square', .07)),
  item: t => [523, 587, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .09, .3, 'triangle', .13)),
  gate: t => [110, 98, 82].forEach((f, i) => tone(f, t + i * .13, .2, 'sawtooth', .09)),
};
export function sfx(name) { if (!ctx || !volume.sfx) return; const m = master.gain; m.value = 1; const t = ctx.currentTime + .005; const keep = volume.sfx; if (keep > 0) FX[name]?.(t); }
