import type { Box } from "../art/engrave";
import type { Pose } from "./rig";
import type { CicloPose } from "./rig";
import { PIVOT } from "./rig";
import { G } from "./shapes";
import { BULLET_OUT, UNLOCK } from "./figure";

/**
 * Por onde a força passa, em setas: só a direção, sem valor. Cada seta mora
 * na peça que empurra ou é empurrada e anda com ela. Tudo na pose da etapa 1.
 */
export interface Force {
  id: string;
  /** cauda e ponta, u */
  from: readonly [number, number];
  to: readonly [number, number];
  /** a peça que leva a seta */
  on: (p: CicloPose) => Pose;
  pivot: readonly [number, number];
  /** aparece, fica e some, s */
  when: readonly [number, number, number, number];
}

const HERE: Pose = { x: 0, y: 0, r: 0 };
const ZERO = [0, 0] as const;

export const FORCES: readonly Force[] = [
  // dedo → gatilho → retém
  {
    id: "finger",
    from: [132, 106],
    to: [168, 106],
    on: (p) => p.body.trigger,
    pivot: PIVOT.trigger,
    when: [1, 1.15, 2.3, 2.5],
  },
  {
    id: "bar",
    from: [266, 70.5],
    to: [218, 67],
    on: (p) => ({ ...p.body.bar, r: 0 }),
    pivot: PIVOT.bar,
    when: [1.25, 1.45, 2.34, 2.55],
  },
  { id: "sear", from: [326, 54], to: [296, 54], on: () => HERE, pivot: ZERO, when: [1.9, 2.1, 2.4, 2.6] },
  // cão → percussor → espoleta
  {
    id: "hammer",
    from: [378, -4],
    to: [338, -4],
    on: (p) => p.body.hammer,
    pivot: PIVOT.hammer,
    when: [2.38, 2.46, 2.86, 3.1],
  },
  {
    id: "pin",
    from: [268, 0],
    to: [222, 0],
    on: (p) => p.body.pin,
    pivot: ZERO,
    when: [2.66, 2.74, 2.95, 3.15],
  },
  // gás → bala, gás → estojo → ferrolho
  {
    id: "bullet",
    from: [-22, 0],
    to: [-68, 0],
    on: (p) => p.body.bullet,
    pivot: ZERO,
    when: [3.04, 3.16, BULLET_OUT - 0.1, BULLET_OUT + 0.06],
  },
  {
    id: "case",
    from: [194, 0],
    to: [242, 0],
    on: (p) => p.body.slide,
    pivot: ZERO,
    when: [3.04, 3.16, BULLET_OUT, UNLOCK],
  },
  // mola → ferrolho
  {
    id: "spring",
    from: [56, G.springAxis],
    to: [8, G.springAxis],
    on: (p) => p.body.slide,
    pivot: ZERO,
    when: [8.86, 9.2, 12.2, 12.45],
  },
];

export function strength(w: Force["when"], t: number): number {
  if (t <= w[0] || t >= w[3]) return 0;
  if (t < w[1]) return (t - w[0]) / (w[1] - w[0]);
  if (t > w[2]) return (w[3] - t) / (w[3] - w[2]);
  return 1;
}

/** Seta de gravura: haste que engrossa até a ponta, com riscos ao longo dela. */
export function arrow(f: Force): { body: string; head: string; grain: string; box: Box } {
  const dx = f.to[0] - f.from[0];
  const dy = f.to[1] - f.from[1];
  const L = Math.hypot(dx, dy);
  const [ux, uy] = [dx / L, dy / L];
  const at = (a: number, b: number) =>
    `${(f.from[0] + ux * a - uy * b).toFixed(2)} ${(f.from[1] + uy * a + ux * b).toFixed(2)}`;
  const n = L - 15;
  return {
    body: `M${at(0, -0.9)}L${at(n + 1, -3)}L${at(n + 1, 3)}L${at(0, 0.9)}Z`,
    head: `M${at(n - 1.5, -7.6)}L${at(L, 0)}L${at(n - 1.5, 7.6)}L${at(n + 1.5, 0)}Z`,
    grain: `M${at(5, -0.5)}L${at(n, -1.4)}M${at(3, 0)}L${at(n, 0)}M${at(9, 0.5)}L${at(n, 1.4)}`,
    box: [
      Math.min(f.from[0], f.to[0]) - 12,
      Math.min(f.from[1], f.to[1]) - 12,
      Math.abs(dx) + 24,
      Math.abs(dy) + 24,
    ],
  };
}
