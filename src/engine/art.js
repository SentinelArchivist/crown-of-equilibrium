// All pictures are drawn here, pixel by pixel. No image files, nothing borrowed.
import { rng } from '../theory/generate.js';

export const TILE = 16;
const INK = '#1d1430';

export function canvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  return [c, g];
}
const px = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

/* ---------- ground and walls ---------- */
const GRASS = ['#5fa650', '#69b157', '#549648', '#7cc163'];
function grass(g, r, base = GRASS) {
  px(g, 0, 0, base[0], 16, 16);
  for (let i = 0; i < 16; i++) px(g, r.int(0, 15), r.int(0, 15), r.pick([base[1], base[2]]));
  for (let i = 0; i < 3; i++) { const x = r.int(1, 13), y = r.int(2, 13); px(g, x, y, base[3]); px(g, x + 1, y - 1, base[3]); px(g, x + 2, y, base[2]); }
}
function stones(g, r, cols, gap) {
  px(g, 0, 0, gap, 16, 16);
  for (const [x, y, w, h] of [[0, 0, 7, 7], [8, 0, 8, 7], [0, 8, 10, 7], [11, 8, 5, 7]]) {
    const c = r.pick(cols); px(g, x, y, c[0], w, h); px(g, x, y, c[1], w, 1); px(g, x, y, c[1], 1, h); px(g, x + 1, y + h - 1, c[2], w - 1, 1);
    if (r.next() < .4) px(g, x + r.int(2, Math.max(2, w - 3)), y + 3, c[2], 2, 1);
  }
}
function bricks(g, r, a, b, c, gap) {
  px(g, 0, 0, gap, 16, 16);
  for (let row = 0; row < 4; row++) for (let k = -1; k < 3; k++) {
    const x = k * 8 + (row % 2 ? 4 : 0), y = row * 4;
    px(g, x, y, r.next() < .3 ? b : a, 7, 3); px(g, x, y, c, 7, 1);
  }
}
function water(g, r, f, p) {
  px(g, 0, 0, p[0], 16, 16);
  for (let i = 0; i < 5; i++) { const x = (r.int(0, 15) + f * 2) % 16, y = i * 3 + 1; px(g, x, y, p[1], 4, 1); px(g, x + 1, y + 1, p[2], 2, 1); }
}
const FLOOR = [['#6c6785', '#7f7a99', '#575270'], ['#646080', '#78739a', '#504b69'], ['#737090', '#8783a3', '#5c5876']];
const PAINT = {
  '.': (g, r) => grass(g, r),
  ',': (g, r) => { grass(g, r); for (let i = 0; i < 9; i++) { const x = r.int(0, 14), y = r.int(4, 15); px(g, x, y - 4, '#8fd173', 1, 4); px(g, x + 1, y - 3, '#3f7d3c', 1, 3); } },
  '*': (g, r) => { grass(g, r); for (const c of r.shuffle(['#ffd35c', '#ff8fa3', '#f6f1ff', '#b79bff']).slice(0, 3)) { const x = r.int(2, 12), y = r.int(3, 12); px(g, x, y - 1, c, 1, 3); px(g, x - 1, y, c, 3, 1); px(g, x, y, '#a8562a'); } },
  ':': (g, r) => { px(g, 0, 0, '#cfa76c', 16, 16); for (let i = 0; i < 14; i++) px(g, r.int(0, 15), r.int(0, 15), r.pick(['#dcb87f', '#bd9459', '#b58a50']), r.int(1, 2), 1); },
  '~': (g, r, f) => water(g, r, f, ['#3d7fc4', '#62a5df', '#9cd0f2']),
  k: (g, r, f) => water(g, r, f, ['#6b5f43', '#85774f', '#a29463']),
  '=': (g) => { px(g, 0, 0, '#8a5a34', 16, 16); for (let y = 0; y < 16; y += 4) { px(g, 0, y, '#a87245', 16, 3); px(g, 0, y, '#c08a58', 16, 1); } px(g, 2, 1, '#5f3b20'); px(g, 13, 9, '#5f3b20'); },
  '#': (g, r) => bricks(g, r, '#4d4668', '#574f75', '#6b628c', '#2b2540'),
  t: (g, r, f) => { bricks(g, r, '#4d4668', '#574f75', '#6b628c', '#2b2540'); px(g, 7, 8, '#6a4424', 2, 6); px(g, 6, 7, '#8f8aa8', 4, 1); const h = [5, 6, 4][f % 3]; px(g, 6, 7 - h + 1, '#ff9d3c', 4, h - 1); px(g, 7, 7 - h, '#ffe27a', 2, h - 1); },
  _: (g, r) => stones(g, r, FLOOR, '#3a3552'),
  c: (g) => { px(g, 0, 0, '#8e2f4b', 16, 16); for (let y = 0; y < 16; y += 2) px(g, (y / 2 % 2) * 2, y, '#9f3a57', 14, 1); },
  S: (g) => { for (let i = 0; i < 4; i++) { px(g, 0, i * 4, ['#8d88a8', '#7c7797', '#6b6685', '#5a5573'][i], 16, 4); px(g, 0, i * 4, '#aaa5c4', 16, 1); } },
  m: (g, r) => { px(g, 0, 0, '#6e6472', 16, 16); for (let i = 0; i < 6; i++) { const x = r.int(0, 11), y = r.int(0, 12); px(g, x, y, '#877c8b', 5, 2); px(g, x, y + 2, '#564d5b', 5, 1); } },
  h: (g) => house(g), D: (g) => { house(g); px(g, 4, 3, '#4a2c18', 8, 13); px(g, 5, 4, '#7d4c28', 6, 12); px(g, 7, 4, '#6a3f20', 1, 12); px(g, 9, 10, '#ffd35c', 1, 2); },
  w: (g) => { house(g); px(g, 4, 4, '#4a2c18', 8, 8); px(g, 5, 5, '#ffe9a3', 6, 6); px(g, 7, 5, '#4a2c18', 1, 6); px(g, 5, 7, '#4a2c18', 6, 1); },
  r: (g) => { px(g, 0, 0, '#a5402f', 16, 16); for (let y = 0; y < 16; y += 4) { px(g, 0, y + 3, '#7b2b22', 16, 1); for (let x = (y / 4 % 2) * 4; x < 16; x += 8) px(g, x, y, '#7b2b22', 1, 3); px(g, 0, y, '#c25a42', 16, 1); } },
  F: (g, r) => { bricks(g, r, '#7a4a3d', '#875547', '#9a6656', '#4a2a24'); },
  B: (g, r) => { stones(g, r, FLOOR, '#3a3552'); for (let x = 1; x < 16; x += 4) { px(g, x, 0, '#a6a3b8', 2, 16); px(g, x + 1, 0, '#5f5c74', 1, 16); } px(g, 0, 3, '#8683a0', 16, 1); px(g, 0, 12, '#8683a0', 16, 1); },
  v: (g) => px(g, 0, 0, '#0d0918', 16, 16),
  x: (g, r, f) => { px(g, 0, 0, '#120b2b', 16, 16); for (let i = 0; i < 2; i++) { const x = r.int(0, 15), y = r.int(0, 15); if ((i + f + x) % 4) px(g, x, y, r.pick(['#ffffff', '#b79bff', '#7fc4ff', '#ffd9a0'])); } },
  l: (g, r) => { px(g, 0, 0, '#7a5230', 16, 16); for (let y = 0; y < 16; y += 4) { px(g, 0, y, r.pick(['#8a5f38', '#84592f', '#91663e']), 16, 3); px(g, r.int(1, 14), y, '#5f3b20', 1, 3); } },
  L: (g, r) => { px(g, 0, 0, '#4a2c18', 16, 16); for (const y of [1, 9]) { px(g, 1, y, '#2b1a10', 14, 6); for (let x = 1; x < 14; x += 2) px(g, x, y + r.int(0, 2), r.pick(['#a5402f', '#3f7fc4', '#5f8f4a', '#d9a83e', '#8a63d2', '#c9bfa3']), 2, 6); px(g, 0, y + 6, '#7a5230', 16, 1); } },
  d: (g, r) => { px(g, 0, 0, '#4a4353', 16, 16); for (let i = 0; i < 12; i++) px(g, r.int(0, 14), r.int(0, 15), r.pick(['#544c5f', '#403a49', '#5d5569']), r.int(1, 3), 1); },
  M: (g, r) => { px(g, 0, 0, '#2f2938', 16, 16); for (let i = 0; i < 6; i++) { const x = r.int(0, 11), y = r.int(0, 12); px(g, x, y, '#453d52', 5, 2); px(g, x, y + 2, '#221d2a', 5, 1); } },
  q: (g, r, f) => { PAINT.d(g, r); for (const [x, h, c] of [[3, 9, '#7fe0e8'], [7, 13, '#b9f3ff'], [11, 8, '#5fa8f0']]) { px(g, x, 15 - h, c, 3, h); px(g, x + 1, 14 - h, '#ffffff', 1, (f % 4) + 2); px(g, x + 2, 16 - h, '#3f6f9f', 1, h - 1); } },
  W: (g, r, f) => water(g, r, f, ['#1f3556', '#2d4d77', '#4a78a8']),
  s: (g, r) => { px(g, 0, 0, '#d9b97a', 16, 16); for (let i = 0; i < 14; i++) px(g, r.int(0, 14), r.int(0, 15), r.pick(['#e6c98e', '#c9a666', '#cfae6e']), r.int(1, 3), 1); },
  A: (g, r) => bricks(g, r, '#b08a62', '#ba9670', '#cfae88', '#7a5a3d'),
  n: (g, r) => { PAINT.A(g, r); px(g, 4, 1, '#7d5f22', 8, 1); px(g, 4, 2, '#a5304f', 8, 11); px(g, 4, 13, '#a5304f', 3, 2); px(g, 9, 13, '#a5304f', 3, 2); px(g, 7, 5, '#ffd35c', 2, 4); },
  y: (g, r) => { grass(g, r, ['#5a7a4a', '#668a52', '#4c6a40', '#7a9a5a']); if (r.next() < .35) { const x = r.int(2, 12); px(g, x, 4, '#8a9a52', 1, 9); px(g, x + 2, 6, '#8a9a52', 1, 7); px(g, x, 2, '#7a4a28', 1, 3); } },
  a: (g, r) => { stones(g, r, [['#3f3a78', '#5a54a0', '#2d2860'], ['#443f82', '#625cab', '#312c66']], '#1f1a4a'); if (r.next() < .25) px(g, 7, 7, '#9fe8ff', 2, 2); },
};
function house(g) { px(g, 0, 0, '#e8d3a8', 16, 16); px(g, 0, 0, '#c9ae7d', 16, 2); px(g, 0, 14, '#8f8aa0', 16, 2); px(g, 0, 0, '#7d4c28', 1, 16); px(g, 15, 0, '#7d4c28', 1, 16); }

