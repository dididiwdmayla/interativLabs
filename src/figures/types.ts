import type { SfxId } from "@/assets/audio-registry";

/**
 * Formato de uma figura de "Por dentro" (AGENTS.md, "Figuras de 'Por
 * dentro'"): um roteiro em dados puros, sem motor, sem cena e sem DOM.
 * Comprimentos em "u" de desenho, ângulos em graus, tempo em segundos na
 * velocidade Normal.
 */

/**
 * Curva do trecho que CHEGA a um quadro-chave:
 * - "linear", "in" (acelera), "out" (freia), "inOut";
 * - "smooth": passa pelos vizinhos sem parar no quadro-chave (cúbica monótona);
 * - "hold": mantém o valor anterior e troca no quadro-chave (um corte);
 * - [x1, y1, x2, y2]: cúbica de Bézier, como no CSS.
 */
export type Ease = "linear" | "in" | "out" | "inOut" | "smooth" | "hold" | Bezier;
export type Bezier = readonly [number, number, number, number];

/** Quadro-chave: instante, valor e a curva do trecho que chega nele. */
export type Key = readonly [t: number, v: number, ease?: Ease];
export type Track = readonly Key[];

export interface FigureStage {
  title: string;
  text: string;
  /** início, s */
  start: number;
}

export interface FigurePart {
  id: string;
  /** número de chamada */
  number: number;
  name: string;
  text: string;
}

export interface FigureEvent {
  t: number;
  /** som, pelo motor de src/sound */
  sfx?: SfxId | readonly SfxId[];
  /** volume de 0 a 1 */
  gain?: number;
  /** efeito visual: nome e duração, s (o desenho decide como ele aparece) */
  effect?: { id: string; duration: number };
}

/** Curva do gráfico: o desenho de uma trilha (0 a 1), sem eixo numerado. */
export interface FigureCurve<V extends string = string> {
  id: string;
  label: string;
  tone: "ember" | "ink";
  track: V;
  /** instante marcado na curva */
  mark?: { t: number; label: string };
}

export interface Figure<V extends string = string> {
  id: string;
  title: string;
  /** frase do cartão no menu */
  phrase: string;
  /** texto de "Sobre esta figura" */
  about: string;
  /** s na velocidade Normal */
  duration: number;
  stages: readonly FigureStage[];
  parts: readonly FigurePart[];
  tracks: Readonly<Record<V, Track>>;
  events: readonly FigureEvent[];
  curves: readonly FigureCurve<V>[];
}

export type Values<V extends string = string> = Record<V, number>;
