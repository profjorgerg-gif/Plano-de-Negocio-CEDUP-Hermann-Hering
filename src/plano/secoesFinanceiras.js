// =====================================================================
// PLANO FINANCEIRO DENTRO DO PLANO DE NEGÓCIO (módulos 1 a 11 + análises)
// Conteúdo e regras adaptados da Plataforma do Plano Financeiro (PPF),
// em cópia independente (os dois sistemas não se comunicam).
// Campos "calc", "tabelaCalc", "grafico" e "alertas" recebem (dados da
// seção, contexto) — o contexto traz o cálculo do plano inteiro (ctx.calc).
// =====================================================================
import { n, idLinha } from '../financeiro/adaptador.js';
import { TABELA_SIMPLES } from '../financeiro/calculos.js';
import { sugestoes, TIPO_SIMPLES, MESES } from './segmentos.js';

const CATEGORIAS = ['Máquinas', 'Equipamentos', 'Equipamentos de Informática', 'Móveis', 'Utensílios', 'Veículos', 'Instalações/Reformas', 'Sistema', 'Outros'];
const legalizacaoParaM3 = (dados, ctx) => {
  const etapas = (ctx.D.legalizacao?.etapas || []).filter((e) => e.etapa && n(e.custo) > 0);
  const atuais = dados.itens || [];
  const novas = etapas.filter((e) => !atuais.some((a) => a.nome === e.etapa)).map((e) => ({ id: 'leg-' + Math.random().toString(36).slice(2, 8), nome: e.etapa, valor: e.custo }));
  return { ...dados, itens: [...atuais, ...novas] };
};
const quadroParaM9 = (dados, ctx) => {
  const quadro = (ctx.D.rotinas?.quadro || []).filter((q) => q.cargo);
  const atuais = dados.itens || [];
  const novas = quadro.filter((q) => !atuais.some((a) => a.funcao === q.cargo)).map((q) => ({ id: 'q-' + Math.random().toString(36).slice(2, 8), funcao: q.cargo, qtd: q.qtd || '1' }));
  return { ...dados, itens: [...atuais, ...novas] };
};
const sociosParaM9 = (dados, ctx) => {
  const socios = (ctx.D.empreendedores?.socios || []).filter((s) => s.nome);
  const atuais = dados.prolabore || [];
  const novas = socios.filter((s) => !atuais.some((a) => a.funcao?.startsWith(s.nome))).map((s) => ({ id: 's-' + Math.random().toString(36).slice(2, 8), funcao: `${s.nome} (pró-labore)`, qtd: '1' }));
  return { ...dados, prolabore: [...atuais, ...novas] };
};


// Sugestões do segmento: incluem só os nomes que ainda não estão na tabela (a equipe completa os valores).
const segDe = (ctx) => ctx.D.identificacao?.segmento || '';
const igual = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
const sugerir = (tabela, bloco, chave, montar) => (dados, ctx) => {
  const atuais = dados[tabela] || [];
  const novas = sugestoes(segDe(ctx))[bloco]
    .filter((x) => !atuais.some((a) => igual(a[chave], Array.isArray(x) ? x[0] : x)))
    .map((x) => ({ id: 'sg-' + Math.random().toString(36).slice(2, 8), ...montar(x) }));
  return { ...dados, [tabela]: [...atuais, ...novas] };
};
const ajudaSeg = 'Traz nomes típicos do segmento escolhido na Identificação do negócio. São só sugestões: exclua o que não serve e complete quantidades e valores.';
const fx = (v) => (Math.round(v * 10) / 10).toLocaleString('pt-BR');
const situacao = (v, min, max) => (v === null || !Number.isFinite(v) ? '—' : v < min ? 'abaixo da faixa' : max !== undefined && v > max ? 'acima da faixa' : 'dentro da faixa');

