// Executa antes da primeira folha de estilo.
(() => {
    let escuro = matchMedia("(prefers-color-scheme: dark)").matches;
    try {
        const salvo = JSON.parse(localStorage.getItem("uaicheguei_theme_v1"));
        if (["dark", "light"].includes(salvo)) escuro = salvo === "dark";
    } catch {
        /* O tema do sistema também funciona sem armazenamento. */
    }
    document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
})();
