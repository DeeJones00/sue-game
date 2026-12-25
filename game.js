const $ = s => document.querySelector(s);
const KEY = 'cantinho-2', V = 5; // V muda quando a criação das fases muda
let save = { level: 0, mid: null, sound: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

/* iPhone: sem zoom de dois toques/pinça e sem menu ao segurar */
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
$('#stage').addEventListener('touchstart', e => e.preventDefault(), { passive: false });

/* som (o iPhone só libera o áudio depois de um toque completo) */
let ac;
function unlock() {
  if (!save.sound) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { }
}
document.addEventListener('touchend', unlock); document.addEventListener('click', unlock);
function tone(freq, t = 0, len = .15, type = 'sine', vol = .12) {
  if (!save.sound || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), when = ac.currentTime + t;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(.001, when + len);
  o.connect(g).connect(ac.destination); o.start(when); o.stop(when + len);
}
const sfx = {
  pop: () => tone(520, 0, .09, 'triangle'), tray: () => tone(330, 0, .1, 'triangle'), no: () => tone(180, 0, .16, 'triangle'),
  full: () => { tone(659); tone(988, .08, .25); }, win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .4)),
};

/* imagens */
const loaded = {};
const load = src => loaded[src] = loaded[src] || new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { delete loaded[src]; ok(null); }; im.src = src; });
const spriteUrl = id => `sprites/${id}.webp`;
const picture = (id, w, h) => `<image href="${spriteUrl(id)}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/>`;
const fit = (id, s) => { const [w, h] = SPRITES[id], z = s / Math.max(w, h); return picture(id, w * z, h * z); };

/* tela inicial */
const roomDone = r => save.level >= (r + 1) * PER_ROOM;
function show(id) { for (const m of ['home', 'house', 'room', 'play']) $('#' + m).hidden = m !== id; closePanel(); $('#gear').hidden = id === 'house' || id === 'room'; }
function home() {
  level = null; opening++; show('home');
  const r = roomOf(save.level);
  $('#hero').style.backgroundImage = `url(rooms/${r}-ok.webp)`;
  $('#start').textContent = `Fase ${save.level + 1}`;
  $('#next b').textContent = ROOMS[r].name; $('#next i').style.setProperty('--p', save.level % PER_ROOM / PER_ROOM * 100 + '%');
}
$('#start').onclick = () => open(save.level);
$('#tour').onclick = () => house();

