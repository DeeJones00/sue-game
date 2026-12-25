const $ = s => document.querySelector(s);
const KEY = 'cantinho-2';
let save = { level: 0, mid: null, sound: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

/* som */
let ac;
function tone(freq, t = 0, len = .15, type = 'sine', vol = .12) {
  if (!save.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + len);
  } catch { }
}
const sfx = {
  pop: () => tone(520, 0, .09, 'triangle'), tray: () => tone(330, 0, .1, 'triangle'), no: () => tone(180, 0, .16, 'triangle'),
  full: () => { tone(659); tone(988, .08, .25); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .4)),
};
const buzz = ms => navigator.vibrate && save.sound && navigator.vibrate(ms);

/* desenho */
const INK = '#5b3f3a';
const outlined = {};
function sprite(id) { // contorno: o mesmo desenho por baixo, com traço mais grosso
  if (!outlined[id]) {
    const a = ITEMS[id][2];
    const under = a.replace(/stroke="[^"]+" stroke-width="([\d.]+)"/g, (_, w) => `stroke="${INK}" stroke-width="${+w + 3.5}"`);
    outlined[id] = `<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">${under}</g>${a}`;
  }
  return outlined[id];
}
// objeto centrado em (0,0)
const centered = (id, z) => `<g transform="scale(${z}) translate(0,${ITEMS[id][1] / 2})">${sprite(id)}</g>`;
const tidy = r => [...r.slots].sort((a, b) => a[2] - b[2]).map(([id, x, y]) => `<g transform="translate(${x},${y})">${ITEMS[id][2]}</g>`).join('');

const roomDone = r => save.level >= (r + 1) * PER_ROOM;
function home() {
  level = null;
  $('#play').hidden = true; $('#home').hidden = false;
  $('#start').textContent = `Jogar fase ${save.level + 1}`;
  $('#progress').textContent = roomDone(ROOMS.length - 1) ? 'A casa inteira está arrumada! 💛 E ainda tem mais fases.' : 'Um cômodo de cada vez, no seu ritmo.';
  $('#rooms').innerHTML = ROOMS.map((r, i) => {
    const n = Math.max(0, Math.min(PER_ROOM, save.level - i * PER_ROOM)), open = save.level >= i * PER_ROOM;
    return `<button class="card${open ? '' : ' locked'}" data-i="${i}" ${open ? '' : 'disabled'}><svg viewBox="0 0 360 480" style="--wall:${r.wall}" aria-hidden="true">${r.bg()}${roomDone(i) ? tidy(r) : ''}</svg><span>${open ? '' : '🔒 '}${r.name}<small>${roomDone(i) ? 'Arrumado ✓' : `${n} de ${PER_ROOM}`}</small></span></button>`;
  }).join('');
}
$('#start').onclick = () => open(save.level);
$('#rooms').onclick = e => {
  const b = e.target.closest('.card'); if (!b) return;
  const i = +b.dataset.i; open(roomDone(i) ? i * PER_ROOM + (Math.random() * PER_ROOM | 0) : save.level);
};

/* partida */
let level = null, st, past, fills, msgTimer;
const svg = $('#stage');
const BX = k => 64 + k * 116, TX = i => 39 + i * 47, TY = 112;
function say(t, ms = 2600) { clearTimeout(msgTimer); $('#msg').textContent = t; if (t) msgTimer = setTimeout(() => $('#msg').textContent = '', ms); }

