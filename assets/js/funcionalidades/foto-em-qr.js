import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { criar, menosMovimento } from '../nucleo/pagina.js';
import { TAMANHO, qrCode } from '../logica/qr-code.js';

/**
 * A foto da abertura começa como um QR Code que abre este site.
 *
 * Um canvas por cima da <img> desenha o código. Quando o leitor do nome
 * termina, a luz desce pela foto e cada quadradinho encolhe até sumir. O
 * código aparece uma vez só. Depois, cada clique solta uma onda de
 * quadradinhos em volta do ponto clicado, sem cobrir a foto.
 * A foto é uma imagem comum: sem JavaScript, ou com menos movimento, ela só
 * aparece.
 */
const ENDERECO = 'https://eduardoktzz.github.io/Portfolio/';
const MARGEM = 4; // módulos claros em volta, que o leitor exige
const DESCIDA = 1.1; // segundos da luz, de cima até embaixo
const SUMICO = 0.4; // segundos de cada quadradinho encolhendo
const ATRASO = 0.35; // variação entre vizinhos, para não sair em fileira
const ESPERA_MAXIMA = 3500; // se o nome não avisar, a foto aparece sozinha

// A onda do clique, em pixels da tela e segundos
const ONDA_LADO = 13;
const ONDA_RAIO = 115;
const ONDA_VIAGEM = 0.4; // do ponto clicado até a borda
const ONDA_VIDA = 0.38; // de cada quadradinho

const suave = (t) => t * t * (3 - 2 * t);

export function iniciarFotoEmQr(moldura, nome) {
  if (!moldura || menosMovimento()) return;
  const canvas = criar('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  moldura.append(canvas);

  const estilo = getComputedStyle(document.documentElement);
  const escuro = estilo.getPropertyValue('--tinta');
  const claro = estilo.getPropertyValue('--termico');
  const luzDoLeitor = estilo.getPropertyValue('--laser');
  const coresDaOnda = [claro, estilo.getPropertyValue('--laranja'), escuro];
  const codigo = qrCode(ENDERECO);
  let quadradinhos = [];
  let lado = 0; // de cada quadradinho, em pixels do canvas
  let estado = 'coberta'; // coberta, lendo ou aberta
  let tempo = 0;
  let prazo = 0;
  let densidade = 1;
  let ondas = [];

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
          quando: (Math.max(0, y) / height) * DESCIDA + Math.random() * ATRASO,
        });
      }
    }
  }

  function quadro(segundos) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (estado === 'aberta') return desenharOndas(ctx, segundos);
    if (estado === 'lendo') tempo += segundos;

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

    if (tempo > 0 && tempo < DESCIDA) {
      ctx.save();
      ctx.shadowColor = ctx.fillStyle = luzDoLeitor;
      ctx.shadowBlur = 24;
      ctx.fillRect(0, (tempo / DESCIDA) * canvas.height - 2, canvas.width, 4);
      ctx.restore();
    }
    if (tempo >= DESCIDA + ATRASO + SUMICO) estado = 'aberta';
    return tempo > 0;
  }

  /** Sorteia os quadradinhos de um clique: cheios no centro, ralos na borda. */
  function soltarOnda(x, y) {
    const passos = Math.ceil(ONDA_RAIO / ONDA_LADO);
    const pedacos = [];
    for (let l = -passos; l <= passos; l++) {
      for (let c = -passos; c <= passos; c++) {
        const distancia = Math.hypot(l, c) / passos;
        if (distancia > 1 || Math.random() < 0.25 + distancia * 0.6) continue;
        pedacos.push({
          x: (x + c * ONDA_LADO) * densidade,
          y: (y + l * ONDA_LADO) * densidade,
          quando: distancia * ONDA_VIAGEM,
          tamanho: (1 - distancia * 0.45) * ONDA_LADO * densidade,
          cor: coresDaOnda[Math.floor(Math.random() * coresDaOnda.length)],
        });
      }
    }
    ondas.push({ tempo: 0, pedacos });
    laco.acordar();
  }

  function desenharOndas(ctx, segundos) {
    for (const onda of ondas) {
      onda.tempo += segundos;
      for (const { x, y, quando, tamanho, cor } of onda.pedacos) {
        const vida = (onda.tempo - quando) / ONDA_VIDA;
        if (vida <= 0 || vida >= 1) continue;
        const lado = tamanho * Math.sin(vida * Math.PI); // cresce e some
        ctx.fillStyle = cor;
        ctx.fillRect(x - lado / 2, y - lado / 2, lado, lado);
      }
    }
    ondas = ondas.filter((onda) => onda.tempo < ONDA_VIAGEM + ONDA_VIDA);
    return ondas.length > 0;
  }

  function revelar() {
    if (estado !== 'coberta') return;
    clearTimeout(prazo);
    estado = 'lendo';
    laco.acordar();
  }

  nome?.addEventListener('leitura-terminou', revelar);
  moldura.addEventListener('click', (evento) => {
    if (estado !== 'aberta') return;
    const caixa = moldura.getBoundingClientRect();
    soltarOnda(evento.clientX - caixa.left, evento.clientY - caixa.top);
  });

  new ResizeObserver(() => {
    medir();
    quadro(0);
    laco.acordar();
  }).observe(moldura);

  medir();
  prazo = setTimeout(revelar, ESPERA_MAXIMA);
  laco.acordar();
}
