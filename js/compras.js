import {
    avisar,
    carrinho,
    chaveCarrinho as CARRINHO,
    escapar,
    icone,
    ler,
    moeda,
    produtos,
    salvar,
} from "./dados.js";

const PEDIDOS = "uaicheguei_demo_orders_v1";
const CUPOM = "uaicheguei_cupom_v1";
const CUPONS = "uaicheguei_cupons_v1";
const PERFIL = "uaicheguei_profile_v1";
const etapas = ["Pedido recebido", "Pedido confirmado", "Em preparação", "Saiu para entrega", "Entregue"];
const pagina = document.querySelector("#conteudo").dataset.pagina;
const obter = (id) => document.getElementById(id);
const produto = (item) =>
    produtos.find((p) => p.id === (item.id === "sorvete-de-chocolate" ? "sorvete" : item.id));
const disponivel = (item) => Boolean(produto(item)?.available);
const texto = (valor) => (typeof valor === "string" ? valor.trim() : "");

function pedidoValido(pedido) {
    return (
        pedido &&
        texto(pedido.id) &&
        Number.isFinite(Date.parse(pedido.createdAt)) &&
        Number.isSafeInteger(pedido.totalCents) &&
        pedido.totalCents > 0 &&
        Array.isArray(pedido.items) &&
        pedido.items.length &&
        pedido.items.every(
            (item) =>
                item &&
                texto(item.name) &&
                texto(item.id) &&
                Number.isInteger(item.qty) &&
                item.qty > 0 &&
                item.qty <= 99 &&
                Number.isSafeInteger(item.priceCents) &&
                item.priceCents > 0 &&
                item.priceCents < 100000000,
        )
    );
}

function historico() {
    const dados = ler(PEDIDOS, []);
    return Array.isArray(dados) ? dados.filter(pedidoValido) : [];
}

function valorCupom(codigo, subtotal, frete) {
    if (codigo === "UAI10") return Math.round(subtotal / 10);
    if (codigo === "FRETEGRATIS") return frete;
    if (codigo === "PRIMEIRACOMPRA") return historico().length ? 0 : Math.min(800, subtotal);
    const cupons = ler(CUPONS, []);
    if (!Array.isArray(cupons) || !/^[A-Z0-9]{4,16}$/.test(codigo)) return 0;
    const cupom = cupons.find((c) => c?.ativo === true && c.codigo === codigo);
    if (!Number.isInteger(cupom?.percentual) || cupom.percentual < 1 || cupom.percentual > 80) return 0;
    return Math.round((subtotal * cupom.percentual) / 100);
}

function calcular(itens, codigo = texto(ler(CUPOM, ""))) {
    const subtotal = itens.reduce((s, item) => s + item.priceCents * item.qty, 0);
    const frete = Math.max(0, ...itens.map((item) => item.fee));
    const desconto = valorCupom(codigo, subtotal, frete);
    return {
        subtotal,
        frete,
        desconto,
        codigo: desconto ? codigo : "",
        totalCents: subtotal + frete - desconto,
    };
}

function resumo({ subtotal, frete, desconto, codigo, totalCents }) {
    return `<div class="compras-valores">
        <p>Subtotal <strong>${moeda(subtotal)}</strong></p>
        <p>Entrega estimada <strong>${moeda(frete)}</strong></p>
        ${desconto ? `<p class="desconto">Desconto · ${escapar(codigo)} <strong>− ${moeda(desconto)}</strong></p>` : ""}
        <p class="compras-total">Total <strong>${moeda(totalCents)}</strong></p>
    </div>`;
}

function vazio(pedidos = false) {
    return `<section class="painel uai-cart-empty" tabindex="-1">
        <div class="compras-simbolo">${icone(pedidos ? "receipt" : "shopping-bag")}</div>
        <h2>${pedidos ? "Seu histórico começa aqui" : "Seu carrinho está vazio, uai!"}</h2>
        <p class="muted">${pedidos ? "Seus pedidos de demonstração aparecerão aqui depois da primeira compra." : "Que tal começar com uma quitanda mineira?"}</p>
        <a class="botao" href="ofertas.html">Explorar ofertas ${icone("arrow-right")}</a>
    </section>`;
}

