import { coilPaths, type Coil } from "./engrave";

/** Grossura do traço para um enquadramento de `fit` px por u; na explodida, as peças pequenas pedem traço mais fino. */
export const boldness = (fit: number, fine = false) =>
  Math.min(1.5, Math.max(fine ? 0.7 : 1, Math.sqrt(fit / 1.18)));

/** Posição de uma folha: deslocamento em u, giro em graus em torno do centro dela. */
export interface SheetPose {
  x: number;
  y: number;
  r?: number;
}

/**
 * Os nós que a animação escreve. Cada corpo é uma folha `<svg>` composta à
 * parte: por quadro só mudam `transform`, `opacity` e o desenho das molas.
 * Valores repetidos não são reescritos.
 */
export class FigureNodes {
  private els = new Map<string, HTMLElement | SVGElement>();
  private last = new Map<string, string>();
  private refs = new Map<string, (el: HTMLElement | SVGElement | null) => void>();
  /** px por u no zoom assentado */
  k = 1;
  /** px por u no enquadramento (sem o zoom) */
  fit = 1;

  ref(id: string): (el: HTMLElement | SVGElement | null) => void {
    let r = this.refs.get(id);
    if (!r) {
      r = (el) => {
        for (const key of this.last.keys()) if (key.startsWith(`${id}|`)) this.last.delete(key);
        if (el) this.els.set(id, el);
        else this.els.delete(id);
      };
      this.refs.set(id, r);
    }
    return r;
  }

  get(id: string) {
    return this.els.get(id);
  }

  /** muda a escala: tudo é reescrito no próximo quadro */
  setScale(k: number, fit: number) {
    if (k === this.k && fit === this.fit) return;
    this.k = k;
    this.fit = fit;
    this.last.clear();
  }

  private changed(id: string, what: string, v: string): (HTMLElement | SVGElement) | null {
    const el = this.els.get(id);
    if (!el) return null;
    const key = `${id}|${what}`;
    if (this.last.get(key) === v) return null;
    this.last.set(key, v);
    return el;
  }

  /** folha inteira (CSS, em px) */
  sheet(id: string, p: SheetPose, scale = 1) {
    const v =
      `translate(${(p.x * this.k).toFixed(2)}px,${(p.y * this.k).toFixed(2)}px)` +
      (p.r ? ` rotate(${p.r.toFixed(3)}deg)` : "") +
      (scale !== 1 ? ` scale(${scale.toFixed(4)})` : "");
    const el = this.changed(id, "t", v);
    if (el) el.style.transform = v;
  }

  /** grupo de dentro de uma folha (atributo, em u) */
  group(id: string, v: string) {
    this.changed(id, "g", v)?.setAttribute("transform", v);
  }

  opacity(id: string, o: number) {
    const v = o <= 0.001 ? "0" : o >= 0.999 ? "1" : o.toFixed(3);
    const el = this.changed(id, "o", v);
    if (el) {
      el.style.opacity = v;
      // folha apagada sai da composição
      el.style.visibility = v === "0" ? "hidden" : "";
    }
  }

  /** mola: reescreve o desenho das espiras para o comprimento L */
  coil(id: string, c: Coil, L: number) {
    const key = L.toFixed(2);
    const g = this.changed(id, "c", key);
    if (!g) return;
    const d = coilPaths(c, L);
    for (const p of g.querySelectorAll("[data-coil]"))
      p.setAttribute("d", p.getAttribute("data-coil") === "front" ? d.front : d.back);
  }
}
