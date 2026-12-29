import { busca } from '../nucleo/pagina.js';
import { linkEmail, linkWhatsApp } from '../logica/mensagem.js';
import { normalizar, svgDoCodigo } from '../logica/codigo-de-barras.js';

/**
 * O formulário preenche uma etiqueta de envio enquanto a pessoa digita.
 * O botão abre o WhatsApp ou o e-mail com o texto pronto; quem envia é ela.
 */
export function iniciarContato(formulario) {
  if (!formulario) return;
  const etiqueta = busca('.envio');
  const lugares = {
    nome: busca('[data-envio="nome"]', etiqueta),
    assunto: busca('[data-envio="assunto"]', etiqueta),
    texto: busca('[data-envio="texto"]', etiqueta),
    codigo: busca('[data-envio="codigo"]', etiqueta),
  };

  const ler = () => Object.fromEntries(['nome', 'assunto', 'texto'].map((c) => [c, formulario.elements[c].value]));

  function atualizar() {
    const dados = ler();
    lugares.nome.textContent = dados.nome.trim() || 'Seu nome';
    lugares.assunto.textContent = dados.assunto;
    lugares.texto.textContent = dados.texto.trim() || 'Sua mensagem aparece aqui.';
    const remetente = normalizar(dados.nome.trim()).toUpperCase().slice(0, 18) || 'EDUARDO KLITZKE';
    lugares.codigo.innerHTML = svgDoCodigo(remetente);
  }

  formulario.addEventListener('input', atualizar);
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = ler();
    const porEmail = evento.submitter?.value === 'email';
    etiqueta.classList.remove('carimbada');
    void etiqueta.offsetWidth; // reinicia a animação do carimbo
    etiqueta.classList.add('carimbada');
    if (porEmail) location.href = linkEmail(dados);
    else open(linkWhatsApp(dados), '_blank', 'noopener');
  });
  atualizar();
}
