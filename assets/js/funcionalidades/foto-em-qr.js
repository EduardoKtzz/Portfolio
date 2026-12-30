import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { criar } from '../nucleo/pagina.js';
import { TAMANHO, qrCode } from '../logica/qr-code.js';

/**
 * A foto da abertura começa como um QR Code que abre este site.
 *
 * Um canvas por cima da <img> desenha o código. Quando a luz da abertura passa
 * por um quadradinho, ele encolhe até sumir. O código aparece uma vez só.
 * A foto é uma imagem comum: sem JavaScript, ou sem a luz, ela só aparece.
 */
const ENDERECO = 'https://eduardoktzz.github.io/Portfolio/';
const MARGEM = 4; // módulos claros em volta, que o leitor exige
const SUMICO = 0.4; // segundos de cada quadradinho encolhendo
const ATRASO = 0.2; // variação entre vizinhos, para não sair em fileira

const suave = (t) => t * t * (3 - 2 * t);

/** `luz()` diz onde a luz está, na horizontal, vista de dentro da foto. */
export function iniciarFotoEmQr(moldura, luz) {
  if (!moldura || !luz) return;
  const canvas = criar('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  moldura.append(canvas);

  const estilo = getComputedStyle(document.documentElement);
  const escuro = estilo.getPropertyValue('--tinta');
  const claro = estilo.getPropertyValue('--termico');
  const codigo = qrCode(ENDERECO);
  let quadradinhos = [];
  let lado = 0; // de cada quadradinho, em pixels do canvas
  let aberta = false;
  let tempo = 0;
  let densidade = 1;

  const laco = criarLaco(canvas, quadro);

  /** A onda cobre a direita da foto ou, no celular, a borda de baixo. */
  function areaLivre() {
    const onda = getComputedStyle(moldura, '::before');
    const deLado = parseFloat(onda.width) < parseFloat(onda.height);
    return {
      largura: canvas.width - (deLado ? parseFloat(onda.width) * densidade : 0),
      altura: canvas.height - (deLado ? 0 : parseFloat(onda.height) * densidade),
    };
  }

  /** Cobre a foto inteira com uma malha alinhada ao código, que fica no meio da área livre. */
  function medir() {
    densidade = ajustarCanvas(canvas).densidade;
    const { largura, altura } = areaLivre();
    // Tudo em pixels inteiros do canvas, para não abrir fresta entre vizinhos
    canvas.getContext('2d').setTransform(1, 0, 0, 1, 0, 0);
    const { width, height } = canvas;
    const total = TAMANHO + MARGEM * 2;
    lado = Math.max(2, Math.floor(Math.min(largura, altura) / total));
    const x0 = Math.floor((largura - lado * TAMANHO) / 2);
    const y0 = Math.floor((altura - lado * TAMANHO) / 2);

    quadradinhos = [];
    for (let l = -Math.ceil(y0 / lado); y0 + l * lado < height; l++) {
      for (let c = -Math.ceil(x0 / lado); x0 + c * lado < width; c++) {
        quadradinhos.push({
          x: x0 + c * lado,
          y: y0 + l * lado,
          escuro: codigo[l]?.[c] === true,
          quando: Infinity, // a luz marca a hora quando passa
        });
      }
    }
  }

  function quadro(segundos) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (aberta) return false;
    tempo += segundos;

    const x = luz() * densidade;
    for (const q of quadradinhos) {
      if (q.quando === Infinity && q.x >= x) q.quando = tempo + Math.random() * ATRASO;
    }

    // Os claros primeiro, para nunca cobrirem um escuro vizinho
    for (const cor of [false, true]) {
      ctx.fillStyle = cor ? escuro : claro;
      for (const q of quadradinhos) {
        if (q.escuro !== cor) continue;
        const sumiu = Math.min(1, Math.max(0, (tempo - q.quando) / SUMICO));
        if (sumiu === 1) continue;
        const tamanho = sumiu ? lado * (1 - suave(sumiu)) : lado;
        const folga = (lado - tamanho) / 2;
        ctx.fillRect(q.x + folga, q.y + folga, tamanho, tamanho);
      }
    }

    aberta = quadradinhos.every(({ quando }) => tempo >= quando + SUMICO);
    return !aberta;
  }

  new ResizeObserver(() => {
    medir();
    quadro(0);
    laco.acordar();
  }).observe(moldura);

  medir();
  quadro(0); // já, para a foto não aparecer antes do código
  laco.acordar();
}
