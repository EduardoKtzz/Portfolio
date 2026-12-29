import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { menosMovimento } from '../nucleo/pagina.js';
import { modulos } from '../logica/codigo-de-barras.js';

/**
 * O nome que nasce de um código de barras.
 *
 * Começa como uma etiqueta branca com um Code 128 real do nome inteiro. O
 * leitor passa, a etiqueta some atrás da luz e as barras viram letras.
 *
 * A tela é cortada em fatias verticais. Cada fatia vai de 0 (barra do código)
 * a 1 (pedaço da letra). O código é um só e atravessa as duas linhas do nome,
 * por isso cada linha recebe as mesmas barras. Perto do mouse elas voltam.
 *
 * O canvas avisa com os eventos "leitura-comecou" e "leitura-terminou", para a
 * foto ao lado continuar a mesma passada de luz.
 */
const FATIA = 1;
const RAIO = 90;
const LETRA = '"Sofia Sans Extra Condensed"';
const DURACAO_LEITURA = 1.1;
const MARGEM = 10; // módulos claros dos dois lados, como o leitor exige
const RESPIRO = 0.1; // papel acima e abaixo das barras, em parte da altura
const CANTO = 10;

const mistura = (a, b, t) => a + (b - a) * t;
const suave = (t) => t * t * (3 - 2 * t);

