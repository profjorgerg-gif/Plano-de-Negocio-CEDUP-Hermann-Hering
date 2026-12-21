// =====================================================================
// ESTRUTURA DO DOCUMENTO FINAL — segue o sumário oficial do projeto
// (CEDUP Hermann Hering, 2026). O editor continua organizado por
// disciplina; aqui cada item do documento diz de quais campos vem.
//   corpo: campos que aparecem logo abaixo do título do capítulo
//   itens: subitens numerados (n.k); filhos: n.k.j
//   opcional: o item só aparece se tiver conteúdo
// O capítulo do plano financeiro é montado à parte (seções fin_*),
// sem alteração.
// =====================================================================

export const ESTRUTURA = [
  {
    titulo: 'INTRODUÇÃO',
    itens: [
      { titulo: 'Contextualização do segmento', de: [['introducao', 'contexto']] },
      { titulo: 'Questão-problema', de: [['introducao', 'problema']] },
      { titulo: 'Objetivos', de: [['introducao', 'objetivoGeral'], ['introducao', 'objetivosEspecificos']] },
      { titulo: 'Justificativa', de: [['introducao', 'justificativa']] },
      { titulo: 'Fundamentação teórica', de: [['fundamentacao', 'topicos']], opcional: true },
    ],
  },
  {
    titulo: 'HISTÓRIA DA EMPRESA',
    corpo: [['identificacao', 'historia'], ['definicao', 'conceito']],
    itens: [
      { titulo: 'Missão', de: [['definicao', 'missao']] },
      { titulo: 'Visão', de: [['definicao', 'visao']] },
      { titulo: 'Valores', de: [['definicao', 'valores']] },
      { titulo: 'Diferencial e Inovação', de: [['definicao', 'diferencialInovacao'], ['marketing', 'vantagem']] },
    ],
  },
  {
    titulo: 'DESCRIÇÃO DO PROJETO',
    corpo: [['identificacao', ['razaoSocial', 'nomeFantasia', 'segmento', 'caracteristicas', 'endereco', 'cnpj', 'ie', 'im', 'telefone', 'email', 'redes', 'cnaePrincipal', 'cnaeSecundarias', 'inicio']]],
    itens: [
      { titulo: 'Legislação', de: [['legalizacao', 'legislacao'], ['legalizacao', 'etapas']] },
      { titulo: 'Enquadramento tributário/tipo de sociedade', de: [['identificacao', ['naturezaJuridica', 'regime']], ['legalizacao', 'enquadramento']] },
      { titulo: 'Contrato Social', de: [['empreendedores', 'socios'], ['legalizacao', ['capitalSocial', 'sede', 'objetoSocial', 'administracao', 'proLabore', 'outrasClausulas']]] },
    ],
  },
  {
    titulo: 'ANÁLISE DE MERCADO',
    itens: [
      { titulo: 'Setor de atividade e segmento de mercado', de: [['mercado', 'setor']] },
      { titulo: 'Estudo dos clientes', de: [['mercado', ['publico', 'pesquisaMetodo', 'pesquisaResultados']]] },
      { titulo: 'Estudo dos concorrentes', de: [['mercado', 'concorrentes']] },
      { titulo: 'Estudo dos fornecedores', de: [['logistica', ['fornecedores', 'criterios']]] },
    ],
  },
  {
    titulo: 'PLANO DE MARKETING',
    corpo: [['marketing', 'objetivos']],
    itens: [
      { titulo: 'Apresentação e Descrição da Logomarca', de: [['marketing', ['logomarca', 'descricaoLogo']]] },
      { titulo: 'Descrição dos principais Produtos e/ou serviços', de: [['marketing', 'produto']] },
      { titulo: 'Preço', de: [['marketing', 'preco']] },
      { titulo: 'Praça', de: [['marketing', 'praca']] },
      { titulo: 'Promoção/Propaganda – Apresentação do Calendário Promocional', de: [['marketing', ['promocao', 'calendario', 'redes']]] },
      { titulo: 'Análise S.W.O.T', de: [['swot', '*']] },
    ],
  },
  {
    titulo: 'PLANO OPERACIONAL',
    itens: [
      { titulo: 'Localização do negócio', de: [['producao', ['local', 'fotos']]] },
      { titulo: 'Layout', de: [['producao', ['areas', 'leiauteDiag', 'layout']]] },
      { titulo: 'Capacidade Produtiva e/ou comercial', de: [['producao', ['horario', 'cap', 'recursos']]] },
      { titulo: 'Fluxograma do processo', de: [['producao', ['processos', 'fluxogramaDiag', 'fluxograma']]] },
      {
        titulo: 'Organograma',
        de: [['rotinas', ['organogramaDiag', 'organograma']]],
        filhos: [
          { titulo: 'Estimativa da necessidade de pessoal', de: [['rotinas', ['quadro', 'rh', 'terceirizados']]] },
          { titulo: 'Rotinas administrativas', de: [['rotinas', ['rotinasAdm', 'arquivo']]] },
        ],
      },
      { titulo: 'Sustentabilidade', de: [['qualidade', 'ambiente']] },
      { titulo: 'Logística', de: [['logistica', ['compras', 'metodoEstoque', 'pontoPedido', 'armazenagem', 'distribuicao', 'reversa']]] },
      { titulo: 'Gestão da Qualidade', de: [['qualidade', ['politica', 'requisitos', 'ferramentas', 'cincoS', 'indicadores', 'reclamacoes']]] },
    ],
  },
  { titulo: 'PLANO FINANCEIRO', financeiro: true },
  {
    titulo: 'AVALIAÇÃO DO PLANO DE NEGÓCIOS',
    itens: [
      { titulo: 'Pontos fortes do plano', de: [['avaliacao', 'pontosFortes']] },
      { titulo: 'Pontos de atenção e riscos', de: [['avaliacao', 'pontosAtencao']] },
      { titulo: 'Aprendizados da equipe', de: [['avaliacao', 'aprendizados']] },
      { titulo: 'Próximos passos', de: [['avaliacao', 'proximosPassos']], opcional: true },
    ],
  },
];

// Onde cada seção do editor aparece no documento final (para orientar alunos e professores).
export function ondeAparece(secaoId) {
  if (secaoId.startsWith('fin_')) return ['7 Plano financeiro'];
  if (secaoId === 'sumario') return ['Resumo (antes do sumário)'];
  if (secaoId === 'conclusao') return ['Conclusão'];
  if (secaoId === 'referencias') return ['Referências'];
  if (secaoId === 'apendices') return ['Apêndices e Anexos'];
  if (secaoId === 'capa') return ['Capa e folha de rosto'];
  const lista = [];
  const usa = (de) => (de || []).some(([s]) => s === secaoId);
  ESTRUTURA.forEach((cap, i) => {
    const n = i + 1;
    if (usa(cap.corpo)) lista.push(`${n} ${cap.titulo.charAt(0) + cap.titulo.slice(1).toLowerCase()}`);
    (cap.itens || []).forEach((it, k) => {
      if (usa(it.de)) lista.push(`${n}.${k + 1} ${it.titulo}`);
      (it.filhos || []).forEach((f, j) => { if (usa(f.de)) lista.push(`${n}.${k + 1}.${j + 1} ${f.titulo}`); });
    });
  });
  return lista;
}
