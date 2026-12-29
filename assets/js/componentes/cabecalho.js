import { criar, doSite } from '../nucleo/pagina.js';

const PAGINAS = [
  { id: 'ges', nome: 'GES', caminho: 'ges/' },
  { id: 'projetos', nome: 'Projetos', caminho: 'projetos/' },
  { id: 'sobre', nome: 'Sobre', caminho: 'sobre/' },
  { id: 'contato', nome: 'Contato', caminho: './#contato' },
];

/**
 * <site-cabecalho pagina="ges">, igual em todas as páginas.
 * O link que vem dentro dele no HTML é o que aparece sem JavaScript.
 */
class Cabecalho extends HTMLElement {
  connectedCallback() {
    const barra = criar('header', 'cabecalho');

    const marca = criar('a', 'cabecalho__marca');
    marca.href = doSite('./');
    const logo = criar('img');
    logo.src = doSite('assets/logos/ek.svg');
    logo.alt = 'Eduardo Klitzke, página inicial';
    logo.width = logo.height = 48;
    marca.append(logo);

    const nav = criar('nav', 'cabecalho__paginas');
    nav.setAttribute('aria-label', 'Páginas');
    for (const { id, nome, caminho } of PAGINAS) {
      const link = criar('a', '', nome);
      link.href = doSite(caminho);
      if (id === this.getAttribute('pagina')) link.setAttribute('aria-current', 'page');
      nav.append(link);
    }

    barra.append(marca, nav);
    this.replaceChildren(barra);
  }
}

customElements.define('site-cabecalho', Cabecalho);
