# asset-manifest — interativLabs, lote visual 02

Escrito pelo coordenador geral em 31/12/2026. Pedidas 98 imagens; o Will entregou as 98 no mesmo dia. Revisão do lote: **83 aprovadas** (em `art/entrada/lote-02/`) e **15 para refazer** (seção "Revisões").

Na integração, os PNGs vão com `git mv` para `art/source/lote-02/`, e este arquivo vira `art/source/lote-02/asset-manifest.md`. Até lá, não crie `art/source/lote-02/`: `npm run assets` para com erro quando acha um lote sem configuração.

Nada neste lote lembra arma de fogo.

## Como as imagens vieram

- PNG de **1 bit**: só preto puro e branco puro, sem cinza. O fundo é `#000000` de verdade em todas. A suavização aparece ao reduzir; por isso a saída 2x nunca é maior que o original.
- Tudo é CHAVE-PRETA. Pontinho é desenho: use `preserveDots` no lote inteiro.
- Os círculos vieram de 0 a 2,7% mais altos que largos. Corrija por fator, por asset, como no lote 01.
- Nenhum texto, número ou marca em nenhuma peça.

## Peças

Colunas: saída em px (1x / 2x, na largura), tintas, âncora (o `~` é leitura minha na folha; meça e confira) e onde entra.

### Ferragens — grupo `ferragens`

| ID | Saída | Tintas | Âncora | Escala | Onde entra |
| --- | --- | --- | --- | --- | --- |
| `hw-screw-cross` | 256 / 512 | ink, gold | centro do círculo | Ø 6 mm | "Aparência" do parafuso |
| `hw-bolt-hex` | 256 / 512 | ink, gold | centro do hexágono | 6 mm entre faces | idem |
| `hw-bolt-square` | 256 / 512 | ink, gold | centro da caixa | 6 mm de lado | idem |
| `hw-screw-thumb` | 256 / 512 | ink, gold | centro do círculo | Ø 6 mm | idem |
| `hw-nut-castle` | 256 / 512 | ink, gold | centro do hexágono (a chaveta fica fora da medida) | 6 mm entre faces | idem |

### Esferas — grupo `esferas`

Saída 256 / 512, tinta ink, âncora no centro do círculo, sem escala física (o renderizador ajusta ao raio). A luz não gira com a peça.

`ball-steel`, `ball-aluminum`, `ball-brass`, `ball-polymer`, `ball-rubber`, `ball-wood`: a face da esfera, pelo material.

`ball-aluminum` veio montada num suporte. Recorte só a bola: círculo de centro (509,84; 312,36) e raio 289,41 no original. Fora dele, transparente.

### Miolos — grupo `miolos`

Saída 384 / 768, tinta ink, âncora no centro do círculo. `hub-spokes-curved`, `hub-spokes-straight`, `hub-dimples`, `hub-rosette`: "Miolo" de engrenagem, catraca e disco. São relevo: não furam a peça.

### Pontas — grupo `pontas`

| ID | Saída | Tintas | Âncora |
| --- | --- | --- | --- |
| `knob-grip` | 256 / 512 | ink | centro do círculo |
| `rod-eye` | 256 / 512 | ink, gold | centro do olhal (~346, ~519) |
| `cable-eye` | 256 / 512 | ink, gold | centro do olhal (~290, ~519) |
| `bob-pendulum` | 384 / 768 | ink | centro do disco (~505, ~491); a haste encosta na borda de cima |

`rod-eye` e `cable-eye` saem pela direita com 2 px de respiro: corte rente, para emendar no traço do código.

### Materiais e acabamentos — grupo `materiais`

Repetem em xy, tinta ink-2. **Não use o crossfade espelhado do lote 01**: nestes desenhos ele deixa uma faixa fantasma em cada emenda. Medi as alternativas em 3×3:

| ID | Tratamento | Saída (largura) |
| --- | --- | --- |
| `hatch-cast-iron`, `hatch-leather`, `hatch-stone`, `hatch-felt`, `hatch-wood-fine`, `finish-hammered`, `finish-damascus` | nenhum: a emenda já fecha | 256 / 512 |
| `finish-perlage` | recorte x 141–994, y 25–984 | 256 / 512 |
| `finish-geneva` | recorte x 127–639, y 26–788 (foge de uma mancha em 822, 709) | 256 / 512 |
| `finish-guilloche` | recorte x 156–839, y 101–784 | 256 / 512 |
| `finish-knurl` | recorte x 48–901, y 134–988 | 256 / 512 |

O ladrilho recortado não é quadrado: a altura segue a proporção, e quem usa lê `width` e `height` do registry.

Seis materiais novos (cinco aprovados e a cortiça, para refazer) em `src/model/materials.ts`, com densidade, atrito e restituição. `hatch-wood-fine` substitui `hatch-wood`, cujo nó forma grade. Os `finish-*` são "Acabamento" no cartão da peça, no lugar da hachura do material.

### Efeitos — grupo `efeitos`

