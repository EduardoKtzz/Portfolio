import test from 'node:test';
import assert from 'node:assert/strict';
import { TAMANHO, qrCode, vezes } from '../assets/js/logica/qr-code.js';

const ENDERECO = 'https://eduardoktzz.github.io/Portfolio/';

// Os 15 bits de formato da norma, para correção média e máscaras de 0 a 7
const FORMATOS = [
  '101010000010010', '101000100100101', '101111001111100', '101101101001011',
  '100010111111001', '100000011001110', '100111110010111', '100101010100000',
];
const MASCARAS = [
  (l, c) => (l + c) % 2 === 0,
  (l) => l % 2 === 0,
  (l, c) => c % 3 === 0,
  (l, c) => (l + c) % 3 === 0,
  (l, c) => (Math.floor(l / 2) + Math.floor(c / 3)) % 2 === 0,
  (l, c) => ((l * c) % 2) + ((l * c) % 3) === 0,
  (l, c) => (((l * c) % 2) + ((l * c) % 3)) % 2 === 0,
  (l, c) => (((l + c) % 2) + ((l * c) % 3)) % 2 === 0,
];

/** O que não é dado, escrito pela norma e não pelo código testado. */
function reservado(l, c) {
  const olho = (l < 9 && c < 9) || (l < 9 && c > 20) || (l > 20 && c < 9);
  const alinhamento = l >= 20 && l <= 24 && c >= 20 && c <= 24;
  return olho || alinhamento || l === 6 || c === 6;
}

/** Leitor feito à parte: lê o formato, tira a máscara e junta os bytes. */
function ler(g) {
  const colunas = [0, 1, 2, 3, 4, 5, 7, 8];
  const linhas = [7, 5, 4, 3, 2, 1, 0];
  const formato = [...colunas.map((c) => g[8][c]), ...linhas.map((l) => g[l][8])].map(Number).join('');
  const mascara = MASCARAS[FORMATOS.indexOf(formato)];
  assert.ok(mascara, `formato desconhecido: ${formato}`);

  const bits = [];
  let sobe = true;
  for (let c = 28; c > 0; c -= 2) {
    if (c === 6) c--;
    for (let n = 0; n < 29; n++) {
      const l = sobe ? 28 - n : n;
      for (const coluna of [c, c - 1]) {
        if (!reservado(l, coluna)) bits.push(Number(g[l][coluna] !== mascara(l, coluna)));
      }
    }
    sobe = !sobe;
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  return bytes;
}

test('o QR Code guarda o endereço do site', () => {
  const g = qrCode(ENDERECO);
  assert.equal(g.length, TAMANHO);
  assert.ok(g.every((linha) => linha.length === TAMANHO && linha.every((m) => typeof m === 'boolean')));

  const bytes = ler(g);
  assert.equal(bytes.length, 70);
  assert.equal(bytes[0] >> 4, 0b0100);
  const quantos = ((bytes[0] & 15) << 4) | (bytes[1] >> 4);
  const texto = Array.from({ length: quantos }, (_, i) =>
    String.fromCharCode(((bytes[i + 1] & 15) << 4) | (bytes[i + 2] >> 4)),
  ).join('');
  assert.equal(texto, ENDERECO);
});

test('os bytes de correção batem: todas as síndromes dão zero', () => {
  const bytes = ler(qrCode(ENDERECO));
  let raiz = 1;
  for (let i = 0; i < 26; i++) {
    assert.equal(bytes.reduce((soma, byte) => vezes(soma, raiz) ^ byte, 0), 0);
    raiz = vezes(raiz, 2);
  }
});

test('texto que não cabe é recusado em vez de sair errado', () => {
  assert.throws(() => qrCode('x'.repeat(43)), RangeError);
});
