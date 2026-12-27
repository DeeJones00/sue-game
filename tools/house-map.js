// Terreno da casa em 3D: jardim, telhado, fonte, cerca, rua e praia. Os cômodos são imagens à parte, encaixadas por cima.
const rooms = require('./rooms.js'), { pt, R } = rooms, { poly, box, cyl, onF, r, c, el, ln, times, bush, shadow, clip, lite, dark } = rooms.art;
// MID: faixa da casa, em boa resolução; acima e abaixo dela o terreno é mais simples (só aparece com o mapa afastado)
const FRAME = { x: -910, y: -1760, w: 2520, h: 5140 }, MID = [-1560, 3260], H = 3 * R;
const AX = -1290, SOT = 110, C = 110, W = H + C, X2 = R + C, X3 = X2 + R; // corredor, largura da casa e início das colunas da ala social
// Planta. Ala íntima (esquerda): closet, quarto, banheiro. Corredor da porta de entrada até o fundo.
// Ala social (direita): escritório, sala e varanda; sala de Natal e cozinha, que dá para o piquenique no jardim.
// Cada cômodo: [x, y, { L/R: parede externa alta, dl/dr: porta na parede baixa, fx/fy: frente da casa }]
const PLACES = [[0, R, { L: 1 }], [X3, R, { fx: 1, dl: 1 }], [0, 2 * R, { L: 1, fy: 1 }], [X2, R, { dl: 1 }], [X2, 0, { R: 1, dl: 1 }], [X2, 2 * R, { dr: 1 }], [0, 0, { L: 1, R: 1 }], [X3, 0, { R: 1, fx: 1, dl: 1 }], [X3 + 24, 2 * R + 24, {}], [W + 178, 330, {}],
  // capítulo 2: casinha dos fundos (o sótão fica num piso mais alto, SOT, subindo a escada) e estufa no jardim da frente
  [AX, AX + R, { L: 1, fy: 1 }], [AX, AX, { L: 1, R: 1 }, SOT], [AX + R, AX + R, { dl: 1, dr: 1, fx: 1, fy: 1 }], [AX + R, AX, { R: 1, fx: 1 }], [530, H + 150, {}]];
const quad = (x, y, w, d, f, st, z = 0) => poly([pt(x, y, z), pt(x + w, y, z), pt(x + w, y + d, z), pt(x, y + d, z)], f, st);
const conifer = (x, y, s) => el(x, y, 34 * s, 13 * s, '#3c7a35', 'none') + `<rect x="${x - 6 * s}" y="${y - 22 * s}" width="${12 * s}" height="${24 * s}" fill="#8a5230" stroke="#4b2d22" stroke-width="2"/>` + [[46, 0, '#2f9a48'], [39, -32, '#37a951'], [31, -62, '#43b85b'], [21, -90, '#55c869']].map(([w, d, f]) => `<path d="M${x} ${y + (d - 72) * s}Q${x + w * .4 * s} ${y + (d - 36) * s} ${x + w * s} ${y + (d - 16) * s}Q${x + w * .72 * s} ${y + (d - 4) * s} ${x + w * .5 * s} ${y + (d - 13) * s}Q${x + w * .25 * s} ${y + (d + 1) * s} ${x} ${y + (d - 9) * s}Q${x - w * .25 * s} ${y + (d + 1) * s} ${x - w * .5 * s} ${y + (d - 13) * s}Q${x - w * .72 * s} ${y + (d - 4) * s} ${x - w * s} ${y + (d - 16) * s}Q${x - w * .4 * s} ${y + (d - 36) * s} ${x} ${y + (d - 72) * s}Z" fill="${f}" stroke="#1d6636" stroke-width="2"/>` + ln(`M${x - w * .5 * s} ${y + (d - 24) * s}q${w * .2 * s} ${-3 * s} ${w * .32 * s} ${-14 * s}`, '#a5ec9a', 2.5)).join('');
const roundTree = (x, y, s) => el(x, y, 36 * s, 14 * s, '#3c7a35', 'none') + `<path d="M${x - 8 * s} ${y}Q${x - 4 * s} ${y - 40 * s} ${x - 8 * s} ${y - 70 * s}H${x + 8 * s}Q${x + 4 * s} ${y - 40 * s} ${x + 9 * s} ${y}Z" fill="#a8653a" stroke="#5f3423" stroke-width="2"/>` + bush(x, y - 100 * s, 42 * s, '#5cb548');

