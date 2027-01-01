import { boxOf, formLines, pathOf, relief, rifling, turned, type Coil } from "../art/engrave";
import { box, join, revolve, type Profile } from "../ring";
import * as S from "./shapes";

/**
 * Tudo que o desenho precisa em caminhos prontos, calculado uma vez por
 * enquadramento (`px` = u por px de tela).
 */

/** Molas: voltas e fio fixos; só o comprimento muda. */
export const COILS: Record<"recoil" | "pin" | "hammer" | "magazine", Coil> = {
  recoil: { turns: 13, r: 7.2, wire: 2.3 },
  pin: { turns: 9, r: 5.5, wire: 1.3 },
  hammer: { turns: 9, r: 5.2, wire: 1.9 },
  magazine: { turns: 5, r: 26, wire: 2.6 },
};

export function cicloArt(px: number) {
  const bodies = {
    slide: relief(S.slideCut, px, 0.66),
    barrel: relief(S.barrelCut, px, 0.5, 4),
    frame: relief(S.frameCut, px, 0.72, 5),
    extractor: relief(S.extractor, px, 0.5, 2.6),
    ejector: relief(S.ejector, px, 0.5, 2.6),
    hammer: relief(S.hammer, px, 0.8, 6),
    sear: relief(S.sear, px, 0.6, 3.4),
    bar: relief(S.bar, px, 0.5, 2.4),
    trigger: relief(S.trigger, px, 0.75, 5),
    magazine: relief(S.magazineCut, px, 0.45, 0),
    follower: relief(S.follower, px, 0.5, 2.4),
    caseCut: relief(S.caseCut, px, 0.22, 0),
    primer: relief(S.primer, px, 0.3, 0),
    gripFoot: relief(S.gripFoot, px, 0.9, 6),
    panelCut: relief(S.panelCut, px, 0.8, 5),
  };
  const gap = 1.9 * px;
  const pinBody = revolve(S.PIN);
  const rodBody = revolve(S.ROD, S.G.springAxis);
  const strut: Profile = [
    [0, 1.9],
    [58, 1.9],
    [58, 5],
    [61.5, 5],
    [61.5, 1.5],
    [96, 1.5],
  ];
  return {
    px,
    bodies,
    forms: {
      hammer: formLines(S.hammer, 3.4 * px, 1.9 * px, 4),
      trigger: formLines(S.trigger, 3 * px, 1.7 * px, 3),
      bar: formLines(S.bar, 1.9 * px, 1.5 * px, 1),
      gripFoot: formLines(S.gripFoot, 4 * px, 2.6 * px, 2),
    },
    turned: {
      bore: turned(S.BORE, 0, gap, true),
      channel: turned(S.FP_CHANNEL, 0, gap, true),
      pin: turned(S.PIN, 0, 1.2 * px),
      rod: turned(S.ROD, S.G.springAxis, 1.2 * px),
      strut: turned(strut, 0, 1.1 * px),
      caseIn: turned(S.CASE_INSIDE, 0, gap, true),
      bullet: turned(S.BULLET, 0, 1.55 * px),
    },
    shell: pathOf(S.roundShell),
    rifling: rifling(0, 168, 9.1, 150, 3),
    back: {
      slide: pathOf(S.slideBack),
      frame: pathOf(S.frameBack),
      magazine: pathOf(S.magazineBack),
      lug: pathOf(S.lugBack),
    },
    boxes: {
      slide: boxOf(S.slideCut),
      slideBack: boxOf(S.slideBack),
      barrel: boxOf(S.barrelCut),
      frame: boxOf(S.frameBack),
      frameCut: boxOf(S.frameCut),
      extractor: boxOf(S.extractor),
      ejector: boxOf(S.ejector),
      pin: boxOf(pinBody),
      rod: boxOf(rodBody),
      hammer: boxOf(S.hammer, 10),
      sear: boxOf(S.sear),
      bar: boxOf(S.bar),
      trigger: boxOf(S.trigger),
      magazine: boxOf(join(S.magazineCut, S.magazineBack)),
      follower: boxOf(S.follower),
      round: boxOf(S.roundShell, 8),
      case: boxOf(S.caseShell, 8),
      bullet: boxOf(S.bullet),
      gripFoot: boxOf(S.gripFoot),
      gas: boxOf(box(-4, -11, 212, 11)),
    },
  };
}

export type CicloDrawing = ReturnType<typeof cicloArt>;
