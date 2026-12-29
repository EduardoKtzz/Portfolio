import { preencher } from '../logica/frase.js';

/**
 * Tradução do site.
 *
 * O português é o texto que está no HTML e no código. Os outros idiomas são
 * dicionários em js/idiomas/, da frase em português para a traduzida. Só o
 * idioma escolhido é baixado.
 *
 * Cada pedaço de texto guarda a frase original, então dá para ir e voltar
 * entre os idiomas sem recarregar a página.
 */
export const IDIOMAS = [
  { id: 'pt', nome: 'Português', html: 'pt-BR' },
  { id: 'en', nome: 'English', html: 'en' },
  { id: 'es', nome: 'Español', html: 'es' },
];

const ATRIBUTOS = ['alt', 'aria-label', 'placeholder'];
const originais = new WeakMap(); // nó de texto ou atributo → { frase, valores }
let atual = 'pt';
let textos = {};

export const idiomaAtual = () => atual;

/** A frase no idioma atual. `valores` preenche o que está entre chaves. */
export const t = (frase, valores) => preencher(textos[frase] ?? frase, valores);

/**
 * Escreve uma frase num elemento e lembra dela, para traduzir de novo depois.
 * Se os valores também mudam com o idioma, passe uma função que os devolve.
 */
export function escrever(elemento, frase, valores) {
  const no = document.createTextNode('');
  originais.set(no, { frase, valores });
  traduzirNo(no);
  elemento.replaceChildren(no);
}

/** O mesmo que escrever(), para o nome lido pelo leitor de tela. */
export function rotular(elemento, frase, valores) {
  elemento.setAttribute('aria-label', frase);
  const atributo = elemento.getAttributeNode('aria-label');
  originais.set(atributo, { frase, valores });
  traduzirNo(atributo);
}

/** Troca o idioma da página inteira. */
export async function usarIdioma(id) {
  const idioma = IDIOMAS.find((i) => i.id === id) ?? IDIOMAS[0];
  textos = idioma.id === 'pt' ? {} : (await import(`../idiomas/${idioma.id}.js`)).default;
  atual = idioma.id;
  document.documentElement.lang = idioma.html;
  nosDaPagina().forEach(traduzirNo);
  document.dispatchEvent(new Event('idioma-mudou'));
}

/** Os textos e atributos traduzíveis, do <title> ao rodapé. */
function nosDaPagina() {
  const nos = [];
  const passeio = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (passeio.nextNode()) {
    const no = passeio.currentNode;
    if (no.data.trim() && !no.parentElement.closest('script, style')) nos.push(no);
  }
  for (const nome of ATRIBUTOS) {
    document.querySelectorAll(`[${nome}]`).forEach((e) => nos.push(e.getAttributeNode(nome)));
  }
  const descricao = document.querySelector('meta[name="description"]');
  if (descricao) nos.push(descricao.getAttributeNode('content'));
  return nos;
}

function traduzirNo(no) {
  const texto = no.nodeValue;
  if (!originais.has(no)) {
    const frase = texto.trim().replace(/\s+/g, ' ');
    if (!(frase in textos)) return; // nome próprio, número ou texto digitado
    originais.set(no, { frase, antes: texto.match(/^\s*/)[0], depois: texto.match(/\s*$/)[0] });
  }
  const { frase, valores, antes = '', depois = '' } = originais.get(no);
  no.nodeValue = antes + t(frase, typeof valores === 'function' ? valores() : valores) + depois;
}
