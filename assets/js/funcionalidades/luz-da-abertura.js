import { criar, menosMovimento } from '../nucleo/pagina.js';
import { carregarLetra, iniciarNomeEmBarras } from './nome-em-barras.js';
import { iniciarFotoEmQr } from './foto-em-qr.js';

/**
 * A entrada da abertura: uma luz só atravessa a tela, da direita para a
 * esquerda. Por onde ela passa, o código de barras vira o nome e o QR Code, a
 * foto.
 *
 * Com menos movimento, ou se a letra demorou e a página já apareceu, não há
 * entrada: o nome e a foto começam prontos.
 */
const ESPERA = 300; // milissegundos parado como código, para dar tempo de ver que é um
const DURACAO = 1400;

/** Solta a luz e devolve uma função que diz onde ela está, vista de dentro de um elemento. */
function criarLuz(abertura) {
  const traco = criar('div', 'abertura__luz');
  abertura.append(traco);
  const comeco = performance.now();
  const naAbertura = () => {
    const andou = Math.max(0, performance.now() - comeco - ESPERA) / DURACAO;
    return abertura.clientWidth * (1 - andou);
  };

  (function andar() {
    const x = naAbertura();
    traco.style.translate = `${x}px`;
    if (x > -30) requestAnimationFrame(andar); // o brilho sai da tela depois do traço
    else traco.remove();
  })();

  return (elemento) => () => naAbertura() - elemento.getBoundingClientRect().left;
}

export async function iniciarLuzDaAbertura(abertura, foto, nome) {
  if (!abertura || !foto || !nome) return;
  // A letra primeiro, para a luz não passar antes de o nome existir
  await carregarLetra(nome);

  const { classList } = document.documentElement;
  if (classList.contains('abrindo') && !menosMovimento()) {
    const luz = criarLuz(abertura);
    iniciarFotoEmQr(foto, luz(foto));
    iniciarNomeEmBarras(nome, luz(nome));
  } else {
    iniciarNomeEmBarras(nome);
  }
  classList.remove('abrindo'); // antes-de-pintar.js escondeu o nome e a foto
}
