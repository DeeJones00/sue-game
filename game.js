const $ = s => document.querySelector(s);
const KEY = 'cantinho-2', V = 18; // V muda quando a criação das fases muda
let save = { level: 0, mid: null, sound: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
if (!save.places && save.level >= 50) { save.level = 50; save.mid = null; } // até a versão 17, da fase 51 em diante os cômodos se repetiam: agora são lugares novos
const GATA = [1, 16, 26, 36, 51, 76].flatMap(n => [n, n + 1, n + 2, n + 3, n + 4]), SWAPPED = { 13: [63], 14: [68, 70, 72, 73, 80, 85, 86, 87, 89, 91, 92, 96, 97, 99, 100], 15: GATA, 16: GATA, 17: [44, 76, 77, 78, 79, 80], 18: [...GATA, 136, 137, 138, 139, 140] }; // fases que mudaram em cada V: as outras continuam de onde pararam
if (save.mid && save.mid.v >= 12) { if (Object.keys(SWAPPED).some(v => v > save.mid.v && SWAPPED[v].includes(save.mid.n + 1))) save.mid = null; else save.mid.v = V; }
save.places = ROOMS.length;
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };

/* iPhone: sem zoom de dois toques/pinça e sem menu ao segurar */
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
$('#stage').addEventListener('touchstart', e => e.preventDefault(), { passive: false });

/* som (o iPhone só libera o áudio depois de um toque completo) */
let ac;
function unlock() {
  if (!save.sound) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // sem isto, a chave de silencioso do iPhone corta todo o som do jogo
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
  } catch { }
}
function hush() { ac?.close().catch(() => { }); ac = null; }
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); }); // ao voltar, o iPhone pode deixar o áudio antigo mudo: o próximo toque cria outro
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

