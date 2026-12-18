# Retomada do Survival RPG

## Ponto de partida

- Repositório `amigosdepetz-arch/Survival-rpg`, ramo `main`. Consulte o último commit e o título do index antes de editar. A V0.0.112 revisa as poses da pistola. Consulte o [balanceamento](balanceamento.md) e o [planejamento](planejamento.md).
- O projeto é um protótipo jogável para celular em paisagem, Canvas 800×450. Há um mapa explorável e um encontro de três inimigos. O botão de teste abre o mesmo combate. Vitória e derrota ainda encerram o teste. Reiniciar repõe os recursos.
- O usuário testa no celular e avalia as versões por etapas. Registrar separadamente o que foi testado em código e o que foi aprovado visualmente. Ao produzir arte, preparar sprites funcionais transparentes com escala, paleta e linha de contato equivalentes aos usados no jogo.
- Testar a leitura da pistola nas três colunas no celular antes de avançar para quedas e recuperação. Agarrão, QTE, quadrinhos e três levas continuam no planejamento.

## O que preservar

A exploração em oito direções tem como marco a V0.0.54. Os três aldeões usam passadas ligadas à distância percorrida e posições fixas por coluna. Alcance da arma e posição inicial são parâmetros independentes. A ameaça soma a formação inicial. O ATB avança simultaneamente para todos. Trocar de arma ou alvo durante a recuperação é permitido. Os ciclos armados, a velocidade da V0.0.106 e a mira mais fechada da calibre 12 são a referência atual.

## Pendências concretas
1. A mira da V0.0.109 recebeu aprovação do usuário. O usuário gostou da dificuldade da V0.0.110 e quis mais tempo para decidir. O tempo tático da V0.0.111 foi aprovado. A V0.0.112 aguarda avaliação no celular. O protagonista ainda encobre parte das pernas do alvo central.
1. A mira usa conexões fixas entre oito regiões. Os testes automatizados passaram, incluindo testa → tronco e poses de ataque. Falta validar o controle no celular.
2. O desarmado causa dano assim que enche a barra. Falta uma animação própria. Ele hoje desfere mais golpes por segundo do que os armados.
3. O machado usa a última revisão do fio da lâmina. A leitura do golpe ainda pode ser refinada. A calibre 12 possui três direções, sem variação vertical de pose. Seu estoque e o acerto garantido são experimentais.
4. Ainda não existem retorno automático ao mapa, vida e munição persistentes, inventário, áudio ou animação de morte. O inimigo abatido sai da tela imediatamente.

## Propostas sem implementação

Parry perfeito com janela temporal, desequilíbrio e recuo por casas, bloqueio entre colunas, seleção por toque e encontros condicionados ao terreno. Há interrupção por região e atraso lateral hoje. Esses efeitos não são um sistema de parry perfeito.

## Roteiro de manutenção

Leia [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md), confirme os arquivos na versão atual e delimite a alteração com o usuário. Rode os testes do [README](../README.md). Antes de publicar, atualize a versão visível, as consultas de cache dos arquivos modificados, o [histórico](../CHANGELOG.md) e este resumo. Mantenha sugestões separadas de decisões aprovadas. Registre o commit e a validação visual pendente na entrega.
