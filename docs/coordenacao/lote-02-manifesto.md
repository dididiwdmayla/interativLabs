# Lote visual 02 — manifesto (rascunho)

Escrito pelo coordenador geral em 31/12/2026, a pedido do Will. São 98 imagens em 7 levas de 14, todas CHAVE-PRETA (traço branco sobre preto puro; o preto vira transparência). O pedido ao gerador está no Project, em `lote-02/prompts.md`.

Este arquivo fica aqui até as imagens chegarem. Não crie `art/source/lote-02/` antes disso: `npm run assets` para com erro quando acha um lote sem configuração em `scripts/assets/config.mjs`. Na integração, ele vai para `art/source/lote-02/asset-manifest.md`, com as medidas conferidas.

## O que a integração precisa fazer além de processar

1. **Ligar o lote 01 que ficou parado.** Das 23 saídas, 14 nunca foram usadas em `src/`: `paper-chrome`, `paper-surface`, `hw-rivet`, `hw-bearing`, `tex-ink-wear`, `fx-gas-1/2/3`, `fx-exhaust`, `fx-spark-1/2/3`, `scene-entry` e `mask-develop`. A cápsula usa hoje uma grade de pontos no lugar do `fx-gas`.
2. **Pipeline com mais de um lote.** `settings.batch` aceita um só; precisa virar lista, sem mudar as saídas do lote 01.
3. **Carregar sob demanda.** Capas, objetos, mãos e texturas só quando a tela ou a cena usa. Ferragem só entra em `<defs>` quando a cena tem uma ligação com ela.
4. **Aparência não é física.** Escolher outra cabeça de parafuso, outro miolo ou outro acabamento não muda massa, contato nem hash. Os miolos são relevo raso, sem furo.

## Leva 1 — Ferragens (01–14)

Saída 256/512 px. Âncora no centro do círculo ajustado. Tintas `ink` e `gold`. Escala pelo Ø externo de referência.

| ID | Ø ref. (mm) | Onde entra |
| --- | --- | --- |
| `hw-screw-cross`, `hw-screw-star`, `hw-bolt-hex`, `hw-bolt-square`, `hw-screw-thumb`, `hw-nut-wing`, `hw-nut-castle` | 6 | "Aparência" no cartão do parafuso, com fenda, sextavado e rebite do lote 01 |
| `hw-axle-clip`, `hw-axle-jewel`, `hw-axle-flange` | 8 | "Aparência" no cartão do eixo, com a bucha e o rolamento do lote 01 |
| `hw-lock`, `hw-lock-fuse`, `hw-lock-seat` | 6 | Trava, trava fusível e a sede vazia depois de soltar (substitui o pino com argola provisória) |
| `hw-mount` | 8 | Suporte elástico (hoje um quadrado com zigue-zague) |

## Leva 2 — Esferas, miolos e pontas (15–28)

Saída 256/512 px (miolos 384/768). Tinta `ink`; `rod-eye` e `cable-eye` também em `gold`.

| ID | Onde entra |
| --- | --- |
| `ball-steel`, `ball-aluminum`, `ball-brass`, `ball-polymer`, `ball-rubber`, `ball-wood` | Face da esfera pelo material, recortada no círculo. O brilho não gira com a peça |
| `hub-spokes-curved`, `hub-spokes-straight`, `hub-dimples`, `hub-rosette` | "Miolo" no cartão de engrenagem, catraca e disco, escalado ao raio interno |
| `knob-grip` | Ponta da manivela e de alavancas |
| `rod-eye`, `cable-eye` | Pontas da haste e do cabo; saem pela direita e se emendam ao traço procedural |
| `bob-pendulum` | Peso do pêndulo (M4) e o peso por cabo da Roda e lingueta |

## Leva 3 — Materiais e acabamentos (29–42)

Saída 256/512 px, repetição xy, conferida em 3×3. Tinta `ink-2`; `tex-scratches` em `stage`.

| ID | Onde entra |
| --- | --- |
| `hatch-cast-iron`, `hatch-cork`, `hatch-leather`, `hatch-stone`, `hatch-felt`, `hatch-glass` | Seis materiais novos, com densidade, atrito e restituição próprios em `src/model/materials.ts` |
| `hatch-wood-fine` | Substitui `hatch-wood`, cujo nó forma grade ao repetir |
| `finish-perlage`, `finish-geneva`, `finish-guilloche`, `finish-hammered`, `finish-damascus`, `finish-knurl` | "Acabamento" no cartão da peça, no lugar da hachura do material |
| `tex-scratches` | Uso: riscos leves por cima da hachura, com `tex-ink-wear` |

