import { ajustarCanvas, criarLaco } from '../nucleo/canvas.js';
import { escrever } from '../nucleo/idioma.js';
import { busca, criar } from '../nucleo/pagina.js';
import { DOCA, GALPAO, distancia, escrever as escreverEndereco, ler, ordenarRota, trajeto } from '../logica/endereco.js';

/**
 * Mapa 3D do galpão com a rota de separação.
 *
 * As estantes são caixas projetadas à mão num canvas 2D, sem biblioteca: são
 * poucas, e assim a página não carrega um motor 3D inteiro.
 * Arrastar gira o mapa. A lista e os botões ao lado fazem tudo sem o mouse.
 */
const PEDIDO = ['R05-P010-N03', 'R01-P003-N01', 'R04-P011-N02', 'R01-P009-N04', 'R03-P002-N02', 'R05-P004-N01'].map(ler);

const RUA = 3; // distância entre uma rua e a seguinte
const NIVEL = 0.85; // altura de cada prateleira
const INCLINACAO = 0.72;
const VELOCIDADE = 13; // unidades por segundo

const COR = {
  chao: '#2b2e36',
  topo: '#737885',
  lado: '#4b4f5a',
  frente: '#5d616d',
  fresta: '#22242a',
  alvo: '#ee6833',
  alvoEscuro: '#c44d1c',
  feito: '#fbfbf9',
  feitoEscuro: '#c3c8cb',
  rota: '#ee6833',
};

const noChao = ({ rua, predio }) => ({ x: predio - 0.5, y: (rua - 1) * RUA + 1.9 });
const chave = ({ rua, predio, nivel }) => `${rua}-${predio}-${nivel}`;

