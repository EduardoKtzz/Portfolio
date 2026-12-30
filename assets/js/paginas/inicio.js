/** Página inicial. */
import './comum.js';
import { busca } from '../nucleo/pagina.js';
import { iniciarLuzDaAbertura } from '../funcionalidades/luz-da-abertura.js';
import { iniciarOndaDeQuadradinhos } from '../funcionalidades/onda-de-quadradinhos.js';
import { iniciarRastroTermico } from '../funcionalidades/rastro-termico.js';
import { iniciarLetreiro } from '../funcionalidades/letreiro.js';
import { iniciarOlharDoGorila } from '../funcionalidades/olhar-do-gorila.js';
import { desenharCodigos, iniciarRolo } from '../funcionalidades/rolo-de-etiquetas.js';
import { iniciarSecaoAtual } from '../funcionalidades/secao-atual.js';
import { iniciarContato } from '../funcionalidades/etiqueta-de-contato.js';

iniciarLuzDaAbertura(busca('.abertura'), busca('.abertura__foto'), busca('[data-nome]'));
iniciarOndaDeQuadradinhos(busca('.abertura'));
iniciarRastroTermico(busca('.abertura'), busca('.abertura__foto'), busca('[data-nome]'));
iniciarLetreiro(busca('.letreiro'));
iniciarOlharDoGorila(busca('.gorila'));
iniciarSecaoAtual(busca('site-cabecalho'));
desenharCodigos();
iniciarRolo(busca('.rolo'));
iniciarContato(busca('.formulario'));
