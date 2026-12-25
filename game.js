const $ = s => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const KEY = 'cantinho-v1';
const WALLS = ['#f6d9cf', '#f5e3bd', '#dfeadb', '#c9e6ee', '#dcdcf0', '#eedbe8'];
const STAINS = [[75, 270], [285, 215], [175, 320], [95, 425], [280, 420]];
const TRAY = [150, 205, 260, 315], TRAY_Y = 590;

let save = { rooms: {}, sound: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
const room = i => save.rooms[i] || {};
const done = i => !!room(i).done;
const unlocked = i => i === 0 || !!room(i - 1).won;
const group = id => ITEMS[id][0];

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
  pop: () => tone(420, 0, .09, 'triangle'), rub: () => tone(700 + Math.random() * 300, 0, .05, 'sine', .03),
  ok: () => { tone(659); tone(988, .08, .25); }, no: () => tone(190, 0, .16, 'triangle'),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .4)),
};
const buzz = ms => navigator.vibrate && save.sound && navigator.vibrate(ms);

/* telas */
const art = (id, x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${ITEMS[id][3]}</g>`;
const byDepth = (a, b) => a[2] - b[2];
function thumb(i) {
  const l = LEVELS[i];
  return `<svg viewBox="0 0 360 480" style="--wall:${room(i).wall || l.wall}" aria-hidden="true">${l.bg()}${done(i) ? [...l.slots].sort(byDepth).map(s => art(...s)).join('') : ''}</svg>`;
}
function home() {
  st = null;
  $('#play').hidden = true; $('#home').hidden = false; $('#finish').hidden = true;
  const n = LEVELS.filter((_, i) => done(i)).length;
  $('#progress').textContent = n === LEVELS.length ? 'A casa inteira está arrumada. Ficou linda! 💛' : `${n} de ${LEVELS.length} cômodos arrumados`;
  $('#rooms').innerHTML = LEVELS.map((l, i) => `<button class="card${unlocked(i) ? '' : ' locked'}" data-i="${i}" ${unlocked(i) ? '' : 'disabled'}>${thumb(i)}<span>${unlocked(i) ? l.name : '🔒 ' + l.name}${done(i) ? ' ✓' : ''}</span></button>`).join('');
}
$('#rooms').onclick = e => { const b = e.target.closest('.card'); if (b) open(+b.dataset.i); };

/* jogo: itens têm where = 'box' | 'tray' | 'slot', e pos = índice do lugar */
let st = null, drag = null, hintTimer;
const svg = $('#stage');
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }

function open(i) {
  const l = LEVELS[i], r = room(i);
  st = { i, l, stains: STAINS.map(() => 100), misses: 0, items: null };
  if (r.done) { st.items = l.slots.map((s, k) => ({ id: s[0], where: 'slot', pos: k })); }
  else if (r.items) { st.items = r.items.map(o => ({ ...o })); }
  else st.items = shuffle(l.slots.map(s => ({ id: s[0], where: 'box', pos: 0 })));
  if (r.done || r.clean) st.stains = [];
  $('#home').hidden = true; $('#play').hidden = false; $('#finish').hidden = true;
  $('#title').textContent = l.name;
  svg.style.setProperty('--wall', r.wall || l.wall);
  svg.innerHTML = `<g id="bg">${l.bg()}</g><g id="hints"></g><g id="placed"></g><g id="stains"></g>
    <rect y="480" width="360" height="160" fill="#fff6ea"/><rect y="480" width="360" height="4" fill="#e6c39c"/>
    <g id="box" role="button" aria-label="Abrir caixa"></g><g id="tray"></g><g id="fx" pointer-events="none"></g>`;
  draw();
  if (r.done) finish(false);
}
function saveRoom() {
  save.rooms[st.i] = { ...room(st.i), clean: !st.stains.length, items: st.items };
  persist();
}
const left = () => st.items.filter(o => o.where === 'box').length;
function itemNode(o, k, x, y, s = 1) {
  const [, w, h] = ITEMS[o.id], W = Math.max(w, 34), H = Math.max(h, 34);
  return `<g class="item" data-k="${k}" transform="translate(${x},${y}) scale(${s})"><rect x="${-W / 2}" y="${-(h + H) / 2}" width="${W}" height="${H}" fill="transparent"/>${ITEMS[o.id][3]}</g>`;
}
const trayScale = id => Math.min(1.15, 50 / ITEMS[id][1], 76 / ITEMS[id][2]);
function draw() {
  $('#stains').innerHTML = st.stains.map((v, k) => v > 0 ? `<g opacity="${.25 + v / 135}" transform="translate(${STAINS[k]})"><path d="M-36 4C-42 -18 -20 -34 -4 -26C14 -40 40 -20 34 0C44 20 18 34 2 25C-14 36 -38 24 -36 4Z" fill="#8f7a68" opacity=".6"/><circle cx="-10" cy="-5" r="9" fill="#6f5b4c" opacity=".45"/><circle cx="14" cy="8" r="6" fill="#6f5b4c" opacity=".45"/></g>` : '').join('');
  const all = st.items.map((o, k) => [o, k]);
  $('#placed').innerHTML = all.filter(([o]) => o.where === 'slot').sort((a, b) => st.l.slots[a[0].pos][2] - st.l.slots[b[0].pos][2]).map(([o, k]) => itemNode(o, k, st.l.slots[o.pos][1], st.l.slots[o.pos][2])).join('');
  $('#tray').innerHTML = all.filter(([o]) => o.where === 'tray').map(([o, k]) => itemNode(o, k, TRAY[o.pos], TRAY_Y, trayScale(o.id))).join('');
  const n = left(), clean = !st.stains.length;
  $('#box').innerHTML = !clean ? '' : n
    ? `<g transform="translate(62,600)"><rect x="-46" y="-86" width="92" height="96" fill="transparent"/><path d="M-36 -48L-50 -66L-6 -62L0 -48ZM36 -48L50 -66L6 -62L0 -48Z" fill="#dcb07f"/><rect x="-38" y="-50" width="76" height="52" rx="3" fill="#c99762"/><rect x="-7" y="-50" width="14" height="52" fill="#e8c79b"/><circle cx="32" cy="-44" r="13" fill="#d9604f"/><text x="32" y="-39" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${n}</text></g>` : '';
  const tray = all.some(([o]) => o.where === 'tray');
  $('#msg').textContent = !clean ? 'Esfregue as manchas para limpar 🧽' : n && !tray ? 'Toque na caixa para abrir 📦' : tray ? 'Arraste cada coisa para o seu lugar' : '';
  $('#hint').hidden = !clean || (!n && !tray);
}
const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
function sparkle(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const c = document.createElementNS(NS, 'circle'), a = i / n * 6.283;
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 4); c.setAttribute('fill', ['#ffd45e', '#f19aa5', '#7fb3b8'][i % 3]);
    $('#fx').append(c);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * 42}px,${Math.sin(a) * 42}px)`, opacity: 0 }], { duration: 550, easing: 'ease-out' }).onfinish = () => c.remove();
  }
}
function free(id) {
  const used = new Set(st.items.filter(o => o.where === 'slot').map(o => o.pos));
  return st.l.slots.map((s, k) => k).filter(k => !used.has(k) && group(st.l.slots[k][0]) === group(id));
}
function hint(ids) {
  clearTimeout(hintTimer);
  const slots = [...new Set(ids.flatMap(free))];
  $('#hints').innerHTML = slots.map(k => { const [id, x, y] = st.l.slots[k], [, w, h] = ITEMS[id]; return `<rect class="glow" x="${x - w / 2 - 5}" y="${y - h - 5}" width="${w + 10}" height="${h + 10}" rx="9"/>`; }).join('');
  hintTimer = setTimeout(() => { const h = $('#hints'); if (h) h.innerHTML = ''; }, 3500);
}
$('#hint').onclick = () => {
  const ids = st.items.filter(o => o.where === 'tray').map(o => o.id);
  if (ids.length) hint(ids.slice(0, 1)); else unpack();
};
function unpack() {
  const o = st.items.find(o => o.where === 'box'); if (!o) return;
  const taken = st.items.filter(o => o.where === 'tray').map(o => o.pos), pos = TRAY.findIndex((_, i) => !taken.includes(i));
  if (pos < 0) { $('#msg').textContent = 'Guarde algo antes de tirar mais coisas 😊'; sfx.no(); return; }
  o.where = 'tray'; o.pos = pos; sfx.pop(); buzz(8); draw(); saveRoom();
  sparkle(TRAY[pos], TRAY_Y - 25, 5);
}