const UNDER = { f: '.', b: ':', p: '_', T: '.' };
/** Moving tiles, with how many different pictures each one needs before it repeats. */
export const ANIMATED = new Map([['~', 8], ['k', 8], ['W', 8], ['t', 3], ['x', 4], ['q', 4]]);
const tiles = new Map();
/** A few variants of each tile so that the ground never looks stamped. */
export function tile(ch, variant, frame = 0) {
  frame = ANIMATED.has(ch) ? frame % ANIMATED.get(ch) : 0; // without this, every tick would keep a new picture forever, and phones run out of room
  const k = ch + variant + '|' + frame;
  if (tiles.has(k)) return tiles.get(k);
  const [c, g] = canvas(16, 16), r = rng(ch.charCodeAt(0) * 977 + variant * 31);
  (PAINT[UNDER[ch] || ch] || PAINT.v)(g, r, frame);
  if (ch === 'f') { px(g, 0, 6, '#8a5a34', 16, 2); px(g, 0, 11, '#8a5a34', 16, 2); for (const x of [2, 11]) { px(g, x, 3, '#b27c4c', 3, 12); px(g, x + 2, 3, '#6a4424', 1, 12); } }
  if (ch === 'b') { px(g, 2, 3, '#5f3b20', 12, 12); px(g, 3, 4, '#a87245', 10, 10); px(g, 3, 8, '#5f3b20', 10, 1); px(g, 7, 4, '#c08a58', 1, 10); }
  tiles.set(k, c); return c;
}
const props = new Map();
const prop = (k, w, h, draw) => { if (!props.has(k)) { const [c, g] = canvas(w, h); draw(g, c); props.set(k, c); } return props.get(k); };

/* ---------- shaded shapes with an automatic outline ---------- */
function blob(g, cx, cy, rx, ry, [light, mid, dark]) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry;
    if (u * u + v * v > 1) continue;
    const s = u * .6 + v * .9 + ((x + y) % 2 ? .1 : -.1);
    px(g, x, y, s < -.45 ? light : s > .4 ? dark : mid);
  }
}
function outline(g, w, h, col = INK) {
  const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0, add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) add.push([x, y]);
  for (const [x, y] of add) px(g, x, y, col);
}
export const tree = v => prop('tree' + v, 20, 28, g => {
  px(g, 8, 19, '#7a4a28', 4, 7); px(g, 11, 19, '#573218', 1, 7);
  const p = [['#6fbf5a', '#3f8f48', '#2a6a3c'], ['#83c65c', '#4c9a48', '#317241'], ['#5fae62', '#357f4c', '#225a3d']][v % 3];
  blob(g, 10, 14, 8.5, 7, p); blob(g, 10, 8, 6.5, 6.5, p); outline(g, 20, 28);
});
export const pillar = () => prop('pillar', 16, 26, g => { px(g, 3, 3, '#8d88a8', 10, 20); px(g, 3, 3, '#b3aecb', 2, 20); px(g, 11, 3, '#5f5a7a', 2, 20); px(g, 1, 1, '#aaa5c4', 14, 3); px(g, 1, 22, '#7c7797', 14, 3); outline(g, 16, 26); });

const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '-': '000000111000000', ',': '000000000010100', A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', S: '011100010001110' };
export function tinyText(g, s, x, y, col) {
  for (const ch of String(s)) { const f = FONT[ch]; if (f) for (let i = 0; i < 15; i++) if (f[i] === '1') px(g, x + i % 3, y + Math.floor(i / 3), col); x += ch === ',' ? 3 : 4; }
}
export const PROPS = {
  stallA: () => prop('stallA', 32, 30, g => stall(g, '#d9543f', '#f6ead0')),
  stallB: () => prop('stallB', 32, 30, g => stall(g, '#3f7fc4', '#f6ead0')),
  sign: () => prop('sign', 16, 16, g => { px(g, 7, 8, '#6a4424', 2, 7); px(g, 2, 2, '#b27c4c', 12, 7); px(g, 3, 4, '#6a4424', 9, 1); px(g, 3, 6, '#6a4424', 7, 1); outline(g, 16, 16); }),
  chest: () => prop('chest', 16, 16, g => { px(g, 2, 5, '#a4622c', 12, 9); px(g, 2, 5, '#c98343', 12, 2); px(g, 2, 9, '#5f3b20', 12, 1); px(g, 7, 8, '#ffd35c', 2, 3); outline(g, 16, 16); }),
  chestOpen: () => prop('chestOpen', 16, 16, g => { px(g, 2, 2, '#7d4c28', 12, 4); px(g, 2, 6, '#2b1a10', 12, 3); px(g, 2, 9, '#a4622c', 12, 5); outline(g, 16, 16); }),
  gate: () => prop('gate', 16, 16, g => { px(g, 0, 0, '#2b2540', 16, 16); for (let x = 1; x < 16; x += 5) { px(g, x, 0, '#c9a24a', 3, 16); px(g, x + 2, 0, '#7d5f22', 1, 16); } px(g, 0, 5, '#e8c56a', 16, 2); px(g, 0, 12, '#e8c56a', 16, 1); }),
  cart: () => prop('cart', 30, 20, g => { px(g, 3, 4, '#a87245', 22, 8); px(g, 3, 4, '#c98f5a', 22, 2); px(g, 6, 0, '#e8d3a8', 14, 5); blob(g, 8, 14, 4, 4, ['#c08a58', '#8a5a34', '#5f3b20']); blob(g, 20, 14, 4, 4, ['#c08a58', '#8a5a34', '#5f3b20']); px(g, 25, 8, '#6a4424', 4, 1); outline(g, 30, 20); }),
  chimney: () => prop('chimney', 16, 30, g => { px(g, 4, 4, '#875547', 8, 24); px(g, 4, 4, '#a87262', 2, 24); px(g, 3, 2, '#4a2a24', 10, 3); outline(g, 16, 30); }),
  case: (f, o) => prop('case' + o.icon, 16, 24, g => { px(g, 2, 14, '#7a5230', 12, 9); px(g, 2, 14, '#a87245', 12, 2); px(g, 3, 2, '#5f8fc4', 10, 12); px(g, 4, 3, '#9fd3ee', 8, 10); ({ scales: () => { px(g, 7, 4, '#d9a83e', 2, 9); px(g, 4, 6, '#d9a83e', 8, 1); }, glass: () => { px(g, 5, 4, '#d9a83e', 6, 1); px(g, 6, 5, '#fff', 4, 2); px(g, 7, 7, '#ffd35c', 2, 2); px(g, 6, 9, '#fff', 4, 2); px(g, 5, 11, '#d9a83e', 6, 1); }, moth: () => { px(g, 4, 5, '#8a63d2', 3, 5); px(g, 9, 5, '#8a63d2', 3, 5); px(g, 7, 4, '#3a2f4a', 2, 8); }, wheel: () => { blob(g, 8, 8, 4, 4, ['#d9a86a', '#a87245', '#6a4424']); px(g, 7, 7, '#ffe9a3', 2, 2); } }[o.icon])(); outline(g, 16, 24); }),
  slab: (f, o) => prop('slab' + o.mark, 16, 22, g => { px(g, 2, 3, '#8d88a8', 12, 18); px(g, 2, 3, '#b3aecb', 12, 2); px(g, 12, 5, '#6b6685', 2, 16); tinyText(g, o.mark, 6, 9, o.lit ? '#ffd35c' : '#2b2540'); outline(g, 16, 22); }),
  pot: () => prop('pot', 16, 16, g => { blob(g, 8, 10, 6, 5, ['#6b6685', '#4d4668', '#2b2540']); px(g, 3, 5, '#8d88a8', 10, 2); for (const x of [5, 7, 9]) px(g, x, 4, '#ffd35c', 2, 2); outline(g, 16, 16); }),
  board: (f, o) => prop('board' + o.lit, 48, 30, g => { px(g, 2, 22, '#5f3b20', 4, 8); px(g, 42, 22, '#5f3b20', 4, 8); px(g, 0, 1, '#7a5230', 48, 23); px(g, 0, 1, '#a87245', 48, 2); px(g, 3, 5, '#1b1338', 42, 16); for (let i = 0; i < 6; i++) { const x = 5 + i * 7, on = i < o.lit; px(g, x, 9, on ? '#e0b95f' : '#3a2c6b', 5, 8); px(g, x + 1, 10, on ? '#fff6c9' : '#4a3a84', 3, 4); } outline(g, 48, 30); }),
  desk: () => prop('desk', 32, 22, g => { px(g, 1, 8, '#a87245', 30, 4); px(g, 1, 8, '#c98f5a', 30, 1); px(g, 3, 12, '#6a4424', 4, 9); px(g, 25, 12, '#6a4424', 4, 9); px(g, 9, 5, '#f6ead0', 12, 5); for (const y of [6, 8]) px(g, 11, y, '#8a7a5a', 8, 1); px(g, 23, 1, '#fff6c9', 1, 7); px(g, 24, 0, '#e8fbff', 2, 4); px(g, 22, 7, INK, 3, 2); outline(g, 32, 22); }),
  dice: () => prop('dice', 16, 16, g => { px(g, 2, 3, '#fff', 8, 8); px(g, 4, 5, INK, 1, 1); px(g, 7, 8, INK, 1, 1); px(g, 8, 8, '#e6d9ff', 7, 7); px(g, 11, 11, INK, 1, 1); outline(g, 16, 16); }),
  big: (f, o) => prop('big' + o.foe, 32, 32, g => g.drawImage(foe(o.foe), 0, 0, 32, 32)),
  mirror: () => prop('mirror', 20, 28, g => { blob(g, 10, 13, 8, 11, ['#ffe9a3', '#d9a83e', '#8f6a1e']); blob(g, 10, 13, 6, 9, ['#e8fbff', '#9fd3ee', '#5f8fc4']); px(g, 7, 8, '#ffffff', 1, 5); px(g, 5, 24, '#8f6a1e', 10, 2); outline(g, 20, 28); }),
  forge: f => prop('forge' + (f % 4), 48, 48, g => { const k = f % 4; blob(g, 24, 24, 15 + k % 2, 15 + k % 2, ['#ffffff', '#b9f3ff', '#5fa8f0']); blob(g, 24, 24, 8, 8, ['#ffffff', '#fff6c9', '#ffd35c']); for (let i = 0; i < 10; i++) { const a = i * .628 + k * .16; px(g, Math.round(24 + Math.cos(a) * 21), Math.round(24 + Math.sin(a) * 21), '#ffe9a3', 2, 2); } }),
  plate: (f, o) => prop('plate' + o.pay, 16, 16, g => { px(g, 0, 0, '#2b2540', 16, 16); px(g, 1, 1, '#c9b27a', 14, 14); px(g, 1, 1, '#efdca6', 14, 1); px(g, 1, 14, '#8f7a45', 14, 1); const w = o.pay.length * 4 - 2; tinyText(g, o.pay, Math.round(8 - w / 2), 6, '#3a2412'); }),
  doubt: f => prop('doubt' + (f % 2), 16, 16, g => { const y = f % 2; blob(g, 8, 8 + y * .5, 6, 5.5, ['#d9c9ff', '#a58be0', '#6e54ad']); for (const x of [3, 7, 11]) px(g, x, 12 + y, '#8a6fc9', 2, 2); px(g, 5, 7, INK, 2, 2); px(g, 9, 7, INK, 2, 2); px(g, 7, 10, INK, 2, 1); outline(g, 16, 16); }),
};
function stall(g, a, b) {
  px(g, 2, 8, '#8a5a34', 2, 20); px(g, 28, 8, '#8a5a34', 2, 20); px(g, 1, 18, '#a87245', 30, 10); px(g, 1, 18, '#c98f5a', 30, 2);
  for (let i = 0; i < 6; i++) { px(g, 1 + i * 5, 2, i % 2 ? b : a, 5, 8); px(g, 2 + i * 5, 10, i % 2 ? b : a, 3, 2); }
  for (const [x, c] of [[5, '#7fe0a0'], [11, '#ff8fa3'], [17, '#b79bff'], [23, '#7fc4ff']]) { px(g, x, 14, c, 3, 4); px(g, x + 1, 12, '#f6ead0', 1, 2); }
  outline(g, 32, 30);
}