// miados: tocar no gatinho, em qualquer tela
const fetchMeow = k => fetch(`sounds/miado-${k + 1}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null), meows = [0, 1, 2].map(fetchMeow), voices = [];
let lastMeow = -1;
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; // aparelho com “Reduzir movimento” ligado
let dedo = [0, 0]; document.addEventListener('pointerdown', e => dedo = [e.clientX, e.clientY], true);
function coracoes([x, y], n = 5) { // carinho na Uli
  if (!calmo) for (let i = 0; i < n; i++) {
    const h = document.createElement('div'), a = (i - (n - 1) / 2) * 20; h.className = 'coracao';
    h.innerHTML = `<svg viewBox="-14 -14 28 28"><path d="M0 11C-20 -3 -9 -15 0 -6C9 -15 20 -3 0 11Z" fill="${['#ff5f7e', '#ff8fb0', '#ffb3c8'][i % 3]}" stroke="#a3234a" stroke-width="2"/></svg>`; document.body.append(h);
    h.animate([{ transform: `translate(${x - 13}px,${y - 20}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x - 13 + a * .6}px,${y - 62}px) scale(1.1) rotate(${a * .4}deg)`, opacity: 1, offset: .35 }, { transform: `translate(${x - 13 + a * 1.3}px,${y - 130 - i % 2 * 24}px) scale(.7) rotate(${-a * .4}deg)`, opacity: 0 }], { duration: 1000 + i * 90, easing: 'ease-out', fill: 'backwards' }).onfinish = () => h.remove();
  }
}
async function meow(el) {
  coracoes(dedo);
  el?.animate([{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'scale(.95,1.08)' }, { transform: 'none' }], 320);
  unlock(); if (!save.sound || !ac) return;
  const k = lastMeow = (lastMeow + 1 + (Math.random() * 2 | 0)) % meows.length;
  try {
    voices[k] = voices[k] || await ac.decodeAudioData((await meows[k] || await (meows[k] = fetchMeow(k))).slice(0));
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = voices[k]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = .8;
    s.connect(g).connect(ac.destination); s.start(); meow.count = (meow.count || 0) + 1;
  } catch { }
}
const onCat = (room, x, y) => LAND.cats[room].some(c => Math.hypot(c[0] - x, c[1] - y) < c[2]); // gatinhos desenhados no cômodo arrumado (medidas do cenário)

/* imagens */
const loaded = {};
const load = src => loaded[src] = loaded[src] || new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { delete loaded[src]; ok(null); }; im.src = src; });
const spriteUrl = id => `sprites/${id}.webp`;
const picture = (id, w, h) => `<image href="${spriteUrl(id)}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"/>`;
const fit = (id, s) => { const [w, h, , size] = SPRITES[id], z = s / Math.max(...size); return picture(id, w * z, h * z); };

/* tela inicial */
const over = () => save.level >= TOTAL; // já arrumou tudo o que existe
const roomDone = r => save.level >= (r + 1) * PER_ROOM;
function show(id) { for (const m of ['home', 'house', 'play']) $('#' + m).hidden = m !== id; closePanel(); $('#gear').hidden = id === 'house'; }
function home() {
  level = lesson = null; opening++; show('home');
  const r = roomOf(save.level);
  $('#hero').style.backgroundImage = `url(rooms/${r}-ok.webp)`;
  $('#start').textContent = `Fase ${save.level + 1}`; $('#start').hidden = over(); $('#tour').classList.toggle('yellow', over());
  $('#next i').hidden = over();   $('#next b').textContent = over() ? 'Tudo arrumado! Novos lugares em breve' : ROOMS[r].name; $('#next i').style.setProperty('--p', over() ? '100%' : save.level % PER_ROOM / PER_ROOM * 100 + '%');
}
$('#cat').onclick = e => meow(e.currentTarget);
$('#panel img').onclick = e => meow(e.currentTarget);
$('#home').addEventListener('click', e => { // o gatinho do cômodo ao fundo (imagem em cover, 50% 62%)
  if (e.target.closest('button,#cat')) return;
  const W = $('#hero').clientWidth, H = $('#hero').clientHeight, z = Math.max(W / SCENE.w, H / SCENE.h);
  if (onCat(roomOf(save.level), (e.clientX - (W - SCENE.w * z) * .5) / z, (e.clientY - (H - SCENE.h * z) * .62) / z)) meow();
});
$('#panel').addEventListener('click', e => { if (e.target.closest('button,img') || !level || !won(st)) return; const q = spot(e); if (onCat(level.room, q.x, q.y)) meow(); });
$('#start').onclick = () => open(save.level);
$('#tour').onclick = () => house();

/* a casa: arrastar, aproximar e tocar num cômodo para a câmera ir até ele */
const roomState = i => roomDone(i) ? 'ok' : save.level >= i * PER_ROOM ? 'now' : 'lock';
const ATLAS = ['Casa', 'Cidade', 'Fazenda', 'Centro', 'Ilha']; // nomes dos mapas, na ordem de Land.maps
let inside = 0, atlas = null; // atlas: mapa na tela
function house(i = roomOf(save.level)) {
  level = lesson = null; opening++; show('house'); map(i); visit(i, false);
}
function map(i) {
  atlas = Land.mapOf(i); $('#travel').textContent = ATLAS[Land.maps.indexOf(atlas)] + ' ▾';
  Land.draw(atlas, roomState, k => ROOMS[k].name + { ok: ' ✓', now: ` ${save.level - k * PER_ROOM}/${PER_ROOM}`, lock: '' }[roomState(k)], roomOf(save.level));
}
function visit(i, glide = true) {
  const s = roomState(i), current = !over() && roomOf(save.level) === i, b = $('#enter'); inside = i; if (Land.mapOf(i) !== atlas) { map(i); glide = false; }
  $('#card h2').textContent = ROOMS[i].name;
  $('#card p').textContent = s === 'ok' ? 'Tudo arrumado ✓' : s === 'now' ? `${save.level - i * PER_ROOM} de ${PER_ROOM} fases` : `Trancado. Arrume antes: ${ROOMS[i - 1].name}`;
  b.hidden = s === 'lock'; b.textContent = current ? `Jogar fase ${save.level + 1}` : 'Jogar de novo';
  b.onclick = () => open(current ? save.level : i * PER_ROOM + (Math.random() * PER_ROOM | 0));
  $('#prev').disabled = i === 0; $('#succ').disabled = i === ROOMS.length - 1;
  Land.go(i, glide, $('#card').offsetHeight);
}
Land.onpet = meow;
Land.onroom = i => { if (i >= 0) { sfx.pop(); visit(i); } };
$('#prev').onclick = () => Land.onroom(inside - 1); $('#succ').onclick = () => Land.onroom(inside + 1);
$('#travel').onclick = () => { // escolher o mapa
  const r = roomOf(save.level), out = () => { closePanel(); $('#gear').hidden = true; };
  panel('Para onde?', '', Land.maps.map((m, k) => { const all = m.rooms.length * PER_ROOM, n = Math.max(0, Math.min(all, save.level - m.first * PER_ROOM)); return [n === all ? `${ATLAS[k]} ✓` : `${ATLAS[k]} · ${n} de ${all}`, () => { out(); if (m !== atlas) Land.onroom(Land.mapOf(r) === m ? r : m.first); }, m === atlas]; }));
  $('#gear').hidden = true;
};
$('#leave').onclick = home; $('#closer').onclick = () => Land.zoom(1.6); $('#farther').onclick = () => Land.zoom(1 / 1.6);

/* partida */
const HELP = { undo: 3, hint: 3, fill: 1 }; // ajudas por fase
let level = null, st, past, uses, msgTimer, opening = 0;
const svg = $('#stage'), scene = $('#scene'); // caixas, bandeja e efeitos (fixos) / cômodo (anda com a câmera)
// Com a câmera toda afastada (cam.z = 1) as duas telas usam as mesmas medidas, o quadro FRAME, preso embaixo no cenário.
// hudY é o topo das caixas e hs o tamanho delas (desenhadas para 360 de largura)
const cam = { x: 0, y: 0, z: 1 }, NEAR = 1.4, SHARP = 1.5; let FRAME = null, gliding = 0, lesson = null, demo = false; // demo: treino aberto em “Como jogar”, não mexe na partida salva
let hudY = 0, hs = 1;
const MID = SCENE.w / 2, BX = k => MID + (k - 1) * 116 * hs, TX = i => MID + (i - 3) * 48 * hs, BY = () => hudY + 58 * hs, TY = () => hudY + 127 * hs;
function layout() {
  const w = svg.clientWidth, h = svg.clientHeight; if (!w) return;
  let W = 672, H = W * h / w; if (H < 1290) { H = Math.min(1290, SCENE.w * h / w); W = H * w / h; } if (H > SCENE.h) { H = SCENE.h; W = H * w / h; }
  FRAME = { x: MID - W / 2, y: SCENE.h - H, w: W, h: H, k: w / W };
  scene.setAttribute('viewBox', `0 0 ${SCENE.w} ${SCENE.h}`); scene.style.width = SCENE.w * FRAME.k * SHARP + 'px'; scene.style.height = SCENE.h * FRAME.k * SHARP + 'px';
  place();
  svg.setAttribute('viewBox', `${MID - W / 2} ${SCENE.h - H} ${W} ${H}`);
  hudY = SCENE.h - H + $('#top').offsetHeight * H / h;
  hs = Math.min(W / 370, (TOP - hudY) / 151); // as caixas nunca cobrem a área dos objetos
  $('#coach').style.top = $('#msg').style.top = (TY() + 32 * hs - SCENE.h + H) * h / H + 'px';
  if (level && !won(st)) drawHud();
}
addEventListener('resize', layout);
function place() { // a câmera nunca sai do quadro
  const F = FRAME; cam.z = Math.min(2.2, Math.max(1, cam.z)); const w = F.w / cam.z / 2, h = F.h / cam.z / 2;
  cam.x = Math.min(F.x + F.w - w, Math.max(F.x + w, cam.x)); cam.y = Math.min(F.y + F.h - h, Math.max(F.y + h, cam.y));
  const k = F.k * cam.z; $('#room').style.transform = `translate(${(w - cam.x) * k}px,${(h - cam.y) * k}px) scale(${cam.z / SHARP})`;
}
function glide(x, y, z, ms = 500) { // leva a câmera até um ponto
  const a = { ...cam }, t0 = performance.now(), run = ++gliding;
  const step = t => { if (run !== gliding) return; const q = Math.min(1, Math.max(0, (t - t0) / ms)), e = q * q * (3 - 2 * q); cam.x = a.x + (x - a.x) * e; cam.y = a.y + (y - a.y) * e; cam.z = a.z + (z - a.z) * e; place(); if (q < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const toHud = (x, y) => [MID + (x - cam.x) * cam.z, FRAME.y + FRAME.h / 2 + (y - cam.y) * cam.z]; // do cômodo para a tela fixa
const roof = () => (TY() + 24 * hs - FRAME.y) / FRAME.h; // parte da tela coberta pelas caixas
const home0 = () => [MID, (TOP + SCENE.h) / 2 - roof() * FRAME.h / NEAR / 2]; // posição inicial: meio do cômodo, na parte livre da tela
function say(t, ms = 2600) { clearTimeout(msgTimer); if (lesson) t = ''; // na aula, quem fala é o balão
  $('#msg').textContent = t; if (t) msgTimer = setTimeout(() => $('#msg').textContent = '', ms); }

const DEFS = `<defs><linearGradient id="gb" x2="0" y2="1"><stop stop-color="#6eb4fb"/><stop offset="1" stop-color="#4589ee"/></linearGradient><linearGradient id="gr" x2="0" y2="1"><stop stop-color="#3f9bff"/><stop offset="1" stop-color="#1b6cf0"/></linearGradient><linearGradient id="gy" x2="0" y2="1"><stop stop-color="#ffdc4f"/><stop offset="1" stop-color="#ffa514"/></linearGradient></defs>`;
async function open(n, fresh, teach) { // teach: pediu “Como jogar”
  const ticket = ++opening, L = makeLevel(n);
  const ids = [...new Set(L.items.map(o => o.id))];
  await Promise.all([load(`rooms/${L.room}.webp`), load(`rooms/${L.room}-ok.webp`), ...ids.map(id => load(spriteUrl(id)))]);
  if (ticket !== opening) return;
  demo = !!teach && save.level > 0; level = L; st = start(L); past = []; uses = { ...HELP };
  if (fresh && n === save.level) { save.mid = null; persist(); }
  if (!fresh && !demo && save.mid && save.mid.n === n && save.mid.v === V) ({ st, uses } = JSON.parse(JSON.stringify(save.mid)));
  lesson = null; $('#coach').hidden = true; point(); show('play');
  $('#title').textContent = `Fase ${n + 1}`;
  scene.innerHTML = `<image href="rooms/${L.room}.webp" width="${SCENE.w}" height="${SCENE.h}"/><g id="pile"></g><g id="marks"></g>`;
  svg.innerHTML = `${DEFS}<g id="hud"></g><g id="fx"></g>`;
  gliding++; cam.z = 1; drawPile(); layout();
  if (!calmo) for (const g of $('#pile').children) g.lastElementChild.animate([{ transform: 'translateY(-46px) scale(.7)', opacity: 0 }, { transform: 'translateY(3px) scale(1.04,.95)', opacity: 1, offset: .75 }, { transform: 'none' }], { duration: 340, delay: Math.max(0, (level.items[g.dataset.i].y - 420) * .42), easing: 'ease-out', fill: 'backwards' }); // os objetos caem no cômodo, do fundo para a frente
  const intro = gliding; setTimeout(() => { if (intro === gliding && ticket === opening) glide(...home0(), NEAR, 900); }, 900); // mostra o cômodo todo e se aproxima
  idle(); if (teach || n === 0 && !save.taught || n === 1 && !save.helped) setTimeout(() => { if (ticket === opening && !won(st)) { lesson = { n, step: 0, back: demo }; coach(); } }, 1900);
  say(n && !save.walk ? 'Arraste para andar pelo cômodo. Com dois dedos, veja tudo' : '', 5000);
  if (n && !save.walk) { save.walk = true; persist(); } // a explicação de arrastar aparece uma vez só
  check();
}
function inCell(o, i) { // dentro de um vão de estante: a prancha de cima e a divisória escondem o fundo do objeto
  const [X, Y, Z, w, h, s] = o.cell, L = s === 'L', p = (t, z) => iso(...(L ? [X + t, Y] : [X, Y + t]), z).map((v, k) => v - (k ? o.y : o.x)), a = -w / 2 - (L ? 14 : 0), b = w / 2 + (L ? 0 : 14);
  return `<clipPath id="v${i}"><path d="M${p(a, Z + h - 1)}L${p(b, Z + h - 1)}L${p(b, Z - 14)}L${p(a, Z - 14)}Z"/></clipPath>`;
}
function drawPile() {
  $('#pile').innerHTML = st.left.map(i => { const o = level.items[i]; return `<g data-i="${i}" transform="translate(${o.x},${o.y}) rotate(${o.r * 57.3})">${o.cell ? inCell(o, i) : ''}<g${o.cell ? ` clip-path="url(#v${i})"` : ''}>${picture(o.id, o.w, o.h)}</g></g>`; }).join('');
}
function label(t) { // uma ou duas linhas
  const w = t.split(' '), two = (t.length > 9 && w.length > 1), cut = w.length > 2 ? w.length - (w[w.length - 1].length > 7 ? 1 : 2) + (w.length > 3 ? 1 : 0) : 1;
  const rows = two ? [w.slice(0, cut).join(' '), w.slice(cut).join(' ')] : [t], big = Math.max(...rows.map(r => r.length));
  return rows.map((r, i) => `<text y="${two ? i * 16 - 5 : 4}" font-size="${big > 13 ? 12 : big > 11 ? 13.5 : 15.5}">${r}</text>`).join('');
}
function drawHud(fresh) {
  $('#hud').innerHTML = st.baskets.map((b, k) => {
    const x = BX(k), y = BY();
    if (!b) return `<g transform="translate(${x},${y}) scale(${hs})" opacity=".75"><path d="M-49 -22H49L45 34Q44 38 40 38H-40Q-44 38 -45 34Z" fill="#7f97dc" stroke="#30489c" stroke-width="2.5"/><rect x="-54" y="-32" width="108" height="15" rx="5" fill="#9db2ec" stroke="#30489c" stroke-width="2.5"/><path d="M-12 8l9 9 16 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return `<g transform="translate(${x},${y}) scale(${hs})"><g class="bin" data-k="${k}">${uses.fill ? `<g data-fill="${k}"><rect x="-37" y="-55" width="74" height="30" rx="8" fill="#1b6cf0" stroke="#123a91" stroke-width="2.5"/><rect x="-32" y="-51" width="64" height="19" rx="6" fill="url(#gy)" stroke="#8f4a0c" stroke-width="1.5"/><text y="-37" font-size="12" style="stroke:#8f4a0c;stroke-width:2.6">Encher</text></g>` : ''}
      <path d="M-50 -24H50L46 34Q45 39 40 39H-40Q-45 39 -46 34Z" fill="url(#gb)" stroke="#123a91" stroke-width="2.5"/><path d="M-45 -14L-41 34M45 -14L41 34" stroke="#2f7bea" stroke-width="5"/>
      <rect x="-54" y="-33" width="108" height="19" rx="6" fill="url(#gr)" stroke="#123a91" stroke-width="2.5"/><rect x="-47" y="-29" width="94" height="6" rx="2" fill="#0f3f9e"/><path d="M-48 -18H48" stroke="#8cc8ff" stroke-width="2" stroke-linecap="round"/>
      <path d="M-26 39V30Q-26 24 -20 24H20Q26 24 26 30V39Z" fill="#2f7bea" stroke="#1a5fd0" stroke-width="1.5"/><g transform="translate(0,1)">${label(b.kind)}</g><text y="36" font-size="13.5">${b.have}/${b.need}</text></g></g>`;
  }).join('') + `<g transform="translate(${MID},${TY()}) scale(${hs}) translate(-200,0)"><rect x="28" y="-21" width="344" height="43" rx="13" fill="#f6e9e4" stroke="#123a91" stroke-width="6"/><rect x="28" y="-21" width="344" height="43" rx="13" fill="none" stroke="${st.tray.length > 5 ? '#ff4f5e' : '#3f9bff'}" stroke-width="3"/>`
    + Array.from({ length: TRAY_SIZE }, (_, i) => { const t = st.tray[i]; return `<g transform="translate(${56 + i * 48},0)"><g id="vaga${i}"><rect x="-19" y="-17" width="38" height="35" rx="7" fill="#e6c9c5" stroke="#c9a3a2" stroke-width="1.5"/>${t === undefined ? '' : fit(level.items[t].id, 33)}</g></g>`; }).join('') + '</g>';
  $('#undo').disabled = !past.length || !uses.undo; $('#hint').disabled = !uses.hint;
  $('#undo b').textContent = uses.undo; $('#hint b').textContent = uses.hint;
  if (fresh >= 0) $(`.bin[data-k="${fresh}"]`)?.animate([{ transform: 'translateY(-24px) scale(.7)', opacity: 0 }, { transform: 'translateY(4px) scale(1.05)', opacity: 1, offset: .7 }, { transform: 'none' }], 320);
}
function quica(k) { // a caixa (ou o lugar da bandeja) amassa quando recebe o objeto
  const el = $(k); if (el && !calmo) el.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.07,.88)' }, { transform: 'translateY(-3px) scale(.97,1.06)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
}
function festa() { // confete saindo dos dois cantos de baixo
  if (calmo) return;
  const c = document.createElement('canvas'), X = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, cor = ['#ff5f7e', '#ffd44d', '#5fc8ff', '#7ddc6a', '#b98cf0', '#ffffff']; c.className = 'festa'; document.body.append(c);
  const ps = Array.from({ length: 120 }, (_, i) => { const l = i % 2 ? 1 : -1; return { x: l < 0 ? -8 : W + 8, y: H * .7, u: -l * W * (.35 + Math.random() * 1.15), v: -H * (.55 + Math.random() * .85), a: Math.random() * 6, g: (Math.random() - .5) * 14, s: 5 + Math.random() * 6, f: cor[i % 6], t: i % 3 * .09 }; }), t0 = performance.now(); let t1 = t0;
  requestAnimationFrame(function quadro(t) {
    const dt = Math.min(.04, (t - t1) / 1000), T = (t - t0) / 1000; t1 = t; X.clearRect(0, 0, W, H);
    for (const p of ps) { if (T < p.t) continue; p.u *= 1 - 1.5 * dt; p.v += (H * 1.25 - p.v * 1.1) * dt; p.x += p.u * dt; p.y += p.v * dt; p.a += p.g * dt; X.save(); X.globalAlpha = Math.min(1, Math.max(0, (3 - T) * 1.6)); X.translate(p.x, p.y); X.rotate(p.a); X.scale(1, Math.cos(p.a * 1.7)); X.fillStyle = p.f; X.fillRect(-p.s / 2, -p.s * .32, p.s, p.s * .64); X.restore(); }
    T < 3 ? requestAnimationFrame(quadro) : c.remove();
  });
}
const node = i => $(`#pile [data-i="${i}"]`);
const wiggle = i => node(i)?.lastElementChild.animate([0, -10, 10, -6, 0].map(d => ({ transform: `rotate(${d}deg)` })), 330);
function sparkle(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), a = i / n * 6.283, R = 40 + i % 2 * 18;
    p.setAttribute('d', 'M0 -7L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z'); p.setAttribute('fill', ['#ffe04a', '#ffffff', '#7fd3ff'][i % 3]); p.setAttribute('stroke', '#a8641e'); p.setAttribute('stroke-width', '.8');
    $('#fx').append(p);
    p.animate([{ transform: `translate(${x}px,${y}px) scale(1.3)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * R}px,${y + Math.sin(a) * R}px) scale(.4)`, opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => p.remove();
  }
}
function fly(i, x, y, then) {
  const o = level.items[i], g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), current = level, [X, Y] = toHud(o.x, o.y), z = cam.z;
  g.innerHTML = picture(o.id, o.w, o.h); $('#fx').append(g);
  g.animate([{ transform: `translate(${X}px,${Y}px) scale(${z})` }, { transform: `translate(${X}px,${Y - 16}px) scale(${z * 1.22})`, offset: .22 }, { transform: `translate(${X + (x - X) * .62 + (X < MID ? -22 : 22)}px,${Y + (y - Y) * .62}px) scale(${z}) rotate(${X < MID ? -14 : 14}deg)`, offset: .62 }, { transform: `translate(${x}px,${y}px) scale(.7)` }], { duration: 380, easing: 'ease-in' })
    .onfinish = () => { g.remove(); if (level === current && $('#panel').hidden) then(); };
}
const remember = () => past.push({ st: clone(st), fill: uses.fill });
const changed = () => { if (demo || level.n !== save.level) return; save.mid = { v: V, n: level.n, st, uses }; persist(); };

