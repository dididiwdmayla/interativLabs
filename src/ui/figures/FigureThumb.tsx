import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FigureDefs, type Ink } from "@/figures/art/Ink";
import { FigureNodes } from "@/figures/art/nodes";
import type { FigureView } from "@/figures/view";
import { useElementSize } from "../useElementSize";

const STILL = { forces: false, explode: 0 };

/** Miniatura: o próprio desenho, na etapa 1, parado. */
export function FigureThumb({ view }: { view: FigureView }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { width } = useElementSize(ref);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [nodes] = useState(() => new FigureNodes());
  const [x, y, w, h] = view.rest;
  const pad = 20;
  const k = Math.max(0.05, (width - 2 * pad) / w);
  const ink = useMemo<Ink>(() => ({ uid, nodes, k, px: 0.8 / k, bold: 0.8 }), [uid, nodes, k]);
  useLayoutEffect(() => {
    nodes.setScale(k, k);
    if (width > 0) view.write(nodes, 0, STILL);
  });
  return (
    <span className="figthumb" ref={ref} style={{ height: h * k + 2 * pad }} aria-hidden="true">
      {width > 0 && (
        <>
          <FigureDefs uid={uid} px={0.8 / k} fit={1 / k} />
          <span
            className="figp__world"
            style={
              {
                transform: `translate(${pad - x * k}px, ${pad - y * k}px)`,
                "--fk-bold": 0.8,
              } as React.CSSProperties
            }
          >
            <view.Art ink={ink} />
          </span>
        </>
      )}
    </span>
  );
}
