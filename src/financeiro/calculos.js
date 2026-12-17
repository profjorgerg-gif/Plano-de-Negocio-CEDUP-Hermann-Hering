// =====================================================================
// MOTOR DE CÁLCULO FINANCEIRO DO PLANO DE NEGÓCIO
// ---------------------------------------------------------------------
// Cópia independente do motor da Plataforma do Plano Financeiro (PPF),
// build de 15/12/2026 (Prof. Jorge Lima Cardoso, CEDUP Hermann Hering).
// Os dois sistemas NÃO se comunicam: a PPF continua sendo usada de forma
// isolada; o Plano de Negócio tem a sua própria cópia destas funções.
// Se uma regra financeira mudar na PPF, ela precisa ser trazida para cá.
// Funções puras (sem tela e sem banco de dados).
// =====================================================================

function defaultLancamentos() {
  return {
    m1: { itens: [] },
    m2: { estoqueInicial: 0, prazoVendasDias: 0, prazoComprasDias: 0, prazoEstoqueDias: 0 },
    m3: { itens: [] },
    m4: { pctProprio: 100 },
    m5: { itens: [] },
    m6: { itens: [] },
    m7: { pctImpostos: 0, pctComissao: 0, modoImposto: "simples", tipoAtividade: "" },
    m8: { custosUnit: {} },
    m9: { itens: [], modoEncargos: "grupos", regimeEncargos: "simples" },
    m10: { vidasUteis: {} },
    m11: { itens: [] },
  };
}

// Canais de venda (opcional, guardado em m7.canalOnline). Padrão 0% online: sem o campo, nada muda nas contas.
// pct = % do faturamento vendido online; plataformaPct e fretePct = custos extras do online (% do faturamento online);
// prazoDias = prazo médio de recebimento do online; pecasPedido e minPedido alimentam a Capacidade (expedição).
function canalOnlineInfo(l) {
  const c = (l && l.m7 && l.m7.canalOnline) || {};
  const n = (v) => { const x = Number(v); return Number.isFinite(x) && x > 0 ? x : 0; };
  const pct = Math.min(100, n(c.pct));
  const custoPct = n(c.plataformaPct) + n(c.fretePct);
  return { pct, p: pct / 100, plataformaPct: n(c.plataformaPct), fretePct: n(c.fretePct), custoPct, extraPct: (pct * custoPct) / 100, prazoDias: n(c.prazoDias), pecasPedido: n(c.pecasPedido), minPedido: n(c.minPedido), ativo: pct > 0 };
}

function mergeLancamentos(loaded) {
  const base = defaultLancamentos();
  if (!loaded) return base;
  const out = { ...base };
  Object.keys(base).forEach((k) => {
    out[k] = { ...base[k], ...(loaded[k] || {}) };
  });
  return out;
}

// Encargos sociais por grupo (A: básicos/legais, B: período não trabalhado,
// C: pagos em dinheiro, D: incidências cruzadas), para os dois regimes mais
// comuns entre pequenos negócios. Percentuais de referência sobre o
// salário — a diferença principal entre os regimes é que, no Simples
// Nacional, boa parte da Previdência Social patronal, o RAT e os "Terceiros"
// (Sistema S) já ficam embutidos no próprio DAS, então não entram aqui.
const ENCARGOS_GRUPOS = {
  simples: {
    nome: "Simples Nacional",
    grupoA: [
      { nome: "Previdência Social (INSS patronal)", pct: 0 },
      { nome: "FGTS", pct: 8 },
      { nome: "FGTS — provisão de multa rescisória", pct: 4 },
      { nome: "RAT — Risco de Acidente do Trabalho", pct: 0 },
      { nome: "Terceiros (Incra, Sesc, Sesi, Senai, Senac, Sebrae...)", pct: 0 },
    ],
    grupoB: [
      { nome: "Férias", pct: 8.3333 },
      { nome: "Adicional de Férias (1/3)", pct: 2.7778 },
    ],
    grupoC: [{ nome: "Décimo Terceiro Salário", pct: 8.3333 }],
    grupoD: [
      { nome: "FGTS sobre 13º Salário e Férias", pct: 1.5556 },
      { nome: "Previdência Social sobre 13º Salário e Férias", pct: 0 },
    ],
  },
  lucroReal: {
    nome: "Lucro Real / Presumido",
    grupoA: [
      { nome: "Previdência Social (INSS patronal)", pct: 20 },
      { nome: "FGTS", pct: 8 },
      { nome: "FGTS — provisão de multa rescisória", pct: 4 },
      { nome: "RAT — Risco de Acidente do Trabalho", pct: 3 },
      { nome: "Terceiros (Incra, Sesc, Sesi, Senai, Senac, Sebrae...)", pct: 5.8 },
    ],
    grupoB: [
      { nome: "Férias", pct: 8.3333 },
      { nome: "Adicional de Férias (1/3)", pct: 2.7778 },
    ],
    grupoC: [{ nome: "Décimo Terceiro Salário", pct: 8.3333 }],
    grupoD: [
      { nome: "FGTS sobre 13º Salário e Férias", pct: 1.5556 },
      { nome: "Previdência Social sobre 13º Salário e Férias", pct: 3.8889 },
    ],
  },
};

