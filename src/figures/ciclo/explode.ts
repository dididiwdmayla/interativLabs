import type { Vec2 } from "@/geometry/vec";
import type { PolyWithHoles } from "@/geometry/polygon";

/**
 * A vista explodida: cada grupo sai pela sua linha de centro, em trechos. Os
 * trechos de um mesmo grupo se somam: o percussor sobe com o ferrolho e só
 * depois sai por trás dele. `e` vai de 0 (montada) a 1 (toda afastada); na
 * volta, o caminho é o mesmo.
 */
interface Leg {
  by: Vec2;
  /** parte do controle em que este trecho acontece */
  from: number;
  to: number;
}

const leg = (x: number, y: number, from: number, to: number): Leg => ({ by: [x, y], from, to });
const WITH_SLIDE = leg(0, -101, 0, 0.55);
const WITH_BARREL = leg(0, -33, 0.1, 0.58);
const WITH_ROD = leg(0, -29, 0.16, 0.6);

export type GroupId =
  | "slide"
  | "pin"
  | "extractor"
  | "barrel"
  | "round"
  | "rod"
  | "spring"
  | "ejector"
  | "hammer"
  | "sear"
  | "trigger"
  | "bar"
  | "magazine"
  | "frame";

/** Por peça (o mesmo id da tabela da figura): os trechos e as folhas que vão junto. */
export const GROUPS: Record<GroupId, { legs: readonly Leg[]; sheets: readonly string[] }> = {
  slide: { legs: [WITH_SLIDE], sheets: ["slide", "slideBack"] },
  pin: { legs: [WITH_SLIDE, leg(129, 0, 0.45, 0.95)], sheets: ["pin", "pinSpring"] },
  extractor: { legs: [WITH_SLIDE, leg(16, 55, 0.5, 0.95)], sheets: ["extractor"] },
  barrel: { legs: [WITH_BARREL], sheets: ["barrel", "barrelBack"] },
  round: { legs: [WITH_BARREL, leg(78, 0, 0.45, 0.95)], sheets: ["case", "caseBack", "bullet"] },
  rod: { legs: [WITH_ROD], sheets: ["rod"] },
  spring: { legs: [WITH_ROD, leg(-137, 0, 0.45, 1)], sheets: ["spring", "springBack"] },
  ejector: { legs: [leg(48, -80, 0.4, 0.95)], sheets: ["ejector"] },
  hammer: { legs: [leg(95, 0, 0.1, 0.65)], sheets: ["hammer", "hammerSpring"] },
  sear: { legs: [leg(176, 0, 0.25, 0.85)], sheets: ["sear"] },
  trigger: { legs: [leg(-84, 8, 0.25, 0.8)], sheets: ["trigger"] },
  bar: { legs: [leg(-200, 121, 0.3, 1)], sheets: ["bar"] },
  magazine: {
    legs: [leg(33, 187, 0, 0.7)],
    sheets: ["round", "magazine", "magazineBack", "magazineSpring", "pile", "pileFresh"],
  },
  frame: { legs: [], sheets: ["frame", "frameBack", "camPin", "heads", "gripFoot"] },
};

const smooth = (k: number) => k * k * (3 - 2 * k);

/** Deslocamento de um grupo com o controle em e, u. */
export function offsetOf(id: GroupId, e: number): Vec2 {
  let x = 0;
  let y = 0;
  for (const l of GROUPS[id].legs) {
    const k = smooth(Math.min(1, Math.max(0, (e - l.from) / (l.to - l.from))));
    x += l.by[0] * k;
    y += l.by[1] * k;
  }
  return [x, y];
}

const OF_SHEET = new Map<string, GroupId>(
  (Object.keys(GROUPS) as GroupId[]).flatMap((g) => GROUPS[g].sheets.map((s) => [s, g] as const)),
);
export const groupOfSheet = (sheet: string) => OF_SHEET.get(sheet);

export const shifted = (s: readonly PolyWithHoles[], [dx, dy]: Vec2): PolyWithHoles[] =>
  dx === 0 && dy === 0
    ? [...s]
    : s.map((q) => ({
        outer: q.outer.map(([x, y]): Vec2 => [x + dx, y + dy]),
        holes: q.holes.map((h) => h.map(([x, y]): Vec2 => [x + dx, y + dy])),
      }));

/** Linhas de centro, na posição de toda afastada. Passam por trás das peças. */
export const AXES: readonly (readonly [Vec2, Vec2])[] = [
  // ferrolho, cano, haste e armação, na vertical
  [
    [72, 52],
    [72, -138],
  ],
  [
    [312, 24],
    [312, -144],
  ],
  // percussor, cano com a cápsula, mola com a haste
  [
    [200, -101],
    [474, -101],
  ],
  [
    [-18, -33],
    [300, -33],
  ],
  [
    [-134, 5],
    [146, 5],
  ],
  // carregador
  [
    [262, 62],
    [323, 408],
  ],
  // cão, retém, gatilho, barra
  [
    [341, 42],
    [474, 42],
  ],
  [
    [321, 86],
    [508, 86],
  ],
  [
    [180, 80],
    [84, 89],
  ],
  [
    [184, 65],
    [-26, 192],
  ],
];

/** Caixa de tudo afastado, u. */
export const EXPLODED = [-130, -146, 642, 548] as const;