export function iniciarMapa(secao) {
  if (!secao) return;
  const canvas = busca('canvas', secao);
  const lista = busca('.rota__lista', secao);
  const aviso = busca('.rota__aviso', secao);
  const botao = busca('[data-bipar]', secao);
  const opcoes = [...secao.querySelectorAll('input[name="ordem"]')];

  let tela;
  let escala = 1;
  let giro = -0.62;
  let ordem = [];
  let feitos = 0;
  let pessoa = noChao(DOCA);
  let caminho = []; // pontos que faltam até o próximo endereço
  let andando = false;

  const laco = criarLaco(canvas, quadro);

  // ---------- Projeção ----------
  const centro = { x: GALPAO.predios / 2, y: ((GALPAO.ruas - 1) * RUA + 1) / 2 };

  function girar(x, y) {
    const dx = x - centro.x;
    const dy = y - centro.y;
    return [dx * Math.cos(giro) - dy * Math.sin(giro), dx * Math.sin(giro) + dy * Math.cos(giro)];
  }

  function projetar(x, y, z = 0) {
    const [rx, ry] = girar(x, y);
    return [
      tela.largura / 2 + rx * escala,
      tela.altura / 2 + 1.2 * escala + (ry * Math.sin(INCLINACAO) - z * Math.cos(INCLINACAO)) * escala,
    ];
  }

  function poligono(pontos, cor) {
    const { ctx } = tela;
    ctx.beginPath();
    pontos.forEach(([x, y, z], i) => ctx[i ? 'lineTo' : 'moveTo'](...projetar(x, y, z)));
    ctx.closePath();
    ctx.fillStyle = cor;
    ctx.fill();
  }

  // ---------- Desenho ----------
  function desenharEstante(rua, predio, marcas) {
    const x0 = predio - 1 + 0.04;
    const x1 = predio - 0.04;
    const y0 = (rua - 1) * RUA;
    const y1 = y0 + 1;
    // Só as duas laterais viradas para quem olha
    const ladoX = Math.sin(giro) > 0 ? x1 : x0;
    const ladoY = Math.cos(giro) > 0 ? y1 : y0;

    for (let nivel = 1; nivel <= GALPAO.niveis; nivel++) {
      const z0 = (nivel - 1) * NIVEL + 0.06;
      const z1 = nivel * NIVEL;
      const marca = marcas.get(chave({ rua, predio, nivel }));
      const frente = marca ? COR[marca] : COR.frente;
      const lado = marca ? COR[`${marca}Escuro`] : COR.lado;
      poligono([[ladoX, y0, z0], [ladoX, y1, z0], [ladoX, y1, z1], [ladoX, y0, z1]], lado);
      poligono([[x0, ladoY, z0], [x1, ladoY, z0], [x1, ladoY, z1], [x0, ladoY, z1]], frente);
      if (nivel === GALPAO.niveis) {
        poligono([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], marca ? COR[marca] : COR.topo);
      }
    }
  }

  function desenharCaminho(pontos, opacidade) {
    if (pontos.length < 2) return;
    const { ctx } = tela;
    ctx.save();
    ctx.globalAlpha = opacidade;
    ctx.strokeStyle = COR.rota;
    ctx.lineWidth = Math.max(2.5, escala * 0.16);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    pontos.forEach(({ x, y }, i) => ctx[i ? 'lineTo' : 'moveTo'](...projetar(x, y)));
    ctx.stroke();
    ctx.restore();
  }

  function desenharPino(endereco, numero, feito) {
    const { ctx } = tela;
    const x = endereco.predio - 0.5;
    const y = (endereco.rua - 1) * RUA + 0.5;
    const [bx, by] = projetar(x, y, endereco.nivel * NIVEL);
    const [tx, ty] = projetar(x, y, GALPAO.niveis * NIVEL + 1.3);
    const raio = Math.max(11, escala * 0.5);
    ctx.strokeStyle = feito ? COR.feito : COR.alvo;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx, ty, raio, 0, Math.PI * 2);
    ctx.fillStyle = feito ? COR.feito : COR.alvo;
    ctx.fill();
    ctx.fillStyle = COR.fresta;
    ctx.font = `800 ${raio * 1.35}px "Sofia Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numero, tx, ty + raio * 0.08);
  }

  function desenhar() {
    const { ctx, largura, altura } = tela;
    ctx.clearRect(0, 0, largura + 1, altura + 1);
    const fim = (GALPAO.ruas - 1) * RUA + 3;
    poligono([[-1.6, -1, 0], [GALPAO.predios + 1.6, -1, 0], [GALPAO.predios + 1.6, fim, 0], [-1.6, fim, 0]], COR.chao);

    // O que falta da rota, a partir de onde a pessoa está
    let atual = feitos ? ordem[feitos - 1] : DOCA;
    const falta = [pessoa, ...caminho];
    ordem.slice(feitos + (andando ? 1 : 0)).forEach((proximo, i) => {
      if (andando && i === 0) atual = ordem[feitos];
      falta.push(...trajeto(atual, proximo).map(noChao));
      atual = proximo;
    });
    desenharCaminho(falta, 1);

    const marcas = new Map(ordem.map((e, i) => [chave(e), i < feitos ? 'feito' : 'alvo']));
    const estantes = [];
    for (let rua = 1; rua <= GALPAO.ruas; rua++) {
      for (let predio = 1; predio <= GALPAO.predios; predio++) {
        estantes.push({ rua, predio, longe: girar(predio - 0.5, (rua - 1) * RUA + 0.5)[1] });
      }
    }
    estantes.sort((a, b) => a.longe - b.longe); // de trás para a frente
    estantes.forEach(({ rua, predio }) => desenharEstante(rua, predio, marcas));

    desenharCaminho(falta, 0.3); // a rota ainda se vê por trás das estantes
    ordem.forEach((e, i) => desenharPino(e, i + 1, i < feitos));

    const [px, py] = projetar(pessoa.x, pessoa.y, 0.4);
    ctx.beginPath();
    ctx.arc(px, py, Math.max(7, escala * 0.36), 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = COR.fresta;
    ctx.stroke();
  }

  function quadro(segundos) {
    let sobra = VELOCIDADE * segundos;
    while (caminho.length && sobra > 0) {
      const alvo = caminho[0];
      const dx = alvo.x - pessoa.x;
      const dy = alvo.y - pessoa.y;
      const trecho = Math.hypot(dx, dy);
      if (trecho <= sobra) {
        pessoa = alvo;
        caminho.shift();
        sobra -= trecho;
      } else {
        pessoa = { x: pessoa.x + (dx / trecho) * sobra, y: pessoa.y + (dy / trecho) * sobra };
        sobra = 0;
      }
    }
    if (andando && !caminho.length) chegar();
    desenhar();
    return andando;
  }

  // ---------- Lista e botões ----------
  function atualizarLista() {
    [...lista.children].forEach((item, i) => {
      item.classList.toggle('feito', i < feitos);
      if (i === feitos) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    botao.disabled = andando;
    if (feitos === ordem.length) escrever(botao, 'Recomeçar');
    else escrever(botao, 'Bipar o próximo');
  }

  function chegar() {
    andando = false;
    feitos++;
    atualizarLista();
    if (feitos === ordem.length) escrever(aviso, 'Pedido separado em {passos} passos.', { passos: distancia(ordem) });
    else escrever(aviso, '{endereco} conferido.', { endereco: escreverEndereco(ordem[feitos - 1]) });
  }

  function recomecar() {
    const naRota = opcoes.find((o) => o.checked)?.value === 'rota';
    ordem = naRota ? ordenarRota(PEDIDO) : PEDIDO;
    feitos = 0;
    andando = false;
    caminho = [];
    pessoa = noChao(DOCA);
    lista.replaceChildren(...ordem.map((e) => criar('li', '', escreverEndereco(e))));
    const outra = distancia(PEDIDO);
    const rota = distancia(ordenarRota(PEDIDO));
    if (naRota) escrever(aviso, 'Esta rota tem {rota} passos. Na ordem do pedido seriam {outra}.', { rota, outra });
    else escrever(aviso, 'Nesta ordem são {outra} passos. Pela rota seriam {rota}.', { rota, outra });
    atualizarLista();
    laco.acordar();
  }

  botao.addEventListener('click', () => {
    if (feitos === ordem.length) return recomecar();
    const de = feitos ? ordem[feitos - 1] : DOCA;
    caminho = trajeto(de, ordem[feitos]).map(noChao);
    andando = true;
    atualizarLista();
    laco.acordar();
  });
  opcoes.forEach((opcao) => opcao.addEventListener('change', recomecar));

  let arrasto = null;
  canvas.addEventListener('pointerdown', (e) => {
    arrasto = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (arrasto === null) return;
    giro += (e.clientX - arrasto) * 0.008;
    arrasto = e.clientX;
    laco.acordar();
  });
  ['pointerup', 'pointercancel'].forEach((tipo) => canvas.addEventListener(tipo, () => (arrasto = null)));

  new ResizeObserver(() => {
    tela = ajustarCanvas(canvas);
    escala = Math.min(tela.largura / 24.6, tela.altura / 19);
    laco.acordar();
  }).observe(canvas);

  tela = ajustarCanvas(canvas);
  recomecar();
}