## Leva 4 — Efeitos e instrumentos (43–56)

| ID | Saída 1x/2x | Onde entra |
| --- | --- | --- |
| `fx-smoke-small`, `-medium`, `-large` | 128/256 | Fumaça depois da câmara e da cápsula acenderem, só opacidade e `transform` |
| `fx-puff` | 128/256 | Respiro abrindo e esfera saindo do cano |
| `fx-impact-heavy` | 128/256 | Impacto acima do limiar de `sfx-impact-heavy` |
| `fx-ring` | 128/256 | Trava soltando e estalo da lingueta |
| `fx-chips` | seis recortes de 64/128 | Lápis cortando |
| `fx-dust` | 192/384 | Peça pesada assentando |
| `gauge-face`, `gauge-needle` | 256/512 | Manômetro na câmara, no lugar do texto em kPa. Escala e número são do código; o ponteiro gira |
| `counter-body` | 384/768 | Contagem de ciclos no painel Instrumentos; os algarismos são do código |
| `caliper` | 384/768 | Cabeçalho de "Folga com…" |
| `vent-open`, `vent-closed` | 256/512 | Respiro da câmara, aberto e fechado |

## Leva 5 — Objetos do dia a dia (57–70)

Saída 512/1024 px de largura, tinta `ink`. Entram no cartão "O que é?", embaixo da animação, junto da frase que já cita o objeto (`src/editor/explain.ts`): `real-screw` plaina, `real-axle` tesoura, `real-pin` dobradiça, `real-slot` trinco de janela, `real-slider` gaveta, `real-rod` máquina de costura, `real-cable` freio de bicicleta, `real-mount` motor sobre coxins, `real-spring` caneta, `real-lock` trinco de porta, `real-chamber` seringa, `real-sensor` fim de curso.

Dois pedem frase nova: `real-capsule` (a rolha saltando da garrafa) e `real-layers` (cubo de bicicleta, para "Camadas desta peça").

## Leva 6 — Capas (71–84)

Saída 512/1024 px de largura, tinta `ink`.

| ID | Onde entra |
| --- | --- |
| `cover-bench-launcher`, `cover-ratchet-wheel`, `cover-two-pistons`, `cover-gear-train`, `cover-crank-rod`, `cover-door-latch`, `cover-marble-shooter` | Os sete exemplos de hoje, na ordem: `lancador-bancada`, `roda-e-lingueta`, `cilindro-dois-pistoes`, `engrenagens`, `biela-manivela`, `trava`, `lancador` |
| `cover-cup-feeder` | Lançador de cápsulas (M2b) |
| `cover-air-pump` | Bomba e reservatório (M3) |
| `cover-escapement`, `cover-balance-wheel`, `cover-pin-lock` | Escape, balanço e fechadura de pinos (M4) |
| `cover-catch` | Receita "gatilho com retém" da oficina guiada |
| `cover-blank` | Projeto em branco |

## Leva 7 — Mãos, selos e cenas pequenas (85–98)

| ID | Saída 1x/2x | Onde entra |
| --- | --- | --- |
| `hand-tap`, `hand-hold`, `hand-drag`, `hand-pinch`, `hand-two-fingers`, `hand-pen` | 192/384 | Folha de Dicas (hoje uma frase no topo) e passos da oficina guiada |
| `seal-step`, `seal-finished` | 192/384 | Passo cumprido e receita concluída |
| `icon-app` | 512/1024 | Ícone do app, sobre o índigo, com `npm run icons` |
| `drawer-parts`, `drawer-cycle`, `drawer-watch`, `drawer-air` | 384/768 | Cabeçalho das categorias da gaveta |
| `ornament-divider` | 512/1024 | Divisor das folhas grandes |

## O que conferir quando chegar

- Fundo preto de verdade, sem cinza nem textura; nenhum texto, número ou marca de escala, inclusive em mostradores.
- Círculos redondos (o gerador do lote 01 esticou 2% na vertical; vira fator em `config.mjs`).
- Texturas: emenda invisível e nenhum padrão evidente em 3×3.
- Pares: 11/12/13 (a trava), 21–24 (os miolos), 55/56 (o respiro) e 85–90 (a mesma mão) com o mesmo tamanho e traço.
- `rod-eye` e `cable-eye` cortados rente na borda direita, no meio da altura.
- Legível no menor tamanho de uso: ferragens e efeitos em 24 px, ícone em 48 px.
