import { difference, offsetShapes, union } from "@/geometry/clip";
import type { PolyWithHoles, Ring } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";

/** Traçado das figuras: contornos com cantos arredondados e booleanos, em "u". */

/** Canto: x, y e o raio do arredondamento (padrão: o raio de usinagem). */
export type Corner = readonly [x: number, y: number, r?: number];

/** Raio de canto usinado, o mesmo em todas as peças quando nada é dito. */
export const EDGE = 1;

const shapes = (r: ReturnType<typeof union>): PolyWithHoles[] => {
  if (!r.ok) throw new Error(r.error.message);
  return r.value;
};

/** Contorno fechado com os cantos arredondados por arcos. */
export function ring(corners: readonly Corner[], edge = EDGE): Ring {
  const out: Ring = [];
  const n = corners.length;
  for (let i = 0; i < n; i++) {
    const [px, py] = corners[(i + n - 1) % n]!;
    const [x, y, r0] = corners[i]!;
    const [nx, ny] = corners[(i + 1) % n]!;
    const la = Math.hypot(px - x, py - y);
    const lb = Math.hypot(nx - x, ny - y);
    const ax = (px - x) / la;
    const ay = (py - y) / la;
    const bx = (nx - x) / lb;
    const by = (ny - y) / lb;
    const ang = Math.acos(Math.min(1, Math.max(-1, ax * bx + ay * by)));
    let r = r0 ?? edge;
    if (r <= 0 || ang > Math.PI - 0.02 || ang < 0.02) {
      out.push([x, y]);
      continue;
    }
    // o arco nunca come mais que metade de um lado
    const cut = Math.min(r / Math.tan(ang / 2), la / 2, lb / 2);
    r = cut * Math.tan(ang / 2);
    const h = r / Math.sin(ang / 2);
    const mx = ax + bx;
    const my = ay + by;
    const ml = Math.hypot(mx, my);
    const cx = x + (mx / ml) * h;
    const cy = y + (my / ml) * h;
    const a0 = Math.atan2(y + ay * cut - cy, x + ax * cut - cx);
    let da = Math.atan2(y + by * cut - cy, x + bx * cut - cx) - a0;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const steps = Math.max(2, Math.ceil((Math.abs(da) * Math.sqrt(r)) / 0.28));
    for (let s = 0; s <= steps; s++) {
      const a = a0 + (da * s) / steps;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return out;
}

export const solid = (corners: readonly Corner[], edge = EDGE): PolyWithHoles[] =>
  shapes(union({ outer: ring(corners, edge), holes: [] }));

export const box = (x0: number, y0: number, x1: number, y1: number, r = EDGE): PolyWithHoles[] =>
  solid([
    [x0, y0, r],
    [x1, y0, r],
    [x1, y1, r],
    [x0, y1, r],
  ]);

export function disc(cx: number, cy: number, r: number, n = 48): PolyWithHoles[] {
  const outer: Ring = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    outer.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return shapes(union({ outer, holes: [] }));
}

export const join = (...parts: PolyWithHoles[][]): PolyWithHoles[] => shapes(union(parts.flat()));
export const minus = (a: PolyWithHoles[], ...cuts: PolyWithHoles[][]): PolyWithHoles[] =>
  shapes(difference(a, cuts.flat()));

/** Faixa de largura 2r em volta de uma linha quebrada, com pontas redondas. */
export function sweep(line: readonly Vec2[], r: number): PolyWithHoles[] {
  const parts: PolyWithHoles[] = [];
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1]!;
    const [bx, by] = line[i]!;
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (-(by - ay) / l) * 0.05;
    const ny = ((bx - ax) / l) * 0.05;
    parts.push({
      outer: [
        [ax + nx, ay + ny],
        [bx + nx, by + ny],
        [bx - nx, by - ny],
        [ax - nx, ay - ny],
      ],
      holes: [],
    });
  }
  return offsetShapes(shapes(union(parts)), r - 0.05);
}

/** Corpo de revolução de eixo horizontal: pares (x, raio) da esquerda para a direita. */
export type Profile = readonly (readonly [x: number, r: number])[];

export function revolve(p: Profile, cy = 0): PolyWithHoles[] {
  const outer: Ring = [
    ...p.map(([x, r]): Vec2 => [x, cy - r]),
    ...[...p].reverse().map(([x, r]): Vec2 => [x, cy + r]),
  ];
  return shapes(union({ outer, holes: [] }));
}
