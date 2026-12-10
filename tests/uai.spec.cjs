const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
});

test("a página inicial carrega com conteúdo, busca e carrossel", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Chegou no UAI");
  await expect(page.locator(".uai-embla-viewport")).toBeVisible();
  await expect(page.locator("#uai-busca-home")).toBeVisible();
});

test("a busca encontra produtos do catálogo", async ({ page }) => {
  await page.goto("/paginas/cliente.html");
  await page.locator("#busca-cliente").fill("tutu");
  await expect(page.locator(".uai-search-results")).toBeVisible();
  await expect(page.locator(".uai-search-card").filter({ hasText: "Tutu de feijão" })).toBeVisible();
});

test("vitrine filtra categorias e permite adicionar rapidamente", async ({ page }) => {
  await page.goto("/paginas/ofertas.html");
  await expect(page.locator(".uai-filter-toolbar")).toBeVisible();
  await page.getByRole("button", { name: "LANCHES" }).click();
  await expect(page.locator(".grade-promocoes > .uai-product-wrap:visible")).toHaveCount(2);
  await page.locator(".grade-promocoes > .uai-product-wrap:visible .uai-quick-add").first().click();
  const cart = await page.evaluate(() => JSON.parse(localStorage.getItem("uaicheguei_cart_v1") || "[]"));
  expect(cart).toHaveLength(1);
});

test("detalhe, carrinho e quantidade funcionam no navegador", async ({ page }) => {
  await page.goto("/paginas/hamburguer.html");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  await page.goto("/paginas/carrinho.html");
  await expect(page.locator(".cp-produto-info")).toContainText("Hambúrguer artesanal");
  await expect(page.locator(".cp-contagem")).toContainText("1");
  await page.getByRole("button", { name: "Aumentar quantidade" }).click();
  await expect(page.locator(".cp-contagem")).toContainText("2");
  await page.getByRole("button", { name: "Remover" }).click();
  await expect(page.locator(".uai-cart-empty")).toBeVisible();
});

test("checkout registra um pedido apenas para a demonstração local", async ({ page }) => {
  await page.goto("/paginas/tropeiro.html");
  await page.getByRole("button", { name: /Adicionar ao carrinho/ }).click();
  await page.goto("/paginas/pagamento.html");
  await page.locator('input[name="metodo"][value="Pix"]').check();
  await page.getByRole("button", { name: "Salvar pedido de demonstração" }).click();
  await expect(page).toHaveURL(/confirmado\.html$/);
  await expect(page.locator("#confirmacao-texto")).toContainText("Pedido DEMO-");
  await expect(page.locator(".uai-nota")).toContainText("apenas neste navegador");
  const orders = await page.evaluate(() => JSON.parse(localStorage.getItem("uaicheguei_demo_orders_v1") || "[]"));
  expect(orders).toHaveLength(1);
});

test("painéis administrativo, restaurante e entregador exibem gráficos", async ({ page }) => {
  for (const [url, canvas] of [
    ["/paginas/admin.html", "#uai-admin-chart"],
    ["/paginas/restaurante.html", "#uai-restaurant-chart"],
    ["/paginas/entregador.html", "#uai-driver-chart"]
  ]) {
    await page.goto(url);
    await expect(page.locator(".uai-chart-panel")).toBeVisible();
    await expect(page.locator(canvas)).toBeAttached();
  }
});

test("perfil e configurações de restaurante salvam dados locais", async ({ page }) => {
  await page.goto("/paginas/conta.html");
  await page.locator("#nome").fill("Teste UAI");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.locator("#aviso-conta")).toContainText("somente neste navegador");

  await page.goto("/paginas/restaurante.html");
  await page.locator('input[name="nome"]').fill("Restaurante de teste");
  await page.getByRole("button", { name: "Salvar configurações" }).click();
  await expect(page.locator("#rp-config-feedback")).toContainText("apenas neste navegador");
});

test("as 48 páginas internas carregam os recursos locais comuns", async () => {
  const pagesDir = path.join(root, "paginas");
  const pages = fs.readdirSync(pagesDir).filter((name) => name.endsWith(".html"));
  expect(pages).toHaveLength(48);
  for (const filename of pages) {
    const html = fs.readFileSync(path.join(pagesDir, filename), "utf8");
    expect(html, filename).toContain("uai-modern.css");
    expect(html, filename).toContain("uai-enhancements.js");
    expect(html, filename).toContain("lucide@1.89.0");
    expect(html, filename).toContain("uai-motion.js");
  }
});

test("JavaScript principal não contém erro de sintaxe", () => {
  const { execFileSync } = require("node:child_process");
  execFileSync(process.execPath, ["--check", path.join(root, "js/uai-enhancements.js")]);
  execFileSync(process.execPath, ["--input-type=module", "--check"], {
    input: fs.readFileSync(path.join(root, "js/uai-motion.js"), "utf8")
  });
});
