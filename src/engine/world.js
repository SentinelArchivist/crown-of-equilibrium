// Walking about: maps, people, gates, and the camera.
import { TILE, tile, tree, pillar, person, PROPS, ANIMATED } from './art.js';
import { MAPS, SOLID } from '../content/maps.js';
import { state, save } from '../state.js';
import { direction, releaseAll } from './input.js';

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const world = { map: null, id: '', things: [], hero: { x: 0, y: 0, px: 0, py: 0, dir: 'down', moving: null, step: 0 }, path: [], busy: false, time: 0 };
let hooks = {};
export const initWorld = h => { hooks = h; };

export function enter(id, x, y, dir = 'down') {
  world.id = id; world.map = MAPS[id];
  world.things = hooks.thingsFor(id).map(t => ({ dir: 'down', solid: true, w: 1, h: 1, ...t, home: [t.x, t.y] }));
  Object.assign(world.hero, { x, y, px: x * TILE, py: y * TILE, dir, moving: null });
  world.path = []; releaseAll();
  Object.assign(state, { map: id, x, y, dir }); save(); hooks.onEnter(id);
}
export const refresh = () => {
  const { x, y, dir } = world.hero;
  const old = Object.fromEntries(world.things.map(t => [t.id, t]));
  world.things = hooks.thingsFor(world.id).map(t => ({ dir: old[t.id]?.dir || 'down', solid: true, w: 1, h: 1, ...t, home: [t.x, t.y] }));
  Object.assign(state, { x, y, dir }); save();
};
const charAt = (x, y) => world.map.rows[y]?.[x];
const covers = (t, x, y) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h;
export const thingAt = (x, y) => world.things.find(t => covers(t, x, y));
export function blocked(x, y) {
  const c = charAt(x, y);
  return c === undefined || SOLID.has(c) || world.things.some(t => t.solid && covers(t, x, y));
}
/** Shortest walk to a square, or next to it if it is solid. */
export function route(tx, ty, from = world.hero) {
  const goalSolid = blocked(tx, ty), key = (x, y) => y * 1000 + x, came = new Map([[key(from.x, from.y), null]]), q = [[from.x, from.y]];
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    if (goalSolid ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty) {
      const out = []; let k = key(x, y);
      while (came.get(k)) { const c = came.get(k); out.unshift(c.dir); k = c.from; }
      return out;
    }
    for (const d in DIRS) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1], k = key(nx, ny); if (!came.has(k) && !blocked(nx, ny)) { came.set(k, { from: key(x, y), dir: d }); q.push([nx, ny]); } }
  }
  return null;
}
export function act() {
  const h = world.hero; if (world.busy || h.moving) return;
  const [dx, dy] = DIRS[h.dir]; let x = h.x + dx, y = h.y + dy;
  let t = thingAt(h.x, h.y); if (!t?.act) t = thingAt(x, y);
  if (!t && charAt(x, y) === 'B') t = thingAt(x + dx, y + dy) || thingAt(x + 2 * dx, y + 2 * dy); // talk through the bars
  if (t?.act) { if (t.person) t.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[h.dir]; hooks.run(() => t.act(t)); }
  else if (charAt(x, y) === 'D') hooks.run(() => hooks.door(world.id, x, y));
}
export function tapTile(sx, sy) {
  if (world.busy) return;
  const x = Math.floor((sx + cam.x) / TILE), y = Math.floor((sy + cam.y) / TILE), h = world.hero;
  let t = thingAt(x, y) || thingAt(x, y + 1);
  if (t && !t.act) t = null;
  const gx = t ? Math.min(Math.max(x, t.x), t.x + t.w - 1) : x, gy = t ? Math.min(Math.max(y, t.y), t.y + t.h - 1) : y;
  let p = route(gx, gy), look = [gx, gy];
  if (!p && t && world.map.rows[gy]) for (const s of [2, -2, 3, -3]) { if (charAt(gx + Math.sign(s) * (Math.abs(s) - 1), gy) === 'B') p = route(gx + s, gy); if (p) break; }
  if (!p) return;
  world.path = p; world.onArrive = (t && (t.solid || p.length === 0)) || charAt(x, y) === 'D' ? () => {
    const dx = look[0] - h.x, dy = look[1] - h.y;
    if (dx || dy) h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    act();
  } : null;
  if (!p.length && world.onArrive) { const f = world.onArrive; world.onArrive = null; f(); }
}
export function update(dt) {
  world.time += dt; const h = world.hero;
  if (h.moving) {
    h.moving.t = Math.min(1, h.moving.t + dt / (hooks.speed?.() || 165));
    h.px = (h.moving.fx + (h.x - h.moving.fx) * h.moving.t) * TILE; h.py = (h.moving.fy + (h.y - h.moving.fy) * h.moving.t) * TILE;
    if (h.moving.t === 1) { h.moving = null; h.step ^= 1; arrive(); }
  }
  if (!h.moving && !world.busy) {
    const key = direction(); if (key) { world.path = []; world.onArrive = null; }
    const d = key || world.path.shift();
    if (d) {
      h.dir = d; const x = h.x + DIRS[d][0], y = h.y + DIRS[d][1];
      const bump = thingAt(x, y);
      if (bump?.touch) { world.path = []; releaseAll(); hooks.run(() => bump.touch(bump)); }
      else if (!blocked(x, y)) { h.moving = { fx: h.x, fy: h.y, t: 0 }; h.x = x; h.y = y; }
      else world.path = [];
    } else if (world.onArrive) { const f = world.onArrive; world.onArrive = null; f(); }
  }
  if (!world.busy) for (const t of world.things) if (t.roam) roam(t, dt);
}
function roam(t, dt) {
  t.wait = (t.wait ?? 600 + Math.random() * 900) - dt;
  if (t.glide) { t.glide = Math.max(0, t.glide - dt / 420); }
  if (t.wait > 0) return; t.wait = 900 + Math.random() * 1100;
  const d = Object.keys(DIRS)[Math.floor(Math.random() * 4)], x = t.x + DIRS[d][0], y = t.y + DIRS[d][1];
  if (Math.abs(x - t.home[0]) + Math.abs(y - t.home[1]) > t.roam || blocked(x, y) || (x === world.hero.x && y === world.hero.y)) return;
  t.from = [t.x, t.y]; t.x = x; t.y = y; t.glide = 1;
}
function arrive() {
  const h = world.hero; Object.assign(state, { x: h.x, y: h.y, dir: h.dir });
  const t = world.things.find(o => o.step && covers(o, h.x, h.y));
  if (t) { world.path = []; world.onArrive = null; releaseAll(); hooks.run(() => t.step(t)); }
}

