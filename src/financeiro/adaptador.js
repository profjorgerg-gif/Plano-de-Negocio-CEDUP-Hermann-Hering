// Converte o que a equipe preencheu nas seções financeiras do plano
// (fin_m1 … fin_m11) para a estrutura de lançamentos usada pelo motor de
// cálculo (calculos.js), e monta o "contexto" financeiro do plano.
import { calcular, calcularSimples, totalEncargosGrupo, ENCARGOS_GRUPOS, alertasNegocio, calcularCenario, fluxoAteRetorno, resumoFluxoLongo, fluxoPorAno, calcularVPL, calcularTIRMensal } from './calculos.js';
import { referencias, sazonalidade } from '../plano/segmentos.js';

export const n = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const x = parseFloat(String(v).replace(/\./g, '').replace(',', '.'));
  return isFinite(x) ? x : 0;
};
const linhas = (d, k) => (Array.isArray(d?.[k]) ? d[k] : []);
// identificador estável de uma linha de tabela (id gerado ou, em dados antigos, o nome)
export const idLinha = (l, i) => l?.id || (l?.nome ? 'n:' + l.nome : 'i' + i);

export function lancDoPlano(D = {}) {
  const m1 = D.fin_m1 || {}, m2 = D.fin_m2 || {}, m3 = D.fin_m3 || {}, m4 = D.fin_m4 || {}, m5 = D.fin_m5 || {};
  const m6 = D.fin_m6 || {}, m7 = D.fin_m7 || {}, m8 = D.fin_m8 || {}, m9 = D.fin_m9 || {}, m10 = D.fin_m10 || {}, m11 = D.fin_m11 || {};
  const itens5 = linhas(m5, 'itens').map((l, i) => ({ id: idLinha(l, i), nome: l.nome, qtd: n(l.qtd), precoUnit: n(l.precoUnit) }));
  const fat = itens5.reduce((s, p) => s + p.qtd * p.precoUnit, 0);
  const modo = m7.modoImposto || 'simples';
  const simples = modo === 'simples' && m7.tipoAtividade ? calcularSimples(m7.tipoAtividade, fat * 12) : null;
  const pctImpostos = simples ? Number((simples.aliquotaEfetiva * 100).toFixed(2)) : n(m7.pctImpostos);
  return {
    m1: { itens: linhas(m1, 'itens').map((l, i) => ({ id: idLinha(l, i), nome: l.nome, categoria: l.categoria, qtd: n(l.qtd), valorUnit: n(l.valorUnit) })) },
    m2: { estoqueInicial: n(m2.estoqueInicial), prazoVendasDias: n(m2.prazoVendasDias), prazoEstoqueDias: n(m2.prazoEstoqueDias), prazoComprasDias: n(m2.prazoComprasDias) },
    m3: { itens: linhas(m3, 'itens').map((l, i) => ({ id: idLinha(l, i), nome: l.nome, valor: n(l.valor) })) },
    m4: { pctProprio: m4.pctProprio === undefined || m4.pctProprio === '' ? 100 : n(m4.pctProprio) },
    m5: { itens: itens5 },
    m6: { itens: linhas(m6, 'itens') },
    m7: {
      pctImpostos, pctComissao: n(m7.pctComissao), modoImposto: modo, tipoAtividade: m7.tipoAtividade || '',
      canalOnline: { pct: n(m7.onlinePct), plataformaPct: n(m7.onlinePlataformaPct), fretePct: n(m7.onlineFretePct), prazoDias: n(m7.onlinePrazoDias) },
    },
    m8: { custosUnit: Object.fromEntries(Object.entries(m8.custosUnit || {}).map(([k, v]) => [k, n(v)])) },
    m9: {
      itens: linhas(m9, 'itens').map((l, i) => ({ id: idLinha(l, i), funcao: l.funcao, qtd: n(l.qtd), salario: n(l.salario), vt: n(l.vt), vr: n(l.vr) })),
      prolabore: linhas(m9, 'prolabore').map((l, i) => ({ id: idLinha(l, i), funcao: l.funcao, qtd: n(l.qtd), valor: n(l.valor) })),
      modoEncargos: 'grupos',
      regimeEncargos: m9.regimeEncargos === 'lucroReal' ? 'lucroReal' : 'simples',
    },
    m10: { vidasUteis: Object.fromEntries(Object.entries(m10.vidasUteis || {}).map(([k, v]) => [k, v === '' || v === undefined ? undefined : n(v)]).filter(([, v]) => v !== undefined)) },
    m11: { itens: linhas(m11, 'itens').map((l, i) => ({ id: idLinha(l, i), nome: l.nome, valor: n(l.valor) })) },
    simples,
  };
}