| ID | Saída | Tintas | Âncora | Onde entra |
| --- | --- | --- | --- | --- |
| `fx-smoke-medium`, `fx-smoke-large` | 192 / 384 | ink | base da coluna, no meio da borda de baixo | fumaça depois da queima |
| `fx-puff` | 128 / 256 | ink | centro do anel | respiro abrindo |
| `fx-impact-heavy` | 128 / 256 | ink | centro vazio dos raios (~498, ~533) | impacto forte |
| `fx-chips` | seis saídas de 64 / 128, `fx-chips-1` a `-6` | ink | centro de cada uma | Lápis cortando |

`fx-chips`: duas linhas de três, separadas por faixas vazias.

### Instrumentos — grupo `instrumentos`

| ID | Saída | Tintas | Âncora | Onde entra |
| --- | --- | --- | --- | --- |
| `gauge-face` | 256 / 512 | ink | centro do mostrador (~505, ~384) | manômetro da câmara |
| `gauge-needle` | 256 / 512 | ink, ember | centro do cubo (~372, ~508) | ponteiro |
| `counter-body` | 384 / 768 | ink | centro da janela do meio | contagem de ciclos |
| `caliper` | 384 / 768 | ink | centro | "Folga com…" |
| `vent-open`, `vent-closed` | 256 / 512 | ink | centro do círculo | respiro aberto e fechado; iguale o Ø externo dos dois |

### Objetos do dia a dia — grupo `objetos`

Saída 480 / 960, tinta ink, âncora no centro, no cartão "O que é?": `real-screw` plaina, `real-axle` tesoura, `real-pin` dobradiça, `real-slot` trinco de janela, `real-slider` gaveta, `real-rod` máquina de costura, `real-cable` freio de bicicleta, `real-mount` motor sobre coxins, `real-spring` caneta, `real-lock` trinco de porta, `real-chamber` seringa, `real-sensor` fim de curso, `real-capsule` rolha de espumante, `real-layers` cubo de bicicleta.

### Capas — grupo `capas`

Saída 480 / 960, tinta ink, âncora no centro.

| ID | Onde entra |
| --- | --- |
| `cover-bench-launcher`, `cover-ratchet-wheel`, `cover-two-pistons`, `cover-gear-train`, `cover-crank-rod`, `cover-door-latch`, `cover-marble-shooter` | os sete exemplos: `lancador-bancada`, `roda-e-lingueta`, `cilindro-dois-pistoes`, `engrenagens`, `biela-manivela`, `trava`, `lancador` |
| `cover-blank` | projeto em branco |
| `cover-cup-feeder`, `cover-air-pump`, `cover-escapement`, `cover-balance-wheel`, `cover-pin-lock`, `cover-catch` | exemplos e receitas que ainda vêm; por ora só no registry |

### Mãos — grupo `maos`

Saída 192 / 384, tinta ink, âncora na ponta do dedo (ou da caneta): `hand-tap`, `hand-hold`, `hand-drag`, `hand-pinch` (meio entre os dois dedos), `hand-two-fingers`, `hand-pen`. Folha de Dicas e oficina guiada. Em `hand-drag` os riscos ficam à esquerda do dedo, então a mão anda para a **direita**.

### Gaveta — grupo `gaveta`

Saída 384 / 768, tinta ink, âncora no centro: `drawer-parts`, `drawer-cycle`, `drawer-watch`, `drawer-air`.

### Marcas — grupo `marcas`

| ID | Saída | Onde entra |
| --- | --- | --- |
| `seal-step`, `seal-finished` | 192 / 384 | oficina guiada |
| `icon-app` | 512 / 1024 | ícone do app, sobre o índigo |
| `ornament-divider` | 512 / 1024 | divisor das folhas grandes. Veio com duas máquinas em volta: recorte só a faixa y 496–562, na largura toda, e depois a margem |

## Revisões — 15 para refazer

O pedido novo está no Project, em `lote-02/refazer.md`. Os nomes continuam os mesmos.

| ID | Motivo |
| --- | --- |
| `hw-screw-star`, `hw-nut-wing`, `hw-axle-clip`, `hw-axle-jewel`, `hw-axle-flange`, `hw-lock`, `hw-lock-fuse`, `hw-lock-seat`, `hw-mount` | vieram em perspectiva, com a lateral à mostra. Na bancada a vista é de cima: a peça gira e a lateral gira junto, errada |
| `hatch-cork` | virou pedra solta; confunde com `hatch-stone` |
| `hatch-glass`, `tex-scratches`, `fx-smoke-small`, `fx-ring`, `fx-dust` | o gerador acrescentou um objeto (telégrafo, prensa, máquina a vapor, campainha, balão) |

Enquanto não chegam: a trava fica com o desenho de hoje, o suporte elástico com o símbolo, e a fumaça pequena usa `fx-smoke-medium` reduzida.

## O que a integração faz além de processar

1. **Ligar o lote 01 que ficou parado.** Das 23 saídas, 14 nunca foram usadas em `src/`: `paper-chrome`, `paper-surface`, `hw-rivet`, `hw-bearing`, `tex-ink-wear`, `fx-gas-1/2/3`, `fx-exhaust`, `fx-spark-1/2/3`, `scene-entry` e `mask-develop`.
2. **Pipeline com mais de um lote,** sem mudar nenhum byte das saídas do lote 01.
3. **Carregar sob demanda.** Capas, objetos, mãos e texturas só quando a tela ou a cena usa.
4. **Aparência não é física.** Cabeça de parafuso, miolo e acabamento não mudam massa, contato nem hash.
