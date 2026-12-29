import { busca, menosMovimento } from '../nucleo/pagina.js';

/**
 * O letreiro da abertura: as tecnologias passam devagar, numa faixa só.
 *
 * A cópia da lista vem logo atrás da original, para a volta não ter emenda. O
 * leitor de tela lê só a original. Sem JavaScript, ou com menos movimento, a
 * lista aparece parada e inteira.
 */
export function iniciarLetreiro(letreiro) {
  if (!letreiro || menosMovimento()) return;
  const copia = busca('.letreiro__nomes', letreiro).cloneNode(true);
  copia.removeAttribute('aria-label');
  copia.setAttribute('aria-hidden', 'true');
  letreiro.append(copia);
  letreiro.classList.add('andando');
}