function totalEncargosGrupo(regime) {
  const r = ENCARGOS_GRUPOS[regime] || ENCARGOS_GRUPOS.simples;
  const soma = (lista) => lista.reduce((s, i) => s + i.pct, 0);
  return soma(r.grupoA) + soma(r.grupoB) + soma(r.grupoC) + soma(r.grupoD);
}

// Custo de mão de obra detalhado (Módulo 9): funcionários (salário + encargos +
// benefícios opcionais de VT/VR) e pró-labore dos sócios. Campos novos
// (vt, vr, prolabore) são opcionais: vazios = 0, e o total fica idêntico ao
// de antes da folha detalhada (Nº × salário × (1 + encargos)). Mesma função
// usada por calcular(), pela tela do Módulo 9 e pelos relatórios.
// Turnos da função (opcional): "Comercial" (horário comercial) é alternativa única; Manhã, Tarde e Noite podem ser combinados. Em branco = 1 turno.
const TURNOS_M9 = [["comercial", "Comercial", "horário comercial"], ["manha", "Manhã", "manhã"], ["tarde", "Tarde", "tarde"], ["noite", "Noite", "noite"]];

const m9TurnosSel = (it) => (Array.isArray(it?.turnosSel) ? it.turnosSel.filter((k) => TURNOS_M9.some((t) => t[0] === k)) : []);

const m9NTurnos = (it) => Math.max(1, m9TurnosSel(it).length);

const m9TxtTurnos = (it) => m9TurnosSel(it).map((k) => TURNOS_M9.find((t) => t[0] === k)[2]).join(" e ");

function detalheMaoDeObra(m9) {
  const base = m9 || {};
  const modo = base.modoEncargos || "grupos";
  const regime = base.regimeEncargos || "simples";
  const pctGrupos = totalEncargosGrupo(regime);
  const info = ENCARGOS_GRUPOS[regime] || ENCARGOS_GRUPOS.simples;
  const inssPatronal = (info.grupoA.find((i) => i.nome.startsWith("Previdência Social")) || { pct: 0 }).pct;
  const linhas = (base.itens || []).map((it) => {
    const porTurno = Number(it.qtd) || 0;
    const turnos = m9NTurnos(it); const turnosTxt = m9TxtTurnos(it); // opcional: em branco = 1 turno (como antes)
    const qtd = porTurno * turnos; // total de pessoas (todos os turnos): é ele que vai para o custo e para os demais módulos
    const salario = Number(it.salario) || 0;
    const pct = modo === "grupos" ? pctGrupos : (Number(it.pctEncargos) || 0);
    const vt = Number(it.vt) || 0;
    const vr = Number(it.vr) || 0;
    const salarioTotal = qtd * salario;
    const encargos = salarioTotal * pct / 100;
    const beneficios = qtd * (vt + vr);
    const total = qtd * salario * (1 + pct / 100) + beneficios;
    return { id: it.id, funcao: it.funcao, qtd, porTurno, turnos, turnosTxt, salario, pct, vt, vr, salarioTotal, encargos, beneficios, total };
  });
  const prolabore = (base.prolabore || []).map((it) => {
    const qtd = Number(it.qtd) || 0;
    const valor = Number(it.valor) || 0;
    const total = qtd * valor * (1 + inssPatronal / 100);
    return { id: it.id, funcao: it.funcao, qtd, valor, pct: inssPatronal, total };
  });
  const totalFuncionarios = linhas.reduce((s, r) => s + r.total, 0);
  const totalProlabore = prolabore.reduce((s, r) => s + r.total, 0);
  return { linhas, prolabore, totalFuncionarios, totalProlabore, total: totalFuncionarios + totalProlabore, pctGrupos, inssPatronal, modo, regime, info };
}

