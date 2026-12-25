// Ao publicar mudanças, aumente a versão para atualizar o app instalado.
const CACHE = 'cantinho-7';
importScripts('sprites.js');
const FILES = ['./', 'index.html', 'style.css', 'sprites.js', 'seeds.js', 'art.js', 'core.js', 'land.js', 'house.js', 'game.js', 'manifest.webmanifest', 'fonts/lilita-one.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', ...[1, 2, 3].map(k => `sounds/miado-${k}.mp3`), 'house/hall.webp', 'house/tree0.webp', 'house/tree1.webp', ...[0, 1, 2, 3].map(k => `house/land${k}.webp`),
  ...Array.from({ length: 10 }, (_, i) => [`rooms/${i}.webp`, `rooms/${i}-ok.webp`, `house/${i}-ok.webp`, `house/${i}-mess.webp`, `house/${i}-lock.webp`]).flat(), ...Object.keys(SPRITES).map(id => `sprites/${id}.webp`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cantinho-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
