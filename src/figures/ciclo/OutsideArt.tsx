import { memo, useMemo } from "react";
import { assets } from "@/assets/registry";
import { boxOf, formLines, pathOf, relief, turned } from "../art/engrave";
import { Round, Sheet, Stamp, Whole, type Ink } from "../art/Ink";
import * as S from "./shapes";

/**
 * A pistola por fora: as mesmas silhuetas, inteiras. Fica por cima do corte,
 * que continua rodando por baixo e aparece só pela janela de ejeção.
 */

const f = (n: number) => (Math.round(n * 100) / 100).toString();

/** linhas ao longo do ferrolho, apertando perto das quinas */
const SHADE = [-31.2, -30, -28.4, -26.2, 8, 11.5, 14.4, 16.8, 18.7, 20.2, 21.4, 22.4]
  .map((y) => `M4 ${y}H327`)
  .join("");
const GROOVES = Array.from({ length: 11 }, (_, i) => `M${f(285 + i * 4)} -25V16`).join("");

function outsideArt(px: number) {
  const tube = turned(S.TUBE, 0, 1.6 * px);
  return {
    slide: relief(S.slideOut, px, 1, 7),
    hood: relief(S.hoodOut, px, 0.7, 4),
    frame: relief(S.frameOut, px, 1, 8),
    panel: relief(S.panelOut, px, 1, 6),
    floor: relief(S.magazineFloor, px, 0.7, 3),
    frameForms: formLines(S.frameOut, 4 * px, 2.6 * px, 3),
    tube,
    case: turned(S.CASE, 0, 1.5 * px),
    bullet: turned(S.BULLET, 0, 1.55 * px),
    clip: pathOf(S.slideOut),
    boxes: {
      slide: boxOf(S.slideOut),
      barrel: boxOf(S.barrelOut),
      frame: boxOf(S.frameOut),
      floor: boxOf(S.magazineFloor),
      round: boxOf(S.roundShell, 8),
    },
  };
}

function Head({
  at,
  w,
  a = "hw-pin",
}: {
  at: readonly [number, number];
  w: number;
  a?: "hw-pin" | "hw-screw-slot";
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <circle className="ciclo-seat" r={w * 0.57} />
      <Stamp a={assets[a]} w={w} />
    </g>
  );
}

export const OutsideArt = memo(function OutsideArt({ ink }: { ink: Ink }) {
  const a = useMemo(() => outsideArt(ink.px), [ink.px]);
  return (
    <>
      <Sheet ink={ink} id="caseOut" box={a.boxes.round}>
        <g className="ciclo-brass">
          <Round ink={ink} t={a.case} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="roundOut" box={a.boxes.round}>
        <Round ink={ink} t={a.bullet} />
        <g className="ciclo-brass">
          <Round ink={ink} t={a.case} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="barrelOut" box={a.boxes.barrel} pivot={S.G.muzzle}>
        <Round ink={ink} t={a.tube} />
        <Whole ink={ink} r={a.hood} forms={[]} drop={0} />
      </Sheet>
      <Sheet ink={ink} id="floorOut" box={a.boxes.floor}>
        <Whole ink={ink} r={a.floor} forms={[]} />
      </Sheet>
      <Sheet ink={ink} id="slideOut" box={a.boxes.slide}>
        <defs>
          <clipPath id={`${ink.uid}slideclip`}>
            <path d={a.clip} clipRule="evenodd" />
          </clipPath>
        </defs>
        <Whole ink={ink} r={a.slide} forms={[]} drop={5} />
        <g clipPath={`url(#${ink.uid}slideclip)`}>
          <path className="ciclo-shade" d={SHADE} />
          <path className="ciclo-facet" d="M5 -23.4H327" />
        </g>
        <path className="ciclo-slot" d="M216 -14.5H256V-8.5H216Z" />
        <path className="ciclo-serration ciclo-serration--dark" d={GROOVES} transform="translate(1.1 0)" />
        <path className="ciclo-serration" d={GROOVES} />
      </Sheet>
      <Sheet ink={ink} id="frameOut" box={a.boxes.frame}>
        <g className="ciclo-polymer">
          <Whole ink={ink} r={a.frame} forms={a.frameForms} drop={5} />
        </g>
        <g className="ciclo-foot">
          <Whole ink={ink} r={a.panel} forms={[]} drop={2.4} />
          <path
            className="fk-fill ciclo-knurl ciclo-knurl--out"
            d={a.panel.inner}
            fill={`url(#${ink.uid}knurl)`}
          />
        </g>
        <Head at={[259, 122]} w={10.4} a="hw-screw-slot" />
        <Head at={[331, 181]} w={10.4} a="hw-screw-slot" />
        <Head at={S.CAM_PIN} w={8} />
        <Head at={S.G.trigger} w={7} />
        <Head at={S.G.hammer} w={9} />
      </Sheet>
    </>
  );
});
