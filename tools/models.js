// Junta tools/models/*.js e abre o estúdio 3D (tools/render3d.js) numa página
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'models');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort(), all = {};
for (const f of files) new Function('MODELS', fs.readFileSync(path.join(dir, f), 'utf8'))(o => { for (const n in o) { if (all[n]) throw Error('repetido: ' + n); all[n] = { ...o[n], file: f }; } });
// ids: nome-variação-lado. l/r = de frente para a esquerda/direita; dl/dr = pendurado na quina esquerda/direita; wl/wr = na parede esquerda/direita
const idsOf = m => { const two = (f, a, b) => !m[f] ? [] : m.v.flatMap((_, i) => m.v.length < 3 ? [`${m.id}-${i}-${a}`, `${m.id}-${i}-${b}`] : [`${m.id}-${i}-${i % 2 ? b : a}`]); return [...two('make', 'l', 'r'), ...two('hang', 'dl', 'dr'), ...two('wall', 'wr', 'wl')]; };
const KINDS = Object.fromEntries(Object.entries(all).map(([n, m]) => [n, idsOf(m)]));
const shot = id => { const [slug, v, side] = id.split('-'); const name = Object.keys(all).find(n => all[n].id === slug); return { id, name, file: all[name].file, v: +v, side, hang: side[0] === 'd', wall: side[0] === 'w' }; };
const shots = pick => Object.entries(KINDS).filter(([n]) => !pick || pick.includes(n) || pick.includes(all[n].file)).flatMap(([, ids]) => ids.map(shot));
async function open(page, three) {
  page.on('pageerror', e => console.log('erro na página:', e.message));
  await page.addScriptTag({ content: 'var exports={},module={exports};' + fs.readFileSync(path.join(three, 'build/three.cjs')) + ';window.THREE=module.exports;module=undefined' });
  await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'render3d.js'), 'utf8') + ';window.STUDIO=studio(THREE);window.ALL={};window.MODELS=o=>Object.assign(ALL,o);' + files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n')
    + `;window.MODEL=(s,k)=>{const m=ALL[s.name],g=m[s.hang?'hang':s.wall?'wall':'make'](k,m.v[s.v]);return s.side==='dr'?k.swap(g):/r$/.test(s.side)&&!s.wall||s.side==='wl'?g.rz(-90):g}` });
}
module.exports = { KINDS, shot, shots, open };
