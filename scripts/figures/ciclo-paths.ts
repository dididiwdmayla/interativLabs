/**
 * Encostos de "O ciclo de uma pistola" (src/figures/ciclo/paths.ts), por
 * geometria: o giro que o ferrolho impõe ao cão a cada posição, e o caminho
 * da cápsula da pilha até a câmara que menos toca no cano, no ferrolho e no
 * extrator. Rode quando um contorno de shapes.ts mudar:
 *   node scripts/run-ts.mjs scripts/figures/ciclo-paths.ts
 */
import { writeFileSync } from "node:fs";
import { intersection } from "@/geometry/clip";
import { area, type PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import { apply, barrelAt, type Pose } from "@/figures/ciclo/rig";
import {
  G,
  barrelCut,
  extractor,
  hammer,
  magazineCut,
  roundShell,
  sear,
  slideCut,
} from "@/figures/ciclo/shapes";

const move = (s: PolyWithHoles[], p: Pose, c: Vec2 = [0, 0]): PolyWithHoles[] =>
  s.map((q) => ({
    outer: q.outer.map((v) => apply(p, c, v)),
    holes: q.holes.map((h) => h.map((v) => apply(p, c, v))),
  }));
const overlap = (a: PolyWithHoles[], b: PolyWithHoles[]) => {
  const r = intersection(a, b);
  return r.ok ? r.value.reduce((s, q) => s + area(q), 0) : 0;
};

export function main(): void {
  /* ---------- ferrolho → cão ---------- */

  const cam: number[][] = [];
  let h = 0;
  for (let s = 0; s <= G.travel; s += 2) {
    const slide = move(slideCut, { x: s, y: 0, r: 0 });
    while (h < 90 && overlap(move(hammer, { x: 0, y: 0, r: h }, G.hammer), slide) > 0.02) h += 0.1;
    // quanto o percussor ainda fica empurrado: até onde a cara do cão deixa a ponta dele sair
    let press = G.strike;
    const at = move(hammer, { x: 0, y: 0, r: h }, G.hammer);
    while (press > 0) {
      const x1 = 335 + s - (press - 0.1);
      const tail: PolyWithHoles[] = [
        {
          outer: [
            [x1 - 6, -3.9],
            [x1, -3.9],
            [x1, 3.9],
            [x1 - 6, 3.9],
          ],
          holes: [],
        },
      ];
      if (overlap(at, tail) > 0.05) break;
      press -= 0.1;
    }
    cam.push([s, Math.round(h * 10) / 10, Math.round(Math.max(0, press) * 10) / 10]);
  }

  /* ---------- cão → retém ---------- */

  // o menor giro para fora que o cão deixa: encostado nele quando solto, no dente quando armado
  const ride: number[][] = [];
  // passo fino perto do dente, onde o retém cai de uma vez
  for (let deg = 0; deg <= 78; deg += deg >= 51 && deg < 53 ? 0.25 : deg < 40 || deg > 56 ? 4 : 1) {
    const rocker = move(hammer, { x: 0, y: 0, r: deg }, G.hammer);
    let q = 0;
    while (q > -30 && overlap(move(sear, { x: 0, y: 0, r: q }, G.sear), rocker) > (deg < 51.6 ? 0.9 : 0.4))
      q -= 0.1;
    ride.push([deg, Math.round(q * 10) / 10]);
  }
  console.log(ride.map((c) => c.join(":")).join(" "));

  /* ---------- pilha → câmara ---------- */

  const ys: number[] = [];
  for (let y = 5; y <= 27; y += 0.5) ys.push(y);
  const rs: number[] = [];
  for (let r = -1; r <= 13; r += 0.5) rs.push(r);
  const start: [number, number] = [G.pile[1] - G.rise, G.roundTilt];
  const x0 = G.pile[0] - G.rise * G.lean;
  const x1 = G.breech + G.freed * G.travel;
  const N = 20;
  const faces = Array.from({ length: N + 1 }, (_, i) => x0 + ((x1 - x0) * i) / N);
  const b = barrelAt(0.5);
  const barrel = move(barrelCut, b.pose, G.muzzle);
  const cost = (face: number, y: number, r: number): number => {
    const round = move(roundShell, { x: face, y, r });
    const s = face - G.breech;
    return (
      overlap(round, barrel) +
      0.6 * overlap(round, move(slideCut, { x: s, y: 0, r: 0 })) +
      0.3 *
        overlap(
          round,
          move(extractor, { x: s, y: 0, r: -Math.asin(b.drop / 36) * (180 / Math.PI) }, G.extractor),
        ) +
      0.5 * overlap(round, magazineCut)
    );
  };
  type Cell = { c: number; from: number };
  const grid: Cell[][] = [];
  const idx = (i: number, j: number) => i * rs.length + j;
  for (let n = 0; n <= N; n++) {
    const row: Cell[] = [];
    for (let i = 0; i < ys.length; i++)
      for (let j = 0; j < rs.length; j++) {
        const y = ys[i]!;
        const r = rs[j]!;
        const fixed = n === 0 ? start : n === N ? ([b.drop, b.tilt] as const) : null;
        if (fixed && (Math.abs(y - fixed[0]) > 0.3 || Math.abs(r - fixed[1]) > 0.3)) {
          row.push({ c: Infinity, from: -1 });
          continue;
        }
        let best = n === 0 ? 0 : Infinity;
        let from = -1;
        if (n > 0)
          for (let di = -2; di <= 6; di++)
            for (let dj = -5; dj <= 5; dj++) {
              const p = grid[n - 1]?.[idx(i + di, j + dj)];
              if (!p || i + di < 0 || i + di >= ys.length || j + dj < 0 || j + dj >= rs.length) continue;
              const v = p.c + 0.05 * di * di + 0.05 * dj * dj;
              if (v < best) {
                best = v;
                from = idx(i + di, j + dj);
              }
            }
        row.push({ c: best === Infinity ? Infinity : best + 4 * cost(faces[n]!, y, r), from });
      }
    grid.push(row);
  }
  let k = grid[N]!.reduce((m, c, i, a) => (c.c < a[m]!.c ? i : m), 0);
  const path: number[][] = [];
  for (let n = N; n >= 0; n--) {
    path.push([faces[n]!, ys[Math.floor(k / rs.length)]!, rs[k % rs.length]!]);
    k = grid[n]![k]!.from;
  }
  path[0] = [x1, b.drop, b.tilt];
  path[path.length - 1] = [x0, ...start];
  // duas passadas de média: o dedo na régua não pode sentir degrau
  for (let pass = 0; pass < 2; pass++)
    for (let n = 1; n < path.length - 1; n++)
      for (const c of [1, 2]) path[n]![c] = (path[n - 1]![c]! + 2 * path[n]![c]! + path[n + 1]![c]!) / 4;
  console.log("caminho: pior sobreposição, u²");
  for (const [f, y, r] of path)
    console.log(f!.toFixed(1), y!.toFixed(2), r!.toFixed(2), cost(f!, y!, r!).toFixed(2));
  console.log(cam.map((c) => c.join(":")).join(" "));

  const rows = (t: number[][]) =>
    t.map((r) => `  [${r.map((v) => Math.round(v * 100) / 100).join(", ")}],`).join("\n");
  writeFileSync(
    "src/figures/ciclo/paths.ts",
    `// GERADO por scripts/figures/ciclo-paths.ts; não editar à mão.

/** recuo do ferrolho (u) → giro mínimo do cão (°) e quanto o percussor ainda fica empurrado (u) */
export const CAM_HAMMER: readonly (readonly [number, number, number])[] = [
${rows(cam)}
];

/** giro do cão (°) → giro do retém encostado nele (°) */
export const SEAR_RIDE: readonly (readonly [number, number])[] = [
${rows(ride)}
];

/** face da culatra (u) → altura (u) e inclinação (°) da cápsula a caminho da câmara */
export const FEED_PATH: readonly (readonly [number, number, number])[] = [
${rows(path)}
];
`,
  );
}
