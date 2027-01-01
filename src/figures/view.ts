import type { ComponentType } from "react";
import type { PolyWithHoles } from "@/geometry/polygon";
import type { Vec2 } from "@/geometry/vec";
import type { Box } from "./art/engrave";
import type { Ink } from "./art/Ink";
import type { FigureNodes } from "./art/nodes";
import type { Figure } from "./types";

/** O que a pessoa ligou: vale em todo instante. */
export interface FigureState {
  /** as setas de força, ligadas no ⋯ */
  forces: boolean;
  /** a explodida: 0 montada, 1 toda afastada */
  explode: number;
}

/**
 * O que a página precisa de uma figura: o roteiro (dados puros) e o desenho.
 * A página, a régua, as curvas e a miniatura só conhecem isto; nada nelas
 * sabe qual figura está aberta.
 */
export interface FigureView {
  figure: Figure<string>;
  /** caixa do desenho com todo o movimento dentro: é o que a página enquadra, u */
  reach: Box;
  /** caixa parada, na pose da etapa 1: a da miniatura, u */
  rest: Box;
  /** caixa com tudo afastado, u */
  exploded: Box;
  /** o desenho, em folhas (um corpo por folha) */
  Art: ComponentType<{ ink: Ink }>;
  /** a figura por fora: folhas por cima do corte */
  Outside: ComponentType<{ ink: Ink }>;
  /** silhueta de cada peça da tabela, por id */
  spots(t: number, explode: number): Record<string, PolyWithHoles[]>;
  /** ponto de cada peça em que a linha de chamada encosta */
  anchors(t: number, explode: number): Record<string, Vec2>;
  /** ids das peças, da frente para o fundo */
  front: readonly string[];
  /** peças finas e a grossura delas, u: a área de toque cresce até 44 px */
  thin: Readonly<Record<string, number>>;
  /** escreve a pose do instante t nos nós: só transform, opacidade e molas */
  write(nodes: FigureNodes, t: number, state: FigureState): void;
}
