// Folha de conferência dos modelos: node tools/preview.js <pasta do pacote three> <saida.png> [nomes separados por vírgula | arquivo.js]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), models = require('./models.js');
const [, , three, out, pick] = process.argv;
(async () => {
  const list = models.shots(pick && pick.split(',')), browser = await chromium.launch(), W = 230, C = 7, jobs = list.map((s, i) => [s, i]), tiles = [];
  await Promise.all([0, 1, 2].map(async () => {
    const page = await browser.newPage(); await models.open(page, three);
    while (jobs.length) { const [s, i] = jobs.shift(); tiles[i] = await page.evaluate(async ([s, W]) => { const c = document.createElement('canvas'); c.width = c.height = W; const X = c.getContext('2d'); X.fillStyle = '#d9a877'; X.fillRect(0, 0, W, W); X.font = '12px sans-serif'; try { const o = await STUDIO.shoot(k => MODEL(s, k), s), q = 420, z = W / q; for (const l of [o.shadow, o.body]) X.drawImage(l, 110, 80, q, q, 0, 0, W, W); X.fillStyle = '#222'; X.fillText(s.id + '  ' + o.size.map(Math.round).join('x'), 4, 12); } catch (e) { X.fillStyle = 'red'; X.fillText(s.id, 4, 12); return { src: c.toDataURL(), err: String(e.stack || e).slice(0, 300) }; } return { src: c.toDataURL() }; }, [s, W]); }
  }));
  tiles.forEach((t, i) => t.err && console.log(list[i].id, t.err));
  const page = await browser.newPage({ viewport: { width: C * W, height: Math.ceil(list.length / C) * W } }); await page.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap">${tiles.map(t => `<img src="${t.src}">`).join('')}`); await page.screenshot({ path: out }); await browser.close(); console.log(list.length, 'imagens');
})();
