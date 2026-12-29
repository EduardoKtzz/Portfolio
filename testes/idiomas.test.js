import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../assets/js/idiomas/en.js';
import es from '../assets/js/idiomas/es.js';
import { ordinal, preencher } from '../assets/js/logica/frase.js';
import { PEDIDOS } from '../assets/js/logica/lotes.js';
import { PAGINAS, arquivosJs, frasesDoCodigo, frasesDoHtml, lerArquivo } from './frases.js';

// Iguais nos três idiomas: nomes próprios e listas sem palavra em português
const IGUAIS = new Set([
  'Eduardo Klitzke', 'Eduardo Klitzke,', 'eduardoklitzkee@gmail.com', 'GES', 'FixCell', 'Lar Doce Jogo',
  'React', 'Node.js', 'PostgreSQL', 'TypeScript', 'Java', 'Supabase', 'React Native', 'PHP', 'Laravel', 'SQL Server',
  'Claude Code',
]);

const nomesDosMenus = ['cabecalho', 'rodape'].flatMap((arquivo) =>
  [...lerArquivo(`assets/js/componentes/${arquivo}.js`).matchAll(/nome: '([^']+)'/g)].map(([, nome]) => nome),
);
const usadas = new Set([
  ...PAGINAS.flatMap((pagina) => frasesDoHtml(lerArquivo(pagina))),
  ...arquivosJs().flatMap((arquivo) => frasesDoCodigo(lerArquivo(arquivo))),
  ...PEDIDOS.map((pedido) => pedido.frete),
  ...nomesDosMenus.filter((nome) => !['WhatsApp', 'LinkedIn', 'GitHub'].includes(nome)),
]);
const chaves = (frase) => (frase.match(/\{\w+\}/g) ?? []).sort();

for (const [idioma, textos] of Object.entries({ en, es })) {
  test(`toda frase do site tem tradução em ${idioma}`, () => {
    assert.deepEqual([...usadas].filter((frase) => !IGUAIS.has(frase) && !(frase in textos)), []);
  });

  test(`${idioma} não guarda tradução que o site deixou de usar`, () => {
    assert.deepEqual(Object.keys(textos).filter((frase) => !usadas.has(frase)), []);
  });

  test(`${idioma} preserva o que é preenchido na hora`, () => {
    for (const [frase, traducao] of Object.entries(textos)) assert.deepEqual(chaves(traducao), chaves(frase), frase);
  });
}

test('preencher troca só o que conhece', () => {
  assert.equal(preencher('{a} de {b}', { a: 1 }), '1 de {b}');
});

test('a colocação segue o idioma', () => {
  assert.deepEqual([1, 2, 3, 4, 11].map((n) => ordinal(n, 'en')), ['1st', '2nd', '3rd', '4th', '11th']);
  assert.equal(ordinal(1), '1º');
  assert.equal(ordinal(1, 'es'), '1.º');
});
