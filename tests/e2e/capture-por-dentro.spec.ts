import { mkdirSync } from "node:fs";
import { expect, test, type Browser, type Page } from "@playwright/test";
import sharp from "sharp";

/** Capturas de Por dentro, em docs/capturas/fase-2/por-dentro/. */
const OUT = "docs/capturas/fase-2/por-dentro";
type Win = { __IL_FIGURE__: { seek(t: number): void; pause(): void } };

const shot = async (page: Page, name: string) => {
  const png = await page.screenshot();
  await sharp(png).webp({ quality: 88 }).toFile(`${OUT}/${name}.webp`);
};
const seek = async (page: Page, t: number, wait = 200) => {
  await page.evaluate((x) => (window as unknown as Win).__IL_FIGURE__.seek(x), t);
  await page.waitForTimeout(wait);
};
const look = async (page: Page, name: string) => {
  await page.getByRole("button", { name, exact: true }).click();
  await page.waitForTimeout(700);
};

async function open(browser: Browser, width: number, height: number, deviceScaleFactor: number) {
  mkdirSync(OUT, { recursive: true });
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/#por-dentro/ciclo");
  await page.locator("[data-sheet=slide]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return page;
}

/** um instante bom de cada etapa */
const STAGES = [0, 1.9, 2.75, 3.35, 5.0, 6.1, 7.5, 8.75, 10.6, 12.6];

test("as dez etapas em 844×390", async ({ browser }) => {
  const page = await open(browser, 844, 390, 3);
  for (const [i, t] of STAGES.entries()) {
    await seek(page, t);
    await expect(page.locator(".figp__n").first()).toHaveText(String(i + 1));
    await shot(page, `etapa-${String(i + 1).padStart(2, "0")}-844x390`);
  }
});

for (const [w, h, d] of [
  [390, 844, 3],
  [1440, 900, 2],
] as const)
  test(`quatro etapas em ${w}×${h}`, async ({ browser }) => {
    const page = await open(browser, w, h, d);
    for (const i of [0, 4, 7, 8]) {
      await seek(page, STAGES[i] ?? 0);
      await shot(page, `etapa-${String(i + 1).padStart(2, "0")}-${w}x${h}`);
    }
  });

test("a tira de 24 quadros em 1440×900", async ({ browser }) => {
  const page = await open(browser, 1440, 900, 1);
  const W = 720;
  const H = 450;
  const tiles = [];
  for (let i = 0; i < 24; i++) {
    await seek(page, (i * 14) / 24 + 0.45, 120);
    const input = await sharp(await page.screenshot())
      .resize(W, H)
      .toBuffer();
    tiles.push({ input, left: (i % 4) * W, top: Math.floor(i / 4) * H });
  }
  await sharp({ create: { width: 4 * W, height: 6 * H, channels: 3, background: "black" } })
    .composite(tiles)
    .webp({ quality: 88 })
    .toFile(`${OUT}/tira-24-1440x900.webp`);
});

for (const [w, h, d] of [
  [844, 390, 3],
  [390, 844, 3],
  [1440, 900, 2],
] as const)
  test(`por fora, explodida, números e peça escolhida em ${w}×${h}`, async ({ browser }) => {
    const page = await open(browser, w, h, d);
    await page.getByRole("button", { name: "Mais" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Números" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Forças" }).click();
    await page.keyboard.press("Escape");
    await seek(page, 0, 700);
    await shot(page, `numeros-${w}x${h}`);
    await page.getByRole("button", { name: "Mais" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Números" }).click();
    await page.keyboard.press("Escape");
    await seek(page, 4.9);
    await shot(page, `forcas-${w}x${h}`);
    await look(page, "Por fora");
    for (const i of [0, 6, 7]) {
      await seek(page, STAGES[i] ?? 0);
      await shot(page, `por-fora-etapa-${i + 1}-${w}x${h}`);
    }
    await look(page, "Explodida");
    await page.waitForTimeout(500);
    await shot(page, `explodida-100-${w}x${h}`);
    const label = page.locator("[data-number=hammer] text");
    const x = Number(await label.getAttribute("x"));
    const y = Number(await label.getAttribute("y"));
    const stage = await page.locator(".figp__stage").boundingBox();
    await page.mouse.click((stage?.x ?? 0) + x, (stage?.y ?? 0) + y);
    await page.waitForTimeout(300);
    await shot(page, `escolhida-${w}x${h}`);
    await page.keyboard.press("Escape");
    await page.locator(".figr--spread").focus();
    for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowLeft");
    await page.locator(".figr--spread").evaluate((e) => (e as HTMLElement).blur());
    await page.waitForTimeout(700);
    await shot(page, `explodida-50-${w}x${h}`);
  });
