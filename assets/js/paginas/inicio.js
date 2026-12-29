/** Página inicial. */
import './comum.js';
import { busca } from '../nucleo/pagina.js';
import { iniciarNomeEmBarras } from '../funcionalidades/nome-em-barras.js';
import { iniciarFotoEmBarras } from '../funcionalidades/foto-em-barras.js';
import { iniciarOlharDoGorila } from '../funcionalidades/olhar-do-gorila.js';
import { desenharCodigos, iniciarRolo } from '../funcionalidades/rolo-de-etiquetas.js';
import { iniciarSecaoAtual } from '../funcionalidades/secao-atual.js';
import { iniciarContato } from '../funcionalidades/etiqueta-de-contato.js';

// A foto se cobre primeiro e espera o leitor chegar pelo nome.
iniciarFotoEmBarras(busca('.abertura__foto'), busca('[data-nome]'));
iniciarNomeEmBarras(busca('[data-nome]'));
iniciarOlharDoGorila(busca('.gorila'));
iniciarSecaoAtual(busca('site-cabecalho'));
desenharCodigos();
iniciarRolo(busca('.rolo'));
iniciarContato(busca('.formulario'));