function itemCarrinho(item, indice) {
    const p = produto(item);
    return `<article class="compras-item" data-indice="${indice}">
        <img src="${escapar(p?.image || "../img/logo-light.svg")}" alt="" width="108" height="100" loading="lazy">
        <div class="cp-produto-info">
            <h3>${escapar(item.name)}</h3>
            <p class="muted">${escapar(item.restaurant)} · ${moeda(item.priceCents)} cada</p>
            ${!disponivel(item) ? '<p class="compras-erro">Indisponível</p>' : ""}
        </div>
        <strong class="compras-preco">${moeda(item.priceCents * item.qty)}</strong>
        <div class="compras-acoes">
            <div class="compras-quantidade" role="group" aria-label="Quantidade de ${escapar(item.name)}">
                <button data-acao="menos" aria-label="Diminuir quantidade" ${item.qty <= 1 ? "disabled" : ""}>${icone("minus")}</button>
                <strong>${item.qty}</strong>
                <button data-acao="mais" aria-label="Aumentar quantidade" ${item.qty >= 99 || !disponivel(item) ? "disabled" : ""}>${icone("plus")}</button>
            </div>
            <button class="compras-link" data-acao="remover">Remover</button>
        </div>
        <details class="compras-nota" ${item.note ? "open" : ""}>
            <summary>Observação para a cozinha</summary>
            <label>
                <span class="sr-only">Observação para ${escapar(item.name)}</span>
                <textarea rows="2" maxlength="300" placeholder="Ex. Sem cebola">${escapar(texto(item.note))}</textarea>
            </label>
        </details>
    </article>`;
}

function formularioCupom({ codigo }) {
    if (codigo) {
        return `<div class="cupom-aplicado">
            <strong>${escapar(codigo)}</strong>
            <button class="compras-link" data-acao="tirar-cupom">Remover cupom</button>
        </div>`;
    }
    return `<form id="form-cupom">
        <label for="cupom">${icone("ticket")} Cupom de desconto</label>
        <div class="aplicar-cupom">
            <input id="cupom" maxlength="16" autocomplete="off" required placeholder="Código" aria-describedby="ajuda-cupom erro-cupom">
            <button class="botao secundario" type="submit">Aplicar</button>
        </div>
        <p id="erro-cupom" role="alert" class="compras-erro"></p>
        <p class="muted" id="ajuda-cupom">Use <strong>UAI10</strong> para ganhar 10% de desconto no subtotal.</p>
    </form>`;
}

function mostrarCarrinho() {
    const itens = carrinho();
    obter("limpar").hidden = !itens.length;
    const area = obter("itens-carrinho");
    if (!itens.length) {
        area.innerHTML = vazio();
        return;
    }
    const valores = calcular(itens);
    const quantidade = itens.reduce((s, item) => s + item.qty, 0);
    area.innerHTML = `<section class="painel compras-itens">
            <h2 class="cp-contagem">${quantidade} ${quantidade === 1 ? "item" : "itens"}</h2>
            ${itens.map(itemCarrinho).join("")}
            <a class="compras-link" href="ofertas.html">${icone("plus")} Continuar comprando</a>
        </section>
        <aside class="painel compras-resumo">
            <h2>Resumo do pedido</h2>
            ${formularioCupom(valores)}
            ${resumo(valores)}
            ${
                itens.every(disponivel)
                    ? `<a class="botao" href="pagamento.html">Continuar para entrega ${icone("arrow-right")}</a>`
                    : '<p class="compras-erro">Remova os itens indisponíveis para continuar.</p>'
            }
            <p class="muted">A simulação usa apenas a maior taxa de entrega, mesmo com várias lojas. Sem cobrança real.</p>
        </aside>`;
}

