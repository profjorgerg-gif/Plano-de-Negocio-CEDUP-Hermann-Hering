// Conferência do motor de cálculo com o plano financeiro da Aura Glow.
// Rodar com:  npm run conferir
import { calcular, calcularCenario, projetarFluxoCaixa, calcularVPL, calcularTIRMensal, alertasNegocio, calcularSimples } from './calculos.js';
import { lancamentosAuraGlow, resultadosEsperadosAuraGlow } from './exemploAuraGlowFinanceiro.js';

const calc = calcular(lancamentosAuraGlow);
let falhas = 0;
const linha = (nome, obtido, esperado, tol) => {
  const ok = Math.abs(obtido - esperado) <= tol;
  if (!ok) falhas++;
  console.log(`${ok ? '✔' : '✘'} ${nome.padEnd(24)} obtido ${obtido.toFixed(2).padStart(12)}   esperado ${esperado.toFixed(2).padStart(12)}`);
};

console.log('Plano financeiro da Aura Glow — conferência dos módulos 1 a 13\n');
for (const [k, esperado] of Object.entries(resultadosEsperadosAuraGlow)) {
  const decimais = ['lucratividade', 'rentabilidade', 'prazoRetorno'].includes(k) ? 0.05 : 0.02;
  linha(k, calc[k], esperado, decimais);
}

// Fluxo nominal de 12 meses, VPL e TIR (funções matemáticas)
const fluxo = projetarFluxoCaixa(calc, 0, null, 120);
const tmaMensal = Math.pow(1.12, 1 / 12) - 1;
const vpl = calcularVPL(fluxo, tmaMensal);
const tir = calcularTIRMensal(fluxo);
console.log(`\nFluxo nominal de 10 anos (sem curva de arranque): VPL a 12% a.a. = ${vpl.toFixed(2)}; TIR = ${tir === null ? '—' : ((Math.pow(1 + tir, 12) - 1) * 100).toFixed(2) + '% a.a.'}`);
const vplZero = calcularVPL(fluxo, tir ?? 0);
linha('VPL na TIR (≈ 0)', vplZero, 0, 1);

// Cenário: queda de 10% nas vendas
const c = calcularCenario(calc, { variacaoFaturamento: -10 });
console.log(`Cenário −10% nas vendas: resultado mensal ${c.resultadoOperacional.toFixed(2)}`);
console.log('Alertas:', alertasNegocio(calc).map((a) => a.texto).join(' | '));
const s = calcularSimples('comercio', calc.faturamento * 12);
if (s) console.log(`Simples Nacional (${s.nome}): alíquota efetiva ${(s.aliquotaEfetiva * 100).toFixed(2)}%`);

// Mesmo plano digitado nas seções da plataforma (números com vírgula, Simples automático)
const { contextoFinanceiro } = await import('./adaptador.js');
const { exemploAuraGlow } = await import('../data/exemploAuraGlow.js');
const ctx = contextoFinanceiro(exemploAuraGlow);
console.log('\nPelas seções do plano (como o aluno preenche):');
for (const k of ['investimentoTotal', 'cmv', 'custoFixoTotal', 'resultadoOperacional', 'pontoEquilibrio']) linha(k, ctx.calc[k], resultadosEsperadosAuraGlow[k], 0.02);
linha('alíquota Simples (%)', ctx.lanc.m7.pctImpostos, 4.84, 0.001);

// Curva de arranque (padrão 40% → 60% → 80%) e sazonalidade
const tirTxt = (c) => (c.tirAnual === null ? '—' : c.tirAnual.toFixed(1) + '% a.a.');
const semCurva = contextoFinanceiro({ ...exemploAuraGlow, fin_fluxo: { ...exemploAuraGlow.fin_fluxo, arranque: 'nao' } });
console.log(`\nFluxo na plataforma sem curva: retorno no mês ${semCurva.resumo.mesRet}, VPL ${semCurva.vpl.toFixed(2)}, TIR ${tirTxt(semCurva)}`);
console.log(`Fluxo na plataforma com arranque ${ctx.curva?.arranque.map((x) => x * 100 + '%').join(' → ')}: retorno no mês ${ctx.resumo.mesRet}, VPL ${ctx.vpl.toFixed(2)}, TIR ${tirTxt(ctx)}`);
const perda = [0.6, 0.4, 0.2].reduce((a, x) => a + x, 0) * (ctx.calc.faturamento - ctx.calc.custoVariavelTotal);
linha('arranque: perda no 1º ano', semCurva.fluxoL[12].saldo - ctx.fluxoL[12].saldo, perda, 0.02);
const { sazonalidade } = await import('../plano/segmentos.js');
const sz = sazonalidade('Semijoias / acessórios');
linha('sazonalidade: média dos 12 fatores', sz.reduce((a, b) => a + b, 0) / 12, 1, 0.01);

// Capacidade (seção de Produção do exemplo)
const { calcularCapacidade } = await import('../producao/capacidade.js');
const cap = calcularCapacidade(exemploAuraGlow.identificacao.segmento, exemploAuraGlow.producao.cap, ctx.lanc.m5.itens);
console.log(`\nCapacidade (${exemploAuraGlow.identificacao.segmento}): ${Math.round(cap.capacidade)} ${cap.modelo.unidade}/mês, gargalo "${cap.gargalo.r.nome}", demanda ${Math.round(cap.demanda)}, utilização ${(cap.utilizacao * 100).toFixed(0)}% (pico ${(cap.utilizacaoPico * 100).toFixed(0)}%)`);
// 2 vendedoras × (60/15 por h) × 6 h × 26 dias × 85% = 1060,8 clientes
linha('capacidade das vendedoras', cap.linhas.find((l) => l.r.id === 'vend').capEq, 2 * 4 * 6 * 26 * 0.85, 0.01);

console.log(falhas ? `\n${falhas} diferença(s) encontrada(s).` : '\nTodos os valores conferem com o trabalho publicado.');
process.exit(falhas ? 1 : 0);
