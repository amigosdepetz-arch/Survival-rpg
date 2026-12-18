# Survival RPG

RPG de terror em 2D para celular na horizontal. A V0.0.110 diferencia vida e dano por classe e torna fatal o acerto na testa dos três inimigos. Veja as [decisões de design e próximas etapas](docs/planejamento.md).

**Para retomar em outra conversa, comece pelo [guia de continuidade](docs/RETOMADA.md).** Consulte também as [mecânicas](docs/mecanicas.md), o [balanceamento](docs/balanceamento.md) e o [histórico](CHANGELOG.md).

## Jogar e testar

Com Python 3, execute `python -m http.server 8000` na raiz e abra http://localhost:8000/ no navegador. A aplicação é estática e dispensa instalação de pacotes. No mapa, caminhe até o marcador ou toque em **Testar combate**. O analógico move o personagem e, em combate, seleciona a região. A dispara, B troca o alvo e o botão abaixo de A troca a arma. Reiniciar volta ao mapa.

Para verificar uma alteração, execute na raiz com Node.js 22 ou superior (testado no 24).

```sh
node tests/check.cjs
node tests/simulate.cjs
```

O primeiro verifica exploração, recursos e combate. O segundo compara estratégias com sorteio reproduzível. Ambos usam um navegador simulado. Confira também enquadramento, toque e animações no celular.

## Onde alterar

| Caminho | Responsabilidade |
|---|---|
| [index.html](index.html), [style.css](style.css) | Entrada, ordem dos scripts e interface |
| [engine/](engine/) | Estado compartilhado, controles, movimentação, câmera, colisões e desenho alternativo |
| [combat/](combat/) | Combate, mira, armas, inimigos, animações e desenho da batalha |
| [data/](data/) | Classes, formação do encontro, munição e parâmetros de armas |
| [assets/](assets/) | Imagens ativas de personagens, inimigos e cenários |
| [tests/](tests/) | Verificações e simulações sem dependências externas |
| [archive/](archive/) | Protótipos e recursos fora do carregamento atual |

O navegador executa scripts clássicos com `defer`, em ordem, compartilhando o mesmo escopo. A entrada do ciclo é [engine/game.js](engine/game.js). Mantenha esse arquivo por último e evite nomes globais duplicados. Os dados são arquivos JS para continuar funcionando sem etapa de compilação ou carregamento assíncrono de JSON.
