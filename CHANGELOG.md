# Histórico de desenvolvimento

## Marco estável — V0.0.54
- Movimentação em oito direções, cadência ajustada, colisões e profundidade.
- Correção do desaparecimento do personagem por índice de sprite negativo.
- Base visual e movimentação aprovadas pelo usuário.

## V0.0.55 — Primeiro encontro
- Marcador provisório próximo ao spawn.
- Ativação por proximidade, interrupção da movimentação e transição para preto (850 ms).
- Teste de transição aprovado pelo usuário.

## V0.0.56 — Cenário de confronto
- Encontro transferido para junto da cerca (1430, 510).
- Novo fundo de batalha inspirado na cabana e cerca, com revelação gradual.
- Pendente: reformular a perspectiva como corredor entre casa e cerca, afunilando ao fundo. Manter a imagem atual por enquanto.
- Combate, personagens e interface de batalha ainda não implementados.

## V0.0.57 — Uniformização de luminosidade
- Referência: sprite da diagonal inferior (SE).
- Correção de luminosidade por folha de sprites, limitada a fatores de 0,78–1,22, preservando transparência, geometria e cadência.
- Arquivos originais preservados; ajuste em memória, sem regeneração.
- Validação visual aprovada pelo usuário: diferença de luminosidade resolvida.

## V0.0.58 — Cenário de confronto revisado
- Novo fundo em perspectiva de corredor entre cabana e cerca, fechado por cerca ao fundo, sem machado ou personagem.
- Arte aprovada pelo usuário; integração pendente de teste no jogo.
- Fundo anterior preservado; nenhuma alteração de mecânica.

## V0.0.59 — Leon em terceira pessoa
- Sprite 2D aprovado, isolado com transparência, em primeiro plano no canto inferior direito, altura de 350 px na tela lógica de 800 × 450.
- Cenário e transição preservados. Mira e combate ainda não implementados.
- Pendente: validar enquadramento no jogo.

## V0.0.60 — Teste de posturas de mira
- Três sprites horizontais com quadril alinhado, âncora x=520 (65% da tela).
- Analógico esquerda/direita seleciona postura; cima/baixo retorna ao centro. Última postura permanece ao soltar.
- Sem disparos, laser, inimigos ou turnos. Pendente: validação visual.

## V0.0.61 — Correção de recortes
- Três arquivos independentes, extraídos da arte original, com âncora no quadril e altura de 350 px.
- Botão Testar combate para acesso direto.
- Sem mudanças na mecânica; validação visual pendente.

## V0.0.62 — Limpeza e nova publicação
- Removidos do estado atual: . Histórico preservado.
- Mantidas as correções da V0.0.61; nova publicação após timeout do Pages.

## V0.0.63 — Enquadramento de combate
- Leon centralizado horizontalmente, com altura de 55% da tela e base na borda inferior.
- Mantidas as três posturas atuais; matriz de 35 poses ainda não integrada.

## V0.0.64 — Mira em dois eixos
- 35 poses (7 × 5), atlas transparente com células de 192 × 187 e quadril centralizado.
- Analógico movimenta a postura progressivamente em ambos os eixos; altura nominal de 55% preservada.
- Sem laser ou disparos; validação visual pendente.

## Diretriz de registro
Registrar cada versão posterior à V0.0.54, suas alterações, validações e pendências. Preservar o marco estável.

## V0.0.78 — Crosshair on restored V64
- Visible crosshair shares continuous analog coordinates with original 35-pose atlas. No other combat mechanics added.

## V0.0.79 — Vertical aim calibration
- Highest aiming pose reached at crosshair y=140 (canvas 450 high); pose remains clamped above that point while crosshair remains free. Horizontal mapping unchanged.

## V0.0.80 — Central aim tolerance
- Widen central horizontal pose selection; nearby crosshair positions use the same forward-facing sprite. Vertical calibration unchanged.

## V0.0.81 — Visible pose selection board
- 7x5 grid at x220–580 y125–315, active cell highlighted. Crosshair outside board clamps to edge poses. Original atlas unchanged.

