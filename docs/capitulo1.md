# O Último Sino • V0.0.127

## Progresso

Examine o rádio na estrada. A clareira leva às três levas originais. A vitória libera a casa. Leia a carta na mesa, que fornece a chave leste. O baú é opcional.

Siga à esquerda até a vila, atravesse a ponte e procure o portão leste. A botica vende munição, ervas e miras. As outras casas têm registros e suprimentos. A praça continua segura. Na fazenda, derrote os três inimigos e pegue a corda no galpão. Use a corda no poço. Na capela toque médio, grave, agudo e médio.

O caminho ao norte da vila leva ao cemitério. Após o confronto, examine o anjo. A manivela permite seguir para a queda-d’água. Entre no moinho, leia o livro e acione a alavanca. O Vigia tem 380 PV. A 12 causa 64 e interrompe, a fenda do elmo recebe 85. Os braços interrompem. Abaixo de metade dos PV a recuperação do golpe acelera. Após a vitória, volte à alavanca e acione o freio no quarto toque. A tela final permite consultar os documentos.

## Arquivos e estado

- data/chapter.js contém mapas, áreas caminháveis, conexões e registros.
- engine/chapter.js gerencia objetivos, itens, batalhas e salvamento. engine/story-ui.js desenha páginas, rotas e enigmas. Os dois mapas antigos usam engine/collisions.js e engine/camera.js.
- combat/warden.js configura os encontros fora da clareira, danos especiais e seis poses do chefe. As arenas e fundos ficam em assets/chapter.
- O jogo guarda um progresso em localStorage, chave cedro.chapter1.v1, no navegador e origem atuais. Nova partida exige confirmação se já há um salvamento. O estado inclui kit, localização e flags. A luta é retomada do começo. Sem armazenamento, o progresso fica apenas na memória da sessão.
- Cada luta garante um mínimo de balas contando caixas na mochila. Revisar os valores após jogar no aparelho.

## Verificação

Rodar os comandos do README. tests/chapter.cjs posiciona o personagem perto dos pontos e usa acertos determinísticos para testar o fluxo até o desfecho. tests/routes.cjs percorre o piso com uma grade de seis pixels. Esses testes não medem o tempo da partida nem a dificuldade em um celular real.
