import type { PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import { box, disc, join, minus, revolve, ring, solid, sweep, type Corner, type Profile } from "../ring";

/**
 * Contornos da pistola genérica em corte, em "u" de desenho. Proporções
 * inventadas, escolhidas só para o desenho ficar legível: nada aqui é medida
 * de um objeto real. Boca do cano para a esquerda; o eixo do cano é y = 0 e
 * y cresce para baixo. Tudo na pose da etapa 1.
 */

/** Pontos e cursos que o roteiro e o desenho dividem, em "u". */
export const G = {
  /** face da culatra: onde o fundo do estojo encosta */
  breech: 210,
  /** curso inteiro do ferrolho */
  travel: 92,
  /** fração do curso com ferrolho e cano presos */
  locked: 0.12,
  /** fração do curso em que o cano para, já destravado */
  freed: 0.17,
  /** quanto a culatra do cano baixa */
  drop: 7,
  /** centro em torno do qual o cano inclina (junto da boca) */
  muzzle: [6, 0] as Vec2,
  hammer: [341, 42] as Vec2,
  sear: [321, 86] as Vec2,
  trigger: [180, 80] as Vec2,
  /** pino que liga o gatilho à barra, na pose solta */
  link: [184.5, 65] as Vec2,
  extractor: [240, -15] as Vec2,
  /** ponta do ejetor */
  ejector: 288.2,
  /** primeira cápsula da pilha: centro da base, com o ferrolho por cima */
  pile: [285.3, 31.6] as Vec2,
  /** distância entre duas cápsulas da pilha */
  pitch: 22,
  /** quanto a pilha sobe quando o ferrolho sai de cima */
  rise: 6.6,
  /** inclinação do carregador: u em x por u em y */
  lean: 0.1763,
  roundTilt: 1.5,
  /** comprimento do estojo e da cápsula */
  caseLength: 38,
  roundLength: 58,
  /** curso do percussor */
  strike: 5,
  /** mola recuperadora: faces de apoio na pose da etapa 1 */
  springFront: 13.5,
  springRear: 132,
  springAxis: 34,
  /** mola do cão: onde a haste prende no cão e o fundo do canal */
  strut: [350, 43] as Vec2,
  seat: [331, 167] as Vec2,
} as const;

/** x da borda do carregador numa altura y (a inclinação do cabo) */
const lean = (x: number, y: number) => x + G.lean * (y - 34);
const MAG = { front: 222.5, rear: 291.5, wall: 3.5 };

/* ---------- ferrolho ---------- */

const SLIDE_TOP = -33;
const sights = (): PolyWithHoles[] =>
  join(
    solid([
      [13, -32, 0],
      [15, -39.5, 1],
      [20, -39.5, 1],
      [25, -32, 0],
    ]),
    solid([
      [300, -32, 0],
      [304, -40, 1],
      [314, -40, 1],
      [320, -32, 0],
    ]),
  );

const slideBlock = join(
  solid([
    [0, SLIDE_TOP, 5],
    [148, SLIDE_TOP, 1],
    [148, -21.5, 0.8],
    [13, -21.5, 3],
    [13, 44, 1],
    [0, 44, 3],
  ]),
  solid([
    [210, SLIDE_TOP, 1],
    [330, SLIDE_TOP, 5],
    [330, 19.5, 5],
    [210, 19.5, 1.2],
  ]),
  sights(),
);

/** O canal do percussor, como corpo vazio (o desenho mostra o fundo dele). */
export const FP_CHANNEL: Profile = [
  [209, 2.6],
  [216, 2.6],
  [216, 4.6],
  [238, 4.6],
  [238, 7.2],
  [300, 7.2],
  [300, 4.4],
  [331, 4.4],
];

export const slideCut = minus(
  slideBlock,
  box(-1, -17, 14, 17, 0),
  box(-1, G.springAxis - 3.7, 14, G.springAxis + 3.7, 0),
  revolve(FP_CHANNEL),
  // rasgo do ejetor, aberto na face da culatra
  solid([
    [208, 10.5, 0],
    [298.5, 10.5, 1],
    [298.5, 15.5, 1],
    [208, 15.5, 0],
  ]),
  // alojamento do extrator
  solid([
    [208, -21.5, 0],
    [261, -23, 1.5],
    [261, -10, 1.5],
    [232, -9, 1],
    [208, -3.4, 0],
  ]),
  // rebaixo onde o ressalto da barra descansa
  solid([
    [301.4, 21, 0],
    [303.2, 13.4, 0.8],
    [317, 13.4, 1],
    [317.5, 21, 0],
  ]),
);

/** Parede do fundo do ferrolho, atrás do corte. */
export const slideBack = solid([
  [3, -31, 3],
  [148, -31, 1],
  [150, -13, 4],
  [209, -13, 4],
  [212, -31, 1],
  [328, -31, 4],
  [328, 19, 1],
  [13, 19, 1],
  [13, 43, 1],
  [3, 43, 2],
]);

/** Por fora: a silhueta inteira, com a janela de ejeção aberta em cima. */
export const slideOut = minus(
  join(
    solid([
      [0, SLIDE_TOP, 5],
      [330, SLIDE_TOP, 5],
      [330, 24, 3],
      [18, 24, 3],
      [14, 44, 2],
      [0, 44, 3],
    ]),
    sights(),
  ),
  solid([
    [149, -40, 0],
    [149, -4, 4],
    [213, -4, 4],
    [213, -40, 0],
  ]),
);

/* ---------- cano ---------- */

/** Eixo do pino da armação e o rasgo do cano que passa nele (o came que destrava). */
export const CAM_PIN: Vec2 = [184, 36];
const camRun = G.travel * G.locked;
const camEnd = G.travel * G.freed;
const camDrop = (G.drop * (CAM_PIN[0] - camEnd - G.muzzle[0])) / (G.breech - G.muzzle[0]);
export const camSlot = sweep(
  [CAM_PIN, [CAM_PIN[0] - camRun, CAM_PIN[1]], [CAM_PIN[0] - camEnd - 0.4, CAM_PIN[1] - camDrop]],
  4.5,
);

export const barrelCut = minus(
  join(
    solid([
      [-4, -16.4, 2],
      [16, -16.4, 2],
      [20, -13.4, 2],
      [143, -13.4, 4],
      [149, -18, 1],
      [149, -26, 1.5],
      [210, -26, 1],
      [210, -18.2, 0.5],
      [200, -18.2, 1],
      [200, -10.8, 0.5],
      [172.4, -10.8, 0.3],
      [170, -9.1, 0.3],
      [-2, -9.1, 0.3],
      [-4, -11, 0.3],
    ]),
    solid([
      [-4, 11, 0.3],
      [-2, 9.1, 0.3],
      [170, 9.1, 0.3],
      [172.4, 10.8, 0.3],
      [197, 10.8, 3],
      [208, 20, 1],
      [208, 24, 2],
      [200, 30, 1],
      [200, 46.5, 3],
      [157, 46.5, 3],
      [154, 22, 2],
      [143, 13.4, 4],
      [20, 13.4, 2],
      [16, 16.4, 2],
      [-4, 16.4, 2],
    ]),
  ),
  camSlot,
);

/** O lado de dentro do cano: alma e câmara. */
export const BORE: Profile = [
  [-4, 11],
  [-2, 9.1],
  [170, 9.1],
  [172.4, 10.8],
  [209.6, 10.8],
];

/** Atrás do rasgo do came: a outra metade do ressalto. */
export const lugBack = box(156, 20, 199, 45, 3);

/** Por fora: o cano inteiro e o bloco da câmara, que aparece na janela. */
export const TUBE: Profile = [
  [-4, 15],
  [-2.6, 16.4],
  [16, 16.4],
  [20, 13.4],
  [150, 13.4],
];
export const hoodOut = box(149, -26, 210, 12, 1.5);
export const barrelOut = join(revolve(TUBE), hoodOut);

/* ---------- armação ---------- */

const body = (top: number) =>
  solid([
    [14, top, 1],
    [14, 49, 4],
    [21, 56, 6],
    [118, 56, 12],
    [134, 66, 8],
    [141, 84, 8],
    [143, 116, 16],
    [158, 137, 14],
    [198, 137, 16],
    [221, 122, 8],
    [236, 200, 3],
    [366, 200, 3],
    [354, 114, 20],
    [355, 90, 16],
    [365, 73, 12],
    [391, 67, 3],
    [391, 61, 3],
    [366, 57, 10],
    [353, 33, 8],
    [350, top, 1],
  ]);
const silhouette = body(25);

const guardWindow = solid([
  [151, 86, 4],
  [213, 86, 5],
  [216, 114, 12],
  [203, 129, 12],
  [163, 129, 14],
  [152, 112, 14],
]);

/** Corredor do carregador, com a folga. */
const well = (y0: number, y1: number, gap = 1): PolyWithHoles[] =>
  solid(
    [
      [lean(MAG.front, y0) - gap, y0],
      [lean(MAG.rear, y0) + gap, y0],
      [lean(MAG.rear, y1) + gap, y1],
      [lean(MAG.front, y1) - gap, y1],
    ],
    0,
  );

/** Centro do canal da mola do cão numa altura y. */
const channel = (y: number) =>
  G.strut[0] + ((G.seat[0] - G.strut[0]) * (y - G.strut[1])) / (G.seat[1] - G.strut[1]);

/** O lado de trás: sobe até debaixo do ferrolho. */
export const frameBack = minus(body(18.6), guardWindow);

export const frameCut = minus(
  minus(silhouette, guardWindow),
  // túnel da mola recuperadora, aberto em cima e na frente
  solid([
    [8, 20, 0],
    [137, 20, 0],
    [137, 47, 2],
    [8, 47, 0],
  ]),
  // vão do ressalto do cano
  solid([
    [146, 20, 0],
    [240, 20, 0],
    [240, 39, 0],
    [216, 39, 2],
    [216, 53.5, 3],
    [146, 53.5, 3],
  ]),
  // vão do gatilho
  solid([
    [157, 58.6, 4],
    [209, 58.6, 4],
    [209, 92, 0],
    [157, 92, 0],
  ]),
  well(20, 230),
  // vão do cão e do retém
  solid([
    [288, 20, 0],
    [370, 20, 0],
    [370, 48, 0],
    [361.5, 54, 8],
    [357, 72, 8],
    [350.6, 90, 4],
    [349, 104, 0],
    [319, 104, 2],
    [lean(MAG.rear, 101) + 0.5, 101, 0],
    [lean(MAG.rear, 20) + 0.5, 20, 0],
  ]),
  // canal da mola do cão
  solid([
    [channel(90) - 7.4, 90, 0],
    [channel(90) + 7.4, 90, 0],
    [channel(168) + 7.4, 168, 2],
    [channel(168) - 7.4, 168, 2],
  ]),
);

export const frameOut = minus(silhouette, guardWindow);

/** Placa do cabo: por fora, inteira; no corte, só o pé dela fica, com a borda quebrada. */
const panel = solid([
  [232, 108, 10],
  [330, 84, 18],
  [338, 112, 20],
  [351, 192, 8],
  [244, 192, 8],
]);
export const panelOut = panel;
const jagged: Corner[] = [
  [225, 172, 0],
  [249, 169, 2],
  [263, 173, 2],
  [281, 167.5, 2],
  [298, 172.5, 2],
  [314, 168, 2],
  [331, 173, 2],
  [365, 169, 0],
];
const belowBreak = solid([...jagged, [380, 230, 0], [220, 230, 0]]);
export const panelCut = minus(panel, minus(box(200, 60, 400, 220, 0), belowBreak));
/** O pé do cabo que o corte não alcançou: superfície inteira, por cima de tudo. */
export const gripFoot = minus(silhouette, minus(box(0, 0, 420, 220, 0), belowBreak));

/* ---------- mola recuperadora e haste-guia ---------- */

export const ROD: Profile = [
  [2, 2],
  [3, 3],
  [132, 3],
  [132, 8],
  [136.4, 8],
];

/* ---------- extrator e ejetor ---------- */

export const extractor = solid([
  [203.4, -17.8, 1],
  [226, -19, 2],
  [258, -20, 2],
  [258, -13, 2],
  [226, -11.5, 3],
  [211.5, -11.6, 0.5],
  [206.6, -11.6, 0.3],
  [206.4, -8.2, 0.4],
  [203.6, -8.6, 0.4],
]);

export const ejector = solid([
  [G.ejector, 11.2, 0.6],
  [302, 11.2, 2],
  [303.6, 48, 3],
  [295.6, 48.6, 3],
  [295.5, 17, 2],
  [G.ejector, 14.8, 0.6],
]);

/* ---------- percussor ---------- */

export const PIN: Profile = [
  [211, 0.9],
  [212, 1.7],
  [223, 1.7],
  [225, 3.9],
  [286, 3.9],
  [286, 6.4],
  [292, 6.4],
  [292, 3.9],
  [334, 3.9],
  [335, 2.9],
];
/** apoios da mola do percussor: degrau do canal e gola do percussor */
export const PIN_SPRING = { front: 238.6, rear: 286 };

/* ---------- cão, retém, barra e gatilho ---------- */

const [hx, hy] = G.hammer;
const at = (c: Vec2, pts: readonly Corner[]): Corner[] => pts.map(([x, y, r]) => [c[0] + x, c[1] + y, r]);

const wedge = (r: number, a0: number, a1: number): Corner[] => {
  const out: Corner[] = [[0, 0, 0]];
  for (let i = 0; i <= 10; i++) {
    const a = ((a0 + ((a1 - a0) * i) / 10) * Math.PI) / 180;
    out.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
  }
  return out;
};

export const hammer = minus(
  join(
    solid(
      at(G.hammer, [
        [-11, -24, 4],
        [-11, -52, 2],
        [-5, -56, 5],
        [6, -57, 12],
        [15, -62, 9],
        [26, -62.5, 2.6],
        [26.5, -57.5, 2.6],
        [17, -52.5, 12],
        [8, -41, 16],
        [5, -26, 20],
        [15, -9, 10],
        [0, 8, 0],
        [-16, -7, 8],
      ]),
    ),
    // o dente armado: o ressalto é mais fundo depois do entalhe
    minus(disc(hx, hy, 18, 72), minus(solid(at(G.hammer, wedge(30, 30, 119)), 0), disc(hx, hy, 12.6, 72))),
  ),
  disc(hx, hy, 4, 32),
);

export const sear = join(
  disc(G.sear[0], G.sear[1], 6, 40),
  solid([
    [315.2, 85, 0],
    [326.8, 87, 0],
    [328.4, 62, 8],
    [329.8, 47, 0.6],
    [328.6, 43.4, 0.5],
    [324.4, 45.4, 1],
    [320.6, 62, 8],
  ]),
  disc(322.6, 68, 3.5, 24),
);

export const bar = join(
  disc(G.link[0], G.link[1], 5.5, 32),
  solid([
    [183, 61, 2],
    [300, 69.5, 4],
    [309, 62, 2],
    [309, 14.8, 1.5],
    [315, 14.8, 1.5],
    [315, 72, 3],
    [325.8, 74, 0.5],
    [326.8, 68.4, 0.8],
    [332.4, 68.4, 1.2],
    [332.4, 80, 2],
    [300, 77.5, 6],
    [183, 69, 2],
  ]),
);

const [tx, ty] = G.trigger;
export const trigger = minus(
  join(
    disc(tx, ty, 7.5, 40),
    solid(
      at(G.trigger, [
        [-7.5, 0, 0],
        [-10, 12, 16],
        [-7.5, 28, 22],
        [-13.5, 43, 2.2],
        [-6.5, 45.5, 3],
        [2.4, 32, 18],
        [3.4, 14, 16],
        [7.5, 0, 0],
      ]),
    ),
    solid(
      at(G.trigger, [
        [-5, 0, 0],
        [0, -15, 0],
        [9, -15, 0],
        [6, 2, 0],
      ]),
    ),
    disc(G.link[0], G.link[1], 5, 32),
  ),
  disc(tx, ty, 2.4, 24),
);

/* ---------- carregador ---------- */

const side = (x0: number, x1: number, y0: number, y1: number): PolyWithHoles[] =>
  solid(
    [
      [lean(x0, y0), y0],
      [lean(x1, y0), y0],
      [lean(x1, y1), y1],
      [lean(x0, y1), y1],
    ],
    0.8,
  );
export const MAG_FLOOR = 200.8;
/** O fundo do carregador: aparece embaixo do cabo. */
export const magazineFloor = solid([
  [lean(MAG.front, 200) - 5, MAG_FLOOR, 1],
  [lean(MAG.rear, 200) + 4, MAG_FLOOR, 1],
  [lean(MAG.rear, 208) + 4, 209.5, 2.5],
  [lean(MAG.front, 208) - 7, 209.5, 3],
]);
export const magazineCut = join(
  side(MAG.front, MAG.front + MAG.wall, 41, MAG_FLOOR + 2),
  side(MAG.rear - MAG.wall, MAG.rear, 24, MAG_FLOOR + 2),
  magazineFloor,
);
export const magazineBack = solid([
  [lean(MAG.front + 1, 41), 41, 1],
  [lean(MAG.rear - 20, 24), 27, 6],
  [lean(MAG.rear - 1, 24), 24, 1],
  [lean(MAG.rear - 1, 200), 200, 0],
  [lean(MAG.front + 1, 200), 200, 0],
]);
/** Mesa do carregador, na pose da pilha cheia. */
const FY = G.pile[1] + 3 * G.pitch + 11.2;
export const FOLLOWER_FLOOR = FY + 8;
export const follower = solid([
  [lean(MAG.front + 5, FY), FY - 0.6, 1.5],
  [lean(MAG.rear - 5, FY), FY + 0.6, 1.5],
  [lean(MAG.rear - 5, FY + 17), FY + 17, 1],
  [lean(MAG.rear - 11, FY + 17), FY + 17, 1],
  [lean(MAG.rear - 12, FY + 8), FY + 8, 2],
  [lean(MAG.front + 12, FY + 8), FY + 8, 2],
  [lean(MAG.front + 11, FY + 17), FY + 17, 1],
  [lean(MAG.front + 5, FY + 17), FY + 17, 1],
]);

/* ---------- cápsula (local: centro da base na origem, bala para -x) ---------- */

const caseHalf = (s: 1 | -1): PolyWithHoles[] =>
  solid(
    [
      [0, s * 3.7, 0.4],
      [0, s * 10.5, 0.8],
      [-3, s * 10.5, 0.6],
      [-3.6, s * 7.9, 0.5],
      [-6.4, s * 7.9, 0.5],
      [-7.6, s * 10.5, 0.8],
      [-38, s * 10.5, 0.5],
      [-38, s * 8.7, 0.3],
      [-10, s * 8.7, 2.5],
      [-7.5, s * 1.1, 0.4],
      [-4.2, s * 1.1, 0.3],
      [-4.2, s * 3.7, 0.3],
    ],
    0.5,
  );
export const caseCut = join(caseHalf(-1), caseHalf(1));
/** O estojo por dentro (o fundo visto pelo corte). */
export const CASE_INSIDE: Profile = [
  [-38, 8.7],
  [-9, 8.7],
  [-7.5, 7],
];
/** Silhueta inteira do estojo, com o sulco do aro. */
export const CASE: Profile = [
  [-38, 10.2],
  [-37.6, 10.5],
  [-7.6, 10.5],
  [-6.4, 7.9],
  [-3.6, 7.9],
  [-3, 10.5],
  [-0.6, 10.5],
  [0, 10],
];
export const caseShell = revolve(CASE);
export const primer = box(-4, -3.5, 0.2, 3.5, 0.8);
export const BULLET: Profile = [
  [-58, 1.6],
  [-57.4, 3.2],
  [-55.6, 5],
  [-52, 7],
  [-47.5, 8.2],
  [-43, 8.6],
  [-26.6, 8.6],
  [-26, 8],
];
export const bullet = revolve(BULLET);
export const roundShell = join(caseShell, bullet);

/* ---------- mira do dedo e enquadramento ---------- */

/** Caixa da pistola inteira na pose da etapa 1: x, y, largura, altura. */
export const BOUNDS = [-4, -40, 395, 249] as const;

export { ring };