function calcular(lanc) {
  const l = mergeLancamentos(lanc);

  const investFixo = l.m1.itens.reduce((s, it) => s + (Number(it.qtd) || 0) * (Number(it.valorUnit) || 0), 0);
  const investPreOp = l.m3.itens.reduce((s, it) => s + (Number(it.valor) || 0), 0);
  const faturamento = l.m5.itens.reduce((s, it) => s + (Number(it.qtd) || 0) * (Number(it.precoUnit) || 0), 0);
  const canal = canalOnlineInfo(l);
  const custoComercializacao = faturamento * ((Number(l.m7.pctImpostos) || 0) + (Number(l.m7.pctComissao) || 0) + canal.extraPct) / 100;
  const faturamentoOnline = faturamento * canal.p;
  const custoCanalOnline = faturamento * canal.extraPct / 100;

  // Análise por produto/serviço: margem de contribuição unitária e total de
  // cada item do Módulo 5, usando o custo unitário do Módulo 8 e as taxas
  // (imposto + comissão) do Módulo 7 já lançadas — não pede nenhum dado
  // novo do aluno. Serve para o ranking de produtos mais lucrativos e para
  // a calculadora de preço sugerido, na Análise do Negócio.
  const pctImpostos = Number(l.m7.pctImpostos) || 0;
  const pctComissao = Number(l.m7.pctComissao) || 0;
  const produtosAnalise = l.m5.itens.map((it) => {
    const preco = Number(it.precoUnit) || 0;
    const qtd = Number(it.qtd) || 0;
    const custoUnit = Number(l.m8.custosUnit?.[it.id]) || 0;
    const impostoUnit = (preco * pctImpostos) / 100;
    const despVarUnit = (preco * (pctComissao + canal.extraPct)) / 100;
    const precoLiquido = preco - impostoUnit - despVarUnit;
    const margemUnit = precoLiquido - custoUnit;
    const margemPct = preco > 0 ? (margemUnit / preco) * 100 : 0;
    const receitaTotal = preco * qtd;
    const margemTotal = margemUnit * qtd;
    return { id: it.id, nome: it.nome || "(sem nome)", preco, qtd, custoUnit, impostoUnit, despVarUnit, precoLiquido, margemUnit, margemPct, receitaTotal, margemTotal };
  });
  const margemTotalGeral = produtosAnalise.reduce((s, p) => s + p.margemTotal, 0);
  const produtosRanking = [...produtosAnalise]
    .sort((a, b) => b.margemTotal - a.margemTotal)
    .map((p) => ({ ...p, pctDaMargem: margemTotalGeral > 0 ? (p.margemTotal / margemTotalGeral) * 100 : 0 }));

  const cmv = l.m5.itens.reduce((s, it) => {
    const cu = Number(l.m8.custosUnit?.[it.id]) || 0;
    return s + (Number(it.qtd) || 0) * cu;
  }, 0);

  const maoDeObra = detalheMaoDeObra(l.m9).total;

  const depreciacaoLinhas = l.m1.itens.map((it) => {
    const valor = (Number(it.qtd) || 0) * (Number(it.valorUnit) || 0);
    const vidaRaw = l.m10.vidasUteis?.[it.id];
    const vidaUtil = vidaRaw === undefined || vidaRaw === null || vidaRaw === "" ? 5 : Number(vidaRaw) || 0;
    const anual = vidaUtil > 0 ? valor / vidaUtil : 0;
    const mensal = anual / 12;
    return { ...it, valor, vidaUtil, anual, mensal };
  });
  const depreciacaoMensal = depreciacaoLinhas.reduce((s, r) => s + r.mensal, 0);

  const custoFixoManual = l.m11.itens.reduce((s, it) => s + (Number(it.valor) || 0), 0);
  const custoFixoTotal = custoFixoManual + maoDeObra + depreciacaoMensal;

  const custoVariavelTotal = cmv + custoComercializacao;
  const margemContribuicao = faturamento - custoVariavelTotal;
  const resultadoOperacional = margemContribuicao - custoFixoTotal;

  // Capital de giro
  const prazoVendasLoja = Number(l.m2.prazoVendasDias) || 0;
  const prazoVendasEfetivo = canal.ativo ? (1 - canal.p) * prazoVendasLoja + canal.p * canal.prazoDias : prazoVendasLoja;
  const necessidadeLiquidaDias =
    prazoVendasEfetivo + (Number(l.m2.prazoEstoqueDias) || 0) - (Number(l.m2.prazoComprasDias) || 0);
  const custoTotalDiario = (custoFixoTotal + custoVariavelTotal) / 30;
  const caixaMinimo = Math.max(0, custoTotalDiario * necessidadeLiquidaDias);
  const estoqueInicial = Number(l.m2.estoqueInicial) || 0;
  const capitalGiroTotal = estoqueInicial + caixaMinimo;

  const investimentoTotal = investFixo + capitalGiroTotal + investPreOp;

  // Indicadores anuais
  const receitaAnual = faturamento * 12;
  const custoVariavelAnual = custoVariavelTotal * 12;
  const custoFixoAnual = custoFixoTotal * 12;
  const lucroAnual = resultadoOperacional * 12;

  const indiceMargemContribuicao = receitaAnual > 0 ? (receitaAnual - custoVariavelAnual) / receitaAnual : 0;
  const pontoEquilibrio = indiceMargemContribuicao > 0 ? custoFixoAnual / indiceMargemContribuicao : null;
  const lucratividade = receitaAnual > 0 ? (lucroAnual / receitaAnual) * 100 : 0;
  const rentabilidade = investimentoTotal > 0 ? (lucroAnual / investimentoTotal) * 100 : 0;
  const prazoRetorno = lucroAnual > 0 ? investimentoTotal / lucroAnual : null;

  // % de módulos com dados — M4, M6, M12 e M13 são automáticos/derivados de
  // outros módulos (não têm lançamento manual próprio), então "preenchido"
  // para eles significa "já existe dado suficiente nos módulos de origem
  // para o cálculo fazer sentido" — nunca "sempre true", senão uma equipe
  // recém-criada, sem nada preenchido, já apareceria com progresso alto.
  const preenchidos = [
    l.m1.itens.length > 0,
    (Number(l.m2.estoqueInicial) || 0) > 0 || necessidadeLiquidaDias !== 0,
    l.m3.itens.length > 0,
    investimentoTotal > 0,
    l.m5.itens.length > 0,
    l.m6.itens.length > 0,
    (Number(l.m7.pctImpostos) || 0) > 0 || (Number(l.m7.pctComissao) || 0) > 0,
    cmv > 0,
    l.m9.itens.length > 0 || (l.m9.prolabore || []).length > 0,
    depreciacaoMensal > 0,
    l.m11.itens.length > 0,
    faturamento > 0,
    investimentoTotal > 0 && faturamento > 0,
  ];
  const progresso = Math.round((preenchidos.filter(Boolean).length / preenchidos.length) * 100);

  return {
    investFixo, investPreOp, faturamento, custoComercializacao, cmv, maoDeObra,
    depreciacaoLinhas, depreciacaoMensal, custoFixoManual, custoFixoTotal,
    custoVariavelTotal, margemContribuicao, resultadoOperacional,
    necessidadeLiquidaDias, custoTotalDiario, caixaMinimo, estoqueInicial, capitalGiroTotal,
    investimentoTotal, receitaAnual, custoVariavelAnual, custoFixoAnual, lucroAnual,
    indiceMargemContribuicao, pontoEquilibrio, lucratividade, rentabilidade, prazoRetorno,
    progresso, preenchidos,
    pctImpostos, pctComissao, produtosAnalise, produtosRanking, margemTotalGeral,
    canal, faturamentoOnline, custoCanalOnline, pctCanalExtra: canal.extraPct, prazoVendasEfetivo, prazoVendasLoja,
  };
}