## V0.0.82 — Local pose calibration
- Grid column 6, row 3 now uses the same sprite as column 6, row 1, based on screenshot feedback. Other cells unchanged.

## V0.0.83 — Central pose band
- Central three columns share forward-facing sprites; upper two rows of this band use the reference top-center pose. Prior right cell override retained.

## V0.0.84 — Rightmost cell calibration
- Row 3 column 7 shares the exact pose of row 3 column 6. Prior calibrations preserved.

## V0.0.85 — Left cell calibration
- Row 3 column 2 uses the pose of row 2 column 2. Other cells unchanged.

## V0.0.86 — Static enemy target test
- Static dark south sprite with eight fixed target markers and proximity selection label. Existing aim calibration unchanged; no damage or enemy movement.

## V0.0.87 — Aim sensitivity
- Reduce crosshair speed by 20% on both axes; all other mechanics unchanged.

## V0.0.88 — Discrete enemy targeting
- Analog selects nearest anatomical point in input direction, with 330 ms repeat. Crosshair snaps to selected point; existing pose mapping retained. Default torso.

## V0.0.89
- First continuous-time combat prototype: two unarmed enemies, independent timers, target switching, pistol, hit probabilities, HP, stun, adjacent reactions and victory/defeat. Provisional balance.

## V0.0.90
- Explicit contact threshold and shorter enemy attack preparation (1.6 s); red damage feedback. Increased enemy perspective scale from .78 to 2.43.

## V0.0.91
- Enemy approach speed reduced by 30%; maximum perspective scale reduced from 2.43 to 1.93.

## V0.0.92
- First villager idle sprite, fallback to original enemy; 30-second approach. Modular animation pending.

## V0.0.93
- Provisional procedural walk cycle using the approved villager sprite: alternating lower-body movement, body sway and vertical bob. Full modular atlas pending.

## V0.0.94
- Four cropped frontal walking frames, distance-driven animation, static idle fallback.

## V0.0.95
- Isolated centered Ganado movement preview, 30-second approach, no combat overlays or Leon rendering. Original combat retained behind a temporary flag.

## V0.0.96
- Teste isolado: animação de quatro poses proporcional ao deslocamento.

## V0.0.97 — Nova animação frontal do aldeão
- Nova folha WebP transparente de 768×144 px, oito células de 96×144 px; cinco poses completas da nova arte, com três transições espelhadas para alternar os pés. Pose neutra de 96×144 px para repouso.
- Mesma escala de origem e alinhamento das solas em todos os quadros. Ciclo sincronizado ao deslocamento projetado, calibrado inicialmente para 20 ciclos durante 30 s de aproximação.
- Laboratório isolado mantido; regras de combate preservadas. Assets antigos mantidos para reversão. Validação visual em jogo pendente.

## V0.0.98 — Teste de caminhada do machadeiro
- Novo inimigo com machado empunhado com duas mãos: 8 poses em atlas transparente de 896×152 px (112×152 cada) e pose carregada de repouso na mesma grade.
- Laboratório isolado seleciona o machadeiro; mesma aproximação de 30 s e cadência da V0.0.97, com corpo proporcional e mesma linha de contato dos pés. Sem ataque durante o teste.
- Sprites e renderizador aprovados do aldeão desarmado mantidos; exploração e regras de combate inalteradas. Validação visual pendente.

## V0.0.99 — Dois inimigos no laboratório
- Aldeão desarmado (esquerda) e machadeiro (direita) nas duas posições laterais do tabuleiro invisível, ambos iniciando na distância 4 e chegando à distância 0 em 30 s.
- Renderização por profundidade e progresso individual; machadeiro com meia passada de defasagem para evitar sincronia artificial. Poses de repouso próprias ao chegar.
- Teste isolado, sem Leon ou HUD de batalha; sistema de combate e sprites anteriores preservados. Validação visual pendente.

## V0.0.100 — Harmonização do machadeiro
- Correção de cor em todas as poses de caminhada e repouso, com saturação, contraste e tons quentes calibrados contra o aldeão desarmado. Resultado em cache, preservando o alpha, os atlas originais, dimensões e silhuetas.
- Teste lado a lado, posições, escala e cadência inalterados. Proporções artísticas da cabeça mantidas nesta versão; validação visual pendente.

