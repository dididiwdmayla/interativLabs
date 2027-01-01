import { join } from "node:path";
import { settings, colors } from "./config.mjs";
import { marginBox } from "./process.mjs";
import { readImage, resize } from "./io.mjs";
import {
  image,
  keyBlack,
  bounds,
  boundary,
  fitCircle,
  fitProportion,
  fitHexProportion,
  hexFaces,
  radialBoundary,
  splitColumns,
  crop,
  tint,
  seamError,
  coverage,
} from "./operations.mjs";

const FACE_ANGLES = [Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
const spread = (values) => (Math.max(...values) - Math.min(...values)) / Math.max(...values);

// Center of a hexagon from the middle of each pair of opposite faces.
function hexCenter(points) {
  let x = 0;
  let y = 0;
  for (const angle of FACE_ANGLES) {
    const distances = points.map(([px, py]) => px * Math.cos(angle) + py * Math.sin(angle));
    const middle = (Math.max(...distances) + Math.min(...distances)) / 2;
    // the three normals are 60° apart, so each axis sums to 3/2
    x += (middle * Math.cos(angle)) / 1.5;
    y += (middle * Math.sin(angle)) / 1.5;
  }
  return { x, y };
}

// Points used to measure one round piece, at a vertical scale of `k`.
function contour(input, spec, k) {
  if (spec.kind === "ring") {
    const { center, radius, edge, sectors } = spec.ring;
    return sectors.flatMap((angles) =>
      radialBoundary(input, { center: [center[0], center[1] * k], radius, angles, edge }),
    );
  }
  const points = boundary(input, settings.contourThreshold);
  if (!spec.skipRows) return points;
  const [from, to] = spec.skipRows.map((y) => y * k);
  return points.filter(([, y]) => y < from || y > to);
}

// Vertical factor that the original asks for, measured on its own contour.
function measureFactor(input, spec) {
  if (spec.kind === "hex") return fitHexProportion(contour(input, spec, 1)).factor;
  if (spec.kind === "square") {
    const box = bounds(input, settings.alphaBounds);
    return box.width / box.height;
  }
  return fitProportion(contour(input, spec, 1)).factor;
}

function applyMask(input, { x, y, radius }) {
  const output = image(input.width, input.height, Uint8Array.from(input.data));
  for (let py = 0; py < input.height; py++)
    for (let px = 0; px < input.width; px++)
      if (Math.hypot(px - x, py - y) > radius) output.data[(py * input.width + px) * 4 + 3] = 0;
  return output;
}

const squareAt = (center, side) => ({
  left: Math.floor(center.x - side / 2),
  top: Math.floor(center.y - side / 2),
  width: side,
  height: side,
});

// Margin box, then the listed sides go back to the alpha edge (cut flush).
function flushBox(input, flush = []) {
  const alpha = bounds(input, settings.alphaBounds);
  const box = marginBox(input);
  if (flush.includes("right")) box.width = alpha.left + alpha.width - box.left;
  if (flush.includes("top")) {
    box.height -= alpha.top - box.top;
    box.top = alpha.top;
  }
  return box;
}

// Smoke leaves the chimney at the middle of its bottom edge.
function baseBox(input) {
  const alpha = bounds(input, settings.alphaBounds);
  const bottom = alpha.top + alpha.height;
  let sum = 0;
  let weight = 0;
  for (let y = bottom - Math.ceil(alpha.height * 0.02); y < bottom; y++)
    for (let x = 0; x < input.width; x++) {
      const a = input.data[(y * input.width + x) * 4 + 3];
      if (a <= settings.alphaBounds) continue;
      sum += x * a;
      weight += a;
    }
  const base = Math.round(sum / weight);
  const padding = Math.ceil(Math.max(alpha.width, alpha.height) * settings.padding);
  const half = Math.max(base - alpha.left, alpha.left + alpha.width - base) + padding;
  return {
    left: base - half,
    top: alpha.top - padding,
    width: 2 * half,
    height: bottom - alpha.top + padding,
  };
}

function occupiedRows(input) {
  const transposed = image(input.height, input.width);
  for (let y = 0; y < input.height; y++)
    for (let x = 0; x < input.width; x++)
      transposed.data[(x * input.height + y) * 4 + 3] = input.data[(y * input.width + x) * 4 + 3];
  return transposed;
}

// One cell of an image laid out in rows separated by empty bands.
function chipCell(input, { index, rows, columns, minGap }) {
  const bands = splitColumns(occupiedRows(input), settings.alphaBounds, minGap);
  if (bands.length !== rows) throw new Error(`Expected ${rows} rows of chips, got ${bands.length}`);
  const [top, bottom] = bands[Math.floor((index - 1) / columns)];
  const row = crop(input, { left: 0, top, width: input.width, height: bottom - top });
  const ranges = splitColumns(row, settings.alphaBounds, minGap);
  if (ranges.length !== columns) throw new Error(`Expected ${columns} chips per row, got ${ranges.length}`);
  const [left, right] = ranges[(index - 1) % columns];
  return crop(row, { left, top: 0, width: right - left, height: row.height });
}

// Resizes a repeating tile with its own neighbours around it, so the resampling
// kernel reads across the seam and no blending is ever needed.
async function wrapResize(input, width, height) {
  const tiled = image(input.width * 3, input.height * 3);
  for (let y = 0; y < tiled.height; y++)
    for (let column = 0; column < 3; column++)
      tiled.data.set(
        input.data.subarray((y % input.height) * input.width * 4, ((y % input.height) + 1) * input.width * 4),
        (y * tiled.width + column * input.width) * 4,
      );
  const large = await resize(tiled, width * 3, height * 3);
  return crop(large, { left: width, top: height, width, height });
}

export async function processLote02(root, batch) {
  const raw = new Map();
  for (const id of batch.sourceIds) {
    const original = await readImage(join(root, "art/source", batch.id, `${id}.png`));
    raw.set(
      id,
      keyBlack(original, {
        black: settings.black,
        white: settings.white,
        minArea: settings.minArea,
        preserveDots: batch.preserveDots.includes(id),
      }),
    );
  }

  const prepared = [];
  for (const spec of batch.outputs) {
    let input = raw.get(spec.source);
    const metrics = {
      source: spec.source,
      sourceSize: [input.width, input.height],
      factor: 1,
      axesDifference: null,
    };
    if (spec.mask) input = applyMask(input, spec.mask);
    if (spec.band) {
      const [from, to] = spec.band;
      input = crop(input, { left: 0, top: from, width: input.width, height: to - from + 1 });
    }

    const round = ["circle", "ring", "hex", "square"].includes(spec.kind) && spec.aspect !== false;
    if (round && !spec.mask) {
      metrics.measuredFactor = measureFactor(input, spec);
      if (Math.abs(metrics.measuredFactor - spec.factor) > 0.001)
        throw new Error(
          `Recalibrate ${spec.id}: factor ${spec.factor}, measured ${metrics.measuredFactor.toFixed(6)}`,
        );
    }
    if (spec.factor !== 1) {
      input = await resize(input, input.width, Math.round(input.height * spec.factor));
      metrics.factor = input.height / metrics.sourceSize[1];
    }
    const k = metrics.factor;

    let box;
    let point = null;
    let diameter = null;
    if (spec.kind === "circle") {
      const circle = spec.mask ?? fitCircle(contour(input, spec, k));
      diameter = circle.radius * 2;
      metrics.axesDifference = fitProportion(contour(input, spec, k)).difference;
      point = [circle.x, circle.y];
      box = spec.scale
        ? marginBox(input, circle)
        : squareAt(circle, Math.ceil(diameter * (1 + 2 * settings.padding)));
    } else if (spec.kind === "ring") {
      const points = contour(input, spec, k);
      const circle = fitCircle(points);
      diameter = circle.radius * 2;
      if (spec.aspect !== false) metrics.axesDifference = fitProportion(points).difference;
      point = [circle.x, circle.y];
      box = flushBox(input, spec.flush);
    } else if (spec.kind === "hex") {
      const points = contour(input, spec, k);
      const faces = hexFaces(points);
      const center = hexCenter(points);
      metrics.faces = faces;
      metrics.axesDifference = spread(faces);
      diameter = faces.reduce((a, b) => a + b, 0) / faces.length;
      point = [center.x, center.y];
      box = marginBox(input, center);
    } else if (spec.kind === "square") {
      const alpha = bounds(input, settings.alphaBounds);
      const center = { x: alpha.left + alpha.width / 2, y: alpha.top + alpha.height / 2 };
      metrics.axesDifference = spread([alpha.width, alpha.height]);
      diameter = (alpha.width + alpha.height) / 2;
      point = [center.x, center.y];
      box = marginBox(input, center);
    } else if (spec.kind === "point") {
      point = [spec.point[0], spec.point[1] * k];
      box = marginBox(input);
    } else if (spec.kind === "center") {
      box = marginBox(input);
    } else if (spec.kind === "base") {
      box = baseBox(input);
    } else if (spec.kind === "chips") {
      input = chipCell(input, spec.chip);
      const alpha = bounds(input, settings.alphaBounds);
      box = marginBox(input, { x: alpha.left + alpha.width / 2, y: alpha.top + alpha.height / 2 });
    } else if (spec.kind === "tile") {
      box = spec.rect;
    } else throw new Error(`Unknown kind: ${spec.id}`);

    if (box) {
      input = crop(input, box);
      metrics.crop = box;
    }
    let anchor;
    if (spec.kind === "tile") anchor = [0, 0];
    else if (spec.kind === "base") anchor = [0.5, 1];
    else if (point) anchor = [(point[0] - box.left) / box.width, (point[1] - box.top) / box.height];
    else anchor = [0.5, 0.5];

    const width = spec.size.x1;
    const height = Math.round((input.height * width) / input.width);
    const scaled = spec.kind === "tile" ? wrapResize : resize;
    let x1 = await scaled(input, width, height);
    let x2 = await scaled(input, width * 2, height * 2);
    x1 = tint(x1, colors[spec.tints[0]]);
    x2 = tint(x2, colors[spec.tints[0]]);

    const mmPerPx = spec.scale ? spec.scale.mm / ((diameter * height) / input.height) : null;
    metrics.anchor = anchor;
    metrics.mmPerPx = mmPerPx;
    metrics.diameter1x = diameter ? (diameter * height) / input.height : null;
    metrics.coverage = coverage(x1, settings.alphaBounds);
    if (spec.kind === "tile") metrics.masterSeam = seamError(input);
    // Round pieces with no physical scale publish their size on the canvas.
    const share =
      !spec.scale && (spec.kind === "circle" || spec.kind === "ring")
        ? Number((diameter / input.width).toFixed(6))
        : null;
    prepared.push({ spec, x1, x2, anchor, mmPerPx, diameter: share, metrics });
    console.log(`${spec.id}: ${width}×${height}, anchor ${anchor.map((v) => v.toFixed(4)).join(", ")}`);
  }
  return prepared;
}
