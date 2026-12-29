/*
 * Roda antes de a página aparecer, para ela já nascer no tema e no idioma que
 * a pessoa escolheu. Por isso é um script comum no <head>, e não um módulo.
 */
(function () {
  var html = document.documentElement;
  var pedido = new URLSearchParams(location.search).get('idioma');
  var idioma = /^(pt|en|es)$/.test(pedido) ? pedido : null;
  try {
    if (localStorage.getItem('tema') === 'escuro') html.dataset.tema = 'escuro';
    if (idioma) localStorage.setItem('idioma', idioma);
    else idioma = localStorage.getItem('idioma');
  } catch (erro) {
    // Sem acesso ao armazenamento, vale o que está no endereço
  }
  if (idioma !== 'en' && idioma !== 'es') return;
  html.dataset.idioma = idioma;
  // Esconde o português até a tradução chegar, com um limite de espera
  html.classList.add('traduzindo');
  setTimeout(function () {
    html.classList.remove('traduzindo');
  }, 1500);
})();
