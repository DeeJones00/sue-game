// O gatinho da casa: Scottish Straight de pelo curto, cor blue. Desenho próprio, em 256x256.
const INK = '#37343d', TAIL = '#5a565f';
const defs = `<defs>
<radialGradient id="h" cx=".45" cy=".2" r=".9"><stop stop-color="#a5a2aa"/><stop offset=".45" stop-color="#7f7c85"/><stop offset="1" stop-color="#56525c"/></radialGradient>
<radialGradient id="b" cx=".4" cy=".2" r=".95"><stop stop-color="#918e97"/><stop offset=".5" stop-color="#736f79"/><stop offset="1" stop-color="#4d4953"/></radialGradient>
<radialGradient id="m" cx=".5" cy=".2" r=".85"><stop stop-color="#b9b6bd"/><stop offset="1" stop-color="#85818b"/></radialGradient>
<radialGradient id="p" cx=".5" cy=".2" r=".85"><stop stop-color="#918d97"/><stop offset="1" stop-color="#625e68"/></radialGradient>
<radialGradient id="e" cx=".5" cy=".5" r=".5"><stop offset=".4" stop-color="#cfc95a"/><stop offset=".68" stop-color="#f7c548"/><stop offset="1" stop-color="#d98a22"/></radialGradient>
<clipPath id="lid"><path d="M-24 -3Q0 -7 24 1V24H-24Z"/></clipPath><clipPath id="lid2"><path d="M-24 1Q0 -7 24 -3V24H-24Z"/></clipPath></defs>`;
const line = (d, w = 3, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval = (x, y, a, b, f = 'url(#b)', t = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="2.5" transform="rotate(${t} ${x} ${y})"/>`;
const paw = (x, y, t = 0, s = 1) => `<g transform="translate(${x},${y}) rotate(${t}) scale(${s})"><ellipse rx="20" ry="14" fill="url(#p)" stroke="${INK}" stroke-width="2.5"/>${line('M-7 3v8M6 3v8', 2.5)}</g>`;
const tail = (d, w = 30) => line(d, w + 5) + line(d, w, TAIL) + line(d, w * .3, '#75717b');
const fur = ds => `<g opacity=".5">${line(ds, 2.2, '#b4b1b9')}</g>`;

function head(x, y, s, mood, tilt = 0) {
  // orelhas afastadas, abertas para os lados e escuras por dentro
  const ear = k => `<g transform="scale(${k},1)"><path d="M-73 -12Q-92 -50 -87 -70Q-83 -80 -72 -75Q-44 -66 -26 -50Z" fill="url(#h)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-70 -28Q-83 -53 -79 -65Q-60 -61 -43 -48Z" fill="#4a434c"/><path d="M-66 -34Q-74 -50 -73 -58Q-62 -54 -54 -48Z" fill="#76656f"/></g>`;
  const iris = (dy = 0, slim = 7.5) => `<circle r="20.5" fill="#1f1c22"/><circle r="17.5" fill="url(#e)"/><path d="M0 ${dy - 11}Q${slim + 3} ${dy - 5} ${slim} ${dy + 2}Q${slim * .5} ${dy + 9} 0 ${dy + 12}Q${-slim * .5} ${dy + 9} ${-slim} ${dy + 2}Q${-slim - 3} ${dy - 5} 0 ${dy - 11}Z" fill="#17151b"/><circle cx="-6" cy="${dy - 6}" r="4.500" fill="#fff"/><circle cx="7" cy="${dy + 5}" r="2" fill="#fff" opacity=".8"/>`;
  const eye = k => {
    const X = k * 33;
    if (mood === 'open') return `<g transform="translate(${X},-4)">${iris()}</g>`;
    if (mood === 'bored') return `<g transform="translate(${X},-3)"><g clip-path="url(#${k < 0 ? 'lid' : 'lid2'})">${iris(5, 5)}</g>${line(k < 0 ? 'M-21 -2Q0 -8 21 1' : 'M-21 1Q0 -8 21 -2', 5.5, '#1f1c22')}</g>`;
    return line(mood === 'happy' ? `M${X - 15} 2q15 -20 30 0` : `M${X - 15} -4q15 14 30 0`, 5.5, '#1f1c22');
  };
  const dots = [[-22, 27], [-15, 31], [-26, 34], [-18, 37]].flatMap(([a, b]) => [[a, b], [-a, b]]).map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.700" fill="#37343d"/>`).join('');
  return `<g transform="translate(${x},${y}) rotate(${tilt}) scale(${s})">${ear(1)}${ear(-1)}
    <path d="M0 -57C42 -59 72 -36 78 0C84 38 50 59 0 59C-50 59 -84 38 -78 0C-72 -36 -42 -59 0 -57Z" fill="url(#h)" stroke="${INK}" stroke-width="3"/>
    <g opacity=".3">${line('M-13 -50v15M0 -52v18M13 -50v15', 4, '#4a4650')}</g>${fur('M-70 10l-5 5M-68 20l-5 6M70 10l5 5M68 20l5 6M-50 44l-3 6M50 44l3 6')}
    <path d="M-9 12Q-7 -16 0 -18Q7 -16 9 12Z" fill="#b9b6bd" opacity=".55"/>${eye(-1)}${eye(1)}
    <ellipse cx="0" cy="43" rx="17" ry="11" fill="#85818b"/><ellipse cx="-16" cy="31" rx="21" ry="15" fill="url(#m)"/><ellipse cx="16" cy="31" rx="21" ry="15" fill="url(#m)"/>${dots}
    ${mood === 'happy' ? `<path d="M-9 36Q0 55 9 36Z" fill="#c9596c" stroke="${INK}" stroke-width="2.500"/>` : ''}
    <path d="M-10 14Q0 11 10 14Q9 23 0 27Q-9 23 -10 14Z" fill="#2f2a33" stroke="#231f27" stroke-width="1.500"/><ellipse cx="-3" cy="16.500" rx="4" ry="1.500" fill="#fff" opacity=".35"/>
    ${line(mood === 'bored' ? 'M0 27v7M0 34q-9 1 -15 7M0 34q9 1 15 7' : 'M0 27v6M0 33q-7 9 -16 4M0 33q7 9 16 4', 2.6)}
    ${line('M-34 27Q-54 21 -74 22M-34 32Q-54 32 -71 37M-32 37Q-48 41 -61 48M34 27Q54 21 74 22M34 32Q54 32 71 37M32 37Q48 41 61 48', 1.8, '#f2f1f4')}</g>`;
}
const svg = s => `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">${defs}${s}</svg>`;
// corpo sentado: peito largo e rabo grosso enrolado na frente das patas
const body = wave => `<path d="M80 120C44 146 38 200 54 228Q62 244 92 244H172Q206 242 208 212C210 172 200 138 172 120Z" fill="url(#b)" stroke="${INK}" stroke-width="3"/><ellipse cx="124" cy="166" rx="38" ry="30" fill="#a5a2aa" opacity=".4"/>${line('M170 178Q196 186 190 222', 2.5)}`
  + fur('M96 160l-4 8M112 170l-3 8M136 170l3 8M152 160l4 8M190 160l4 8M62 180l-3 8') + line(wave ? 'M106 196V230' : 'M96 192V226M126 200V230M154 192V226', 2.5) + tail('M196 220Q180 246 138 240') + paw(94, 236) + (wave ? '' : paw(126, 238, 0, .95));

