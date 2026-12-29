import { buscaTodos } from '../nucleo/pagina.js';

/**
 * Enquanto a página inicial rola, o menu mostra em que parte ela está.
 * Cada seção diz a qual item do menu pertence com data-secao="ges".
 */
export function iniciarSecaoAtual(cabecalho) {
  if (!cabecalho) return;
  const noMeio = new Set();
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const { isIntersecting, target } of entradas) {
        if (isIntersecting) noMeio.add(target.dataset.secao);
        else noMeio.delete(target.dataset.secao);
      }
      cabecalho.marcar([...noMeio].at(-1));
    },
    // Só conta a seção que cruza a linha do meio da tela
    { rootMargin: '-50% 0px -50% 0px' },
  );
  buscaTodos('[data-secao]').forEach((secao) => observador.observe(secao));
}
