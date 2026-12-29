/**
 * O texto da abertura termina onde o nome termina, dos dois lados.
 *
 * O CSS dá o maior tamanho de letra. Aqui a letra diminui aos poucos até as
 * linhas encherem a largura, e o resto se divide entre as palavras. Se nem
 * assim couber bem, como numa tela muito estreita, o texto fica à esquerda.
 */
const MENOR = 0.6; // até quanto a letra pode diminuir
const PASSO = 0.5; // pixels
const FOLGA = 0.1; // sobra que dá para dividir sem abrir buracos

/** Quanto falta para a linha mais curta encher a largura, de 0 a 1. */
function sobra(paragrafo, largura) {
  const trecho = document.createRange();
  trecho.selectNodeContents(paragrafo);
  const linhas = new Map();
  for (const { top, left, right } of trecho.getClientRects()) {
    const chave = Math.round(top);
    const linha = linhas.get(chave) ?? { left, right };
    linhas.set(chave, { left: Math.min(linha.left, left), right: Math.max(linha.right, right) });
  }
  return 1 - Math.min(...[...linhas.values()].map(({ left, right }) => right - left)) / largura;
}

function ajustar(paragrafo) {
  paragrafo.classList.remove('na-medida');
  paragrafo.style.fontSize = '';
  const maior = parseFloat(getComputedStyle(paragrafo).fontSize);
  const largura = paragrafo.clientWidth;
  let melhor = { tamanho: maior, falta: Infinity };
  for (let tamanho = maior; tamanho >= maior * MENOR; tamanho -= PASSO) {
    paragrafo.style.fontSize = `${tamanho}px`;
    const falta = sobra(paragrafo, largura);
    if (falta < melhor.falta - 0.005) melhor = { tamanho, falta };
  }
  paragrafo.style.fontSize = `${melhor.tamanho}px`;
  paragrafo.classList.toggle('na-medida', melhor.falta < FOLGA);
}

export async function iniciarTextoNaMedida(bloco) {
  if (!bloco) return;
  const paragrafos = [...bloco.querySelectorAll('p')];
  const todos = () => paragrafos.forEach(ajustar);
  todos();
  await document.fonts.ready;
  todos();
  document.addEventListener('idioma-mudou', todos);

  let anterior = bloco.clientWidth;
  new ResizeObserver(() => {
    if (bloco.clientWidth === anterior) return;
    anterior = bloco.clientWidth;
    todos();
  }).observe(bloco);
}
