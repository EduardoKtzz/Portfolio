import { busca, criar, menosMovimento } from '../nucleo/pagina.js';
import { escrever, rotular } from '../nucleo/idioma.js';
import { svgDoCodigo } from '../logica/codigo-de-barras.js';

/**
 * A esteira da abertura: cada caixa é uma tecnologia, a caminho do caminhão.
 *
 * São duas filas iguais, uma em cima da outra, andando juntas. A da direita
 * mostra o código de barras; a da esquerda, o nome. O CSS corta as duas na luz
 * do leitor, então a etiqueta vira nome no ponto exato em que passa por ela.
 *
 * A lista do HTML é a fila dos nomes, lida pelo leitor de tela. As cópias só
 * servem para a fila dar a volta sem emenda. Sem JavaScript, ou com menos
 * movimento, a lista aparece parada e inteira.
 */
function copiar(caixas, preencherEtiqueta) {
  const fila = criar('ul', 'esteira__caixas');
  fila.setAttribute('aria-hidden', 'true');
  for (const { nome, onde } of caixas) {
    const caixa = criar('li', 'caixa');
    const etiqueta = criar('div', 'caixa__etiqueta');
    preencherEtiqueta(etiqueta, nome, onde);
    caixa.append(etiqueta);
    fila.append(caixa);
  }
  return fila;
}

function comNome(etiqueta, nome, onde) {
  const lugar = criar('span', 'caixa__onde');
  escrever(lugar, onde);
  etiqueta.append(criar('strong', 'caixa__nome', nome), lugar);
}

function comCodigo(etiqueta, nome) {
  etiqueta.innerHTML = svgDoCodigo(nome);
}

function montarFila(classe, ...listas) {
  const janela = criar('div', classe);
  const fila = criar('div', 'esteira__fila');
  fila.append(...listas);
  janela.append(fila);
  return janela;
}

export function iniciarEsteira(esteira) {
  if (!esteira || menosMovimento()) return;
  const lista = busca('.esteira__caixas', esteira);
  const caixas = [...lista.children].map((caixa) => ({
    nome: busca('.caixa__nome', caixa).textContent,
    onde: caixa.dataset.onde,
  }));
  esteira.style.setProperty('--quantas', caixas.length);

  const leitor = criar('div', 'esteira__leitor');
  const botao = criar('button', 'esteira__parar');
  botao.type = 'button';
  leitor.append(botao);

  function mostrarEstado() {
    if (esteira.classList.contains('parada')) rotular(botao, 'Ligar a esteira');
    else rotular(botao, 'Parar a esteira');
  }
  botao.addEventListener('click', () => {
    esteira.classList.toggle('parada');
    mostrarEstado();
  });
  mostrarEstado();

  esteira.append(
    montarFila('esteira__lidas', lista, copiar(caixas, comNome)),
    montarFila('esteira__fechadas', copiar(caixas, comCodigo), copiar(caixas, comCodigo)),
    leitor,
  );
  esteira.classList.add('ligada');
}
