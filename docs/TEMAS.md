# Brasa e aurora

[Ver a gravação da página inicial em 390 × 844 px](capturas/brasa-e-aurora.webp)

O efeito começa no centro do botão de tema. Na ida ao escuro, uma chama abre a primeira área da nova interface. Uma borda incandescente percorre a tela, acompanhada de fumaça e brasas. Na volta ao claro, a luz se espalha em amarelo, laranja e branco. Pequenas lascas perdem o brilho, giram e desaparecem.

| Gesto | Resultado |
|---|---|
| Clique, toque, Enter ou Espaço no botão do cabeçalho | Brasa por 1,64 s ou aurora por 1,54 s |
| Alternar a preferência na conta | O mesmo controle do cabeçalho aplica e salva a escolha |
| Acionar o controle novamente durante a passagem | A escolha em curso é preservada, sem sobrepor efeitos |
| Rolar, girar a tela, sair da página ou interagir com outro controle | A transição se encerra e a interface continua no tema selecionado |
| Reabrir, navegar, voltar pelo histórico ou receber a escolha de outra aba | A paleta e os ícones se atualizam sem reproduzir o efeito |
| Preferir movimento reduzido ou usar cores forçadas | Troca direta |
| Navegador sem suporte ao recorte ou ao Shadow DOM | Troca com uma chama ou luz breve de 540 ms no botão |
| Canvas indisponível | Troca direta |

## Como funciona

1. [tema.js](../js/tema.js) continua aplicando a preferência antes da primeira pintura. [uai-enhancements.js](../js/uai-enhancements.js) conserva o botão, a atualização da marca, os gráficos e a chave `uaicheguei_theme_v1`.
2. [transicao-tema.js](../js/transicao-tema.js) prepara uma cópia visual temporária do tema anterior em um Shadow DOM fechado. Ela é inerte, oculta das tecnologias assistivas e não recebe cliques. Os gráficos e as posições de rolagem são preservados. A cópia mascara os campos de senha. A interface real permanece no lugar, já com a nova paleta.
3. [fornalha.js](../js/fornalha.js) calcula um contorno a partir da distância ao botão e de ondas em diferentes escalas. A mesma curva define o recorte CSS e a posição das partículas. A textura de turbulência se desloca para cima, com variação lateral do calor. O Canvas 2D transparente calcula a iluminação apenas na faixa próxima da borda.
4. A resolução do efeito e a quantidade de partículas dependem da área, da memória e dos processadores informados pelo navegador. Quadros demorados reduzem o limite de partículas. A duração usa tempo decorrido. Ao terminar, o código remove as camadas, ouvintes e temporizadores.

Os primeiros ensaios com View Transitions mostraram diferenças entre os motores no recorte e na exibição do Canvas. A solução usa o mesmo caminho de renderização nos três navegadores e mantém o site estático, sem dependências adicionais. Os módulos entram no cache offline v5. A gravação é exclusiva da documentação e não é baixada pela aplicação.

## Verificação

Em uma cópia local, siga as [instruções de teste](../README.md#testar). Para executar só os cenários desta mudança, use `npm test -- tests/tema.spec.cjs`. A suíte compara os pixels do topo e da barra inferior com a tela rolada. No meio do efeito, o topo já deve ter mudado e a barra inferior deve conservar a aparência anterior. A comparação é feita nos dois sentidos. Também há testes para foco, cliques repetidos, persistência, rotação, interrupções e indisponibilidade de recursos.

### Cadência observada na página inicial

| Motor | Largura | Brasa | Aurora |
|---|---:|---:|---:|
| Chromium 159 | 390 px | 59,4 | 59,4 |
| Firefox 159 | 390 px | 57,6 | 59,0 |
| WebKit 27.2 | 390 px | 59,1 | 56,6 |
| Chromium 159 | 1440 px | 53,4 | 46,6 |
| Firefox 159 | 1440 px | 54,6 | 57,0 |
| WebKit 27.2 | 1440 px | 39,3 | 46,5 |

Cada célula mostra a média de chamadas de `requestAnimationFrame` por segundo em uma passagem com Playwright em Linux, uma janela por vez, em 390 × 844 ou 1440 × 900 px e escala 1. A duração medida entre o acionamento e a remoção das camadas variou de 1,56 a 1,71 s. O maior intervalo entre quadros foi de 162 ms no WebKit em 1440 px. A meta de 60 não foi sustentada em todas as configurações. O Chromium não registrou deslocamento de layout nas quatro amostras. Esses resultados de laboratório não medem a taxa de apresentação de telas físicas.

A gravação usa capturas do Chromium com o relógio do Playwright avançando 40 ms entre quadros. Ela ilustra a sequência visual em 25 quadros por segundo.
