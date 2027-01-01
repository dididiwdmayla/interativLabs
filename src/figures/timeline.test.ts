import { describe, expect, it } from "vitest";
import { ciclo } from "./ciclo/figure";
import { cuts, effectAt, sample, soundsBetween, stageAt, valueAt } from "./timeline";
import type { Figure } from "./types";

/** O motor de figura, com as figuras que existem. */
const FIGURES: Figure[] = [ciclo as Figure];

describe("curvas", () => {
  it("passa pelos quadros-chave e para nas pontas", () => {
    const track = [
      [1, 2],
      [2, 6, "smooth"],
      [4, 8, "inOut"],
      [5, 0, "hold"],
    ] as const;
    expect(valueAt(track, 0)).toBe(2);
    expect(valueAt(track, 2)).toBeCloseTo(6);
    expect(valueAt(track, 3)).toBeCloseTo(7);
    expect(valueAt(track, 4.999)).toBe(8);
    expect(valueAt(track, 5)).toBe(0);
    expect(valueAt(track, 99)).toBe(0);
  });

  it("smooth não passa do ponto entre dois quadros-chave", () => {
    const track = [
      [0, 0],
      [1, 1, "smooth"],
      [1.2, 9, "smooth"],
      [3, 10, "smooth"],
    ] as const;
    let last = -1;
    for (let t = 0; t <= 3; t += 0.01) {
      const v = valueAt(track, t);
      expect(v).toBeGreaterThanOrEqual(last - 1e-9);
      expect(v).toBeLessThanOrEqual(10 + 1e-9);
      last = v;
    }
  });
});

describe.each(FIGURES)("figura $id", (fig) => {
  const N = Math.round(fig.duration * 1000);

  it("sample não salta entre instantes vizinhos, fora dos cortes declarados", () => {
    const range = {} as Record<string, number>;
    for (const [id, track] of Object.entries(fig.tracks)) {
      const v = track.map((k) => k[1]);
      range[id] = Math.max(...v) - Math.min(...v) || 1;
    }
    let before = sample(fig, 0);
    for (let i = 1; i <= N; i++) {
      const t = (i * fig.duration) / N;
      const now = sample(fig, t);
      for (const id in now) {
        if (cuts(fig, id).some((c) => Math.abs(c - t) < 0.002)) continue;
        // em 1 ms, no máximo 4% do que a trilha anda no ciclo inteiro
        expect(Math.abs(now[id]! - before[id]!) / range[id]!, `${id} em ${t.toFixed(3)} s`).toBeLessThan(
          0.04,
        );
      }
      before = now;
    }
  });

  it("sample é pura: a ordem da leitura não muda nada", () => {
    const a = sample(fig, 5.37);
    sample(fig, 12);
    sample(fig, 0);
    expect(sample(fig, 5.37)).toEqual(a);
  });

  it("os quadros-chave e as etapas estão em ordem, dentro da duração", () => {
    expect(fig.stages[0]?.start).toBe(0);
    fig.stages.forEach((s, i) => {
      if (i) expect(s.start).toBeGreaterThan(fig.stages[i - 1]!.start);
      expect(s.start).toBeLessThan(fig.duration);
      expect(stageAt(fig, s.start)).toBe(i);
      expect(s.title && s.text).toBeTruthy();
    });
    for (const [id, track] of Object.entries(fig.tracks))
      track.forEach((k, i) => {
        if (i) expect(k[0], `${id}, quadro ${i}`).toBeGreaterThan(track[i - 1]![0]);
        expect(k[0], id).toBeLessThanOrEqual(fig.duration);
      });
    for (const e of fig.events) expect(e.t).toBeLessThan(fig.duration);
  });

  it("peças com número em sequência, e toda curva aponta para uma trilha", () => {
    expect(fig.parts.map((p) => p.number)).toEqual(fig.parts.map((_, i) => i + 1));
    expect(new Set(fig.parts.map((p) => p.id)).size).toBe(fig.parts.length);
    for (const c of fig.curves) expect(fig.tracks[c.track], c.id).toBeDefined();
  });

  it("cada som toca uma vez por volta, andando para a frente", () => {
    const all = fig.events.filter((e) => e.sfx);
    let heard = 0;
    for (let i = 0; i < 300; i++)
      heard += soundsBetween(fig, (i * fig.duration) / 300, ((i + 1) * fig.duration) / 300).length;
    expect(heard).toBe(all.length);
    expect(soundsBetween(fig, 5, 5)).toEqual([]);
  });

  it("o efeito vale de 0 a 1 enquanto dura, e nada fora dele", () => {
    for (const e of fig.events) {
      if (!e.effect) continue;
      expect(effectAt(fig, e.effect.id, e.t)).toBe(0);
      expect(effectAt(fig, e.effect.id, e.t + e.effect.duration / 2)).toBeCloseTo(0.5);
      expect(effectAt(fig, e.effect.id, e.t - 0.01)).toBeNull();
    }
  });
});
