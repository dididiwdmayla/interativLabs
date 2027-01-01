import type { ReactNode } from "react";
import { assets, type Asset } from "@/assets/registry";
import { HATCHES } from "@/render/hatch";
import type { Box, Relief, Turned } from "./engrave";
import type { FigureNodes } from "./nodes";
import "./figure.css";

/**
 * Peças de desenho das figuras em corte: a folha (um `<svg>` por corpo), a
 * face cortada, a superfície inteira, o corpo torneado e a mola. Cores e
 * espessuras no figure.css, pelos tokens.
 */

const f = (n: number) => (Math.round(n * 1000) / 1000).toString();

export interface Ink {
  uid: string;
  nodes: FigureNodes;
  /** px por u no zoom assentado */
  k: number;
  /** u por px de traço no enquadramento: chanfro, sombra e fios saem daqui */
  px: number;
  /** o traço engrossa junto com o desenho, até uma vez e meia (1 no celular) */
  bold: number;
}

/** Folha de um corpo: um `<svg>` só dele, do tamanho dele, movido por transform. */
export function Sheet({
  ink,
  id,
  box,
  pivot = [0, 0],
  className = "",
  children,
}: {
  ink: Ink;
  id: string;
  box: Box;
  pivot?: readonly [number, number];
  className?: string;
  children: ReactNode;
}) {
  const [x, y, w, h] = box;
  const k = ink.k;
  return (
    <svg
      className={`fsheet ${className}`}
      data-sheet={id}
      ref={ink.nodes.ref(id)}
      viewBox={`${f(x)} ${f(y)} ${f(w)} ${f(h)}`}
      style={{
        left: x * k,
        top: y * k,
        width: w * k,
        height: h * k,
        transformOrigin: `${f((pivot[0] - x) * k)}px ${f((pivot[1] - y) * k)}px`,
      }}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export type CutHatch = "steel-45" | "steel-135" | "polymer" | "aluminum" | "brass";

/** Face serrada: sombra, parede, face, hachura do material, contra-hachura, chanfro e contorno. */
export function Cut({
  ink,
  r,
  hatch,
  wear = false,
  drop = 4.5,
  lit,
  pick,
}: {
  ink: Ink;
  r: Relief;
  hatch: CutHatch;
  wear?: boolean;
  /** deslocamento da sombra, px */
  drop?: number;
  /** id do grupo de sombra que não gira com a peça */
  lit?: string;
  /** contorno de escolha (ouro) */
  pick?: string;
}) {
  const s = f(drop * ink.px);
  const w = f(1.7 * ink.px);
  return (
    <>
      <g ref={lit ? ink.nodes.ref(lit) : undefined}>
        {drop > 0 && <path className="fk-shadow" d={r.d} transform={`translate(${s} ${s})`} />}
        <path className="fk-wall" d={r.d} transform={`translate(${w} ${w})`} />
      </g>
      <path className="fk-face" d={r.d} />
      <path className="fk-fill" d={r.inner} fill={`url(#${ink.uid}${hatch})`} />
      <path className="fk-fill" d={r.inner} fill={`url(#${ink.uid}fall)`} />
      {r.shade && <path className="fk-fill fk-shade" d={r.shade} fill={`url(#${ink.uid}cross)`} />}
      {wear && <path className="fk-fill" d={r.inner} fill={`url(#${ink.uid}wear)`} />}
      <path className="fk-light" d={r.light} />
      <path className="fk-faint" d={r.faint} />
      <path className="fk-inner" d={r.inner} />
      <path className="fk-outline" d={r.d} />
      {pick && <path className="fk-pick" data-pick={pick} d={r.d} />}
    </>
  );
}

/** Superfície atrás do corte: mais escura, só com linhas de tom; nada de hachura de corte. */
export function Behind({ ink, d, tone = "back" }: { ink: Ink; d: string; tone?: "back" | "deep" }) {
  return (
    <>
      <path className={`fk-behind fk-behind--${tone}`} d={d} />
      <path className="fk-fill" d={d} fill={`url(#${ink.uid}tone)`} />
      <path className="fk-fill" d={d} fill={`url(#${ink.uid}depth)`} />
      <path className="fk-behind-line" d={d} />
    </>
  );
}

/** Aço sem corte: superfície clara com linhas de forma, luz em cima e sombra embaixo. */
export function Whole({
  ink,
  r,
  forms,
  drop = 4.5,
  lit,
  pick,
  className = "",
}: {
  ink: Ink;
  r: Relief;
  forms: string[];
  drop?: number;
  lit?: string;
  pick?: string;
  className?: string;
}) {
  const s = f(drop * ink.px);
  const w = f(1.7 * ink.px);
  return (
    <g className={`fk-whole ${className}`}>
      <g ref={lit ? ink.nodes.ref(lit) : undefined}>
        {drop > 0 && <path className="fk-shadow" d={r.d} transform={`translate(${s} ${s})`} />}
        <path className="fk-wall" d={r.d} transform={`translate(${w} ${w})`} />
      </g>
      <path className="fk-steel" d={r.d} />
      <path className="fk-fill" d={r.inner} fill={`url(#${ink.uid}brush)`} />
      {forms.map((d, i) => (
        <path key={i} className={`fk-form fk-form--${Math.min(i, 3)}`} d={d} />
      ))}
      <path className="fk-fill" d={r.inner} fill={`url(#${ink.uid}fall)`} />
      {r.shade && <path className="fk-fill fk-dark" d={r.shade} />}
      {r.shade && <path className="fk-fill" d={r.shade} fill={`url(#${ink.uid}cross)`} />}
      {r.lit && <path className="fk-glow" d={r.lit} />}
      <path className="fk-light" d={r.light} />
      <path className="fk-outline" d={r.d} />
      {pick && <path className="fk-pick" data-pick={pick} d={r.d} />}
    </g>
  );
}

/** Corpo torneado (ou o lado de dentro de um furo). */
export function Round({
  ink,
  t,
  hollow = false,
  drop = 0,
  lit,
  pick,
  children,
}: {
  ink: Ink;
  t: Turned;
  hollow?: boolean;
  drop?: number;
  lit?: string;
  pick?: string;
  children?: ReactNode;
}) {
  const s = f(drop * ink.px);
  return (
    <g className={hollow ? "fk-hollow" : "fk-round"}>
      {drop > 0 && (
        <g ref={lit ? ink.nodes.ref(lit) : undefined}>
          <path className="fk-shadow" d={t.d} transform={`translate(${s} ${s})`} />
        </g>
      )}
      <path className="fk-body" d={t.d} />
      {t.lines.map((d, i) => (
        <path key={i} className={`fk-line fk-line--${i}`} d={d} />
      ))}
      <path className="fk-glint" d={t.glint} />
      <path className="fk-reflex" d={t.reflex} />
      {t.steps && <path className="fk-step" d={t.steps} />}
      {children}
      <path className="fk-edge" d={t.d} />
      {pick && <path className="fk-pick" data-pick={pick} d={t.d} />}
    </g>
  );
}

/** Mola no eixo x local, a partir da origem: costas finas, frente em tubo. */
export function Coils({
  ink,
  id,
  wire,
  part,
}: {
  ink: Ink;
  id: string;
  wire: number;
  part: "front" | "back" | "both";
}) {
  const w = Math.max(wire, 1.5 * ink.px);
  const px = ink.px;
  return (
    <g ref={ink.nodes.ref(id)} className="fk-coil">
      {part !== "front" && (
        <>
          <path data-coil="back" className="fk-wire fk-wire--back" strokeWidth={f(w * 0.92)} />
          <path
            data-coil="back"
            className="fk-wire fk-wire--backcore"
            strokeWidth={f(Math.max(0.2, w * 0.92 - 1.1 * px))}
          />
        </>
      )}
      {part !== "back" && (
        <>
          <path data-coil="front" className="fk-wire fk-wire--shade" strokeWidth={f(w + 1.6 * px)} />
          <path data-coil="front" className="fk-wire fk-wire--edge" strokeWidth={f(w)} />
          <path
            data-coil="front"
            className="fk-wire fk-wire--core"
            strokeWidth={f(Math.max(0.2, w - 1.5 * px))}
          />
          <path
            data-coil="front"
            className="fk-wire fk-wire--glint"
            strokeWidth={f(w * 0.24)}
            transform={`translate(${f(-w * 0.16)} ${f(-w * 0.1)})`}
          />
        </>
      )}
    </g>
  );
}

/** Imagem do registry centrada na âncora, com largura w em u. */
export function Stamp({ a, w, tint }: { a: Asset; w: number; tint?: string }) {
  const src = a.tints.find((t) => t.token === tint)?.src ?? a.src;
  const h = (w * a.height) / a.width;
  return (
    <image
      href={src.x2}
      x={f(-a.anchor.x * w)}
      y={f(-a.anchor.y * h)}
      width={f(w)}
      height={f(h)}
      preserveAspectRatio="none"
    />
  );
}

function Tile({ id, a, size, tint }: { id: string; a: Asset; size: number; tint?: string }) {
  const src = a.tints.find((t) => t.token === tint)?.src ?? a.src;
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" width={f(size)} height={f(size)}>
      <image href={src.x2} width={f(size)} height={f(size)} preserveAspectRatio="none" />
    </pattern>
  );
}

/** Padrões divididos por todas as folhas. `px` já no degrau do zoom. */
export function FigureDefs({ uid, px, fit }: { uid: string; px: number; fit: number }) {
  const hatch = (id: CutHatch, mat: keyof typeof HATCHES, angle: number, k: number) => {
    const h = HATCHES[mat];
    return (
      <pattern
        key={id}
        id={`${uid}${id}`}
        patternUnits="userSpaceOnUse"
        width={h.w}
        height={h.h}
        patternTransform={`rotate(${angle}) scale(${f(px * k)})`}
      >
        {h.lines.map((l, i) => (
          <path key={i} d={l.d} className="fk-hatch" strokeWidth={l.w / k} strokeDasharray={l.dash} />
        ))}
      </pattern>
    );
  };
  return (
    <svg className="fdefs" aria-hidden="true">
      <defs>
        {hatch("steel-45", "steel", 45, 0.72)}
        {hatch("steel-135", "steel", 135, 0.72)}
        {hatch("polymer", "polymer", 45, 0.62)}
        {hatch("aluminum", "aluminum", 45, 0.5)}
        {hatch("brass", "brass", 45, 0.5)}
        {/* a luz vem de cima e da esquerda: a face clareia ali e cai para a sombra */}
        <linearGradient id={`${uid}fall`} x1="0" y1="0" x2="0.55" y2="1">
          <stop offset="0" className="fk-fall fk-fall--lit" />
          <stop offset="0.42" className="fk-fall" />
          <stop offset="1" className="fk-fall fk-fall--dark" />
        </linearGradient>
        <linearGradient id={`${uid}depth`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" className="fk-fall fk-fall--deep" />
          <stop offset="0.7" className="fk-fall" />
        </linearGradient>
        {/* contra-hachura da sombra */}
        <pattern
          id={`${uid}cross`}
          patternUnits="userSpaceOnUse"
          width="3"
          height="3"
          patternTransform={`rotate(-20) scale(${f(px)})`}
        >
          <path d="M1 -1V4" className="fk-hatch" strokeWidth="0.55" />
        </pattern>
        {/* tom das superfícies de trás: linhas deitadas, ralas */}
        <pattern
          id={`${uid}tone`}
          patternUnits="userSpaceOnUse"
          width="40"
          height="4.6"
          patternTransform={`scale(${f(px)})`}
        >
          <path d="M-1 2.3H41" className="fk-tone" strokeWidth="0.6" />
        </pattern>
        {/* escovado do aço sem corte */}
        <pattern
          id={`${uid}brush`}
          patternUnits="userSpaceOnUse"
          width="34"
          height="7.5"
          patternTransform={`rotate(-8) scale(${f(px)})`}
        >
          <path d="M1 1.2H19M24 1.2H31M-3 3.7H8M13 3.7H30M4 6.2H27" className="fk-brush" strokeWidth="0.5" />
        </pattern>
        <Tile id={`${uid}wear`} a={assets["tex-ink-wear"]} size={170 * fit} tint="stage" />
        <Tile id={`${uid}knurl`} a={assets["finish-knurl"]} size={74 * fit} tint="ink-2" />
        <Tile id={`${uid}gas1`} a={assets["fx-gas-1"]} size={84 * fit} tint="ember" />
        <Tile id={`${uid}gas2`} a={assets["fx-gas-2"]} size={84 * fit} tint="ember" />
        <Tile id={`${uid}gas3`} a={assets["fx-gas-3"]} size={84 * fit} tint="ember" />
      </defs>
    </svg>
  );
}