function aplicarCupom(evento) {
    evento.preventDefault();
    const campo = obter("cupom");
    const codigo = campo.value.trim().toUpperCase();
    if (!calcular(carrinho(), codigo).desconto) {
        obter("erro-cupom").textContent =
            codigo === "PRIMEIRACOMPRA"
                ? "Válido apenas para a primeira compra."
                : codigo === "FRETEGRATIS"
                  ? "Seu pedido já tem frete grátis."
                  : "Cupom inválido ou inativo.";
        campo.setAttribute("aria-invalid", "true");
        campo.focus();
        return;
    }
    if (!salvar(CUPOM, codigo)) return;
    mostrarCarrinho();
    document.querySelector('[data-acao="tirar-cupom"]').focus();
    avisar("Cupom aplicado.");
}

function removerItem(itens, indice) {
    const restantes = itens.filter((_, i) => i !== indice);
    const codigo = ler(CUPOM, "");
    if (!salvar(CARRINHO, restantes)) return;
    if (!restantes.length) salvar(CUPOM, "");
    const painel = obter("desfazer");
    painel.innerHTML = `<p>${escapar(itens[indice].name)} saiu do carrinho.</p>
        <button class="compras-link">Desfazer</button>`;
    const botao = painel.querySelector("button");
    botao.addEventListener("click", () => {
        if (!salvar(CARRINHO, itens)) return;
        if (!restantes.length) salvar(CUPOM, codigo);
        painel.replaceChildren();
        mostrarCarrinho();
        document.querySelector(`[data-indice="${indice}"] [data-acao="remover"]`).focus();
        avisar("Item de volta ao carrinho.");
    });
    mostrarCarrinho();
    botao.focus();
}

function alterarCarrinho(evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;
    const acao = botao.dataset.acao;
    obter("desfazer").replaceChildren();
    if (acao === "tirar-cupom") {
        if (!salvar(CUPOM, "")) return;
        mostrarCarrinho();
        obter("cupom").focus();
        avisar("Cupom removido.");
        return;
    }
    const itens = carrinho();
    const indice = Number(botao.closest("article").dataset.indice);
    if (!itens[indice]) return mostrarCarrinho();
    if (acao === "remover") return removerItem(itens, indice);
    const item = itens[indice];
    item.qty = Math.max(1, Math.min(99, item.qty + (acao === "mais" ? 1 : -1)));
    if (!salvar(CARRINHO, itens)) return;
    mostrarCarrinho();
    const linha = document.querySelector(`[data-indice="${indice}"]`);
    const alvo =
        linha.querySelector(`[data-acao="${acao}"]:enabled`) || linha.querySelector("button:enabled");
    alvo.focus({ preventScroll: true });
    avisar(`Quantidade ${item.qty}. Total ${moeda(calcular(itens).totalCents)}.`);
}

function iniciarCarrinho() {
    mostrarCarrinho();
    const area = obter("itens-carrinho");
    area.addEventListener("submit", aplicarCupom);
    area.addEventListener("click", alterarCarrinho);
    area.addEventListener("input", ({ target }) => {
        obter("desfazer").replaceChildren();
        if (target.id === "cupom") {
            obter("erro-cupom").textContent = "";
            target.removeAttribute("aria-invalid");
            return;
        }
        if (!target.matches("textarea")) return;
        const itens = carrinho();
        const item = itens[Number(target.closest("article").dataset.indice)];
        if (!item) return mostrarCarrinho();
        item.note = target.value;
        if (!salvar(CARRINHO, itens)) mostrarCarrinho();
    });
    const dialogo = obter("confirmar-limpeza");
    obter("limpar").addEventListener("click", () => {
        dialogo.returnValue = "";
        dialogo.showModal();
    });
    dialogo.addEventListener("close", () => {
        if (dialogo.returnValue !== "limpar" || !salvar(CARRINHO, [])) return;
        salvar(CUPOM, "");
        obter("desfazer").replaceChildren();
        mostrarCarrinho();
        area.querySelector("section").focus();
        avisar("Carrinho limpo.");
    });
}

