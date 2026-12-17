// Exemplo de preenchimento (modo demonstração) adaptado do trabalho
// "Plano de Negócio Aura Glow" — ADM 202, CEDUP Hermann Hering, 2026.
// Os nomes das alunas foram trocados por nomes fictícios; dados pessoais omitidos.

import { lancamentosAuraGlow as L } from '../financeiro/exemploAuraGlowFinanceiro.js';

// números com vírgula, como o aluno digita
const t = (v) => String(v).replace('.', ',');
const objT = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, t(v)]));
const financeiroAuraGlow = {
  fin_m1: { itens: L.m1.itens.map((i) => ({ id: i.id, nome: i.nome, categoria: i.categoria, qtd: t(i.qtd), valorUnit: t(i.valorUnit) })) },
  fin_m2: objT(L.m2),
  fin_m3: { itens: L.m3.itens.map((i) => ({ id: i.id, nome: i.nome, valor: t(i.valor) })) },
  fin_m4: { pctProprio: '30', fontes: ['Empréstimo bancário', 'Investidor-anjo'] },
  fin_m5: { itens: L.m5.itens.map((i) => ({ id: i.id, nome: i.nome, qtd: t(i.qtd), precoUnit: t(i.precoUnit) })) },
  fin_m7: { modoImposto: 'simples', tipoAtividade: 'comercio', pctComissao: '5' },
  fin_m8: { pctLucro: '5', custosUnit: objT(L.m8.custosUnit) },
  fin_m9: { regimeEncargos: 'simples', prolabore: L.m9.prolabore.map((i) => ({ id: i.id, funcao: i.funcao, qtd: '1', valor: t(i.valor) })) },
  fin_m10: { vidasUteis: objT(L.m10.vidasUteis) },
  fin_m11: { itens: L.m11.itens.map((i) => ({ id: i.id, nome: i.nome, valor: t(i.valor) })) },
  fin_fluxo: { tma: '12' },
  fin_cenarios: { cenarios: [{ id: 'c1', nome: 'Pessimista', fat: '-10', cv: '0', cf: '0' }, { id: 'c2', nome: 'Otimista', fat: '10', cv: '0', cf: '0' }] },
  fin_parecer: {
    parecer: 'VIÁVEL COM RESSALVAS',
    analise: 'O plano é lucrativo, mas com folga pequena e retorno lento. Recomenda-se elevar a margem (preços, custo das mercadorias e custos fixos) e garantir o capital de giro para os meses de caixa negativo.',
  },
};

