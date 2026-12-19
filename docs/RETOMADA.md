# Retomada do Survival RPG

## Ponto de partida

- V0.0.126 em main. O marcador inicia três levas com ameaça 3, 5 e 6. Ver combat/waves.js e combat/supplies.js. Testar toques no inventário e entrada pelo portão no celular.
- Colisões da vila ajustadas ao piso. Verificar acessos com node tests/village.cjs e conferir a sobreposição das duas chaminés ao sair da ponte.
- A clareira é o mapa inicial. À direita fica o encontro original e à esquerda a ligação com a vila, sem combate. O inventário acompanha a troca de mapas. Validar no iPhone a interação com as portas e as colisões.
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
4. Faltam retorno automático ao mapa, persistência após o encontro, loja e música. As três classes têm animação de morte no combate.

## Propostas sem implementação

Parry perfeito com janela temporal, desequilíbrio e recuo por casas, bloqueio entre colunas, seleção por toque e encontros condicionados ao terreno. Há interrupção por região e atraso lateral hoje. Esses efeitos não são um sistema de parry perfeito.

## Roteiro de manutenção

Leia [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md), confirme os arquivos na versão atual e delimite a alteração com o usuário. Rode os testes do [README](../README.md). Antes de publicar, atualize a versão visível, as consultas de cache dos arquivos modificados, o [histórico](../CHANGELOG.md) e este resumo. Mantenha sugestões separadas de decisões aprovadas. Registre o commit e a validação visual pendente na entrega.
