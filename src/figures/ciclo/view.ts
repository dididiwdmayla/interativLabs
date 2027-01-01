import type { FigureView } from "../view";
import { CicloArt } from "./CicloArt";
import { EXPLODED } from "./explode";
import { ciclo } from "./figure";
import { OutsideArt } from "./OutsideArt";
import { FRONT, THIN, anchorsAt, spotsAt } from "./spots";
import { BOUNDS, G } from "./shapes";
import { writeCiclo } from "./write";

export const cicloView: FigureView = {
  figure: ciclo,
  rest: BOUNDS,
  // o ferrolho recuado passa do cabo para a direita
  reach: [BOUNDS[0], BOUNDS[1], 330 + G.travel + 4 - BOUNDS[0], BOUNDS[3]],
  exploded: EXPLODED,
  Art: CicloArt,
  Outside: OutsideArt,
  spots: spotsAt,
  anchors: anchorsAt,
  front: FRONT,
  thin: THIN,
  write: writeCiclo,
};
