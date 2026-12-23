# Retomada do Survival RPG

## Ponto de partida

- V0.0.139 em main. Capítulo I completo. Ler [roteiro técnico](capitulo1.md) antes de alterar o fluxo. Mantida a luta da clareira com ameaça 3, 5 e 6.
- Colisões da vila ajustadas ao piso. Verificar acessos com node tests/village.cjs e conferir a sobreposição das duas chaminés ao sair da ponte.
- O jogo começa na estrada. A clareira dá acesso à casa e à vila. Na exploração, A interage e B abre o diário. Salvamento local automático.
- Efeitos em engine/audio.js. Testar o primeiro toque, volume e retomada do áudio no iPhone.
- A entrada dura 4,76 s depois da animação de morte. Ajustar gateTiming e gateEntry em combat/waves.js, sem mudar a cadência geral da caminhada.
- A investida do desarmado dura 0,8 s antes da cena. Validar no celular. Mantidas as reações das três classes e o tempo tático.
- Consulte [mecânicas](mecanicas.md) e [planejamento](planejamento.md).

## O que preservar

A exploração em oito direções tem como marco a V0.0.54. Os três aldeões usam passadas ligadas à distância percorrida e posições fixas por coluna. Alcance da arma e posição inicial são parâmetros independentes. A ameaça soma a formação inicial. O ATB avança simultaneamente para todos. Trocar de arma ou alvo durante a recuperação é permitido. Os ciclos armados, a velocidade da V0.0.106 e a mira mais fechada da calibre 12 são a referência atual.

## Pendências concretas
1. A mira da V0.0.109 recebeu aprovação do usuário. O usuário gostou da dificuldade da V0.0.110 e quis mais tempo para decidir. O tempo tático da V0.0.111 foi aprovado. O protagonista ainda encobre parte das pernas do alvo central.
2. O agarrão pausa o combate. A faixa verde dá cerca de 176 ms por passagem. Ajustar a duração em combat/grab.js conforme o teste de toque.
3. O machado usa a última revisão do fio da lâmina. A leitura do golpe ainda pode ser refinada. A calibre 12 possui três direções, sem variação vertical de pose. Seu estoque e o acerto garantido são experimentais.
4. Validar no iPhone o salvamento em recarga, duração real, volume, legibilidade das pistas e dificuldade do Vigia.

## Propostas sem implementação

Parry perfeito com janela temporal, desequilíbrio e recuo por casas, bloqueio entre colunas, seleção por toque e encontros condicionados ao terreno. Há interrupção por região e atraso lateral hoje. Esses efeitos não são um sistema de parry perfeito.

## Roteiro de manutenção

Leia [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md), confirme os arquivos na versão atual e delimite a alteração com o usuário. Rode os testes do [README](../README.md). Antes de publicar, atualize a versão visível, as consultas de cache dos arquivos modificados, o [histórico](../CHANGELOG.md) e este resumo. Mantenha sugestões separadas de decisões aprovadas. Registre o commit e a validação visual pendente na entrega.

## Teste V0.0.130
- Rodar também `node tests/playtest.cjs`. O sinalizador debug em engine/collisions.js só controla a exibição. Verde indica piso, vermelho indica bloqueio, amarelo marca os pés.
- Menu → Combates ou Combates no desfecho. O modo practice impede que o treino salve sobre o capítulo.
- A pistola vem carregada. Os cartuchos da estrada passam pelo inventário. Saves antigos mantêm seus itens. A chave cedro.chapter1.v1 permanece igual.
- A inscrição do badalo usa a marca well desde a V0.0.129. Conferir com `node tests/bells.cjs`.
- V0.0.130 — tests/village.cjs cobre os seis pontos de referência, os dois sentidos da ponte e as cinco coletas da vila.
- V0.0.131 — battleFloor em combat/enemies.js define a altura inicial dos pés e a escala por arena. Rodar node tests/floor.cjs após ajustar a perspectiva.
- V0.0.132 — Fazenda com 2 levas e cemitério com 3. Campanha nova com 24 inimigos. Ver tests/waves.cjs e tests/chapter.cjs.

## V0.0.133 — Marcha do Cedro
- engine/tactical.js controla o modo Tiro tático. Chave cedro.tactical.v1 separada de cedro.chapter1.v1. A retomada repete a fase atual.
- Três classes novas em data/enemies.js. Arte em assets/enemies/march133.webp e strike133.webp. A rota reutiliza o combate, o inventário e o chefe.
- A marcha de 4,4 segundos usa a vista de costas, seguida de reposição de até 20 PV e reserva de pistola. Rodar node tests/tactical.cjs.

### V0.0.134 — Fôlego
Apenas Marcha do Cedro usa combat/breath.js e assets/characters/shoulder134.webp. O relógio de precisão usa segundos reais. O combate desacelera a 10% durante a mira. Validar em tests/breath.cjs e tests/tactical.cjs e conferir toque prolongado no Safari.

### V0.0.135 — Precisão
combat/breath.js define as quatro faixas por arma, distância e região. A mira de precisão garante ao menos dano normal na pistola. tests/precision.cjs cobre os limites e o dano das duas armas.

### V0.0.136 — Tiros na cabeça
No Tiro tático, a pistola tira 25%, 50%, 75% ou 100% dos PV máximos de um inimigo comum na cabeça, com arredondamento para cima. A fenda do elmo mantém o dano próprio do chefe.

### V0.0.137 — Mercador e arremessadores
- Tiro tático tem 34 oponentes, incluindo 10 arremessadores. combat/ranged.js embaralha as posições e troca uma classe dentro do orçamento de ameaça. Dinamite e foice aparecem em ordem na clareira. A última leva da fazenda e a do cemitério têm dois atiradores.
- Segurar Reagir acompanha o projétil. Soltar tenta interceptar. Acertar a dinamite no azul atinge a retaguarda e a linha de frente, verde atinge a frente. A foice tem defesa total, parcial e erro.
- engine/market.js usa stock[7] para moedas e sortie.levels para vitalidade, cano e coronha. Salvar na saída da loja ou na entrada da próxima fase. O chefe encerra a jornada sem loja.
- Testar com node tests/market.cjs e node tests/tactical.cjs. No aparelho, conferir captura e cancelamento do toque e leitura dos preços na horizontal.

### V0.0.138 — Orientação e progressão
- engine/portrait.js desenha a interface vertical em 450 × 800. launchChapter restaura 800 × 450. Conferir setas, segurar e soltar, captura do ponteiro e menus no celular.
- Os grupos do capítulo continuam separados de tacticalWaves. O modo tático tem 50 oponentes em 12 levas mais chefe. Dano cresce 25 pontos percentuais por fase e 3 por leva adicional, cadência 5% por fase. Sem ajuste por perfil do jogador.
- engine/results.js pontua a leva uma vez e acumula o total no checkpoint. Depois de uma fase, marcha e loja antes de salvar a próxima fase. Na loja, consumíveis usam o estoque original, equipamentos usam os três níveis de sortie.levels.
- Testes principais em tests/portrait.cjs, tests/market.cjs, tests/tactical.cjs e tests/chapter.cjs.

### V0.0.139 — Mira
- steer usa aimNeighbors para seguir a anatomia. Nas extremidades laterais, repetir a direção troca o inimigo e centraliza a mira no tronco. Testar com node tests/portrait.cjs.
