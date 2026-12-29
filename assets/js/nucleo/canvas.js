import { menosMovimento } from './pagina.js';

/** Ajusta o canvas ao tamanho na tela, nítido também em telas densas. */
export function ajustarCanvas(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const densidade = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * densidade);
  canvas.height = Math.round(height * densidade);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
  return { ctx, largura: width, altura: height, densidade };
}

/**
 * Laço de animação que só roda quando precisa.
 * `quadro(segundos)` devolve true enquanto ainda houver o que mover.
 * Fora da tela ele para, para não gastar bateria.
 */
export function criarLaco(canvas, quadro) {
  let pedido = 0;
  let anterior = 0;
  let visivel = false;
  let pendente = false;

  function passo(agora) {
    pedido = 0;
    // A hora do quadro pode vir um pouco antes da que acordar() anotou
    const segundos = Math.max(0, Math.min((agora - anterior) / 1000, 0.05));
    anterior = agora;
    pendente = quadro(menosMovimento() ? 10 : segundos);
    if (pendente) acordar();
  }

  function acordar() {
    pendente = true;
    if (pedido || !visivel) return;
    if (performance.now() - anterior > 100) anterior = performance.now();
    pedido = requestAnimationFrame(passo);
  }

  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel && pendente) acordar();
  }).observe(canvas);

  return { acordar };
}
