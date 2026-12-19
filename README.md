# Survival RPG

RPG de terror em 2D para celular na horizontal. A V0.0.126 começa na clareira e conecta a vila sem combate. O primeiro toque ativa o áudio. Use o botão Som ligado para silenciar. Na exploração ou no combate, toque em Itens, escolha o ícone e toque em Usar ou Combinar. Voltar retoma o combate.

**Para retomar em outra conversa, comece pelo [guia de continuidade](docs/RETOMADA.md).** Consulte também as [mecânicas](docs/mecanicas.md), o [balanceamento](docs/balanceamento.md) e o [histórico](CHANGELOG.md).

## Jogar e testar

Com Python 3, execute `python -m http.server 8000` na raiz e abra http://localhost:8000/ no navegador. A aplicação é estática e dispensa instalação de pacotes. Na clareira, siga à direita para o combate junto à casa ou à esquerda para a vila. Volte pelo sul da trilha de entrada. O analógico move o personagem e, em combate, seleciona a região. A dispara, B troca o alvo e o botão abaixo de A troca a arma. Reiniciar volta ao mapa.

Para verificar uma alteração, execute na raiz com Node.js 22 ou superior (testado no 24).

```sh
node tests/fall.cjs
node tests/armed.cjs
node tests/grab.cjs
node tests/hurt.cjs
node tests/waves.cjs
node tests/village.cjs
node tests/audio.cjs
node tests/check.cjs
node tests/simulate.cjs
```

Os quatro primeiros verificam as reações dos inimigos, o agarrão e o dano do protagonista. Depois do teste de levas, os dois últimos usam a formação regular para verificar regressões e comparar estratégias. Todos usam um navegador simulado. Confira também enquadramento, toque e animações no celular.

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
