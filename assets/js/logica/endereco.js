/**
 * Endereços do galpão de demonstração e o caminho de quem separa.
 *
 * O formato R03-P007-N02 lê-se: rua 3, prédio 7, nível 2.
 */

export const GALPAO = { ruas: 6, predios: 12, niveis: 4 };

const doisDigitos = (n) => String(n).padStart(2, '0');

export function escrever({ rua, predio, nivel }) {
  return `R${doisDigitos(rua)}-P${String(predio).padStart(3, '0')}-N${doisDigitos(nivel)}`;
}

/** Lê o código bipado. Devolve null quando o endereço não existe. */
export function ler(codigo) {
  const partes = /^R(\d{2})-P(\d{3})-N(\d{2})$/i.exec(codigo.trim());
  if (!partes) return null;
  const [rua, predio, nivel] = partes.slice(1).map(Number);
  const existe =
    rua >= 1 && rua <= GALPAO.ruas &&
    predio >= 1 && predio <= GALPAO.predios &&
    nivel >= 1 && nivel <= GALPAO.niveis;
  return existe ? { rua, predio, nivel } : null;
}

/** Ordem em serpentina: sobe uma rua e desce a seguinte. */
export function ordenarRota(enderecos) {
  const ruas = [...new Set(enderecos.map((e) => e.rua))].sort((a, b) => a - b);
  return ruas.flatMap((rua, i) => {
    const sentido = i % 2 === 0 ? 1 : -1;
    return enderecos
      .filter((e) => e.rua === rua)
      .sort((a, b) => (a.predio - b.predio) * sentido || a.nivel - b.nivel);
  });
}

/**
 * Passos entre dois pontos. Para trocar de rua é preciso sair por uma das
 * pontas do corredor, então vale a ponta que der o caminho mais curto.
 */
export function passos(de, para) {
  if (de.rua === para.rua) return Math.abs(de.predio - para.predio);
  const fundo = GALPAO.predios + 1;
  const pelaFrente = de.predio + para.predio;
  const peloFundo = fundo - de.predio + (fundo - para.predio);
  return Math.min(pelaFrente, peloFundo) + Math.abs(de.rua - para.rua) * 3;
}

/** A doca fica na ponta da rua 1. */
export const DOCA = { rua: 1, predio: 0, nivel: 1 };

export function distancia(enderecos) {
  let atual = DOCA;
  return enderecos.reduce((total, proximo) => {
    const trecho = passos(atual, proximo);
    atual = proximo;
    return total + trecho;
  }, 0);
}

/** Os pontos do chão por onde a pessoa passa para ir de um lugar a outro. */
export function trajeto(de, para) {
  const inicio = { rua: de.rua, predio: de.predio };
  const fim = { rua: para.rua, predio: para.predio };
  if (de.rua === para.rua) return [inicio, fim];
  const fundo = GALPAO.predios + 1;
  const ponta = de.predio + para.predio <= 2 * fundo - de.predio - para.predio ? 0 : fundo;
  return [inicio, { rua: de.rua, predio: ponta }, { rua: para.rua, predio: ponta }, fim];
}
