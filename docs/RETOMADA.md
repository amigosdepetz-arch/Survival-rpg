# Retomada do Survival RPG

## Ponto de partida

- Repositório `amigosdepetz-arch/Survival-rpg`, ramo `main`. Consulte o último commit e o título do index antes de editar. A versão registrada aqui é V0.0.108, reorganização estrutural. A base anterior é [V0.0.107](https://github.com/amigosdepetz-arch/Survival-rpg/commit/9135d55e3cb0b643be7737f979ac68cb99fefd2b).
- O projeto é um protótipo jogável para celular em paisagem, Canvas 800×450. Há um mapa explorável e um encontro de três inimigos. O botão de teste abre o mesmo combate. Vitória e derrota ainda encerram o teste. Reiniciar repõe os recursos.
- O usuário testa no celular e avalia as versões por etapas. Registrar separadamente o que foi testado em código e o que foi aprovado visualmente. Ao produzir arte, preparar sprites funcionais transparentes com escala, paleta e linha de contato equivalentes aos usados no jogo.
- A organização foi solicitada antes das mudanças de jogabilidade. A mira é uma candidata à próxima melhoria. Ainda não há autorização nesta tarefa para modificar o combate.

## O que preservar

A exploração em oito direções tem como marco a V0.0.54. Os três aldeões usam passadas ligadas à distância percorrida e posições fixas por coluna. Alcance da arma e posição inicial são parâmetros independentes. A ameaça soma a formação inicial. O ATB avança simultaneamente para todos. Trocar de arma ou alvo durante a recuperação é permitido. Os ciclos armados, a velocidade da V0.0.106 e a mira mais fechada da calibre 12 são a referência atual.

## Pendências concretas

1. Na pistola, da testa para baixo a mira pode ir ao braço esquerdo em vez de voltar ao tronco. Reproduzir com o analógico solto entre os movimentos. Em [targeting.js](../combat/targeting.js), `selectTarget` pontua os candidatos por distância e direção. Testar conexões anatômicas explícitas é uma proposta.
2. O desarmado causa dano assim que enche a barra. Falta uma animação própria. Ele hoje desfere mais golpes por segundo do que os armados.
3. O machado usa a última revisão do fio da lâmina. A leitura do golpe ainda pode ser refinada. A calibre 12 possui três direções, sem variação vertical de pose. Seu estoque e o acerto garantido são experimentais.
4. Ainda não existem retorno automático ao mapa, vida e munição persistentes, inventário, áudio ou animação de morte. O inimigo abatido sai da tela imediatamente.

## Propostas sem implementação

Parry perfeito com janela temporal, desequilíbrio e recuo por casas, bloqueio entre colunas, seleção por toque e encontros condicionados ao terreno. Há interrupção por região e atraso lateral hoje. Esses efeitos não são um sistema de parry perfeito.

## Roteiro de manutenção

Leia [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md), confirme os arquivos na versão atual e delimite a alteração com o usuário. Rode os testes do [README](../README.md). Antes de publicar, atualize a versão visível, as consultas de cache dos arquivos modificados, o [histórico](../CHANGELOG.md) e este resumo. Mantenha sugestões separadas de decisões aprovadas. Registre o commit e a validação visual pendente na entrega.
