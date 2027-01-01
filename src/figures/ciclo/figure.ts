import type { Figure, Track } from "../types";
import type { TrackId } from "./rig";
import { COCKED } from "./rig";
import { G } from "./shapes";

/**
 * "O ciclo de uma pistola": o roteiro. Uma pistola genérica, com proporções
 * inventadas; a ordem dos acontecimentos, não um projeto.
 */

/** s: a bala sai do cano (70% da etapa do recuo travado) */
export const BULLET_OUT = 5.04;
/** s: o estojo bate no ejetor */
export const EJECT = 8.33;
/** s: o dente do cano solta o ferrolho */
export const UNLOCK = 5.4;
/** s: corte de opacidade em que a pilha volta a encher */
export const RELOAD = 0.18;
export const DURATION = 14;

const tracks: Record<TrackId, Track> = {
  // o dedo: folga, peso crescendo, o dente solta; segura; solta no fim
  trigger: [
    [0, 0],
    [1, 0],
    [1.55, 0.34, "inOut"],
    [2.05, 0.62, "inOut"],
    [2.36, 1, "in"],
    [12.75, 1],
    [13.3, 0, "inOut"],
    [14, 0],
  ],
  // giro do cão pelo roteiro (o do ferrolho entra por encosto, no rig)
  hammer: [
    [0, COCKED],
    [2.4, COCKED],
    [2.74, 9, "in"],
    [2.78, 0, "linear"],
    [7.2, 0],
    [8.5, COCKED, "inOut"],
    [14, COCKED],
  ],
  pin: [
    [0, 0],
    [2.74, 0],
    [2.78, 1, "linear"],
    [9, 1],
    [9.4, 0],
    [14, 0],
  ],
  // distância da base da bala à face da culatra; zero enquanto ela está no estojo
  bullet: [
    [0, 0],
    [3.08, 0],
    [4.2, 84, [0.55, 0, 0.8, 0.65]],
    [BULLET_OUT, 240.6, [0.3, 0.27, 0.7, 0.66]],
    [5.34, 620, "linear"],
    [11, 620],
    [11.001, 0, "hold"],
    [14, 0],
  ],
  pressure: [
    [0, 0],
    [2.96, 0],
    [3.22, 1, [0.2, 0.7, 0.4, 1]],
    [3.5, 0.94, "smooth"],
    [4.2, 0.62, "smooth"],
    [BULLET_OUT, 0.34, "smooth"],
    [5.2, 0.1, "out"],
    [5.75, 0, "out"],
    [14, 0],
  ],
  // a carga dentro do estojo: acesa de trás para a frente
  charge: [
    [0, 1],
    [2.94, 1],
    [3.3, 0, "inOut"],
    [14, 0],
  ],
  // recuo seco, tranco no fim do curso, volta acelerando pela mola, batida no fecho
  slide: [
    [0, 0],
    [4.2, 0],
    [5.4, G.locked, [0.5, 0, 0.85, 0.7]],
    [6.6, 0.24, "smooth"],
    [7.5, 0.56, "smooth"],
    [EJECT, 0.853, "smooth"],
    [8.62, 1, "linear"],
    [8.72, 0.975, "out"],
    [8.84, 1, "in"],
    [9.6, 1],
    [10.15, 0.86, "in"],
    [10.35, 0.81, "linear"],
    [11.2, 0.48, "smooth"],
    [12, G.freed, [0.35, 0.3, 0.75, 0.8]],
    [12.32, 0, [0.3, 0.25, 0.8, 0.7]],
    [14, 0],
  ],
  // o estojo depois do ejetor: gira preso na garra, solta e voa
  ejectX: [
    [0, 0],
    [EJECT, 0],
    [8.46, 1, "linear"],
    [8.7, -4, "smooth"],
    [9.1, 34, "smooth"],
    [9.6, 150, "smooth"],
    [14, 150],
  ],
  ejectY: [
    [0, 0],
    [EJECT, 0],
    [8.46, -2, "in"],
    [8.7, -34, "smooth"],
    [9.1, -140, "smooth"],
    [9.6, -230, "smooth"],
    [14, -230],
  ],
  ejectR: [
    [0, 0],
    [EJECT, 0],
    [8.46, 22, "in"],
    [8.7, 74, "smooth"],
    [9.1, 250, "smooth"],
    [9.6, 470, "smooth"],
    [14, 470],
  ],
  // a garra cede quando o aro escapa dela
  claw: [
    [0, 0],
    [EJECT, 0],
    [8.48, 1, "out"],
    [8.75, 0, "inOut"],
    [14, 0],
  ],
  // 1 enquanto o estojo usado ainda está em cena
  ejected: [
    [0, 1],
    [9.3, 1],
    [9.6, 0],
    [14, 0],
  ],
  // quanto a pilha subiu, u
  rise: [
    [0, 0],
    [8.64, 0],
    [8.86, G.rise + 0.8, "out"],
    [8.96, G.rise, "inOut"],
    [11.05, G.rise],
    [11.6, G.pitch, [0.4, 0, 0.3, 1]],
    [14, G.pitch],
  ],
  // 1 a partir da volta: a cápsula de cima vai com o ferrolho
  feed: [
    [0, 0],
    [9.6, 1, "hold"],
    [14, 1],
  ],
  // a barra presa embaixo do retém até o gatilho soltar
  hold: [
    [0, 0],
    [8, 0],
    [9, 1],
    [13.3, 1],
    [13.42, 0, "in"],
    [14, 0],
  ],
  reload: [
    [0, 0],
    [DURATION - RELOAD, 0],
    [DURATION, 1, "linear"],
  ],
};

