import { useUiStore } from "@/editor/useUiStore";
import { FIGURES } from "@/figures/catalog";
import { FigureThumb } from "./FigureThumb";
import "./figures.css";

/** A aba Por dentro do menu: um cartão por figura, com o corte dela em miniatura. */
export default function FiguresTab() {
  return (
    <ul className="menu__list">
      {FIGURES.map((v) => (
        <li key={v.figure.id}>
          <button
            type="button"
            className="figcard"
            onClick={() => {
              useUiStore.getState().setSheet(null);
              window.location.hash = `#por-dentro/${v.figure.id}`;
            }}
          >
            <FigureThumb view={v} />
            <span className="figcard__title">{v.figure.title}</span>
            <span className="figcard__phrase">{v.figure.phrase}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
