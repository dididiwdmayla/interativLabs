# Verificação da Fase 2 · Por dentro — o ciclo de uma pistola

Itens 21 a 25 de `docs/fases/fase-2.md`. Branch `claude/tender-faraday-jnjvdv`. Capturas em `docs/capturas/fase-2/por-dentro/`.

## O que entrou

| Item | Commit | Resumo |
| --- | --- | --- |
| 21 · Motor de figura e página | `c9729bb` | formato, amostragem, relógio, página nos três arranjos, aba e cartão com miniatura |
| 22 · O corte | `f6d65cf` | pistola genérica em gravura, quatro rodadas contra o frame oficial |
| 23 · Movimento | `9dd62e9` | roteiro completo, gás, sopro, fumaça, faísca, forças, curvas e som |
| 24 · Vistas | `06ef494` | por fora, explodida, números e toque numa peça |
| 25 · Verificação | este commit | bateria inteira, arquitetura §11, este documento |

## Aceites

| Aceite | Evidência |
| --- | --- |
| Roteiro contínuo, etapas em ordem, peças citadas existem | `timeline.test.ts`, `ciclo.test.ts` |
| Pacote principal cresce no máximo 3 KB comprimidos | 257.198 bytes contra 258.125 no `main`: não cresceu. A figura pesa à parte 27,3 KB de JS e 3,4 KB de CSS |
| Sem rolagem lateral, alvos de 44 px | `npm run check:overflow`: 102 de 102, com a rota nova nas três vistas e em cinco tamanhos |
| Nenhuma peça em repouso atravessa outra | sobreposição par a par abaixo de 0,5 u² na etapa 1 |
| Ferrolho e cano juntos até a destrava; culatra só baixa depois da bala; estojo acompanha o ferrolho até o ejetor; mola nunca maior que no repouso; fim igual ao começo | `ciclo.test.ts`, 400 instantes |
| Nada se atravessa nem salta | tira `tira-24-1440x900.webp` vista quadro a quadro; em movimento, sobreposição par a par abaixo de 2,6 u² (um em cada três dos 400 instantes) |
| Só mudam `transform`, `opacity` e as molas | `tests/e2e/por-dentro.spec.ts` observa todas as mudanças do desenho num ciclo inteiro |
| Quadros por segundo | abaixo |
| Em 100%, nenhuma peça da Explodida cobre outra | sobreposição zero par a par, sem contar a pilha de cápsulas dentro do carregador (`ciclo.test.ts`); capturas em 844×390, 390×844 e 1440×900 |
| Toda peça responde ao toque com nome e frase | as 14, no Node (montada e afastada) e no navegador (na Explodida, pelo número) |
| Números não se cruzam | `ciclo.test.ts`, nos dois enquadramentos e nas duas vistas |
| Nenhum hash de cena muda | `npm run test:e2e` passa (Node = Chromium); nada em `src/engine`, `src/sim`, `src/model` ou `scenes/` mudou |
| lint, typecheck, test, build | limpos; 1141 testes e 4 falhas esperadas |

## Quadros por segundo

Chromium sem tela neste ambiente, 844×390, um ciclo inteiro em Normal com as curvas ligadas (`npx playwright test --project=perf-por-dentro`, grava `docs/decisoes/perf-por-dentro.json`).

| Densidade | CPU | Mediana | Média | p95 |
| --- | --- | --- | --- | --- |
| 1× | normal | 59,9 | 60,0 | 16,7 ms |
| 1× | 4× mais lenta | 59,9 | 56,4 | 33,3 ms |
| 3× | normal | 59,9 | 60,0 | 16,7 ms |
| 3× | 4× mais lenta | 59,9 | 54,4 | 33,3 ms |

Não foi medido num Android de verdade.

## As rodadas do item 22

Primeira e última em `rodada-1/` e `rodada-final/`, a figura inteira e as regiões de perto.

1. **Contra o frame, estava pior:** sombras fracas, hachura chapada, chanfro comendo a hachura das paredes finas no celular, superfícies do fundo em retícula uniforme, haste do cão e espoleta chapadas, serrilhado miúdo, ejetor solto no ar, uma lasca ao lado do carregador, cão e gatilho quadrados.
2. **Mudou:** sombra maior e dura, gradiente de luz nas faces e de profundidade no fundo, hachura mais clara, chanfro mais fino em cano, ferrolho e armação, haste torneada, luz na espoleta, latão mais claro, serrilhado com par escuro, parafuso no ejetor, curvas mais suaves no cão e no gatilho, lasca removida.
3. **Mudou:** o traço e o passo da hachura crescem com o tamanho do desenho (em 1440×900 estava miúdo e chapado); faces mais escuras, com mais contraste de hachura.
4. **Mudou:** o brilho respeita os degraus do perfil torneado, menos textura escovada, chanfro reduzido de novo, traseira da armação mais alta atrás do ferrolho.

## Diferenças em relação ao roteiro pedido

- A etapa 9 termina com o ferrolho em 17%, não 6%, e a 10 faz 17→0%. O rasgo que baixa a culatra trabalha entre 12% e 17%: com 6%, a culatra já estaria subindo dentro da etapa 9. Pelo mesmo motivo, a etapa 6 termina em 24%, não 22%.
- Na Explodida, o texto da etapa dá lugar a "Vista explodida. Toque numa peça para saber o que ela faz.", que não estava nos textos prontos, e os controles de andamento dão lugar ao controle de afastamento.
- Em telas deitadas de até 760 px de largura, o título some para caberem as três vistas.

## O que ficou abaixo

- Em 844×390 a Explodida é limitada pela altura: fica pequena, com as laterais vazias, e extrator, ejetor e retém são miúdos. A pinça resolve; de relance, não.
- No celular, o estojo ejetado e a fumaça passam por trás do título.
- No Corte com números em 390×844, 14 chamadas sobre um desenho de 350 px ficam densas.
- Por fora é mais simples que o corte: as faces grandes da armação têm pouca informação em 1440×900.
- Ao entrar na Explodida, o traço afina durante o recuo e volta à grossura certa quando assenta.

## O que ficou de fora

Outras figuras, outros ciclos e outros conjuntos de gatilho; converter a figura em cena, peça ou arquivo; o resto do lote 02 no palco. Nenhuma imagem ou som foi gerado ou editado.
