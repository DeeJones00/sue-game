// Regras do jogo, sem nada de tela.
const TRAY_SIZE = 7, PER_ROOM = 5;
const TOTAL = ROOMS.length * PER_ROOM, roomOf = n => Math.min(ROOMS.length - 1, Math.floor(n / PER_ROOM));

function rng(a) {
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// estado: left = índices na pilha, tray = índices na bandeja, baskets = [{kind, need, have} | null] x3
const clone = s => ({ ...s, left: [...s.left], tray: [...s.tray], baskets: s.baskets.map(b => b && { ...b }) });
const coversOf = (L, s, i) => L.covers[i].filter(j => s.left.includes(j));
const isFree = (L, s, i) => !coversOf(L, s, i).length;
const wanted = (s, kind) => s.baskets.findIndex(b => b && b.kind === kind);

function nextBasket(L, s, k) {
  const spec = s.choose ? s.choose(s) : L.baskets[s.next];
  s.next++;
  if (!spec) { s.baskets[k] = null; return; }
  const b = s.baskets[k] = { kind: spec[0], need: spec[1], have: 0 };
  s.tray = s.tray.filter(i => L.items[i].kind !== b.kind || b.have === b.need || !++b.have);
  if (b.have === b.need) nextBasket(L, s, k);
}
function start(L, choose) {
  const s = { left: L.items.map((_, i) => i), tray: [], baskets: [null, null, null], next: 0, choose };
  for (let k = 0; k < 3; k++) nextBasket(L, s, k);
  return s;
}
// Tira o objeto da pilha. Devolve onde caiu ({basket} ou {tray}), ou null se não couber.
function take(L, s, i) {
  const k = wanted(s, L.items[i].kind);
  if (k < 0 && s.tray.length >= TRAY_SIZE) return null;
  s.left = s.left.filter(j => j !== i);
  if (k < 0) { s.tray.push(i); return { tray: s.tray.length - 1 }; }
  const b = s.baskets[k], full = ++b.have === b.need;
  if (full) nextBasket(L, s, k);
  return { basket: k, full };
}
const won = s => !s.left.length && !s.tray.length;
const stuck = (L, s) => !won(s) && s.tray.length >= TRAY_SIZE && !s.left.some(i => wanted(s, L.items[i].kind) >= 0 && isFree(L, s, i));

function digFor(L, s, i) { // tudo o que precisa sair para liberar i
  const seen = new Set([i]), todo = [i];
  while (todo.length) for (const j of coversOf(L, s, todo.pop())) if (!seen.has(j)) { seen.add(j); todo.push(j); }
  return [...seen];
}
// Melhor próximo objeto: o que ocupa menos espaço da bandeja
function suggest(L, s) {
  let best = null, score = 1e9;
  for (const i of s.left) {
    if (wanted(s, L.items[i].kind) < 0) continue;
    const dig = digFor(L, s, i), v = dig.filter(j => wanted(s, L.items[j].kind) < 0).length * 100 + dig.length;
    if (v < score) { score = v; best = dig; }
  }
  return best && best.find(j => isFree(L, s, j));
}

// Silhueta de cada objeto numa grade fina, preenchida a partir do contorno real
const GRID = 48, shapes = {};
function shape(id) {
  if (shapes[id]) return shapes[id];
  const [w, h, loops] = SPRITES[id], on = new Uint8Array(GRID * GRID), pts = [];
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const x = (i + .5) / GRID * w, y = (j + .5) / GRID * h;
    const inside = loops.some(p => { let c = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if (p[a + 1] > y !== p[b + 1] > y && x < (p[b] - p[a]) * (y - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) c = !c; return c; });
    if (inside) { on[j * GRID + i] = 1; pts.push([(i + .5) / GRID - .5, (j + .5) / GRID - .5]); }
  }
  return shapes[id] = { on, pts };
}
function touches(o, x, y) { // o ponto está dentro do contorno do objeto?
  const c = Math.cos(o.r), s = Math.sin(o.r), dx = x - o.x, dy = y - o.y;
  const u = (dx * c + dy * s) / o.w + .5, v = (dy * c - dx * s) / o.h + .5;
  return u >= 0 && u < 1 && v >= 0 && v < 1 && !!shape(o.id).on[(v * GRID | 0) * GRID + (u * GRID | 0)];
}
function overlaps(low, high) { // qualquer sobreposição visível bloqueia (1,5% é só um encostar de bordas)
  if (Math.hypot(low.x - high.x, low.y - high.y) > (Math.hypot(low.w, low.h) + Math.hypot(high.w, high.h)) / 2) return false;
  const { pts } = shape(low.id), c = Math.cos(low.r), s = Math.sin(low.r), limit = pts.length * .015;
  let hit = 0;
  for (const [u, v] of pts) { const a = u * low.w, b = v * low.h; if (touches(high, low.x + a * c - b * s, low.y + a * s + b * c) && ++hit > limit) return true; }
  return false;
}

const WET = ['Pato', 'Esponja', 'Sabonete', 'Balde']; // o que pode ficar na água
const TOP = 490; // acima disso ficam as caixas
const iso = (x, y, z) => [SCENE.w / 2 + (x - y) * .866, SCENE.y0 + (x + y) * .5 - z]; // do cômodo em 3D para a tela
// Caixas em 3D: [x0, y0, z0, x1, y1, z1]
const hits = (a, b, g) => a[0] < b[3] - g && b[0] < a[3] - g && a[1] < b[4] - g && b[1] < a[4] - g && a[2] < b[5] - .5 && b[2] < a[5] - .5;
const behind = (a, b) => (a[3] <= b[0] + 1 || a[4] <= b[1] + 1 || a[5] <= b[2] + 1) && !(b[3] <= a[0] + 1 || b[4] <= a[1] + 1 || b[5] <= a[2] + 1);
const hull = ([a, b, c, d, e, f]) => [[a, b, f], [d, b, f], [d, b, c], [d, e, c], [a, e, c], [a, e, f]].map(p => iso(...p));
const inHull = (H, x, y) => H.every((a, i) => { const b = H[(i + 1) % 6]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0; });
const solidsOf = room => PLACES[room].hulls ||= PLACES[room].solid.map(([x, y, z, w, d, h]) => { const b = [x, y, z, x + w, y + d, z + h]; return [b, hull(b)]; });

// Espalha a bagunça como no mundo real: cada objeto ocupa um volume, apoiado num móvel, no chão ou em cima de outro de topo plano, ou pendurado numa quina ou parede
function scatter(all, room, size, rand, mix) {
  const P = PLACES[room], solids = solidsOf(room), items = [], pick = a => a[rand() * a.length | 0];
  const side = id => id.split('-')[2], put = (kind, id, X, Y, Z, own) => { // devolve o objeto se couber ali e ficar à vista
    const [w, h, , [sw, sh], [ax, ay], [x0, y0, z0, x1, y1, z1]] = SPRITES[id], [sx, sy] = iso(X, Y, Z), k = size / PX;
    const o = { kind, id, x: sx + (w / 2 - ax) * k, y: sy + (h / 2 - ay) * k, r: 0, w: w * k, h: h * k, box: [X + x0 * size, Y + y0 * size, Z + z0 * size, X + x1 * size, Y + y1 * size, Z + z1 * size], at: [X, Y, Z], own };
    const L = o.x - sw * k / 2, R = o.x + sw * k / 2, T = o.y - sh * k / 2, B = o.y + sh * k / 2;
    if (L < 36 || R > SCENE.w - 36 || T < TOP + 8 || B > SCENE.h - 16 || (B > SCENE.h - 160 && (L < 150 || R > SCENE.w - 150))) return null; // caixas, botões e bordas da tela
    const pts = [[o.x, T + 5], [L + 6, o.y], [R - 6, o.y], [o.x, o.y], [o.x, B - 5]];
    for (let i = 0; i < solids.length; i++) if (i !== own) { const [b, H] = solids[i]; if (hits(o.box, b, 3) || (!behind(b, o.box) && pts.some(p => inHull(H, ...p)))) return null; } // dentro ou atrás de um móvel
    return o;
  };
  const room4 = (o, under) => items.every(q => q === under || q.hang || !hits(o.box, q.box, 4 + Math.min(o.box[3] - o.box[0], o.box[4] - o.box[1], q.box[3] - q.box[0], q.box[4] - q.box[1]) * .2));
  const spots = mix([...P.edge.map(e => ['d' + e[3].toLowerCase(), e]), ...P.wall.map(e => [e[3] === 'L' ? 'wl' : 'wr', e])]);
  let hung = Math.round(all.length * .2);
  const area = P.top.map(t => (t[3] * t[4]) ** .7 * (t[5] < 0 ? .5 : 1)), sum = area.reduce((a, b) => a + b, 0);
  const some = () => { let v = rand() * sum, i = 0; while ((v -= area[i]) > 0 && i < area.length - 1) i++; return P.top[i]; };
  const used = {}, low = id => SPRITES[id][5][5] * size < 17; // baixinho: pode empilhar mais
  for (const kind of all) {
    const ids = mix(KINDS[kind]).sort((a, b) => (used[a] || 0) - (used[b] || 0)); let o = null; // varia os modelos
    if (hung > 0) for (const id of ids) { // pendurado, se houver lugar do tipo certo
      const i = spots.findIndex(s => s[0] === side(id)); if (i < 0) continue;
      const [t, [X, Y, Z, , own]] = spots.splice(i, 1)[0], f = SPRITES[id][5]; o = put(kind, id, X, Y, t[0] === 'w' ? Z - f[5] * size : Z, own);
      if (o && items.some(q => q.hang && hits(o.box, q.box, 1))) o = null;
      if (o) { o.hang = true; hung--; break; }
    }
    const rest = ids.filter(i => side(i).length < 2), fits = []; // entre alguns lugares possíveis, usa o cômodo todo: foge dos montes e, depois dos primeiros, encosta por cima de um vizinho
    for (let t = 0; t < 260 && !o && fits.length < 8; t++) {
      const id = rest[t % rest.length], [x0, y0, , x1, y1, z1] = SPRITES[id][5].map(v => v * size), fw = x1 - x0, fd = y1 - y0, way = t < 90 ? rand() : 1;
      if (way < .12 && P.cell.length) { // vão de estante: só o que cabe em pé e na profundidade
        const [X, Y, Z, w, h, s, own] = pick(P.cell), [a, b] = s === 'L' ? [fw, fd] : [fd, fw]; if (a + b * .5 > w + 5 || z1 + b * .8 > h + 5) continue;
        o = s === 'L' ? put(kind, id, X - (x0 + x1) / 2 - b * .2, Y + 3 - y1, Z, own) : put(kind, id, X + 3 - x1, Y - (y0 + y1) / 2 - b * .2, Z, own);
        if (o && !room4(o)) o = null; else if (o) o.cell = [X, Y, Z, w, h, s];
      } else if (way < .22 && items.length > 4) { // em cima de outro de topo plano
        const u = pick(items), [a, b, , c, d] = SPRITES[u.id][5]; let lid = u.hang || u.cell || u.id === id || (u.level || 0) >= (low(u.id) ? 2 : 1) ? null : SPRITES[u.id][6] || (low(u.id) ? [a * .8, b * .8, c * .8, d * .8] : null); if (!lid) continue;
        lid = lid.map(v => v * size); const W = lid[2] - lid[0], D = lid[3] - lid[1]; if (W * D < fw * fd * .3 || Math.max(fw - W, fd - D) > 18) continue;
        o = put(kind, id, u.at[0] + (lid[0] + lid[2]) / 2 - (x0 + x1) / 2 + (rand() - .5) * W * .45, u.at[1] + (lid[1] + lid[3]) / 2 - (y0 + y1) / 2 + (rand() - .5) * D * .45, u.box[5] - (SPRITES[u.id][6] ? .3 : 3), u.own);
        if (o && !room4(o, u)) o = null; else if (o) o.level = (u.level || 0) + 1;
      } else { // num tampo, assento, tapete ou no chão; pode passar um pouco da beirada
        const [X, Y, Z, w, d, own, wet] = some(), over = v => z1 < 24 ? 5 + v * .16 : 3 + v * .1, ox = over(fw), oy = over(fd), gx = w + 2 * ox - fw, gy = d + 2 * oy - fd; if (gx < 0 || gy < 0 || (wet && !WET.includes(kind))) continue;
        o = put(kind, id, X - ox - x0 + rand() * gx, Y - oy - y0 + rand() * gy, Z, own); if (o && !room4(o)) o = null;
      }
      if (o) { const by = items.filter(q => Math.hypot(q.x - o.x, q.y - o.y) < 66).length, on = items.length > all.length * .2 && items.some(q => Math.abs(q.x - o.x) < (q.w + o.w) * .34 && Math.abs(q.y - o.y) < (q.h + o.h) * .34); o.near = by * (by > 4 ? 3 : 1) - (on ? 6 : 0) + rand() * .5; fits.push(o); o = null; }
    }
    o ||= fits.sort((a, b) => a.near - b.near)[0]; if (!o) return null;
    items.push(o); used[o.id] = (used[o.id] || 0) + 1;
  }
  // de trás para a frente, como os móveis
  const out = [], done = new Set(), key = o => (o.box[0] + o.box[1] + o.box[3] + o.box[4]) / 2 + (o.hang ? 0 : o.at[2] * .02), list = [...items].sort((a, b) => key(a) - key(b));
  const visit = o => { if (done.has(o)) return; done.add(o); for (const q of list) if (q !== o && !done.has(q) && behind(q.box, o.box)) visit(q); out.push(o); };
  list.forEach(visit);
  return out;
}

function attempt(n, rand, limit) { // limit: máximo de espaços da bandeja que a solução pode usar
  const room = ROOMS[roomOf(n)];
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const size = 1.12, wild = 2.5 + rand() * 4; // tamanho dos objetos e variação na ordem das caixas
  const names = mix(room.kinds).slice(0, Math.min(20, 8 + (n / 2 | 0)));
  let specs = Array.from({ length: Math.min(32, n < 1 ? 11 : 16 + Math.round(n * 1.3)) }, (_, i) => [names[i % names.length], n < 1 ? 3 : 3 + (rand() * 3 | 0)]);
  const all = mix(specs.flatMap(([k, c]) => Array(c).fill(k)));
  const items = scatter(all, roomOf(n), size, rand, mix); if (!items) return null;
  const L = { n, room: roomOf(n), items, baskets: [], covers: items.map((a, i) => items.map((_, j) => j).filter(j => j > i && overlaps(a, items[j]))) };
  // As cestas são escolhidas enquanto a fase é resolvida, então a solução sempre existe
  const s = start(L, s => {
    if (!specs.length) return;
    const cost = ([k, c]) => {
      const digs = s.left.filter(i => items[i].kind === k).map(i => digFor(L, s, i)).sort((a, b) => a.length - b.length).slice(0, c);
      return new Set(digs.flat().filter(i => items[i].kind !== k && wanted(s, items[i].kind) < 0)).size - 2 * s.tray.filter(i => items[i].kind === k).length + (wanted(s, k) >= 0 ? 50 : 0);
    };
    const spec = specs.map(p => [cost(p), p]).sort((a, b) => a[0] - b[0])[Math.min(specs.length - 1, rand() * (n < 1 ? 1 : wild) | 0)][1];
    specs = specs.filter(p => p !== spec); L.baskets.push(spec);
    return spec;
  });
  while (!won(s)) {
    const i = suggest(L, s);
    if (i === undefined || i === null || !take(L, s, i) || s.tray.length > limit) return null;
  }
  return L;
}
const trySeed = (n, t) => attempt(n, rng(n * 7919 + t * 104729 + 1), n < 1 ? 4 : TRAY_SIZE - 1);
function makeLevel(n) { // SEEDS (tools/pick-levels.js) guarda as fases que só passam com planejamento
  for (let t = SEEDS[n] || 0; ; t++) { const L = trySeed(n, t); if (L) return L; }
}
