// Lançamentos dos módulos 1 a 11 do plano financeiro da Aura Glow
// (transcritos do trabalho de ADM 202/2026). Servem de exemplo no modo
// demonstração e de caso de conferência do motor de cálculo.

const it = (id, campos) => ({ id, ...campos });

const M1 = [
  ['notebook', 'NOTEBOOK', 'Máquinas', 2, 2500, 5],
  ['prateleiras', 'KIT PRATELEIRAS', 'Móveis', 1, 5000, 10],
  ['lustre', 'LUSTRE', 'Instalações/Reformas', 1, 447, 10],
  ['omie', 'SISTEMA OMIE', 'Sistema', 1, 419, 0],
  ['vitrine', 'MÓVEL PARA VITRINE', 'Móveis', 1, 433, 5],
  ['espelho', 'ESPELHO', 'Móveis', 2, 500, 5],
  ['busto', 'BUSTO PORTA COLARES', 'Utensílios', 6, 46.9, 5],
  ['expositor', 'EXPOSITOR DE JOIAS', 'Utensílios', 2, 352.6, 5],
  ['banqueta', 'BANQUETA', 'Móveis', 2, 343.12, 5],
  ['aromatizador', 'AROMATIZADOR DE AMBIENTE', 'Utensílios', 1, 50, 5],
  ['mop', 'MOP', 'Utensílios', 1, 69.29, 5],
  ['leitora', 'LEITORA BIPBIP', 'Equipamentos de Informática', 1, 106.9, 5],
  ['letreiro', 'LETREIRO', 'Instalações/Reformas', 1, 169.47, 5],
  ['cafeteira', 'CAFETEIRA', 'Utensílios', 1, 432.67, 5],
  ['filtro', 'FILTRO DE ÁGUA', 'Utensílios', 1, 294.49, 3],
  ['xicaras', 'KIT XÍCARAS', 'Utensílios', 1, 89, 5],
];

const M3 = [
  ['Alvará de localização e funcionamento', 62.2],
  ['Certificado ou regularização do Corpo de Bombeiros', 200],
  ['Honorários iniciais de contador ou despachante', 500],
  ['Pequenos reparos e reforma inicial', 1000],
  ['Adequações elétricas e iluminação', 500],
  ['Instalação de equipamentos', 500],
  ['Limpeza pós obra e higienização inicial', 300],
  ['Criação da identidade visual e logotipo', 200],
  ['Fachada, placa ou adesivação', 700],
  ['Material gráfico inicial', 200],
  ['Uniformes personalizados', 250],
  ['Campanha de inauguração', 500],
  ['Evento ou ação inaugural', 1000],
  ['Treinamento técnico inicial', 300],
  ['Treinamento de biossegurança e atendimento', 150],
  ['Reserva para imprevistos pré-operacionais', 2500],
];

// [id, produto, qtd/mês, preço, custo unitário (Módulo 8)]
const M5 = [
  ['colar-pedrarias', 'COLAR PEDRARIAS', 45, 37.8, 17.37],
  ['pulseira-simples', 'PULSEIRA SIMPLES', 33, 29.19, 13.42],
  ['anel-simples', 'ANEL SIMPLES', 58, 15.91, 7.31],
  ['anel-pedras', 'ANEL PEDRAS', 33, 30.5, 14.02],
  ['chocker-simples', 'CHOCKER SIMPLES', 45, 18.95, 8.71],
  ['brinco-festa', 'BRINCO FESTA', 33, 45.1, 20.73],
  ['brinco-basico', 'BRINCO BÁSICO', 94, 21.9, 10.06],
  ['brinco-trio', 'BRINCO TRIO', 45, 26.27, 12.08],
  ['lencos', 'LENÇOS', 45, 14.6, 6.71],
  ['clutch', 'CLUTCH BOLSA FESTA', 23, 62.62, 28.78],
  ['bracelete', 'BRACELETE ESTRUTURADO', 70, 32.1, 14.75],
  ['colar-simples', 'COLAR SIMPLES', 58, 29.05, 13.35],
  ['colar-letras', 'COLAR COM LETRAS / NOME', 33, 26.27, 12.08],
  ['chocker-brilho', 'CHOCKER BRILHO', 33, 17.5, 8.04],
  ['pulseira-pedrarias', 'PULSEIRA COM PEDRARIAS', 33, 35, 16.09],
  ['brinco-piercing', 'BRINCO PIERCING', 23, 58.22, 26.76],
];

const M11 = [
  ['Água', 29.44], ['Energia elétrica', 63.08], ['Internet', 42.05], ['Contador', 147.17],
  ['Plano OMIE', 176.19], ['META / Instagram', 210.25], ['Embalagens e-commerce', 504.59],
  ['Juros do financiamento', 302.37], ['Impressora de etiquetas', 55.92],
  ['Manutenção e reposição', 88.59], ['Seguro', 37.85],
];

export const lancamentosAuraGlow = {
  m1: { itens: M1.map(([id, nome, categoria, qtd, valorUnit]) => it(id, { nome, categoria, qtd, valorUnit })) },
  m2: { estoqueInicial: 33000, prazoVendasDias: 10, prazoComprasDias: 10, prazoEstoqueDias: 68 },
  m3: { itens: M3.map(([nome, valor], i) => it('p' + (i + 1), { nome, valor })) },
  m4: { pctProprio: 30, fontes: ['Empréstimo bancário', 'Investidor-anjo'] },
  m5: { itens: M5.map(([id, nome, qtd, precoUnit]) => it(id, { nome, qtd, precoUnit })) },
  m6: { itens: [] },
  m7: { pctImpostos: 4.84, pctComissao: 5, modoImposto: 'manual', tipoAtividade: 'comercio' },
  m8: { custosUnit: Object.fromEntries(M5.map(([id, , , , custo]) => [id, custo])) },
  m9: {
    itens: [],
    prolabore: [
      it('socia1', { funcao: 'Sócia administradora (pró-labore)', qtd: 1, valor: 3000 }),
      it('socia2', { funcao: 'Sócia financeira (pró-labore)', qtd: 1, valor: 3000 }),
    ],
    modoEncargos: 'grupos',
    regimeEncargos: 'simples',
  },
  m10: { vidasUteis: Object.fromEntries(M1.map(([id, , , , , vida]) => [id, vida])) },
  m11: { itens: M11.map(([nome, valor], i) => it('f' + (i + 1), { nome, valor })) },
};

// Resultados publicados no trabalho (gerados pela PPF), usados na conferência.
export const resultadosEsperadosAuraGlow = {
  investFixo: 15183.66,
  caixaMinimo: 43295.73,
  capitalGiroTotal: 76295.73,
  investPreOp: 8862.2,
  investimentoTotal: 100341.59,
  faturamento: 20142.98,
  custoComercializacao: 1982.07,
  cmv: 9257.53,
  maoDeObra: 6000,
  depreciacaoMensal: 203.96,
  custoFixoTotal: 7861.46,
  custoVariavelTotal: 11239.6,
  margemContribuicao: 8903.38,
  resultadoOperacional: 1041.92,
  pontoEquilibrio: 213428.85,
  lucratividade: 5.2,
  rentabilidade: 12.5,
  prazoRetorno: 8.0,
};
