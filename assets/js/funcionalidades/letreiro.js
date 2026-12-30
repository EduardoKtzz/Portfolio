import { busca, menosMovimento } from '../nucleo/pagina.js';

/**
 * O letreiro da abertura: as tecnologias passam devagar, numa faixa só, e a
 * rolagem da página empurra os nomes para um lado ou para o outro.
 *
 * A cópia da lista vem logo atrás da original, para a volta não ter emenda. O
 * leitor de tela lê só a original. Sem JavaScript, ou com menos movimento, a
 * lista aparece parada e inteira.
 */
const EMPURRAO = 0.6; // quanto o letreiro anda para cada pixel de rolagem
const FOLGA = 100; // voltas já dadas no começo, para dar para andar para trás

export function iniciarLetreiro(letreiro) {
  if (!letreiro || menosMovimento()) return;
  const copia = busca('.letreiro__nomes', letreiro).cloneNode(true);
  copia.removeAttribute('aria-label');
  copia.setAttribute('aria-hidden', 'true');
  letreiro.append(copia);
  letreiro.classList.add('andando');

  const animacoes = letreiro.getAnimations({ subtree: true });
  if (!animacoes.length) return;
  const volta = animacoes[0].effect.getComputedTiming().duration;
  animacoes.forEach((animacao) => (animacao.currentTime = volta * FOLGA));

  let rolagem = scrollY;
  addEventListener('scroll', () => {
    const tempo = (((scrollY - rolagem) * EMPURRAO) / copia.offsetWidth) * volta;
    animacoes.forEach((animacao) => (animacao.currentTime += tempo));
    rolagem = scrollY;
  }, { passive: true });
}