svg.onpointerdown = e => {
  if (drag || !st) return;
  const p = pt(e);
  if (st.stains.length) { drag = { rub: true, id: e.pointerId, p }; sponge(p); capture(e); return; }
  const n = e.target.closest('.item');
  if (n) {
    const k = +n.dataset.k, o = st.items[k], [, , h] = ITEMS[o.id];
    drag = { id: e.pointerId, k, h, lift: e.pointerType === 'touch' ? 28 : 0 };
    n.remove(); $('#fx').insertAdjacentHTML('beforeend', `<g id="held">${ITEMS[o.id][3]}</g>`);
    move(p); sfx.pop(); capture(e);
  } else if (e.target.closest('#box')) unpack();
};
const capture = e => { try { svg.setPointerCapture(e.pointerId); } catch { } };
function sponge(p) {
  let s = $('#sponge');
  if (!s) { $('#fx').insertAdjacentHTML('beforeend', '<g id="sponge"><rect x="-24" y="-16" width="48" height="32" rx="8" fill="#ffd45e"/><rect x="-24" y="6" width="48" height="12" rx="5" fill="#77ab8b"/><circle cx="-10" cy="-5" r="3" fill="#e6b53c"/><circle cx="9" cy="-7" r="4" fill="#e6b53c"/></g>'); s = $('#sponge'); }
  s.setAttribute('transform', `translate(${p.x},${p.y})`);
}
function move(p) { drag.x = p.x; drag.y = p.y + drag.h / 2 - drag.lift; $('#held').setAttribute('transform', `translate(${drag.x},${drag.y}) scale(1.08)`); }
svg.onpointermove = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const p = pt(e);
  if (!drag.rub) return move(p);
  const d = Math.hypot(p.x - drag.p.x, p.y - drag.p.y); drag.p = p; sponge(p);
  STAINS.forEach(([x, y], k) => {
    if (st.stains[k] > 0 && Math.hypot(p.x - x, p.y - y) < 52) {
      const b = st.stains[k]; st.stains[k] -= d * .5;
      if ((b / 12 | 0) !== (st.stains[k] / 12 | 0)) sfx.rub();
      if (st.stains[k] <= 0) { sfx.ok(); buzz(12); sparkle(x, y); }
      draw();
    }
  });
  if (st.stains.every(v => v <= 0)) { st.stains = []; $('#sponge').remove(); drag = null; saveRoom(); draw(); }
};
function drop(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (d.rub) { $('#sponge')?.remove(); return; }
  $('#held').remove();
  const o = st.items[d.k], from = o.where, cancelled = e.type === 'pointercancel';
  // itens já guardados podem trocar de lugar com outro do mesmo grupo
  const options = from === 'slot' ? st.l.slots.map((s, k) => k).filter(k => group(st.l.slots[k][0]) === group(o.id)) : free(o.id);
  const best = options.map(k => [Math.hypot(st.l.slots[k][1] - d.x, st.l.slots[k][2] - d.y), k]).sort((a, b) => a[0] - b[0])[0];
  if (!cancelled && best && best[0] < 48) {
    const other = st.items.find(q => q !== o && q.where === 'slot' && q.pos === best[1]);
    if (other) other.pos = o.pos;
    o.where = 'slot'; o.pos = best[1]; st.misses = 0; $('#hints').innerHTML = '';
    sfx.ok(); buzz(15); draw();
    const [, x, y] = st.l.slots[o.pos]; sparkle(x, y - d.h / 2);
    if (done(st.i)) return;
    saveRoom();
    if (st.items.every(q => q.where === 'slot')) finish(true);
  } else {
    draw();
    if (cancelled || from === 'slot' || d.y > 510) return;
    sfx.no(); $('#msg').textContent = 'Hmm… acho que não é aqui';
    if (++st.misses >= 2) { hint([o.id]); st.misses = 0; }
  }
}
svg.onpointerup = svg.onpointercancel = drop;

