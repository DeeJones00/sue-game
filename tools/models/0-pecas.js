// Peças de uso comum dos modelos: PECAS(k) devolve o kit do estúdio com tecidos, membros, rostos, rótulos e folhas.
// eslint-disable-next-line no-unused-vars, no-var
var PECAS = k => {
  if (k.sheet) return k;
  const V = k.THREE, { group, mesh, surf, tube, ball, lathe, art: arte, one, sticker, cyl } = k, { sin, cos, PI, abs, max, min, sqrt, sign } = Math;
  const art = (s, w, h) => { const W = Math.ceil(w), H = Math.ceil(h); return arte(W === w && H === h ? s : `<g transform="scale(${W / w} ${H / h})">${s}</g>`, W, H); }; // folha de medida inteira: sem borda transparente
  // caixa do kit, com a planta em pontos sem repetição (a original rasga na quina inicial quando o chanfro é grande)
  const box = (w, d, h, col, { r = 0, b = 0, ...o } = {}) => { r = min(max(r, b * 1.25, .02), w / 2 - .01, d / 2 - .01); b = min(b, r * .9); const p = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= 10; i++) { const a = (q + i / 10) * PI / 2; p.push(`${((q === 0 || q === 3 ? 1 : -1) * (w / 2 - r) + cos(a) * r).toFixed(4)} ${((q < 2 ? 1 : -1) * (d / 2 - r) + sin(a) * r).toFixed(4)}`); } return k.cut('M' + p.join('L') + 'Z', h, col, { b, ...o }); };
  const uvw = (nu, nv, f) => { // malha nu×nv: f(i/nu, j/nv) → [x, y, z, u, v]
    const p = [], t = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); p.push(q[0], q[1], q[2]); t.push(q[3], q[4]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
    const g = new V.BufferGeometry(); g.setAttribute('position', new V.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new V.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals();
    const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, q = new V.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)); if (abs(p[a * 3] - p[b * 3]) + abs(p[a * 3 + 1] - p[b * 3 + 1]) + abs(p[a * 3 + 2] - p[b * 3 + 2]) < 1e-3) { q.normalize(); n.setXYZ(a, q.x, q.y, q.z); n.setXYZ(b, q.x, q.y, q.z); } }
    return g;
  };
  // tecido com espessura t e borda macia a partir da folha f(u, v) → [x, y, z]
  const sheet = (f, col, { t = 1.6, nu = 40, nv = 60, ...o } = {}) => mesh(uvw(nu * 2, nv, (i, j) => {
    const a = i * 2 * PI, u = .5 - .5 * cos(a), v = .5 - .5 * cos(j * PI), e = .004, h = t / 2 * sign(sin(a)) * abs(sin(a)) ** .3 * max(0, sin(j * PI)) ** .3;
    const A = f(u - e, v), B = f(u + e, v), C = f(u, v - e), D = f(u, v + e), n = new V.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(new V.Vector3(D[0] - C[0], D[1] - C[1], D[2] - C[2])).normalize(), p = f(u, v);
    return [p[0] + n.x * h, p[1] + n.y * h, p[2] + n.z * h, u, 1 - v];
  }), col, { gloss: .12, ...o });
  // membro roliço: passa pelos pontos ps com raios rs; flat achata; ref é a direção do lado achatado
  const limb = (ps, rs, col, { flat = 1, ref = [0, 0, 1], seg = 24, n = 60, ...o } = {}) => {
    const c = new V.CatmullRomCurve3(ps.map(p => new V.Vector3(...p))), R = new V.Vector3(...ref), rad = t => { const x = min(max(t, 0), 1) * (rs.length - 1), i = min(x | 0, rs.length - 2), q = x - i, a = rs[max(i - 1, 0)], b = rs[i], d = rs[i + 1], e = rs[min(i + 2, rs.length - 1)]; return .5 * (2 * b + (d - a) * q + (2 * a - 5 * b + 4 * d - e) * q * q + (3 * b - a - 3 * d + e) * q ** 3); };
    return mesh(uvw(seg, n + 16, (i, j) => {
      const J = j * (n + 16), t = min(max((J - 8) / n, 0), 1), p = c.getPoint(t), T = c.getTangent(t).normalize(), s = new V.Vector3().crossVectors(R, T); if (s.lengthSq() < 1e-6) s.crossVectors(new V.Vector3(Math.abs(T.x) > .9 ? 0 : 1, Math.abs(T.x) > .9 ? 1 : 0, 0), T); s.normalize(); const m = new V.Vector3().crossVectors(T, s), a = i * 2 * PI; let r = rad(t);
      const e = J < 8 ? (8 - J) / 8 : J > n + 8 ? (J - n - 8) / 8 : 0; p.addScaledVector(T, (J < 8 ? -1 : 1) * r * min(flat, 1) * sin(e * PI / 2)); r *= cos(e * PI / 2);
      return [p.x + s.x * cos(a) * r + m.x * sin(a) * r * flat, p.y + s.y * cos(a) * r + m.y * sin(a) * r * flat, p.z + s.z * cos(a) * r + m.z * sin(a) * r * flat, i, 1 - t];
    }), col, o);
  };
  const oval = (a, b, c, col, o) => group(ball(a, b, c, col, o).at(0, 0, -c)); // bola centrada na origem
  // ---- estampas de tecido: (w, h) => svg
  const fill = (c, w, h) => `<rect width="${w}" height="${h}" fill="${c}"/>`, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const pat = {
    liso: c => (w, h) => fill(c, w, h),
    listra: (a, b, s = 8, z = .5) => (w, h) => fill(a, w, h) + rep(Math.ceil(h / s), i => `<rect y="${i * s + s * .25}" width="${w}" height="${s * z}" fill="${b}"/>`),
    risca: (a, b, s = 6, z = .4) => (w, h) => fill(a, w, h) + rep(Math.ceil(w / s), i => `<rect x="${i * s + s * .3}" width="${s * z}" height="${h}" fill="${b}"/>`),
    xadrez: (a, b, s = 8) => (w, h) => fill(a, w, h) + rep(Math.ceil(h / s), i => `<rect y="${i * s}" width="${w}" height="${s / 2}" fill="${b}" opacity=".6"/>`) + rep(Math.ceil(w / s), i => `<rect x="${i * s}" width="${s / 2}" height="${h}" fill="${b}" opacity=".6"/>`),
    escoces: (a, b, c, s = 14) => (w, h) => fill(a, w, h) + rep(Math.ceil(h / s), i => `<rect y="${i * s + 2}" width="${w}" height="${s * .4}" fill="${b}" opacity=".7"/><rect y="${i * s + s * .75}" width="${w}" height="1.2" fill="${c}"/>`) + rep(Math.ceil(w / s), i => `<rect x="${i * s + 2}" width="${s * .4}" height="${h}" fill="${b}" opacity=".7"/><rect x="${i * s + s * .75}" width="1.2" height="${h}" fill="${c}"/>`),
    bolas: (a, b, s = 7, r = 1.5) => (w, h) => fill(a, w, h) + rep(Math.ceil(h / s) + 1, j => rep(Math.ceil(w / s) + 1, i => `<circle cx="${(i + (j % 2) / 2) * s}" cy="${j * s}" r="${r}" fill="${b}"/>`)),
    barra: (a, b, c = b) => (w, h) => fill(a, w, h) + [5, h - 11].map(y => `<rect y="${y}" width="${w}" height="6" fill="${b}"/><rect y="${y + 2.2}" width="${w}" height="1.6" fill="${c}"/>`).join(''), // barras perto das duas pontas
    borda: (a, b) => (w, h) => fill(a, w, h) + `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="none" stroke="${b}" stroke-width="2"/>`,
  };
  const pano = p => typeof p === 'function' ? p : pat.liso(p);
  // caminho de dobra em S: n camadas de profundidade d e passo p
  const dobra = (n, d, p) => { const L = d - p, a = PI * p / 2, tot = n * L + (n - 1) * a; return [tot, v => { let s = v * tot; for (let i = 0; ; i++) { const dir = (n - 1 - i) % 2 ? 1 : -1, z = p * (i + .5), last = i === n - 1; if (s <= L || last) return [dir * (s - L / 2), z, dir]; s -= L; if (s <= a) { const q = s / (p / 2); return [dir * (L / 2 + sin(q) * p / 2), z + p / 2 - cos(q) * p / 2, dir]; } s -= a; } }]; };
  // pano dobrado w×d×h em n camadas; a última dobra fica virada para +y
  const folded = (w, d, h, p, { n = 4, seed = 0, ...o } = {}) => { const s = h / n, [L, f] = dobra(n, d, s); return sheet((u, v) => { const q = f(v), x = (u - .5) * w; return [x * (1 + .012 * sin(v * 17 + seed)), q[0] + sin(u * 5 + v * 9) * .25, q[1] + sin(u * 7 + seed) * .12]; }, '#fff', { t: s * .94, nv: 40 * n, nu: 24, map: art(pano(p)(w, L), w, L), ...o }); };
  // pano escorrido na quina da frente: top em cima do móvel, drop para baixo
  const drape = (w, top, drop, p, { t = 1.7, wave = 1, fringe, r = 2.2, flare = .06, hem = .8, shape, ...o } = {}) => {
    const a = r * PI / 2, L = top + a + drop, f = (u, v) => { let s = v * L - top, x = (u - .5) * w; if (shape) x = shape(u, v, x); if (s < 0) return [x, s, t / 2 + .1 + sin(u * 9) * .15 * min(1, -s / 5)]; if (s < a) return [x, sin(s / r) * r, t / 2 + .1 - r + cos(s / r) * r]; const q = s - a, k = q / drop; return [x * (1 + flare * k), r + t / 2 - .8 + (1 + sin(u * 13 + 1)) * wave * k, t / 2 - r - q + sin(u * 13 + 2.6) * hem * k]; };
    const nf = Math.round(w / 2.7), fr = fringe && Array.from({ length: nf }, (_, i) => { const q = f((i + .5) / nf, 1); return tube([[q[0], q[1], q[2] + .6], [q[0] + .2, q[1] + .3, q[2] - 2], [q[0] - .2, q[1] + .2, q[2] - 4]], .85, fringe, { gloss: 0 }); });
    return group(sheet(f, '#fff', { t, map: art(pano(p)(w, L), w, L), ...o }), fr);
  };
  // pano enrolado, eixo em x
  const rolo = (R, len, p, { t = 2.2, turns = 3, tail = 8, ...o } = {}) => { const r0 = R - t / 2 - t * turns, A = turns * 2 * PI, L = A * (R + r0) / 2 + tail, f = (u, v) => { const s = v * L, x = (u - .5) * len; let y, z; if (s > L - tail) { y = s - L + tail; z = t / 2; } else { const q = s / (L - tail) * A, r = r0 + (q / A) * (R - t / 2 - r0); y = -sin(A - q) * r; z = R - cos(A - q) * r; } return [x, y, z]; }; return sheet(f, '#fff', { t: t * .95, nv: 200, nu: 20, map: art(pano(p)(len, L), len, L), ...o }); };
  // almofadado w×d×h com cantos puxados
  const puff = (w, d, h, p, { pinch = .1, ...o } = {}) => { const m = p && art(pano(p)(w, d), w, d), f = s => (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, q = max(0, (1 - x * x) * (1 - y * y)) ** .42; return [x * w / 2 * (1 - pinch * (1 - x * x * .2) * (1 - y * y) * x * x), y * d / 2 * (1 - pinch * (1 - x * x) * y * y), h / 2 + s * q * h / 2]; }; return one(group([1, -1].map(s => surf(f(s), '#fff', { map: m, nu: 60, nv: 60, gloss: .15, ...o })))); };
  // folha saindo da origem na direção +y, subindo; w: largura, L: comprimento, up: subida, curl: queda da ponta
  const leaf = (w, L, col, { up = 6, curl = 4, vee = .25, ...o } = {}) => surf((u, v) => { const x = (u * 2 - 1) * w / 2 * sin(PI * v ** .75) ** .8; return [x, L * v, up * sin(v * PI * .6) - curl * v * v + abs(x) * vee]; }, col, { nu: 16, nv: 24, gloss: .3, ...o });
  // flor deitada na horizontal, olhando para cima, miolo na origem
  const flor = (n, R, w, col, mid, { rm = R * .36, lift = 2, two } = {}) => group([0, two && 1].map(j => j !== undefined && j !== false && Array.from({ length: n }, (_, i) => oval(w / 2, R * .36, .9, j ? two : col, { gloss: .2 }).rx(lift * 4).at(0, R * (j ? .5 : .66), j * .7 + lift * .3).rz((i + j / 2) * 360 / n))), oval(rm, rm, rm * .55, mid, { gloss: .3 }).at(0, 0, lift * .4 + .6));
  // rosa: espiral de pétalas, base em z=0
  const rosa = (R, col, { h = R * 1.3 } = {}) => { const pet = (a, r, H, wd, out) => surf((u, v) => { const x = u * 2 - 1, t = a + x * wd, q = r * (.25 + .8 * sin(v * 1.5)) + out * v ** 3 * (1 - x * x * .5); return [cos(t) * q, sin(t) * q, H * v * (1 - .16 * x * x) - out * .5 * v ** 5]; }, col, { gloss: .35, nu: 20, nv: 18 }); return group(limb([[0, 0, 1], [0, 0, h * .8]], [R * .3, R * .22], col), pet(.3, R * .3, h * 1.08, 1.9, 0), pet(2.4, R * .36, h * 1.04, 1.7, 0), [0, 1, 2].map(i => pet(i * 2.1 + 1, R * .55, h, 1.25, R * .1)), [0, 1, 2, 3, 4].map(i => pet(i * 1.257 + .5, R * .78, h * .86, .85, R * .32))); };
  // rosa de desenho: pétalas gordinhas em volta de um miolo em espiral, olhando para cima; base em z=0
  const rosinha = (R, col, l = '#fff') => { const mix = new V.Color(col).lerp(new V.Color(l), .3).getStyle(); return group(oval(R * .72, R * .72, R * .62, col).at(0, 0, R * .62), [0, 1, 2, 3, 4].map(i => oval(R * .62, R * .26, R * .56, col, { gloss: .4 }).rx(-30).at(0, R * .72, R * .56).rz(i * 72)), [0, 1, 2, 3].map(i => oval(R * .5, R * .2, R * .42, mix, { gloss: .4 }).rx(-14).at(0, R * .42, R * .92).rz(i * 90 + 40)), tube(Array.from({ length: 11 }, (_, i) => { const a = i * .75, r = R * (.04 + i * .026); return [cos(a) * r, sin(a) * r, R * (1.38 - i * .012)]; }), R * .085, col)); };
  // ---- rostos. Olhos olham para +y
  const olho = (r = 1.3, o = {}) => group(oval(r, r * .7, r * 1.15, o.col || '#33202a', { gloss: 0 }), oval(r * .36, r * .3, r * .36, '#fff', { gloss: 0, line: 0 }).at(-r * .3, r * .62, r * .42));
  const rosto = (d, y, z, { r = 1.3, boca = 1.6, by = .4, bz = -2.6, bochecha } = {}) => group(olho(r).at(-d, y, z), olho(r).at(d, y, z), boca && tube([[-boca, y + by - .3, z + bz], [0, y + by, z + bz - boca * .7], [boca, y + by - .3, z + bz]], .38, '#33202a', { gloss: 0 }), bochecha && [-1, 1].map(s => oval(1.5, .5, 1, bochecha, { gloss: 0, line: 0 }).at(s * (d + 1.9), y - .5, z + bz + .5)));
  // com 3 ou 4 variações as pares só aparecem à esquerda e as ímpares à direita: com s = -1 a peça sai espelhada na tela
  const vira = (g, s = 1) => s > 0 ? g : k.swap(g).rz(90), frente = (g, s = 1, a = 32) => vira(g.rz(-a), s);
  // rótulo em volta de um cilindro, com o desenho (centrado em 0,0) repetido 4 vezes
  const rotulo = (r, h, bg, motif = '', { r1 = r, ...o } = {}) => { const W = 2 * PI * r; return lathe([[r, 0], [r1, h]], '#fff', { map: art(fill(bg, W, h) + rep(4, i => `<g transform="translate(${W * (.125 + .25 * i)} ${h / 2}) scale(-1 1)">${motif}</g>`), W, h), gloss: .3, ...o }); };
  // desenho em volta de uma bola: svg de 100x50 (100 = volta inteira)
  const bola = (r, svg, o) => ball(r, r, r, '#fff', { map: art(`<g transform="translate(100 0) scale(-1 1)">${svg}</g>`, 100, 50), gloss: .8, ...o });
  const chao = g => { const q = group(g), p = new V.Vector3(); let z = 1e3; q.updateMatrixWorld(true); g.traverse(m => { if (m.isMesh) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (p.z < z) z = p.z; } } }); return group(q.at(0, 0, -z)); }; // assenta a peça no chão
  // dobra um ponto (x, s, altura) na quina do móvel; s0: quanto de s fica em cima
  const quina = (x0 = 0, s0 = 0, r = 2.4) => (x, s, h = 0) => { s -= s0; const a = r * PI / 2; if (s < 0) return [x + x0, s, h]; if (s < a) return [x + x0, sin(s / r) * (r + h), cos(s / r) * (r + h) - r]; return [x + x0, r + h - 1, -r - (s - a)]; };
  // desenho redondo deitado (svg de 2R x 2R): ao contrário do adesivo, faz sombra redonda
  const disco = (R, svg, o) => mesh(uvw(48, 4, (u, v) => { const a = u * 2 * PI, x = cos(a) * v, y = sin(a) * v; return [x * R, y * R, .1, .5 + x / 2, .5 - y / 2]; }), '#fff', { map: art(svg, 2 * R, 2 * R), gloss: .25, line: 0, ...o });
  const lados = f => group([0, 1, 2, 3].map(i => f(i).rz(i * 90))); // o mesmo nas quatro faces
  const estrela = (R, r = R * .5, n = 5, a0 = 90) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = (a0 + i * 180 / n) * PI / 180, q = i % 2 ? r : R; return `${(cos(a) * q).toFixed(2)} ${(sin(a) * q).toFixed(2)}`; }).join('L') + 'Z';
  const coracao = s => `M0 ${-s}C${-s * 1.9} ${s * .3} ${-s * 1.1} ${s * 1.4} 0 ${s * .55}C${s * 1.1} ${s * 1.4} ${s * 1.9} ${s * .3} 0 ${-s}Z`; // ponta para y negativo
  // moldura em pé w×h com a figura voltada para +y; base em z=0
  const moldura = (w, h, col, svg, { b = 3, d = 3, W = w - 2 * b, H = h - 2 * b, vb = [W, H] } = {}) => group(one(group(box(w, d, b, col, { b: .8 }), box(w, d, b, col, { b: .8 }).at(0, 0, h - b), box(b, d, h, col, { b: .8 }).at(-w / 2 + b / 2, 0, 0), box(b, d, h, col, { b: .8 }).at(w / 2 - b / 2, 0, 0))), box(w - 1, d * .5, h - 1, '#fff6e2').at(0, -d * .2, .5), sticker('l', `<svg viewBox="0 0 ${vb.join(' ')}" width="${W + 3}" height="${H + 3}" preserveAspectRatio="none">${svg}</svg>`, W + 3, H + 3, 0, d * .06, h / 2));
  const encosta = (g, h, col, a = 10) => group(g.rx(a).at(0, 3, .6), box(4, 1.6, h * .8, col, { b: .5 }).rx(-16).at(0, -h * .28, .2)); // porta-retrato inclinado, com o pé de trás
  // laço de fita olhando para +y, nó na origem
  const laco = (s, col, { rabos = true } = {}) => group([-1, 1].map(m => limb([[m * s * .15, 0, 0], [m * s * .75, .4, s * .42], [m * s * 1.15, 0, s * .1], [m * s * .8, .2, -s * .32], [m * s * .15, 0, 0]], [s * .1, s * .2, s * .24, s * .2, s * .1], col, { flat: 1.9, ref: [0, 1, 0], gloss: .35 })), rabos && [-1, 1].map(m => limb([[0, -.3, 0], [m * s * .45, .1, -s * .5], [m * s * .7, .2, -s * 1.05]], [s * .1, s * .18, s * .24], col, { flat: .5, ref: [0, 1, 0] })), oval(s * .24, s * .24, s * .27, col, { gloss: .4 }).at(0, .6, 0));
  return Object.assign(k, { art, uvw, sheet, limb, oval, pat, pano, folded, drape, rolo, puff, leaf, flor, rosa, rosinha, box, vira, olho, rosto, frente, rotulo, bola, chao, quina, lados, estrela, coracao, moldura, encosta, laco, disco, rep });
};