function open(n, fresh) {
  level = makeLevel(n); st = start(level); past = []; fills = 2;
  if (!fresh && save.mid && save.mid.n === n) ({ st, fills } = JSON.parse(JSON.stringify(save.mid)));
  const r = ROOMS[level.room];
  $('#home').hidden = true; $('#play').hidden = false; $('#panel').hidden = true; $('#tools').hidden = false;
  $('#title').textContent = `Fase ${n + 1}`;
  svg.style.setProperty('--wall', r.wall);
  svg.innerHTML = `<rect width="360" height="640" fill="${r.floor}"/><rect width="360" height="100" fill="${r.top || r.wall}"/><g transform="translate(0,90)">${r.bg()}<g id="tidy"></g></g>
    <rect id="wash" width="360" height="640" fill="#fff" opacity=".42"/><g id="pile"></g><g id="hud"></g><g id="fx" pointer-events="none"></g>`;
  draw();
  say(n === 0 && !past.length ? 'Toque nas coisas que as cestas pedem' : n === 1 ? 'O que está embaixo só sai depois do que está em cima' : '', 5000);
  check();
}
function drawPile() {
  $('#pile').innerHTML = st.left.map(i => { const o = level.items[i]; return `<g class="it" data-i="${i}" transform="translate(${o.x},${o.y}) rotate(${o.r * 57.3})">${centered(o.id, o.z)}</g>`; }).join('');
}
function drawHud() {
  $('#hud').innerHTML = st.baskets.map((b, k) => {
    const x = BX(k), body = `<path d="M-52 -26H52L45 38Q44 43 38 43H-38Q-44 43 -45 38Z"`;
    if (!b) return `<g transform="translate(${x},42)" opacity=".35">${body} fill="#d8a56c"/><text y="16" font-size="20">✓</text></g>`;
    const id = KINDS[b.kind][0], [w, h] = ITEMS[id];
    return `<g class="bk" transform="translate(${x},42)">${body} fill="#e3b57e" stroke="#8d6039" stroke-width="2.5"/>
      <path d="M-48 -8H48M-46 8H46M-44 24H44M-30 -24V41M-10 -24V41M10 -24V41M30 -24V41" stroke="#c99255" stroke-width="2" opacity=".55"/>
      <rect x="-55" y="-34" width="110" height="11" rx="5" fill="#c98f55" stroke="#8d6039" stroke-width="2.5"/>
      <rect x="-45" y="-18" width="90" height="56" rx="9" fill="#fffaf0"/><g transform="translate(-23,-2)">${centered(id, Math.min(30 / w, 27 / h))}</g>
      <text x="20" y="4" font-size="15">${b.have}/${b.need}</text><text y="31" font-size="${b.kind.length > 11 ? 11 : 13}">${b.kind}</text></g>`;
  }).join('') + `<rect x="9" y="90" width="342" height="45" rx="13" fill="#fffaf0" stroke="${st.tray.length >= 6 ? '#d9434e' : '#8d6039'}" stroke-width="2.5"/>`
    + Array.from({ length: TRAY_SIZE }, (_, i) => {
      const t = st.tray[i], slot = `<rect x="${TX(i) - 20}" y="${TY - 18}" width="40" height="36" rx="8" fill="#eedbc4"/>`;
      if (t === undefined) return slot;
      const id = level.items[t].id, [w, h] = ITEMS[id];
      return slot + `<g transform="translate(${TX(i)},${TY})">${centered(id, Math.min(34 / w, 31 / h))}</g>`;
    }).join('');
  $('#fill b').textContent = fills; $('#fill').disabled = !fills; $('#undo').disabled = !past.length;
}
const draw = () => { drawPile(); drawHud(); };
const node = i => $(`.it[data-i="${i}"]`);
function wiggle(i) {
  const g = node(i)?.firstElementChild; if (!g) return;
  const base = g.getAttribute('transform').replace(/translate\(0,([\d.]+)\)/, 'translate(0px,$1px)');
  g.animate([0, -9, 9, -6, 0].map(d => ({ transform: `rotate(${d}deg) ${base}` })), 330);
}
function sparkle(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), a = i / n * 6.283;
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 4); c.setAttribute('fill', ['#ffd45e', '#f19aa5', '#7fb3b8'][i % 3]);
    $('#fx').append(c);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * 45}px,${Math.sin(a) * 45}px)`, opacity: 0 }], { duration: 550, easing: 'ease-out' }).onfinish = () => c.remove();
  }
}
function fly(i, x, y, then) {
  const o = level.items[i], g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), current = level;
  g.innerHTML = centered(o.id, o.z); $('#fx').append(g);
  g.animate([{ transform: `translate(${o.x}px,${o.y}px) rotate(${o.r}rad) scale(1.15)` }, { transform: `translate(${x}px,${y}px) rotate(0rad) scale(.6)` }], { duration: 300, easing: 'ease-in-out' })
    .onfinish = () => { g.remove(); if (level === current && $("#panel").hidden) then(); };
}
function remember() { past.push({ st: clone(st), fills }); }
function changed() { save.mid = { n: level.n, st, fills }; persist(); }

function tap(i) {
  if (!$('#panel').hidden) return;
  const up = coversOf(level, st, i);
  if (up.length) { wiggle(i); up.forEach(wiggle); sfx.no(); say('Tem algo em cima. Tire primeiro o que balançou'); return; }
  remember();
  const to = take(level, st, i);
  if (!to) { past.pop(); wiggle(i); sfx.no(); say('A bandeja está cheia. Pegue algo que as cestas pedem'); return; }
  changed(); node(i).remove(); say('');
  to.basket >= 0 ? sfx.pop() : sfx.tray(); buzz(10);
  fly(i, to.basket >= 0 ? BX(to.basket) : TX(to.tray), to.basket >= 0 ? 40 : TY, () => {
    drawHud();
    if (to.full) { sfx.full(); buzz(20); sparkle(BX(to.basket), 42); }
    check();
  });
}
svg.onpointerdown = e => {
  if (!level) return;
  const it = e.target.closest('.it');
  if (it) return tap(+it.dataset.i);
  // toque perto de um objeto fino também vale
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(svg.getScreenCTM().inverse()); if (q.y < 140) return;
  const near = st.left.map(i => [Math.hypot(level.items[i].x - q.x, level.items[i].y - q.y), i]).sort((a, b) => a[0] - b[0])[0];
  if (near && near[0] < 28) tap(near[1]);
};

function panel(title, text, main, onMain, alt, onAlt) {
  $('#panel h2').textContent = title; $('#panel p').textContent = text;
  $('#main').textContent = main; $('#main').onclick = onMain; $('#alt').textContent = alt; $('#alt').onclick = onAlt;
  $('#panel').hidden = false; $('#tools').hidden = true; say('');
}
function check() {
  if (!$('#panel').hidden) return;
  const n = level.n;
  if (won(st)) {
    const first = n === save.level; if (first) save.level++;
    save.mid = null; persist(); sfx.win(); buzz([20, 60, 20]);
    $('#tidy').innerHTML = tidy(ROOMS[level.room]); $('#wash').remove(); $('#hud').innerHTML = '';
    $('#tidy').animate([{ opacity: 0 }, { opacity: 1 }], 700);
    for (let i = 0; i < 7; i++) sparkle(40 + Math.random() * 280, 120 + Math.random() * 400, 9);
    const end = first && save.level % PER_ROOM === 0;
    panel(end ? `${ROOMS[level.room].name}: tudo arrumado! 💛` : 'Que capricho! ✨', end ? `Próximo cômodo: ${ROOMS[roomOf(save.level)].name}` : 'Tudo voltou para o lugar.', 'Próxima fase', () => open(n + 1), 'Ver a casa', home);
  } else if (stuck(level, st)) {
    sfx.no();
    panel('A bandeja encheu', 'Sem problema: volte algumas jogadas ou comece de novo.', 'Voltar 3 jogadas', () => { $('#panel').hidden = true; $('#tools').hidden = false; undo(3); }, 'Recomeçar', () => open(n, true));
    if (!past.length) $('#main').onclick = () => open(n, true);
  }
}
function undo(k = 1) {
  let p; while (k-- && past.length) p = past.pop();
  if (p) { ({ st, fills } = p); changed(); draw(); sfx.pop(); }
}
$('#undo').onclick = () => undo();
$('#hint').onclick = () => {
  const i = suggest(level, st); if (i === undefined || i === null) return;
  const o = level.items[i]; wiggle(i); sparkle(o.x, o.y, 10); sfx.pop();
};
$('#fill').onclick = () => {
  const k = st.baskets.map((b, k) => [b ? b.need - b.have : 99, k]).sort((a, b) => a[0] - b[0])[0][1], b = st.baskets[k];
  if (!b || !fills) return;
  remember(); fills--;
  const got = st.left.filter(i => level.items[i].kind === b.kind).slice(-(b.need - b.have));
  got.forEach(i => { take(level, st, i); node(i).remove(); });
  changed(); sfx.pop();
  got.forEach((i, j) => fly(i, BX(k), 40, () => { if (j) return; drawHud(); sfx.full(); sparkle(BX(k), 42); check(); }));
};
$('#restart').onclick = () => open(level.n, true);
$('#back').onclick = home;
const mute = () => { $('#sound').textContent = save.sound ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', save.sound); };
$('#sound').onclick = () => { save.sound = !save.sound; persist(); mute(); sfx.pop(); };

/* instalação */
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let installPrompt;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; $('#install').hidden = false; });
addEventListener('appinstalled', () => { $('#install').hidden = true; });
$('#install').onclick = async () => { if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; $('#install').hidden = true; } };
$('#ios').hidden = installed || !/iPhone|iPad|iPod/.test(navigator.userAgent);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

mute(); home();