/** Desenha a linha de texto esticada para preencher a caixa inteira. */
function preencherComTexto(ctx, texto, x, y, largura, altura) {
  ctx.font = `900 200px ${LETRA}, "Arial Narrow", sans-serif`;
  const m = ctx.measureText(texto);
  const larguraTexto = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const alturaTexto = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(largura / larguraTexto, altura / alturaTexto);
  ctx.fillText(texto, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  ctx.restore();
}

/** Os trechos com tinta numa coluna da imagem: [[começo, fim], ...]. */
function trechosDaColuna(dados, larguraImagem, coluna, altura) {
  const trechos = [];
  let comeco = -1;
  for (let y = 0; y <= altura; y++) {
    const tinta = y < altura && dados[(y * larguraImagem + coluna) * 4 + 3] > 127;
    if (tinta && comeco < 0) comeco = y;
    if (!tinta && comeco >= 0) {
      trechos.push([comeco, y]);
      comeco = -1;
    }
  }
  return trechos;
}

/** O código ocupa a etiqueta toda, menos a margem clara. */
function medirCodigo(texto, largura) {
  const codigo = modulos(texto);
  const modulo = largura / (codigo.length + MARGEM * 2);
  return { codigo, modulo, inicio: MARGEM * modulo };
}

function montarLinha(texto, { codigo, modulo, inicio }, largura, altura, densidade, cor) {
  // Uma cópia em tamanho de tela para medir e outra nítida para mostrar.
  const medida = document.createElement('canvas');
  medida.width = Math.ceil(largura);
  medida.height = Math.ceil(altura);
  const mctx = medida.getContext('2d', { willReadFrequently: true });
  preencherComTexto(mctx, texto, 0, 0, largura, altura);
  const { data } = mctx.getImageData(0, 0, medida.width, medida.height);

  const nitida = document.createElement('canvas');
  nitida.width = Math.ceil(largura * densidade);
  nitida.height = Math.ceil(altura * densidade);
  const nctx = nitida.getContext('2d');
  nctx.scale(densidade, densidade);
  nctx.fillStyle = cor;
  preencherComTexto(nctx, texto, 0, 0, largura, altura);

  const fatias = Array.from({ length: Math.ceil(largura / FATIA) }, (_, i) => {
    const x = i * FATIA;
    const coluna = Math.min(medida.width - 1, x + 1);
    return {
      x,
      barra: codigo[Math.floor((x + FATIA / 2 - inicio) / modulo)] ?? false,
      trechos: trechosDaColuna(data, medida.width, coluna, medida.height),
      agora: 0,
      alvo: 0,
    };
  });
  return { nitida, fatias };
}

/** Uma fatia a caminho entre a barra e a letra. */
function desenharFatia(ctx, { x, barra, trechos, agora }, topo, altura) {
  const t = suave(agora);
  if (barra && trechos.length === 0) {
    const h = altura * (1 - t);
    ctx.fillRect(x, topo + (altura - h) / 2, FATIA + 0.4, h);
    return;
  }
  trechos.forEach(([y0, y1], i) => {
    // A barra se parte no meio dos vãos; o espaço cresce do meio da letra.
    const meio = (y0 + y1) / 2;
    const de = barra ? (i ? (trechos[i - 1][1] + y0) / 2 : 0) : meio;
    const ate = barra ? (trechos[i + 1] ? (y1 + trechos[i + 1][0]) / 2 : altura) : meio;
    const a = mistura(de, y0, t);
    const b = mistura(ate, y1, t);
    ctx.fillRect(x, topo + a, FATIA + 0.4, b - a);
  });
}

export async function iniciarNomeEmBarras(canvas) {
  if (!canvas) return;
  const nome = canvas.dataset.nome;
  await document.fonts.load(`900 200px ${LETRA}`, nome).catch(() => {});

  let tela;
  let linhas = [];
  let alturaLinha = 0;
  let leitor = 0; // 0 a 1 durante a leitura
  let lendo = false;
  let mouse = null;
  let codigo;

  const estilo = getComputedStyle(document.documentElement);
  const tinta = estilo.getPropertyValue('--tinta');
  const papel = estilo.getPropertyValue('--termico');
  const luzDoLeitor = estilo.getPropertyValue('--laser');
  const laco = criarLaco(canvas, quadro);

  function medir() {
    tela = ajustarCanvas(canvas);
    const textos = nome.split(' ');
    const vao = Math.max(8, tela.altura * 0.045);
    alturaLinha = (tela.altura - vao * (textos.length - 1)) / textos.length;
    const cor = getComputedStyle(canvas).color;
    codigo = medirCodigo(nome, tela.largura);
    linhas = textos.map((texto, i) => ({
      topo: i * (alturaLinha + vao),
      ...montarLinha(texto, codigo, tela.largura, alturaLinha, tela.densidade, cor),
    }));
    tela.ctx.fillStyle = cor;
  }

  /** A etiqueta com o código inteiro, da posição da luz até o fim. */
  function desenharEtiqueta(luz) {
    const { ctx, largura, altura } = tela;
    const respiro = altura * RESPIRO;
    ctx.save();
    ctx.beginPath();
    ctx.rect(luz, 0, largura - luz, altura);
    ctx.clip();
    ctx.fillStyle = papel;
    ctx.beginPath();
    ctx.roundRect(0, 0, largura, altura, CANTO);
    ctx.fill();
    ctx.fillStyle = tinta;
    const { codigo: barras, modulo, inicio } = codigo;
    for (let i = 0; i < barras.length; i++) {
      if (!barras[i]) continue;
      const comeco = i;
      while (barras[i + 1]) i++; // vizinhas viram um traço só, sem emenda
      ctx.fillRect(inicio + comeco * modulo, respiro, (i + 1 - comeco) * modulo, altura - respiro * 2);
    }
    ctx.restore();
  }

  function ler() {
    lendo = true;
    leitor = 0;
    canvas.dispatchEvent(new Event('leitura-comecou'));
    linhas.forEach(({ fatias }) => fatias.forEach((f) => (f.alvo = 0)));
    laco.acordar();
  }

  function atualizarAlvos() {
    const luz = suave(leitor) * tela.largura;
    linhas.forEach(({ topo, fatias }) => {
      const naLinha = mouse && mouse.y >= topo - 20 && mouse.y <= topo + alturaLinha + 20;
      for (const fatia of fatias) {
        if (lendo) {
          fatia.alvo = fatia.x <= luz ? 1 : 0;
        } else if (naLinha) {
          fatia.alvo = suave(Math.min(1, Math.abs(fatia.x - mouse.x) / RAIO));
        } else {
          fatia.alvo = 1;
        }
      }
    });
  }

  function quadro(segundos) {
    if (lendo) {
      leitor = Math.min(1, leitor + segundos / DURACAO_LEITURA);
      if (leitor === 1) {
        lendo = false;
        canvas.dispatchEvent(new Event('leitura-terminou'));
      }
    }
    atualizarAlvos();

    const { ctx, largura, altura, densidade } = tela;
    const ritmo = 1 - Math.exp(-segundos * 11);
    let mexendo = lendo;
    ctx.clearRect(0, 0, largura + 1, altura + 1);
    const luz = lendo ? suave(leitor) * largura : largura;
    if (lendo) desenharEtiqueta(luz);

    for (const { topo, nitida, fatias } of linhas) {
      let prontas = -1; // começo de uma sequência de letras já formadas
      const soltar = (ate) => {
        if (prontas < 0) return;
        const x = prontas * densidade;
        const w = Math.min((ate - prontas) * densidade, nitida.width - x);
        ctx.drawImage(nitida, x, 0, w, nitida.height, prontas, topo, w / densidade, alturaLinha);
        prontas = -1;
      };
      for (const fatia of fatias) {
        // À frente da luz quem aparece é a etiqueta
        if (lendo && fatia.x > luz) break;
        fatia.agora = mistura(fatia.agora, fatia.alvo, ritmo);
        if (Math.abs(fatia.alvo - fatia.agora) < 0.004) fatia.agora = fatia.alvo;
        else mexendo = true;

        if (fatia.agora === 1) {
          if (prontas < 0) prontas = fatia.x;
        } else {
          soltar(fatia.x);
          desenharFatia(ctx, fatia, topo, alturaLinha);
        }
      }
      soltar(luz);
    }

    if (lendo) {
      ctx.save();
      ctx.shadowColor = luzDoLeitor;
      ctx.shadowBlur = 20;
      ctx.fillStyle = luzDoLeitor;
      ctx.fillRect(luz - 1.5, 0, 3, altura);
      ctx.restore();
    }
    return mexendo;
  }

  medir();
  canvas.parentElement.classList.add('em-barras');
  if (menosMovimento()) {
    laco.acordar();
  } else {
    // Um instante parado como código, para dar tempo de ver que é um.
    desenharEtiqueta(0);
    setTimeout(ler, 650);
  }

  if (!menosMovimento()) {
    canvas.addEventListener('pointermove', (evento) => {
      if (evento.pointerType === 'touch') return;
      const caixa = canvas.getBoundingClientRect();
      mouse = { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
      if (!lendo) laco.acordar();
    });
    canvas.addEventListener('pointerleave', () => {
      mouse = null;
      laco.acordar();
    });
    canvas.addEventListener('click', ler);
  }

  let larguraAnterior = tela.largura;
  new ResizeObserver(() => {
    // No celular a barra do navegador muda só a altura da janela: ignora.
    if (Math.abs(canvas.clientWidth - larguraAnterior) < 1) return;
    larguraAnterior = canvas.clientWidth;
    lendo = false;
    medir();
    linhas.forEach(({ fatias }) => fatias.forEach((f) => (f.agora = 1)));
    laco.acordar();
  }).observe(canvas);
}