export const exemploAuraGlow = {
  capa: {
    nomeEmpresa: 'AURA GLOW',
    integrantes: ['Ana Paula Souza', 'Bruna Lima Costa'],
    cidade: 'BLUMENAU/SC',
    ano: '2026',
  },
  introducao: {
    contexto:
      'Os acessórios tornaram-se elementos importantes na composição do visual, pois combinam praticidade, beleza e estilo pessoal. O segmento de semijoias acompanha as mudanças de tendência e oferece oportunidades a pequenos empreendedores, ampliadas pelo comércio eletrônico e pelas redes sociais.',
    problema:
      'Como propor a implantação de uma loja de semijoias e acessórios capaz de compreender as necessidades e preferências das consumidoras, valorizando o estilo individual e acompanhando as tendências da moda?',
    objetivoGeral:
      'Elaborar um plano de negócio para avaliar a viabilidade da implantação da AURA GLOW, loja especializada em semijoias e acessórios.',
    objetivosEspecificos: [
      'Estudar os aspectos jurídicos de abertura da empresa',
      'Elaborar o plano de marketing',
      'Desenvolver o plano operacional',
      'Analisar a viabilidade econômica e financeira',
    ],
    justificativa:
      'O trabalho permite aplicar na prática os conhecimentos do Curso Técnico em Administração nas áreas de gestão, marketing, finanças e operações.',
  },
  identificacao: {
    razaoSocial: 'AURA GLOW LTDA',
    nomeFantasia: 'Aura Glow Acessórios',
    segmento: 'Semijoias / acessórios',
    endereco: 'Rua Professor Max Humpl, 145, Sala 2 – Salto do Norte, Blumenau/SC, 89065-501',
    cnpj: '56.076.007/0001-41',
    ie: '360.906.516',
    telefone: '(47) 3322-0888',
    email: 'auraglow@atendimentoaocliente.com.br',
    redes: 'Instagram @auraglow_joiasesemijoias · TikTok auraglowsucesso',
    im: '104582',
    cnaePrincipal: { c: '4649-4/10', d: 'COMÉRCIO ATACADISTA DE JÓIAS, RELÓGIOS E BIJUTERIAS, INCLUSIVE PEDRAS PRECIOSAS E SEMIPRECIOSAS LAPIDADAS' },
    naturezaJuridica: 'Sociedade Limitada (LTDA)',
    regime: 'Simples Nacional',
    inicio: '2027-01-02',
    historia:
      'A partir do Projeto Interdisciplinar do curso Técnico em Administração foi criada a AURA GLOW, marca autêntica voltada ao público feminino no segmento de semijoias e acessórios, com foco em inovação, estética e atendimento personalizado.',
  },
  empreendedores: {
    socios: [
      { nome: 'Ana Paula Souza', funcao: 'Sócia administradora — operacional e compras', perfil: '3 anos em rotinas administrativas e financeiras; experiência em vendas.', participacao: '50', capital: '50170,80' },
      { nome: 'Bruna Lima Costa', funcao: 'Sócia financeira', perfil: 'Rotinas administrativas, atendimento e inspeção de qualidade.', participacao: '50', capital: '50170,80' },
    ],
  },
  definicao: {
    conceito:
      'Loja física com atendimento on-line, voltada ao público feminino, com consultoria de imagem no local, espaço acolhedor para experimentar as peças e conteúdo nas redes sociais com dicas de uso.',
    missao:
      'Oferecer acessórios com atendimento personalizado, auxílio de consultoria de imagem e uma experiência com produtos de qualidade, alinhados às tendências e à valorização do estilo e da autoestima dos clientes.',
    visao:
      'Ser reconhecida como referência em atendimento diferenciado e excelência no segmento de acessórios, consolidando-se como marca inovadora e confiável.',
    valores: ['Satisfação do cliente', 'Respeito', 'Qualidade', 'Inovação', 'Sustentabilidade'],
  },
  legalizacao: {
    capitalSocial: '100341,59',
    sede: 'Rua Professor Max Humpl, 145 – Salto do Norte, Blumenau/SC',
    objetoSocial: 'Comércio varejista de artigos do vestuário e acessórios.',
    proLabore: 'Retirada mensal fixada de comum acordo; lucros distribuídos em março, agosto e dezembro, na proporção das quotas.',
    etapas: [
      { etapa: 'Alvará de localização e funcionamento', orgao: 'Prefeitura de Blumenau', prazo: '', custo: '62,20' },
      { etapa: 'Certificado do Corpo de Bombeiros', orgao: 'CBMSC', prazo: '', custo: '200,00' },
      { etapa: 'Honorários iniciais do contador', orgao: 'Escritório contábil', prazo: '', custo: '500,00' },
    ],
  },
  rotinas: {
    quadro: [
      { cargo: 'Sócia — operacional e gerente de loja', qtd: '1', atribuicoes: 'Compras, layout, recrutamento e seleção', subordinacao: '—' },
      { cargo: 'Sócia — comercial e financeiro', qtd: '1', atribuicoes: 'Financeiro, estoque, divulgação, gestão da contabilidade terceirizada', subordinacao: '—' },
    ],
    organogramaDiag: {
      modo: 'desenhar',
      nos: [
        { id: 'o1', cargo: 'Sócia — operacional e gerente de loja', nome: 'Ana Paula Souza', superior: '' },
        { id: 'o2', cargo: 'Sócia — comercial e financeiro', nome: 'Bruna Lima Costa', superior: '' },
        { id: 'o3', cargo: 'Contabilidade e RH (terceirizados)', nome: '', superior: 'o2', assessoria: true },
        { id: 'o4', cargo: 'Vendedora', nome: '', superior: 'o1' },
      ],
    },
    terceirizados: 'RH e contabilidade terceirizados (admissões, folha, ponto, encargos, rescisões, férias e 13º).',
  },
  mercado: {
    publico:
      'Mulheres de médio a alto poder aquisitivo, sem restrição de idade, que valorizam autoestima e expressão da personalidade por meio de acessórios.',
    pesquisaMetodo: 'Questionário com 20 pessoas de várias faixas etárias, gêneros e estilos.',
    pesquisaResultados:
      '65% buscam qualidade, 61,7% buscam preço e 38,3% buscam estilo; 50% não conhecem loja no estilo da Aura Glow na região.',
    concorrentes: [
      { nome: 'Lappy Semijoias', qualidade: 'Acessórios modernos', preco: 'Compatível com o mercado', pagamento: 'até 4x sem juros', localizacao: 'Blumenau/SC', atendimento: 'seg. a sábado', garantias: '6 meses' },
      { nome: 'Ana Agnol', qualidade: 'Acessórios modernos', preco: '5% de desconto', pagamento: 'até 4x sem juros', localizacao: 'Blumenau/SC', atendimento: 'seg. a sábado', garantias: '3 meses' },
    ],
  },
  marketing: {
    objetivos: ['Aumentar as vendas', 'Fidelizar clientes', 'Tornar a marca reconhecida como ousada e exclusiva'],
    praca: 'Loja física na Rua Professor Max Humpl, 145 (Blumenau/SC) e vendas on-line pelo Instagram e WhatsApp.',
    promocao: 'Divulgação nas redes sociais com vídeos do dia a dia e dicas de uso dos acessórios.',
    calendario: [
      { mes: 'Fevereiro', data: 'Carnaval', acao: '', canal: 'Instagram' },
      { mes: 'Maio', data: 'Dia das Mães', acao: '', canal: 'Instagram / loja' },
      { mes: 'Junho', data: 'Dia dos Namorados', acao: '', canal: 'Instagram / loja' },
      { mes: 'Novembro', data: 'Black Friday', acao: '', canal: 'Todos' },
    ],
    redes: [
      { rede: 'Instagram', perfil: '@auraglow_joiasesemijoias', conteudo: 'Lançamentos, promoções e dicas', frequencia: '' },
      { rede: 'TikTok', perfil: 'auraglowsucesso', conteudo: 'Vídeos do dia a dia', frequencia: '' },
    ],
  },
  swot: {
    forcas: ['Variedade de acessórios', 'Atendimento personalizado', 'Qualidade dos produtos', 'Venda física e on-line'],
    fraquezas: ['Marca nova', 'Capital inicial limitado', 'Estoque pequeno', 'Pouco reconhecimento'],
    oportunidades: ['Redes sociais', 'Parcerias locais', 'Datas comemorativas', 'Novas tendências'],
    ameacas: ['Concorrência', 'Marketplaces', 'Variação de preços dos fornecedores', 'Mudanças nas tendências'],
    acoes: [
      { ponto: 'Capital limitado', acao: 'Negociar prazos com fornecedores e, se necessário, buscar crédito.', responsavel: 'Bruna', prazo: '' },
      { ponto: 'Fornecedores', acao: 'Manter pelo menos três fornecedores para reduzir a dependência.', responsavel: 'Ana', prazo: '' },
    ],
  },
  logistica: {
    fornecedores: [
      { nome: 'Paris Semijoias', itens: 'Colares, chokers, anéis, brincos banhados', precos: 'R$ 7,31 a 20,00', pagamento: '10x sem juros', prazoEntrega: 'até 5 dias úteis', local: 'Rua 25 de Março, 733 – São Paulo/SP' },
      { nome: 'Débora Joias', itens: 'Braceletes e acessórios', precos: 'R$ 14,75', pagamento: '10x sem juros', prazoEntrega: 'até 5 dias úteis', local: 'Rua 25 de Março, 817 – São Paulo/SP' },
    ],
    metodoEstoque: ['Estoque mínimo e máximo', 'Inventário periódico', 'Sistema de gestão (ERP)'],
    pontoPedido: [
      { item: 'Brinco básico', consumoMes: '94', prazo: '5', seguranca: '10' },
      { item: 'Bracelete estruturado', consumoMes: '70', prazo: '5', seguranca: '8' },
    ],
  },
  producao: {
    local: 'Sala comercial próxima ao Sesc, de fácil acesso.',
    horario: 'Segunda a sexta, 10h às 19h; sábado, 10h às 14h',
    processos: [
      { etapa: 'Seleção e compra', descricao: 'Pesquisa de fornecedores por qualidade, preço e prazo', responsavel: 'Ana', tempo: '' },
      { etapa: 'Recebimento e conferência', descricao: 'Conferência com a nota fiscal e o pedido', responsavel: 'Bruna', tempo: '' },
      { etapa: 'Atendimento e venda', descricao: 'Apresentação dos produtos e registro da venda', responsavel: 'Vendedora', tempo: '15' },
    ],
    cap: {
      funcionamento: { horasDia: '6', diasMes: '26', eficiencia: '85', pico: '1,4' },
      recursos: { vend: { qtd: '2', duracao: '15' }, caixa: { qtd: '1', duracao: '4' } },
      porCliente: '1,5',
    },
    fluxogramaDiag: {
      modo: 'desenhar',
      passos: [
        { id: 'f1', tipo: 'inicio', texto: 'Cliente entra na loja' },
        { id: 'f2', tipo: 'processo', texto: 'Recepção e apresentação dos produtos' },
        { id: 'f3', tipo: 'decisao', texto: 'Cliente escolheu uma peça?', nao: 'f7' },
        { id: 'f4', tipo: 'processo', texto: 'Registro da venda e pagamento' },
        { id: 'f5', tipo: 'documento', texto: 'Emissão do cupom fiscal' },
        { id: 'f6', tipo: 'processo', texto: 'Embalagem e entrega ao cliente' },
        { id: 'f7', tipo: 'fim', texto: 'Fim do atendimento' },
      ],
    },
    leiauteDiag: {
      modo: 'desenhar', largura: '7', profundidade: '5',
      itens: [
        { id: 'l1', tipo: 'porta', nome: 'Porta', w: 1.2, h: 0.15, x: 2.9, y: 4.9, rot: false },
        { id: 'l2', tipo: 'vitrine', nome: 'Vitrine', w: 1.2, h: 0.5, x: 0.2, y: 0.2, rot: false },
        { id: 'l3', tipo: 'vitrine', nome: 'Vitrine', w: 1.2, h: 0.5, x: 1.6, y: 0.2, rot: false },
        { id: 'l4', tipo: 'vitrine', nome: 'Vitrine', w: 1.2, h: 0.5, x: 3.0, y: 0.2, rot: false },
        { id: 'l5', tipo: 'prateleira', nome: 'Arara de bolsas', w: 1.5, h: 0.4, x: 0.2, y: 2.0, rot: true },
        { id: 'l6', tipo: 'balcao', nome: 'Balcão / caixa', w: 1.6, h: 0.6, x: 4.6, y: 2.4, rot: false },
        { id: 'l7', tipo: 'equipamento', nome: 'Espelho', w: 0.8, h: 0.3, x: 2.2, y: 2.4, rot: false },
        { id: 'l8', tipo: 'estoque', nome: 'Estoque', w: 2.0, h: 1.5, x: 4.8, y: 0.2, rot: false },
        { id: 'l9', tipo: 'sofa', nome: 'Espera', w: 1.4, h: 0.6, x: 0.2, y: 4.2, rot: false },
      ],
    },
  },
  qualidade: {
    reclamacoes: 'Procedimentos para trocas, devoluções e reclamações respeitando o Código de Defesa do Consumidor.',
    ambiente: 'Embalagens recicláveis, coleta seletiva, lâmpadas LED e uso consciente de água e energia.',
  },
  ...financeiroAuraGlow,
  referencias: {
    lista: [
      'AGUIAR, Titta. Acessórios: por que, quando e como usá-los. 4. ed. São Paulo: Senac São Paulo, 2022.',
      'ASSAF NETO, Alexandre. Finanças corporativas e valor. 7. ed. São Paulo: Atlas, 2014.',
      'GITMAN, Lawrence J. Princípios de administração financeira. 12. ed. São Paulo: Pearson Prentice Hall, 2010.',
      'ROSA, Cláudio Afrânio. Como elaborar um plano de negócios. Brasília, DF: Sebrae, 2013.',
    ],
  },
};
