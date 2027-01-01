import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import { FigureDefs, type Ink } from "@/figures/art/Ink";
import { FigureNodes, boldness } from "@/figures/art/nodes";
import type { FigureState, FigureView } from "@/figures/view";
import { paperStyle } from "../paper";
import { useElementSize } from "../useElementSize";
import type { Player } from "./player";

/** Onde o desenho cabe dentro do palco, px. */
export interface Region {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface CanvasHandle {
  /** volta ao enquadramento */
  fit(): void;
}

interface View {
  /** zoom sobre o enquadramento */
  z: number;
  /** deslocamento, px */
  x: number;
  y: number;
}

const HOME: View = { z: 1, x: 0, y: 0 };
const ZOOM_MAX = 6;
/** o desenho é refeito nítido até este zoom; dali para cima, amplia */
const RASTER_MAX = 3;
const SETTLE_MS = 160;
const INSET = 11;

/**
 * O palco de uma figura: papel, moldura dupla e as folhas do desenho.
 * Pinça dá zoom, um dedo move com zoom, toque duplo enquadra. Durante o
 * gesto só muda o transform do conjunto; ao assentar, o traço é refeito.
 */
export function FigureCanvas({
  view,
  player,
  region,
  state,
  ref,
}: {
  view: FigureView;
  player: Player;
  region: Region;
  state: FigureState;
  ref?: Ref<CanvasHandle>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(box);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [nodes] = useState(() => new FigureNodes());
  const [raster, setRaster] = useState(1);

  const [bx, by, bw, bh] = view.reach;
  const rw = width - region.left - region.right;
  const rh = height - region.top - region.bottom;
  const fit = Math.max(0.05, Math.min(rw / bw, rh / bh));
  // arredonda para não refazer o desenho a cada px de mudança da janela
  const ready = width > 0 && rw > 0 && rh > 0;
  const k = fit * raster;
  const bold = boldness(fit);
  const ink = useMemo<Ink>(() => ({ uid, nodes, k, px: bold / fit, bold }), [uid, nodes, k, fit, bold]);

  const home = {
    x: region.left + (rw - bw * fit) / 2 - bx * fit,
    y: region.top + (rh - bh * fit) / 2 - by * fit,
  };
  const live = useRef({ v: HOME, home, fit, raster, width, height });
  const settle = useRef(0);

  const place = () => {
    const { v, home: h, raster: r } = live.current;
    const el = world.current;
    if (!el) return;
    el.style.transform = `translate(${(h.x * v.z + v.x).toFixed(2)}px,${(h.y * v.z + v.y).toFixed(2)}px) scale(${(v.z / r).toFixed(5)})`;
  };
  const moveTo = (v: View) => {
    const l = live.current;
    const z = Math.min(ZOOM_MAX, Math.max(1, v.z));
    // o desenho nunca some: o meio da tela fica sempre sobre ele
    const min = (size: number) => -(z - 1) * size;
    l.v =
      z <= 1.001
        ? HOME
        : {
            z,
            x: Math.min(0, Math.max(min(l.width), v.x)),
            y: Math.min(0, Math.max(min(l.height), v.y)),
          };
    place();
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(
      () => setRaster(Math.min(RASTER_MAX, Math.max(1, Math.round(live.current.v.z * 2) / 2))),
      SETTLE_MS,
    );
  };
  useEffect(() => () => window.clearTimeout(settle.current), []);
  useImperativeHandle(ref, () => ({ fit: () => moveTo(HOME) }));

  useLayoutEffect(() => {
    const l = live.current;
    Object.assign(l, { home, fit, raster, width, height });
    nodes.setScale(k, fit);
    place();
    if (ready) view.write(nodes, player.t, state);
  });

  useEffect(() => player.onFrame((t) => view.write(nodes, t, state)), [player, view, nodes, state]);

  /* ---------- gestos ---------- */

  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const tap = useRef({ t: 0, x: 0, y: 0, moved: false });
  const at = (e: React.PointerEvent | WheelEvent) => {
    const r = box.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };
  const zoomAt = (p: { x: number; y: number }, z: number, dx = 0, dy = 0) => {
    const { v } = live.current;
    const nz = Math.min(ZOOM_MAX, Math.max(1, z));
    const q = nz / v.z;
    moveTo({ z: nz, x: p.x - (p.x - v.x) * q + dx, y: p.y - (p.y - v.y) * q + dy });
  };

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    box.current?.setPointerCapture(e.pointerId);
    const p = at(e);
    fingers.current.set(e.pointerId, p);
    if (fingers.current.size === 1) tap.current = { ...tap.current, moved: false };
    else tap.current.moved = true;
  };
  const move = (e: React.PointerEvent) => {
    const old = fingers.current.get(e.pointerId);
    if (!old) return;
    const p = at(e);
    const all = fingers.current;
    if (all.size === 1) {
      if (!tap.current.moved && Math.hypot(p.x - old.x, p.y - old.y) < 6) return;
      tap.current.moved = true;
      const { v } = live.current;
      all.set(e.pointerId, p);
      if (v.z > 1) moveTo({ z: v.z, x: v.x + p.x - old.x, y: v.y + p.y - old.y });
      return;
    }
    if (all.size > 2) return;
    const other = [...all].find(([id]) => id !== e.pointerId)?.[1];
    all.set(e.pointerId, p);
    if (!other) return;
    const d0 = Math.hypot(old.x - other.x, old.y - other.y);
    const d1 = Math.hypot(p.x - other.x, p.y - other.y);
    const mid = { x: (old.x + other.x) / 2, y: (old.y + other.y) / 2 };
    zoomAt(mid, (live.current.v.z * d1) / Math.max(8, d0), (p.x - old.x) / 2, (p.y - old.y) / 2);
  };
  const up = (e: React.PointerEvent) => {
    const p = fingers.current.get(e.pointerId);
    fingers.current.delete(e.pointerId);
    if (!p || tap.current.moved || e.type === "pointercancel") return;
    const now = e.timeStamp;
    const double = now - tap.current.t < 320 && Math.hypot(p.x - tap.current.x, p.y - tap.current.y) < 28;
    tap.current = { t: double ? 0 : now, x: p.x, y: p.y, moved: false };
    if (double) moveTo(HOME);
  };

  const wheel = useRef<(e: WheelEvent) => void>(() => {});
  useLayoutEffect(() => {
    wheel.current = (e) => {
      e.preventDefault();
      zoomAt(at(e), live.current.v.z * Math.exp(-e.deltaY * 0.0016));
    };
  });
  useEffect(() => {
    const el = box.current;
    const on = (e: WheelEvent) => wheel.current(e);
    el?.addEventListener("wheel", on, { passive: false });
    return () => el?.removeEventListener("wheel", on);
  }, []);

  const Art = view.Art;
  return (
    <div
      className="figp__stage"
      ref={box}
      style={paperStyle()}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
      aria-label={`${view.figure.title}, desenho em corte`}
    >
      <div className="stage__vignette" aria-hidden="true" />
      <FigureDefs uid={uid} px={bold / fit} fit={1 / fit} />
      <div className="figp__clip" aria-hidden="true">
        <div className="figp__origin">
          <div className="figp__world" ref={world} style={{ "--fk-bold": bold } as React.CSSProperties}>
            {ready && <Art ink={ink} />}
          </div>
        </div>
      </div>
      {width > 0 && (
        <svg className="figp__frame" width={width} height={height} aria-hidden="true">
          <rect
            className="stage__frame stage__frame--outer"
            x={INSET - 3}
            y={INSET - 3}
            width={Math.max(0, width - 2 * INSET + 6)}
            height={Math.max(0, height - 2 * INSET + 6)}
          />
          <rect
            className="stage__frame stage__frame--inner"
            x={INSET}
            y={INSET}
            width={Math.max(0, width - 2 * INSET)}
            height={Math.max(0, height - 2 * INSET)}
          />
        </svg>
      )}
    </div>
  );
}
