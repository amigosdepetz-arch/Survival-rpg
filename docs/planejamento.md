# Decisões de design e próximos testes

Registro da V0.0.109. A correção da navegação anatômica está no jogo. As seções abaixo descrevem trabalho futuro. Os valores sugeridos são hipóteses de teste. Para conferir o que roda hoje, consulte [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md).

## Classes e pontaria

Dar a cada classe uma função e vida própria. O desarmado tenta imobilizar o jogador, o machadeiro desfere um golpe pesado e o garfo exerce pressão à distância. O objetivo é que a formação mude a escolha do primeiro alvo. O tiro de pistola na cabeça deverá ser fatal em inimigos comuns e bem mais difícil de acertar. Definir exceções e testar o custo de errar antes de aprovar os números.

| Parâmetro futuro | Valores sugeridos para teste |
|---|---|
| PV dos atuais | Desarmado 60, machado 100, garfo 80 |
| PV de classes propostas | Arremessador 65, dinamite 50, brutamontes 180 |
| Precisão base de pistola | Cabeça 25%, braço 65%, tronco 95%, perna 75%, pé 50% |
| Outros efeitos a avaliar | Desarme pelo braço, 25 de dano no tronco, queda ao atingir o pé |

## Queda e interação entre vizinhos

Criar sprites de desequilíbrio, queda, repouso no chão e recuperação por classe. Ao acertar a perna, o inimigo pode tombar para um lado e imobilizar temporariamente o vizinho próximo. A V0.0.109 já atrasa o vizinho em certas condições. Falta representar a queda e a recuperação no tabuleiro.

Testar 2 a 4 segundos no chão, mantendo o inimigo como alvo. Definir duração por classe, critério de queda, ocupação das casas e o que ocorre se o destino já estiver ocupado. Separar queda temporária de morte.

## Agarrão, escape e recompensa

O desarmado chega ao contato e inicia um agarrão. Para escapar, o jogador pressiona A uma vez quando o marcador móvel atravessa a faixa desejada, como em um medidor de golfe. O botão A deve consumir o comando de escape sem disparar a arma. A falha causa dano. O acerto deve criar um breve alívio de tensão e permitir recuperar o controle.

Proposta de graduação ainda sujeita a teste:

| Zona | Resultado |
|---|---|
| Vermelha | Sofrer dano |
| Amarela | Escapar |
| Verde | Escapar e derrubar o agressor |
| Azul | Contra-ataque perfeito com efeito nos inimigos próximos |

Testar o agressor recuando duas casas e caindo. No acerto perfeito, testar os demais nas distâncias 0 e 1 recuando uma casa e perdendo a carga, os da distância 2 perdendo a carga e os das distâncias 3 e 4 mantendo a ação. Definir como tratar distâncias fracionárias, limites do tabuleiro, colisões e ataques já iniciados. Avaliar desacelerar os demais durante o medidor.

A ideia visual é mostrar a própria ação do protagonista em um quadro de HQ sobre a batalha. Usar recorte diagonal, pausa breve e retorno ao tabuleiro com os efeitos aplicados uma única vez. Exemplos propostos incluem desvencilhar-se, cotovelada ou chute giratório. Testar cerca de um segundo de duração. O quadro deve comunicar a ação e dar fôlego ao jogador. O parry por tiro durante um golpe é uma mecânica separada.

## Portão, recompensas e três levas

O encontro do portão terá **três levas**. Variar as combinações de inimigos dentro do orçamento de ameaça e respeitar o limite planejado de quatro simultâneos. Hoje há três colunas e três poses da calibre 12. Antes de colocar quatro inimigos, definir ocupação em profundidade, seleção e visibilidade do quarto alvo.

Proposta de ameaça por leva: 2–3, 4–5 e 6–7. Testar entradas em tempos diferentes, sinais visuais e sonoros do portão, evitar repetir a mesma formação consecutivamente e permitir breve coleta entre as levas. Possíveis drops incluem balas, cartuchos, cura, dinheiro e itens especiais. Definir probabilidades, coleta e persistência. A vitória desse encontro deve aguardar a terceira leva e o fim dos reforços previstos.

## Ordem de trabalho sugerida

1. Classes, PV, precisão e dano por região.
2. Queda, recuperação e interação entre casas.
3. Agarrão, medidor de precisão, contra-ataque ilustrado e recuo.
4. Morte, drops, abertura do portão e três levas.
5. Som, interface e testes de balanceamento.

A numeração das próximas versões fica aberta. Ao concluir cada etapa, transferir as regras efetivas para mecanicas.md, atualizar os testes e marcar aqui o que foi implementado.
