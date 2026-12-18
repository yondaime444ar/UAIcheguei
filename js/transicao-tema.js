import { criarFornalha } from "./fornalha.js";

const raiz = document.documentElement;
const movimentoReduzido = matchMedia("(prefers-reduced-motion: reduce)");
let encerrar;

export function interromperTransicao() {
    encerrar?.();
}

// A imagem anterior vive só durante o recorte, fora dos seletores e formulários da página.
// A nova interface continua no DOM original, com o foco, os eventos e o tema definitivo.
function capturarPagina(camada) {
    if (
        !Element.prototype.attachShadow ||
        !CSS.supports("clip-path", "polygon(evenodd, 0 0, 1px 0, 0 1px)")
    )
        return;
    camada.setAttribute("aria-hidden", "true");
    camada.inert = true;
    camada.dataset.tema = raiz.dataset.tema;
    camada.className = "tema-anterior";
    camada.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
    const sombra = camada.attachShadow({ mode: "closed" });
    const estilo = document.createElement("style");
    // Reutiliza apenas as folhas locais já carregadas, sem esperar uma segunda requisição.
    estilo.textContent =
        Array.from(document.styleSheets)
            .filter((folha) => folha.href && new URL(folha.href).origin === location.origin)
            .map((folha) =>
                Array.from(folha.cssRules, (regra) => regra.cssText)
                    .join("\n")
                    .replace(/:root(\[data-tema=[^\]]+\])/g, ":host($1)")
                    .replaceAll(":root", ":host")
                    .replace(/url\("([^"]+)"\)/g, (_, url) => `url("${new URL(url, folha.href)}")`),
            )
            .join("\n") + "\n * { scroll-behavior: auto !important; }";
    const copia = document.body.cloneNode(true);
    copia.querySelectorAll('input[type="password"],input[autocomplete$="password"]').forEach((campo) => {
        campo.value = "•".repeat(campo.value.length);
    });
    const graficos = document.querySelectorAll("canvas");
    copia.querySelectorAll("canvas").forEach((cv, i) => cv.getContext("2d")?.drawImage(graficos[i], 0, 0));
    // O contêiner de rolagem é distinto da camada fixa. Assim a barra inferior
    // continua ancorada à janela mesmo após rolar o cardápio.
    const janela = document.createElement("div");
    janela.style.cssText = "height:100%;overflow:hidden";
    janela.append(copia);
    sombra.append(estilo, janela);
    // cloneNode não copia posições de rolagem nem a seleção atual de um select.
    const originais = document.body.querySelectorAll("*");
    const elementos = copia.querySelectorAll("*");
    const rolados = [];
    originais.forEach((original, i) => {
        if (original.scrollLeft || original.scrollTop)
            rolados.push([elementos[i], original.scrollLeft, original.scrollTop]);
        if (original.tagName === "SELECT") elementos[i].selectedIndex = original.selectedIndex;
    });
    copia.querySelectorAll("script,iframe,object").forEach((el) => el.remove());
    document.body.append(camada);
    janela.scrollTop = scrollY;
    janela.scrollLeft = scrollX;
    for (const [el, x, y] of rolados) {
        el.scrollTop = y;
        el.scrollLeft = x;
    }
    return camada;
}

export function alternarTema(botao, escuro, aplicar) {
    if (encerrar) return;
    if (
        movimentoReduzido.matches ||
        !movimentoReduzido.addEventListener ||
        typeof AbortController === "undefined" ||
        document.hidden ||
        matchMedia("(forced-colors: active)").matches
    ) {
        aplicar();
        return;
    }
    const caixa = botao.getBoundingClientRect();
    const largura = raiz.clientWidth,
        altura = raiz.clientHeight;
    const x = Math.max(0, Math.min(largura, caixa.x + caixa.width / 2));
    const y = Math.max(0, Math.min(altura, caixa.y + caixa.height / 2));
    const tela = document.createElement("canvas");
    tela.dataset.efeitoTema = "";
    tela.setAttribute("aria-hidden", "true");
    const eventos = new AbortController();
    const camada = document.createElement("div");
    let quadro, limite, anterior, animar;
    function limpar() {
        eventos.abort();
        cancelAnimationFrame(quadro);
        clearTimeout(limite);
        tela.remove();
        camada.remove();
        delete raiz.dataset.transicaoTema;
        encerrar = undefined;
    }
    encerrar = limpar;
    try {
        const ctx = tela.getContext("2d");
        if (ctx) {
            anterior = capturarPagina(camada);
            animar = criarFornalha(ctx, largura, altura, x, y, escuro, anterior);
        }
    } catch {
        // Sem suporte à captura, ainda é possível mudar o tema.
    }
    raiz.dataset.transicaoTema = escuro ? "brasa" : "aurora";
    aplicar();
    if (!animar) {
        limpar();
        return;
    }
    document.body.append(tela);
    const opcoes = { signal: eventos.signal, passive: true };
    for (const tipo of ["pagehide", "resize", "scroll"]) window.addEventListener(tipo, limpar, opcoes);
    document.addEventListener("visibilitychange", limpar, opcoes);
    // Um novo gesto na página deve receber feedback imediatamente.
    const interagir = (evento) => {
        if (evento.target.closest?.("[data-tema-toggle], #tema-conta")) return;
        if (evento.target.closest?.("label")?.control?.id !== "tema-conta") limpar();
    };
    document.addEventListener("pointerdown", interagir, opcoes);
    document.addEventListener("focusin", interagir, opcoes);
    movimentoReduzido.addEventListener("change", limpar, opcoes);
    const inicio = performance.now();
    const duracao = anterior ? (escuro ? 1640 : 1540) : 540;
    function pintar(agora) {
        const t = Math.max(0, (agora - inicio) / duracao);
        if (t >= 1) return limpar();
        try {
            animar(t, agora - inicio);
            quadro = requestAnimationFrame(pintar);
        } catch {
            limpar();
        }
    }
    limite = setTimeout(limpar, duracao + 150);
    pintar(inicio);
}
