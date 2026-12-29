import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { criar, menosMovimento } from '../nucleo/pagina.js';

/**
 * Cada clique na abertura solta uma onda de quadradinhos em volta do mouse.
 *
 * Um canvas transparente cobre a área inteira, foto e parte laranja, e não
 * recebe cliques: os botões e o texto continuam funcionando por baixo.
 * Medidas em pixels da tela e tempos em segundos.
 */
const LADO = 13;
const RAIO = 115;
const VIAGEM = 0.4; // do ponto clicado até a borda
const VIDA = 0.38; // de cada quadradinho

export function iniciarOndaDeQuadradinhos(area) {
  if (!area || menosMovimento()) return;
  const canvas = criar('canvas', 'abertura__onda');
  canvas.setAttribute('aria-hidden', 'true');
  area.append(canvas);

  const estilo = getComputedStyle(document.documentElement);
  const cor = (nome) => estilo.getPropertyValue(nome);
  // Ao lado da foto o fundo muda com o tema, e as cores que somem nele também
  const coresNaFoto = [cor('--termico'), cor('--laranja'), cor('--tinta')];
  const coresNoTexto = () => [cor('--termico'), cor('--onda-de-tras'), cor('--laranja-escuro'), cor('--tinta')];
  let tela;
  let ondas = [];

  const laco = criarLaco(canvas, quadro);

  /** Sorteia os quadradinhos: cheios no centro, ralos na borda. */
  function soltar(x, y, cores) {
    const passos = Math.ceil(RAIO / LADO);
    const pedacos = [];
    for (let l = -passos; l <= passos; l++) {
      for (let c = -passos; c <= passos; c++) {
        const distancia = Math.hypot(l, c) / passos;
        if (distancia > 1 || Math.random() < 0.25 + distancia * 0.6) continue;
        pedacos.push({
          x: x + c * LADO,
          y: y + l * LADO,
          quando: distancia * VIAGEM,
          tamanho: (1 - distancia * 0.45) * LADO,
          cor: cores[Math.floor(Math.random() * cores.length)],
        });
      }
    }
    ondas.push({ tempo: 0, pedacos });
    laco.acordar();
  }

  function quadro(segundos) {
    const { ctx, largura, altura } = tela;
    ctx.clearRect(0, 0, largura + 1, altura + 1);
    for (const onda of ondas) {
      onda.tempo += segundos;
      for (const { x, y, quando, tamanho, cor: tom } of onda.pedacos) {
        const vida = (onda.tempo - quando) / VIDA;
        if (vida <= 0 || vida >= 1) continue;
        const lado = tamanho * Math.sin(vida * Math.PI); // cresce e some
        ctx.fillStyle = tom;
        ctx.fillRect(x - lado / 2, y - lado / 2, lado, lado);
      }
    }
    ondas = ondas.filter((onda) => onda.tempo < VIAGEM + VIDA);
    return ondas.length > 0;
  }

  area.addEventListener('click', (evento) => {
    // Botão leva a outro lugar, e quem está selecionando texto não clicou
    if (evento.target.closest('a, button') || !getSelection().isCollapsed) return;
    const caixa = area.getBoundingClientRect();
    const naFoto = evento.target.closest('.abertura__foto');
    soltar(evento.clientX - caixa.left, evento.clientY - caixa.top, naFoto ? coresNaFoto : coresNoTexto());
  });

  new ResizeObserver(() => {
    tela = ajustarCanvas(canvas);
  }).observe(area);
  tela = ajustarCanvas(canvas);
}