## V0.0.101 — Terceiro aldeão com garfo
- Novo aldeão com garfo de três pontas, oito células de 136×152 px no atlas 1088×152, pose de repouso na mesma grade, transparência e linha de contato preservadas.
- Calibração própria de cor muito próxima do aldeão desarmado, mantendo a correção da V0.0.100 do machadeiro. Cache de cor compartilhado.
- Garfo ocupa a posição central; desarmado à esquerda e machadeiro à direita. Todos partem da distância 4 e chegam a 0 em 30 s no laboratório, com fases de passada distintas; sem Leon ou ataques. Validação visual pendente.

## V0.0.102 — Combate com três aldeões
- Leon, mira e oito pontos anatômicos, barras, disparo A, troca circular B e dano restaurados; três classes nas posições aprovadas e com seus atlas harmonizados. Pontos anatômicos com offsets iniciais por classe.
- Perfis independentes de avanço, preparação de ataque, PV e dano, mantendo a calibração provisória anterior: 30 s para distância 4→0, 1,6 s de ataque, 60 PV e 15 de dano por classe. Leon mantém PV, munição e recarga anteriores.
- Interrupções e reações entre posições imediatamente vizinhas preservadas e adaptadas às três colunas. Laboratório anterior permanece no código. Validação em jogo pendente.

## V0.0.103 — Alcance, velocidade e ameaça por classe
- Distância de ataque independente da distância inicial: desarmado chega a 0 (ameaça 1), machado corpo a corpo para em 1 (ameaça 2), garfo para em 2 (ameaça 3). A caminhada cessa no alcance correto; a pose de prontidão entra sem deslocamento adicional.
- Velocidade decrescente: desarmado, machado, garfo. Calibração provisória, partindo todos de 4: 28 s, 30 s e 32 s de aproximação, respectivamente, sem interrupções. Fases de animação continuam ligadas à distância percorrida; reações anatômicas e entre vizinhos preservadas.
- A preparação inimiga de 1,6 s começa ao entrar no alcance (comportamento provisório preservado); ATB de Leon de 2 s, PV e dano inalterados nesta etapa.
- Ameaça inicial total 6 (difícil pela escala provisória de 6–7), indicada no HUD. A formação continua com três inimigos; limite planejado para a primeira fase: quatro.
- Regras recuperadas para classes futuras (ainda não implementadas): machado arremessado e dinamite a distância 3, foice arremessada a 4; ameaça 3 para machado à distância e foice, 4 para dinamite, 6 para chefe (alcance do chefe a definir). Troca de armas, munição e inventário durante a recuperação ficam para uma etapa posterior.

## V0.0.104 — Perspectiva reforçada no combate
- Escala cresce progressivamente com a aproximação, mantendo a escala inicial e o ponto de contato dos pés coerente com a projeção do chão. Na posição de ataque, os três inimigos ficam aproximadamente 22–28% maiores que na V0.0.103.
- Posições laterais preservadas. Barras e mira acompanham a geometria atualizada. Sprites, paleta, alcance, velocidade, ATB e dano permanecem inalterados.

## V0.0.105 — Primeiro ciclo de ataque armado
- Seis poses do garfo (816×152) e machado frontal revisado (672×152), com grade e paleta da caminhada. Preparação inicia próximo ao alcance, segue a recarga de 1,6 s; avanço, impacto e retorno usam a mesma projeção de profundidade.
- Distância de ataque no tabuleiro permanece 2 (garfo) e 1 (machado); deslocamento visual temporário durante a execução, com dano único sincronizado ao impacto. Duração provisória 1,0 s / 1,05 s, respectivamente. Recarga reinicia após retorno; golpes interrompidos por reação anatômica não aplicam dano futuro e retornam suavemente.
- Pontos de mira seguem as poses; navegação por direções anatômicas permanece estável mesmo com a mudança de postura. Desarmado, velocidades de aproximação, dano e regras de ameaça preservados. Botão de teste menor e translúcido. Validação em jogo pendente.