// Tabela do Simples Nacional (Lei Complementar 123/2006, Anexos I a III —
// Comércio, Indústria e Serviços). Cobre as atividades mais comuns entre os
// negócios que os alunos costumam simular; atividades de Anexo IV ou V
// (construção civil, advocacia, medicina, etc.) exigem consulta a um
// contador e usam o modo manual. Fonte: Receita Federal — RBT12 é a Receita
// Bruta acumulada nos 12 meses anteriores (aqui, o faturamento mensal do
// Módulo 5 × 12).
const TABELA_SIMPLES = {
  comercio: { nome: "Comércio", anexo: "Anexo I", faixas: [
    { ate: 180000, aliquota: 0.040, deduzir: 0 },
    { ate: 360000, aliquota: 0.073, deduzir: 5940 },
    { ate: 720000, aliquota: 0.095, deduzir: 13860 },
    { ate: 1800000, aliquota: 0.107, deduzir: 22500 },
    { ate: 3600000, aliquota: 0.143, deduzir: 87300 },
    { ate: 4800000, aliquota: 0.190, deduzir: 378000 },
  ]},
  industria: { nome: "Indústria", anexo: "Anexo II", faixas: [
    { ate: 180000, aliquota: 0.045, deduzir: 0 },
    { ate: 360000, aliquota: 0.078, deduzir: 5940 },
    { ate: 720000, aliquota: 0.100, deduzir: 13860 },
    { ate: 1800000, aliquota: 0.112, deduzir: 22500 },
    { ate: 3600000, aliquota: 0.147, deduzir: 85500 },
    { ate: 4800000, aliquota: 0.300, deduzir: 720000 },
  ]},
  servicos: { nome: "Serviços", anexo: "Anexo III", faixas: [
    { ate: 180000, aliquota: 0.060, deduzir: 0 },
    { ate: 360000, aliquota: 0.112, deduzir: 9360 },
    { ate: 720000, aliquota: 0.135, deduzir: 17640 },
    { ate: 1800000, aliquota: 0.160, deduzir: 35640 },
    { ate: 3600000, aliquota: 0.210, deduzir: 125640 },
    { ate: 4800000, aliquota: 0.330, deduzir: 648000 },
  ]},
};

