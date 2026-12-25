// A casa em 3D: um mapa que se arrasta e aproxima com dois dedos. O desenho vem de house/ e as medidas de land.js.
const Land = (() => {
  const { frame: F, box: B, side, at, ax, ay } = LAND, layer = document.querySelector('#land'), view = document.querySelector('#map');
  const cam = { x: 0, y: 0, z: 1 }; // ponto do mapa no centro da tela e aproximação
  const minZ = () => Math.max(view.clientWidth / F.w, view.clientHeight / F.h), clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  let run = 0;
  const point = (x, y) => [at[0] + ax[0] * x + ay[0] * y, at[1] + ax[1] * x + ay[1] * y];
  const spot = (i, x, y) => point(x, y).map((n, j) => n + LAND.rooms[i][j]);

  function place() {
    const W = view.clientWidth, H = view.clientHeight;
    cam.z = clamp(cam.z, minZ(), 1.5);
    cam.x = clamp(cam.x, F.x + W / 2 / cam.z, F.x + F.w - W / 2 / cam.z);
    cam.y = clamp(cam.y, F.y + H / 2 / cam.z, F.y + F.h - H / 2 / cam.z);
    layer.style.transform = `translate(${W / 2 - (cam.x - F.x) * cam.z}px,${H / 2 - (cam.y - F.y) * cam.z}px) scale(${cam.z})`;
    layer.style.setProperty('--k', 1 / cam.z);
  }
  function draw(state, text, home) { // state(i): 'ok' | 'now' | 'lock'; home: cômodo onde o gatinho está
    const img = (src, x, y, w, h, cls = '') => `<img class="${cls}" alt="" draggable="false" src="${src}" style="left:${x - F.x}px;top:${y - F.y}px;width:${w}px;height:${h}px">`;
    let html = '';
    for (let i = 0; i < 4; i++) html += img(`house/land${i}.webp`, F.x + i % 2 * F.w / 2, F.y + (i >> 1) * F.h / 2, F.w / 2 + .5, F.h / 2 + .5);
    for (const [n, i] of LAND.order.entries()) {
      if (n === 3) html += img('house/hall.webp', ...LAND.hall);
      const [x, y] = LAND.rooms[i];
      html += img(`house/${i}-${{ ok: 'ok', now: 'mess', lock: 'lock' }[state(i)]}.webp`, x + B[0], y + B[1], B[2], B[3]);
      if (i === home) { const [a, b] = spot(i, side * .4, side * .86); html += img('sprites/gato-sentado.webp', a - 42, b - 106, 84, 108, 'pet'); }
    }
    for (const [t, x, y, s] of LAND.trees) html += img(`house/tree${t}.webp`, x - 60 * s, y - 170 * s, 120 * s, 190 * s);
    for (const i of LAND.rooms.keys()) { const [a, b] = spot(i, side * .76, side * .76); html += `<b class="tag ${state(i)}" data-i="${i}" style="left:${a - F.x}px;top:${b - F.y}px">${state(i) === 'lock' ? '<svg><use href="#i-lock"/></svg>' : ''}${text(i)}</b>`; }
    layer.style.width = F.w + 'px'; layer.style.height = F.h + 'px'; layer.innerHTML = html; place();
  }
  function go(i, glide, low = 0) { // leva a câmera a um cômodo; low: quanto a ficha cobre embaixo
    const [x, y] = spot(i, side / 2, side / 2), z = clamp(view.clientWidth / 640, minZ(), 1.5), to = { x, y: y - 40 + low / 2 / z, z }, from = { ...cam }, t0 = performance.now(), me = ++run;
    if (!glide || matchMedia('(prefers-reduced-motion:reduce)').matches) { Object.assign(cam, to); return place(); }
    (function frame(t) {
      if (me !== run) return;
      const p = clamp((t - t0) / 450, 0, 1), e = 1 - (1 - p) ** 3;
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
    const inside = (x, y) => LAND.rooms.findIndex(([a, b]) => { const u = x - (a * ay[1] - ay[0] * b) / det, v = y - (ax[0] * b - ax[1] * a) / det; return u >= 0 && v >= 0 && u < side && v < side; });
    const i = inside(x, y); if (i >= 0) return i;
    const up = Math.max(-x, -y, 0); return up > 0 && up < 240 ? inside(x + up, y + up) : -1; // parede do fundo
  }

  const fingers = new Map(); let moved = 0, speed = [0, 0], last = 0;
  view.addEventListener('pointerdown', e => { run++; view.setPointerCapture(e.pointerId); if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); speed = [0, 0]; last = e.timeStamp; });
  view.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return;
    const now = [e.clientX, e.clientY], dx = now[0] - old[0], dy = now[1] - old[1], other = [...fingers].find(([id]) => id !== e.pointerId);
    moved += Math.hypot(dx, dy);
    if (other) { // pinça: o ponto entre os dedos fica parado
      const o = other[1], r = view.getBoundingClientRect(), mx = (now[0] + o[0]) / 2 - r.left - r.width / 2, my = (now[1] + o[1]) / 2 - r.top - r.height / 2, z0 = cam.z;
      const z = clamp(z0 * Math.hypot(now[0] - o[0], now[1] - o[1]) / Math.max(1, Math.hypot(old[0] - o[0], old[1] - o[1])), minZ(), 1.5);
      cam.x += (mx - dx / 2) / z0 - mx / z; cam.y += (my - dy / 2) / z0 - my / z; cam.z = z; moved += 20;
    } else {
      cam.x -= dx / cam.z; cam.y -= dy / cam.z;
      const dt = Math.max(8, e.timeStamp - last); speed = [speed[0] * .5 + dx / dt * .5, speed[1] * .5 + dy / dt * .5]; last = e.timeStamp;
    }
    fingers.set(e.pointerId, now); place();
  });
  const lift = e => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    if (e.type === 'pointerup' && moved < 10) { if (pet(e.clientX, e.clientY)) return; const r = view.getBoundingClientRect(), i = find(e.clientX - r.left, e.clientY - r.top); return Land.onroom(i); }
    if (e.timeStamp - last > 80) return;
    const me = ++run; let t0 = performance.now(); // solta com embalo
    requestAnimationFrame(function frame(t) { if (me !== run) return; const dt = Math.min(40, Math.max(0, t - t0)); t0 = t; cam.x -= speed[0] * dt / cam.z; cam.y -= speed[1] * dt / cam.z; speed = speed.map(v => v * .94 ** (dt / 16)); place(); if (Math.hypot(...speed) > .02) requestAnimationFrame(frame); });
  };
  view.addEventListener('pointerup', lift); view.addEventListener('pointercancel', lift);
  addEventListener('resize', () => { if (view.clientWidth) place(); });
  return { draw, go, cam, spot, onroom() { }, onpet() { } };
})();
