const { test, expect } = require("@playwright/test");

const email = "exemplo@example.com";
const senhaFicticia = "Teste" + Date.now() + "!";

async function checarPrivacidade(page) {
    const valores = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    expect(valores).not.toContain(senhaFicticia);
    expect(valores).not.toContain(email);
    expect(page.url()).not.toContain(senhaFicticia);
}

test("cadastro respeita o aniversário de 18 anos e valida os campos", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 5, 18, 12));
    await page.goto("/paginas/cadastro.html");
    const data = page.locator("#nascimento");
    const enviar = page.locator("button[type=submit]");
    await expect(data).toHaveAttribute("max", "2026-06-18");
    await page.locator("#nome").fill("Ana");
    await page.locator("#email").fill("invalido@exemplo");
    await data.fill("2026-06-19");
    await page.locator("#senha").fill(senhaFicticia);
    await expect(page.locator("#seguranca")).toContainText("Forte");
    await page.locator("#confirmar-senha").fill(senhaFicticia + "x");
    await enviar.click();
    await expect(data).toBeFocused();
    await expect(page.locator("#erro-nascimento")).toContainText("futuras");
    await expect(page.locator("#erro-email")).toBeVisible();
    await expect(page.locator("#erro-confirmar-senha")).toContainText("não conferem");
    await page.locator("#email").fill(email);
    await page.locator("#confirmar-senha").fill(senhaFicticia);
    for (const menor of ["2008-07-01", "2008-06-19", "2009-01-01"]) {
        await data.fill(menor);
        await enviar.click();
        await expect(page.locator("#erro-nascimento")).toContainText("18 anos");
    }
    await data.fill("2008-06-18");
    await enviar.click();
    await expect(page.locator("#resultado h2")).toBeFocused();
    await expect(page.locator("#resultado")).toContainText("Cadastro simulado");
    await checarPrivacidade(page);
    await page.locator("#resultado a").click();
    await expect(page).toHaveURL(/login\.html$/);
});

test("login demonstra os quatro perfis, sem credenciais armazenadas", async ({ page }) => {
    for (const perfil of ["cliente", "restaurante", "admin", "entregador"]) {
        await page.goto("/paginas/login.html");
        await page.selectOption("#perfil", perfil);
        await page.locator("#email").fill(email);
        await page.locator("#senha").fill(senhaFicticia);
        await page.getByRole("button", { name: "Mostrar senha" }).press("Enter");
        await expect(page.locator("#senha")).toHaveAttribute("type", "text");
        await page.getByRole("button", { name: "Ocultar senha" }).click();
        await expect(page.locator("#senha")).toHaveAttribute("type", "password");
        await page.locator("#senha").press("Enter");
        await expect(page).toHaveURL(new RegExp("/paginas/" + perfil + "\\.html$"));
        expect(await page.evaluate(() => sessionStorage.getItem("uaicheguei_sessao"))).toBe(perfil);
        await checarPrivacidade(page);
    }
    await page.goto("/paginas/conta.html");
    await page.locator("#sair").click();
    await expect(page).toHaveURL(/login\.html$/);
    expect(await page.evaluate(() => sessionStorage.getItem("uaicheguei_sessao"))).toBeNull();
});

test("a recuperação simulada valida e descarta as senhas", async ({ page }) => {
    await page.goto("/paginas/login.html");
    await page.getByText("Esqueci minha senha").click();
    const enviar = page.locator("button[type=submit]");
    await enviar.click();
    await expect(page.locator("#erro-email")).toBeVisible();
    await page.locator("#email").fill(email);
    await enviar.click();
    await expect(page.locator("#senha")).toBeFocused();
    await page.locator("#senha").fill(senhaFicticia);
    await page.locator("#confirmar-senha").fill(senhaFicticia);
    await enviar.click();
    await expect(page.locator("#resultado")).toContainText("Redefinição simulada");
    await expect(page.locator("#senha")).toHaveValue("");
    await checarPrivacidade(page);
});

test("perfil no celular conserva endereços e preferências e confirma remoção", async ({ page }) => {
    await page.setViewportSize({width: 320, height: 720});
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/paginas/conta.html");
    const salvar = page.locator("#form-conta button[type=submit]");
    await page.locator("#nome").fill("Perfil Demonstração");
    await page.locator("#tema-conta").check();
    await page.locator("#notificacoes").uncheck();
    await page.locator("#telefone").fill("31988880000");
    await page.locator("#incluir-endereco").click();
    const alternativo = page.locator("#alternativos textarea");
    const endereco = "Rua Dois, 35 - Centro, Unaí/MG";
    await alternativo.fill(await page.locator("#endereco").inputValue());
    await salvar.click();
    await expect(page.locator("#alternativos")).toContainText("já informou");
    await alternativo.fill(endereco);
    await salvar.click();
    await expect(page.locator("#aviso-conta")).toContainText("somente neste navegador");
    await page.reload();
    await expect(page.locator("#tema-conta")).toBeChecked();
    await expect(page.locator("#notificacoes")).not.toBeChecked();
    await expect(page.locator(".avatar-conta")).toHaveText("PD");
    await expect(page.locator("#telefone")).toHaveValue("(31) 98888-0000");
    await expect(alternativo).toHaveValue(endereco);
    page.once("dialog", dialog => dialog.dismiss());
    await page.locator("#alternativos button").click();
    await expect(alternativo).toHaveCount(1);
    page.once("dialog", dialog => dialog.accept());
    await page.locator("#alternativos button").click();
    await salvar.click();
    await page.reload();
    await expect(alternativo).toHaveCount(0);
});

test("o checkout lê os endereços e o complemento do perfil", async ({ page }) => {
    await page.goto("/paginas/conta.html#enderecos");
    await page.locator("#nome").fill("Cliente de teste");
    await page.locator("#complemento").fill("Bloco C");
    await page.locator("#incluir-endereco").click();
    const outro = "Avenida Minas, 83, Centro, Ouro Preto/MG";
    await page.locator("#alternativos textarea").fill(outro);
    await page.locator("#form-conta button[type=submit]").click();
    await expect(page.locator("#aviso-conta")).toContainText("somente neste navegador");
    await page.evaluate(() => localStorage.setItem("uaicheguei_cart_v1", JSON.stringify([{id: "tropeiro", qty: 1}])));
    await page.goto("/paginas/pagamento.html");
    const form = page.locator("#form-pagamento");
    await expect(form.locator('[name="nome"]')).toHaveValue("Cliente de teste");
    await expect(form.locator('[name="complemento"]')).toHaveValue("Bloco C");
    await form.locator('[name="destino"]').selectOption(outro);
    await expect(form.locator('[name="endereco"]')).toHaveValue(outro);
    await expect(form.locator('[name="complemento"]')).toHaveValue("");
});

test("perfil avisa quando o navegador não consegue salvar", async ({ page }) => {
    await page.goto("/paginas/conta.html");
    await page.evaluate(() => {
        Storage.prototype.setItem = () => { throw new DOMException("Sem espaço", "QuotaExceededError"); };
    });
    await page.locator("#nome").fill("Teste sem espaço");
    await page.locator("#form-conta button[type=submit]").click();
    await expect(page.locator("#aviso-conta")).toContainText("Não foi possível salvar");
    expect(await page.evaluate(() => localStorage.getItem("uaicheguei_profile_v1"))).toBeNull();
    const outraAba = await page.context().newPage();
    await outraAba.goto("/paginas/conta.html");
    await expect(outraAba.locator("#nome")).not.toHaveValue("Teste sem espaço");
});
