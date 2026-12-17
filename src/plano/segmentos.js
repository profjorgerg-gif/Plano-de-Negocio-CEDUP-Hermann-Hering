// =====================================================================
// SEGMENTOS DE NEGÓCIO — listas, itens sugeridos, referências típicas,
// curva de arranque e sazonalidade. Conteúdo adaptado da Plataforma do
// Plano Financeiro (PPF), em cópia independente (os sistemas não se
// comunicam). Tudo aqui é só sugestão ou referência: nunca altera
// sozinho um valor lançado pela equipe.
// =====================================================================

export const SEGMENTOS = [
  'Restaurante / lanchonete', 'Padaria / confeitaria', 'Estética / beleza', 'Moda / brechó',
  'Semijoias / acessórios', 'Sorveteria', 'Papelaria / livraria', 'Pet shop',
  'Academia / estúdio fitness', 'Loja de conveniência / mercadinho', 'Oficina mecânica / autopeças',
  'Salão de festas / eventos', 'Lavanderia', 'Floricultura', 'Outro / genérico',
];

export const CARACTERISTICAS = {
  'Restaurante / lanchonete': 'Preparo e venda de refeições e lanches no local ou para viagem, com cozinha, salão de atendimento e expedição.',
  'Padaria / confeitaria': 'Produção própria de pães, bolos e doces, com forno e vitrine de exposição dos produtos.',
  'Estética / beleza': 'Serviços de beleza e bem-estar (cabelo, estética facial e corporal, unhas), com maca ou cadeira profissional.',
  'Moda / brechó': 'Venda de roupas, calçados ou acessórios novos ou usados, com araras, provador e vitrine.',
  'Semijoias / acessórios': 'Venda de semijoias, bijuterias, bolsas e outros acessórios, com vitrine ou expositor próprio.',
  'Sorveteria': 'Venda de sorvetes, açaí ou sobremesas geladas, com freezers e balcão de atendimento.',
  'Papelaria / livraria': 'Venda de materiais escolares, de escritório e livros, com prateleiras e expositor.',
  'Pet shop': 'Venda de produtos para animais e/ou serviços de banho e tosa, com espaço para atendimento dos pets.',
  'Academia / estúdio fitness': 'Prestação de serviços de atividade física, com equipamentos e espaço de treino.',
  'Loja de conveniência / mercadinho': 'Venda de produtos variados do dia a dia, com prateleiras, geladeiras e caixa.',
  'Oficina mecânica / autopeças': 'Manutenção de veículos e/ou venda de peças, com ferramentas e elevador ou bancada.',
  'Salão de festas / eventos': 'Locação de espaço e organização de festas e eventos, com estrutura para montagem e recepção.',
  'Lavanderia': 'Lavagem e passagem de roupas, com máquinas de lavar e secar industriais.',
  'Floricultura': 'Venda de flores, plantas e arranjos, com câmara fria ou expositor refrigerado.',
  'Outro / genérico': 'Nenhuma das opções descreve bem o negócio: use esta opção e detalhe nos lançamentos.',
};

