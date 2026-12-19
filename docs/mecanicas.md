# Mecânicas e referências de arte

## Exploração

O capítulo começa na estrada. A clareira inicia em (830, 500). A exclamação perto da casa em (1430, 510) dispara o combate em um raio de 48 pixels. A transição dura 850 ms. À esquerda ou no alto da trilha entra-se na vila em (158, 835), sem combate, com zoom de 1,6×. A saída inferior dessa trilha leva à clareira. O inventário acompanha o jogador nos mapas e no combate. Reiniciar repõe o estoque inicial.

As trilhas, portas e obstáculos ficam em [collisions.js](../engine/collisions.js). As sobreposições de ponte, poço, telhados e obstáculos da clareira ficam em [camera.js](../engine/camera.js). O som da fechadura toca uma vez por aproximação.

## Combate

[encounters.js](../data/encounters.js) define o gatilho e a formação. [battle.js](../combat/battle.js) cria o estado e atualiza a batalha. [enemies.js](../combat/enemies.js) trata avanço, perspectiva, preparação, golpe e retorno. A distância lógica permanece no alcance durante a investida. A distância aparente muda a escala, a posição de mira e a probabilidade de acerto da pistola.

O jogador começa com 100 PV e barra cheia. Cada disparo consome uma unidade de munição e a barra de ação. A recuperação de 2 s é compartilhada entre armas. B passa ao próximo inimigo vivo na ordem da formação e volta a mirar no tronco. A seleção anatômica é mantida durante as mudanças de pose. O analógico repete a seleção a cada 330 ms enquanto está inclinado.
Com a barra cheia, inclusive na abertura, o indicador TÁTICO ×0,1 sinaliza que avanço, carga, golpes e recuperação dos inimigos passam a 10% da velocidade. O analógico e os botões continuam em tempo real. Disparar com qualquer arma restaura o ritmo normal por 2 s, mesmo se errar. Trocar de arma ou alvo preserva o tempo tático.

| Região | Chance base da pistola | Dano | Efeito de um acerto |
|---|---:|---:|---|
| Testa | 25% | Fatal | Elimina qualquer uma das três classes atuais |
| Braço | 65% | 15 | Interrompe e atordoa por 0,6 s |
| Tronco | 95% | 25 | Dano direto |
| Perna | 75% | 15 | Desequilibra, recua meia casa e reduz avanço |
| Pé | 50% | 10 | Derruba, recua uma casa e reduz avanço |

Os dois braços, pernas e pés são independentes. A ordem dos oito pontos em [targeting.js](../combat/targeting.js) deve coincidir com os vetores em [weapons.js](../data/weapons.js). A chance base corresponde à distância 2. Cada unidade mais perto soma 5 pontos percentuais e cada unidade mais longe subtrai 5, com teto de 98% e piso de 15% na testa ou 35% nas demais regiões.

Perna ou pé reduz a velocidade para 65% até o fim do encontro. O vizinho vivo no lado correspondente, a menos de uma unidade de diferença em profundidade lógica, também pode perder a preparação e ficar parado por 1 s. Um ataque armado interrompido antes do impacto retorna em 0,3 s sem aplicar o dano pendente.

A pistola tem 24 balas. A calibre 12 tem 3 cartuchos e elimina o alvo diretamente. O indicador de 100% corresponde ao comportamento atual. O disparo ignora o sorteio da pistola. Zera preparações em curso e cancela golpes ainda sem impacto. Quem só está andando continua. A direção do clarão fica presa à coluna original por 0,18 s. Veja [combat/weapons.js](../combat/weapons.js).

## Navegação da mira desde a V0.0.109

A tabela de conexões em targeting.js determina a região. A posição do marcador segue os pontos de cada pose. As direções são as da tela. O inimigo está de frente para o jogador.

Desde a V0.0.112, a coluna do inimigo define a direção da pistola. A altura usa o mesmo ponto projetado do marcador, inclusive durante investidas. As cinco linhas mudam em 175, 245, 282 e 334 pixels no eixo vertical da tela de 800×450. A folha original foi preservada.

- Do tronco, subir seleciona a testa. Da testa, descer volta ao tronco.
- Do tronco, mover para um lado seleciona o braço daquele lado. Inverter o sentido horizontal volta ao tronco.
- As diagonais inferiores escolhem a perna do lado correspondente. Para baixo em linha reta mantém a preferência anterior pela perna à direita da tela.
- Da perna, descer seleciona o pé correspondente. Subir faz o trajeto inverso até o tronco. Mover na horizontal alterna entre os dois lados.
- Para dar um passo por vez, solte o analógico entre movimentos. Mantê-lo pressionado repete o comando a cada 330 ms. O botão B continua trocando de alvo e voltando ao tronco.

## Sprites ativos

