/** Troca o que está entre chaves: preencher('Oi, {nome}', { nome: 'Ana' }). */
export function preencher(frase, valores = {}) {
  return frase.replace(/\{(\w+)\}/g, (inteiro, chave) => valores[chave] ?? inteiro);
}

/** 1º, 1st ou 1.º, conforme o idioma. */
export function ordinal(numero, idioma = 'pt') {
  if (idioma === 'pt') return `${numero}º`;
  if (idioma === 'es') return `${numero}.º`;
  const dezena = numero % 100;
  const final = dezena > 10 && dezena < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[numero % 10] ?? 'th');
  return `${numero}${final}`;
}
