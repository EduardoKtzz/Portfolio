import { readFileSync, readdirSync } from 'node:fs';

/** Junta as frases em português que o site mostra, do HTML e do JavaScript. */
export const PAGINAS = ['index.html', 'ges/index.html', 'projetos/index.html', 'experiencia/index.html', 'sobre/index.html'];
const limpar = (texto) => texto.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export function frasesDoHtml(html) {
  const semCodigo = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  const textos = semCodigo.split(/<[^>]+>/).map(limpar);
  const atributos = [...semCodigo.matchAll(/\s(?:alt|aria-label|placeholder)="([^"]+)"/g)].map(([, t]) => limpar(t));
  const descricao = [...semCodigo.matchAll(/<meta name="description" content="([^"]+)"/g)].map(([, t]) => limpar(t));
  return [...textos, ...atributos, ...descricao].filter((t) => /\p{L}{2}/u.test(t));
}

/** As frases passadas a escrever(), rotular() e t(). */
export function frasesDoCodigo(codigo) {
  return [...codigo.matchAll(/\b(?:escrever|rotular|t|frase)\((?:[^'()]*,\s*)?'([^']+)'/g)].map(([, f]) => f);
}

export function arquivosJs(pasta = 'assets/js') {
  return readdirSync(pasta, { recursive: true })
    .map((nome) => `${pasta}/${String(nome).replaceAll('\\', '/')}`)
    .filter((nome) => nome.endsWith('.js') && !nome.includes('/idiomas/'));
}

export const lerArquivo = (caminho) => readFileSync(caminho, 'utf8');