function finish(fresh) {
  if (fresh) {
    save.rooms[st.i] = { ...room(st.i), done: true, won: true, items: null }; persist(); sfx.win(); buzz([20, 60, 20]);
    for (let i = 0; i < 7; i++) sparkle(40 + Math.random() * 280, 60 + Math.random() * 340, 9);
  }
  const last = st.i === LEVELS.length - 1;
  $('#finish h2').textContent = fresh ? (last ? 'Casa completa! 💛' : 'Que capricho! ✨') : 'Tudo no lugar';
  $('#swatches').innerHTML = WALLS.map((c, i) => `<button style="background:${c}" data-c="${c}" aria-label="Cor ${i + 1}"></button>`).join('');
  $('#next').textContent = last ? 'Ver a casa' : 'Próximo cômodo';
  $('#msg').textContent = ''; $('#finish').hidden = false;
}
$('#swatches').onclick = e => {
  const c = e.target.dataset.c; if (!c) return;
  save.rooms[st.i].wall = c; persist(); svg.style.setProperty('--wall', c); sfx.pop();
};
$('#next').onclick = () => st.i < LEVELS.length - 1 ? open(st.i + 1) : home();
$('#again').onclick = () => { const i = st.i; save.rooms[i] = { ...room(i), items: null, clean: false, done: false }; persist(); open(i); };
$('#back').onclick = home;
const mute = () => { $('#sound').textContent = save.sound ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', save.sound); };
$('#sound').onclick = () => { save.sound = !save.sound; persist(); mute(); sfx.pop(); };

/* instalação */
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let prompt;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('#install').hidden = false; });
addEventListener('appinstalled', () => { $('#install').hidden = true; });
$('#install').onclick = async () => { if (prompt) { prompt.prompt(); await prompt.userChoice; prompt = null; $('#install').hidden = true; } };
$('#ios').hidden = installed || !/iPhone|iPad|iPod/.test(navigator.userAgent);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

mute(); home();