function revisarItens(itens) {
    return `<ul class="compras-revisao">${itens
        .map(
            (item) => `<li>
        <div>
            <strong>${item.qty} × ${escapar(item.name)}</strong>
            <small>${escapar(texto(item.restaurant) || produto(item)?.restaurant || "Cardápio local")}</small>
            ${texto(item.note) ? `<small>Obs. ${escapar(item.note)}</small>` : ""}
        </div>
        <span>${moeda(item.priceCents * item.qty)}</span>
    </li>`,
        )
        .join("")}</ul>`;
}

function preencherEntrega(campos) {
    const perfil = ler(PERFIL, {}) || {};
    const principal = texto(perfil.endereco);
    const alternativas = Array.isArray(perfil.enderecos) ? perfil.enderecos.map(texto).filter(Boolean) : [];
    const enderecos = [...new Set([principal, ...alternativas].filter(Boolean))];
    campos.nome.value = texto(perfil.nome) || "Ana Souza";
    for (const endereco of enderecos) campos.destino.add(new Option(endereco, endereco));
    campos.destino.add(new Option("Endereço de exemplo", "Rua das Flores, 120 · Centro, Uberlândia/MG"));
    campos.destino.add(new Option("Outro endereço", ""));
    function escolher() {
        campos.endereco.value = campos.destino.value;
        campos.complemento.value =
            principal && campos.destino.value === principal ? texto(perfil.complemento) : "";
        campos.endereco.setCustomValidity("");
        if (!campos.destino.value) campos.endereco.focus();
    }
    escolher();
    campos.destino.addEventListener("change", escolher);
    campos.endereco.addEventListener("input", () => {
        campos.destino.value = "";
    });
}

function revisarEntrega(campos) {
    const destino = [campos.endereco.value.trim(), campos.complemento.value.trim()]
        .filter(Boolean)
        .join(" · ");
    obter("revisao-entrega").innerHTML = `
        <p>${icone("map-pin")} <span>${escapar(destino || "Informe o endereço")}</span></p>
        <p>${icone("credit-card")} <span>${escapar(campos.metodo.value || "Escolha a forma de pagamento")}</span></p>`;
}

function confirmarPedido(formulario, itens, valores) {
    const campos = formulario.elements;
    const erro = obter("erro-pagamento");
    for (const campo of [campos.nome, campos.endereco]) {
        if (campo.value.trim().length < campo.minLength || campo.value.length > campo.maxLength) {
            campo.setCustomValidity(`Informe entre ${campo.minLength} e ${campo.maxLength} caracteres.`);
            campo.reportValidity();
            return;
        }
    }
    // A leitura tolerante da interface não basta aqui. Nunca substitua um histórico ilegível.
    let dados;
    try {
        dados = JSON.parse(localStorage.getItem(PEDIDOS) ?? "[]");
    } catch {
        dados = null;
    }
    if (!Array.isArray(dados)) {
        erro.textContent = "Não foi possível ler o histórico. O carrinho foi preservado.";
        return;
    }
    const pedido = {
        id: "DEMO-" + Date.now().toString(36).toUpperCase(),
        createdAt: new Date().toISOString(),
        name: campos.nome.value.trim(),
        address: campos.endereco.value.trim(),
        complement: campos.complemento.value.trim(),
        note: campos.observacoes.value.trim(),
        method: campos.metodo.value,
        stage: 0,
        items: itens,
        ...valores,
    };
    const botao = obter("uai-confirm-order");
    botao.disabled = true;
    if (!salvar(PEDIDOS, [pedido, ...dados])) {
        erro.textContent = "Não foi possível salvar o pedido. O carrinho foi preservado.";
        botao.disabled = false;
        return;
    }
    // Esvaziar antes de gravar o pedido pode perder os itens se a cota local for atingida.
    if (!salvar(CARRINHO, [])) {
        if (salvar(PEDIDOS, dados)) {
            erro.textContent = "Não foi possível finalizar. O carrinho foi preservado.";
            botao.disabled = false;
        } else {
            erro.textContent = "Pedido salvo, mas o carrinho não foi esvaziado. Consulte Meus pedidos.";
        }
        return;
    }
    salvar(CUPOM, "");
    location.href = "confirmado.html#" + pedido.id;
}

