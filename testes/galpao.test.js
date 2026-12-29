import test from 'node:test';
import assert from 'node:assert/strict';
import { distancia, escrever, ler, ordenarRota, passos, trajeto } from '../assets/js/logica/endereco.js';

const e = (rua, predio, nivel = 1) => ({ rua, predio, nivel });

test('o endereço vai e volta', () => {
  assert.equal(escrever(e(3, 7, 2)), 'R03-P007-N02');
  assert.deepEqual(ler('r03-p007-n02'), e(3, 7, 2));
});

test('endereço que não existe é recusado', () => {
  assert.equal(ler('R09-P001-N01'), null);
  assert.equal(ler('R01-P001'), null);
});

test('a rota sobe uma rua e desce a outra', () => {
  const rota = ordenarRota([e(2, 3), e(1, 9), e(2, 11), e(1, 2)]);
  assert.deepEqual(rota.map((x) => [x.rua, x.predio]), [[1, 2], [1, 9], [2, 11], [2, 3]]);
});

test('trocar de rua usa a ponta mais perto', () => {
  assert.equal(passos(e(1, 1), e(2, 1)), 2 + 3);
  assert.equal(passos(e(1, 12), e(2, 12)), 2 + 3);
  assert.equal(trajeto(e(1, 12), e(2, 12))[1].predio, 13);
  assert.equal(trajeto(e(1, 1), e(2, 1))[1].predio, 0);
});

test('na rota ordenada se anda menos', () => {
  const pedidos = [e(5, 10), e(1, 3), e(4, 11), e(1, 9), e(3, 2)];
  assert.ok(distancia(ordenarRota(pedidos)) < distancia(pedidos));
});
