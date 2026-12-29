import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { criar, menosMovimento } from '../nucleo/pagina.js';
import { modulos } from '../logica/codigo-de-barras.js';

/**
 * A foto da abertura, coberta por um código de barras até o leitor passar.
 *
 * Um canvas por cima da <img> desenha as tiras do código. Quando a luz passa,
 * as barras sobem e os espaços descem. A foto continua sendo uma imagem comum:
 * sem JavaScript, ou com menos movimento, ela só aparece.
 */
const CODIGO = 'EDUARDO KLITZKE';
const DURACAO_LEITURA = 0.9;
const ESPERA_MAXIMA = 3500; // se o nome não avisar, a foto se revela sozinha
const RAIO = 150;
const FORCA_DO_MOUSE = 0.15; // quanto as tiras voltam perto do mouse, de 0 a 1

const suave = (t) => t * t * (3 - 2 * t);

/** Junta os módulos iguais e vizinhos: cada tira é uma barra ou um espaço. */
function montarTiras() {
  const lista = modulos(CODIGO);
  const tiras = [];
  lista.forEach((barra, i) => {
    const ultima = tiras.at(-1);
    if (ultima?.barra === barra) ultima.fim = (i + 1) / lista.length;
    else tiras.push({ barra, inicio: i / lista.length, fim: (i + 1) / lista.length, aberta: 0 });
  });
  return tiras;
}

export function iniciarFotoEmBarras(moldura, nome) {
  if (!moldura || menosMovimento()) return;
  const canvas = criar('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  moldura.append(canvas);

  const estilo = getComputedStyle(document.documentElement);
  const tinta = estilo.getPropertyValue('--tinta');
  const laranja = estilo.getPropertyValue('--laranja');
  const tiras = montarTiras();
  let tela = ajustarCanvas(canvas);
  let estado = 'coberta'; // coberta, lendo ou aberta
  let leitor = 0;
  let mouse = null;
  let prazo = 0;

  const laco = criarLaco(canvas, quadro);

  function alvoDa(tira) {
    if (estado === 'coberta') return 0;
    const meio = (tira.inicio + tira.fim) / 2;
    if (estado === 'lendo') return meio <= suave(leitor) ? 1 : 0;
    if (mouse === null) return 1;
    const perto = 1 - suave(Math.min(1, Math.abs(meio * tela.largura - mouse) / RAIO));
    return 1 - perto * FORCA_DO_MOUSE;
  }

  function quadro(segundos) {
    if (estado === 'lendo') {
      leitor = Math.min(1, leitor + segundos / DURACAO_LEITURA);
      if (leitor === 1) estado = 'aberta';
    }
    const { ctx, largura, altura } = tela;
    const ritmo = 1 - Math.exp(-segundos * 9);
    let mexendo = estado === 'lendo';
    ctx.clearRect(0, 0, largura + 1, altura + 1);

    for (const tira of tiras) {
      const alvo = alvoDa(tira);
      tira.aberta += (alvo - tira.aberta) * ritmo;
      if (Math.abs(alvo - tira.aberta) < 0.003) tira.aberta = alvo;
      else mexendo = true;

      const h = altura * (1 - tira.aberta);
      if (h <= 0) continue;
      // Beiradas em pixel inteiro, para não abrir fresta entre as tiras
      const x = Math.round(tira.inicio * largura);
      ctx.fillStyle = tira.barra ? tinta : laranja;
      ctx.fillRect(x, tira.barra ? 0 : altura - h, Math.round(tira.fim * largura) - x, h);
    }

    if (estado === 'lendo') {
      ctx.save();
      ctx.shadowColor = ctx.fillStyle = '#fff';
      ctx.shadowBlur = 24;
      ctx.fillRect(suave(leitor) * largura - 1.5, 0, 3, altura);
      ctx.restore();
    }
    return mexendo;
  }

  function cobrir() {
    estado = 'coberta';
    clearTimeout(prazo);
    prazo = setTimeout(revelar, ESPERA_MAXIMA);
    laco.acordar();
  }

  function revelar() {
    if (estado !== 'coberta') return;
    clearTimeout(prazo);
    estado = 'lendo';
    leitor = 0;
    laco.acordar();
  }

  nome?.addEventListener('leitura-comecou', cobrir);
  nome?.addEventListener('leitura-terminou', revelar);

  moldura.addEventListener('pointermove', (evento) => {
    if (evento.pointerType === 'touch') return;
    mouse = evento.clientX - moldura.getBoundingClientRect().left;
    laco.acordar();
  });
  moldura.addEventListener('pointerleave', () => {
    mouse = null;
    laco.acordar();
  });

  new ResizeObserver(() => {
    tela = ajustarCanvas(canvas);
    quadro(0);
    laco.acordar();
  }).observe(moldura);

  cobrir();
}