module.exports = {
  'gato-sentado': svg(body() + head(126, 86, .98, 'open')),
  'gato-julgando': svg(body() + head(126, 92, .98, 'bored', -4)),
  'gato-feliz': svg(body(true) + oval(196, 148, 17, 38, 'url(#b)', 28) + head(120, 88, .96, 'happy', -5) + paw(214, 114, 24, 1.1)),
  'gato-dormindo': svg(oval(142, 160, 98, 64) + fur('M160 110l8 5M180 116l8 6M198 130l7 7M150 124l8 4M172 132l8 5') + oval(188, 178, 42, 38) + tail('M220 192Q196 232 122 220') + head(86, 150, .8, 'sleep', -8) + paw(84, 208, 6)),
  'gato-brincando': svg(tail('M196 198Q242 206 234 160', 25) + oval(150, 176, 76, 54, 'url(#b)', 6) + `<ellipse cx="156" cy="164" rx="46" ry="31" fill="#a5a2aa" opacity=".6"/>` + fur('M136 160l5 7M156 154l5 7M176 160l5 7M150 176l5 7')
    + oval(202, 134, 16, 32, 'url(#b)', 24) + paw(214, 106, 24) + oval(158, 122, 15, 32, 'url(#b)', -8) + paw(153, 92, -8) + head(84, 146, .82, 'open', -14) + oval(124, 204, 26, 14, 'url(#b)', 8) + paw(144, 210, 8, .95)),
};
