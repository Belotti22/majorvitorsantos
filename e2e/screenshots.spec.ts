import { test } from "@playwright/test";

// Gera capturas em todas as larguras exigidas. Rode com: SHOTS=1 npx playwright test screenshots --project=desktop
const WIDTHS = [360, 390, 430, 768, 1024, 1440, 1920];
const PAGES: [string, string][] = [["home", "/"], ["atividade", "/atividade-legislativa"], ["proposicao", "/atividade-legislativa/62717"], ["numeros", "/mandato-em-numeros"], ["bairros", "/bairros"], ["projeto", "/projetos/escudo-de-inteligencia-360"], ["contato", "/contato"]];

test.skip(!process.env.SHOTS, "capturas só sob demanda");
for (const [name, path] of PAGES) {
  test(`capturas ${name}`, async ({ page }) => {
    test.setTimeout(240_000);
    for (const w of WIDTHS) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(path);
      await page.waitForLoadState("load");
      await page.waitForTimeout(700);
      await page.evaluate(() => document.querySelectorAll("[style*='opacity']").forEach((e) => ((e as HTMLElement).style.opacity = "1")));
      await page.screenshot({ path: `docs/screenshots/${name}-${w}.png`, fullPage: w === 390 || w === 1440 });
    }
  });
}