// ---------- itens sugeridos (só nomes; quantidade e valor ficam com a equipe) ----------
// Módulo 1: [nome, categoria]
const M1 = {
  'Restaurante / lanchonete': [['Fogão industrial', 'Máquinas'], ['Freezer', 'Máquinas'], ['Geladeira/expositor', 'Máquinas'], ['Fritadeira', 'Máquinas'], ['Exaustor/coifa', 'Máquinas'], ['Balcão de atendimento', 'Móveis'], ['Mesas e cadeiras', 'Móveis'], ['Kit de utensílios de cozinha', 'Utensílios'], ['Computador e sistema de caixa', 'Equipamentos de Informática']],
  'Padaria / confeitaria': [['Forno industrial', 'Máquinas'], ['Batedeira planetária', 'Máquinas'], ['Balcão de vitrine para doces', 'Móveis'], ['Bancada de inox', 'Móveis'], ['Freezer/expositor refrigerado', 'Máquinas'], ['Kit de utensílios de panificação', 'Utensílios'], ['Computador e sistema de caixa', 'Equipamentos de Informática']],
  'Estética / beleza': [['Maca de atendimento', 'Móveis'], ['Cadeira hidráulica', 'Móveis'], ['Espelho com iluminação', 'Móveis'], ['Lavatório com cadeira', 'Móveis'], ['Carrinho auxiliar', 'Móveis'], ['Esterilizadora', 'Máquinas'], ['Sofá e mobiliário de recepção', 'Móveis'], ['Computador e sistema de agenda', 'Equipamentos de Informática']],
  'Moda / brechó': [['Araras de roupas', 'Móveis'], ['Provador com espelho', 'Móveis'], ['Balcão/caixa', 'Móveis'], ['Cabides', 'Utensílios'], ['Manequim', 'Móveis'], ['Leitor de código de barras', 'Equipamentos de Informática'], ['Computador e sistema de vendas', 'Equipamentos de Informática']],
  'Semijoias / acessórios': [['Vitrines e expositores', 'Móveis'], ['Balcão/caixa', 'Móveis'], ['Araras e prateleiras', 'Móveis'], ['Espelhos e iluminação de vitrine', 'Móveis'], ['Computador e sistema de vendas', 'Equipamentos de Informática'], ['Maquininha de cartão e balança de precisão', 'Equipamentos de Informática']],
  'Sorveteria': [['Freezer/expositor de sorvete', 'Máquinas'], ['Máquina produtora de sorvete', 'Máquinas'], ['Balcão de atendimento', 'Móveis'], ['Mesas e cadeiras', 'Móveis'], ['Kit de utensílios (colheres, potes)', 'Utensílios']],
  'Papelaria / livraria': [['Prateleiras e expositores', 'Móveis'], ['Balcão/caixa', 'Móveis'], ['Copiadora/impressora', 'Máquinas'], ['Computador e sistema de vendas', 'Equipamentos de Informática']],
  'Pet shop': [['Mesa de banho e tosa', 'Móveis'], ['Secador/soprador profissional', 'Máquinas'], ['Banheira', 'Móveis'], ['Gaiolas/baias de espera', 'Móveis'], ['Prateleiras de produtos', 'Móveis'], ['Computador e sistema de agenda', 'Equipamentos de Informática']],
  'Academia / estúdio fitness': [['Aparelhos de musculação', 'Máquinas'], ['Esteiras e bicicletas', 'Máquinas'], ['Halteres e anilhas', 'Utensílios'], ['Espelhos', 'Móveis'], ['Som ambiente', 'Equipamentos'], ['Recepção e catraca', 'Móveis']],
  'Loja de conveniência / mercadinho': [['Gôndolas e prateleiras', 'Móveis'], ['Geladeiras e freezers', 'Máquinas'], ['Checkout/caixa', 'Móveis'], ['Balança', 'Equipamentos'], ['Computador e sistema de PDV', 'Equipamentos de Informática']],
  'Oficina mecânica / autopeças': [['Elevador automotivo', 'Máquinas'], ['Compressor de ar', 'Máquinas'], ['Jogo de ferramentas', 'Utensílios'], ['Scanner automotivo', 'Equipamentos'], ['Bancada de trabalho', 'Móveis'], ['Computador e sistema de OS', 'Equipamentos de Informática']],
  'Salão de festas / eventos': [['Mesas e cadeiras', 'Móveis'], ['Equipamento de som e iluminação', 'Equipamentos'], ['Brinquedos/decoração', 'Utensílios'], ['Cozinha de apoio (fogão, geladeira)', 'Máquinas'], ['Louças e utensílios', 'Utensílios']],
  'Lavanderia': [['Lavadora industrial', 'Máquinas'], ['Secadora industrial', 'Máquinas'], ['Ferro/prensa de passar', 'Máquinas'], ['Balcão de atendimento', 'Móveis'], ['Araras e cestos', 'Utensílios']],
  'Floricultura': [['Câmara fria/expositor refrigerado', 'Máquinas'], ['Bancada de montagem', 'Móveis'], ['Prateleiras e vasos expositores', 'Móveis'], ['Kit de ferramentas (tesouras, alicates)', 'Utensílios'], ['Balcão/caixa', 'Móveis']],
  'Outro / genérico': [['Balcão de atendimento', 'Móveis'], ['Computador e sistema de vendas', 'Equipamentos de Informática'], ['Móveis básicos', 'Móveis']],
};
// Módulo 3
const M3 = {
  'Restaurante / lanchonete': ['Reforma e adequação da cozinha e do salão', 'Instalação da coifa e do sistema de exaustão', 'Adequações de prevenção e combate a incêndio (CBMSC)', 'Elaboração e diagramação do cardápio', 'Divulgação de inauguração', 'Licenças, alvarás e vistorias'],
  'Padaria / confeitaria': ['Reforma e adequação da área de produção', 'Sistema de ventilação e exaustão', 'Desenvolvimento de embalagens e rótulos', 'Licenças e alvarás para abertura', 'Controle inicial de pragas', 'Divulgação de inauguração'],
  'Estética / beleza': ['Curso de capacitação/atualização técnica', 'Licença de funcionamento e vigilância sanitária', 'Criação da identidade visual e fachada', 'Divulgação de inauguração', 'Reforma e adequação do espaço'],
  'Moda / brechó': ['Criação da identidade visual e fachada', 'Divulgação de inauguração', 'Pequenos reparos no espaço', 'Licenças e alvarás para abertura'],
  'Semijoias / acessórios': ['Criação da identidade visual e fachada', 'Divulgação de inauguração', 'Pequenos reparos e adequação do espaço', 'Licenças e alvarás para abertura', 'Embalagens personalizadas e etiquetas'],
  'Sorveteria': ['Licenças e vigilância sanitária', 'Instalação elétrica para freezers', 'Divulgação de inauguração', 'Criação da identidade visual'],
};
const M3_GERAL = ['Registro e legalização da empresa', 'Divulgação de lançamento', 'Pequenos reparos iniciais'];
// Módulo 5: categorias de produto ou serviço típicas
const M5 = {
  'Restaurante / lanchonete': ['Pratos principais', 'Lanches', 'Bebidas', 'Sobremesas'],
  'Padaria / confeitaria': ['Pães', 'Bolos e doces', 'Salgados', 'Bebidas'],
  'Estética / beleza': ['Serviços de cabelo', 'Serviços de unha', 'Serviços estéticos', 'Produtos para revenda'],
  'Moda / brechó': ['Roupas femininas', 'Roupas masculinas', 'Acessórios', 'Calçados'],
  'Semijoias / acessórios': ['Colares', 'Brincos', 'Pulseiras e anéis', 'Bolsas e clutches'],
  'Sorveteria': ['Sorvetes/açaí', 'Sobremesas geladas', 'Bebidas', 'Complementos'],
  'Papelaria / livraria': ['Material escolar', 'Material de escritório', 'Livros', 'Cópias e impressões'],
  'Pet shop': ['Banho', 'Tosa', 'Rações e petiscos', 'Acessórios'],
  'Academia / estúdio fitness': ['Mensalidade musculação', 'Aulas coletivas', 'Personal trainer'],
  'Loja de conveniência / mercadinho': ['Mercearia', 'Bebidas', 'Frios e laticínios', 'Higiene e limpeza'],
  'Oficina mecânica / autopeças': ['Revisão', 'Troca de óleo', 'Serviços de suspensão e freios', 'Venda de peças'],
  'Salão de festas / eventos': ['Locação para festa infantil', 'Locação para evento adulto', 'Buffet por pessoa'],
  'Lavanderia': ['Lavagem por kg', 'Lavagem e passagem', 'Peças especiais (edredom, tapete)'],
  'Floricultura': ['Arranjos', 'Buquês', 'Plantas em vaso', 'Cestas de presente'],
};
// Módulo 9: funções típicas
const M9 = {
  'Restaurante / lanchonete': ['Cozinheiro', 'Auxiliar de cozinha', 'Garçom', 'Caixa'],
  'Padaria / confeitaria': ['Padeiro', 'Confeiteiro', 'Auxiliar de produção', 'Atendente de balcão'],
  'Estética / beleza': ['Cabeleireira', 'Manicure', 'Esteticista', 'Recepcionista'],
  'Moda / brechó': ['Vendedora', 'Caixa'],
  'Semijoias / acessórios': ['Vendedora', 'Auxiliar de expedição on-line'],
  'Sorveteria': ['Sorveteiro', 'Atendente'],
  'Pet shop': ['Banhista', 'Tosador', 'Atendente'],
  'Academia / estúdio fitness': ['Instrutor', 'Recepcionista'],
  'Oficina mecânica / autopeças': ['Mecânico', 'Auxiliar de mecânico', 'Atendente de balcão'],
  'Floricultura': ['Florista', 'Atendente', 'Entregador'],
};
// Módulo 11 (comum a todos, mais itens próprios de alguns segmentos)
const M11_GERAL = ['Aluguel', 'Água', 'Energia elétrica', 'Internet e telefone', 'Contador', 'Marketing e redes sociais', 'Material de limpeza', 'Sistema de gestão'];
const M11 = {
  'Restaurante / lanchonete': ['Gás de cozinha', 'Sistema de delivery/pedidos'],
  'Padaria / confeitaria': ['Gás de cozinha', 'Embalagens'],
  'Semijoias / acessórios': ['Seguro', 'Embalagens'],
  'Estética / beleza': ['Materiais descartáveis', 'Manutenção de equipamentos'],
  'Sorveteria': ['Manutenção dos freezers'],
  'Lavanderia': ['Produtos de lavagem'],
};

