import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { criar, menosMovimento } from '../nucleo/pagina.js';
import { modulos } from '../logica/codigo-de-barras.js';

/**
 * O mouse imprime uma fita de código de barras por onde passa na abertura.
 *
 * As barras são as do Code 128 do nome, na ordem e na grossura certas, só que
 * deitadas ao longo do caminho. Cada uma nasce vermelha, como se a luz do
 * leitor estivesse nela, e depois encolhe até sumir. Quanto mais rápido o
 * mouse, mais alta a fita.
 *
 * O canvas fica por cima da foto e por trás dos textos. Em cima do nome a fita
 * para, porque ali o mouse já abre a janela do código.
 * Medidas em pixels da tela e tempos em segundos.
 */
const MODULO = 3; // a barra mais fina
const INTERVALO = 8; // módulos claros entre um código e o próximo
const ALTURA_MINIMA = 16;
const ALTURA_MAXIMA = 52;
const VELOCIDADE_MAXIMA = 1600; // pixels por segundo, onde a altura para de crescer
const PRESSA = 20; // o quanto a fita corre atrás do mouse
const NASCER = 0.05;
const ACESA = 0.045; // tempo com a cor da luz: só a ponta da fita
const INTEIRA = 0.22; // depois disso começa a encolher
const VIDA = 0.85;

const meio = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
/** O ponto na fração `t` da curva que sai de `a`, puxa para `b` e chega em `c`. */
const naCurva = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
const suave = (t) => t * t * (3 - 2 * t);

export function iniciarRastroDeBarras(area, nome) {
  if (!area || !nome || menosMovimento()) return;
  const canvas = criar('canvas', 'abertura__rastro');
  canvas.setAttribute('aria-hidden', 'true');
  area.append(canvas);

  const codigo = [...modulos(nome.dataset.nome), ...Array(INTERVALO).fill(false)];
  const luzDoLeitor = getComputedStyle(document.documentElement).getPropertyValue('--laser');
  let tela;
  let cor;
  let barras = [];
  let mouse = null; // para onde a fita vai
  let ponta = null; // onde ela está
  let ultimoMeio = null;
  let altura = ALTURA_MINIMA;
  let sobra = 0; // caminho andado desde o último módulo
  let posicao = 0; // módulo do código que sai agora
  let grossura = 0; // módulos da barra que ainda está saindo

  const laco = criarLaco(canvas, quadro);

  function medir() {
    tela = ajustarCanvas(canvas);
    cor = getComputedStyle(canvas).color;
  }

  /** Solta os módulos que cabem entre dois pontos bem próximos. */
  function imprimir(de, ate) {
    const distancia = Math.hypot(ate.x - de.x, ate.y - de.y);
    if (!distancia) return;
    const angulo = Math.atan2(ate.y - de.y, ate.x - de.x);
    sobra += distancia;
    while (sobra >= MODULO) {
      sobra -= MODULO;
      if (codigo[posicao]) grossura++;
      else if (grossura) {
        // A barra acabou no módulo anterior: o centro dela ficou para trás
        const recuo = sobra + MODULO + (grossura * MODULO) / 2;
        barras.push({
          x: ate.x - Math.cos(angulo) * recuo,
          y: ate.y - Math.sin(angulo) * recuo,
          angulo,
          largura: grossura * MODULO,
          altura,
          idade: 0,
        });
        grossura = 0;
      }
      posicao = (posicao + 1) % codigo.length;
    }
  }

  /** Leva a ponta na direção do mouse, em curva e não em linha quebrada. */
  function andar(segundos) {
    const antes = ponta;
    const parte = 1 - Math.exp(-segundos * PRESSA);
    ponta = { x: antes.x + (mouse.x - antes.x) * parte, y: antes.y + (mouse.y - antes.y) * parte };
    const andou = Math.hypot(ponta.x - antes.x, ponta.y - antes.y);
    if (andou < 0.05) return false;

    const ritmo = Math.min(1, andou / Math.max(segundos, 0.001) / VELOCIDADE_MAXIMA);
    altura += (ALTURA_MINIMA + (ALTURA_MAXIMA - ALTURA_MINIMA) * ritmo - altura) * 0.25;

    const fim = meio(antes, ponta);
    const passos = Math.max(1, Math.ceil(andou / MODULO));
    let de = ultimoMeio;
    for (let i = 1; i <= passos; i++) {
      const t = i / passos;
      const ate = {
        x: naCurva(ultimoMeio.x, antes.x, fim.x, t),
        y: naCurva(ultimoMeio.y, antes.y, fim.y, t),
      };
      imprimir(de, ate);
      de = ate;
    }
    ultimoMeio = fim;
    return true;
  }

  function quadro(segundos) {
    const { ctx, densidade } = tela;
    ctx.clearRect(0, 0, tela.largura + 1, tela.altura + 1);
    const andando = mouse && segundos ? andar(segundos) : false;

    for (const barra of barras) {
      barra.idade += segundos;
      const { x, y, angulo, largura, idade } = barra;
      if (idade >= VIDA) continue;
      const nasceu = Math.min(1, idade / NASCER);
      const sumiu = Math.max(0, (idade - INTEIRA) / (VIDA - INTEIRA));
      const alta = barra.altura * nasceu * (1 - suave(sumiu));
      const cos = Math.cos(angulo) * densidade;
      const sen = Math.sin(angulo) * densidade;
      ctx.setTransform(cos, sen, -sen, cos, x * densidade, y * densidade);
      ctx.fillStyle = idade < ACESA ? luzDoLeitor : cor;
      ctx.fillRect(-largura / 2, -alta / 2, largura, alta);
    }
    ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
    barras = barras.filter((barra) => barra.idade < VIDA);
    return andando || barras.length > 0;
  }

  function parar() {
    mouse = ponta = null;
    grossura = 0;
  }

  area.addEventListener('pointermove', (evento) => {
    // O dedo rola a página, e em cima do nome já há outro efeito
    if (evento.pointerType === 'touch' || nome.contains(evento.target)) return parar();
    const caixa = area.getBoundingClientRect();
    mouse = { x: evento.clientX - caixa.left, y: evento.clientY - caixa.top };
    if (!ponta) {
      // Ao entrar, a fita começa no mouse em vez de vir de longe
      ponta = ultimoMeio = mouse;
      altura = ALTURA_MINIMA;
    }
    laco.acordar();
  });
  area.addEventListener('pointerleave', parar);
  document.addEventListener('tema-mudou', medir);

  new ResizeObserver(() => {
    if (canvas.clientWidth) medir();
  }).observe(area);
  medir();
}
