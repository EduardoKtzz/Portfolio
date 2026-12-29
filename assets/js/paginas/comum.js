/** O que toda página tem: cabeçalho, rodapé e a leitura dos títulos. */
import '../componentes/cabecalho.js';
import '../componentes/rodape.js';
import { iniciarLeitura } from '../funcionalidades/leitura.js';

document.documentElement.classList.add('js');
iniciarLeitura();
