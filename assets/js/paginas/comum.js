/** O que toda página tem: cabeçalho, rodapé, idioma e a leitura dos títulos. */
import '../componentes/cabecalho.js';
import '../componentes/rodape.js';
import { aplicarIdiomaGuardado } from '../funcionalidades/idioma.js';
import { iniciarLeitura } from '../funcionalidades/leitura.js';

document.documentElement.classList.add('js');
aplicarIdiomaGuardado();
iniciarLeitura();
