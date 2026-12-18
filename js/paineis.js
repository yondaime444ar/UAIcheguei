import { icone, ler, salvar, avisar, moeda, produtos, lista } from "./dados.js";

const $ = (id) => document.getElementById(id);
const area = $("conteudo").dataset.area;
const admin = area === "admin";
const chavePedidos = "uaicheguei_demo_orders_v1";
const chaveCupons = "uaicheguei_cupons_v1";
const chaveEstoque = "uaicheguei_indisponiveis_v1";
const chaveLoja = "uaicheguei_restaurant_settings_v1";
const etapas = ["Recebido", "Confirmado", "Em preparação", "Saiu para entrega", "Entregue"];
const acoes = ["Confirmar", "Preparar", "Enviar", "Concluir"];
const normalizar = (valor) =>
    String(valor)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
function criar(tag, conteudo, classe) {
    const elemento = document.createElement(tag);
    if (conteudo instanceof Node) elemento.append(conteudo);
    else if (conteudo != null) elemento.textContent = conteudo;
    if (classe) elemento.className = classe;
    return elemento;
}

function botao(rotulo, alvo, executar) {
    const elemento = criar("button", rotulo, "acao-gestao");
    elemento.type = "button";
    elemento.setAttribute("aria-label", rotulo + " " + alvo);
    elemento.addEventListener("click", executar);
    return elemento;
}

function tabela(id, colunas, linhas, vazio = "Nenhum resultado para exibir.") {
    const destino = $(id);
    if (!linhas.length) {
        destino.replaceChildren(criar("p", vazio, "muted vazio-gestao"));
        return;
    }
    const tabela = criar("table");
    const titulo = destino.closest("section")?.querySelector("h2");
    if (titulo) tabela.setAttribute("aria-label", titulo.textContent);
    const cabeca = tabela.createTHead().insertRow();
    colunas.forEach((nome) => {
        const th = criar("th", nome);
        th.scope = "col";
        cabeca.append(th);
    });
    const corpo = tabela.createTBody();
    for (const linha of linhas) {
        const tr = corpo.insertRow();
        linha.forEach((conteudo, i) => {
            const celula = criar("td", conteudo);
            celula.dataset.coluna = colunas[i];
            tr.append(celula);
        });
    }
    destino.replaceChildren(tabela);
}

function metricas(pares) {
    $("metricas").replaceChildren(
        ...pares.map(([nome, valor]) => {
            const item = criar("div");
            item.append(criar("dt", nome), criar("dd", valor));
            return item;
        }),
    );
}

function progresso(nome, feito, meta, descricao) {
    const barra = criar("progress");
    barra.max = meta;
    barra.value = Math.min(meta, feito);
    barra.setAttribute("aria-label", nome);
    const bloco = criar("div", criar("strong", nome), "progresso");
    bloco.append(barra, criar("span", descricao, "muted"));
    $("metas").append(bloco);
}

const dias = Array.from({ length: 7 }, (_, i) => {
    const dia = new Date();
    dia.setDate(dia.getDate() + i - 6);
    return dia;
});
const labels = dias.map((dia) => dia.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }));
let grafico;
function desenhar(valores) {
    const canvas = document.querySelector(".grafico canvas");
    const texto = labels.map((dia, i) => dia + " — " + valores[i].toLocaleString("pt-BR")).join(", ");
    $("dados-grafico").textContent = texto;
    if (!window.Chart) {
        canvas.parentElement.hidden = true;
        $("dados-grafico").classList.remove("sr-only");
        return;
    }
    const estilo = getComputedStyle(document.body);
    const tinta = estilo.getPropertyValue("--muted");
    const cor = estilo.getPropertyValue("--primaria");
    const contorno = estilo.getPropertyValue("--destaque");
    const borda = estilo.getPropertyValue("--borda");
    const legenda = canvas.getAttribute("aria-label");
    grafico?.destroy();
    grafico = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: legenda,
                    data: valores,
                    backgroundColor: cor,
                    borderColor: contorno,
                    borderWidth: 1,
                    maxBarThickness: 30,
                    borderRadius: 5,
                },
            ],
        },
        options: {
            locale: "pt-BR",
            animation: false,
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: tinta, maxRotation: 0 }, grid: { display: false } },
                y: { beginAtZero: true, ticks: { color: tinta, precision: 0 }, grid: { color: borda } },
            },
        },
    });
}
document.addEventListener("tema", () => {
    if (grafico) desenhar(grafico.data.datasets[0].data);
});

