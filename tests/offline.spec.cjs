const { test, expect } = require("@playwright/test");
const criarServidor = require("./server.cjs");
const { once } = require("node:events");
test.use({ serviceWorkers: "allow" });
test("Pages instala o aplicativo, invalida a versão antiga e preserva o cache de outros sites", async ({
  page,
  context,
}) => {
  // A emulação do Firefox pode manter a rede do worker ativa. Interrompa também a origem local exclusiva deste teste.
  const servidor = criarServidor();
  servidor.listen(0, "127.0.0.1");
  await once(servidor, "listening");
  const porta = servidor.address().port;
  const origem = "http://127.0.0.1:" + porta;
  try {
    await page.goto(origem + "/img/logo-light.svg");
    await page.evaluate(async () => {
      await caches.open("uaicheguei:" + location.origin + "/UAIcheguei/:anterior");
      await caches.open("outro-app");
    });
    await page.goto(origem + "/UAIcheguei/");
    const escopo = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope);
    expect(escopo).toBe(new URL("/UAIcheguei/", page.url()).href);
    await page.waitForFunction(() =>
      navigator.serviceWorker.controller?.scriptURL.endsWith("/UAIcheguei/sw.js"),
    );
    await page.goto(origem + "/UAIcheguei/paginas/cliente.html?busca=tropeiro");
    await expect(page.locator('[data-add="tropeiro"]')).toBeEnabled();
    await page.goto(origem + "/UAIcheguei/paginas/conta.html");
    const dados = await page.evaluate(async () => {
      const nomes = await caches.keys();
      const urls = [];
      for (const nome of nomes)
        for (const req of await (await caches.open(nome)).keys()) {
          const cache = await caches.open(nome);
          urls.push(req.url, (await cache.match(req)).url);
        }
      return { nomes, urls };
    });
    expect(dados.nomes).toContain("outro-app");
    expect(dados.nomes.some((k) => k.endsWith(":anterior"))).toBe(false);
    expect(dados.urls.some((url) => url.includes("?") || url.includes("/conta.html"))).toBe(false);
    await context.setOffline(true);
    const fim = once(servidor, "close");
    servidor.close();
    servidor.closeAllConnections();
    await fim;
    await page.goto(origem + "/UAIcheguei/paginas/carrinho.html");
    await expect(page.locator("h1")).toContainText("precisa de conexão");
    await page.getByRole("link", { name: "Ver cardápio" }).click();
    await expect(page.locator(".grade-promocoes article")).toHaveCount(27);
    await expect(page.locator("#conexao")).toContainText("Sem conexão");
    servidor.listen(porta, "127.0.0.1");
    await once(servidor, "listening");
    await context.setOffline(false);
    await page.goto(origem + "/UAIcheguei/paginas/carrinho.html");
    await expect(page.locator(".uai-cart-empty")).toBeVisible();
  } finally {
    servidor.close();
    servidor.closeAllConnections();
  }
});
