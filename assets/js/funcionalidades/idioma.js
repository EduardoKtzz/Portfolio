import { criar, menosMovimento } from '../nucleo/pagina.js';
import { IDIOMAS, idiomaAtual, rotular, usarIdioma } from '../nucleo/idioma.js';
import { iniciarMenuSuspenso } from './menu-suspenso.js';

/**
 * O botão de idioma e a lista que ele abre.
 *
 * A escolha fica guardada no navegador. Um link com ?idioma=en abre o site
 * direto em inglês, bom para mandar a quem não lê português.
 */
const html = document.documentElement;

/** Põe a página no idioma guardado. O script antes-de-pintar.js a deixa escondida até lá. */
export async function aplicarIdiomaGuardado() {
  try {
    if (html.dataset.idioma) await usarIdioma(html.dataset.idioma);
  } catch {
    // Sem o dicionário, o site segue em português
  } finally {
    html.classList.remove('traduzindo');
  }
}

async function trocar(id) {
  if (id === idiomaAtual()) return;
  try {
    localStorage.setItem('idioma', id);
  } catch {
    // Sem armazenamento, vale só nesta página
  }
  // Um ?idioma= no endereço venceria a escolha ao recarregar
  const endereco = new URL(location.href);
  if (endereco.searchParams.has('idioma')) {
    endereco.searchParams.delete('idioma');
    history.replaceState(null, '', endereco);
  }
  if (document.startViewTransition && !menosMovimento()) document.startViewTransition(() => usarIdioma(id));
  else await usarIdioma(id);
}

const GLOBO = `
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>
  </svg>`;

export function criarSeletorDeIdioma() {
  const caixa = criar('div', 'idioma');
  const botao = criar('button', 'cabecalho__botao idioma__botao');
  const sigla = criar('span');
  botao.type = 'button';
  botao.innerHTML = GLOBO;
  botao.append(sigla);

  const lista = criar('ul', 'idioma__lista');
  lista.id = 'idiomas';
  botao.setAttribute('aria-controls', lista.id);
  const opcoes = IDIOMAS.map(({ id, nome, html: codigo }) => {
    const opcao = criar('button', 'idioma__opcao', nome); // cada idioma no próprio idioma
    opcao.type = 'button';
    opcao.lang = codigo;
    opcao.addEventListener('click', () => trocar(id));
    const item = criar('li');
    item.append(opcao);
    lista.append(item);
    return [id, opcao];
  });

  function mostrar() {
    const { id, nome } = IDIOMAS.find((i) => i.id === idiomaAtual());
    sigla.textContent = id.toUpperCase();
    rotular(botao, 'Idioma: {nome}', { nome });
    opcoes.forEach(([deste, opcao]) => opcao.setAttribute('aria-pressed', deste === id));
  }

  iniciarMenuSuspenso(botao, lista);
  document.addEventListener('idioma-mudou', mostrar);
  mostrar();
  caixa.append(botao, lista);
  return caixa;
}
