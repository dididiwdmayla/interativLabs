import { readFileSync } from "node:fs";

// Identity colors have one source: the application's existing CSS tokens.
const css = readFileSync(new URL("../../src/styles/tokens.css", import.meta.url), "utf8");
export const colors = Object.fromEntries(
  [...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]{6})/gi)].map(([, name, hex]) => [
    name,
    hex.match(/[\da-f]{2}/gi).map((channel) => Number.parseInt(channel, 16)),
  ]),
);

export const settings = {
  black: 12,
  white: 235,
  minArea: 6,
  alphaBounds: 8,
  contourThreshold: 128,
  padding: 0.04,
  crossfade: 0.08,
  webp: { quality: 90, effort: 6, exact: true },
  paperLuminance: ["181C3D", "262C4D"].map((hex) => hex.match(/../g).map((v) => parseInt(v, 16))),
  // Leave room for WebP quality-90 quantization inside the specified L range.
  paperLuminanceGuard: 0.5,
  contact: {
    maxBytes: 3_145_728,
    zoom: 4,
    opacity: 0.3,
    hardwareSizes: [256, 32, 24],
    width: 1200,
    margin: 28,
    heading: 64,
    font: 19,
    smallFont: 15,
    seamCrop: 64,
    alphaCrop: 32,
    hardwareRow: 360,
    hardwarePage: 4,
    springOverlap: 0.2,
    springRow: 450,
    hatchSpacing: 6,
    hatchStroke: 0.65,
    entryMin: 358,
    effectMin: 24,
    gasMin: 128,
    paperMin: 240,
  },
};

const hardware = (id, mm, factor = 1) => ({
  id,
  source: id,
  group: "ferragens",
  format: "CHAVE-PRETA",
  size: { axis: "width", x1: 256, x2: 512 },
  scale: { mm, measure: "circle-diameter" },
  anchor: { kind: "circle" },
  repeat: "none",
  tints: ["ink", "gold"],
  correction: { factor, measured: factor },
});
const tile = (id, group, tints, source = id) => ({
  id,
  source,
  group,
  format: "CHAVE-PRETA",
  size: { axis: "width", x1: 256, x2: 512 },
  scale: null,
  anchor: { kind: "fixed", value: [0, 0] },
  repeat: "xy",
  tints,
});
const paper = (id, token, variation) => ({
  id,
  source: "paper-stage",
  group: "palco",
  format: "OPACO",
  size: { axis: "width", x1: 512, x2: 1024 },
  scale: null,
  anchor: { kind: "fixed", value: [0, 0] },
  repeat: "xy",
  tints: [],
  paper: { token, variation },
});
const spring = (id, anchor) => ({
  id,
  source: id,
  group: "molas",
  format: "CHAVE-PRETA",
  size: { axis: "height", x1: 256, x2: 512 },
  scale: { mm: 6, measure: "coil-diameter" },
  anchor,
  repeat: id === "spring-coil" ? "x" : "none",
  tints: ["ink", "gold"],
});

