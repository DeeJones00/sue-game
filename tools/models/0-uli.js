// A Uli: Scottish Straight azul, esculpida por campos de distância (massas que se fundem) e coberta de pelo, fio a fio.
// ULI(k, pose, opções) devolve a peça para o estúdio (os valores padrão são os dos objetos do jogo); RETRATO(THREE, peça, ...) fotografa de frente, em tamanho grande.
// eslint-disable-next-line no-unused-vars, no-var
var ULI = (kit, pose, { olhos = 'abertos', fios = 9000, comp = 1.5, fino = .2, vista = [1, 1, 1], partes = ['corpo', 'rabo', 'cabeca'], bigode = .2, longo = .58, luz = .1, cell = .6 } = {}) => {
  const k = PECAS(kit), V = k.THREE, { group, mesh, tube, oval, ring, art } = k, { min, max, abs, sqrt, hypot, cos, sin, PI, exp } = Math;
  // --- massas: cada uma devolve a distância de um ponto até ela
  const ell = ([a, b, c], [p, q, r]) => (x, y, z) => { x -= a; y -= b; z -= c; const m = hypot(x / p, y / q, z / r), n = hypot(x / p / p, y / q / q, z / r / r); return n < 1e-6 ? -min(p, q, r) : m * (m - 1) / n; };
  const cone = (ps, rs) => (x, y, z) => { let d = 1e9; for (let i = 0; i < ps.length - 1; i++) { const A = ps[i], B = ps[i + 1], u = B[0] - A[0], v = B[1] - A[1], w = B[2] - A[2], t = min(1, max(0, ((x - A[0]) * u + (y - A[1]) * v + (z - A[2]) * w) / (u * u + v * v + w * w))); d = min(d, hypot(x - A[0] - u * t, y - A[1] - v * t, z - A[2] - w * t) - rs[i] - (rs[i + 1] - rs[i]) * t); } return d; };
  const smin = (a, b, s) => { const h = max(s - abs(a - b), 0) / s; return min(a, b) - h * h * s / 4; }, smax = (a, b, s) => -smin(-a, -b, s);
  const une = ps => (x, y, z) => { let d = 1e9; for (const [f, , s = 3] of ps) d = smin(d, f(x, y, z), s); return d; };
  const tom = ps => (x, y, z) => { let a = 0, b = 0; for (const [f, t] of ps) { const w = exp(-max(f(x, y, z), -2) * 1.1); a += w * t; b += w; } return a / b; }; // tom do pelo: 0 escuro, 1 claro
  const grad = (f, x, y, z, e = .25) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), m = hypot(a, b, c) || 1; return [a / m, b / m, c / m]; };
  // malha da superfície f = 0 dentro da caixa (redes de superfície)
  const malha = (f, [x0, y0, z0, x1, y1, z1], h) => {
    const X = Math.ceil((x1 - x0) / h) + 1, Y = Math.ceil((y1 - y0) / h) + 1, Z = Math.ceil((z1 - z0) / h) + 1, g = new Float32Array(X * Y * Z), at = (i, j, l) => i + X * (j + Y * l), id = new Int32Array(X * Y * Z).fill(-1), ps = [], ix = [];
    for (let l = 0; l < Z; l++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) g[at(i, j, l)] = f(x0 + i * h, y0 + j * h, z0 + l * h);
    const cs = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, c >> 1 & 1, c >> 2]), es = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) es.push([a, a | b]);
    for (let l = 0; l < Z - 1; l++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
      const v = cs.map(c => g[at(i + c[0], j + c[1], l + c[2])]); let n = 0, a = 0, b = 0, c = 0;
      for (const [p, q] of es) if (v[p] < 0 !== v[q] < 0) { const t = v[p] / (v[p] - v[q]); n++; a += cs[p][0] + (cs[q][0] - cs[p][0]) * t; b += cs[p][1] + (cs[q][1] - cs[p][1]) * t; c += cs[p][2] + (cs[q][2] - cs[p][2]) * t; }
      if (n) { id[at(i, j, l)] = ps.length; ps.push([x0 + (i + a / n) * h, y0 + (j + b / n) * h, z0 + (l + c / n) * h]); }
    }
    for (let l = 1; l < Z - 1; l++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = at(i, j, l), s = g[o] < 0; for (const [q, u, v] of [[1, X, X * Y], [X, X * Y, 1], [X * Y, 1, X]]) if (s !== g[o + q] < 0) { const a = id[o - u - v], b = id[o - v], c = id[o], d = id[o - u]; s ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c); } }
    return { ps, ix };
  };
  const PELO = art('<defs><linearGradient id="t"><stop stop-color="#26272a"/><stop offset=".25" stop-color="#4c4e53"/><stop offset=".55" stop-color="#818489"/><stop offset=".8" stop-color="#abadb1"/><stop offset="1" stop-color="#d8dadc"/></linearGradient></defs><rect width="64" height="4" fill="url(#t)"/>', 64, 4);
  let semente = 7; const rnd = () => { semente = semente * 16807 % 2147483647; return semente / 2147483647; };
  const sombra = (f, [x, y, z], n) => { let s = 0; for (const t of [1.5, 3.5, 6]) s += min(1, max(0, f(x + n[0] * t, y + n[1] * t, z + n[2] * t) / t)) / 3; return .6 + .4 * s; }; // cantinhos entre as massas ficam mais escuros
  const vira3 = ([a, b, c], m) => { const v = new V.Vector3(a, b, c).transformDirection(m); return [v.x, v.y, v.z]; };
  // pele com pelo: f é o campo, t o tom, foge(p) a direção em que o pelo corre; m leva do lugar da peça ao mundo (para os fios olharem para a câmera)
  const pelada = (f, t, caixa, foge, n, { h = cell, L = comp, m = new V.Matrix4(), cheio = () => 1, w = fino } = {}) => {
    const { ps, ix } = malha(f, caixa, h), ns = ps.map(p => grad(f, ...p)), ts = ps.map((p, i) => min(1, max(0, t(...p) * sombra(f, p, ns[i]) + luz * (t(...p) > .28 ? 1 : .3))));
    const g = new V.BufferGeometry(); g.setAttribute('position', new V.Float32BufferAttribute(ps.flat(), 3)); g.setAttribute('normal', new V.Float32BufferAttribute(ns.flat(), 3)); g.setAttribute('uv', new V.Float32BufferAttribute(ts.flatMap(v => [max(.01, v - .05), .5]), 2)); g.setIndex(ix);
    const inv = m.clone().invert(), olho = vira3(vista, inv), area = []; let soma = 0;
    for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ps[ix[i]], ps[ix[i + 1]], ps[ix[i + 2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], q = ns[ix[i]], de = q[0] * olho[0] + q[1] * olho[1] + q[2] * olho[2]; soma += de < -.45 ? 0 : hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; area.push(soma); }
    const P = [], N = [], U = [];
    for (let j = 0, i = 0; j < n; j++) {
      const q = (j + rnd()) / n * soma; while (i < area.length - 1 && area[i] < q) i++;
      let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const [A, B, C] = [0, 1, 2].map(z => ix[i * 3 + z]), mixa = s => [0, 1, 2].map(z => s[A][z] * (1 - a - b) + s[B][z] * a + s[C][z] * b);
      const p = mixa(ps), e = mixa(ns), vis = cheio(p); if (vis < .05) continue;
      let d = foge(p); const de = d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; d = d.map((v, z) => v - e[z] * de + (rnd() - .5) * .5); const M = hypot(...d) || 1, l = L * vis * (.6 + rnd() * .7); d = d.map(v => v / M);
      const meio = p.map((v, z) => v + (d[z] * .48 + e[z] * .3) * l), fim = p.map((v, z) => v + (d[z] * .95 + e[z] * .34) * l);
      let s = [d[1] * olho[2] - d[2] * olho[1], d[2] * olho[0] - d[0] * olho[2], d[0] * olho[1] - d[1] * olho[0]]; const sm = hypot(...s) || 1; s = s.map(v => v / sm * w * .5);
      const tm = ts[A], r = (rnd() - .5) * .16, [u0, u1, u2] = [tm - .05 + r, tm + .03 + r, tm + .12 + r].map(v => min(.99, max(.01, v)));
      const a0 = p.map((v, z) => v - s[z]), a1 = p.map((v, z) => v + s[z]), b0 = meio.map((v, z) => v - s[z] * .8), b1 = meio.map((v, z) => v + s[z] * .8);
      P.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0, ...b0, ...b1, ...fim); for (let z = 0; z < 9; z++) N.push(...e); U.push(u0, .5, u0, .5, u1, .5, u0, .5, u1, .5, u1, .5, u1, .5, u1, .5, u2, .5);
    }
    const F = new V.BufferGeometry(); F.setAttribute('position', new V.Float32BufferAttribute(P, 3)); F.setAttribute('normal', new V.Float32BufferAttribute(N, 3)); F.setAttribute('uv', new V.Float32BufferAttribute(U, 2));
    return [mesh(g, '#fff', { map: PELO, gloss: .05 }), mesh(F, '#fff', { map: PELO, gloss: .05, line: 0 })];
  };
  // --- cabeça, olhando para +y, com o centro na origem
  const cabeca = (lugar, [rx = 0, ry = 0, rz = 0] = []) => {
    const m = new V.Matrix4().makeRotationFromEuler(new V.Euler(rx * PI / 180, ry * PI / 180, rz * PI / 180, 'ZYX')).setPosition(...lugar), par = f => [f(-1), f(1)];
    const massas = [[ell([0, -.6, .6], [12, 10.4, 10]), .56], ...par(s => [ell([s * 6.8, 2.8, -3.9], [6.3, 6.2, 5.4]), .6, 4]), ...par(s => [ell([s * 2.7, 9.5, -4.2], [3.7, 3, 2.7]), .8, 1.6]), [ell([0, 8.3, -6.9], [3.1, 2.7, 1.9]), .74, 2], [ell([0, 8, -.2], [2.3, 3.3, 4.2]), .74, 3], ...par(s => [ell([s * 5, 5.9, 4.6], [3.8, 3, 2.6]), .58, 4])];
    const orelha = s => { const g = cone([[s * 7.4, -1, 5.4], [s * 10.1, -1.2, 9.8], [s * 12, -1.6, 13]], [4.9, 3, 1.25]), c = cone([[s * 8, 2.8, 6.8], [s * 10.1, 1.9, 9.9], [s * 11.6, .7, 12.2]], [3.1, 1.9, .6]); return [(x, y, z) => g(x, -1.2 + (y + 1.2) * 1.55, z), c]; }, or = [orelha(-1), orelha(1)];
    if (olhos === 'meio') massas.push(...par(s => [(x, y, z) => smax(hypot(x - s * 5.05, y - 7.15, z - .75) - 3.75, .9 + (x * s - 5) * .12 - z, .4), .5, .8])); // pálpebra caída
    const base = une(massas), fechado = olhos === 'fechados' || olhos === 'feliz', meia = olhos === 'meio';
    const buraco = (x, y, z) => { let d = 1e9; for (const s of [-1, 1]) { const u = (x - s * 5.05), v = z - .9, a = (meia ? .12 : -.14) * s, X = u * cos(a) + v * sin(a), Z = -u * sin(a) + v * cos(a); let e = ell([0, 10.4, -.35], [2.95, 3.6, 2.75])(X, y, Z); e = smax(e, Z - (meia ? .7 : 2.3), .5); d = min(d, e); } return d; };
    const f = (x, y, z) => { let d = base(x, y, z); for (const [g, c] of or) d = smin(d, smax(g(x, y, z), -c(x, y, z), .5), 1.6); return fechado ? d : smax(d, -buraco(x, y, z), .5); };
    const t0 = tom(massas), t = (x, y, z) => { let v = t0(x, y, z); for (const [g, c] of or) { const q = g(x, y, z); if (q < .6) v += (.4 - v) * min(1, (.6 - q) * (z > 7.5 ? 1 : 0)); if (c(x, y, z) < .7 && z > 6.5) v = .2; } if (!fechado) v *= min(1, .2 + max(0, buraco(x, y, z)) * 1.15); const lista = z > 5 && y > 1 ? .04 * cos(x * 1.9) : 0; return v + lista; };
    const face = (x, z) => { let y = 18; for (let i = 0; i < 60; i++) { const d = base(x, y, z); if (d < .02) break; y -= d * .8; } return y; }, rente = (pts, up = .1) => pts.map(([x, z]) => [x, face(x, z) + up, z]);
    const foge = ([x, y, z]) => { const d = [x * 1.1, (y - 12.4) * .8, z + 1.2], q = hypot(...d) || 1; return [d[0] / q, d[1] / q, d[2] / q + (z < -3 ? -.3 : 0)]; };
    const cheio = ([x, y, z]) => { if (!fechado && buraco(x, y, z) < .55) return 0; if (hypot(x, y - 12, z + 1.7) < 1.8) return 0; for (const [, c] of or) if (c(x, y, z) < .35) return .5; const q = hypot(x, y - 12.4, z + 2); return min(1, .32 + q * .055); };
    const iris = art('<defs><radialGradient id="i"><stop offset=".3" stop-color="#d9c35a"/><stop offset=".55" stop-color="#f0b73c"/><stop offset=".8" stop-color="#d98e25"/><stop offset=".93" stop-color="#7c4a16"/><stop offset="1" stop-color="#241a1c"/></radialGradient></defs><rect width="32" height="32" fill="#241a1c"/><circle cx="16" cy="16" r="14.500" fill="url(#i)"/>' + k.rep(40, i => `<path d="M16 16L${16 + 13 * cos(i * .157)} ${16 + 13 * sin(i * .157)}" stroke="${i % 2 ? '#fbe08a' : '#a8641c'}" stroke-width=".35" opacity=".45"/>`) + `<ellipse cx="16" cy="16" rx="${meia ? 2.2 : 3.7}" ry="7" fill="#120f14"/><ellipse cx="11.800" cy="11" rx="2.500" ry="2.800" fill="#fff"/><circle cx="20.500" cy="21.500" r="1.400" fill="#fff" opacity=".75"/>`, 32, 32);
    const olho = s => { const g = new V.SphereGeometry(3.2, 40, 30), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 - p.getX(i) / 6.4, .5 + p.getZ(i) / 6.4); return mesh(g, '#fff', { map: iris, gloss: .5, line: 0 }).at(s * 5.05, 7.15, .75); };
    const risco = (ps, r, c) => tube(ps, r, c, { gloss: 0, line: 0 });
    const g = group(pelada(f, t, [-18, -12.5, -11.5, 18, 15, 18.5], foge, fios * .42 | 0, { h: cell * .62, L: comp * .82, m, cheio }),
      fechado ? par(s => risco(rente((olhos === 'feliz' ? [[-3, .1], [-1.6, 1.7], [0, 2.3], [1.6, 1.7], [3, .1]] : [[-3, 1.2], [-1.6, .1], [0, -.35], [1.6, .1], [3, 1.2]]).map(([x, z]) => [s * 5.05 + x, z]), .12), .42, '#211d24')) : par(olho),
      // focinho: nariz cinza-escuro, boca e pintinhas do bigode
      group(oval(2, 1.1, .8, '#574e55', { gloss: .55, line: 0 }).at(0, 0, .35), oval(1.15, .95, 1.05, '#574e55', { gloss: .4, line: 0 }).at(0, 0, -.4), par(s => oval(.42, .3, .3, '#1c181d', { gloss: 0, line: 0 }).at(s * .95, .85, -.1))).at(0, face(0, -1.7) + .05, -1.5),
      risco(rente([[0, -2.5], [0, -3.3], [0, -4.1]], .05), .22, '#2b262c'), par(s => risco(rente(olhos === 'meio' ? [[0, -4.1], [s * 1.5, -4.9], [s * 3, -5.7]] : [[0, -4.1], [s * 1, -5.2], [s * 2.3, -5.5], [s * 3.6, -4.9]], .1), .24, '#2b262c')),
      par(s => [[2.2, -3], [3.4, -3.3], [4.6, -3.2], [2.5, -4.1], [3.8, -4.4], [3, -3.7], [4.9, -4.1]].map(([x, z]) => oval(.24, .2, .24, '#2f2a30', { gloss: 0, line: 0 }).at(s * x, face(s * x, z) + .22, z))),
      par(s => [0, 1, 2, 3, 4].map(i => { const x = s * (3.6 + i % 2), z = -2.9 - i * .42, y = face(x, z); return risco([[x, y, z], [x + s * 6 * longo, y + 1.6 * longo, z + (1.2 - i * .8) * longo], [x + s * (13 - i * .9) * longo, y - 1.4 * longo, z + (1.4 - i * 1.9) * longo]], bigode, '#f4f3f5'); })));
    const q = new g.constructor(); q.add(g); q.matrixAutoUpdate = false; q.matrix.copy(m); return q;
  };
  // --- corpos: [campo, tom, fusão]
  const ESC = .32, pata = (x, y, z) => [[ell([x, y, z], [3.5, 4, 2.5]), .36, 1.6], ...[-2.1, 0, 2.1].map(d => [ell([x + d, y + 2.7 - abs(d) * .35, z - .5], [1.25, 2, 1.7]), .32, .5])];
  const sentada = aceno => ({
    massas: [[ell([0, -6, 11.5], [13.6, 13.6, 12]), .5], [cone([[0, -5.5, 16], [0, 0, 29], [0, 1.5, 37]], [11.6, 9, 8]), .55, 6], [ell([0, 3.2, 24], [8, 6.2, 8.5]), .6, 4], ...[-1, 1].flatMap(s => [[ell([s * 10.4, -2, 8.6], [5.6, 10.6, 8.8]), .48, 3], [ell([s * 11, 8, 2.3], [3.2, 5.6, 2.3]), .36, 2]]),
      ...[-1, 1].filter(s => !(aceno && s < 0)).flatMap(s => [[cone([[s * 4.9, 4.5, 20], [s * 4.7, 8.2, 10], [s * 4.6, 9.6, 3.4]], [4.9, 3.4, 2.9]), .46, 1.6], ...pata(s * 4.6, 11, 2.4)]), ...(aceno ? [[cone([[-6, 4, 23], [-12, 9, 22], [-16, 11.5, 30]], [4.8, 3.6, 3.2]), .46, 3], [ell([-16.6, 12, 33], [3.9, 3, 3.8]), .34, 2]] : [])],
    rabo: [cone([[6, -17, 5], [15, -13, 3.6], [19, -3, 3.3], [17.5, 7, 3.2], [13, 13.5, 3], [7.5, 17, 2.7]], [3, 3.3, 3.5, 3.4, 3, 2]), ESC], caixa: [-22, -22, -.6, 22, 18, 42], cabeca: [[0, 4.5, 43.5]] });
  const P = { sentada: sentada(false), aceno: sentada(true),
    dormindo: { massas: [[ell([2, -3, 9], [18, 12.5, 9.6]), .52], [ell([12, 2, 8.4], [9, 9.4, 8.4]), .5, 4], [ell([-9, 0, 8.6], [8.5, 9, 8]), .56, 4], [cone([[-1, 9, 4], [-4, 14, 3], [-10, 15, 2.6]], [3.6, 3.1, 2.7]), .42, 2], [cone([[10, 10, 3.5], [5, 14, 2.6]], [3.6, 2.9]), .38, 2]],
      rabo: [cone([[19, -6, 4], [22, 2, 3.8], [19, 11, 3.6], [11, 17, 3.5], [1, 19, 3.2]], [3.2, 3.9, 4, 3.8, 2.9]), ESC], caixa: [-23, -18, -.6, 28, 24, 21], cabeca: [[-11.5, 7, 11.4], [-14, 10, 10]] },
    brincando: { massas: [[cone([[-6, 0, 9.5], [6, 0, 10.5], [15, -1, 9.5]], [8.2, 9.8, 9]), .58], [ell([5, 3.5, 11.5], [9, 7.6, 7.6]), .68, 3], ...[[[0, 1, 15], [1, 5, 22], [0, 9, 26.5]], [[12, 0, 15], [16.5, 3, 21.5], [18.5, 7.5, 25]], [[15, 5, 9], [19, 9, 11], [21, 14, 13.5]], [[0, 7, 8], [1, 12, 7.5], [0, 16, 7]]].flatMap(ps => [[cone(ps, [4.4, 3.4, 2.9]), .46, 2.6], [ell(ps[2], [3.3, 3.3, 3.5]), .34, 2]])],
      rabo: [cone([[20, -4, 5], [27, -4, 4], [31, 3, 3.5], [27, 10, 3.2]], [3.2, 3.9, 3.8, 2.8]), ESC], caixa: [-16, -13, -1.5, 36, 21, 32], cabeca: [[-13.5, 4.5, 15.5], [-10, -18, 6]] } }[pose];
  const corre = ([x, y, z]) => { const [a, b, c] = P.cabeca[0], d = [x - a, (y - b) * .7, z - c - 4], q = hypot(...d) || 1; return [d[0] / q * .7, d[1] / q * .7, d[2] / q - .45]; };
  return group(partes.includes('corpo') && pelada(une(P.massas), tom(P.massas), P.caixa, corre, fios * .46 | 0), partes.includes('rabo') && pelada(P.rabo[0], () => P.rabo[1], [-8, -26, -1, 37, 25, 12], corre, fios * .12 | 0, { L: comp * 1.15 }), partes.includes('cabeca') && cabeca(...P.cabeca));
};
// retrato grande, com luz suave de estúdio: câmera de frente, girada yaw graus e pitch de altura; quadro [x, z, lado] em unidades da peça
// eslint-disable-next-line no-unused-vars, no-var
var RETRATO = (V, peca, { yaw = 0, pitch = 10, quadro = [0, 30, 66], px = 640 } = {}) => {
  const S = 3, gl = new V.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); gl.outputColorSpace = V.LinearSRGBColorSpace; gl.setSize(px * S, px * S, false); gl.setClearColor(0, 0);
  const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180, olho = new V.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)), R = new V.Vector3(-Math.cos(a), Math.sin(a), 0), U = new V.Vector3().crossVectors(R, olho).negate(); if (U.z < 0) U.negate();
  const centro = new V.Vector3(0, 0, quadro[1]).addScaledVector(R, quadro[0]), cena = new V.Scene(); cena.add(peca); cena.updateMatrixWorld(true);
  peca.traverse(o => { if (!o.isMesh) return; const u = o.material.uniforms; o.material = new V.ShaderMaterial({ side: V.DoubleSide, uniforms: { ...u, R: { value: R }, U: { value: U }, E: { value: olho }, O: { value: centro }, k: { value: 2 / quadro[2] } },
    vertexShader: 'uniform vec3 R,U,E,O;uniform float k;varying vec3 n;varying vec2 v;void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);n=normalize(transpose(inverse(mat3(modelMatrix)))*normal);vec3 q=p.xyz-O;gl_Position=vec4(dot(q,R)*k,dot(q,U)*k,-dot(q,E)/400.,1.);}',
    fragmentShader: `uniform vec3 R,U,E,col;uniform sampler2D map;uniform float has,gloss;varying vec3 n;varying vec2 v;void main(){vec3 m=normalize(n);if(dot(m,E)<-.1)m=-m;vec3 c=has>.5?texture2D(map,v).rgb:col;
    vec3 L=normalize(-R*.55+U*.8+E*.7),F=normalize(R*.8+U*.1+E*.45);float d=max(dot(m,L),0.),f=max(dot(m,F),0.),e=max(dot(m,E),0.),up=dot(m,U)*.5+.5;
    vec3 o=c*(vec3(.37,.365,.38)+vec3(.2,.2,.21)*up+vec3(.78,.75,.7)*d+vec3(.12,.12,.14)*f);o+=pow(1.-e,2.6)*vec3(.22,.22,.24)*up*(gloss<.1?1.:0.);o+=gloss*pow(max(dot(m,normalize(L+E)),0.),gloss>.45?60.:12.)*.6;gl_FragColor=vec4(o,1.);}` }); });
  gl.render(cena, new V.Camera()); const c = document.createElement('canvas'); c.width = c.height = px; const X = c.getContext('2d'); X.imageSmoothingQuality = 'high'; X.drawImage(gl.domElement, 0, 0, px, px); gl.dispose(); gl.forceContextLoss(); return c;
};
