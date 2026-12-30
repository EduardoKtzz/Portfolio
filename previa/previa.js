import { busca, buscaTodos, criar, menosMovimento } from '/assets/js/nucleo/pagina.js';
import { iniciarOndaDeQuadradinhos } from '/assets/js/funcionalidades/onda-de-quadradinhos.js';
import { iniciarRastroTermico } from '/assets/js/funcionalidades/rastro-termico.js';
import { iniciarLetreiro } from '/assets/js/funcionalidades/letreiro.js';
import { iniciarNomeEmBarras } from './nome.js';
import { iniciarFotoEmQr } from './foto.js';
import { iniciarBorda } from './borda.js';
import { acalmarLetreiro, criarLuz, empurrarLetreiro, frear } from './movimento.js';

const DEMONSTRACAO = 'ges/';
const VERSOES = [
  { id: 'hoje', nome: 'Como está hoje', mudou: ['A abertura atual, para comparar.'] },
  {
    id: 'sua',
    nome: 'A sua versão',
    mudou: [
      'Uma luz só cruza a tela e revela o nome e a foto juntos.',
      'Os nomes das tecnologias passam sozinhos, e a rolagem da página empurra eles.',
      'Texto novo, sobre os processos mais importantes das empresas.',
      'O nome falha sozinho, com menos força: só um pedaço vira código, por menos tempo.',
      'O resto fica como hoje: onda, botões e rastro do mouse. Sem currículo no Início.',
    ],
  },
  {
    id: 'arte',
    nome: '1. Diretor de arte',
    mudou: [
      'A foto se desfaz em código de barras, no lugar da onda.',
      'O nome cresce 15% e avança sobre as barras.',
      'O nome e a borda falham juntos, a cada 8 a 10 segundos.',
      'Sem letreiro e sem o rastro do mouse.',
      'A IA entra na frase.',
    ],
  },
  {
    id: 'animacao',
    nome: '2. Animação',
    mudou: [
      'Uma luz só cruza a tela: lê o nome, passa pela onda e revela a foto.',
      'A onda balança quando a luz passa e para.',
      'O letreiro desliza, freia e depois só anda com a rolagem ou arrastado.',
      'O nome falha quando você passa o mouse ou toca nele.',
    ],
  },
  {
    id: 'redator',
    nome: '3. Redator',
    mudou: [
      'A frase vira "Transformo papel e planilha em sistema".',
      'O botão convida a testar a demonstração.',
      'O letreiro fica com seis nomes.',
    ],
  },
  {
    id: 'recrutador',
    nome: '4. Recrutador',
    mudou: [
      'A frase conta o que você fez e onde.',
      'Botão da demonstração e do currículo. O do currículo ainda não abre nada, falta o PDF.',
      'Uma linha parada de tecnologias no lugar do letreiro.',
      'Sem o rastro do mouse.',
    ],
  },
  {
    id: 'tudo',
    nome: '5. Tudo junto',
    mudou: [
      'A foto em barras e o nome maior, do diretor de arte.',
      'A luz única, e a falha só com o mouse ou o toque, da animação. As barras falham junto.',
      'A frase do redator.',
      'Os botões e a linha de tecnologias do recrutador. O currículo ainda não abre nada.',
      'Sem onda, sem letreiro andando e sem rastro do mouse.',
    ],
  },
];

const TEXTOS = {
  sua: { linhas: ['Desenvolvo sistemas responsáveis', 'pelos processos mais importantes das empresas.'] },
  arte: { linhas: ['Cuido dos processos com IA, de uma ponta à outra,', 'do fornecedor à empresa, da empresa ao cliente.'] },
  redator: {
    linhas: ['Transformo papel e planilha em sistema,', 'com IA do código à revisão.'],
    botao: 'Testar a demonstração',
    letreiro: ['Claude Code', 'TypeScript', 'Revisão de código com IA', 'React', 'Node.js', 'PostgreSQL'],
  },
  recrutador: {
    linhas: ['Na GShield, sou o principal autor do sistema', 'que leva cada pedido da importação ao caminhão.'],
    botao: 'Abrir a demonstração',
    ligacao: 'Baixar currículo',
    parado: 'TypeScript, React, Node.js, PostgreSQL',
  },
  tudo: {
    linhas: ['Transformo papel e planilha em sistema,', 'com IA do código à revisão.'],
    botao: 'Testar a demonstração',
    ligacao: 'Baixar currículo',
    parado: 'TypeScript, React, Node.js, PostgreSQL',
  },
};

const pedido = new URLSearchParams(location.search);
const versao = VERSOES.find(({ id }) => id === pedido.get('v'));
if (versao) abrir(versao);
else comparar();