## V0.0.106 — Aproximação mais rápida
- Velocidade de caminhada dobrada para os três inimigos: do início na distância 4 até o alcance de ataque, desarmado 14 s, machado 15 s e garfo 16 s, sem interrupções. Ordem de velocidade e distâncias preservadas.
- Mantidos os ciclos de ataque da V0.0.105, recarga, dano, ameaça, mira anatômica, sprites e botão de teste. Cadência das passadas segue a distância percorrida. Valores provisórios para avaliação em jogo.

## V0.0.107 — Calibre 12 experimental
- Atlas traseiro com três direções de mira para as colunas do tabuleiro, três poses sincronizadas de disparo com clarão e recuo. Grade 288×200 (3×2); escala corporal equivalente à pistola.
- Botão de troca durante o combate, inclusive durante a recuperação de ATB. Pistola inicia com 24 munições e calibre 12 com 3 cartuchos (quantidade provisória). A mesma barra de recarga de 2 s é compartilhada; munições independentes, sem recarga de inventário nesta etapa.
- Calibre 12 abate o alvo selecionado com acerto garantido para este teste e zera a preparação dos demais inimigos que já estiverem carregando ou prestes a atingir o protagonista. Inimigos ainda caminhando permanecem inalterados. O clarão permanece na direção do alvo abatido mesmo após troca automática de alvo. Pistola e combate anterior preservados.

## V0.0.108 — Organização do repositório
- Separação de exploração, combate, dados e recursos. Protótipos anteriores e imagens fora de uso em archive/. Mantidos controles e parâmetros da V0.0.107.
- Guia de retomada, regras, balanceamento, testes de regressão e simulação reproduzível. A proposta de alterar a mira continua pendente.

## V0.0.109 — Pontaria e decisões de design
- Conexões fixas entre as oito regiões, com retorno da testa ao tronco. Mantidos alcance, probabilidade, dano, repetição do analógico e botão B.
- Testes de navegação e atualização do guia de retomada. [Planejamento](docs/planejamento.md) registra classes, quedas, agarrão, medidor de precisão, quadrinhos, drops e três levas. Essas mecânicas continuam planejadas.

## V0.0.110 — Vida por classe e precisão da pistola

- Desarmado com 60 PV e 15 de dano, garfo com 80 e 25, machado com 100 e 35.
- Acerto fatal na testa das três classes, com chance de 15% a 35% conforme a distância. Dano e precisão revisados nas oito regiões.
- Testes dos limites de acerto, dano e vitória. Comparação de 8.000 combates por versão no [balanceamento](docs/balanceamento.md).

## V0.0.111 — Tempo tático

- Barra cheia reduz o ritmo dos inimigos a 10%. Mira, troca de arma e seleção de alvo seguem em tempo real.
- O disparo restaura a velocidade normal durante a recarga. Testes cobrem a transição durante um golpe e o retorno após um erro.

## V0.0.112 — Poses de mira da pistola

- Três direções e cinco alturas. A posição vertical segue a região anatômica projetada na tela. Removida a grade antiga de seleção de poses.
- Verificadas 1.304 combinações de alvo, distância, ataque e região. Preservados sprites originais, calibre 12 e regras de combate.

## V0.0.113 — Teste de queda

- Desarmado sozinho e 100% de acerto. Pistola na perna desequilibra, no pé derruba. Nove quadros com mira por pose, recuo, repouso e recuperação.
- Teste de ambos os lados, duração, dano e retorno à caminhada. A formação regular continua disponível no código.

## V0.0.114 — Recuo menor e morte do desarmado

- O tiro no pé recua uma casa e o tiro no joelho recua meia casa.
- Seis poses de morte com entrada conforme a postura atual. O corpo permanece visível após a vitória.

## V0.0.115 — Queda, recuperação e morte dos inimigos armados

- Três alvos no teste com 100% de precisão. Reações próprias do garfo e do machado com mira por pose, interrupção da investida e queda para os dois lados.
- Transparência temporária do protagonista no centro. Testes de recuo, retorno, acerto fatal, troca de alvo e vitória.

