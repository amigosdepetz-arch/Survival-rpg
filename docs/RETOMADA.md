# Retomada do Survival RPG

## Ponto de partida

- V0.0.114 em main. A V0.0.113 foi aprovada com pedido de reduzir o recuo pela metade. A V0.0.114 inclui esse ajuste e a morte em seis quadros, ainda sem validação no celular.
- Para recuperar o combate regular, desative fallLab em data/encounters.js. A formação original e o balanceamento foram preservados. A queda ainda é exclusiva do teste.
- Consulte [mecânicas](mecanicas.md) e [planejamento](planejamento.md).

## O que preservar

A exploração em oito direções tem como marco a V0.0.54. Os três aldeões usam passadas ligadas à distância percorrida e posições fixas por coluna. Alcance da arma e posição inicial são parâmetros independentes. A ameaça soma a formação inicial. O ATB avança simultaneamente para todos. Trocar de arma ou alvo durante a recuperação é permitido. Os ciclos armados, a velocidade da V0.0.106 e a mira mais fechada da calibre 12 são a referência atual.

## Pendências concretas
1. A mira da V0.0.109 recebeu aprovação do usuário. O usuário gostou da dificuldade da V0.0.110 e quis mais tempo para decidir. O tempo tático da V0.0.111 foi aprovado. O protagonista ainda encobre parte das pernas do alvo central.
1. A mira usa conexões fixas entre oito regiões. Os testes automatizados passaram, incluindo testa → tronco e poses de ataque. Falta validar o controle no celular.
2. O desarmado causa dano assim que enche a barra. Falta uma animação própria. Ele hoje desfere mais golpes por segundo do que os armados.
3. O machado usa a última revisão do fio da lâmina. A leitura do golpe ainda pode ser refinada. A calibre 12 possui três direções, sem variação vertical de pose. Seu estoque e o acerto garantido são experimentais.
4. Faltam retorno automático ao mapa, vida e munição persistentes, inventário e áudio. Somente o desarmado no teste isolado tem animação de morte.

## Propostas sem implementação

Parry perfeito com janela temporal, desequilíbrio e recuo por casas, bloqueio entre colunas, seleção por toque e encontros condicionados ao terreno. Há interrupção por região e atraso lateral hoje. Esses efeitos não são um sistema de parry perfeito.

## Roteiro de manutenção

Leia [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md), confirme os arquivos na versão atual e delimite a alteração com o usuário. Rode os testes do [README](../README.md). Antes de publicar, atualize a versão visível, as consultas de cache dos arquivos modificados, o [histórico](../CHANGELOG.md) e este resumo. Mantenha sugestões separadas de decisões aprovadas. Registre o commit e a validação visual pendente na entrega.
