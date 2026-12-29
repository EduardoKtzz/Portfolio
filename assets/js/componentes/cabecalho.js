import { criar, doSite } from '../nucleo/pagina.js';

const PAGINAS = [
  { id: 'inicio', nome: 'Início', caminho: './' },
  { id: 'ges', nome: 'GES', caminho: 'ges/' },
  { id: 'projetos', nome: 'Projetos', caminho: 'projetos/' },
  { id: 'sobre', nome: 'Sobre', caminho: 'sobre/' },
  { id: 'contato', nome: 'Contato', caminho: './#contato' },
];

/**
 * <site-cabecalho pagina="ges">, igual em todas as páginas.
 *
 * É uma etiqueta que acompanha a rolagem, à direita, para nunca ficar em cima
 * da foto da página inicial. Um marcador desliza até a página atual ou até o link sob o mouse.
 * O link que vem dentro do elemento no HTML é o que aparece sem JavaScript.
 */
class Cabecalho extends HTMLElement {
  #links = new Map();
  #atual = null;
  #marcador = criar('span', 'cabecalho__marcador');

  connectedCallback() {
    const barra = criar('header', 'cabecalho');

    const nav = criar('nav', 'cabecalho__paginas');
    nav.setAttribute('aria-label', 'Páginas');
    nav.append(this.#marcador, ...PAGINAS.map((pagina) => this.#criarLink(pagina)));

    nav.addEventListener('pointerover', (evento) => {
      const link = evento.target.closest('a');
      if (link && evento.pointerType !== 'touch') this.#levarMarcador(link);
    });
    nav.addEventListener('pointerleave', () => this.#levarMarcador(this.#atual));
    // A letra do site chega depois e muda a largura dos links
    new ResizeObserver(() => this.#levarMarcador(this.#atual)).observe(nav);

    barra.append(nav);
    this.replaceChildren(barra);
    this.marcar(this.getAttribute('pagina'));
    this.#links.get(this.getAttribute('pagina'))?.setAttribute('aria-current', 'page');
  }

  /** Marca o item do menu com este id, ou nenhum. */
  marcar(id) {
    this.#atual = this.#links.get(id) ?? null;
    this.#levarMarcador(this.#atual);
  }

  #criarLink({ id, nome, caminho }) {
    const link = criar('a', '', nome);
    link.href = doSite(caminho);
    this.#links.set(id, link);
    return link;
  }

  #levarMarcador(destino) {
    this.#links.forEach((link) => link.classList.toggle('marcado', link === destino));
    this.#marcador.classList.toggle('visivel', Boolean(destino));
    if (!destino) return;
    this.#marcador.style.setProperty('--x', `${destino.offsetLeft}px`);
    this.#marcador.style.setProperty('--w', `${destino.offsetWidth}px`);
  }
}

customElements.define('site-cabecalho', Cabecalho);
