import { cicloView } from "./ciclo/view";
import type { FigureView } from "./view";

/** As figuras de "Por dentro", na ordem da aba. Uma nova entra com uma linha aqui. */
export const FIGURES: readonly FigureView[] = [cicloView];

export const findFigure = (id: string) => FIGURES.find((v) => v.figure.id === id);
