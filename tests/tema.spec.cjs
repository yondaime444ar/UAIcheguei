const { test, expect } = require("@playwright/test");

const inicio = "/UAIcheguei/";
const botao = (page) => page.locator("#topo [data-tema-toggle]");
const animacoes = (page) => page.evaluate(() => window.efeitosDeTema);

test.use({ colorScheme: "light", reducedMotion: "no-preference" });

test.beforeEach(async ({ context }) => {
  // Conte cada início para detectar repetições e sobreposições mesmo depois da limpeza.
  await context.addInitScript(() => {
    window.efeitosDeTema = [];
    new MutationObserver((mudancas) => {
      for (const m of mudancas) {
        if (m.oldValue !== null) continue;
        window.efeitosDeTema.push({
          tipo: m.target.dataset.transicaoTema,
          telas: document.querySelectorAll("canvas[data-efeito-tema]").length,
          recortes: document.querySelectorAll(".tema-anterior").length,
        });
        // Repita o clique no próprio navegador antes do próximo quadro, mesmo sob carga.
        const repetir = window.repetirAoIniciar;
        window.repetirAoIniciar = null;
        repetir?.click();
      }
    }).observe(document, {
      subtree: true,
      attributeFilter: ["data-transicao-tema"],
      attributeOldValue: true,
    });
  });
});

async function conferirTema(page, modo) {
  const escuro = modo === "dark";
  await expect(page.locator("html")).toHaveAttribute("data-tema", escuro ? "escuro" : "claro");
  await expect(botao(page)).toHaveAccessibleName(escuro ? "Ativar tema claro" : "Ativar tema escuro");
  await expect(botao(page)).toHaveAttribute("aria-pressed", String(escuro));
  await expect(botao(page).locator("svg")).toHaveCount(1);
  await expect(botao(page).locator("svg circle")).toHaveCount(escuro ? 0 : 1);
  await expect(page.locator("#topo .uai-brand img")).toHaveAttribute(
    "src",
    new RegExp("logo-" + modo + "\\.svg$"),
  );
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("uaicheguei_theme_v1")))).toBe(modo);
}

async function conferirFim(page, esperadas, recortes = 1) {
  await expect(
    page.locator("html[data-transicao-tema], canvas[data-efeito-tema], .tema-anterior"),
  ).toHaveCount(0);
  if (esperadas) {
    expect(await animacoes(page)).toEqual(esperadas.map((tipo) => ({ tipo, telas: 1, recortes })));
  }
  expect(await page.pageErrors()).toEqual([]);
  const mensagens = await page.consoleMessages();
  expect(mensagens.filter((m) => m.type() === "error").map((m) => m.text())).toEqual([]);
}

test("o teclado ativa brasa e aurora sem roubar o foco nem sobrepor efeitos", async ({ page }) => {
  await page.goto(inicio);
  await expect(page.locator('#topo a[href$="favoritos.html"] + [data-tema-toggle]')).toHaveCount(1);
  await botao(page).evaluate((b) => {
    window.repetirAoIniciar = b;
  });
  await botao(page).press("Enter");
  await conferirTema(page, "dark");
  await conferirFim(page, ["brasa"]);
  await expect(botao(page)).toBeFocused();

  await page.keyboard.press("Space");
  await conferirTema(page, "light");
  await conferirFim(page, ["brasa", "aurora"]);
  await expect(botao(page)).toBeFocused();
});

test("movimento reduzido, navegação e eventos de outra aba não animam o tema", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(inicio);
  const aba = await context.newPage();
  await aba.goto(inicio + "paginas/conta.html");
  await page.bringToFront();
  await botao(page).click();
  for (const alvo of [page, aba]) {
    await conferirTema(alvo, "dark");
    await conferirFim(alvo, []);
  }
  await expect(aba.locator("#tema-conta")).toBeChecked();
  await aba.goto(inicio + "paginas/cliente.html");
  await conferirTema(aba, "dark");
  await conferirFim(aba, []);
  await aba.goBack();
  await conferirTema(aba, "dark");
  await conferirFim(aba, []);
});

test("o perfil mantém a preferência após novo toque e mudança de orientação", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(inicio + "paginas/conta.html");
  const preferencia = page.locator("#tema-conta");
  await preferencia.evaluate((caixa) => {
    window.repetirAoIniciar = caixa;
  });
  await preferencia.check();
  await page.setViewportSize({ width: 844, height: 390 });
  await conferirFim(page, ["brasa"]);
  await expect(preferencia).toBeChecked();
  await conferirTema(page, "dark");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await botao(page).click();
  await conferirTema(page, "light");
  await conferirFim(page, ["brasa", "aurora"]);
  await expect(preferencia).not.toBeChecked();
});

