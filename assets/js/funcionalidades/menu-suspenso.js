/**
 * Um botão que abre e fecha um painel. Usado pelo menu do celular e pelo
 * idioma. Fecha com Esc, com um clique fora, ao escolher um item ou quando o
 * teclado sai dele.
 */
export function iniciarMenuSuspenso(botao, painel) {
  const aberto = () => botao.getAttribute('aria-expanded') === 'true';

  function mudar(abrir) {
    botao.setAttribute('aria-expanded', abrir);
    painel.classList.toggle('aberto', abrir);
  }

  botao.addEventListener('click', () => mudar(!aberto()));
  painel.addEventListener('click', (evento) => {
    if (evento.target.closest('a, button')) mudar(false);
  });
  document.addEventListener('pointerdown', ({ target }) => {
    if (aberto() && !painel.contains(target) && !botao.contains(target)) mudar(false);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || !aberto()) return;
    mudar(false);
    botao.focus();
  });
  painel.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && !painel.contains(relatedTarget) && relatedTarget !== botao) mudar(false);
  });
  mudar(false);
}
