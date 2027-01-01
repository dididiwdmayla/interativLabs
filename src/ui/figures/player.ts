/**
 * O relógio de uma figura: um instante t entre 0 e a duração, que anda
 * sozinho em laço ou vai para onde a pessoa arrasta. Sem React: a página
 * ouve o estado (tocando, velocidade) e os quadros em separado.
 */

export type SpeedId = "slow" | "normal" | "fast";
export const SPEEDS: readonly { id: SpeedId; name: string; rate: number }[] = [
  { id: "slow", name: "Devagar", rate: 0.4 },
  { id: "normal", name: "Normal", rate: 1 },
  { id: "fast", name: "Rápido", rate: 3 },
];

export const nextSpeed = (id: SpeedId): SpeedId =>
  id === "slow" ? "normal" : id === "normal" ? "fast" : "slow";

export interface PlayerState {
  playing: boolean;
  speed: SpeedId;
}

type Frame = (t: number) => void;
/** tempo andado para a frente, tocando: para os sons */
type Advance = (from: number, to: number, speed: SpeedId) => void;

/** s de tela que a ida para uma etapa leva */
const GLIDE = 0.36;

export class Player {
  t = 0;
  state: PlayerState = { playing: false, speed: "slow" };
  private advance: Advance | null = null;
  private frames = new Set<Frame>();
  private listeners = new Set<() => void>();
  private raf = 0;
  private last = 0;
  private glide: { from: number; to: number; k: number } | null = null;
  readonly duration: number;

  constructor(duration: number) {
    this.duration = duration;
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  snapshot = () => this.state;

  /** ouve cada quadro; é chamado na hora com o instante atual */
  onFrame(fn: Frame): () => void {
    this.frames.add(fn);
    fn(this.t);
    return () => void this.frames.delete(fn);
  }

  /** ouve o tempo que passa tocando */
  listen(fn: Advance | null) {
    this.advance = fn;
  }

  private set(patch: Partial<PlayerState>) {
    this.state = { ...this.state, ...patch };
    for (const fn of this.listeners) fn();
  }

  private show(t: number) {
    this.t = t;
    for (const fn of this.frames) fn(t);
  }

  private wake() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    // um engasgo não vira um pulo no desenho
    const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (this.glide) {
      const g = this.glide;
      g.k = Math.min(1, g.k + dt / GLIDE);
      const e = g.k * g.k * (3 - 2 * g.k);
      if (g.k >= 1) this.glide = null;
      this.show(g.from + (g.to - g.from) * e);
    } else if (this.state.playing) {
      const rate = SPEEDS.find((s) => s.id === this.state.speed)?.rate ?? 1;
      const from = this.t;
      const to = from + dt * rate;
      this.advance?.(from, Math.min(to, this.duration), this.state.speed);
      if (to >= this.duration) {
        this.advance?.(0, to - this.duration, this.state.speed);
        this.show(to - this.duration);
      } else this.show(to);
    }
    if (this.glide || this.state.playing) {
      this.raf = requestAnimationFrame(this.tick);
    }
  };

  play = () => {
    this.glide = null;
    if (!this.state.playing) this.set({ playing: true });
    this.wake();
  };
  pause = () => {
    if (this.state.playing) this.set({ playing: false });
  };
  toggle = () => (this.state.playing ? this.pause() : this.play());
  setSpeed = (speed: SpeedId) => this.set({ speed });

  /** vai direto ao instante (régua, curvas, teclado) */
  seek = (t: number) => {
    this.glide = null;
    this.show(Math.min(this.duration, Math.max(0, t)));
  };

  /** pausa e caminha até o instante (etapa anterior e próxima) */
  go = (t: number, still: boolean) => {
    this.pause();
    if (still) return this.seek(t);
    this.glide = { from: this.t, to: t, k: 0 };
    this.wake();
  };

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.glide = null;
    if (this.state.playing) this.set({ playing: false });
  }
}
