import { difference, offsetShapes } from "@/geometry/clip";
import type { PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import type { Profile } from "../ring";

/**
 * Traço de gravura das figuras em corte, em caminhos prontos: chanfro e
 * faixas por offset (a receita das peças do palco), sombreado de cilindro,
 * raiamento e espiras. Sem DOM; calculado uma vez, na montagem.
 */

const f = (n: number) => (Math.round(n * 100) / 100).toString();

export function pathOf(shapes: readonly PolyWithHoles[]): string {
  let d = "";
  for (const s of shapes)
    for (const r of [s.outer, ...s.holes]) {
      r.forEach(([x, y], i) => (d += `${i ? "L" : "M"}${f(x)} ${f(y)}`));
      d += "Z";
    }
  return d;
}

export type Box = readonly [x: number, y: number, w: number, h: number];

/** Caixa das formas com folga (a parede, a sombra e o traço cabem nela). */
export function boxOf(shapes: readonly PolyWithHoles[], pad = 6): Box {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const s of shapes)
    for (const [x, y] of s.outer) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
}

const shifted = (shapes: readonly PolyWithHoles[], d: number): PolyWithHoles[] =>
  shapes.map((s) => ({
    outer: s.outer.map(([x, y]): Vec2 => [x + d, y + d]),
    holes: s.holes.map((h) => h.map(([x, y]): Vec2 => [x + d, y + d])),
  }));

const without = (a: PolyWithHoles[], b: PolyWithHoles[]): PolyWithHoles[] => {
  if (!a.length || !b.length) return a;
  const r = difference(a, b);
  return r.ok ? r.value : [];
};

export interface Relief {
  /** contorno */
  d: string;
  /** chanfro: faixa clara e faixa apagada (evenodd) */
  light: string;
  faint: string;
  /** face: começa onde o chanfro acaba */
  inner: string;
  /** beiradas de baixo e da direita, na sombra: recebem contra-hachura */
  shade: string;
  /** beiradas de cima e da esquerda, na luz */
  lit: string;
}

/**
 * Relevo de uma peça. `px` = u por px de tela no enquadramento; `bevel`
 * encolhe o chanfro nas paredes finas; `shade` = largura da sombra, px.
 */
export function relief(shapes: PolyWithHoles[], px: number, bevel = 1, shade = 5): Relief {
  const b = px * bevel;
  const o1 = offsetShapes(shapes, -1.15 * b);
  const o2 = offsetShapes(shapes, -2.3 * b);
  const o3 = offsetShapes(shapes, -3.3 * b);
  const w = shade * px;
  return {
    d: pathOf(shapes),
    light: pathOf(o1) + pathOf(o2),
    faint: pathOf(o2) + pathOf(o3),
    inner: pathOf(o3),
    shade: shade > 0 ? pathOf(without(o3, shifted(o3, -w * 0.7))) : "",
    lit: shade > 0 ? pathOf(without(o3, shifted(o3, w * 0.45))) : "",
  };
}

/** Linhas de forma: contornos recuados, um dentro do outro (superfície inteira, sem corte). */
export function formLines(shapes: PolyWithHoles[], from: number, gap: number, n: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const o = offsetShapes(shapes, -(from + gap * i * (1 + i * 0.12)));
    if (!o.length) break;
    out.push(pathOf(o));
  }
  return out;
}

export interface Turned {
  /** silhueta */
  d: string;
  /** linhas ao longo do eixo, em quatro forças de luz (0 = a mais clara) */
  lines: [string, string, string, string];
  /** faixa de luz e reflexo */
  glint: string;
  reflex: string;
  /** degraus: os círculos vistos de lado */
  steps: string;
}

/** x → raio do perfil (linear entre os pontos). */
function radiusAt(p: Profile, x: number): number {
  for (let i = 1; i < p.length; i++) {
    const [x0, r0] = p[i - 1]!;
    const [x1, r1] = p[i]!;
    if (x <= x1) return x1 === x0 ? r1 : r0 + ((r1 - r0) * (x - x0)) / (x1 - x0);
  }
  return p[p.length - 1]![1];
}

/**
 * Corpo torneado de eixo horizontal: as linhas correm pelo eixo e apertam
 * perto das bordas (y = r·sen φ com φ uniforme). Maciço, a luz pega em cima
 * e um reflexo fino corre embaixo; oco (o lado de dentro), ao contrário.
 */
