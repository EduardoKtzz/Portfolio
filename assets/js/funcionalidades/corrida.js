import { busca, criar, doSite, menosMovimento } from '../nucleo/pagina.js';
import { classificar, progresso, ultrapassagens } from '../logica/corrida.js';

const META = 25;
const NOMES = ['Você', 'Colega 1', 'Colega 2', 'Colega 3'];

/**
 * Corrida da produção: cada pedido conferido anda um pouco na pista.
 * A pessoa confere no botão; os colegas andam sozinhos.
 */
export function iniciarCorrida(secao) {
  if (!secao) return;
  const pista = busca('.pista', secao);
  const aviso = busca('.corrida__aviso', secao);
  const botao = busca('[data-conferir]', secao);

  let pilotos = [];
  let ordem = NOMES;
  let relogios = [];
  let estado = 'parada'; // parada, correndo ou encerrada

  function criarRaia(nome) {
    const raia = criar('li', `raia ${nome === 'Você' ? 'raia--sua' : ''}`);
    const kart = criar('div', 'raia__kart');
    for (const arquivo of ['assets/logos/ges/marca-fundo-escuro.svg', 'assets/img/kart.svg']) {
      const parte = criar('img');
      parte.src = doSite(arquivo);
      parte.alt = '';
      kart.append(parte);
    }
    const trilho = criar('div', 'raia__trilho');
    trilho.append(kart);
    const total = criar('strong', 'raia__total', '0');
    const lugar = criar('span', 'raia__lugar');
    raia.append(criar('span', 'raia__nome', nome), trilho, total, lugar);
    return { nome, pedidos: 0, raia, kart, total, lugar };
  }

  function mostrar() {
    const agora = classificar(pilotos);
    const nomes = agora.map((p) => p.nome);
    agora.forEach((piloto, i) => {
      piloto.raia.style.setProperty('--andou', progresso(piloto, META));
      piloto.total.textContent = piloto.pedidos;
      piloto.lugar.textContent = `${i + 1}º`;
    });
    for (const nome of ultrapassagens(ordem, nomes)) {
      const { kart } = pilotos.find((p) => p.nome === nome);
      if (!menosMovimento()) kart.animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], 320);
      if (nome === 'Você') aviso.textContent = `Você passou para ${nomes.indexOf('Você') + 1}º.`;
    }
    ordem = nomes;
  }

  function conferir(piloto) {
    if (estado !== 'correndo') return;
    piloto.pedidos++;
    mostrar();
    if (piloto.pedidos >= META) encerrar(piloto);
  }

  function encerrar(campeao) {
    estado = 'encerrada';
    relogios.forEach(clearTimeout);
    campeao.raia.classList.add('campea');
    aviso.textContent = campeao.nome === 'Você'
      ? 'Você bateu a meta primeiro.'
      : `${campeao.nome} bateu a meta primeiro. Você ficou em ${ordem.indexOf('Você') + 1}º.`;
    botao.textContent = 'Correr de novo';
    // Evita que um clique de conferência atrasado recomece a corrida.
    botao.disabled = true;
    setTimeout(() => (botao.disabled = false), 900);
    if (campeao.nome === 'Você' && !menosMovimento()) soltarEtiquetas();
  }

  /** Comemoração: etiquetas em vez de confete. */
  function soltarEtiquetas() {
    for (let i = 0; i < 26; i++) {
      const papel = criar('span', 'papelzinho');
      papel.setAttribute('aria-hidden', 'true');
      papel.style.left = `${Math.random() * 100}%`;
      pista.append(papel);
      papel.animate(
        [
          { transform: 'translateY(-3rem) rotate(0deg)', opacity: 1 },
          { transform: `translateY(${pista.clientHeight}px) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0 },
        ],
        { duration: 1300 + Math.random() * 1200, delay: Math.random() * 400, easing: 'ease-in', fill: 'both' },
      ).finished.finally(() => papel.remove());
    }
  }

  function largar() {
    estado = 'correndo';
    botao.textContent = 'Conferir pedido';
    aviso.textContent = `Valendo. A meta é de ${META} pedidos.`;
    relogios = [];
    pilotos.slice(1).forEach((piloto, i) => {
      const proximo = () => {
        relogios[i] = setTimeout(() => {
          conferir(piloto);
          if (estado === 'correndo') proximo();
        }, 230 + Math.random() * 330);
      };
      proximo();
    });
  }

  function preparar() {
    pilotos = NOMES.map(criarRaia);
    ordem = NOMES;
    pista.replaceChildren(...pilotos.map((p) => p.raia));
    mostrar();
    estado = 'parada';
  }

  botao.addEventListener('click', () => {
    if (estado === 'correndo') return conferir(pilotos[0]);
    if (estado === 'encerrada') preparar();
    largar();
  });
  preparar();
}
