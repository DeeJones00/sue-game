// Escolhe as fases e grava seeds.js. Para cada fase, simula 40 partidas de um jogador atento: pega o que as caixas
// pedem ou, se não houver, o que libera na hora algo pedido. Quanto mais ele perde, mais a fase exige planejar.
// Uso: node tools/pick-levels.js [primeira fase: as anteriores ficam como estão]
const fs = require('fs'), root = require('path').join(__dirname, '..'), read = f => fs.readFileSync(`${root}/${f}`, 'utf8');
const g = new Function(`const self = {}, SEEDS = [];${read('sprites.js')};const { SPRITES, KINDS, PX } = self;${read('spots.js')};${read('art.js')};${read('core.js')};return { TOTAL, rng, trySeed, start, take, won, isFree, wanted, suggest }`)();
const FROM = +process.argv[2] || 0,  TRIES = 120, GAMES = 40;
const goal = n => n === 0 ? .1 : n === 1 ? .3 : n === 2 ? .45 : n < 5 ? .6 : n < 15 ? .75 : .85; // quanto o jogador atento deve perder

function plays(L, rand, attentive) {
  const s = g.start(L);
  while (!g.won(s)) {
    const free = s.left.filter(i => g.isFree(L, s, i)), good = free.filter(i => g.wanted(s, L.items[i].kind) >= 0), open = !good.length && attentive ? free.filter(i => s.left.some(j => g.wanted(s, L.items[j].kind) >= 0 && L.covers[j].includes(i) && !L.covers[j].some(q => q !== i && s.left.includes(q)))) : [], from = good.length ? good : open.length ? open : free;
    if (!g.take(L, s, from[rand() * from.length | 0])) return false;
  }
  return true;
}
function pick(n) {
  let best = null, solved = 0;
  for (let t = 0; t < TRIES || ((!best || best.off > .25) && t < TRIES * 20); t++) {
    const L = g.trySeed(n, t); if (!L) continue; solved++;
    const rand = g.rng(t + 1); let lost = 0; for (let k = 0; k < GAMES; k++) lost += !plays(L, rand, true);
    const off = Math.abs(lost / GAMES - goal(n)); if (!best || off < best.off) best = { off, t, lost: lost / GAMES, L };
    if (off < .04) break;
  }
  if (!best) throw new Error('fase sem solução: ' + n);
  const hasty = g.rng(n + 7); let rash = 0; for (let k = 0; k < GAMES; k++) rash += !plays(best.L, hasty, false);
  const s = g.start(best.L); let max = 0; while (!g.won(s)) { g.take(best.L, s, g.suggest(best.L, s)); max = Math.max(max, s.tray.length); }
  return [best.t, [n + 1, best.L.items.length, best.L.baskets.length, best.L.covers.filter(c => c.length).length, max, Math.round(best.lost * 100), Math.round(rash / GAMES * 100), solved]];
}
const LEVELS = g.TOTAL, { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
if (!isMainThread) { for (let n = FROM + workerData; n < LEVELS; n += 4) parentPort.postMessage([n, pick(n)]); return; }
const all = [];
Promise.all([0, 1, 2, 3].map(k => new Promise((ok, no) => new Worker(__filename, { workerData: k, argv: [FROM] }).on('message', ([n, r]) => all[n] = r).on('error', no).on('exit', ok)))).then(() => {
const seeds = [...FROM ? new Function('const self = {};' + read('seeds.js') + ';return self.SEEDS')().slice(0, FROM) : [], ...all.slice(FROM).map(a => a[0])], report = all.slice(FROM).map(a => a[1]);
fs.writeFileSync(root + '/seeds.js', '// Gerado por tools/pick-levels.js\nself.SEEDS = ' + JSON.stringify(seeds) + ';\n');
console.log('fase objetos caixas cobertos bandeja atento_perde% apressado_perde%'); report.filter((_, i) => FROM || i < 12 || i % 15 === 0).forEach(r => console.log(r.join('\t')));
const late = report.slice(FROM ? 0 : 5).map(r => r[5]); console.log('fases 6+: mínimo', Math.min(...late), 'média', Math.round(late.reduce((a, b) => a + b) / late.length));
});