// Lote 01: twenty-three logical outputs. Tint files belong to their output, not to
// additional registry entries. Source IDs correspond exactly to manifest rows.
const lote01 = [
  paper("paper-stage", "stage", 1),
  paper("paper-chrome", "chrome", 0.5),
  paper("paper-surface", "surface", 0.6),
  hardware("hw-screw-slot", 6, 0.9832989947331693),
  hardware("hw-screw-hex", 6, 0.9796623452841596),
  hardware("hw-axle", 8, 0.978234153928781),
  hardware("hw-pin", 4, 0.9788652824059398),
  hardware("hw-rivet", 5, 0.9823608032561096),
  {
    ...hardware("hw-bearing", 10, 0.9695831079008016),
    anchor: { kind: "bore", ring: { center: [619, 621], radius: [150, 260], edge: "inner" } },
  },
  {
    ...hardware("hw-sensor", 6, 0.9417),
    scale: { mm: 6, measure: "hex-faces" },
    anchor: { kind: "plunger", ring: { center: [624, 624], radius: [245, 290] } },
  },
  {
    ...spring("spring-coil", { kind: "fixed", value: [0, 0.5] }),
    coil: {
      periodRange: [210, 270],
      band: [0.42, 0.58],
      crossingRange: [260, 490],
      measuredPeriod: 255.97397681816258,
      crop: { left: 323, top: 0, width: 256, height: 1024 },
    },
  },
  {
    ...spring("spring-end", { kind: "eye" }),
    end: {
      eyeRing: { center: [430, 505], radius: [280, 390], angles: [100, 260] },
      phaseRange: [680, 850],
      strip: 12,
      measuredCut: 707,
      crop: { left: 85, top: 0, width: 622, height: 1024 },
    },
  },
  tile("tex-ink-wear", "materiais", ["stage"]),
  tile("hatch-wood", "materiais", ["ink-2"]),
  ...[1, 2, 3].map((density) => ({
    ...tile(`fx-gas-${density}`, "efeitos", ["ink-2", "ember"], "fx-gas"),
    gas: { fraction: [0.25, 0.5, 1][density - 1], seed: 104729, crossfade: 0 },
  })),
  {
    id: "fx-exhaust",
    source: "fx-exhaust",
    group: "efeitos",
    format: "CHAVE-PRETA",
    size: { axis: "width", x1: 256, x2: 512 },
    scale: null,
    anchor: { kind: "root", value: [0.06, 0.5] },
    repeat: "none",
    tints: [],
    radial: { from: "ember", to: "ink", reach: 0.6 },
  },
  ...[1, 2, 3].map((index) => ({
    id: `fx-spark-${index}`,
    source: "fx-spark",
    group: "efeitos",
    format: "CHAVE-PRETA",
    size: { axis: "width", x1: 64, x2: 128 },
    scale: null,
    anchor: {
      kind: "spark-center",
      measured: [
        [192.1650831739459, 513.2043982906423],
        [713.8421202221123, 519.768951053655],
        [1246.3745184796314, 510.35504282029837],
      ][index - 1],
    },
    repeat: "none",
    tints: ["ink"],
    spark: { index, emptyThreshold: 8, minGap: 32 },
  })),
  {
    id: "scene-entry",
    source: "scene-entry",
    group: "entrada",
    format: "TRANSPARENTE",
    size: { axis: "width", x1: 512, x2: 1024 },
    scale: null,
    anchor: { kind: "fixed", value: [0.5, 0] },
    repeat: "none",
    tints: [],
    alpha: { low: 4, high: 248, unpremultiply: false },
  },
  {
    id: "mask-develop",
    source: "mask-develop",
    group: "entrada",
    format: "MÁSCARA",
    size: { axis: "width", x1: 768, x2: 1536 },
    scale: null,
    anchor: { kind: "fixed", value: [0, 0] },
    repeat: "none",
    tints: [],
    mask: { levels: [60, 200], fallback: [40, 220], minTransition: 0.06 },
  },
];

// ---------------------------------------------------------------------------
// Lote 02 (art/source/lote-02/asset-manifest.md). Every original is 1-bit
// CHAVE-PRETA and keeps its dots. Coordinates are pixels of the original.
// `kind` says how the piece is cut and anchored (scripts/assets/lote-02.mjs):
//   circle  fitted outer circle, square box        hex / square  faces, side
//   ring    circle fitted on `ring`, anchor there  point  configured anchor
//   center  alpha box with margin                  base   bottom of a column
//   tile    repeats in xy, optional `rect`, never crossfaded
//   chips   one image, `rows` × `columns` outputs
// `factor` is the vertical correction of the round ones; the build measures it
// again and stops if the original no longer matches.
const INK = ["ink"];
const INK_GOLD = ["ink", "gold"];
const piece = (id, group, width, kind, extra = {}) => ({
  id,
  source: id,
  group,
  format: "CHAVE-PRETA",
  size: { axis: "width", x1: width, x2: width * 2 },
  scale: null,
  repeat: "none",
  tints: INK,
  kind,
  factor: 1,
  ...extra,
});
const head = (id, kind, measure, mm, factor, extra = {}) =>
  piece(id, "ferragens", 256, kind, { scale: { mm, measure }, tints: INK_GOLD, factor, ...extra });
