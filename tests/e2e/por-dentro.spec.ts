import { expect, test, type Page } from "@playwright/test";

/** Por dentro: o andamento da figura, a régua, o teclado, o som e o que muda a cada quadro. */

interface FigurePlayer {
  t: number;
  state: { playing: boolean; speed: string };
  seek(t: number): void;
  play(): void;
  pause(): void;
}
type Win = {
  __IL_FIGURE__: FigurePlayer;
  __IL_SOUND__: { play(c: string | string[], o?: { gain?: number }): void };
  __PLAYED__: string[];
};

const now = (page: Page) =>
  page.evaluate(() => {
    const p = (window as unknown as Win).__IL_FIGURE__;
    return { t: p.t, ...p.state };
  });
const seek = (page: Page, t: number) =>
  page.evaluate((x) => (window as unknown as Win).__IL_FIGURE__.seek(x), t);

async function open(page: Page, width = 844, height = 390) {
  await page.setViewportSize({ width, height });
  await page.goto("/#por-dentro/ciclo");
  await page.locator("[data-sheet=slide]").waitFor();
}

test("abre tocando em Devagar e dá a volta em laço", async ({ page }) => {
  await open(page);
  const a = await now(page);
  expect(a.playing).toBe(true);
  expect(a.speed).toBe("slow");
  await seek(page, 13.8);
  await expect.poll(async () => (await now(page)).t, { timeout: 4000 }).toBeLessThan(5);
  expect((await now(page)).playing).toBe(true);
});

test("com movimento reduzido abre pausada na etapa 1 e troca de etapa na hora", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  expect(await now(page)).toMatchObject({ t: 0, playing: false });
  await page.getByRole("button", { name: "Próxima etapa" }).click();
  expect(await now(page)).toMatchObject({ t: 1, playing: false });
});

test("anterior e próxima levam ao começo da etapa e pausam; espaço, setas, Home e End", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Próxima etapa" }).click();
  await expect.poll(async () => (await now(page)).t).toBe(1);
  expect((await now(page)).playing).toBe(false);
  await expect(page.locator(".figp__stagename")).toContainText("O gatilho");
  await seek(page, 5.9);
  await page.getByRole("button", { name: "Etapa anterior" }).click();
  await expect.poll(async () => (await now(page)).t).toBe(5.4);
  await page.locator(".figr").focus();
  await page.keyboard.press("ArrowRight");
  expect((await now(page)).t).toBeCloseTo(5.5);
  await page.keyboard.press("ArrowLeft");
  expect((await now(page)).t).toBeCloseTo(5.4);
  await page.keyboard.press("End");
  expect((await now(page)).t).toBe(14);
  await page.keyboard.press("Home");
  expect((await now(page)).t).toBe(0);
  await page.keyboard.press("Space");
  expect((await now(page)).playing).toBe(true);
});

test("arrastar a régua e as curvas anda no tempo nos dois sentidos, no mesmo quadro", async ({ page }) => {
  await open(page);
  for (const sel of [".figr", ".figc__plot >> nth=1"]) {
    const b = await page.locator(sel).boundingBox();
    if (!b) throw new Error(sel);
    const y = b.y + b.height / 2;
    await page.mouse.move(b.x + b.width * 0.3, y);
    await page.mouse.down();
    const a = (await now(page)).t;
    await page.mouse.move(b.x + b.width * 0.7, y);
    const c = (await now(page)).t;
    await page.mouse.move(b.x + b.width * 0.4, y);
    const d = (await now(page)).t;
    await page.mouse.up();
    expect(c).toBeGreaterThan(a + 4);
    expect(d).toBeLessThan(c - 3);
    expect((await now(page)).playing).toBe(false);
  }
});

test("zoom com a roda, um dedo move e o toque duplo enquadra", async ({ page }) => {
  await open(page);
  const world = page.locator(".figp__world");
  const home = await world.evaluate((e) => (e as HTMLElement).style.transform);
  await page.mouse.move(420, 180);
  await page.mouse.wheel(0, -700);
  await page.waitForTimeout(400);
  const zoomed = await world.evaluate((e) => (e as HTMLElement).style.transform);
  expect(zoomed).not.toBe(home);
  await page.mouse.down();
  await page.mouse.move(380, 150, { steps: 4 });
  await page.mouse.up();
  expect(await world.evaluate((e) => (e as HTMLElement).style.transform)).not.toBe(zoomed);
  await page.mouse.dblclick(300, 200);
  await page.waitForTimeout(400);
  expect(await world.evaluate((e) => (e as HTMLElement).style.transform)).toBe(home);
});

test("durante a animação só mudam transform, opacidade e o desenho das molas", async ({ page }) => {
  await open(page);
  const seen = await page.evaluate(async () => {
    const p = (window as unknown as Win).__IL_FIGURE__;
    const world = document.querySelector(".figp__world") as HTMLElement;
    const out = new Set<string>();
    const mo = new MutationObserver((list) => {
      for (const m of list) {
        const el = m.target as Element;
        if (m.type === "childList") out.add("childList");
        else if (m.attributeName === "style") {
          const now = new Set(
            (el.getAttribute("style") ?? "").split(";").map((s) => s.split(":")[0]!.trim()),
          );
          const old = new Map(
            (m.oldValue ?? "")
              .split(";")
              .map((s) => s.split(/:(.*)/).map((x) => x.trim()) as [string, string]),
          );
          for (const k of now)
            if (k && (el as HTMLElement).style.getPropertyValue(k) !== (old.get(k) ?? ""))
              out.add(`style.${k}`);
        } else if (m.attributeName === "d") out.add(el.hasAttribute("data-coil") ? "mola" : "d");
        else out.add(m.attributeName ?? "?");
      }
    });
    mo.observe(world, { subtree: true, childList: true, attributes: true, attributeOldValue: true });
    for (let i = 0; i <= 280; i++) p.seek((i * 14) / 280);
    await new Promise((r) => setTimeout(r, 50));
    mo.disconnect();
    return [...out].sort();
  });
  expect(seen).toEqual(["mola", "style.opacity", "style.transform", "style.visibility", "transform"]);
});