// Alíquota efetiva = (RBT12 × Alíquota nominal da faixa − Parcela a deduzir) ÷ RBT12
function calcularSimples(tipoAtividade, rbt12) {
  const tabela = TABELA_SIMPLES[tipoAtividade];
  if (!tabela || !(rbt12 > 0)) return null;
  const idx = tabela.faixas.findIndex((f) => rbt12 <= f.ate);
  const faixa = idx === -1 ? tabela.faixas[tabela.faixas.length - 1] : tabela.faixas[idx];
  const faixaIndice = (idx === -1 ? tabela.faixas.length : idx + 1);
  const aliquotaEfetiva = Math.max(0, (rbt12 * faixa.aliquota - faixa.deduzir) / rbt12);
  return { nome: tabela.nome, anexo: tabela.anexo, faixaIndice, totalFaixas: tabela.faixas.length, aliquotaNominal: faixa.aliquota, deduzir: faixa.deduzir, aliquotaEfetiva, acimaDoLimite: idx === -1 && rbt12 > tabela.faixas[tabela.faixas.length - 1].ate };
}

function alertasNegocio(calc) {
  const alerts = [];
  if (calc.resultadoOperacional < 0) alerts.push({ tone: "rose", texto: "O resultado operacional mensal está negativo. Reveja preços (Módulo 5) ou custos (Módulos 7 a 11)." });
  if (calc.pontoEquilibrio != null && calc.receitaAnual < calc.pontoEquilibrio) alerts.push({ tone: "gold", texto: "O faturamento projetado está abaixo do ponto de equilíbrio anual." });
  if (calc.investimentoTotal > 0 && calc.investFixo / calc.investimentoTotal > 0.8) alerts.push({ tone: "gold", texto: "Mais de 80% do investimento está concentrado em bens fixos — avalie se é possível alugar ou terceirizar parte dos equipamentos." });
  if (alerts.length === 0) alerts.push({ tone: "emerald", texto: "Os indicadores calculados até aqui não apontam alertas críticos. Continue detalhando os módulos para maior precisão." });
  return alerts;
}

