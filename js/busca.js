import Fuse from "../vendor/fuse.js";
import { escapar, produtos, moeda, pagina, imagem, icone, lista, salvar } from "./dados.js";
import { restaurantes } from "./catalogo.js";
const normalizar = (texto) =>
    texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
const chave = "uaicheguei_buscas_v1";
const recentes = () =>
    lista(chave)
        .filter((t) => typeof t === "string" && t.length <= 80)
        .slice(0, 5);
const termos = {
    Lanches: "hambúrgueres sanduíches",
    Quitandas: "padaria cafe",
    Sobremesas: "doces confeitaria",
    Massas: "macarrão",
    Japonesa: "japonês",
    Bebidas: "sucos",
};
const indice = new Fuse(
    [...produtos, ...restaurantes].map((p) => ({ p, termos: termos[p.category] })),
    {
        keys: [
            { name: "p.name", weight: 3 },
            { name: "p.category", weight: 1.8 },
            "p.restaurant",
            "p.description",
            "termos",
        ],
        ignoreDiacritics: true,
        ignoreLocation: true,
        threshold: 0.31,
    },
);
export const pesquisar = (q) => indice.search(q.trim().slice(0, 80)).map((r) => r.item.p);
export function destacar(texto, q) {
    if (!q) return escapar(texto);
    const i = normalizar(texto).indexOf(normalizar(q));
    return i < 0
        ? escapar(texto)
        : escapar(texto.slice(0, i)) +
              "<mark>" +
              escapar(texto.slice(i, i + q.length)) +
              "</mark>" +
              escapar(texto.slice(i + q.length));
}
function lembrar(texto) {
    if (texto)
        salvar(
            chave,
            [texto, ...recentes().filter((t) => normalizar(t) !== normalizar(texto))].slice(0, 5),
        );
}
export function iniciarBusca() {
    const form = document.querySelector(".busca");
    const campo = form.elements.busca,
        painel = form.querySelector(".uai-search-results");
    let atraso;
    const consulta = () => campo.value.trim().slice(0, 80);
    function fechar() {
        clearTimeout(atraso);
        painel.hidden = true;
    }
    function sugerir() {
        clearTimeout(atraso);
        const q = consulta();
        const opcoes = q ? pesquisar(q).slice(0, 5) : [];
        painel.hidden = false;
        if (!q) {
            const historico = recentes();
            painel.hidden = !historico.length;
            painel.innerHTML = `<strong>Buscas recentes</strong><button type="button" data-limpar>Limpar histórico</button>${historico.map((t) => `<button type="button" data-busca="${escapar(t)}">${icone("history")}${escapar(t)}</button>`).join("")}`;
            return;
        }
        painel.innerHTML = opcoes.length
            ? opcoes
                  .map(
                      (item) => `<a class="uai-search-card" href="${pagina(item.href)}">
 <img src="${imagem(item.image)}" width="52" height="48" alt="">
 <span><strong>${destacar(item.name, q)}</strong><small>${destacar(item.category, q)} · ${item.price ? moeda(item.price) : "Restaurante"}</small></span></a>`,
                  )
                  .join("") +
              '<button type="submit">Ver todos os resultados ' +
              icone("arrow-right") +
              "</button>"
            : '<p role="status">Nenhum resultado. Tente outro prato ou restaurante.</p>';
    }
    campo.addEventListener("focus", sugerir);
    campo.addEventListener("input", () => {
        fechar();
        atraso = setTimeout(sugerir, 170);
    });
    form.addEventListener("submit", () => {
        lembrar(consulta());
        fechar();
    });
    form.addEventListener("click", (e) => {
        if (e.target.closest("[data-apagar-busca]")) {
            campo.value = "";
            campo.focus();
            fechar();
        }
        if (e.target.closest("[data-limpar]")) {
            salvar(chave, []);
            campo.focus();
            fechar();
        }
        const opcao = e.target.closest("[data-busca]");
        if (opcao) {
            campo.value = opcao.dataset.busca;
            form.requestSubmit();
        }
        if (e.target.closest(".uai-search-card")) lembrar(consulta());
    });
    form.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !painel.hidden) {
            e.preventDefault();
            campo.focus();
            fechar();
            return;
        }
        if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
        if (painel.hidden) sugerir();
        if (painel.hidden) return;
        const lista = [campo, ...painel.querySelectorAll("a,button")];
        e.preventDefault();
        lista[
            (lista.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1) + lista.length) % lista.length
        ].focus();
    });
    document.addEventListener("pointerdown", (e) => {
        if (!form.contains(e.target)) fechar();
    });
    form.addEventListener("focusout", (e) => {
        if (!form.contains(e.relatedTarget)) fechar();
    });
}
