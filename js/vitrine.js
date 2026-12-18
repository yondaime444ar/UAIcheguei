import { categorias, restaurantes } from "./catalogo.js";
import { moeda, icone, pagina, imagem, escapar, adicionar, produtos, carrinho } from "./dados.js";
import { favoritos } from "./uai-enhancements.js";
import { destacar, pesquisar } from "./busca.js";

const main = document.querySelector(".vitrine");
const rota = main.dataset.rota;
const params = new URLSearchParams(location.search);
const q = rota === "cliente" ? (params.get("busca") || "").trim().slice(0, 80) : "";
const seta = icone("arrow-right");
const preco = (p) => moeda(p.price) + (p.previous ? ` <del>${moeda(p.previous)}</del>` : "");
const favoritar = (p) =>
    `<button data-favorito="${p.id}" data-nome="${escapar(p.name)}" class="circular uai-favorite">${icone("heart")}</button>`;
const prazo = (p) =>
    `<span class="prazo">${icone("star")} ${p.rating.toFixed(1).replace(".", ",")} <span>·</span> ${p.time}–${p.time + 10} min <span>·</span> ${p.fee ? moeda(p.fee) : "Frete grátis"}</span>`;
function card(p) {
    if (!p.price)
        return `<article class="loja"><a href="${pagina(p.href)}">
 <img width="74" height="74" loading="lazy" src="${imagem(p.image)}" alt="">
 <div><h3>${destacar(p.name, q)}</h3><p>${destacar(p.category, q)}</p>${prazo(p)}</div></a>${favoritar(p)}</article>`;
    const desconto = p.previous ? Math.round(((p.previous - p.price) / p.previous) * 100) : 0;
    return `<article class="uai-product-wrap">
 <a class="prato" href="${pagina(p.href)}"><div class="foto">
 <img width="400" height="246" src="${imagem(p.image.replace("img/", "img/card-"))}" alt="" loading="lazy">
 ${desconto ? `<span>−${desconto}%</span>` : ""}</div>
 <div class="resumo">
 <small>${destacar(p.restaurant, q)}</small>
 <h3>${destacar(p.name, q)}</h3>
 <p>${destacar(p.description, q)}</p>
 ${prazo(p)}
 <strong>${p.available ? preco(p) : "Indisponível"}</strong></div></a>
 ${favoritar(p)}
 <button type="button" class="uai-quick-add circular" data-add="${p.id}" aria-label="Adicionar ${escapar(p.name)} ao carrinho" ${p.available ? "" : "disabled"}>${icone("plus")}</button>
 </article>`;
}
function atualizarCards() {
    const itens = carrinho();
    main.querySelectorAll("[data-add]").forEach((btn) => {
        const item = itens.find((i) => i.id === btn.dataset.add);
        const p = produtos.find((p) => p.id === btn.dataset.add);
        if (btn.disabled === p.available) {
            btn.disabled = !p.available;
            btn.closest("article").querySelector(".resumo strong").innerHTML = p.available
                ? preco(p)
                : "Indisponível";
        }
        btn.innerHTML = (item ? `<span>${item.qty}</span>` : "") + icone("plus");
        btn.classList.toggle("adicionado", !!item);
    });
    document.dispatchEvent(new Event("vitrine"));
}
function trilho(secao, dados, url) {
    const titulo = secao.dataset.trilho;
    secao.innerHTML = `<div class="linha-titulo"><h2>${titulo}</h2>
 <a href="${pagina(url)}">Ver tudo</a>
 <button class="circular" aria-label="Anterior em ${titulo}">${icone("chevron-left")}</button>
 <button class="circular" aria-label="Próximo em ${titulo}">${icone("chevron-right")}</button></div>
 <div class="trilho" role="region" aria-label="${titulo}" tabindex="0">${dados.map(card).join("")}</div>`;
    const lista = secao.querySelector(".trilho");
    const [anterior, proximo] = secao.querySelectorAll(".linha-titulo button");
    const checar = () => {
        anterior.disabled = lista.scrollLeft <= 1;
        proximo.disabled = lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 1;
        anterior.hidden = proximo.hidden = lista.scrollWidth <= lista.clientWidth + 1;
    };
    function mover(n) {
        lista.scrollBy({ left: n * (lista.children[1].offsetLeft - lista.children[0].offsetLeft) });
    }
    anterior.onclick = () => mover(-1);
    proximo.onclick = () => mover(1);
    lista.addEventListener("scroll", checar);
    new ResizeObserver(checar).observe(lista);
    checar();
}
function detalhe(article) {
    const detalheId = params.get("id");
    const produto = produtos.find((p) =>
        article.dataset.id ? p.id === article.dataset.id : p.detailId === (detalheId || "3"),
    );
    if (!produto) {
        article.innerHTML =
            '<h1>Prato não encontrado</h1><a class="botao" href="cliente.html">Explorar cardápio</a>';
        return;
    }
    const p = produto;
    document.title = p.name + " | UAI CHEGUEI";
    article.innerHTML = `<a class="voltar" href="${p.previous ? "ofertas" : "cliente"}.html">${icone("arrow-left")} Voltar ${p.previous ? "às ofertas" : "ao cardápio"}</a>
 <div class="detalhes"><div class="foto"><img src="${p.image}" alt="${p.name}" width="640" height="550">${favoritar(p)}</div>
 <div class="escolha"><a class="ir-loja" href="cliente.html?loja=${p.store}">${icone("store")} ${p.restaurant} ${icone("chevron-right")}</a>
 <h1>${p.name}</h1><p>${p.description}</p>
 ${prazo(p)}
 <strong>${preco(p)}</strong>
 <label for="nota">Observações <small>(opcional)</small></label>
 <textarea maxlength="180" rows="2" id="nota" placeholder="Ex. Sem cebola"></textarea>
 <div class="comprar">
 <div><button class="circular" aria-label="Diminuir quantidade" disabled>${icone("minus")}</button>
 <output>1</output>
 <button class="circular" aria-label="Aumentar quantidade">${icone("plus")}</button></div>
 <button class="botao" ${p.available ? "" : "disabled"}>${p.available ? "Adicionar ao carrinho" : "Indisponível"}</button></div>
 <a class="ver-carrinho" href="carrinho.html">Ver carrinho ${seta}</a>
 <p class="nota">Prato e entrega simulados. Consulte o restaurante sobre ingredientes e alergênicos antes de consumir.</p>
 </div></div>
 <section data-trilho="Você também pode gostar"></section>`;
    const [menos, mais, comprar] = article.querySelectorAll(".comprar button");
    document.addEventListener("dados", () => {
        comprar.disabled = !p.available;
        comprar.textContent = p.available ? "Adicionar ao carrinho" : "Indisponível";
    });
    let quantidade = 1;
    function alterar(n) {
        quantidade = Math.max(1, Math.min(99, quantidade + n));
        article.querySelector("output").value = quantidade;
        menos.disabled = quantidade <= 1;
        mais.disabled = quantidade >= 99;
        article.querySelector(".escolha > strong").innerHTML =
            quantidade === 1 ? preco(p) : moeda(p.price * quantidade);
    }
    menos.onclick = () => alterar(-1);
    mais.onclick = () => alterar(1);
    comprar.onclick = () => {
        const nota = article.querySelector("#nota");
        if (adicionar(p, quantidade, nota.value)) {
            nota.value = "";
            alterar(1 - quantidade);
        }
    };
    const outros = produtos.filter((item) => item.id !== p.id && item.available);
    outros.sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category));
    trilho(article.querySelector("section"), outros.slice(0, 6), "cliente.html");
}
const categoria = categorias.find((c) => c.id === rota);
const loja = rota === "cliente" ? restaurantes.find((r) => r.id === params.get("loja")) : null;
function origem() {
    if (rota === "favoritos") {
        const ids = favoritos();
        return [...produtos, ...restaurantes].filter((p) => ids.has(p.id));
    }
    if (rota === "restaurantes") return restaurantes;
    if (rota === "ofertas") return produtos.filter((p) => p.previous);
    if (categoria)
        return produtos.filter(
            (p) =>
                p.category === categoria.name ||
                (rota === "mineiras" && p.id === "pao-queijo") ||
                (rota === "quitandas" && p.id === "bolo-chocolate"),
        );
    if (q) return pesquisar(q);
    if (loja) return produtos.filter((p) => p.store === loja.id);
    return produtos;
}
function catalogo(area) {
    if (q) {
        document.querySelector(".busca input").value = q;
        main.querySelector("h1").textContent = "Resultados para “" + q + "”";
    }
    if (loja && !q) main.querySelector("h1").textContent = loja.name;
    if (categoria || q || loja)
        main.insertAdjacentHTML(
            "afterbegin",
            `<a class="voltar" href="${categoria ? "categorias" : "cliente"}.html">${icone("arrow-left")} ${categoria ? "Todas as categorias" : "Cardápio completo"}</a>`,
        );
    const soLojas = rota === "restaurantes";

    area.innerHTML = `<form class="uai-filter-toolbar">
 <div class="ordenar">
 <button type="button" class="filtrar" aria-expanded="false" aria-controls="opcoes">${icone("sliders-horizontal")} Filtros</button>
 <select name="ordem" aria-label="Ordenar produtos">
 <option value="">Relevância</option>${soLojas ? "" : '<option value="low">Menor preço</option><option value="high">Maior preço</option>'}
 <option value="rating">Melhor avaliação</option><option value="time">Mais rápidos</option><option value="name">Nome de A a Z</option></select>
 <button type="reset" class="limpar" hidden>Limpar filtros</button>
 <span role="status"></span>
 </div>
 <div id="opcoes" class="painel" hidden>
 ${soLojas ? "" : '<label>Preço até <select name="preco"><option value="">Qualquer</option><option value="1500">R$ 15</option><option value="2500">R$ 25</option><option value="3500">R$ 35</option></select></label>'}
 <label>Avaliação mínima <select name="avaliacao"><option value="">Qualquer</option><option value="4.6">4,6</option><option value="4.8">4,8</option><option value="4.9">4,9</option></select></label>
 <label>Prazo máximo <select name="tempo"><option value="">Qualquer</option><option value="30">30 minutos</option><option value="35">35 minutos</option><option value="40">40 minutos</option></select></label>
 <label><input type="checkbox" name="gratis"> Frete grátis</label>
 ${soLojas ? "" : '<label><input type="checkbox" name="disponivel"> Disponíveis</label>'}
 ${soLojas || rota === "ofertas" ? "" : '<label><input type="checkbox" name="promocao"> Em promoção</label>'}
 <label><input type="checkbox" name="lojas"> Restaurantes favoritos</label>
 </div>
 <div class="chips"></div>
 </form>
 <div class="grade-promocoes"></div>`;
    const form = area.querySelector("form"),
        grade = area.querySelector(".grade-promocoes");
    const filtros = form.querySelector("#opcoes");
    const abrir = form.querySelector(".filtrar");
    abrir.onclick = () => {
        filtros.hidden = !filtros.hidden;
        abrir.setAttribute("aria-expanded", String(!filtros.hidden));
    };
    let filtro = "Todos";
    function mostrar() {
        const ids = favoritos();
        const disponiveis = origem();
        const grupos = [...new Set(disponiveis.map((p) => p.category))];
        const chips = form.querySelector(".chips");
        const assinatura = grupos.join("|");
        if (chips.dataset.grupos !== assinatura) {
            chips.dataset.grupos = assinatura;
            chips.hidden = grupos.length < 2;
            if (!grupos.includes(filtro) || chips.hidden) filtro = "Todos";
            chips.innerHTML = ["Todos", ...grupos]
                .map((nome) => `<button type="button" data-categoria="${nome}">${nome}</button>`)
                .join("");
        }
        const op = Object.fromEntries(new FormData(form));
        const lista = disponiveis.filter(
            (p) =>
                (filtro === "Todos" || p.category === filtro) &&
                (!op.preco || p.price <= Number(op.preco)) &&
                (!op.avaliacao || p.rating >= Number(op.avaliacao)) &&
                (!op.tempo || p.time + 10 <= Number(op.tempo)) &&
                (!op.gratis || !p.fee) &&
                (!op.disponivel || p.available) &&
                (!op.promocao || p.previous) &&
                (!op.lojas || ids.has(p.store || p.id)),
        );
        const ordem = {
            low: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
            high: (a, b) => (b.price || 0) - (a.price || 0),
            name: (a, b) => a.name.localeCompare(b.name, "pt-BR"),
            rating: (a, b) => b.rating - a.rating,
            time: (a, b) => a.time - b.time,
        };
        if (op.ordem) lista.sort(ordem[op.ordem]);
        const vazio = rota === "favoritos" && !ids.size;
        form.hidden = vazio || !disponiveis.length;
        form.querySelector(".limpar").hidden = filtro === "Todos" && !Object.values(op).some(Boolean);
        form.querySelectorAll("[data-categoria]").forEach((btn) =>
            btn.setAttribute("aria-pressed", String(btn.dataset.categoria === filtro)),
        );
        form.querySelector("[role=status]").textContent =
            lista.length + (lista.length === 1 ? " resultado" : " resultados");
        grade.innerHTML = lista.length
            ? lista.map(card).join("")
            : `<div class="vazio">${icone(vazio ? "heart" : "search")}<h2>${vazio ? "Você ainda não salvou favoritos" : "Nenhum resultado"}</h2><p>${vazio ? "Use o coração nos pratos e restaurantes para encontrá-los aqui." : "Tente outro termo ou ajuste os filtros."}</p><a class="botao" href="cliente.html">Explorar cardápio</a></div>`;
        atualizarCards();
    }
    form.addEventListener("click", (e) => {
        if (e.target.dataset.categoria) {
            filtro = e.target.dataset.categoria;
            mostrar();
        }
    });
    form.addEventListener("change", mostrar);
    form.addEventListener("reset", () => {
        filtro = "Todos";
        requestAnimationFrame(mostrar);
    });
    document.addEventListener("dados", (e) => {
        if (
            !e.detail ||
            e.detail === "uaicheguei_indisponiveis_v1" ||
            (e.detail === "uaicheguei_favorites_v1" &&
                (rota === "favoritos" || form.elements.lojas.checked))
        )
            mostrar();
    });
    mostrar();
}

main.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (btn) adicionar(produtos.find((p) => p.id === btn.dataset.add));
});
main.querySelectorAll("[data-seta]").forEach((el) => (el.innerHTML = seta));
const destaques = {
    ofertas: [produtos.filter((p) => p.previous), "ofertas.html"],
    restaurantes: [restaurantes, "restaurantes.html"],
    popular: [produtos.slice(12, 20), "cliente.html"],
};
main.querySelectorAll("[data-trilho]").forEach((secao) => trilho(secao, ...destaques[secao.id]));
if (document.querySelector("#detalhe")) detalhe(document.querySelector("#detalhe"));
if (document.querySelector("#catalogo")) catalogo(document.querySelector("#catalogo"));
document.addEventListener("dados", atualizarCards);
atualizarCards();
