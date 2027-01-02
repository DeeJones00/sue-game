// A Uli, a gata da casa: Scottish Straight azul, com o mesmo acabamento liso e de contorno dos outros objetos. Olha para +y.
// ULI(k, pose, { olhos, partes }): pose 'sentada', 'aceno', 'dormindo' ou 'brincando'; olhos 'abertos', 'meio', 'fechados' ou 'feliz';
// partes separa corpo, rabo e cabeça para as camadas que se mexem na tela inicial
// eslint-disable-next-line no-unused-vars, no-var
var ULI = (k, pose, { olhos = 'abertos', partes = ['corpo', 'rabo', 'cabeca'] } = {}) => {
  const { group, one, oval, limb, tube, ring } = PECAS(k), PELO = '#8b93a7', CLARO = '#bcc3d1', ESCURO = '#656c83', TINTA = '#39324a', ROSA = '#eda3ae', o = { gloss: .5 }, par = f => [-1, 1].map(f);
  const olho = s => {
    if (olhos === 'fechados' || olhos === 'feliz') { const q = olhos === 'feliz' ? 1 : -1; return tube([[-3.5, -.6, -q * .7], [-1.8, .4, q * .5], [0, .8, q], [1.8, .4, q * .5], [3.5, -.6, -q * .7]], .62, TINTA, { gloss: 0 }).rz(-s * 24).at(s * 5.9, 10.7, 1); }
    const f = { gloss: 0, line: 0 }, m = olhos === 'meio';
    return group(group(oval(4.5, 1.5, 4.5, TINTA, { gloss: 0 }), oval(4, 1.6, 4, '#f2a128', f).at(0, .4, .45), oval(3.2, 1.5, 2.4, '#ffd15c', f).at(0, .8, -.9), oval(m ? 1.5 : 2.1, 1.3, 2.9, '#241d2e', f).at(0, 1.2, .9), oval(1.2, .8, 1.2, '#fff', f).at(-1.3, 2, 2.4), oval(.6, .5, .6, '#fff', f).at(1.2, 2, -.6)).size(1, 1, m ? .62 : 1),
      m && tube([[-4.6, 0, 2.6], [0, 1.6, 3], [4.6, 0, 2.6]], .7, TINTA, { gloss: 0 })).rz(-s * 22).at(s * 5.7, 10, m ? .2 : .8);
  };
  const cabeca = group(
    one(group(oval(13.8, 11.6, 11.8, PELO, { gloss: .3 }), par(s => oval(7.4, 7, 6.2, PELO, { gloss: .2 }).at(s * 6.2, 2.6, -3.8)))),
    par(s => [limb([[s * 7, -.6, 5], [s * 9.6, -.8, 10.4], [s * 11.4, -1, 15]], [6.2, 4.2, 1.1], PELO, { ref: [0, 1, 0], flat: .6, ...o }), limb([[s * 7.8, 1.7, 7], [s * 9.7, 1.6, 10.3], [s * 11, .6, 13.4]], [3.6, 2.5, .6], ESCURO, { ref: [0, 1, 0], flat: .6, gloss: 0, line: 0 })]),
    one(group(par(s => oval(3.9, 3.2, 3, CLARO, { gloss: .3 }).at(s * 2.7, 11, -4.4)), oval(2.9, 2.5, 2, CLARO, { gloss: .3 }).at(0, 10.2, -7))),
    oval(1.9, 1.3, 1.25, '#5a4a60', { gloss: .9 }).at(0, 13.6, -2.1), tube([[0, 14, -3.2], [0, 14, -4.4]], .42, TINTA, { gloss: 0, line: 0 }),
    par(s => [olho(s), oval(2, .8, 1.3, '#d4a0b6', { gloss: 0, line: 0 }).rz(-s * 36).at(s * 9, 8.8, -3.4), tube(olhos === 'meio' ? [[0, 14, -4.6], [s * 1.6, 14, -5.4], [s * 3.2, 13.4, -6]] : [[0, 14, -4.5], [s * 1.5, 14.1, -5.5], [s * 3.3, 13.4, -4.9]], .42, TINTA, { gloss: 0, line: 0 }),
      [[3.3, -3.4], [4.7, -4.4], [3.6, -5.2]].map(([x, z]) => oval(.38, .3, .38, ESCURO, { gloss: 0, line: 0 }).at(s * x, 14 - (x - 3) * .5, z)), [0, 1, 2].map(i => tube([[s * 5.8, 12.4, -3.6 - i * .9], [s * 9, 10.8, -2.8 - i * 1.3], [s * (12.2 - i * .7), 7.8 + i * .4, -2.2 - i * 1.7]], .3, '#fff', { gloss: 0, line: 0 }))]));
  const pata = (s, pes) => [limb(pes, [4.3, 3.4, 2.9], PELO, o), oval(3.7, 4.8, 2.8, ESCURO, o).at(pes[2][0], pes[2][1] + 2, 2.8)];
  const sola = ([x, y, z], a = 0) => group(oval(3.9, 3.3, 3.9, ESCURO, o), oval(1.7, .9, 1.4, ROSA, { gloss: 0, line: 0 }).at(0, 3, -.6), [-1.6, 0, 1.6].map(d => oval(.7, .6, .8, ROSA, { gloss: 0, line: 0 }).at(d, 2.9 - Math.abs(d) * .2, 1.9 - Math.abs(d) * .35))).ry(a).at(x, y, z);
  const aceno = pose === 'aceno';
  const poses = {
    sentada: () => ({
      corpo: group(one(group(limb([[0, -4, 10], [0, -1, 19], [0, 2, 28]], [11.4, 10, 7.6], PELO, { ref: [1, 0, 0], ...o }), par(s => oval(5.2, 8.6, 7.6, PELO, o).at(s * 8.6, .6, 7.6)))), oval(6, 3.2, 6.6, CLARO, { gloss: .3 }).at(0, 6.4, 22), par(s => oval(3.7, 4.8, 2.7, ESCURO, o).at(s * 9.6, 9.4, 2.7)), pata(-1, [[-4, 5.4, 19], [-3.9, 8.6, 10], [-3.9, 9.6, 3.6]]),
        aceno ? [limb([[5, 5, 21], [10.6, 8.6, 22.6], [13.4, 10.6, 30]], [4, 3.5, 3.2], PELO, o), sola([13.8, 11, 33], 10)] : pata(1, [[4, 5.4, 19], [3.9, 8.6, 10], [3.9, 9.6, 3.6]])),
      rabo: limb([[6, -9, 3.8], [15.5, -6, 3.8], [18.5, 4, 3.8], [14.5, 12.6, 3.6], [6.5, 17, 3.4]], [3.2, 3.6, 3.8, 3.6, 2.7], ESCURO, o), cabeca: cabeca.rx(15).at(0, 3, 37) }),
    dormindo: () => ({
      corpo: group(one(group(oval(18, 14.5, 10, PELO, o).at(3, -2, 10), oval(10, 9, 8.6, PELO, o).at(13, 1, 8.6))), oval(4.6, 3.6, 2.7, ESCURO, o).at(2, 14, 2.7)),
      rabo: limb([[20, -4, 3.8], [22.4, 6, 3.8], [17, 14, 3.7], [9, 18.4, 3.5], [3, 19.6, 3.3]], [3.4, 3.8, 3.8, 3.6, 2.7], ESCURO, o), cabeca: cabeca.rx(10).ry(-8).size(.92).at(-8.5, 6, 12) }),
    brincando: () => ({
      corpo: group(one(limb([[-4, 0, 10], [6, 0, 10.4], [15, 0, 9.6]], [8.6, 10, 9.4], PELO, o)), oval(9.5, 6, 6.6, CLARO, { gloss: .3 }).at(6, 4.8, 12.4), [[[1, 1, 17], [2, 5, 23], [1, 10, 27]], [[13, -1, 17], [17, 3, 22], [19, 8, 25]], [[15, 6, 9], [19, 10, 11], [21, 14.5, 13]], [[0, 7, 9], [2, 13, 8], [1, 17, 7]]].map(p => [limb(p, [3.6, 3.3, 3], PELO, o), sola(p[2])]), group(oval(6, 6, 6, '#f2647c'), [0, 60, 120].map(a => ring(5.9, .55, '#ffa3b0').at(0, 0, -.55).rx(70).rz(a))).at(9.4, 13.6, 25.6)),
      rabo: limb([[17, -3, 5], [25, -4, 4], [29, 3, 3.4], [25, 9, 3.2]], [3.4, 3.8, 3.6, 2.6], ESCURO, o), cabeca: cabeca.rx(12).ry(-16).size(.94).at(-12.5, 4.5, 15.5) }),
  }[aceno ? 'sentada' : pose]();
  return group(partes.map(p => poses[p]));
};
