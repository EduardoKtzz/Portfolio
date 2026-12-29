/** Página do GES. */
import './comum.js';
import { busca } from '../nucleo/pagina.js';
import { iniciarMapa } from '../funcionalidades/mapa-do-galpao.js';
import { iniciarLotes } from '../funcionalidades/montagem-de-lotes.js';
import { iniciarCorrida } from '../funcionalidades/corrida.js';

iniciarMapa(busca('.rota'));
iniciarLotes(busca('.lotes'));
iniciarCorrida(busca('.corrida'));
