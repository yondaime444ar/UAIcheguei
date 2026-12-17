const { test, expect } = require("@playwright/test");

const cart = "uaicheguei_cart_v1";
const orders = "uaicheguei_demo_orders_v1";
const coupon = "uaicheguei_cupom_v1";
const produto = { id: "hamburguer", qty: 1 };
const ler = (page, chave) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), chave);
const abrir = async (page, pagina, dados = {}) => {
    await page.goto("/paginas/carrinho.html");
    await page.evaluate(dados => {
        for (const [k, v] of Object.entries(dados)) localStorage.setItem(k, JSON.stringify(v));
    }, { [cart]: [produto], ...dados });
    await page.goto("/paginas/" + pagina + ".html");
};

test("cupom, quantidade, observação, desfazer e limpeza com confirmação", async ({ page }) => {
    await abrir(page, "carrinho");
    const total = page.locator(".compras-total");
    const aplicar = page.getByRole("button", { name: "Aplicar", exact: true });
    const cupom = page.getByLabel("Cupom de desconto");
    await expect(total).toContainText("35,00");
    await cupom.fill("invalido");
    await aplicar.click();
    await expect(page.locator("#erro-cupom")).toContainText("inválido");
    await cupom.fill("uai10");
    await aplicar.click();
    await expect(total).toContainText("31,91");
    await page.getByRole("button", { name: "Aumentar quantidade" }).click();
    await expect(total).toContainText("59,72");
    await page.locator(".compras-nota summary").click();
    await page.getByLabel("Observação para Hambúrguer").fill("Sem sal");
    await page.reload();
    await expect(page.getByLabel("Observação para Hambúrguer")).toHaveValue("Sem sal");
    await page.getByRole("button", { name: "Remover", exact: true }).click();
    await expect(page.locator(".uai-cart-empty")).toBeVisible();
    await page.getByRole("button", { name: "Desfazer" }).click();
    await expect(total).toContainText("59,72");
    await page.getByRole("button", { name: "Remover cupom" }).click();
    await cupom.fill("FRETEGRATIS");
    await aplicar.click();
    await expect(total).toContainText("61,80");
    await page.getByRole("button", { name: "Limpar carrinho" }).click();
    await page.keyboard.press("Escape");
    await expect(total).toBeVisible();
    await page.getByRole("button", { name: "Limpar carrinho" }).click();
    await page.getByRole("button", { name: "Sim, limpar" }).click();
    await expect(page.locator(".uai-cart-empty")).toBeVisible();
    expect(await ler(page, cart)).toEqual([]);
    expect(await ler(page, coupon)).toBe("");
});

test("endereços do perfil, validação, histórico, etapas simuladas e repetição", async ({ page }) => {
    const endereco = "Rua Dois, 200";
    await abrir(page, "pagamento", {
        [cart]: [{ ...produto, note: "Sem sal" }],
        [coupon]: "PRIMEIRACOMPRA",
        uaicheguei_profile_v1: { nome: "Maria", endereco: "Rua Um, 10", complemento: "Bloco C", enderecos: [endereco] }
    });
    await expect(page.locator(".compras-total")).toContainText("27,00");
    await page.getByLabel("Escolha um endereço").selectOption({ label: endereco });
    await expect(page.getByLabel("Complemento")).toHaveValue("");
    await page.getByLabel("Observações para a entrega").fill("Entregar na portaria");
    await page.getByLabel("Pix").check();
    await page.getByLabel("Quem vai receber?").fill("   ");
    await page.locator("#uai-confirm-order").click();
    await expect(page.getByLabel("Quem vai receber?")).toBeFocused();
    await page.getByLabel("Quem vai receber?").fill("Maria");
    await page.locator("#uai-confirm-order").click();
    await expect(page.locator("#confirmacao-texto")).toContainText("Maria");
    await expect(page.locator("#recibo .desconto")).toContainText("PRIMEIRACOMPRA");
    await expect(page.locator("#recibo .compras-total")).toContainText("27,00");
    const pedidos = await ler(page, orders);
    expect(pedidos).toHaveLength(1);
    expect(pedidos[0]).toMatchObject({ address: endereco, note: "Entregar na portaria", totalCents: 2700, method: "Pix" });
    await page.getByRole("link", { name: "Acompanhar pedidos" }).click();
    await expect(page.locator("#historico")).toContainText("Sem sal");
    for (const etapa of ["Pedido confirmado", "Em preparação", "Saiu para entrega", "Entregue"]) {
        await page.getByRole("button", { name: "Simular próxima etapa" }).click();
        await expect(page.locator('[aria-current="step"]')).toContainText(etapa);
    }
    await page.reload();
    await expect(page.locator(".etapa-atual")).toHaveText("Entregue");
    await page.getByRole("button", { name: "Repetir pedido" }).click();
    await expect(page.locator(".compras-total")).toContainText("35,00");
    await page.getByLabel("Cupom de desconto").fill("PRIMEIRACOMPRA");
    await page.getByRole("button", { name: "Aplicar", exact: true }).click();
    await expect(page.locator("#erro-cupom")).toContainText("primeira compra");
});

