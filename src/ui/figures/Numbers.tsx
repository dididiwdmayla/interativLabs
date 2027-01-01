import { useEffect, useRef } from "react";
import { numberPath, type PlacedNumber } from "@/figures/numbers";
import type { Vec2 } from "@/geometry/vec";
import type { FigureView } from "@/figures/view";
import type { Player } from "./player";
import type { Spread } from "./spread";

/** O arranjo dos números e a situação para a qual ele foi feito. */
export interface NumberSet {
  list: PlacedNumber[];
  at: Record<string, Vec2>;
}

/**
 * Números de chamada sobre o desenho, em px de tela. Quando a peça apontada
 * sai do lugar, o número dela some; quando ela volta, ele volta.
 */
export function Numbers({
  set,
  view,
  player,
  spread,
  picked,
  width,
  height,
}: {
  set: NumberSet;
  view: FigureView;
  player: Player;
  spread: Spread;
  picked: string | null;
  width: number;
  height: number;
}) {
  const nodes = useRef(new Map<string, SVGGElement>());

  useEffect(() => {
    const check = () => {
      const now = view.anchors(player.t, spread.e);
      for (const [id, el] of nodes.current) {
        const a = now[id];
        const b = set.at[id];
        const still = a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6;
        const v = still ? "1" : "0";
        if (el.style.opacity !== v) el.style.opacity = v;
      }
    };
    const offs = [player.onFrame(check), spread.onChange(check)];
    return () => offs.forEach((off) => off());
  }, [set, view, player, spread]);

  return (
    <svg className="fign" width={width} height={height} aria-hidden="true">
      {set.list.map((c) => {
        const { p, label: q } = c;
        return (
          <g
            key={c.id}
            data-number={c.id}
            className={`fign__call${picked === c.id ? " is-picked" : ""}`}
            ref={(el) => {
              if (el) nodes.current.set(c.id, el);
              else nodes.current.delete(c.id);
            }}
          >
            <path className="fign__halo" d={numberPath(q, p)} />
            <path className="fign__line" d={numberPath(q, p)} />
            <circle className="fign__dot" cx={p[0]} cy={p[1]} r={1.6} />
            <text x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central">
              {c.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
