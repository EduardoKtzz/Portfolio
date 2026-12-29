# Guia da estrutura

Como o site é dividido e onde mexer.

## Como uma página carrega

1. O HTML da página traz todo o texto.
2. `assets/css/principal.css` traz os estilos comuns, e `assets/css/paginas/<página>.css`, os dela.
3. `assets/js/paginas/<página>.js` liga as funcionalidades que ela usa.

Cada funcionalidade recebe o elemento onde trabalha. Se ele não existe na página, ela não faz nada.

## JavaScript

### `funcionalidades/`

| Arquivo | O que faz |
| --- | --- |
| `nome-em-barras.js` | O nome da abertura, entre código de barras e letra |
| `secao-atual.js` | O item do menu que acende conforme a página inicial rola |
| `foto-em-qr.js` | A foto da abertura, que começa como QR Code do site |
| `onda-de-quadradinhos.js` | Os quadradinhos que saem de cada clique na abertura |
| `olhar-do-gorila.js` | Os olhos do gorila do GES |
| `rolo-de-etiquetas.js` | A impressora de projetos e os códigos de barras |
| `etiqueta-de-contato.js` | O formulário que preenche a etiqueta de envio |
| `mapa-do-galpao.js` | O galpão 3D e a rota de separação |
| `montagem-de-lotes.js` | Os pedidos que viram lotes |
| `corrida.js` | A corrida de kart |
| `leitura.js` | O título que aparece como se fosse lido |

### `logica/`

Regras sem nada de tela, por isso rodam nos testes.

| Arquivo | O que faz |
| --- | --- |
| `codigo-de-barras.js` | Escreve Code 128 |
| `qr-code.js` | Escreve QR Code |
| `endereco.js` | Lê endereços, ordena a rota e conta os passos |
| `lotes.js` | Agrupa pedidos e lembra o que já foi impresso |
| `corrida.js` | Classificação e ultrapassagem |
| `mensagem.js` | Contatos e links do WhatsApp e do e-mail |

### `componentes/` e `nucleo/`

`cabecalho.js` e `rodape.js` são elementos próprios (`<site-cabecalho>` e `<site-rodape>`), escritos
uma vez e usados em todas as páginas. `pagina.js` e `canvas.js` são ajudas comuns. A animação em
canvas para quando sai da tela.

## Onde mexer

| Quero trocar | Arquivo |
| --- | --- |
| Cores, letras e espaços | `assets/css/base/variaveis.css` |
| Telefone, e-mail e redes | `assets/js/logica/mensagem.js`, mais o e-mail no rodapé de cada HTML |
| Itens do menu | `assets/js/componentes/cabecalho.js` |
| Pedidos dos lotes | `PEDIDOS`, em `assets/js/logica/lotes.js` |
| Endereços da rota | `PEDIDO`, em `assets/js/funcionalidades/mapa-do-galpao.js` |
| Meta da corrida | `META`, em `assets/js/funcionalidades/corrida.js` |
| Foto da página inicial | `assets/img/eduardo-retrato.jpg` (1200 pixels de largura) e `eduardo-retrato-grande.jpg` (1614 pixels), a mesma foto em pé |
| Foto da página Sobre | `assets/img/eduardo.jpg`, em 800 por 1000 pixels |

## Adicionar um projeto

1. Ponha o símbolo em `assets/logos/projetos/`, em SVG quadrado.
2. Em `projetos/index.html`, copie um `<article class="etiqueta">` e troque o texto.
3. Em `data-codigo`, escreva o nome curto. O código de barras é gerado sozinho.

## Publicar

O GitHub Pages publica a branch `main`. O que entra nela vai para o ar em poucos minutos.
