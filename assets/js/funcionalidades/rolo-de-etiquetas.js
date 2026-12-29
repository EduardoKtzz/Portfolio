import { busca, buscaTodos, quandoAparecer } from '../nucleo/pagina.js';
import { svgDoCodigo } from '../logica/codigo-de-barras.js';

/** Desenha o código de barras de cada elemento com data-codigo. */
export function desenharCodigos(dentro = document) {
  for (const lugar of buscaTodos('[data-codigo]', dentro)) {
    lugar.innerHTML = svgDoCodigo(lugar.dataset.codigo);
  }
}

/** Imprime as etiquetas uma depois da outra, conforme a página desce. */
export function iniciarRolo(rolo) {
  if (!rolo) return;
  const impressora = busca('.impressora', rolo.parentElement);
  const fila = [];
  let ocupada = false;

  async function imprimir() {
    if (ocupada) return;
    ocupada = true;
    impressora?.classList.add('imprimindo');
    while (fila.length) {
      const etiqueta = fila.shift();
      etiqueta.classList.add('impressa');
      // Quem rolou depressa já passou por esta: não segura a próxima.
      if (etiqueta.getBoundingClientRect().bottom < 0) continue;
      await Promise.all(etiqueta.getAnimations().map((a) => a.finished.catch(() => {})));
    }
    impressora?.classList.remove('imprimindo');
    ocupada = false;
  }

  // A etiqueta por imprimir está recortada até sumir, e o navegador a dá como
  // fora da tela. O conteúdo dela também. Por isso a posição é medida aqui.
  const esperando = new Set(buscaTodos('.etiqueta', rolo));
  function conferir() {
    for (const etiqueta of esperando) {
      if (etiqueta.getBoundingClientRect().top > innerHeight * 0.85) continue;
      esperando.delete(etiqueta);
      fila.push(etiqueta);
    }
    if (fila.length) imprimir();
    if (!esperando.size) removeEventListener('scroll', conferir);
  }
  quandoAparecer([rolo.parentElement], () => {
    addEventListener('scroll', conferir, { passive: true });
    conferir();
  }, { threshold: 0 });

  // Quem navega por teclado chega na etiqueta antes de rolar: imprime na hora.
  rolo.addEventListener('focusin', ({ target }) => {
    target.closest('.etiqueta')?.classList.add('impressa');
  });
}
