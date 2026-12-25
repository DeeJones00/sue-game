// A casa em corte: 4 andares com 2 cômodos e, embaixo, o quintal e a praia. Medidas em 400x1250.
const HOUSE_H = 1250, WHERE = [0, 6, 2, 3, 4, 7, 1, 5]; // posição de cada um dos 8 cômodos internos
const CELLS = ROOMS.map((_, i) => i < 8 ? { x: [32, 204][WHERE[i] % 2], y: 206 + (WHERE[i] >> 1) * 156, w: 164, h: 142 } : { x: 32, y: 892 + (i - 8) * 172, w: 336, h: 150 });

function houseSvg(state, level) { // state(i): 'ok' | 'now' | 'lock'
  const O = '#5b3550', cloud = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" fill="#fff"><circle cx="-22" r="15"/><circle r="22" cy="-6"/><circle cx="24" r="16"/><rect x="-36" y="-2" width="76" height="17" rx="8"/></g>`;
  const bush = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})" stroke="#2f7a3c" stroke-width="2.5" fill="${c}"><circle cx="-18" cy="2" r="15"/><circle cx="18" cy="2" r="15"/><circle cy="-8" r="19"/><path d="M-6 -16q5 -6 12 -2" stroke="#c9f0a0" fill="none" stroke-width="3" stroke-linecap="round"/></g>`;
  let tiles = '';
  for (let r = 0; r < 7; r++) for (let k = 0; k < 12; k++) tiles += `<path d="M${k * 40 - 20 + r % 2 * 20} ${64 + r * 20}h40v10q-20 18 -40 0z" fill="${(r + k) % 3 ? '#4f93ee' : '#6aa8f7'}" stroke="#2b62b8" stroke-width="1.5"/>`;
  const cells = CELLS.map((c, i) => {
    const s = state(i), n = Math.max(0, Math.min(PER_ROOM, level - i * PER_ROOM)), cx = c.x + c.w / 2, by = c.y + c.h;
    return `<g class="cell" data-i="${i}" role="button" aria-label="${ROOMS[i].name}"><svg x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" viewBox="0 0 ${c.w} ${c.h}"><image href="rooms/${i}-${{ ok: 'mini', now: 'mess', lock: 'lock' }[s]}.webp" width="${c.w}" height="${c.h}" preserveAspectRatio="xMidYMid slice"/></svg>
      <rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="5" fill="none" stroke="${s === 'now' ? '#ffc93a' : O}" stroke-width="${s === 'now' ? 6 : 3.5}"/>
      ${s === 'lock' ? `<g transform="translate(${cx},${c.y + c.h / 2 - 8})"><path d="M-11 -4V-13a11 11 0 0122 0V-4" fill="none" stroke="#3b4260" stroke-width="10"/><path d="M-11 -4V-13a11 11 0 0122 0V-4" fill="none" stroke="#dfe5f2" stroke-width="5"/><rect x="-19" y="-6" width="38" height="30" rx="7" fill="#ffc93a" stroke="#3b4260" stroke-width="3"/><circle cy="7" r="4.500" fill="#3b4260"/><rect x="-2" y="7" width="4" height="9" rx="2" fill="#3b4260"/></g>` : ''}
      ${s === 'now' ? `<image href="sprites/gato-sentado.webp" x="${c.x + c.w - 56}" y="${by - 76}" width="52" height="66"/>` : ''}
      <rect x="${cx - 62}" y="${by - 13}" width="124" height="25" rx="12" fill="${s === 'lock' ? '#8b93ab' : s === 'ok' ? '#35a853' : '#2478ee'}" stroke="${s === 'lock' ? '#4a5168' : s === 'ok' ? '#17632d' : '#123a91'}" stroke-width="2.5"/>
      <text x="${cx}" y="${by + 4.500}" font-size="13.500" style="stroke:${s === 'lock' ? '#4a5168' : s === 'ok' ? '#17632d' : '#123a91'}">${ROOMS[i].name}${s === 'ok' ? ' ✓' : s === 'now' ? ` ${n}/${PER_ROOM}` : ''}</text></g>`;
  }).join('');
  return `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5fb4f8"/><stop offset=".6" stop-color="#c8eefe"/></linearGradient><clipPath id="roof"><path d="M200 34L396 196H4Z"/></clipPath></defs>
    <rect y="-400" width="400" height="${HOUSE_H + 400}" fill="#5fb4f8"/><rect width="400" height="900" fill="url(#sky)"/>${cloud(64, 56, .9)}${cloud(345, 92, .7)}${cloud(20, 150, .5)}
    <path d="M0 790Q100 760 200 790T400 780V${HOUSE_H}H0Z" fill="#7fce5a"/>${bush(8, 800, 1.2, '#5cb548')}${bush(394, 796, 1.3, '#6cc652')}
    <rect x="286" y="46" width="38" height="90" fill="#d4725a" stroke="${O}" stroke-width="3.500"/><rect x="280" y="38" width="50" height="14" rx="3" fill="#f0a184" stroke="${O}" stroke-width="3.500"/>
    <rect x="20" y="180" width="360" height="650" fill="#ffe9c7" stroke="${O}" stroke-width="4"/>
    ${[0, 1, 2, 3].map(k => `<rect x="20" y="${348 + k * 156}" width="360" height="14" fill="#e0a06a" stroke="${O}" stroke-width="2.500"/>`).join('')}<rect x="194" y="200" width="12" height="620" fill="#f3cf9f" stroke="${O}" stroke-width="2"/>
    <g clip-path="url(#roof)"><rect width="400" height="200" fill="#4f93ee"/>${tiles}</g><path d="M200 34L396 196H4Z" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M200 26L398 190" stroke="#ffe9c7" stroke-width="9" stroke-linecap="round"/><path d="M200 26L2 190" stroke="#fff6e4" stroke-width="9" stroke-linecap="round"/>
    <circle cx="200" cy="128" r="31" fill="#fff6e4" stroke="${O}" stroke-width="3.500"/><circle cx="200" cy="128" r="23" fill="#ffd97a" stroke="${O}" stroke-width="2.500"/><path d="M200 105V151M177 128H223" stroke="#fff6e4" stroke-width="5"/>
    <rect x="10" y="822" width="380" height="16" rx="4" fill="#b98a6a" stroke="${O}" stroke-width="3.500"/><path d="M170 838H230L250 892H150Z" fill="#f3dcb0" stroke="#c9a56c" stroke-width="2.500"/>
    ${Array.from({ length: 14 }, (_, k) => k > 4 && k < 9 ? '' : `<path d="M${k * 30 - 6} 884V856l8 -9 8 9V884Z" fill="#fff" stroke="#8c9bb8" stroke-width="2"/>`).join('')}
    <path d="M0 1052Q100 1040 200 1052T400 1050V${HOUSE_H}H0Z" fill="#ffdf9b"/>${bush(24, 1050, .8, '#5cb548')}${bush(378, 1052, .8, '#6cc652')}${cells}`;
}
