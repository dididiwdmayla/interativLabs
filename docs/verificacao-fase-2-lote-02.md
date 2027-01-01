# Verificação da Fase 2 · lote visual 02 no app

Itens 18 a 20 de `docs/fases/fase-2.md`. Branch `claude/epic-faraday-8wmljk`.

## O que entrou

| Item | Commit | Resumo |
| --- | --- | --- |
| 18 · Pipeline | `5b57c38` | `config.mjs` com a lista de lotes; os 83 originais em `art/source/lote-02/` com o manifesto; 88 saídas novas no `registry.ts`; folhas e medidas em `docs/capturas/lote-02/` |
| 19 · Telas | `62d70cd` | capas nos Exemplos e em "Novo projeto", objeto do dia a dia no "O que é?" (e o cubo de bicicleta nas camadas), cabeçalhos da gaveta, `hatch-wood-fine`, divisor no menu ☰ |
| 20 · Verificação | este commit | rolagem lateral com os Exemplos, arquitetura §5, este documento |

## Aceites

| Aceite | Evidência |
| --- | --- |
| Lote 01 sem mudar um byte | 70 hashes tirados antes da mudança em `scripts/assets/lote-01.hashes.json`; teste em `pipeline.test.mjs` |
| Duas execuções dão os mesmos bytes | `npm run test:assets`: 14 de 14, com dois builds completos comparados (WebP, registry, medidas e folhas) |
| Texturas 3×3 sem emenda | folhas em `docs/capturas/lote-02/`; ressalvas por textura abaixo |
| Diferença entre eixos abaixo de 1% | teste no pipeline; pior caso 0,60% (`ball-aluminum`), tabela em `medidas.md` |
| Nada de `capas`, `objetos`, `gaveta`, `marcas` antes de a folha abrir | `tests/e2e/capture-lote02.spec.ts` |
| Nenhum hash de cena muda | nenhum arquivo de `src/engine`, `src/sim`, `src/model`, `src/geometry`, `src/parts` ou `scenes/fixtures` mudou; `npm run test:e2e` passa (Node = Chromium) |
| Rolagem lateral e alvos de 44 px | `npm run check:overflow`: 94 de 94 |
| lint, typecheck, test, build | limpos; 1120 testes e 4 falhas esperadas |

Capturas em 844×390, 390×844 e 1440×900: `docs/capturas/fase-2/lote-02/` (PNG reduzido a paleta para pesar menos).

## Peso de `public/assets/`

Antes: 4.858.436 bytes (70 arquivos). Depois: 14.966.992 bytes (262 arquivos). O lote 02 soma 9871,6 KB; sem alfa com perda seriam 19663,5 KB.

| Grupo | Lote 02 (KB) | Maior 2x (KB) | Teto (KB) |
| --- | --- | --- | --- |
| ferragens | 896,5 | 85,4 | 90 |
| esferas | 509,5 | 75,4 | 90 |
| miolos | 425,5 | 89,7 | 90 |
| pontas | 454,1 | 81,8 | 90 |
| materiais | 1133,6 | 86,2 | 90 |
| efeitos | 256,4 | 76,4 | 90 |
| instrumentos | 472,7 | 78,5 | 90 |
| objetos | 2172,2 | 153,7 | 160 |
| capas | 2362,1 | 158,0 | 160 |
| maos | 321,8 | 46,9 | 90 |
| gaveta | 536,2 | 109,9 | 160 |
| marcas | 331,0 | 115,1 | 90 (`icon-app` passa) |

Alfa: sem perda quando cabe no teto; senão `alphaQuality` 70, 50, 30 ou 20, com a cor constante. A 3× sobre o palco, 70, 30 e 20 não se distinguiram do sem perda. O nível de cada saída está em `docs/capturas/lote-02/medidas.md`.

## Decisões fora do manifesto

- Os quatro miolos e o `bob-pendulum` saem a 320/640 px em vez de 384/768: não cabiam no teto nem no alfa 20.
- Âncoras medidas no desenho onde o valor do manifesto não batia: `gauge-needle` (376; 510) e o olhal do `cable-eye` (265; 517, manifesto cerca de 290; 519).
- O cartão da cápsula fica com quatro frases (o texto do prompt junta duas na terceira) e perde o "(o gás é didático)".
- O grupo de cima da gaveta ganhou o título "Peças".

## Imagens que não serviram ou ficaram fracas

| Imagem | Motivo |
| --- | --- |
| `finish-guilloche` | defeito de desenho no original (as fitas cruzam errado perto de 175; 680), repetido em todo ladrilho; o período medido é 683 px, o manifesto diz 684 (recorte mantido como o manifesto) |
| `finish-hammered` | a fileira de cavidades na emenda horizontal fica achatada (sem linha de corte); o manifesto manda não tratar |
| `finish-geneva` | riscos brancos pequenos da arte, que se repetem |
| `real-sensor`, `real-lock` | a arte é cortada na borda da tela (cancela, cabo, batente): aresta dura |
| `ornament-divider` | muito fino (512×58): lê bem, mas quase como um fio |
| `icon-app` | 115 KB, acima de 90; o app não o carrega |

As mãos saem pela borda (a manga), com a margem padrão de 4%.

No exemplo "Trava de porta" a madeira só aparece na faixa da borda, porque as peças são fixas e o miolo leva o pautado do corpo. Por isso a captura da madeira usa peças soltas montadas no próprio teste.

## O que ficou de fora

Aparência de ferragem, miolo e acabamento no cartão, face das esferas, materiais novos, efeitos no palco, instrumentos, mãos, selos e ícone do app: estão no registry e são ligados em outra sessão, como o prompt pediu. `hatch-wood` continua no registry, sem uso.
