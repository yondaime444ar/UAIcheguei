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
  await expect(page.locator("#ofertas .trilho")).toBeVisible();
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
  await expect(page).toHaveURL(/confirmado\.html#DEMO-[A-Z0-9]+$/);
  await expect(page.locator("#confirmacao-texto")).toContainText("Pedido DEMO-");
  await expect(page.locator(".uai-nota")).toContainText("apenas neste navegador");
  const orders = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("uaicheguei_demo_orders_v1") || "[]"),
  );
  expect(orders).toHaveLength(1);
});

test("painéis administrativo, restaurante e entregador exibem gráficos", async ({ page }) => {
  for (const [url, canvas] of [
    ["/paginas/admin.html", "#uai-admin-chart"],
    ["/paginas/restaurante.html", "#uai-restaurant-chart"],
    ["/paginas/entregador.html", "#uai-driver-chart"],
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

test("as 50 páginas internas carregam os recursos locais comuns", async () => {
  const pagesDir = path.join(root, "paginas");
  const pages = fs.readdirSync(pagesDir).filter((name) => name.endsWith(".html"));
  expect(pages).toHaveLength(50);
  for (const filename of pages) {
    const html = fs.readFileSync(path.join(pagesDir, filename), "utf8");
    expect(html, filename).toContain("css/style.css");
    expect(html, filename).toContain("uai-enhancements.js");
    expect(html, filename).toContain("js/tema.js");
    expect(html, filename).toContain("manifest.webmanifest");
  }
});

test("tema claro e escuro troca o logo e persiste após recarregar", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const logo = page.locator("#topo .uai-brand img");
  await expect(logo).toHaveAttribute("src", /logo-light\.svg$/);
  await page.getByRole("button", { name: "Ativar tema escuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "escuro");
  await expect(logo).toHaveAttribute("src", /logo-dark\.svg$/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "escuro");
  await expect(logo).toHaveAttribute("src", /logo-dark\.svg$/);
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-tema", "claro");
  await expect(logo).toHaveAttribute("src", /logo-light\.svg$/);
});

test("páginas principais não criam rolagem horizontal em telas pequenas", async ({ page }) => {
  test.setTimeout(150000);
  const routes = [
    "/",
    "/paginas/cliente.html",
    "/paginas/ofertas.html",
    "/paginas/admin.html",
    "/paginas/restaurante.html",
    "/paginas/entregador.html",
  ];
  for (const width of [320, 360, 390, 430, 768]) {
    await page.setViewportSize({ width, height: 850 });
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `${route} com overflow em ${width}px`).toBe(false);
    }
  }
});

test("todas as 50 páginas internas cabem em uma tela de celular", async ({ page }) => {
  test.setTimeout(150000);
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.setViewportSize({ width: 360, height: 800 });
  const pagesDir = path.join(root, "paginas");
  const pages = fs.readdirSync(pagesDir).filter((name) => name.endsWith(".html"));
  expect(pages).toHaveLength(50);
  for (const filename of pages) {
    await page.goto(`/paginas/${filename}`, { waitUntil: "domcontentloaded" });
    const dimensions = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(dimensions.document, `${filename} ultrapassa 360px`).toBeLessThanOrEqual(
      dimensions.viewport + 1,
    );
  }
});

test("JavaScript principal não contém erro de sintaxe", () => {
  const { execFileSync } = require("node:child_process");
  for (const js of fs.readdirSync(path.join(root, "js")).filter((f) => f.endsWith(".js"))) {
    execFileSync(process.execPath, ["--input-type=module", "--check"], {
      input: fs.readFileSync(path.join(root, "js", js), "utf8"),
    });
  }
});
