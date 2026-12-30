import { ajustarCanvas, criarLaco } from '/assets/js/nucleo/canvas.js';
import { criar, menosMovimento } from '/assets/js/nucleo/pagina.js';
import { TAMANHO, qrCode } from '/assets/js/logica/qr-code.js';

/**
 * A foto da abertura começa como um QR Code que abre este site.
 *
 * Um canvas por cima da <img> desenha o código. Quando o leitor do nome
 * termina, a luz desce pela foto e cada quadradinho encolhe até sumir. O
 * código aparece uma vez só.
 * A foto é uma imagem comum: sem JavaScript, ou com menos movimento, ela só
 * aparece.
 */
const ENDERECO = 'https://eduardoktzz.github.io/Portfolio/';
const MARGEM = 4; // módulos claros em volta, que o leitor exige
const DESCIDA = 1.1; // segundos da luz, de cima até embaixo
const SUMICO = 0.4; // segundos de cada quadradinho encolhendo
const ATRASO = 0.35; // variação entre vizinhos, para não sair em fileira
const ESPERA_MAXIMA = 3500; // se o nome não avisar, a foto aparece sozinha

const suave = (t) => t * t * (3 - 2 * t);

/** luz() → x da luz dentro da foto. Com ela, a foto se revela da direita para a esquerda. */
export function iniciarFotoEmQr(moldura, nome, luz) {
  if (!moldura || menosMovimento()) return;
  const canvas = criar('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  moldura.append(canvas);

  const estilo = getComputedStyle(document.documentElement);
  const escuro = estilo.getPropertyValue('--tinta');
  const claro = estilo.getPropertyValue('--termico');
  const luzDoLeitor = estilo.getPropertyValue('--laser');
  const codigo = qrCode(ENDERECO);
  let quadradinhos = [];
  let lado = 0; // de cada quadradinho, em pixels do canvas
  let estado = 'coberta'; // coberta, lendo ou aberta
  let tempo = 0;
  let prazo = 0;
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
        const y = y0 + l * lado;
        quadradinhos.push({
          x: x0 + c * lado,
          y,
          escuro: codigo[l]?.[c] === true,
          quando: luz ? Infinity : (Math.max(0, y) / height) * DESCIDA + Math.random() * ATRASO,
        });
      }
    }
  }

  function quadro(segundos) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (estado === 'aberta') return false;
    if (estado === 'lendo') tempo += segundos;
    if (luz && estado === 'lendo') {
      const x = luz() * densidade;
      for (const q of quadradinhos) if (q.quando === Infinity && q.x >= x) q.quando = tempo + Math.random() * 0.2;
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

    if (!luz && tempo > 0 && tempo < DESCIDA) {
      ctx.save();
      ctx.shadowColor = ctx.fillStyle = luzDoLeitor;
      ctx.shadowBlur = 24;
      ctx.fillRect(0, (tempo / DESCIDA) * canvas.height - 2, canvas.width, 4);
      ctx.restore();
    }
    if (luz ? tempo > 0 && quadradinhos.every((q) => tempo >= q.quando + SUMICO) : tempo >= DESCIDA + ATRASO + SUMICO) estado = 'aberta';
    return estado === 'lendo';
  }

  function revelar() {
    if (estado !== 'coberta') return;
    clearTimeout(prazo);
    estado = 'lendo';
    laco.acordar();
  }

  if (luz) revelar();
  else nome?.addEventListener('leitura-terminou', revelar);

  new ResizeObserver(() => {
    medir();
    quadro(0);
    laco.acordar();
  }).observe(moldura);

  medir();
  quadro(0); // já, para a foto não aparecer antes do código
  prazo = setTimeout(revelar, ESPERA_MAXIMA);
  laco.acordar();
}
