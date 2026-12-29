/** Ajudas pequenas usadas por todas as funcionalidades. */

export const busca = (seletor, dentro = document) => dentro.querySelector(seletor);
export const buscaTodos = (seletor, dentro = document) => [...dentro.querySelectorAll(seletor)];

/** A pessoa pediu menos movimento no sistema? Consultado na hora do uso. */
export const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Endereço dentro do site, igual em qualquer página e no GitHub Pages. */
const RAIZ = new URL('../../../', import.meta.url);
export const doSite = (caminho) => new URL(caminho, RAIZ).href;

/** Cria um elemento com classe e texto, sem montar HTML na mão. */
export function criar(marca, classe = '', texto = '') {
  const elemento = document.createElement(marca);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

export const espera = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

/** Chama `aoEntrar` uma vez para cada elemento que aparecer na tela. */
export function quandoAparecer(elementos, aoEntrar, opcoes = { threshold: 0.2 }) {
  const observador = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      observador.unobserve(target);
      aoEntrar(target);
    }
  }, opcoes);
  elementos.forEach((elemento) => observador.observe(elemento));
}
