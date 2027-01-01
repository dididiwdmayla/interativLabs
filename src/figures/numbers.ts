import { containsPoint, ringBounds, type PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import type { FigurePart } from "./types";

/**
 * Números de chamada de uma figura, em px de tela. Cada número fica em espaço
 * livre, com uma linha fina até a peça, e nenhuma linha cruza outra linha nem
 * passa por cima de outro número. Quem não achar lugar assim fica de fora.
 */

export interface PlacedNumber {
  id: string;
  n: number;
  /** centro do número e ponta da linha, px */
  label: Vec2;
  p: Vec2;
}

const ANGLES = 36;
const STEP = 7;
const KEEP = 160;
const ROUNDS = 90;
const SEGMENTS = 6;
/** quanto a linha arqueia, em parte do comprimento */
const BEND = 0.1;
const GAP = 10;

const half = (n: number): Vec2 => [n > 9 ? 11 : 7, 10];

function curve(label: Vec2, p: Vec2): [Vec2, Vec2, Vec2] {
  const dx = p[0] - label[0];
  const dy = p[1] - label[1];
  const L = Math.hypot(dx, dy) || 1;
  const s: Vec2 = [label[0] + (dx / L) * GAP, label[1] + (dy / L) * GAP];
  return [s, [(s[0] + p[0]) / 2 - dy * BEND, (s[1] + p[1]) / 2 + dx * BEND], p];
}

const f = (n: number) => (Math.round(n * 100) / 100).toString();

/** A linha, do número até a peça. */
export function numberPath(label: Vec2, p: Vec2): string {
  const [s, c, e] = curve(label, p);
  return `M${f(s[0])} ${f(s[1])}Q${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}`;
}

function polyline(label: Vec2, p: Vec2): Vec2[] {
  const [s, c, e] = curve(label, p);
  return Array.from({ length: SEGMENTS + 1 }, (_, i): Vec2 => {
    const t = i / SEGMENTS;
    const u = 1 - t;
    return [u * u * s[0] + 2 * u * t * c[0] + t * t * e[0], u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]];
  });
}