export const sugestoes = (seg) => ({
  m1: M1[seg] || M1['Outro / genérico'],
  m3: M3[seg] || M3_GERAL,
  m5: M5[seg] || ['Produto/serviço principal', 'Produto/serviço complementar'],
  m9: M9[seg] || ['Atendente', 'Auxiliar administrativo'],
  m11: [...M11_GERAL, ...(M11[seg] || [])],
});

// ---------- referências típicas do segmento (faixas didáticas, PPF) ----------
const REF_GERAL = { lucMin: 4, lucMax: 12, rentMin: 15, rentMax: 40, cmvMin: 25, moMin: 10, arr1: 40, arr2: 60, arr3: 80 };
const REF = {
  'Restaurante / lanchonete': { lucMin: 4, lucMax: 12, rentMin: 15, rentMax: 45, cmvMin: 28, moMin: 15 },
  'Padaria / confeitaria': { lucMin: 5, lucMax: 12, rentMin: 15, rentMax: 45, cmvMin: 30, moMin: 15 },
  'Estética / beleza': { lucMin: 8, lucMax: 20, rentMin: 20, rentMax: 60, cmvMin: 10, moMin: 20 },
  'Moda / brechó': { lucMin: 4, lucMax: 10, rentMin: 15, rentMax: 40, cmvMin: 40, moMin: 10 },
  'Semijoias / acessórios': { lucMin: 6, lucMax: 15, rentMin: 15, rentMax: 45, cmvMin: 30, moMin: 8 },
  'Sorveteria': { lucMin: 5, lucMax: 14, rentMin: 15, rentMax: 45, cmvMin: 30, moMin: 12 },
  'Papelaria / livraria': { lucMin: 3, lucMax: 8, rentMin: 12, rentMax: 35, cmvMin: 50, moMin: 8 },
  'Pet shop': { lucMin: 5, lucMax: 15, rentMin: 15, rentMax: 50, cmvMin: 30, moMin: 15 },
  'Academia / estúdio fitness': { lucMin: 8, lucMax: 20, rentMin: 20, rentMax: 60, cmvMin: 5, moMin: 25 },
  'Loja de conveniência / mercadinho': { lucMin: 2, lucMax: 6, rentMin: 10, rentMax: 30, cmvMin: 55, moMin: 8 },
  'Oficina mecânica / autopeças': { lucMin: 6, lucMax: 15, rentMin: 15, rentMax: 50, cmvMin: 35, moMin: 20 },
  'Salão de festas / eventos': { lucMin: 8, lucMax: 20, rentMin: 15, rentMax: 50, cmvMin: 15, moMin: 20 },
  'Lavanderia': { lucMin: 8, lucMax: 20, rentMin: 20, rentMax: 60, cmvMin: 10, moMin: 20 },
  'Floricultura': { lucMin: 4, lucMax: 12, rentMin: 15, rentMax: 45, cmvMin: 35, moMin: 12 },
};
// prazos típicos (dias): [vendas mín, vendas máx, estoque mín, estoque máx, compras máx]
const PRAZOS = {
  'Restaurante / lanchonete': [1, 10, 2, 7, 15], 'Padaria / confeitaria': [1, 5, 1, 5, 15], 'Estética / beleza': [5, 15, 10, 30, 15],
  'Moda / brechó': [10, 30, 45, 90, 30], 'Semijoias / acessórios': [10, 30, 45, 90, 30], 'Sorveteria': [1, 10, 5, 20, 21],
  'Papelaria / livraria': [5, 20, 30, 60, 30], 'Pet shop': [5, 20, 20, 45, 30], 'Academia / estúdio fitness': [5, 15, 0, 15, 15],
  'Loja de conveniência / mercadinho': [1, 10, 10, 30, 21], 'Oficina mecânica / autopeças': [10, 30, 20, 45, 30],
  'Salão de festas / eventos': [10, 30, 0, 10, 15], 'Lavanderia': [1, 10, 0, 10, 15], 'Floricultura': [1, 10, 3, 10, 15],
};
const PRAZOS_GERAL = [5, 30, 15, 45, 30];
export const TIPO_SIMPLES = {
  'Restaurante / lanchonete': 'comercio', 'Padaria / confeitaria': 'industria', 'Estética / beleza': 'servicos', 'Moda / brechó': 'comercio',
  'Semijoias / acessórios': 'comercio', 'Sorveteria': 'industria', 'Papelaria / livraria': 'comercio', 'Pet shop': 'comercio',
  'Academia / estúdio fitness': 'servicos', 'Loja de conveniência / mercadinho': 'comercio', 'Oficina mecânica / autopeças': 'servicos',
  'Salão de festas / eventos': 'servicos', 'Lavanderia': 'servicos', 'Floricultura': 'comercio',
};

