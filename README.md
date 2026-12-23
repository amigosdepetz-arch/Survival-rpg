# Survival RPG

RPG de terror em 2D para celular na horizontal. A V0.0.137 traz o primeiro capítulo jogável, **O Último Sino**. Abra Nova partida ou Continuar. O primeiro toque ativa o áudio. Use o botão Som ligado para silenciar. Na exploração ou no combate, toque em Itens, escolha o ícone e toque em Usar ou Combinar. Voltar retoma o combate.

**Para retomar em outra conversa, comece pelo [guia de continuidade](docs/RETOMADA.md).** Consulte também as [mecânicas](docs/mecanicas.md), o [balanceamento](docs/balanceamento.md) e o [histórico](CHANGELOG.md).

## Jogar e testar
**Tiro tático → Iniciar** abre Marcha do Cedro. A campanha permanece em Nova partida ou Continuar. O modo tático guarda seu próprio progresso no início de cada leva.
No Tiro tático, escolha o alvo com B e a região pelo analógico. Segure A para prender a respiração e solte no azul para um crítico. Verde dá dano forte, amarelo normal, laranja de raspão e vermelho erra. Após quatro passagens o jogador recupera o fôlego sem gastar munição.
Quando um projétil aparecer, segure **Reagir** e solte no centro. A defesa usa uma passagem e independe de munição e recarga. Os arremessadores ficam vulneráveis ao levantar o braço. Entre levas, selecione um item, toque em Comprar e depois em Seguir para confirmar a etapa. As melhorias duram até o fim da jornada.

Na exploração, Menu → Combates abre os quatro treinos independentes. Menu → Ocultar limites desliga o desenho da colisão. Em nova partida, procure três caixas na estrada e uma mira no tronco da clareira. Use os cartuchos pelo inventário antes de disparar a 12.

Com Python 3, execute `python -m http.server 8000` na raiz e abra http://localhost:8000/ no navegador. A aplicação é estática e dispensa instalação de pacotes. Comece pelo rádio na caminhonete. A examina o ponto próximo, B abre o diário com o mapa e a rota. Menu pausa o jogo. O analógico move o personagem e, em combate, seleciona a região. A dispara, B troca o alvo e o botão abaixo de A troca a arma. Reiniciar volta ao mapa.

Para verificar uma alteração, execute na raiz com Node.js 22 ou superior (testado no 24).

```sh
node tests/fall.cjs
node tests/armed.cjs
node tests/grab.cjs
node tests/hurt.cjs
node tests/waves.cjs
node tests/village.cjs
node tests/routes.cjs
node tests/warden.cjs
node tests/chapter.cjs
node tests/bells.cjs
node tests/playtest.cjs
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
