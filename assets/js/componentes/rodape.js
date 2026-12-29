import { escrever } from '../nucleo/idioma.js';
import { criar } from '../nucleo/pagina.js';
import { CONTATO } from '../logica/mensagem.js';

const LINKS = [
  { nome: 'WhatsApp', href: `https://wa.me/${CONTATO.whatsapp}` },
  { nome: 'E-mail', href: `mailto:${CONTATO.email}` },
  { nome: 'LinkedIn', href: CONTATO.linkedin },
  { nome: 'GitHub', href: CONTATO.github },
];

/** <site-rodape>, igual em todas as páginas. */
class Rodape extends HTMLElement {
  connectedCallback() {
    const rodape = criar('footer', 'rodape');
    const nome = criar('p');
    escrever(nome, 'Eduardo Klitzke, desenvolvedor full stack em Serra, Espírito Santo.');
    const links = criar('div', 'rodape__links');
    for (const { nome: texto, href } of LINKS) {
      const link = criar('a');
      escrever(link, texto);
      link.href = href;
      links.append(link);
    }
    rodape.append(nome, links);
    this.replaceChildren(rodape);
  }
}

customElements.define('site-rodape', Rodape);