export function referencias(seg) {
  const pz = PRAZOS[seg] || PRAZOS_GERAL;
  return { ...REF_GERAL, ...(REF[seg] || {}), pvMin: pz[0], pvMax: pz[1], peMin: pz[2], peMax: pz[3], pcMax: pz[4] };
}

// ---------- sazonalidade típica (12 fatores, janeiro a dezembro; média 1) ----------
const PERFIS = {
  varejo: [0.85, 0.8, 0.9, 0.95, 1.1, 1.0, 0.95, 0.95, 0.95, 1.05, 1.2, 1.5],
  alimentacao: [1.1, 1.05, 0.95, 0.95, 0.95, 0.9, 1.05, 1.0, 0.95, 1.0, 1.0, 1.1],
  sorvete: [1.5, 1.5, 1.2, 0.9, 0.7, 0.6, 0.6, 0.7, 0.9, 1.1, 1.3, 1.5],
  academia: [1.3, 1.1, 1.0, 0.95, 0.95, 0.9, 0.85, 0.9, 1.0, 1.0, 0.95, 0.8],
  papel: [1.7, 1.2, 0.9, 0.8, 0.8, 0.8, 0.9, 0.9, 0.8, 0.8, 0.9, 1.1],
  flores: [0.8, 1.0, 0.9, 0.9, 1.9, 0.8, 0.8, 1.0, 0.9, 0.9, 1.0, 1.1],
  eventos: [1.1, 0.8, 0.8, 0.9, 1.0, 1.0, 1.0, 1.0, 1.1, 1.1, 1.2, 1.4],
  servicos: [1, 0.95, 1, 1, 1, 1, 0.95, 0.95, 1, 1, 1.05, 1.1],
};
const PERFIL_SEG = {
  'Restaurante / lanchonete': 'alimentacao', 'Padaria / confeitaria': 'alimentacao', 'Estética / beleza': 'servicos', 'Moda / brechó': 'varejo',
  'Semijoias / acessórios': 'varejo', 'Sorveteria': 'sorvete', 'Papelaria / livraria': 'papel', 'Pet shop': 'servicos',
  'Academia / estúdio fitness': 'academia', 'Loja de conveniência / mercadinho': 'alimentacao', 'Oficina mecânica / autopeças': 'servicos',
  'Salão de festas / eventos': 'eventos', 'Lavanderia': 'servicos', 'Floricultura': 'flores',
};
export function sazonalidade(seg) {
  const p = PERFIS[PERFIL_SEG[seg] || 'servicos'];
  const m = p.reduce((a, b) => a + b, 0) / 12;
  return p.map((x) => Math.round((x / m) * 100) / 100);
}
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

