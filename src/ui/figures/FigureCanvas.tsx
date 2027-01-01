import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FigureDefs, type Ink } from "@/figures/art/Ink";
import { FigureNodes, boldness } from "@/figures/art/nodes";
import { layoutNumbers } from "@/figures/numbers";
import { pickPart } from "@/figures/pick";
import type { FigureView } from "@/figures/view";
import type { Vec2 } from "@/geometry/vec";
import { paperStyle } from "../paper";
import { useElementSize } from "../useElementSize";
import { Numbers, type NumberSet } from "./Numbers";
import type { Player } from "./player";
import type { Spread } from "./spread";

/** Corte · Por fora · Explodida */
export type Look = "cut" | "out" | "apart";

/** Onde o desenho cabe dentro do palco, px. */
export interface Region {
  left: number;
  top: number;
  right: number;
  bottom: number;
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
/** o que a tela já ocupa: os números não entram aí */
const BUSY = ".figp__top, .figp__text, .figp__controls, .figc, .figp__looks";

/**
 * O palco de uma figura: papel, moldura dupla e as folhas do desenho.
 * Pinça dá zoom, um dedo move com zoom, toque duplo enquadra. Durante o
 * gesto só muda o transform do conjunto; ao assentar, o traço é refeito.
 */
export function FigureCanvas({
  view,
  player,
  spread,
  region,
  look,
  forces,
  numbers,
  picked,
  onPick,
  reduced,
}: {
  view: FigureView;
  player: Player;
  region: Region;
  spread: Spread;
  look: Look;
  forces: boolean;
  numbers: boolean;
  picked: string | null;
  onPick: (id: string | null) => void;
  reduced: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(box);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [nodes] = useState(() => new FigureNodes());
  const [raster, setRaster] = useState(1);
  const [notes, setNotes] = useState<NumberSet | null>(null);

  /** o traço está desenhado para o tamanho da explodida */
  const [far, setFar] = useState(false);
  /** as peças estão fora do lugar, ou a caminho */
  const [apart, setApart] = useState(false);
  const [outside, setOutside] = useState<"off" | "in" | "on" | "leave">("off");

  const rw = width - region.left - region.right;
  const rh = height - region.top - region.bottom;
  const frameOf = ([x, y, w, h]: readonly [number, number, number, number]) => {
    const fit = Math.max(0.05, Math.min(rw / w, rh / h));
    return {
      fit,
      x: region.left + (rw - w * fit) / 2 - x * fit,
      y: region.top + (rh - h * fit) / 2 - y * fit,
    };
  };
  const near = frameOf(view.reach);
  const wide = frameOf(view.exploded);
  const fit = far ? wide.fit : near.fit;
  // arredonda para não refazer o desenho a cada px de mudança da janela
  const ready = width > 0 && rw > 0 && rh > 0;
  const k = fit * raster;
  const bold = boldness(fit, far);
  const ink = useMemo<Ink>(() => ({ uid, nodes, k, px: bold / fit, bold }), [uid, nodes, k, fit, bold]);

  const live = useRef({ v: HOME, near, wide, fit, raster, width, height });
  const settle = useRef(0);

  const place = () => {
    const { raster: r, fit: drawn } = live.current;
    const el = world.current;
    if (!el) return;
    const m = mapping();
    el.style.transform = `translate(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px) scale(${(m.s / (drawn * r)).toFixed(5)})`;
  };
  /** da figura (u) para o palco (px): s·p + (x, y) */
  const mapping = () => {
    const { v, near: a, wide: b } = live.current;
    const c = spread.c;
    const mix = (p: number, q: number) => p + (q - p) * c;
    return { s: mix(a.fit, b.fit) * v.z, x: mix(a.x, b.x) * v.z + v.x, y: mix(a.y, b.y) * v.z + v.y };
  };
  const aim = (v: View) => {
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
  const moveTo = (v: View) => {
    setNotes(null);
    aim(v);
  };
  useEffect(() => () => window.clearTimeout(settle.current), []);

  useLayoutEffect(() => {
    const l = live.current;
    Object.assign(l, { near, wide, fit, raster, width, height });
    nodes.setScale(k, fit);
    place();
    if (ready) view.write(nodes, player.t, { forces, explode: spread.e });
  });

  useEffect(
    () => player.onFrame((t) => view.write(nodes, t, { forces, explode: spread.e })),
    [player, view, nodes, forces, spread],
  );
  const spreading = useRef<(e: number) => void>(() => {});
  useLayoutEffect(() => {
    spreading.current = (e) => {
      view.write(nodes, player.t, { forces, explode: e });
      place();
    };
  });
  useEffect(() => spread.onChange((e) => spreading.current(e)), [spread]);

  /* ---------- troca de vista ---------- */

  const [seen, setSeen] = useState<Look>(look);
  if (seen !== look) {
    setSeen(look);
    setNotes(null);
    if (look === "apart") setApart(true);
  }
  const turn = useRef<(from: Look) => void>(() => {});
  useLayoutEffect(() => {
    turn.current = (from) => {
      if (look === "apart") {
        const away = player.t > 0.01;
        player.go(0, reduced);
        aim(HOME);
        spread.go(1, reduced, away ? 0.38 : 0, () => setFar(true));
      } else if (from === "apart") {
        aim(HOME);
        spread.go(0, reduced, 0, () => {
          setFar(false);
          setApart(false);
        });
      }
    };
  });
  const last = useRef<Look>(look);
  useEffect(() => {
    const from = last.current;
    last.current = look;
    if (from !== look) turn.current(from);
  }, [look]);
  useEffect(() => () => spread.stop(), [spread]);

  // por fora espera as peças voltarem ao lugar; a troca é uma máscara na direção da luz
  const wantOut = look === "out" && !apart;
  const [wasOut, setWasOut] = useState(false);
  if (wantOut !== wasOut) {
    setWasOut(wantOut);
    setOutside(wantOut ? "in" : apart || look === "apart" ? "off" : "leave");
  }

  // a peça escolhida, em ouro
  useLayoutEffect(() => {
    for (const el of world.current?.querySelectorAll("[data-pick]") ?? [])
      el.classList.toggle("is-picked", el.getAttribute("data-pick") === picked);
  }, [picked, ink, ready]);

  /* ---------- números ---------- */

  const arrange = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    arrange.current = () => {
      const el = box.current;
      if (!el || !ready) return;
      const running = player.state.playing;
      // tocando, o arranjo é o da peça em repouso; parada, o do instante
      const t = running ? 0 : player.t;
      const m = mapping();
      const r = el.getBoundingClientRect();
      const busy = [...(el.parentElement?.querySelectorAll(BUSY) ?? [])].map((b) =>
        b.getBoundingClientRect(),
      );
      const inset = INSET + 16;
      const taken = ([x, y]: Vec2) => {
        if (x < inset || y < inset || x > width - inset || y > height - inset) return true;
        const cx = x + r.left;
        const cy = y + r.top;
        return busy.some((b) => cx > b.left - 4 && cx < b.right + 4 && cy > b.top - 2 && cy < b.bottom + 2);
      };
      const toPx = (q: Vec2): Vec2 => [q[0] * m.s + m.x, q[1] * m.s + m.y];
      const shapes = Object.values(view.spots(t, spread.e))
        .flat()
        .map((q) => ({ outer: q.outer.map(toPx), holes: q.holes.map((h) => h.map(toPx)) }));
      const at = view.anchors(t, spread.e);
      const px = Object.fromEntries(Object.entries(at).map(([id, q]) => [id, toPx(q)]));
      setNotes({ list: layoutNumbers(view.figure.parts, shapes, px, taken), at });
    };
  });
  useEffect(() => {
    if (!numbers) return;
    let timer = 0;
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => arrange.current(), 220);
    };
    // tocando, o arranjo não muda: os números das peças que andam só somem
    const offs = [player.onFrame(() => !player.state.playing && later()), spread.onChange(later)];
    later();
    return () => {
      window.clearTimeout(timer);
      offs.forEach((off) => off());
    };
  }, [numbers, player, spread, look, far, raster, width, height, region]);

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
  const before = useRef<string | null>(null);
  const up = (e: React.PointerEvent) => {
    const p = fingers.current.get(e.pointerId);
    fingers.current.delete(e.pointerId);
    if (!p || tap.current.moved || e.type === "pointercancel") return;
    const now = e.timeStamp;
    const double = now - tap.current.t < 320 && Math.hypot(p.x - tap.current.x, p.y - tap.current.y) < 28;
    tap.current = { t: double ? 0 : now, x: p.x, y: p.y, moved: false };
    if (double) {
      // o primeiro toque do par não conta como escolha
      moveTo(HOME);
      onPick(before.current);
      return;
    }
    before.current = picked;
    if (look === "out") return;
    const m = mapping();
    const label = numbers
      ? notes?.list.find((c) => Math.hypot(c.label[0] - p.x, c.label[1] - p.y) < 18)
      : undefined;
    const id =
      label?.id ??
      pickPart(
        [(p.x - m.x) / m.s, (p.y - m.y) / m.s],
        view.spots(player.t, spread.e),
        view.front,
        view.thin,
        1 / m.s,
      );
    onPick(id === picked ? null : id);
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
  const Outside = view.Outside;
  const [ox, oy, ow, oh] = view.reach;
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
      aria-label={`${view.figure.title}, ${look === "out" ? "por fora" : look === "apart" ? "vista explodida" : "desenho em corte"}`}
    >
      <div className="stage__vignette" aria-hidden="true" />
      <FigureDefs uid={uid} px={bold / fit} fit={1 / fit} />
      <div className="figp__clip" aria-hidden="true">
        <div className="figp__origin">
          <div className="figp__world" ref={world} style={{ "--fk-bold": bold } as React.CSSProperties}>
            {ready && <Art ink={ink} />}
            {ready && outside !== "off" && (
              <div
                className="figp__outside"
                data-wipe={outside}
                style={{ left: ox * k, top: oy * k, width: ow * k, height: oh * k }}
                onAnimationEnd={() => setOutside(outside === "leave" ? "off" : "on")}
              >
                <div className="figp__origin" style={{ left: -ox * k, top: -oy * k }}>
                  <Outside ink={ink} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {numbers && notes && (
        <Numbers
          set={notes}
          view={view}
          player={player}
          spread={spread}
          picked={picked}
          width={width}
          height={height}
        />
      )}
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
