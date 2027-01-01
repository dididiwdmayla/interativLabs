import type { PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import { sample } from "../timeline";
import { box } from "../ring";
import { offsetOf, shifted, type GroupId } from "./explode";
import { ciclo } from "./figure";
import { PIVOT, apply, pose, type CicloPose } from "./rig";
import { place, pileRest, solidsAt } from "./solids";
import * as S from "./shapes";

/** Onde está cada peça num instante: para o dedo escolher e para as chamadas. */

const springBox = (p: CicloPose) =>
  box(
    S.G.springFront + p.body.slide.x,
    S.G.springAxis - 8.4,
    S.G.springFront + p.body.slide.x + p.springs.recoil,
    S.G.springAxis + 8.4,
    0,
  );
const strutBox = (p: CicloPose): PolyWithHoles[] => {
  const [x, y] = p.strut;
  const r = (Math.atan2(S.G.seat[1] - y, S.G.seat[0] - x) * 180) / Math.PI;
  const L = Math.hypot(S.G.seat[1] - y, S.G.seat[0] - x);
  return place(box(0, -6.4, L, 6.4, 0), { x, y, r });
};

/** Silhueta de cada peça da tabela no instante t, com o controle da explodida em e. */
export function spotsAt(t: number, e: number): Record<string, PolyWithHoles[]> {
  const v = sample(ciclo, t);
  const p = pose(v);
  const s = solidsAt(p);
  const at = (id: GroupId, shapes: PolyWithHoles[]) => shifted(shapes, offsetOf(id, e));
  const bore = place(box(-4, -11, 209, 11, 0), p.body.barrel, PIVOT.barrel);
  const pile = [1, 2, 3].flatMap((i) => s[`pile${i}` as "pile1"]);
  const top =
    v.feed > 0
      ? s.round
      : place(S.roundShell, { ...pileRest(0), y: pileRest(0).y + p.body.round.y - S.G.pile[1] });
  const chambered = t < 9.3 ? [...place(S.caseShell, p.body.case), ...(v.bullet < 300 ? s.bullet : [])] : [];
  return {
    frame: [...S.frameBack],
    slide: at("slide", [...s.slide, ...place(S.slideBack, p.body.slide)]),
    barrel: at("barrel", [...s.barrel, ...bore]),
    spring: at("spring", springBox(p)),
    rod: at("rod", s.rod),
    extractor: at("extractor", s.extractor),
    ejector: at("ejector", s.ejector),
    pin: at("pin", s.pin),
    hammer: at("hammer", [...s.hammer, ...strutBox(p)]),
    sear: at("sear", s.sear),
    bar: at("bar", s.bar),
    trigger: at("trigger", s.trigger),
    magazine: at("magazine", [...s.magazine, ...S.magazineBack, ...s.follower]),
    round: [...at("round", chambered), ...shifted([...top, ...pile], offsetOf("magazine", e))],
  };
}

/** Quem está na frente responde primeiro. */
export const FRONT: readonly string[] = [
  "bar",
  "trigger",
  "sear",
  "hammer",
  "extractor",
  "pin",
  "spring",
  "rod",
  "ejector",
  "round",
  "barrel",
  "slide",
  "magazine",
  "frame",
];

/** Peças finas e a grossura de cada uma, u: a área de toque cresce até 44 px. */
export const THIN: Readonly<Record<string, number>> = {
  bar: 8,
  trigger: 12,
  sear: 10,
  extractor: 8,
  ejector: 7,
  pin: 7,
  spring: 16,
  rod: 6,
  round: 20,
  hammer: 34,
};

/** Onde a linha de chamada encosta, na pose da etapa 1. */
const ANCHOR: Record<
  string,
  readonly [Vec2, (p: CicloPose) => readonly [Parameters<typeof apply>[0], Vec2]]
> = {
  frame: [[234, 165], () => [{ x: 0, y: 0, r: 0 }, [0, 0]]],
  slide: [[272, -28], (p) => [p.body.slide, [0, 0]]],
  barrel: [[178, -21], (p) => [p.body.barrel, PIVOT.barrel]],
  spring: [[46, 40], (p) => [{ x: p.body.slide.x * 0.6, y: 0, r: 0 }, [0, 0]]],
  rod: [[7, 34], () => [{ x: 0, y: 0, r: 0 }, [0, 0]]],
  extractor: [[236, -15.5], (p) => [p.body.extractor, PIVOT.extractor]],
  ejector: [[299, 32], () => [{ x: 0, y: 0, r: 0 }, [0, 0]]],
  pin: [[331, 0], (p) => [p.body.pin, [0, 0]]],
  hammer: [[345, -8], (p) => [p.body.hammer, PIVOT.hammer]],
  sear: [[325, 56], (p) => [p.body.sear, PIVOT.sear]],
  bar: [[214, 66.5], (p) => [p.body.bar, PIVOT.bar]],
  trigger: [[172, 108], (p) => [p.body.trigger, PIVOT.trigger]],
  magazine: [[283, 205], () => [{ x: 0, y: 0, r: 0 }, [0, 0]]],
  round: [[158, -3], (p) => [{ ...p.body.bullet, x: p.body.bullet.x - S.G.breech }, [0, 0]]],
};

/** Na explodida há peças atrás do ferrolho: a linha dele sai pela frente. */
const APART: Record<string, Vec2> = { slide: [6, -24] };

export function anchorsAt(t: number, e: number): Record<string, Vec2> {
  const p = pose(sample(ciclo, t));
  const out: Record<string, Vec2> = {};
  for (const id in ANCHOR) {
    const [q, on] = ANCHOR[id]!;
    const [at, c] = on(p);
    const a = apply(at, c, (e > 0.5 && APART[id]) || q);
    const o = offsetOf(id as GroupId, e);
    out[id] = [a[0] + o[0], a[1] + o[1]];
  }
  return out;
}