export function turned(p: Profile, cy: number, gap: number, hollow = false): Turned {
  const first = p[0]!;
  const last = p[p.length - 1]!;
  const rMax = Math.max(...p.map((q) => q[1]));
  const n = Math.max(7, Math.round((Math.PI * rMax) / gap));
  const lines: [string, string, string, string] = ["", "", "", ""];
  const along = (s: number, x0 = first[0], x1 = last[0]) => {
    let d = "";
    let open = false;
    for (const [x, r] of p) {
      if (x < x0 || x > x1) continue;
      d += `${open ? "L" : "M"}${f(x)} ${f(cy + r * s)}`;
      open = true;
    }
    return d;
  };
  const side = hollow ? 1 : -1;
  for (let i = 1; i < n; i++) {
    const phi = -Math.PI / 2 + (Math.PI * i) / n;
    const s = Math.sin(phi);
    // a faixa de luz fica limpa
    if (s * side > 0.4 && s * side < 0.72) continue;
    const light = Math.max(0, Math.cos(phi - side * 0.62));
    const k = light > 0.9 ? 0 : light > 0.72 ? 1 : light > 0.42 ? 2 : 3;
    lines[k] += along(s);
  }
  const band = (s0: number, s1: number, i0: number, i1: number) => {
    // afina nas pontas, como o buril entrando e saindo
    const L = last[0] - first[0];
    const a = first[0] + L * i0;
    const b = first[0] + L * i1;
    const taper = Math.min((b - a) / 6, 2.4 * gap);
    const xs = [a, a + taper * 0.3, a + taper, b - taper, b - taper * 0.3, b];
    // a faixa quebra junto com os degraus do perfil
    for (const [x] of p) if (x > a && x < b) xs.push(x - 0.02, x + 0.02);
    xs.sort((m, n) => m - n);
    const mid = (s0 + s1) / 2;
    const half = (s1 - s0) / 2;
    const top: string[] = [];
    const bottom: string[] = [];
    xs.forEach((x) => {
      const t = Math.sqrt(Math.min(1, Math.min(x - a, b - x) / taper));
      const r = radiusAt(p, x);
      top.push(`${f(x)} ${f(cy + r * (mid - half * t))}`);
      bottom.unshift(`${f(x)} ${f(cy + r * (mid + half * t))}`);
    });
    return `M${[...top, ...bottom].join("L")}Z`;
  };
  let steps = "";
  for (let i = 1; i < p.length; i++) {
    const [x0, r0] = p[i - 1]!;
    const [x1, r1] = p[i]!;
    if (Math.abs(x1 - x0) < 0.01 && Math.abs(r1 - r0) > 0.3) {
      const r = Math.min(r0, r1);
      steps += `M${f(x0)} ${f(cy - r)}V${f(cy + r)}`;
    }
  }
  return {
    d: pathOf([
      {
        outer: [
          ...p.map(([x, r]): Vec2 => [x, cy - r]),
          ...[...p].reverse().map(([x, r]): Vec2 => [x, cy + r]),
        ],
        holes: [],
      },
    ]),
    lines,
    glint: hollow ? band(0.5, 0.62, 0.02, 0.98) : band(-0.68, -0.46, 0.03, 0.97),
    reflex: hollow ? band(-0.95, -0.9, 0.04, 0.96) : band(0.84, 0.9, 0.05, 0.95),
    steps,
  };
}

/** Raiamento: hélices na metade de trás do furo, de x0 a x1. */
export function rifling(x0: number, x1: number, r: number, turn: number, grooves: number): string {
  let d = "";
  for (let g = -grooves * 2; g <= (grooves * (x1 - x0)) / turn + 2; g++) {
    const from = x0 + (g * turn) / grooves;
    let open = false;
    for (let i = 0; i <= 24; i++) {
      const x = from + ((turn / 2) * i) / 24;
      if (x < x0 || x > x1) {
        open = false;
        continue;
      }
      const y = -Math.cos((Math.PI * i) / 24) * r * 0.985;
      d += `${open ? "L" : "M"}${f(x)} ${f(y)}`;
      open = true;
    }
  }
  return d;
}

/* ---------- molas ---------- */

export interface Coil {
  /** voltas inteiras, fora as duas fechadas das pontas */
  turns: number;
  /** raio até o centro do fio, u */
  r: number;
  /** grossura do fio, u */
  wire: number;
}

/**
 * Mola de 0 a L no eixo x, espira por espira: a metade da frente e a de
 * trás de cada volta. Comprimir muda o passo; a grossura do fio é do traço,
 * não muda nunca.
 */
export function coilPaths(c: Coil, L: number): { front: string; back: string } {
  const w = c.wire;
  const x0 = w / 2;
  const x1 = L - w / 2;
  const closed = w * 1.05;
  const pitch = Math.max(w * 0.9, (x1 - x0 - 2 * closed) / c.turns);
  const at = (u: number) =>
    u <= 1
      ? x0 + closed * u
      : u <= 1 + c.turns
        ? x0 + closed + pitch * (u - 1)
        : x0 + closed + pitch * c.turns + closed * (u - 1 - c.turns);
  let front = "";
  let back = "";
  const N = c.turns + 2;
  for (let i = 0; i < N; i++) {
    const a = at(i);
    const m = at(i + 0.5);
    const b = at(i + 1);
    const k = 0.3642;
    front += `M${f(a)} ${f(-c.r)}C${f(a + (m - a) * k)} ${f(-c.r)} ${f(m - (m - a) * k)} ${f(c.r)} ${f(m)} ${f(c.r)}`;
    back += `M${f(m)} ${f(c.r)}C${f(m + (b - m) * k)} ${f(c.r)} ${f(b - (b - m) * k)} ${f(-c.r)} ${f(b)} ${f(-c.r)}`;
  }
  return { front, back };
}
