/**
 * QR Code de verdade, para endereços de até 42 letras.
 *
 * Usa sempre a versão 3 (29 por 29 módulos) com correção de erros média, que
 * basta para o endereço do site e deixa a conta curta: um bloco só, sem
 * intercalar. Só contas aqui, sem tocar na página, para poder testar no Node.
 */
export const TAMANHO = 29;
const DADOS = 44; // bytes de conteúdo
const CORRECAO = 26; // bytes de correção de erros
const ALINHAMENTO = 22; // centro do quadrado pequeno

// ---------- Correção de erros (Reed-Solomon) ----------

/** Multiplicação no corpo de 256 elementos que o QR usa. */
export function vezes(a, b) {
  let total = 0;
  for (let i = 7; i >= 0; i--) {
    total = (total << 1) ^ ((total >> 7) * 0x11d);
    total ^= ((b >> i) & 1) * a;
  }
  return total;
}

function gerador(grau) {
  const termos = new Array(grau).fill(0);
  termos[grau - 1] = 1;
  let raiz = 1;
  for (let i = 0; i < grau; i++) {
    for (let j = 0; j < grau; j++) {
      termos[j] = vezes(termos[j], raiz) ^ (termos[j + 1] ?? 0);
    }
    raiz = vezes(raiz, 2);
  }
  return termos;
}

function correcao(dados) {
  const divisor = gerador(CORRECAO);
  const resto = new Array(CORRECAO).fill(0);
  for (const byte of dados) {
    const fator = byte ^ resto.shift();
    resto.push(0);
    divisor.forEach((termo, i) => (resto[i] ^= vezes(termo, fator)));
  }
  return resto;
}

// ---------- Conteúdo ----------

function bytesDoTexto(texto) {
  const letras = [...new TextEncoder().encode(texto)];
  if (letras.length > DADOS - 2) throw new RangeError('Texto longo demais para este QR Code');
  const bits = [];
  const por = (valor, quantos) => {
    for (let i = quantos - 1; i >= 0; i--) bits.push((valor >> i) & 1);
  };
  por(0b0100, 4); // modo de bytes
  por(letras.length, 8);
  letras.forEach((letra) => por(letra, 8));
  por(0, 4); // fim do conteúdo

  const bytes = [];
  for (let i = 0; i < bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let sobra = 0xec; bytes.length < DADOS; sobra ^= 0xec ^ 0x11) bytes.push(sobra);
  return bytes;
}

// ---------- Desenho ----------

const MASCARAS = [
  (x, y) => (x + y) % 2,
  (x, y) => y % 2,
  (x) => x % 3,
  (x, y) => (x + y) % 3,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
  (x, y) => ((x * y) % 2) + ((x * y) % 3),
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
];

const grade = () => Array.from({ length: TAMANHO }, () => new Array(TAMANHO).fill(null));

/** Os três olhos, o alinhamento e as linhas de contagem. O resto fica null. */
function partesFixas() {
  const g = grade();
  const quadrado = (cx, cy, raio, claro) => {
    for (let dy = -raio; dy <= raio; dy++) {
      for (let dx = -raio; dx <= raio; dx++) {
        const distancia = Math.max(Math.abs(dx), Math.abs(dy));
        if (g[cy + dy]?.[cx + dx] !== undefined) g[cy + dy][cx + dx] = !claro.includes(distancia);
      }
    }
  };
  for (let i = 0; i < TAMANHO; i++) g[6][i] = g[i][6] = i % 2 === 0;
  quadrado(3, 3, 4, [2, 4]);
  quadrado(TAMANHO - 4, 3, 4, [2, 4]);
  quadrado(3, TAMANHO - 4, 4, [2, 4]);
  quadrado(ALINHAMENTO, ALINHAMENTO, 2, [1]);
  return g;
}

/** Os 15 bits que dizem ao leitor qual máscara foi usada, em dois lugares. */
function porFormato(g, mascara) {
  let resto = mascara; // correção média vale 00 nos dois primeiros bits
  for (let i = 0; i < 10; i++) resto = (resto << 1) ^ ((resto >> 9) * 0x537);
  const bits = ((mascara << 10) | resto) ^ 0x5412;
  const bit = (i) => ((bits >> i) & 1) === 1;

  for (let i = 0; i <= 5; i++) g[i][8] = bit(i);
  g[7][8] = bit(6);
  g[8][8] = bit(7);
  g[8][7] = bit(8);
  for (let i = 9; i < 15; i++) g[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i++) g[8][TAMANHO - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) g[TAMANHO - 15 + i][8] = bit(i);
  g[TAMANHO - 8][8] = true;
}

/** A ordem em que os dados entram: de duas em duas colunas, subindo e descendo. */
function* caminho() {
  for (let direita = TAMANHO - 1; direita >= 1; direita -= 2) {
    if (direita === 6) direita = 5; // pula a coluna de contagem
    const subindo = ((direita + 1) & 2) === 0;
    for (let passo = 0; passo < TAMANHO; passo++) {
      const y = subindo ? TAMANHO - 1 - passo : passo;
      yield [direita, y];
      yield [direita - 1, y];
    }
  }
}

/** Quanto o desenho atrapalha um leitor: manchas e sequências da mesma cor. */
function incomodo(g) {
  let pontos = 0;
  for (let y = 0; y < TAMANHO; y++) {
    let linha = 0;
    let coluna = 0;
    for (let x = 0; x < TAMANHO; x++) {
      linha = x && g[y][x] === g[y][x - 1] ? linha + 1 : 1;
      coluna = x && g[x][y] === g[x - 1][y] ? coluna + 1 : 1;
      pontos += (linha === 5 ? 3 : linha > 5 ? 1 : 0) + (coluna === 5 ? 3 : coluna > 5 ? 1 : 0);
      const cor = g[y][x];
      if (x && y && cor === g[y][x - 1] && cor === g[y - 1][x] && cor === g[y - 1][x - 1]) pontos += 3;
    }
  }
  return pontos;
}

/** A grade do QR Code: linhas de true (escuro) e false (claro). */
export function qrCode(texto) {
  const dados = bytesDoTexto(texto);
  const bytes = [...dados, ...correcao(dados)];

  const tentativas = MASCARAS.map((mascara, numero) => {
    const g = partesFixas();
    porFormato(g, numero);
    let i = 0;
    for (const [x, y] of caminho()) {
      if (g[y][x] !== null) continue;
      const bit = ((bytes[i >> 3] ?? 0) >> (7 - (i & 7))) & 1;
      g[y][x] = (bit === 1) !== (mascara(x, y) === 0);
      i++;
    }
    return g;
  });
  return tentativas.reduce((melhor, g) => (incomodo(g) < incomodo(melhor) ? g : melhor));
}
