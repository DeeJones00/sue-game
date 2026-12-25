// Regras do jogo, sem nada de tela.
const TRAY_SIZE = 7, PER_ROOM = 5;
const roomOf = n => Math.floor(n / PER_ROOM) % ROOMS.length;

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

function overlaps(low, high) { // mais de 20% do objeto de baixo está coberto?
  const c1 = Math.cos(low.r), s1 = Math.sin(low.r), c2 = Math.cos(high.r), s2 = Math.sin(high.r);
  if (Math.hypot(low.x - high.x, low.y - high.y) > 80) return false;
  let hit = 0;
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
    const u = a / 3 * low.w * .4, v = b / 3 * low.h * .4;
    const x = low.x + u * c1 - v * s1 - high.x, y = low.y + u * s1 + v * c1 - high.y;
    if (Math.abs(x * c2 + y * s2) < high.w * .42 && Math.abs(y * c2 - x * s2) < high.h * .42) hit++;
  }
  return hit > 49 * .2;
}

function attempt(n, rand, limit) {
  const room = ROOMS[roomOf(n)], pick = a => a[rand() * a.length | 0];
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const names = mix(room.kinds).slice(0, Math.min(10, 4 + (n / 2 | 0)));
  let specs = Array.from({ length: Math.min(17, 4 + Math.round(n * .7)) }, (_, i) => [names[i % names.length], n < 2 ? 3 : 3 + (rand() * 3 | 0)]);
  const all = mix(specs.flatMap(([k, c]) => Array(c).fill(k)));
  const H = Math.min(370, 110 + all.length * 4), items = [];
  for (const kind of all) {
    const id = pick(KINDS[kind]), [w, h] = SPRITES[id], z = Math.min(56 / Math.sqrt(w * h), 68 / Math.max(w, h));
    let best, far = -1;
    for (let t = 0; t < 5; t++) {
      const x = 50 + rand() * 300, y = 735 - rand() * H;
      if (y > 675 && Math.abs(x - 200) > 105) continue; // cantos dos botões
      const d = Math.min(999, ...items.map(o => Math.hypot(o.x - x, o.y - y)));
      if (d > far) { far = d; best = { x, y }; }
    }
    items.push({ kind, id, ...(best || { x: 200, y: 640 }), r: (rand() - .5) * .5, w: w * z, h: h * z });
  }
  items.sort((a, b) => a.y - b.y + (a.x - b.x) * .15); // quem está na frente fica por cima
  const L = { n, room: roomOf(n), items, baskets: [], covers: items.map((a, i) => items.map((_, j) => j).filter(j => j > i && overlaps(a, items[j]))) };
  // As cestas são escolhidas enquanto a fase é resolvida, então a solução sempre existe
  const s = start(L, s => {
    if (!specs.length) return;
    const cost = ([k, c]) => {
      const digs = s.left.filter(i => items[i].kind === k).map(i => digFor(L, s, i)).sort((a, b) => a.length - b.length).slice(0, c);
      return new Set(digs.flat().filter(i => items[i].kind !== k && wanted(s, items[i].kind) < 0)).size - 2 * s.tray.filter(i => items[i].kind === k).length + (wanted(s, k) >= 0 ? 50 : 0);
    };
    const spec = specs.map(p => [cost(p), p]).sort((a, b) => a[0] - b[0])[Math.min(specs.length - 1, rand() * (n < 5 ? 1 : n < 15 ? 2 : 3) | 0)][1];
    specs = specs.filter(p => p !== spec); L.baskets.push(spec);
    return spec;
  });
  while (!won(s)) {
    const i = suggest(L, s);
    if (i === undefined || i === null || !take(L, s, i) || s.tray.length > limit) return null;
  }
  return L;
}
function makeLevel(n) {
  for (let t = 0; ; t++) { const L = attempt(n, rng(n * 7919 + t * 104729 + 1), n < 5 ? 4 : t < 40 ? 5 : 6); if (L) return L; }
}
