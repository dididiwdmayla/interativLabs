import { useEffect, useId, useMemo, useRef } from "react";
import { valueAt } from "@/figures/timeline";
import type { Figure, FigureCurve } from "@/figures/types";
import { Icon } from "../icons";
import { useElementSize } from "../useElementSize";
import type { Player } from "./player";

/**
 * As curvas da figura, sem eixo numerado: mostram a forma e a hora, não uma
 * medida. O cursor de ouro anda com a régua; arrastar na curva arrasta a régua.
 */
const POINTS = 360;

export function Curves({
  figure,
  player,
  open,
  onToggle,
}: {
  figure: Figure;
  player: Player;
  open: boolean;
  onToggle: () => void;
}) {
  const uid = useId();
  return (
    <section className="figc" data-open={open} aria-label="Curvas">
      <button type="button" className="figc__toggle" aria-expanded={open} onClick={onToggle}>
        Curvas
        <span className="figc__chevron">
          <Icon name="chevron" uid={uid} size={18} />
        </span>
      </button>
      {open && (
        <div className="figc__list">
          {figure.curves.map((c) => (
            <Curve key={c.id} figure={figure} curve={c} player={player} />
          ))}
        </div>
      )}
    </section>
  );
}

function Curve({ figure, curve, player }: { figure: Figure; curve: FigureCurve; player: Player }) {
  const ref = useRef<HTMLDivElement>(null);
  const cursor = useRef<SVGGElement>(null);
  const { width: w, height: h } = useElementSize(ref);
  const top = 7;
  const bottom = h - 4;
  const track = figure.tracks[curve.track];
  const y = (v: number) => bottom - v * (bottom - top);
  const d = useMemo(() => {
    if (!track || w <= 0) return "";
    let out = "";
    for (let i = 0; i <= POINTS; i++) {
      const v = valueAt(track, (i / POINTS) * figure.duration);
      out += `${i ? "L" : "M"}${((i / POINTS) * w).toFixed(1)} ${(bottom - v * (bottom - top)).toFixed(1)}`;
    }
    return out;
  }, [track, w, bottom, figure.duration]);

  useEffect(() => {
    if (!track) return;
    return player.onFrame((t) => {
      const el = cursor.current;
      if (!el) return;
      el.setAttribute("transform", `translate(${((t / figure.duration) * w).toFixed(2)} 0)`);
      const v = valueAt(track, t);
      el.lastElementChild?.setAttribute(
        "transform",
        `translate(0 ${(bottom - v * (bottom - top)).toFixed(2)})`,
      );
    });
  }, [player, track, figure.duration, w, bottom]);

  const scrub = (x: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (r && r.width > 0) player.seek(((x - r.left) / r.width) * figure.duration);
  };
  const mark = curve.mark;
  const mx = mark ? (mark.t / figure.duration) * w : 0;
  const my = mark && track ? y(valueAt(track, mark.t)) : 0;
  return (
    <figure className={`figc__curve figc__curve--${curve.tone}`}>
      <figcaption>{curve.label}</figcaption>
      <div
        className="figc__plot"
        ref={ref}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          player.pause();
          scrub(e.clientX);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e.clientX)}
      >
        {w > 0 && (
          <svg width={w} height={h} role="img" aria-label={`Curva: ${curve.label}`}>
            <path className="figc__base" d={`M0 ${bottom + 0.5}H${w}`} />
            {mark && (
              <g className="figc__mark">
                <path d={`M${mx.toFixed(1)} ${(my - 3).toFixed(1)}V${top - 1}`} />
                <text x={mx - 4} y={top + 7} textAnchor="end">
                  {mark.label}
                </text>
              </g>
            )}
            <path className="figc__line" d={d} />
            <g ref={cursor} className="figc__cursor">
              <path d={`M0 0V${h}`} />
              <circle r="3" />
            </g>
          </svg>
        )}
      </div>
    </figure>
  );
}