## V0.0.116 — Agarrão e contra-ataque

- Quatro cenas de combate, barra vertical e botão A para resolver o agarrão. A batalha pausa durante a escolha e o resultado.
- Atalho Testar agarrão. Testes de toque simulado nas duas passagens, interrupção, derrota, reinício e retorno ao combate.

## V0.0.117 — Retorno mais rápido após o agarrão

- A imagem de resultado permanece por 0,65 s em vez de 1,3 s. A barra, a janela de acerto e os efeitos de cada resultado permanecem iguais.

## V0.0.118 — Reação de dano do protagonista

- Quatro poses por arma durante o clarão vermelho, com retorno à mira. Preservados os tempos do agarrão e do combate.
- Testes dos três agressores, das duas armas, dos controles e da exibição sem a folha carregada.

## V0.0.119 — Ritmo da reação de dano

- Quatro poses em 0,90 s, com mais tempo no impacto e na flexão do tronco. Vermelho gradual com metade da opacidade anterior.
- Golpes consecutivos durante a reação descontam os PV sem reiniciar os quadros ou o vermelho. Mantidos controles e tempos do agarrão.

## V0.0.120 — Investida e retorno ao combate normal

- Três poses em 0,8 s antes do agarrão, seguidas de 0,4 s antes do movimento da barra. O botão A só resolve o evento durante o movimento.
- Removidos os atalhos de teste e o acerto garantido da pistola. Encontro pelo mapa na distância 4. Mantidos quedas, mortes, reações de dano, precisão da calibre 12 e tempo tático.

## V0.0.121 — Portão, três levas e inventário

- Oito inimigos em três grupos com ameaça 3, 5 e 6. Transição animada entre as levas e vitória após a terceira.
- Oito espaços de inventário, pausa para inspeção, sete itens utilizáveis, moedas e coleta automática.
- Testes das levas, consumo e efeitos em tests/waves.cjs. Validar no celular o ritmo das entradas e os controles.

## V0.0.122 — Entrada dos reforços

- Transição de 4,76 s após a queda, com intervalo de 0,50 s entre inimigos. A abertura e o fechamento usam cinco quadros cada.
- Dois a quatro ciclos de caminhada conforme a distância até a coluna. O movimento desacelera e termina na pose inicial de combate. Sem mudanças nas velocidades de ataque ou aproximação durante a luta.

## V0.0.123 — Efeitos sonoros

- Síntese original em Web Audio para passos, tiros, troca de arma, ataques, agarrão, portão, coleta e inventário. Sem downloads de áudio ou alteração das chances de acerto.
- Inicialização por gesto, botão de som e preferência local. Teste de síntese em tests/audio.cjs. Volume e desbloqueio a conferir no aparelho.

## V0.0.124 — Vila e praça central

- Vila no lugar da clareira, início na trilha sudoeste e encontro em frente ao poço. A arena e as três levas permanecem iguais.
- Câmera ajustada à escala dos edifícios, novos caminhos e colisões, sobreposição de elementos em primeiro plano. Reiniciar retorna à entrada da vila.
- tests/check.cjs percorre a trilha e a ponte com os controles simulados e valida a entrada em combate.

## V0.0.125 — Clareira e vila conectadas

- Restauração do encontro da casa. Trilha esquerda e saída de retorno na vila, sem combate na praça.
- Faixas de passagem ampliadas, deslizamento nas bordas e sobreposições de casas.
- Itens disponível no mapa e no combate, com estoque compartilhado. A interação com portas encerra o movimento e limita o som a uma vez por aproximação.

## V0.0.126 — Passagens e chaminés da vila

- Removidas áreas de caminhada duplicadas. Corrigidos os limites de telhados, cercas, postes, caixas, escadas e celeiro. Mantida a colisão da clareira.
- As duas chaminés da casa após a ponte ficam à frente do personagem. As sobreposições das casas são opacas.
- Teste de conectividade das entradas, travessia nos dois sentidos e limites de passagem.

