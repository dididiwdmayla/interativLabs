import { useEffect, useRef } from "react";
import { useElementSize } from "../useElementSize";
import type { Spread } from "./spread";

/** Controle da vista explodida, no lugar da régua: de montada a toda afastada. */
const PAD = 12;
const TICKS = 20;

export function Spreader({ spread }: { spread: Spread }) {
  const ref = useRef<HTMLDivElement>(null);
  const head = useRef<SVGGElement>(null);
  const run = useRef<SVGLineElement>(null);
  const { width } = useElementSize(ref);
  const span = Math.max(0, width - 2 * PAD);

  useEffect(
    () =>
      spread.onChange((e) => {
        const x = (PAD + e * span).toFixed(2);
        head.current?.setAttribute("transform", `translate(${x} 0)`);
        run.current?.setAttribute("x2", x);
        const v = String(Math.round(e * 100));
        ref.current?.setAttribute("aria-valuenow", v);
        ref.current?.setAttribute("aria-valuetext", `${v}%`);
      }),
    [spread, span],
  );

  const scrub = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (r && span > 0) spread.set((clientX - r.left - PAD) / span);
  };

  let ticks = "";
  for (let i = 0; i <= TICKS; i++)
    ticks += `M${(PAD + (i * span) / TICKS).toFixed(1)} ${i % 5 === 0 ? 20 : 27}V32`;
  return (
    <div
      className="figr figr--spread"
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Afastamento das peças"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={100}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        scrub(e.clientX);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e.clientX)}
      onKeyDown={(e) => {
        const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 0.05 : -0.05;
        if (e.key === "Home") spread.set(0);
        else if (e.key === "End") spread.set(1);
        else if (e.key.startsWith("Arrow")) spread.set(spread.e + step);
        else return;
        e.preventDefault();
      }}
    >
      {width > 0 && (
        <svg width={width} height={44} aria-hidden="true">
          <line className="timeline__base" x1={PAD} x2={width - PAD} y1={32} y2={32} />
          <path className="timeline__tick" d={ticks} />
          <line className="figr__run" ref={run} x1={PAD} x2={PAD} y1={32} y2={32} />
          <g ref={head} className="timeline__head">
            <path d="M0 8V32" />
            <path className="timeline__tip" d="M-5.5 1H5.5L0 8.5Z" />
          </g>
        </svg>
      )}
    </div>
  );
}
