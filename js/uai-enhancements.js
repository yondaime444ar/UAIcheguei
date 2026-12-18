import { alternarTema, interromperTransicao } from "./transicao-tema.js";
import {
    icone,
    ler,
    salvar,
    lista,
    avisar,
    carrinho,
    pagina,
    imagem,
    interna,
    escapar,
    produtos,
} from "./dados.js";
import { restaurantes } from "./catalogo.js";

const compacta = document.body.classList.contains("compacto");
const atual = location.pathname.split("/").pop() || "index.html";
const inicio = interna ? "../index.html" : "index.html";
const chaveTema = "uaicheguei_theme_v1";
const chaveFavoritos = "uaicheguei_favorites_v1";
const ids = new Set([...produtos, ...restaurantes].map((p) => p.id));
export function favoritos() {
    return new Set(lista(chaveFavoritos).filter((id) => ids.has(id)));
}
function link(url, nome, simbolo, contador = "") {
    return `<a href="${pagina(url)}" ${atual === url ? 'aria-current="page"' : ""}>${icone(simbolo)}${nome}${contador ? `<span hidden data-contador="${contador}"></span>` : ""}</a>`;
}
const topo = document.querySelector("#topo");
function navegacao() {
    let sessao;
    try {
        sessao = sessionStorage.getItem("uaicheguei_sessao");
    } catch {}
    const perfil = ["restaurante", "admin", "entregador"].includes(sessao)
        ? sessao + ".html"
        : "conta.html";
    const buscaId = interna ? "busca-cliente" : "uai-busca-home";
    const sair = document.querySelector(".mudar-acesso");
    if (sessao && sair) {
        sair.textContent = "Sair da conta";
        sair.onclick = (e) => {
            try {
                sessionStorage.removeItem("uaicheguei_sessao");
            } catch {
                e.preventDefault();
                avisar("Não foi possível sair desta aba.");
            }
        };
    }
    const marca = `<a class="uai-brand" href="${inicio}" aria-label="UAI CHEGUEI"><img width="44" height="44" alt=""><span>UAI <b>CHEGUEI</b></span></a>`;
    const tema = '<button class="circular" type="button" data-tema-toggle></button>';
    const favorito = link("favoritos.html", "Favoritos", "heart", "favoritos");
    const carrinhoLink = link("carrinho.html", "Carrinho", "shopping-bag", "carrinho");
    const local = ler("uaicheguei_profile_v1", {})?.endereco;
    const destino = typeof local === "string" && local.trim() ? local : "Uberlândia, MG";
    topo.insertAdjacentHTML("beforebegin", '<a class="pular" href="#conteudo">Pular para o conteúdo</a>');
    topo.innerHTML = `<div class="container cabeca">${marca}
 ${
     compacta
         ? `<a class="retorno" href="${inicio}">Voltar ao início</a>${tema}`
         : `
 <a class="local" href="${pagina("conta.html")}#enderecos" aria-label="Endereço de entrega: ${escapar(destino)}">${icone("map-pin")}<span>${escapar(destino)}</span>${icone("chevron-down")}</a>
 <form class="busca" role="search" action="${pagina("cliente.html")}">
 <button type="submit" aria-label="Pesquisar">${icone("search")}</button>
 <input type="search" id="${buscaId}" aria-label="Buscar pratos ou restaurantes" placeholder="Buscar pratos e lojas" autocomplete="off" maxlength="80" name="busca">
 <button type="button" data-apagar-busca aria-label="Limpar pesquisa">${icone("x")}</button>
 <div class="uai-search-results" hidden></div>
 </form>
 <nav class="acoes" aria-label="Sua conta">
 ${favorito}${tema}${carrinhoLink}
 <a class="entrar ${sessao || interna ? "perfil" : ""}" href="${pagina(sessao || interna ? perfil : "login.html")}">${icone("user-round")}${sessao || interna ? "Perfil" : "Entrar"}</a>
 </nav>`
 }</div>`;
    if (!compacta) {
        topo.insertAdjacentHTML(
            "afterend",
            `<nav class="atalhos container" aria-label="Cardápio">
 ${link("cliente.html", "Cardápio", "utensils")}${link("categorias.html", "Categorias", "layout-grid")}${link("ofertas.html", "Ofertas", "badge-percent")}${link("restaurantes.html", "Restaurantes", "store")}${link("pedidos.html", "Meus pedidos", "receipt")}
 <span class="demo">${icone("info")} Demonstração local</span></nav>`,
        );
        document.body.insertAdjacentHTML(
            "beforeend",
            `<nav class="barra" aria-label="Navegação móvel"><a href="${inicio}" ${interna ? "" : 'aria-current="page"'}>${icone("house")}Início</a>${link("cliente.html", "Cardápio", "utensils")}${link("pedidos.html", "Pedidos", "receipt")}${carrinhoLink}${link(perfil, "Perfil", "user-round")}</nav>`,
        );
    }
    const rodape = document.querySelector("#rodape");
    if (rodape)
        rodape.innerHTML = `<div class="container"><div>${marca}<p>Feito em Minas Gerais · 1º DSB</p></div>
 <nav aria-label="Descobrir"><strong>Explore</strong><a href="${pagina("explorar.html")}">Descobrir sabores</a><a href="${pagina("ofertas.html")}">Ofertas</a><a href="${pagina("restaurantes.html")}">Restaurantes</a></nav>
 <nav aria-label="Perfil"><strong>Sua conta</strong><a href="${pagina("login.html")}">Entrar</a><a href="${pagina("cadastro.html")}">Criar conta</a><a href="${pagina("pedidos.html")}">Meus pedidos</a></nav>
 <nav aria-label="Simulações"><strong>Painéis de demonstração</strong><a href="${pagina("restaurante.html")}">Proprietário</a><a href="${pagina("entregador.html")}">Entregador</a><a href="${pagina("admin.html")}">Administração</a></nav>
 <p>Projeto acadêmico. Preços, avaliações e prazos são ilustrativos. Não há pedidos, entregas ou pagamentos reais.</p></div>`;
}
function tema(escuro) {
    document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
    document
        .querySelectorAll(".uai-brand img")
        .forEach((img) => (img.src = imagem(escuro ? "../img/logo-dark.svg" : "../img/logo-light.svg")));
    document.querySelectorAll("[data-tema-toggle]").forEach((btn) => {
        const nome = "Ativar tema " + (escuro ? "claro" : "escuro");
        btn.setAttribute("aria-label", nome);
        btn.title = nome;
        btn.setAttribute("aria-pressed", String(escuro));
        if (btn.classList.contains("circular")) btn.innerHTML = icone(escuro ? "moon" : "sun");
    });
    document.dispatchEvent(new Event("tema"));
}
function atualizar() {
    const local = document.querySelector(".local");
    const endereco = ler("uaicheguei_profile_v1", {})?.endereco;
    if (local) {
        const destino = typeof endereco === "string" && endereco.trim() ? endereco : "Uberlândia, MG";
        local.querySelector("span").textContent = destino;
        local.setAttribute("aria-label", "Endereço de entrega: " + destino);
    }
    const salvos = favoritos();
    const qtd = carrinho().reduce((total, item) => total + item.qty, 0);
    document.querySelectorAll("[data-contador]").forEach((el) => {
        const n = el.dataset.contador === "carrinho" ? qtd : salvos.size;
        el.hidden = !n;
        el.textContent = n > 99 ? "99+" : n;
    });
    document.querySelectorAll("[data-favorito]").forEach((btn) => {
        const ativo = salvos.has(btn.dataset.favorito);
        btn.setAttribute("aria-pressed", String(ativo));
        btn.setAttribute(
            "aria-label",
            (ativo ? "Remover dos favoritos: " : "Salvar nos favoritos: ") + btn.dataset.nome,
        );
    });
}
navegacao();
tema(document.documentElement.dataset.tema === "escuro");
atualizar();
document.addEventListener("click", (event) => {
    const botaoTema = event.target.closest("[data-tema-toggle]");
    if (botaoTema) {
        const escuro = document.documentElement.dataset.tema !== "escuro";
        alternarTema(botaoTema, escuro, () => {
            tema(escuro);
            salvar(chaveTema, escuro ? "dark" : "light");
        });
    }
    const btn = event.target.closest("[data-favorito]");
    if (btn) {
        const id = btn.dataset.favorito,
            salvos = favoritos(),
            remover = salvos.has(id);
        if (remover) salvos.delete(id);
        else salvos.add(id);
        if (salvar(chaveFavoritos, [...salvos]))
            avisar(remover ? "Removido dos favoritos." : "Salvo nos favoritos.");
    }
});
document.addEventListener("dados", atualizar);
document.addEventListener("vitrine", atualizar);
window.addEventListener("pageshow", (evento) => {
    if (evento.persisted) {
        tema(
            ler(chaveTema, matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") ===
                "dark",
        );
        document.dispatchEvent(new CustomEvent("dados", { detail: null }));
    }
    atualizar();
});
window.addEventListener("storage", (e) => {
    if (e.key === chaveTema) {
        interromperTransicao();
        tema(ler(chaveTema, "light") === "dark");
    }
    document.dispatchEvent(new CustomEvent("dados", { detail: e.key }));
});
function conexao() {
    let alerta = document.getElementById("conexao");
    if (!alerta) {
        alerta = document.createElement("div");
        alerta.id = "conexao";
        alerta.setAttribute("role", "status");
        (document.querySelector(".atalhos") || topo).after(alerta);
    }
    alerta.textContent = navigator.onLine ? "" : "Sem conexão. Algumas páginas podem estar indisponíveis.";
}
window.addEventListener("online", conexao);
window.addEventListener("offline", conexao);
conexao();
if (!compacta) {
    const { iniciarBusca } = await import("./busca.js");
    iniciarBusca();
}

document.addEventListener("focusin", (evento) => {
    const alvo = evento.target;
    const trilho = alvo.closest(".trilho,.categorias,.chips,.atalhos");
    if (!trilho || alvo === trilho || !alvo.matches(":focus-visible")) return;
    const item = alvo.closest("article") || alvo;
    const pos = item.getBoundingClientRect(),
        limites = trilho.getBoundingClientRect();
    if (pos.left < limites.left + 3 || pos.right > limites.right - 3) {
        trilho.scrollBy({
            left: pos.left - limites.left - parseFloat(getComputedStyle(trilho).paddingLeft),
            behavior: "instant",
        });
    }
});

if ("serviceWorker" in navigator && window.isSecureContext) {
    const url = new URL("../sw.js", import.meta.url);
    navigator.serviceWorker.register(url, { updateViaCache: "none" }).catch(() => {
        if (navigator.onLine) console.warn("A navegação offline não está disponível neste navegador.");
    });
}
