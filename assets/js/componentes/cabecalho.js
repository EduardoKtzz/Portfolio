import { criar, doSite } from '../nucleo/pagina.js';

const PAGINAS = [
  { id: 'ges', nome: 'GES', caminho: 'ges/' },
  { id: 'projetos', nome: 'Projetos', caminho: 'projetos/' },
  { id: 'sobre', nome: 'Sobre', caminho: 'sobre/' },
];
const CONTATO = { id: 'contato', nome: 'Contato', caminho: './#contato' };

/**
 * <site-cabecalho pagina="ges">, igual em todas as páginas.
 *
 * São etiquetas soltas que acompanham a rolagem: a marca, as páginas e o
 * contato. Um marcador desliza até a página atual ou até o link sob o mouse.
 * O link que vem dentro do elemento no HTML é o que aparece sem JavaScript.
 */
class Cabecalho extends HTMLElement {
  #links = new Map();
  #atual = null;
  #marcador = criar('span', 'cabecalho__marcador');

  connectedCallback() {
    const barra = criar('header', 'cabecalho');

    const marca = criar('a', 'cabecalho__marca');
    marca.href = doSite('./');
    const logo = criar('img');
    logo.src = doSite('assets/logos/ek.svg');
    logo.alt = 'Eduardo Klitzke, página inicial';
    logo.width = logo.height = 44;
    marca.append(logo);

    const nav = criar('nav', 'cabecalho__menu');
    nav.setAttribute('aria-label', 'Páginas');
    const paginas = criar('div', 'cabecalho__etiqueta cabecalho__paginas');
    paginas.append(this.#marcador, ...PAGINAS.map((pagina) => this.#criarLink(pagina)));
    const contato = criar('div', 'cabecalho__etiqueta cabecalho__contato');
    contato.append(this.#criarLink(CONTATO));
    nav.append(paginas, contato);

    paginas.addEventListener('pointerover', (evento) => {
      const link = evento.target.closest('a');
      if (link && evento.pointerType !== 'touch') this.#levarMarcador(link);
    });
    paginas.addEventListener('pointerleave', () => this.#levarMarcador(this.#atual));
    // A letra do site chega depois e muda a largura dos links
    new ResizeObserver(() => this.#levarMarcador(this.#atual)).observe(paginas);

    barra.append(marca, nav);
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
    const dentro = destino?.parentElement === this.#marcador.parentElement;
    this.#marcador.classList.toggle('visivel', dentro);
    if (!dentro) return;
    this.#marcador.style.setProperty('--x', `${destino.offsetLeft}px`);
    this.#marcador.style.setProperty('--w', `${destino.offsetWidth}px`);
  }
}

customElements.define('site-cabecalho', Cabecalho);
