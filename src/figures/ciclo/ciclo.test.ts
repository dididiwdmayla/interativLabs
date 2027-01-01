import { describe, expect, it } from "vitest";
import { intersection } from "@/geometry/clip";
import { area, type PolyWithHoles } from "@/geometry/polygon";
import { sample } from "../timeline";
import { BULLET_OUT, EJECT, UNLOCK, ciclo } from "./figure";
import { barrelAt, pose } from "./rig";
import { BULLET, G } from "./shapes";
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

/** O ciclo em 400 instantes. */
const AT = Array.from({ length: 400 }, (_, i) => (i * ciclo.duration) / 400).map((t) => {
  const v = sample(ciclo, t);
  return { t, v, p: pose(v) };
});
const between = (a: number, b: number) => AT.filter(({ t }) => t >= a && t <= b);
const baseOfBullet = (BULLET[BULLET.length - 1] as readonly [number, number])[0];

describe("o ciclo em 400 instantes", () => {
  it("ferrolho e cano andam juntos do recuo até a destrava", () => {
    const part = between(4.2, UNLOCK);
    expect(part.length).toBeGreaterThan(20);
    for (const { t, p } of part) {
      expect(p.body.barrel.x, `t ${t}`).toBeCloseTo(p.body.slide.x, 6);
      expect(p.body.barrel.r, `t ${t}`).toBeCloseTo(0, 6);
    }
  });

  it("a culatra só baixa depois que a bala saiu do cano", () => {
    for (const { t, v, p } of AT) {
      if (t > 9.6 || barrelAt(v.slide).drop <= 0) continue;
      expect(t).toBeGreaterThan(BULLET_OUT);
      // a base da bala já passou da boca
      expect(p.body.bullet.x + baseOfBullet).toBeLessThan(p.body.barrel.x - 4);
    }
  });

  it("a bala deixa a boca no instante do sopro", () => {
    const p = pose(sample(ciclo, BULLET_OUT));
    expect(Math.abs(p.body.bullet.x + baseOfBullet - (p.body.barrel.x - 4))).toBeLessThan(6);
  });

  it("o estojo acompanha o ferrolho da extração até o ejetor", () => {
    for (const { t, p } of between(3, EJECT))
      expect(p.body.case.x - p.body.slide.x, `t ${t}`).toBeCloseTo(G.breech, 1);
    const after = pose(sample(ciclo, EJECT + 0.4)).body;
    expect(after.case.y).toBeLessThan(-20);
  });

  it("a mola recuperadora nunca fica maior que no repouso", () => {
    const rest = AT[0]!.p.springs.recoil;
    for (const { t, p } of AT) {
      expect(p.springs.recoil, `t ${t}`).toBeLessThanOrEqual(rest + 1e-9);
      expect(p.springs.recoil, `t ${t}`).toBeGreaterThan(20);
    }
  });

  it("o fim do ciclo é igual ao começo", () => {
    const a = pose(sample(ciclo, 0));
    const v = sample(ciclo, ciclo.duration);
    const b = pose(v);
    for (const id of ["slide", "barrel", "pin", "extractor", "hammer", "sear", "bar", "trigger"] as const)
      for (const k of ["x", "y", "r"] as const)
        expect(b.body[id][k], `${id}.${k}`).toBeCloseTo(a.body[id][k], 3);
    for (const k of ["recoil", "pin", "hammer"] as const) expect(b.springs[k]).toBeCloseTo(a.springs[k], 3);
    // a cápsula nova está onde a primeira estava, e a pilha volta a encher
    expect(b.body.round.x).toBeCloseTo(a.body.case.x, 3);
    expect(b.body.round.y).toBeCloseTo(a.body.case.y, 3);
    expect(b.body.pile.y).toBeCloseTo(-G.pitch, 3);
    expect(v.reload).toBe(1);
  });

  it("nada se atravessa em movimento", () => {
    for (const { t, p } of AT.filter((_, i) => i % 3 === 0)) {
      const at = solidsAt(p);
      const ids = (Object.keys(at) as SolidId[]).filter(
        // fora de cena: a bala que já foi, o estojo que já caiu
        (id) => !(id === "bullet" && t > 6) && !(id === "case" && t > 9.3),
      );
      for (let i = 0; i < ids.length; i++)
        for (let j = i + 1; j < ids.length; j++) {
          const [a, b] = [ids[i]!, ids[j]!];
          // 2,6 u² é menos de dois px de tela no celular: a folga do encosto
          if (!apart(a, b)) expect(size(at[a], at[b]), `${a} × ${b} em ${t.toFixed(2)}`).toBeLessThan(2.6);
        }
    }
  });
});
