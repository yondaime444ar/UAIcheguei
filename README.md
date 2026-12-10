# UAIcheguei

Projeto acadêmico de uma plataforma de delivery com identidade visual inspirada em Minas Gerais.

## Tecnologias
- HTML5, CSS3 e JavaScript puro.
- Páginas estáticas; sem API, backend ou banco de dados conectado.
- Carrinho, tema e histórico de pedidos de demonstração são salvos no armazenamento local do navegador.
- Não há gateway de pagamento, cobrança, envio de pedidos ou autenticação segura.

## Bibliotecas
| Biblioteca | Versão | Utilização |
|---|---:|---|
| Fuse.js | 7.5.0 | Busca aproximada no catálogo, tolerante a pequenos erros de digitação. |
| Lucide | 1.89.0 | Ícones SVG na página inicial. |
| Motion | 15.0.2 | Animações de entrada com respeito a movimento reduzido. |
| Embla Carousel | 8.6.0 | Carrossel responsivo de ofertas. |
| Chart.js | 4.6.3 | Gráfico de demonstração no painel administrativo. |

As versões são fixadas nos endereços CDN e cada biblioteca é carregada apenas nas páginas que a utilizam.

## Recursos adicionados
- Página inicial refeita e responsiva.
- Busca inteligente de comidas e categorias.
- Botão de adicionar ao carrinho nas páginas de detalhes atualizadas.
- Quantidade, remoção, subtotal e taxa ilustrativa no carrinho.
- Checkout e confirmação de demonstração, com pedidos guardados localmente.
- Histórico local de pedidos.
- Alternância de tema claro/escuro persistente.
- Gráfico ilustrativo para o painel administrativo.
- Carrossel com toque e arraste no celular.

## Como testar
Use um servidor local (por exemplo, Live Server) ou um host estático HTTP/HTTPS. Os módulos JavaScript e recursos CDN devem ser testados por HTTP, não abrindo os arquivos com `file://`.

## Limites da demonstração
O login continua sendo um exemplo com credenciais fixas visíveis no JavaScript. Não use senhas pessoais. Para produção, será necessário backend, banco de dados, autenticação segura, controle de permissões no servidor e integração real de pagamentos e pedidos.
