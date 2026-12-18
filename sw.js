// Atualize a versão quando mudar a base offline. Cada instalação fica restrita ao escopo do Pages.
const escopo = self.registration.scope;
const prefixo = "uaicheguei:" + escopo + ":";
const versao = prefixo + "v5";
const essenciais = [
    "index.html",
    "paginas/cliente.html",
    "paginas/offline.html",
    "css/style.css",
    "js/tema.js",
    "js/transicao-tema.js",
    "js/fornalha.js",
    "js/uai-enhancements.js",
    "js/dados.js",
    "js/busca.js",
    "js/vitrine.js",
    "js/catalogo.js",
    "img/logo-light.svg",
    "img/logo-dark.svg",
    "img/serras.svg",
    "img/feijao-tropeiro.webp",
    "img/card-feijao-tropeiro.webp",
    "vendor/dm-sans.woff2",
    "vendor/icones.js",
    "vendor/fuse.js",
    "manifest.webmanifest",
];
self.addEventListener("install", (evento) => {
    evento.waitUntil(caches.open(versao).then((cache) => cache.addAll(essenciais)));
});
self.addEventListener("activate", (evento) => {
    evento.waitUntil(
        (async () => {
            for (const nome of await caches.keys()) {
                if (nome.startsWith(prefixo) && nome !== versao) await caches.delete(nome);
            }
            await self.clients.claim();
        })(),
    );
});
async function obter(req, arquivo) {
    const cache = await caches.open(versao);
    // A chave nunca inclui buscas, endereços ou outras entradas do usuário.
    const chave = new URL(arquivo, escopo).href;
    try {
        const resposta = await fetch(req);
        if (!new URL(req.url).search && resposta.ok && resposta.type === "basic" && !resposta.redirected) {
            try {
                await cache.put(chave, resposta.clone());
            } catch {
                /* A resposta da rede continua utilizável sem espaço no cache. */
            }
        }
        return resposta;
    } catch {
        const copia = await cache.match(chave);
        if (copia) return copia;
        if (req.mode === "navigate") return cache.match("paginas/offline.html");
        if (req.destination === "image") return cache.match("img/logo-light.svg");
        return Response.error();
    }
}
self.addEventListener("fetch", (evento) => {
    const req = evento.request;
    if (req.method !== "GET" || !req.url.startsWith(escopo)) return;
    const arquivo = req.url.slice(escopo.length).split("?")[0] || "index.html";
    if (
        !/^(?:index\.html|manifest\.webmanifest|paginas\/[a-z-]+\.html|(?:css|js|img|vendor)\/[\w.-]+\.(?:js|css|woff2|webp|svg|png))$/.test(
            arquivo,
        )
    )
        return;
    // Os documentos são estáticos. Nunca guardar respostas de áreas pessoais ou de gestão.
    if (
        /^paginas\/(login|cadastro|senha|conta|pedidos|carrinho|pagamento|confirmado|favoritos|admin|entregador|restaurante)\.html$/.test(
            arquivo,
        )
    ) {
        evento.respondWith(
            fetch(req).catch(() =>
                caches.open(versao).then((cache) => cache.match("paginas/offline.html")),
            ),
        );
        return;
    }
    evento.respondWith(obter(req, arquivo));
});