/** Once the fine is in force, the foundries stop dumping and the brown water clears. */
const riverClean = () => world.id === 'river' && !!state.flags.sealRiver;
export const placeName = () => (riverClean() ? 'The Clear River' : world.map?.name || 'Title');

/* ---------- drawing ---------- */
export const cam = { x: 0, y: 0 };
export function draw(g, W, H) {
  const m = world.map, h = world.hero; if (!m) return;
  const mw = m.w * TILE, mh = m.h * TILE, f = Math.floor(world.time / 260);
  cam.x = mw <= W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, h.px + 8 - W / 2));
  cam.y = mh <= H ? (mh - H) / 2 : Math.max(0, Math.min(mh - H, h.py + 8 - H / 2));
  g.fillStyle = m.dark || world.map.music === 'star' ? '#0d0918' : '#2a5a38'; g.fillRect(0, 0, W, H);
  if (world.map.music === 'star') for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) g.drawImage(tile('x', (x * 7 + y * 3) / 16 % 7, f >> 2), x, y);
  g.save(); g.translate(-cam.x, -cam.y);
  const x0 = Math.max(0, Math.floor(cam.x / TILE)), x1 = Math.min(m.w - 1, Math.ceil((cam.x + W) / TILE)), y0 = Math.max(0, Math.floor(cam.y / TILE)), y1 = Math.min(m.h - 1, Math.ceil((cam.y + H) / TILE) + 1);
  const tall = [], clean = riverClean();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = clean && m.rows[y][x] === 'k' ? '~' : m.rows[y][x]; g.drawImage(tile(c, (x * 7 + y * 13) % 5, ANIMATED.has(c) ? f + (c === 't' ? x : 0) : 0), x * TILE, y * TILE);
    if (c === 'T') tall.push({ y: y * TILE + 16, img: tree(x * 3 + y), dx: x * TILE - 2, dy: y * TILE - 12 });
    if (c === 'p') tall.push({ y: y * TILE + 16, img: pillar(), dx: x * TILE, dy: y * TILE - 10 });
  }
  for (const t of world.things) {
    const k = t.glide || 0, x = (t.x + (t.from ? (t.from[0] - t.x) * k : 0)) * TILE, y = (t.y + (t.from ? (t.from[1] - t.y) * k : 0)) * TILE;
    const img = t.person ? person(t.person, t.dir) : t.look ? PROPS[t.look](f, t) : null;
    if (img) tall.push({ y: t.flat ? -1 : y + t.h * TILE, img, dx: Math.round(x + (t.w * TILE - img.width) / 2), dy: Math.round(y + t.h * TILE - img.height), bang: t.bang, bob: !!t.person });
  }
  const fr = h.moving ? (h.moving.t < .6 ? 1 + h.step : 0) : 0;
  tall.push({ y: h.py + 16.5, img: person('hero', h.dir, fr), dx: Math.round(h.px), dy: Math.round(h.py) - 5, shadow: true });
  tall.sort((a, b) => a.y - b.y);
  for (const t of tall) {
    if (t.bob || t.shadow) { g.fillStyle = 'rgba(20,10,30,.28)'; g.fillRect(t.dx + 3, t.dy + 18, 10, 3); }
    g.drawImage(t.img, t.dx, t.dy);
    if (t.bang) { const by = t.dy - 11 + Math.round(Math.sin(world.time / 220)); g.fillStyle = '#1d1430'; g.fillRect(t.dx + t.img.width / 2 - 3, by, 6, 10); g.fillStyle = '#ffd35c'; g.fillRect(t.dx + t.img.width / 2 - 1, by + 1, 2, 5); g.fillRect(t.dx + t.img.width / 2 - 1, by + 7, 2, 2); }
  }
  g.restore();
  if (m.dark) {
    const lx = h.px - cam.x + 8, ly = h.py - cam.y + 8, l = g.createRadialGradient(lx, ly, 30, lx, ly, Math.max(W, H) * .62);
    l.addColorStop(0, 'rgba(8,4,20,0)'); l.addColorStop(1, 'rgba(8,4,20,.62)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  }
}