test("falha de gravação do histórico mantém a cesta e impede confirmação enganosa", async ({ page }) => {
    await abrir(page, "pagamento");
    await page.evaluate(chave => {
        const gravar = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
            if (k === chave) throw new DOMException("Cota excedida", "QuotaExceededError");
            return gravar.call(this, k, v);
        };
    }, orders);
    await page.getByLabel("Pix").check();
    await page.locator("#uai-confirm-order").click();
    await expect(page.locator("#erro-pagamento")).toContainText("preservado");
    expect(await ler(page, cart)).toEqual([produto]);
    expect(await ler(page, orders)).toBeNull();
});

test("valores adulterados, histórico inválido, cupom personalizado e indisponibilidade", async ({ page }) => {
    const erros = [];
    page.on("pageerror", erro => erros.push(erro.message));
    await abrir(page, "carrinho", {
        [cart]: [{ ...produto, priceCents: -1 }, { ...produto, qty: -2 }, { id: "inexistente", qty: 1 }],
        [orders]: [null, { id: "sem-itens" }],
        [coupon]: "TREM15",
        uaicheguei_cupons_v1: [{ codigo: "TREM15", percentual: 15, ativo: true }],
        uaicheguei_indisponiveis_v1: ["hamburguer"]
    });
    await expect(page.locator(".compras-total")).toContainText("30,36");
    await expect(page.locator(".compras-resumo")).toContainText("indisponíveis");
    await page.goto("/paginas/pagamento.html");
    await expect(page.locator("#uai-confirm-order")).toBeDisabled();
    await page.goto("/paginas/pedidos.html");
    await expect(page.locator(".uai-cart-empty")).toBeVisible();
    expect(erros).toEqual([]);
});

test("a disponibilidade acompanha outras abas e uma gravação inválida não apaga o histórico", async ({ page }) => {
    await abrir(page, "pagamento");
    const aba = await page.context().newPage();
    await aba.goto("/paginas/pedidos.html");
    await aba.evaluate(() => localStorage.setItem("uaicheguei_indisponiveis_v1", '["hamburguer"]'));
    await expect(page.locator("#uai-confirm-order")).toBeDisabled();
    await aba.evaluate(() => localStorage.setItem("uaicheguei_indisponiveis_v1", "[]"));
    await expect(page.locator("#uai-confirm-order")).toBeEnabled();
    await aba.close();
    await page.evaluate(k => localStorage.setItem(k, "["), orders);
    await page.getByLabel("Pix").check();
    await page.locator("#uai-confirm-order").click();
    await expect(page.locator("#erro-pagamento")).toContainText("preservado");
    expect(await page.evaluate(k => localStorage.getItem(k), orders)).toBe("[");
    expect(await ler(page, cart)).toEqual([produto]);
});
