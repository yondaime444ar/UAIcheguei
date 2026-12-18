import { icone, ler, salvar } from "./dados.js";

const porId = (id) => document.getElementById(id);
const chaveSessao = "uaicheguei_sessao";
const chavePerfil = "uaicheguei_profile_v1";

function validarNascimento(valor) {
    // Compara datas de calendário locais, sem deslocamentos de fuso horário.
    const hoje = new Date();
    const [ano, mes, dia] = valor.split("-").map(Number);
    const mesAtual = hoje.getMonth() + 1;
    if (
        ano < 1900 ||
        ano > hoje.getFullYear() ||
        (ano === hoje.getFullYear() && (mes > mesAtual || (mes === mesAtual && dia > hoje.getDate())))
    ) {
        return "Informe uma data de nascimento válida, sem datas futuras.";
    }
    const fezAniversario = mes < mesAtual || (mes === mesAtual && dia <= hoje.getDate());
    const idade = hoje.getFullYear() - ano - (fezAniversario ? 0 : 1);
    if (idade < 18) return "Você precisa ter pelo menos 18 anos para se cadastrar.";
}

function erroCampo(campo) {
    if (campo.matches("textarea")) campo.value = campo.value.replace(/\s+/g, " ").trim();
    const valor = campo.value.trim();
    if (!valor) return campo.required ? "Preencha este campo." : "";
    if (campo.id === "nascimento") return validarNascimento(valor);
    if (
        campo.type === "email" &&
        (campo.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(valor))
    ) {
        return "Informe um e-mail válido, como nome@exemplo.com.";
    }
    if (campo.maxLength > 0 && campo.value.length > campo.maxLength)
        return "Use até " + campo.maxLength + " caracteres.";
    if (campo.minLength > valor.length) return "Use pelo menos " + campo.minLength + " caracteres.";
    if (campo.id === "confirmar-senha" && campo.value !== porId("senha").value) {
        return "As senhas não conferem.";
    }
    if (campo.id === "telefone" && !/^\([1-9]\d\) \d{4,5}-\d{4}$/.test(valor)) {
        return "Informe o DDD e o telefone com 10 ou 11 dígitos.";
    }
    if (campo.closest("#alternativos")) {
        const repetido = [...document.querySelectorAll("#endereco, #alternativos textarea")].some(
            (outro) => outro !== campo && outro.value.trim().toLowerCase() === valor.toLowerCase(),
        );
        if (repetido) return "Você já informou esse endereço.";
    }
    if (!campo.validity.valid) return "Confira o valor informado.";
}

function mostrarErro(campo, mensagem) {
    const id = "erro-" + campo.id;
    porId(id)?.remove();
    if (!mensagem) {
        campo.removeAttribute("aria-invalid");
        campo.removeAttribute("aria-describedby");
        return;
    }
    const erro = document.createElement("small");
    erro.id = id;
    erro.className = "erro-conta";
    erro.textContent = mensagem;
    campo.closest(".campo-conta").append(erro);
    campo.setAttribute("aria-invalid", "true");
    campo.setAttribute("aria-describedby", id);
}

function prepararFormulario(formulario, aoEnviar) {
    const enviar = formulario.querySelector('[type="submit"]');
    const aviso = formulario.querySelector("#mensagem, #aviso-conta");
    formulario.noValidate = true;
    formulario.addEventListener("input", ({ target }) => {
        if (target.hasAttribute("aria-invalid")) mostrarErro(target, "");
        aviso.textContent = "";
    });
    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        for (const campo of formulario.querySelectorAll(
            "input:enabled, select:enabled, textarea:enabled",
        )) {
            mostrarErro(campo, erroCampo(campo));
        }
        const primeiro = formulario.querySelector('[aria-invalid="true"]');
        if (primeiro) {
            aviso.textContent = "Confira os campos destacados.";
            primeiro.focus();
            return;
        }
        aviso.textContent = "";
        aoEnviar(enviar, aviso);
    });
    enviar.disabled = false;
}

function prepararSenhas() {
    for (const botao of document.querySelectorAll("[data-revelar]")) {
        const campo = porId(botao.getAttribute("aria-controls"));
        const rotulo = botao.ariaLabel.slice("Mostrar ".length);
        botao.addEventListener("click", () => {
            const revelar = campo.type === "password";
            campo.type = revelar ? "text" : "password";
            botao.ariaLabel = (revelar ? "Ocultar " : "Mostrar ") + rotulo;
            botao.innerHTML = icone(revelar ? "eye-off" : "eye");
        });
    }
    if (!porId("seguranca")) return;
    porId("senha").addEventListener("input", ({ target }) => {
        const valor = target.value;
        const criterios = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9\s]/];
        const nivel = valor.trim().length < 8 ? 0 : criterios.filter((regra) => regra.test(valor)).length;
        porId("seguranca").hidden = !valor;
        porId("forca").value = nivel;
        porId("seguranca").querySelector("span").textContent = [
            "Muito curta",
            "Fraca",
            "Razoável",
            "Boa",
            "Forte",
        ][nivel];
    });
}

function entrar(enviar, aviso) {
    const perfil = porId("perfil").value;
    if (!["cliente", "restaurante", "admin", "entregador"].includes(perfil)) return;
    porId("senha").value = "";
    try {
        sessionStorage.setItem(chaveSessao, perfil);
    } catch {
        aviso.textContent = "Ative o armazenamento do navegador para entrar na demonstração.";
        return;
    }
    enviar.disabled = true;
    enviar.textContent = "Entrando…";
    window.addEventListener(
        "pageshow",
        () => {
            enviar.disabled = false;
            enviar.textContent = "Entrar";
        },
        { once: true },
    );
    window.location.assign(perfil + ".html");
}

