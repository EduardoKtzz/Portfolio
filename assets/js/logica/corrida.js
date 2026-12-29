/** Regras da corrida: quem conferiu mais pedidos vai na frente. */

/** Do primeiro ao último. No empate, fica na frente quem já estava. */
export function classificar(pilotos) {
  return pilotos
    .map((piloto, i) => ({ piloto, i }))
    .sort((a, b) => b.piloto.pedidos - a.piloto.pedidos || a.i - b.i)
    .map(({ piloto }) => piloto);
}

/** Quanto da pista o piloto já andou, de 0 a 1. */
export function progresso(piloto, meta) {
  return Math.min(1, piloto.pedidos / meta);
}

/** Quem estava atrás e passou alguém entre duas classificações. */
export function ultrapassagens(antes, depois) {
  return depois.filter((nome, posicao) => posicao < antes.indexOf(nome));
}
