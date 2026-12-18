# UAI CHEGUEI

Projeto integrador do **1º DSB**. A turma desenvolveu uma plataforma de delivery com identidade mineira para explorar, no navegador, o caminho entre escolher um prato, receber um pedido no restaurante e acompanhar uma entrega.

**Use dados fictícios.** O projeto é uma demonstração estática. Nenhuma compra é enviada a uma loja e nenhum pagamento é processado.

![Página inicial do UAI CHEGUEI com feijão-tropeiro, categorias e ofertas](docs/capturas/inicio.jpg)

[Início no celular](docs/capturas/inicio-celular.jpg) · [Cardápio](docs/capturas/cardapio.jpg) · [Acesso](docs/capturas/login-light-390.jpg) · [Proprietário](docs/capturas/restaurante-dark-1440.jpg) · [Entregador](docs/capturas/entregador-dark-390.jpg)

[Ver a transição de tema em movimento](docs/capturas/brasa-e-aurora.webp) · [Interação, acessibilidade e desempenho](docs/TEMAS.md)

## Executar

Com Node.js 22 ou superior, na raiz do projeto, execute o servidor local sem instalar dependências de produção.

```sh
node tests/server.cjs
```

Abra [a página inicial](http://127.0.0.1:4181/) ou [a simulação do subdiretório do Pages](http://127.0.0.1:4181/UAIcheguei/). Use HTTP local ou HTTPS para os módulos e o service worker. A interface não exige compilação.

## Experimentar

1. Busque **tropeiro**, escolha o restaurante ou abra os detalhes de um prato. A busca tolera pequenos erros e permite limpar o histórico. Combine categoria, preço, avaliação, prazo, promoção, disponibilidade, frete e restaurantes favoritos. Os valores das lojas são ilustrativos.
2. Use o coração para guardar pratos e restaurantes. Em **Perfil**, salve um endereço fictício e ajuste o tema. No carrinho, edite quantidades e observações. A simulação usa a maior taxa de entrega das lojas escolhidas. O limite é de 99 unidades por item.
3. Experimente um cupom por vez. **UAI10** dá 10% de desconto no subtotal, **PRIMEIRACOMPRA** desconta até R$ 8 no primeiro pedido e **FRETEGRATIS** elimina o frete quando houver taxa. Também há cupons percentuais criados nos painéis.
4. Revise endereço, observações, método e total. Salve a simulação e acompanhe o pedido em **Meus pedidos**. Avance as etapas ou repita a compra com os preços atuais.
5. Em **Entrar**, escolha Cliente, Proprietário de restaurante, Entregador ou Administrador. Digite um e-mail fictício válido e uma senha descartável com pelo menos oito caracteres. Cadastro verifica 18 anos completos. Recuperação demonstra a redefinição sem enviar e-mail. Esses fluxos não criam credenciais nem restringem o acesso aos painéis.

O restaurante permite alterar metas e disponibilidade, editar produtos e categorias, acompanhar pedidos, criar cupons e exportar relatórios. A administração mostra indicadores, parceiros e controles locais. No painel do entregador é possível pausar, aceitar, retirar e concluir entregas fictícias, ver histórico, ganhos, metas e bônus. Interaja somente com o veículo parado.

## Limites e privacidade

- Perfil, pedidos, endereços, carrinho, buscas, favoritos, preferências e painéis compartilham o armazenamento local da mesma origem. O perfil de acesso fica na sessão da aba. **Sair** encerra esse acesso e conserva os dados locais. Para uma demonstração limpa, use um perfil de navegador separado. Não use dados pessoais reais.
- O catálogo público contém 27 pratos e 13 restaurantes. A edição de preços, nomes e novos itens é um exercício interno do painel. A disponibilidade dos produtos vinculados e os cupons ativos refletem na vitrine ou na compra. Os gráficos combinam exemplos identificados com dados locais quando aplicável. A lista de rotas do entregador é uma simulação independente.
- Sem servidor, não há autorização por usuário, sincronização entre dispositivos, validação comercial de preços, pagamentos, despacho, geolocalização ou rastreamento real. Uma implantação comercial precisa desses serviços e de políticas de privacidade e retenção.
- O manifesto e o service worker permitem instalação em navegadores compatíveis. A navegação prioriza a rede. O cache reserva o cardápio e a base visual, reaproveita recursos públicos visitados e oferece uma página de contingência. Fotos não visitadas podem usar a marca como alternativa. Páginas privadas exigem conexão.

## Manutenção

| Caminho | Responsabilidade |
|---|---|
| `index.html`, `paginas/` | Entrada e 50 páginas internas com URLs relativas |
| `css/style.css` | Tokens, temas, navegação, vitrine e adaptação à tela |
| `css/{conta,compras,paineis}.css` | Estilos por atividade |
| `js/tema.js`, `js/uai-enhancements.js` | Tema antes da pintura, topo, acessibilidade, avisos e favoritos |
| `js/transicao-tema.js`, `js/fornalha.js` | Recorte da interface, chama, onda de luz e partículas |
| `js/catalogo.js`, `js/dados.js`, `js/busca.js`, `js/vitrine.js` | Produtos, lojas, persistência, pesquisa e filtros |
| `js/acesso-local.js`, `js/compras.js`, `js/paineis.js` | Formulários, pedido e painéis |
| `img/`, `vendor/` | Fotos, ícones oficiais, bibliotecas, fonte e licenças |
| `manifest.webmanifest`, `sw.js` | Instalação e versão da base offline |
| `tests/`, `.github/workflows/` | Testes de navegador, matriz visual e integração contínua |
| `AGENTS.md`, `.codex/agents/` | Regras da equipe e perfis de especialistas |

O site usa HTML, CSS, JavaScript em módulos e recursos estáticos versionados. **Fuse.js 7.5.0** faz a pesquisa aproximada, **Lucide 1.89.0** fornece um subconjunto de SVG, **Chart.js 4.6.2** carrega nos painéis e **DM Sans variável 5.3.1 do Fontsource** fornece a tipografia. Rolagem por toque, diálogos, animações, formatação de moeda e datas usam recursos nativos. As versões estão em `package-lock.json`. Após atualizar as dependências locais, rode `npm run vendor` e confira as licenças.

## Testar

```sh
npm ci
npx playwright install --with-deps chromium firefox webkit
npm test
npm run matriz
```

A suíte inicia o servidor quando necessário. A matriz cria seu próprio servidor, verifica todas as páginas sob o subdiretório do repositório em 11 larguras e dois temas e salva em `evidencias-locais/` as capturas de 390 e 1440 px e o arquivo `evidencias.json`. Veja [o relatório e as evidências](docs/RELATORIO.md).

## GitHub Pages

O endereço esperado quando a raiz deste projeto for publicada é [yondaime444ar.github.io/UAIcheguei/](https://yondaime444ar.github.io/UAIcheguei/). O conteúdo exibido depende da revisão publicada. A branch de modernização é `modernizacao-uai-cheguei`. A publicação e a reversão estão descritas no [relatório](docs/RELATORIO.md).

## Integrantes

Yago, Rian, Marcos, Nicolas Germano e Arthur.
