const { test, expect } = require('@playwright/test');

// O teste de fallback precisa interceptar o arquivo mesmo após uma visita ao painel.
test.use({ serviceWorkers: 'block' });

test('restaurante edita o cardápio, disponibilidade, categorias e meta', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/paginas/restaurante.html');
    await page.getByRole('button', { name: 'Editar Feijão-tropeiro' }).click();
    const dialogo = page.getByRole('dialog');
    await expect(dialogo).toBeVisible();
    await dialogo.getByLabel('Disponível').uncheck();
    await dialogo.getByLabel('Preço').fill('0');
    await dialogo.getByRole('button', { name: 'Salvar produto' }).click();
    await expect(dialogo).toBeVisible();
    await dialogo.getByLabel('Preço').fill('25,70');
    await dialogo.getByRole('button', { name: 'Salvar produto' }).click();
    await expect(dialogo).toBeHidden();
    await expect(page.locator('#lista-cardapio')).toContainText('Pausado');
    await expect(page.locator('#lista-cardapio')).toContainText('25,70');
    await page.getByText('Gerenciar categorias').click();
    await page.getByLabel('Nova categoria').fill('Sucos naturais');
    await page.getByRole('button', { name: 'Criar categoria' }).click();
    await page.getByRole('button', { name: 'Novo produto' }).click();
    await dialogo.getByLabel('Nome do produto').fill('Suco de manga');
    await dialogo.getByLabel('Preço').fill('7,20');
    await dialogo.getByLabel('Categoria').selectOption('Sucos naturais');
    await dialogo.getByRole('button', { name: 'Salvar produto' }).click();
    await page.getByLabel('Filtrar categoria').selectOption('Sucos naturais');
    await expect(page.locator('#lista-cardapio tbody tr')).toHaveCount(1);
    await expect(page.locator('#lista-cardapio')).toContainText('Suco de manga');
    await page.getByLabel('Meta semanal (R$)').fill('450');
    await page.getByRole('button', { name: 'Salvar configurações' }).click();
    await page.reload();
    await expect(page.locator('#metas')).toContainText('450,00');
    await expect(page.locator('#lista-cardapio')).toContainText('Suco de manga');
    await page.goto('/paginas/admin.html');
    await page.getByLabel('Buscar produto').fill('Feijão-tropeiro');
    await expect(page.locator('#lista-produtos')).toContainText('Pausado');
});

test('admin filtra, atualiza pedidos, aprova parceiros e gera relatório', async ({ page }) => {
    await page.goto('/paginas/admin.html');
    await page.getByLabel('Buscar pedidos').fill('ana souza');
    await expect(page.locator('#lista-pedidos tbody tr')).toHaveCount(1);
    await page.getByRole('button', { name: 'Enviar 1048' }).click();
    await page.getByLabel('Filtrar por situação').selectOption('Entregue');
    await expect(page.locator('#lista-pedidos')).toContainText('Nenhum resultado');
    await page.getByRole('button', { name: 'Aprovar Sabor da Serra' }).click();
    await expect(page.locator('#contagens')).toContainText('Aprovado · 7');
    await page.getByRole('button', { name: 'Próxima do catálogo' }).click();
    await expect(page.locator('#paginacao-produtos')).toContainText('2 de');
    const arquivo = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Baixar CSV' }).click();
    expect((await arquivo).suggestedFilename()).toBe('pedidos-admin.csv');
    await page.goto('/paginas/restaurante.html');
    await expect(page.getByRole('button', { name: 'Concluir 1048' })).toBeVisible();
});

test('cupons do restaurante ficam disponíveis para a administração local', async ({ page }) => {
    await page.goto('/paginas/restaurante.html');
    await page.getByLabel('Código').fill('trem15');
    await page.getByLabel('Desconto (%)').fill('15');
    await page.getByRole('button', { name: 'Criar cupom' }).click();
    await page.goto('/paginas/admin.html');
    await page.getByRole('button', { name: 'Pausar TREM15' }).click();
    await expect(page.getByRole('button', { name: 'Ativar TREM15' })).toBeVisible();
    await expect(page.locator('#lista-cupons')).toContainText('15%');
});

