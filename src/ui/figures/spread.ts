/**
 * O afastamento da vista explodida: `e` (0 montada, 1 toda afastada), que a
 * pessoa arrasta, e `c`, o enquadramento (0 o do corte, 1 o da explodida).
 * Entrar e sair percorrem o mesmo caminho, na mesma ordem, de trás para a
 * frente. Sem React, como o relógio da figura.
 */
type Listener = (e: number, c: number) => void;

const IN = 1.15;
const OUT = 0.85;
const smooth = (k: number) => k * k * (3 - 2 * k);

export class Spread {
  e = 0;
  c = 0;
  private listeners = new Set<Listener>();
  private raf = 0;
  private token = 0;

  onChange(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.e, this.c);
    return () => void this.listeners.delete(fn);
  }

  private show(e: number, c: number) {
    this.e = e;
    this.c = c;
    for (const fn of this.listeners) fn(e, c);
  }

  /** o controle, no dedo da pessoa */
  set = (e: number) => {
    this.stop();
    this.show(Math.min(1, Math.max(0, e)), this.c);
  };

  /** abre (1) ou monta (0); `still`: sem caminho, de uma vez */
  go(to: 0 | 1, still: boolean, wait: number, done: () => void) {
    this.stop();
    const token = ++this.token;
    if (still) {
      this.show(to, to);
      done();
      return;
    }
    const e0 = this.e;
    const c0 = this.c;
    const dur = (to ? IN : OUT) * 1000;
    const start = performance.now() + wait * 1000;
    const tick = (now: number) => {
      if (token !== this.token) return;
      const k = Math.min(1, Math.max(0, (now - start) / dur));
      // a câmera recua antes de as peças precisarem do lugar, e volta depois delas
      const cam = smooth(Math.min(1, Math.max(0, to ? k / 0.45 : (k - 0.4) / 0.6)));
      this.show(e0 + (to - e0) * k, c0 + (to - c0) * cam);
      if (k < 1) this.raf = requestAnimationFrame(tick);
      else done();
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    this.token++;
    cancelAnimationFrame(this.raf);
  }
}
