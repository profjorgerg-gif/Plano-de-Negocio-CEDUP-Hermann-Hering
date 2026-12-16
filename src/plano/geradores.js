// Geradores e validadores de documentos FICTÍCIOS para fins didáticos.
// CNPJ: módulo 11 (IN RFB nº 2.229/2024 — aceita o formato alfanumérico
// emitido desde julho/2026: cada caractere vale o código ASCII − 48).
// IE de SC: 9 dígitos, último é DV pelo módulo 11 (pesos 9 a 2).

const NUM = '0123456789';
const ALFA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const sorteia = (chars, n) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
const valor = (ch) => ch.charCodeAt(0) - 48;

function dvMod11(base, pesos) {
  const soma = base.split('').reduce((s, ch, i) => s + valor(ch) * pesos[i], 0);
  const r = soma % 11;
  return r < 2 ? 0 : 11 - r;
}
const P1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const P2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export const formatarCnpj = (c) => `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}`;

export function gerarCnpj(alfanumerico = false) {
  // raiz (8) + estabelecimento matriz 0001
  const raiz = alfanumerico ? sorteia(ALFA, 8) : sorteia(NUM, 8);
  const base = raiz + '0001';
  const d1 = dvMod11(base, P1);
  const d2 = dvMod11(base + d1, P2);
  return formatarCnpj(base + d1 + d2);
}

export function validarCnpj(texto) {
  const c = String(texto || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (c.length !== 14 || !/^\d{2}$/.test(c.slice(12))) return false;
  if (/^(\d)\1{13}$/.test(c)) return false;
  const base = c.slice(0, 12);
  const d1 = dvMod11(base, P1);
  const d2 = dvMod11(base + d1, P2);
  return c.slice(12) === `${d1}${d2}`;
}

const PESOS_IE_SC = [9, 8, 7, 6, 5, 4, 3, 2];
const formatarIe = (c) => `${c.slice(0, 3)}.${c.slice(3, 6)}.${c.slice(6)}`;
export function gerarIeSC() {
  const base = sorteia('123456789', 1) + sorteia(NUM, 7);
  return formatarIe(base + dvMod11(base, PESOS_IE_SC));
}
export function validarIeSC(texto) {
  const c = String(texto || '').replace(/\D/g, '');
  if (c.length !== 9) return false;
  return Number(c[8]) === dvMod11(c.slice(0, 8), PESOS_IE_SC);
}

// Inscrição municipal: cada município tem seu próprio formato; aqui, um número de cadastro fictício.
export const gerarIM = () => sorteia('123456789', 1) + sorteia(NUM, 5);

export const GERADORES = {
  cnpj: { gerar: () => gerarCnpj(false), validar: validarCnpj, rotulo: 'Gerar CNPJ fictício' },
  ieSC: { gerar: gerarIeSC, validar: validarIeSC, rotulo: 'Gerar IE fictícia (SC)' },
  im: { gerar: gerarIM, validar: null, rotulo: 'Gerar número fictício' },
};
