import { menosMovimento } from '../nucleo/pagina.js';

const ALCANCE = 5; // quanto a pupila anda, nas medidas do desenho

/**
 * O gorila do GES acompanha o mouse com os olhos.
 *
 * Traz o SVG para dentro da página, porque numa <img> não dá para mexer nas
 * partes. Se a busca falhar, a <img> que já estava lá continua.
 */
export async function iniciarOlharDoGorila(caixa) {
  const imagem = caixa?.querySelector('img');
  if (!imagem || menosMovimento()) return;

  let desenho;
  try {
    const resposta = await fetch(imagem.src);
    if (!resposta.ok) return;
    const texto = await resposta.text();
    desenho = new DOMParser().parseFromString(texto, 'image/svg+xml').documentElement;
  } catch {
    return;
  }

  desenho.setAttribute('role', 'img');
  desenho.setAttribute('aria-label', imagem.alt);
  // Pupilas e brilhos são os círculos pequenos do desenho.
  const olhos = [...desenho.querySelectorAll('circle')].filter((c) => Number(c.getAttribute('r')) < 15);
  olhos.forEach((olho) => (olho.style.transition = 'transform 0.12s ease-out'));
  imagem.replaceWith(desenho);

  addEventListener('pointermove', ({ clientX, clientY }) => {
    const r = desenho.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height * 0.4);
    const longe = Math.hypot(dx, dy) || 1;
    const forca = Math.min(1, longe / 200) * ALCANCE;
    const mover = `translate(${(dx / longe) * forca}px, ${(dy / longe) * forca * 0.7}px)`;
    olhos.forEach((olho) => (olho.style.transform = mover));
  }, { passive: true });
}
