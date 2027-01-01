import type { FigureNodes } from "../art/nodes";
import { sample } from "../timeline";
import { COILS } from "./art";
import { ciclo } from "./figure";
import { pose, type Pose } from "./rig";
import { FOLLOWER_FLOOR, G, MAG_FLOOR } from "./shapes";

/** Do instante aos nós: por quadro só `transform`, `opacity` e o desenho das molas. */

const f = (n: number) => n.toFixed(2);

export function writeCiclo(nodes: FigureNodes, t: number): void {
  const v = sample(ciclo, t);
  const p = pose(v);
  const b = p.body;
  const put = (id: string, q: Pose) => nodes.sheet(id, q);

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
  for (const id of ["case", "caseBack"]) nodes.opacity(id, spent);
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
}
