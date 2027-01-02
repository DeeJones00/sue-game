// Gera sprites/, cats/, rooms/, house/, icons/, sprites.js, land.js e spots.js.
// Uso: baixe o pacote "three" (0.170) e rode: node tools/build-art.js <pasta do pacote> [--sprites: só os objetos | --so=10: dos cenários, só o lugar 10]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), rooms = require('./rooms.js'), land = require('./house-map.js'), models = require('./models.js');
const { KINDS } = models, { ROOMS } = new Function(fs.readFileSync(root + '/art.js') + ';return {ROOMS}')();
const so = +(process.argv.find(a => a.startsWith('--so=')) || '--so=-1').slice(5), pick = i => so < 0 || i === so, ready = ROOMS.filter((r, i) => pick(i) || r.kinds.every(k => KINDS[k]));
for (const r of ready) for (const k of r.kinds) if (!KINDS[k]) throw Error('falta modelar: ' + k);
const ids = models.shots(ready.flatMap(r => r.kinds)).map(s => s.id), { W, HGT, X0, Y0, DEFS } = rooms, PX = 3.5; // PX: pontos da imagem por medida do cenário
const write = (f, data) => fs.writeFileSync(path.join(root, f), Buffer.from(data.split(',')[1], 'base64'));
(async () => {
  for (const d of ['sprites', 'cats', 'rooms', 'house']) fs.mkdirSync(path.join(root, d), { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  const photo = async (list, PX) => {
    const out = {}, { N, U } = STUDIO, z = PX / U;
    const bounds = (c, min) => { const q = c.getContext('2d').getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (q[(y * N + x) * 4 + 3] > min) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1 + 1, y1 + 1]; };
    for (const s of list) {
      const { body, shadow, foot, lid } = await STUDIO.shoot(k => MODEL(s, k), s), id = s.id;
      const [x0, y0, x1, y1] = bounds(body, 128), [a0, b0, a1, b1] = bounds(shadow, 5), w = x1 - x0, h = y1 - y0;
      if (Math.min(x0, y0) < 2 || Math.max(x1, y1) > N - 2) throw Error('não coube na foto: ' + id);
      const padX = Math.max(0, x0 - a0, a1 - x1), padY = Math.max(0, y0 - b0, b1 - y1); // folga igual dos dois lados: o centro da imagem é o centro do objeto
      const W = Math.round((w + 2 * padX) * z), H = Math.round((h + 2 * padY) * z);
      const shot = (l, x, y, w, h, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const X = c.getContext('2d', { willReadFrequently: true }); X.imageSmoothingQuality = 'high'; for (const i of l) X.drawImage(i, x, y, w, h, 0, 0, W, H); return [c, X]; };
      const full = [x0 - padX, y0 - padY, w + 2 * padX, h + 2 * padY, W, H], [c] = shot([shadow, body], ...full), [, X] = shot([body], ...full), [crop] = shot([body], x0, y0, w, h, Math.round(w * z), Math.round(h * z));
      // contorno real: segue a borda de cada parte (sem a sombra) e simplifica os pontos
      const px = X.getImageData(0, 0, W, H).data, solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 128;
      const part = new Int32Array(W * H), loops = [];
      for (let y = 0, tag = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!solid(x, y) || part[y * W + x]) continue;
        const todo = [[x, y]]; let area = 0; part[y * W + x] = ++tag;
        while (todo.length) { const [a, b] = todo.pop(); area++; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid(a + i, b + j) && !part[(b + j) * W + a + i]) { part[(b + j) * W + a + i] = tag; todo.push([a + i, b + j]); } }
        if (area < w * h * z * z * .01) continue;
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
      out[id] = { w: W, h: H, src: c.toDataURL('image/webp', .82), loops, size: [Math.round(w * z), Math.round(h * z)], at: [Math.round((N / 2 - x0 + padX) * z), Math.round((N / 2 - y0 + padY) * z)], foot: foot.map(v => +v.toFixed(1)), lid: lid && lid.map(v => +v.toFixed(1)), crop: crop.toDataURL('image/webp', .9) };
    }
    return out;
  };
  // guarda as fotos por arquivo de modelos: só refaz o que mudou
  const made = {}, tmp = path.join(require('os').tmpdir(), 'cantinho-fotos'), sum = f => require('crypto').createHash('md5').update(['render3d.js', 'models.js', 'models/0-pecas.js', 'models/' + f].map(n => fs.readFileSync(path.join(__dirname, n))).join() + photo + PX).digest('hex');
  fs.mkdirSync(tmp, { recursive: true });
  const keys = {}, saved = id => `${tmp}/${keys[models.shot(id).file] ||= sum(models.shot(id).file)}-${id}.json`;
  for (const id of ids) if (fs.existsSync(saved(id))) made[id] = JSON.parse(fs.readFileSync(saved(id)));
  const todo = ids.filter(id => !made[id]), parts = Array.from({ length: Math.ceil(todo.length / 8) }, (_, i) => todo.slice(i * 8, i * 8 + 8));
  await Promise.all([0, 1, 2, 3].map(async () => { const p = await browser.newPage(); await models.open(p, process.argv[2]); while (parts.length) { const got = await p.evaluate(`(${photo})(${JSON.stringify(parts.shift().map(models.shot))}, ${PX})`); for (const id in got) fs.writeFileSync(saved(id), JSON.stringify(made[id] = got[id])); } await p.close(); }));
  for (const f of fs.readdirSync(root + '/sprites')) if (f.endsWith('.webp') && !ids.includes(f.slice(0, -5))) fs.unlinkSync(root + '/sprites/' + f);
  for (const id of ids) write(`sprites/${id}.webp`, made[id].src);
  fs.writeFileSync(root + '/sprites.js', `// Gerado por tools/build-art.js. SPRITES: [largura, altura, contornos, tamanho sem a sombra, ponto que encosta no móvel (tudo em pontos da imagem, PX por medida do cenário), volume [x0, y0, z0, x1, y1, z1], topo plano [x0, y0, x1, y1] ou null]\nself.PX = ${PX};\nself.KINDS = ${JSON.stringify(KINDS)};\nself.SPRITES = ${JSON.stringify(Object.fromEntries(ids.map(id => { const m = made[id]; return [id, [m.w, m.h, m.loops, m.size, m.at, m.foot, m.lid]]; })))};\n`);
  // retratos da Uli para as telas e o ícone. Na tela inicial ela se mexe: corpo, rabo, cabeça e olhos fechados são camadas do mesmo tamanho
  const sentada = { pose: 'sentada', yaw: 14, pitch: 8, quadro: [0, 27.5, 66] }, RETRATOS = { 'gato-corpo': { ...sentada, o: { partes: ['corpo'] }, grupo: 1 }, 'gato-rabo': { ...sentada, o: { partes: ['rabo'] }, grupo: 1 }, 'gato-cabeca': { ...sentada, o: { partes: ['cabeca'] }, grupo: 1 }, 'gato-pisca': { ...sentada, o: { partes: ['cabeca'], olhos: 'fechados' }, grupo: 1 },
    'gato-sentado': sentada, 'gato-julgando': { ...sentada, o: { olhos: 'meio' } }, 'gato-feliz': { ...sentada, pose: 'aceno', yaw: 8, o: { olhos: 'feliz' } }, 'gato-dormindo': { pose: 'dormindo', yaw: 8, pitch: 22, quadro: [0, 11, 60], o: { olhos: 'fechados' } } };
  const studio = await browser.newPage(); await models.open(studio, process.argv[2]);
  const drawn = await studio.evaluate(async list => {
    const px = 620, o = {}, fotos = [], lados = (c, B) => { const q = c.getContext('2d').getImageData(0, 0, px, px).data; for (let i = 3, k = 0; i < q.length; i += 4, k++) if (q[i] > 20) { B[0] = Math.min(B[0], k % px); B[2] = Math.max(B[2], k % px + 1); B[1] = Math.min(B[1], k / px | 0); B[3] = Math.max(B[3], (k / px | 0) + 1); } return B; }, grupos = {};
    for (const [id, q] of list) {
      const a = q.yaw * Math.PI / 180, b = q.pitch * Math.PI / 180, g = ULI(STUDIO.kit, q.pose, { fios: 90000, fino: .11, cell: .5, bigode: .09, longo: 1, luz: 0, vista: [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)], ...q.o });
      const mapas = []; g.traverse(m => m.isMesh && m.material.uniforms.map.value && mapas.push(m.material.uniforms.map.value)); while (mapas.some(t => !t.image)) await new Promise(r => setTimeout(r, 30));
      const c = RETRATO(THREE, g, { ...q, px }), B = q.grupo ? grupos[q.grupo] ||= [px, px, 0, 0] : [px, px, 0, 0]; lados(c, B); fotos.push([id, c, B]);
    }
    for (const [id, c, [x, y, X, Y]] of fotos) { const d = document.createElement('canvas'); d.width = X - x; d.height = Y - y; d.getContext('2d').drawImage(c, -x, -y); o[id] = d.toDataURL('image/webp', .88); }
    return o;
  }, Object.entries(RETRATOS)); await studio.close();
  for (const id in drawn) if (id !== 'gato-sentado') write(`cats/${id}.webp`, drawn[id]);
  if (process.argv.includes('--sprites')) { await browser.close(); return console.log(ids.length, 'objetos'); }
  // objetos no cenário, do mesmo tamanho do jogo, já com a sombra deles; os pendurados entram por último
  const lay = (list, size = 1.12) => [...list].sort((a, b) => /-d.$/.test(a[0]) - /-d.$/.test(b[0]) || a[1] + a[2] - b[1] - b[2]).map(([id, x, y, z]) => { const m = made[id], k = size / PX, [a, b] = rooms.pt(x, y, z); if (!m) throw Error('objeto que não existe: ' + id); return `<image href="${m.src}" x="${a - m.at[0] * k}" y="${b - m.at[1] * k}" width="${m.w * k}" height="${m.h * k}"/>`; }).join('');
  // na parte da frente do cômodo, o arrumado ganha um objeto em dois de cada três móveis
  const more = (r, i) => { const kinds = ROOMS[i].kinds.filter(k => k !== 'Gatinho'); let n = 0; return r.places.top.filter(([x, y, z, w, d, own]) => own >= 0 && x + w / 2 + y + d / 2 > 700 && !r.ok.some(o => o[1] > x - 9 && o[1] < x + w + 9 && o[2] > y - 9 && o[2] < y + d + 9)).flatMap(([x, y, z, w, d, , wet], j) => {
    if (j % 3 === 2 && !wet) return [];
    for (let t = 0; t < 60; t++) { const k = wet ? 'Pato' : kinds[(n * 5 + t) % kinds.length], id = KINDS[k].filter(q => !/-[dw].$/.test(q))[j % 3], f = id && made[id].foot.map(v => v * 1.12); if (!f || f[3] - f[0] > w + 6 || f[4] - f[1] > d + 6) continue; n++; return [[id, x + w / 2 - (f[0] + f[3]) / 2, y + d / 2 - (f[1] + f[4]) / 2, z]]; }
    return [];
  }); };
  for (const [i, r] of rooms.entries()) if (pick(i)) for (const ok of [false, true]) {
    const items = ok ? lay([...r.ok, ...more(r, i)]) : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${X0} ${Y0} ${W} ${HGT}" width="${W * 2}" height="${HGT * 2}">${DEFS}${r.bg}${items}<radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a2060" stop-opacity=".22"/></radialGradient><rect x="${X0}" y="${Y0}" width="${W}" height="${HGT}" fill="url(#g)"/></svg>`;
    write(`rooms/${i}${ok ? '-ok' : ''}.webp`, await page.evaluate(async ([s, w, h]) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await im.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', .84); }, [svg, W * 2, HGT * 2]));
  }
  // superfícies de cada cômodo, em 3D (explicadas em rooms.js)
  fs.writeFileSync(root + '/spots.js', `// Gerado por tools/build-art.js: tamanho do cenário e superfícies de cada cômodo (ver places() em tools/rooms.js)\nconst SCENE = { w: ${W}, h: ${HGT}, y0: ${rooms.pt(0, 0)[1] - Y0} }, PLACES = [\n${Array.from(rooms, q => '  ' + JSON.stringify(q.places)).join(',\n')}\n];\n`);
  // casa em 3D: terreno em 4 partes e cada cômodo arrumado (ok), bagunçado (mess) e trancado (lock)
  const shot = (svg, vb, k, gray) => page.evaluate(async ([svg, [x, y, w, h], k, gray]) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * k}" height="${h * k}">${svg}</svg>`); await im.decode(); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const X = c.getContext('2d'); if (gray) X.filter = 'grayscale(1) brightness(.72) contrast(.92)'; X.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .84); }, [DEFS + svg, vb, k, gray]);
  // mapas: house/ é a casa, city/ a cidade, farm/ a fazenda, town/ o centro, island/ a ilha. Em cada um, o terreno (land0-5), as árvores e os lugares
  const box = [-36, 160, 592, 660], k0 = rooms.pt(0, 0), maps = [['house', land], ['city', require('./city-map.js')], ['farm', require('./farm-map.js')], ['town', require('./town-map.js')], ['island', require('./island-map.js')]];
  for (const [dir, m] of maps) {
    const F = m.FRAME, first = m.FIRST || 0; fs.mkdirSync(`${root}/${dir}`, { recursive: true });
    if (so < 0) {
      const soil = m.base();
      for (let i = 0; i < 4; i++) write(`${dir}/land${i}.webp`, await shot(soil, [F.x + i % 2 * F.w / 2, m.MID[0] + (i >> 1) * m.MID[1] / 2, F.w / 2, m.MID[1] / 2], 1.15));
      for (const [i, y, h] of [[4, F.y, m.MID[0] - F.y], [5, m.MID[0] + m.MID[1], F.y + F.h - m.MID[0] - m.MID[1]]]) write(`${dir}/land${i}.webp`, await shot(soil, [F.x, y, F.w, h], .7));
      if (m.hall) write('house/hall.webp', await shot(m.hall(), m.hallBox, 1.5));
      if (!first) for (const [t, draw] of m.trees.entries()) write(`house/tree${t}.webp`, await shot(draw(60, 170, 1), [0, 0, 120, 190], 1.8));
    }
    for (const [j, [, , mode]] of m.PLACES.entries()) {
      const i = first + j; if (!pick(i)) continue;
      const room = rooms.map(mode)[i];
      const kinds = ROOMS[i].kinds.map(k => KINDS[k].filter(id => !/^gato|-[dw].$/.test(id))).filter(a => a.length), junk = Array.from({ length: 30 }, (_, k) => { const a = kinds[k % kinds.length]; return [a[k % a.length], 62 + (k * .618 % 1) * 240, 75 + (k + .5) / 30 * 235, 0, 48]; });
      const dirt = rooms.art.times(26, k => { const [x, y] = rooms.pt(30 + (k * 73) % 280, 50 + (k * 131) % 260); return `<path d="M${x} ${y}q7 -7 13 0q-6 5 -13 0" fill="${['#b9793a', '#8f6a3c', '#d09a4a'][k % 3]}" transform="rotate(${k * 47} ${x} ${y})"/>`; });
      write(`${dir}/${i}-ok.webp`, await shot(room.bg + lay(room.ok.filter(o => !/^gato/.test(o[0]))) + room.front, box, 1.5));
      for (const gray of [false, true]) write(`${dir}/${i}-${gray ? 'lock' : 'mess'}.webp`, await shot(room.bg + dirt + lay(junk) + room.front, box, 1.5, gray));
    }
  }
  if (so >= 0) { await browser.close(); return console.log(ids.length, 'objetos'); }
  fs.writeFileSync(root + '/land.js', '// Gerado por tools/build-art.js: medidas dos mapas (casa, cidade, fazenda, centro e ilha)\nconst LAND = ' + JSON.stringify({ box, side: rooms.R, at: k0, ax: rooms.pt(1, 0).map((n, j) => +(n - k0[j]).toFixed(4)), ay: rooms.pt(0, 1).map((n, j) => +(n - k0[j]).toFixed(4)), maps: maps.map(([dir, m]) => ({ dir, first: m.FIRST || 0, frame: m.FRAME, mid: m.MID, rooms: m.PLACES.map(([x, y, , z = 0]) => rooms.pt(x, y, z).map((n, j) => +(n - k0[j]).toFixed(1))), trees: m.TREES, order: m.ORDER, hall: m.hallBox })), cats: Array.from(rooms, q => q.ok.filter(o => /^gato/.test(o[0])).map(([, x, y, z, s = 56]) => { const [a, b] = rooms.pt(x, y, z); return [Math.round(a - X0), Math.round(b - Y0 - s * .4), Math.round(s * .6)]; })) }) + ';\n');
  const put = (id, x, y, s, a) => `<image href="${drawn[id] || made[id].crop}" x="${x}" y="${y}" width="${s}" height="${s}" transform="rotate(${a} ${x + s / 2} ${y + s / 2})"/>`;
  for (const [n, s] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
    await page.setViewportSize({ width: s, height: s });
    await page.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block"><defs><radialGradient id="a" cy=".35"><stop stop-color="#ffe9a8"/><stop offset="1" stop-color="#ff9f6b"/></radialGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#5aa9ff"/><stop offset="1" stop-color="#1f6fe5"/></linearGradient></defs><rect width="100" height="100" fill="url(#a)"/>${put('ursinho-0-l', 58, 14, 32, 14)}${put('livro-0-l', 11, 20, 32, -16)}${put('gato-sentado', 19, 7, 62, 0)}<path d="M17 56H83L77 86Q76 90 72 90H28Q24 90 23 86Z" fill="url(#b)" stroke="#123a91" stroke-width="2.5"/><rect x="12" y="49" width="76" height="12" rx="5" fill="#6db6ff" stroke="#123a91" stroke-width="2.5"/><path d="M50 82C34 72 41 63 50 70C59 63 66 72 50 82" fill="#fff"/></svg>`);
    await page.screenshot({ path: `${root}/icons/${n}.png` });
  }
  await browser.close(); console.log(ids.length, 'objetos');
})();
