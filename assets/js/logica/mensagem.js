import { preencher } from './frase.js';

/**
 * Monta os links de contato com a mensagem já escrita. Nada é enviado sozinho.
 * `t` traduz as frases fixas; sem ela, a mensagem sai em português.
 */

export const CONTATO = {
  email: 'eduardoklitzkee@gmail.com',
  whatsapp: '5527988784048',
  linkedin: 'https://www.linkedin.com/in/eduardoklitzkee/',
  github: 'https://github.com/EduardoKtzz',
};

export function escreverMensagem({ nome, assunto, texto }, t = preencher) {
  const remetente = nome.trim();
  const abertura = remetente ? t('Olá, Eduardo! Aqui é {nome}.', { nome: remetente }) : t('Olá, Eduardo!');
  return [abertura, t('Assunto: {assunto}.', { assunto }), texto.trim()].filter(Boolean).join('\n\n');
}

export function linkWhatsApp(dados, t) {
  return `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(escreverMensagem(dados, t))}`;
}

export function linkEmail(dados, t = preencher) {
  const assunto = encodeURIComponent(t('{assunto}, pelo portfólio', { assunto: dados.assunto }));
  return `mailto:${CONTATO.email}?subject=${assunto}&body=${encodeURIComponent(escreverMensagem(dados, t))}`;
}
