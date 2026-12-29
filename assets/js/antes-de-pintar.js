/*
 * Roda antes de a página aparecer, para ela já nascer no tema e no idioma que
 * a pessoa escolheu. Por isso é um script comum no <head>, e não um módulo.
 */
(function () {
  var html = document.documentElement;
  try {
    if (localStorage.getItem('tema') === 'escuro') html.dataset.tema = 'escuro';
  } catch (erro) {
    // Sem acesso ao armazenamento, o site abre no tema claro
  }
})();
