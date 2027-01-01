import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { Scene } from "../../src/model/types";

/**
 * Fase 2 · lote visual 02: as telas que ganharam gravura e a regra de carga (nenhuma
 * imagem de folha é pedida antes de a folha abrir).
 */

const DIR = "docs/capturas/fase-2/lote-02";
mkdirSync(DIR, { recursive: true });

const VIEWPORTS = [
  { name: "844x390", width: 844, height: 390, mobile: true },
  { name: "390x844", width: 390, height: 844, mobile: true },
  { name: "1440x900", width: 1440, height: 900, mobile: false },
];

const SHEET_ASSETS = /\/assets\/(capas|objetos|gaveta|marcas)\//;

/** peças soltas de madeira (dado de teste): a hachura inteira, sem o pautado do corpo fixo */
function woodScene(): Scene {
  const base = JSON.parse(readFileSync("scenes/examples/trava.json", "utf8")) as Scene;
  const rect = (w: number, h: number): [number, number][] => [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ];
  const wood = (id: string, ref: number, x: number, y: number, w: number, h: number) => ({
    ...base.parts[0]!,
    id,
    ref,
    name: `Madeira ${ref}`,
    layer: base.layers[0]!.id,
    x,
    y,
    angle: 0,
    shape: { kind: "poly" as const, outer: rect(w, h), holes: [] },
    material: "wood" as const,
    fixed: false,
  });
  return {
    ...base,
    meta: { ...base.meta, title: "Peças de madeira" },
    layers: base.layers.slice(0, 1),
    parts: [wood("w1", 1, 50, 30, 70, 36), wood("w2", 2, 50, 64, 70, 10), wood("w3", 3, 100, 30, 10, 10)],
    links: [],
  };
}

type UiState = {
  current: { scene: Scene } | null;
  openScene(id: string, scene: Scene, figure: number): void;
  setSheet(s: string | null): void;
  setMainTab(t: string): void;
  setExplain(k: string | null): void;
  select(s: { kind: "part"; id: string } | null): void;
  setHint(on: boolean): void;
};
type W = {
  __IL__: {
    ui: { getState(): UiState };
    stage: { get(): { worldToClient(p: [number, number]): [number, number] } };
  };
};

async function open(page: Page) {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".stage__sheet--static").first().waitFor();
  await page.evaluate(() => (window as unknown as W).__IL__.ui.getState().setHint(false));
}

/** espera as gravuras visíveis decodificarem antes de fotografar */
async function settle(page: Page) {
  await page.waitForTimeout(500);
  await page.waitForFunction(() =>
    Array.from(document.images)
      .filter((i) => {
        const r = i.getBoundingClientRect();
        return r.bottom > 0 && r.top < innerHeight && r.width > 0;
      })
      .every((i) => i.complete && i.naturalWidth > 0),
  );
}

async function shot(page: Page, name: string) {
  await settle(page);
  await page.screenshot({ path: `${DIR}/${name}.png` });
}

/** fotografa a folha aberta e, se ela rolar, também o fim dela */
async function shotSheet(page: Page, name: string) {
  await shot(page, name);
  const scrolls = await page.locator(".sheet__body").evaluate((el) => {
    if (el.scrollHeight <= el.clientHeight + 4) return false;
    el.scrollTop = el.scrollHeight;
    return true;
  });
  if (scrolls) await shot(page, `${name}-fim`);
}

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
      hasTouch: vp.mobile,
      isMobile: vp.mobile,
    });

    test(`folhas do lote 02 em ${vp.name}`, async ({ page }) => {
      await open(page);
      const ui = (fn: (u: UiState) => void) =>
        page.evaluate(`(${fn.toString()})(window.__IL__.ui.getState())`);

      await ui((u) => {
        u.setMainTab("examples");
        u.setSheet("main");
      });
      await shotSheet(page, `exemplos-${vp.name}`);
      await ui((u) => u.setMainTab("projects"));
      await page.locator(".sheet__body").evaluate((el) => (el.scrollTop = 0));
      await shot(page, `projetos-${vp.name}`);
      await ui((u) => u.setSheet(null));

      for (const kind of ["screw", "spring", "capsule"]) {
        await page.evaluate((k) => (window as unknown as W).__IL__.ui.getState().setExplain(k), kind);
        await shotSheet(page, `o-que-e-${kind}-${vp.name}`);
        await page.evaluate(() => (window as unknown as W).__IL__.ui.getState().setExplain(null));
      }

      await ui((u) => u.setSheet("drawer"));
      await shot(page, `gaveta-pecas-${vp.name}`);
      await page
        .locator(".drawerhead")
        .last()
        .evaluate((el) => el.scrollIntoView({ block: "start" }));
      await shot(page, `gaveta-ciclo-${vp.name}`);
    });

    test(`madeira e cubo de bicicleta em ${vp.name}`, async ({ page }) => {
      await open(page);
      await page.evaluate(
        (s) => (window as unknown as W).__IL__.ui.getState().openScene("l02", s, 6),
        woodScene(),
      );
      await page.evaluate(() => (window as unknown as W).__IL__.ui.getState().setHint(false));
      await page.waitForTimeout(400);
      await shot(page, `madeira-enquadrada-${vp.name}`);

      // roda do mouse sobre a placa: quatro vezes mais perto
      const [x, y] = await page.evaluate(() =>
        (window as unknown as W).__IL__.stage.get().worldToClient([50, 30]),
      );
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, -924);
      await page.waitForTimeout(500);
      await shot(page, `madeira-perto-${vp.name}`);

      await page.evaluate(() => {
        const u = (window as unknown as W).__IL__.ui.getState();
        u.select({ kind: "part", id: "w1" });
        u.setSheet("card");
      });
      const hub = page.locator(".layerhub");
      await hub.scrollIntoViewIfNeeded();
      await expect(hub).toBeVisible();
      await shot(page, `camadas-cubo-${vp.name}`);
    });
  });
}

test("abrir o app não pede as gravuras das folhas", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => {
    if (SHEET_ASSETS.test(r.url())) asked.push(r.url());
  });
  await open(page);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1000);
  expect(asked).toEqual([]);

  // e o filtro enxerga os pedidos: abrir a folha pede as capas e o divisor
  await page.evaluate(() => {
    const u = (window as unknown as W).__IL__.ui.getState();
    u.setMainTab("examples");
    u.setSheet("main");
  });
  await expect.poll(() => asked.some((u) => u.includes("/assets/capas/"))).toBe(true);
  await expect.poll(() => asked.some((u) => u.includes("/assets/marcas/"))).toBe(true);
});
