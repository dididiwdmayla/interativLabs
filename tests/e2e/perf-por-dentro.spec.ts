import { writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/**
 * Por dentro: quadros por segundo do ciclo em 844×390, tocando em Normal com
 * as curvas ligadas; sem freio e com a CPU 4× mais lenta. Grava
 * docs/decisoes/perf-por-dentro.json.
 */
async function measure(page: Page, rate: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  const r = await page.evaluate(async () => {
    const p = (
      window as unknown as {
        __IL_FIGURE__: { seek(t: number): void; setSpeed(s: string): void; play(): void };
      }
    ).__IL_FIGURE__;
    p.setSpeed("normal");
    p.seek(0);
    p.play();
    const dt: number[] = [];
    await new Promise<void>((done) => {
      let last = 0;
      let start = 0;
      const tick = (t: number) => {
        if (last) dt.push(t - last);
        else start = t;
        last = t;
        if (t - start < 14_000) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    dt.sort((a, b) => a - b);
    const at = (q: number) => dt[Math.floor(dt.length * q)]!;
    return { fps: 1000 / at(0.5), p95ms: at(0.95), mean: (1000 * dt.length) / dt.reduce((a, b) => a + b, 0) };
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const f = (n: number) => Math.round(n * 10) / 10;
  return { mediana: f(r.fps), media: f(r.mean), p95ms: f(r.p95ms) };
}

test("o ciclo roda liso em 844×390", async ({ browser }) => {
  const out: Record<string, unknown> = {};
  for (const dpr of [1, 3]) {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: dpr,
    });
    const page = await context.newPage();
    await page.goto("/#por-dentro/ciclo");
    await page.locator("[data-sheet=slide]").waitFor();
    await page.waitForTimeout(800);
    for (const rate of [1, 4]) out[`${dpr}x-cpu${rate}`] = await measure(page, rate);
    await context.close();
  }
  console.log(JSON.stringify(out));
  writeFileSync("docs/decisoes/perf-por-dentro.json", JSON.stringify(out, null, 2) + "\n");
  expect((out["1x-cpu1"] as { mediana: number }).mediana).toBeGreaterThan(55);
  expect((out["1x-cpu4"] as { mediana: number }).mediana).toBeGreaterThanOrEqual(45);
});