## V0.0.127 — O Último Sino

- Primeira campanha com dez ambientes exploráveis, dez registros, quatro confrontos e desfecho. Oito novos fundos de exploração, três arenas, tela inicial e seis poses do Vigia.
- Diário, rota pelo piso, botica, inventário persistente, sinos e freio do moinho. Som ambiente e motivos musicais originais.
- Salvamento local, retomada após derrota e retorno à exploração após a vitória. Roteiro e validações em docs/capitulo1.md.

## V0.0.128 — Treino e exploração
- Barras de vida em sprites. Inimigos sem nome e sem medidor de ataque. Chance arredondada só na interface.
- Limites, obstáculos, posição dos pés e coordenadas visíveis por padrão, com opção no Menu.
- Menu de treino para os quatro confrontos, inclusive no desfecho. Vida, munição e recompensas isoladas.
- Mochila vazia em partida nova, suprimentos na estrada e na clareira. Sons sintetizados para uso e equipamento.
- Ciclo de 64 pixels nas oito direções, dois passos por ciclo. Interações de coleta encerradas após uso.

## V0.0.129 — Inscrição do badalo
- A charada permanece no altar durante os quatro toques e nas novas tentativas.
- Diário → Registros guarda a inscrição a partir da coleta no poço, inclusive em partidas anteriores.

## V0.0.130 — Trilha da vila
- Ajustes no acesso sul, ponte, praça, botica e saída norte. Linhas internas de junção ocultas.
- Cinco coletas únicas. Ícones dourados e indicação do item ao aproximar.

## V0.0.131 — Piso dos combates
- Fazenda, cemitério e moinho têm projeção própria, com a mira ligada à mesma posição. Ajuste de enquadramento do protagonista nessas arenas e sombras de contato.

## V0.0.132 — Reforços
- Seis inimigos na fazenda e nove no cemitério, em grupos de três na campanha e no treino. Vida e inventário passam de uma leva à outra.
- Ajuste da reserva de munição e contagem de vitórias por formação.

## V0.0.133 — Marcha do Cedro
- Rota de tiro tático com 24 inimigos em quatro fases, transições a pé e retomada independente.
- Acorrentado, Ceifador e Carrasco com golpes, tempos, vida e sprites específicos.

## V0.0.134 — Mira sobre o ombro
- Tiro tático recebe quatro poses de mira e recuo, respiração, pulso, vinheta e quatro passagens progressivas. Distância e região afetam a barra e a posição do indicador resolve o tiro.
- Campanha preserva o disparo por toque.

## V0.0.135 — Precisão em quatro níveis
- Marcha do Cedro recebe janelas menores. Laranja, amarelo, verde e azul aplicam dano crescente. A calibre 12 tira 25%, 50%, 75% ou 100% da vida máxima de alvos comuns e mantém a interrupção ao acertar.

## V0.0.136 — Tiro tático
- Dois tiros normais de pistola na cabeça abatem qualquer inimigo comum. Só um crítico na cabeça abate com um tiro de pistola a partir da vida cheia.

## V0.0.137 — Entre levas
- Novos fundos da clareira, fazenda e cemitério, dois inimigos com cobertura e defesa por tempo. Formações variáveis e até cinco inimigos.
- Loja com oito opções, moedas, melhorias em três níveis e retomada por leva no Tiro tático.

## V0.0.138 — Marcha do Cedro em pé
- Menu e Tiro tático em 9:16. Setas digitais, gatilho de bala ou cartucho e defesa na mesma posição. A campanha de exploração conserva o formato horizontal.
- Clareira com 3 levas, Fazenda com 4, Cemitério com 5 e chefe no Moinho. Dano e cadência crescem por fase. A vida de inimigos comuns aumenta 15% por fase.
- Placar por leva, moedas por desempenho, classificação final e mercador entre cenários. Suprimentos e melhorias separados.

## V0.0.139 — Direcional anatômico
- Do tronco, ↑ mira na cabeça e ← ou → seleciona o braço daquele lado da tela. Repita para fora para trocar o alvo.