/* ---------- people ---------- */
const FRONT = `........
.....ooo
....ohhh
...ohhhh
...ohhhh
...ohhss
...ohses
...ohses
....osss
.....oSs
....occc
...octtt
..osottt
..osottt
..ooobbb
....ottt
....oTTT
....olll
....ollo
....ooo.`.split('\n');
const BACK = FRONT.map((l, i) => (i > 3 && i < 9 ? l.replace(/[seS]/g, 'h') : i === 9 ? '.....oHH' : i > 9 && i < 17 ? l.replace(/[tT]/g, 'c').replace('bbb', 'ccc') : l));
const SIDE = `................
.....oooooo.....
....ohhhhhho....
...ohhhhhhhho...
...ohhhhhhhho...
...ohhhhsssso...
...ohhhsseso....
...ohhhsseso....
....ohsssso.....
.....oSsso......
....octttto.....
....octttTo.....
....octsstTo....
....octsstTo....
....obbbbbo.....
....ottttTo.....
....oTTTTTo.....
.....ollolo.....
.....ollolo.....
.....ooooo......`.split('\n');
const mirrorRow = l => l + [...l].reverse().join('');
const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

export const PEOPLE = {
  hero: { h: '#7a4a28', t: '#2f9e8f', c: '#e0b84c', s: '#f1c39a' },
  ilse: { h: '#e6e1f2', t: '#5b3f96', c: '#8a63d2', s: '#d9a27a', hat: 'hood' },
  bram: { h: '#b5532a', t: '#d9543f', c: '#f6ead0', s: '#f1c39a', beard: true },
  odette: { h: '#2d2440', t: '#3f7fc4', c: '#f6ead0', s: '#b87a52' },
  rowan: { h: '#d9a83e', t: '#8a8f6a', c: '#6d7152', s: '#f1c39a' },
  colm: { h: '#4a2c18', t: '#8a8f6a', c: '#6d7152', s: '#8a5a3a' },
  warden: { h: '#5a5573', t: '#5f6a8f', c: '#3a3f5f', s: '#e0b08a', hat: 'cap' },
  foreman: { h: '#3a3a44', t: '#c98343', c: '#7d4c28', s: '#c48a62', beard: true },
  carter: { h: '#c9c1a8', t: '#6a9a4a', c: '#4a6f34', s: '#f1c39a', hat: 'cap' },
  child: { h: '#ff9d5c', t: '#ff8fa3', c: '#d9607a', s: '#f1c39a' },
  queen: { h: '#2d2440', t: '#a5304f', c: '#ffd35c', s: '#e0b08a', hat: 'crown' },
  king: { h: '#e6e1f2', t: '#2f5fa8', c: '#ffd35c', s: '#8a5a3a', hat: 'crown', beard: true },
  judge: { h: '#f1ead6', t: '#5f2449', c: '#8a3f6a', s: '#f1ead6', hat: 'crown' },
  quill: { h: '#c9c1a8', t: '#6a4424', c: '#a87245', s: '#d9a27a', beard: true },
  dorrin: { h: '#a5431f', t: '#5f6a4a', c: '#8a8f6a', s: '#e0b08a', hat: 'cap', beard: true },
  crownA: { h: '#7a4a28', t: '#a5304f', c: '#ffd35c', s: '#f1c39a', hat: 'crown' }, crownB: { h: '#2d2440', t: '#2f5fa8', c: '#ffd35c', s: '#8a5a3a', hat: 'crown' }, crownC: { h: '#e6e1f2', t: '#3f8f48', c: '#ffd35c', s: '#d9a27a', hat: 'crown' },
  nock: { h: '#e6e1f2', t: '#8a63d2', c: '#5b3f96', s: '#f1c39a', beard: true },
  wren: { h: '#7a4a28', t: '#d9a83e', c: '#a87245', s: '#f1c39a' }, ash: { h: '#4a4a5a', t: '#5f8f4a', c: '#3f6f34', s: '#c48a62' }, sorrel: { h: '#b5532a', t: '#6a9a8a', c: '#f6ead0', s: '#d9a27a' },
  ottoline: { h: '#c9c6d9', t: '#a5304f', c: '#5f2449', s: '#b87a52', hat: 'cap' }, sable: { h: '#1d1430', t: '#3a3352', c: '#a5304f', s: '#c48a62' }, fenn: { h: '#5f8f4a', t: '#ffd35c', c: '#a87245', s: '#f1c39a' },
  aldith: { h: '#8a8a94', t: '#2f4f6a', c: '#ffd35c', s: '#c48a62', hat: 'cap' }, posy: { h: '#ff9d5c', t: '#69b157', c: '#f6ead0', s: '#f1c39a' }, jory: { h: '#4a2c18', t: '#d9a83e', c: '#a5402f', s: '#8a5a3a' }, olwen: { h: '#2d2440', t: '#8f4fc9', c: '#ffd35c', s: '#d9a27a' },
  tobias: { h: '#e6e1f2', t: '#5f3b20', c: '#c9bfa3', s: '#f1c39a', beard: true }, kell: { h: '#5f2449', t: '#3f6f34', c: '#d9d2b0', s: '#8a5a3a', hat: 'hood' }, dunstan: { h: '#5a5573', t: '#4a4a5a', c: '#8a8a94', s: '#f1c39a', beard: true }, wilma: { h: '#d9543f', t: '#e0607a', c: '#ffd35c', s: '#d9a27a' }, ansel: { h: '#c9c1a8', t: '#f6ead0', c: '#a87245', s: '#8a5a3a' },
  iris: { h: '#c9c6d9', t: '#3f8f8a', c: '#b9e0f2', s: '#b87a52', hat: 'hood' }, mott: { h: '#c9c1a8', t: '#7a6a4a', c: '#f6ead0', s: '#f1c39a', hat: 'cap' }, pia: { h: '#d9a83e', t: '#c9405f', c: '#ffd35c', s: '#c48a62' }, grete: { h: '#2d2440', t: '#e6e1f2', c: '#3f7fc4', s: '#f1c39a' },
  linus: { h: '#e6e1f2', t: '#4a6f34', c: '#9fd3ee', s: '#8a5a3a', beard: true }, odo: { h: '#5a3a22', t: '#8f4fc9', c: '#e0b84c', s: '#d9a27a', hat: 'cap' }, ysolde: { h: '#f1ead6', t: '#2d2440', c: '#c9c6d9', s: '#8a5a3a' },
  hale: { h: '#8a8a94', t: '#5f6a8f', c: '#a5304f', s: '#f1c39a', beard: true }, vey: { h: '#2d2440', t: '#5f6a4a', c: '#3f7fc4', s: '#8a5a3a' },
  harl: { h: '#5a3a22', t: '#5f7a3a', c: '#a87245', s: '#d9a27a', beard: true }, ivo: { h: '#d9b48a', t: '#7a5a3a', c: '#5f7a3a', s: '#f1c39a' },
  lyra: { h: '#a5304f', t: '#e0b84c', c: '#8f4fc9', s: '#b87a52' }, tam: { h: '#3a3a44', t: '#3f8f8a', c: '#d9543f', s: '#f1c39a' }, dax: { h: '#ffd35c', t: '#a5402f', c: '#3a3352', s: '#f1c39a', hat: 'cap' }, roe: { h: '#2d2440', t: '#4a78c9', c: '#e6e1f2', s: '#8a5a3a', hat: 'cap' }, moss: { h: '#8fae7a', t: '#4a6a3a', c: '#6a8a4a', s: '#c9b08a', hat: 'hood' },
  marin: { h: '#e6e1f2', t: '#2f5f7a', c: '#f6ead0', s: '#b87a52', hat: 'cap', beard: true }, pell: { h: '#7a4a28', t: '#8f4fc9', c: '#ffd35c', s: '#f1c39a' }, quoll: { h: '#1d1430', t: '#d98a3e', c: '#5f3b20', s: '#8a5a3a', beard: true }, inka: { h: '#c9c6d9', t: '#3a3352', c: '#f6ead0', s: '#d9a27a' }, corin: { h: '#a5431f', t: '#3f7fc4', c: '#f6ead0', s: '#f1c39a' },
  maro: { h: '#5a5573', t: '#7a9a5a', c: '#e0cfa3', s: '#8a5a3a', hat: 'cap' }, edda: { h: '#e6e1f2', t: '#4a4353', c: '#8a8f6a', s: '#d9a27a', hat: 'hood' }, gwen: { h: '#d98a3e', t: '#3f8f48', c: '#f6ead0', s: '#f1c39a' }, brock: { h: '#3a2a22', t: '#8a2a35', c: '#3a3352', s: '#c48a62', beard: true },
  twin: { h: '#8fb0d9', t: '#b9e0f2', c: '#e8fbff', s: '#d3ecf7' },
};
const people = new Map();
/** Throws every kept picture away. Phones may blank them while the game is in the background, so they are drawn afresh on return. */
export function repaint() { tiles.clear(); props.clear(); people.clear(); }
export const kept = () => tiles.size + props.size + people.size;
/** dir: down, up, left, right. frame: 0 standing, 1 and 2 stepping. */
export function person(id, dir = 'down', frame = 0) {
  const k = id + dir + frame;
  if (people.has(k)) return people.get(k);
  const p = PEOPLE[id], [c, g] = canvas(16, 20);
  const col = { o: INK, h: p.h, H: shade(p.h, .75), s: p.s, S: shade(p.s, .82), e: '#241a3a', t: p.t, T: shade(p.t, .75), c: p.c, b: '#5a3a22', l: '#4a3352' };
  let rows = dir === 'down' ? FRONT.map(mirrorRow) : dir === 'up' ? BACK.map(mirrorRow) : SIDE;
  if (dir === 'left') rows = rows.map(l => [...l].reverse().join(''));
  rows.forEach((l, y) => [...l].forEach((ch, x) => { if (col[ch]) px(g, x, y, col[ch]); }));
  if (frame && (dir === 'down' || dir === 'up')) { const x = frame === 1 ? 0 : 8; g.clearRect(x, 17, 8, 3); px(g, x + (frame === 1 ? 4 : 0), 17, INK, 4, 2); px(g, x + (frame === 1 ? 5 : 0), 17, col.l, 3, 1); }
  else if (frame) { g.clearRect(0, 17, 16, 3); const f = dir === 'left' ? -1 : 1, s = frame === 1 ? 1 : 0; px(g, 7 - 3 * f * s - 1, 17, INK, 4, 3); px(g, 7 - 3 * f * s, 17, col.l, 2, 2); px(g, 7 + 3 * f * s - 1, 17, INK, 4, 3 - s); px(g, 7 + 3 * f * s, 17, col.l, 2, 1); }
  if (p.beard && dir !== 'up') { px(g, dir === 'down' ? 5 : dir === 'right' ? 8 : 4, 8, p.h, dir === 'down' ? 6 : 4, 2); px(g, dir === 'down' ? 6 : dir === 'right' ? 8 : 5, 10, p.h, dir === 'down' ? 4 : 3, 1); }
  if (p.hat === 'hood') { px(g, 5, 0, p.c, 6, 1); px(g, 4, 1, p.c, 8, 2); px(g, 3, 3, p.c, 10, 2); px(g, 3, 5, p.c, 1, 5); px(g, 12, 5, p.c, 1, 5); px(g, 7, 2, '#ffd35c', 2, 2); }
  if (p.hat === 'cap') { px(g, 4, 1, p.c, 8, 3); px(g, 3, 4, shade(p.c, .7), 10, 1); }
  if (p.hat === 'crown') { px(g, 4, 1, '#ffd35c', 8, 3); for (const x of [4, 7, 8, 11]) px(g, x, 0, '#ffe9a3'); px(g, 5, 2, '#d9543f'); px(g, 10, 2, '#5fa8f0'); }
  people.set(k, c); return c;
}