const ball = (id, factor, extra = {}) => piece(id, "esferas", 256, "circle", { factor, ...extra });
// 320 instead of the manifest's 384: at 768 px three of the four stay over the
// ceiling even with six alpha levels. Same for the pendulum bob.
const hub = (id, factor) => piece(id, "miolos", 320, "circle", { factor });
const material = (id, rect = null) =>
  piece(id, "materiais", 256, "tile", { repeat: "xy", tints: ["ink-2"], rect });
const rect = (left, right, top, bottom) => ({
  left,
  top,
  width: right - left + 1,
  height: bottom - top + 1,
});
const effect = (id, width, kind, extra = {}) => piece(id, "efeitos", width, kind, extra);
const many = (group, width, ids, kind = "center", extra = {}) =>
  ids.map((id) => piece(id, group, width, kind, extra));
const pointed = (group, width, id, point, extra = {}) =>
  piece(id, group, width, "point", { point, ...extra });

const lote02 = [
  head("hw-screw-cross", "circle", "circle-diameter", 6, 0.983691),
  head("hw-bolt-hex", "hex", "hex-faces", 6, 0.986),
  head("hw-bolt-square", "square", "square-side", 6, 1.014599),
  head("hw-screw-thumb", "circle", "circle-diameter", 6, 1.011558),
  // the cotter pin sticks out of the hexagon: its band stays out of the measure
  head("hw-nut-castle", "hex", "hex-faces", 6, 0.9734, { skipRows: [440, 590] }),

  ball("ball-steel", 0.99217),
  ball("ball-aluminum", 1, { mask: { x: 509.84, y: 312.36, radius: 289.41 } }),
  ball("ball-brass", 0.989631),
  ball("ball-polymer", 0.972546),
  ball("ball-rubber", 0.998511),
  ball("ball-wood", 0.981942),

  hub("hub-spokes-curved", 0.989135),
  hub("hub-spokes-straight", 0.983064),
  hub("hub-dimples", 0.98067),
  hub("hub-rosette", 0.993075),

  piece("knob-grip", "pontas", 256, "circle", { factor: 0.981149 }),
  piece("rod-eye", "pontas", 256, "ring", {
    tints: INK_GOLD,
    factor: 0.994665,
    ring: { center: [345, 516], radius: [100, 200], edge: "inner", sectors: [[0, 360]] },
    flush: ["right"],
  }),
  // the round end of the teardrop: only its left half is an arc, so no correction
  piece("cable-eye", "pontas", 256, "ring", {
    tints: INK_GOLD,
    aspect: false,
    ring: { center: [265, 517], radius: [90, 170], edge: "inner", sectors: [[90, 270]] },
    flush: ["right"],
  }),
  // rod above, nut below: only the sides of the disc are measured
  piece("bob-pendulum", "pontas", 320, "ring", {
    ring: {
      center: [506, 490],
      radius: [300, 420],
      edge: "outer",
      sectors: [
        [-50, 50],
        [130, 230],
      ],
    },
    flush: ["top"],
  }),

  material("hatch-cast-iron"),
  material("hatch-leather"),
  material("hatch-stone"),
  material("hatch-felt"),
  material("hatch-wood-fine"),
  material("finish-hammered"),
  material("finish-damascus"),
  material("finish-perlage", rect(141, 994, 25, 984)),
  material("finish-geneva", rect(127, 639, 26, 788)),
  material("finish-guilloche", rect(156, 839, 101, 784)),
  material("finish-knurl", rect(48, 901, 134, 988)),

  effect("fx-smoke-medium", 192, "base"),
  effect("fx-smoke-large", 192, "base"),
  effect("fx-puff", 128, "point", { point: [697, 505] }),
  effect("fx-impact-heavy", 128, "point", { point: [498, 533] }),
  ...[1, 2, 3, 4, 5, 6].map((index) => ({
    ...effect(`fx-chips-${index}`, 64, "chips", { chip: { index, rows: 2, columns: 3, minGap: 24 } }),
    source: "fx-chips",
  })),

  piece("gauge-face", "instrumentos", 256, "ring", {
    factor: 0.984019,
    ring: { center: [502, 380], radius: [260, 340], edge: "inner", sectors: [[0, 360]] },
  }),
  pointed("instrumentos", 256, "gauge-needle", [376, 510], { tints: ["ink", "ember"] }),
  pointed("instrumentos", 384, "counter-body", [721, 535]),
  piece("caliper", "instrumentos", 384, "center"),
  // same box rule for both, so the outer diameter comes out equal
  piece("vent-open", "instrumentos", 256, "circle", { factor: 0.985963 }),
  piece("vent-closed", "instrumentos", 256, "circle", { factor: 0.977393 }),

  ...many("objetos", 480, [
    "real-screw",
    "real-axle",
    "real-pin",
    "real-slot",
    "real-slider",
    "real-rod",
    "real-cable",
    "real-mount",
    "real-spring",
    "real-lock",
    "real-chamber",
    "real-sensor",
    "real-capsule",
    "real-layers",
  ]),
  ...many("capas", 480, [
    "cover-bench-launcher",
    "cover-ratchet-wheel",
    "cover-two-pistons",
    "cover-gear-train",
    "cover-crank-rod",
    "cover-door-latch",
    "cover-marble-shooter",
    "cover-blank",
    "cover-cup-feeder",
    "cover-air-pump",
    "cover-escapement",
    "cover-balance-wheel",
    "cover-pin-lock",
    "cover-catch",
  ]),

  // anchor at the touching tip (or the middle between two)
  pointed("maos", 192, "hand-tap", [92, 767]),
  pointed("maos", 192, "hand-hold", [243, 180]),
  pointed("maos", 192, "hand-drag", [132, 378]),
  pointed("maos", 192, "hand-pinch", [143, 395]),
  pointed("maos", 192, "hand-two-fingers", [192, 905]),
  pointed("maos", 192, "hand-pen", [127, 761]),

  ...many("gaveta", 384, ["drawer-parts", "drawer-cycle", "drawer-watch", "drawer-air"]),

  ...many("marcas", 192, ["seal-step", "seal-finished"]),
  piece("icon-app", "marcas", 512, "center"),
  // only the band of the rule; the two machines around it stay out
  piece("ornament-divider", "marcas", 512, "center", { band: [496, 562] }),
];

// Weight ceiling for each 2x file of lote 02. Lossless first; over the ceiling,
// the alpha goes lossy one step at a time (scripts/assets/publish.mjs).
const ceiling = (output) => (["objetos", "capas", "gaveta"].includes(output.group) ? 160 : 90) * 1024;
export const alphaLadder = [70, 50, 30, 20];
const budgeted = lote02.map((output) => ({ ...output, budget: ceiling(output) }));

const sources = (outputs) => [...new Set(outputs.map((output) => output.source))].sort();

/** Every batch under art/source/, in registry order (new batches go last). */
export const batches = [
  {
    id: "lote-01",
    outputs: lote01,
    sourceIds: sources(lote01),
    preserveDots: ["tex-ink-wear", "fx-gas", "hw-rivet"],
  },
  { id: "lote-02", outputs: budgeted, sourceIds: sources(lote02), preserveDots: sources(lote02) },
];

export const outputs = batches.flatMap((batch) => batch.outputs);
