# Cantinho

Jogo tranquilo de arrumar a casa: toque nos objetos da pilha para encher as caixas, sem lotar a bandeja.
Sem anúncios, sem cronômetro, e funciona sem internet. O progresso fica salvo no aparelho.

- `art.js`: cômodos e os tipos de objeto de cada um
- `core.js`: regras e criação das fases (toda fase é criada com uma solução garantida)
- `spots.js`: superfícies 3D de cada cômodo onde os objetos se apoiam ou se penduram (gerado)
- `house.js`: mapas da casa, da cidade, da fazenda, do centro e da ilha em 3D (arrastar, aproximar, tocar); imagens em `house/`, `city/`, `farm/`, `town/` e `island/` e medidas em `land.js`, geradas por `tools/house-map.js`, `tools/city-map.js`, `tools/farm-map.js`, `tools/town-map.js` e `tools/island-map.js`
- `sounds/`: miados sintetizados por `tools/meow.py`
- `game.js`: telas, câmera do cômodo (arrastar e aproximar), toques e animações
- `sw.js`: funcionamento sem internet (aumente a versão em `CACHE` a cada mudança publicada)
- `tools/rooms.js`: cenários e móveis (do capítulo 2 em diante, um arquivo por lugar em `tools/places/`; `tools/fazenda.js`, `tools/centro.js` e `tools/ilha.js` têm as peças comuns da fazenda, do centro e da ilha); `tools/models/`: objetos em 3D, um arquivo por cômodo; `tools/render3d.js`: fotografa os objetos com a câmera e a luz dos móveis
- `tools/preview.js`: folha para conferir os objetos
- `tools/build-art.js`: gera todas as imagens (precisa do pacote `three` 0.170)
- `tools/pick-levels.js`: mede a dificuldade e escolhe as fases (rode de novo se mudar `core.js`, `art.js` ou os contornos; `node tools/pick-levels.js 101-125` escolhe só essas)

Para testar no computador: `python3 -m http.server` e abra `http://localhost:8000`.

## Créditos

- Objetos: modelados em 3D para este jogo
- A gatinha (Scottish Straight azul), esculpida em `tools/models/0-uli.js`, e os cenários: feitos para este jogo
- Fonte: Lilita One, de Juan Montoreano (licença OFL, em `fonts/LICENSE.txt`)
