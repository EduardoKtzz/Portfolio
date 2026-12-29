import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { criar, menosMovimento } from '../nucleo/pagina.js';

/**
 * O mouse esquenta a página, e ela marca como papel de impressora térmica.
 *
 * Uma malha fina cobre a abertura inteira. Cada ponto guarda o seu calor: sobe
 * quando o mouse passa perto e esfria sozinho. Onde há calor aparece um
 * risquinho deitado, e vizinhos quentes se juntam numa linha, como na etiqueta
 * que sai da impressora. Cada ponto também tem uma falha sorteada, que deixa a
 * marca irregular e faz ela sumir aos pedaços.
 *
 * O canvas fica por cima da foto e por trás dos textos. As cores vêm do CSS.
 * Em cima do nome nada esquenta, porque ali o mouse já abre a janela do código.
 * Medidas em pixels da tela e tempos em segundos.
 */
const PONTO = 5; // distância entre um ponto da malha e o próximo
const RAIO = 70; // até onde o calor do mouse chega
const VELOCIDADE_CHEIA = 260; // pixels por segundo; mais devagar, esquenta menos
const ESFRIAR = 1.6; // quanto maior, mais rápido some
const FRIO = 0.02; // abaixo disso o ponto apaga
const MANCHA = 5; // tamanho das falhas grandes, em pontos

const suave = (t) => t * t * (3 - 2 * t);
const limitar = (valor) => Math.max(0, Math.min(1, valor));

/** Manchas macias, como a textura do papel: devolve uma função de 0 a 1. */
function sortearManchas() {
  const LADO = 64;
  const sorteio = Float32Array.from({ length: LADO * LADO }, Math.random);
  const em = (x, y) => sorteio[(y % LADO) * LADO + (x % LADO)];
  return (x, y) => {
    const [x0, y0] = [Math.floor(x), Math.floor(y)];
    const [a, b] = [suave(x - x0), suave(y - y0)];
    const cima = em(x0, y0) * (1 - a) + em(x0 + 1, y0) * a;
    const baixo = em(x0, y0 + 1) * (1 - a) + em(x0 + 1, y0 + 1) * a;
    return cima * (1 - b) + baixo * b;
  };
}

export function iniciarRastroTermico(area, foto, nome) {
  if (!area || !foto || menosMovimento()) return;
  const canvas = criar('canvas', 'abertura__rastro');
  canvas.setAttribute('aria-hidden', 'true');
  area.append(canvas);

  const mancha = sortearManchas();
  const estilo = getComputedStyle(canvas);
  let tela;
  let colunas = 0;
  let linhas = 0;
  let calor; // de cada ponto, de 0 a 1
  let falha;
  let naFoto;
  let mouse = null;
  let ultimo = 0; // hora do último movimento

  const laco = criarLaco(canvas, quadro);

  /** Os pontos que ficam sobre a foto. A borda é o meio da onda. */
  function acharFoto() {
    const a = area.getBoundingClientRect();
    const f = foto.getBoundingClientRect();
    const onda = getComputedStyle(foto, '::after');
    const deLado = f.right < a.right - 1; // no celular a foto fica em cima
    const direita = f.right - a.left - (deLado ? parseFloat(onda.width) / 2 : 0);
    const embaixo = f.bottom - a.top - (deLado ? 0 : parseFloat(onda.height) / 2);
    return (x, y) => x < direita && y < embaixo;
  }

  function medir() {
    tela = ajustarCanvas(canvas);
    colunas = Math.ceil(tela.largura / PONTO);
    linhas = Math.ceil(tela.altura / PONTO);
    const dentroDaFoto = acharFoto();
    calor = new Float32Array(colunas * linhas);
    falha = new Float32Array(calor.length);
    naFoto = new Uint8Array(calor.length);
    for (let i = 0; i < calor.length; i++) {
      const coluna = i % colunas;
      const linha = (i - coluna) / colunas;
      falha[i] = mancha(coluna / MANCHA, linha / MANCHA) * 0.62 + Math.random() * 0.5;
      naFoto[i] = dentroDaFoto(coluna * PONTO, linha * PONTO) ? 1 : 0;
    }
  }

  /** Esquenta os pontos em volta de x, y. */
  function esquentar(x, y, forca) {
    const inicio = (centro) => Math.max(0, Math.floor((centro - RAIO) / PONTO));
    const fim = (centro, total) => Math.min(total - 1, Math.floor((centro + RAIO) / PONTO));
    for (let l = inicio(y); l <= fim(y, linhas); l++) {
      for (let c = inicio(x); c <= fim(x, colunas); c++) {
        const distancia = Math.hypot(c * PONTO - x, l * PONTO - y) / RAIO;
        if (distancia >= 1) continue;
        const i = l * colunas + c;
        calor[i] = Math.max(calor[i], (1 - distancia * distancia) * forca);
      }
    }
  }

  function quadro(segundos) {
    const { ctx, largura, altura } = tela;
    const resta = Math.exp(-segundos * ESFRIAR);
    const marcas = [new Path2D(), new Path2D()]; // no fundo e na foto
    let quente = false;

    for (let i = 0; i < calor.length; i++) {
      if (!calor[i]) continue;
      calor[i] *= resta;
      if (calor[i] < FRIO) {
        calor[i] = 0;
        continue;
      }
      quente = true;
      const tinta = limitar((calor[i] * 1.15 - falha[i]) * 1.8);
      if (tinta < 0.04) continue;
      const coluna = i % colunas;
      const grossura = PONTO * 0.42 * Math.min(1, tinta * 1.5);
      const y = ((i - coluna) / colunas) * PONTO + (PONTO - grossura) / 2;
      // Com bastante tinta o risco encosta no vizinho e vira linha
      marcas[naFoto[i]].rect(coluna * PONTO, y, PONTO * Math.min(1, 0.35 + tinta), grossura);
    }

    ctx.clearRect(0, 0, largura + 1, altura + 1);
    ctx.fillStyle = estilo.getPropertyValue('--marca-no-fundo');
    ctx.fill(marcas[0]);
    ctx.fillStyle = estilo.getPropertyValue('--marca-na-foto');
    ctx.fill(marcas[1]);
    return quente;
  }

  area.addEventListener('pointermove', (evento) => {
    // O dedo rola a página, e em cima do nome já há outro efeito
    if (evento.pointerType === 'touch' || nome?.contains(evento.target)) {
      mouse = null;
      return;
    }
    const caixa = area.getBoundingClientRect();
    const agora = { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
    const antes = mouse ?? agora;
    const andou = Math.hypot(agora.x - antes.x, agora.y - antes.y);
    const segundos = Math.max(0.004, (evento.timeStamp - ultimo) / 1000);
    const forca = limitar(andou / segundos / VELOCIDADE_CHEIA);
    // Num movimento rápido o navegador pula pedaços do caminho: preenche
    const passos = Math.max(1, Math.ceil(andou / (RAIO / 3)));
    for (let i = 1; i <= passos; i++) {
      const parte = i / passos;
      esquentar(antes.x + (agora.x - antes.x) * parte, antes.y + (agora.y - antes.y) * parte, forca);
    }
    mouse = agora;
    ultimo = evento.timeStamp;
    laco.acordar();
  });
  area.addEventListener('pointerleave', () => {
    mouse = null;
  });

  new ResizeObserver(() => {
    if (canvas.clientWidth) medir();
  }).observe(area);
  medir();
}