function menu() {
    const links = Array.from(document.querySelectorAll("[data-icone]"));
    for (const link of links) link.insertAdjacentHTML("afterbegin", icone(link.dataset.icone));
    const controle = $("abrir-menu");
    controle.onclick = () =>
        controle.setAttribute("aria-expanded", String(controle.getAttribute("aria-expanded") === "false"));
    $("secoes").onclick = (evento) => {
        if (evento.target.closest("a")) controle.setAttribute("aria-expanded", "false");
    };
    let ativo;
    function atualizar() {
        const atual =
            links.filter((link) => $(link.hash.slice(1)).getBoundingClientRect().top <= 155).at(-1) ||
            links[0];
        if (ativo === atual) return;
        ativo?.removeAttribute("aria-current");
        atual.setAttribute("aria-current", "location");
        ativo = atual;
    }
    atualizar();
    window.addEventListener("scroll", atualizar, { passive: true });
}

// Os pedidos de exemplo usam identificadores próprios e nunca entram no histórico de compras.
function pedidosSemana() {
    const estados = ler("uaicheguei_etapas_v1", {});
    const modelo = [
        ["1048", "Ana Souza", "Feijão-tropeiro, Suco natural", 4290, 2, 6],
        ["1032", "Carla Lima", "Galinhada", 3290, 2, 6],
        ["1031", "Clara Dias", "Feijão-tropeiro", 3300, 4, 5],
        ["1028", "Mateus Leal", "Galinhada", 3400, 4, 4],
        ["1027", "Helena Dias", "Feijão-tropeiro, Suco natural", 4290, 4, 3],
        ["1021", "João Melo", "Feijão-tropeiro", 3300, 4, 2],
        ["1019", "Bia Rocha", "Galinhada", 3400, 4, 1],
        ["1017", "Tânia Alves", "Feijão-tropeiro", 3300, 4, 0],
    ];
    if (admin)
        modelo.splice(
            1,
            0,
            ["1047", "Bruno Lima", "Pizza de calabresa", 5890, 3, 6],
            ["1046", "Camila Rocha", "Hambúrguer artesanal", 3590, 4, 6],
            ["1045", "Lucas Martins", "Açaí com frutas", 2390, 4, 6],
        );
    const exemplos = modelo.map(([id, nome, itens, total, inicial, dia]) => ({
        id,
        nome,
        itens,
        total,
        dia,
        etapa: [1, 2, 3, 4].includes(estados?.[id]) ? estados[id] : inicial,
    }));
    const locais = [];
    for (const pedido of lista(chavePedidos)) {
        if (
            !pedido ||
            typeof pedido.id !== "string" ||
            !Array.isArray(pedido.items) ||
            typeof pedido.createdAt !== "string" ||
            typeof pedido.name !== "string"
        )
            continue;
        const dia = dias.findIndex((d) => d.toDateString() === new Date(pedido.createdAt).toDateString());
        if (dia < 0 || !Number.isSafeInteger(pedido.totalCents) || pedido.totalCents < 0) continue;
        const itens = pedido.items.filter(
            (i) =>
                typeof i?.name === "string" &&
                typeof i.id === "string" &&
                Number.isInteger(i.qty) &&
                i.qty > 0 &&
                i.qty <= 99,
        );
        if (!itens.length || (!admin && !itens.every((item) => idsLoja.includes(item.id)))) continue;
        locais.push({
            id: pedido.id,
            local: true,
            nome: pedido.name || "Cliente",
            itens: itens.map((i) => i.name + " × " + i.qty).join(", "),
            total: pedido.totalCents,
            dia,
            etapa: Number.isInteger(pedido.stage) && etapas[pedido.stage] ? pedido.stage : 0,
        });
    }
    return [...locais, ...exemplos];
}

function avancar(pedido) {
    let salvo;
    if (pedido.local) {
        const pedidos = lista(chavePedidos);
        const atual = pedidos.find((p) => p?.id === pedido.id);
        if (!atual || (atual.stage ?? 0) !== pedido.etapa) {
            atualizarVendas();
            avisar("O pedido foi atualizado. Confira a etapa atual.");
            return;
        }
        atual.stage = pedido.etapa + 1;
        salvo = salvar(chavePedidos, pedidos);
    } else {
        const estados = ler("uaicheguei_etapas_v1", {});
        salvo = salvar("uaicheguei_etapas_v1", { ...estados, [pedido.id]: pedido.etapa + 1 });
    }
    if (salvo) {
        atualizarVendas();
        avisar("Pedido " + pedido.id + " · " + etapas[pedido.etapa + 1]);
    }
}