// ---------- exemplos prontos (para a equipe de demonstração do professor) ----------
// m1 [nome, categoria, qtd, valor, vida útil] · m2 [estoque, prazo vendas, estoque, compras] · m3/m11 [nome, valor]
// m5 [nome, qtd/mês, preço, custo unit.] · func [função, qtd, salário, VT, VR] · pro [nome, qtd, valor]
export const EXEMPLOS = {
  'Padaria / confeitaria': {
    nome: 'Padaria Trigo Dourado', tipo: 'industria', comissao: 2, proprio: 70,
    m2: [6000, 2, 10, 15],
    m1: [['Forno industrial', 'Máquinas', 1, 15000, 10], ['Batedeira planetária', 'Máquinas', 1, 4500, 10], ['Balcão de vitrine para doces', 'Móveis', 2, 3200, 10], ['Bancada de inox', 'Móveis', 2, 1800, 10], ['Freezer/expositor refrigerado', 'Máquinas', 1, 4200, 10], ['Kit de utensílios de panificação', 'Utensílios', 1, 2500, 3], ['Computador e sistema de caixa', 'Equipamentos de Informática', 1, 2800, 5]],
    m3: [['Reforma e adequação da área de produção', 9000], ['Sistema de ventilação e exaustão', 3500], ['Embalagens e rótulos de lançamento', 1200], ['Licenças e alvarás para abertura', 1800], ['Divulgação de inauguração', 1500]],
    m5: [['Pão francês (kg)', 800, 18, 6.8], ['Pães especiais (unid.)', 300, 12, 4.9], ['Bolo caseiro (fatia)', 1100, 7, 2.4], ['Doces e tortas (unid.)', 500, 9, 3.3], ['Salgados (unid.)', 1500, 7, 2.7], ['Café e bebidas (unid.)', 2000, 5, 1.5]],
    func: [['Padeiro', 1, 2300, 180, 250], ['Auxiliar de produção', 1, 1700, 180, 250], ['Atendente de balcão', 2, 1650, 180, 250]],
    pro: [['Sócios (administração)', 2, 2300]],
    m11: [['Aluguel', 4200], ['Água', 450], ['Energia elétrica', 1400], ['Internet', 150], ['Contador', 600], ['Gás de cozinha', 600], ['Marketing e redes sociais', 600], ['Manutenção e limpeza', 500], ['Sistema de gestão e embalagens', 300]],
  },
  'Restaurante / lanchonete': {
    nome: 'Sabor da Vila Lanchonete', tipo: 'comercio', comissao: 2.5, proprio: 70,
    m2: [8000, 2, 7, 10],
    m1: [['Fogão industrial', 'Máquinas', 1, 4500, 10], ['Freezer', 'Máquinas', 2, 3800, 10], ['Geladeira/expositor', 'Máquinas', 1, 5200, 10], ['Fritadeira', 'Máquinas', 1, 2200, 8], ['Exaustor/coifa', 'Máquinas', 1, 6500, 10], ['Balcão de atendimento', 'Móveis', 1, 4800, 10], ['Mesas e cadeiras (conjuntos)', 'Móveis', 12, 650, 8], ['Kit de utensílios de cozinha', 'Utensílios', 1, 3500, 3], ['Computador e sistema de caixa', 'Equipamentos de Informática', 1, 3200, 5]],
    m3: [['Instalação da coifa e sistema de exaustão', 4500], ['Adequações de prevenção e combate a incêndio (CBMSC)', 3500], ['Elaboração e diagramação do cardápio', 900], ['Divulgação de inauguração', 2000], ['Licenças, alvarás e vistorias', 2400]],
    m5: [['Pratos executivos', 900, 32, 11.5], ['Lanches', 800, 22, 8.2], ['Bebidas', 1800, 7, 2.4], ['Sobremesas', 450, 12, 4.3]],
    func: [['Cozinheiro', 1, 2600, 180, 280], ['Auxiliar de cozinha', 1, 1800, 180, 280], ['Garçom', 2, 1700, 180, 280], ['Caixa', 1, 1750, 180, 280]],
    pro: [['Sócios (administração)', 2, 2300]],
    m11: [['Aluguel', 5500], ['Água', 700], ['Energia elétrica', 2000], ['Gás de cozinha', 1100], ['Internet', 180], ['Contador', 700], ['Marketing e redes sociais', 700], ['Manutenção e limpeza', 600], ['Sistema de delivery/pedidos', 400]],
  },
  'Estética / beleza': {
    nome: 'Espaço Bem Estar Estética', tipo: 'servicos', comissao: 2.5, proprio: 70,
    m2: [2500, 0, 20, 15],
    m1: [['Maca de atendimento', 'Móveis', 2, 1800, 10], ['Cadeira hidráulica', 'Móveis', 2, 1500, 10], ['Espelho com iluminação', 'Móveis', 2, 900, 10], ['Lavatório com cadeira', 'Móveis', 1, 2800, 10], ['Carrinho auxiliar', 'Móveis', 3, 350, 10], ['Esterilizadora', 'Máquinas', 1, 900, 5], ['Equipamentos de estética (vapor, alta frequência)', 'Máquinas', 1, 9500, 5], ['Sofá e mobiliário de recepção', 'Móveis', 1, 2800, 8], ['Computador e sistema de agenda', 'Equipamentos de Informática', 1, 2800, 5]],
    m3: [['Curso de capacitação/atualização técnica', 3000], ['Licença de funcionamento e vigilância sanitária', 1500], ['Criação da identidade visual e fachada', 2500], ['Divulgação de inauguração', 2000], ['Reforma e adequação do espaço', 6000]],
    m5: [['Serviços de cabelo', 220, 85, 14], ['Serviços de unha', 300, 45, 6], ['Serviços estéticos', 80, 130, 22], ['Produtos para revenda', 120, 50, 30]],
    func: [['Cabeleireira', 2, 2200, 180, 250], ['Manicure', 1, 1800, 180, 250], ['Esteticista', 1, 2200, 180, 250], ['Recepcionista', 1, 1700, 180, 250]],
    pro: [['Sócias (administração)', 2, 2300]],
    m11: [['Aluguel', 4800], ['Água', 500], ['Energia elétrica', 1000], ['Internet', 150], ['Contador', 600], ['Marketing e redes sociais', 1200], ['Higiene e limpeza', 600], ['Sistema de agendamento e manutenção de equipamentos', 650]],
  },
};

