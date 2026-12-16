// =====================================================================
// ESTRUTURA DO PLANO DE NEGÓCIO
// ---------------------------------------------------------------------
// Cada seção pertence a uma disciplina e tem uma lista de campos.
// Para ajustar o plano (ex.: depois do sumário executivo), basta editar
// este arquivo: incluir/remover seções, campos ou colunas de tabelas.
//
// Tipos de campo: texto | textoLongo | numero | moeda | percentual |
//   data | selecao | checks | lista | tabela | calc
// Colunas de tabela: texto | numero | moeda | percentual | selecao | calc
// Campos/colunas "calc" são calculados automaticamente (somente leitura).
// =====================================================================

export const num = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.'));
  return isFinite(n) ? n : 0;
};
const linhas = (d, id) => (Array.isArray(d?.[id]) ? d[id] : []);
const soma = (arr, f) => arr.reduce((s, x) => s + f(x), 0);

// ---------- Contabilidade de Custos: mark-up ----------
// Mark-up divisor = 1 − (impostos + comissões/taxas + despesas fixas + lucro)/100
export const markupDivisor = (d) =>
  1 - (num(d.pctImpostos) + num(d.pctComissoes) + num(d.pctDespFixas) + num(d.pctLucro)) / 100;
const pctVariaveis = (d) => (num(d.pctImpostos) + num(d.pctComissoes)) / 100;
const precoSugerido = (l, d) => {
  const div = markupDivisor(d);
  return div > 0 ? num(l.custo) / div : 0;
};
const precoPraticado = (l, d) => (num(l.preco) > 0 ? num(l.preco) : precoSugerido(l, d));
const mcUnit = (l, d) => precoPraticado(l, d) * (1 - pctVariaveis(d)) - num(l.custo);
const faturamentoCustos = (d) => soma(linhas(d, 'produtos'), (l) => precoPraticado(l, d) * num(l.qtd));
const mcTotal = (d) => soma(linhas(d, 'produtos'), (l) => mcUnit(l, d) * num(l.qtd));
const custosFixos = (d) =>
  soma(linhas(d, 'gastos').filter((g) => g.comportamento === 'Fixo'), (g) => num(g.valor));

// ---------- Administração Financeira: indicadores ----------
const lucroMensal = (d) => num(d.faturamento) - num(d.custosVariaveis) - num(d.custosFixos);