/* ---------- battle foes, 64 x 64 ---------- */
export const FOES = {
  imp(g) {
    const P = ['#ffb35c', '#e0702f', '#a5431f'];
    for (const s of [-1, 1]) { blob(g, 32 + s * 12, 19, 3, 8, ['#fff0cf', '#e0c48a', '#a88a52']); blob(g, 32 + s * 21, 34, 6, 5, P); blob(g, 32 + s * 9, 57, 6, 4, P); }
    blob(g, 32, 38, 18, 18, P); blob(g, 32, 43, 11, 11, ['#ffe0ad', '#ffc985', '#e0964f']);
    for (const s of [-1, 1]) { blob(g, 32 + s * 7, 28, 4.5, 5, ['#fff', '#fff', '#e6e1f2']); px(g, 31 + s * 6, 27, INK, 3, 4); px(g, 26 + (s + 1) * 6 - 2, 20, INK, 4, 1); }
    px(g, 25, 36, INK, 14, 2); px(g, 27, 38, '#fff', 2, 2); px(g, 35, 38, '#fff', 2, 2);
    blob(g, 53, 44, 7, 8, ['#d9b97a', '#a8834a', '#75572c']); px(g, 50, 36, '#5f3b20', 6, 2); px(g, 52, 42, '#ffd35c', 2, 6);
  },
  beetle(g) {
    for (const s of [-1, 1]) for (const y of [38, 46, 53]) { px(g, 32 + s * 20 - 5, y, '#3a2f4a', 10, 2); px(g, 32 + s * 25 - 1, y, '#3a2f4a', 2, 5); }
    blob(g, 32, 50, 12, 8, ['#8a7aa8', '#5f4f80', '#3f3260']); blob(g, 32, 32, 22, 20, ['#d9a86a', '#a87245', '#6a4424']);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let k = 3; k < 19; k++) px(g, Math.round(32 + Math.cos(a) * k), Math.round(32 + Math.sin(a) * k * .9), '#5f3b20', 2, 2); }
    blob(g, 32, 32, 5, 5, ['#ffe9a3', '#c9a24a', '#8f6a1e']);
    for (const s of [-1, 1]) { px(g, 31 + s * 5, 51, '#ff6a5c', 3, 3); px(g, 31 + s * 6, 58, '#3a2f4a', 2, 4); }
  },
  smog(g) {
    const P = ['#c9c6dd', '#8683a3', '#56526f'];
    for (const [x, y, a, b] of [[14, 44, 11, 9], [50, 44, 11, 9], [32, 48, 18, 11], [8, 34, 7, 6], [56, 33, 7, 6], [18, 31, 13, 11], [46, 30, 13, 11], [32, 27, 16, 14]]) blob(g, x, y, a, b, P);
    for (const s of [-1, 1]) { px(g, 32 + s * 13 - 3, 4, '#875547', 6, 13); px(g, 32 + s * 13 - 4, 3, '#4a2a24', 8, 3); blob(g, 32 + s * 7, 27, 4, 5, ['#fff3a3', '#ffd35c', '#e0912f']); px(g, 31 + s * 7, 25, INK, 2, 5); }
    px(g, 24, 38, INK, 16, 3); for (let x = 25; x < 40; x += 4) px(g, x, 38, '#e8ecd3', 2, 2);
  },
  dread(g) {
    const P = ['#8f9ac9', '#56608f', '#343c63'];
    blob(g, 32, 34, 19, 22, P); for (const x of [16, 26, 36, 46]) blob(g, x, 56, 4, 6, P);
    blob(g, 23, 28, 5, 7, ['#0d0918', '#0d0918', '#0d0918']); blob(g, 41, 28, 5, 7, ['#0d0918', '#0d0918', '#0d0918']); px(g, 22, 28, '#9fe8ff', 2, 3); px(g, 41, 28, '#9fe8ff', 2, 3); blob(g, 32, 43, 4, 6, ['#0d0918', '#0d0918', '#0d0918']);
    for (let i = 0; i < 5; i++) { px(g, 9 + i * 2, 38 + i * 3, '#c9c6d9', 4, 3); px(g, 51 - i * 2, 38 + i * 3, '#c9c6d9', 4, 3); }
  },
  doubt(g) {
    const P = ['#e6d9ff', '#a58be0', '#6e54ad'];
    blob(g, 32, 32, 20, 19, P); for (const x of [16, 27, 38, 49]) blob(g, x, 50, 5, 7, P);
    for (const s of [-1, 1]) { blob(g, 32 + s * 8, 29, 5, 6, ['#fff', '#fff', '#d9c9ff']); px(g, 31 + s * 7, 29, INK, 3, 4); }
    px(g, 27, 41, INK, 4, 2); px(g, 31, 40, INK, 4, 2); px(g, 35, 41, INK, 3, 2); px(g, 30, 5, '#ffd35c', 6, 2); px(g, 34, 7, '#ffd35c', 2, 4); px(g, 31, 10, '#ffd35c', 3, 2); px(g, 31, 14, '#ffd35c', 2, 2);
  },
  twin(g) {
    blob(g, 32, 32, 25, 30, ['#ffe9a3', '#d9a83e', '#8f6a1e']); blob(g, 32, 32, 21, 26, ['#3a4f80', '#24365f', '#16233f']);
    g.drawImage(person('twin'), 16, 13, 32, 40); for (let i = 0; i < 9; i++) px(g, 18 + i, 24 - i, '#e8fbff'); for (let i = 0; i < 6; i++) px(g, 40 + i, 50 - i, '#e8fbff');
  },
  scales(g) {
    const P = ['#fff0cf', '#d9b97a', '#8f6a3e']; for (const s of [-1, 1]) { blob(g, 32 + s * 17, 34, 12, 14, s < 0 ? P : ['#cfe6ff', '#7fa8d9', '#4a6a9f']); blob(g, 32 + s * 17, 30, 4, 5, ['#fff', '#fff', '#e6e1f2']); px(g, 31 + s * 16, 29, INK, 3, 4); px(g, 27 + s * 17, 40, INK, 9, 2); blob(g, 32 + s * 21, 52, 6, 5, s < 0 ? P : ['#cfe6ff', '#7fa8d9', '#4a6a9f']); }
    for (let x = 6; x < 58; x += 4) { px(g, x, 45 + (x / 4) % 2, '#a87245', 4, 3); } px(g, 31, 41, '#a5304f', 3, 10);
  },
  glass(g) {
    const P = ['#e8fbff', '#9fd3ee', '#5f8fc4']; for (let y = 10; y < 32; y++) { const w = Math.round(19 - (y - 10) * .75); px(g, 32 - w, y, y < 16 ? P[0] : P[1], w * 2, 1); px(g, 32 - w, 64 - y, P[2], w * 2, 1); px(g, 33 - w, 64 - y, P[1], w, 1); }
    for (let y = 20; y < 32; y++) { const w = Math.round(16 - (y - 14) * .8); if (w > 0) px(g, 32 - w, y, '#ffd35c', w * 2, 1); } px(g, 31, 32, '#ffd35c', 2, 14); blob(g, 32, 50, 12, 5, ['#ffe9a3', '#ffd35c', '#d9a83e']); px(g, 10, 6, '#a87245', 44, 5); px(g, 10, 54, '#7a4a28', 44, 5);
    for (const s of [-1, 1]) px(g, 30 + s * 7, 13, INK, 4, 5); px(g, 26, 20, INK, 12, 2); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) px(g, 31 + s * (17 + i * 2), 30 + i * 2, '#a87245', 3, 3);
  },
  moth(g) {
    for (const s of [-1, 1]) { blob(g, 32 + s * 15, 24, 14, 15, ['#d9c9ff', '#8a63d2', '#5b3f96']); blob(g, 32 + s * 12, 44, 10, 11, ['#ffb3c9', '#d9607a', '#8f3a55']); blob(g, 32 + s * 17, 23, 6, 6, ['#fff', '#ffe9a3', '#d9a83e']); blob(g, 32 + s * 17, 23, 2, 3, [INK, INK, INK]); for (let i = 0; i < 8; i++) px(g, 32 + s * (3 + i), 12 - i, '#3a2f4a'); }
    blob(g, 32, 34, 5, 20, ['#8a7aa8', '#5f4f80', '#3f3260']); px(g, 28, 20, '#ff6a5c', 3, 3); px(g, 33, 20, '#ff6a5c', 3, 3);
  },
  wheel(g) {
    blob(g, 32, 32, 25, 25, ['#d9d4e8', '#9a94b5', '#5f5a7a']); blob(g, 32, 32, 18, 18, ['#6b6685', '#4d4668', '#3a3352']); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; for (let k = 4; k < 23; k++) px(g, Math.round(31 + Math.cos(a) * k), Math.round(31 + Math.sin(a) * k), '#b3aecb', 2, 2); px(g, Math.round(30 + Math.cos(a) * 27), Math.round(30 + Math.sin(a) * 27), '#ffd35c', 4, 4); }
    blob(g, 32, 32, 9, 9, ['#fff1c4', '#ffd35c', '#b5832a']); px(g, 28, 29, INK, 3, 3); px(g, 34, 29, INK, 3, 3); px(g, 29, 35, INK, 7, 1);
  },
  bat(g) {
    for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const h = 14 - Math.abs((i % 8) - 4); px(g, 32 + s * (7 + i) - 1, 20 - Math.round(Math.sin(i / 7) * 8), i % 8 === 0 ? '#3a2f4a' : '#6b5a8f', 2, h + 6); }
    blob(g, 32, 32, 11, 14, ['#a58be0', '#6b5a8f', '#453a66']); for (const s of [-1, 1]) { px(g, 30 + s * 7, 14, '#6b5a8f', 4, 8); px(g, 31 + s * 7, 16, '#d9607a', 2, 5); px(g, 30 + s * 5, 27, '#ffd35c', 4, 4); px(g, 31 + s * 5, 28, INK, 2, 2); px(g, 31 + s * 2, 38, '#fff', 2, 4); } px(g, 28, 37, INK, 8, 1);
  },
  golem(g) {
    const P = ['#b3aecb', '#8d88a8', '#5f5a7a']; blob(g, 32, 18, 11, 10, P); blob(g, 32, 39, 18, 14, P); for (const s of [-1, 1]) { blob(g, 32 + s * 21, 36, 6, 12, P); blob(g, 32 + s * 9, 56, 7, 6, P); px(g, 30 + s * 5, 16, '#7fe0e8', 4, 3); }
    for (let i = 0; i < 9; i++) px(g, 22 + (i % 3) * 7, 31 + Math.floor(i / 3) * 6, i === 4 ? '#ffd35c' : '#3a3352', 6, 5);
  },
  hydra(g) {
    const C = [['#ff9d8f', '#c94a4a', '#8a2a35'], ['#9fc9ff', '#4a78c9', '#2a4a8a'], ['#a3e6a0', '#4a9f58', '#2a6a3c']]; blob(g, 32, 50, 22, 12, ['#8f8a70', '#66624c', '#454234']);
    [[14, 22], [32, 14], [50, 22]].forEach(([x, y], i) => { for (let k = 0; k < 24; k++) blob(g, 32 + (x - 32) * (k / 24), 46 + (y - 46) * (k / 24), 4, 4, C[i]); blob(g, x, y, 9, 8, C[i]); px(g, x - 5, y - 3, '#fff', 3, 3); px(g, x + 2, y - 3, '#fff', 3, 3); px(g, x - 4, y - 2, INK, 2, 2); px(g, x + 3, y - 2, INK, 2, 2); px(g, x - 4, y + 3, INK, 8, 1); for (const d of [-5, -1, 3]) px(g, x + d, y - 11 - (d === -1 ? 2 : 0), '#ffd35c', 3, 5); });
  },
  worm(g) {
    const P = ['#ffd9a0', '#d98a3e', '#8f4f1e']; [[52, 52, 7], [43, 46, 8], [33, 50, 9], [23, 44, 10], [22, 27, 12]].forEach(([x, y, q], i) => { for (const s of [-1, 1]) px(g, x + s * q - 1, y + q - 5, '#5f2f14', 3, 7); blob(g, x, y, q, q, P); if (i < 4) { px(g, x - 2, y - 3, '#fff1c4', 4, 6); } });
    for (const s of [-1, 1]) { px(g, 21 + s * 5, 22, '#fff', 4, 5); px(g, 22 + s * 5, 24, INK, 2, 3); for (let i = 0; i < 7; i++) px(g, 22 + s * (5 + i), 15 - i, '#5f2f14', 2, 2); } px(g, 17, 32, INK, 10, 2);
  },
  colossus(g) {
    const P = ['#9a8fb5', '#645a80', '#3a3352']; blob(g, 32, 42, 24, 20, P); blob(g, 32, 18, 14, 13, P); for (const s of [-1, 1]) { blob(g, 32 + s * 25, 34, 7, 16, P); blob(g, 32 + s * 13, 60, 8, 5, P); for (let i = 0; i < 9; i++) px(g, 31 + s * (9 + i), 9 - i, '#7fe0e8', 3, 3); }
    px(g, 22, 15, '#0d0918', 20, 6); for (const x of [24, 31, 38]) px(g, x, 16, '#ffd35c', 3, 4); for (let i = 0; i < 9; i++) px(g, 20 + (i % 3) * 9, 33 + Math.floor(i / 3) * 7, i === 5 ? '#ffd35c' : '#7fe0e8', 6, 5); px(g, 26, 26, '#7fe0e8', 12, 2);
  },
  helm(g) {
    const P = ['#e6e6f0', '#a3a3b8', '#666680']; blob(g, 32, 50, 21, 14, ['#c94a5f', '#8f2f45', '#5f1f30']); blob(g, 32, 28, 16, 18, P); px(g, 18, 26, '#0d0918', 28, 5); px(g, 30, 26, '#0d0918', 4, 16); px(g, 23, 27, '#ff6a5c', 4, 3); px(g, 37, 27, '#ff6a5c', 4, 3);
    for (let i = 0; i < 14; i++) px(g, 30 - Math.round(i * .6), 10 - Math.round(i * .5), '#c94a5f', 6, 6); for (let i = 0; i < 26; i++) px(g, 54, 14 + i, i < 20 ? '#e6e6f0' : '#7a4a28', 3, 1); px(g, 50, 34, '#d9a83e', 11, 2);
  },
  dice(g) {
    blob(g, 32, 52, 16, 10, ['#c9a3ff', '#8a63d2', '#5b3f96']); for (let i = 0; i < 8; i++) px(g, 32 - 6 + (i % 2), 62 - i, '#8a63d2', 10, 1);
    const cube = (x, y, a) => { px(g, x, y, '#fff', 22, 22); px(g, x + 18, y, '#cfc6e0', 4, 22); px(g, x, y + 18, '#cfc6e0', 22, 4); for (const [i, j] of a) px(g, x + i, y + j, INK, 4, 4); }; cube(8, 14, [[3, 4], [13, 4], [8, 13]]); cube(34, 10, [[4, 6], [12, 6], [4, 14], [12, 14]]);
    for (const s of [-1, 1]) blob(g, 32 + s * 19, 44, 5, 6, ['#c9a3ff', '#8a63d2', '#5b3f96']);
  },
  banner(g) {
    for (const s of [-1, 1]) { const C = s < 0 ? ['#ff9d8f', '#c94a4a', '#8a2a35'] : ['#9fc9ff', '#4a78c9', '#2a4a8a']; blob(g, 32 + s * 14, 46, 12, 15, C); blob(g, 32 + s * 14, 26, 8, 9, ['#f6d9b8', '#e0b08a', '#a87a5a']); px(g, 32 + s * 14 - 8, 16, C[1], 16, 6); px(g, 32 + s * 14 - 10, 21, C[2], 20, 2); px(g, 32 + s * 14 - 4, 26, INK, 2, 3); px(g, 32 + s * 14 + 2, 26, INK, 2, 3); px(g, 32 + s * 28 - 1, 6, '#7a4a28', 2, 52); px(g, s < 0 ? 5 : 48, 6, C[1], 11, 9); }
  },
  champion(g) {
    const P = ['#fff1c4', '#d9a83e', '#8f6a1e']; blob(g, 32, 48, 22, 16, P); blob(g, 32, 24, 13, 14, P); px(g, 20, 21, '#0d0918', 24, 6); px(g, 24, 22, '#7fe0e8', 5, 4); px(g, 36, 22, '#7fe0e8', 5, 4); px(g, 26, 32, '#8f6a1e', 12, 1);
    for (let i = 0; i < 5; i++) px(g, 20 + i * 5, 7 - (i % 2) * 3, '#fff1c4', 4, 8); px(g, 5, 34, '#fff', 13, 13); for (const [x, y] of [[7, 36], [13, 42], [10, 39]]) px(g, x, y, INK, 3, 3); for (let i = 0; i < 34; i++) px(g, 53, 10 + i, i < 27 ? '#e6fbff' : '#7a4a28', 4, 1); px(g, 48, 36, '#a5304f', 13, 3); px(g, 28, 42, '#a5304f', 8, 12);
  },
  hare(g) {
    const P = ['#f1e6d2', '#c9b08a', '#8f7650']; for (const s of [-1, 1]) { blob(g, 32 + s * 7, 13, 4, 12, P); px(g, 31 + s * 7, 8, '#e8a3a3', 2, 12); blob(g, 32 + s * 11, 57, 8, 4, P); }
    blob(g, 32, 46, 15, 13, P); blob(g, 32, 29, 12, 10, P); for (const s of [-1, 1]) { px(g, 30 + s * 6, 26, INK, 4, 5); px(g, 31 + s * 6, 27, '#fff', 1, 1); } px(g, 30, 33, '#d9607a', 4, 2); px(g, 28, 36, INK, 8, 1);
  },
  lute(g) {
    blob(g, 24, 42, 17, 18, ['#ffd9a0', '#d98a3e', '#8f4f1e']); blob(g, 24, 42, 5, 5, [INK, INK, INK]); for (let i = 0; i < 26; i++) px(g, 34 + i, 30 - i, '#7a4a28', 5, 4); for (let i = 0; i < 34; i++) px(g, 20 + i, 46 - i, '#fff1c4', 1, 1);
    blob(g, 48, 48, 12, 12, ['#fff', '#e6e1f2', '#a8a3c0']); for (const [x, y] of [[48, 44], [42, 50], [54, 51]]) blob(g, x, y, 2.5, 2.5, [INK, INK, INK]); for (const x of [16, 28]) px(g, x, 32, INK, 3, 4); px(g, 18, 54, INK, 12, 2);
  },
  rams(g) {
    for (const s of [-1, 1]) { const C = s < 0 ? ['#f6ead0', '#d9c39a', '#9a845c'] : ['#b9b4cc', '#7f7a99', '#4f4a68']; blob(g, 32 + s * 17, 44, 14, 12, C); blob(g, 32 + s * 9, 30, 9, 10, C); blob(g, 32 + s * 14, 21, 7, 7, ['#ffe9a3', '#d9a83e', '#8f6a1e']); blob(g, 32 + s * 14, 21, 3, 3, C); px(g, 31 + s * 8, 28, '#ff6a5c', 3, 3); for (const k of [10, 23]) px(g, 31 + s * k, 53, C[2], 4, 9); }
    for (let i = 0; i < 5; i++) { px(g, 31, 6 + i * 3, '#ffd35c', 2, 2); px(g, 26 + i * 3, 12, '#fff1c4', 2, 2); }
  },
  stagking(g) {
    const P = ['#d9b48a', '#9a6a42', '#5f3b20']; blob(g, 32, 50, 19, 13, P); blob(g, 32, 31, 11, 14, P); blob(g, 32, 41, 6, 5, ['#f1dcc0', '#d9b48a', '#9a6a42']); px(g, 29, 40, INK, 6, 3);
    for (const s of [-1, 1]) { for (let i = 0; i < 18; i++) { px(g, 31 + s * (6 + i), 19 - Math.round(i * .8), '#f1e6c9', 3, 3); if (i === 6 || i === 12) for (let k = 0; k < 8; k++) px(g, 31 + s * (6 + i), 18 - Math.round(i * .8) - k, '#e0cfa3', 2, 2); } px(g, 30 + s * 6, 28, '#8fe39a', 4, 4); px(g, 31 + s * 6, 29, INK, 2, 2); blob(g, 32 + s * 14, 25, 5, 3, P); }
    for (let i = 0; i < 9; i++) px(g, 18 + (i * 7) % 28, 46 + (i * 5) % 14, '#7cc163', 3, 2);
  },
  purse(g) {
    blob(g, 32, 40, 20, 19, ['#d9a3ff', '#8f4fc9', '#5a2f8a']); px(g, 22, 18, '#5a2f8a', 20, 5); blob(g, 32, 14, 11, 5, ['#d9a3ff', '#8f4fc9', '#5a2f8a']); for (const s of [-1, 1]) { px(g, 32 + s * 10 - 2, 34, '#fff', 5, 5); px(g, 32 + s * 10 - 1, 36, INK, 3, 3); } for (let y = 48; y < 54; y++) px(g, 22, y, y === 48 ? '#fff' : INK, 20, 1); for (const [x, y] of [[8, 56], [52, 57], [14, 60], [47, 52]]) blob(g, x, y, 4, 3, ['#fff1c4', '#ffd35c', '#b5832a']);
  },
  gull(g) {
    const P = ['#fff', '#e6e6f0', '#a3a3b8']; blob(g, 32, 40, 15, 17, P); blob(g, 32, 20, 10, 10, P); for (const s of [-1, 1]) { blob(g, 32 + s * 17, 40, 6, 14, ['#c9c6d9', '#8683a0', '#5f5c74']); px(g, 30 + s * 5, 17, INK, 3, 4); px(g, 30 + s * 5, 56, '#e0912f', 4, 6); } px(g, 28, 23, '#ffb35c', 9, 4); px(g, 28, 26, '#d98a3e', 9, 1); px(g, 20, 8, '#3a3352', 24, 4); px(g, 24, 3, '#3a3352', 16, 6); px(g, 40, 38, '#f6ead0', 14, 17); for (const y of [42, 46, 50]) px(g, 43, y, '#6a4424', 8, 1);
  },
  kraken(g) {
    const P = ['#7fd9c9', '#2f8f8a', '#1a5a62']; for (let i = 0; i < 6; i++) for (let k = 0; k < 20; k++) blob(g, 9 + i * 9 + Math.sin(k / 3 + i) * 4, 40 + k, 3.5, 3, P); blob(g, 32, 26, 19, 21, P); for (const s of [-1, 1]) { blob(g, 32 + s * 8, 28, 6, 6, ['#fff3a3', '#ffd35c', '#d9a83e']); px(g, 31 + s * 8, 24, INK, 3, 9); } px(g, 25, 39, INK, 14, 2); px(g, 18, 6, '#d9a83e', 28, 4); for (const x of [18, 26, 34, 42]) px(g, x, 1, '#ffd35c', 4, 6); for (const x of [6, 54]) blob(g, x, 36, 5, 5, ['#fff1c4', '#ffd35c', '#b5832a']);
  },
  rat(g) {
    const P = ['#b9b0a3', '#857a6e', '#544b42']; blob(g, 34, 44, 20, 14, P); blob(g, 20, 34, 13, 11, P); for (const x of [14, 27]) blob(g, x, 21, 6, 6, ['#e8b3b3', '#c98a8a', '#8f5a5a']); px(g, 13, 32, '#ff6a5c', 4, 4); px(g, 24, 32, '#ff6a5c', 4, 4); px(g, 6, 38, '#e8a3a3', 4, 3); px(g, 12, 42, '#fff', 3, 5); for (let i = 0; i < 16; i++) px(g, 50 + Math.round(i * .6), 46 - i, '#e8b3b3', 3, 2); for (const x of [22, 34, 46]) px(g, x, 56, '#e8b3b3', 6, 3);
  },
  owl(g) {
    const P = ['#e0cfa8', '#a8875a', '#6a5230']; blob(g, 32, 38, 19, 23, P); for (const s of [-1, 1]) { blob(g, 32 + s * 8, 24, 9, 9, ['#fff', '#fff3d6', '#e0cfa8']); blob(g, 32 + s * 8, 24, 5, 5, ['#ffd35c', '#e0a32f', '#a8751a']); px(g, 31 + s * 8, 22, INK, 3, 5); for (let i = 0; i < 7; i++) px(g, 30 + s * (9 + i), 14 - i, '#6a5230', 4, 3); blob(g, 32 + s * 18, 42, 5, 14, ['#a8875a', '#6a5230', '#443318']); px(g, 28 + s * 6, 59, '#e0912f', 7, 3); } px(g, 30, 29, '#e0912f', 4, 7); for (let i = 0; i < 9; i++) px(g, 22 + (i % 3) * 8, 40 + Math.floor(i / 3) * 6, '#6a5230', 4, 2);
  },
  heron(g) {
    const H = ['#d98a5c', '#9a4a2f', '#5f2a1a'], D = ['#fff', '#e0e6f6', '#a3adc9']; for (const s of [-1, 1]) { const C = s < 0 ? H : D; for (let i = 0; i < 22; i++) px(g, 32 + s * (8 + i) - 1, 18 + Math.round(Math.abs(i - 11) * .7), C[1 + (i % 2)], 2, 22 - Math.round(i * .5)); }
    for (let y = 8; y < 56; y++) for (let x = 16; x < 48; x++) { const u = (x - 32) / 12, v = (y - 38) / 18, a = (x - 32) / 9, b = (y - 17) / 9; if (u * u + v * v < 1 || a * a + b * b < 1) { const C = x < 32 ? H : D; px(g, x, y, C[(x + y) % 5 === 0 ? 0 : y > 44 ? 2 : 1]); } }
    px(g, 25, 14, '#ffd35c', 4, 4); px(g, 27, 15, INK, 2, 2); px(g, 35, 14, '#5fa8f0', 4, 4); px(g, 35, 15, INK, 2, 2); px(g, 29, 19, '#e0912f', 6, 6); for (const x of [26, 36]) px(g, x, 55, '#e0912f', 3, 7); px(g, 20, 52, INK, 4, 3); px(g, 41, 52, '#8fa0c9', 4, 3);
  },
  vane(g) {
    px(g, 31, 34, '#5f5a7a', 3, 26); px(g, 24, 59, '#4a4662', 17, 3); px(g, 10, 44, '#8d88a8', 44, 2); px(g, 31, 38, '#8d88a8', 3, 14); for (const [x, y] of [[7, 42], [54, 42]]) blob(g, x + 1, y + 3, 3, 3, ['#fff6c9', '#d9a83e', '#8f6a1e']);
    const P = ['#c9c6d9', '#8683a3', '#56526f']; blob(g, 32, 26, 14, 9, P); blob(g, 45, 15, 6, 7, P); for (let i = 0; i < 5; i++) blob(g, 15 - i, 12 + i * 5, 6, 3, ['#ff9a8c', '#c9543f', '#8a2f2a']); px(g, 50, 14, '#ffb35c', 7, 3); px(g, 46, 12, INK, 3, 3); for (let i = 0; i < 3; i++) px(g, 41 + i * 3, 5 + (i % 2) * 2, '#d9543f', 3, 5); px(g, 46, 21, '#d9543f', 3, 5);
  },
  urn(g) {
    const P = ['#f0d9a8', '#c99a5a', '#8a5f34']; blob(g, 32, 40, 19, 20, P); px(g, 18, 14, '#a87245', 28, 6); px(g, 20, 12, '#e0b98a', 24, 3); px(g, 24, 9, INK, 16, 3); px(g, 27, 0, '#fff', 11, 11); px(g, 29, 3, '#8a8a94', 7, 1); px(g, 29, 6, '#8a8a94', 5, 1);
    for (const s of [-1, 1]) { blob(g, 32 + s * 21, 34, 5, 8, P); blob(g, 32 + s * 7, 35, 4, 5, ['#fff', '#fff', '#e6e1f2']); px(g, 31 + s * 7, 35, INK, 3, 4); } px(g, 26, 47, INK, 13, 3); px(g, 28, 48, '#d9543f', 9, 1); px(g, 22, 59, '#8a5f34', 21, 4);
  },
  doll(g) {
    for (const [x, y, k] of [[22, 36, 1], [48, 48, .55]]) { const R = ['#ff9a8c', '#c9405f', '#7d2440']; blob(g, x, y + 8 * k, 17 * k, 18 * k, R); blob(g, x, y - 16 * k, 12 * k, 12 * k, R); blob(g, x, y - 15 * k, 8 * k, 8 * k, ['#ffe6cf', '#f1c39a', '#d9a27a']); for (const s of [-1, 1]) px(g, Math.round(x + s * 3 * k) - 1, Math.round(y - 16 * k), INK, 2, 2); px(g, Math.round(x - 2 * k), Math.round(y - 10 * k), '#c9405f', Math.max(2, Math.round(5 * k)), 1); blob(g, x, y + 9 * k, 8 * k, 8 * k, ['#fff6c9', '#ffd35c', '#c9a24a']); }
    for (let i = 0; i < 4; i++) px(g, 44 + i * 3, 29 - (i % 2) * 2, '#ffd35c', 2, 4);
  },
  doors(g) {
    for (const [x, c, d, e] of [[5, '#c9303f', '#8a1f2f', '#ff8a7a'], [35, '#5a6a8a', '#3a4662', '#8fa0c9']]) { px(g, x, 8, '#5f3b20', 25, 54); px(g, x + 2, 10, c, 21, 52); px(g, x + 2, 10, e, 21, 2); for (const y of [15, 42]) { px(g, x + 5, y, d, 15, 15); } blob(g, x + 9, 23, 3, 3.5, ['#fff', '#fff', '#e6e1f2']); blob(g, x + 16, 23, 3, 3.5, ['#fff', '#fff', '#e6e1f2']); px(g, x + 8, 23, INK, 2, 3); px(g, x + 15, 23, INK, 2, 3); px(g, x + 6, 18, INK, 5, 1); px(g, x + 14, 18, INK, 5, 1); px(g, x + 8, 35, INK, 9, 2); blob(g, x + 19, 38, 2, 2, ['#fff6c9', '#ffd35c', '#c9a24a']); }
  },
  chair(g) {
    const W = ['#c98f5a', '#8a5a34', '#5f3b20']; px(g, 16, 4, W[1], 32, 34); px(g, 16, 4, W[0], 32, 3); px(g, 20, 9, '#5b3f96', 24, 24); px(g, 20, 9, '#8a63d2', 24, 2); for (const x of [14, 46]) { blob(g, x + 2, 4, 4, 4, ['#fff6c9', '#d9a83e', '#8f6a1e']); px(g, x, 36, W[2], 5, 26); } px(g, 11, 38, W[1], 42, 8); px(g, 11, 38, W[0], 42, 2); for (const x of [9, 50]) { px(g, x, 30, W[1], 6, 10); px(g, x, 30, W[0], 6, 2); }
    for (const s of [-1, 1]) { blob(g, 32 + s * 6, 19, 3.5, 4, ['#fff6c9', '#ffe27a', '#e0b84c']); px(g, 31 + s * 6, 18, INK, 2, 3); } px(g, 28, 27, INK, 9, 1);
  },
  speaker(g) {
    const R = ['#6a8fb8', '#3f5f8a', '#263c5c']; blob(g, 32, 50, 25, 17, R); blob(g, 32, 32, 17, 20, R); blob(g, 32, 14, 11, 12, ['#fff6e6', '#e6d3b8', '#b89a78']); px(g, 20, 2, '#d9a83e', 24, 4); px(g, 20, 2, '#ffe9a3', 24, 1);
    for (const [x, y, w] of [[26, 18, 12], [22, 30, 9], [35, 28, 8], [28, 38, 11], [16, 44, 9], [41, 42, 9], [27, 50, 10], [12, 54, 8], [45, 54, 8]]) { px(g, x, y, INK, w, 4); px(g, x + 1, y + 1, '#d9543f', w - 2, 2); px(g, x + 1, y, '#fff', w - 2, 1); } for (const s of [-1, 1]) px(g, 31 + s * 5, 11, INK, 3, 3);
  },
  coin(g) {
    px(g, 8, 46, '#7d2440', 48, 13); px(g, 8, 46, '#c9405f', 48, 3); for (const x of [6, 54]) blob(g, x + 2, 52, 4, 7, ['#ff9a8c', '#c9405f', '#7d2440']); blob(g, 32, 28, 21, 21, ['#fff6c9', '#ffd35c', '#c9a24a']); blob(g, 32, 28, 16, 16, ['#ffe9a3', '#e0b84c', '#c9a24a']);
    for (const s of [-1, 1]) { px(g, 29 + s * 7, 23, INK, 6, 2); px(g, 30 + s * 7, 25, INK, 3, 1); } px(g, 24, 34, INK, 16, 2); px(g, 22, 32, INK, 2, 2); px(g, 40, 32, INK, 2, 2);
  },
  mouse(g) {
    blob(g, 34, 26, 27, 24, ['#5f5a7a', '#4a4662', '#3a3552']); for (const x of [16, 52]) blob(g, x, 8, 9, 8, ['#5f5a7a', '#4a4662', '#3a3552']); for (const x of [25, 41]) px(g, x, 22, '#ffd35c', 5, 4);
    const P = ['#e6e1f2', '#b3aecb', '#8683a3']; blob(g, 24, 54, 9, 6, P); blob(g, 15, 51, 5, 5, P); for (const x of [13, 18]) blob(g, x, 45, 3, 3, ['#ffc9c9', '#e8a3a3', '#c98a8a']); px(g, 12, 50, INK, 2, 2); px(g, 9, 53, '#e8a3a3', 2, 2); for (let i = 0; i < 12; i++) px(g, 32 + i, 55 - Math.round(Math.sin(i / 3) * 2), '#e8a3a3', 2, 1);
  },
  easel(g) {
    for (const x of [12, 48]) px(g, x, 48, '#7a5230', 4, 14); px(g, 6, 4, '#d9a83e', 26, 46); px(g, 32, 4, '#3a3352', 26, 46); px(g, 6, 4, '#ffe9a3', 26, 2); px(g, 11, 9, '#ffe6cf', 21, 36); px(g, 32, 9, '#9fb0c9', 21, 36);
    px(g, 19, 20, INK, 4, 5); px(g, 40, 20, INK, 4, 5); px(g, 45, 26, '#5fa8f0', 2, 6); for (let i = 0; i < 9; i++) { px(g, 22 + i, 34 + Math.round(i * .4), '#c9405f', 2, 2); px(g, 33 + i, 37 + Math.round(i * .5), '#2f4f6a', 2, 2); } px(g, 17, 29, '#ff9a8c', 5, 3);
  },
  lens(g) {
    for (const [x, r] of [[18, 14], [46, 17]]) { blob(g, x, 28, r, r, ['#ffe9a3', '#d9a83e', '#8f6a1e']); blob(g, x, 28, r - 3, r - 3, ['#ffffff', '#cfeaf2', '#8fc9f0']); blob(g, x, 29, r / 2.6, r / 2.6, ['#5b3f96', '#3a2c6b', '#1d1430']); px(g, x - 2, 25, '#fff', 2, 2); } px(g, 29, 26, '#8f6a1e', 4, 3); for (const x of [14, 46]) { px(g, x, 46, '#d9a83e', 4, 14); px(g, x - 3, 59, '#8f6a1e', 10, 3); }
  },
  snake(g) {
    for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2 - .9, w = 6 - i / 64 * 3; blob(g, 32 + Math.cos(a) * 21, 34 + Math.sin(a) * 21, w, w, i % 8 < 4 ? ['#8fe39a', '#4c9a48', '#2a6a3c'] : ['#ffe27a', '#d9a83e', '#8f6a1e']); }
    blob(g, 46, 16, 8, 7, ['#a8f0b0', '#5fae62', '#317241']); px(g, 45, 12, '#fff', 4, 4); px(g, 47, 13, INK, 2, 3); px(g, 38, 19, INK, 8, 2); px(g, 36, 18, '#d9543f', 3, 1); blob(g, 32, 38, 7, 7, ['#fff6c9', '#ffd35c', '#c9a24a']); px(g, 30, 36, '#8f6a1e', 4, 5);
  },
  self(g) {
    px(g, 8, 0, '#8f6a1e', 48, 62); px(g, 10, 2, '#d9a83e', 44, 58); px(g, 10, 2, '#ffe9a3', 44, 2); px(g, 14, 6, '#5f8fc4', 36, 50); px(g, 14, 6, '#9fd3ee', 36, 14); for (let i = 0; i < 18; i++) px(g, 17 + i, 30 - i, '#e8fbff', 3, 1); g.imageSmoothingEnabled = false; g.drawImage(person('hero', 'down'), 0, 0, 16, 20, 14, 10, 36, 45); px(g, 25, 27, '#ff6a5c', 3, 3); px(g, 36, 27, '#ff6a5c', 3, 3); px(g, 4, 58, '#8f6a1e', 56, 5);
  },
  judge(g) {
    const R = ['#8a3f6a', '#5f2449', '#3a1430'];
    blob(g, 32, 52, 24, 18, R); blob(g, 32, 38, 15, 18, R); px(g, 30, 30, '#d9a83e', 4, 32); px(g, 30, 30, '#ffe9a3', 1, 32);
    blob(g, 32, 18, 12, 13, ['#fff', '#f1ead6', '#c9bfa3']);
    for (let y = 5; y < 32; y++) for (let x = 32; x < 46; x++) { const d = g.getImageData(x, y, 1, 1).data; if (d[3] && d[0] > 180) px(g, x, y, (x + y) % 5 ? '#3a3352' : '#4a4268'); }
    px(g, 24, 16, INK, 5, 3); px(g, 35, 16, '#ff6a5c', 5, 3); px(g, 26, 25, INK, 6, 1); px(g, 25, 24, INK, 1, 1); px(g, 32, 25, '#ff6a5c', 6, 1); px(g, 38, 26, '#ff6a5c', 1, 1);
    for (let i = 0; i < 5; i++) px(g, 21 + i * 5, 3 - (i % 2) * 2, '#ffd35c', 3, 5);
    px(g, 6, 28, '#d9a83e', 52, 2); for (const x of [8, 54]) { for (let i = 0; i < 8; i++) { px(g, x - Math.round(i / 2), 30 + i, '#c9a24a'); px(g, x + 1 + Math.round(i / 2), 30 + i, '#c9a24a'); } blob(g, x + .5, 40, 6, 3, ['#ffe9a3', '#d9a83e', '#8f6a1e']); }
  },
};
export const foe = id => prop('foe' + id, 64, 64, g => { FOES[id](g); outline(g, 64, 64); });