async function abrir({ id }) {
  document.documentElement.classList.add(`v-${id}`);
  const pagina = new DOMParser().parseFromString(await (await fetch('/index.html')).text(), 'text/html');
  // A seção seguinte vem junto, para dar para rolar a página
  for (const parte of ['.abertura', '.faixa']) {
    busca('#conteudo').append(document.importNode(busca(parte, pagina), true));
  }
  const cabecalho = criar('site-cabecalho');
  cabecalho.setAttribute('pagina', 'inicio');
  document.body.prepend(cabecalho);
  trocarTextos(TEXTOS[id] ?? {});
  if (id === 'arte') busca('.letreiro').remove();
  await import('/assets/js/paginas/comum.js');
  const { iniciarSecaoAtual } = await import('/assets/js/funcionalidades/secao-atual.js');
  iniciarSecaoAtual(cabecalho);

  const abertura = busca('.abertura');
  const foto = busca('.abertura__foto');
  const nome = busca('[data-nome]');
  const letreiro = busca('.letreiro:not(.letreiro--parado)');
  const emBarras = id === 'arte' || id === 'tudo';
  const luzUnica = id === 'sua' || id === 'animacao' || id === 'tudo';

  const borda = emBarras ? iniciarBorda(foto) : null;
  if (borda) nome.addEventListener('falha', ({ detail }) => borda.falhar(detail));
  if (letreiro) iniciarLetreiro(letreiro);
  iniciarOndaDeQuadradinhos(abertura);
  if (!emBarras && id !== 'recrutador') iniciarRastroTermico(abertura, foto, nome);

  // Com menos movimento, ou se a fonte demorou e tudo já apareceu, não há entrada
  const semEntrada = () => menosMovimento() || !document.documentElement.classList.contains('abrindo');

  if (luzUnica) {
    // A fonte primeiro, para a luz não passar antes do nome existir
    await document.fonts.load('900 200px "Sofia Sans Extra Condensed"', 'EDUARDO').catch(() => {});
    const ondas = foto.getAnimations({ subtree: true }).filter((a) => a.animationName?.startsWith('ondular'));
    const sua = id === 'sua';
    if (!sua) ondas.forEach((a) => a.pause());
    if (semEntrada()) {
      iniciarNomeEmBarras(nome, sua ? { leve: true, entre: [7, 12] } : { falha: 'mouse' });
      if (sua) empurrarLetreiro(letreiro);
      if (!pedido.has('mini')) montarBarra(id);
      return;
    }
    const luz = criarLuz(abertura, () => {
      if (borda) borda.tremer();
      else if (!sua) frear(ondas, 1, 14);
    });
    iniciarFotoEmQr(foto, nome, luz(foto));
    iniciarNomeEmBarras(nome, { luz: luz(nome), ...(sua ? { leve: true, entre: [7, 12] } : { falha: 'mouse' }) });
    if (sua) empurrarLetreiro(letreiro);
    else if (letreiro) acalmarLetreiro(letreiro);
  } else {
    iniciarFotoEmQr(foto, nome);
    iniciarNomeEmBarras(nome, id === 'arte' ? { entre: [8, 10] } : {});
  }
  if (!pedido.has('mini')) montarBarra(id);
}

function trocarTextos({ linhas, botao, ligacao, letreiro, parado }) {
  if (linhas) buscaTodos('.abertura__texto span').forEach((span, i) => (span.textContent = linhas[i]));
  if (botao) {
    busca('.abertura__links .botao').textContent = botao;
    busca('.abertura__links .botao').href = DEMONSTRACAO;
  }
  if (ligacao) {
    const link = busca('.abertura__links .ligacao');
    link.textContent = ligacao;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      link.textContent = 'Falta o PDF';
      setTimeout(() => (link.textContent = ligacao), 1800);
    });
  }
  if (letreiro) busca('.letreiro__nomes').replaceChildren(...letreiro.map((n) => criar('li', '', n)));
  if (parado) busca('.letreiro').replaceWith(criar('p', 'letreiro letreiro--parado', parado));
}

/** A barra para trocar de versão, com o que mudou em cada uma. */
function montarBarra(id) {
  const i = VERSOES.findIndex((v) => v.id === id);
  const ir = (passo) => (location.href = `/previa/?v=${VERSOES[(i + passo + VERSOES.length) % VERSOES.length].id}`);
  const barra = criar('div', 'troca');
  const botao = (texto, rotulo, acao) => {
    const b = criar('button', '', texto);
    b.type = 'button';
    if (rotulo) b.setAttribute('aria-label', rotulo);
    b.addEventListener('click', acao);
    return b;
  };
  const detalhes = criar('details');
  detalhes.append(criar('summary', '', VERSOES[i].nome));
  const lista = criar('ul');
  lista.append(...VERSOES[i].mudou.map((m) => criar('li', '', m)));
  detalhes.append(lista);
  const todas = criar('a', '', 'Comparar');
  todas.href = '/previa/';
  barra.append(
    botao('←', 'Versão anterior', () => ir(-1)),
    detalhes,
    botao('→', 'Próxima versão', () => ir(1)),
    botao('Repetir', 'Repetir a entrada', () => location.reload()),
    todas,
  );
  document.body.append(barra);
  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') ir(-1);
    if (e.key === 'ArrowRight') ir(1);
  });
}

function comparar() {
  document.documentElement.classList.add('comparar');
  const titulo = criar('h1', '', 'Prévias da abertura');
  const nota = criar('p', '', 'Clique numa versão para abrir no tamanho real. Lá, as setas do teclado trocam de uma para outra.');
  const grade = criar('div', 'grade');
  for (const { id, nome, mudou } of VERSOES) {
    const cartao = criar('a', 'cartao');
    cartao.href = `/previa/?v=${id}`;
    const moldura = criar('div', 'cartao__tela');
    const quadro = criar('iframe');
    quadro.src = `/previa/?v=${id}&mini=1`;
    quadro.tabIndex = -1;
    quadro.title = nome;
    quadro.loading = 'lazy';
    moldura.append(quadro);
    new ResizeObserver(() => (quadro.style.transform = `scale(${moldura.clientWidth / 1440})`)).observe(moldura);
    const lista = criar('ul');
    lista.append(...mudou.map((m) => criar('li', '', m)));
    cartao.append(criar('h2', '', nome), moldura, lista);
    grade.append(cartao);
  }
  busca('#conteudo').append(titulo, nota, grade);
}
