/**
 * Servidor local de desenvolvimento, sem dependências.
 *
 * Os módulos JavaScript não carregam abrindo o index.html direto do disco
 * (file://), por isso é preciso um servidor. Uso: npm run dev
 *
 * O site publicado não usa este arquivo: o GitHub Pages entrega os arquivos.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = normalize(fileURLToPath(new URL('..', import.meta.url)));
const PORTA = Number(process.env.PORT) || 4173;

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.json': 'application/json',
};

/** Transforma a URL em caminho de arquivo, sem deixar sair da pasta do site. */
async function localizar(url) {
  const pedido = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  let caminho = normalize(join(RAIZ, pedido));
  if (!caminho.startsWith(RAIZ.endsWith(sep) ? RAIZ : RAIZ + sep)) return null;
  if ((await stat(caminho)).isDirectory()) caminho = join(caminho, 'index.html');
  return caminho;
}

createServer(async (req, res) => {
  try {
    const caminho = await localizar(req.url);
    if (!caminho) throw new Error('fora da pasta');
    const corpo = await readFile(caminho);
    res.writeHead(200, {
      'Content-Type': TIPOS[extname(caminho)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(corpo);
  } catch {
    const corpo = await readFile(join(RAIZ, '404.html')).catch(() => 'Página não encontrada');
    res.writeHead(404, { 'Content-Type': TIPOS['.html'] });
    res.end(corpo);
  }
}).listen(PORTA, '127.0.0.1', () => {
  console.log(`Portfólio em http://localhost:${PORTA}`);
});
