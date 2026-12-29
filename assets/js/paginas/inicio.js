/** Página inicial. */
import './comum.js';
import { busca } from '../nucleo/pagina.js';
import { iniciarNomeEmBarras } from '../funcionalidades/nome-em-barras.js';
import { iniciarFotoEmQr } from '../funcionalidades/foto-em-qr.js';
import { iniciarTextoNaMedida } from '../funcionalidades/texto-na-medida.js';
import { iniciarOndaDeQuadradinhos } from '../funcionalidades/onda-de-quadradinhos.js';
import { iniciarRastroTermico } from '../funcionalidades/rastro-termico.js';
import { iniciarEsteira } from '../funcionalidades/esteira-de-caixas.js';
import { iniciarOlharDoGorila } from '../funcionalidades/olhar-do-gorila.js';
import { desenharCodigos, iniciarRolo } from '../funcionalidades/rolo-de-etiquetas.js';
import { iniciarSecaoAtual } from '../funcionalidades/secao-atual.js';
import { iniciarContato } from '../funcionalidades/etiqueta-de-contato.js';

// A foto se cobre primeiro e espera o leitor chegar pelo nome.
iniciarFotoEmQr(busca('.abertura__foto'), busca('[data-nome]'));
iniciarNomeEmBarras(busca('[data-nome]'));
iniciarOndaDeQuadradinhos(busca('.abertura'));
iniciarRastroTermico(busca('.abertura'), busca('.abertura__foto'), busca('[data-nome]'));
iniciarTextoNaMedida(busca('.abertura__texto'));
iniciarEsteira(busca('.esteira'));
iniciarOlharDoGorila(busca('.gorila'));
iniciarSecaoAtual(busca('site-cabecalho'));
desenharCodigos();
iniciarRolo(busca('.rolo'));
iniciarContato(busca('.formulario'));