function concluirAcesso(formulario, enviar) {
    const novaSenha = porId("nova-senha");
    if (novaSenha?.hidden) {
        novaSenha.hidden = false;
        novaSenha.disabled = false;
        enviar.textContent = "Simular redefinição";
        porId("senha").focus();
        return;
    }
    formulario.reset();
    formulario.hidden = true;
    document.querySelector(".acesso-links").hidden = true;
    porId("introducao").hidden = true;
    porId("resultado").hidden = false;
    porId("resultado").querySelector("h2").focus();
}

function prepararAcesso(formulario) {
    if (porId("nascimento")) {
        const hoje = new Date();
        porId("nascimento").max = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()]
            .map((numero) => String(numero).padStart(2, "0"))
            .join("-");
    }
    prepararSenhas();
    prepararFormulario(
        formulario,
        formulario.id === "form-login" ? entrar : (enviar) => concluirAcesso(formulario, enviar),
    );
}

function prepararEnderecos(enderecos) {
    const alternativos = porId("alternativos");
    const incluir = porId("incluir-endereco");
    let proximo = 1;

    function criarEndereco(valor = "") {
        const linha = document.createElement("div");
        linha.className = "campo-conta";
        const numero = proximo++;
        linha.innerHTML = `<label for="endereco-${numero}">Endereço alternativo ${numero}</label>
            <div class="controle-conta">
                <textarea id="endereco-${numero}" rows="2" minlength="8" maxlength="150" required
                    autocomplete="off" placeholder="Endereço completo"></textarea>
                <button type="button" aria-label="Remover endereço alternativo ${numero}">${icone("trash-2")}</button>
            </div>`;
        const campo = linha.querySelector("textarea");
        campo.value = valor;
        linha.querySelector("button").addEventListener("click", () => {
            if (campo.value.trim() && !confirm("Remover este endereço ao salvar as alterações?")) return;
            linha.remove();
            incluir.focus();
        });
        alternativos.append(linha);
        return campo;
    }

    if (Array.isArray(enderecos)) {
        enderecos.filter((item) => typeof item === "string" && item.trim()).forEach(criarEndereco);
    }
    incluir.addEventListener("click", () => criarEndereco().focus());
}

function formatarTelefone(campo) {
    const digitos = campo.value.replace(/\D/g, "").slice(0, 11);
    const local = digitos.slice(2);
    let numero = digitos ? "(" + digitos.slice(0, 2) : "";
    if (local) numero += ") " + local.replace(/^(\d{4,5})(\d{1,4})$/, "$1-$2");
    campo.value = numero;
}

function prepararPreferencias(perfil) {
    const tema = porId("tema-conta");
    const sincronizar = () => {
        tema.checked = document.documentElement.dataset.tema === "escuro";
    };
    sincronizar();
    document.addEventListener("tema", sincronizar);
    tema.addEventListener("change", () => {
        document.querySelector("#topo [data-tema-toggle]").click();
        sincronizar();
    });

    const notificacoes = porId("notificacoes");
    const aviso = porId("ultimo-pedido");
    const ultimo = ler("uaicheguei_demo_orders_v1", [])?.[0];
    const exibir = () => {
        aviso.hidden = !notificacoes.checked || typeof ultimo?.id !== "string";
        if (!aviso.hidden) aviso.textContent = "Último pedido • " + ultimo.id;
    };
    notificacoes.checked = perfil.notificacoes !== false;
    notificacoes.addEventListener("change", exibir);
    exibir();
}

function prepararConta(formulario) {
    const perfil = ler(chavePerfil, {}) || {};
    const campos = ["nome", "usuario", "email", "telefone", "endereco", "complemento"];
    const avatar = () => {
        document.querySelector(".avatar-conta").textContent = porId("nome")
            .value.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((parte) => parte[0])
            .join("")
            .toUpperCase();
    };
    for (const campo of campos) {
        if (typeof perfil[campo] === "string") porId(campo).value = perfil[campo];
    }
    avatar();
    if (porId("telefone").value === "(00) 00000-0000") porId("telefone").value = "";
    formatarTelefone(porId("telefone"));
    porId("telefone").addEventListener("input", (evento) => formatarTelefone(evento.target));
    prepararEnderecos(perfil.enderecos);
    prepararPreferencias(perfil);

    let sessao;
    try {
        sessao = sessionStorage.getItem(chaveSessao);
    } catch {
        sessao = null;
    }
    if (!sessao) porId("sair").textContent = "Entrar na conta";
    else
        porId("sair").addEventListener("click", (evento) => {
            try {
                sessionStorage.removeItem(chaveSessao);
            } catch {
                evento.preventDefault();
                porId("aviso-conta").textContent = "Não foi possível encerrar a sessão nesta aba.";
            }
        });

    prepararFormulario(formulario, (_, aviso) => {
        const dados = Object.fromEntries(campos.map((campo) => [campo, porId(campo).value.trim()]));
        dados.enderecos = [...document.querySelectorAll("#alternativos textarea")].map((campo) =>
            campo.value.trim(),
        );
        dados.notificacoes = porId("notificacoes").checked;
        if (salvar(chavePerfil, dados)) {
            avatar();
            aviso.textContent = "Alterações salvas somente neste navegador.";
        } else {
            aviso.textContent = "Não foi possível salvar. Verifique o armazenamento do navegador.";
        }
    });
}

for (const item of document.querySelectorAll("[data-icone]")) item.innerHTML = icone(item.dataset.icone);
if (porId("form-conta")) prepararConta(porId("form-conta"));
else prepararAcesso(document.querySelector(".acesso-formulario form"));
