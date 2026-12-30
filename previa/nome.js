import { ajustarCanvas, criarLaco } from '/assets/js/nucleo/canvas.js';
import { menosMovimento } from '/assets/js/nucleo/pagina.js';
import { modulos } from '/assets/js/logica/codigo-de-barras.js';

/**
 * O nome que nasce de um código de barras.
 *
 * Começa como uma etiqueta branca com um Code 128 real do nome inteiro. O
 * leitor passa, a etiqueta some atrás da luz e as barras viram letras.
 *
 * A tela é cortada em fatias verticais. Cada fatia vai de 0 (barra do código)
 * a 1 (pedaço da letra). O código é um só e atravessa as duas linhas do nome,
 * por isso cada linha recebe as mesmas barras.
 *
 * Depois, o mouse abre uma janela preta por cima das letras: o pedaço do código
 * que está ali embaixo, em negativo, com a luz do leitor no ponto do mouse.
 *
 * De tempos em tempos o nome falha, como sinal ruim: por meio segundo umas
 * faixas saem do lugar e o código de barras aparece, na cor das letras.
 *
 * O canvas avisa com o evento "leitura-terminou", para a foto ao lado
 * continuar a mesma passada de luz.
 */
const FATIA = 1;
const LETRA = '"Sofia Sans Extra Condensed"';
const FONTE = `900 200px ${LETRA}, "Arial Narrow", sans-serif`;
const ENTRE_LETRAS = 0.012; // espaço mínimo entre letras, em parte da largura
const ALARGAR = 1.09; // quanto a linha curta pode alargar as letras
const DURACAO_LEITURA = 1.1;
const MARGEM = 10; // módulos claros dos dois lados, como o leitor exige
const RESPIRO = 0.1; // papel acima e abaixo das barras, em parte da altura
const CANTO = 10;
const JANELA = 0.3; // largura da janela do mouse, em parte do nome
const VAO = 6; // entre a janela e as letras
const BORDA = 8; // fundo livre dos lados do código, dentro da janela
const ENTRE_FALHAS = [5, 9]; // segundos de nome parado, sorteados entre os dois
const FAIXAS = 14; // em quantas faixas deitadas o nome se parte na falha
const DESVIO = 0.025; // quanto uma faixa pode sair do lugar, em parte da largura

// Os momentos da falha: quanto dura, quanto do nome vira código e quantas
// faixas saem do lugar. O código aparece uma vez só, para não piscar.
const FALHA = [
  { dura: 0.06, codigo: 0, tortas: 2 },
  { dura: 0.07, codigo: 0.4, tortas: 3 },
  { dura: 0.2, codigo: 1, tortas: 2 },
  { dura: 0.07, codigo: 0.4, tortas: 3 },
  { dura: 0.06, codigo: 0, tortas: 1 },
];

// A falha menor: só um pedaço do nome vira código, e tudo dura 0,3 segundo.
// "seguidas" é quantas faixas vizinhas viram código.
const FALHA_LEVE = [
  { dura: 0.04, seguidas: 0, tortas: 1, desvio: 0.01 },
  { dura: 0.05, seguidas: 2, tortas: 1, desvio: 0.01 },
  { dura: 0.12, seguidas: 4, tortas: 1, desvio: 0.01 },
  { dura: 0.05, seguidas: 2, tortas: 1, desvio: 0.01 },
  { dura: 0.04, seguidas: 0, tortas: 1, desvio: 0.01 },
];

const mistura = (a, b, t) => a + (b - a) * t;
const suave = (t) => t * t * (3 - 2 * t);
const sorteio = (de, ate) => mistura(de, ate, Math.random());

/**
 * Mede as linhas juntas, para o nome e o sobrenome saírem do mesmo tamanho.
 *
 * Todas usam a mesma altura de letra. Na largura, a linha mais comprida manda, e
 * a mais curta chega lá abrindo o espaço entre as letras, quase sem alargá-las.
 */
