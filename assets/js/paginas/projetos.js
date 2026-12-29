/** Página de projetos. */
import './comum.js';
import { buscaTodos } from '../nucleo/pagina.js';
import { desenharCodigos, iniciarRolo } from '../funcionalidades/rolo-de-etiquetas.js';

desenharCodigos();
buscaTodos('.rolo').forEach(iniciarRolo);
