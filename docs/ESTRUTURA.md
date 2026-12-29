# Guia da estrutura

Como o site é dividido e onde mexer.

## Como uma página carrega

1. O HTML da página traz todo o texto, em português.
2. `assets/js/antes-de-pintar.js` aplica o tema e o idioma guardados, antes de a página aparecer.
3. `assets/css/principal.css` traz os estilos comuns, e `assets/css/paginas/<página>.css`, os dela.
4. `assets/js/paginas/<página>.js` liga as funcionalidades que ela usa.

Cada funcionalidade recebe o elemento onde trabalha. Se ele não existe na página, ela não faz nada.

## JavaScript

### `funcionalidades/`

| Arquivo | O que faz |
| --- | --- |
| `nome-em-barras.js` | O nome da abertura, entre código de barras e letra |
| `tema.js` | O botão de tema claro e escuro |
| `idioma.js` | O botão de idioma e a lista que ele abre |
| `menu-suspenso.js` | Abre e fecha o menu do celular e a lista de idiomas |
| `secao-atual.js` | O item do menu que acende conforme a página inicial rola |
| `foto-em-qr.js` | A foto da abertura, que começa como QR Code do site |
| `texto-na-medida.js` | O texto da abertura, que se ajusta para terminar onde o nome termina |
| `esteira-de-caixas.js` | A esteira da abertura, em que o leitor troca o código de cada caixa pelo nome da tecnologia |
| `onda-de-quadradinhos.js` | Os quadradinhos que saem de cada clique na abertura |
| `rastro-termico.js` | As marcas de impressora térmica que aparecem por onde o mouse passa na abertura |
| `olhar-do-gorila.js` | Os olhos do gorila do GES |
| `rolo-de-etiquetas.js` | A impressora de projetos e os códigos de barras |
| `etiqueta-de-contato.js` | O formulário que preenche a etiqueta de envio |
| `mapa-do-galpao.js` | O galpão 3D e a rota de separação |
| `montagem-de-lotes.js` | Os pedidos que viram lotes |
| `corrida.js` | A corrida de kart |
| `fita-do-tempo.js` | A fita com os meses de cada trabalho, na página de experiência |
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
| `frase.js` | Preenche o que está entre chaves e escreve 1º, 1st ou 1.º |
| `mensagem.js` | Contatos e links do WhatsApp e do e-mail |

### `componentes/` e `nucleo/`

`cabecalho.js` e `rodape.js` são elementos próprios (`<site-cabecalho>` e `<site-rodape>`), escritos
uma vez e usados em todas as páginas. `pagina.js` e `canvas.js` são ajudas comuns, e `idioma.js` traduz a página. A animação em
canvas para quando sai da tela.

## Onde mexer

| Quero trocar | Arquivo |
| --- | --- |
| Cores, letras e espaços | `assets/css/base/variaveis.css` |
| Cores do tema escuro | `assets/css/base/temas.css` |
| Traduções | `assets/js/idiomas/en.js` e `es.js` |
| Tecnologias da esteira | A lista `esteira__caixas`, em `index.html`. Nome novo entra também em `IGUAIS`, em `testes/idiomas.test.js` |
| Trabalhos e datas | `experiencia/index.html` |
| Telefone, e-mail e redes | `assets/js/logica/mensagem.js`, mais o e-mail no rodapé de cada HTML |
| Itens do menu | `assets/js/componentes/cabecalho.js` |
| Pedidos dos lotes | `PEDIDOS`, em `assets/js/logica/lotes.js` |
| Endereços da rota | `PEDIDO`, em `assets/js/funcionalidades/mapa-do-galpao.js` |
| Meta da corrida | `META`, em `assets/js/funcionalidades/corrida.js` |
| Foto da página inicial | Em `assets/img/`: `eduardo-retrato-largo.jpg` (1400 pixels) e `eduardo-retrato-largo-grande.jpg` (2134 pixels) para telas largas, e `eduardo-retrato.jpg` (1200 pixels), mais fechada, para o celular |
| Foto da página Sobre | `assets/img/eduardo.jpg`, em 800 por 1000 pixels |

## Adicionar um projeto

1. Ponha o símbolo em `assets/logos/projetos/`, em SVG quadrado.
2. Em `projetos/index.html`, copie um `<article class="etiqueta">` e troque o texto.
3. Em `data-codigo`, escreva o nome curto. O código de barras é gerado sozinho.

## Mudar um texto

A frase em português é a chave da tradução. Quando mudar uma no HTML, mude também à esquerda em
`en.js` e `es.js` e ajuste a tradução à direita. `npm test` mostra as que faltam e as que sobraram.

Texto criado por JavaScript passa por `escrever(elemento, 'Frase')`, de `nucleo/idioma.js`.

## Adicionar um idioma

1. Copie `assets/js/idiomas/en.js` com a sigla nova e traduza o lado direito.
2. Inclua o idioma em `IDIOMAS`, em `assets/js/nucleo/idioma.js`, e a sigla em `antes-de-pintar.js`.
3. Inclua o arquivo em `testes/idiomas.test.js`.

## Publicar

O GitHub Pages publica a branch `main`. O que entra nela vai para o ar em poucos minutos.
