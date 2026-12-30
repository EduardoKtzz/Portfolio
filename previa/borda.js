import { ajustarCanvas } from '/assets/js/nucleo/canvas.js';
import { criar } from '/assets/js/nucleo/pagina.js';
import { modulos } from '/assets/js/logica/codigo-de-barras.js';

/**
 * A foto se desfaz em barras no lugar da onda. O canvas pinta os vãos com a cor
 * do fundo. A variação das barras vem do código de barras do nome.
 */
const mistura = (a, b, t) => a + (b - a) * t;
const FILEIRAS = 14;

/** O tamanho de cada barra do código: 1 a 4 módulos. */
function corridas(texto) {
  const lista = [];
  modulos(texto).forEach((cheio, i, todos) => {
    if (cheio && todos[i - 1]) lista[lista.length - 1]++;
    else if (cheio) lista.push(1);
  });
  return lista;
}

export function iniciarBorda(foto) {
  const canvas = criar('canvas', 'borda');
  canvas.setAttribute('aria-hidden', 'true');
  foto.append(canvas);
  const codigo = corridas('EDUARDO KLITZKE');
  let tela;

  /** forca de 0 a 1: quanto as fileiras saem do lugar e quanto a foto se desfaz a mais. */
  function desenhar(forca = 0, avanco = 0) {
    const { ctx, largura, altura } = tela;
    ctx.clearRect(0, 0, largura, altura);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--faixa-forte');
    if (matchMedia('(max-width: 56rem)').matches) descer(ctx, largura, altura, forca);
    else aoLado(ctx, largura, altura, forca, avanco);
  }

  function aoLado(ctx, largura, altura, forca, avanco) {
    const area = innerWidth * 0.14 * (1 + avanco);
    const barras = [];
    let x = largura - area;
    for (let i = 0; x < largura; i++) {
      const t = Math.min(1, (x - (largura - area)) / area);
      const jeito = 0.55 + codigo[i % codigo.length] * 0.2;
      const vao = Math.max(1.5, mistura(2, 17, t) * (1.35 - jeito * 0.4));
      barras.push([Math.round(x), Math.round(vao)]);
      x += vao + Math.min(22, Math.max(2, mistura(22, 2, t) * jeito));
    }
    const fileiras = forca ? FILEIRAS : 1;
    for (let f = 0; f < fileiras; f++) {
      const topo = Math.floor((f * altura) / fileiras);
      const alto = Math.ceil(((f + 1) * altura) / fileiras) - topo;
      const desvio = Math.random() < 0.45 ? Math.round((Math.random() - 0.5) * 90 * forca) : 0;
      for (const [bx, vao] of barras) ctx.fillRect(bx + desvio, topo, vao, alto);
      if (desvio < 0) ctx.fillRect(largura + desvio, topo, -desvio, alto);
    }
  }

  function descer(ctx, largura, altura, forca) {
    const topo = altura - 90;
    let x = 0;
    for (let i = 0; x < largura; i++) {
      const barra = 3 + codigo[i % codigo.length] * 3;
      const comprimento = 24 + ((codigo[(i * 7 + 3) % codigo.length] * 23 + i * 31) % 67);
      const vai = Math.max(0, Math.min(90, comprimento + (Math.random() - 0.5) * 60 * forca));
      ctx.fillRect(x, topo + vai, barra + 0.5, 90 - vai + 1);
      ctx.fillRect(x + barra, topo, 3 + codigo[(i + 5) % codigo.length], 91);
      x += barra + 3 + codigo[(i + 5) % codigo.length];
    }
  }

  function medir() {
    tela = ajustarCanvas(canvas);
    desenhar();
  }
  medir();
  new ResizeObserver(medir).observe(foto);
  document.addEventListener('tema-mudou', () => desenhar());

  return {
    /** Falha junto com o nome: um desenho novo a cada momento. */
    falhar(momento) {
      if (momento < 0) desenhar();
      else desenhar(momento === 2 ? 0.6 : 0.3, momento === 2 ? 0.15 : 0);
    },
    /** Treme quando a luz passa e assenta em 1 segundo. */
    tremer() {
      const comeco = performance.now();
      const passo = setInterval(() => {
        const t = (performance.now() - comeco) / 1000;
        if (t < 1) desenhar(0.7 * (1 - t));
        else {
          clearInterval(passo);
          desenhar();
        }
      }, 80);
    },
  };
}
