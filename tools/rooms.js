// Cenários em perspectiva isométrica. x corre pela parede direita, y pela esquerda, z para cima.
const CX = 210, CY = 400, K = .866;
const pt = (x, y, z = 0) => [CX + (x - y) * K, CY + (x + y) * .5 - z];
const mix = (h, t, a) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - a) + parseInt(t.substr(i, 2), 16) * a).toString(16).padStart(2, '0')).join('');
const lite = (c, a) => mix(c, '#fffbe8', a), dark = (c, a) => mix(c, '#4a2550', a);
const poly = (ps, f, st, w = 1.7) => `<path d="M${ps.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}Z" fill="${f}" stroke="${st || dark(f, .45)}" stroke-width="${w}" stroke-linejoin="round"/>`;
const at = (x, y, z, m, s) => { const [a, b] = pt(x, y, z); return `<g transform="matrix(${m},${a.toFixed(1)},${b.toFixed(1)})">${s}</g>`; };
const onR = (x, y, z, s) => at(x, y, z, `${K},.5,0,1`, s);   // plano da parede direita; u→x, v↓
const onL = (x, y, z, s) => at(x, y, z, `${K},-.5,0,1`, s);  // plano da parede esquerda; começa no y maior
const onF = (x, y, z, s) => at(x, y, z, `${K},.5,-${K},.5`, s); // chão; u→x, v→y
const r = (x, y, w, h, f, rx = 0, st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${st || dark(f, .4)}" stroke-width="1.5"/>`;
const flat = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" stroke="${dark(f, .4)}" stroke-width="1.5"/>`;
const el = (x, y, a, b, f, st) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${st || dark(f, .4)}" stroke-width="1.6"/>`;
const ln = (d, s, w = 1.5) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const shadow = (x, y, w, d) => `<g opacity=".2">${poly([pt(x, y), pt(x + w + 9, y + 3), pt(x + w + 9, y + d + 9), pt(x, y + d + 7)], '#4a2550', 'none')}</g>`;

function box(x, y, z, w, d, h, col, soft) {
  const A = pt(x, y, z + h), B = pt(x + w, y, z + h), C = pt(x + w, y + d, z + h), D = pt(x, y + d, z + h), E = pt(x, y + d, z), F = pt(x + w, y + d, z), G = pt(x + w, y, z);
  const top = lite(col, .28), fy = col, fx = dark(col, .17);
  if (soft) { // almofadado: cantos arredondados
    const q = (ps, f) => poly(ps.map(p => { const m = [(A[0] + F[0]) / 2, (A[1] + F[1]) / 2], l = Math.hypot(p[0] - m[0], p[1] - m[1]); return [p[0] - (p[0] - m[0]) / l * soft, p[1] - (p[1] - m[1]) / l * soft]; }), f, f, soft * 1.6);
    return poly([A, B, G, F, E, D], dark(col, .45), dark(col, .5), 2.2).replace('fill="' + dark(col, .45), 'fill="' + dark(col, .1)) + q([D, C, F, E], fy) + q([C, B, G, F], fx) + q([A, B, C, D], top) + ln(`M${D.map(n => n.toFixed(1)).join(' ')}L${C.map(n => n.toFixed(1)).join(' ')}`, lite(col, .55), 1.6);
  }
  return poly([D, C, F, E], fy) + poly([C, B, G, F], fx) + poly([A, B, C, D], top) + ln(`M${D.map(n => n.toFixed(1)).join(' ')}L${C.map(n => n.toFixed(1)).join(' ')}L${B.map(n => n.toFixed(1)).join(' ')}`, lite(col, .6), 1.3);
}
function cyl(x, y, z, q, h, col) {
  const [a, b] = pt(x, y, z), R = q * 1.22, V = q * .7, t = b - h;
  return `<path d="M${a - R} ${t}V${b}A${R} ${V} 0 0 0 ${a + R} ${b}V${t}Z" fill="${col}" stroke="${dark(col, .45)}" stroke-width="1.7"/><path d="M${a + R * .3} ${t}V${b + V * .93}A${R} ${V} 0 0 0 ${a + R - .8} ${b}V${t}Z" fill="${dark(col, .2)}"/>` + el(a, t, R, V, lite(col, .28), dark(col, .45));
}
const legs = (x, y, w, d, h, col, q = 6) => box(x, y, 0, q, q, h, col) + box(x + w - q, y, 0, q, q, h, col) + box(x, y + d - q, 0, q, q, h, col) + box(x + w - q, y + d - q, 0, q, q, h, col);
const table = (x, y, w, d, h, col) => shadow(x, y, w, d) + legs(x + 3, y + 3, w - 6, d - 6, h - 7, col) + box(x, y, h - 7, w, d, 7, col);
const drawers = (w, h, col, n, cols = 1) => times(n * cols, i => { const W = (w - 4 - cols * 3) / cols, H = (h - 4 - n * 3) / n, X = 4 + (i % cols) * (W + 3), Y = 4 + (i / cols | 0) * (H + 3); return r(X, Y, W, H, lite(col, .15), 2) + r(X + W / 2 - 7, Y + H / 2 - 2, 14, 4, '#f7d27a', 2); });
const cabinet = (x, y, w, d, h, col, n, cols, side) => shadow(x, y, w, d) + box(x, y, 0, w, d, h, col) + (side ? onL(x + w, y + d, h, drawers(d, h, dark(col, .1), n, cols)) : onR(x, y + d, h, drawers(w, h, col, n, cols)));
const rug = (x, y, w, d, a, b) => onF(x, y, 0, r(0, 0, w, d, a, 8) + r(8, 8, w - 16, d - 16, b, 6) + times(Math.floor(w / 9), i => flat(4 + i * 9, d, 4, 6, lite(a, .5)) + flat(4 + i * 9, -6, 4, 6, lite(a, .5))));
const bush = (x, y, q, col) => [[-.7, .2, .7], [.7, .2, .7], [0, -.35, .85], [0, .35, .75]].map(([a, b, s]) => c(x + a * q, y + b * q, q * s, col)).join('') + [[-.3, -.5], [.3, -.1], [-.6, .1]].map(([a, b]) => ln(`M${x + a * q} ${y + b * q}q${q * .15} ${-q * .22} ${q * .32} 0`, lite(col, .4), 2.4)).join('');
const windowArt = (w, h, curtain) => r(-6, -6, w + 12, h + 12, '#fffaf0', 3) + `<svg width="${w}" height="${h}">${flat(0, 0, w, h, '#8fd4f7')}${flat(0, h * .35, w, h, '#bfe9fb')}<g>${el(w * .3, h * .3, w * .2, h * .06, '#ffffff', 'none')}${bush(w * .2, h * .82, w * .22, '#6cc04e')}${bush(w * .75, h * .9, w * .27, '#56ad46')}</g><path d="M${w * .1} 0L${w * .45} 0L${w * .1} ${h}L-${w * .25} ${h}Z" fill="#fff" opacity=".28"/></svg>` + r(w / 2 - 2.5, 0, 5, h, '#fffaf0') + r(0, h * .45, w, 5, '#fffaf0') + r(-11, h + 4, w + 22, 8, '#fffaf0', 2)
  + (curtain ? [[-16, 1], [w + 16, -1]].map(([x, s]) => `<path d="M${x} -14H${x + s * 34}Q${x + s * 32} ${h * .55} ${x + s * 8} ${h + 18}H${x}Z" fill="${curtain}" stroke="${dark(curtain, .4)}" stroke-width="1.6"/>` + ln(`M${x + s * 10} -10Q${x + s * 11} ${h * .5} ${x + s * 4} ${h + 12}M${x + s * 21} -10Q${x + s * 20} ${h * .4} ${x + s * 9} ${h * .8}`, dark(curtain, .22), 1.6)).join('') + r(-24, -18, w + 48, 6, '#b9764a', 3) : '');
const pic = (w, h, art, col = '#c98247') => r(0, 0, w, h, col, 2) + r(5, 5, w - 10, h - 10, '#fffaf0', 1) + art;
const heart = (x, y, s, f) => `<path d="M${x} ${y + 9 * s}C${x - 17 * s} ${y - 2 * s} ${x - 8 * s} ${y - 15 * s} ${x} ${y - 6 * s}C${x + 8 * s} ${y - 15 * s} ${x + 17 * s} ${y - 2 * s} ${x} ${y + 9 * s}" fill="${f}" stroke="${dark(f, .3)}" stroke-width="1.4"/>`;

const wood = col => times(24, i => poly([pt(i * 34, 0), pt(i * 34 + 34, 0), pt(i * 34 + 34, 900), pt(i * 34, 900)], i % 2 ? col : lite(col, .1), dark(col, .16), 1.2) + times(8, j => { const y = (j * 130 + i * 57) % 900; const [a, b] = pt(i * 34, y), [e, f] = pt(i * 34 + 34, y); return ln(`M${a} ${b}L${e} ${f}`, dark(col, .16), 1.2); }));
const tiles = (a, b, q = 46) => times(400, i => { const x = (i % 20) * q, y = (i / 20 | 0) * q; return x + y > 900 ? '' : poly([pt(x, y), pt(x + q, y), pt(x + q, y + q), pt(x, y + q)], (i % 20 + (i / 20 | 0)) % 2 ? a : b, dark(a, .1), 1); });
const R = 330; // lado de cada cômodo no mapa da casa
let MAP = null; // no mapa: { L, R: parede externa alta?, fx, fy: borda da frente da casa? }
const clip = (id, ps, body) => `<clipPath id="${id}"><path d="M${ps.map(p => p.join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
const area = [[0, 0], [R, 0], [R, R], [0, R]].map(p => pt(...p));
const low = ([a, b, z, ...q]) => [a, b, MAP ? z - (z > 262 ? 40 : 18) : z, ...q]; // no mapa o beiral do telhado fica logo acima
const wL = (...a) => MAP && !MAP.L ? '' : onL(...low(a)), wR = (...a) => MAP && !MAP.R ? '' : onR(...low(a));
const DOOR = [252, 318]; // vão de porta perto da ponta livre da parede
const jamb = (side, a, b, c1) => side ? box(-10, a - 7, 0, 10, 7, 118, c1) + box(-10, b, 0, 10, 7, 118, c1) + box(-10, a - 7, 118, 10, b - a + 14, 9, c1) : box(b, -10, 0, 7, 10, 118, c1) + box(a - 7, -10, 0, 7, 10, 118, c1) + box(a - 7, -10, 118, b - a + 14, 10, 9, c1);
const lowL = (c1, door, from = 0, to = R) => door ? box(-10, from, 0, 10, door[0] - from, 54, c1) + jamb(true, ...door, '#fff6e6') + (to > door[1] + 7 ? box(-10, door[1] + 7, 0, 10, to - door[1] - 7, 54, c1) : '') : box(-10, from, 0, 10, to - from, 54, c1);
const lowR = (c1, door) => door ? box(-10, -10, 0, door[0] + 10, 10, 54, c1) + jamb(false, ...door, '#fff6e6') + (R > door[1] + 7 ? box(door[1] + 7, -10, 0, R - door[1] - 7, 10, 54, c1) : '') : box(-10, -10, 0, R + 10, 10, 54, c1);
function mapShell(wl, wr, floor, paper) {
  const L = [pt(0, 0, 250), pt(0, R, 250), pt(0, R), pt(0, 0)], Q = [pt(0, 0, 250), pt(R, 0, 250), pt(R, 0), pt(0, 0)];
  return clip('fl', area, floor) + (MAP.L ? clip('wl', L, poly(L, wl) + paper) + poly([pt(0, 0, 13), pt(0, R, 13), pt(0, R), pt(0, 0)], '#fff6e6') : lowL(wl, MAP.dl && DOOR)) + (MAP.R ? clip('wr', Q, poly(Q, wr) + paper) + poly([pt(0, 0, 13), pt(R, 0, 13), pt(R, 0), pt(0, 0)], '#f3e3d3') : lowR(wr, MAP.dr && DOOR));
}
const brick = (w, side) => (side ? onL : onR)(...side ? [R + 12, R + 12, 24] : [0, R + 12, 24], times(Math.ceil(w / 22) * 3, i => { const n = Math.ceil(w / 22), x = (i % n) * 22 + ((i / n | 0) % 2 ? 0 : 0); return r(x, 12 + (i / n | 0) * 15, Math.min(22, w - x), 15, (i * 7) % 3 ? '#d98a70' : '#c9755c'); }) + r(0, 0, w, 12, '#ffe3a6'));
const front = () => !MAP ? '' : (MAP.fy ? box(0, R, -34, R + (MAP.fx ? 12 : 0), 12, 58, '#ffe3a6') + brick(R) : '') + (MAP.fx ? box(R, 0, -34, 12, R + 12, 58, '#ffe3a6') + brick(R + 12, true) : '');
function shell(wl, wr, floor, wallpaper = '') {
  if (MAP) return mapShell(wl, wr, floor, wallpaper);
  return poly([pt(0, 0, 760), pt(0, 400, 760), pt(0, 400), pt(0, 0)], wl, 'none') + poly([pt(0, 0, 760), pt(400, 0, 760), pt(400, 0), pt(0, 0)], wr, 'none') + wallpaper + floor
    + poly([pt(0, 0, 13), pt(0, 400, 13), pt(0, 400), pt(0, 0)], '#fff6e6') + poly([pt(0, 0, 13), pt(400, 0, 13), pt(400, 0), pt(0, 0)], '#f3e3d3') + ln(`M${pt(0, 0, 760).join(' ')}L${pt(0, 0, 13).join(' ')}`, dark(wr, .22), 1.6);
}
const stripes = (f, o) => `<g opacity="${o}">` + times(9, i => poly([pt(i * 32, 0, 760), pt(i * 32 + 13, 0, 760), pt(i * 32 + 13, 0), pt(i * 32, 0)], f, 'none') + poly([pt(0, i * 32, 760), pt(0, i * 32 + 13, 760), pt(0, i * 32 + 13), pt(0, i * 32)], f, 'none')) + '</g>';
const wallTiles = (h, col) => MAP ? '' : onR(0, 0, h, times(66, i => (i % 11) * 26 < 286 && i / 11 * 26 < h ? r((i % 11) * 26, (i / 11 | 0) * 26, 26, 26, col, 0, dark(col, .12)) : '')) + onL(0, 286, h, times(66, i => r((i % 11) * 26, (i / 11 | 0) * 26, 26, 26, lite(col, .3), 0, dark(col, .1))));
const books = (w, seed) => { let x = 2, o = '', i = seed; while (x < w - 9) { const q = 6 + (i * 7) % 5, h = 24 + (i * 11) % 9; o += r(x, 34 - h, q, h, ['#e2574c', '#3f8fdc', '#f3b23a', '#54b06a', '#9a6bd0'][i % 5], 1); x += q; i++; } return o; };
const sofa = (x, y, w, d, col) => shadow(x, y, w, d) + box(x, y, 0, w, 24, 74, col, 6) + box(x, y, 0, 22, d, 50, col, 6) + times(2, i => box(x + 22 + i * (w - 44) / 2, y + 24, 8, (w - 44) / 2, d - 26, 26, lite(col, .12), 6)) + box(x + 20, y + d - 8, 0, w - 40, 8, 15, dark(col, .08), 3) + box(x + w - 22, y, 0, 22, d, 50, col, 6);

// cada cenário: fundo + objetos guardados [código, x, y, z, tamanho]
const make = () => [
  { // Quarto
    bg: shell('#f7b3ad', '#e9948f', wood('#d98a55'), stripes('#ffffff', .1)) + wL(0, 215, 235, windowArt(92, 120, '#fff1d6')) + wR(70, 0, 225, pic(64, 74, heart(32, 38, 1.4, '#f0527c'))) + rug(120, 175, 170, 150, '#5fb7b0', '#c9ece2')
      + cabinet(12, 5, 52, 50, 56, '#c97a45', 2, 1) + shadow(75, 5, 120, 185) + box(72, 0, 0, 126, 12, 92, '#b9683a', 3) + box(75, 12, 0, 120, 172, 26, '#c97a45') + box(77, 12, 26, 116, 170, 20, '#fff6ea', 6) + box(76, 72, 28, 118, 114, 23, '#6aa8ea', 7) + box(76, 72, 30, 118, 24, 25, '#fff2c9', 5) + box(84, 18, 45, 46, 34, 13, '#ffffff', 6) + box(140, 18, 45, 46, 34, 13, '#ffd3dc', 6)
      + cabinet(8, 120, 48, 130, 80, '#e0975b', 3, 2, true),
    ok: [['1f4a1', 38, 30, 56, 38], ['gato-dormindo', 135, 125, 52, 74], ['1f9f8', 250, 185, 0, 50], ['23f0', 32, 145, 80, 38], ['1fab4', 32, 185, 80, 48], ['1f4d8', 32, 225, 80, 36], ['1f9e6', 220, 250, 0, 36]] },
  { // Cozinha
    bg: shell('#fbe6bd', '#f1cf98', tiles('#f3b877', '#fbd7a2'), '') + wallTiles(150, '#eaf4f2') + wL(0, 190, 260, windowArt(95, 95)) + (MAP ? '' : box(90, 0, 185, 90, 30, 62, '#d98d4c') + onR(90, 30, 247, drawers(90, 62, '#d98d4c', 1, 2)) + box(190, 0, 165, 70, 34, 22, '#b8c1cc') + box(208, 0, 187, 34, 24, 200, '#cdd5de'))
      + shadow(0, 0, 60, 250) + box(0, 58, 0, 56, 200, 78, '#e39b55') + onL(56, 258, 78, drawers(200, 78, '#e39b55', 1, 5)) + box(0, 0, 0, 186, 56, 78, '#e39b55') + onR(56, 56, 78, drawers(130, 78, '#e39b55', 1, 3)) + box(-1, 58, 78, 62, 202, 7, '#fff8ec') + box(-1, -1, 78, 188, 62, 7, '#fff8ec')
      + onF(14, 110, 85, r(0, 0, 34, 66, '#b8c4cf', 6) + r(5, 5, 24, 56, '#94a3b2', 5)) + ln(`M${pt(9, 142, 85).join(' ')}v-34q0 -12 12 -8t10 14`, '#5d6a78', 7) + ln(`M${pt(9, 142, 85).join(' ')}v-34q0 -12 12 -8t10 14`, '#dfe7ee', 4)
      + box(188, 0, 0, 72, 58, 84, '#f4f4f6') + onR(188, 58, 84, r(5, 5, 62, 13, '#dfe3ea', 3) + times(4, i => c(14 + i * 15, 11, 4, '#e2574c')) + r(7, 24, 58, 48, '#59606e', 5) + r(13, 34, 46, 30, '#2f3542', 4) + flat(18, 37, 14, 24, '#ffffff22', 3) + r(9, 26, 54, 5, '#eef1f5', 2)) + onF(188, 0, 84, times(4, i => c(20 + (i % 2) * 33, 17 + (i / 2 | 0) * 25, 10, '#4a4f5c')))
      + shadow(150, 150, 110, 110) + cyl(205, 205, 0, 34, 8, '#c4733c') + cyl(205, 205, 8, 9, 48, '#c4733c') + cyl(205, 205, 56, 70, 8, '#dd8f4e'),
    ok: [['1fad6', 208, 20, 84, 42], ['1f372', 240, 42, 84, 42], ['1f35e', 100, 30, 85, 44], ['1f9c2', 145, 35, 85, 34], ['1f36f', 28, 215, 85, 40], ['2615', 190, 225, 64, 38], ['1f345', 225, 190, 64, 34]] },
  { // Banheiro
    bg: shell('#bfe8ee', '#9ad6e0', tiles('#ffffff', '#a8dcea', 40), '') + wallTiles(156, '#dff5f7') + wL(0, 160, 290, r(0, 0, 74, 104, '#f5c65b', 34) + r(7, 7, 60, 90, '#d9f3fb', 28) + ln('M20 60L48 22M26 76L56 36', '#ffffff', 5)) + wR(110, 0, 270, windowArt(80, 78))
      + cabinet(0, 70, 56, 110, 70, '#58a9c4', 1, 2, true) + box(-1, 66, 70, 64, 118, 8, '#ffffff') + onF(12, 98, 78, r(0, 0, 40, 54, '#dbeaf0', 18) + r(5, 5, 30, 44, '#bcd3de', 14)) + ln(`M${pt(6, 125, 78).join(' ')}v-22q2 -9 14 -2`, '#5d6a78', 7) + ln(`M${pt(6, 125, 78).join(' ')}v-22q2 -9 14 -2`, '#f5cf6b', 4)
      + shadow(80, 5, 175, 85) + box(80, 4, 0, 176, 84, 56, '#ffffff', 7) + onF(90, 14, 56, r(0, 0, 156, 62, '#cfe3ec', 24) + r(5, 5, 146, 54, '#7fd3ee', 20) + times(9, i => c(20 + i * 14, 18 + (i * 17) % 28, 7 + i % 3 * 2, '#ffffff'))) + ln(`M${pt(88, 46, 56).join(' ')}v-34q0 -10 14 -3`, '#5d6a78', 7) + ln(`M${pt(88, 46, 56).join(' ')}v-34q0 -10 14 -3`, '#f5cf6b', 4)
      + rug(120, 130, 120, 80, '#f58fa6', '#ffd3dc'),
    ok: [['1faa5', 40, 82, 78, 36], ['1f9f4', 40, 170, 78, 40], ['1f986', 175, 45, 58, 46], ['1f9fc', 236, 82, 58, 34], ['1faa3', 60, 230, 0, 44], ['1f9fb', 270, 130, 0, 36]] },
  { // Sala
    bg: shell('#ffd48a', '#f5b568', wood('#b9683f'), stripes('#ffffff', .1)) + wL(0, 235, 250, windowArt(100, 130, '#e2574c')) + wR(80, 0, 235, pic(92, 62, `<svg x="5" y="5" width="82" height="52">${flat(0, 0, 82, 52, '#9fdcf5')}${c(62, 14, 8, '#ffd44d')}${el(20, 54, 38, 22, '#6cc04e')}${el(66, 56, 34, 18, '#4fa044')}</svg>`)) + rug(95, 130, 190, 170, '#e2574c', '#ffe2b0')
      + cabinet(6, 100, 50, 150, 58, '#d5803f', 2, 2, true) + sofa(62, 6, 190, 92, '#4f8fe0') + box(90, 34, 34, 38, 12, 34, '#ffcf4a', 5) + box(190, 34, 34, 38, 12, 34, '#ff8aa0', 5) + table(120, 165, 120, 80, 42, '#d98d4c'),
    ok: [['1f4fa', 32, 205, 58, 64], ['1f570', 32, 125, 58, 42], ['1f490', 180, 200, 42, 48], ['1f4f7', 215, 225, 42, 36], ['gato-sentado', 150, 62, 36, 62], ['1f3b8', 285, 90, 0, 60], ['1f3fa', 30, 290, 0, 52]] },
  { // Escritório
    bg: shell('#b9c7f5', '#97a8e6', wood('#c98452'), stripes('#ffffff', .08)) + wL(0, 205, 260, windowArt(90, 115, '#ffe19a')) + rug(110, 120, 170, 150, '#6a5cc4', '#d8d2fa')
      + shadow(90, 0, 150, 36) + box(90, 0, 0, 150, 34, 215, '#c4733c') + onR(90, 34, 215, times(5, i => r(6, 6 + i * 41, 138, 36, '#7a4129', 1) + `<g transform="translate(6,${8 + i * 41})">${books(i % 2 ? 138 : 92, i * 3 + 1)}</g>`))
      + shadow(8, 60, 80, 180) + legs(10, 62, 72, 176, 68, '#a65c31') + box(10, 62, 8, 70, 50, 58, '#c4733c') + onL(80, 112, 66, drawers(50, 58, '#c4733c', 3)) + box(6, 58, 66, 80, 184, 8, '#dd8f4e')
      + shadow(125, 145, 60, 60) + cyl(155, 180, 0, 26, 6, '#4a4f6a') + cyl(155, 180, 6, 5, 34, '#8a90ad') + box(125, 150, 40, 60, 60, 14, '#f0527c', 6) + box(176, 150, 50, 13, 60, 62, '#f0527c', 6),
    ok: [['1f4bb', 45, 165, 74, 56], ['1f52c', 42, 90, 74, 46], ['1f3c6', 45, 225, 74, 40], ['1f310', 215, 28, 132, 28], ['1f392', 250, 80, 0, 52], ['1f4bc', 60, 280, 0, 46]] },
  { // Varanda
    bg: (MAP ? shell('#f2d3a2', '#e2bb84', wood('#cf8a52')) : flat(0, 0, 400, 800, '#8fd6f8') + flat(0, 200, 400, 200, '#c4ecfb') + c(320, 190, 30, '#ffe066') + [[70, 215, 40], [110, 225, 30], [260, 260, 34]].map(([x, y, q]) => el(x, y, q, q * .36, '#ffffff', '#ffffff')).join('') + [[20, 440, 60, '#7ecb58'], [110, 400, 58, '#69b94c'], [205, 370, 52, '#7ecb58'], [300, 395, 60, '#5cab46'], [385, 440, 62, '#7ecb58']].map(a => bush(...a)).join('') + wood('#cf8a52')
      + times(12, i => box(0, 330 - i * 30 - 6, 0, 6, 6, 72, '#ffffff')) .split('</g>').join('</g>') + box(-1, 0, 72, 9, 340, 8, '#ffffff') + times(11, i => box(i * 30, 0, 0, 6, 6, 72, '#ffffff')) + box(0, -1, 72, 340, 9, 8, '#ffffff'))
      + shadow(80, 20, 150, 60) + legs(82, 22, 146, 50, 34, '#b9683a') + box(78, 18, 34, 154, 58, 8, '#d98d4c') + box(80, 18, 42, 150, 8, 48, '#d98d4c') + box(84, 27, 42, 70, 46, 12, '#ff8aa0', 5) + box(156, 27, 42, 70, 46, 12, '#ffcf4a', 5)
      + shadow(12, 100, 45, 140) + times(2, i => box(12, 100, 0 + i * 40, 46, 140, 6, '#b9683a') + (i ? '' : legs(14, 102, 42, 136, 44, '#b9683a', 5))) + rug(115, 140, 160, 140, '#4fa58c', '#c9ecd0'),
    ok: [['1fab4', 34, 120, 46, 54], ['1f335', 34, 165, 46, 54], ['1f33b', 34, 212, 46, 54], ['gato-brincando', 195, 210, 0, 72], ['1faa3', 60, 275, 0, 46], ['1f98b', 240, 0, 88, 36]] },
  { // Closet
    bg: shell('#f3c1e2', '#dfa0cd', wood('#e0a878'), stripes('#ffffff', .13)) + rug(120, 130, 160, 150, '#a569c9', '#f3dcf8')
      + shadow(0, 0, 255, 52) + box(0, 0, 0, 255, 48, 240, '#fff2e2') + onR(0, 48, 240, r(6, 8, 76, 224, '#c79a7c', 1) + r(88, 8, 78, 224, '#c79a7c', 1) + r(172, 8, 77, 224, '#c79a7c', 1) + [6, 88, 172].map(x => ln(`M${x} 26H${x + 76}`, '#f5cf6b', 4)).join('')
        + times(5, i => `<path d="M${14 + i * 13} 32l9 -4l9 4l3 ${70 + i % 2 * 26}h-24z" fill="${['#e2574c', '#4f8fe0', '#ffcf4a', '#54b06a', '#ff8aa0'][i]}" stroke="#6b3048" stroke-width="1.4"/>`) + times(5, i => `<path d="M${180 + i * 12} 32l9 -4l9 4l5 ${100 - i % 2 * 22}h-28z" fill="${['#9a6bd0', '#ff8aa0', '#3fb0b8', '#f58f4a', '#4f8fe0'][i]}" stroke="#6b3048" stroke-width="1.4"/>`)
        + times(3, i => r(88, 78 + i * 50, 78, 6, '#fff2e2')) + r(6, 156, 76, 6, '#fff2e2') + r(172, 156, 77, 6, '#fff2e2') + times(4, i => r([8, 8, 174, 174][i], [165, 200][i % 2], 72, 31, '#fbd9ea', 2) + c([44, 44, 210, 210][i], [180, 215][i % 2], 3.5, '#f5cf6b')))
      + cabinet(4, 110, 48, 120, 68, '#fff2e2', 2, 2, true) + wL(0, 210, 220, r(0, 0, 76, 110, '#f5c65b', 38) + r(7, 7, 62, 96, '#e3f3fb', 32) + ln('M22 64L50 26M28 80L58 40', '#ffffff', 5)) + cyl(170, 190, 0, 38, 30, '#f0729c'),
    ok: [['1f452', 28, 130, 68, 44], ['1f48d', 30, 175, 68, 32], ['1f45c', 28, 215, 68, 44], ['1f460', 170, 190, 30, 42], ['1f45f', 80, 250, 0, 44], ['1f462', 260, 90, 0, 46]] },
  { // Natal
    bg: shell('#7fbf9a', '#61a681', wood('#a85a3a'), stripes('#ffffff', .1)) + wL(0, 230, 250, windowArt(94, 120, '#d63f45')) + rug(95, 125, 190, 160, '#d63f45', '#fff1dc')
      + shadow(80, 0, 130, 46) + box(80, 0, 0, 130, 40, 120, '#c9624a') + onR(80, 40, 120, times(40, i => r((i % 5) * 26 + ((i / 5 | 0) % 2 ? -13 : 0) + 13, (i / 5 | 0) * 15, i % 5 === 4 ? 13 : 26, 15, i % 3 ? '#d4725a' : '#c25843', 1)) + `<path d="M28 120V66Q28 40 65 40T102 66V120Z" fill="#3a2230" stroke="#6b2d2d" stroke-width="3"/><path d="M65 60Q92 92 80 118H50Q38 92 65 60" fill="#ff8a2b"/><path d="M65 84Q80 102 73 118H57Q50 102 65 84" fill="#ffe066"/>`) + box(72, -1, 120, 146, 50, 10, '#e7a468') + box(100, 0, 130, 90, 28, MAP ? 122 : 230, '#c9624a')
      + shadow(10, 100, 80, 80) + (() => { const [x, y] = pt(52, 130); return cyl(52, 130, 0, 9, 26, '#8a4b2a') + [[74, 0], [60, -48], [44, -92], [28, -132]].map(([w, dy]) => `<path d="M${x} ${y - 88 + dy}Q${x + w * .5} ${y - 45 + dy} ${x + w} ${y - 20 + dy}Q${x + w * .8} ${y - 6 + dy} ${x + w * .55} ${y - 15 + dy}Q${x + w * .3} ${y + 2 + dy} ${x} ${y - 10 + dy}Q${x - w * .3} ${y + 2 + dy} ${x - w * .55} ${y - 15 + dy}Q${x - w * .8} ${y - 6 + dy} ${x - w} ${y - 20 + dy}Q${x - w * .5} ${y - 45 + dy} ${x} ${y - 88 + dy}" fill="#3f9e57" stroke="#1f5a3c" stroke-width="2"/>` + times(4, i => c(x - w * .55 + i * w * .37, y - 24 + dy - (i % 2) * 14, 5, ['#e2574c', '#ffd44d', '#4f8fe0', '#ff8aa0'][(i + w) % 4]))).join('') + `<path d="M${x} ${y - 246}l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#ffd44d" stroke="#a8641e" stroke-width="2"/>`; })(),
    ok: [['1f381', 75, 175, 0, 48], ['1f381_220', 35, 200, 0, 44], ['1f381_100', 110, 200, 0, 40], ['1f514', 105, 25, 130, 36], ['26c4', 185, 25, 130, 40], ['gato-dormindo', 200, 205, 0, 76], ['1f9f8', 260, 90, 0, 50]] },
  { // Piquenique
    bg: (MAP ? clip('fl', area, poly(area, '#93d35c', 'none')) : flat(0, 0, 400, 800, '#8fd6f8') + flat(0, 210, 400, 200, '#c9eefb') + [[80, 190, 42], [300, 215, 46]].map(([x, y, q]) => el(x, y, q, q * .34, '#ffffff', '#ffffff')).join('') + [[10, 350, 60, '#6fbf50'], [100, 338, 50, '#5cab46'], [190, 345, 48, '#6fbf50'], [270, 335, 50, '#5cab46'], [370, 345, 60, '#6fbf50']].map(a => bush(...a)).join('')
      + `<path d="M0 372Q200 340 400 372V800H0Z" fill="#93d35c" stroke="#5a9a3c" stroke-width="2"/>` + times(60, i => ln(`M${(i * 97) % 400} ${400 + (i * 61) % 390}q3 -9 5 -1q3 -8 6 0`, i % 2 ? '#6fb344' : '#b4e67e', 2)) + times(16, i => c((i * 83) % 390 + 5, 410 + (i * 137) % 370, 3, ['#ffffff', '#ffd44d', '#ff8aa0'][i % 3]))
      + `<path d="M318 430Q326 340 312 260H352Q342 350 356 430Q336 440 318 430" fill="#a8653a" stroke="#5f3423" stroke-width="2"/>` + bush(330, 232, 66, '#5cb548'))
      + onF(45, 55, 0, r(0, 0, 230, 230, '#ffffff', 4) + times(5, i => flat(i * 46 + 12, 0, 23, 230, '#ff4f5e88') + flat(0, i * 46 + 12, 230, 23, '#ff4f5e88')))
      + (MAP ? '' : shadow(-60, 60, 80, 90) + table(-65, 70, 78, 110, 58, '#d98d4c')),
    ok: [['1f9fa', 160, 90, 0, 66], ['1f349', 110, 150, 0, 48], ['1f34e', 170, 190, 0, 38], ['1f96a', 215, 150, 0, 46], ['1f9c1', 130, 220, 0, 40], ['1f9c3', 235, 215, 0, 40], ['1f36a', -26, 125, 58, 36]] },
  { // Praia
    bg: (MAP ? clip('fl', area, poly(area, '#ffdf9b', 'none') + times(50, i => c(...pt((i * 71) % 330, (i * 53) % 330), 1.3, '#e9b863'))) : flat(0, 0, 400, 800, '#7fd0f7') + flat(0, 190, 400, 120, '#c4ecfb') + c(330, 180, 30, '#ffe066') + [[80, 185, 44], [230, 215, 34]].map(([x, y, q]) => el(x, y, q, q * .34, '#ffffff', '#ffffff')).join('') + flat(0, 285, 400, 200, '#25b6cf') + flat(0, 285, 400, 34, '#1b9fc0') + times(16, i => ln(`M${(i * 89) % 400} ${300 + (i * 23) % 100}q9 -6 18 0t18 0`, '#8fe6ee', 2.6))
      + `<path d="M0 446Q60 410 130 420T270 398T400 380V800H0Z" fill="#ffffff"/><path d="M0 456Q60 420 130 430T270 408T400 390V800H0Z" fill="#f0c877"/><path d="M0 478Q70 440 140 450T280 428T400 410V800H0Z" fill="#ffdf9b"/>` + times(80, i => c((i * 71) % 400, 470 + (i * 53) % 330, 1.2, '#e9b863').replace(/stroke="[^"]+"/, ''))
      ) + shadow(100, 40, 80, 80) + legs(104, 40, 74, 70, 98, '#fffaf0', 8) + times(3, i => box(178, 46, 18 + i * 25, 6, 58, 6, '#fffaf0')) + box(98, 34, 98, 88, 84, 8, '#fffaf0') + box(98, 34, 106, 88, 8, 56, '#e2453f') + box(102, 44, 106, 78, 40, 10, '#e2453f', 4)
      + (() => { const [x, y] = pt(20, 180); return ln(`M${x} ${y}L${x + 8} ${y - 150}`, '#6b4a3a', 8) + ln(`M${x} ${y}L${x + 8} ${y - 150}`, '#fffaf0', 5) + `<path d="M${x - 72} ${y - 122}Q${x - 50} ${y - 192} ${x + 10} ${y - 196}Q${x + 72} ${y - 186} ${x + 86} ${y - 116}Q${x + 60} ${y - 134} ${x + 36} ${y - 118}Q${x + 6} ${y - 134} ${x - 22} ${y - 118}Q${x - 48} ${y - 136} ${x - 72} ${y - 122}" fill="#ff5a5f" stroke="#8a2540" stroke-width="2"/><path d="M${x - 22} ${y - 118}Q${x - 18} ${y - 176} ${x + 10} ${y - 196}Q${x + 38} ${y - 176} ${x + 36} ${y - 118}Q${x + 6} ${y - 134} ${x - 22} ${y - 118}" fill="#fff6e6" stroke="#8a2540" stroke-width="2"/>`; })()
      + onF(90, 180, 0, r(0, 0, 80, 150, '#3fb0b8', 3) + times(4, i => flat(0, 14 + i * 36, 80, 14, '#ffffff'))),
    ok: [['1f6df', 220, 110, 0, 52], ['1f3d0', 60, 260, 0, 44], ['1f576', 130, 230, 0, 38], ['1f41a', 200, 220, 0, 36], ['1f980', 230, 165, 0, 42], ['1f965', 145, 70, 116, 34], ['1fa74', 105, 300, 0, 38]] },
];
const rooms = MODE => { MAP = MODE; const out = make(); const f = front(); MAP = null; return out.map(q => ({ ...q, front: f })); };
module.exports = Object.assign(rooms(null), { pt, map: rooms, R, art: { poly, box, cyl, onF, onL, onR, r, c, el, ln, flat, times, bush, shadow, clip, lite, dark, legs, lowL } });
