// Escolhe as fases e grava seeds.js. Para cada fase, simula 40 partidas de um jogador atento: pega o que as caixas
// pedem ou, se não houver, o que libera na hora algo pedido. Quanto mais ele perde, mais a fase exige planejar.
// Para ser justa, quem planeja (em 80% das jogadas compara quanto custa liberar cada pedido) tem que vencer bem mais.
// Uso: node tools/pick-levels.js [fases a escolher, como 1-5,16-20 ou 101-125; as outras ficam como estão] [sorteios por fase: 400]
const fs = require('fs'), root = require('path').join(__dirname, '..'), read = f => fs.readFileSync(`${root}/${f}`, 'utf8');
const g = new Function(`const self = {}, SEEDS = [];${read('sprites.js')};const { SPRITES, KINDS, PX } = self;${read('spots.js')};${read('art.js')};${read('core.js')};return { TOTAL, rng, trySeed, start, take, won, isFree, wanted, suggest, digFor }`)();
const TODO = process.argv[2] ? process.argv[2].split(',').flatMap(t => { const [a, b = a] = t.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i); }) : Array.from({ length: g.TOTAL }, (_, i) => i), TRIES = +process.argv[3] || 400, GAMES = 40, FAIR = .75;
const goal = n => n === 0 ? .1 : n === 1 ? .3 : n === 2 ? .45 : n < 5 ? .6 : n < 15 ? .75 : .85; // quanto o jogador atento deve perder

function plays(L, rand, attentive, plan = 0) {
  const s = g.start(L);
  while (!g.won(s)) {
    const free = s.left.filter(i => g.isFree(L, s, i)), good = free.filter(i => g.wanted(s, L.items[i].kind) >= 0), open = !good.length && attentive ? free.filter(i => s.left.some(j => g.wanted(s, L.items[j].kind) >= 0 && L.covers[j].includes(i) && !L.covers[j].some(q => q !== i && s.left.includes(q)))) : [], from = good.length ? good : open.length ? open : free;
    let i = from[rand() * from.length | 0];
    if (!good.length && rand() < plan) { let low = 1e9; for (const j of s.left) { if (g.wanted(s, L.items[j].kind) < 0) continue; const d = g.digFor(L, s, j), v = d.length + rand() * .5; if (v < low) { low = v; i = d.find(q => g.isFree(L, s, q)); } } }
    if (!g.take(L, s, i)) return false;
  }
  return true;
}
function pick(n) {
  let best = null, solved = 0;
  for (let t = 0; t < TRIES || (!best && t < TRIES * 20); t++) {
    const L = g.trySeed(n, t); if (!L) continue; solved++;
    const rand = g.rng(t + 1); let lost = 0; for (let k = 0; k < GAMES; k++) lost += !plays(L, rand, true);
    const gap = Math.abs(lost / GAMES - goal(n)); if (best && gap > best.off) continue;
    let fair = 0; for (let k = 0; k < GAMES * 2; k++) fair += plays(L, rand, true, .8); fair /= GAMES * 2;
    const off = gap + Math.max(0, FAIR - fair) * 1.5; if (!best || off < best.off) best = { off, t, lost: lost / GAMES, fair, L };
    if (off < .04) break;
  }
  if (!best) throw new Error('fase sem solução: ' + n);
  const hasty = g.rng(n + 7); let rash = 0; for (let k = 0; k < GAMES; k++) rash += !plays(best.L, hasty, false);
  const s = g.start(best.L); let max = 0; while (!g.won(s)) { g.take(best.L, s, g.suggest(best.L, s)); max = Math.max(max, s.tray.length); }
  return [best.t, [n + 1, best.L.items.length, best.L.baskets.length, best.L.covers.filter(c => c.length).length, max, Math.round(best.lost * 100), Math.round(rash / GAMES * 100), Math.round(best.fair * 100), solved]];
}
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
if (!isMainThread) { for (let j = workerData; j < TODO.length; j += 4) parentPort.postMessage([TODO[j], pick(TODO[j])]); return; }
const seeds = process.argv[2] ? new Function('const self = {};' + read('seeds.js') + ';return self.SEEDS')() : [], report = [];
Promise.all([0, 1, 2, 3].map(k => new Promise((ok, no) => new Worker(__filename, { workerData: k, argv: process.argv.slice(2) }).on('message', ([n, [t, r]]) => { seeds[n] = t; report.push(r); }).on('error', no).on('exit', ok)))).then(() => {
  fs.writeFileSync(root + '/seeds.js', '// Gerado por tools/pick-levels.js\nself.SEEDS = ' + JSON.stringify(seeds) + ';\n');
  console.log('fase objetos caixas cobertos bandeja atento_perde% apressado_perde% planejador_vence% soluções'); report.sort((a, b) => a[0] - b[0]).forEach(r => console.log(r.join('\t')));
});
