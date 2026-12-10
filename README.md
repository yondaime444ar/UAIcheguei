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
| Lucide | 1.89.0 | Ícones SVG na navegação e nos controles. |
| Motion | 15.0.2 | Animações de entrada com respeito a movimento reduzido. |
| Embla Carousel | 8.6.0 | Carrossel responsivo de ofertas. |
| Chart.js | 4.6.2 | Gráficos de demonstração nos painéis de administração, restaurante e entregador. |

As versões são fixadas nos endereços CDN e cada biblioteca é carregada apenas nas páginas que a utilizam.

## Recursos adicionados
- Página inicial refeita e responsiva.
- Busca inteligente de comidas e categorias.
- Adição rápida ao carrinho diretamente das vitrines e páginas de detalhes.
- Favoritos salvos localmente.
- Filtros por categoria e ordenação por preço ou nome.
- Quantidade, remoção, subtotal e taxa ilustrativa no carrinho.
- Checkout e confirmação de demonstração, com pedidos guardados localmente.
- Histórico local de pedidos.
- Alternância de tema claro/escuro persistente.
- Gráficos ilustrativos nos três painéis.
- Carrosséis de produtos e restaurantes com toque e arraste no celular.
- Ícones Lucide e animações Motion distribuídos pelas páginas internas.

## Como testar
Use um servidor local (por exemplo, Live Server) ou um host estático HTTP/HTTPS. Os módulos JavaScript e recursos CDN devem ser testados por HTTP, não abrindo os arquivos com `file://`.

## Limites da demonstração
O login continua sendo um exemplo com credenciais fixas visíveis no JavaScript. Não use senhas pessoais. Para produção, será necessário backend, banco de dados, autenticação segura, controle de permissões no servidor e integração real de pagamentos e pedidos.