test("o som toca para a frente em Devagar e Normal, nunca arrastando nem no Rápido", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const w = window as unknown as Win;
    w.__PLAYED__ = [];
    w.__IL_SOUND__.play = (c, o) => void w.__PLAYED__.push(`${Array.isArray(c) ? c[0] : c}:${o?.gain}`);
    w.__IL_FIGURE__.pause();
  });
  const played = () => page.evaluate(() => (window as unknown as Win).__PLAYED__);
  await seek(page, 2);
  await seek(page, 9);
  await seek(page, 2);
  expect(await played()).toEqual([]);
  await page.getByRole("button", { name: /Velocidade/ }).click();
  await page.getByRole("button", { name: "Tocar" }).click();
  await expect.poll(async () => (await now(page)).t, { timeout: 5000 }).toBeGreaterThan(3.2);
  expect(await played()).toEqual(["sfx-lock-release:0.8", "sfx-impact-1:0.8", "sfx-pop-strong:1"]);
  await page.getByRole("button", { name: /Velocidade/ }).click();
  await expect.poll(async () => (await now(page)).t, { timeout: 6000 }).toBeGreaterThan(9.5);
  expect((await played()).length).toBe(3);
});

const look = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const spreadNow = (page: Page) => page.locator(".figr--spread").getAttribute("aria-valuenow");

test("Por fora entra por máscara, o ciclo segue rodando e a volta ao Corte desmonta a camada", async ({
  page,
}) => {
  await open(page);
  const t0 = (await now(page)).t;
  await look(page, "Por fora");
  await expect(page.locator(".figp__outside")).toHaveAttribute("data-wipe", "in");
  await expect(page.locator(".figp__outside")).toHaveAttribute("data-wipe", "on");
  const a = await now(page);
  expect(a.playing).toBe(true);
  expect(a.t).toBeGreaterThan(t0);
  await look(page, "Corte");
  await expect(page.locator(".figp__outside")).toHaveCount(0);
});

test("Explodida leva à etapa 1, pausa, afasta de 0 a 100% e monta tudo de novo ao sair", async ({ page }) => {
  await open(page);
  const at = (id: string) =>
    page.locator(`[data-sheet=${id}]`).evaluate((e) => (e as unknown as HTMLElement).style.transform);
  await page.evaluate(() => {
    const p = (window as unknown as Win).__IL_FIGURE__;
    p.pause();
    p.seek(0);
  });
  const home = await at("slide");
  await seek(page, 7.5);
  await look(page, "Explodida");
  await expect.poll(() => spreadNow(page), { timeout: 5000 }).toBe("100");
  expect(await now(page)).toMatchObject({ t: 0, playing: false });
  expect(await at("slide")).not.toBe(home);
  const ruler = await page.locator(".figr--spread").boundingBox();
  if (!ruler) throw new Error("sem controle");
  await page.mouse.move(ruler.x + ruler.width - 12, ruler.y + 22);
  await page.mouse.down();
  await page.mouse.move(ruler.x + ruler.width / 2, ruler.y + 22);
  expect(await spreadNow(page)).toBe("50");
  await page.mouse.up();
  await look(page, "Corte");
  await expect.poll(() => at("slide"), { timeout: 5000 }).toBe(home);
});

test("os números ficam na Explodida, e a peça tocada mostra nome e frase", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await look(page, "Explodida");
  await expect(page.locator(".fign__call")).toHaveCount(14);
  const numbers = await page
    .locator(".fign__call text")
    .evaluateAll((els) =>
      els.map(
        (e) => [e.textContent ?? "", Number(e.getAttribute("x")), Number(e.getAttribute("y"))] as const,
      ),
    );
  const seen = new Set<string>();
  for (const [n, x, y] of numbers) {
    await page.waitForTimeout(340); // dois toques seguidos contariam como duplo
    await page.mouse.click(x, y);
    await expect(page.locator(".figp__stagename--part .figp__n")).toHaveText(n);
    expect((await page.locator(".figp__words").textContent())?.length).toBeGreaterThan(20);
    await expect(page.locator(".is-picked[data-pick]").first()).toBeVisible();
    seen.add((await page.locator(".figp__stagename").textContent()) ?? "");
  }
  expect(seen.size).toBe(14);
  // tocar no fundo desfaz
  await page.waitForTimeout(340);
  await page.mouse.click(760, 200);
  await expect(page.locator(".figp__stagename--part")).toHaveCount(0);
});

test("no Corte, o número some quando a peça anda e volta com ela", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await page.getByRole("button", { name: "Mais" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Números" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".fign__call")).toHaveCount(14);
  const slide = page.locator("[data-number=slide]");
  const frame = page.locator("[data-number=frame]");
  await page.evaluate(() => (window as unknown as Win).__IL_FIGURE__.play());
  await seek(page, 8);
  await expect(slide).toHaveCSS("opacity", "0");
  await expect(frame).toHaveCSS("opacity", "1");
  await seek(page, 13.9);
  await expect(slide).toHaveCSS("opacity", "1");
});