function tap(i) {
  if (!$('#panel').hidden) return;
  const up = coversOf(level, st, i), isCat = level.items[i].kind === 'Gatinho'; if (isCat) meow();
  if (up.length) { wiggle(i); up.forEach(wiggle); if (!isCat) sfx.no(); say('Tire primeiro o que está em cima'); learn('under'); return; }
  remember();
  const to = take(level, st, i);
  if (!to) { past.pop(); wiggle(i); sfx.no(); say('A bandeja está cheia! Pegue algo que as caixas pedem'); return; }
  changed(); node(i).remove(); say('');
  const bin = to.basket >= 0; learn(bin ? 'bin' : 'tray');
  if (!isCat) bin ? sfx.pop() : sfx.tray();
  fly(i, bin ? BX(to.basket) : TX(to.tray), bin ? BY() - 20 : TY(), () => {
    drawHud(to.full ? to.basket : -1); if (!to.full) quica(bin ? `.bin[data-k="${to.basket}"]` : `#vaga${to.tray}`);
    if (to.full) { sfx.full(); sparkle(BX(to.basket), BY(), 10); }
    check();
  });
}
const topAt = (x, y) => { for (let k = st.left.length - 1; k >= 0; k--) if (touches(level.items[st.left[k]], x, y)) return st.left[k]; return null; };
function hit(p) { // objeto mais de cima sob o dedo; se cair num vão, vale o que estiver encostado
  const i = topAt(p.x, p.y); if (i !== null) return i;
  for (const d of [5, 10, 16]) for (let k = 0; k < 8; k++) { const j = topAt(p.x + Math.cos(k * .785) * d / cam.z, p.y + Math.sin(k * .785) * d / cam.z); if (j !== null) return j; }
  return null;
}
function outline(i, color, stay) { // desenha o contorno real do objeto por um instante
  const o = level.items[i], [w, h, loops] = SPRITES[o.id], g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const d = loops.map(p => { let t = ''; for (let k = 0; k < p.length; k += 2) t += (k ? 'L' : 'M') + ((p[k] / w - .5) * o.w).toFixed(1) + ' ' + ((p[k + 1] / h - .5) * o.h).toFixed(1); return t + 'Z'; }).join('');
  g.innerHTML = `<g transform="translate(${o.x},${o.y}) rotate(${o.r * 57.3})" fill="none" stroke-linejoin="round"><path d="${d}" stroke="#fff" stroke-width="7"/><path d="${d}" stroke="${color}" stroke-width="4"/></g>`;
  $('#marks').append(g); if (!stay) g.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], 1100).onfinish = () => g.remove();
}
const spot = e => { const b = svg.getBoundingClientRect(), k = FRAME.k * cam.z; return { x: cam.x + (e.clientX - b.left - b.width / 2) / k, y: cam.y + (e.clientY - b.top - b.height / 2) / k }; };
const onScreen = (x, y) => { const b = svg.getBoundingClientRect(), k = FRAME.k * cam.z; return [b.left + b.width / 2 + (x - cam.x) * k, b.top + b.height / 2 + (y - cam.y) * k]; }; // o inverso de spot
// um dedo: tocar pega, arrastar anda pelo cômodo; dois dedos: aproximar e afastar
const fingers = new Map(); let moved = 0, speed = [0, 0], last = 0;
svg.addEventListener('pointerdown', e => {
  if (!level || !$('#panel').hidden) return;
  const f = e.target.closest('[data-fill]'); if (f) return fill(+f.dataset.fill);
  if (!fingers.size) { if (e.clientY - svg.getBoundingClientRect().top < roof() * svg.clientHeight) return; moved = 0; }
  gliding++; svg.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size > 1) moved = 99; speed = [0, 0]; last = e.timeStamp;
});
svg.addEventListener('pointermove', e => {
  const old = fingers.get(e.pointerId); if (!old) return;
  const now = [e.clientX, e.clientY], dx = now[0] - old[0], dy = now[1] - old[1], other = [...fingers].find(([id]) => id !== e.pointerId), k = FRAME.k * cam.z;
  moved = Math.max(moved, Math.hypot(dx, dy)); if (moved < 9) return; // treme um pouco, ainda é toque
  fingers.set(e.pointerId, now);
  if (other) { // o ponto do cômodo entre os dedos continua entre os dedos
    const o = other[1], m = { clientX: (old[0] + o[0]) / 2, clientY: (old[1] + o[1]) / 2 }, p = spot(m), z = cam.z;
    cam.z = Math.min(2.2, Math.max(1, z * Math.hypot(now[0] - o[0], now[1] - o[1]) / Math.max(20, Math.hypot(old[0] - o[0], old[1] - o[1]))));
    const q = spot({ clientX: (now[0] + o[0]) / 2, clientY: (now[1] + o[1]) / 2 }); cam.x += p.x - q.x; cam.y += p.y - q.y;
  } else { const ms = Math.max(4, e.timeStamp - last); cam.x -= dx / k; cam.y -= dy / k; speed = [speed[0] * .5 - dx / k / ms * .5, speed[1] * .5 - dy / k / ms * .5]; }
  last = e.timeStamp; place();
});
function lift(e) {
  if (!fingers.delete(e.pointerId) || fingers.size) return;
  if (e.type === 'pointerup' && moved < 9) { if (!level || !$('#panel').hidden) return; const i = hit(spot(e)); if (i !== null) tap(i); return; }
  if (moved >= 9) learn('walk');
  if (e.timeStamp - last < 60 && Math.hypot(...speed) > .15) glide(cam.x + speed[0] * 160, cam.y + speed[1] * 160, cam.z, 320); // desliza mais um pouco
}
svg.addEventListener('pointerup', lift); svg.addEventListener('pointercancel', lift);
function reveal(i) { // traz o objeto para a parte livre da tela
  const o = level.items[i], [, y] = toHud(o.x, o.y), [x] = toHud(o.x, 0), m = 50;
  if (x < FRAME.x + m || x > FRAME.x + FRAME.w - m || y < FRAME.y + roof() * FRAME.h + m || y > FRAME.y + FRAME.h - m * 2) glide(o.x, o.y - roof() * FRAME.h / cam.z / 2, cam.z, 350);
}

