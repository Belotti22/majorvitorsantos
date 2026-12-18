import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = ["/", "/sobre", "/atividade-legislativa", "/atividade-legislativa/62717", "/mandato-em-numeros", "/projetos", "/projetos/escudo-de-inteligencia-360", "/noticias", "/bairros", "/transparencia", "/agenda", "/contato", "/busca?q=gcm", "/privacidade", "/acessibilidade"];

test.describe("páginas públicas", () => {
  for (const path of PAGES) {
    test(`${path} carrega com um h1, sem erros de console e sem violações WCAG A/AA`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("img:not([alt])")).toHaveCount(0);
      const scrollW = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(scrollW, "sem rolagem horizontal").toBeLessThanOrEqual(1);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".leaflet-container").analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});

test("piloto não é indexável", async ({ request }) => {
  const res = await request.get("/");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
});

test("indicadores vêm dos registros oficiais", async ({ page }) => {
  await page.goto("/mandato-em-numeros");
  await expect(page.getByText("Projetos de lei", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/registros no período/)).toBeVisible();
});

test("filtros da atividade legislativa funcionam sem JavaScript e com links de detalhe", async ({ page }) => {
  await page.goto("/atividade-legislativa?tipo=projeto_lei&situacao=lei");
  const cards = page.locator("article h3 a");
  expect(await cards.count()).toBeGreaterThan(0);
  await cards.first().click();
  await expect(page).toHaveURL(/\/atividade-legislativa\/\d+/);
  await expect(page.getByRole("link", { name: /Ver no SPL da Câmara/ })).toHaveAttribute("href", /splonline\.com\.br\/processo\.aspx\?id=\d+/);
});

test("exportação CSV", async ({ request }) => {
  const res = await request.get("/api/dados/proposicoes.csv?tipo=mocao");
  expect(res.headers()["content-type"]).toContain("text/csv");
  expect((await res.text()).split("\r\n").length).toBeGreaterThan(2);
});

test("mapa de bairros renderiza marcadores", async ({ page }) => {
  await page.goto("/bairros");
  await expect(page.locator(".leaflet-interactive").first()).toBeVisible({ timeout: 15_000 });
});

test("formulário de contato valida e não armazena dados no piloto", async ({ page }) => {
  await page.goto("/contato");
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText("Informe seu nome completo")).toBeVisible();
  await page.getByLabel("Nome completo *").fill("Pessoa de Teste");
  await page.getByLabel("E-mail *").fill("teste@example.com");
  await page.getByLabel("Assunto *").selectOption("outro");
  await page.getByLabel("Mensagem *").fill("Mensagem de teste automatizado, sem dados reais.");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(3100);
  await page.getByRole("button", { name: "Enviar mensagem" }).click();
  await expect(page.getByText(/Nenhum dado foi armazenado/)).toBeVisible();
});

test("agenda exporta .ics", async ({ request }) => {
  const res = await request.get("/api/agenda");
  expect(await res.text()).toContain("BEGIN:VCALENDAR");
});

test("404 amigável", async ({ page }) => {
  const res = await page.goto("/pagina-inexistente");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
});

test("admin sem banco mostra aviso de configuração", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByText("Banco de dados ainda não conectado")).toBeVisible();
});
