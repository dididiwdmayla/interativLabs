import type { ComponentType } from "react";
import type { Box } from "./art/engrave";
import type { Ink } from "./art/Ink";
import type { FigureNodes } from "./art/nodes";
import type { Figure } from "./types";

/** O que a pessoa ligou: vale em todo instante. */
export interface FigureState {
  /** as setas de força, ligadas no ⋯ */
  forces: boolean;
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
  /** o desenho, em folhas (um corpo por folha) */
  Art: ComponentType<{ ink: Ink }>;
  /** escreve a pose do instante t nos nós: só transform, opacidade e molas */
  write(nodes: FigureNodes, t: number, state: FigureState): void;
}
