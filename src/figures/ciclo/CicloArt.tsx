import { memo, useMemo } from "react";
import { assets } from "@/assets/registry";
import { Behind, Coils, Cut, Round, Sheet, Stamp, Whole, type Ink } from "../art/Ink";
import { COILS, cicloArt, type CicloDrawing } from "./art";
import { AXES, EXPLODED } from "./explode";
import { FORCES, arrow } from "./forces";
import { pileRest } from "./solids";
import { CAM_PIN, G, PIN_SPRING } from "./shapes";
import "./ciclo.css";

/**
 * O corte da pistola genérica, do fundo para a frente. Cada folha é um corpo
 * do roteiro (rig.ts); quem move é o write.ts.
 */

const f = (n: number) => (Math.round(n * 100) / 100).toString();

/** A carga: pontilhado de brasa em fileiras desencontradas, como na cápsula do app. */
function Charge({ dot }: { dot: number }) {
  const rows = [-6.4, -3.9, -1.3, 1.3, 3.9, 6.4];
  return (
    <g className="ciclo-charge" style={{ strokeWidth: dot, strokeDasharray: `0 ${f(dot * 1.75)}` }}>
      {rows.map((y, i) => (
        <path key={y} d={`M${f(-25.4 + (i % 2) * dot * 0.9)} ${y}H-9`} />
      ))}
    </g>
  );
}

function CaseBack({ ink, a }: { ink: Ink; a: CicloDrawing }) {
  return <Round ink={ink} t={a.turned.caseIn} hollow />;
}

function CaseFront({ ink, a }: { ink: Ink; a: CicloDrawing }) {
  const r = a.bodies.caseCut;
  return (
    <g className="ciclo-brass">
      <path className="fk-face" d={r.d} />
      <path className="fk-fill" d={r.d} fill={`url(#${ink.uid}brass)`} />
      <path className="fk-light" d={r.light} />
      <path className="fk-outline" d={r.d} />
      <path className="ciclo-primer" d={a.bodies.primer.d} />
      <path className="ciclo-primer-light" d="M-3.5 -2.9H-0.2V-1.1H-3.5Z" />
      <path className="ciclo-flash" d="M-7.6 0H-4.4" />
    </g>
  );
}

/** Cápsula inteira (na pilha e a caminho da câmara): estojo em corte, carga, espoleta e bala. */
function WholeRound({ ink, a, lit }: { ink: Ink; a: CicloDrawing; lit?: string }) {
  const s = f(2.4 * ink.px);
  return (
    <>
      <g ref={lit ? ink.nodes.ref(lit) : undefined}>
        <path className="fk-shadow" d={a.turned.bullet.d} transform={`translate(${s} ${s})`} />
        <path className="fk-shadow" d={a.bodies.caseCut.d} transform={`translate(${s} ${s})`} />
      </g>
      <CaseBack ink={ink} a={a} />
      <Charge dot={1.5} />
      <Round ink={ink} t={a.turned.bullet} />
      <CaseFront ink={ink} a={a} />
      <path className="fk-pick" data-pick="round" d={a.shell} />
    </>
  );
}

function Pile({ ink, a, id, from }: { ink: Ink; a: CicloDrawing; id: string; from: number }) {
  const [x, y, w, h] = a.boxes.round;
  const last = pileRest(3);
  const first = pileRest(from);
  return (
    <Sheet
      ink={ink}
      id={id}
      box={[first.x + x - 6, first.y + y, last.x - first.x + w + 12, last.y - first.y + h + 26]}
    >
      {[0, 1, 2, 3].slice(from).map((i) => {
        const p = pileRest(i);
        return (
          <g key={i} transform={`translate(${f(p.x)} ${f(p.y)}) rotate(${p.r})`}>
            <WholeRound ink={ink} a={a} />
          </g>
        );
      })}
      <Cut ink={ink} r={a.bodies.follower} hatch="aluminum" drop={2} />
    </Sheet>
  );
}

