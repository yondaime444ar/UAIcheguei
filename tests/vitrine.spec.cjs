const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const chaveEstoque = "uaicheguei_indisponiveis_v1";
const alterar = (page, chave, valor) =>
  page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [chave, valor]);
const quantidade = (page) => page.locator(".grade-promocoes > article");
test("catálogo por teclado, erros de digitação, histórico e limpeza", async ({ page }) => {
  await page.goto("/UAIcheguei/");
  const busca = page.getByRole("searchbox");
  await busca.fill("marguerit");
  await busca.press("ArrowDown");
  const sugestao = page.locator(".uai-search-card").first();
  await expect(sugestao).toBeFocused();
  await expect(sugestao).toContainText("Pizza marguerita");
  await expect(sugestao.locator("mark")).toContainText("marguerit");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/UAIcheguei\/paginas\/marguerita.html$/);
  await busca.focus();
  await expect(page.locator("[data-busca]")).toContainText("marguerit");
  await page.getByText("Limpar histórico").click();
  await expect(page.locator("[data-busca]")).toHaveCount(0);
  await busca.fill("feijao");
  await expect(page.locator(".uai-search-results")).toContainText("Feijão-tropeiro");
  await page.getByRole("button", { name: "Limpar pesquisa" }).click();
  await expect(busca).toHaveValue("");
  await expect(busca).toBeFocused();
  await busca.fill("zxyvyqz");
  await expect(page.locator(".uai-search-results")).toContainText("Nenhum resultado");
});
test("filtros combinados, ordenação e reset em tela pequena", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 620 });
  await page.goto("/paginas/cliente.html");
  await expect(quantidade(page)).toHaveCount(27);
  await page.getByRole("button", { name: "Filtros", exact: true }).click();
  await page.locator("[name=preco]").selectOption("1500");
  await expect(quantidade(page)).toHaveCount(7);
  await page.locator("[name=ordem]").selectOption("low");
  await expect(quantidade(page).first()).toContainText("Limonada");
  await page.getByLabel("Restaurantes favoritos").check();
  await expect(quantidade(page)).toHaveCount(0);
  await page.getByText("Limpar filtros").click();
  await expect(quantidade(page)).toHaveCount(27);
  await page.getByLabel("Frete grátis").check();
  await page.locator("[name=tempo]").selectOption("30");
  await page.locator("[name=avaliacao]").selectOption("4.8");
  await expect(quantidade(page)).toHaveCount(2);
});
test("favoritos, chips e disponibilidade acompanham outra aba", async ({ page, context }) => {
  await page.goto("/paginas/favoritos.html");
  await expect(page.locator(".vazio")).toBeVisible();
  const aba = await context.newPage();
  await aba.goto("/paginas/cliente.html?busca=tropeiro");
  await aba.locator('[data-favorito="tropeiro"]').click();
  await expect(quantidade(page)).toHaveCount(1);
  await alterar(page, chaveEstoque, ["tropeiro"]);
  await expect(aba.locator('[data-add="tropeiro"]')).toBeDisabled();
  await aba.goto("/paginas/tropeiro.html");
  await expect(aba.locator(".comprar .botao")).toBeDisabled();
  await alterar(page, chaveEstoque, []);
  await expect(aba.locator(".comprar .botao")).toBeEnabled();
  await aba.goto("/paginas/restaurantes.html");
  await aba.locator('[data-favorito="meatz"]').click();
  await expect(quantidade(page)).toHaveCount(2);
  await expect(page.locator(".chips button")).toHaveCount(3);
  await page.reload();
  await page.locator('[data-favorito="meatz"]').click();
  await expect(quantidade(page)).toHaveCount(1);
  await expect(page.locator(".chips")).toBeHidden();
});
test("observações diferentes não sobrescrevem um item já adicionado", async ({ page }) => {
  await page.goto("/paginas/hamburguer.html");
  const nota = page.locator("#nota");
  await nota.fill("Sem cebola");
  await page.locator(".comprar .botao").click();
  await nota.fill("Sem ketchup");
  await page.locator(".comprar .botao").click();
  await expect(page.locator("#aviso-global")).toContainText("já está no carrinho");
  await page.goto("/paginas/carrinho.html");
  await expect(page.locator("textarea")).toHaveValue("Sem cebola");
});
test("o recibo permanece ligado ao pedido original após nova compra", async ({ page, context }) => {
  const outra = await context.newPage();
  for (const aba of [page, outra]) {
    await aba.goto("/paginas/tropeiro.html");
    await aba.locator(".comprar .botao").click();
    await aba.goto("/paginas/pagamento.html");
    await aba.getByLabel("Pix").check();
    await aba.locator("#uai-confirm-order").click();
    await expect(aba.locator("#confirmacao-texto")).toContainText("DEMO-");
  }
  const id = new URL(page.url()).hash.slice(1);
  expect(id).not.toEqual(new URL(outra.url()).hash.slice(1));
  await page.reload();
  await expect(page.locator("#confirmacao-texto")).toContainText(id);
});
test("o painel encerra a sessão de demonstração no celular", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/paginas/login.html");
  await page.evaluate(() => sessionStorage.setItem("uaicheguei_sessao", "restaurante"));
  await page.goto("/paginas/restaurante.html");
  await page.getByRole("link", { name: "Sair da conta" }).click();
  await expect(page).toHaveURL(/login.html$/);
  expect(await page.evaluate(() => sessionStorage.getItem("uaicheguei_sessao"))).toBeNull();
});
test("modo escuro do sistema e acessibilidade da vitrine", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/UAIcheguei/");
  await expect(page.locator("html")).toHaveAttribute("data-tema", "escuro");
  await expect(page.locator("#topo .uai-brand img")).toHaveAttribute("src", /logo-dark/);
  const relatorio = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(relatorio.violations).toEqual([]);
});
