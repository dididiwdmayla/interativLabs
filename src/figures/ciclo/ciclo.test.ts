import { describe, expect, it } from "vitest";
import { intersection } from "@/geometry/clip";
import { area, type PolyWithHoles } from "@/geometry/polygon";
import { sample } from "../timeline";
import { ciclo } from "./figure";
import { pose } from "./rig";
import { solidsAt, type SolidId } from "./solids";

/** Toda peça citada na tabela tem desenho: por id, os sólidos que a formam. */
const SOLIDS: Record<string, readonly SolidId[]> = {
  frame: ["frame"],
  slide: ["slide"],
  barrel: ["barrel"],
  rod: ["rod"],
  extractor: ["extractor"],
  ejector: ["ejector"],
  pin: ["pin"],
  hammer: ["hammer"],
  sear: ["sear"],
  bar: ["bar"],
  trigger: ["trigger"],
  magazine: ["magazine", "follower"],
  round: ["case", "bullet", "round", "pile1", "pile2", "pile3"],
};

describe("o ciclo de uma pistola", () => {
  it("toda peça da tabela existe no desenho", () => {
    const at = solidsAt(pose(sample(ciclo, 0)));
    for (const p of ciclo.parts) {
      if (p.id === "spring") continue; // a mola é traço, não sólido
      const ids = SOLIDS[p.id];
      expect(ids, p.id).toBeDefined();
      for (const id of ids!) expect(at[id].length, id).toBeGreaterThan(0);
    }
  });
});

const size = (a: PolyWithHoles[], b: PolyWithHoles[]) => {
  const r = intersection(a, b);
  return r.ok ? r.value.reduce((s, q) => s + area(q), 0) : 0;
};

/**
 * Pares que passam um na frente do outro, em planos diferentes do corte: a
 * barra corre por fora do carregador e do retém; o ejetor é uma lâmina ao
 * lado do ferrolho; o cão passa pela armação num rasgo.
 */
const PLANES: readonly (readonly [SolidId, SolidId | "*"])[] = [
  ["bar", "*"],
  ["ejector", "slide"],
  ["ejector", "frame"],
  ["ejector", "magazine"],
  ["frame", "barrel"],
  ["frame", "hammer"],
  ["case", "bullet"],
];
const apart = (a: SolidId, b: SolidId) =>
  PLANES.some(([x, y]) => (x === a && (y === "*" || y === b)) || (x === b && (y === "*" || y === a)));

describe("encostos", () => {
  it("em repouso, nenhuma peça atravessa outra", () => {
    const at = solidsAt(pose(sample(ciclo, 0)));
    const ids = Object.keys(at) as SolidId[];
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const [a, b] = [ids[i]!, ids[j]!];
        if (apart(a, b)) continue;
        expect(size(at[a], at[b]), `${a} × ${b}`).toBeLessThan(0.5);
      }
  });
});
