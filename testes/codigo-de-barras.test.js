import test from 'node:test';
import assert from 'node:assert/strict';
import { modulos, normalizar, simbolos } from '../assets/js/logica/codigo-de-barras.js';

/** Leitor de Code 128 B feito à parte, para conferir o que foi escrito. */
function decodificar(lista) {
  const larguras = [];
  lista.forEach((cor, i) => (i && lista[i - 1] === cor ? larguras[larguras.length - 1]++ : larguras.push(1)));
  const padroes = new Map();
  for (let c = 32; c < 127; c++) {
    const m = modulos(String.fromCharCode(c)).slice(11, 22);
    padroes.set(m.map(Number).join(''), String.fromCharCode(c));
  }
  const bits = lista.map(Number).join('');
  let texto = '';
  for (let i = 11; i < bits.length - 24; i += 11) texto += padroes.get(bits.slice(i, i + 11)) ?? '?';
  return texto;
}

test('todo símbolo tem 11 módulos e soma par de barras, como manda o Code 128', () => {
  const vistos = new Set();
  for (let c = 32; c < 127; c++) {
    const m = modulos(String.fromCharCode(c)).slice(11, 22);
    assert.equal(m.length, 11);
    assert.equal(m[0], true);
    assert.equal(m[10], false);
    assert.equal(m.filter(Boolean).length % 2, 0);
    vistos.add(m.map(Number).join(''));
  }
  assert.equal(vistos.size, 95);
});

test('dígito verificador do exemplo clássico PJJ123C', () => {
  // Conhecido no conjunto A (início 103) com verificador 54; no B, o início soma 1 a mais.
  assert.equal(simbolos('PJJ123C').at(-2), 55);
});

test('o que é escrito volta igual na leitura', () => {
  assert.equal(decodificar(modulos('EDUARDO KLITZKE')), 'EDUARDO KLITZKE');
});

test('o tamanho é 11 por símbolo mais 13 do fim', () => {
  assert.equal(modulos('GES').length, (1 + 3 + 1) * 11 + 13);
});

test('acento vira letra simples', () => {
  assert.equal(normalizar('Endereço é aqui'), 'Endereco e aqui');
});