| Recurso | Célula | Organização |
|---|---|---|
| Exploração | 96×144 | 8 direções, 4 quadros de passo, espelhamento lateral |
| Pistola | 192×187 | 7 colunas × 5 linhas, apenas colunas 2, 4 e 6 em uso |
| Calibre 12 | 288×200 | 3 colunas por direção, linhas de mira e disparo |
| Desarmado | 96×144 | 8 passos e pose parada |
| Machado | 112×152 | 8 passos, pose pronta e 6 quadros de ataque |
| Garfo | 136×152 | 8 passos, pose pronta e 6 quadros de ataque |

Preservar transparência e alinhamento dos pés. A correção de cor dos aldeões armados fica em [animations.js](../combat/animations.js). Conferir também os pontos anatômicos por pose em targeting.js. Os números nos nomes dos arquivos identificam a origem da arte. Uma versão nova do jogo pode reutilizar imagens antigas.

## Reações no combate

A formação parte da distância 4. A pistola causa desequilíbrio na perna (0,8 s e meia casa) e queda no pé (0,56 s e uma casa), com limite na casa 4. A direção acompanha o lado atingido. Um disparo em quem já está no chão causa dano sem reiniciar a queda.

A folha villager_fall_v113.webp contém nove quadros de 160×152. O quinto permanece 3 s no chão e os quatro finais duram 1 s no total. Durante a reação, a carga do inimigo permanece zerada. A reação usa tempo normal, mesmo com a barra do jogador cheia. Ao voltar a caminhar, o tempo tático volta a valer. Os testes de regressão e as simulações continuam usando o encontro regular.

Ao zerar a vida, o desarmado usa villager_death_v114.webp com seis quadros de 160×152. Se já estiver no chão ou levantando, a sequência começa na pose equivalente. A vitória bloqueia ações imediatamente. O aviso aparece no alto após a animação, deixando o último quadro visível.

Garfo e machado usam cada um uma folha de 12 poses de 160×152, sete para desequilíbrio, queda e recuperação e cinco para morte. As duas classes seguem os mesmos tempos e recuos do desarmado. O tiro interrompe a investida a partir da posição aparente do inimigo. O protagonista fica translúcido durante a reação central ou ao mirar baixo no centro. B troca o alvo vivo.

## Agarrão da V0.0.117

Ao completar a carga em contato, o desarmado abre os braços por 0,3 s, avança por 0,3 s e agarra por 0,2 s com aproximação de câmera, tremor leve e bordas escuras. O combate pausa desde o início da investida. A cena do medidor aparece aos 0,8 s. Após 0,4 s de preparação, o marcador desce e sobe em 1,5 s por sentido. A primeira pressão de A durante o movimento escolhe o resultado pela posição exibida, sem consumir munição. O quadro de resultado dura 0,65 s.

- Vermelho ou tempo esgotado causa 15 de dano.
- Amarelo empurra o agressor meia casa.
- Verde derruba o agressor com recuo de uma casa e interrompe os demais em distância aparente de até duas casas. Eles perdem a carga e ficam parados por 1 s de combate.

O resultado é aplicado uma única vez ao retornar à batalha. Reiniciar cancela a cena. As imagens ficam em assets/grab e os tempos e limites em combat/grab.js.

## Reação de dano da V0.0.119

O garfo, o machado e a falha no agarrão acionam uma reação de 0,90 s. Os quadros duram 160, 250, 290 e 200 ms. O vermelho entra em 140 ms e desaparece gradualmente, com opacidade máxima de 14%. Golpes sobrepostos aplicam dano sem reiniciar a sequência. A folha leon_dano.webp tem quatro colunas de 208×187, pistola na primeira linha e calibre 12 na segunda. A animação acompanha a arma equipada sem travar os controles. O disparo da calibre 12 tem prioridade visual enquanto o clarão da arma estiver ativo. Sem a folha carregada, permanece a pose de mira com o clarão vermelho.

## V0.0.121 • Portão e inventário

A partida começa com desarmado e machado. Entram depois dois desarmados com um garfo central. O trio original encerra o encontro. Cada leva começa na distância 4, com a barra do jogador cheia. As portas abrem e fecham em cinco quadros entre as levas. Só a última concede vitória. A formação isolada de createBattle() permanece para os testes de regressão. O mapa chama createBattle(1).

Itens pausa o combate fora de agarrões e transições. Selecione um ícone, use o botão inferior e toque em Voltar. O laboratório começa com uma unidade por item. O capítulo usa o kit de launchChapter. Os drops são automáticos e fixos por posição em combat/supplies.js. Vida, arma, munições, efeitos e estoque passam para a leva seguinte. Reiniciar volta ao mapa e limpa o encontro.

A verde cura 25 PV, a vermelha combina com uma verde para curar 60 e o spray completa os PV. A cura respeita o teto de 100. O estimulante reduz de 2 para 1 segundo as próximas três recuperações, incluindo a que estiver em andamento. A mira garante um disparo de pistola, mesmo na testa. A calibre 12 preserva a mira. As caixas dão seis balas ou um cartucho. Na campanha, as moedas compram recursos na botica.
