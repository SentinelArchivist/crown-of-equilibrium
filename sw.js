// Made by tools/build-offline.mjs. Keeps the whole game on the device so it runs with no internet.
const CACHE = 'crown-31f7ec4ffd6b';
const FILES = [
 "./",
 "index.html",
 "manifest.webmanifest",
 "css/game.css",
 "icons/icon-180.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "src/battle/battle.js",
 "src/battle/gridview.js",
 "src/battle/more.js",
 "src/content/ai2040.js",
 "src/content/codex.js",
 "src/content/common.js",
 "src/content/errata.js",
 "src/content/exercises.js",
 "src/content/lab.js",
 "src/content/maps.js",
 "src/content/practice.js",
 "src/content/region1.js",
 "src/content/region2.js",
 "src/content/region3.js",
 "src/content/region4.js",
 "src/content/region5.js",
 "src/content/region6.js",
 "src/content/regions.js",
 "src/engine/art.js",
 "src/engine/audio.js",
 "src/engine/input.js",
 "src/engine/ui.js",
 "src/engine/world.js",
 "src/learning/skills.js",
 "src/main.js",
 "src/notes.js",
 "src/share.js",
 "src/state.js",
 "src/theory/generate.js",
 "src/theory/solver.js",
 "src/version.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('crown-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