function iniciarPagamento() {
    const formulario = obter("form-pagamento");
    let itens = carrinho();
    let valores = calcular(itens);
    function atualizar() {
        itens = carrinho();
        valores = calcular(itens);
        formulario.hidden = !itens.length;
        obter("sem-produtos").innerHTML = itens.length ? "" : vazio();
        obter("resumo-pagamento").innerHTML = revisarItens(itens) + resumo(valores);
        const restrito = !itens.every(disponivel);
        obter("uai-confirm-order").disabled = restrito || !itens.length;
        obter("erro-pagamento").textContent = restrito
            ? "Há itens indisponíveis. Volte ao carrinho para removê-los."
            : "";
        revisarEntrega(formulario.elements);
    }
    preencherEntrega(formulario.elements);
    atualizar();
    formulario.addEventListener("input", ({ target }) => {
        target.setCustomValidity("");
        revisarEntrega(formulario.elements);
    });
    formulario.addEventListener("change", () => revisarEntrega(formulario.elements));
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const atuais = carrinho();
        if (
            JSON.stringify(atuais) !== JSON.stringify(itens) ||
            JSON.stringify(calcular(atuais)) !== JSON.stringify(valores)
        ) {
            atualizar();
            avisar("O carrinho mudou. Confira os valores antes de confirmar.");
            return;
        }
        if (itens.length && itens.every(disponivel)) confirmarPedido(formulario, itens, valores);
    });
    return atualizar;
}

function dadosRecibo(pedido) {
    const itens = revisarItens(pedido.items);
    const pagamento = `<p class="muted">Pagamento simulado · ${escapar(texto(pedido.method) || "Não informado")}</p>`;
    const { subtotal, frete, desconto } = pedido;
    // Pedidos anteriores à modernização guardavam apenas o total.
    const detalhado =
        [subtotal, frete, desconto].every((v) => Number.isSafeInteger(v) && v >= 0) &&
        subtotal + frete - desconto === pedido.totalCents;
    const valores = detalhado
        ? resumo(pedido)
        : `<p class="compras-total">Total <strong>${moeda(pedido.totalCents)}</strong></p>`;
    return `<div class="dados-recibo">${itens}${valores}${pagamento}</div>`;
}

function mostrarConfirmacao() {
    const id = location.hash.slice(1);
    const pedido = id ? historico().find((item) => item.id === id) : historico()[0];
    obter("simbolo-pedido").innerHTML = icone(pedido ? "circle-check" : "receipt");
    obter("confirmacao-texto").textContent = pedido
        ? `Pedido ${pedido.id} salvo para ${texto(pedido.name) || "você"}.`
        : "Recibo não encontrado neste navegador.";
    obter("recibo").innerHTML = pedido ? dadosRecibo(pedido) : "";
}

function etapaAtual(pedido) {
    return Number.isInteger(pedido.stage) && etapas[pedido.stage] ? pedido.stage : 0;
}

function linhaDoTempo(etapa) {
    return `<ol class="etapas" aria-label="Etapas da entrega simulada">${etapas
        .map(
            (nome, i) => `
        <li class="${i <= etapa ? "atingida" : ""}" ${i === etapa ? 'aria-current="step"' : ""}>
            <span>${i < etapa ? icone("check") : i + 1}</span>
            ${nome}
        </li>`,
        )
        .join("")}</ol>`;
}

