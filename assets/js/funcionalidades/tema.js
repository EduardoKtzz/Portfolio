import { rotular } from '../nucleo/idioma.js';
import { busca, criar, menosMovimento } from '../nucleo/pagina.js';

/**
 * Tema claro ou escuro. A escolha fica guardada no navegador, e o arquivo
 * antes-de-pintar.js a aplica quando a próxima página abre.
 * As cores de cada tema estão em css/base/variaveis.css e temas.css.
 */
const html = document.documentElement;
const escuro = () => html.dataset.tema === 'escuro';

function aplicar(tema) {
  if (tema === 'escuro') html.dataset.tema = 'escuro';
  else delete html.dataset.tema;
  pintarNavegador();
  // Quem desenha em canvas precisa pintar de novo
  document.dispatchEvent(new Event('tema-mudou'));
}

/** A barra do navegador no celular segue a cor do topo da página. */
let corDoHtml;
function pintarNavegador() {
  const meta = busca('meta[name="theme-color"]');
  if (!meta) return;
  corDoHtml ??= meta.content;
  meta.content = escuro() ? getComputedStyle(html).getPropertyValue('--faixa-forte').trim() : corDoHtml;
}

function trocar() {
  const tema = escuro() ? 'claro' : 'escuro';
  try {
    localStorage.setItem('tema', tema);
  } catch {
    // Sem armazenamento, vale só nesta página
  }
  // A troca varre a tela, como a mudança de página (css/base/movimento.css)
  if (document.startViewTransition && !menosMovimento()) document.startViewTransition(() => aplicar(tema));
  else aplicar(tema);
}

/** O sol vira lua: a sombra entra e os raios se recolhem. */
const DESENHO = `
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <mask id="lua"><rect width="24" height="24" fill="#fff"/><circle class="tema__sombra" cx="17" cy="8" r="7.5" fill="#000"/></mask>
    <circle class="tema__disco" cx="12" cy="12" r="5" fill="currentColor" mask="url(#lua)"/>
    <path class="tema__raios" d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`;

export function criarBotaoDeTema() {
  const botao = criar('button', 'cabecalho__botao tema');
  botao.type = 'button';
  botao.innerHTML = DESENHO;
  function nomear() {
    if (escuro()) rotular(botao, 'Usar tema claro');
    else rotular(botao, 'Usar tema escuro');
  }
  botao.addEventListener('click', trocar);
  document.addEventListener('tema-mudou', nomear);
  nomear();
  pintarNavegador();
  return botao;
}
