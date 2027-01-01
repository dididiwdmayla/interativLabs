import type { FigureNodes } from "../art/nodes";
import type { FigureState } from "../view";
import { effectAt, sample } from "../timeline";
import { COILS } from "./art";
import { groupOfSheet, offsetOf } from "./explode";
import { ciclo } from "./figure";
import { FORCES, strength } from "./forces";
import { pose, type Pose } from "./rig";
import { FOLLOWER_FLOOR, G, MAG_FLOOR } from "./shapes";

/** Do instante aos nós: por quadro só `transform`, `opacity` e o desenho das molas. */

const f = (n: number) => n.toFixed(2);

/** Folhas que só saem do lugar na explodida. */
const STILL = [
  "springBack",
  "rod",
  "spring",
  "ejector",
  "hammerSpring",
  "magazine",
  "magazineBack",
  "magazineSpring",
  "pileFresh",
];
const HOME: Pose = { x: 0, y: 0, r: 0 };

export function writeCiclo(nodes: FigureNodes, t: number, state: FigureState): void {
  const v = sample(ciclo, t);
  const p = pose(v);
  const b = p.body;
  // na explodida, cada folha leva o deslocamento do grupo dela
  const e = state.explode;
  const put = (id: string, q: Pose) => {
    const g = e > 0 ? groupOfSheet(id) : undefined;
    if (!g) return nodes.sheet(id, q);
    const [dx, dy] = offsetOf(g, e);
    nodes.sheet(id, { x: q.x + dx, y: q.y + dy, r: q.r });
  };

  for (const id of ["slide", "slideBack", "pinSpring"]) put(id, b.slide);
  for (const id of ["barrel", "barrelBack", "gas"]) put(id, b.barrel);
  for (const id of [
    "extractor",
    "hammer",
    "sear",
    "bar",
    "trigger",
    "pin",
    "bullet",
    "round",
    "pile",
  ] as const)
    put(id, b[id]);
  put("case", b.case);
  put("caseBack", b.case);
  for (const id of STILL) put(id, HOME);
  nodes.opacity("axes", Math.max(0, (e - 0.25) / 0.75));
  // por fora
  put("slideOut", b.slide);
  put("barrelOut", b.barrel);
  put("caseOut", b.case);
  put("roundOut", b.round);

  // a luz não gira com a peça: a sombra é desvirada dentro da folha
  const unspin = (id: string, r: number) => {
    const a = (r * Math.PI) / 180;
    const d = 2.5 / nodes.fit;
    const dx = d * (Math.cos(a) + Math.sin(a)) - d;
    const dy = d * (Math.cos(a) - Math.sin(a)) - d;
    nodes.group(id, `translate(${f(dx)} ${f(dy)})`);
  };
  unspin("hammerLit", b.hammer.r);
  unspin("caseLit", b.case.r);

  // molas
  const s = b.slide.x;
  nodes.group("recoilAt", `translate(${f(G.springFront + s)} ${G.springAxis})`);
  nodes.group("recoilAtBack", `translate(${f(G.springFront + s)} ${G.springAxis})`);
  nodes.coil("coil-recoil", COILS.recoil, p.springs.recoil);
  nodes.coil("coil-recoil-back", COILS.recoil, p.springs.recoil);
  nodes.coil("coil-pin", COILS.pin, p.springs.pin);
  nodes.coil("coil-hammer", COILS.hammer, p.springs.hammer);
  const yTop = FOLLOWER_FLOOR + b.pile.y;
  const mid = (y: number) => 257 + G.lean * (y - 34);
  const angle = (Math.atan2(MAG_FLOOR - yTop, mid(MAG_FLOOR) - mid(yTop)) * 180) / Math.PI;
  nodes.group("magazineSpringAt", `translate(${f(mid(yTop))} ${f(yTop)}) rotate(${f(angle)})`);
  nodes.coil("coil-magazine", COILS.magazine, p.springs.magazine);
  const strut = (Math.atan2(G.seat[1] - p.strut[1], G.seat[0] - p.strut[0]) * 180) / Math.PI;
  nodes.group("strutAt", `translate(${f(p.strut[0])} ${f(p.strut[1])}) rotate(${f(strut)})`);

  // quem está em cena
  const fresh = v.reload;
  nodes.opacity("pile", 1 - fresh);
  nodes.opacity("pileFresh", fresh);
  const spent = t < 9.6 ? v.ejected : 0;
  for (const id of ["case", "caseBack", "caseOut"]) nodes.opacity(id, spent);
  nodes.opacity("bullet", p.fired ? (v.bullet > 600 ? 0 : 1) : t < 9.6 ? 1 : 0);
  nodes.opacity("charge", v.charge);
  nodes.opacity("dent", v.pin > 0.9 || t > 2.8 ? 1 : 0);

  // gás: uma faixa presa atrás da bala; a pressão escolhe a densidade
  const q = v.pressure;
  nodes.group("gasBand", `translate(${f(Math.max(-14, G.breech - v.bullet - 25.6 - b.barrel.x))} 0)`);
  const ramp = (a: number, c: number) => Math.min(1, Math.max(0, (q - a) / (c - a)));
  nodes.opacity("gas1", ramp(0, 0.12));
  nodes.opacity("gas2", ramp(0.15, 0.45));
  nodes.opacity("gas3", ramp(0.4, 0.8));

  // efeitos: cada um é uma folha com transform e opacidade
  const fx = (id: string, at: (k: number) => { x?: number; y?: number; s: number; o: number }) => {
    const k = effectAt(ciclo, id, t);
    nodes.opacity(id, k === null ? 0 : at(k).o);
    if (k === null) return;
    const e = at(k);
    nodes.sheet(id, { x: e.x ?? 0, y: e.y ?? 0 }, e.s);
  };
  fx("spark", (k) => ({ s: 0.5 + 0.7 * Math.sqrt(k), o: 1 - k * k }));
  fx("flash", (k) => ({
    x: b.barrel.x,
    s: 0.5 + 0.6 * Math.sqrt(k),
    o: k < 0.15 ? k / 0.15 : (1 - k) / 0.85,
  }));
  fx("exhaust", (k) => ({
    x: b.barrel.x,
    s: 0.35 + 0.75 * (1 - (1 - k) ** 3),
    o: k < 0.1 ? k / 0.1 : 1 - ((k - 0.1) / 0.9) ** 1.5,
  }));
  // a fumaça nasce devagar, sobe freando e se desfaz
  const rise = (k: number, h: number, peak: number) => ({
    y: -h * (1 - (1 - k) ** 1.7),
    s: 0.55 + 0.6 * Math.sqrt(k),
    o: peak * Math.min(1, k / 0.18) * (1 - Math.max(0, (k - 0.3) / 0.7)) ** 1.4,
  });
  fx("smoke-muzzle", (k) => ({ x: b.barrel.x - 30 * k, ...rise(k, 12, 0.85) }));
  fx("smoke-port", (k) => ({ x: 30 * k, ...rise(k, 12, 0.72) }));

  for (const q of FORCES) {
    const id = `force-${q.id}`;
    const o = state.forces ? strength(q.when, t) : 0;
    nodes.opacity(id, o);
    if (o > 0) put(id, q.on(p));
  }
}