/* aulas: a fase 1 (ou Opções > Como jogar) ensina as regras e a fase 2, as ajudas; uma mãozinha aponta e a pessoa pratica */
const asked = i => st.baskets.findIndex(b => b && b.kind === level.items[i].kind), covered = i => coversOf(level, st, i).length > 0;
const LESSONS = [[ // [o que precisa acontecer, quais objetos servem de exemplo (ou qual botão), texto]
  ['bin', i => !covered(i) && asked(i) >= 0, i => `A caixa “${level.items[i].kind}” quer este objeto. Toque nele!`],
  ['tray', i => !covered(i) && asked(i) < 0, () => 'Nenhuma caixa pede este: ele vai para a bandeja. Toque nele. Cuidado: se a bandeja lotar, você perde!'],
  ['under', covered, () => 'Este está embaixo de outro. Toque nele: ele só sai depois do que está em cima.'],
  ['walk', null, () => 'Arraste com um dedo para andar pelo cômodo. Com dois dedos, aproxime ou afaste.'],
  ['ok', null, () => 'Caixa cheia dá lugar a outra. Guarde tudo para vencer! Em dúvida, use a lâmpada, a seta ou “Encher”.'],
], [
  ['hint', '#hint', () => 'Não sabe o que pegar? Toque na lâmpada: ela mostra um bom objeto.'],
  ['take', (i, best) => i === best, () => 'É este! Toque nele para pegar.'],
  ['undo', '#undo', () => 'Pegou o objeto errado? Toque na seta para desfazer.'],
  ['fill', '[data-fill]', () => 'Toque em “Encher”: ele completa a caixa inteira de uma vez. Aqui é só treino, depois você recebe todas as ajudas de volta.'],
  ['ok', null, () => 'Antes de pegar, olhe as caixas e o que está embaixo. Assim a bandeja não lota. Se você parar para pensar, a mãozinha ajuda.'],
]];
const COUNTS = { bin: ['bin', 'fill'], take: ['bin', 'tray', 'fill'] }, FINGER = '<use href="#i-hand"/>';
function seen(i) { // ponto visível mais perto do meio do objeto e quanto dele aparece
  const o = level.items[i]; let best = null, d0 = 1e9, n = 0, all = 0;
  for (let k = 0; k < 400; k++) { const a = (k % 20 + .5) / 20 - .5, b = ((k / 20 | 0) + .5) / 20 - .5, x = o.x + a * o.w, y = o.y + b * o.h, d = a * a + b * b; if (!touches(o, x, y)) continue; all++; if (topAt(x, y) !== i) continue; n++; if (d < d0) { d0 = d; best = [x, y]; } }
  return { at: best, part: n / all };
}
function coach() { // mostra o passo atual
  const steps = LESSONS[lesson.n], [what, how, text] = steps[lesson.step], button = typeof how === 'string', fits = button ? null : how, best = suggest(level, st), [mx, my] = [MID, (TOP + SCENE.h) / 2 + 60]; let i = null, at = null;
  say(''); point();
  if (button) {
    if (what === 'undo' && !past.length) return learn(what); // nada para desfazer
    if (!uses[what]) { uses[what] = HELP[what]; drawHud(); }
    point(how);
  }
  if (fits) {
    for (const j of st.left.filter(j => fits(j, best) && (what === 'take' || level.items[j].kind !== 'Gatinho')).sort((a, b) => Math.hypot(level.items[a].x - mx, level.items[a].y - my) - Math.hypot(level.items[b].x - mx, level.items[b].y - my))) { const v = seen(j); if (v.at && (v.part > .35 || what === 'take')) { i = j; at = v.at; break; } }
    if (i === null) return learn(what); // sem exemplo na pilha: passa adiante
    const o = level.items[i]; glide(o.x, o.y - (roof() * .5 + .06) * FRAME.h / NEAR, NEAR, 450);
  }
  $('#coach p').textContent = text(i); $('#coach small').textContent = `${lesson.step + 1} de ${steps.length}`;
  const end = lesson.step === steps.length - 1; $('#skip').textContent = end ? lesson.back ? lesson.n ? 'Voltar à minha fase' : 'Agora, as ajudas' : 'Entendi, vamos jogar!' : 'Pular'; $('#skip').classList.toggle('yellow', end);
  $('#coach').hidden = !$('#panel').hidden;
  $('#marks').innerHTML = '';
  if (end && !lesson.n) for (const b of ['#undo', '#hint']) $(b).animate([{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 700, iterations: 4 });
  if (what === 'walk') at = [cam.x, cam.y + roof() * FRAME.h / cam.z / 2];
  if (!at) return;
  if (i !== null) outline(i, '#ffb400', true);
  showHand(at, i === null);
}
function showHand(at, swipe) {
  $('#marks').insertAdjacentHTML('beforeend', `<g transform="translate(${at})"><g class="hand ${swipe ? 'swipe' : ''}">${FINGER}</g></g>`);
}
function learn(what) { // algo aconteceu na partida: avança a aula ou refaz o exemplo
  if (!lesson) return;
  const now = LESSONS[lesson.n][lesson.step][0];
  if (what && (COUNTS[now] || [now]).includes(what)) { if (what === 'ok') return; lesson.step++; }
  coach();
}
function point(css) { // mãozinha sobre um botão (sem botão, some)
  const el = css && $(css), h = $('#point'); h.toggleAttribute('hidden', !el); h.innerHTML = ''; if (!el) return;
  const r = el.getBoundingClientRect(), b = $('#play').getBoundingClientRect(), low = r.top > b.top + b.height / 2;
  h.style.left = r.left - b.left + r.width / 2 + 'px'; h.style.top = r.top - b.top + (low ? 4 : r.height * .7) + 'px';
  h.innerHTML = `<g transform="rotate(${low ? r.left > b.left + b.width / 2 ? 150 : 210 : 0}) scale(.8)"><g class="hand">${FINGER}</g></g>`;
}
function learned() { // fim da aula; na fase 2, as ajudas gastas no treino voltam
  if (lesson.n) { uses = { ...HELP }; save.helped = true; } else save.taught = save.walk = true;
  lesson = null; $('#coach').hidden = true; $('#marks').innerHTML = ''; point(); persist(); idle();
}
let quiet = 0;
function idle() { // nas duas primeiras fases, quem fica parado recebe uma mãozinha (não gasta dica)
  clearTimeout(quiet); if (!lesson && $('#marks .hand')) { $('#marks').innerHTML = ''; say(''); }
  if (!level || level.n > 1) return;
  const now = level;
  quiet = setTimeout(() => {
    if (level !== now || lesson || won(st) || !$('#panel').hidden || fingers.size) return;
    const i = suggest(level, st), at = i === undefined || i === null ? null : seen(i).at; if (!at) return;
    reveal(i); outline(i, '#ffb400', true); showHand(at); say('Que tal este?', 6000);
  }, 8000);
}
document.addEventListener('pointerdown', idle, true); document.addEventListener('pointerup', idle, true);
$('#skip').onclick = () => { const { back, n, step } = lesson, more = back && !n && step === LESSONS[0].length - 1; learned(); changed(); drawHud(); sfx.pop(); if (more) open(1, false, true); else if (back) over() ? home() : open(save.level); };

/* janelas */
function panel(title, text, buttons, low, cat) {
  $('#panel img').hidden = !cat; if (cat) $('#panel img').src = `cats/${cat}.webp`;
  $('#panel h2').textContent = title; $('#panel p').textContent = text; $('#panel').classList.toggle('low', !!low);
  $('#actions').replaceChildren(...buttons.map(([t, fn, yellow], i) => { const b = document.createElement('button'); b.style.setProperty('--n', i); b.className = 'btn' + (yellow ? ' yellow' : ''); b.textContent = t; b.onclick = fn; return b; }));
  $('#panel').hidden = false; $('#coach').hidden = true; point(); $('#gear').hidden = $('#undo').hidden = $('#hint').hidden = true; say('');
}
function closePanel() { $('#panel').hidden = true; if (lesson) coach(); $('#gear').hidden = $('#undo').hidden = $('#hint').hidden = false; }
function options() {
  const sound = [save.sound ? 'Som: ligado' : 'Som: desligado', () => { save.sound = !save.sound; persist(); if (!save.sound) hush(); unlock(); sfx.pop(); options(); }], how = ['Como jogar', () => open(0, false, true)];
  panel('Opções', '', level ? [['Continuar', () => { closePanel(); drawHud(); check(); }, true], sound, how, ['Recomeçar fase', () => open(level.n, !demo, demo)], ['Ver o mapa', () => house()], ['Início', home]] : [sound, how, ['Fechar', closePanel, true]], false, 'gato-dormindo');
}
$('#gear').onclick = options;
function check() {
  if (!$('#panel').hidden) return;
  const n = level.n;
  if (won(st)) {
    if (lesson) learned();
    $('#marks').innerHTML = '';
    const first = !demo && n === save.level; if (first) { save.level++; save.mid = null; } persist(); sfx.win(); glide(MID, SCENE.h, 1, 700);
    $('#hud').innerHTML = '';
    $('#pile').innerHTML = `<image href="rooms/${level.room}-ok.webp" width="${SCENE.w}" height="${SCENE.h}"/>`; $('#pile').animate([{ opacity: 0 }, { opacity: 1 }], 600);
    festa(); for (let i = 0; i < 7; i++) sparkle(100 + Math.random() * 530, 480 + Math.random() * 580, 10);
    const end = first && save.level % PER_ROOM === 0, all = end && over(), next = demo ? save.level : n + 1;
    panel(all ? 'Tudo arrumado!' : end ? 'Cômodo arrumado!' : 'Muito bem!', all ? 'Todos os lugares estão em ordem. Novos lugares em breve!' : end ? `Você liberou: ${ROOMS[roomOf(save.level)].name}` : 'Tudo voltou para o lugar.', [...(next < TOTAL ? [['Próxima fase', () => open(next), true]] : []), ['Ver o mapa', () => house(), next >= TOTAL]], true, 'gato-feliz');
  } else if (stuck(level, st)) {
    sfx.no();
    panel('Bandeja cheia!', past.length && uses.undo ? 'Volte algumas jogadas ou comece de novo.' : 'Estude a pilha e tente outra ordem.', [...(past.length && uses.undo ? [[`Voltar 3 jogadas (${uses.undo})`, () => { closePanel(); undo(3); }, true]] : []), ['Recomeçar fase', () => open(n, !demo, demo)]], false, 'gato-julgando');
  }
}
function undo(k = 1) {
  let p; while (k-- && past.length) p = past.pop();
  if (p) { st = p.st; uses.fill = p.fill; uses.undo--; changed(); drawPile(); drawHud(); sfx.pop(); learn('undo'); }
}
$('#undo').onclick = () => undo();
$('#hint').onclick = () => {
  const i = suggest(level, st); if (i === undefined || i === null || !uses.hint) return;
  uses.hint--; changed(); drawHud(); reveal(i); outline(i, '#ffb400'); wiggle(i); sfx.pop(); learn('hint');
};
function fill(k) {
  const b = st.baskets[k]; if (!b || !uses.fill) return;
  remember(); uses.fill--;
  const got = st.left.filter(i => level.items[i].kind === b.kind).slice(-(b.need - b.have));
  got.forEach(i => { take(level, st, i); node(i).remove(); });
  changed(); sfx.pop(); learn('fill');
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
