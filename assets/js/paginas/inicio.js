/** Página inicial. */
import './comum.js';
import { busca } from '../nucleo/pagina.js';
import { iniciarNomeEmBarras } from '../funcionalidades/nome-em-barras.js';
import { iniciarOlharDoGorila } from '../funcionalidades/olhar-do-gorila.js';
import { desenharCodigos, iniciarRolo } from '../funcionalidades/rolo-de-etiquetas.js';
import { iniciarContato } from '../funcionalidades/etiqueta-de-contato.js';

iniciarNomeEmBarras(busca('[data-nome]'));
iniciarOlharDoGorila(busca('.gorila'));
desenharCodigos();
iniciarRolo(busca('.rolo'));
iniciarContato(busca('.formulario'));
