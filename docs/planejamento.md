# Decisões de design e próximos testes

A V0.0.110 implementa os atributos das três classes e a nova precisão da pistola. Confira [mecânicas](mecanicas.md) e [balanceamento](balanceamento.md).

## Classes e pontaria

O acerto na testa é fatal para as três classes atuais. Avaliar o custo dos erros no celular. Definir a resistência de novas classes antes de adicioná-las. O agarrão está em teste na V0.0.116.

| Parâmetro | Valores para teste |
|---|---|
| PV / dano atuais | Desarmado 60 / 15, machado 100 / 35, garfo 80 / 25 |
| PV de classes propostas | Arremessador 65, dinamite 50, brutamontes 180 |
| Precisão base de pistola | Cabeça 25%, braço 65%, tronco 95%, perna 75%, pé 50% |
| Outros efeitos a avaliar | Desarme pelo braço, queda ao atingir o pé |

## Queda e interação entre vizinhos

Criar sprites de desequilíbrio, queda, repouso no chão e recuperação por classe. Ao acertar a perna, o inimigo pode tombar para um lado e imobilizar temporariamente o vizinho próximo. A V0.0.109 já atrasa o vizinho em certas condições. Falta representar a queda e a recuperação no tabuleiro.

Testar 2 a 4 segundos no chão, mantendo o inimigo como alvo. Definir duração por classe, critério de queda, ocupação das casas e o que ocorre se o destino já estiver ocupado. Separar queda temporária de morte.

## Agarrão, escape e recompensa

A V0.0.116 testa a barra vertical com três zonas, quatro ilustrações e pausa completa. Consulte as [regras de resultado](mecanicas.md). Avaliar a velocidade de passagem no celular e o tempo de alívio do chute perfeito. O parry por tiro continua separado.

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
