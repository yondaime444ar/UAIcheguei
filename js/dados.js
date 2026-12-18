import icones from "../vendor/icones.js";
import { cardapio, restaurantes } from "./catalogo.js";

export function icone(nome) {
    if (!Object.hasOwn(icones, nome)) throw Error("Ícone ausente: " + nome);
    return `<svg class="icone" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icones[nome]}</svg>`;
}
export const escapar = (texto) =>
    String(texto ?? "").replace(
        /[&<>"']/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
const formato = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const moeda = (centavos) => formato.format(centavos / 100);
export const interna = location.pathname.includes("/paginas/");
export const pagina = (url) => (interna ? url : "paginas/" + url);
export const imagem = (src) => (interna ? src : src.replace(/^\.\.\//, ""));
let timer;
export function avisar(texto) {
    let caixa = document.getElementById("aviso-global");
    if (!caixa) {
        caixa = document.createElement("div");
        caixa.id = "aviso-global";
        caixa.setAttribute("role", "status");
        document.body.append(caixa);
    }
    caixa.textContent = texto;
    clearTimeout(timer);
    timer = setTimeout(() => (caixa.textContent = ""), 3400);
}

export function ler(chave, padrao) {
    try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao;
    } catch {
        return padrao;
    }
}
export function salvar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
        avisar("Não foi possível salvar neste navegador. Verifique o espaço e as permissões.");
        return false;
    }
    document.dispatchEvent(new CustomEvent("dados", { detail: chave }));
    return true;
}
export function lista(chave) {
    const valor = ler(chave, []);
    return Array.isArray(valor) ? valor : [];
}
export const produtos = cardapio.map((item) => {
    const loja = restaurantes.find((loja) => loja.id === item.store);
    return {
        ...item,
        restaurant: loja.name,
        fee: loja.fee,
        time: loja.time,
        rating: loja.rating,
        get available() {
            return !lista("uaicheguei_indisponiveis_v1").includes(item.id);
        },
    };
});

export const chaveCarrinho = "uaicheguei_cart_v1";
// Somente o catálogo define nome, imagem, preço e frete. Mantém os ids anteriores.
export function carrinho() {
    const itens = new Map();
    for (const dado of lista(chaveCarrinho)) {
        const id = dado?.id === "sorvete-de-chocolate" ? "sorvete" : dado?.id;
        const produto = produtos.find((p) => p.id === id);
        if (!produto || !Number.isInteger(dado.qty) || dado.qty < 1) continue;
        const anterior = itens.get(id);
        const { name, category, image, restaurant, fee, price } = produto;
        itens.set(id, {
            id,
            name,
            category,
            image,
            restaurant,
            fee,
            priceCents: price,
            qty: Math.min(99, (anterior?.qty || 0) + dado.qty),
            note: typeof dado.note === "string" ? dado.note.slice(0, 300) : "",
        });
    }
    return [...itens.values()];
}
export function adicionar(produto, quantidade = 1, nota = "") {
    if (!produto?.available) {
        avisar("Este prato está indisponível.");
        return false;
    }
    if (!Number.isInteger(quantidade) || quantidade < 1) return false;
    const itens = carrinho();
    let item = itens.find((i) => i.id === produto.id);
    if (!item) {
        const { id, name, category, image, restaurant, fee, price } = produto;
        item = { id, name, category, image, restaurant, fee, priceCents: price, qty: 0, note: "" };
        itens.push(item);
    }
    if (item.qty + quantidade > 99) {
        avisar("O limite é de 99 unidades por prato.");
        return false;
    }
    if (item.qty && nota.trim() && nota.trim() !== item.note) {
        avisar("Este prato já está no carrinho. Edite a observação no carrinho antes de adicionar mais.");
        return false;
    }
    item.qty += quantidade;
    if (nota.trim()) item.note = nota.trim().slice(0, 200);
    if (!salvar(chaveCarrinho, itens)) return false;
    avisar(`${quantidade} × ${item.name} no carrinho`);
    return true;
}
