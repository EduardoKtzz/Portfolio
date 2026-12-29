/** Página de experiência. */
import './comum.js';
import { buscaTodos } from '../nucleo/pagina.js';
import { iniciarFitasDoTempo } from '../funcionalidades/fita-do-tempo.js';

iniciarFitasDoTempo(buscaTodos('.trabalho__fita'));
