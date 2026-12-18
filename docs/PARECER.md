# Revisão independente do UAI CHEGUEI

Comparei a branch `modernizacao-uai-cheguei` com a base `9206413`. A revisão do código de interface vai até `b2dde74`. O escopo é a demonstração estática executada sob `/UAIcheguei/`. Não alterei os arquivos do repositório.

## Evidências verificadas

- **Regressão**. Conferi a execução de 114 testes aprovados, 38 casos em Chromium, Firefox e WebKit. A regressão anterior do teste offline em Firefox foi corrigida. A queda de rede passou a ser emulada interrompendo um servidor dedicado. O cenário de invalidação do cache passou nos três navegadores.
- **Matriz**. Contei 1.122 combinações distintas de 51 rotas, dois temas e 11 larguras de 320 a 1920 px. A matriz não indicou falhas. Verifiquei 133 referências locais únicas, capturas em 390 e 1440 px e a comparação visual com as telas originais. A busca ficou legível e a imagem do prato deixou espaço para acessar as categorias no primeiro quadro móvel.
- **Fluxo adicional**. Executei o caminho de busca, limpeza do histórico, filtros, favorito, cesta, cupom e confirmação em seis combinações de motor e tela, com toque em 320 × 580 e mouse em 1280 × 860. Em todas, X-Bacon mais tropeiro somaram R$ 58,80. Com UAI10 e R$ 4,10 de entrega, o total foi R$ 57,02 e o histórico recebeu um único pedido. Não houve exceção de página nessas execuções.
- **Código e segurança**. Examinei a centralização dos preços, os limites de quantidade, o tratamento de pedidos ilegíveis e o retorno após falha de gravação. Conferi o uso de conteúdo escapado, credenciais descartadas e restrições de cache. Perfil e histórico compartilham a origem do navegador. Apenas dados fictícios devem ser usados.
- **Acessibilidade**. Conferi 204 casos do axe, sem violações automáticas. Em 90 casos o contraste de elementos pediu verificação humana. Analisei amostras dos elementos compartilhados e da página inicial. Resultado automatizado e amostra de contraste não equivalem a certificação WCAG.

## Problemas devolvidos para correção e revalidados

1. **P2 de estabilidade**. O Lighthouse inicial indicava CLS 0,999. Após reservar espaço para o topo, as vitrines e os painéis, a segunda medição da entrada indicou CLS 0 e desempenho 97. Testei ainda dez rotas em 390 e 1440 px, atrasando o módulo comum em 200 ms e somando os deslocamentos sem interação. O painel do entregador em 390 px passou de 0,370 para 0,003 e o pior valor das vinte combinações após correção foi 0,064. É uma simulação de laboratório.
2. **P2 de contraste**. Comparei capturas de tela com e sem a tinta dos caracteres, usando as cores computadas e a luminância do fundo atrás de cada texto. O trecho laranja do título da página inicial sobre a foto apresentou contraste mínimo estimado de 1,79 para 1. Após o ajuste da máscara da imagem, medi novamente as 11 larguras nos dois temas em Chromium. O mínimo amostrado passou para 3,68 para 1, acima do alvo de 3 para 1 para o título grande. Nos outros textos e controles amostrados, incluindo busca e legenda, o mínimo foi 5,63 para 1.

## Avaliação qualitativa do auditor

| Categoria | Peso | Nota | Justificativa |
|---|---|---|---|
| Visual | 20% | 92 | Fotos adequadas ao cardápio e hierarquia nos dois temas. As fichas de pratos ainda se parecem muito entre si. |
| Experiência de uso | 15% | 91 | Busca, desfazer e foco ajudam as tarefas. Descobrir itens fora da tela ainda exige deslizar algumas listas. |
| Funcionalidades | 20% | 94 | Fluxos principais e tratamento de falhas exercitados. Rotas de entrega e preços do painel são simulações locais separadas. |
| Responsividade | 15% | 96 | Matriz sem ocorrências e teste de toque em 320 px. A cobertura é de navegadores emulados. |
| Código | 10% | 89 | Módulos, dados e testes organizados. Ainda há modelos HTML longos e leituras repetidas do armazenamento. |
| Desempenho | 5% | 93 | Lighthouse da entrada e medições de estabilidade favoráveis. Ainda há margem para reduzir o peso das imagens. |
| Acessibilidade | 5% | 91 | Teclado, axe e contraste testados. Não houve validação assistida por leitor de tela real. |
| Segurança | 5% | 90 | Entradas tratadas, cache restrito e senhas descartadas. Dados locais são compartilhados e não há autorização de produção. |
| Identidade | 5% | 96 | Marca oficial, referências mineiras, tipografia e linguagem preservam o reconhecimento da plataforma. |

**Média ponderada de 92,65 em 100**. As notas são juízo profissional desta revisão, independentes das medições automáticas.
