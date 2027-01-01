import { containsPoint, type PolyWithHoles } from "@/geometry/polygon";
import { distToSegment, type Vec2 } from "@/geometry/vec";

/** O dedo mira numa peça: a da frente que ele toca, ou a fina mais perto. */

const inside = (shapes: readonly PolyWithHoles[], p: Vec2) => shapes.some((s) => containsPoint(s, p));

export function distanceTo(shapes: readonly PolyWithHoles[], p: Vec2): number {
  if (inside(shapes, p)) return 0;
  let d = Infinity;
  for (const s of shapes)
    for (const r of [s.outer, ...s.holes])
      for (let i = 0; i < r.length; i++) d = Math.min(d, distToSegment(p, r[i]!, r[(i + 1) % r.length]!));
  return d;
}

export function pickPart(
  p: Vec2,
  spots: Readonly<Record<string, readonly PolyWithHoles[]>>,
  front: readonly string[],
  thin: Readonly<Record<string, number>>,
  /** u por px de tela */
  px: number,
): string | null {
  const hit = front.find((id) => inside(spots[id] ?? [], p));
  if (hit && thin[hit] !== undefined) return hit;
  // a peça fina ganha até completar 44 px de largura
  let best: string | null = null;
  let near = Infinity;
  for (const id in thin) {
    const reach = Math.max(0, (44 * px - thin[id]!) / 2);
    const d = distanceTo(spots[id] ?? [], p);
    if (d <= reach && d < near) {
      near = d;
      best = id;
    }
  }
  return best ?? hit ?? null;
}
