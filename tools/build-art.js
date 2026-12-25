// Gera sprites/, rooms/, house/, icons/, sprites.js, land.js e spots.js.
// Uso: baixe o pacote "@lobehub/fluent-emoji-3d" e rode: node tools/build-art.js <pasta assets do pacote> [--sprites: só os objetos]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.join(__dirname, '..'), assets = process.argv[2], rooms = require('./rooms.js'), cat = require('./cat.js'), land = require('./house-map.js');
const props = require('./props.js'), { KINDS, ROOMS, POSE } = new Function(fs.readFileSync(root + '/art.js') + ';return {KINDS, ROOMS, POSE}')();
const ids = [...new Set([...Object.keys(cat), ...Object.values(KINDS).flat(), ...rooms.flatMap(r => r.ok.map(o => o[0]))])], extra = ['1f337', '1f4d5'].filter(id => !ids.includes(id)); // extra: só para o ícone
const file = h => 'data:image/webp;base64,' + fs.readFileSync([h, h + '-fe0f'].map(n => `${assets}/${n}.webp`).find(fs.existsSync), 'base64');
const { W, HGT, DEFS } = rooms;
const [X0, Y0] = rooms.pt(0, 0), BOX = [X0 - 70, Y0 - 15]; // 5 px por unidade do cenário; canto da folha de 140x140 unidades onde cada objeto é desenhado
const sheet = (s, dy = 0) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX[0]} ${BOX[1] - 70 + dy} 140 140" width="700" height="700">${s}</svg>`).toString('base64');
const recipe = id => { // o que desenhar e em que pose
  if (cat[id]) return { id, cat: true, pose: 'stand', src: 'data:image/svg+xml;base64,' + Buffer.from(cat[id]).toString('base64') };
  if (props.has(id)) { const { body, shade, at } = props.draw(id), dy = shade ? 0 : 35; return { id, pose: POSE[id] || 'stand', src: sheet(body, dy), shade: shade && sheet(shade), at: at && [(at[0] - BOX[0]) * 5, (at[1] - BOX[1] + 70 - dy) * 5] }; }
  const [code, side = ''] = id.split('-'), [h, hue = 0] = code.split('_');
  return { id, emoji: true, pose: POSE[id] || 'stand', hue, side: /l$/.test(side) ? 1 : /r$/.test(side) ? -1 : 0, src: file(h), rot: 0, th: 3, d: 4, tone: props.TINT[id], light: props.LIGHT[id] || (+hue ? 1.22 : 1.04), wide: props.WIDE[id] || 1, ...props.TUNE[h] };
};
const write = (f, data) => fs.writeFileSync(path.join(root, f), Buffer.from(data.split(',')[1], 'base64'));
(async () => {
  for (const d of ['sprites', 'rooms', 'house']) fs.mkdirSync(path.join(root, d), { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  const paintAll = async list => {
    const out = {}, N = 700, U = 5, K = .866, INK = '#4a2550';
    const mk = (n = N, m = n) => { const c = document.createElement('canvas'); c.width = n; c.height = m; return [c, c.getContext('2d', { willReadFrequently: true })]; };
    const load = async src => { const im = new Image(); im.src = src; await im.decode(); return im; };
    const tint = (c, col, a = 1) => { const [x, X] = mk(); X.drawImage(c, 0, 0); X.globalCompositeOperation = 'source-atop'; X.globalAlpha = a; X.fillStyle = col; X.fillRect(0, 0, N, N); return x; };
    const bounds = (X, min) => { const q = X.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (q[(y * N + x) * 4 + 3] > min) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1 + 1, y1 + 1]; };
    for (const { id, pose, src, shade, at, emoji, cat, hue, side, rot, th, d, tone, light, wide } of list) {
      const im = await load(src); let [body, B] = mk(), foot = at;
      if (cat) { B.drawImage(im, N / 2 - 28 * U, N / 2 - 28 * U, 56 * U, 56 * U); const [x0, , x1, y1] = bounds(B, 128); foot = [(x0 + x1) / 2, y1 - (x1 - x0) * .12]; } // só o desenho, sem contorno nem luz por cima
      else if (!emoji) B.drawImage(im, 0, 0);
      else {
        // 1. emoji sólido, girado no próprio plano
        const S = 56 * U, [flatC, F] = mk(), [a, A] = mk();
        A.translate(N / 2, N / 2); A.rotate((rot || 0) * Math.PI / 180); A.filter = `hue-rotate(${hue}deg) saturate(.95) brightness(${light})`; A.drawImage(im, -S / 2, -S / 2, S, S);
        const m = A.getImageData(0, 0, N, N), px = m.data; for (let i = 3; i < px.length; i += 4) px[i] = px[i] > 70 ? 255 : 0;
        const [solid, M] = mk(); M.putImageData(m, 0, 0); F.drawImage(solid, 0, 0); F.globalAlpha = .55; F.drawImage(tint(solid, '#dcecf2'), 0, 0); F.globalAlpha = 1; F.drawImage(a, 0, 0);
        { // tom quente do cenário e traço interno nas divisas de cor, como nos móveis
          const W = 300, o0 = (N - W) / 2, q = F.getImageData(o0, o0, W, W), src = q.data.slice(), at = (x, y, k) => src[(y * W + x) * 4 + k], e = 3;
          for (let y = e; y < W - e; y++) for (let x = e; x < W - e; x++) { const i = (y * W + x) * 4; if (src[i + 3] < 200) continue; let g = 0; for (let k = 0; k < 3; k++) g += Math.abs(at(x + e, y, k) - at(x - e, y, k)) + Math.abs(at(x, y + e, k) - at(x, y - e, k)); if (Math.min(at(x + e, y, 3), at(x - e, y, 3), at(x, y + e, 3), at(x, y - e, 3)) < 200) g = 0; const t = Math.min(1, Math.max(0, (g - 90) / 170)) * .34; for (let k = 0; k < 3; k++) q.data[i + k] = src[i + k] * (1 - t) + [74, 37, 80][k] * t; }
          F.putImageData(q, o0, o0); F.globalCompositeOperation = 'source-atop'; F.fillStyle = 'rgba(255,226,170,.1)'; F.fillRect(0, 0, N, N); // clareia as sombras roxas
          const warm = tint(flatC, '#000', 0), [, V] = [warm, warm.getContext('2d')]; V.globalAlpha = 1; V.globalCompositeOperation = 'multiply'; V.fillStyle = tone || '#fff1dc'; V.fillRect(0, 0, N, N); V.globalCompositeOperation = 'destination-in'; V.drawImage(solid, 0, 0);
          F.globalCompositeOperation = 'copy'; F.drawImage(warm, 0, 0); F.globalCompositeOperation = 'source-over';
        }
        // 2. pose na mesma projeção do cenário, com espessura
        const face = pose === 'left' || pose === 'right' || pose === 'wall', s = side || 1;
        const mat = pose === 'flat' ? (s > 0 ? [K, .5, -K, .5] : [K, -.5, K, .5]) : face ? [K * (s < 0 && pose !== 'wall' ? -1 : 1), .5 * (pose === 'wall' ? s : 1), 0, 1] : side ? [.96 * s, .17, 0, 1] : [1, 0, 0, 1];
        if (face) mat[0] *= wide;
        const put = (c, x, y) => { B.setTransform(...mat, N / 2 + x, N / 2 + y); B.drawImage(c, -N / 2, -N / 2); B.setTransform(1, 0, 0, 1, 0, 0); };
        if (pose === 'flat') { const rim = tint(flatC, INK, .34); for (let k = th * U; k > 0; k--) put(rim, 0, k); }
        if (face) { const rim = tint(flatC, INK, s > 0 ? .36 : .2); for (let k = d * U; k > 0; k--) put(rim, s * K * k, -.5 * k); }
        put(flatC, 0, 0);
        // 3. luz única, de cima/esquerda, e contorno fino na cor do próprio objeto (como dark() nos cenários)
        const [x0, y0, x1, y1] = bounds(B, 128), [o, O] = mk(), ink = tint(body, INK, .52), R = 1.25 * U;
        {
          const g = B.createLinearGradient(x0, y0, x0 + (x1 - x0) * .75, y1); g.addColorStop(0, 'rgba(255,250,225,.26)'); g.addColorStop(.42, 'rgba(255,250,225,0)'); g.addColorStop(.58, 'rgba(74,37,80,0)'); g.addColorStop(1, 'rgba(74,37,80,.15)');
          const [e, E] = mk(); E.drawImage(tint(body, '#fff'), 0, 0); E.globalCompositeOperation = 'destination-out'; E.drawImage(body, 1.1 * U, 1.1 * U);
          B.globalCompositeOperation = 'source-atop'; B.fillStyle = g; B.fillRect(0, 0, N, N); B.globalAlpha = .34; B.drawImage(e, 0, 0); B.globalAlpha = 1;
        }
        for (let k = 0; k < 32; k++) O.drawImage(ink, Math.cos(k / 16 * Math.PI) * R, Math.sin(k / 16 * Math.PI) * R);
        O.drawImage(body, 0, 0); body = o; B = O;
        foot = pose === 'stand' ? [(x0 + x1) / 2, y1 - (x1 - x0) * .12] : pose === 'flat' ? [(x0 + x1) / 2, (y0 + y1) / 2 + th * U / 2] : face && pose !== 'wall' ? [(x0 + x1) / 2, y1 - (x1 - x0) * .27] : null;
      }
      // 4. sombra: projetada no chão ou, nos pendurados, a silhueta deslocada; sempre para baixo/direita e com alfa bem abaixo de 128
      const [x0, y0, x1, y1] = bounds(B, 128), w = x1 - x0, h = y1 - y0, [sh, Q] = mk(), dark = tint(body, INK);
      foot = foot || [(x0 + x1) / 2, (y0 + y1) / 2];
      Q.filter = `blur(${U * .55}px)`;
      if (shade) Q.drawImage(tint(await load(shade), INK), 0, 0);
      else if (!emoji && !cat || pose === 'wall') Q.drawImage(dark, 3 * U, 3.4 * U);
      else if (pose === 'flat') { Q.drawImage(dark, 1.6 * U, 1.2 * U); Q.drawImage(dark, 3.4 * U, 2 * U); }
      else if (pose === 'stand') { // base apoiada + silhueta deitada no chão
        Q.fillStyle = INK; Q.beginPath(); Q.ellipse(foot[0] + w * .07, y1 - w * .1, w * .47, w * .17, 0, 0, 7); Q.fill();
        Q.setTransform(1, 0, -.2, -.1, x0 * 0 + y1 * .2 + w * .06, y1 + y1 * .1 - w * .08); Q.drawImage(dark, 0, 0); Q.setTransform(1, 0, 0, 1, 0, 0);
      } else { // face inclinada: base da frente até o fundo
        const s = side || 1, X = s > 0 ? x0 : x1, L = (w - d * U * K) * s, y = y1 - Math.abs(L) * .5, D = [(d * K + 0) * U * s, -d * .5 * U], e = [6 * U, 2.4 * U];
        Q.fillStyle = INK; for (let k = 0; k <= 10; k++) { const [a, b] = [e[0] * k / 10, e[1] * k / 10]; Q.beginPath(); Q.moveTo(X + a, y + b); Q.lineTo(X + L + a, y1 + b - 2); Q.lineTo(X + L + D[0] + a, y1 + D[1] + b); Q.lineTo(X + D[0] + a, y + D[1] + b); Q.fill(); }
      }
      const [full, G] = mk(); G.globalAlpha = .3; G.drawImage(sh, 0, 0); G.globalAlpha = 1;
      const [a0, b0, a1, b1] = bounds(G, 5), padX = Math.max(0, x0 - a0, a1 - x1), padY = Math.max(0, y0 - b0, b1 - y1); // folga igual dos dois lados: o centro da imagem é o centro do objeto
      G.drawImage(body, 0, 0);
      const z = (cat ? 380 : 190) / Math.max(w, h), W = Math.round((w + 2 * padX) * z), H = Math.round((h + 2 * padY) * z);
      const shot = (c, X0, Y0, w, h, W, H) => { const [x, X] = mk(W, H); X.imageSmoothingQuality = 'high'; X.drawImage(c, X0, Y0, w, h, 0, 0, W, H); return [x, X]; };
      const [c] = shot(full, x0 - padX, y0 - padY, w + 2 * padX, h + 2 * padY, W, H), [crop] = shot(body, x0, y0, w, h, Math.round(w * z), Math.round(h * z)), [, X] = shot(body, x0 - padX, y0 - padY, w + 2 * padX, h + 2 * padY, W, H);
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
      out[id] = { w: W, h: H, src: c.toDataURL('image/webp', .76), loops, size: [Math.round(w * z), Math.round(h * z)], foot: [Math.round((foot[0] - x0 + padX) * z), Math.round((foot[1] - y0 + padY) * z)], crop: crop.toDataURL('image/webp', .9) };
    }
    return out;
  };
  const made = {}, all = [...ids, ...extra];
  const parts = Array.from({ length: Math.ceil(all.length / 24) }, (_, i) => all.slice(i * 24, i * 24 + 24));
  await Promise.all([0, 1, 2, 3].map(async () => { const p = await browser.newPage(); while (parts.length) Object.assign(made, await p.evaluate(`(${paintAll})(${JSON.stringify(parts.shift().map(recipe))})`)); await p.close(); }));
  for (const f of fs.readdirSync(root + '/sprites')) if (f.endsWith('.webp') && !ids.includes(f.slice(0, -5))) fs.unlinkSync(root + '/sprites/' + f);
  for (const id of ids) write(`sprites/${id}.webp`, made[id].src);
  fs.writeFileSync(root + '/sprites.js', '// Gerado por tools/build-art.js: [largura, altura, contornos, [largura, altura] só do objeto (sem a sombra), [x, y] do ponto que encosta na superfície ou na borda]\nself.SPRITES = ' + JSON.stringify(Object.fromEntries(ids.map(id => [id, [made[id].w, made[id].h, made[id].loops, made[id].size, made[id].foot]]))) + ';\n');
  if (process.argv.includes('--sprites')) { await browser.close(); return console.log(ids.length, 'objetos'); }
  const sprites = Object.fromEntries(all.map(id => [id, [...made[id].size, made[id].crop]])); // para os cenários: o objeto sem a sombra
  // objetos no cenário: apoiados pelo ponto de contato, já com a sombra deles; os pendurados entram por último
  const lay = list => [...list].sort((a, b) => /^d/.test(POSE[a[0]]) - /^d/.test(POSE[b[0]]) || a[1] + a[2] - b[1] - b[2]).map(([id, x, y, z, s]) => { const m = made[id], k = s / Math.max(...m.size), [a, b] = rooms.pt(x, y, z); return `<image href="${m.src}" x="${a - m.foot[0] * k}" y="${b - m.foot[1] * k}" width="${m.w * k}" height="${m.h * k}"/>`; }).join('');
  const DRESS = { 0: [['manta-2-dl', 'edgeL']], 1: [['pano-0-dr', 'edgeR']], 2: [['toalha-1-dl', 'edgeL'], ['toalha-2-dr', 'edgeR']], 3: [['manta-0-dr', 'edgeR']], 5: [['manta-0-dl', 'edgeL']], 7: [['meiao-0-dl', 'edgeL']], 8: [['guardanapo-0-dl', 'edgeL']], 9: [['toalha-3-dr', 'edgeR']] };
  for (const [i, r] of rooms.entries()) for (const ok of [false, true]) {
    const items = !ok ? '' : lay([...r.ok, ...(DRESS[i] || []).map(([id, on]) => { const p = r.spots.find(q => q.on === on && rooms.pt(...q.at)[1] > 380); return [id, ...p.at, p.max]; })]);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${HGT}" width="${W * 2}" height="${HGT * 2}">${DEFS}${r.bg}${items}<radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a2060" stop-opacity=".22"/></radialGradient><rect width="${W}" height="${HGT}" fill="url(#g)"/></svg>`;
    write(`rooms/${i}${ok ? '-ok' : ''}.webp`, await page.evaluate(async ([s, w, h]) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await im.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', .84); }, [svg, W * 2, HGT * 2]));
  }
  // lugares onde os objetos podem ficar: [x, y, tipo, tamanho máximo] em medidas de cena
  fs.writeFileSync(root + '/spots.js', `// Gerado por tools/build-art.js: tamanho do cenário e lugares dos objetos em cada cômodo, [x, y, tipo, tamanho máximo]\nconst SCENE = { w:${W}, h:${HGT} }, SPOTS = [\n${Array.from(rooms, q => '  ' + JSON.stringify(q.spots.map(s => [...rooms.pt(...s.at).map(n => +n.toFixed(1)), s.on, s.max]))).join(',\n')}\n];\n`);
  // casa em 3D: terreno em 4 partes e cada cômodo arrumado (ok), bagunçado (mess) e trancado (lock)
  const shot = (svg, vb, k, gray) => page.evaluate(async ([svg, [x, y, w, h], k, gray]) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * k}" height="${h * k}">${svg}</svg>`); await im.decode(); const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const X = c.getContext('2d'); if (gray) X.filter = 'grayscale(1) brightness(.72) contrast(.92)'; X.drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/webp', .84); }, [DEFS + svg, vb, k, gray]);
  const F = land.FRAME, soil = land.base(), box = [-36, 160, 592, 660];
  for (let i = 0; i < 4; i++) write(`house/land${i}.webp`, await shot(soil, [F.x + i % 2 * F.w / 2, F.y + (i >> 1) * F.h / 2, F.w / 2, F.h / 2], 1.3));
  for (const [t, draw] of land.trees.entries()) write(`house/tree${t}.webp`, await shot(draw(60, 170, 1), [0, 0, 120, 190], 1.8));
  write('house/hall.webp', await shot(land.hall(), land.hallBox, 1.5));
  for (const [i, [, , mode]] of land.PLACES.entries()) {
    const room = rooms.map(mode)[i];
    const kinds = ROOMS[i].kinds.map(k => KINDS[k].filter(id => !cat[id] && !/drape|wall/.test(POSE[id]))).filter(a => a.length), junk = Array.from({ length: 30 }, (_, k) => { const a = kinds[k % kinds.length]; return [a[k % a.length], 62 + (k * .618 % 1) * 240, 75 + (k + .5) / 30 * 235, 0, 48]; });
    const dirt = rooms.art.times(26, k => { const [x, y] = rooms.pt(30 + (k * 73) % 280, 50 + (k * 131) % 260); return `<path d="M${x} ${y}q7 -7 13 0q-6 5 -13 0" fill="${['#b9793a', '#8f6a3c', '#d09a4a'][k % 3]}" transform="rotate(${k * 47} ${x} ${y})"/>`; });
    write(`house/${i}-ok.webp`, await shot(room.bg + lay(room.ok.filter(o => !cat[o[0]])) + room.front, box, 1.5));
    for (const gray of [false, true]) write(`house/${i}-${gray ? 'lock' : 'mess'}.webp`, await shot(room.bg + dirt + lay(junk) + room.front, box, 1.5, gray));
  }
  const k = rooms.pt(0, 0);
  fs.writeFileSync(root + '/land.js', '// Gerado por tools/build-art.js: medidas do mapa da casa\nconst LAND = ' + JSON.stringify({ frame: F, box, side: rooms.R, at: k, ax: rooms.pt(1, 0).map((n, j) => +(n - k[j]).toFixed(4)), ay: rooms.pt(0, 1).map((n, j) => +(n - k[j]).toFixed(4)), rooms: land.PLACES.map(([x, y]) => rooms.pt(x, y).map((n, j) => +(n - k[j]).toFixed(1))), trees: land.TREES, order: land.ORDER, hall: land.hallBox, cats: Array.from(rooms, q => q.ok.filter(o => cat[o[0]]).map(([, x, y, z, s]) => { const [a, b] = rooms.pt(x, y, z); return [Math.round(a), Math.round(b - s * .4), Math.round(s * .6)]; })[0] || null) }) + ';\n');
  const put = (id, x, y, s, a) => `<image href="${sprites[id][2]}" x="${x}" y="${y}" width="${s}" height="${s}" transform="rotate(${a} ${x + s / 2} ${y + s / 2})"/>`;
  for (const [n, s] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
    await page.setViewportSize({ width: s, height: s });
    await page.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block"><defs><radialGradient id="a" cy=".35"><stop stop-color="#ffe9a8"/><stop offset="1" stop-color="#ff9f6b"/></radialGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#5aa9ff"/><stop offset="1" stop-color="#1f6fe5"/></linearGradient></defs><rect width="100" height="100" fill="url(#a)"/>${put('1f337', 58, 14, 32, 14)}${put('1f4d5', 11, 20, 32, -16)}${put('gato-sentado', 19, 7, 62, 0)}<path d="M17 56H83L77 86Q76 90 72 90H28Q24 90 23 86Z" fill="url(#b)" stroke="#123a91" stroke-width="2.5"/><rect x="12" y="49" width="76" height="12" rx="5" fill="#6db6ff" stroke="#123a91" stroke-width="2.5"/><path d="M50 82C34 72 41 63 50 70C59 63 66 72 50 82" fill="#fff"/></svg>`);
    await page.screenshot({ path: `${root}/icons/${n}.png` });
  }
  await browser.close(); console.log(ids.length, 'objetos');
})();