function listarPedidos() {
    const busca = normalizar($("busca-pedido").value);
    const etapa = $("situacao").value;
    const linhas = pedidosSemana().filter(
        (p) =>
            (!etapa || etapas[p.etapa] === etapa) &&
            normalizar([p.id, p.nome, p.itens].join(" ")).includes(busca),
    );
    tabela(
        "lista-pedidos",
        ["Pedido", "Cliente e itens", "Total", "Situação", "Ação"],
        linhas.map((p) => {
            const resumo = criar("div", criar("strong", p.nome));
            resumo.append(criar("p", p.itens, "muted"));
            const status = etapas[p.etapa];
            return [
                "#" + p.id,
                resumo,
                moeda(p.total),
                status,
                p.etapa === 4
                    ? criar("span", "Finalizado", "positivo")
                    : botao(acoes[p.etapa], p.id, () => avancar(p)),
            ];
        }),
    );
}

function relatorio(pedidos) {
    return etapas.map((etapa, i) => {
        const registros = pedidos.filter((p) => p.etapa === i);
        return [etapa, registros.length, registros.reduce((soma, p) => soma + p.total, 0)];
    });
}

function baixar() {
    const linhas = [["Etapa", "Pedidos", "Valor em centavos"], ...relatorio(pedidosSemana())];
    const csv = "\uFEFF" + linhas.map((l) => l.join(";")).join("\r\n");
    const link = criar("a");
    link.download = "pedidos-" + area + ".csv";
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function atualizarVendas() {
    const pedidos = pedidosSemana();
    const total = pedidos.reduce((soma, p) => soma + p.total, 0);
    const concluidos = pedidos.filter((p) => p.etapa === 4).length;
    const ticket = Math.round(total / pedidos.length);
    metricas([
        ["Pedidos em 7 dias", pedidos.length],
        ["Concluídos", concluidos],
        ["Vendas em 7 dias", moeda(total)],
        ["Ticket médio", moeda(ticket)],
    ]);
    const serie = dias.map((_, i) =>
        pedidos.filter((p) => p.dia === i).reduce((n, p) => n + (admin ? 1 : p.total), 0),
    );
    desenhar(serie.map((n) => (admin ? n : n / 100)));
    $("metas").replaceChildren();
    if (!admin) {
        const meta = ler(chaveLoja, {})?.meta;
        const alvo = Number.isInteger(meta) && meta > 0 ? meta * 100 : 50000;
        progresso("Meta semanal", total, alvo, moeda(total) + " de " + moeda(alvo));
    }
    progresso(
        "Pedidos concluídos",
        concluidos,
        pedidos.length,
        concluidos + " de " + pedidos.length + " entregues",
    );
    const contagens = new Map();
    for (const pedido of pedidos) {
        for (const item of pedido.itens.split(", ")) {
            const [nome, qtd] = item.split(" × ");
            contagens.set(nome, (contagens.get(nome) || 0) + (Number(qtd) || 1));
        }
    }
    const [nome, qtd] = [...contagens].sort((a, b) => b[1] - a[1])[0];
    $("metas").append(criar("p", "Mais vendido · " + nome + " (" + qtd + ")"));
    listarPedidos();
    tabela(
        "lista-relatorio",
        ["Etapa", "Pedidos", "Total"],
        relatorio(pedidos).map(([n, c, s]) => [n, c, moeda(s)]),
    );
}

function cupons() {
    const padroes = [
        ["UAI10", "10%"],
        ["PRIMEIRACOMPRA", moeda(800)],
        ["FRETEGRATIS", "Entrega grátis"],
    ];
    const obter = () =>
        lista(chaveCupons).filter(
            (c) =>
                typeof c?.codigo === "string" &&
                /^[A-Z0-9]{4,16}$/.test(c.codigo) &&
                Number.isInteger(c.percentual) &&
                c.percentual > 0 &&
                c.percentual <= 80 &&
                typeof c.ativo === "boolean",
        );
    function listar() {
        const registros = obter();
        const linhas = registros.map((c) => [
            c.codigo,
            c.percentual + "%",
            c.ativo ? "Ativo" : "Pausado",
            botao(c.ativo ? "Pausar" : "Ativar", c.codigo, () => {
                const atuais = obter();
                const alvo = atuais.find((item) => item.codigo === c.codigo);
                if (alvo) alvo.ativo = !c.ativo;
                if (salvar(chaveCupons, atuais)) listar();
            }),
        ]);
        tabela(
            "lista-cupons",
            ["Código", "Desconto", "Situação", "Ação"],
            [...padroes.map(([codigo, valor]) => [codigo, valor, "Ativo", "Padrão"]), ...linhas],
        );
    }
    $("novo-cupom").onsubmit = (evento) => {
        evento.preventDefault();
        const form = evento.currentTarget;
        const codigo = form.elements.codigo.value.toUpperCase();
        const percentual = Number(form.elements.desconto.value);
        const atuais = obter();
        if (padroes.some(([c]) => c === codigo) || atuais.some((c) => c.codigo === codigo)) {
            avisar("Esse código já está em uso.");
            return;
        }
        if (salvar(chaveCupons, [...atuais, { codigo, percentual, ativo: true }])) {
            form.reset();
            listar();
            avisar("Cupom criado para esta demonstração.");
        }
    };
    listar();
}

const idsLoja = ["tropeiro", "galinhada", "suco"];
function cardapio() {
    const chave = "uaicheguei_cardapio_v1";
    const chaveCategorias = "uaicheguei_categorias_v1";
    const formulario = $("produto");
    const campos = formulario.elements;
    const filtro = $("categoria-filtro");
    const padrao = produtos.filter((item) => idsLoja.includes(item.id));
    let editando;

    function itens() {
        const salvos = lista(chave).filter(
            (item) =>
                typeof item?.id === "string" &&
                typeof item.name === "string" &&
                typeof item.category === "string" &&
                Number.isSafeInteger(item.price) &&
                item.price > 0,
        );
        return [...padrao.filter((p) => !salvos.some((item) => item.id === p.id)), ...salvos];
    }

    function categorias() {
        const outras = lista(chaveCategorias).filter((c) => typeof c === "string" && c.trim());
        return [...new Set([...itens().map((item) => item.category), ...outras])].sort();
    }

    function atualizar() {
        const categoria = filtro.value;
        const nomes = categorias();
        filtro.replaceChildren(
            new Option("Todas as categorias", ""),
            ...nomes.map((c) => new Option(c, c)),
        );
        if (nomes.includes(categoria)) filtro.value = categoria;
        const busca = normalizar($("buscar-produto").value);
        const pausados = lista(chaveEstoque);
        const visiveis = itens().filter(
            (item) =>
                normalizar(item.name).includes(busca) && (!filtro.value || item.category === filtro.value),
        );
        tabela(
            "lista-cardapio",
            ["Produto", "Categoria", "Preço", "Status", "Ação"],
            visiveis.map((item) => {
                const disponivel = idsLoja.includes(item.id) ? !pausados.includes(item.id) : item.available;
                const nome = criar("div", criar("strong", item.name));
                nome.append(criar("p", idsLoja.includes(item.id) ? "Na vitrine" : "Só no painel", "muted"));
                return [
                    nome,
                    item.category,
                    moeda(item.price),
                    disponivel ? "Disponível" : "Pausado",
                    botao("Editar", item.name, () => abrir({ ...item, available: disponivel })),
                ];
            }),
        );
        tabela(
            "lista-categorias",
            ["Categoria", "Produtos", "Ação"],
            nomes.map((nome) => {
                const qtd = itens().filter((item) => item.category === nome).length;
                return [
                    nome,
                    qtd,
                    qtd
                        ? "Em uso"
                        : botao("Remover", nome, () => {
                              if (
                                  confirm("Remover a categoria vazia “" + nome + "”?") &&
                                  salvar(
                                      chaveCategorias,
                                      nomes.filter((c) => c !== nome),
                                  )
                              )
                                  atualizar();
                          }),
                ];
            }),
        );
    }

    function abrir(item) {
        formulario.reset();
        campos.preco.setCustomValidity("");
        editando = item?.id;
        $("dialogo-titulo").textContent = item ? "Editar produto" : "Novo produto";
        campos.categoria.replaceChildren(...categorias().map((nome) => new Option(nome, nome)));
        if (item) {
            campos.produto.value = item.name;
            campos.categoria.value = item.category;
            campos.preco.value = (item.price / 100).toFixed(2).replace(".", ",");
            campos.disponivel.checked = item.available;
        }
        $("edicao").showModal();
    }

    $("adicionar").onclick = () => abrir();
    $("cancelar").onclick = () => $("edicao").close();
    $("buscar-produto").oninput = atualizar;
    filtro.onchange = atualizar;
    campos.preco.oninput = () => campos.preco.setCustomValidity("");
    formulario.onsubmit = (evento) => {
        evento.preventDefault();
        const price = Math.round(Number(campos.preco.value.replace(",", ".")) * 100);
        if (price < 1) {
            campos.preco.setCustomValidity("Informe um valor maior que zero.");
            campos.preco.reportValidity();
            return;
        }
        const item = {
            id: editando || "local-" + Date.now(),
            name: campos.produto.value.trim(),
            category: campos.categoria.value,
            available: campos.disponivel.checked,
            price,
        };
        const dados = itens()
            .filter((p) => p.id !== item.id)
            .concat(item);
        if (!salvar(chave, dados)) return;
        if (idsLoja.includes(item.id)) {
            const estoque = lista(chaveEstoque).filter((id) => id !== item.id);
            if (!item.available) estoque.push(item.id);
            if (!salvar(chaveEstoque, estoque)) return;
        }
        $("edicao").close();
        $("buscar-produto").value = filtro.value = "";
        atualizar();
        avisar("Produto salvo.");
    };
    $("nova-categoria").onsubmit = (evento) => {
        evento.preventDefault();
        const campo = evento.currentTarget.elements.categoria;
        const nome = campo.value.trim();
        if (categorias().some((c) => normalizar(c) === normalizar(nome))) {
            avisar("A categoria já existe.");
            return;
        }
        if (salvar(chaveCategorias, [...categorias(), nome])) {
            campo.value = "";
            atualizar();
            avisar("Categoria criada.");
        }
    };
    atualizar();
}

function configuracoes() {
    const padrao = {
        nome: "Tropeiro do Zezé",
        categoria: "Comida mineira",
        horario: "11h às 22h",
        telefone: "",
        aberto: true,
        meta: 500,
    };
    const salvo = ler(chaveLoja, {});
    const form = $("rp-form");
    function exibir() {
        const campos = form.elements;
        document.querySelector(".cabeca-gestao h1").textContent = campos.nome.value;
        $("subtitulo").textContent =
            campos.categoria.value + " · " + (campos.aberto.checked ? "Aberto" : "Fechado");
        $("expediente").textContent = "Atendimento · " + campos.horario.value;
    }
    for (const [nome, valor] of Object.entries(padrao)) {
        const campo = form.elements[nome];
        const atual = typeof salvo?.[nome] === typeof valor ? salvo[nome] : valor;
        if (campo.type === "checkbox") campo.checked = atual;
        else campo.value = atual;
    }
    exibir();
    form.onsubmit = (evento) => {
        evento.preventDefault();
        const dados = Object.fromEntries(
            [...new FormData(form)].map(([campo, valor]) => [campo, valor.trim()]),
        );
        dados.aberto = form.elements.aberto.checked;
        dados.meta = Number(dados.meta);
        if (!salvar(chaveLoja, dados)) return;
        exibir();
        atualizarVendas();
        $("rp-config-feedback").textContent = "Configurações salvas apenas neste navegador.";
    };
}

function administracao() {
    tabela(
        "cadastros",
        ["Cliente", "Pedidos", "Último"],
        [
            ["Ana Souza", 8, "#1048"],
            ["Bruno Lima", 5, "#1047"],
            ["Camila Rocha", 11, "#1046"],
            ["Lucas Martins", 3, "#1045"],
        ],
    );
    tabela(
        "lista-entregadores",
        ["Entregador", "Veículo", "Situação"],
        [
            ["Marcos Oliveira", "Moto", "Ativo"],
            ["Juliana Pereira", "Moto", "Ativa"],
            ["André Costa", "Bicicleta", "Pendente"],
        ],
    );
    tabela(
        "matriz",
        ["Perfil", "Acesso ilustrativo"],
        [
            ["Administração", "Parceiros, usuários, pedidos, cupons e relatórios"],
            ["Restaurante", "Pedidos da loja, produtos, cupons e vendas"],
            ["Entregador", "Rotas e ganhos da própria conta"],
            ["Cliente", "Compras e histórico pessoal"],
        ],
    );
    const parceiros = [
        ["Cantinho Mineiro", "João Almeida", "Comida mineira"],
        ["Pizzaria da Vila", "Mariana Costa", "Pizzas"],
        ["Estação do Hambúrguer", "Pedro Santos", "Lanches"],
        ["Sabor da Massa", "Laura Ferreira", "Massas"],
        ["Doce Trem", "Carla Ribeiro", "Doces"],
        ["Tempero da Casa", "Rafael Lima", "Comida mineira"],
        ["Sabor da Serra", "Beatriz Martins", "Quitandas"],
        ["Pizza do Bairro", "Lucas Oliveira", "Pizzas"],
    ];
    function lojas() {
        const chave = "uaicheguei_parceiros_v1";
        const salvos = lista(chave);
        const estados = parceiros.map((_, i) =>
            ["Aprovado", "Suspenso"].includes(salvos[i]) ? salvos[i] : i < 6 ? "Aprovado" : "Pendente",
        );
        const resumo = ["Pendente", "Aprovado", "Suspenso"].map(
            (s) => s + " · " + estados.filter((t) => t === s).length,
        );
        $("contagens").textContent = resumo.join("   /   ") + ". Simulação sem efeito na vitrine.";
        tabela(
            "lista-restaurantes",
            ["Parceiro", "Responsável", "Categoria", "Situação", "Ação"],
            parceiros.map((p, i) => {
                const ativo = estados[i] === "Aprovado";
                const acao = botao(ativo ? "Suspender" : "Aprovar", p[0], () => {
                    if (ativo && !confirm("Suspender " + p[0] + " nesta demonstração?")) return;
                    estados[i] = ativo ? "Suspenso" : "Aprovado";
                    if (salvar(chave, estados)) lojas();
                });
                return [...p, estados[i], acao];
            }),
        );
    }
    function listar(pagina = 0) {
        const termo = normalizar($("buscar-produto").value);
        const itens = produtos.filter((p) =>
            normalizar([p.name, p.category, p.restaurant].join(" ")).includes(termo),
        );
        tabela(
            "lista-produtos",
            ["Produto", "Restaurante", "Preço", "Situação"],
            itens
                .slice(pagina * 6, (pagina + 1) * 6)
                .map((p) => [p.name, p.restaurant, moeda(p.price), p.available ? "Disponível" : "Pausado"]),
        );
        const paginacao = $("paginacao-produtos");
        const paginas = Math.ceil(itens.length / 6);
        paginacao.replaceChildren();
        if (paginas > 1) {
            const voltar = botao("Anterior", "do catálogo", () => listar(pagina - 1));
            const avancar = botao("Próxima", "do catálogo", () => listar(pagina + 1));
            voltar.disabled = pagina === 0;
            avancar.disabled = pagina === paginas - 1;
            paginacao.append(voltar, criar("span", pagina + 1 + " de " + paginas), avancar);
        }
    }
    $("buscar-produto").oninput = () => listar();
    listar();
    lojas();
}

function entregas() {
    const chave = "uaicheguei_entregas_v1";
    const salvo = ler(chave, {});
    const rotas = [
        ["1048", "Cantinho Mineiro", "Ana Souza · Rua Minas, 20 · Centro", "2,4 km", 850, 0],
        ["1049", "Doce Trem", "Júlia Ferreira · Rua do Café, 55 · Martins", "3,1 km", 900, 0],
        ["1047", "Pizzaria da Vila", "Bruno Lima · Rua das Flores, 16 · Centro", "2 km", 800, 2],
        ["1046", "Estação do Hambúrguer", "Camila Rocha · Rua Pouso Alto, 32", "2 km", 750, 3],
        ["1042", "Sabor da Massa", "Laura Pires · Rua Ouro Preto, 8", "5 km", 1200, 3],
        ["1040", "Doce Trem", "Jorge Martins · Rua Santa Luzia, 40", "4 km", 1200, 3],
    ];
    const estado = {
        ativo: salvo?.ativo !== false,
        etapas: rotas.map((r, i) => ([1, 2, 3].includes(salvo?.etapas?.[i]) ? salvo.etapas[i] : r[5])),
    };
    const controle = $("disponibilidade");
    function registrar(dados, mensagem) {
        if (salvar(chave, dados)) {
            Object.assign(estado, dados);
            mostrar();
            avisar(mensagem);
        }
    }
    controle.onclick = () =>
        registrar(
            { ...estado, ativo: !estado.ativo },
            estado.ativo ? "Novas entregas pausadas." : "Você pode aceitar entregas.",
        );
    function mostrar() {
        controle.setAttribute("aria-pressed", String(estado.ativo));
        controle.textContent = estado.ativo ? "Disponível · Pausar" : "Indisponível · Ativar";
        controle.classList.toggle("secundario", !estado.ativo);
        $("aviso-entregas").textContent = estado.ativo
            ? "Endereços e trajetos fictícios."
            : "Ative a disponibilidade para aceitar entregas.";
        const andamento = [],
            disponiveis = [],
            historico = [];
        let ganhos = 0;
        rotas.forEach(([id, loja, cliente, km, valor], i) => {
            const etapa = estado.etapas[i];
            if (etapa === 3) {
                ganhos += valor;
                historico.push(["#" + id, loja, "Entregue", moeda(valor)]);
                return;
            }
            const linha = criar("article", null, "rota");
            const descricao = criar("div", criar("h3", "#" + id + " · " + loja));
            descricao.append(
                criar("p", cliente, "muted"),
                criar(
                    "strong",
                    km +
                        " · " +
                        moeda(valor) +
                        " · " +
                        ["Disponível", "Aguardando retirada", "Em rota"][etapa],
                ),
            );
            const acao = botao(
                ["Aceitar entrega", "Confirmar retirada", "Concluir entrega"][etapa],
                id,
                () => {
                    const etapas = [...estado.etapas];
                    etapas[i]++;
                    registrar(
                        { ...estado, etapas },
                        [
                            "Entrega aceita.",
                            "Retirada confirmada.",
                            "Entrega concluída. Ganhos atualizados.",
                        ][etapa],
                    );
                },
            );
            acao.className = "botao" + (etapa ? "" : " secundario");
            acao.disabled = !etapa && !estado.ativo;
            linha.append(descricao, acao);
            (etapa ? andamento : disponiveis).push(linha);
        });
        $("andamento").replaceChildren(
            ...(andamento.length ? andamento : [criar("p", "Nenhuma entrega em andamento.", "muted")]),
        );
        $("rotas").replaceChildren(
            ...(disponiveis.length ? disponiveis : [criar("p", "Sem novas entregas.", "muted")]),
        );
        tabela("lista-historico", ["Pedido", "Loja", "Status", "Ganho"], historico);
        const hoje = historico.length;
        const semana = 19 + hoje;
        const bonus = (hoje >= 5 ? 1000 : 0) + (semana >= 25 ? 2500 : 0);
        metricas([
            ["Em andamento", andamento.length],
            ["Concluídas hoje", hoje],
            ["Ganhos de hoje", moeda(ganhos + bonus)],
            ["Bônus incluído", moeda(bonus)],
        ]);
        $("saldo").textContent =
            "Hoje · " +
            moeda(ganhos + bonus) +
            "   /   7 dias · " +
            moeda(15250 + ganhos + bonus) +
            "   /   30 dias · " +
            moeda(71100 + ganhos + bonus);
        $("metas").replaceChildren();
        progresso(
            "Diária · bônus de R$ 10",
            hoje,
            5,
            hoje + " de 5 entregas" + (hoje >= 5 ? " · atingida" : ""),
        );
        progresso(
            "Semanal · bônus de R$ 25",
            semana,
            25,
            semana + " de 25 entregas" + (semana >= 25 ? " · atingida" : ""),
        );
        desenhar([2, 3, 2, 4, 3, 5, hoje]);
    }
    mostrar();
}

menu();
if (area === "entregador") {
    entregas();
} else {
    if (admin) administracao();
    else {
        configuracoes();
        cardapio();
    }
    window.addEventListener("storage", (evento) => {
        if ([chavePedidos, "uaicheguei_etapas_v1"].includes(evento.key)) atualizarVendas();
        if (evento.key === chaveCupons) cupons();
    });
    $("situacao").append(...etapas.map((etapa) => new Option(etapa, etapa)));
    $("busca-pedido").oninput = listarPedidos;
    $("situacao").onchange = listarPedidos;
    $("exportar").onclick = baixar;
    cupons();
    atualizarVendas();
}