test("ativar movimento reduzido interrompe a animação e preserva o tema", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(inicio + "paginas/cliente.html");
  await botao(page).click();
  const efeito = page.locator("canvas[data-efeito-tema]");
  await expect(efeito).toBeVisible();
  await expect(efeito).toHaveCSS("pointer-events", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Dê ao navegador dois quadros para notificar a nova preferência.
  await page.evaluate(() => new Promise((fim) => requestAnimationFrame(() => requestAnimationFrame(fim))));
  expect(await efeito.count()).toBe(0);
  await conferirTema(page, "dark");
  await botao(page).click();
  await conferirTema(page, "light");
  await conferirFim(page, ["brasa"]);
  await expect(page.locator(".grade-promocoes > article")).toHaveCount(27);
});

test("a alternativa sem recorte CSS troca o tema e libera o botão", async ({ page }) => {
  await page.addInitScript(() => {
    const suporta = CSS.supports.bind(CSS);
    CSS.supports = (...args) => !args[0].includes("clip-path") && suporta(...args);
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(inicio + "paginas/login.html");
  await page.locator("#email").fill("cliente@example.com");
  await botao(page).click();
  await conferirTema(page, "dark");
  await conferirFim(page, ["brasa"], 0);
  await botao(page).click();
  await conferirTema(page, "light");
  await conferirFim(page, ["brasa", "aurora"], 0);
  await expect(page.locator("#email")).toHaveValue("cliente@example.com");
});

test("a falha na criação do contexto de desenho não impede alternar o tema", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto(inicio + "paginas/carrinho.html");
  for (const modo of ["dark", "light"]) {
    await botao(page).click();
    await conferirTema(page, modo);
    await conferirFim(page);
  }
  await expect(page.locator(".uai-cart-empty")).toBeVisible();
});

// O DOM já está no tema de destino enquanto parte da tela ainda exibe o anterior.
// Ler a captura detecta regressões de composição que data-tema sozinho não revela.
async function amostrarTela(page) {
  const foto = await page.screenshot();
  return page.evaluate(async (png) => {
    const img = new Image();
    img.src = "data:image/png;base64," + png;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const faixa = (y) => {
      const pixels = ctx.getImageData(0, y, img.width, 44).data;
      let claro = 0;
      for (let i = 0; i < pixels.length; i += 4)
        if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 440) claro++;
      return (4 * claro) / pixels.length;
    };
    return { topo: faixa(8), barra: faixa(img.height - 56) };
  }, foto.toString("base64"));
}

test("após rolar, a frente troca o topo antes da barra fixa nos dois sentidos", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(inicio);
  await page.evaluate(() => window.scrollTo(0, 430));
  await expect(botao(page)).toBeInViewport();
  const inicioRelogio = new Date(2026, 5, 18, 12);
  await page.clock.install({ time: inicioRelogio });
  await page.clock.pauseAt(new Date(+inicioRelogio + 1000));
  for (const destinoEscuro of [true, false]) {
    const antes = await amostrarTela(page);
    await botao(page).evaluate((b) => b.click());
    await page.clock.runFor(720);
    const meio = await amostrarTela(page);
    expect(Math.abs(meio.barra - antes.barra)).toBeLessThan(0.05);
    expect(destinoEscuro ? meio.topo : 1 - meio.topo).toBeLessThan(0.25);
    await page.clock.fastForward(1600);
    const depois = await amostrarTela(page);
    expect(Math.abs(depois.barra - antes.barra)).toBeGreaterThan(0.6);
    expect(await page.evaluate(() => scrollY)).toBe(430);
  }
  await conferirFim(page, ["brasa", "aurora"]);
});

test("voltar imediatamente do carrinho preserva a escolha sem repetir a transição", async ({ page }) => {
  await page.goto(inicio);
  await botao(page).click();
  await page.goto(inicio + "paginas/carrinho.html");
  await page.goBack();
  await conferirTema(page, "dark");
  await expect(page.locator(".tema-anterior, canvas[data-efeito-tema]")).toHaveCount(0);
  // O navegador pode restaurar a página em memória ou criar um novo documento.
  expect((await animacoes(page)).length).toBeLessThanOrEqual(1);
  expect(await page.pageErrors()).toEqual([]);
  await page.getByRole("searchbox").fill("tropeiro");
  await expect(page.locator(".uai-search-results")).toContainText("Feijão-tropeiro");
});
