import { quandoAparecer } from '../nucleo/pagina.js';

/** As barras de cada sistema se preenchem quando a fita aparece na tela. */
export function iniciarFitasDoTempo(fitas) {
  quandoAparecer(fitas, (fita) => fita.classList.add('lida'), { threshold: 0.6 });
}
