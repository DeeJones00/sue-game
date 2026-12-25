// Toda a arte do jogo, desenhada em SVG. Cada objeto tem a origem (0,0) no centro da base.
const R = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const O = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const L = (d, s, w = 2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const book = (c, d, h) => R(-7, -h, 14, h, c, 2) + R(-7, -h + 6, 14, 3, d) + R(-7, -10, 14, 3, d);
const mug = (c, d) => L('M9 -17q9 0 8 6t-9 5', c, 4) + R(-11, -22, 22, 22, c, 5) + P('M0 -8c-7 -5 -4 -9 0 -6c4 -3 7 1 0 6', d);
const leaves = (c, d) => P('M0 0C-20 -6 -24 -22 -18 -30C-6 -26 0 -14 0 0', c) + P('M0 0C20 -6 24 -22 18 -30C6 -26 0 -14 0 0', d) + P('M0 0C-9 -14 -7 -32 0 -40C7 -32 9 -14 0 0', c);
const pot = c => P('M-14 -22H14L10 0H-10Z', c) + R(-16, -25, 32, 7, c, 2) + R(-16, -19, 32, 2, '#0002');
const potted = (c, top) => `<g transform="translate(0,-22)">${top}</g>` + pot(c);
const flower = (x, y, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${x}" cy="${y - 5}" r="4.5" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('') + C(x, y, 3.5, '#ffd56b');
const frame = (c, inner) => R(-23, -54, 46, 54, c, 3) + R(-18, -49, 36, 44, '#fffaf0', 1) + inner;
const cushion = (c, d) => P('M-22 -34Q0 -29 22 -34Q18 -17 22 0Q0 -4 -22 0Q-18 -17 -22 -34', c) + L('M-10 -25L10 -9M10 -25L-10 -9', d, 3) + C(0, -17, 3, d);
const jar = (c, l) => R(-9, -24, 18, 24, c, 4) + R(-10, -29, 20, 7, '#a9744f', 2) + R(-9, -16, 18, 9, l);
const bottle = (c, d) => R(-9, -32, 18, 32, c, 5) + R(-4, -41, 8, 10, d, 2) + R(-9, -21, 18, 12, '#fff9');
const towel = (c, d) => R(-17, -58, 34, 58, c, 3) + R(-17, -16, 34, 5, d) + R(-17, -8, 34, 2, d);
const hanger = L('M0 -72q-1 -8 5 -8t3 7L0 -66L-18 -57M0 -66L18 -57', '#8d7466', 2);
const shirt = (c, d) => hanger + P('M-9 -63Q0 -55 9 -63L26 -52L20 -37L15 -40V0H-15V-40L-20 -37L-26 -52Z', c) + L('M0 -57V-3', d, 2) + C(0, -42, 2, '#fff') + C(0, -28, 2, '#fff');
const shoes = (c, d) => [-12, 12].map(x => P(`M${x - 9} 0V-14Q${x - 5} -18 ${x} -13Q${x + 9} -11 ${x + 10} 0Z`, c) + R(x - 10, -3, 21, 4, d, 2)).join('');
const bag = (c, d) => L('M-12 -24Q-11 -46 0 -46T12 -24', d, 4) + P('M-20 -28H20L23 0H-23Z', c) + P('M-20 -28H20L0 -12Z', d) + C(0, -13, 3, '#ffe08a');
const gift = (c, d, h = 34) => R(-20, -h, 40, h, c, 3) + R(-4, -h, 8, h, d) + L(`M0 ${-h}C-16 ${-h - 14} -16 ${-h + 2} 0 ${-h}C16 ${-h - 14} 16 ${-h + 2} 0 ${-h}`, d, 4);
const bauble = (c, d) => R(-3, -25, 6, 6, '#d9b45b', 1) + C(0, -11, 11, c) + L('M-10 -10Q0 -5 10 -10', d, 3) + C(-4, -15, 2.5, '#fff9');
const stocking = c => P('M-11 -42H9V-18Q22 -14 20 -5Q18 1 6 0Q-11 -1 -11 -14Z', c) + R(-14, -46, 26, 11, '#fffdf7', 4) + P('M9 -17Q22 -14 20 -5Q18 1 10 0Q13 -8 9 -17', '#fff6');
const cat = c => L('M16 -7Q34 -6 28 -24', c, 7) + O(0, -13, 20, 14, c) + P('M-25 -39L-20 -25H-2L0 -39L-8 -33H-17Z', c) + C(-12, -26, 12, c) + L('M-19 -27q2 3 4 0M-10 -27q2 3 4 0', '#54403a', 1.5) + C(-12, -23, 1.6, '#e98b8b') + O(-6, -3, 7, 3, '#fff8');

// nome: [largura, altura, desenho]
const ITEMS = {
  book1: [14, 40, book('#e07a7a', '#fbd9c5', 40)], book2: [14, 36, book('#6fa8a0', '#e4f3dd', 36)],
  book3: [14, 44, book('#e9b45c', '#fff1cf', 44)], book4: [14, 38, book('#8d8ac4', '#e6e2fb', 38)],
  plant: [40, 62, potted('#e39b7b', leaves('#7fb286', '#5f9a72'))],
  lamp: [38, 56, R(-3, -30, 6, 26, '#b98a62') + O(0, -3, 13, 4, '#b98a62') + P('M-10 -56H10L19 -26H-19Z', '#ffdf94')],
  clock: [30, 34, L('M-8 -3l-4 4M8 -3l4 4', '#c26b6b', 4) + C(-9, -29, 5, '#c26b6b') + C(9, -29, 5, '#c26b6b') + C(0, -15, 14, '#e58b8b') + C(0, -15, 10, '#fffaf0') + L('M0 -22V-15H5', '#6b4f4f', 2)],
  pillow1: [52, 30, P('M-26 -28Q0 -34 26 -28Q30 -14 26 -1Q0 4 -26 -1Q-30 -14 -26 -28', '#fffdf6') + L('M-19 -6Q0 -2 19 -6', '#e9dccb', 2)],
  pillow2: [52, 30, P('M-26 -28Q0 -34 26 -28Q30 -14 26 -1Q0 4 -26 -1Q-30 -14 -26 -28', '#fbe0df') + L('M-19 -6Q0 -2 19 -6', '#eebfc0', 2)],
  teddy: [40, 50, C(-11, -44, 6, '#b98560') + C(11, -44, 6, '#b98560') + O(-15, -15, 6, 9, '#b98560') + O(15, -15, 6, 9, '#b98560') + O(0, -14, 15, 15, '#c99a72') + O(-9, -4, 7, 5, '#b98560') + O(9, -4, 7, 5, '#b98560') + C(0, -34, 14, '#c99a72') + O(0, -30, 6, 5, '#f3dcc0') + C(-5, -37, 1.8, '#4b3530') + C(5, -37, 1.8, '#4b3530') + C(0, -32, 2, '#4b3530')],
  frame1: [46, 54, frame('#b98a62', P('M-18 -5V-18L-6 -31L4 -20L10 -26L18 -17V-5Z', '#8dbb94') + C(9, -38, 5, '#f6c667'))],
  frame2: [46, 54, frame('#e8c07d', P('M0 -13C-19 -26 -10 -41 0 -32C10 -41 19 -26 0 -13', '#e88b91'))],
  slippers: [46, 24, [-12, 12].map(x => O(x, -9, 9, 11, '#f3b5bd') + O(x, -13, 8, 7, '#e48f9d') + C(x, -14, 3, '#fff')).join('')],
  mug1: [32, 24, mug('#ef9a8d', '#fff')], mug2: [32, 24, mug('#86b7b3', '#fff')], mug3: [32, 24, mug('#f1c668', '#fff')],
  plate1: [38, 38, C(0, -19, 19, '#fffdf6') + C(0, -19, 12, '#dcebe7')], plate2: [38, 38, C(0, -19, 19, '#fbe3da') + C(0, -19, 12, '#fff8f2')],
  pan1: [50, 36, R(-26, -21, 52, 6, '#7b5a50', 3) + R(-19, -26, 38, 26, '#e07a6b', 5) + R(-21, -29, 42, 5, '#c9604f', 2) + C(0, -32, 4, '#7b5a50')],
  pan2: [50, 36, L('M14 -18Q29 -20 27 -32', '#5f8f94', 5) + L('M-13 -25Q0 -50 13 -25', '#6d5a55', 4) + P('M-15 -28H15L20 0H-20Z', '#7fb3b8') + R(-10, -31, 20, 5, '#5f8f94', 2)],
  spice1: [20, 30, jar('#f6e7cf', '#d9704f')], spice2: [20, 30, jar('#f6e7cf', '#86a85e')], spice3: [20, 30, jar('#f6e7cf', '#e3b23c')],
  fruit: [54, 38, C(-12, -24, 10, '#e8665a') + C(8, -26, 10, '#f3a546') + C(-1, -31, 8, '#9cc25d') + P('M-27 -20H27Q22 0 8 0H-8Q-22 0 -27 -20', '#c79a6d')],
  soap: [20, 42, bottle('#a5d58d', '#fff')],
  mitt: [34, 44, L('M0 -44v5', '#8d7466', 3) + P('M-12 0V-14Q-24 -20 -18 -27Q-13 -29 -10 -23Q-12 -40 2 -40Q15 -40 14 -22L11 0Z', '#e88b91') + R(-13, -7, 25, 7, '#fff4e6', 2)],
  brush: [28, 46, L('M-4 -18L-9 -40', '#ef9a8d', 4) + L('M4 -18L8 -42', '#7fb3b8', 4) + R(-13, -46, 7, 9, '#fff', 2) + R(5, -48, 7, 9, '#fff', 2) + R(-11, -24, 22, 24, '#f4d6a0', 4)],
  soapbar: [34, 18, O(0, -4, 17, 5, '#b9d9d4') + R(-12, -15, 24, 11, '#f6b7c0', 5) + C(8, -17, 4, '#fffb')],
  towel1: [34, 58, towel('#f3a9a0', '#fff')], towel2: [34, 58, towel('#f7d58d', '#fff')],
  shampoo1: [20, 42, bottle('#b79bd6', '#7f64a5')], shampoo2: [20, 42, bottle('#f2a07f', '#c96f4c')],
  duck: [38, 34, P('M-18 -14Q-18 0 0 0Q18 0 18 -18Q9 -12 4 -16', '#ffd45e') + C(-4, -23, 11, '#ffd45e') + P('M-14 -24L-23 -20L-13 -18Z', '#f08c4a') + C(-7, -26, 1.8, '#4b3530')],
  roll1: [26, 26, R(-13, -26, 26, 26, '#fffdf8', 6) + O(0, -22, 13, 5, '#f0e6da') + O(0, -22, 5, 2, '#c9a98a')], roll2: [26, 26, R(-13, -26, 26, 26, '#fffdf8', 6) + O(0, -22, 13, 5, '#f0e6da') + O(0, -22, 5, 2, '#c9a98a')],
  mat: [96, 24, R(-48, -22, 96, 22, '#8fc1b9', 11) + R(-40, -17, 80, 12, '#b8dcd4', 6)],
  cushion1: [44, 34, cushion('#f0b25d', '#fff0c9')], cushion2: [44, 34, cushion('#e58b8b', '#ffdcd3')], cushion3: [44, 34, cushion('#7fb0a5', '#dcefe5')],
  vase: [36, 58, L('M0 -22V-46M-1 -22L-10 -40M1 -22L10 -38', '#6d9c72', 2) + flower(0, -49, '#f19aa5') + flower(-12, -41, '#fff') + flower(12, -40, '#c5a3dd') + P('M-8 -26H8Q6 -20 12 -12Q14 0 0 0Q-14 0 -12 -12Q-6 -20 -8 -26', '#7fb3b8')],
  remote: [34, 14, R(-17, -11, 34, 11, '#54484f', 4) + C(-10, -6, 2.5, '#e87a7a') + C(-2, -6, 2, '#fff') + C(5, -6, 2, '#fff') + C(11, -6, 2, '#fff')],
  tv: [100, 66, R(-15, -8, 30, 8, '#4d434a', 2) + R(-50, -66, 100, 60, '#4d434a', 5) + R(-45, -61, 90, 50, '#8fc6cf', 2) + P('M-45 -11V-24Q-22 -42 0 -24T45 -28V-11Z', '#7fb286') + C(25, -48, 7, '#ffe08a')],
  floorplant: [56, 100, `<g transform="translate(0,-30) scale(1.55)">${leaves('#6fa97b', '#4f8a65')}</g>` + P('M-19 -36H19L14 0H-14Z', '#f3e6d3') + R(-18, -24, 36, 5, '#e39b7b')],
  cat1: [56, 40, cat('#e9a766')], cat2: [56, 40, cat('#8f8791')],
  laptop: [60, 42, R(-25, -41, 50, 36, '#6c6470', 4) + R(-21, -37, 42, 28, '#a9d5da', 1) + P('M0 -17C-10 -24 -5 -31 0 -26C5 -31 10 -24 0 -17', '#fff') + R(-30, -6, 60, 6, '#c9c2cb', 3)],
  pencils: [24, 44, L('M-6 -18L-8 -36', '#e87a7a', 4) + L('M0 -18V-41', '#f0b84d', 4) + L('M6 -18L9 -36', '#6fa8a0', 4) + R(-11, -23, 22, 23, '#8d8ac4', 3) + R(-11, -14, 22, 4, '#fff8')],
  globe: [36, 50, L('M9 -46A18 18 0 1 1 -14 -17', '#b98a62', 3) + C(0, -30, 14, '#7fbccb') + P('M-10 -37Q-2 -43 2 -36Q0 -28 -7 -27ZM3 -27Q11 -30 11 -23Q7 -17 3 -19Z', '#8dbb77') + R(-2, -15, 4, 12, '#b98a62') + O(0, -3, 12, 4, '#b98a62')],
  wallclock: [52, 52, C(0, -26, 26, '#b98a62') + C(0, -26, 21, '#fffaf0') + L('M0 -41V-26L10 -20', '#5f4a47', 3) + C(0, -26, 2.5, '#e07a7a')],
  bin: [38, 44, C(-5, -41, 7, '#fffdf6') + C(6, -40, 6, '#f1e6da') + P('M-18 -40H18L14 0H-14Z', '#8fa9b8') + L('M-7 -31L-5 -8M7 -31L5 -8', '#c5d6de', 3)],
  headphones: [36, 38, L('M-14 -13Q-15 -36 0 -36T14 -13', '#5f5964', 4) + R(-19, -18, 10, 18, '#e58b8b', 4) + R(9, -18, 10, 18, '#e58b8b', 4)],
  pot1: [40, 62, potted('#e39b7b', L('M0 0V-26', '#6d9c72', 3) + flower(0, -29, '#f19aa5') + flower(-11, -16, '#f8c0c6') + flower(11, -16, '#f8c0c6'))],
  pot2: [32, 58, potted('#f1c668', R(-9, -34, 18, 36, '#77ab7b', 9) + L('M-3 -28v4M4 -20v4M-4 -13v4', '#fff', 2) + flower(0, -34, '#f19aa5'))],
  pot3: [40, 62, potted('#8fb8c4', leaves('#8dbb77', '#6d9f62'))],
  pot4: [40, 58, potted('#c9a0c9', L('M0 0V-22M0 0L-11 -18M0 0L11 -18', '#6d9c72', 3) + C(0, -26, 8, '#b79bd6') + C(-12, -20, 7, '#9f83c6') + C(12, -20, 7, '#9f83c6'))],
  can: [58, 40, L('M14 -26Q32 -28 27 -8L15 -6', '#5f8f94', 4) + P('M-14 -10L-30 -28L-25 -32L-12 -20Z', '#5f8f94') + R(-15, -30, 31, 30, '#7fb3b8', 5) + P('M-34 -28L-24 -37L-21 -33L-30 -25Z', '#5f8f94')],
  hang1: [48, 78, L('M0 -78L-15 -40M0 -78L15 -40', '#a9886c', 2) + P('M-19 -40H19Q16 -20 0 -20T-19 -40', '#e39b7b') + L('M-14 -38Q-24 -22 -19 -8M-4 -38Q-8 -16 -4 0M7 -38Q12 -16 8 -4M15 -38Q25 -26 20 -12', '#6fa97b', 5)],
  hang2: [48, 78, L('M0 -78L-15 -40M0 -78L15 -40', '#a9886c', 2) + P('M-19 -40H19Q16 -20 0 -20T-19 -40', '#fff4e6') + L('M-13 -39Q-22 -24 -17 -12M0 -39V-4M13 -39Q22 -24 17 -12', '#8dbb77', 4) + flower(-17, -13, '#f3a546') + flower(0, -5, '#f19aa5') + flower(17, -13, '#f3a546')],
  lantern: [32, 50, L('M-8 -42Q0 -56 8 -42', '#5f5964', 3) + R(-14, -42, 28, 42, '#5f5964', 4) + R(-10, -35, 20, 29, '#ffe9a8', 2) + R(-4, -18, 8, 12, '#fffdf6') + P('M0 -30Q6 -21 0 -18Q-6 -21 0 -30', '#f3a546')],
  shirt1: [52, 80, shirt('#f0a3a0', '#d97f7f')], shirt2: [52, 80, shirt('#8fc1b9', '#6ea399')],
  dress1: [52, 80, hanger + P('M-10 -63Q0 -52 10 -63L14 -36L25 0H-25L-14 -36Z', '#e9b45c') + R(-14, -38, 28, 5, '#c98a3a') + C(-8, -16, 3, '#fff') + C(8, -20, 3, '#fff') + C(1, -8, 3, '#fff')],
  dress2: [52, 80, hanger + P('M-10 -63Q0 -52 10 -63L14 -36L25 0H-25L-14 -36Z', '#a895cf') + R(-14, -38, 28, 5, '#7f69ab')],
  hat1: [58, 28, O(0, -5, 29, 6, '#e8c98f') + P('M-16 -6Q-15 -28 0 -28T16 -6Z', '#e8c98f') + R(-16, -13, 32, 6, '#e07a7a')], hat2: [58, 28, O(0, -5, 29, 6, '#8a6f7d') + P('M-16 -6Q-13 -30 0 -25T16 -6Z', '#8a6f7d') + R(-16, -13, 32, 6, '#f3d3a4')],
  shoes1: [46, 20, shoes('#e58b8b', '#fff')], shoes2: [46, 20, shoes('#6fa8a0', '#fff')], shoes3: [46, 20, shoes('#6b5660', '#e9b45c')],
  bag1: [46, 48, bag('#e39b7b', '#b96f51')], bag2: [46, 48, bag('#9fb98a', '#728d5e')],
  jewels: [40, 32, L('M-7 -20Q0 -8 9 -20', '#fffdf6', 3) + P('M-18 -18L-14 -32H18L18 -18Z', '#c56f7c') + R(-19, -18, 38, 18, '#e2919c', 3) + C(0, -10, 4, '#ffe08a')],
  star: [42, 40, P('M0 -40L6 -26L21 -25L9 -15L13 0L0 -8L-13 0L-9 -15L-21 -25L-6 -26Z', '#ffd45e')],
  bauble1: [22, 25, bauble('#e0675f', '#ffd9a0')], bauble2: [22, 25, bauble('#f0b84d', '#fff')], bauble3: [22, 25, bauble('#7fb3d0', '#fff')], bauble4: [22, 25, bauble('#c58bc4', '#fff')],
  gift1: [42, 46, gift('#e0675f', '#ffe3a8')], gift2: [42, 40, gift('#77ab8b', '#fff', 28)], gift3: [42, 50, gift('#f0c067', '#d9604f', 38)],
  sock1: [36, 46, stocking('#d9604f')], sock2: [36, 46, stocking('#6d9f7c')],
  candle: [28, 48, P('M0 -48Q7 -38 0 -34Q-7 -38 0 -48', '#f7a83e') + R(-6, -34, 12, 28, '#fff6e2', 2) + O(0, -4, 14, 5, '#d9b45b')],
  apple: [32, 36, L('M0 -28q0 -6 5 -8', '#7a5a45', 3) + P('M0 -27C-8 -33 -17 -26 -16 -15C-15 -5 -7 2 0 -1C7 2 15 -5 16 -15C17 -26 8 -33 0 -27', '#e0564f') + O(-8, -19, 3, 5, '#fff8') + P('M3 -31Q12 -38 15 -31Q9 -26 3 -31', '#7fb25f')],
  banana: [48, 34, P('M-22 -26Q-14 -8 6 -9Q18 -10 22 -30L17 -33Q14 -20 2 -20Q-12 -20 -17 -31Z', '#f3c843') + P('M-20 -20Q-16 2 8 0Q22 -4 22 -28Q14 -8 0 -10Q-12 -10 -20 -20', '#ffdd62') + R(16, -36, 6, 6, '#8a6a3f', 2)],
  cupcake: [36, 44, P('M-14 -20H14L10 0H-10Z', '#e6a06b') + L('M-6 -17L-4 -3M0 -17V-3M6 -17L4 -3', '#c77f4c') + O(0, -21, 18, 8, '#f7a9b8') + O(0, -29, 12, 7, '#fbc3cd') + C(0, -38, 5, '#d9434e')],
  icecream: [32, 56, P('M-12 -28H12L0 0Z', '#e2a764') + L('M-7 -24L4 -10M7 -24L-4 -10', '#bd8044') + C(0, -34, 14, '#fbd0d8') + C(0, -46, 9, '#c9a27c') + C(-5, -36, 2, '#e07a7a') + C(6, -32, 2, '#7fb3b8')],
  donut: [44, 44, C(0, -22, 21, '#dfa566') + C(0, -23, 18, '#f28fa8') + C(0, -22, 7, '#a9703c') + L('M-11 -30l3 3M8 -34l-3 3M13 -20l-4 1M-13 -17l4 1M4 -10l2 -3', '#fff', 3)],
  melon: [52, 30, P('M-26 -28H26Q22 0 0 0T-26 -28', '#4f9a5f') + P('M-22 -28H22Q18 -5 0 -5T-22 -28', '#f4f3d0') + P('M-19 -28H19Q15 -9 0 -9T-19 -28', '#ec5f63') + [-9, 0, 9].map(x => O(x, -20 + (x ? 0 : 4), 1.8, 3, '#4b3530')).join('')],
  juice: [28, 50, L('M3 -34L9 -50', '#e0675f', 4) + P('M-13 -38H13L9 0H-9Z', '#f7b24a') + R(-14, -40, 28, 7, '#fff4d8', 3) + C(-2, -18, 6, '#ffe08a')],
  ball: [40, 40, C(0, -20, 20, '#fff8ec') + P('M0 -20L-14 -34A20 20 0 0 1 5 -39Z', '#e0675f') + P('M0 -20L19 -26A20 20 0 0 1 14 -6Z', '#f3bf45') + P('M0 -20L-3 0A20 20 0 0 1 -19 -13Z', '#5fa4c4') + C(0, -20, 4, '#fff')],
  bucket: [40, 50, L('M-15 -30Q0 -58 15 -30', '#e2a13a', 4) + P('M-18 -32H18L13 0H-13Z', '#e87a6b') + R(-20, -35, 40, 8, '#f39a86', 3) + C(0, -15, 6, '#ffe08a')],
  shell: [42, 36, P('M0 0L-9 -5C-25 -14 -23 -34 0 -36C23 -34 25 -14 9 -5Z', '#f2b4a5') + L('M0 -4V-31M-3 -5L-12 -28M3 -5L12 -28', '#d98b7d', 2.5)],
  starfish: [44, 42, P('M0 -42Q5 -28 21 -27Q10 -17 13 -1Q0 -10 -13 -1Q-10 -17 -21 -27Q-5 -28 0 -42', '#f08f4f') + [[0, -30], [-10, -23], [10, -23], [-6, -11], [6, -11], [0, -20]].map(p => C(...p, 2, '#ffd0a0')).join('')],
  flipflops: [46, 42, [-12, 12].map(x => R(x - 9, -42, 18, 42, '#58a9b8', 9) + L(`M${x - 6} -17L${x} -31L${x + 6} -17`, '#ffe08a', 4)).join('')],
  sunglasses: [54, 24, L('M-26 -18H26', '#4d434a', 5) + R(-25, -20, 22, 18, '#4d434a', 7) + R(3, -20, 22, 18, '#4d434a', 7) + L('M-19 -14l6 -1M9 -14l6 -1', '#fff9', 3)],
  yarn: [40, 38, L('M12 -4Q24 4 27 -6', '#c96f8b', 3) + C(0, -19, 18, '#e58ba3') + L('M-15 -26Q0 -14 16 -26M-17 -18Q0 -4 17 -18M-9 -33Q2 -20 -4 -3M8 -34Q16 -18 6 -3', '#c96f8b', 2)],
  notebook: [38, 48, R(-17, -48, 36, 48, '#7f9fcf', 4) + R(-8, -38, 21, 12, '#fff', 2) + [-42, -33, -24, -15, -6].map(y => L(`M-20 ${y}H-13`, '#4d5a75', 3)).join('')],
  glove: [40, 44, P('M-14 0V-20Q-15 -40 -8 -40Q-3 -40 -3 -30Q-2 -44 4 -43Q9 -42 8 -28Q18 -34 18 -26Q14 -14 10 -9V0Z', '#77ab8b') + R(-16, -8, 28, 8, '#d9ecd9', 3)],
};

const wood = '#c9996f', wood2 = '#a97a54', light = '#e6c39c';
const shelf = (x, y, w) => R(x + 12, y + 8, 5, 10, wood2) + R(x + w - 17, y + 8, 5, 10, wood2) + R(x, y, w, 9, wood, 3);
const hook = (x, y) => C(x, y, 4, wood2);
const win = (x, y, w, h, c) => R(x - 6, y - 6, w + 12, h + 12, '#fffaf0', 6) + R(x, y, w, h, '#bfe3ea', 3) + C(x + w - 20, y + 20, 10, '#fff0b8') + O(x + 25, y + h - 22, 18, 7, '#fffc') + R(x + w / 2 - 2, y, 4, h, '#fffaf0') + R(x, y + h / 2 - 2, w, 4, '#fffaf0') + (c ? P(`M${x - 14} ${y - 12}H${x + 18}Q${x + 14} ${y + h * .6} ${x - 14} ${y + h + 12}Z`, c) + P(`M${x + w + 14} ${y - 12}H${x + w - 18}Q${x + w - 14} ${y + h * .6} ${x + w + 14} ${y + h + 12}Z`, c) + R(x - 20, y - 16, w + 40, 6, wood2, 3) : '');
const base = floor => `<rect width="360" height="480" style="fill:var(--wall)"/>` + R(0, 366, 360, 114, floor) + R(0, 358, 360, 10, '#fffaf0') + [400, 440].map(y => R(0, y, 360, 1.5, '#0001')).join('');

// slots: [objeto, x, y da base]
const ROOMS = [
  { name: 'Quarto', wall: '#f6d9cf', floor: '#dcb48c', bg: () => base('#dcb48c') + win(205, 65, 110, 110, '#f3b8a8') + shelf(25, 195, 145) + O(130, 440, 115, 24, '#f7e6d2') + O(130, 440, 98, 18, '#efcfc0')
      + R(312, 235, 18, 175, wood2, 6) + R(150, 330, 170, 55, light, 6) + R(145, 320, 175, 32, '#fffaf0', 12) + P('M145 335Q145 322 160 322H235Q245 345 235 392H150Q145 390 145 380Z', '#e9a49a') + R(152, 385, 10, 22, wood2, 3)
      + R(22, 335, 100, 8, wood2, 3) + R(28, 343, 88, 62, wood, 4) + R(36, 351, 72, 20, light, 3) + R(36, 376, 72, 20, light, 3) + C(72, 361, 3, wood2) + C(72, 386, 3, wood2) + hook(95, 64),
    slots: [['book1', 45, 195], ['book2', 61, 195], ['book3', 77, 195], ['plant', 135, 195], ['lamp', 50, 335], ['clock', 96, 335], ['frame2', 95, 122], ['pillow1', 282, 322], ['teddy', 195, 324], ['slippers', 130, 450]] },
  { name: 'Cozinha', wall: '#dfeadb', floor: '#e2c6a4', bg: () => base('#e2c6a4') + shelf(20, 190, 165) + shelf(230, 235, 110) + win(235, 50, 90, 90) + hook(205, 226)
      + R(0, 325, 360, 12, '#fff6ea', 2) + R(0, 337, 360, 105, '#8fb5a4') + [8, 88, 168].map(x => R(x, 347, 74, 86, '#a5c8b7', 5) + R(x + 27, 356, 20, 5, '#fff6ea', 2)).join('')
      + R(250, 337, 105, 105, '#6b6169', 4) + R(262, 365, 81, 60, '#3f383e', 5) + R(262, 353, 81, 5, '#d9d2d6', 2) + R(252, 322, 101, 5, '#4b4248', 2) + L('M112 325V292Q112 280 124 280T136 292', '#b9c3c6', 6) + R(90, 325, 65, 8, '#b9c3c6', 3),
    slots: [['mug1', 42, 190], ['mug2', 74, 190], ['mug3', 106, 190], ['plate1', 142, 190], ['plate2', 168, 190], ['pan1', 277, 322], ['pan2', 327, 322], ['spice1', 252, 235], ['spice2', 285, 235], ['spice3', 318, 235], ['fruit', 45, 325], ['soap', 172, 325], ['mitt', 205, 270]] },
  { name: 'Banheiro', wall: '#d3e8ea', floor: '#e8dccb', bg: () => base('#e8dccb') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => R(i * 40, 250, 38, 34, '#fff8', 3) + R(i * 40, 286, 38, 34, '#fff8', 3) + R(i * 40, 322, 38, 34, '#fff8', 3)).join('')
      + O(75, 145, 48, 62, wood) + O(75, 145, 41, 55, '#eefafa') + L('M55 130L78 105M62 150L95 114', '#fff', 5) + shelf(175, 125, 150)
      + L('M180 170H320', '#b9a48f', 6) + R(15, 285, 125, 14, '#fffdf8', 5) + R(22, 299, 111, 110, wood, 4) + R(30, 308, 45, 92, light, 4) + R(80, 308, 45, 92, light, 4) + C(70, 350, 3, wood2) + C(85, 350, 3, wood2) + L('M77 285V262H90', '#b9c3c6', 6)
      + R(158, 325, 196, 14, '#fffdf8', 7) + P('M166 337H346Q346 412 316 412H196Q166 412 166 337', '#fffdf8') + O(200, 414, 12, 6, '#d9b45b') + O(312, 414, 12, 6, '#d9b45b'),
    slots: [['roll1', 195, 125], ['roll2', 225, 125], ['plant', 295, 125], ['towel1', 215, 229], ['towel2', 285, 229], ['brush', 34, 285], ['soapbar', 116, 285], ['shampoo1', 182, 325], ['shampoo2', 208, 325], ['duck', 318, 325], ['mat', 235, 456]] },
  { name: 'Sala', wall: '#f5e3bd', floor: '#cfa27c', bg: () => base('#cfa27c') + shelf(20, 180, 130) + hook(205, 74) + hook(275, 74) + R(12, 325, 130, 9, wood2, 3) + R(18, 334, 118, 50, wood, 4) + R(26, 341, 48, 35, light, 3) + R(80, 341, 48, 35, light, 3)
      + O(190, 440, 165, 32, '#f7ead8') + O(190, 440, 145, 25, '#e7bfae') + R(163, 255, 150, 90, '#83ada9', 18) + R(150, 300, 26, 88, '#6e9a96', 12) + R(300, 300, 26, 88, '#6e9a96', 12) + R(170, 330, 136, 48, '#98c0bb', 8) + L('M238 332V376', '#83ada9', 3)
      + O(100, 418, 62, 9, wood) + L('M62 420L55 450M138 420L145 450', wood2, 6),
    slots: [['book1', 38, 180], ['book2', 54, 180], ['book4', 70, 180], ['plant', 122, 180], ['frame1', 205, 132], ['frame2', 275, 132], ['tv', 77, 325], ['cushion1', 197, 333], ['cushion2', 238, 333], ['cushion3', 280, 333], ['vase', 78, 415], ['remote', 126, 415], ['cat1', 245, 452], ['floorplant', 338, 392]] },
  { name: 'Escritório', wall: '#dcdcf0', floor: '#d8b48f', bg: () => base('#d8b48f') + shelf(20, 160, 190) + hook(280, 72) + win(240, 160, 85, 85) + R(15, 310, 275, 11, wood2, 3) + R(25, 321, 10, 105, wood) + R(200, 321, 80, 105, wood, 4) + [327, 360, 393].map(y => R(207, y, 66, 28, light, 3) + C(240, y + 14, 3, wood2)).join('')
      + O(110, 446, 75, 14, '#f3e3ee') + R(82, 330, 60, 50, '#e58b8b', 14) + R(76, 378, 72, 14, '#d97777', 7) + L('M112 392V430M88 438Q112 420 136 438', '#6b6169', 5),
    slots: [['book1', 38, 160], ['book2', 54, 160], ['book3', 70, 160], ['book4', 86, 160], ['globe', 140, 160], ['plant', 183, 160], ['wallclock', 280, 128], ['lamp', 40, 310], ['laptop', 110, 310], ['mug2', 168, 310], ['pencils', 206, 310], ['headphones', 254, 310], ['bin', 322, 432]] },
  { name: 'Varanda', wall: '#c9e6ee', floor: '#d9b089', top: '#c9996f', bg: () => `<rect width="360" height="480" style="fill:var(--wall)"/>` + C(292, 95, 26, '#fff0b8') + O(80, 130, 40, 13, '#fffa') + O(110, 120, 28, 12, '#fffa') + P('M0 300Q80 220 170 280T360 250V380H0Z', '#a9cf9e') + P('M0 330Q120 270 220 320T360 300V380H0Z', '#8dbb87') + R(0, 366, 360, 114, '#d9b089') + [385, 410, 440].map(y => R(0, y, 360, 2, '#0001')).join('')
      + [...Array(13)].map((_, i) => R(i * 30 - 3, 285, 6, 85, '#fffaf0')).join('') + R(0, 278, 360, 9, '#fffaf0', 3) + R(0, 362, 360, 8, '#fffaf0') + R(0, 0, 360, 34, wood) + R(0, 30, 360, 6, wood2) + hook(70, 40) + hook(290, 40)
      + L('M30 235V430M150 235V430', wood2, 7) + R(20, 240, 140, 8, wood, 3) + R(20, 325, 140, 8, wood, 3) + R(20, 408, 140, 8, wood, 3) + R(190, 372, 155, 12, wood, 4) + R(200, 322, 135, 12, wood, 4) + R(205, 322, 8, 105, wood2) + R(322, 322, 8, 105, wood2),
    slots: [['pot1', 60, 240], ['pot2', 120, 240], ['pot3', 60, 325], ['pot4', 120, 325], ['can', 90, 408], ['hang1', 70, 120], ['hang2', 290, 120], ['cushion1', 232, 372], ['cushion2', 300, 372], ['lantern', 180, 452], ['cat2', 278, 455]] },
  { name: 'Closet', wall: '#eedbe8', floor: '#d9b79a', bg: () => base('#d9b79a') + R(12, 80, 336, 335, wood2, 6) + R(20, 88, 320, 319, '#f8eadb', 3) + R(20, 135, 320, 9, wood) + L('M22 158H338', '#b9a48f', 5) + R(20, 262, 320, 9, wood) + R(20, 335, 320, 9, wood) + R(20, 344, 150, 63, light) + R(28, 352, 134, 47, '#f0d5b5', 4) + C(95, 375, 4, wood2) + O(180, 448, 120, 20, '#f6cdd3'),
    slots: [['hat1', 70, 135], ['hat2', 150, 135], ['jewels', 285, 135], ['shirt1', 60, 238], ['dress1', 135, 238], ['shirt2', 215, 238], ['dress2', 295, 238], ['bag1', 75, 335], ['bag2', 150, 335], ['shoes1', 235, 335], ['shoes2', 300, 335], ['shoes3', 255, 405]] },
  { name: 'Natal', wall: '#d3e0cf', floor: '#c4936c', bg: () => base('#c4936c') + win(25, 60, 90, 90, '#d9756b') + R(20, 235, 130, 12, wood2, 3) + R(28, 247, 114, 162, '#c77f69', 3) + [262, 285, 308, 331, 354, 377].map((y, i) => R(28, y, 114, 2, '#fff3') + R(i % 2 ? 60 : 85, y - 21, 2, 21, '#fff3')).join('') + P('M50 409V340Q50 315 85 315T120 340V409Z', '#4d3936') + P('M85 345Q112 375 98 402H72Q58 375 85 345', '#f3a546') + P('M85 367Q99 385 92 402H78Q71 385 85 367', '#ffe08a')
      + O(240, 440, 112, 26, '#d9756b') + O(240, 440, 98, 20, '#f7e6d2') + R(233, 385, 20, 42, wood2) + P('M243 105L292 205H194Z', '#6fa97b') + P('M243 165L313 290H173Z', '#5f9a70') + P('M243 235L330 395H156Z', '#518b63') + L('M208 195Q243 215 281 185M192 275Q245 300 299 260M178 365Q250 385 318 350', '#ffe9a8', 3),
    slots: [['star', 243, 118], ['bauble1', 240, 183], ['bauble2', 213, 256], ['bauble3', 270, 250], ['bauble4', 200, 340], ['candle', 45, 235], ['frame1', 85, 235], ['sock1', 52, 298], ['sock2', 116, 298], ['gift1', 180, 450], ['gift2', 238, 455], ['gift3', 296, 450], ['cat1', 72, 455]] },
  { name: 'Piquenique', wall: '#bfe4ee', floor: '#93c47f', bg: () => `<rect width="360" height="480" style="fill:var(--wall)"/>` + C(60, 60, 26, '#fff0b8') + O(170, 80, 40, 13, '#fffa') + P('M0 260Q90 180 190 240T360 210V480H0Z', '#a9d39a') + P('M0 320Q120 260 240 300T360 290V480H0Z', '#93c47f') + R(286, 180, 26, 165, wood2, 6) + [[300, 130, 62], [255, 160, 40], [340, 165, 42]].map(c => C(...c, '#6fae6d')).join('') + P('M60 345H300L345 465H15Z', '#f7e6e0') + [0, 1, 2, 3, 4].map(i => P(`M${84 + i * 48} 345h24L${81 + i * 66 - 2} 465h-33Z`, '#e98b86aa')).join('') + P('M47 380H313L325 412H35Z', '#e98b8666'),
    slots: [['melon', 95, 400], ['juice', 150, 395], ['juice', 180, 395], ['cupcake', 220, 400], ['donut', 270, 402], ['apple', 85, 448], ['banana', 140, 450], ['cat1', 215, 455], ['ball', 335, 340], ['sunglasses', 280, 448]] },
  { name: 'Praia', wall: '#c4e8f2', floor: '#f1d9a6', bg: () => `<rect width="360" height="480" style="fill:var(--wall)"/>` + C(295, 60, 28, '#fff0b8') + O(90, 70, 42, 13, '#fffb') + R(0, 190, 360, 130, '#5fb8c9') + L('M20 220q12 -8 24 0t24 0M200 240q12 -8 24 0t24 0M90 262q12 -8 24 0t24 0', '#fff9', 3) + P('M0 300Q60 280 120 300T240 300T360 295V480H0Z', '#fff8ec') + P('M0 310Q60 290 120 310T240 310T360 305V480H0Z', '#f1d9a6') + R(96, 170, 7, 230, wood2, 3) + P('M10 215Q20 120 100 115T190 215Q160 200 130 215Q100 200 70 215Q40 200 10 215', '#e87a6b') + P('M70 215Q70 140 100 115Q130 140 130 215Q100 200 70 215', '#fff4e0') + P('M150 360H320L345 440H165Z', '#77b7bf') + P('M185 360H215L230 440H195ZM255 360H285L308 440H273Z', '#fff8'),
    slots: [['bucket', 45, 400], ['shell', 60, 445], ['starfish', 115, 450], ['ball', 135, 385], ['flipflops', 325, 465], ['sunglasses', 210, 410], ['icecream', 260, 405]] },
];

// Cópias com outra cor, para a pilha ficar variada
function hue(svg, deg) {
  return svg.replace(/#([0-9a-f]{6})\b/gi, (m, h) => {
    const [r, g, b] = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
    const s = d && d / (1 - Math.abs(2 * l - 1)); if (s < .3 || l > .93) return m;
    const a = 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) + deg;
    const f = n => { const k = (n + a / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
    return '#' + f(0) + f(8) + f(4);
  });
}
const tint = (id, ...degs) => [id, ...degs.map(d => { const [w, h, a] = ITEMS[id], n = id + '~' + d; ITEMS[n] = [w, h, hue(a, d)]; return n; })];

// Tipos que as cestas pedem e os desenhos possíveis de cada um
const KINDS = {
  'Livro': ['book1', 'book2', 'book3', 'book4'], 'Vaso': ['pot1', 'pot2', 'pot3', 'pot4', 'plant'], 'Abajur': tint('lamp', 130, 300), 'Despertador': tint('clock', 170, 45),
  'Travesseiro': ['pillow1', 'pillow2'], 'Ursinho': tint('teddy', 320), 'Quadro': ['frame1', 'frame2'], 'Pantufa': tint('slippers', 200, 110), 'Caneca': ['mug1', 'mug2', 'mug3'],
  'Prato': ['plate1', 'plate2'], 'Panela': tint('pan1', 150, 210), 'Chaleira': tint('pan2', 170), 'Tempero': ['spice1', 'spice2', 'spice3'], 'Fruteira': ['fruit'], 'Detergente': tint('soap', 90, 290),
  'Luva': tint('mitt', 150, 220), 'Escova': tint('brush', 100), 'Sabonete': tint('soapbar', 130, 250), 'Toalha': ['towel1', 'towel2'], 'Xampu': ['shampoo1', 'shampoo2'], 'Patinho': ['duck'], 'Papel': ['roll1'],
  'Almofada': ['cushion1', 'cushion2', 'cushion3'], 'Flores': tint('vase', 150), 'Controle': ['remote'], 'Gatinho': ['cat1', 'cat2'], 'Notebook': ['laptop'], 'Lápis': tint('pencils', 120), 'Globo': ['globe'],
  'Relógio': ['wallclock'], 'Fone': tint('headphones', 200, 90), 'Caderno': tint('notebook', 140, 60), 'Regador': tint('can', 160), 'Lanterna': ['lantern'], 'Luva de jardim': tint('glove', 260),
  'Camisa': ['shirt1', 'shirt2'], 'Vestido': ['dress1', 'dress2'], 'Chapéu': ['hat1', 'hat2'], 'Sapato': ['shoes1', 'shoes2', 'shoes3'], 'Bolsa': ['bag1', 'bag2'], 'Joias': tint('jewels', 180),
  'Estrela': ['star'], 'Bolinha': ['bauble1', 'bauble2', 'bauble3', 'bauble4'], 'Presente': ['gift1', 'gift2', 'gift3'], 'Meia': ['sock1', 'sock2'], 'Vela': ['candle'], 'Novelo': tint('yarn', 200, 100),
  'Maçã': tint('apple', 90), 'Banana': ['banana'], 'Cupcake': tint('cupcake', 200), 'Sorvete': tint('icecream', 120), 'Rosquinha': tint('donut', 200, 60), 'Melancia': ['melon'], 'Suco': tint('juice', 310, 60),
  'Bola': ['ball'], 'Baldinho': tint('bucket', 180, 90), 'Concha': tint('shell', 260), 'Estrela-do-mar': tint('starfish', 320), 'Chinelo': tint('flipflops', 150, 230), 'Óculos': ['sunglasses'],
};
const kinds = {
  'Quarto': 'Livro,Despertador,Travesseiro,Ursinho,Pantufa,Abajur,Quadro,Vaso,Caneca,Novelo', 'Cozinha': 'Caneca,Prato,Panela,Chaleira,Tempero,Fruteira,Detergente,Luva,Maçã,Banana',
  'Banheiro': 'Escova,Sabonete,Toalha,Xampu,Patinho,Papel,Vaso,Vela,Pantufa,Joias', 'Sala': 'Livro,Quadro,Almofada,Flores,Controle,Gatinho,Vela,Caneca,Novelo,Abajur',
  'Escritório': 'Livro,Notebook,Lápis,Globo,Relógio,Fone,Caderno,Caneca,Vaso,Abajur', 'Varanda': 'Vaso,Regador,Lanterna,Luva de jardim,Almofada,Gatinho,Flores,Chapéu,Suco,Vela',
  'Closet': 'Camisa,Vestido,Chapéu,Sapato,Bolsa,Joias,Óculos,Pantufa,Meia,Toalha', 'Natal': 'Estrela,Bolinha,Presente,Meia,Vela,Ursinho,Quadro,Caneca,Cupcake,Novelo',
  'Piquenique': 'Maçã,Banana,Cupcake,Sorvete,Rosquinha,Melancia,Suco,Prato,Bola,Chapéu', 'Praia': 'Bola,Baldinho,Concha,Estrela-do-mar,Chinelo,Óculos,Sorvete,Chapéu,Toalha,Suco',
};
ROOMS.forEach(r => { r.kinds = kinds[r.name].split(','); });
