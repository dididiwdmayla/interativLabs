import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { format } from "prettier";

const percent = (value) => `${(value * 100).toFixed(3)}%`;
const kb = (bytes) => (bytes / 1024).toFixed(1);

export async function reportLote02(metrics, sheets, root, items) {
  const groups = new Map();
  for (const item of items) {
    const total = groups.get(item.spec.group) ?? { outputs: 0, files: 0, bytes: 0, largest: 0 };
    total.outputs++;
    for (const file of item.metrics.files) {
      total.files += 2;
      total.bytes += file.bytes.x1 + file.bytes.x2;
      total.largest = Math.max(total.largest, file.bytes.x2);
    }
    groups.set(item.spec.group, total);
  }
  const over = items.flatMap((item) =>
    item.metrics.files
      .filter((file) => file.token === item.spec.tints[0] && file.bytes.x2 > item.spec.budget)
      .map((file) => `\`${item.spec.id}\`: ${kb(file.bytes.x2)} KB`),
  );
  const lines = [
    "# Lote 02 — medidas",
    "",
    "GERADO por `npm run assets`. Os PNGs permanecem intactos.",
    "",
    "## Peso por grupo",
    "",
    "Soma de todos os WebP 1x e 2x, com as variantes tingidas. KB = 1024 bytes.",
    "",
    "| Grupo | Saídas | Arquivos | Total (KB) | Maior 2x (KB) |",
    "| --- | --- | --- | --- | --- |",
    ...[...groups].map(
      ([group, t]) => `| \`${group}\` | ${t.outputs} | ${t.files} | ${kb(t.bytes)} | ${kb(t.largest)} |`,
    ),
    `| **total** | ${items.length} | ${[...groups.values()].reduce((a, t) => a + t.files, 0)} | **${kb(metrics.assetsBytes)}** | |`,
    "",
    "## Alfa",
    "",
    'Teto por arquivo 2x: 160 KB em `objetos`, `capas` e `gaveta`, 90 KB nos demais. A coluna "Alfa" diz o que cada saída levou: sem perda quando cabe; senão o primeiro `alphaQuality` de 70, 50, 30 e 20 que cabe (no libwebp: 16, 12, 8 e 6 níveis de alfa, com a cor constante). Ficam acima do teto, mesmo em 20:',
    "",
    ...(over.length ? over.map((line) => `- ${line}`) : ["- nenhuma."]),
    "",
    "## Por saída",
    "",
    "Fator aplicado inclui o arredondamento da altura para pixels inteiros. A diferença de eixos é medida depois da correção (nas sextavadas, entre as três distâncias de faces opostas).",
    "",
    "| ID | Tamanho 1x | Fator vertical | Diferença | Âncora (x; y) | mm/px 1x | Alfa | 2x (KB) |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...metrics.outputs.map((item, index) => {
      const { width, height } = items[index].x1;
      const size = `${width}×${height}`;
      return `| \`${item.id}\` | ${size} | ${item.factor.toFixed(7)} | ${item.axesDifference === null ? "—" : percent(item.axesDifference)} | ${item.anchor.map((v) => v.toFixed(4)).join("; ")} | ${item.mmPerPx?.toFixed(8) ?? "null"} | ${item.alphaQuality ?? "sem perda"} | ${item.files.map((file) => kb(file.bytes.x2)).join(" / ")} |`;
    }),
    "",
    "## Emendas",
    "",
    "Salto na emenda = média da diferença absoluta entre as bordas opostas; interno = entre vizinhos. Razão perto de 1 quer dizer que a emenda não se distingue do resto do desenho. Nenhum ladrilho leva crossfade: a redução lê os vizinhos do próprio ladrilho.",
    "",
    "| Saída | Razão no original recortado | Razão no WebP 1x |",
    "| --- | --- | --- |",
    ...metrics.outputs
      .filter((item) => item.delivered.seam)
      .map(
        (item) =>
          `| \`${item.id}\` | ${item.masterSeam.ratio.toFixed(3)} | ${item.delivered.seam.ratio.toFixed(3)} |`,
      ),
    "",
    "## Folhas de contato",
    "",
    "| Folha | Dimensões | Bytes |",
    "| --- | --- | --- |",
    ...sheets.map(
      (sheet) =>
        `| [${sheet.path.split("/").at(-1)}](${sheet.path.split("/").at(-1)}) | ${sheet.width}×${sheet.height} | ${sheet.bytes} |`,
    ),
    "",
  ];
  await writeFile(
    join(root, "docs/capturas/lote-02/medidas.md"),
    await format(lines.join("\n"), { parser: "markdown", printWidth: 110 }),
  );
}