export const SECOES = [
  // =================================================================
  {
    id: 'capa',
    titulo: 'Capa e equipe',
    disciplina: 'GERAL',
    orientacao:
      'Dados da capa do trabalho. Os integrantes são os alunos cadastrados na equipe; aqui você confirma como os nomes aparecem no documento.',
    campos: [
      { id: 'nomeEmpresa', label: 'Nome da empresa (como aparecerá na capa)', tipo: 'texto' },
      { id: 'integrantes', label: 'Integrantes (nome completo)', tipo: 'lista', rotuloItem: 'integrante' },
      { id: 'cidade', label: 'Cidade/UF', tipo: 'texto', placeholder: 'BLUMENAU/SC', largura: 'meia' },
      { id: 'ano', label: 'Ano', tipo: 'texto', placeholder: '2027', largura: 'meia' },
      { id: 'agradecimentos', label: 'Agradecimentos (opcional)', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'sumario',
    titulo: 'Sumário executivo',
    disciplina: 'GERAL',
    orientacao:
      'Resumo do plano em uma ou duas páginas: o negócio, o mercado, o diferencial, o investimento e a viabilidade. Escreva por último, depois das demais seções.',
    campos: [
      { id: 'resumo', label: 'Resumo do negócio', tipo: 'textoLongo' },
      { id: 'oportunidade', label: 'Oportunidade identificada', tipo: 'textoLongo' },
      { id: 'diferencial', label: 'Diferencial competitivo', tipo: 'textoLongo' },
      { id: 'viabilidade', label: 'Síntese da viabilidade (investimento, retorno, parecer)', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'introducao',
    titulo: 'Introdução',
    disciplina: 'GERAL',
    orientacao: 'Contextualize o segmento, apresente o problema, os objetivos e a justificativa do trabalho.',
    campos: [
      { id: 'contexto', label: 'Contextualização do segmento', tipo: 'textoLongo' },
      { id: 'problema', label: 'Questão-problema', tipo: 'textoLongo' },
      { id: 'objetivoGeral', label: 'Objetivo geral', tipo: 'textoLongo' },
      { id: 'objetivosEspecificos', label: 'Objetivos específicos', tipo: 'lista', rotuloItem: 'objetivo' },
      { id: 'justificativa', label: 'Justificativa', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'fundamentacao',
    titulo: 'Fundamentação teórica',
    disciplina: 'GERAL',
    orientacao:
      'Um tópico para cada área do plano, com conceitos e autores. Cite no texto (SOBRENOME, ano) e inclua a obra nas Referências.',
    campos: [
      {
        id: 'topicos',
        label: 'Tópicos teóricos',
        tipo: 'tabela',
        colunas: [
          { id: 'titulo', label: 'Título do tópico', tipo: 'texto', largura: 220 },
          { id: 'texto', label: 'Texto (com citações)', tipo: 'textoLongo' },
        ],
      },
    ],
  },

  {
    id: 'definicao',
    titulo: 'Definição do negócio',
    disciplina: 'GERAL',
    orientacao: 'Conceito do negócio e identidade organizacional.',
    campos: [
      { id: 'conceito', label: 'Conceito do negócio (o que é, para quem, como)', tipo: 'textoLongo' },
      { id: 'missao', label: 'Missão', tipo: 'textoLongo' },
      { id: 'visao', label: 'Visão', tipo: 'textoLongo' },
      { id: 'valores', label: 'Valores', tipo: 'lista', rotuloItem: 'valor' },
    ],
  },

  // ======================= PRÁTICAS DE ROTINAS ADMINISTRATIVAS ======
  {
    id: 'identificacao',
    titulo: 'Identificação do negócio',
    disciplina: 'PRA',
    orientacao:
      'Dados cadastrais e enquadramento legal. Consulte o CNAE no site do IBGE (concla.ibge.gov.br) e confira se a atividade combina com o objeto social.',
    campos: [
      { id: 'razaoSocial', label: 'Razão social', tipo: 'texto', largura: 'meia' },
      { id: 'nomeFantasia', label: 'Nome fantasia', tipo: 'texto', largura: 'meia' },
      { id: 'endereco', label: 'Endereço completo (com CEP)', tipo: 'texto' },
      { id: 'cnpj', label: 'CNPJ (fictício)', tipo: 'texto', gerador: 'cnpj', largura: 'inteira', placeholder: '00.000.000/0001-00',
        ajuda: 'Desde julho/2026 a Receita também emite CNPJ alfanumérico (IN RFB nº 2.229/2024). Os dois formatos são válidos.' },
      { id: 'ie', label: 'Inscrição Estadual — SC (fictícia)', tipo: 'texto', gerador: 'ieSC', largura: 'meia', placeholder: '000.000.000' },
      { id: 'im', label: 'Inscrição Municipal (fictícia)', tipo: 'texto', gerador: 'im', largura: 'meia' },
      { id: 'telefone', label: 'Telefone', tipo: 'texto', largura: 'meia' },
      { id: 'email', label: 'E-mail', tipo: 'texto', largura: 'meia' },
      { id: 'redes', label: 'Redes sociais / site', tipo: 'texto' },
      { id: 'cnaePrincipal', label: 'CNAE — atividade principal', tipo: 'cnae',
        ajuda: 'Pesquise na tabela oficial CNAE-Subclasses 2.3 (IBGE/CONCLA). Confira se a atividade é varejo ou atacado.' },
      { id: 'cnaeSecundarias', label: 'CNAE — atividades secundárias (opcional)', tipo: 'cnae', multiplo: true, opcional: true },
      {
        id: 'naturezaJuridica',
        label: 'Natureza jurídica',
        tipo: 'selecao',
        largura: 'meia',
        opcoes: ['MEI', 'Empresário Individual (EI)', 'Sociedade Limitada Unipessoal (SLU)', 'Sociedade Limitada (LTDA)', 'Outra'],
      },
      {
        id: 'regime',
        label: 'Regime tributário',
        tipo: 'selecao',
        largura: 'meia',
        opcoes: ['Simples Nacional', 'Lucro Presumido', 'Lucro Real'],
      },
      { id: 'inicio', label: 'Início previsto das atividades', tipo: 'data', largura: 'meia' },
      { id: 'historia', label: 'História e descrição da empresa', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'empreendedores',
    titulo: 'Empreendedores e equipe gerencial',
    disciplina: 'PRA',
    orientacao: 'Perfil de cada sócio e a área pela qual responde. A soma das participações deve fechar 100%.',
    campos: [
      {
        id: 'socios',
        label: 'Sócios',
        tipo: 'tabela',
        totais: ['participacao', 'capital'],
        colunas: [
          { id: 'nome', label: 'Nome', tipo: 'texto', largura: 180 },
          { id: 'funcao', label: 'Função / área', tipo: 'texto', largura: 160 },
          { id: 'perfil', label: 'Formação e experiência', tipo: 'textoLongo' },
          { id: 'participacao', label: 'Participação', tipo: 'percentual', largura: 100 },
          { id: 'capital', label: 'Capital (R$)', tipo: 'moeda', largura: 120 },
        ],
      },
    ],
  },
  {
    id: 'legalizacao',
    titulo: 'Contrato social e legalização',
    disciplina: 'PRA',
    orientacao:
      'Principais cláusulas do contrato social e as etapas de abertura da empresa (Junta Comercial, Receita Federal, Prefeitura, Bombeiros etc.).',
    campos: [
      { id: 'capitalSocial', label: 'Capital social (R$)', tipo: 'moeda', largura: 'meia' },
      { id: 'sede', label: 'Sede (endereço do contrato)', tipo: 'texto', largura: 'meia' },
      { id: 'objetoSocial', label: 'Objeto social', tipo: 'textoLongo' },
      { id: 'administracao', label: 'Administração da sociedade', tipo: 'textoLongo' },
      { id: 'proLabore', label: 'Pró-labore e distribuição de lucros', tipo: 'textoLongo' },
      { id: 'outrasClausulas', label: 'Outras cláusulas (cessão de quotas, falecimento, exclusão, foro)', tipo: 'textoLongo' },
      {
        id: 'etapas',
        label: 'Etapas de legalização',
        tipo: 'tabela',
        totais: ['custo'],
        colunas: [
          { id: 'etapa', label: 'Etapa / documento', tipo: 'texto', largura: 220 },
          { id: 'orgao', label: 'Órgão', tipo: 'texto', largura: 160 },
          { id: 'prazo', label: 'Prazo', tipo: 'texto', largura: 90 },
          { id: 'custo', label: 'Custo (R$)', tipo: 'moeda', largura: 110 },
        ],
      },
    ],
  },
  {
    id: 'rotinas',
    titulo: 'Pessoas e rotinas administrativas',
    disciplina: 'PRA',
    orientacao:
      'Quadro de pessoal, organograma e as rotinas do escritório: quem faz, com que frequência e com qual documento ou ferramenta.',
    campos: [
      {
        id: 'quadro',
        label: 'Quadro de pessoal',
        tipo: 'tabela',
        totais: ['qtd'],
        colunas: [
          { id: 'cargo', label: 'Cargo', tipo: 'texto', largura: 160 },
          { id: 'qtd', label: 'Qtde.', tipo: 'numero', largura: 70 },
          { id: 'atribuicoes', label: 'Atribuições', tipo: 'textoLongo' },
          { id: 'subordinacao', label: 'Responde a', tipo: 'texto', largura: 130 },
        ],
      },
      { id: 'organograma', label: 'Organograma (descreva a hierarquia ou cole o link da imagem)', tipo: 'textoLongo' },
      { id: 'rh', label: 'Recrutamento, seleção, treinamento e avaliação de desempenho', tipo: 'textoLongo' },
      { id: 'terceirizados', label: 'Serviços terceirizados (contabilidade, RH, limpeza etc.)', tipo: 'textoLongo' },
      {
        id: 'rotinasAdm',
        label: 'Rotinas administrativas',
        tipo: 'tabela',
        colunas: [
          { id: 'rotina', label: 'Rotina', tipo: 'texto', largura: 200 },
          { id: 'responsavel', label: 'Responsável', tipo: 'texto', largura: 130 },
          {
            id: 'periodicidade',
            label: 'Periodicidade',
            tipo: 'selecao',
            largura: 120,
            opcoes: ['Diária', 'Semanal', 'Quinzenal', 'Mensal', 'Anual', 'Eventual'],
          },
          { id: 'documento', label: 'Documento / ferramenta', tipo: 'texto' },
        ],
      },
      { id: 'arquivo', label: 'Organização de documentos e arquivo', tipo: 'textoLongo' },
    ],
  },

  // ======================= MARKETING ===============================
  {
    id: 'mercado',
    titulo: 'Análise de mercado',
    disciplina: 'MKT',
    orientacao:
      'Quem são os clientes, o que a pesquisa de mercado mostrou e como estão os concorrentes diretos e indiretos.',
    campos: [
      { id: 'setor', label: 'Panorama do setor', tipo: 'textoLongo' },
      { id: 'publico', label: 'Público-alvo (perfil, segmentação)', tipo: 'textoLongo' },
      { id: 'pesquisaMetodo', label: 'Pesquisa de mercado — método e amostra', tipo: 'textoLongo' },
      { id: 'pesquisaResultados', label: 'Pesquisa de mercado — principais resultados', tipo: 'textoLongo' },
      {
        id: 'concorrentes',
        label: 'Concorrentes',
        tipo: 'tabela',
        colunas: [
          { id: 'nome', label: 'Concorrente', tipo: 'texto', largura: 150 },
          { id: 'qualidade', label: 'Qualidade', tipo: 'texto' },
          { id: 'preco', label: 'Preço', tipo: 'texto' },
          { id: 'pagamento', label: 'Cond. pagamento', tipo: 'texto' },
          { id: 'localizacao', label: 'Localização', tipo: 'texto' },
          { id: 'atendimento', label: 'Atendimento', tipo: 'texto' },
          { id: 'garantias', label: 'Garantias', tipo: 'texto' },
        ],
      },
    ],
  },
  {
    id: 'marketing',
    titulo: 'Plano de marketing (4 Ps)',
    disciplina: 'MKT',
    orientacao: 'Objetivos de marketing e o composto: produto, preço, praça e promoção.',
    campos: [
      { id: 'objetivos', label: 'Objetivos de marketing', tipo: 'lista', rotuloItem: 'objetivo' },
      { id: 'produto', label: 'Produto / serviço', tipo: 'textoLongo' },
      { id: 'preco', label: 'Estratégia de preço', tipo: 'textoLongo', ajuda: 'O cálculo do preço fica na seção de Custos.' },
      { id: 'praca', label: 'Praça (pontos e canais de venda)', tipo: 'textoLongo' },
      { id: 'promocao', label: 'Promoção (comunicação e divulgação)', tipo: 'textoLongo' },
      {
        id: 'calendario',
        label: 'Calendário promocional',
        tipo: 'tabela',
        colunas: [
          { id: 'mes', label: 'Mês', tipo: 'selecao', largura: 120, opcoes: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'] },
          { id: 'data', label: 'Data / tema', tipo: 'texto' },
          { id: 'acao', label: 'Ação', tipo: 'textoLongo' },
          { id: 'canal', label: 'Canal', tipo: 'texto', largura: 140 },
        ],
      },
      {
        id: 'redes',
        label: 'Redes sociais',
        tipo: 'tabela',
        colunas: [
          { id: 'rede', label: 'Rede', tipo: 'texto', largura: 130 },
          { id: 'perfil', label: 'Perfil / endereço', tipo: 'texto', largura: 180 },
          { id: 'conteudo', label: 'Tipo de conteúdo', tipo: 'textoLongo' },
          { id: 'frequencia', label: 'Frequência', tipo: 'texto', largura: 110 },
        ],
      },
      { id: 'vantagem', label: 'Benefícios e vantagem competitiva', tipo: 'textoLongo' },
    ],
  },
  {
    id: 'swot',
    titulo: 'Análise SWOT e plano de ação',
    disciplina: 'MKT',
    orientacao: 'Forças e fraquezas são internas; oportunidades e ameaças vêm do ambiente externo.',
    campos: [
      { id: 'forcas', label: 'Forças', tipo: 'lista', largura: 'meia' },
      { id: 'fraquezas', label: 'Fraquezas', tipo: 'lista', largura: 'meia' },
      { id: 'oportunidades', label: 'Oportunidades', tipo: 'lista', largura: 'meia' },
      { id: 'ameacas', label: 'Ameaças', tipo: 'lista', largura: 'meia' },
      {
        id: 'acoes',
        label: 'Plano de ação',
        tipo: 'tabela',
        colunas: [
          { id: 'ponto', label: 'Ponto da SWOT', tipo: 'texto', largura: 160 },
          { id: 'acao', label: 'Ação', tipo: 'textoLongo' },
          { id: 'responsavel', label: 'Responsável', tipo: 'texto', largura: 120 },
          { id: 'prazo', label: 'Prazo', tipo: 'texto', largura: 90 },
        ],
      },
    ],
  },

  // ======================= LOGÍSTICA ================================
  {
    id: 'logistica',
    titulo: 'Logística: suprimentos, estoque e distribuição',
    disciplina: 'LOG',
    orientacao:
      'Fornecedores, política de compras, controle de estoque (ponto de pedido) e como o produto chega ao cliente.',
    campos: [
      {
        id: 'fornecedores',
        label: 'Fornecedores',
        tipo: 'tabela',
        colunas: [
          { id: 'nome', label: 'Fornecedor', tipo: 'texto', largura: 140 },
          { id: 'itens', label: 'Itens fornecidos', tipo: 'texto' },
          { id: 'precos', label: 'Preços', tipo: 'texto', largura: 110 },
          { id: 'pagamento', label: 'Cond. pagamento', tipo: 'texto', largura: 110 },
          { id: 'prazoEntrega', label: 'Prazo entrega', tipo: 'texto', largura: 100 },
          { id: 'local', label: 'Localização / contato', tipo: 'texto' },
        ],
      },
      { id: 'criterios', label: 'Critérios de seleção e avaliação de fornecedores', tipo: 'textoLongo' },
      { id: 'compras', label: 'Política de compras (frequência, lote, negociação)', tipo: 'textoLongo' },
      {
        id: 'metodoEstoque',
        label: 'Método de controle de estoque',
        tipo: 'checks',
        opcoes: ['Curva ABC', 'PEPS (FIFO)', 'Estoque mínimo e máximo', 'Ponto de pedido', 'Inventário periódico', 'Sistema de gestão (ERP)'],
      },
      {
        id: 'pontoPedido',
        label: 'Ponto de pedido dos itens principais',
        tipo: 'tabela',
        ajuda: 'Ponto de pedido = consumo diário × prazo de reposição + estoque de segurança. Consumo diário = consumo mensal ÷ 30.',
        colunas: [
          { id: 'item', label: 'Item', tipo: 'texto', largura: 160 },
          { id: 'consumoMes', label: 'Consumo/mês (un)', tipo: 'numero', largura: 110 },
          { id: 'prazo', label: 'Prazo reposição (dias)', tipo: 'numero', largura: 120 },
          { id: 'seguranca', label: 'Estoque segurança (un)', tipo: 'numero', largura: 120 },
          {
            id: 'pp',
            label: 'Ponto de pedido (un)',
            tipo: 'calc',
            formato: 'num0',
            calc: (l) => Math.ceil((num(l.consumoMes) / 30) * num(l.prazo) + num(l.seguranca)),
          },
        ],
      },
      { id: 'armazenagem', label: 'Armazenagem e movimentação de materiais', tipo: 'textoLongo' },
      { id: 'distribuicao', label: 'Distribuição e entrega (canais, frete, embalagem)', tipo: 'textoLongo' },
      { id: 'reversa', label: 'Logística reversa (trocas, devoluções, descarte)', tipo: 'textoLongo' },
    ],
  },

  // ======================= ADMINISTRAÇÃO DA PRODUÇÃO ===============
  {
    id: 'producao',
    titulo: 'Plano operacional e produção',
    disciplina: 'PROD',
    orientacao:
      'Estrutura física, layout, fluxo do processo (produção ou prestação do serviço) e capacidade instalada.',
    campos: [
      { id: 'local', label: 'Descrição do local e justificativa da localização', tipo: 'textoLongo' },
      {
        id: 'areas',
        label: 'Estrutura física',
        tipo: 'tabela',
        totais: ['m2'],
        colunas: [
          { id: 'area', label: 'Área', tipo: 'texto', largura: 160 },
          { id: 'm2', label: 'm²', tipo: 'numero', largura: 70 },
          { id: 'finalidade', label: 'Finalidade / equipamentos', tipo: 'textoLongo' },
        ],
      },
      { id: 'layout', label: 'Layout (descreva ou cole o link da planta)', tipo: 'textoLongo' },
      {
        id: 'processos',
        label: 'Processo operacional (etapas)',
        tipo: 'tabela',
        totais: ['tempo'],
        colunas: [
          { id: 'etapa', label: 'Etapa', tipo: 'texto', largura: 160 },
          { id: 'descricao', label: 'Descrição', tipo: 'textoLongo' },
          { id: 'responsavel', label: 'Responsável', tipo: 'texto', largura: 120 },
          { id: 'tempo', label: 'Tempo (min)', tipo: 'numero', largura: 90 },
        ],
      },
      { id: 'fluxograma', label: 'Fluxograma (descreva ou cole o link da imagem)', tipo: 'textoLongo' },
      { id: 'horario', label: 'Horário de funcionamento', tipo: 'texto' },
      { id: 'pessoasCap', label: 'Pessoas no atendimento/produção', tipo: 'numero', largura: 'terco' },
      { id: 'horasDia', label: 'Horas produtivas por dia', tipo: 'numero', largura: 'terco' },
      { id: 'diasMes', label: 'Dias de trabalho no mês', tipo: 'numero', largura: 'terco' },
      { id: 'tempoUnidade', label: 'Tempo por atendimento/unidade (min)', tipo: 'numero', largura: 'terco' },
      { id: 'demandaMes', label: 'Demanda prevista (atend./unid. por mês)', tipo: 'numero', largura: 'terco' },
      {
        id: 'capacidade',
        label: 'Capacidade mensal (atend./unid.)',
        tipo: 'calc',
        largura: 'terco',
        formato: 'num0',
        calc: (d) =>
          num(d.tempoUnidade) > 0
            ? Math.floor((num(d.pessoasCap) * num(d.horasDia) * 60 * num(d.diasMes)) / num(d.tempoUnidade))
            : 0,
      },
      {
        id: 'ocupacao',
        label: 'Uso da capacidade',
        tipo: 'calc',
        largura: 'terco',
        formato: 'pct',
        calc: (d) => {
          const cap = num(d.tempoUnidade) > 0 ? (num(d.pessoasCap) * num(d.horasDia) * 60 * num(d.diasMes)) / num(d.tempoUnidade) : 0;
          return cap > 0 ? (num(d.demandaMes) / cap) * 100 : 0;
        },
      },
      { id: 'recursos', label: 'Recursos necessários (físicos, tecnológicos, materiais)', tipo: 'textoLongo' },
    ],
  },

  // ======================= GESTÃO DA QUALIDADE =====================
  {
    id: 'qualidade',
    titulo: 'Gestão da qualidade',
    disciplina: 'QUAL',
    orientacao:
      'Como a empresa garante e mede a qualidade do produto e do atendimento, e como trata reclamações e o meio ambiente.',
    campos: [
      { id: 'politica', label: 'Política da qualidade', tipo: 'textoLongo' },
      {
        id: 'requisitos',
        label: 'Padrões e requisitos de qualidade',
        tipo: 'tabela',
        colunas: [
          { id: 'item', label: 'Produto / processo', tipo: 'texto', largura: 160 },
          { id: 'requisito', label: 'Requisito / padrão', tipo: 'textoLongo' },
          { id: 'verificacao', label: 'Como verificar', tipo: 'textoLongo' },
        ],
      },
      {
        id: 'ferramentas',
        label: 'Ferramentas da qualidade utilizadas',
        tipo: 'checks',
        opcoes: ['5S', 'PDCA', 'Diagrama de Ishikawa', 'Gráfico de Pareto', 'Folha de verificação (checklist)', '5W2H', 'Pesquisa de satisfação', 'Fluxograma'],
      },
      {
        id: 'cincoS',
        label: 'Programa 5S',
        tipo: 'tabela',
        colunas: [
          { id: 'senso', label: 'Senso', tipo: 'selecao', largura: 150, opcoes: ['Seiri — Utilização', 'Seiton — Organização', 'Seiso — Limpeza', 'Seiketsu — Padronização', 'Shitsuke — Disciplina'] },
          { id: 'acao', label: 'Ação prática na empresa', tipo: 'textoLongo' },
        ],
      },
      {
        id: 'indicadores',
        label: 'Indicadores de qualidade',
        tipo: 'tabela',
        colunas: [
          { id: 'indicador', label: 'Indicador', tipo: 'texto', largura: 160 },
          { id: 'formula', label: 'Fórmula', tipo: 'texto' },
          { id: 'meta', label: 'Meta', tipo: 'texto', largura: 100 },
          { id: 'frequencia', label: 'Frequência', tipo: 'texto', largura: 100 },
        ],
      },
      { id: 'reclamacoes', label: 'Atendimento a reclamações, trocas e garantias (CDC)', tipo: 'textoLongo' },
      { id: 'ambiente', label: 'Responsabilidade ambiental', tipo: 'textoLongo' },
    ],
  },

  // ======================= CONTABILIDADE DE CUSTOS =================
  {
    id: 'custos',
    titulo: 'Custos e formação do preço de venda',
    disciplina: 'CUST',
    orientacao:
      'Classifique os gastos, defina os percentuais do mark-up e calcule o preço de cada produto. Se o preço praticado ficar em branco, a margem usa o preço sugerido.',
    campos: [
      {
        id: 'gastos',
        label: 'Classificação dos gastos mensais',
        tipo: 'tabela',
        totais: ['valor'],
        colunas: [
          { id: 'gasto', label: 'Gasto', tipo: 'texto', largura: 180 },
          { id: 'tipo', label: 'Custo ou despesa', tipo: 'selecao', largura: 130, opcoes: ['Custo', 'Despesa'] },
          { id: 'comportamento', label: 'Fixo ou variável', tipo: 'selecao', largura: 120, opcoes: ['Fixo', 'Variável'] },
          { id: 'valor', label: 'Valor mensal (R$)', tipo: 'moeda', largura: 130 },
        ],
      },
      { id: 'pctImpostos', label: 'Impostos sobre vendas (%)', tipo: 'percentual', largura: 'quarto' },
      { id: 'pctComissoes', label: 'Comissões e taxas de cartão (%)', tipo: 'percentual', largura: 'quarto' },
      { id: 'pctDespFixas', label: 'Despesas fixas sobre o faturamento (%)', tipo: 'percentual', largura: 'quarto' },
      { id: 'pctLucro', label: 'Lucro desejado (%)', tipo: 'percentual', largura: 'quarto' },
      {
        id: 'markupDiv',
        label: 'Mark-up divisor',
        tipo: 'calc',
        largura: 'meia',
        formato: 'num4',
        calc: (d) => markupDivisor(d),
      },
      {
        id: 'markupMult',
        label: 'Mark-up multiplicador',
        tipo: 'calc',
        largura: 'meia',
        formato: 'num4',
        calc: (d) => (markupDivisor(d) > 0 ? 1 / markupDivisor(d) : 0),
      },
      {
        id: 'produtos',
        label: 'Formação de preço e margem de contribuição por produto',
        tipo: 'tabela',
        totais: ['qtd', 'fat', 'mcTot'],
        colunas: [
          { id: 'produto', label: 'Produto / serviço', tipo: 'texto', largura: 170 },
          { id: 'custo', label: 'Custo unit. (R$)', tipo: 'moeda', largura: 120 },
          { id: 'qtd', label: 'Qtde./mês', tipo: 'numero', largura: 80 },
          { id: 'sugerido', label: 'Preço sugerido', tipo: 'calc', formato: 'moeda', calc: (l, d) => precoSugerido(l, d) },
          { id: 'preco', label: 'Preço praticado (R$)', tipo: 'moeda', largura: 125 },
          { id: 'fat', label: 'Faturamento', tipo: 'calc', formato: 'moeda', calc: (l, d) => precoPraticado(l, d) * num(l.qtd) },
          { id: 'mcUnit', label: 'MC unit.', tipo: 'calc', formato: 'moeda', calc: (l, d) => mcUnit(l, d) },
          {
            id: 'mcPct',
            label: 'MC %',
            tipo: 'calc',
            formato: 'pct',
            calc: (l, d) => (precoPraticado(l, d) > 0 ? (mcUnit(l, d) / precoPraticado(l, d)) * 100 : 0),
          },
          { id: 'mcTot', label: 'MC total', tipo: 'calc', formato: 'moeda', calc: (l, d) => mcUnit(l, d) * num(l.qtd) },
        ],
      },
      { id: 'cfCalc', label: 'Custos fixos mensais (da tabela de gastos)', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: (d) => custosFixos(d) },
      {
        id: 'mcMedia',
        label: 'Margem de contribuição média',
        tipo: 'calc',
        largura: 'terco',
        formato: 'pct',
        calc: (d) => (faturamentoCustos(d) > 0 ? (mcTotal(d) / faturamentoCustos(d)) * 100 : 0),
      },
      {
        id: 'peContabil',
        label: 'Ponto de equilíbrio contábil (R$/mês)',
        tipo: 'calc',
        largura: 'terco',
        formato: 'moeda',
        calc: (d) => {
          const mc = faturamentoCustos(d) > 0 ? mcTotal(d) / faturamentoCustos(d) : 0;
          return mc > 0 ? custosFixos(d) / mc : 0;
        },
      },
      { id: 'analise', label: 'Análise dos custos e preços (compare com a concorrência)', tipo: 'textoLongo' },
    ],
  },

  // ======================= ADMINISTRAÇÃO FINANCEIRA ================
  {
    id: 'financeiro',
    titulo: 'Plano financeiro',
    disciplina: 'FIN',
    orientacao:
      'O plano financeiro completo é elaborado na Plataforma do Plano Financeiro (PPFN). Aqui a equipe registra os números-resumo e a análise de viabilidade.',
    ppfn: true,
    campos: [
      { id: 'ppfnEmpresa', label: 'Empresa cadastrada na PPFN (nome ou código)', tipo: 'texto' },
      { id: 'investFixo', label: 'Investimentos fixos (R$)', tipo: 'moeda', largura: 'terco' },
      { id: 'capitalGiro', label: 'Capital de giro (R$)', tipo: 'moeda', largura: 'terco' },
      { id: 'preOperacional', label: 'Investimentos pré-operacionais (R$)', tipo: 'moeda', largura: 'terco' },
      {
        id: 'investTotal',
        label: 'Investimento total',
        tipo: 'calc',
        largura: 'terco',
        formato: 'moeda',
        calc: (d) => num(d.investFixo) + num(d.capitalGiro) + num(d.preOperacional),
      },
      { id: 'pctProprio', label: 'Recursos próprios (%)', tipo: 'percentual', largura: 'terco' },
      { id: 'fontesTerceiros', label: 'Fontes de terceiros', tipo: 'texto', largura: 'terco' },
      { id: 'faturamento', label: 'Faturamento mensal (R$)', tipo: 'moeda', largura: 'terco' },
      { id: 'custosVariaveis', label: 'Custos variáveis mensais (R$)', tipo: 'moeda', largura: 'terco' },
      { id: 'custosFixos', label: 'Custos fixos mensais (R$)', tipo: 'moeda', largura: 'terco' },
      { id: 'lucro', label: 'Resultado operacional mensal', tipo: 'calc', largura: 'terco', formato: 'moeda', calc: lucroMensal },
      {
        id: 'pe',
        label: 'Ponto de equilíbrio (R$/ano)',
        tipo: 'calc',
        largura: 'terco',
        formato: 'moeda',
        calc: (d) => {
          const mc = num(d.faturamento) > 0 ? 1 - num(d.custosVariaveis) / num(d.faturamento) : 0;
          return mc > 0 ? (num(d.custosFixos) / mc) * 12 : 0;
        },
      },
      {
        id: 'lucratividade',
        label: 'Lucratividade',
        tipo: 'calc',
        largura: 'terco',
        formato: 'pct',
        calc: (d) => (num(d.faturamento) > 0 ? (lucroMensal(d) / num(d.faturamento)) * 100 : 0),
      },
      {
        id: 'rentabilidade',
        label: 'Rentabilidade (ao ano)',
        tipo: 'calc',
        largura: 'terco',
        formato: 'pct',
        calc: (d) => {
          const inv = num(d.investFixo) + num(d.capitalGiro) + num(d.preOperacional);
          return inv > 0 ? ((lucroMensal(d) * 12) / inv) * 100 : 0;
        },
      },
      {
        id: 'payback',
        label: 'Prazo de retorno (anos)',
        tipo: 'calc',
        largura: 'terco',
        formato: 'num1',
        calc: (d) => {
          const inv = num(d.investFixo) + num(d.capitalGiro) + num(d.preOperacional);
          return lucroMensal(d) > 0 ? inv / (lucroMensal(d) * 12) : 0;
        },
      },
      { id: 'vpl', label: 'VPL (da PPFN, R$)', tipo: 'moeda', largura: 'terco' },
      { id: 'tir', label: 'TIR (da PPFN, % a.a.)', tipo: 'percentual', largura: 'terco' },
      {
        id: 'parecer',
        label: 'Parecer de viabilidade',
        tipo: 'selecao',
        largura: 'terco',
        opcoes: ['VIÁVEL', 'VIÁVEL COM RESSALVAS', 'INVIÁVEL'],
      },
      { id: 'analise', label: 'Análise de viabilidade e recomendações', tipo: 'textoLongo' },
      { id: 'cenarios', label: 'Análise de cenários (otimista, pessimista)', tipo: 'textoLongo' },
    ],
  },

  // ======================= FECHAMENTO ==============================
  {
    id: 'conclusao',
    titulo: 'Conclusão',
    disciplina: 'GERAL',
    orientacao: 'Retome o objetivo, responda à questão-problema e apresente o parecer final da equipe.',
    campos: [{ id: 'texto', label: 'Conclusão', tipo: 'textoLongo' }],
  },
  {
    id: 'referencias',
    titulo: 'Referências',
    disciplina: 'GERAL',
    orientacao: 'Uma referência por linha, no padrão ABNT (NBR 6023), em ordem alfabética.',
    campos: [{ id: 'lista', label: 'Referências', tipo: 'lista', rotuloItem: 'referência' }],
  },
];

// Progresso: proporção de campos editáveis preenchidos na seção.
export function progressoSecao(secao, dados = {}) {
  const editaveis = secao.campos.filter((c) => c.tipo !== 'calc' && !c.opcional);
  if (!editaveis.length) return 0;
  const preenchidos = editaveis.filter((c) => {
    const v = dados[c.id];
    if (Array.isArray(v)) return v.some((x) => (typeof x === 'string' ? x.trim() : Object.values(x || {}).some((y) => String(y ?? '').trim())));
    if (v && typeof v === 'object') return Object.keys(v).length > 0;
    return v !== undefined && v !== null && String(v).trim() !== '';
  }).length;
  return preenchidos / editaveis.length;
}