// Dados das seções financeiras do plano a partir de um exemplo
export function dadosDoExemplo(seg) {
  const e = EXEMPLOS[seg];
  if (!e) return null;
  const id = (p, i) => `ex-${p}-${i}`;
  const s = (v) => String(v).replace('.', ',');
  const m5 = e.m5.map(([nome, qtd, preco], i) => ({ id: id('m5', i), nome, qtd: s(qtd), precoUnit: s(preco) }));
  return {
    fin_m1: { itens: e.m1.map(([nome, categoria, qtd, v], i) => ({ id: id('m1', i), nome, categoria, qtd: s(qtd), valorUnit: s(v) })) },
    fin_m2: { estoqueInicial: s(e.m2[0]), prazoVendasDias: s(e.m2[1]), prazoEstoqueDias: s(e.m2[2]), prazoComprasDias: s(e.m2[3]) },
    fin_m3: { itens: e.m3.map(([nome, v], i) => ({ id: id('m3', i), nome, valor: s(v) })) },
    fin_m4: { pctProprio: s(e.proprio) },
    fin_m5: { itens: m5 },
    fin_m7: { modoImposto: 'simples', tipoAtividade: e.tipo, pctComissao: s(e.comissao) },
    fin_m8: { pctLucro: '10', custosUnit: Object.fromEntries(e.m5.map(([, , , c], i) => [id('m5', i), s(c)])) },
    fin_m9: {
      regimeEncargos: 'simples',
      itens: e.func.map(([funcao, qtd, sal, vt, vr], i) => ({ id: id('m9', i), funcao, qtd: s(qtd), salario: s(sal), vt: s(vt), vr: s(vr) })),
      prolabore: e.pro.map(([funcao, qtd, v], i) => ({ id: id('m9p', i), funcao, qtd: s(qtd), valor: s(v) })),
    },
    fin_m10: { vidasUteis: Object.fromEntries(e.m1.map(([, , , , v], i) => [id('m1', i), s(v)])) },
    fin_m11: { itens: e.m11.map(([nome, v], i) => ({ id: id('m11', i), nome, valor: s(v) })) },
    fin_fluxo: { tma: '12', arranque: 'sim', sazonalidade: 'nao' },
    fin_cenarios: { cenarios: [{ id: 'c1', nome: 'Pessimista', fat: '-10' }, { id: 'c2', nome: 'Otimista', fat: '10' }] },
  };
}
