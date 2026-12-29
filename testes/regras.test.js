import test from 'node:test';
import assert from 'node:assert/strict';
import { PEDIDOS, criarFila, montarLotes } from '../assets/js/logica/lotes.js';
import { classificar, progresso, ultrapassagens } from '../assets/js/logica/corrida.js';
import { escreverMensagem, linkEmail, linkWhatsApp } from '../assets/js/logica/mensagem.js';

test('nenhum pedido se perde ao montar os lotes', () => {
  const { lotes, avulsos } = montarLotes(PEDIDOS);
  const todos = [...lotes.flatMap((l) => l.pedidos), ...avulsos].map((p) => p.numero).sort();
  assert.deepEqual(todos, PEDIDOS.map((p) => p.numero));
});

test('lote só tem pedido de um item, da mesma loja e do mesmo frete', () => {
  for (const { pedidos } of montarLotes(PEDIDOS).lotes) {
    assert.ok(pedidos.every((p) => p.itens === 1));
    assert.equal(new Set(pedidos.map((p) => p.loja + p.frete)).size, 1);
  }
});

test('a fila não imprime o mesmo pedido duas vezes', () => {
  const fila = criarFila();
  assert.equal(fila.imprimir(PEDIDOS).length, PEDIDOS.length);
  assert.equal(fila.imprimir(PEDIDOS).length, 0);
  assert.equal(fila.total, PEDIDOS.length);
});

test('no empate, a ordem da corrida não muda', () => {
  const ordem = classificar([{ nome: 'A', pedidos: 3 }, { nome: 'B', pedidos: 5 }, { nome: 'C', pedidos: 3 }]);
  assert.deepEqual(ordem.map((p) => p.nome), ['B', 'A', 'C']);
});

test('a pista acaba na meta', () => {
  assert.equal(progresso({ pedidos: 99 }, 50), 1);
});

test('ultrapassagem é de quem subiu', () => {
  assert.deepEqual(ultrapassagens(['A', 'B', 'C'], ['B', 'A', 'C']), ['B']);
});

test('a mensagem vai codificada no link', () => {
  const dados = { nome: 'Ana & Cia', assunto: 'Projeto', texto: 'Oi? 100%' };
  assert.match(escreverMensagem(dados), /Aqui é Ana & Cia\./);
  assert.equal(new URL(linkWhatsApp(dados)).searchParams.get('text'), escreverMensagem(dados));
  assert.ok(!linkEmail(dados).includes('Ana & Cia'));
});