test('entregador pausa, aceita e conclui com ganhos e metas persistentes', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 810 });
    await page.goto('/paginas/entregador.html');
    await page.getByRole('button', { name: 'Seções do painel' }).click();
    await page.getByRole('link', { name: 'Disponíveis' }).click();
    await expect(page).toHaveURL(/#disponiveis$/);
    await page.locator('#disponibilidade').click();
    await expect(page.getByRole('button', { name: 'Aceitar entrega 1048' })).toBeDisabled();
    await page.locator('#disponibilidade').click();
    await page.getByRole('button', { name: 'Concluir entrega 1047' }).click();
    for (const numero of [1048, 1049]) {
        await page.getByRole('button', { name: 'Aceitar entrega ' + numero }).click();
        await page.getByRole('button', { name: 'Confirmar retirada ' + numero }).click();
        await page.getByRole('button', { name: 'Concluir entrega ' + numero }).click();
    }
    await page.reload();
    await expect(page.locator('#rotas')).toContainText('Sem novas entregas');
    await expect(page.locator('#metas')).toContainText('25 de 25');
    await expect(page.locator('#metricas')).toContainText('92,00');
    await expect(page.locator('#metricas')).toContainText('35,00');
    await expect(page.locator('#lista-historico tbody tr')).toHaveCount(6);
});

test('gráficos acompanham tema e oferecem alternativa textual offline', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/paginas/admin.html');
    const cores = () => page.evaluate(() => Chart.getChart('uai-admin-chart').data.datasets[0].backgroundColor);
    const inicial = await cores();
    await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
    expect(await cores()).not.toBe(inicial);
    await page.route('**/vendor/chart.umd.js', route => route.abort());
    await page.goto('/paginas/entregador.html');
    await expect(page.locator('#dados-grafico')).toBeVisible();
    await expect(page.locator('#dados-grafico')).toContainText('— 3');
});

test('pedido do checkout pode avançar no restaurante sem alterar registros antigos', async ({ page }) => {
    await page.goto('/paginas/admin.html');
    await page.evaluate(() => {
        const pedido = {
            id: 'DEMO-TESTE', createdAt: new Date().toISOString(), totalCents: 3300,
            name: 'Cliente de teste', stage: 0, items: [{ id: 'tropeiro', qty: 1, name: 'Feijão-tropeiro', priceCents: 2890 }]
        };
        localStorage.setItem('uaicheguei_demo_orders_v1', JSON.stringify([null, pedido]));
    });
    await page.goto('/paginas/restaurante.html');
    await page.getByRole('button', { name: 'Confirmar DEMO-TESTE' }).click();
    await page.goto('/paginas/admin.html');
    await expect(page.getByRole('button', { name: 'Preparar DEMO-TESTE' })).toBeVisible();
    const pedidos = await page.evaluate(() => JSON.parse(localStorage.getItem('uaicheguei_demo_orders_v1')));
    expect(pedidos[0]).toBeNull();
    expect(pedidos[1].stage).toBe(1);
});

test('cupom do restaurante acompanha o pedido do cliente e a confirmação', async ({ page }) => {
    await page.goto('/paginas/restaurante.html');
    await page.getByLabel('Código').fill('trem15');
    await page.getByLabel('Desconto (%)').fill('15');
    await page.getByRole('button', { name: 'Criar cupom' }).click();
    await page.evaluate(() => localStorage.setItem('uaicheguei_cart_v1', JSON.stringify([{ id: 'tropeiro', qty: 1 }])));
    await page.goto('/paginas/carrinho.html');
    await page.getByLabel('Cupom de desconto').fill('TREM15');
    await page.getByRole('button', { name: 'Aplicar', exact: true }).click();
    await expect(page.locator('.compras-total')).toContainText('28,66');
    await page.goto('/paginas/pagamento.html');
    await page.getByLabel('Pix').check();
    await page.locator('#uai-confirm-order').click();
    await expect(page.locator('#recibo .desconto')).toContainText('TREM15');
    await page.goto('/paginas/restaurante.html');
    await page.getByRole('button', { name: /Confirmar DEMO-/ }).click();
    await page.goto('/paginas/pedidos.html');
    await expect(page.locator('.etapa-atual')).toHaveText('Pedido confirmado');
});
