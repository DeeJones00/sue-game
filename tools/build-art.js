// Gera sprites/, rooms/ e sprites.js.
// Uso: baixe o pacote "@lobehub/fluent-emoji-3d" e rode: node tools/build-art.js <pasta assets do pacote>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), assets = process.argv[2], rooms = require('./rooms.js'), cat = require('./cat.js'), land = require('./house-map.js');
const { KINDS, ROOMS } = new Function(fs.readFileSync(root + '/art.js') + ';return {KINDS, ROOMS}')();
const ids = [...new Set([...Object.keys(cat), ...Object.values(KINDS).flat(), ...rooms.flatMap(r => r.ok.map(o => o[0]))])];
const uri = id => { if (cat[id]) return 'data:image/svg+xml;base64,' + Buffer.from(cat[id]).toString('base64'); const h = id.split('_')[0], f = [h, h + '-fe0f'].map(n => `${assets}/${n}.webp`).find(fs.existsSync); return 'data:image/webp;base64,' + fs.readFileSync(f, 'base64'); };
const write = (f, data) => fs.writeFileSync(path.join(root, f), Buffer.from(data.split(',')[1], 'base64'));
(async () => {
  for (const d of ['sprites', 'rooms', 'house']) fs.mkdirSync(path.join(root, d), { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  const sprites = await page.evaluate(async list => {
    const out = {};
    for (const [id, src] of list) {
      const im = new Image(); im.src = src; await im.decode();
      const N = 290, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d', { willReadFrequently: true })]; };
      const [a, A] = mk(); // cor mais viva, como desenho
      A.filter = `hue-rotate(${id.split('_')[1] || 0}deg) saturate(1.18) contrast(1.1)`; A.drawImage(im, 17, 17, 256, 256);
      const [m, M] = mk(); M.drawImage(im, 17, 17, 256, 256); // silhueta sólida
      const d = M.getImageData(0, 0, N, N); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 70 ? 255 : 0; M.putImageData(d, 0, 0);
      const paint = (c, col) => { const [x, X] = mk(); X.drawImage(c, 0, 0); X.globalCompositeOperation = 'source-in'; X.fillStyle = col; X.fillRect(0, 0, N, N); return x; };
      const ink = paint(m, '#4b2433'), back = paint(m, '#d9ecf5');
      const [o, O] = mk(); for (let k = 0; k < 32; k++) O.drawImage(ink, Math.cos(k / 16 * Math.PI) * 6.5, Math.sin(k / 16 * Math.PI) * 6.5);
      O.drawImage(back, 0, 0); O.drawImage(a, 0, 0);
      // sombra embaixo/direita e luz em cima/esquerda, dentro da silhueta
      for (const [col, s, op] of [['#4a2060', -7, .26], ['#ffffff', 5, .4]]) {
        const [e, E] = mk(); E.drawImage(paint(m, col), 0, 0); E.globalCompositeOperation = 'destination-out'; E.drawImage(m, s, s); O.globalAlpha = op; O.drawImage(e, 0, 0); O.globalAlpha = 1;
      }
      const q = O.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (q[(y * N + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, z = (id.startsWith('gato') ? 380 : 190) / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z);
      const X = c.getContext('2d'); X.imageSmoothingQuality = 'high'; X.drawImage(o, x0, y0, w, h, 0, 0, c.width, c.height);
      // contorno real: segue a borda de cada parte e simplifica os pontos
      const W = c.width, H = c.height, px = X.getImageData(0, 0, W, H).data, solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 128;
      const part = new Int32Array(W * H), loops = [];
      for (let y = 0, tag = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!solid(x, y) || part[y * W + x]) continue;
        const todo = [[x, y]]; let area = 0; part[y * W + x] = ++tag;
        while (todo.length) { const [a, b] = todo.pop(); area++; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid(a + i, b + j) && !part[(b + j) * W + a + i]) { part[(b + j) * W + a + i] = tag; todo.push([a + i, b + j]); } }
        if (area < W * H * .01) continue;
        const inside = (a, b) => a >= 0 && b >= 0 && a < W && b < H && part[b * W + a] === tag;
        const pts = []; let a = x, b = y, dx = 1, dy = 0; // anda pela borda com a parte sempre à direita
        do {
          pts.push([a, b]);
          const R = inside(a + (dx - dy - 1) / 2, b + (dy + dx - 1) / 2), F = inside(a + (dx + dy - 1) / 2, b + (dy - dx - 1) / 2);
          if (F) [dx, dy] = [dy, -dx]; else if (!R) [dx, dy] = [-dy, dx];
          a += dx; b += dy;
        } while (a !== x || b !== y);
        const slim = (p, e) => { if (p.length < 3) return p; const [s, t] = [p[0], p[p.length - 1]], l = Math.hypot(t[0] - s[0], t[1] - s[1]); let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = l ? Math.abs((t[0] - s[0]) * (s[1] - p[i][1]) - (s[0] - p[i][0]) * (t[1] - s[1])) / l : Math.hypot(p[i][0] - s[0], p[i][1] - s[1]); if (d > m) { m = d; k = i; } } return m > e ? [...slim(p.slice(0, k + 1), e).slice(0, -1), ...slim(p.slice(k), e)] : [s, t]; };
        loops.push(slim([...pts, pts[0]], 1.6).slice(0, -1).flat());
      }
      out[id] = [W, H, c.toDataURL('image/webp', .86), loops];
    }
    return out;
  }, ids.map(id => [id, uri(id)]));
  for (const id of ids) write(`sprites/${id}.webp`, sprites[id][2]);
  for (const [i, r] of rooms.entries()) for (const ok of [false, true]) {
    const items = !ok ? '' : [...r.ok].sort((a, b) => a[1] + a[2] - b[1] - b[2]).map(([id, x, y, z, s]) => { const [w, h, u] = sprites[id], k = s / Math.max(w, h), [a, b] = rooms.pt(x, y, z); return `<ellipse cx="${a}" cy="${b + 1}" rx="${w * k * .48}" ry="${s * .13}" fill="#4a2550" opacity=".28"/><image href="${u}" x="${a - w * k / 2}" y="${b - h * k + s * .1}" width="${w * k}" height="${h * k}"/>`; }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" width="800" height="1600">${r.bg}${items}<radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a2060" stop-opacity=".22"/></radialGradient><rect width="400" height="800" fill="url(#g)"/></svg>`;
    write(`rooms/${i}${ok ? '-ok' : ''}.webp`, await page.evaluate(async s => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await im.decode(); const c = document.createElement('canvas'); c.width = 800; c.height = 1600; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', .84); }, svg));
  }
  // casa em 3D: terreno em 4 partes e cada cômodo arrumado (ok), bagunçado (mess) e trancado (lock)
  const shot = (svg, vb, k, gray) => page.evaluate(async ([svg, [x, y, w, h], k, gray]) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * k}" height="${h * k}">${svg}</svg>`); await im.decode(); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const X = c.getContext('2d'); if (gray) X.filter = 'grayscale(1) brightness(.72) contrast(.92)'; X.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .84); }, [svg, vb, k, gray]);
  const F = land.FRAME, soil = land.base(), box = [-86, 120, 592, 660];
  for (let i = 0; i < 4; i++) write(`house/land${i}.webp`, await shot(soil, [F.x + i % 2 * F.w / 2, F.y + (i >> 1) * F.h / 2, F.w / 2, F.h / 2], 1.3));
  for (const [t, draw] of land.trees.entries()) write(`house/tree${t}.webp`, await shot(draw(60, 170, 1), [0, 0, 120, 190], 1.8));
  write('house/hall.webp', await shot(land.hall(), land.hallBox, 1.5));
  for (const [i, [, , mode]] of land.PLACES.entries()) {
    const room = rooms.map(mode)[i], place = list => list.sort((a, b) => a[1] + a[2] - b[1] - b[2]).map(([id, x, y, z, s, turn = 0]) => { const [w, h, u] = sprites[id], k = s / Math.max(w, h), [a, b] = rooms.pt(x, y, z); return `<ellipse cx="${a}" cy="${b + 1}" rx="${w * k * .48}" ry="${s * .13}" fill="#4a2550" opacity=".28"/><image href="${u}" x="${a - w * k / 2}" y="${b - h * k + s * .1}" width="${w * k}" height="${h * k}" transform="rotate(${turn} ${a} ${b - h * k / 2})"/>`; }).join('');
    const kinds = ROOMS[i].kinds.map(k => KINDS[k]).filter(a => !cat[a[0]]), junk = Array.from({ length: 30 }, (_, k) => { const a = kinds[k % kinds.length]; return [a[k % a.length], 62 + (k * .618 % 1) * 240, 75 + (k + .5) / 30 * 235, 0, 50, Math.round(Math.sin(k * 5) * 38)]; });
    const dirt = rooms.art.times(26, k => { const [x, y] = rooms.pt(30 + (k * 73) % 280, 50 + (k * 131) % 260); return `<path d="M${x} ${y}q7 -7 13 0q-6 5 -13 0" fill="${['#b9793a', '#8f6a3c', '#d09a4a'][k % 3]}" transform="rotate(${k * 47} ${x} ${y})"/>`; });
    write(`house/${i}-ok.webp`, await shot(room.bg + place(room.ok.filter(o => o[1] > 0 && !cat[o[0]])) + room.front, box, 1.5));
    for (const gray of [false, true]) write(`house/${i}-${gray ? 'lock' : 'mess'}.webp`, await shot(room.bg + dirt + place(junk) + room.front, box, 1.5, gray));
  }
  const k = rooms.pt(0, 0);
  fs.writeFileSync(root + '/land.js', '// Gerado por tools/build-art.js: medidas do mapa da casa\nconst LAND = ' + JSON.stringify({ frame: F, box, side: rooms.R, at: k, ax: rooms.pt(1, 0).map((n, j) => +(n - k[j]).toFixed(4)), ay: rooms.pt(0, 1).map((n, j) => +(n - k[j]).toFixed(4)), rooms: land.PLACES.map(([x, y]) => rooms.pt(x, y).map((n, j) => +(n - k[j]).toFixed(1))), trees: land.TREES, order: land.ORDER, hall: land.hallBox, cats: Array.from(rooms, q => q.ok.filter(o => cat[o[0]]).map(([, x, y, z, s]) => { const [a, b] = rooms.pt(x, y, z); return [Math.round(a), Math.round(b - s * .4), Math.round(s * .6)]; })[0] || null) }) + ';\n');
  const put = (id, x, y, s, a) => `<image href="${sprites[id][2]}" x="${x}" y="${y}" width="${s}" height="${s}" transform="rotate(${a} ${x + s / 2} ${y + s / 2})"/>`;
  for (const [n, s] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
    await page.setViewportSize({ width: s, height: s });
    await page.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block"><defs><radialGradient id="a" cy=".35"><stop stop-color="#ffe9a8"/><stop offset="1" stop-color="#ff9f6b"/></radialGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#5aa9ff"/><stop offset="1" stop-color="#1f6fe5"/></linearGradient></defs><rect width="100" height="100" fill="url(#a)"/>${put('1f337', 58, 14, 32, 14)}${put('1f4d5', 11, 20, 32, -16)}${put('gato-sentado', 19, 7, 62, 0)}<path d="M17 56H83L77 86Q76 90 72 90H28Q24 90 23 86Z" fill="url(#b)" stroke="#123a91" stroke-width="2.5"/><rect x="12" y="49" width="76" height="12" rx="5" fill="#6db6ff" stroke="#123a91" stroke-width="2.5"/><path d="M50 82C34 72 41 63 50 70C59 63 66 72 50 82" fill="#fff"/></svg>`);
    await page.screenshot({ path: `${root}/icons/${n}.png` });
  }
  fs.writeFileSync(root + '/sprites.js', '// Gerado por tools/build-art.js: [largura, altura, contornos] de cada objeto\nself.SPRITES = ' + JSON.stringify(Object.fromEntries(ids.map(id => [id, [sprites[id][0], sprites[id][1], sprites[id][3]]]))) + ';\n');
  await browser.close(); console.log(ids.length, 'objetos');
})();
