/** Monta os links de contato com a mensagem já escrita. Nada é enviado sozinho. */

export const CONTATO = {
  email: 'eduardoklitzkee@gmail.com',
  whatsapp: '5527988784048',
  linkedin: 'https://www.linkedin.com/in/eduardoklitzkee/',
  github: 'https://github.com/EduardoKtzz',
};

export function escreverMensagem({ nome, assunto, texto }) {
  const remetente = nome.trim();
  const abertura = remetente ? `Olá, Eduardo! Aqui é ${remetente}.` : 'Olá, Eduardo!';
  return [abertura, `Assunto: ${assunto}.`, texto.trim()].filter(Boolean).join('\n\n');
}

export function linkWhatsApp(dados) {
  return `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(escreverMensagem(dados))}`;
}

export function linkEmail(dados) {
  const assunto = encodeURIComponent(`${dados.assunto}, pelo portfólio`);
  return `mailto:${CONTATO.email}?subject=${assunto}&body=${encodeURIComponent(escreverMensagem(dados))}`;
}