// Aplica variações percentuais (informadas pela equipe) em cima dos números
// já calculados a partir dos módulos — não altera nenhum lançamento
// salvo, só projeta "e se". Os valores de partida (faturamento, custos)
// são os "campos fixos" vindos do sistema; as variações são os "campos
// editáveis" da simulação.
function calcularCenario(calc, v) {
  const faturamento = calc.faturamento * (1 + (Number(v.variacaoFaturamento) || 0) / 100);
  const custoVariavelTotal = calc.custoVariavelTotal * (1 + (Number(v.variacaoCustoVariavel) || 0) / 100);
  const custoFixoTotal = calc.custoFixoTotal * (1 + (Number(v.variacaoCustoFixo) || 0) / 100);
  const margemContribuicao = faturamento - custoVariavelTotal;
  const resultadoOperacional = margemContribuicao - custoFixoTotal;
  const receitaAnual = faturamento * 12;
  const custoVariavelAnual = custoVariavelTotal * 12;
  const custoFixoAnual = custoFixoTotal * 12;
  const lucroAnual = resultadoOperacional * 12;
  const indiceMC = receitaAnual > 0 ? (receitaAnual - custoVariavelAnual) / receitaAnual : 0;
  const pontoEquilibrio = indiceMC > 0 ? custoFixoAnual / indiceMC : null;
  const lucratividade = receitaAnual > 0 ? (lucroAnual / receitaAnual) * 100 : 0;
  return { faturamento, custoVariavelTotal, custoFixoTotal, margemContribuicao, resultadoOperacional, pontoEquilibrio, lucratividade };
}

// Projeta os 12 primeiros meses de operação, mês a mês, a partir dos
// números já calculados nos módulos. O Mês 0 é o investimento inicial
// (saída única); dali em diante, cada mês soma o resultado operacional ao
// saldo acumulado. Uma taxa de crescimento opcional simula um negócio que
// vai ganhando (ou perdendo) força ao longo do ano: o faturamento e o
// custo variável escalam juntos (mantendo a margem), e o custo fixo fica
// constante — é assim que cada um se comporta por definição.
// `curva` (opcional, aplicada pelo professor): { arranque: [fração do mês 1, 2, 3…], sazonal: [12 fatores jan–dez], mesInicio: 1–12 }.
// Só muda o Fluxo de caixa (saldo, VPL, TIR); os indicadores mensais médios dos módulos 12 e 13 não mudam.
function projetarFluxoCaixa(calc, taxaCrescimentoMensal, curva, nMeses = 12) {
  const taxa = (Number(taxaCrescimentoMensal) || 0) / 100;
  const arr = Array.isArray(curva?.arranque) ? curva.arranque : [];
  const saz = Array.isArray(curva?.sazonal) && curva.sazonal.length === 12 ? curva.sazonal : null;
  const m0 = (Number(curva?.mesInicio) || 1) - 1;
  const meses = [{ mes: 0, label: "Investimento", receita: 0, custoVariavel: 0, custoFixo: 0, resultado: -calc.investimentoTotal, saldo: -calc.investimentoTotal }];
  let saldo = -calc.investimentoTotal;
  for (let i = 1; i <= nMeses; i++) {
    // crescimento e arranque valem só no 1º ano; depois o nível do mês 12 se mantém (a sazonalidade se repete)
    const fator = Math.pow(1 + taxa, Math.min(i, 12) - 1) * (Number(arr[i - 1]) > 0 ? Number(arr[i - 1]) : 1) * (saz ? Number(saz[(m0 + i - 1) % 12]) || 1 : 1);
    const receita = calc.faturamento * fator;
    const custoVariavel = calc.custoVariavelTotal * fator;
    const custoFixo = calc.custoFixoTotal;
    const resultado = receita - custoVariavel - custoFixo;
    saldo += resultado;
    meses.push({ mes: i, label: `Mês ${i}`, receita, custoVariavel, custoFixo, resultado, saldo });
  }
  return meses;
}

// Fluxo de caixa até o retorno do investimento: projeta mês a mês (até 10 anos) e devolve os meses até o fim do ano em que o caixa
// fica positivo (no mínimo 12 meses). Se o negócio não se paga, devolve os 10 anos.
const META_RETORNO_ANOS = 5, MAX_FLUXO_ANOS = 10;