export const SECOES_FINANCEIRAS = [
  {
    id: 'fin_m1', titulo: '1. Investimentos fixos', disciplina: 'FIN',
    orientacao: 'Bens que a empresa precisa comprar para funcionar: máquinas, equipamentos, móveis, utensílios e veículos. Combine com a estrutura física e o layout da seção de Produção.',
    formula: 'Total = Σ (Quantidade × Valor unitário)',
    campos: [
      { id: 'sugerir', label: 'Sugerir bens típicos do segmento', tipo: 'acao', executar: sugerir('itens', 'm1', 'nome', ([nome, categoria]) => ({ nome, categoria })), ajuda: ajudaSeg },
      {
        id: 'itens', label: 'Bens', tipo: 'tabela', totais: ['total'],
        colunas: [
          { id: 'nome', label: 'Bem', tipo: 'texto', largura: 200 },
          { id: 'categoria', label: 'Categoria', tipo: 'selecao', largura: 170, opcoes: CATEGORIAS },
          { id: 'qtd', label: 'Qtde.', tipo: 'numero', largura: 70 },
          { id: 'valorUnit', label: 'Valor unit. (R$)', tipo: 'moeda', largura: 120 },
          { id: 'total', label: 'Total', tipo: 'calc', formato: 'moeda', calc: (l) => n(l.qtd) * n(l.valorUnit) },
        ],
      },
    ],
  },
  {
    id: 'fin_m2', titulo: '2. Capital de giro', disciplina: 'FIN',
    orientacao: 'Recursos para financiar a operação normal: estoque inicial e caixa mínimo, a reserva que cobre o descompasso entre pagar fornecedores e receber dos clientes. Os prazos de estoque e de compras vêm da política de compras da Logística.',
    formula: 'Necessidade líquida (dias) = Prazo de vendas + Prazo de estoque − Prazo de compras\nCaixa mínimo = Custo total diário × Necessidade líquida',
    campos: [
      { id: 'estoqueInicial', label: 'Estoque inicial (R$)', tipo: 'moeda', largura: 'quarto' },
      { id: 'prazoVendasDias', label: 'Prazo médio de vendas (dias)', tipo: 'numero', largura: 'quarto' },
      { id: 'prazoEstoqueDias', label: 'Prazo médio de estoque (dias)', tipo: 'numero', largura: 'quarto' },
      { id: 'prazoComprasDias', label: 'Prazo médio de compras (dias)', tipo: 'numero', largura: 'quarto' },
      { id: 'prazosSeg', label: 'Prazos típicos do segmento (referência)', tipo: 'info', texto: (d, c) => { const r = c.refs; return `Vendas de ${r.pvMin} a ${r.pvMax} dias · estoque de ${r.peMin} a ${r.peMax} dias · compras até ${r.pcMax} dias (empresa nova)${c.segmento ? '' : ' — referência geral; escolha o segmento na Identificação'}`; } },
      { id: 'nld', label: 'Necessidade líquida (dias)', tipo: 'calc', largura: 'quarto', formato: 'num0', calc: (d, c) => c.calc.necessidadeLiquidaDias },
      { id: 'diario', label: 'Custo total diário', tipo: 'calc', largura: 'quarto', formato: 'moeda', calc: (d, c) => c.calc.custoTotalDiario },
      { id: 'caixa', label: 'Caixa mínimo', tipo: 'calc', largura: 'quarto', formato: 'moeda', calc: (d, c) => c.calc.caixaMinimo },
      { id: 'cg', label: 'Capital de giro total', tipo: 'calc', largura: 'quarto', formato: 'moeda', calc: (d, c) => c.calc.capitalGiroTotal },
    ],
  },
  {
    id: 'fin_m3', titulo: '3. Investimentos pré-operacionais', disciplina: 'FIN',
    orientacao: 'Gastos feitos antes de a empresa começar a vender: legalização, reformas, divulgação de lançamento, treinamentos. Os custos de abertura podem ser trazidos da seção "Contrato social e legalização".',
    formula: 'Total = Σ dos gastos pré-operacionais',
    campos: [
      { id: 'sugerir', label: 'Sugerir gastos típicos do segmento', tipo: 'acao', executar: sugerir('itens', 'm3', 'nome', (nome) => ({ nome })), ajuda: ajudaSeg },
      { id: 'importar', label: 'Trazer os custos da tabela de legalização', tipo: 'acao', executar: legalizacaoParaM3, ajuda: 'Inclui as etapas com custo da seção Contrato social e legalização que ainda não estão na tabela.' },
      {
        id: 'itens', label: 'Gastos pré-operacionais', tipo: 'tabela', totais: ['valor'],
        colunas: [
          { id: 'nome', label: 'Gasto', tipo: 'texto' },
          { id: 'valor', label: 'Valor (R$)', tipo: 'moeda', largura: 140 },
        ],
      },
    ],
  },
  {
    id: 'fin_m4', titulo: '4. Investimento total e fontes', disciplina: 'FIN',
    orientacao: 'Soma dos três blocos de investimento e definição das fontes de recursos: próprios (dos sócios) ou de terceiros (empréstimo, financiamento, investidor).',
    formula: 'Investimento total = Investimentos fixos + Capital de giro + Pré-operacionais',
    campos: [
      { id: 'fixo', label: 'Investimentos fixos', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.investFixo },
      { id: 'giro', label: 'Capital de giro', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.capitalGiroTotal },
      { id: 'preop', label: 'Pré-operacionais', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.investPreOp },
      { id: 'total', label: 'Investimento total', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.investimentoTotal },
      { id: 'pctProprio', label: 'Recursos próprios (%)', tipo: 'percentual', largura: 'terco' },
      { id: 'proprios', label: 'Recursos próprios (R$)', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.recursosProprios },
      { id: 'fontes', label: 'Fontes de recursos de terceiros', tipo: 'lista', rotuloItem: 'fonte' },
      { id: 'grafico', label: 'Composição do investimento', tipo: 'grafico', grafico: (d, c) => ({ tipo: 'pizza', dados: [['Investimentos fixos', c.calc.investFixo], ['Capital de giro', c.calc.capitalGiroTotal], ['Pré-operacionais', c.calc.investPreOp]] }) },
    ],
  },
  {
    id: 'fin_m5', titulo: '5. Faturamento mensal', disciplina: 'MKT',
    orientacao: 'Estimativa da receita mensal: quantidade que a empresa espera vender por mês e preço de venda, de acordo com a pesquisa de mercado e a estratégia de preço do Marketing. Use o preço sugerido pelo mark-up no módulo 8 como referência.',
    formula: 'Faturamento = Σ (Quantidade × Preço de venda unitário)',
    campos: [
      { id: 'sugerir', label: 'Sugerir categorias de produto do segmento', tipo: 'acao', executar: sugerir('itens', 'm5', 'nome', (nome) => ({ nome })), ajuda: 'Traz categorias típicas do segmento para a equipe detalhar em produtos ou serviços, com quantidade e preço.' },
      {
        id: 'itens', label: 'Produtos e serviços', tipo: 'tabela', totais: ['qtd', 'fat'],
        colunas: [
          { id: 'nome', label: 'Produto / serviço', tipo: 'texto', largura: 220 },
          { id: 'qtd', label: 'Qtde./mês', tipo: 'numero', largura: 90 },
          { id: 'precoUnit', label: 'Preço unit. (R$)', tipo: 'moeda', largura: 120 },
          { id: 'fat', label: 'Faturamento mensal', tipo: 'calc', formato: 'moeda', calc: (l) => n(l.qtd) * n(l.precoUnit) },
        ],
      },
      { id: 'anual', label: 'Faturamento anual', tipo: 'calc', largura: 'meia', formato: 'moeda', calc: (d, c) => c.calc.receitaAnual },
    ],
  },
  {
    id: 'fin_m6', titulo: '6. Matéria-prima e insumos', disciplina: 'CUST',
    orientacao: 'Detalhamento dos materiais usados em cada produto (opcional, útil para quem fabrica ou monta produtos). Serve de base para o custo unitário do módulo 8.',
    formula: 'Custo unitário = Σ (Quantidade do material × Custo unitário do material)',
    campos: [
      {
        id: 'itens', label: 'Materiais por produto', tipo: 'tabela', totais: ['total'],
        colunas: [
          { id: 'produto', label: 'Produto', tipo: 'texto', largura: 170 },
          { id: 'material', label: 'Material / insumo', tipo: 'texto', largura: 170 },
          { id: 'qtd', label: 'Qtde.', tipo: 'numero', largura: 70 },
          { id: 'unidade', label: 'Unidade', tipo: 'texto', largura: 80 },
          { id: 'custo', label: 'Custo unit. (R$)', tipo: 'moeda', largura: 110 },
          { id: 'total', label: 'Total', tipo: 'calc', formato: 'moeda', calc: (l) => n(l.qtd) * n(l.custo) },
        ],
      },
    ],
  },
  {
    id: 'fin_m7', titulo: '7. Custos de comercialização', disciplina: 'CUST',
    orientacao: 'Gastos variáveis que incidem sobre as vendas: impostos e comissões ou taxas (cartão, aplicativos). No Simples Nacional, a alíquota efetiva é calculada pelo tipo de atividade e pelo faturamento anual. Se houver venda on-line, informe também os custos do canal.',
    formula: 'Custo de comercialização = Faturamento × (% impostos + % comissões)\nAlíquota efetiva do Simples = (RBT12 × Alíquota nominal − Parcela a deduzir) ÷ RBT12',
    campos: [
      { id: 'modoImposto', label: 'Como calcular o imposto', tipo: 'selecao', largura: 'meia', opcoes: ['simples', 'manual'], rotulos: { simples: 'Simples Nacional (automático)', manual: 'Informar manualmente' } },
      { id: 'tipoAtividade', label: 'Tipo de atividade (Simples)', tipo: 'selecao', largura: 'meia', opcoes: Object.keys(TABELA_SIMPLES), rotulos: Object.fromEntries(Object.entries(TABELA_SIMPLES).map(([k, v]) => [k, `${v.nome} (${v.anexo})`])) },
      { id: 'tipoSeg', label: 'Tipo de atividade típico do segmento', tipo: 'info', texto: (d, c) => (TIPO_SIMPLES[c.segmento] ? TABELA_SIMPLES[TIPO_SIMPLES[c.segmento]].nome + ' (' + TABELA_SIMPLES[TIPO_SIMPLES[c.segmento]].anexo + ') — confira com o CNAE da empresa' : 'Escolha o segmento na Identificação do negócio') },
      { id: 'pctImpostos', label: 'Impostos sobre vendas (%) — só no modo manual', tipo: 'percentual', largura: 'meia' },
      { id: 'pctComissao', label: 'Comissões e taxas (%)', tipo: 'percentual', largura: 'meia' },
      { id: 'aliquota', label: 'Alíquota de imposto usada', tipo: 'calc', largura: 'terco', formato: 'pct', calc: (d, c) => c.lanc.m7.pctImpostos },
      { id: 'faixa', label: 'Faixa do Simples', tipo: 'info', largura: 'terco', texto: (d, c) => (c.simples ? `${c.simples.faixaIndice}ª de ${c.simples.totalFaixas} · nominal ${(c.simples.aliquotaNominal * 100).toFixed(2).replace('.', ',')}%` : '—') },
      { id: 'totalCom', label: 'Custo de comercialização mensal', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.custoComercializacao },
      { id: 'onlinePct', label: 'Vendas on-line (% do faturamento)', tipo: 'percentual', largura: 'quarto' },
      { id: 'onlinePlataformaPct', label: 'Taxa da plataforma on-line (%)', tipo: 'percentual', largura: 'quarto' },
      { id: 'onlineFretePct', label: 'Frete pago pela empresa (%)', tipo: 'percentual', largura: 'quarto' },
      { id: 'onlinePrazoDias', label: 'Prazo de recebimento on-line (dias)', tipo: 'numero', largura: 'quarto' },
    ],
  },
  {
    id: 'fin_m8', titulo: '8. Custo unitário, CMV e formação do preço', disciplina: 'CUST',
    orientacao: 'Para cada produto do módulo 5, informe o custo unitário de aquisição (comércio) ou de produção (indústria). O CMV, a margem de contribuição e o ranking dos produtos são calculados. O preço sugerido usa o mark-up: impostos e comissões (módulo 7), custos fixos sobre o faturamento e o lucro desejado.',
    formula: 'CMV = Σ (Quantidade vendida × Custo unitário)\nMark-up divisor = 1 − (% impostos + % comissões + % custos fixos + % lucro)\nPreço sugerido = Custo unitário ÷ Mark-up divisor',
    campos: [
      { id: 'pctLucro', label: 'Lucro desejado (%) para o preço sugerido', tipo: 'percentual', largura: 'terco' },
      { id: 'pctFixos', label: 'Custos fixos sobre o faturamento', tipo: 'calc', largura: 'terco', formato: 'pct', calc: (d, c) => (c.calc.faturamento > 0 ? (c.calc.custoFixoTotal / c.calc.faturamento) * 100 : 0) },
      {
        id: 'markup', label: 'Mark-up divisor', tipo: 'calc', largura: 'terco', formato: 'num4',
        calc: (d, c) => 1 - (c.lanc.m7.pctImpostos + c.lanc.m7.pctComissao + (c.calc.faturamento > 0 ? (c.calc.custoFixoTotal / c.calc.faturamento) * 100 : 0) + n(d.pctLucro)) / 100,
      },
      { id: 'custosUnit', label: 'Custo unitário de cada produto', tipo: 'custosPorProduto' },
      { id: 'cmv', label: 'CMV mensal', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.cmv },
      { id: 'cmvPct', label: 'CMV sobre o faturamento', tipo: 'calc', largura: 'terco', formato: 'pct', calc: (d, c) => (c.calc.faturamento > 0 ? (c.calc.cmv / c.calc.faturamento) * 100 : 0) },
      { id: 'mc', label: 'Margem de contribuição total', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.margemContribuicao },
      {
        id: 'ranking', label: 'Ranking dos produtos por margem de contribuição', tipo: 'tabelaCalc',
        colunas: [
          { id: 'pos', label: 'Nº', formato: 'num0' }, { id: 'nome', label: 'Produto', formato: 'texto' },
          { id: 'preco', label: 'Preço', formato: 'moeda' }, { id: 'custoUnit', label: 'Custo unit.', formato: 'moeda' },
          { id: 'margemUnit', label: 'Margem unit.', formato: 'moeda' }, { id: 'margemPct', label: 'Margem %', formato: 'pct' },
          { id: 'margemTotal', label: 'Margem total', formato: 'moeda' }, { id: 'pctDaMargem', label: '% da margem', formato: 'pct' },
          { id: 'sugerido', label: 'Preço sugerido', formato: 'moeda' },
        ],
        linhas: (d, c) => {
          const fx = c.calc.faturamento > 0 ? (c.calc.custoFixoTotal / c.calc.faturamento) * 100 : 0;
          const div = 1 - (c.lanc.m7.pctImpostos + c.lanc.m7.pctComissao + fx + n(d.pctLucro)) / 100;
          return c.calc.produtosRanking.map((p, i) => ({ ...p, pos: i + 1, sugerido: div > 0 && p.custoUnit > 0 ? p.custoUnit / div : null }));
        },
      },
      { id: 'grafRanking', label: 'Margem de contribuição total por produto', tipo: 'grafico', grafico: (d, c) => ({ tipo: 'barras', dados: c.calc.produtosRanking.slice(0, 10).map((p) => [p.nome, p.margemTotal]) }) },
    ],
  },
  {
    id: 'fin_m9', titulo: '9. Mão de obra', disciplina: 'PRA',
    orientacao: 'Salários, encargos sociais (FGTS, férias, 13º, INSS etc.), benefícios e pró-labore dos sócios. Os encargos são calculados por grupos, conforme o regime tributário. Os cargos podem ser trazidos do quadro de pessoal e os sócios, da seção de empreendedores.',
    formula: 'Custo = Nº × Salário × (1 + % encargos) + Nº × (VT + VR) + Pró-labore',
    campos: [
      { id: 'regimeEncargos', label: 'Regime para os encargos', tipo: 'selecao', largura: 'meia', opcoes: ['simples', 'lucroReal'], rotulos: { simples: 'Simples Nacional', lucroReal: 'Lucro Real / Presumido' } },
      { id: 'pctEnc', label: 'Encargos sobre a folha', tipo: 'info', largura: 'meia', texto: (d, c) => `${c.pctEncargos.toFixed(2).replace('.', ',')}% (grupos A, B, C e D)` },
      { id: 'importar', label: 'Trazer os cargos do quadro de pessoal', tipo: 'acao', executar: quadroParaM9 },
      { id: 'sugerir', label: 'Sugerir funções típicas do segmento', tipo: 'acao', executar: sugerir('itens', 'm9', 'funcao', (funcao) => ({ funcao, qtd: '1' })), ajuda: ajudaSeg },
      {
        id: 'itens', label: 'Funcionários', tipo: 'tabela', totais: ['qtd', 'total'],
        colunas: [
          { id: 'funcao', label: 'Função', tipo: 'texto', largura: 180 },
          { id: 'qtd', label: 'Nº', tipo: 'numero', largura: 60 },
          { id: 'salario', label: 'Salário (R$)', tipo: 'moeda', largura: 110 },
          { id: 'vt', label: 'VT (R$)', tipo: 'moeda', largura: 90 },
          { id: 'vr', label: 'VR (R$)', tipo: 'moeda', largura: 90 },
          { id: 'total', label: 'Custo mensal', tipo: 'calc', formato: 'moeda', calc: (l, d, c) => c.maoDeObraLinha?.(l) ?? 0 },
        ],
      },
      { id: 'importarSocios', label: 'Trazer os sócios da seção de empreendedores', tipo: 'acao', executar: sociosParaM9 },
      {
        id: 'prolabore', label: 'Pró-labore dos sócios', tipo: 'tabela', totais: ['total'],
        colunas: [
          { id: 'funcao', label: 'Sócio', tipo: 'texto', largura: 220 },
          { id: 'qtd', label: 'Nº', tipo: 'numero', largura: 60 },
          { id: 'valor', label: 'Pró-labore (R$)', tipo: 'moeda', largura: 130 },
          { id: 'total', label: 'Custo mensal', tipo: 'calc', formato: 'moeda', calc: (l, d, c) => c.prolaboreLinha?.(l) ?? 0 },
        ],
      },
      { id: 'totalMO', label: 'Custo total de mão de obra', tipo: 'calc', largura: 'meia', formato: 'moeda', calc: (d, c) => c.calc.maoDeObra },
    ],
  },
  {
    id: 'fin_m10', titulo: '10. Depreciação', disciplina: 'CUST',
    orientacao: 'Perda de valor dos bens do módulo 1 pelo uso. Informe a vida útil de cada bem (em branco, a plataforma considera 5 anos). Referências da Receita Federal: móveis e instalações 10 anos, máquinas e equipamentos 10 anos, computadores 5 anos, veículos 5 anos.',
    formula: 'Depreciação mensal = (Valor do bem ÷ Vida útil em anos) ÷ 12',
    campos: [
      { id: 'vidasUteis', label: 'Vida útil dos bens', tipo: 'vidaUtilPorBem' },
      { id: 'anual', label: 'Depreciação anual', tipo: 'calc', largura: 'meia', formato: 'moeda', calc: (d, c) => c.calc.depreciacaoMensal * 12 },
      { id: 'mensal', label: 'Depreciação mensal', tipo: 'calc', largura: 'meia', formato: 'moeda', calc: (d, c) => c.calc.depreciacaoMensal },
    ],
  },
  {
    id: 'fin_m11', titulo: '11. Custos fixos mensais', disciplina: 'CUST',
    orientacao: 'Gastos que não variam com as vendas: aluguel, água, energia, internet, contador, sistemas, divulgação. A mão de obra (módulo 9) e a depreciação (módulo 10) entram automaticamente.',
    formula: 'Custo fixo total = Σ custos fixos + Mão de obra + Depreciação',
    campos: [
      { id: 'sugerir', label: 'Sugerir custos fixos típicos', tipo: 'acao', executar: sugerir('itens', 'm11', 'nome', (nome) => ({ nome })), ajuda: ajudaSeg },
      {
        id: 'itens', label: 'Custos fixos', tipo: 'tabela', totais: ['valor'],
        colunas: [
          { id: 'nome', label: 'Custo fixo', tipo: 'texto' },
          { id: 'valor', label: 'Valor mensal (R$)', tipo: 'moeda', largura: 150 },
        ],
      },
      { id: 'mo', label: 'Mão de obra (módulo 9)', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.maoDeObra },
      { id: 'dep', label: 'Depreciação (módulo 10)', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.depreciacaoMensal },
      { id: 'total', label: 'Custo fixo total', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.custoFixoTotal },
    ],
  },

  // --------------------------- ANÁLISES ---------------------------
  {
    id: 'fin_dre', titulo: '12. Demonstrativo de resultados (DRE)', disciplina: 'FIN',
    orientacao: 'Calculado automaticamente com os módulos 1 a 11: mostra se a empresa projeta lucro ou prejuízo em um mês normal de operação.',
    formula: 'Resultado operacional = (Receita − Custos variáveis) − Custos fixos',
    campos: [
      {
        id: 'dre', label: 'DRE mensal', tipo: 'tabelaCalc',
        colunas: [{ id: 'desc', label: 'Descrição', formato: 'texto' }, { id: 'valor', label: 'R$ por mês', formato: 'moeda' }, { id: 'pct', label: '% do faturamento', formato: 'pct' }],
        linhas: (d, c) => {
          const k = c.calc, f = k.faturamento || 1;
          return [
            ['1. Receita total com vendas', k.faturamento], ['2. Custos variáveis totais', -k.custoVariavelTotal], ['    (−) CMV', -k.cmv],
            ['    (−) Custos de comercialização', -k.custoComercializacao], ['3. Margem de contribuição (1 − 2)', k.margemContribuicao],
            ['4. Custos fixos totais', -k.custoFixoTotal], ['5. Resultado operacional (3 − 4)', k.resultadoOperacional],
          ].map(([desc, valor]) => ({ desc, valor, pct: (Math.abs(valor) / f) * 100 }));
        },
      },
      { id: 'graf', label: 'Receita, custos e resultado', tipo: 'grafico', grafico: (d, c) => ({ tipo: 'barras', dados: [['Receita', c.calc.faturamento], ['Custos variáveis', c.calc.custoVariavelTotal], ['Custos fixos', c.calc.custoFixoTotal], ['Resultado', c.calc.resultadoOperacional]] }) },
      { id: 'analise', label: 'Análise da DRE', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'fin_indicadores', titulo: '13. Indicadores de viabilidade', disciplina: 'FIN',
    orientacao: 'Indicadores que mostram se o negócio é viável. A meta do curso é que o investimento se pague em até 5 anos.',
    formula: 'Ponto de equilíbrio = Custo fixo ÷ Índice da margem de contribuição\nLucratividade = Lucro ÷ Receita · Rentabilidade = Lucro ÷ Investimento · Prazo de retorno = Investimento ÷ Lucro',
    campos: [
      { id: 'pe', label: 'Ponto de equilíbrio (anual)', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.pontoEquilibrio ?? 0 },
      { id: 'ms', label: 'Margem de segurança', tipo: 'calc', largura: 'terco', formato: 'pct', calc: (d, c) => c.margemSeguranca ?? 0 },
      { id: 'lucro', label: 'Lucro anual', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.calc.lucroAnual },
      { id: 'lucrat', label: 'Lucratividade', tipo: 'calc', largura: 'terco', formato: 'pct', calc: (d, c) => c.calc.lucratividade },
      { id: 'rent', label: 'Rentabilidade (ao ano)', tipo: 'calc', largura: 'terco', formato: 'pct', calc: (d, c) => c.calc.rentabilidade },
      { id: 'prazo', label: 'Prazo de retorno (anos)', tipo: 'calc', largura: 'terco', formato: 'num1', calc: (d, c) => c.calc.prazoRetorno ?? 0 },
      { id: 'analise', label: 'Análise dos indicadores', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'fin_analise', titulo: '14. Análise do negócio', disciplina: 'FIN',
    orientacao: 'Panorama do plano com os principais números, os pontos de atenção e os gráficos. Tudo é calculado com os módulos anteriores.',
    campos: [
      { id: 'inv', label: 'Investimento total', tipo: 'calc', largura: 'quarto', formato: 'moeda', calc: (d, c) => c.calc.investimentoTotal },
      { id: 'fat', label: 'Faturamento mensal', tipo: 'calc', largura: 'quarto', formato: 'moeda', calc: (d, c) => c.calc.faturamento },
      { id: 'res', label: 'Resultado operacional por mês', tipo: 'calc', largura: 'quarto', formato: 'moeda', calc: (d, c) => c.calc.resultadoOperacional },
      { id: 'prog', label: 'Módulos financeiros preenchidos', tipo: 'calc', largura: 'quarto', formato: 'pctInt', calc: (d, c) => c.calc.progresso },
      { id: 'alertas', label: 'Pontos de atenção', tipo: 'alertas' },
      {
        id: 'refSeg', label: 'Comparação com as referências do segmento', tipo: 'tabelaCalc',
        colunas: [{ id: 'ind', label: 'Indicador', formato: 'texto' }, { id: 'plano', label: 'No plano', formato: 'texto' }, { id: 'faixa', label: 'Faixa típica do segmento', formato: 'texto' }, { id: 'sit', label: 'Situação', formato: 'texto' }],
        linhas: (d, c) => {
          const k = c.calc, r = c.refs, f = k.faturamento;
          if (!(f > 0)) return [];
          const cmv = (k.cmv / f) * 100, mo = (k.maoDeObra / f) * 100;
          return [
            { ind: 'Lucratividade', plano: fx(k.lucratividade) + '%', faixa: `${r.lucMin}% a ${r.lucMax}%`, sit: situacao(k.lucratividade, r.lucMin, r.lucMax) },
            { ind: 'Rentabilidade (ao ano)', plano: fx(k.rentabilidade) + '%', faixa: `${r.rentMin}% a ${r.rentMax}%`, sit: situacao(k.rentabilidade, r.rentMin, r.rentMax) },
            { ind: 'CMV sobre o faturamento', plano: fx(cmv) + '%', faixa: `a partir de ${r.cmvMin}%`, sit: situacao(cmv, r.cmvMin) },
            { ind: 'Mão de obra sobre o faturamento', plano: fx(mo) + '%', faixa: `a partir de ${r.moMin}%`, sit: situacao(mo, r.moMin) },
          ];
        },
        ajuda: 'Faixas didáticas de referência por segmento (adaptadas da Plataforma do Plano Financeiro). Fora da faixa não é erro: é um ponto para a equipe conferir e justificar.',
      },
      { id: 'g1', label: 'Composição do investimento total', tipo: 'grafico', largura: 'meia', grafico: (d, c) => ({ tipo: 'pizza', dados: [['Investimentos fixos', c.calc.investFixo], ['Capital de giro', c.calc.capitalGiroTotal], ['Pré-operacionais', c.calc.investPreOp]] }) },
      { id: 'g2', label: 'Receita, custos e resultado mensal', tipo: 'grafico', largura: 'meia', grafico: (d, c) => ({ tipo: 'barras', dados: [['Receita', c.calc.faturamento], ['Custos variáveis', c.calc.custoVariavelTotal], ['Custos fixos', c.calc.custoFixoTotal], ['Resultado', c.calc.resultadoOperacional]] }) },
      {
        id: 'top', label: 'Produtos mais lucrativos', tipo: 'tabelaCalc',
        colunas: [{ id: 'pos', label: 'Nº', formato: 'num0' }, { id: 'nome', label: 'Produto', formato: 'texto' }, { id: 'margemTotal', label: 'Margem total', formato: 'moeda' }, { id: 'pctDaMargem', label: '% da margem', formato: 'pct' }],
        linhas: (d, c) => c.calc.produtosRanking.slice(0, 5).map((p, i) => ({ ...p, pos: i + 1 })),
      },
    ],
  },
  {
    id: 'fin_cenarios', titulo: '15. Análise de cenários', disciplina: 'FIN',
    orientacao: '"E se…": simule variações nas vendas e nos custos sem alterar os lançamentos. Monte pelo menos um cenário pessimista e um otimista.',
    campos: [
      {
        id: 'cenarios', label: 'Cenários', tipo: 'tabela',
        colunas: [
          { id: 'nome', label: 'Cenário', tipo: 'texto', largura: 150 },
          { id: 'fat', label: 'Variação das vendas (%)', tipo: 'percentual', largura: 110 },
          { id: 'cv', label: 'Variação custo variável (%)', tipo: 'percentual', largura: 110 },
          { id: 'cf', label: 'Variação custo fixo (%)', tipo: 'percentual', largura: 110 },
          { id: 'rfat', label: 'Faturamento', tipo: 'calc', formato: 'moeda', calc: (l, d, c) => c.cenarioDe(l).faturamento },
          { id: 'rres', label: 'Resultado mensal', tipo: 'calc', formato: 'moeda', calc: (l, d, c) => c.cenarioDe(l).resultadoOperacional },
          { id: 'rlucr', label: 'Lucratividade', tipo: 'calc', formato: 'pct', calc: (l, d, c) => c.cenarioDe(l).lucratividade },
        ],
      },
      { id: 'graf', label: 'Resultado mensal: base e cenários', tipo: 'grafico', grafico: (d, c) => ({ tipo: 'barras', dados: [['Base (atual)', c.calc.resultadoOperacional], ...c.cenarios.map((x, i) => [x.nome || `Cenário ${i + 1}`, x.r.resultadoOperacional])] }) },
      { id: 'analise', label: 'Conclusões dos cenários', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'fin_fluxo', titulo: '16. Fluxo de caixa, VPL e TIR', disciplina: 'FIN',
    orientacao: 'Projeção do caixa a partir do investimento (mês 0) até o retorno, com o resultado de cada mês. Nos primeiros meses vale a curva de arranque (a empresa ainda está formando a clientela) e, se a equipe escolher, a sazonalidade do segmento. O VPL usa a taxa mínima de atratividade (TMA): VPL positivo indica que o negócio paga a TMA e ainda gera valor.',
    formula: 'Receita do mês = Faturamento planejado × % do arranque × fator sazonal\nSaldo acumulado = saldo anterior + resultado do mês\nVPL = Σ resultado do mês ÷ (1 + TMA mensal)^mês',
    campos: [
      { id: 'crescimento', label: 'Crescimento das vendas no 1º ano (% ao mês)', tipo: 'percentual', largura: 'meia' },
      { id: 'tma', label: 'TMA — taxa mínima de atratividade (% ao ano)', tipo: 'percentual', largura: 'meia', placeholder: '12' },
      { id: 'mesInicio', opcional: true, label: 'Mês de abertura da empresa', tipo: 'selecao', largura: 'terco', opcoes: MESES.map((_, i) => String(i + 1)), rotulos: Object.fromEntries(MESES.map((m, i) => [String(i + 1), m])), ajuda: 'Em branco, vale o mês do início das atividades (Identificação) ou janeiro.' },
      { id: 'arranque', opcional: true, label: 'Curva de arranque nos primeiros meses', tipo: 'selecao', largura: 'terco', padrao: 'sim', opcoes: ['sim', 'nao'], rotulos: { sim: 'Considerar (recomendado)', nao: 'Não considerar' }, ajuda: 'Uma empresa nova não vende tudo o que planejou logo no 1º mês: a clientela se forma aos poucos.' },
      { id: 'sazonalidade', opcional: true, label: 'Sazonalidade do segmento', tipo: 'selecao', largura: 'terco', padrao: 'nao', opcoes: ['nao', 'sim'], rotulos: { nao: 'Não considerar', sim: 'Considerar' }, ajuda: 'Meses mais fortes e mais fracos típicos do segmento, mantendo a média mensal do módulo 5.' },
      { id: 'arr1', opcional: true, label: 'Faturamento do 1º mês (% do planejado)', tipo: 'percentual', largura: 'terco', placeholder: '40' },
      { id: 'arr2', opcional: true, label: 'Faturamento do 2º mês (% do planejado)', tipo: 'percentual', largura: 'terco', placeholder: '60' },
      { id: 'arr3', opcional: true, label: 'Faturamento do 3º mês (% do planejado)', tipo: 'percentual', largura: 'terco', placeholder: '80' },
      { id: 'curvaUsada', label: 'Curva usada no fluxo', tipo: 'info', texto: (d, c) => {
        const cv = c.curva;
        if (!cv) return 'Sem curva: todos os meses com o faturamento planejado.';
        const partes = [];
        if (cv.arranque.length) partes.push('arranque ' + cv.arranque.map((x) => Math.round(x * 100) + '%').join(' → ') + ' → 100%');
        if (cv.sazonal) partes.push(`sazonalidade de ${c.segmento || 'serviços (geral)'} a partir de ${MESES[(cv.mesInicio || 1) - 1].toLowerCase()}`);
        return partes.join(' · ');
      } },
      { id: 'ret', label: 'Retorno do investimento', tipo: 'info', largura: 'terco', texto: (d, c) => (c.resumo.mesRet ? `mês ${c.resumo.mesRet} (${(c.resumo.mesRet / 12).toFixed(1).replace('.', ',')} anos)` : 'não se paga em 10 anos') },
      { id: 'vpl', label: 'VPL', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d, c) => c.vpl },
      { id: 'tir', label: 'TIR (ao ano)', tipo: 'info', largura: 'terco', texto: (d, c) => (c.tirAnual === null ? '—' : c.tirAnual.toFixed(1).replace('.', ',') + '%') },
      {
        id: 'anos', label: 'Fluxo de caixa por ano', tipo: 'tabelaCalc',
        colunas: [{ id: 'periodo', label: 'Período', formato: 'texto' }, { id: 'receita', label: 'Receita', formato: 'moeda' }, { id: 'custos', label: 'Custos', formato: 'moeda' }, { id: 'resultado', label: 'Resultado', formato: 'moeda' }, { id: 'saldo', label: 'Saldo acumulado', formato: 'moeda' }],
        linhas: (d, c) => (c.fluxoL.length ? [{ periodo: 'Início', receita: null, custos: null, resultado: c.fluxoL[0].resultado, saldo: c.fluxoL[0].saldo }, ...c.porAno.map((a) => ({ periodo: `Ano ${a.ano}`, ...a }))] : []),
      },
      {
        id: 'ano1', label: 'Fluxo de caixa mensal do 1º ano', tipo: 'tabelaCalc',
        colunas: [{ id: 'periodo', label: 'Mês', formato: 'texto' }, { id: 'receita', label: 'Receita', formato: 'moeda' }, { id: 'custos', label: 'Custos', formato: 'moeda' }, { id: 'resultado', label: 'Resultado', formato: 'moeda' }, { id: 'saldo', label: 'Saldo acumulado', formato: 'moeda' }],
        linhas: (d, c) => c.fluxoL.slice(1, 13).map((m) => ({ periodo: `${m.mes} · ${MESES[((c.curva?.mesInicio || 1) - 1 + m.mes - 1) % 12].slice(0, 3)}`, receita: m.receita, custos: m.custoVariavel + m.custoFixo, resultado: m.resultado, saldo: m.saldo })),
      },
      { id: 'grafAno1', label: 'Receita mensal no 1º ano', tipo: 'grafico', grafico: (d, c) => ({ tipo: 'barras', dados: c.fluxoL.slice(1, 13).map((m) => [`Mês ${m.mes}`, m.receita]) }) },
      { id: 'graf', label: 'Saldo acumulado ao fim de cada ano', tipo: 'grafico', grafico: (d, c) => ({ tipo: 'linha', dados: c.fluxoL.length ? [['Início', c.fluxoL[0].saldo], ...c.porAno.map((a) => [`Ano ${a.ano}`, a.saldo])] : [] }) },
    ],
  },
  {
    id: 'fin_parecer', titulo: '17. Parecer de viabilidade', disciplina: 'FIN',
    orientacao: 'Conclusão da equipe sobre a viabilidade do negócio, com base na DRE, nos indicadores, nos cenários e no fluxo de caixa. Se o retorno passar de 5 anos, diga o que a equipe faria para encurtá-lo (preços, custos ou investimento).',
    campos: [
      { id: 'parecer', label: 'Parecer', tipo: 'selecao', largura: 'meia', opcoes: ['VIÁVEL', 'VIÁVEL COM RESSALVAS', 'INVIÁVEL'] },
      { id: 'analise', label: 'Análise de viabilidade e recomendações', tipo: 'textoLongo' },
    ],
  },
];
export const ID_LINHA = idLinha;
