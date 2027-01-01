import { describe, expect, it } from "vitest";
import { intersection } from "@/geometry/clip";
import { area, type PolyWithHoles } from "@/geometry/polygon";
import { sample } from "../timeline";
import { BULLET_OUT, EJECT, UNLOCK, ciclo } from "./figure";
import { layoutNumbers, numbersClash } from "../numbers";
import { pickPart } from "../pick";
import { barrelAt, pose } from "./rig";
import { FRONT, THIN, anchorsAt, spotsAt } from "./spots";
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

describe("vista explodida e toque", () => {
  it("toda afastada, nenhuma peça cobre outra", () => {
    const s = spotsAt(0, 1);
    // a pilha é da montagem do carregador; a cápsula da câmara sai sozinha
    const inMagazine = (q: PolyWithHoles) => Math.min(...q.outer.map((v) => v[1])) > 200;
    const apartNow: Record<string, PolyWithHoles[]> = {
      ...s,
      round: s.round!.filter((q) => !inMagazine(q)),
      magazine: [...s.magazine!, ...s.round!.filter(inMagazine)],
    };
    expect(apartNow.round!.length).toBe(2);
    const ids = Object.keys(apartNow);
    expect(ids.sort()).toEqual(ciclo.parts.map((p) => p.id).sort());
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        expect(size(apartNow[ids[i]!]!, apartNow[ids[j]!]!), `${ids[i]} × ${ids[j]}`).toBe(0);
  });

  it("toda peça da tabela responde ao toque, montada e afastada", () => {
    // montada e afastada, na escala do celular deitado
    for (const [e, px] of [
      [0, 1 / 1.1],
      [1, 1 / 0.5],
    ] as const) {
      const spots = spotsAt(0, e);
      const at = anchorsAt(0, e);
      for (const p of ciclo.parts)
        expect(pickPart(at[p.id]!, spots, FRONT, THIN, px), `${p.id}, ${e}`).toBe(p.id);
    }
  });

  it("fora da figura, o toque não escolhe nada", () => {
    expect(pickPart([-60, 180], spotsAt(0, 0), FRONT, THIN, 1)).toBeNull();
  });

  it("os quatorze números têm lugar e nenhuma linha cruza outra", () => {
    // enquadramento da página: escala e o canto da figura, px
    for (const [w, h, e, s, x, y] of [
      [844, 390, 0, 1.09, 190, 106],
      [844, 390, 1, 0.49, 327, 134],
      [1440, 900, 0, 2.6, 190, 190],
      [1440, 900, 1, 1.23, 485, 255],
    ] as const) {
      const px = (q: readonly [number, number]): [number, number] => [q[0] * s + x, q[1] * s + y];
      const shapes = Object.values(spotsAt(0, e))
        .flat()
        .map((q) => ({ outer: q.outer.map(px), holes: q.holes.map((r) => r.map(px)) }));
      const at = Object.fromEntries(Object.entries(anchorsAt(0, e)).map(([id, q]) => [id, px(q)]));
      const list = layoutNumbers(
        ciclo.parts,
        shapes,
        at,
        ([a, b]) => a < 27 || b < 60 || a > w - 27 || b > h - 60,
      );
      expect(list.length, `${w}, ${e}`).toBe(ciclo.parts.length);
      for (const a of list)
        for (const b of list)
          if (a !== b) expect(numbersClash(a, b), `${w}, ${e}: ${a.n} × ${b.n}`).toBe(false);
    }
  });
});
