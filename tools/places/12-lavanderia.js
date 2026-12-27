// Lavanderia: máquinas de porta redonda, tanque, varais cheios, tábua de passar e bancadas de dobrar roupa
module.exports = K => {
  const { scene, shell, tiles, wallTiles, mat, item, spot, grid, cloths, box, cyl, legs, onR, onL, onF, r, flat, c, el, ln, poly, pt, times, mix, lite, only, wallAt, dz, shade, win, shelf, hooks, hang, pic, cab, cart, bookcase, chest, crate, pouf, stool, steps, tub } = K;
  const dark = (f, a) => mix(f, '#4a2550', a);
  const AZ = '#8ecdf0', LI = '#b7a3ec', AM = '#ffd666', BR = '#fbfaff', RO = '#ff9fb8', VE = '#8fd6b4';

  // ---- roupa desenhada: pendurada pelo topo, em (0, 0), com largura de uns 26
  const traco = (d, f) => `<path d="${d}" fill="${f}" stroke="${dark(f, .45)}" stroke-width="1.500" stroke-linejoin="round"/>`;
  const pren = x => r(x - 1.5, -5, 3.5, 10, '#e8b26c', 1); // pregador
  const roupa = {
    blusa: f => traco('M-8 0L-17 7L-13 17L-9 14V40Q0 43 9 40V14L13 17L17 7L8 0Q0 6 -8 0Z', f) + ln('M-6 16V36', lite(f, .5), 2.4) + pren(-7) + pren(7),
    calca: f => traco('M-10 0H10L12 46H2L0 14L-2 46H-12Z', f) + ln('M-10 5H10', dark(f, .25), 1.4) + ln('M-7 10L-8 40', lite(f, .5), 2) + pren(-8) + pren(8),
    toalha: f => traco('M-12 0H12V38Q6 41 0 38T-12 38Z', f) + flat(-11, 27, 22, 3, '#ffffff') + flat(-11, 32, 22, 1.6, '#ffffff') + pren(-10) + pren(10),
    meia: f => traco('M-4 0H5V18Q5 22 10 23Q14 25 11 29Q5 32 -1 28Q-4 25 -4 18Z', f) + flat(-3.4, 1, 7.8, 5, '#ffffff') + pren(0),
  };
  // ---- móveis próprios
  const maquina = (x, y, w, d, h, col, { agua = '#7fd3ee', roupas = [RO, AM, AZ], botao = AM, eL = [], eR = [], ny = 1 } = {}) => { // lavadora ou secadora, com a porta virada para a esquerda da tela
    const q = Math.min(w, h - 22) * .37, X = w / 2, Y = 20 + (h - 22) / 2;
    return item(x, y, 0, w, d, h, box(x, y, 0, w, d, h, col, 3) + onR(x, y + d, h, r(5, 4, w - 10, 13, lite(col, .55), 3) + c(14, 10.5, 4.4, botao) + r(w - 34, 7, 24, 7, '#4a5a86', 2) + flat(w - 31, 9, 10, 3, '#8ff0d8') + c(24, 10.5, 2.4, '#ffffff')
      + c(X, Y, q + 5, '#e6ebf5') + c(X, Y, q, '#53669a') + `<clipPath id="pm${x}-${y}"><circle cx="${X}" cy="${Y}" r="${q - 1.5}"/></clipPath><g clip-path="url(#pm${x}-${y})">${flat(0, Y - q * .15, w, q * 2, agua)}${roupas.map((f, i) => el(X + (i - 1) * q * .62, Y + q * (.42 - i % 2 * .3), q * .52, q * .36, f)).join('')}${times(4, i => `<circle cx="${X - q * .7 + i * q * .46}" cy="${Y - q * (.12 + i % 2 * .16)}" r="${2 + i % 2}" fill="#ffffff"/>`)}</g>`
      + ln(`M${X - q * .62} ${Y - q * .25}Q${X - q * .5} ${Y - q * .65} ${X - q * .1} ${Y - q * .72}`, '#ffffff', 3) + r(X + q + 1, Y - 6, 6, 12, '#aab4cc', 2) + ln(`M6 ${h - 7}H${w - 6}`, dark(col, .18), 1.6)), [...grid(x, y, h, w, d, 1, ny, 46), ...cloths([x, y, w, d], h - 1, eL, eR)]);
  };
  const tanque = (x, y, w, d, h) => item(x, y, 0, w, d, h, box(x + 5, y + 4, 0, w - 10, d - 10, h - 24, '#c9d4ea') + box(x, y, h - 26, w, d, 26, '#eef3fc', 4) + onF(x + 6, y + 9, h, r(0, 0, w - 12, d - 15, '#9fb2d2', 6) + r(3, 4, w - 18, d - 20, '#bfe6f8', 5) + times(6, i => ln(`M${w * .52} ${8 + i * 5.4}h${w * .28}`, '#ffffff', 2.4)) + times(5, i => c(9 + i * 7, 13 + (i * 11) % 17, 3.4 + i % 2 * 1.4, '#ffffff'))) + ln(`M${pt(x + w * .4, y + 6, h).join(' ')}v-26q1 -9 13 -1`, '#5d6a78', 7.4) + ln(`M${pt(x + w * .4, y + 6, h).join(' ')}v-26q1 -9 13 -1`, '#dfe7f2', 4.4) + c(pt(x + w * .4, y + 6, h)[0], pt(x + w * .4, y + 6, h)[1] - 30, 3.6, AZ), [spot(x + w * .5, y + d * .55, h, 'topWet', 42), spot(x + w * .5, y + d, h - 1, 'edgeL', 40)]);
  const tabua = (x, y, w, d, h, a, b, { eL = [.3, .75] } = {}) => { // tábua de passar: pés em X e ponta arredondada
    const pe = (x0, x1, yy, col) => { const p = pt(x0, yy, 0).join(' '), q = pt(x1, yy, h - 8).join(' '); return ln(`M${p}L${q}`, '#6b7192', 7) + ln(`M${p}L${q}`, col, 4); }, forma = z => [[0, 0], [w * .74, 0], [w * .88, d * .1], [w * .97, d * .3], [w, d * .5], [w * .97, d * .7], [w * .88, d * .9], [w * .74, d], [0, d]].map(([p, q]) => pt(x + p, y + q, z)), T = forma(h), B = forma(h - 8);
    return item(x, y, 0, w, d, h, pe(x + w * .82, x + w * .2, y + 8, '#cfd6e6') + pe(x + w * .16, x + w * .78, y + 8, '#cfd6e6') + pe(x + w * .82, x + w * .2, y + d - 6, '#e6ebf5') + pe(x + w * .16, x + w * .78, y + d - 6, '#e6ebf5') + poly([...B.slice(3).reverse(), ...T.slice(3)], dark(a, .16)) + poly(T, a, dark(a, .45), 2) + `<clipPath id="tb${x}"><path d="M${T.map(p => p.join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#tb${x})">${onF(x, y, h, times(Math.ceil(w / 13), i => flat(i * 13 + 4, 0, 5, d, b)) + times(4, i => flat(0, i * 13 + 4, w, 4, '#ffffff88')))}</g>`, [...grid(x, y, h, w * .92, d, 3, 1, 46), ...cloths([x, y, w, d], h - 1, eL)]);
  };
  const varal = (x, y, w, d, h, col, ps) => { // varal de chão: três varetas no alto; ps: por vareta, roupas [posição, tipo, cor] e vagas (só a posição)
    const haste = (xx, y0, y1) => { const a = pt(xx, y0, 0).join(' '), b = pt(xx, y1, h - 2).join(' '); return ln(`M${a}L${b}`, '#6b7192', 6.4) + ln(`M${a}L${b}`, col, 3.6); };
    const vara = i => { const Y = y + d * i / 2; return box(x, Y - 4 * i / 2, h - 5, w, 4, 5, i === 1 ? lite(col, .4) : col) + (ps[i] || []).filter(q => q.length).map(([t, k, f]) => onR(x + w * t, Y + (i ? 2 : 4), h - 2, roupa[k](f))).join(''); };
    return item(x, y, 0, w, d, h, haste(x + 2, y + d, y) + haste(x + w - 2, y + d, y) + vara(0) + vara(1) + haste(x + 2, y, y + d) + vara(2) + haste(x + w - 2, y, y + d) + box(x, y + d / 2 - 2, h * .42, w, 4, 4, lite(col, .3)), ps.flatMap((l, i) => l.filter(q => !q.length).map(t => spot(x + w * t, y + d * i / 2 + (i ? 0 : 4), h, 'edgeL', 40))));
  };
  const corda = (a, len, z, ps) => { const Z = dz(z), y = 16; return wallAt('R', a, Z - 6, 20, len, 6, `<g opacity=".13">${onR(a, 0, Z - 5, ps.filter(q => q.length).map(([t]) => flat(len * t - 6, 4, 26, 36, '#4a2550', 4)).join(''))}</g>` + box(a - 3, 0, Z - 8, 6, 20, 9, LI) + box(a + len - 3, 0, Z - 8, 6, 20, 9, LI) + onR(a, y, Z, ln(`M0 -2H${len}`, '#6b7192', 4) + ln(`M0 -2H${len}`, '#ffffff', 2) + ps.filter(q => q.length).map(([t, k, f]) => `<g transform="translate(${len * t} -1) scale(1.2)">${roupa[k](f)}</g>`).join('')), ps.filter(q => !q.length).map(t => spot(a + len * t, y, z, 'edgeL', 40))); }; // varal da parede
  const cestao = (x, y, w, d, h, col, fs, { eL, eR } = {}) => { // cesto de lona com rodinhas, cheio de roupa
    const p = (a, b) => box(a, b, 5, 4, 4, h - 3, '#aab4cc'), [A, B] = pt(x + w / 2, y + d / 2, h);
    return item(x, y, 0, w, d, h, [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + d - 5], [x + w - 5, y + d - 5]].map(q => cyl(...q, 0, 4, 6, '#565e80')).join('') + box(x + 3, y + 3, 8, w - 6, d - 6, h - 9, col, 3) + onR(x + 3, y + d - 3, h - 1, times(Math.floor(w / 13), i => ln(`M${9 + i * 12} 9V${h - 15}`, dark(col, .16), 1.6)) + r(w / 2 - 12, 9, 18, 13, '#ffffff', 3) + c(w / 2 - 3, 15.500, 3.4, AZ)) + onL(x + w - 3, y + d - 3, h - 1, times(Math.floor(d / 13), i => ln(`M${9 + i * 12} 9V${h - 15}`, dark(col, .3), 1.6)))
      + poly([pt(x + 6, y + 6, h), pt(x + w - 6, y + 6, h), pt(x + w - 6, y + d - 6, h), pt(x + 6, y + d - 6, h)], dark(col, .4)) + `<clipPath id="ct${x}-${y}"><path d="M${[pt(x + 5, y + 5, h), pt(x + 5, y + 5, h + 9), pt(x + w - 5, y + 5, h + 9), pt(x + w - 5, y + 5, h), pt(x + w - 5, y + d - 5, h), pt(x + 5, y + d - 5, h)].map(q => q.join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#ct${x}-${y})">${times(9, i => { const [a, b] = [(i * 7 % 9 - 4) * w * .11, (i - 4) * d * .085]; return el(A + a, B + b, w * .3, d * .17, fs[i % fs.length]) + ln(`M${A + a - w * .16} ${B + b - 1}q${w * .13} -${d * .08} ${w * .27} 0`, lite(fs[i % fs.length], .5), 2); })}</g>`
      + poly([pt(x + 1, y + d - 4, h), pt(x + w - 4, y + d - 4, h), pt(x + w - 4, y + 1, h), pt(x + w, y + 1, h), pt(x + w, y + d, h), pt(x + 1, y + d, h)], '#dfe5f2') + p(x, y + d - 4) + p(x + w - 4, y + d - 4) + p(x + w - 4, y), [spot(x + w / 2, y + d / 2, h, 'top', 46), ...cloths([x, y, w, d], h - 1, eL, eR)]);
  };
  const pilha = (x, y, z, w, d, fs) => fs.map((f, i) => box(x, y, z + i * 7, w, d, 7, f, 2)).join(''); // toalhas dobradas
  const vime = (x, y, z, w, d, h, f) => box(x, y, z, w, d, h, '#f0c98a', 2) + onR(x, y + d, z + h, times(2, i => ln(`M4 ${9 + i * 8}H${w - 4}`, '#c9944e', 2)) + r(w / 2 - 6, 4, 12, 5, '#8a5a40', 2)) + onL(x + w, y + d, z + h, times(2, i => ln(`M4 ${9 + i * 8}H${d - 4}`, '#b9843f', 2)) + r(d / 2 - 6, 4, 12, 5, '#8a5a40', 2)) + poly([pt(x + 3, y + 3, z + h), pt(x + w - 3, y + 3, z + h), pt(x + w - 3, y + d - 3, z + h), pt(x + 3, y + d - 3, z + h)], f);
  const bancada = (x, y, w, d, h, col, tampo, { side, nx = 2, ny = 1, eL, eR, cores = [AZ, RO, AM] } = {}) => { // bancada de dobrar roupa, com cestos e pilhas embaixo
    const L = side ? d : w, n = Math.max(2, Math.round(L / 48)), s = (L - 22) / n;
    return item(x, y, 0, w, d, h, box(x + 3, y + 3, 0, 6, 6, h - 7, col) + box(x + w - 9, y + 3, 0, 6, 6, h - 7, col) + box(x + 4, y + 4, 8, w - 8, d - 8, 5, lite(col, .2)) + times(n, i => { const [a, b, W, D] = side ? [x + 9, y + 12 + i * s, w - 16, s - 6] : [x + 12 + i * s, y + 9, s - 6, d - 16]; return i % 2 ? pilha(a, b, 13, W, D, [cores[1], '#ffffff', cores[0], cores[2]]) : vime(a, b, 13, W, D, 27, cores[i % 3]); }) + box(x + 3, y + d - 9, 0, 6, 6, h - 7, col) + box(x + w - 9, y + d - 9, 0, 6, 6, h - 7, col) + box(x, y, h - 8, w, d, 8, tampo), [...grid(x, y, h, w, d, nx, ny, 46), ...cloths([x, y, w, d], h, eL, eR)]);
  };
  const quadro = (w, h) => pic(w, h, flat(6, 6, w - 12, h - 12, '#d5f1ff') + [[20, 32, 8], [37, 21, 6], [46, 37, 9], [29, 46, 5]].map(([a, b, q]) => c(a, b, q, '#ffffff') + ln(`M${a - q * .5} ${b - 1}q1 -${q * .5} ${q * .5} -${q * .5}`, AZ, 1.6)).join(''), LI);

  return scene(shell('#fff0b8', '#f8dc92', tiles('#fbf9ff', '#cdbff3', 44), wallTiles(130, '#e6f4fc')), mat(104, 104, 176, 96, AZ, '#e3f5fd') + mat(286, 424, 190, 84, AM, '#fff4cc'), [
    // parede esquerda: janela, prateleira e ganchos; parede direita: o varal cheio
    win('L', 74, 262, 92, 84, '#b7a3ec'), shelf('L', 182, 104, 148, BR, 3, 36), hooks('L', 190, 88, 226, AZ, 3, 38),
    corda(44, 254, 206, [[.09, 'blusa', RO], .22, [.35, 'calca', '#7fa8ec'], .48, [.6, 'toalha', VE], .73, [.84, 'meia', AM], .94]), hang('R', 176, 278, 64, 60, quadro(64, 60)),
    // canto das máquinas
    cab(2, 2, 58, 58, 84, AZ, { n: 1, max: 44, lid: '#ffffff' }), maquina(64, 2, 72, 62, 84, BR, { eL: [.5] }), maquina(140, 2, 72, 62, 84, LI, { agua: '#ffe3b8', roupas: [AZ, '#ffffff', RO], botao: RO }), tanque(218, 2, 78, 60, 74),
    bancada(2, 66, 56, 160, 72, '#ffffff', AM, { side: 1, nx: 1, ny: 4, eR: [.3, .75] }), cestao(6, 238, 54, 58, 44, RO, ['#ffffff', AZ, AM], { eR: [.5] }),
    tabua(116, 128, 152, 46, 62, AZ, '#5fb2e4'), cestao(206, 226, 66, 56, 42, AM, [RO, '#ffffff', LI], { eL: [.5] }), stool(136, 254, 24, 40, '#ffffff', LI, 44),
    cab(322, 4, 66, 50, 72, BR, { n: 2, max: 42, lid: AM }), varal(306, 112, 96, 62, 84, '#ffffff', [[.25, [.72, 'toalha', AM]], [], [[.2, 'blusa', AZ], .5, .82]]),
    // meio: ilha de lavadoras e varal
    cab(6, 322, 50, 66, 66, AZ, { side: 1, ny: 2, max: 42, lid: '#ffffff', eR: [.5] }), varal(108, 326, 100, 66, 80, LI, [[.2, .5, [.8, 'calca', '#7fa8ec']], [], [.25, .58, [.84, 'meia', RO]]]),
    maquina(294, 322, 68, 78, 78, BR, { ny: 2, eL: [.5] }), maquina(364, 322, 68, 78, 78, AZ, { ny: 2, roupas: [LI, AM, '#ffffff'], botao: RO, eL: [.5], eR: [.55] }),
    cestao(284, 474, 66, 56, 42, LI, [AM, '#ffffff', RO]), stool(404, 494, 25, 40, '#ffffff', RO, 44),
    bookcase(466, 292, 108, 46, 98, BR, 2, 2, 'kssf', { top: 2 }), bancada(464, 456, 116, 58, 50, LI, '#ffffff', { eL: [.3, .75], eR: [.5] }),
    pouf(166, 464, 32, 34, AM), crate(212, 506, 60, 62, 40, '#f0c98a', { eR: [.5], fill: '#ffffff' }), cart(436, 128, 78, 58, [18, 64], AZ, { eR: [.5], post: '#ffffff' }),
    chest(594, 290, 78, 64, 46, LI, { nx: 1, pad: '#ffffff', eL: [.5], eR: [.5] }), maquina(630, 396, 72, 70, 76, LI, { agua: '#ffe3b8', roupas: [AM, AZ, '#ffffff'], eL: [.5], eR: [.5] }), pouf(744, 452, 30, 32, AZ),
    // frente: mesa grande de dobrar, tina e cestos
    bancada(608, 566, 172, 92, 58, '#ffffff', AZ, { nx: 3, ny: 2, eL: [.2, .5, .8], eR: [.5], cores: [AM, RO, LI] }), stool(664, 520, 22, 40, '#ffffff', AM, 42), cestao(812, 574, 62, 60, 42, VE, ['#ffffff', RO, AM], { eL: [.5] }),
    cab(298, 590, 92, 70, 64, BR, { n: 2, cols: 2, nx: 2, lid: AM, eL: [.5], eR: [.5] }), bookcase(440, 578, 104, 46, 86, AZ, 2, 2, 'sfks', { top: 2 }), steps(422, 692, 106, 72, 0, LI, [44, 22], 2, 44),
    tub(604, 760, 46, 40, '#a9bcd8'), tabua(676, 730, 140, 46, 46, RO, '#ff7f9c', { eL: [.4] }), pouf(700, 830, 28, 32, AM), crate(818, 690, 58, 60, 38, AZ, { fill: '#ffffff' }),
  ], [['sabaopo-0-l', 98, 34, 84], ['amaciante-0-l', 176, 34, 84], ['ferro-0-l', 150, 151, 62], ['toalha-1-r', 30, 92, 72], ['lencol-3-r', 30, 146, 72], ['camiseta-3-r', 30, 200, 72], ['borrifador-0-l', 355, 29, 72], ['balde-3-r', 96, 230, 0], ['pregador-2-l', 226, 151, 62], ['cestoroupa-0-l', 328, 362, 78], ['sabaopo-2-l', 494, 315, 98], ['meias-0-l', 398, 362, 78]]);
};
