// Ao publicar mudanças, aumente a versão aqui e em index.html (#version): é ela que atualiza o app instalado.
const CACHE = 'cantinho-27';
importScripts('sprites.js');
const FILES = ['./', 'index.html', 'style.css', 'sprites.js', 'seeds.js', 'spots.js', 'art.js', 'core.js', 'land.js', 'house.js', 'game.js', 'manifest.webmanifest', 'fonts/lilita-one.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', ...[1, 2, 3].map(k => `sounds/miado-${k}.mp3`), ...['corpo', 'rabo', 'cabeca', 'pisca', 'feliz', 'julgando', 'dormindo'].map(c => `cats/gato-${c}.webp`), 'house/hall.webp', 'house/tree0.webp', 'house/tree1.webp', ...['house', 'city', 'farm', 'town'].flatMap(d => [0, 1, 2, 3, 4, 5].map(k => `${d}/land${k}.webp`)),
  ...Array.from({ length: 35 }, (_, i) => [`rooms/${i}.webp`, `rooms/${i}-ok.webp`, ...['ok', 'mess', 'lock'].map(s => `${['house', 'house', 'house', 'city', 'farm', 'town', 'island'][i / 5 | 0]}/${i}-${s}.webp`)]).flat()];
const ITEMS = Object.keys(SPRITES).map(id => `sprites/${id}.webp`), fresh = f => new Request(f, { cache: 'reload' });
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(FILES.map(fresh));
  // são centenas de objetos: baixa aos poucos e, se algum falhar, ele é guardado quando for usado
  for (let i = 0; i < ITEMS.length; i += 40) await Promise.all(ITEMS.slice(i, i + 40).map(f => c.add(fresh(f)).catch(() => c.add(fresh(f)).catch(() => { }))));
}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cantinho-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => await c.match(e.request, { ignoreSearch: true }) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
});