export const ciclo: Figure<TrackId> = {
  id: "ciclo",
  title: "O ciclo de uma pistola",
  phrase: "Do gatilho à cápsula seguinte, em corte.",
  about:
    "Desenho genérico, com proporções inventadas. Mostra a ordem dos acontecimentos, não um projeto. Na vida real, tudo isto cabe em menos de um décimo de segundo.",
  duration: DURATION,
  stages: [
    {
      title: "Pronto",
      text: "Cápsula na câmara e cão armado. O retém segura o cão, e nada se mexe até o dedo puxar.",
      start: 0,
    },
    {
      title: "O gatilho",
      text: "O gatilho puxa a barra, a barra gira o retém, e o retém solta o cão.",
      start: 1,
    },
    {
      title: "O golpe",
      text: "O cão bate no percussor, e a ponta do percussor marca a espoleta.",
      start: 2.4,
    },
    {
      title: "A queima",
      text: "A espoleta acende a carga. O gás empurra a bala para a frente e o estojo para trás.",
      start: 3,
    },
    {
      title: "Recuo travado",
      text: "Ferrolho e cano recuam presos um no outro. Enquanto a bala está no cano, a culatra não abre.",
      start: 4.2,
    },
    {
      title: "Destrava",
      text: "A bala saiu e a pressão caiu. A culatra do cano baixa, solta o ferrolho, e o cano para.",
      start: 5.4,
    },
    {
      title: "Extração",
      text: "O ferrolho segue sozinho. A garra do extrator puxa o estojo, e o cão é armado de novo no caminho.",
      start: 6.6,
    },
    {
      title: "Ejeção",
      text: "O estojo bate no ejetor, gira e sai pela janela. Embaixo, a mola do carregador sobe a próxima cápsula.",
      start: 8.2,
    },
    {
      title: "A volta",
      text: "A mola recuperadora devolve o ferrolho, que empurra a cápsula nova para dentro da câmara.",
      start: 9.6,
    },
    {
      title: "Trava de novo",
      text: "A culatra do cano sobe e prende. Para disparar outra vez, o gatilho precisa soltar e ser puxado de novo.",
      start: 12,
    },
  ],
  parts: [
    { id: "frame", number: 1, name: "Armação", text: "O corpo que segura tudo e vai na mão." },
    {
      id: "slide",
      number: 2,
      name: "Ferrolho",
      text: "Fecha a culatra, recua com o disparo e volta pela mola.",
    },
    {
      id: "barrel",
      number: 3,
      name: "Cano",
      text: "Guia a bala. A parte de trás é a câmara, onde a cápsula assenta.",
    },
    { id: "spring", number: 4, name: "Mola recuperadora", text: "Freia o recuo e devolve o ferrolho." },
    { id: "rod", number: 5, name: "Haste-guia", text: "Mantém a mola reta enquanto ela comprime." },
    {
      id: "extractor",
      number: 6,
      name: "Extrator",
      text: "A garra que segura o estojo pelo aro e o puxa para fora.",
    },
    {
      id: "ejector",
      number: 7,
      name: "Ejetor",
      text: "Um batente fixo: o estojo bate nele e gira para fora.",
    },
    { id: "pin", number: 8, name: "Percussor", text: "A haste que leva o golpe do cão até a espoleta." },
    {
      id: "hammer",
      number: 9,
      name: "Cão",
      text: "O martelo. Guarda a força da mola até o retém soltar.",
    },
    { id: "sear", number: 10, name: "Retém", text: "O dente que segura o cão armado." },
    {
      id: "bar",
      number: 11,
      name: "Barra do gatilho",
      text: "Leva o movimento do dedo até o retém. O ferrolho a desliga no recuo: um puxão, um disparo.",
    },
    { id: "trigger", number: 12, name: "Gatilho", text: "Onde o dedo entra na história." },
    {
      id: "magazine",
      number: 13,
      name: "Carregador",
      text: "Guarda as cápsulas em pilha, com uma mola empurrando por baixo.",
    },
    { id: "round", number: 14, name: "Cápsula", text: "Estojo, espoleta, carga e bala numa peça só." },
  ],
  tracks,
  events: [
    { t: 2.4, sfx: "sfx-lock-release", gain: 0.8 },
    { t: 2.78, sfx: "sfx-impact-1", gain: 0.8, effect: { id: "spark", duration: 0.26 } },
    { t: 3.02, sfx: "sfx-pop-strong", gain: 1, effect: { id: "flash", duration: 0.34 } },
    { t: BULLET_OUT, effect: { id: "exhaust", duration: 0.5 } },
    { t: BULLET_OUT + 0.1, effect: { id: "smoke-muzzle", duration: 3.6 } },
    { t: 6.9, effect: { id: "smoke-port", duration: 3 } },
    { t: EJECT, effect: { id: "knock", duration: 0.22 } },
    { t: 8.62, sfx: "sfx-impact-heavy-1", gain: 0.9 },
    { t: EJECT + 0.5, sfx: ["sfx-case-drop-1", "sfx-case-drop-2"], gain: 0.7 },
    { t: 12.32, sfx: "sfx-impact-2", gain: 0.9 },
    { t: 13.42, sfx: "sfx-ratchet-1", gain: 0.35 },
  ],
  curves: [
    { id: "pressure", label: "Pressão", tone: "ember", track: "pressure" },
    {
      id: "slide",
      label: "Ferrolho",
      tone: "ink",
      track: "slide",
      mark: { t: UNLOCK, label: "destrava" },
    },
  ],
};