function fluxoAteRetorno(calc, taxaCrescimentoMensal, curva) {
  const lim = MAX_FLUXO_ANOS * 12;
  const todo = projetarFluxoCaixa(calc, taxaCrescimentoMensal, curva, lim);
  const p = todo.find((m) => m.mes > 0 && m.saldo >= 0);
  const n = p ? Math.max(12, Math.ceil(p.mes / 12) * 12) : lim;
  return todo.slice(0, n + 1);
}

// Resumo do fluxo longo: mês e ano do retorno (null se não se paga), nº de anos exibidos.
function resumoFluxoLongo(fl) {
  const p = fl.find((m) => m.mes > 0 && m.saldo >= 0);
  return { mesRet: p ? p.mes : null, anoRet: p ? Math.ceil(p.mes / 12) : null, anos: Math.round((fl.length - 1) / 12), longo: fl.length > 13 };
}

// Agrupa o fluxo mensal em anos: receita, custos, resultado e saldo ao final do ano.
function fluxoPorAno(fl) {
  const out = [];
  for (let a = 1; a * 12 < fl.length + 11 && (a - 1) * 12 + 1 < fl.length; a++) {
    const ms = fl.filter((m) => m.mes > (a - 1) * 12 && m.mes <= a * 12);
    if (!ms.length) break;
    out.push({ ano: a, receita: ms.reduce((x, m) => x + m.receita, 0), custos: ms.reduce((x, m) => x + m.custoVariavel + m.custoFixo, 0), resultado: ms.reduce((x, m) => x + m.resultado, 0), saldo: ms[ms.length - 1].saldo, meses: ms });
  }
  return out;
}

// VPL (Valor Presente Líquido): traz cada resultado mensal do fluxo de
// caixa a valor presente, descontado pela TMA mensal, e soma tudo — o
// Mês 0 (investimento) já entra negativo. VPL > 0 significa que o negócio,
// além de pagar a TMA exigida, ainda gera valor extra.
function calcularVPL(fluxo, tmaMensal) {
  const i = tmaMensal;
  return fluxo.reduce((s, m) => s + m.resultado / Math.pow(1 + i, m.mes), 0);
}

// TIR (Taxa Interna de Retorno) mensal: a taxa de desconto que zera o VPL.
// Sem fórmula fechada — busca por bisseção no intervalo de -99% a 1000% ao
// mês. Antes de buscar, confere se a soma (sem desconto) dos resultados
// mensais sequer supera o investimento — se não superar, o projeto não se
// paga em 12 meses de jeito nenhum, e não existe TIR economicamente
// significativa nesse horizonte (evita uma raiz matemática "fantasma" em
// taxas negativas extremas, que não tem leitura de negócio real).
function calcularTIRMensal(fluxo) {
  const investimento = -fluxo[0].resultado;
  const totalNominal = fluxo.filter((m) => m.mes > 0).reduce((s, m) => s + m.resultado, 0);
  if (totalNominal <= investimento) return null;
  const f = (i) => calcularVPL(fluxo, i);
  let lo = -0.99, hi = 10;
  let flo = f(lo), fhi = f(hi);
  if (!Number.isFinite(flo) || !Number.isFinite(fhi) || flo * fhi > 0) return null;
  for (let iter = 0; iter < 100; iter++) {
    const mid = (lo + hi) / 2;
    const fmid = f(mid);
    if (Math.abs(fmid) < 0.01) return mid;
    if (flo * fmid < 0) { hi = mid; fhi = fmid; } else { lo = mid; flo = fmid; }
  }
  return (lo + hi) / 2;
}

export {
  defaultLancamentos,
  mergeLancamentos,
  canalOnlineInfo,
  ENCARGOS_GRUPOS,
  totalEncargosGrupo,
  detalheMaoDeObra,
  calcular,
  TABELA_SIMPLES,
  calcularSimples,
  alertasNegocio,
  calcularCenario,
  projetarFluxoCaixa,
  fluxoAteRetorno,
  resumoFluxoLongo,
  fluxoPorAno,
  calcularVPL,
  calcularTIRMensal,
  META_RETORNO_ANOS,
  MAX_FLUXO_ANOS,
};