function PivotHead({ at, d }: { at: readonly [number, number]; d: number }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <circle className="ciclo-seat" r={d * 0.58} />
      <Stamp a={assets["hw-pin"]} w={d} />
    </g>
  );
}

export const CicloArt = memo(function CicloArt({ ink }: { ink: Ink }) {
  const a = useMemo(() => cicloArt(ink.px), [ink.px]);
  const { bodies: b, boxes, turned } = a;
  const seatAngle = (Math.atan2(G.seat[1] - G.strut[1], G.seat[0] - G.strut[0]) * 180) / Math.PI;
  return (
    <>
      <Sheet ink={ink} id="axes" box={EXPLODED}>
        {AXES.map(([p, q], i) => (
          <path key={i} className="ciclo-axis" d={`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`} />
        ))}
      </Sheet>
      <Sheet ink={ink} id="slideBack" box={boxes.slideBack}>
        <Behind ink={ink} d={a.back.slide} />
        <Round ink={ink} t={turned.channel} hollow />
      </Sheet>
      <Sheet ink={ink} id="frameBack" box={boxes.frame}>
        <path
          className="fk-shadow"
          d={a.back.frame}
          transform={`translate(${f(4 * ink.px)} ${f(4 * ink.px)})`}
        />
        <Behind ink={ink} d={a.back.frame} />
      </Sheet>
      <Sheet ink={ink} id="magazineBack" box={boxes.magazine}>
        <Behind ink={ink} d={a.back.magazine} tone="deep" />
      </Sheet>
      <Sheet ink={ink} id="magazineSpring" box={[262, 100, 70, 110]}>
        <g ref={ink.nodes.ref("magazineSpringAt")}>
          <Coils ink={ink} id="coil-magazine" wire={COILS.magazine.wire} part="both" />
        </g>
      </Sheet>
      <Pile ink={ink} a={a} id="pile" from={1} />
      <Pile ink={ink} a={a} id="pileFresh" from={0} />
      <Sheet ink={ink} id="magazine" box={boxes.magazine}>
        <Cut ink={ink} r={b.magazine} hatch="aluminum" drop={2.2} pick="magazine" />
      </Sheet>
      <Sheet ink={ink} id="ejector" box={boxes.ejector}>
        <Cut ink={ink} r={b.ejector} hatch="steel-45" drop={3} pick="ejector" />
      </Sheet>
      <Sheet ink={ink} id="hammerSpring" box={[316, 36, 46, 138]}>
        <g ref={ink.nodes.ref("strutAt")}>
          <Round ink={ink} t={turned.strut} />
        </g>
        <g transform={`translate(${G.seat[0]} ${G.seat[1]}) rotate(${f(seatAngle + 180)})`}>
          <Coils ink={ink} id="coil-hammer" wire={COILS.hammer.wire} part="both" />
        </g>
      </Sheet>
      <Sheet ink={ink} id="barrelBack" box={boxes.barrel} pivot={G.muzzle}>
        <path className="fk-behind fk-behind--deep" d={a.back.lug} />
        <Round ink={ink} t={turned.bore} hollow>
          <path className="ciclo-rifling" d={a.rifling} />
        </Round>
      </Sheet>
      <Sheet ink={ink} id="camPin" box={[CAM_PIN[0] - 8, CAM_PIN[1] - 8, 16, 16]}>
        <PivotHead at={CAM_PIN} d={8} />
      </Sheet>
      <Sheet ink={ink} id="round" box={boxes.round}>
        <WholeRound ink={ink} a={a} lit="roundLit" />
      </Sheet>
      <Sheet ink={ink} id="caseBack" box={boxes.case}>
        <g ref={ink.nodes.ref("caseLit")}>
          <path
            className="fk-shadow"
            d={b.caseCut.d}
            transform={`translate(${f(2.4 * ink.px)} ${f(2.4 * ink.px)})`}
          />
        </g>
        <CaseBack ink={ink} a={a} />
        <g ref={ink.nodes.ref("charge")}>
          <Charge dot={1.5} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="gas" box={boxes.gas} pivot={G.muzzle}>
        <defs>
          <radialGradient id={`${ink.uid}flash`}>
            <stop offset="0" className="ciclo-flare" />
            <stop offset="0.35" className="ciclo-flare ciclo-flare--mid" />
            <stop offset="1" className="ciclo-flare ciclo-flare--out" />
          </radialGradient>
          <clipPath id={`${ink.uid}borec`}>
            <path d="M-4 -8.7H202.4V8.7H-4Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${ink.uid}borec)`}>
          <g ref={ink.nodes.ref("gasBand")}>
            {[1, 2, 3].map((n) => (
              <rect
                key={n}
                ref={ink.nodes.ref(`gas${n}`)}
                className="ciclo-gas"
                x="0"
                y="-9"
                width="230"
                height="18"
                fill={`url(#${ink.uid}gas${n})`}
              />
            ))}
          </g>
        </g>
      </Sheet>
      <Sheet ink={ink} id="bullet" box={boxes.bullet}>
        <Round ink={ink} t={turned.bullet} pick="round" />
      </Sheet>
      <Sheet ink={ink} id="case" box={boxes.case}>
        <CaseFront ink={ink} a={a} />
        <path ref={ink.nodes.ref("dent")} className="ciclo-dent" d="M0.3 -1.6Q-3 0 0.3 1.6" />
        <path className="fk-pick" data-pick="round" d={b.caseCut.d} />
      </Sheet>
      <Sheet ink={ink} id="barrel" box={boxes.barrel} pivot={G.muzzle}>
        <Cut ink={ink} r={b.barrel} hatch="steel-135" pick="barrel" />
      </Sheet>
      <Sheet ink={ink} id="springBack" box={[6, G.springAxis - 14, 140, 28]}>
        <g ref={ink.nodes.ref("recoilAtBack")}>
          <Coils ink={ink} id="coil-recoil-back" wire={COILS.recoil.wire} part="back" />
        </g>
      </Sheet>
      <Sheet ink={ink} id="rod" box={boxes.rod}>
        <Round ink={ink} t={turned.rod} pick="rod" />
      </Sheet>
      <Sheet ink={ink} id="spring" box={[6, G.springAxis - 14, 140, 28]}>
        <g ref={ink.nodes.ref("recoilAt")} data-pick="spring">
          <Coils ink={ink} id="coil-recoil" wire={COILS.recoil.wire} part="front" />
        </g>
      </Sheet>
      <Sheet ink={ink} id="pin" box={boxes.pin}>
        <Round ink={ink} t={turned.pin} pick="pin" />
      </Sheet>
      <Sheet ink={ink} id="pinSpring" box={[PIN_SPRING.front - 4, -10, 58, 20]}>
        <g transform={`translate(${PIN_SPRING.front} 0)`}>
          <Coils ink={ink} id="coil-pin" wire={COILS.pin.wire} part="front" />
        </g>
      </Sheet>
      <Sheet ink={ink} id="extractor" box={boxes.extractor} pivot={G.extractor}>
        <Cut ink={ink} r={b.extractor} hatch="steel-45" drop={1.6} pick="extractor" />
      </Sheet>
      <Sheet ink={ink} id="slide" box={boxes.slide}>
        <Cut ink={ink} r={b.slide} hatch="steel-45" wear pick="slide" />
        <path
          className="ciclo-serration ciclo-serration--dark"
          d={SERRATION}
          transform="translate(0.9 0.5)"
        />
        <path className="ciclo-serration" d={SERRATION} />
      </Sheet>
      <Sheet ink={ink} id="frame" box={boxes.frameCut}>
        <Cut ink={ink} r={b.frame} hatch="polymer" wear pick="frame" />
      </Sheet>
      <Sheet ink={ink} id="hammer" box={boxes.hammer} pivot={G.hammer}>
        <Whole ink={ink} r={b.hammer} forms={a.forms.hammer} lit="hammerLit" pick="hammer" />
      </Sheet>
      <Sheet ink={ink} id="sear" box={boxes.sear} pivot={G.sear}>
        <Cut ink={ink} r={b.sear} hatch="steel-135" drop={3.6} pick="sear" />
      </Sheet>
      <Sheet ink={ink} id="trigger" box={boxes.trigger} pivot={G.trigger}>
        <Whole ink={ink} r={b.trigger} forms={a.forms.trigger} drop={4} pick="trigger" />
        <path className="ciclo-serration" d={TRIGGER_LINES} />
      </Sheet>
      <Sheet ink={ink} id="bar" box={boxes.bar} pivot={G.link}>
        <Whole ink={ink} r={b.bar} forms={a.forms.bar} drop={4} pick="bar" />
      </Sheet>
      <Sheet ink={ink} id="heads" box={[168, 30, 186, 70]}>
        <g transform="translate(299.6 43)">
          <circle className="ciclo-seat" r="3.4" />
          <Stamp a={assets["hw-screw-slot"]} w={6} />
        </g>
        <PivotHead at={G.hammer} d={11} />
        <PivotHead at={G.sear} d={7} />
        <PivotHead at={G.trigger} d={7.4} />
      </Sheet>
      <Sheet ink={ink} id="gripFoot" box={boxes.gripFoot}>
        <g className="ciclo-foot">
          <Whole ink={ink} r={b.gripFoot} forms={a.forms.gripFoot} drop={0} />
          <Whole ink={ink} r={b.panelCut} forms={[]} drop={1.6} />
          <path className="fk-fill ciclo-knurl" d={b.panelCut.inner} fill={`url(#${ink.uid}knurl)`} />
        </g>
        <g transform="translate(331 181)">
          <circle className="ciclo-seat" r="5.6" />
          <Stamp a={assets["hw-screw-slot"]} w={10.4} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="flash" box={[150, -34, 78, 68]} pivot={[190, 0]}>
        <circle cx="190" cy="0" r="32" fill={`url(#${ink.uid}flash)`} />
      </Sheet>
      <Sheet ink={ink} id="spark" box={[190, -24, 40, 48]} pivot={[210, 0]}>
        <g transform="translate(209 0)">
          <Stamp a={assets["fx-spark-2"]} w={30} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="exhaust" box={[-120, -50, 124, 100]} pivot={[-4, 0]}>
        <g transform="translate(-6 0) scale(-1 1)">
          <Stamp a={assets["fx-exhaust"]} w={104} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="smoke-muzzle" box={[-36, -84, 64, 88]} pivot={[-4, 0]}>
        <g transform="translate(-4 2)">
          <Stamp a={assets["fx-smoke-medium"]} w={48} />
        </g>
      </Sheet>
      <Sheet ink={ink} id="smoke-port" box={[146, -106, 68, 90]} pivot={[180, -20]}>
        <g transform="translate(180 -18)">
          <Stamp a={assets["fx-smoke-large"]} w={50} />
        </g>
      </Sheet>
      {FORCES.map((q) => {
        const w = arrow(q);
        return (
          <Sheet key={q.id} ink={ink} id={`force-${q.id}`} box={w.box} pivot={q.pivot}>
            <path className="ciclo-force-halo" d={w.body + w.head} />
            <path className="ciclo-force" d={w.body} />
            <path className="ciclo-force-grain" d={w.grain} />
            <path className="ciclo-force ciclo-force--head" d={w.head} />
          </Sheet>
        );
      })}
    </>
  );
});

/** Serrilhado de mão atrás do ferrolho: riscos inclinados, na faixa maciça de cima. */
const SERRATION = Array.from(
  { length: 9 },
  (_, i) => `M${f(287 + i * 4.4)} -29.4L${f(283.4 + i * 4.4)} -18.6`,
).join("");
/** Estrias da frente do gatilho. */
const TRIGGER_LINES = Array.from({ length: 7 }, (_, i) => {
  const y = G.trigger[1] + 13 + i * 3.7;
  return `M${f(G.trigger[0] - 7.6 - Math.max(0, i - 3) * 0.7)} ${f(y)}h3.4`;
}).join("");
