import type { Ease, Figure, FigureEvent, Key, Track, Values } from "./types";

/**
 * Leitura do roteiro: `sample(figura, t)` devolve todos os valores naquele
 * instante. Função pura: o mesmo `t` dá sempre o mesmo resultado, para a
 * frente e para trás.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Cúbica de Bézier do CSS: y para um x dado. */
export function bezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const at = (a: number, b: number, s: number) =>
    3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
  let lo = 0;
  let hi = 1;
  let s = x;
  for (let i = 0; i < 40; i++) {
    const v = at(x1, x2, s);
    if (Math.abs(v - x) < 1e-7) break;
    if (v < x) lo = s;
    else hi = s;
    s = (lo + hi) / 2;
  }
  return at(y1, y2, s);
}

function shape(ease: Exclude<Ease, "smooth" | "hold">, k: number): number {
  if (typeof ease !== "string") return bezier(ease[0], ease[1], ease[2], ease[3], k);
  switch (ease) {
    case "linear":
      return k;
    case "in":
      return k * k;
    case "out":
      return 1 - (1 - k) * (1 - k);
    case "inOut":
      return k * k * (3 - 2 * k);
  }
}

/** Inclinação numa chave, para os trechos "smooth" (Fritsch–Carlson: não passa do ponto). */
function slopeAt(track: Track, i: number): number {
  const a = track[i - 1];
  const b = track[i];
  const c = track[i + 1];
  if (!a || !b || !c) return 0;
  const h0 = b[0] - a[0];
  const h1 = c[0] - b[0];
  if (h0 <= 0 || h1 <= 0) return 0;
  const d0 = (b[1] - a[1]) / h0;
  const d1 = (c[1] - b[1]) / h1;
  if (d0 * d1 <= 0) return 0;
  const w0 = 2 * h1 + h0;
  const w1 = h1 + 2 * h0;
  return (w0 + w1) / (w0 / d0 + w1 / d1);
}

/** Valor de uma trilha no instante t. */
export function valueAt(track: Track, t: number): number {
  const first = track[0];
  if (!first) return 0;
  if (t <= first[0]) return first[1];
  let i = 1;
  while (i < track.length && (track[i] as Key)[0] <= t) i++;
  const a = track[i - 1] as Key;
  const b = track[i];
  if (!b) return a[1];
  const ease = b[2] ?? "linear";
  if (ease === "hold") return a[1];
  const h = b[0] - a[0];
  const k = clamp01((t - a[0]) / h);
  if (ease === "smooth") {
    const m0 = slopeAt(track, i - 1) * h;
    const m1 = slopeAt(track, i) * h;
    const k2 = k * k;
    const k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * a[1] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * b[1] + (k3 - k2) * m1;
  }
  return a[1] + (b[1] - a[1]) * shape(ease, k);
}

export const clampTime = (fig: Figure, t: number) => Math.min(fig.duration, Math.max(0, t));

/** Todos os valores do roteiro no instante t. */
export function sample<V extends string>(fig: Figure<V>, t: number): Values<V> {
  const at = clampTime(fig as Figure, t);
  const out = {} as Values<V>;
  for (const id in fig.tracks) out[id] = valueAt(fig.tracks[id], at);
  return out;
}

/** Cortes declarados: instantes em que uma trilha troca de valor de uma vez. */
export function cuts<V extends string>(fig: Figure<V>, id: V): number[] {
  return fig.tracks[id].filter((k) => k[2] === "hold").map((k) => k[0]);
}

/** Índice da etapa no instante t. */
export function stageAt(fig: Figure, t: number): number {
  let i = 0;
  while (i + 1 < fig.stages.length && (fig.stages[i + 1]?.start ?? Infinity) <= t + 1e-6) i++;
  return i;
}

/** Eventos com som entre dois instantes, andando para a frente: (from, to]. */
export function soundsBetween(fig: Figure, from: number, to: number): FigureEvent[] {
  return fig.events.filter((e) => e.sfx !== undefined && e.t > from && e.t <= to);
}

/** Andamento de um efeito no instante t: 0 a 1, ou null fora dele. */
export function effectAt(fig: Figure, id: string, t: number): number | null {
  for (const e of fig.events) {
    if (e.effect?.id !== id) continue;
    const k = (t - e.t) / e.effect.duration;
    if (k >= 0 && k <= 1) return k;
  }
  return null;
}
