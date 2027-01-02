// Terreno da cidade (capítulo 3): três lojas, o parque e o acampamento, com ruas em volta. Mesmo formato de house-map.js
const rooms = require('./rooms.js'), house = require('./house-map.js'), { pt, R } = rooms, { poly, box, cyl, onF, onL, onR, r, c, el, ln, times, bush, shadow, lite, dark } = rooms.art, { roof, quad, trees: [conifer, roundTree] } = house;
const FRAME = { x: -1000, y: -1250, w: 2520, h: 4400 }, MID = [-560, 2760], FIRST = 15; // FIRST: número do primeiro lugar deste mapa em art.js
// Planta: cat café e confeitaria lado a lado; a floricultura na praça; o parque e o acampamento no verde, depois da praça
const PLACES = [[-250, 250, { L: 1, R: 1, fx: 1, fy: 1 }], [250, -250, { L: 1, R: 1, fx: 1, fy: 1 }], [700, 700, { L: 1, R: 1, fx: 1, fy: 1 }], [920, 1440, {}], [1440, 920, {}]];
const TINTS = [['#5aa9a0', '#43908a'], ['#f28ba6', '#dd6f8e'], ['#9a86d8', '#8270c4']], WALLS = ['#ffe9c4', '#fff0f0', '#f6f0ff'];

