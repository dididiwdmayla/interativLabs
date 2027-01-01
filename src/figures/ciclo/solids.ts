import type { PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import { revolve } from "../ring";
import { PIVOT, apply, type CicloPose, type Pose } from "./rig";
import * as S from "./shapes";

/** As peças como sólidos na pose de um instante: para testar encosto e para o dedo escolher. */

export const place = (s: readonly PolyWithHoles[], p: Pose, c: Vec2 = [0, 0]): PolyWithHoles[] =>
  s.map((q) => ({
    outer: q.outer.map((v) => apply(p, c, v)),
    holes: q.holes.map((h) => h.map((v) => apply(p, c, v))),
  }));

const pinBody = revolve(S.PIN);
const rodBody = revolve(S.ROD, S.G.springAxis);

export type SolidId =
  | "frame"
  | "slide"
  | "barrel"
  | "rod"
  | "extractor"
  | "ejector"
  | "pin"
  | "hammer"
  | "sear"
  | "bar"
  | "trigger"
  | "magazine"
  | "follower"
  | "case"
  | "bullet"
  | "round"
  | "pile1"
  | "pile2"
  | "pile3";

/** Posição de repouso da cápsula i da pilha (0 = a de cima). */
export const pileRest = (i: number): Pose => ({
  x: S.G.pile[0] + i * S.G.pitch * S.G.lean,
  y: S.G.pile[1] + i * S.G.pitch,
  r: S.G.roundTilt,
});

export function solidsAt(p: CicloPose): Record<SolidId, PolyWithHoles[]> {
  const b = p.body;
  const pile = (i: number) => {
    const r = pileRest(i);
    return place(S.roundShell, { x: r.x + b.pile.x, y: r.y + b.pile.y, r: r.r });
  };
  return {
    frame: S.frameCut,
    slide: place(S.slideCut, b.slide),
    barrel: place(S.barrelCut, b.barrel, PIVOT.barrel),
    rod: rodBody,
    extractor: place(S.extractor, b.extractor, PIVOT.extractor),
    ejector: S.ejector,
    pin: place(pinBody, b.pin),
    hammer: place(S.hammer, b.hammer, PIVOT.hammer),
    sear: place(S.sear, b.sear, PIVOT.sear),
    bar: place(S.bar, b.bar, PIVOT.bar),
    trigger: place(S.trigger, b.trigger, PIVOT.trigger),
    magazine: S.magazineCut,
    follower: place(S.follower, b.pile),
    case: place(S.caseCut, b.case),
    bullet: place(S.bullet, b.bullet),
    round: place(S.roundShell, b.round),
    pile1: pile(1),
    pile2: pile(2),
    pile3: pile(3),
  };
}
