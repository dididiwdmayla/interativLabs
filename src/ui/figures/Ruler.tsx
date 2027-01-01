import { useEffect, useRef } from "react";
import { stageAt } from "@/figures/timeline";
import type { Figure } from "@/figures/types";
import { useElementSize } from "../useElementSize";
import type { Player } from "./player";

/**
 * A régua da figura: o ciclo inteiro, com um tique longo numerado em cada
 * etapa. Arrastar anda no tempo nos dois sentidos; a cabeça acompanha o dedo
 * no mesmo quadro.
 */
const PAD = 12;
const MINOR = 0.25;

export function Ruler({ figure, player }: { figure: Figure; player: Player }) {
  const ref = useRef<HTMLDivElement>(null);
  const head = useRef<SVGGElement>(null);
  const run = useRef<SVGLineElement>(null);
  const { width } = useElementSize(ref);
  const k = Math.max(0, width - 2 * PAD) / figure.duration;

  useEffect(
    () =>
      player.onFrame((t) => {
        const x = (PAD + t * k).toFixed(2);
        head.current?.setAttribute("transform", `translate(${x} 0)`);
        run.current?.setAttribute("x2", x);
        const el = ref.current;
        if (!el) return;
        const i = stageAt(figure, t);
        const text = `Etapa ${i + 1} de ${figure.stages.length}: ${figure.stages[i]?.title ?? ""}`;
        if (el.getAttribute("aria-valuetext") !== text) el.setAttribute("aria-valuetext", text);
        el.setAttribute("aria-valuenow", String(Math.round((t / figure.duration) * 100)));
      }),
    [player, figure, k],
  );

  const scrub = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (r && k > 0) player.seek((clientX - r.left - PAD) / k);
  };

  let minor = "";
  if (k * MINOR >= 5)
    for (let i = 0; i <= figure.duration / MINOR; i++) minor += `M${(PAD + i * MINOR * k).toFixed(1)} 27V32`;
  return (
    <div
      className="figr"
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Régua do ciclo"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        player.pause();
        scrub(e.clientX);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e.clientX)}
    >
      {width > 0 && (
        <svg width={width} height={44} aria-hidden="true">
          <line className="timeline__base" x1={PAD} x2={width - PAD} y1={32} y2={32} />
          <path className="timeline__tick" d={minor} />
          {figure.stages.map((s, i) => (
            <g key={s.title} transform={`translate(${(PAD + s.start * k).toFixed(1)} 0)`}>
              <path className="timeline__tick timeline__tick--long" d="M0 16V32" />
              <text className="figr__n" x={0} y={42} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          ))}
          <path className="timeline__tick timeline__tick--long" d={`M${width - PAD} 16V32`} />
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
