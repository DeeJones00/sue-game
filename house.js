// A casa e a cidade em 3D: um mapa que se arrasta e aproxima com dois dedos. O desenho vem de house/ e as medidas de land.js.
const Land = (() => {
  const { box: B, side, at, ax, ay, maps } = LAND, layer = document.querySelector('#land'), tags = document.querySelector('#tags'), view = document.querySelector('#map');
  const S = Math.min(1, 1.5 / devicePixelRatio), MAX = 2; // S: tamanho em que o mapa é montado (o mesmo das imagens, para não gastar memória à toa)
  const cam = { x: 0, y: 0, z: 1 }; // ponto do mapa no centro da tela e aproximação
  const minZ = () => Math.max(view.clientWidth / F.w, view.clientHeight / F.h), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  let run = 0, map, F, first, mids, edge, ends; // mapa aberto, o quadro dele, o número do primeiro lugar, meios e limites
  const point = (x, y) => [at[0] + ax[0] * x + ay[0] * y, at[1] + ax[1] * x + ay[1] * y];
  const spot = (i, x, y) => point(x, y).map((n, j) => n + map.rooms[i - first][j]);
  const mapOf = i => maps.findLast(m => i >= m.first);
  function pick(m) {
    map = m; F = m.frame; first = m.first; mids = m.rooms.map((_, i) => spot(first + i, side / 2, side / 2));
    const X = mids.map(p => p[0]), Y = mids.map(p => p[1]);
    ends = [Math.min(...Y), Math.max(...Y)]; edge = { l: Math.min(...X) - 300, r: Math.max(...X) + 300, t: Math.min(...Y) - 600, b: Math.max(...Y) + 200 }; // o centro da tela nunca se perde longe dos lugares
  }
  pick(maps[0]);
  let low = 0; // altura da ficha, que cobre a parte de baixo

  function place() {
    const W = view.clientWidth, H = view.clientHeight;
    cam.z = clamp(cam.z, minZ(), MAX);
    cam.x = clamp(cam.x, edge.l, edge.r); cam.y = clamp(cam.y, edge.t, edge.b + low / 2 / cam.z);
    const hi = ends[0] + (H / 2 - 60) / cam.z, lo = ends[1] + 120 - (H / 2 - low - 14) / cam.z;
    if (lo < hi) cam.y = clamp(cam.y, lo, hi); // de longe, com tudo cabendo, nada fica atrás da ficha
    cam.x = clamp(cam.x, F.x + W / 2 / cam.z, F.x + F.w - W / 2 / cam.z);
    cam.y = clamp(cam.y, F.y + H / 2 / cam.z, F.y + F.h - H / 2 / cam.z);
    layer.style.transform = `translate(${W / 2 - (cam.x - F.x) * cam.z}px,${H / 2 - (cam.y - F.y) * cam.z}px) scale(${cam.z / S})`;
    const k = clamp(.5 + cam.z, .66, 1); // de longe, os nomes encolhem um pouco para não se cobrirem
    for (const t of tags.children) { const [a, b] = spot(+t.dataset.i, side * .76, side * .76); t.style.transform = `translate(${W / 2 + (a - cam.x) * cam.z}px,${H / 2 + (b - cam.y) * cam.z}px) translate(-50%,-50%) scale(${k})`; }
  }
  function draw(m, state, text, home) { // m: mapa; state(i): 'ok' | 'now' | 'lock'; home: cômodo onde o gatinho está
    const img = (src, x, y, w, h, cls = '') => `<img class="${cls}" alt="" draggable="false" src="${src}" style="left:${(x - F.x) * S}px;top:${(y - F.y) * S}px;width:${w * S}px;height:${h * S}px">`;
    pick(m); const dir = m.dir, [my, mh] = m.mid; let html = img(`${dir}/land4.webp`, F.x, F.y, F.w, my - F.y + 1) + img(`${dir}/land5.webp`, F.x, my + mh - 1, F.w, F.y + F.h - my - mh + 1), names = '';
    for (let i = 0; i < 4; i++) html += img(`${dir}/land${i}.webp`, F.x + i % 2 * F.w / 2, my + (i >> 1) * mh / 2, F.w / 2 + 1, mh / 2 + 1);
    for (const n of m.order) { // -1: o corredor
      if (n < 0) { html += img('house/hall.webp', ...m.hall); continue; }
      const [x, y] = m.rooms[n], i = first + n;
      html += img(`${dir}/${i}-${{ ok: 'ok', now: 'mess', lock: 'lock' }[state(i)]}.webp`, x + B[0], y + B[1], B[2], B[3]);
      if (i === home) { const [a, b] = spot(i, side * .4, side * .86); html += img('sprites/gato-0-l.webp', a - 42, b - 84, 84, 108, 'pet'); }
    }
    for (const [t, x, y, s] of m.trees) html += img(`house/tree${t}.webp`, x - 60 * s, y - 170 * s, 120 * s, 190 * s);
    for (let i = first; i < first + m.rooms.length; i++) names += `<b class="tag ${state(i)}" data-i="${i}">${state(i) === 'lock' ? '<svg><use href="#i-lock"/></svg>' : ''}${text(i)}</b>`;
    layer.style.width = F.w * S + 'px'; layer.style.height = F.h * S + 'px'; layer.innerHTML = html; tags.innerHTML = names; place();
  }
  function go(i, glide, card = 0) { // leva a câmera a um cômodo, sem desfazer a aproximação escolhida
    const near = clamp(view.clientWidth / 640, minZ(), MAX), z = glide ? clamp(cam.z, near, near * 2) : near; low = card;
    const [x, y] = mids[i - first]; fly({ x, y: y - 40 + low / 2 / z, z }, glide);
  }
  function zoom(k) { // botões + e −: em torno do meio da parte livre da tela
    const z = clamp(goal * k, minZ(), MAX), up = low / 2; fly({ x: cam.x, y: cam.y - up / cam.z + up / z, z }, true, 260);
  }
  let goal = 1;
  function fly(to, glide, ms = 450) {
    const from = { ...cam }, t0 = performance.now(), me = ++run; goal = to.z;
    if (!glide || matchMedia('(prefers-reduced-motion:reduce)').matches) { Object.assign(cam, to); return place(); }
    (function frame(t) {
      if (me !== run) return;
      const p = clamp((t - t0) / ms, 0, 1), e = 1 - (1 - p) ** 3;
      for (const k in to) cam[k] = from[k] + (to[k] - from[k]) * e;
      place(); if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }
  function pet(sx, sy) { // tocou no gatinho?
    const img = layer.querySelector('.pet'), r = img && img.getBoundingClientRect();
    if (!r || sx < r.left || sx > r.right || sy < r.top || sy > r.bottom) return false;
    Land.onpet(img); return true;
  }
  function find(sx, sy) { // cômodo sob um ponto da tela
    const px = (sx - view.clientWidth / 2) / cam.z + cam.x - at[0], py = (sy - view.clientHeight / 2) / cam.z + cam.y - at[1], det = ax[0] * ay[1] - ay[0] * ax[1];
    const x = (px * ay[1] - ay[0] * py) / det, y = (ax[0] * py - ax[1] * px) / det;
    const inside = (x, y) => map.rooms.findIndex(([a, b]) => { const u = x - (a * ay[1] - ay[0] * b) / det, v = y - (ax[0] * b - ax[1] * a) / det; return u >= 0 && v >= 0 && u < side && v < side; });
    const i = inside(x, y); if (i >= 0) return first + i;
    for (let up = 40; up <= 240; up += 40) { const j = inside(x + up, y + up); if (j >= 0) return first + j; } // parede do fundo
    return -1;
  }

  const fingers = new Map(); let moved = 0, speed = [0, 0], last = 0;
  view.addEventListener('pointerdown', e => { run++; goal = cam.z; view.setPointerCapture(e.pointerId); moved = fingers.size ? 99 : 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); speed = [0, 0]; last = e.timeStamp; });
  view.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return;
    const now = [e.clientX, e.clientY], dx = now[0] - old[0], dy = now[1] - old[1], other = [...fingers].find(([id]) => id !== e.pointerId);
    moved = Math.max(moved, Math.hypot(dx, dy)); if (moved < 9) return; // treme um pouco, ainda é toque
    if (other) { // pinça: o ponto entre os dedos fica parado
      const o = other[1], r = view.getBoundingClientRect(), mx = (now[0] + o[0]) / 2 - r.left - r.width / 2, my = (now[1] + o[1]) / 2 - r.top - r.height / 2, z0 = cam.z;
      const z = clamp(z0 * Math.hypot(now[0] - o[0], now[1] - o[1]) / Math.max(1, Math.hypot(old[0] - o[0], old[1] - o[1])), minZ(), MAX);
      cam.x += (mx - dx / 2) / z0 - mx / z; cam.y += (my - dy / 2) / z0 - my / z; cam.z = goal = z;
    } else {
      cam.x -= dx / cam.z; cam.y -= dy / cam.z;
      const dt = Math.max(8, e.timeStamp - last); speed = [speed[0] * .5 + dx / dt * .5, speed[1] * .5 + dy / dt * .5]; last = e.timeStamp;
    }
    fingers.set(e.pointerId, now); place();
  });
  const lift = e => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    if (e.type === 'pointerup' && moved < 9) { if (pet(e.clientX, e.clientY)) return; const r = view.getBoundingClientRect(), i = find(e.clientX - r.left, e.clientY - r.top); return Land.onroom(i); }
    if (e.timeStamp - last > 80) return;
    const me = ++run; let t0 = performance.now(); // solta com embalo
    requestAnimationFrame(function frame(t) { if (me !== run) return; const dt = Math.min(40, Math.max(0, t - t0)); t0 = t; cam.x -= speed[0] * dt / cam.z; cam.y -= speed[1] * dt / cam.z; speed = speed.map(v => v * .965 ** (dt / 16)); place(); if (Math.hypot(...speed) > .02) requestAnimationFrame(frame); });
  };
  view.addEventListener('pointerup', lift); view.addEventListener('pointercancel', lift);
  addEventListener('resize', () => { if (view.clientWidth) place(); });
  return { draw, mapOf, maps, go, zoom, cam, spot, onroom() { }, onpet() { } };
})();
