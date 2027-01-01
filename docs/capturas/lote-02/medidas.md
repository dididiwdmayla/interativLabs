# Lote 02 — medidas

GERADO por `npm run assets`. Os PNGs permanecem intactos.

## Peso por grupo

Soma de todos os WebP 1x e 2x, com as variantes tingidas. KB = 1024 bytes.

| Grupo          | Saídas | Arquivos | Total (KB) | Maior 2x (KB) |
| -------------- | ------ | -------- | ---------- | ------------- |
| `ferragens`    | 5      | 20       | 896.5      | 85.4          |
| `esferas`      | 6      | 12       | 509.5      | 75.4          |
| `miolos`       | 4      | 8        | 425.5      | 89.7          |
| `pontas`       | 4      | 12       | 454.1      | 81.8          |
| `materiais`    | 11     | 22       | 1133.6     | 86.2          |
| `efeitos`      | 10     | 20       | 256.4      | 76.4          |
| `instrumentos` | 6      | 14       | 472.7      | 78.5          |
| `objetos`      | 14     | 28       | 2172.2     | 153.7         |
| `capas`        | 14     | 28       | 2362.1     | 158.0         |
| `maos`         | 6      | 12       | 321.8      | 46.9          |
| `gaveta`       | 4      | 8        | 536.2      | 109.9         |
| `marcas`       | 4      | 8        | 331.0      | 115.1         |
| **total**      | 88     | 192      | **9871.6** |               |

## Alfa

Teto por arquivo 2x: 160 KB em `objetos`, `capas` e `gaveta`, 90 KB nos demais. A coluna "Alfa" diz o que cada saída levou: sem perda quando cabe; senão o primeiro `alphaQuality` de 70, 50, 30 e 20 que cabe (no libwebp: 16, 12, 8 e 6 níveis de alfa, com a cor constante). Ficam acima do teto, mesmo em 20:

- `icon-app`: 115.1 KB

## Por saída

Fator aplicado inclui o arredondamento da altura para pixels inteiros. A diferença de eixos é medida depois da correção (nas sextavadas, entre as três distâncias de faces opostas).

