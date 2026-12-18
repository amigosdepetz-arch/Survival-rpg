# Balanceamento de referência — V0.0.108

A formação inicial soma 6 pontos de ameaça e começa na distância 4. Cada inimigo tem 60 PV e causa 15 de dano. A barra começa a carregar ao alcançar a distância de ataque e leva 1,6 s. Todos esses valores podem ser recalibrados em [data/enemies.js](../data/enemies.js).

| Classe | Coluna | Alcance | Aproximação | Execução incluindo retorno | Ameaça |
|---|---|---:|---:|---:|---:|
| Desarmado | Esquerda | 0 | 14 s | Imediata | 1 |
| Garfo | Centro | 2 | 16 s | 1 s | 3 |
| Machado | Direita | 1 | 15 s | 1,05 s | 2 |

Nos armados o impacto ocorre a 43% da execução e o retorno começa a 62%. Alterar o tempo da animação altera também a frequência do dano. A distância inicial está em [data/encounters.js](../data/encounters.js). O tempo de chegada depende da diferença entre distância inicial e alcance, dividida pela velocidade.

## Resultado reproduzível

Execute `node tests/simulate.cjs`. A simulação usa passos de 50 ms, semente 123 reiniciada por cenário, reação instantânea e troca de alvo sem atraso. Cada linha abaixo considera 2.000 combates. Os índices 0, 1 e 2 representam desarmado, garfo e machado. Os totais são referências técnicas para comparar versões, sem estimar a dificuldade para jogadores reais.

| Pistola | Ordem | Vitórias | Sem dano |
|---|---|---:|---:|
| Tronco | 0 → 1 → 2 | 2000 | 952 |
| Tronco | 0 → 2 → 1 | 2000 | 1668 |
| Testa | 0 → 1 → 2 | 1977 | 1284 |
| Testa | 0 → 2 → 1 | 1978 | 1524 |

Sem agir, a derrota ocorre aos 20,4 s. Com três disparos imediatos da 12, a vitória ocorre em 4 s. O tempo exclui a transição inicial. Os pontos de ameaça descrevem a formação e não alteram o dano automaticamente.

## Planejamento ainda sem implementação

Primeira fase com até quatro inimigos. Alcances previstos de 3 para machado arremessado e dinamite, 4 para foice arremessada. Ameaças previstas de 3 para machado arremessado e foice, 4 para dinamite e 6 para chefe, com alcance do chefe em aberto. Faixas sugeridas de dificuldade de 1–3, 4–5, 6–7 e 8–10 ainda são provisórias.