function medirLetras(ctx, textos, largura) {
  ctx.font = FONTE;
  const juntas = ctx.measureText(textos.join(''));
  const medidas = textos.map((texto) => {
    const m = ctx.measureText(texto);
    return { recuo: m.actualBoundingBoxLeft, natural: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
  });
  const livre = (i) => largura * (1 - ENTRE_LETRAS * (textos[i].length - 1));
  const base = Math.min(...medidas.map(({ natural }, i) => livre(i) / natural));
  return medidas.map(({ recuo, natural }, i) => {
    const escala = Math.min(base * ALARGAR, livre(i) / natural);
    return {
      recuo,
      escala,
      vao: (largura - natural * escala) / (textos[i].length - 1),
      subida: juntas.actualBoundingBoxAscent,
      alturaTotal: juntas.actualBoundingBoxAscent + juntas.actualBoundingBoxDescent,
    };
  });
}

/** Desenha a linha letra por letra, no tamanho medido acima. */
function desenharTexto(ctx, texto, { recuo, escala, vao, subida, alturaTotal }, altura) {
  ctx.save();
  ctx.font = FONTE;
  ctx.scale(escala, altura / alturaTotal);
  [...texto].forEach((letra, i) => {
    const x = ctx.measureText(texto.slice(0, i + 1)).width - ctx.measureText(letra).width;
    ctx.fillText(letra, recuo + x + (vao / escala) * i, subida);
  });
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

function montarLinha(texto, letras, { codigo, modulo, inicio }, largura, altura, densidade, cor) {
  // Uma cópia em tamanho de tela para medir e outra nítida para mostrar.
  const medida = document.createElement('canvas');
  medida.width = Math.ceil(largura);
  medida.height = Math.ceil(altura);
  const mctx = medida.getContext('2d', { willReadFrequently: true });
  desenharTexto(mctx, texto, letras, altura);
  const { data } = mctx.getImageData(0, 0, medida.width, medida.height);

  const nitida = document.createElement('canvas');
  nitida.width = Math.ceil(largura * densidade);
  nitida.height = Math.ceil(altura * densidade);
  const nctx = nitida.getContext('2d');
  nctx.scale(densidade, densidade);
  nctx.fillStyle = cor;
  desenharTexto(nctx, texto, letras, altura);

  const fatias = Array.from({ length: Math.ceil(largura / FATIA) }, (_, i) => {
    const x = i * FATIA;
    const coluna = Math.min(medida.width - 1, x + 1);
    return {
      x,
      barra: codigo[Math.floor((x + FATIA / 2 - inicio) / modulo)] ?? false,
      trechos: trechosDaColuna(data, medida.width, coluna, medida.height),
      agora: 0,
    };
  });
  return { nitida, fatias };
}

/** Sorteia o que cada faixa mostra num momento da falha. */
function sortearFaixas({ codigo = 0, seguidas = 0, tortas, desvio = DESVIO }, meio) {
  const faixas = Array.from({ length: FAIXAS }, () => ({
    codigo: Math.random() < codigo,
    desvio: 0,
  }));
  const primeira = meio - Math.floor(seguidas / 2);
  for (let i = primeira; i < primeira + seguidas; i++) faixas[i].codigo = true;
  for (let i = 0; i < tortas; i++) {
    faixas[Math.floor(Math.random() * FAIXAS)].desvio = sorteio(-desvio, desvio);
  }
  return faixas;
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

/** opcoes: luz() → x da luz dentro do canvas; falha: "sozinha" ou "mouse"; entre: [de, até] */
export async function iniciarNomeEmBarras(canvas, opcoes = {}) {
  const momentos = opcoes.leve ? FALHA_LEVE : FALHA;
  if (!canvas) return;
  const nome = canvas.dataset.nome;
  await document.fonts.load(`900 200px ${LETRA}`, nome).catch(() => {});

  let tela;
  let linhas = [];
  let alturaLinha = 0;
  let leitor = 0; // 0 a 1 durante a leitura
  let lendo = false;
  let mouse = null; // posição na horizontal
  const janela = { x: 0, abertura: 0 };
  let falha = null; // { momento, resta, faixas } enquanto o nome falha
  let codigo;
  let fundoDaJanela; // muda com o tema, para não sumir no fundo da página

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
    fundoDaJanela = getComputedStyle(canvas).getPropertyValue('--janela-do-codigo');
    codigo = medirCodigo(nome, tela.largura);
    const letras = medirLetras(tela.ctx, textos, tela.largura);
    linhas = textos.map((texto, i) => ({
      topo: i * (alturaLinha + vao),
      ...montarLinha(texto, letras[i], codigo, tela.largura, alturaLinha, tela.densidade, cor),
    }));
    tela.ctx.fillStyle = cor;
  }

  /** Um pedaço do código, de cantos redondos. As barras não saem do lugar. */
  function desenharEtiqueta(x, largura, fundo = papel, barra = tinta) {
    const { ctx, altura } = tela;
    const respiro = altura * RESPIRO;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, 0, largura, altura, Math.min(CANTO, largura / 2));
    ctx.clip();
    ctx.fillStyle = fundo;
    ctx.fillRect(x, 0, largura, altura);
    ctx.beginPath();
    ctx.rect(x + BORDA, 0, Math.max(0, largura - BORDA * 2), altura);
    ctx.clip();
    ctx.fillStyle = barra;
    desenharBarras(respiro, altura - respiro * 2);
    ctx.restore();
  }

  function desenharBarras(topo, alto) {
    const { codigo: barras, modulo, inicio } = codigo;
    for (let i = 0; i < barras.length; i++) {
      if (!barras[i]) continue;
      const comeco = i;
      while (barras[i + 1]) i++; // vizinhas viram um traço só, sem emenda
      tela.ctx.fillRect(inicio + comeco * modulo, topo, (i + 1 - comeco) * modulo, alto);
    }
  }

  function desenharLuz(x) {
    const { ctx, altura } = tela;
    ctx.save();
    ctx.shadowColor = luzDoLeitor;
    ctx.shadowBlur = 20;
    ctx.fillStyle = luzDoLeitor;
    ctx.fillRect(x - 1.5, 0, 3, altura);
    ctx.restore();
  }

  /** Abre a partir da luz, segue o mouse e fecha na luz. Devolve true se mexeu. */
  function desenharJanela(segundos) {
    const alvo = mouse === null ? 0 : 1;
    if (!alvo && !janela.abertura) return false;
    if (alvo) {
      // Ao entrar, a janela nasce no mouse em vez de vir de longe
      if (!janela.abertura) janela.x = mouse;
      janela.x = mistura(janela.x, mouse, 1 - Math.exp(-segundos * 18));
      if (Math.abs(mouse - janela.x) < 0.3) janela.x = mouse;
    }
    janela.abertura = mistura(janela.abertura, alvo, 1 - Math.exp(-segundos * 12));
    if (Math.abs(alvo - janela.abertura) < 0.01) janela.abertura = alvo;
    if (!janela.abertura) return false;

    const largura = tela.largura * JANELA * janela.abertura;
    // Nas pontas do nome a janela encosta e só a luz continua
    const x = Math.min(tela.largura - largura, Math.max(0, janela.x - largura / 2));
    // Recorta as letras em volta, para a janela não encostar nelas
    const { ctx, altura } = tela;
    const vao = VAO * janela.abertura;
    ctx.clearRect(x - vao, 0, largura + vao * 2, altura + 1);
    desenharEtiqueta(x, largura, fundoDaJanela, papel);
    desenharLuz(janela.x);
    return janela.abertura !== alvo || (alvo === 1 && janela.x !== mouse);
  }

  /** Redesenha as faixas que falham, por cima do nome pronto. */
  function desenharFalha(segundos) {
    falha.resta -= segundos;
    if (falha.resta <= 0) {
      const momento = falha.momento + 1;
      const { meio } = falha;
      falha = momentos[momento]
        ? { momento, meio, resta: momentos[momento].dura, faixas: sortearFaixas(momentos[momento], meio) }
        : null;
      canvas.dispatchEvent(new CustomEvent('falha', { detail: falha ? momento : -1 }));
    }
    if (!falha) return;

    const { ctx, largura, altura } = tela;
    // Em pontos inteiros, para não aparecer um fio entre as faixas
    const borda = (i) => Math.ceil((i * altura) / FAIXAS);
    falha.faixas.forEach((faixa, i) => {
      if (!faixa.codigo && !faixa.desvio) return;
      const topo = borda(i);
      const alto = borda(i + 1) - topo;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, topo, largura + 1, alto);
      ctx.clip();
      ctx.clearRect(0, topo, largura + 1, alto);
      ctx.translate(faixa.desvio * largura, 0);
      if (faixa.codigo) {
        // Sem a margem clara, para o código ir de ponta a ponta do nome
        ctx.scale(largura / (largura - codigo.inicio * 2), 1);
        ctx.translate(-codigo.inicio, 0);
        desenharBarras(topo, alto);
      } else {
        for (const linha of linhas) ctx.drawImage(linha.nitida, 0, linha.topo, largura, alturaLinha);
      }
      ctx.restore();
    });
  }

  function comecarFalha() {
    const meio = 2 + Math.floor(Math.random() * (FAIXAS - 4)); // onde o código aparece
    falha = { momento: 0, meio, resta: momentos[0].dura, faixas: sortearFaixas(momentos[0], meio) };
    canvas.dispatchEvent(new CustomEvent('falha', { detail: 0 }));
    laco.acordar();
  }

  /** A próxima falha espera a vez se o mouse está no nome ou a aba, escondida. */
  function marcarFalha() {
    setTimeout(() => {
      if (!lendo && mouse === null && !janela.abertura && !document.hidden && !menosMovimento()) {
        comecarFalha();
      }
      marcarFalha();
    }, sorteio(...(opcoes.entre ?? ENTRE_FALHAS)) * 1000);
  }

  function ler() {
    lendo = true;
    leitor = 0;
    laco.acordar();
  }

  function quadro(segundos) {
    if (lendo) {
      if (opcoes.luz) leitor = Math.min(1, Math.max(0, 1 - opcoes.luz() / tela.largura));
      else leitor = Math.min(1, leitor + segundos / DURACAO_LEITURA);
      if (leitor === 1) {
        lendo = false;
        canvas.dispatchEvent(new Event('leitura-terminou'));
      }
    }

    const { ctx, largura, altura, densidade } = tela;
    const ritmo = 1 - Math.exp(-segundos * 11);
    let mexendo = lendo;
    ctx.clearRect(0, 0, largura + 1, altura + 1);
    // Com a luz de fora, a leitura vem da direita para a esquerda
    const volta = lendo && Boolean(opcoes.luz);
    const luz = volta ? (1 - leitor) * largura : lendo ? suave(leitor) * largura : largura;
    if (lendo) {
      ctx.save();
      ctx.beginPath();
      if (volta) ctx.rect(0, 0, luz, altura);
      else ctx.rect(luz, 0, largura - luz, altura);
      ctx.clip();
      desenharEtiqueta(0, largura);
      ctx.restore();
    }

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
        if (volta && fatia.x < luz) continue;
        if (lendo && !volta && fatia.x > luz) break;
        fatia.agora = mistura(fatia.agora, 1, ritmo);
        if (fatia.agora > 0.996) fatia.agora = 1;
        else mexendo = true;

        if (fatia.agora === 1) {
          if (prontas < 0) prontas = fatia.x;
        } else {
          soltar(fatia.x);
          desenharFatia(ctx, fatia, topo, alturaLinha);
        }
      }
      soltar(volta ? largura : luz);
    }

    if (volta) mexendo = true;
    else if (lendo) desenharLuz(luz);
    else if (!falha && desenharJanela(segundos)) mexendo = true;
    if (falha) desenharFalha(segundos);
    return mexendo || falha !== null || (mouse !== null && !janela.abertura);
  }

  medir();
  // Se a fonte demorou, o nome já apareceu: entra pronto, sem sumir de novo
  const atrasado = !document.documentElement.classList.contains('abrindo');
  canvas.parentElement.classList.add('em-barras');
  document.documentElement.classList.remove('abrindo'); // antes-de-pintar.js escondeu o nome e a foto
  if (menosMovimento()) {
    laco.acordar();
  } else if (atrasado) {
    linhas.forEach(({ fatias }) => fatias.forEach((f) => (f.agora = 1)));
    laco.acordar();
    if (opcoes.falha !== 'mouse') marcarFalha();
  } else {
    // Um instante parado como código, para dar tempo de ver que é um.
    desenharEtiqueta(0, tela.largura);
    setTimeout(ler, opcoes.luz ? 0 : 650);
    if (opcoes.falha !== 'mouse') marcarFalha();
  }

  if (!menosMovimento()) {
    canvas.addEventListener('pointermove', (evento) => {
      if (evento.pointerType === 'touch') return;
      mouse = evento.clientX - canvas.getBoundingClientRect().left;
      if (opcoes.falha !== 'mouse') falha = null; // o mouse já mostra o código
      if (!lendo) laco.acordar();
    });
    if (opcoes.falha === 'mouse') {
      canvas.addEventListener('pointerenter', () => !lendo && !falha && comecarFalha());
    }
    canvas.addEventListener('pointerleave', () => {
      mouse = null;
      laco.acordar();
    });
  }

  document.addEventListener('tema-mudou', () => {
    medir();
    // Sem transição: as letras já estavam prontas, só mudam de cor
    if (!lendo) linhas.forEach(({ fatias }) => fatias.forEach((f) => (f.agora = 1)));
    laco.acordar();
  });

  let larguraAnterior = tela.largura;
  new ResizeObserver(() => {
    if (!canvas.clientWidth) return; // escondido, não há o que medir
    // No celular a barra do navegador muda só a altura da janela: ignora.
    if (Math.abs(canvas.clientWidth - larguraAnterior) < 1) return;
    larguraAnterior = canvas.clientWidth;
    lendo = false;
    falha = null;
    medir();
    linhas.forEach(({ fatias }) => fatias.forEach((f) => (f.agora = 1)));
    quadro(0); // já, para o nome não piscar enquanto a janela muda de tamanho
    laco.acordar();
  }).observe(canvas);
}
