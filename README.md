# Cantinho

Jogo tranquilo de arrumar a casa: toque nos objetos da pilha para encher as caixas, sem lotar a bandeja.
Sem anúncios, sem cronômetro, e funciona sem internet. O progresso fica salvo no aparelho.

- `art.js`: objetos que as caixas pedem e cômodos
- `core.js`: regras e criação das fases (toda fase é criada com uma solução garantida)
- `house.js`: mapa da casa em 3D (arrastar, aproximar, tocar); imagens em `house/` e medidas em `land.js`, geradas por `tools/house-map.js`
- `sounds/`: miados sintetizados por `tools/meow.py`
- `game.js`: telas, toques e animações
- `sw.js`: funcionamento sem internet (aumente a versão em `CACHE` a cada mudança publicada)
- `tools/build-art.js`: gera as imagens e os contornos dos objetos
- `tools/pick-levels.js`: mede a dificuldade e escolhe as fases (rode de novo se mudar `core.js`, `art.js` ou os contornos)

Para testar no computador: `python3 -m http.server` e abra `http://localhost:8000`.

## Créditos

- Objetos: baseados no [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), da Microsoft (licença MIT, em `sprites/LICENSE.txt`)
- Gatinho (Scottish Straight blue) e cenários: desenhados para este jogo
- Fonte: Lilita One, de Juan Montoreano (licença OFL, em `fonts/LICENSE.txt`)
