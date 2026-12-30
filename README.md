<p align="center">
  <img src="assets/logos/ek.svg" width="84" alt="Marca EK" />
</p>

<h1 align="center">Portfólio de Eduardo Klitzke</h1>

<p align="center">
  Desenvolvedor Full Stack na GShield. Faço o GES, o sistema que diz ao galpão onde está cada
  produto, o que imprimir e o que falta conferir.
</p>

<p align="center">
  <a href="https://eduardoktzz.github.io/Portfolio/"><strong>Abrir o site</strong></a>
</p>

![Página inicial: à esquerda a foto com a borda ondulada; à direita, no laranja, o nome Eduardo Klitzke, a frase e os botões](docs/imagens/inicio.jpg)

## A ideia

Trabalho com etiquetas, leitores e prateleiras, então o site é feito disso. O nome da abertura é um
código de barras Code 128 de verdade, numa etiqueta, e a foto começa como um QR Code que abre o próprio site. Uma
luz só atravessa a tela e revela os dois. Os projetos saem de uma impressora térmica. O formulário de contato preenche uma etiqueta de envio.

## O que dá para fazer nele

| Onde | O que acontece |
| --- | --- |
| Início | O mouse abre no nome uma janela com o código de barras que está por baixo. |
| Início | De tempos em tempos um pedaço do nome falha e deixa ver o código de barras. |
| Início | A foto aparece por baixo de um QR Code. |
| Início | As tecnologias passam num letreiro. A rolagem da página empurra os nomes, e o mouse em cima para. |
| Início | O mouse esquenta a página, e ela marca como papel de impressora térmica. |
| Início | Cada clique na abertura solta quadradinhos em volta do mouse. |
| Todas | O botão do sol troca entre o tema claro e o escuro. |
| Todas | O botão do globo troca o idioma sem recarregar: português, inglês ou espanhol. |
| Todas | O menu acompanha a rolagem e um marcador desliza até a página ou a parte em que você está. |
| Início | O gorila do GES acompanha o mouse com os olhos. |
| GES | Um galpão 3D compara a ordem do pedido com a rota do sistema: 112 passos contra 56. |
| GES | Doze pedidos viram lotes, e o segundo clique em imprimir não imprime de novo. |
| GES | Uma corrida de kart, em que cada clique é um pedido. |
| Experiência | Uma fita de código de barras mostra os meses de cada trabalho. |
| Projetos | As etiquetas saem da impressora, com códigos que um leitor lê. |
| Contato | O WhatsApp ou o e-mail abre com a mensagem pronta. |

![Demonstração do galpão: seis endereços numerados e a rota entre eles](docs/imagens/galpao.jpg)

Para mandar o site em outro idioma, use [`?idioma=en`](https://eduardoktzz.github.io/Portfolio/?idioma=en) ou
[`?idioma=es`](https://eduardoktzz.github.io/Portfolio/?idioma=es) no fim do endereço.

O GES é um sistema interno. As telas reais não aparecem, e os dados das demonstrações são inventados.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo. Não há nada para instalar depois disso.

```bash
npm run dev
```

O site abre em <http://localhost:4173>. Abrir o `index.html` direto do disco não funciona, porque o
navegador bloqueia módulos JavaScript fora de um servidor.

```bash
npm test
```

Os testes cobrem o código de barras, a rota do galpão, os lotes, a corrida e os links de contato.
Também avisam quando uma frase do site fica sem tradução.

## Estrutura

```
index.html            Página inicial
ges/                  Página do GES
projetos/             Página de projetos
experiencia/          Página de experiência
sobre/                Página sobre mim
404.html              Endereço não encontrado

assets/
  css/
    principal.css     Junta os estilos comuns
    base/             Cores, temas, letras, medidas e movimento
    componentes/      Cabeçalho, rodapé, botão, etiqueta e outras partes repetidas
    paginas/          O que é só de uma página
  js/
    paginas/          Ponto de partida de cada página: só liga as funcionalidades
    funcionalidades/  Uma funcionalidade por arquivo
    componentes/      Cabeçalho e rodapé
    logica/           Regras e contas, sem tocar na página
    idiomas/          As traduções, um arquivo por idioma
    nucleo/           Ajudas usadas por todos
  logos/              Marca EK, GES e o símbolo de cada projeto
  img/                Foto e desenhos

testes/               Testes da pasta logica/ e das traduções
ferramentas/          Servidor local
docs/                 Guia da estrutura e imagens do README
```

O [guia da estrutura](docs/ESTRUTURA.md) explica cada arquivo e mostra onde mexer para trocar um
texto, uma cor ou adicionar um projeto.

## Feito com

HTML, CSS e JavaScript, sem framework, sem biblioteca e sem etapa de build. O mapa 3D e a abertura
são desenhados em canvas. Não há backend: o site só mostra conteúdo, e o contato abre no aplicativo
de quem visita.

Quem pede menos movimento no sistema recebe o site sem animação. Os textos estão no HTML e aparecem
mesmo sem JavaScript.

## Contato

[WhatsApp](https://wa.me/5527988784048), [e-mail](mailto:eduardoklitzkee@gmail.com),
[LinkedIn](https://www.linkedin.com/in/eduardoklitzkee/) ou [GitHub](https://github.com/EduardoKtzz).