/* a casa: rolar, tocar num cômodo para entrar e passar de um para o outro */
const roomState = i => roomDone(i) ? 'ok' : save.level >= i * PER_ROOM ? 'now' : 'lock';
let inside = 0;
function house(i = roomOf(save.level)) {
  level = null; opening++; show('house');
  $('#plan').innerHTML = houseSvg(roomState, save.level);
  $('#go button').textContent = `Jogar fase ${save.level + 1}`;
  const c = CELLS[i], box = $('#scroll'); box.scrollTop = (c.y + c.h / 2) * box.clientWidth / 400 - box.clientHeight / 2 + 30;
}
function visit(i, from) { // from: 'zoom' ao entrar, 1 ou -1 ao passar para o lado
  const s = roomState(i), n = s === 'now' ? save.level : i * PER_ROOM, ticket = ++opening;
  inside = i; show('room'); $('#room').classList.toggle('lock', s === 'lock');
  $('#view').innerHTML = `<image href="rooms/${i}${s === 'ok' ? '-ok' : ''}.webp" width="400" height="800"/>` + (s === 'ok' ? '' : (() => {
    const L = makeLevel(n), left = save.mid && save.mid.n === n && save.mid.v === V ? save.mid.st.left : L.items.keys();
    return [...left].map(k => { const o = L.items[k]; return `<g transform="translate(${o.x},${o.y - 60}) rotate(${o.r * 57.3})">${picture(o.id, o.w, o.h)}</g>`; }).join('');
  })());
  $('#room h2').textContent = ROOMS[i].name;
  $('#room p').textContent = s === 'ok' ? 'Tudo arrumado ✓' : s === 'now' ? `${save.level % PER_ROOM} de ${PER_ROOM} fases` : `Arrume antes: ${ROOMS[i - 1].name}`;
  const b = $('#room section button'), current = roomOf(save.level) === i; b.hidden = s === 'lock';
  b.textContent = current ? `Jogar fase ${save.level + 1}` : 'Jogar de novo';
  b.onclick = () => open(current ? save.level : i * PER_ROOM + (Math.random() * PER_ROOM | 0));
  $('#prev').hidden = i === 0; $('#succ').hidden = i === ROOMS.length - 1;
  if (from === 'zoom') { // a câmera sai do cômodo na casa e chega à tela cheia
    const q = zoomFrom, W = innerWidth, H = innerHeight;
    $('#room').animate([{ transform: `translate(${q.x + q.width / 2 - W / 2}px,${q.y + q.height / 2 - H / 2}px) scale(${q.width / $('#room').clientWidth})`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
  } else if (from) $('#view').animate([{ transform: `translateX(${from * 100}%)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
}
let zoomFrom;
$('#plan').onclick = e => { const c = e.target.closest('.cell'); if (!c) return; zoomFrom = c.querySelector('rect').getBoundingClientRect(); sfx.pop(); visit(+c.dataset.i, 'zoom'); };
const step = d => { const i = inside + d; if (i >= 0 && i < ROOMS.length) { sfx.pop(); visit(i, d); } };
$('#prev').onclick = () => step(-1); $('#succ').onclick = () => step(1);
$('#out').onclick = () => house(inside); $('#leave').onclick = home; $('#go button').onclick = () => open(save.level);
let swipeX = null;
$('#view').addEventListener('pointerdown', e => { swipeX = e.clientX; });
addEventListener('pointerup', e => { if (swipeX === null) return; const d = e.clientX - swipeX; swipeX = null; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); });
addEventListener('pointercancel', () => { swipeX = null; });

/* partida */
const HELP = { undo: 3, hint: 3, fill: 1 }; // ajudas por fase
let level = null, st, past, uses, msgTimer, opening = 0;
const svg = $('#stage');
// O cenário tem 400x800 e fica preso embaixo; hudY é o topo das caixas
let hudY = 0;
const BX = k => 84 + k * 116, TX = i => 56 + i * 48, BY = () => hudY + 58, TY = () => hudY + 127;
function layout() {
  const w = svg.clientWidth, h = svg.clientHeight; if (!w) return;
  let W = 360, H = 360 * h / w; if (H < 660) { H = 660; W = H * w / h; } if (H > 800) { H = 800; W = H * w / h; }
  svg.setAttribute('viewBox', `${200 - W / 2} ${800 - H} ${W} ${H}`);
  hudY = 800 - H + $('#top').offsetHeight * H / h;
  $('#msg').style.top = (TY() + 32 - 800 + H) * h / H + 'px';
  if (level && !won(st)) drawHud();
}
addEventListener('resize', layout);
function say(t, ms = 2600) { clearTimeout(msgTimer); $('#msg').textContent = t; if (t) msgTimer = setTimeout(() => $('#msg').textContent = '', ms); }

const DEFS = `<defs><linearGradient id="gb" x2="0" y2="1"><stop stop-color="#6eb4fb"/><stop offset="1" stop-color="#4589ee"/></linearGradient><linearGradient id="gr" x2="0" y2="1"><stop stop-color="#3f9bff"/><stop offset="1" stop-color="#1b6cf0"/></linearGradient><linearGradient id="gy" x2="0" y2="1"><stop stop-color="#ffdc4f"/><stop offset="1" stop-color="#ffa514"/></linearGradient></defs>`;
async function open(n, fresh) {
  const ticket = ++opening, L = makeLevel(n);
  const ids = [...new Set(L.items.map(o => o.id))];
  await Promise.all([load(`rooms/${L.room}.webp`), load(`rooms/${L.room}-ok.webp`), ...ids.map(id => load(spriteUrl(id)))]);
  if (ticket !== opening) return;
  level = L; st = start(L); past = []; uses = { ...HELP };
  if (!fresh && save.mid && save.mid.n === n && save.mid.v === V) ({ st, uses } = JSON.parse(JSON.stringify(save.mid)));
  show('play');
  $('#title').textContent = `Fase ${n + 1}`;
  svg.innerHTML = `${DEFS}<image href="rooms/${L.room}.webp" width="400" height="800"/><g id="pile"></g><g id="hud"></g><g id="fx"></g>`;
  drawPile(); layout();
  say(n === 0 ? 'Toque nos objetos que as caixas pedem' : n === 1 ? 'O que está embaixo só sai depois do que está em cima' : '', 5000);
  check();
}
function drawPile() {
  $('#pile').innerHTML = st.left.map(i => { const o = level.items[i]; return `<g data-i="${i}" transform="translate(${o.x},${o.y}) rotate(${o.r * 57.3})"><g>${picture(o.id, o.w, o.h)}</g></g>`; }).join('');
}
function label(t) { // uma ou duas linhas
  const w = t.split(' '), two = t.length > 9 && w.length > 1, cut = w.length > 2 ? w.length - (w[w.length - 1].length > 7 ? 1 : 2) + (w.length > 3 ? 1 : 0) : 1;
  const rows = two ? [w.slice(0, cut).join(' '), w.slice(cut).join(' ')] : [t], big = Math.max(...rows.map(r => r.length));
  return rows.map((r, i) => `<text y="${two ? i * 16 - 5 : 4}" font-size="${big > 11 ? 13.5 : 15.5}">${r}</text>`).join('');
}
function drawHud(fresh) {
  $('#hud').innerHTML = st.baskets.map((b, k) => {
    const x = BX(k), y = BY();
    if (!b) return `<g transform="translate(${x},${y})" opacity=".75"><path d="M-49 -22H49L45 34Q44 38 40 38H-40Q-44 38 -45 34Z" fill="#7f97dc" stroke="#30489c" stroke-width="2.5"/><rect x="-54" y="-32" width="108" height="15" rx="5" fill="#9db2ec" stroke="#30489c" stroke-width="2.5"/><path d="M-12 8l9 9 16 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return `<g transform="translate(${x},${y})"><g class="bin" data-k="${k}">${uses.fill ? `<g data-fill="${k}"><rect x="-37" y="-55" width="74" height="30" rx="8" fill="#1b6cf0" stroke="#123a91" stroke-width="2.5"/><rect x="-32" y="-51" width="64" height="19" rx="6" fill="url(#gy)" stroke="#8f4a0c" stroke-width="1.5"/><text y="-37" font-size="12" style="stroke:#8f4a0c;stroke-width:2.6">Encher</text></g>` : ''}
      <path d="M-50 -24H50L46 34Q45 39 40 39H-40Q-45 39 -46 34Z" fill="url(#gb)" stroke="#123a91" stroke-width="2.5"/><path d="M-45 -14L-41 34M45 -14L41 34" stroke="#2f7bea" stroke-width="5"/>
      <rect x="-54" y="-33" width="108" height="19" rx="6" fill="url(#gr)" stroke="#123a91" stroke-width="2.5"/><rect x="-47" y="-29" width="94" height="6" rx="2" fill="#0f3f9e"/><path d="M-48 -18H48" stroke="#8cc8ff" stroke-width="2" stroke-linecap="round"/>
      <path d="M-26 39V30Q-26 24 -20 24H20Q26 24 26 30V39Z" fill="#2f7bea" stroke="#1a5fd0" stroke-width="1.5"/><g transform="translate(0,1)">${label(b.kind)}</g><text y="36" font-size="13.5">${b.have}/${b.need}</text></g></g>`;
  }).join('') + `<g transform="translate(0,${TY()})"><rect x="28" y="-21" width="344" height="43" rx="13" fill="#f6e9e4" stroke="#123a91" stroke-width="6"/><rect x="28" y="-21" width="344" height="43" rx="13" fill="none" stroke="${st.tray.length > 5 ? '#ff4f5e' : '#3f9bff'}" stroke-width="3"/>`
    + Array.from({ length: TRAY_SIZE }, (_, i) => { const t = st.tray[i]; return `<g transform="translate(${TX(i)},0)"><rect x="-19" y="-17" width="38" height="35" rx="7" fill="#e6c9c5" stroke="#c9a3a2" stroke-width="1.5"/>${t === undefined ? '' : fit(level.items[t].id, 33)}</g>`; }).join('') + '</g>';
  $('#undo').disabled = !past.length || !uses.undo; $('#hint').disabled = !uses.hint;
  $('#undo b').textContent = uses.undo; $('#hint b').textContent = uses.hint;
  if (fresh >= 0) $(`.bin[data-k="${fresh}"]`)?.animate([{ transform: 'translateY(-24px) scale(.7)', opacity: 0 }, { transform: 'translateY(4px) scale(1.05)', opacity: 1, offset: .7 }, { transform: 'none' }], 320);
}
const node = i => $(`#pile [data-i="${i}"]`);
const wiggle = i => node(i)?.firstElementChild.animate([0, -10, 10, -6, 0].map(d => ({ transform: `rotate(${d}deg)` })), 330);
function sparkle(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = i / n * 6.283, R = 40 + i % 2 * 18;
    p.setAttribute('d', 'M0 -7L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z'); p.setAttribute('fill', ['#ffe04a', '#ffffff', '#7fd3ff'][i % 3]); p.setAttribute('stroke', '#a8641e'); p.setAttribute('stroke-width', '.8');
    $('#fx').append(p);
    p.animate([{ transform: `translate(${x}px,${y}px) scale(1.3)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * R}px,${y + Math.sin(a) * R}px) scale(.4)`, opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => p.remove();
  }
}
function fly(i, x, y, then) {
  const o = level.items[i], g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), current = level;
  g.innerHTML = picture(o.id, o.w, o.h); $('#fx').append(g);
  g.animate([{ transform: `translate(${o.x}px,${o.y}px) rotate(${o.r}rad) scale(1)` }, { transform: `translate(${o.x + (x - o.x) * .3}px,${o.y + (y - o.y) * .3 - 20}px) rotate(0rad) scale(1.25)`, offset: .35 }, { transform: `translate(${x}px,${y}px) rotate(0rad) scale(.55)` }], { duration: 340, easing: 'ease-in-out' })
    .onfinish = () => { g.remove(); if (level === current && $('#panel').hidden) then(); };
}
const remember = () => past.push({ st: clone(st), fill: uses.fill });
const changed = () => { save.mid = { v: V, n: level.n, st, uses }; persist(); };

function tap(i) {
  if (!$('#panel').hidden) return;
  const up = coversOf(level, st, i);
  if (up.length) { wiggle(i); up.forEach(wiggle); sfx.no(); say('Tire primeiro o que está em cima'); return; }
  remember();
  const to = take(level, st, i);
  if (!to) { past.pop(); wiggle(i); sfx.no(); say('A bandeja está cheia! Pegue algo que as caixas pedem'); return; }
  changed(); node(i).remove(); say('');
  const bin = to.basket >= 0;
  bin ? sfx.pop() : sfx.tray();
  fly(i, bin ? BX(to.basket) : TX(to.tray), bin ? BY() - 20 : TY(), () => {
    drawHud(to.full ? to.basket : -1);
    if (to.full) { sfx.full(); sparkle(BX(to.basket), BY(), 10); }
    check();
  });
}
const topAt = (x, y) => { for (let k = st.left.length - 1; k >= 0; k--) if (touches(level.items[st.left[k]], x, y)) return st.left[k]; return null; };
function hit(p) { // objeto mais de cima sob o dedo; se cair num vão, vale o que estiver encostado
  const i = topAt(p.x, p.y); if (i !== null) return i;
  for (const d of [4, 8]) for (let k = 0; k < 8; k++) { const j = topAt(p.x + Math.cos(k * .785) * d, p.y + Math.sin(k * .785) * d); if (j !== null) return j; }
  return null;
}
function outline(i, color) { // desenha o contorno real do objeto por um instante
  const o = level.items[i], [w, h, loops] = SPRITES[o.id], g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const d = loops.map(p => { let t = ''; for (let k = 0; k < p.length; k += 2) t += (k ? 'L' : 'M') + ((p[k] / w - .5) * o.w).toFixed(1) + ' ' + ((p[k + 1] / h - .5) * o.h).toFixed(1); return t + 'Z'; }).join('');
  g.innerHTML = `<g transform="translate(${o.x},${o.y}) rotate(${o.r * 57.3})" fill="none" stroke-linejoin="round"><path d="${d}" stroke="#fff" stroke-width="7"/><path d="${d}" stroke="${color}" stroke-width="4"/></g>`;
  $('#fx').append(g); g.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], 1100).onfinish = () => g.remove();
}
svg.addEventListener('pointerdown', e => {
  if (!level || !$('#panel').hidden) return;
  const f = e.target.closest('[data-fill]'); if (f) return fill(+f.dataset.fill);
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(svg.getScreenCTM().inverse()); if (q.y < TY() + 24) return;
  const i = hit(q); if (i !== null) tap(i);
});

/* janelas */
function panel(title, text, buttons, low, cat) {
  $('#panel img').hidden = !cat; if (cat) $('#panel img').src = spriteUrl(cat);
  $('#panel h2').textContent = title; $('#panel p').textContent = text; $('#panel').classList.toggle('low', !!low);
  $('#actions').replaceChildren(...buttons.map(([t, fn, yellow]) => { const b = document.createElement('button'); b.className = 'btn' + (yellow ? ' yellow' : ''); b.textContent = t; b.onclick = fn; return b; }));
  $('#panel').hidden = false; $('#gear').hidden = $('#undo').hidden = $('#hint').hidden = true; say('');
}
function closePanel() { $('#panel').hidden = true; $('#gear').hidden = $('#undo').hidden = $('#hint').hidden = false; }
function options() {
  const sound = [save.sound ? 'Som: ligado' : 'Som: desligado', () => { save.sound = !save.sound; persist(); unlock(); sfx.pop(); options(); }];
  panel('Opções', '', level ? [['Continuar', closePanel, true], sound, ['Recomeçar fase', () => open(level.n, true)], ['Ver a casa', () => house()], ['Início', home]] : [sound, ['Fechar', closePanel, true]]);
}
$('#gear').onclick = options;
function check() {
  if (!$('#panel').hidden) return;
  const n = level.n;
  if (won(st)) {
    const first = n === save.level; if (first) save.level++;
    save.mid = null; persist(); sfx.win();
    $('#hud').innerHTML = '';
    $('#pile').innerHTML = `<image href="rooms/${level.room}-ok.webp" width="400" height="800"/>`; $('#pile').animate([{ opacity: 0 }, { opacity: 1 }], 600);
    for (let i = 0; i < 7; i++) sparkle(60 + Math.random() * 280, 250 + Math.random() * 320, 10);
    const end = first && save.level % PER_ROOM === 0;
    panel(end ? 'Cômodo arrumado!' : 'Muito bem!', end ? `Você liberou: ${ROOMS[roomOf(save.level)].name}` : 'Tudo voltou para o lugar.', [['Próxima fase', () => open(n + 1), true], ['Ver a casa', () => house()]], true, 'gato-feliz');
  } else if (stuck(level, st)) {
    sfx.no();
    panel('Bandeja cheia!', past.length && uses.undo ? 'Volte algumas jogadas ou comece de novo.' : 'Estude a pilha e tente outra ordem.', [...(past.length && uses.undo ? [[`Voltar 3 jogadas (${uses.undo})`, () => { closePanel(); undo(3); }, true]] : []), ['Recomeçar fase', () => open(n, true)]], false, 'gato-julgando');
  }
}
function undo(k = 1) {
  let p; while (k-- && past.length) p = past.pop();
  if (p) { st = p.st; uses.fill = p.fill; uses.undo--; changed(); drawPile(); drawHud(); sfx.pop(); }
}
$('#undo').onclick = () => undo();
$('#hint').onclick = () => {
  const i = suggest(level, st); if (i === undefined || i === null || !uses.hint) return;
  uses.hint--; changed(); drawHud(); outline(i, '#ffb400'); wiggle(i); sfx.pop();
};
function fill(k) {
  const b = st.baskets[k]; if (!b || !uses.fill) return;
  remember(); uses.fill--;
  const got = st.left.filter(i => level.items[i].kind === b.kind).slice(-(b.need - b.have));
  got.forEach(i => { take(level, st, i); node(i).remove(); });
  changed(); sfx.pop();
  got.forEach((i, j) => fly(i, BX(k), BY() - 20, () => { if (j) return; drawHud(k); sfx.full(); sparkle(BX(k), BY(), 10); check(); }));
}

$('#ios').hidden = !!navigator.standalone || matchMedia('(display-mode: standalone)').matches;
if ('serviceWorker' in navigator) {
  // procura versão nova ao abrir e ao voltar para o app; quando ela fica pronta, recarrega (a partida fica salva)
  const updating = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); }));
}
home();
