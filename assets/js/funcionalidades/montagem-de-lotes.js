import { busca, buscaTodos, criar, menosMovimento } from '../nucleo/pagina.js';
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
    papel.append(
      criar('strong', '', String(numero)),
      criar('span', '', loja),
      criar('span', '', `${frete}, ${itens} ${itens === 1 ? 'item' : 'itens'}`),
    );
    return papel;
  }

  function grupo(nome, pedidos, classe = '') {
    const caixa = criar('div', `lote ${classe}`);
    const itens = criar('ul', 'lote__pedidos');
    itens.append(...pedidos.map((p) => papeis.get(p.numero)));
    caixa.append(criar('h3', 'lote__nome', nome), itens);
    return caixa;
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
    mudarMesa(grupo('Pedidos do dia', PEDIDOS, 'lote--solto'));
    aviso.textContent = 'Doze pedidos chegaram misturados.';
    botaoMontar.textContent = 'Montar lotes';
    botaoImprimir.disabled = true;
  }

  function montar() {
    const resultado = montarLotes(PEDIDOS);
    lotes = resultado.lotes;
    mudarMesa(
      ...lotes.map((l) => grupo(l.nome, l.pedidos)),
      grupo('Sem lote, mais de um item', resultado.avulsos, 'lote--avulso'),
    );
    aviso.textContent = `${lotes.length} lotes montados, por loja e frete.`;
    botaoMontar.textContent = 'Espalhar de novo';
    botaoImprimir.disabled = false;
  }

  function imprimir() {
    const novos = fila.imprimir(lotes.flatMap((l) => l.pedidos));
    if (!novos.length) {
      aviso.textContent = 'Nada a imprimir: esses pedidos já saíram.';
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
    aviso.textContent = `${novos.length} pedidos impressos. Tente imprimir de novo.`;
  }

  botaoMontar.addEventListener('click', () => (lotes ? espalhar() : montar()));
  botaoImprimir.addEventListener('click', imprimir);
  espalhar();
}