| ID                     | Tamanho 1x | Fator vertical | Diferença | Âncora (x; y)  | mm/px 1x   | Alfa      | 2x (KB)     |
| ---------------------- | ---------- | -------------- | --------- | -------------- | ---------- | --------- | ----------- |
| `hw-screw-cross`       | 256×256    | 0.9833984      | 0.058%    | 0.5010; 0.5003 | 0.02560918 | 70        | 66.4 / 66.4 |
| `hw-bolt-hex`          | 256×256    | 0.9863281      | 0.301%    | 0.5004; 0.5005 | 0.02919876 | 70        | 64.1 / 64.1 |
| `hw-bolt-square`       | 256×256    | 1.0146484      | 0.000%    | 0.5000; 0.5000 | 0.02534618 | 70        | 85.3 / 85.4 |
| `hw-screw-thumb`       | 256×256    | 1.0117188      | 0.025%    | 0.5003; 0.5010 | 0.02581028 | 70        | 63.9 / 64.0 |
| `hw-nut-castle`        | 256×256    | 0.9736328      | 0.567%    | 0.5008; 0.5004 | 0.03731187 | sem perda | 71.0 / 71.0 |
| `ball-steel`           | 256×256    | 0.9921875      | 0.035%    | 0.5000; 0.5009 | null       | 70        | 69.2        |
| `ball-aluminum`        | 256×256    | 1.0000000      | 0.597%    | 0.5013; 0.5006 | null       | 70        | 45.1        |
| `ball-brass`           | 256×256    | 0.9892578      | 0.004%    | 0.5006; 0.5008 | null       | 70        | 75.4        |
| `ball-polymer`         | 256×256    | 0.9726563      | 0.052%    | 0.5009; 0.5008 | null       | 70        | 66.5        |
| `ball-rubber`          | 256×256    | 0.9980469      | 0.095%    | 0.5005; 0.5004 | null       | 70        | 72.8        |
| `ball-wood`            | 256×256    | 0.9824219      | 0.102%    | 0.5001; 0.5010 | null       | 70        | 73.9        |
| `hub-spokes-curved`    | 320×320    | 0.9892578      | 0.045%    | 0.5007; 0.5001 | null       | 30        | 89.7        |
| `hub-spokes-straight`  | 320×320    | 0.9833984      | 0.021%    | 0.5007; 0.5008 | null       | 30        | 85.5        |
| `hub-dimples`          | 320×320    | 0.9804688      | 0.034%    | 0.5007; 0.5001 | null       | 70        | 79.5        |
| `hub-rosette`          | 320×320    | 0.9931641      | 0.031%    | 0.5009; 0.5002 | null       | 20        | 81.8        |
| `knob-grip`            | 256×256    | 0.9814453      | 0.027%    | 0.5007; 0.5002 | null       | 70        | 78.7        |
| `rod-eye`              | 256×196    | 0.9951172      | 0.252%    | 0.3544; 0.5024 | null       | 70        | 45.3 / 45.3 |
| `cable-eye`            | 256×149    | 1.0000000      | —         | 0.2782; 0.5086 | null       | sem perda | 53.8 / 53.8 |
| `bob-pendulum`         | 320×392    | 1.0000000      | 0.052%    | 0.5007; 0.4728 | null       | 30        | 81.8        |
| `hatch-cast-iron`      | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 30        | 86.0        |
| `hatch-leather`        | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 30        | 79.5        |
| `hatch-stone`          | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 30        | 83.7        |
| `hatch-felt`           | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 30        | 85.7        |
| `hatch-wood-fine`      | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 70        | 84.3        |
| `finish-hammered`      | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 30        | 81.9        |
| `finish-damascus`      | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 30        | 82.6        |
| `finish-perlage`       | 256×288    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 20        | 78.3        |
| `finish-geneva`        | 256×381    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 70        | 69.5        |
| `finish-guilloche`     | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 70        | 86.2        |
| `finish-knurl`         | 256×256    | 1.0000000      | —         | 0.0000; 0.0000 | null       | 70        | 72.4        |
| `fx-smoke-medium`      | 192×284    | 1.0000000      | —         | 0.5000; 1.0000 | null       | sem perda | 50.8        |
| `fx-smoke-large`       | 192×274    | 1.0000000      | —         | 0.5000; 1.0000 | null       | sem perda | 76.4        |
| `fx-puff`              | 128×106    | 1.0000000      | —         | 0.7168; 0.5020 | null       | sem perda | 17.9        |
| `fx-impact-heavy`      | 128×128    | 1.0000000      | —         | 0.5163; 0.5630 | null       | sem perda | 15.7        |
| `fx-chips-1`           | 64×64      | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 6.7         |
| `fx-chips-2`           | 64×64      | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 9.6         |
| `fx-chips-3`           | 64×64      | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 3.2         |
| `fx-chips-4`           | 64×64      | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 6.4         |
| `fx-chips-5`           | 64×64      | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 4.6         |
| `fx-chips-6`           | 64×64      | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 7.1         |
| `gauge-face`           | 256×331    | 0.9843750      | 0.013%    | 0.4935; 0.3760 | null       | sem perda | 60.9        |
| `gauge-needle`         | 256×59     | 1.0000000      | —         | 0.2528; 0.4945 | null       | sem perda | 12.4 / 12.4 |
| `counter-body`         | 384×393    | 1.0000000      | —         | 0.4125; 0.5254 | null       | 30        | 78.5        |
| `caliper`              | 384×194    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 69.4        |
| `vent-open`            | 256×256    | 0.9863281      | 0.073%    | 0.5001; 0.5001 | null       | 70        | 65.9        |
| `vent-closed`          | 256×256    | 0.9775391      | 0.050%    | 0.5010; 0.5003 | null       | 70        | 67.8        |
| `real-screw`           | 480×340    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 128.8       |
| `real-axle`            | 480×295    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 103.6       |
| `real-pin`             | 480×412    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 50        | 153.7       |
| `real-slot`            | 480×324    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 87.7        |
| `real-slider`          | 480×366    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 105.7       |
| `real-rod`             | 480×456    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 107.1       |
| `real-cable`           | 480×361    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 128.5       |
| `real-mount`           | 480×396    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 139.1       |
| `real-spring`          | 480×277    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 108.0       |
| `real-lock`            | 480×331    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 30        | 143.0       |
| `real-chamber`         | 480×260    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 120.1       |
| `real-sensor`          | 480×322    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 102.1       |
| `real-capsule`         | 480×324    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 124.9       |
| `real-layers`          | 480×312    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 106.7       |
| `cover-bench-launcher` | 480×357    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 135.5       |
| `cover-ratchet-wheel`  | 480×332    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 108.5       |
| `cover-two-pistons`    | 480×326    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 120.3       |
| `cover-gear-train`     | 480×326    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 150.1       |
| `cover-crank-rod`      | 480×328    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 122.3       |
| `cover-door-latch`     | 480×287    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 137.8       |
| `cover-marble-shooter` | 480×290    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 121.3       |
| `cover-blank`          | 480×306    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 50        | 150.0       |
| `cover-cup-feeder`     | 480×339    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 116.1       |
| `cover-air-pump`       | 480×310    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 98.9        |
| `cover-escapement`     | 480×442    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 20        | 142.6       |
| `cover-balance-wheel`  | 480×323    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 136.5       |
| `cover-pin-lock`       | 480×310    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 158.0       |
| `cover-catch`          | 480×303    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 131.8       |
| `hand-tap`             | 192×150    | 1.0000000      | —         | 0.0500; 0.7462 | null       | sem perda | 38.7        |
| `hand-hold`            | 192×204    | 1.0000000      | —         | 0.1717; 0.1614 | null       | sem perda | 41.9        |
| `hand-drag`            | 192×147    | 1.0000000      | —         | 0.1354; 0.1695 | null       | sem perda | 32.7        |
| `hand-pinch`           | 192×184    | 1.0000000      | —         | 0.0883; 0.3102 | null       | sem perda | 46.9        |
| `hand-two-fingers`     | 192×179    | 1.0000000      | —         | 0.1293; 0.9559 | null       | sem perda | 44.5        |
| `hand-pen`             | 192×180    | 1.0000000      | —         | 0.1276; 0.6985 | null       | sem perda | 44.9        |
| `drawer-parts`         | 384×303    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 102.3       |
| `drawer-cycle`         | 384×344    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 88.7        |
| `drawer-watch`         | 384×262    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 109.6       |
| `drawer-air`           | 384×271    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 109.9       |
| `seal-step`            | 192×191    | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 83.8        |
| `seal-finished`        | 192×255    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 70        | 48.3        |
| `icon-app`             | 512×664    | 1.0000000      | —         | 0.5000; 0.5000 | null       | 20        | 115.1       |
| `ornament-divider`     | 512×58     | 1.0000000      | —         | 0.5000; 0.5000 | null       | sem perda | 1.7         |