const side = (a: Vec2, b: Vec2, c: Vec2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const crosses = (a: Vec2, b: Vec2, c: Vec2, d: Vec2) =>
  side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;

interface Spot {
  label: Vec2;
  h: Vec2;
  line: Vec2[];
  box: readonly [number, number, number, number];
  cost: number;
}

const near = (q: Vec2, s: Spot, m: number) =>
  Math.abs(q[0] - s.label[0]) < s.h[0] + m && Math.abs(q[1] - s.label[1]) < s.h[1] + m;

/** Duas chamadas se atrapalham: linhas que se cruzam, ou linha e número um sobre o outro. */
function clash(a: Spot, b: Spot): boolean {
  if (near(a.label, { ...b, h: [b.h[0] + a.h[0], b.h[1] + a.h[1]] }, 1)) return true;
  if (a.box[0] > b.box[2] || b.box[0] > a.box[2] || a.box[1] > b.box[3] || b.box[1] > a.box[3]) return false;
  const through = (line: Vec2[], s: Spot) =>
    line.some((q, i) => {
      const n = line[i + 1];
      return near(q, s, 2) || (n !== undefined && near([(q[0] + n[0]) / 2, (q[1] + n[1]) / 2], s, 2));
    });
  if (through(a.line, b) || through(b.line, a)) return true;
  for (let i = 0; i < SEGMENTS; i++)
    for (let j = 0; j < SEGMENTS; j++)
      if (crosses(a.line[i]!, a.line[i + 1]!, b.line[j]!, b.line[j + 1]!)) return true;
  return false;
}

export const numbersClash = (a: PlacedNumber, b: PlacedNumber) => clash(spotOf(a), spotOf(b));

function spotOf({ label, p, n }: Pick<PlacedNumber, "label" | "p" | "n">, cost = 0): Spot {
  const line = polyline(label, p);
  const h = half(n);
  const xs = [...line.map((q) => q[0]), label[0] - h[0], label[0] + h[0]];
  const ys = [...line.map((q) => q[1]), label[1] - h[1], label[1] + h[1]];
  return { label, h, line, cost, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

export function layoutNumbers(
  parts: readonly FigurePart[],
  /** silhuetas, px */
  shapes: readonly PolyWithHoles[],
  /** ponto da peça em que a linha encosta, px */
  anchors: Readonly<Record<string, Vec2>>,
  /** lugar que a tela já usa (texto, botões, fora da moldura), px */
  taken: (p: Vec2) => boolean,
): PlacedNumber[] {
  const solids = shapes.map((s) => ({ s, b: ringBounds(s.outer) }));
  const filled = (p: Vec2) =>
    solids.some(
      ({ s, b }) =>
        p[0] >= b.minX && p[0] <= b.maxX && p[1] >= b.minY && p[1] <= b.maxY && containsPoint(s, p),
    );
  const targets = parts.flatMap((q) => {
    const p = anchors[q.id];
    return p ? [{ id: q.id, n: q.number, p }] : [];
  });
  const options = targets.map((t) => {
    const h = half(t.n);
    const free = (q: Vec2) => {
      for (const u of [0, -1, 1, -0.5, 0.5])
        for (const v of [0, -1, 1, -0.75, 0.75, -0.5, 0.5, -0.25, 0.25]) {
          const c: Vec2 = [q[0] + u * (h[0] + 2), q[1] + v * (h[1] + 1)];
          if (taken(c) || filled(c)) return false;
        }
      return true;
    };
    const out: Spot[] = [];
    for (let i = 0; i < ANGLES; i++) {
      const a = (i / ANGLES) * 2 * Math.PI;
      let found = 0;
      // por direção: os primeiros lugares livres, saindo da peça
      for (let r = 22; r < 300 && found < 4; r += STEP) {
        const label: Vec2 = [t.p[0] + Math.cos(a) * r, t.p[1] + Math.sin(a) * r];
        if (!free(label)) continue;
        found++;
        const s = spotOf({ label, p: t.p, n: t.n });
        if (s.line.some(taken)) continue;
        // passar por cima do desenho custa; passar pela ponta de outra chamada custa mais
        const over = s.line.filter(filled).length;
        const dots = targets.filter(
          (o) => o !== t && s.line.some((q) => Math.hypot(q[0] - o.p[0], q[1] - o.p[1]) < 9),
        ).length;
        out.push({ ...s, cost: r + over * 9 + dots * 60 });
      }
    }
    return out.sort((x, y) => x.cost - y.cost).slice(0, KEEP);
  });

  // várias ordens de colocação; fica a que mostra mais números com menos linha
  let best: (Spot | undefined)[] = [];
  let score = Infinity;
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let order = targets
    .map((_, i) => i)
    .sort((a, b) => (options[a]![0]?.cost ?? 0) - (options[b]![0]?.cost ?? 0));
  for (let round = 0; round < ROUNDS; round++) {
    const placed: (Spot | undefined)[] = targets.map(() => undefined);
    let total = 0;
    const missed: number[] = [];
    for (const i of order) {
      const s = options[i]!.find((o) => !placed.some((q) => q && clash(o, q)));
      placed[i] = s;
      if (!s) missed.push(i);
      total += s?.cost ?? 1000;
    }
    if (total < score) {
      score = total;
      best = placed;
    }
    // quem ficou sem lugar escolhe primeiro na próxima; senão, embaralha
    order = [
      ...missed,
      ...order
        .filter((i) => !missed.includes(i))
        .map((i) => [random(), i] as const)
        .sort((a, b) => a[0] - b[0])
        .map((x) => x[1]),
    ];
  }
  return targets.flatMap((t, i) => {
    const s = best[i];
    return s ? [{ ...t, label: s.label }] : [];
  });
}
