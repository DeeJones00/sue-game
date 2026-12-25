# Cantinho

Jogo tranquilo de arrumar a casa: toque nos objetos da pilha para encher as cestas, sem lotar a bandeja.
Sem anúncios, sem cronômetro, e funciona sem internet. O progresso fica salvo no aparelho.

- `art.js`: desenhos dos objetos e cômodos
- `core.js`: regras e criação das fases (toda fase é criada com uma solução garantida)
- `game.js`: telas, toques e animações
- `sw.js`: funcionamento sem internet (aumente a versão em `CACHE` a cada mudança publicada)

Para testar no computador: `python3 -m http.server` e abra `http://localhost:8000`.
