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

import { SEGMENTOS, CARACTERISTICAS } from './segmentos.js';
import { TIPOS_ESPECIAIS, preenchidoEspecial } from './especiais.js';
import { SECOES_FINANCEIRAS } from './secoesFinanceiras.js';

export const num = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  const n = parseFloat(String(v).replace(/\./g, '').replace(',', '.'));
  return isFinite(n) ? n : 0;
};
const linhas = (d, id) => (Array.isArray(d?.[id]) ? d[id] : []);
const soma = (arr, f) => arr.reduce((s, x) => s + f(x), 0);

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
    titulo: 'Sumário executivo (opcional)',
    disciplina: 'GERAL',
    opcional: true,
    orientacao:
      'Opcional. Se preenchido, sai como RESUMO antes do sumário do documento: o negócio, o mercado, o diferencial, o investimento e a viabilidade. Escreva por último, depois das demais seções.',
    campos: [
      { id: 'resumo', label: 'Resumo do negócio', tipo: 'textoLongo', opcional: true },
      { id: 'oportunidade', label: 'Oportunidade identificada', tipo: 'textoLongo', opcional: true },
      { id: 'diferencial', label: 'Diferencial competitivo', tipo: 'textoLongo', opcional: true },
      { id: 'viabilidade', label: 'Síntese da viabilidade (investimento, retorno, parecer)', tipo: 'textoLongo', opcional: true },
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
    titulo: 'Fundamentação teórica (opcional)',
    disciplina: 'GERAL',
    opcional: true,
    orientacao:
      'Opcional. Se preenchida, sai como último item da Introdução. Um tópico para cada área do plano, com conceitos e autores. Cite no texto (SOBRENOME, ano) e inclua a obra nas Referências.',
    campos: [
      {
        id: 'topicos',
        label: 'Tópicos teóricos',
        tipo: 'tabela',
        opcional: true,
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
    orientacao: 'Conceito do negócio, identidade organizacional (missão, visão e valores) e o diferencial e a inovação da empresa.',
    campos: [
      { id: 'conceito', label: 'Conceito do negócio (o que é, para quem, como)', tipo: 'textoLongo' },
      { id: 'missao', label: 'Missão', tipo: 'textoLongo' },
      { id: 'visao', label: 'Visão', tipo: 'textoLongo' },
      { id: 'valores', label: 'Valores', tipo: 'lista', rotuloItem: 'valor' },
      {
        id: 'diferencialInovacao', label: 'Diferencial e inovação', tipo: 'textoLongo',
        ajuda: 'O que torna a empresa diferente das concorrentes e o que ela traz de novo (produto, processo, atendimento, tecnologia, modelo de negócio). Inovação não precisa ser invenção: pode ser um jeito novo de fazer ou de atender.',
      },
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
      {
        id: 'segmento', label: 'Segmento do negócio', tipo: 'selecao', largura: 'meia', opcoes: SEGMENTOS,
        ajuda: 'Orienta as sugestões de itens, as referências do segmento, a capacidade de produção e a sazonalidade do fluxo de caixa.',
      },
      { id: 'caracteristicas', label: 'Características típicas do segmento', tipo: 'info', largura: 'meia', texto: (d) => CARACTERISTICAS[d.segmento] || 'Escolha o segmento ao lado.' },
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
      'Principais cláusulas do contrato social, o enquadramento tributário e o tipo de sociedade, a legislação que a empresa precisa cumprir e as etapas de abertura (Junta Comercial, Receita Federal, Prefeitura, Bombeiros etc.).',
    campos: [
      { id: 'capitalSocial', label: 'Capital social (R$)', tipo: 'moeda', largura: 'meia' },
      { id: 'sede', label: 'Sede (endereço do contrato)', tipo: 'texto', largura: 'meia' },
      { id: 'objetoSocial', label: 'Objeto social', tipo: 'textoLongo' },
      { id: 'administracao', label: 'Administração da sociedade', tipo: 'textoLongo' },
      { id: 'proLabore', label: 'Pró-labore e distribuição de lucros', tipo: 'textoLongo' },
      { id: 'outrasClausulas', label: 'Outras cláusulas (cessão de quotas, falecimento, exclusão, foro)', tipo: 'textoLongo' },
      {
        id: 'enquadramento', label: 'Enquadramento tributário e tipo de sociedade: justificativa', tipo: 'textoLongo',
        ajuda: 'Explique por que a empresa escolheu a natureza jurídica (MEI, LTDA, SLU…) e o regime tributário informados na Identificação do negócio, considerando faturamento, número de sócios e atividade (CNAE).',
      },
      {
        id: 'legislacao',
        label: 'Legislação aplicável ao negócio',
        tipo: 'tabela',
        ajuda: 'Leis, normas e licenças que a empresa precisa cumprir: alvará de funcionamento, vigilância sanitária, Corpo de Bombeiros (CBMSC), Código de Defesa do Consumidor, LGPD, normas trabalhistas e regras próprias do segmento.',
        colunas: [
          { id: 'norma', label: 'Lei, norma ou licença', tipo: 'texto', largura: 220 },
          { id: 'exigencia', label: 'O que exige da empresa', tipo: 'textoLongo' },
          { id: 'atendimento', label: 'Como a empresa vai cumprir', tipo: 'textoLongo' },
        ],
      },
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
      'Quadro de pessoal, organograma e as rotinas do escritório: quem faz, com que frequência e com qual documento ou ferramenta. O organograma pode ser montado a partir do quadro de pessoal.',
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
      { id: 'organogramaDiag', label: 'Organograma', tipo: 'organograma', legenda: 'Organograma da empresa' },
      { id: 'organograma', label: 'Comentários sobre o organograma (opcional)', tipo: 'textoLongo', opcional: true },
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
    orientacao: 'Objetivos de marketing, a apresentação e a descrição da logomarca e o composto: produto, preço, praça e promoção (com o calendário promocional).',
    campos: [
      { id: 'objetivos', label: 'Objetivos de marketing', tipo: 'lista', rotuloItem: 'objetivo' },
      { id: 'logomarca', label: 'Logomarca', tipo: 'imagem', max: 700, legenda: 'Logomarca da empresa', herdar: ['identificacao', 'logomarca'] },
      {
        id: 'descricaoLogo', label: 'Descrição da logomarca', tipo: 'textoLongo',
        ajuda: 'Explique o nome, as cores, os símbolos e a tipografia escolhidos e o que eles comunicam ao público-alvo.',
      },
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
      'Estrutura física, leiaute, fluxo do processo (produção ou prestação do serviço) e capacidade instalada, calculada pelos recursos da empresa (equipamentos e pessoas) para achar o gargalo.',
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
      { id: 'leiauteDiag', label: 'Leiaute (planta do espaço)', tipo: 'leiaute', legenda: 'Leiaute da empresa' },
      { id: 'layout', label: 'Descrição do leiaute (opcional)', tipo: 'textoLongo', opcional: true },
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
      { id: 'fluxogramaDiag', label: 'Fluxograma do processo', tipo: 'fluxograma', legenda: 'Fluxograma do processo operacional' },
      { id: 'fluxograma', label: 'Descrição do fluxograma (opcional)', tipo: 'textoLongo', opcional: true },
      { id: 'horario', label: 'Horário de funcionamento', tipo: 'texto' },
      { id: 'cap', label: 'Capacidade de produção / atendimento', tipo: 'capacidade' },
      { id: 'fotos', label: 'Imagem complementar (fachada, ambiente ou produto)', tipo: 'imagem', legenda: 'Imagem complementar', opcional: true },
      { id: 'recursos', label: 'Recursos necessários (físicos, tecnológicos, materiais)', tipo: 'textoLongo' },
    ],
  },

  // ======================= GESTÃO DA QUALIDADE =====================
  {
    id: 'qualidade',
    titulo: 'Gestão da qualidade',
    disciplina: 'QUAL',
    orientacao:
      'Como a empresa garante e mede a qualidade do produto e do atendimento, como trata reclamações e as práticas de sustentabilidade. No documento final, entra no Plano operacional (6.6 Sustentabilidade e 6.8 Gestão da Qualidade).',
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
      {
        id: 'ambiente', label: 'Sustentabilidade (ambiental, social e econômica)', tipo: 'textoLongo',
        ajuda: 'Práticas ambientais (resíduos, embalagens, energia, água, logística reversa), sociais (fornecedores locais, inclusão, comunidade) e econômicas (uso eficiente de recursos, perenidade do negócio). No documento final, é o item 6.6.',
      },
    ],
  },

  // ======================= PLANO FINANCEIRO (módulos 1 a 11 e análises)
  ...SECOES_FINANCEIRAS,

  // ======================= FECHAMENTO ==============================
  {
    id: 'avaliacao',
    titulo: 'Avaliação do plano de negócios',
    disciplina: 'GERAL',
    orientacao:
      'Avaliação geral da equipe sobre o plano como um todo (mercado, operação, pessoas e finanças), depois de concluídas as demais seções. Não é a nota dos professores.',
    campos: [
      { id: 'pontosFortes', label: 'Pontos fortes do plano', tipo: 'textoLongo' },
      { id: 'pontosAtencao', label: 'Pontos de atenção e riscos', tipo: 'textoLongo', ajuda: 'O que pode dar errado e como a empresa vai reduzir ou acompanhar esses riscos.' },
      { id: 'aprendizados', label: 'Aprendizados da equipe', tipo: 'textoLongo' },
      { id: 'proximosPassos', label: 'Próximos passos (opcional)', tipo: 'textoLongo', opcional: true },
    ],
  },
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
  {
    id: 'apendices',
    titulo: 'Apêndices e anexos (opcional)',
    disciplina: 'GERAL',
    opcional: true,
    orientacao:
      'Apêndice: material elaborado pela própria equipe (questionário da pesquisa, tabulação, roteiro de entrevista). Anexo: documento de outra autoria (modelo de contrato, tabela de fornecedor, folder, foto de documento). Cada um sai em página própria, com letra: APÊNDICE A, ANEXO A…',
    campos: [
      { id: 'apendices', label: 'Apêndices (elaborados pela equipe)', tipo: 'anexos', rotulo: 'APÊNDICE', opcional: true },
      { id: 'anexos', label: 'Anexos (documentos de outra autoria)', tipo: 'anexos', rotulo: 'ANEXO', opcional: true },
    ],
  },
];

// Progresso: proporção de campos editáveis preenchidos na seção.
export const NAO_EDITAVEIS = ['calc', 'tabelaCalc', 'grafico', 'alertas', 'acao', 'info'];
export function progressoSecao(secao, dados = {}) {
  const editaveis = secao.campos.filter((c) => !NAO_EDITAVEIS.includes(c.tipo) && !c.opcional);
  if (!editaveis.length) return 0;
  const preenchidos = editaveis.filter((c) => {
    const v = dados[c.id];
    if (TIPOS_ESPECIAIS.includes(c.tipo)) return preenchidoEspecial(c.tipo, v);
    if (Array.isArray(v)) return v.some((x) => (typeof x === 'string' ? x.trim() : Object.values(x || {}).some((y) => String(y ?? '').trim())));
    if (v && typeof v === 'object') return Object.values(v).some((x) => String(x ?? '').trim() !== '');
    return v !== undefined && v !== null && String(v).trim() !== '';
  }).length;
  return preenchidos / editaveis.length;
}
