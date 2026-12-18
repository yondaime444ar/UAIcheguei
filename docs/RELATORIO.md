# UAI CHEGUEI · Relatório de modernização

**Repositório** [yondaime444ar/UAIcheguei](https://github.com/yondaime444ar/UAIcheguei) · **Branch** `modernizacao-uai-cheguei` · **Base** `9206413` · **Código da aplicação auditado** `b2dde74`

**APROVADO COM RESSALVAS** pelo auditor independente. A nota qualitativa foi de **92,65/100**. Não há problema crítico ou alto conhecido nas verificações realizadas. A avaliação abrange a demonstração estática do projeto integrador do 1º DSB. A publicação no Pages e a integração à `main` ficam separadas desta entrega.

[Antes e depois](#antes-e-depois) · [Testes](#testes-e-evidências) · [Parecer e notas](PARECER.md) · [Inventário dos arquivos](ARQUIVOS.md) · [Guia de uso](../README.md)

## Antes e depois

| Aspecto | Base em `9206413` | Revisão entregue |
|---|---|---|
| Navegação | 49 documentos, área de doces vazia e ofertas sem título principal | 49 URLs preservadas, mais favoritos e contingência offline. 51 páginas com tema e título |
| Uso no celular | Busca comprimida, excesso horizontal em pagamento e confirmação em 8 das 196 combinações originais | Busca em linha própria, filtros adaptados, navegação por toque e sem excesso horizontal detectado na matriz |
| Aparência | 35 folhas de estilo, 768 usos de `!important`, botão de tema tardio e ícone invertido | Quatro folhas, tema aplicado antes da pintura, sol no claro e lua no escuro, preferência do sistema e persistência |
| Catálogo | Informações repetidas, preços divergentes e dependências de rede | Fonte comum para 27 pratos e 13 restaurantes, categorias, busca aproximada, promoções, filtros e favoritos |
| Compras | A falha de armazenamento podia apagar a cesta e exibir um pedido fictício como confirmado | Cálculo em centavos, validação de estoque, cupons e endereço, histórico gravado antes de esvaziar a cesta, recibo por pedido |
| Conta | Credenciais fixas, cadastro sem verificação de idade e recuperação incompleta | Entradas validadas, 18 anos completos, acesso por perfil demonstrativo, endereços e preferências, senhas descartadas |
| Operação | Painéis com controles parciais | Restaurante, administração e entregador com ações locais, relatórios ou histórico conforme o perfil, gráficos, metas, ganhos e bônus |
| Acessibilidade | Na amostra de nove páginas escuras a 390 px, o axe apontou 124 ocorrências de contraste e seis regiões sem acesso por teclado | Nenhuma violação automática nos 204 cenários examinados. Contraste com revisão complementar por amostragem |

### Página inicial anterior

![Início anterior no desktop](capturas/antes.jpg)

### Página inicial atual

![Início atual com a identidade mineira, a busca e o cardápio](capturas/inicio.jpg)

| Início escuro | Acesso claro | Cesta | Entregador |
|---|---|---|---|
| ![Página inicial em celular](capturas/inicio-celular.jpg) | ![Formulário de entrada](capturas/login-light-390.jpg) | ![Carrinho de compras](capturas/carrinho.jpg) | ![Painel de entregas](capturas/entregador-dark-390.jpg) |

[Cardápio no desktop](capturas/cardapio.jpg) · [Painel do restaurante no escuro](capturas/restaurante-dark-1440.jpg) · [Origem e tratamento das fotos](IMAGENS.md)

## Execução e revisão

A coordenação cuidou do diagnóstico, contratos de dados, navegação, tema, vitrine, integração e correções. As frentes de escrita usaram worktrees separadas. A integração ocorreu por commits na branch de modernização. Revisores e auditor trabalharam sem editar a aplicação avaliada.

| Subagentes nativos | Trabalho executado |
|---|---|
| `qualidade` | Inventário inicial, verificação de páginas e evidências para comparação |
| `compras` | Carrinho, cupons, entrega, confirmação, histórico e testes |
| `conta` | Acesso, cadastro, perfil, endereços, recuperação e testes |
| `paineis` | Administração, restaurante, entregador e testes |
| `revisao_tecnica` | Revisão independente do código, persistência, cache, segurança e regressões |
| `qa_funcional` | Ensaios adicionais com os 27 itens, as lojas, os filtros, as abas, atalhos e fluxos de compra |
| `qa_visual` e `conferencia_visual` | Verificação dos dois temas, teclado e capturas. Segunda leitura de 204 telas e comparação de 12 páginas com 48 capturas anteriores |
| `auditor_final` | Revisão de evidências, reprodução de compra em seis configurações, medição de estabilidade e contraste, notas e poder de veto |

A ferramenta nativa recebeu instruções por tarefa, sem seletor de perfis `default`, `worker` ou `explorer`. [AGENTS.md](../AGENTS.md) registra as regras e [.codex/agents](../.codex/agents) guarda quatro perfis TOML validados sintaticamente. Não foi verificado o carregamento automático desses arquivos em outra instalação do Codex.

Foram usadas as orientações de `frontend-design` e `web-design-guidelines` do projeto. Os comandos `find-skills`, `ui-ux-pro-max`, `anti-ui-slop` e `grill-me` não estavam disponíveis. A equipe avaliou diretamente hierarquia, densidade, legibilidade, identidade, utilidade de cada controle e consistência das interações.

## Rejeições e correções

| Gravidade e reprodução | Motivo da rejeição | Correção e nova verificação |
|---|---|---|
| P0 · finalizar sem espaço para gravar o histórico | A cesta sumia e aparecia uma confirmação incorreta | Compra interrompida com aviso e cesta preservada. Regressão automatizada nos três motores |
| P1 · criar conta e usar os acessos antigos | Faltavam idade mínima e proteção contra credenciais fixas | Remoção dos segredos de demonstração, validação do aniversário e testes de descarte de senhas |
| P1 · filtrar até R$ 15 e limpar | A listagem podia continuar reduzida | Limpeza restaura os 27 itens após o filtro de sete resultados. Repetido nos três motores |
| P2 · pausar um produto em outra aba ou sair pelo celular | Estoque antigo na vitrine e saída difícil nos painéis | Atualização na vitrine, busca e detalhe, ação de saída nas três áreas. Conferência em Chromium, Firefox e WebKit |
| P2 · adicionar novamente o mesmo prato com observação diferente ou abrir dois recibos | Risco de sobrescrever comentários ou trocar o pedido exibido | Detecção de conflito entre observações, referência por identificador e teste dos recibos em duas abas |
| P2 · pesquisar no Firefox, navegar pelo teclado e usar filtros no desktop | Limpar a busca dependia do navegador, foco podia sair da tela e filtros ficavam cortados | Ação explícita, foco visível e quebra de linha. Nova passagem de teclado em cinco rotas, sem foco perdido detectado |
| P2 · perder a rede e voltar ao catálogo | Risco de URL de busca reaparecer pelo cache. A primeira execução integrada teve 113 de 114 testes aprovados porque o Firefox ainda alcançava o servidor pelo service worker | Cache sem consulta pessoal, versão invalidada e teste com servidor dedicado realmente interrompido. Nova aprovação nos três motores |
| P2 · carregar a página em rede lenta | Imagens e conteúdo inserido deslocavam os controles | Espaço reservado e miniaturas WebP. Lighthouse e 20 verificações com atraso adicional de 200 ms em dez páginas |
| P2 · ler a dica de observações e o título sobre a fotografia | Contraste insuficiente em alguns fundos | Dica com contraste medido de 6,37 no claro e 9,05 no escuro. Nova máscara na foto. O mínimo estimado do destaque grande subiu de 1,79 para 3,68 em 22 combinações |

## Testes e evidências

| Verificação | Resultado observado |
|---|---|
| [Playwright](evidencias/playwright.txt) | 114 aprovações em execução local. 38 casos por motor em Chromium, Firefox e WebKit. Inclui cadastro, acesso, preferências, catálogo, compras, painéis, falha de armazenamento e acesso offline |
| [Matriz responsiva](evidencias/matriz.csv) | 51 páginas × 11 larguras × 2 temas em Chromium sob `/UAIcheguei/`. 1.122 combinações distintas. Nenhuma ocorrência registrada de erro de página, console, HTTP, estouro horizontal, recurso ausente ou tema errado |
| [Caminhos locais](evidencias/caminhos.txt) | 133 referências distintas em elementos das páginas. Nenhuma requisição de rede externa observada na matriz |
| [Acessibilidade](evidencias/acessibilidade.csv) | 51 páginas em 390 e 1440 px, claro e escuro, com axe 4.11.1. Em 90 das 204 execuções houve resultado inconclusivo de contraste. O auditor mediu amostras sobre fundos reais |
| Catálogo completo | Visita aos 27 detalhes de produto e 13 de restaurante. Uma unidade de cada item gerou o total esperado de R$ 661,20 |
| Compra independente | X-Bacon e tropeiro por R$ 58,80, desconto UAI10 e R$ 4,10 de entrega. Recibo de R$ 57,02 e um registro no histórico em seis testes, com toque e mouse em cada motor |
| Manutenção | Recursos locais regenerados e conferidos. `npm audit` sem vulnerabilidade conhecida na execução. Regras de contribuição e perfis TOML verificados |

A matriz cobre 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 e 1920 px. Ela verifica os documentos carregados e os controles visíveis. Os testes funcionais complementam essa inspeção com mudanças de estado. O teste offline usa seu próprio servidor. A execução local do WebKit usou as bibliotecas do MiniBrowser em diretório temporário. Consulte [como reproduzir](../README.md#testar).

## Desempenho

Duas medições de laboratório na **página inicial durante a modernização**, em modo móvel do Lighthouse 13.9.0 no Chromium 159 local. A primeira ocorreu antes da otimização de fotos e reserva de espaço. A segunda já inclui esses ajustes. Não foi estabelecida uma pontuação Lighthouse da versão original da `main`.

| Métrica | Primeira medição | Após o ajuste |
|---|---:|---:|
| Desempenho | 73 | 97 |
| Acessibilidade | 100 | 100 |
| Boas práticas | 100 | 100 |
| SEO | 100 | 100 |
| Deslocamento cumulativo de layout (CLS) | 0,999 | 0 |
| Maior conteúdo visível (LCP) | 2,56 s | 1,52 s |
| Dados transferidos | 1.089.606 bytes | 565.485 bytes |

[Resultados extraídos do Lighthouse](evidencias/lighthouse.json). O teste independente com carregamento atrasado encontrou soma máxima de deslocamentos de 0,064 nas 20 amostras finais. As medições de laboratório variam conforme dispositivo e conexão.

## Estrutura e bibliotecas

O site mantém HTML, CSS e JavaScript estáticos. A [estrutura final](../README.md#manutenção) separa catálogo, persistência, tema e navegação dos módulos de cada atividade. O [inventário](ARQUIVOS.md) identifica cada arquivo criado, alterado e removido. As folhas redundantes foram consolidadas. A rolagem com encaixe e o movimento reduzido usam CSS e APIs do navegador, dispensando o carregamento de Embla e do script antigo de animação.

- **DM Sans variável** via Fontsource 5.3.1 uniformiza a leitura. **Lucide 1.89.0** fornece os ícones usados.
- **Fuse.js 7.5.0** implementa a busca por aproximação. **Chart.js 4.6.2** apresenta os indicadores dos painéis, com alternativa textual.
- Fonte, ícones, bibliotecas e licenças ficam em `vendor/`. O carrinho usa centavos inteiros e `Intl` para moeda. Os diálogos, formulários e a persistência usam APIs nativas.

## Ressalvas e próximos cuidados

A demonstração usa dados locais compartilhados na mesma origem. **Use apenas dados fictícios.** Não há controle de acesso confiável, sincronização entre dispositivos ou isolamento de clientes. Autenticação, recuperação por e-mail, estoque comercial, preços, pagamentos, despacho, localização, rastreamento e autorização de cada perfil exigem backend. Alterar preço, nome ou cadastrar novo item no painel é um exercício interno. Cupons ativos e disponibilidade dos itens vinculados afetam a simulação. Rotas e ganhos do entregador são exemplos.

A revisão foi feita em navegadores, com telas e toque emulados. Não houve teste em aparelhos físicos, leitor de tela real ou certificação WCAG. Algumas variações de açaí, massas e batatas compartilham fotos. Entre os refinamentos possíveis estão diversificar esses registros e reduzir o tamanho dos modelos HTML mais longos. O README preserva os nomes fornecidos para a turma sem atribuir sobrenomes ou funções não confirmados.

## Publicação e reversão

1. Revise a [comparação com a branch principal](https://github.com/yondaime444ar/UAIcheguei/compare/main...modernizacao-uai-cheguei), o [parecer independente](PARECER.md) e os resultados de teste. A demonstração funciona em HTTP local com `node tests/server.cjs` e em `/UAIcheguei/`.
2. Após a aprovação humana para publicação, integre a revisão pelo fluxo normal do repositório. No GitHub Pages, mantenha a raiz da branch autorizada como origem para servir `index.html`.
3. Verifique [o endereço publicado](https://yondaime444ar.github.io/UAIcheguei/), um detalhe aberto pelo endereço direto, a alternância de tema, o carrinho e a atualização do service worker. Esta entrega verificou o subdiretório em servidor local.
4. Para reverter uma publicação, restaure a origem anterior do Pages ou use um commit de reversão do merge pelo fluxo de revisão. Confira o cache em uma nova sessão e preserve os dados locais. Não reescreva o histórico.
