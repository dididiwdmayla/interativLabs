import type { Vec2 } from "@/geometry/vec";
import type { Values } from "../types";
import { CAM_HAMMER, FEED_PATH, SEAR_RIDE } from "./paths";
import { G, FOLLOWER_FLOOR, MAG_FLOOR, PIN_SPRING } from "./shapes";

/**
 * Do roteiro à pose: cada trilha é um gesto (o dedo, o ferrolho, a bala) e o
 * resto sai por encosto, para nada atravessar nada em nenhum instante. Puro:
 * só números, sem DOM.
 */

export type TrackId =
  | "trigger"
  | "hammer"
  | "pin"
  | "bullet"
  | "pressure"
  | "charge"
  | "slide"
  | "ejectX"
  | "ejectY"
  | "ejectR"
  | "ejected"
  | "rise"
  | "feed"
  | "claw"
  | "hold"
  | "reload";

/** Posição de um corpo: deslocamento em u e giro em graus em torno do centro dele. */
export interface Pose {
  x: number;
  y: number;
  r: number;
}

export type BodyId =
  | "slide"
  | "barrel"
  | "case"
  | "bullet"
  | "round"
  | "pile"
  | "pin"
  | "extractor"
  | "hammer"
  | "sear"
  | "bar"
  | "trigger";

export interface CicloPose {
  body: Record<BodyId, Pose>;
  /** comprimento das molas, u */
  springs: { recoil: number; pin: number; hammer: number; magazine: number };
  /** a haste da mola do cão: ponta presa no cão */
  strut: Vec2;
  /** bala a caminho (fora do estojo) */
  fired: boolean;
}

/** Centro de giro de cada corpo, na pose da etapa 1 (a cápsula gira na base). */
export const PIVOT: Record<BodyId, Vec2> = {
  slide: [0, 0],
  barrel: G.muzzle,
  case: [0, 0],
  bullet: [0, 0],
  round: [0, 0],
  pile: [0, 0],
  pin: [0, 0],
  extractor: G.extractor,
  hammer: G.hammer,
  sear: G.sear,
  bar: G.link,
  trigger: G.trigger,
};

const RAD = Math.PI / 180;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Interpola uma tabela (x crescente) de linhas de números. */
function table(rows: readonly (readonly number[])[], x: number): number[] {
  const first = rows[0]!;
  const last = rows[rows.length - 1]!;
  if (x <= first[0]!) return [...first];
  if (x >= last[0]!) return [...last];
  let i = 1;
  while (rows[i]![0]! < x) i++;
  const a = rows[i - 1]!;
  const b = rows[i]!;
  const k = (x - a[0]!) / (b[0]! - a[0]!);
  return a.map((v, j) => lerp(v, b[j]!, k));
}

export const apply = (p: Pose, c: Vec2, q: Vec2): Vec2 => {
  const s = Math.sin(p.r * RAD);
  const k = Math.cos(p.r * RAD);
  const dx = q[0] - c[0];
  const dy = q[1] - c[1];
  return [c[0] + p.x + dx * k - dy * s, c[1] + p.y + dx * s + dy * k];
};

/** Ângulos do cão: solto, armado (no dente do retém). */
export const COCKED = 54;
/** Giro do gatilho puxado até o fim. */
export const PULL = 20.5;
const SEAR_RELEASED = -14.5;
/** Quanto o ferrolho baixa a barra para ela largar o retém. */
export const BAR_DOWN = 5.6;

/** O cano: vai com o ferrolho até parar; no fim do curso dele, a culatra baixa. */
export function barrelAt(slide: number): { pose: Pose; drop: number; tilt: number } {
  const x = Math.min(slide, G.freed) * G.travel;
  const k = clamp01((slide - G.locked) / (G.freed - G.locked));
  const drop = G.drop * k;
  const tilt = Math.asin(drop / (G.breech - G.muzzle[0])) / RAD;
  return { pose: { x, y: 0, r: tilt }, drop, tilt };
}