/** Painted backdrops for battles. */
export const backdrop = (biome, w, h) => prop(`bg${biome}${w}x${h}`, w, h, g => {
  const r = rng(biome.length * 91), P = { field: ['#8fc9f0', '#cfeaf2', '#5fa650', '#4a8a45'], river: ['#b9b48f', '#dcd6ad', '#7a9a52', '#5c7a42'], keep: ['#1b1530', '#2f2749', '#4d4668', '#3a3552'], star: ['#0d0822', '#2a1c58', '#3f3a78', '#2d2860'], hall: ['#3a2418', '#5a3a26', '#8a5f38', '#6a4628'], cave: ['#17131f', '#2b2536', '#4a4353', '#3a3444'], arena: ['#8fc9f0', '#dcefdf', '#d9b97a', '#c9a666'], forest: ['#2f5f4a', '#5f9a68', '#4c8a45', '#3f7539'], port: ['#8fd3f0', '#f6e6c9', '#a87245', '#8a5a34'], marsh: ['#6a7a8f', '#c9b9a8', '#5a7a4a', '#4c6a40'], city: ['#8fbfe6', '#f3e3cf', '#b8a07a', '#a58c66'], tower: ['#23304f', '#3f5f7a', '#5a6a8a', '#4a5876'] }[biome];
  const hor = Math.round(h * .58);
  for (let y = 0; y < hor; y++) for (let x = 0; x < w; x++) px(g, x, y, (y / hor + ((x + y * 3) % 4) * .06) > .55 ? P[1] : P[0]);
  if (biome === 'field' || biome === 'river') for (let x = 0; x < w; x++) { const y = hor - 9 - Math.round(Math.sin(x / 17) * 5 + Math.sin(x / 7) * 2); px(g, x, y, biome === 'field' ? '#4c9a68' : '#6d8a58', 1, hor - y); }
  if (biome === 'keep') for (let x = 10; x < w; x += 44) { px(g, x, 6, '#3f3859', 10, hor - 6); px(g, x, 6, '#574f75', 2, hor - 6); px(g, x + 22, 18, '#ff9d3c', 4, 5); px(g, x + 23, 15, '#ffe27a', 2, 5); }
  if (biome === 'hall') for (let y = 4; y < hor - 8; y += 14) { px(g, 0, y + 11, '#7a5230', w, 2); for (let x = 1; x < w; x += 3) px(g, x, y + r.int(0, 3), r.pick(['#a5402f', '#3f7fc4', '#5f8f4a', '#d9a83e', '#8a63d2', '#c9bfa3']), 2, 11 - r.int(0, 1)); }
  if (biome === 'cave') for (let x = 0; x < w; x += 9) { const l = r.int(5, 22); for (let i = 0; i < l; i++) px(g, x + Math.floor(i / 6), i, '#3a3444', Math.max(1, 7 - Math.floor(i / 3)), 1); if (r.next() < .3) { px(g, x + 2, hor - 8, '#7fe0e8', 2, 8); px(g, x + 5, hor - 5, '#5fa8f0', 2, 5); } }
  if (biome === 'arena') { px(g, 0, hor - 24, '#b08a62', w, 24); for (let y = hor - 22; y < hor - 4; y += 5) for (let x = (y % 2) * 2; x < w; x += 4) { px(g, x, y, r.pick(['#a5304f', '#3f7fc4', '#ffd35c', '#5f8f4a', '#f6ead0']), 3, 3); px(g, x + 1, y - 1, '#e0b08a'); } px(g, 0, hor - 3, '#7a5a3d', w, 3); }
  if (biome === 'forest') for (let x = -4; x < w; x += 11) { const t = tree((x + 44) % 3); g.drawImage(t, x, hor - 24 - (x % 3) * 2); }
  if (biome === 'port') { px(g, 0, hor - 12, '#3d7fc4', w, 12); for (let i = 0; i < w / 3; i++) px(g, r.int(0, w), r.int(hor - 12, hor - 1), '#9cd0f2', 4, 1); for (const x of [24, 118]) { px(g, x, hor - 40, '#5f3b20', 2, 30); px(g, x + 2, hor - 38, '#f6ead0', 13, 18); px(g, x - 8, hor - 12, '#7a4a28', 26, 5); } }
  if (biome === 'marsh') { px(g, 0, hor - 7, '#3f5f6a', w, 7); for (let x = 2; x < w; x += 6) { const t = r.int(8, 20); px(g, x, hor - t, '#6a7a42', 1, t); px(g, x, hor - t - 3, '#7a4a28', 1, 4); } }
  if (biome === 'city') for (let x = 0; x < w; x += 22) { const t = 18 + (x * 7) % 17; px(g, x, hor - t, ['#c9b08a', '#b89a7a', '#d6c3a0'][x % 3], 19, t); px(g, x - 1, hor - t - 4, ['#a5402f', '#5f6a8f', '#7a4a6a'][x % 3], 21, 5); for (let y = hor - t + 4; y < hor - 5; y += 8) for (const k of [3, 12]) px(g, x + k, y, '#ffe9a3', 4, 4); }
  if (biome === 'tower') for (let x = 6; x < w; x += 34) { px(g, x, 6, '#8f6a1e', 22, hor - 12); px(g, x + 2, 8, '#9fd3ee', 18, hor - 16); px(g, x + 2, 8, '#cfeaf2', 18, 8); for (let i = 0; i < 10; i++) px(g, x + 4 + i, 28 - i, '#ffffff', 2, 1); }
  if (biome === 'star') for (let i = 0; i < w / 2; i++) px(g, r.int(0, w), r.int(0, hor), r.pick(['#fff', '#b79bff', '#7fc4ff']));
  px(g, 0, hor, P[2], w, h - hor);
  for (let i = 0; i < w; i++) px(g, r.int(0, w), r.int(hor, h), P[3], r.int(2, 7), 1);
});