## Emendas

Salto na emenda = média da diferença absoluta entre as bordas opostas; interno = entre vizinhos. Razão perto de 1 quer dizer que a emenda não se distingue do resto do desenho. Nenhum ladrilho leva crossfade: a redução lê os vizinhos do próprio ladrilho.

| Saída              | Razão no original recortado | Razão no WebP 1x |
| ------------------ | --------------------------- | ---------------- |
| `hatch-cast-iron`  | 1.540                       | 1.001            |
| `hatch-leather`    | 1.102                       | 0.952            |
| `hatch-stone`      | 1.502                       | 0.859            |
| `hatch-felt`       | 1.317                       | 0.843            |
| `hatch-wood-fine`  | 1.069                       | 0.740            |
| `finish-hammered`  | 1.318                       | 0.784            |
| `finish-damascus`  | 1.492                       | 0.880            |
| `finish-perlage`   | 0.281                       | 0.813            |
| `finish-geneva`    | 0.331                       | 0.555            |
| `finish-guilloche` | 0.444                       | 0.755            |
| `finish-knurl`     | 0.457                       | 0.660            |

## Folhas de contato

| Folha                                                          | Dimensões | Bytes  |
| -------------------------------------------------------------- | --------- | ------ |
| [textura-hatch-cast-iron.webp](textura-hatch-cast-iron.webp)   | 1108×832  | 209704 |
| [textura-hatch-leather.webp](textura-hatch-leather.webp)       | 1108×832  | 189328 |
| [textura-hatch-stone.webp](textura-hatch-stone.webp)           | 1108×832  | 220014 |
| [textura-hatch-felt.webp](textura-hatch-felt.webp)             | 1108×832  | 228874 |
| [textura-hatch-wood-fine.webp](textura-hatch-wood-fine.webp)   | 1108×832  | 136622 |
| [textura-finish-hammered.webp](textura-finish-hammered.webp)   | 1108×832  | 164688 |
| [textura-finish-damascus.webp](textura-finish-damascus.webp)   | 1108×832  | 171424 |
| [textura-finish-perlage.webp](textura-finish-perlage.webp)     | 1108×928  | 198162 |
| [textura-finish-geneva.webp](textura-finish-geneva.webp)       | 1108×1207 | 359560 |
| [textura-finish-guilloche.webp](textura-finish-guilloche.webp) | 1108×832  | 217820 |
| [textura-finish-knurl.webp](textura-finish-knurl.webp)         | 1108×832  | 187192 |
| [ferragens.webp](ferragens.webp)                               | 1172×692  | 87018  |
| [esferas.webp](esferas.webp)                                   | 1172×692  | 103096 |
| [miolos.webp](miolos.webp)                                     | 928×820   | 120518 |
| [pontas.webp](pontas.webp)                                     | 928×964   | 69076  |
| [efeitos-1.webp](efeitos-1.webp)                               | 1288×748  | 34822  |
| [efeitos-2.webp](efeitos-2.webp)                               | 1288×420  | 8454   |
| [instrumentos.webp](instrumentos.webp)                         | 1064×1403 | 100112 |
| [objetos-1.webp](objetos-1.webp)                               | 1368×1592 | 227846 |
| [objetos-2.webp](objetos-2.webp)                               | 1368×1592 | 200820 |
| [objetos-3.webp](objetos-3.webp)                               | 1368×592  | 58358  |
| [capas-1.webp](capas-1.webp)                                   | 1320×1550 | 227076 |
| [capas-2.webp](capas-2.webp)                                   | 1320×1550 | 263786 |
| [capas-3.webp](capas-3.webp)                                   | 1320×578  | 90020  |
| [maos.webp](maos.webp)                                         | 992×588   | 36978  |
| [gaveta.webp](gaveta.webp)                                     | 1112×868  | 97490  |
| [marcas.webp](marcas.webp)                                     | 1312×1508 | 125722 |