// Contexto financeiro do plano: lançamentos, cálculo, fluxo de caixa, VPL e TIR.
export function contextoFinanceiro(D = {}) {
  const lanc = lancDoPlano(D);
  const calc = calcular(lanc);
  const fl = D.fin_fluxo || {};
  const taxa = n(fl.crescimento);
  const tmaAnual = fl.tma === undefined || fl.tma === '' ? 12 : n(fl.tma);
  const segmento = D.identificacao?.segmento || '';
  const refs = referencias(segmento);
  const curva = curvaDoPlano(fl, refs, segmento, D.identificacao?.inicio);
  const fluxoL = calc.investimentoTotal > 0 ? fluxoAteRetorno(calc, taxa, curva) : [];
  const tmaMensal = Math.pow(1 + tmaAnual / 100, 1 / 12) - 1;
  const vpl = fluxoL.length ? calcularVPL(fluxoL, tmaMensal) : 0;
  const tirMensal = fluxoL.length ? calcularTIRMensal(fluxoL) : null;
  const tirAnual = tirMensal === null ? null : (Math.pow(1 + tirMensal, 12) - 1) * 100;
  const resumo = fluxoL.length ? resumoFluxoLongo(fluxoL) : { mesRet: null, anoRet: null, anos: 0 };
  const porAno = fluxoL.length ? fluxoPorAno(fluxoL) : [];
  const cenarios = linhasCenarios(D, calc);
  const margemSeguranca = calc.pontoEquilibrio && calc.receitaAnual > 0 ? ((calc.receitaAnual - calc.pontoEquilibrio) / calc.receitaAnual) * 100 : null;
  const regime = lanc.m9.regimeEncargos;
  const pctEncargos = totalEncargosGrupo(regime);
  const inss = (ENCARGOS_GRUPOS[regime].grupoA.find((g) => g.nome.startsWith('Previdência')) || { pct: 0 }).pct;
  return {
    pctEncargos,
    maoDeObraLinha: (l) => n(l.qtd) * n(l.salario) * (1 + pctEncargos / 100) + n(l.qtd) * (n(l.vt) + n(l.vr)),
    prolaboreLinha: (l) => n(l.qtd) * n(l.valor) * (1 + inss / 100),
    cenarioDe: (l) => calcularCenario(calc, { variacaoFaturamento: n(l.fat), variacaoCustoVariavel: n(l.cv), variacaoCustoFixo: n(l.cf) }),
    D, lanc, calc, simples: lanc.simples, segmento, refs, curva, fluxoL, porAno, vpl, tirAnual, tmaAnual, resumo, cenarios, margemSeguranca,
    alertas: alertasNegocio(calc),
    recursosProprios: (calc.investimentoTotal * lanc.m4.pctProprio) / 100,
  };
}

function linhasCenarios(D, calc) {
  return linhas(D.fin_cenarios, 'cenarios').map((c) => ({ ...c, r: calcularCenario(calc, { variacaoFaturamento: n(c.fat), variacaoCustoVariavel: n(c.cv), variacaoCustoFixo: n(c.cf) }) }));
}

export { calcularCenario };

// Curva do fluxo de caixa (só afeta o fluxo, o VPL e a TIR; os indicadores do mês médio não mudam).
// Arranque: o faturamento dos primeiros meses fica abaixo do planejado enquanto a clientela se forma
// (ligado por padrão, com 40% → 60% → 80% ou os valores informados). Sazonalidade: fatores típicos do
// segmento mês a mês (desligada por padrão), a partir do mês de abertura.
export function curvaDoPlano(fl = {}, refs = referencias(''), segmento = '', inicio = '') {
  const comArranque = fl.arranque !== 'nao';
  const comSaz = fl.sazonalidade === 'sim';
  const pct = (v, padrao) => (v === undefined || v === '' ? padrao : n(v));
  const arranque = comArranque
    ? [pct(fl.arr1, refs.arr1), pct(fl.arr2, refs.arr2), pct(fl.arr3, refs.arr3)].map((x) => Math.min(1, Math.max(0.05, x / 100)))
    : [];
  while (arranque.length && arranque[arranque.length - 1] >= 1) arranque.pop();
  const mesInicio = n(fl.mesInicio) || (/^\d{4}-\d{2}/.test(inicio || '') ? Number(inicio.slice(5, 7)) : 1);
  if (!arranque.length && !comSaz) return null;
  return { arranque, sazonal: comSaz ? sazonalidade(segmento) : null, mesInicio };
}
