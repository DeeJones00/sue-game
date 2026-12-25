// Escolhe as fases e grava seeds.js. Para cada fase, simula 40 partidas de um jogador apressado,
// que pega o que as caixas pedem ou, se não houver, qualquer coisa solta. Quanto mais ele perde, mais a fase exige planejar.
// Uso: node tools/pick-levels.js
const fs = require('fs'), root = require('path').join(__dirname, '..'), read = f => fs.readFileSync(`${root}/${f}`, 'utf8');
const g = new Function(`const self = {}, SEEDS = [];${read('sprites.js')};const SPRITES = self.SPRITES;${read('art.js')};${read('core.js')};return { rng, trySeed, start, take, won, isFree, wanted, suggest }`)();
const LEVELS = 150, TRIES = 120, GAMES = 40;
const goal = n => n === 0 ? .15 : n === 1 ? .5 : n === 2 ? .7 : n < 5 ? .8 : .93; // quanto o apressado deve perder

function careless(L, rand) {
  const s = g.start(L);
  while (!g.won(s)) {
    const free = s.left.filter(i => g.isFree(L, s, i)), good = free.filter(i => g.wanted(s, L.items[i].kind) >= 0), from = good.length ? good : free;
    if (!g.take(L, s, from[rand() * from.length | 0])) return false;
  }
  return true;
}
const seeds = [], report = [];
for (let n = 0; n < LEVELS; n++) {
  let best = null, solved = 0;
  for (let t = 0; t < TRIES; t++) {
    const L = g.trySeed(n, t); if (!L) continue; solved++;
    const rand = g.rng(t + 1); let lost = 0; for (let k = 0; k < GAMES; k++) lost += !careless(L, rand);
    const off = Math.abs(lost / GAMES - goal(n)); if (!best || off < best.off) best = { off, t, lost: lost / GAMES, L };
    if (off < .04) break;
  }
  if (!best) throw new Error('fase sem solução: ' + n);
  const s = g.start(best.L); let max = 0; while (!g.won(s)) { g.take(best.L, s, g.suggest(best.L, s)); max = Math.max(max, s.tray.length); }
  seeds.push(best.t); report.push([n + 1, best.L.items.length, best.L.baskets.length, best.L.covers.filter(c => c.length).length, max, Math.round(best.lost * 100), solved + '/' + (best.t + 1)]);
}
fs.writeFileSync(root + '/seeds.js', '// Gerado por tools/pick-levels.js\nself.SEEDS = ' + JSON.stringify(seeds) + ';\n');
console.log('fase objetos caixas cobertos bandeja apressado_perde%'); report.filter((_, i) => i < 12 || i % 15 === 0).forEach(r => console.log(r.join('\t')));
const late = report.slice(5).map(r => r[5]); console.log('fases 6+: mínimo', Math.min(...late), 'média', Math.round(late.reduce((a, b) => a + b) / late.length));