export function pose(v: Values<TrackId>): CicloPose {
  const s = v.slide * G.travel;
  const face = G.breech + s;
  const barrel = barrelAt(v.slide);

  // gatilho → barra → retém
  const a = v.trigger * PULL;
  const trigger: Pose = { x: 0, y: 0, r: -a };
  const link = apply(trigger, G.trigger, G.link);
  const pull = G.link[0] - link[0];
  // o ferrolho recuado empurra o ressalto da barra para baixo; a barra só volta
  // a subir com o ferrolho fechado e o gatilho solto
  const down = BAR_DOWN * Math.max(clamp01(s / 1.9), v.hold);
  const bar: Pose = {
    x: link[0] - G.link[0],
    y: link[1] - G.link[1],
    r: Math.atan2(down, 310 - G.link[0]) / RAD,
  };

  // cão: cai pelo roteiro e é empurrado de volta pelo ferrolho
  const [, cam, press] = table(CAM_HAMMER, s) as [number, number, number];
  const h = Math.max(v.hammer, cam);

  // retém: a barra o tira do dente; solto dela, a mola o encosta no cão
  const reach = Math.min(1, pull / 5.5);
  const byBar = SEAR_RELEASED * reach * (1 - clamp01(down / BAR_DOWN));
  const byHammer = table(SEAR_RIDE, h)[1]!;
  const sear = Math.min(byBar, byHammer);

  // percussor: empurrado pelo cão; volta pela mola assim que o cão se afasta
  const pin = -Math.min(v.pin * G.strike, press);

  // estojo: preso na culatra até o ejetor; na câmara, segue o eixo do cano
  const out = Math.min(face, G.ejector) - (G.breech + barrel.pose.x);
  const inside = Math.min(out, G.caseLength);
  const seated: Pose = {
    x: Math.min(face, G.ejector),
    y: barrel.drop + inside * Math.sin(barrel.tilt * RAD),
    r: barrel.tilt,
  };
  const spent: Pose = { x: seated.x + v.ejectX, y: seated.y + v.ejectY, r: seated.r + v.ejectR };

  const fired = v.bullet > 0;
  const bullet: Pose = fired ? { x: G.breech - v.bullet, y: 0, r: 0 } : { ...seated };

  // pilha: sobe ao longo do carregador
  const up = v.rise;
  const pile: Pose = { x: -up * G.lean, y: -up, r: 0 };

  // a cápsula de cima da pilha, e o caminho dela até a câmara
  let round: Pose;
  const top: Pose = {
    x: G.pile[0] - Math.min(up, G.rise) * G.lean,
    y: G.pile[1] - Math.min(up, G.rise),
    r: G.roundTilt,
  };
  if (v.feed > 0 && face < top.x) {
    if (face > G.breech + G.freed * G.travel) {
      const [, y, r] = table(FEED_PATH, face) as [number, number, number];
      round = { x: face, y, r };
    } else round = { x: face, y: barrel.drop, r: barrel.tilt };
  } else round = top;

  const hook = apply({ x: 0, y: 0, r: h }, G.hammer, G.strut);
  return {
    body: {
      slide: { x: s, y: 0, r: 0 },
      barrel: barrel.pose,
      case: spent,
      bullet,
      round,
      pile,
      pin: { x: s + pin, y: 0, r: 0 },
      extractor: { x: s, y: 0, r: -Math.asin(barrel.drop / 36) / RAD + 15 * v.claw },
      hammer: { x: 0, y: 0, r: h },
      sear: { x: 0, y: 0, r: sear },
      bar,
      trigger,
    },
    springs: {
      recoil: G.springRear - G.springFront - s,
      pin: PIN_SPRING.rear - PIN_SPRING.front + pin,
      hammer: Math.hypot(G.seat[0] - hook[0], G.seat[1] - hook[1]) - STRUT,
      magazine: MAG_FLOOR - FOLLOWER_FLOOR + up,
    },
    strut: hook,
    fired,
  };
}

/** Haste rígida entre o cão e o prato da mola, u. */
export const STRUT = 62;