function shop([x, y], k) { // casca da loja: paredes de fora e duas águas de telhado
  const w = WALLS[k], o = [x, y], n = 13;
  return shadow(x, y, R, R) + poly([pt(x - 170, y + R, 390), pt(x, y + R, 250), pt(x, y + R, -34), pt(x - 170, y + R, -34)], w) + poly([pt(x + R, y - 170, 390), pt(x + R, y, 250), pt(x + R, y, -34), pt(x + R, y - 170, -34)], dark(w, .12))
    + roof(false, o, 0, R, 250, 1, n, TINTS[k]) + roof(true, o, 0, R, 250, 1, n, TINTS[k]);
}
function home(x, y, k) { // casinha fechada, só enfeite
  const w = 150, d = 130, h = 96, wall = ['#ffe3a6', '#cfe8f5', '#ffd6cf', '#e2f0cf'][k % 4], top = ['#d9633f', '#4f86c4', '#c25674', '#5b9e6a'][k % 4], m = y + d / 2, g = 10, H = h + 62;
  const pane = (a, b) => r(a, b, 26, 28, '#fffaf0', 2) + r(a + 4, b + 4, 18, 20, '#8fd4f7', 1) + ln(`M${a + 13} ${b + 4}v20`, '#fffaf0', 3);
  return shadow(x, y, w, d) + box(x, y, 0, w, d, h, wall) + onR(x, y + d, h, pane(18, 26) + pane(106, 26) + r(60, 34, 32, 62, dark(top, .2), 3) + c(86, 66, 2.6, '#ffd97a')) + poly([pt(x + w, y, h), pt(x + w, y + d, h), pt(x + w, m, H)], dark(wall, .12)) + onL(x + w, y + d, h, pane(52, 30))
    + poly([pt(x - g, y - g, h - 8), pt(x + w + g, y - g, h - 8), pt(x + w + g, m, H + 4), pt(x - g, m, H + 4)], dark(top, .15)) + poly([pt(x - g, y + d + g, h - 8), pt(x + w + g, y + d + g, h - 8), pt(x + w + g, m, H + 4), pt(x - g, m, H + 4)], top)
    + times(4, i => ln(`M${pt(x - g, y + d + g - (i + .6) * 15, h - 8 + (i + .6) * 14).join(' ')}L${pt(x + w + g, y + d + g - (i + .6) * 15, h - 8 + (i + .6) * 14).join(' ')}`, dark(top, .22), 2)) + box(x + 104, y + 24, h + 24, 20, 18, 46, '#c9755c');
}
function wheel(x, y) { // roda-gigante do parque
  const [a, b] = pt(x, y), q = 190, cy = b - 235, cab = ['#ff6f8f', '#ffcf4a', '#5fb7e8', '#8f7bd6', '#6cc06a'], P = i => { const t = i / 10 * Math.PI * 2; return [a + Math.cos(t) * q * .8, cy + Math.sin(t) * q + Math.cos(t) * q * .3]; };
  const rim = k => `M${times(41, i => { const t = i / 40 * Math.PI * 2; return `${i ? 'L' : ''}${(a + Math.cos(t) * q * .8 * k).toFixed(1)} ${(cy + Math.sin(t) * q * k + Math.cos(t) * q * .3 * k).toFixed(1)}`; })}`;
  return el(a, b + 6, 150, 50, '#5fa83e', 'none') + box(x - 90, y - 40, 0, 180, 80, 14, '#d8cdb8') + ln(`M${a - 84} ${b + 6}L${a} ${cy}L${a + 74} ${b + 28}`, '#8a5a86', 20) + ln(`M${a - 84} ${b + 6}L${a} ${cy}L${a + 74} ${b + 28}`, '#f6f0ff', 14)
    + times(10, i => ln(`M${a} ${cy}L${P(i).join(' ')}`, '#c9b8ee', 5)) + ln(rim(1), '#7a4f9a', 15) + ln(rim(1), '#ffb3cf', 10) + ln(rim(.82), '#ffffff', 5) + c(a, cy, 18, '#ffcf4a')
    + times(10, i => { const [u, v] = P(i), f = cab[i % 5]; return `<path d="M${u - 25} ${v + 14}H${u + 25}L${u + 19} ${v + 46}Q${u} ${v + 54} ${u - 19} ${v + 46}Z" fill="${f}" stroke="${dark(f, .45)}" stroke-width="2.4"/><path d="M${u - 28} ${v + 6}Q${u} ${v - 26} ${u + 28} ${v + 6}Z" fill="${lite(f, .35)}" stroke="${dark(f, .45)}" stroke-width="2.4"/>` + ln(`M${u - 21} ${v + 5}v10M${u + 21} ${v + 5}v10`, dark(f, .3), 3); });
}
function base() {
  const x0 = -2600, L = 7600, G = '#86d052', road = '#6d6f80', pave = '#e9d9bd';
  let s = `<rect x="${FRAME.x}" y="${FRAME.y}" width="${FRAME.w}" height="${FRAME.h}" fill="${G}"/>` + times(1000, i => { const x = FRAME.x + (i * 397) % FRAME.w, y = FRAME.y + (i * 211) % FRAME.h; return ln(`M${x} ${y}q3 -9 5 -1q3 -8 6 0`, i % 2 ? '#68ae40' : '#b0e87c', 2); });
  // ruas nos dois sentidos, com calçada, e um caminho de pedestres
  const ways = [[165, 78]];
  s += quad(x0, 606, L, 68, pave, '#c9b592') + quad(606, x0, 68, L, pave, '#c9b592');
  for (const [m, h] of ways) s += quad(x0, m - h, L, 2 * h, pave, '#b39f7f') + quad(m - h, x0, 2 * h, L, pave, '#b39f7f');
  for (const [m, h] of ways) s += quad(x0, m - h + 24, L, 2 * h - 48, road, 'none') + quad(m - h + 24, x0, 2 * h - 48, L, road, 'none');
  for (const [m] of ways) s += times(L / 110 | 0, i => { const t = x0 + 40 + i * 110; return ways.some(([k, h]) => t + 60 > k - h && t < k + h) ? '' : quad(t, m - 4, 56, 8, '#fff4d8', 'none') + quad(m - 4, t, 8, 56, '#fff4d8', 'none'); });
  for (const [m, h] of ways) for (const [k, q] of ways) s += times(6, i => quad(m - h + 30 + i * (2 * h - 60) / 6, k + q + 4, (2 * h - 60) / 9, 34, '#fffaf0', 'none') + quad(k + q + 4, m - h + 30 + i * (2 * h - 60) / 6, 34, (2 * h - 60) / 9, '#fffaf0', 'none')); // faixas de pedestre
  // calçadas das lojas e a clareira do acampamento
  for (const [x, y] of PLACES.slice(0, 3)) s += quad(x - 22, y - 22, R + 58, R + 58, pave, '#b39f7f');
  const [ex, ey] = pt(PLACES[4][0] + R / 2, PLACES[4][1] + R / 2); s += el(ex, ey, 470, 285, '#5f9f4d', 'none') + el(ex, ey, 390, 235, '#4a8349', 'none');
  const [px, py] = pt(PLACES[3][0] + R / 2, PLACES[3][1] + R / 2); s += el(px, py, 400, 240, '#f3dca6', 'none');
  // tudo o que fica em pé, de trás para a frente
  const stand = PLACES.slice(0, 3).map((p, k) => [p[0] + p[1], shop(p, k)]), put = (x, y, f) => stand.push([x + y, f]);
  const homes = [[-560, 330, 0], [-560, 790, 1], [330, -600, 2], [800, -560, 3], [-160, 800, 2], [800, -130, 1], [-120, -200, 3], [-560, -160, 1], [330, 760, 3], [330, 1060, 0], [760, 330, 0], [1060, 330, 2], [1560, 330, 1], [330, 1560, 2], [-560, -560, 0], [-900, -200, 2], [-200, -900, 1], [-900, -620, 3], [-620, -960, 2], [760, -900, 0], [-900, 800, 3]]; homes.forEach(([x, y, k]) => put(x, y, home(x, y, k)));
  put(760, 1200, wheel(760, 1260));
  const wood = [[1380, 900], [1385, 1150], [1290, 1010], [1850, 880], [1700, 860], [1570, 870], [1960, 1010], [2010, 880], [1840, 740], [1690, 720], [1480, 760], [1970, 740], [2130, 960], [1330, 1330], [1230, 1200]];
  wood.forEach(([x, y], i) => put(x, y, conifer(...pt(x, y), 1.3 + i % 3 * .12)));
  times(170, i => { const h = k => { const t = Math.sin((i + 1) * k) * 43758.5; return t - Math.floor(t); }, a = FRAME.x + h(12.99) * FRAME.w, b = FRAME.y + 60 + h(78.23) * (FRAME.h - 60), u = (a - 260) / .866, v = (b - 440) * 2, x = (u + v) / 2, y = (v - u) / 2, on = t => ways.some(([m, h]) => Math.abs(t - m) < h + 34) || Math.abs(t - 640) < 66; if (!on(x) && !on(y) && !homes.some(([u, v]) => Math.abs(x - y - u + v) < 230 && x + y - u - v > -60 && x + y - u - v < 700) && (x + y > 3500 || x + y < -800 || Math.abs(x - y) > 1150)) put(x, y, (i % 3 ? roundTree : conifer)(a, b, 1.1 + i % 4 * .1)); });
  // praça da floricultura: canteiros, bancos e postes
  for (const [x, y] of [[700, 1100], [1100, 700]]) { const w = x < y; put(x, y, box(x, y, 0, w ? 250 : 40, w ? 40 : 250, 18, '#b06a3c') + times(9, i => { const [a, b] = pt(x + (w ? 16 + i * 27 : 20), y + (w ? 20 : 16 + i * 27), 22); return bush(a, b, 11, '#4fae45') + c(a, b - 11, 6, ['#ff6f8f', '#ffd44d', '#ffffff', '#b98cf0'][i % 4]) + c(a, b - 11, 2, '#f59a1e'); })); }
  for (const [x, y] of [[270, 270], [270, 590], [590, 270], [690, 1240], [1240, 690], [60, 270], [270, 60]]) put(x, y, (() => { const [a, b] = pt(x, y); return el(a, b, 14, 6, '#00000022', 'none') + ln(`M${a} ${b}v-112`, '#4b3a58', 9) + ln(`M${a} ${b}v-112`, '#6f5a86', 5) + c(a, b - 122, 15, '#fff3b8') + el(a, b - 136, 13, 5, '#6f5a86'); })());
  return s + stand.sort((p, q) => p[0] - q[0]).map(p => p[1]).join('');
}
const ORDER = [0, 1, 2, 3, 4], TREES = [[1, 880, 1880, 1.1]].map(([t, x, y, s]) => [t, ...pt(x, y).map(Math.round), s]);
module.exports = { FRAME, MID, FIRST, PLACES, ORDER, TREES, base, home, trees: house.trees };