let roofs = 0;
function roof(alongY, [ox, oy] = [0, 0], from = 0, to = alongY ? H : W, z0 = 250, miter = 1, n = 34, tint = ['#f0793a', '#dd6229']) { // água do telhado que desce até a parede externa; ox, oy: canto das paredes; miter: 1 se encontra a outra água
  const P = (a, u) => { const d = -170 * u, z = z0 + 140 * u, b = from + d * miter, t = b + (to - b) * a; return alongY ? pt(ox + d, oy + t, z) : pt(ox + t, oy + d, z); };
  const Q = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], col = tint[alongY ? 0 : 1], rows = 9;
  let s = '';
  for (let j = rows - 1; j >= 0; j--) for (let i = 0; i < n; i++) {
    const a = (i + (j % 2) * .5) / n, a2 = Math.min(1, a + 1 / n), A = P(a, (j + 1) / rows), B = P(a2, (j + 1) / rows), C = P(a2, j / rows), D = P(a, j / rows), m = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2 + 9];
    s += `<path d="M${A.join(' ')}L${B.join(' ')}L${C.join(' ')}Q${m.join(' ')} ${D.join(' ')}Z" fill="${(i * 7 + j * 5) % 4 ? col : lite(col, .16)}" stroke="${dark(col, .32)}" stroke-width="1.6"/>`;
  }
  const edge = (a, b, w, f) => ln(`M${a.join(' ')}L${b.join(' ')}`, '#8a5a4a', w + 4) + ln(`M${a.join(' ')}L${b.join(' ')}`, f, w);
  return poly(Q, col) + clip('rf' + roofs++, [...Q.slice(0, 2), ...Q.slice(2)], s) + edge(P(0, 1), P(1, 1), 10, '#fff1d8') + edge(P(1, 0), P(1, 1), 9, '#fff1d8') + edge(P(0, 0), P(1, 0), 8, '#fff1d8');
}
function cottage() { // casinha dos fundos: paredes de fora, o vão debaixo do sótão e os telhados
  const wall = '#ffe3a6', side = dark(wall, .1), E = AX + 2 * R, M = AX + R, o = [AX, AX], n = 13;
  const endL = (y, z) => poly([pt(AX - 170, y, z + 140), pt(AX, y, z), pt(AX, y, -34), pt(AX - 170, y, -34)], wall), endR = (x, z) => poly([pt(x, AX - 170, z + 140), pt(x, AX, z), pt(x, AX, -34), pt(x, AX - 170, -34)], side);
  let s = endL(M, 250 + SOT) + endR(M, 250 + SOT) + roof(false, o, 0, R, 250 + SOT, 1, n) + roof(true, o, 0, R, 250 + SOT, 1, n) + box(AX + 150, AX - 150, 440, 46, 40, 110, '#d4725a') + box(AX + 145, AX - 155, 550, 56, 50, 14, '#ffe3a6');
  s += endL(E, 250) + endR(E, 250) + roof(false, o, R, 2 * R, 250, 0, n) + roof(true, o, R, 2 * R, 250, 0, n);
  s += box(AX, AX, 0, R, R, SOT - 8, wall) + box(AX - 6, AX - 6, SOT - 8, R + 12, R + 12, 8, '#fff6e6');
  return s;
}
function base() {
  const G = '#86d052';
  let s = `<rect x="${FRAME.x}" y="${FRAME.y}" width="${FRAME.w}" height="${FRAME.h}" fill="${G}"/>`;
  s += times(1050, i => { const x = FRAME.x + (i * 397) % FRAME.w, y = FRAME.y + (i * 211) % FRAME.h; return ln(`M${x} ${y}q3 -9 5 -1q3 -8 6 0`, i % 2 ? '#68ae40' : '#b0e87c', 2); });
  // praia e mar
  const sx = W + 70;
  s += quad(sx, -2600, 460, 7200, '#ffdf9b', '#d9b06a') + times(420, i => c(...pt(sx + 10 + (i * 71) % 430, -2500 + (i * 137) % 6800), 1.4, '#e3b35f')) + quad(sx + 445, -2600, 3600, 7200, '#ffffff', 'none') + quad(sx + 465, -2600, 3600, 7200, '#3fc6da', 'none') + quad(sx + 540, -2600, 3600, 7200, '#25a9c9', 'none')
    + times(260, i => { const [a, b] = pt(sx + 490 + (i * 143) % 1900, -1500 + (i * 171) % 5600); return ln(`M${a} ${b}q9 -6 18 0t18 0`, '#b9f0f5', 3); });
  // rua, calçada e cerca
  const fy = H + 520;
  const x0 = -2500, len = sx - 60 - x0; // a rua termina no calçadão da praia
  s += quad(x0, fy + 20, len, 60, '#e9d9bd', '#b39f7f') + times(Math.floor(len / 60), i => ln(`M${pt(x0 + i * 60, fy + 20).join(' ')}L${pt(x0 + i * 60, fy + 80).join(' ')}`, '#c9b592', 2)) + quad(x0, fy + 80, len, 260, '#6d6f80', '#4c4d5c') + times(Math.floor(len / 110), i => quad(x0 + 40 + i * 110, fy + 200, 60, 9, '#fff4d8', 'none')) + quad(x0, fy + 340, len, 60, '#e9d9bd', '#b39f7f') + quad(sx - 60, fy + 20, 60, 2600, '#e9d9bd', '#b39f7f');
  // bosque em volta: atrás da casa e do outro lado da rua
  s += Array.from({ length: 90 }, (_, i) => [FRAME.x + (i * 613) % FRAME.w, FRAME.y + 60 + (i * 389) % (FRAME.h - 60), i]).filter(([a, b]) => { const u = (a - 260) / .866, v = (b - 440) * 2, x = (u + v) / 2, y = (v - u) / 2; return !(Math.abs(a - 260) < 760 && b > -1500 && b < 160) && x < sx - 130 && (y > fy + 470 || x + y < -1050 || x < -900 && y < fy - 60); }).sort((p, q) => p[1] - q[1]).map(([a, b, i]) => (i % 3 ? conifer : roundTree)(a, b, 1.2 + i % 4 * .1)).join('');
  // caminho de pedra e fonte
  const stone = (x, y, w, d) => quad(x, y, w, d, '#d8cdb8', '#a3957c') + times(Math.floor(w / 34) * Math.floor(d / 34), i => { const n = Math.floor(w / 34); return quad(x + (i % n) * 34 + 2, y + (i / n | 0) * 34 + 2, 30, 30, i % 3 ? '#e8dfcc' : '#d9cdb6', '#b5a78c'); });
  s += stone(R + C / 2 - 36, H + 60, 72, 460) + onF(R + C / 2, H + 205, 0, `<circle r="112" fill="#d8cdb8" stroke="#a3957c" stroke-width="3"/><circle r="100" fill="#e8dfcc"/>`);
  { const X = R + C / 2, Y = H + 205, [a, b] = pt(X, Y); s += cyl(X, Y, 0, 66, 24, '#cfd4de') + el(a, b - 24, 68, 38, '#4cc4e8', '#7d8698') + el(a - 14, b - 30, 30, 9, '#a5e9f7', 'none') + cyl(X, Y, 22, 9, 32, '#dfe3ea') + cyl(X, Y, 54, 30, 9, '#cfd4de') + el(a, b - 63, 30, 16, '#6fd6f0', '#7d8698') + ln(`M${a} ${b - 66}v-26M${a} ${b - 88}q-20 0 -24 24M${a} ${b - 88}q20 0 24 24M${a - 34} ${b - 58}q-10 8 -10 28M${a + 34} ${b - 58}q10 8 10 28`, '#d5f6fc', 4); }
  // canteiros
  const bed = (x, y, w, d) => shadow(x, y, w, d) + box(x, y, 0, w, d, 20, '#b06a3c') + times(Math.floor(w * d / 420), i => { const [a, b] = pt(x + 10 + (i * 29) % (w - 18), y + 10 + (i * 17) % (d - 16), 22); return bush(a, b, 9, '#4fae45') + c(a, b - 9, 5, ['#ff6f8f', '#ffd44d', '#ffffff', '#b98cf0'][i % 4]) + c(a, b - 9, 1.8, '#f59a1e'); });
  s += bed(30, H + 60, 150, 44) + bed(30, H + 250, 150, 44);
  // caminho de pedras até a casinha dos fundos, e ela
  s += times(27, i => { const t = i / 26 * 3, k = Math.min(2, t | 0), f = t - k, P = [[230, H + 178], [-170, H + 178], [-430, -40], [-700, AX + 2 * R + 60]], x = P[k][0] + (P[k + 1][0] - P[k][0]) * f, y = P[k][1] + (P[k + 1][1] - P[k][1]) * f; return onF(x + (i % 2) * 16, y, 0, `<ellipse rx="27" ry="23" fill="#d8cdb8" stroke="#a3957c" stroke-width="3"/><ellipse cx="-4" cy="-4" rx="19" ry="15" fill="#e8dfcc"/>`); });
  s += cottage() + bed(AX + 20, AX + 2 * R + 70, 200, 44) + bed(AX + 2 * R + 70, AX + 20, 44, 200);
  // árvores do fundo: vêm antes do telhado, que as cobre
  s += [[-180, 102], [765, 147], [-380, 180], [965, 245], [-570, 275], [1155, 345], [-750, 390], [1335, 440]].map(([x, y], i) => (i % 3 ? conifer : roundTree)(x, y, 1.3)).join('');
  // paredes externas, telhado, chaminé e janelinha
  const wall = '#ffe3a6', plinth = '#d98a70';
  s += poly([pt(-170, H, 390), pt(0, H, 250), pt(0, H, -34), pt(-170, H, -34)], wall) + poly([pt(W, -170, 390), pt(W, 0, 250), pt(W, 0, -34), pt(W, -170, -34)], dark(wall, .1)) + poly([pt(-170, H, 0), pt(0, H, 0), pt(0, H, -34), pt(-170, H, -34)], plinth) + poly([pt(W, -170, 0), pt(W, 0, 0), pt(W, 0, -34), pt(W, -170, -34)], dark(plinth, .12));
  s += roof(false) + roof(true);
  s += box(X3 + 122, -150, 330, 46, 40, 120, '#d4725a') + box(X3 + 117, -155, 450, 56, 50, 14, '#ffe3a6');
  s += box(-120, R * 1.45, 268, 100, 92, 74, wall) + rooms.art.onL(-20, R * 1.45 + 78, 330, r(0, 0, 64, 50, '#fffaf0', 26) + r(6, 6, 52, 38, '#8fd4f7', 20) + ln('M32 6V44M6 26H58', '#fffaf0', 4)) + poly([pt(-14, R * 1.45 - 8, 342), pt(-14, R * 1.45 + 100, 342), pt(-90, R * 1.45 + 100, 396), pt(-90, R * 1.45 - 8, 396)], '#f58b4c') + poly([pt(-14, R * 1.45 + 100, 342), pt(-90, R * 1.45 + 100, 396), pt(-122, R * 1.45 + 100, 342)], wall);
  // degraus da varanda e base da casa
  s += box(X2, H, -34, R, 34, 22, '#e8dfcc') + box(X2, H, -12, R, 16, 10, '#f3ecdd');
  // cerca (fica na frente do jardim)
  s += times(16, i => { const x = -396 + i * 92; return (i === 8 ? '' : box(x + 18, fy, 12, 74, 5, 7, '#7b5a4a') + box(x + 18, fy, 40, 74, 5, 7, '#7b5a4a') + times(5, k => box(x + 24 + k * 14, fy, 4, 5, 5, 48, '#7b5a4a'))) + box(x, fy - 6, 0, 18, 18, 62, '#f3e6cd') + box(x - 3, fy - 9, 62, 24, 24, 9, '#fff6e4'); });
  return s;
}
function hall() { // corredor com portas para a ala íntima, tapete e porta de entrada
  const { lowL, onR } = rooms.art, at = (x, y, z = 0) => pt(R + x, y, z), wall = '#f6dfb4';
  const [ox, oy] = pt(0, 0), sub = (y, body) => { const [a, b] = at(0, y); return `<g transform="translate(${a - ox},${b - oy})">${body}</g>`; };
  let s = quad(R, 0, C, H, '#d9975c') + times(66, i => quad(R + (i % 2) * 55, (i >> 1) * 30, 55, 30, ['#dc9c61', '#cf8a52', '#e4a96d'][(i * 5) % 3], '#a8653a'));
  s += quad(R + 26, 70, 58, H - 150, '#c9475a', '#7d2438') + quad(R + 33, 78, 44, H - 166, 'none', '#ffd27a');
  s += poly([at(0, 0, 250), at(C, 0, 250), at(C, 0), at(0, 0)], wall) + onR(R + 28, 0, 200, r(0, 0, 54, 74, '#a8653a', 4) + r(6, 6, 42, 62, '#bfe6fa') + `<path d="M6 68V48q12 -14 22 -4q10 -10 20 2v22Z" fill="#6cc652"/>` + c(36, 20, 6, '#ffe066'));
  s += box(R + 34, 6, 0, 46, 24, 62, '#b06a3c') + bush(...pt(R + 57, 18, 76), 15, '#4fae45');
  for (const k of [0, 1, 2]) s += sub(k * R, lowL(wall, [250, 316]));
  // entrada: batentes, lanternas e degraus
  s += box(R - 12, H, -34, C + 24, 62, 14, '#d8cdb8') + box(R - 12, H, -20, C + 24, 40, 12, '#e8dfcc') + box(R - 12, H, -8, C + 24, 18, 8, '#f3ecdd') + quad(R + 26, H - 48, 58, 36, '#7b8f4a', '#4d5c2b');
  for (const x of [R - 10, R + C - 8]) s += box(x, H - 6, 0, 18, 18, 96, '#fff6e4') + box(x - 3, H - 9, 96, 24, 24, 9, '#ffd97a') + bush(...pt(x + 9, H + 3, 118), 13, '#4fae45');
  return s;
}
const [hx0] = pt(R, H), [hx1] = pt(R + C, 0), hallBox = [Math.floor(hx0) - 40, Math.floor(pt(R, 0, 250)[1]) - 10, Math.ceil(hx1 - hx0) + 90, Math.ceil(pt(R + C, H + 70)[1] - pt(R, 0, 250)[1]) + 60];
// de trás para a frente: um cômodo só entra depois dos que ficam atrás dele; -1 é o corredor
const ORDER = [], spans = [...PLACES.map(([x, y]) => [x, y, R, R]), [R, 0, C, H]], before = ([a, b, w, d], [e, f, u, v]) => (a + w <= e || b + d <= f) && !(e + u <= a || f + v <= b);
{ const put = i => { if (ORDER.includes(i)) return; spans.forEach((q, j) => { if (j !== i && before(q, spans[i])) put(j); }); ORDER.push(i); }; [...spans.keys()].sort((i, j) => spans[i][0] + spans[i][1] - spans[j][0] - spans[j][1]).forEach(put); }
// árvores desenhadas por cima dos cômodos: [tipo, x, y, tamanho] já em medidas de tela
const TREES = [[0, -130, H + 250, 1.2], [1, -240, H + 110, 1.15], [0, 214, H + 285, 1], [0, 1080, H + 330, 1]].map(([t, x, y, s]) => [t, ...pt(x, y).map(Math.round), s]);
module.exports = { FRAME, MID, PLACES, ORDER: ORDER.map(i => i === PLACES.length ? -1 : i), TREES, base, hall, hallBox, trees: [conifer, roundTree], roof, quad };
