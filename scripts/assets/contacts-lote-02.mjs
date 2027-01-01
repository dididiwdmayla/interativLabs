import sharp from "sharp";
import { join } from "node:path";
import { stat, readFile } from "node:fs/promises";
import { settings, colors } from "./config.mjs";
import { readImage, png, pipeline } from "./io.mjs";
import { crop } from "./operations.mjs";

const hex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
const cfg = settings.contact;

// Each piece over the stage: 1x with its anchor, and the smallest size in use
// (the width, in CSS px). `columns` × `rows` cells per page.
const SHEETS = {
  ferragens: { min: 24, columns: 3, rows: 2 },
  esferas: { min: 24, columns: 3, rows: 2 },
  miolos: { min: 48, columns: 2, rows: 2 },
  pontas: { min: 32, columns: 2, rows: 2 },
  efeitos: { min: 24, columns: 4, rows: 2 },
  instrumentos: { min: 64, columns: 2, rows: 3 },
  objetos: { min: 120, columns: 2, rows: 3 },
  capas: { min: 96, columns: 2, rows: 3 },
  maos: { min: 64, columns: 3, rows: 2 },
  gaveta: { min: 88, columns: 2, rows: 2 },
  marcas: { min: 24, columns: 2, rows: 2 },
};

async function page(stage, width, height, layers) {
  // a tile may not be larger than the page it repeats on
  const { width: tw, height: th } = await sharp(stage).metadata();
  const fit = await sharp(stage)
    .extract({ left: 0, top: 0, width: Math.min(tw, width), height: Math.min(th, height) })
    .png()
    .toBuffer();
  const background = await sharp({ create: { width, height, channels: 4, background: hex(colors.stage) } })
    .composite([{ input: fit, tile: true, gravity: "northwest" }])
    .png()
    .toBuffer();
  return sharp(background)
    .composite(layers)
    .webp({ lossless: true, effort: settings.webp.effort })
    .toBuffer();
}

const label = (value, size = cfg.smallFont, width = 420) =>
  Buffer.from(
    `<svg width="${width}" height="${size + 10}"><text x="0" y="${size}" fill="${hex(colors.ink)}" font-family="DejaVu Sans" font-size="${size}">${value}</text></svg>`,
  );

export async function contactsLote02(prepared, root, batch) {
  const destination = join(root, "docs/capturas", batch.id);
  const stage = await sharp(await readFile(join(root, "public/assets/palco/paper-stage.webp")))
    .png()
    .toBuffer();
  const file = (item) => join(root, "public", item.metrics.files[0].src.x1);
  const sheets = [];
  const save = async (name, width, height, layers) => {
    const buffer = await page(stage, width, height, layers);
    const filename = join(destination, `${name}.webp`);
    await sharp(buffer).toFile(filename);
    const bytes = (await stat(filename)).size;
    if (bytes > cfg.maxBytes) throw new Error(`Contact sheet exceeds size budget: ${name} (${bytes})`);
    sheets.push({ path: `docs/capturas/${batch.id}/${name}.webp`, width, height, bytes });
  };

  // Repeating tiles: 3×3 at native 1x, and the crossing of four tiles at 4×.
  for (const item of prepared.filter((entry) => entry.spec.repeat === "xy")) {
    const w = item.x1.width;
    const h = item.x1.height;
    const repeat = await sharp({
      create: { width: w * 3, height: h * 3, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: file(item), tile: true, gravity: "northwest" }])
      .png()
      .toBuffer();
    const pixels = await readImage(repeat);
    const zoom = await pipeline(
      crop(pixels, {
        left: w - cfg.seamCrop / 2,
        top: h - cfg.seamCrop / 2,
        width: cfg.seamCrop,
        height: cfg.seamCrop,
      }),
    )
      .resize(cfg.seamCrop * cfg.zoom, cfg.seamCrop * cfg.zoom, { kernel: "nearest" })
      .png()
      .toBuffer();
    const side = w * 3 + cfg.margin * 2;
    await save(`textura-${item.spec.id}`, side + cfg.seamCrop * cfg.zoom + cfg.margin, h * 3 + cfg.heading, [
      { input: label(`${item.spec.id} · 3×3 nativo · ${w}×${h}`), left: cfg.margin, top: 12 },
      { input: repeat, left: cfg.margin, top: cfg.heading },
      { input: label("Cruzamento · 4×"), left: side, top: cfg.heading },
      { input: zoom, left: side, top: cfg.heading + 28 },
    ]);
  }

  const groups = [...new Set(prepared.map((item) => item.spec.group))].filter((group) => SHEETS[group]);
  for (const group of groups) {
    const { min, columns, rows } = SHEETS[group];
    const items = prepared.filter((item) => item.spec.group === group && item.spec.repeat === "none");
    const cellWidth = Math.max(...items.map((item) => item.x1.width)) + Math.max(min, 60) + cfg.margin * 2;
    const cellHeight = Math.max(...items.map((item) => item.x1.height)) + 44;
    const per = columns * rows;
    for (let index = 0; index * per < items.length; index++) {
      const part = items.slice(index * per, (index + 1) * per);
      const layers = [
        { input: label(`${group} · 1x com a âncora / ${min} px`, cfg.font), left: cfg.margin, top: 12 },
      ];
      for (const [n, item] of part.entries()) {
        const x = cfg.margin + (n % columns) * cellWidth;
        const y = cfg.heading + Math.floor(n / columns) * cellHeight;
        const { width, height } = item.x1;
        const ax = item.anchor[0] * width;
        const ay = item.anchor[1] * height;
        layers.push({ input: label(item.spec.id, cfg.smallFont, width + 40), left: x, top: y });
        layers.push({ input: await png(await readImage(file(item))), left: x, top: y + 24 });
        layers.push({
          input: Buffer.from(
            `<svg width="${width + 12}" height="${height + 12}"><path d="M${ax - 1},${ay + 6}h14 M${ax + 6},${ay - 1}v14" stroke="${hex(colors.gold)}" stroke-width="1" fill="none"/></svg>`,
          ),
          left: x - 6,
          top: y + 18,
        });
        const small = await sharp(file(item))
          .resize({ width: min, height: Math.max(1, Math.round((height * min) / width)), fit: "fill" })
          .png()
          .toBuffer();
        layers.push({ input: small, left: x + width + cfg.margin, top: y + 24 });
      }
      await save(
        items.length > per ? `${group}-${index + 1}` : group,
        cfg.margin * 2 + columns * cellWidth,
        cfg.heading + Math.ceil(part.length / columns) * cellHeight + cfg.margin,
        layers,
      );
    }
  }
  return sheets;
}
