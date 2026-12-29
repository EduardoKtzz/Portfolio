/**
 * Código de barras Code 128 (conjunto B), o mesmo das etiquetas de envio.
 *
 * Os códigos deste site são de verdade: dá para ler com o celular.
 * Só contas aqui, sem tocar na página, para poder testar no Node.
 */

// Cada símbolo tem 11 módulos: larguras alternadas de barra e espaço.
const PADROES = `212222 222122 222221 121223 121322 131222 122213 122312 132212 221213
221312 231212 112232 122132 122231 113222 123122 123221 223211 221132
221231 213212 223112 312131 311222 321122 321221 312212 322112 322211
212123 212321 232121 111323 131123 131321 112313 132113 132311 211313
231113 231311 112133 112331 132131 113123 113321 133121 313121 211331
231131 213113 213311 213131 311123 311321 331121 312113 312311 332111
314111 221411 431111 111224 111422 121124 121421 141122 141221 112214
112412 122114 122411 142112 142211 241211 221114 413111 241112 134111
111242 121142 121241 114212 124112 124211 411212 421112 421211 212141
214121 412121 111143 111341 131141 114113 114311 411113 411311 113141
114131 311141 411131 211412 211214 211232 2331112`.split(/\s+/);

const INICIO_B = 104;
const FIM = 106;

/** Troca os acentos pela letra simples e tira o que o conjunto B não tem. */
export function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, '');
}

/** Os símbolos do texto: início, letras, dígito verificador e fim. */
export function simbolos(texto) {
  const valores = [...normalizar(texto)].map((letra) => letra.charCodeAt(0) - 32);
  const soma = valores.reduce((total, valor, i) => total + valor * (i + 1), INICIO_B);
  return [INICIO_B, ...valores, soma % 103, FIM];
}

/** Um item por módulo: true é barra, false é espaço. */
export function modulos(texto) {
  const lista = [];
  for (const simbolo of simbolos(texto)) {
    [...PADROES[simbolo]].forEach((largura, i) => {
      for (let n = 0; n < Number(largura); n++) lista.push(i % 2 === 0);
    });
  }
  return lista;
}

/** O desenho em SVG: um path só, com a margem clara que o leitor exige. */
export function svgDoCodigo(texto, altura = 40) {
  const MARGEM = 10;
  const lista = modulos(texto);
  let caminho = '';
  for (let i = 0; i < lista.length; i++) {
    if (!lista[i]) continue;
    let fim = i;
    while (lista[fim + 1]) fim++;
    caminho += `M${i + MARGEM} 0h${fim - i + 1}v${altura}H${i + MARGEM}z`;
    i = fim;
  }
  const largura = lista.length + MARGEM * 2;
  return `<svg viewBox="0 0 ${largura} ${altura}" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><path d="${caminho}"/></svg>`;
}
