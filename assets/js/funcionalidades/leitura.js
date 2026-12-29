import { buscaTodos, quandoAparecer } from '../nucleo/pagina.js';

/** Títulos com data-leitura aparecem como se um leitor passasse por eles. */
export function iniciarLeitura() {
  // O título começa recortado, e o navegador o dá como fora da tela.
  // Por isso quem é observado é o elemento em volta.
  const porPai = new Map();
  for (const titulo of buscaTodos('[data-leitura]')) {
    const pai = titulo.parentElement;
    porPai.set(pai, [...(porPai.get(pai) ?? []), titulo]);
  }
  quandoAparecer(
    [...porPai.keys()],
    (pai) => porPai.get(pai).forEach((titulo) => titulo.classList.add('lido')),
    { threshold: 0, rootMargin: '0px 0px -20% 0px' },
  );
}
