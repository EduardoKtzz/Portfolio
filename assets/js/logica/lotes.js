/**
 * Lotes de separação: pedidos iguais no caminho saem juntos.
 *
 * Só entra em lote o pedido de um item com quantidade 1. Os outros seguem
 * sozinhos, porque precisam ser montados numa caixa.
 */

export const PEDIDOS = [
  { numero: 3101, loja: 'Mercado Livre', frete: 'Expresso', itens: 1 },
  { numero: 3102, loja: 'Shopee', frete: 'Padrão', itens: 1 },
  { numero: 3103, loja: 'Amazon', frete: 'Expresso', itens: 1 },
  { numero: 3104, loja: 'Shopee', frete: 'Padrão', itens: 3 },
  { numero: 3105, loja: 'Mercado Livre', frete: 'Expresso', itens: 1 },
  { numero: 3106, loja: 'Amazon', frete: 'Expresso', itens: 1 },
  { numero: 3107, loja: 'Shopee', frete: 'Padrão', itens: 1 },
  { numero: 3108, loja: 'Mercado Livre', frete: 'Padrão', itens: 1 },
  { numero: 3109, loja: 'Shopee', frete: 'Padrão', itens: 1 },
  { numero: 3110, loja: 'Mercado Livre', frete: 'Expresso', itens: 1 },
  { numero: 3111, loja: 'Mercado Livre', frete: 'Padrão', itens: 2 },
  { numero: 3112, loja: 'Mercado Livre', frete: 'Padrão', itens: 1 },
];

/** Agrupa por loja e frete. Devolve os lotes e os pedidos que vão sozinhos. */
export function montarLotes(pedidos) {
  const grupos = new Map();
  const avulsos = [];
  for (const pedido of pedidos) {
    if (pedido.itens !== 1) {
      avulsos.push(pedido);
      continue;
    }
    const chave = `${pedido.loja}, ${pedido.frete.toLowerCase()}`;
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(pedido);
  }
  const lotes = [...grupos].map(([nome, itens]) => ({ nome, pedidos: itens }));
  return { lotes, avulsos };
}

/**
 * A fila de impressão lembra o que já saiu. Pedir de novo não imprime de novo.
 */
export function criarFila() {
  const impressos = new Set();
  return {
    imprimir(pedidos) {
      const novos = pedidos.filter((p) => !impressos.has(p.numero));
      novos.forEach((p) => impressos.add(p.numero));
      return novos;
    },
    get total() {
      return impressos.size;
    },
  };
}
