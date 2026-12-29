import { busca, buscaTodos, criar, menosMovimento } from '../nucleo/pagina.js';
import { escrever, t } from '../nucleo/idioma.js';
import { PEDIDOS, criarFila, montarLotes } from '../logica/lotes.js';

/**
 * Doze pedidos soltos viram lotes, e os lotes são impressos uma vez só.
 *
 * A animação é a técnica FLIP: anota onde cada pedido estava, muda a página de
 * uma vez e anima cada um do lugar antigo até o novo.
 */
export function iniciarLotes(secao) {
  if (!secao) return;
  const mesa = busca('.mesa', secao);
  const aviso = busca('.lotes__aviso', secao);
  const botaoMontar = busca('[data-montar]', secao);
  const botaoImprimir = busca('[data-imprimir]', secao);

  const papeis = new Map(PEDIDOS.map((pedido) => [pedido.numero, criarPapel(pedido)]));
  let fila = criarFila();
  let lotes = null;

  function criarPapel({ numero, loja, frete, itens }) {
    const papel = criar('li', 'pedido');
    const envio = criar('span');
    if (itens === 1) escrever(envio, '{frete}, {itens} item', () => ({ frete: t(frete), itens }));
    else escrever(envio, '{frete}, {itens} itens', () => ({ frete: t(frete), itens }));
    papel.append(criar('strong', '', String(numero)), criar('span', '', loja), envio);
    return papel;
  }

  function grupo(titulo, pedidos, classe = '') {
    const caixa = criar('div', `lote ${classe}`);
    const itens = criar('ul', 'lote__pedidos');
    itens.append(...pedidos.map((p) => papeis.get(p.numero)));
    titulo.className = 'lote__nome';
    caixa.append(titulo, itens);
    return caixa;
  }

  /** Pedidos do mesmo lote têm a mesma loja e o mesmo frete. */
  function tituloDoLote([{ loja, frete }]) {
    const titulo = criar('h3');
    escrever(titulo, '{loja}, {frete}', () => ({ loja, frete: t(frete).toLowerCase() }));
    return titulo;
  }

  function mudarMesa(...grupos) {
    const antes = new Map([...papeis].map(([n, papel]) => [n, papel.getBoundingClientRect()]));
    mesa.replaceChildren(...grupos);
    if (menosMovimento()) return;
    let i = 0;
    for (const [numero, papel] of papeis) {
      const de = antes.get(numero);
      const para = papel.getBoundingClientRect();
      if (!de.width) continue;
      papel.animate(
        [{ transform: `translate(${de.left - para.left}px, ${de.top - para.top}px)` }, { transform: 'none' }],
        { duration: 650, delay: i++ * 28, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
      );
    }
  }

  function espalhar() {
    fila = criarFila();
    lotes = null;
    papeis.forEach((papel) => papel.classList.remove('impresso'));
    const titulo = criar('h3');
    escrever(titulo, 'Pedidos do dia');
    mudarMesa(grupo(titulo, PEDIDOS, 'lote--solto'));
    escrever(aviso, 'Doze pedidos chegaram misturados.');
    escrever(botaoMontar, 'Montar lotes');
    botaoImprimir.disabled = true;
  }

  function montar() {
    const resultado = montarLotes(PEDIDOS);
    lotes = resultado.lotes;
    const semLote = criar('h3');
    escrever(semLote, 'Sem lote, mais de um item');
    mudarMesa(
      ...lotes.map((l) => grupo(tituloDoLote(l.pedidos), l.pedidos)),
      grupo(semLote, resultado.avulsos, 'lote--avulso'),
    );
    escrever(aviso, '{total} lotes montados, por loja e frete.', { total: lotes.length });
    escrever(botaoMontar, 'Espalhar de novo');
    botaoImprimir.disabled = false;
  }

  function imprimir() {
    const novos = fila.imprimir(lotes.flatMap((l) => l.pedidos));
    if (!novos.length) {
      escrever(aviso, 'Nada a imprimir: esses pedidos já saíram.');
      buscaTodos('.impresso', mesa).forEach((papel) => {
        if (!menosMovimento()) papel.animate([{ rotate: '0deg' }, { rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 260);
      });
      return;
    }
    novos.forEach((pedido, i) => {
      const papel = papeis.get(pedido.numero);
      papel.style.setProperty('--vez', i);
      papel.classList.add('impresso');
    });
    escrever(aviso, '{total} pedidos impressos. Tente imprimir de novo.', { total: novos.length });
  }

  botaoMontar.addEventListener('click', () => (lotes ? espalhar() : montar()));
  botaoImprimir.addEventListener('click', imprimir);
  espalhar();
}
