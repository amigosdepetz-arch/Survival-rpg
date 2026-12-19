# Balanceamento de referência — V0.0.111

A formação original, agora na terceira leva, soma 6 pontos de ameaça e começa na distância 4. A barra começa a carregar ao alcançar a distância de ataque e leva 1,6 s. Todos esses valores podem ser recalibrados em [data/enemies.js](../data/enemies.js).

| Classe | PV | Dano | Coluna | Alcance | Aproximação | Execução incluindo retorno | Ameaça |
|---|---:|---:|---|---:|---:|---:|---:|
| Desarmado | 60 | 15 | Esquerda | 0 | 14 s | Imediata | 1 |
| Garfo | 80 | 25 | Centro | 2 | 16 s | 1 s | 3 |
| Machado | 100 | 35 | Direita | 1 | 15 s | 1,05 s | 2 |

Nos armados o impacto ocorre a 43% da execução e o retorno começa a 62%. Alterar o tempo da animação altera também a frequência do dano. A distância inicial está em [data/encounters.js](../data/encounters.js). O tempo de chegada depende da diferença entre distância inicial e alcance, dividida pela velocidade.

## Resultado reproduzível

Execute `node tests/simulate.cjs`. A simulação usa passos de 50 ms, semente 123 reiniciada por cenário, reação instantânea e troca de alvo sem atraso. Cada linha abaixo considera 2.000 combates. Os índices 0, 1 e 2 representam desarmado, garfo e machado. Os totais são referências técnicas para comparar versões, sem estimar a dificuldade para jogadores reais.

| Pistola | Ordem | Vitórias V109 | Sem dano V109 | Vitórias V110 | Sem dano V110 |
|---|---|---:|---:|---:|---:|
| Tronco | 0 → 1 → 2 | 2000 | 952 | 1588 | 0 |
| Tronco | 0 → 2 → 1 | 2000 | 1668 | 1919 | 0 |
| Testa | 0 → 1 → 2 | 1977 | 1284 | 1181 | 668 |
| Testa | 0 → 2 → 1 | 1978 | 1524 | 1189 | 894 |

Na V111 os disparos imediatos reproduzem a coluna V110. Os tempos de aproximação acima são em segundos de combate normal. Sem agir, a barra permanece cheia e a derrota ocorre aos 188 s reais na V111, contra 18,8 s na V110. Com três disparos imediatos da 12, a vitória ocorre em 4 s. O tempo exclui a transição inicial. Os pontos de ameaça descrevem a formação e não alteram o dano automaticamente.

## Planejamento ainda sem implementação

Primeira fase com até quatro inimigos. Alcances previstos de 3 para machado arremessado e dinamite, 4 para foice arremessada. Ameaças previstas de 3 para machado arremessado e foice, 4 para dinamite e 6 para chefe, com alcance do chefe em aberto. Faixas sugeridas de dificuldade de 1–3, 4–5, 6–7 e 8–10 ainda são provisórias.

Na V0.0.116, o simulador deixa o tempo do agarrão esgotar. Sem ação, a derrota ocorre em 202,1 s na formação regular. Os resultados de disparos imediatos permanecem iguais à V110, exceto testa na ordem 0 → 1 → 2, com 1.182 vitórias e 669 sem dano. O atalho de teste tem posicionamento próprio.

Na V0.0.117, o desfecho mais curto reduz o tempo sem ação para 200,15 s na formação regular. Os totais de vitórias e combates sem dano permanecem iguais aos da V0.0.116.

Na V0.0.120 o encontro jogável usa a formação regular. A investida aumenta a duração sem ação para 202,55 s. Os totais de vitórias e combates sem dano das estratégias simuladas permanecem iguais aos da V0.0.116.
