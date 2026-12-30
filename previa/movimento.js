import { criar, menosMovimento } from '/assets/js/nucleo/pagina.js';

/** Uma luz só, da direita para a esquerda: nome, borda e foto. */
export function criarLuz(abertura, aoPassarNaBorda) {
  const ESPERA = 300;
  const DURACAO = 1400;
  const traco = criar('div', 'luz');
  abertura.append(traco);
  const comeco = performance.now();
  const daPagina = () => abertura.clientWidth * (1 - Math.max(0, performance.now() - comeco - ESPERA) / DURACAO);
  const borda = matchMedia('(max-width: 56rem)').matches ? 0.5 : 0.52;
  let passou = false;
  (function andar() {
    const x = daPagina();
    traco.style.translate = `${x}px`;
    if (!passou && x < abertura.clientWidth * borda) {
      passou = true;
      aoPassarNaBorda();
    }
    if (x > -30) requestAnimationFrame(andar);
    else traco.remove();
  })();
  /** O x da luz visto de dentro de um elemento. */
  return (elemento) => () => daPagina() - elemento.getBoundingClientRect().left;
}

/** Solta as animações e freia até parar. */
export function frear(animacoes, segundos, velocidade) {
  const comeco = performance.now();
  animacoes.forEach((a) => a.play());
  (function passo() {
    const t = (performance.now() - comeco) / 1000 / segundos;
    if (t >= 1) return animacoes.forEach((a) => a.pause());
    animacoes.forEach((a) => (a.playbackRate = Math.max(0.01, velocidade * (1 - t) ** 2)));
    requestAnimationFrame(passo);
  })();
}

/** O letreiro continua andando sozinho, e a rolagem da página empurra os nomes. */
export function empurrarLetreiro(letreiro) {
  if (menosMovimento()) return;
  const animacoes = letreiro.getAnimations({ subtree: true });
  const largura = letreiro.firstElementChild.offsetWidth;
  animacoes.forEach((a) => (a.currentTime = 45000 * 100)); // folga para andar para trás
  let rolagem = scrollY;
  addEventListener('scroll', () => {
    const tempo = (((scrollY - rolagem) * 0.6) / largura) * 45000;
    animacoes.forEach((a) => (a.currentTime += tempo));
    rolagem = scrollY;
  }, { passive: true });
}

/** O letreiro desliza, freia em 2 s e depois só anda com a rolagem ou arrastado. */
export function acalmarLetreiro(letreiro) {
  if (menosMovimento()) return;
  const animacoes = letreiro.getAnimations({ subtree: true });
  const largura = letreiro.firstElementChild.offsetWidth;
  animacoes.forEach((a) => (a.currentTime = 45000 * 100)); // folga para andar para trás
  const andar = (px) => animacoes.forEach((a) => (a.currentTime -= (px / largura) * 45000));
  frear(animacoes, 2, 14);
  let rolagem = scrollY;
  addEventListener('scroll', () => {
    andar((rolagem - scrollY) * 0.5);
    rolagem = scrollY;
  }, { passive: true });
  letreiro.classList.add('arrastavel');
  letreiro.addEventListener('pointerdown', (e) => {
    let x = e.clientX;
    letreiro.setPointerCapture(e.pointerId);
    const mover = (m) => {
      andar(m.clientX - x);
      x = m.clientX;
    };
    letreiro.addEventListener('pointermove', mover);
    const soltar = () => letreiro.removeEventListener('pointermove', mover);
    letreiro.addEventListener('pointerup', soltar, { once: true });
    letreiro.addEventListener('pointercancel', soltar, { once: true });
  });
}
