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

## V0.0.65 — Protótipo de tronco
- Rotação horizontal isolada; recorte experimental das poses existentes para ocultar braços e arma. Atlas V64 preservado. Acabamento anatômico pendente.

## V0.0.66 — Laboratório de mira
- Mira contínua XY, laser vetorial com origem provisória (400,190), malhas de depuração vertical e horizontal, marcas de teste pelo botão A. Tronco V65 mantido; sem inimigos ou balística.

## V0.0.67 — Pivô da mira no peito
- Eixo virtual (400,310), origem visível móvel a até 72 pixels do pivô, na direção do alvo. Guia tracejada de depuração para futura articulação. Braços ainda não implementados.

## V0.0.68 — Ajuste de altura do pivô
- Pivô elevado de Y310 para Y280, próximo à base do pescoço. Demais parâmetros preservados.

## V0.0.69 — Ajuste fino do pivô
- Pivô deslocado 10 pixels para baixo (Y290). Demais parâmetros preservados.

## V0.0.70 — Controles multitouch
- Analógico rastreia exclusivamente seu pointerId; disparo A ocorre no pointerdown independente, sem aguardar click. Pivô e mira preservados.

## V0.0.71 — Rig experimental de braços
- Recortes poligonais do atlas V64 usados como segmentos de braços, antebraços e empunhadura/arma. Segmentos orientados pelo alvo e pivô V69; acabamento e oclusão ainda experimentais.

## V0.0.72 — Esqueleto 3D projetado
- Segmentos cilíndricos e juntas em XYZ, projeção perspectiva, arma geométrica orientada pela mira, composição atrás/frente do tronco 2D. Oclusão aproximada experimental.

## V0.0.73 — Anatomia do rig
- Referência visual atlas V64: ombros mais largos e volumosos, ancoragem dependente da pose do tronco, mangas afuniladas e segmentos de 65/59 pixels. Calibração visual experimental; mira preservada.

## V0.0.74 — Modular body prototype
- Seven new procedural SVG armless torso assets; separate head layer sampled from V64; adjusted shoulder anchors and sleeve-colored geometry. Head rendered above rig for preliminary occlusion. Final painted sleeves and hands pending.

## V0.0.75 — Dark Leon / targeting prototype
- Restore full V64 aim atlas; retain multitouch controls. Darkened south walking enemy approaches in perspective. Pose-based body region selection, provisional distance-based hit chances, HP and shot rolls. Prior rig retained in Git history.

## V0.0.76 — Combat recovery
- Keep animation loop alive on combat exceptions, show diagnostic in HUD, render combat even if background unavailable, reset canvas state.

## V0.0.77 — Fix enemy shadow ellipse
- Supply missing startAngle to CanvasRenderingContext2D.ellipse, resolving Not enough arguments in combat.
