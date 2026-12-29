import { escrever, rotular } from '../nucleo/idioma.js';
import { criar, doSite } from '../nucleo/pagina.js';
import { criarSeletorDeIdioma } from '../funcionalidades/idioma.js';
import { criarBotaoDeTema } from '../funcionalidades/tema.js';
import { iniciarMenuSuspenso } from '../funcionalidades/menu-suspenso.js';

const PAGINAS = [
  { id: 'inicio', nome: 'Início', caminho: './' },
  { id: 'projetos', nome: 'Projetos', caminho: 'projetos/' },
  { id: 'experiencia', nome: 'Experiência', caminho: 'experiencia/' },
  { id: 'sobre', nome: 'Sobre', caminho: 'sobre/' },
  { id: 'contato', nome: 'Contato', caminho: './#contato' },
];

/**
 * <site-cabecalho pagina="projetos">, igual em todas as páginas.
 *
 * É uma etiqueta que acompanha a rolagem, alinhada à coluna do conteúdo. Um
 * marcador desliza até a página atual ou até o link sob o mouse. Quando as
 * abas não cabem, elas vão para um painel que o botão Menu abre.
 * O card da direita tem os ajustes, idioma e tema.
 * O link que vem dentro do elemento no HTML é o que aparece sem JavaScript.
 */
class Cabecalho extends HTMLElement {
  #links = new Map();
  #atual = null;
  #marcador = criar('span', 'cabecalho__marcador');

  connectedCallback() {
    const cabecalho = criar('header', 'cabecalho');
    const medida = criar('div', 'cabecalho__medida');
    const barra = criar('div', 'cabecalho__barra');
    const nav = this.#criarNav();

    const abrir = criar('button', 'cabecalho__botao cabecalho__abrir', 'Menu');
    abrir.type = 'button';
    abrir.setAttribute('aria-controls', nav.id);
    iniciarMenuSuspenso(abrir, nav);

    const ajustes = criar('div', 'cabecalho__ajustes');
    ajustes.append(criarSeletorDeIdioma(), criarBotaoDeTema());

    barra.append(abrir, nav, ajustes);
    medida.append(barra);
    cabecalho.append(medida);
    this.replaceChildren(cabecalho);
    this.marcar(this.getAttribute('pagina'));
  }

  /** Marca o item do menu com este id, ou nenhum. */
  marcar(id) {
    this.#atual = this.#links.get(id) ?? null;
    this.#levarMarcador(this.#atual);
  }

  #criarNav() {
    const nav = criar('nav', 'cabecalho__paginas');
    nav.id = 'paginas';
    rotular(nav, 'Páginas');
    nav.append(this.#marcador, ...PAGINAS.map((pagina) => this.#criarLink(pagina)));

    nav.addEventListener('pointerover', (evento) => {
      const link = evento.target.closest('a');
      if (link && evento.pointerType !== 'touch') this.#levarMarcador(link);
    });
    nav.addEventListener('pointerleave', () => this.#levarMarcador(this.#atual));
    // A letra do site chega depois e muda a largura dos links
    new ResizeObserver(() => this.#levarMarcador(this.#atual)).observe(nav);
    return nav;
  }

  #criarLink({ id, nome, caminho }) {
    const link = criar('a');
    escrever(link, nome);
    link.href = doSite(caminho);
    if (link.href === location.origin + location.pathname) link.setAttribute('aria-current', 'page');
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