function cartaoPedido(pedido, indice) {
    const etapa = etapaAtual(pedido);
    const nomes = pedido.items.map(
        (item) => texto(item.restaurant) || produto(item)?.restaurant || "Cardápio local",
    );
    const data = new Date(pedido.createdAt).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    });
    return `<article class="painel pedido-local" data-indice="${indice}">
        <div class="compras-titulo">
            <div>
                <p class="rotulo">Pedido ${escapar(pedido.id)} · ${data}</p>
                <h2>${escapar([...new Set(nomes)].join(", "))}</h2>
            </div>
            <strong class="etapa-atual">${etapas[etapa]}</strong>
        </div>
        ${linhaDoTempo(etapa)}
        <details ${indice === 0 ? "open" : ""}>
            <summary>Resumo do pedido · ${moeda(pedido.totalCents)}</summary>
            ${dadosRecibo(pedido)}
            ${texto(pedido.note) ? `<p class="muted">Entrega · ${escapar(pedido.note)}</p>` : ""}
        </details>
        <div class="compras-acoes">
            <button class="botao" data-acao="repetir">${icone("rotate-ccw")} Repetir pedido</button>
            ${etapa < etapas.length - 1 ? '<button class="botao secundario" data-acao="avancar">Simular próxima etapa</button>' : ""}
        </div>
    </article>`;
}

function mostrarPedidos() {
    const pedidos = historico();
    const entregues = pedidos.filter((p) => etapaAtual(p) === etapas.length - 1).length;
    obter("historico").innerHTML = pedidos.length
        ? `
        <p class="muted">${pedidos.length} no total · ${pedidos.length - entregues} em andamento · ${entregues} com entrega concluída</p>
        ${pedidos.map(cartaoPedido).join("")}`
        : vazio(true);
}

function repetirPedido(pedido) {
    const itens = carrinho();
    for (const item of pedido.items) {
        const p = produto(item);
        if (!p?.available) return avisar("Há itens indisponíveis. Escolha outros no cardápio.");
        const existente = itens.find((i) => i.id === p.id);
        if (existente) {
            if (texto(existente.note) !== texto(item.note))
                return avisar("Confira as observações do prato no carrinho antes de repetir.");
            if (existente.qty + item.qty > 99) return avisar("Limite de 99 unidades por produto.");
            existente.qty += item.qty;
        } else {
            itens.push({
                id: p.id,
                name: p.name,
                restaurant: p.restaurant,
                image: p.image,
                category: p.category,
                fee: p.fee,
                priceCents: p.price,
                qty: item.qty,
                note: texto(item.note),
            });
        }
    }
    if (salvar(CARRINHO, itens)) location.href = "carrinho.html";
}

function alterarPedido(evento) {
    const botao = evento.target.closest("button[data-acao]");
    if (!botao) return;
    const indice = Number(botao.closest("article").dataset.indice);
    const pedido = historico()[indice];
    if (!pedido) return mostrarPedidos();
    if (botao.dataset.acao === "repetir") return repetirPedido(pedido);
    const dados = ler(PEDIDOS, []);
    const atual = Array.isArray(dados) && dados.find((p) => p?.id === pedido.id);
    if (!atual || etapaAtual(atual) !== etapaAtual(pedido)) return mostrarPedidos();
    atual.stage = Math.min(etapas.length - 1, etapaAtual(atual) + 1);
    if (!salvar(PEDIDOS, dados)) return;
    mostrarPedidos();
    const cartao = document.querySelector(`[data-indice="${indice}"]`);
    (cartao.querySelector('[data-acao="avancar"]') || cartao.querySelector("button")).focus({
        preventScroll: true,
    });
    avisar(`Simulação atualizada. ${etapas[atual.stage]}.`);
}

function iniciar() {
    if (pagina === "carrinho") {
        iniciarCarrinho();
        return () => {
            obter("desfazer").replaceChildren();
            mostrarCarrinho();
        };
    }
    if (pagina === "pagamento") return iniciarPagamento();
    if (pagina === "confirmado") {
        mostrarConfirmacao();
        return mostrarConfirmacao;
    }
    obter("historico").addEventListener("click", alterarPedido);
    mostrarPedidos();
    return mostrarPedidos;
}

const atualizar = iniciar();
window.addEventListener("pageshow", (evento) => {
    if (evento.persisted) atualizar();
});
window.addEventListener("storage", (evento) => {
    if (
        evento.key === null ||
        [CARRINHO, PEDIDOS, CUPOM, CUPONS, "uaicheguei_indisponiveis_v1"].includes(evento.key)
    )
        atualizar();
});
