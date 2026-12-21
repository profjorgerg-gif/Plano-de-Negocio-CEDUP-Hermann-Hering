// Tutoriais da plataforma.
// Vídeo: coloque o .mp4 em public/tutoriais/ com o mesmo nome do id (ex.: A1.mp4)
// e a miniatura .jpg com o mesmo nome (A1.jpg); depois preencha "video: true".
// trilha: 'aluno' | 'professor' | 'admin'

export const TRILHAS = {
  aluno: { titulo: 'Tutoriais para alunos', descricao: 'Do primeiro acesso ao documento final do plano de negócio.' },
  professor: { titulo: 'Tutoriais para professores', descricao: 'Turmas, acompanhamento das equipes e revisão das seções.' },
  admin: { titulo: 'Administração', descricao: 'Cadastro de professores e coordenação, e manutenção das turmas.' },
};

export const TUTORIAIS = [
  // ---------------------------- ALUNO ----------------------------
  {
    id: 'A1', trilha: 'aluno', duracao: '1 min', video: true,
    titulo: 'Primeiro acesso: entrar com Google e informar a matrícula',
    passos: [
      'Abra a plataforma e clique em "Entrar com Google". Escolha a sua conta.',
      'Em "Entrar com código", digite o código da turma que o professor passou (começa com T-) e clique em Continuar.',
      'Informe a sua matrícula (a mesma do boletim) e clique em Procurar.',
      'Confira o nome que aparece e clique em "Sim, sou eu". A sua conta fica ligada ao seu nome na lista da turma.',
    ],
  },
  {
    id: 'A2', trilha: 'aluno', duracao: '1,5 min', video: true,
    titulo: 'Criar a empresa da equipe e convidar o colega',
    passos: [
      'Depois de confirmar a matrícula, digite o nome da empresa e clique em "Criar empresa". Só um integrante da equipe faz isso.',
      'Anote o código da equipe que aparece (começa com E-). Ele também fica no cartão da empresa.',
      'Passe o código para o colega. Ele entra com a própria conta, digita o código E- em "Entrar com código" e confirma a matrícula.',
      'Pronto: os dois veem e editam o mesmo plano. Clique no cartão da empresa para abrir o plano.',
    ],
  },
  {
    id: 'A3', trilha: 'aluno', duracao: '1,5 min', video: true,
    titulo: 'Conhecendo o plano: seções, disciplinas e progresso',
    passos: [
      'À esquerda ficam as seções do plano, agrupadas pela disciplina responsável. Cada disciplina tem uma cor.',
      'O ponto colorido ao lado de cada seção mostra a situação: cinza (em elaboração), laranja (aguardando revisão), vermelho (revisar) e verde (aprovado).',
      'O percentual mostra quanto da seção já foi preenchido; a barra no alto mostra o progresso do plano inteiro.',
      'Use os botões no fim da página para ir para a seção anterior ou a próxima.',
    ],
  },
  {
    id: 'A4', trilha: 'aluno', duracao: '2 min', video: true,
    titulo: 'Como preencher uma seção: campos, listas e tabelas',
    passos: [
      'Leia a orientação no alto da seção antes de começar.',
      'Digite nos campos normalmente: a plataforma salva sozinha alguns segundos depois ("Salvo às …" aparece embaixo).',
      'Nas listas, use "+ Incluir" para acrescentar itens, as setas para mudar a ordem e "Excluir" para apagar.',
      'Nas tabelas, use "+ adicionar linha". As colunas em azul são calculadas automaticamente.',
      'Campos marcados como "automático" não precisam ser digitados: eles são calculados a partir dos outros.',
    ],
  },
  {
    id: 'A5', trilha: 'aluno', duracao: '2,5 min', video: true,
    titulo: 'Identificação do negócio: segmento, CNPJ e IE fictícios e pesquisa de CNAE',
    passos: [
      'Escolha o segmento do negócio: ele orienta as sugestões do plano financeiro, as referências, a capacidade e a sazonalidade.',
      'No campo CNPJ, clique em "Gerar numérico" ou "Gerar alfanumérico" para criar um CNPJ fictício com dígito verificador válido.',
      'Faça o mesmo na Inscrição Estadual (padrão de Santa Catarina) e na Inscrição Municipal.',
      'Em "CNAE — atividade principal", clique em "Pesquisar CNAE" e digite uma palavra da atividade (ex.: padaria, semijoias).',
      'Confira se a atividade é de comércio varejista ou atacadista, indústria ou serviço, e clique na subclasse correta.',
      'Se a empresa tiver outras atividades, inclua-as em "atividades secundárias".',
    ],
  },
  {
    id: 'A6', trilha: 'aluno', duracao: '1 min', video: true,
    titulo: 'Custos: impostos, CMV, formação do preço e custos fixos',
    passos: [
      'Módulo 7: escolha "Simples Nacional (automático)" e o tipo de atividade; a alíquota efetiva é calculada. Informe as comissões e taxas.',
      'Módulo 8: informe o custo unitário de cada produto do faturamento; CMV e margem de contribuição são calculados.',
      'No ranking do módulo 8, veja os produtos que mais contribuem e o preço sugerido pelo mark-up (informe o lucro desejado).',
      'Módulo 10: informe a vida útil de cada bem; a depreciação é calculada.',
      'Módulo 11: cadastre os custos fixos do mês; mão de obra e depreciação entram automaticamente.',
    ],
  },
  {
    id: 'A7', trilha: 'aluno', duracao: '2,5 min', video: true,
    titulo: 'Logística e Produção: ponto de pedido, leiaute, fluxograma e capacidade',
    passos: [
      'Em Logística, cadastre os fornecedores e preencha a tabela de ponto de pedido (consumo, prazo de reposição e estoque de segurança).',
      'Em Produção, desenhe o leiaute: informe as medidas do espaço, inclua as peças da paleta e arraste cada uma no desenho.',
      'No fluxograma, inclua as etapas com o símbolo de cada uma; na decisão, escolha para onde vai o "Não".',
      'O organograma (Pessoas e rotinas) segue a mesma ideia. Em qualquer diagrama, dá para "Enviar uma imagem" no lugar de desenhar.',
      'Na capacidade, informe o funcionamento e os recursos (quantidade e ritmo): a plataforma mostra o gargalo e a utilização média e no pico.',
    ],
  },
  {
    id: 'A8', trilha: 'aluno', duracao: '1,5 min', video: true,
    titulo: 'Plano financeiro: investimentos, faturamento e análises',
    passos: [
      'Módulos 1 a 4: registre os bens, o capital de giro e os gastos pré-operacionais; o investimento total é calculado.',
      'Use os botões "Sugerir…" para trazer itens típicos do segmento e os botões "Trazer…" para copiar dados de outras seções.',
      'Módulo 5: informe os produtos, as quantidades e os preços de venda.',
      'DRE, indicadores, análise do negócio (com a comparação com o segmento), cenários e fluxo de caixa são calculados, com gráficos.',
      'No fluxo de caixa, os primeiros meses seguem a curva de arranque; a sazonalidade do segmento é opcional.',
      'No fim, escolha o parecer de viabilidade e escreva a análise da equipe.',
    ],
  },
  {
    id: 'A9', trilha: 'aluno', duracao: '1,5 min', video: true,
    titulo: 'Enviar para revisão e responder aos comentários do professor',
    passos: [
      'Quando terminar uma seção, clique em "Enviar para revisão do professor".',
      'A seção fica laranja (aguardando revisão). Se precisar mudar algo antes, clique em "Retirar da revisão".',
      'Os comentários do professor aparecem em "Orientações e comentários", no fim da seção.',
      'Se a seção ficar vermelha (revisar), faça os ajustes, responda ao comentário e envie novamente.',
    ],
  },
  {
    id: 'A10', trilha: 'aluno', duracao: '2 min', video: true,
    titulo: 'Documento final: estrutura oficial, pendências e PDF',
    passos: [
      'No plano, clique em "Ver documento final".',
      'O documento segue o sumário oficial do projeto (1 Introdução a 8 Avaliação do plano, Conclusão, Referências, Apêndices e Anexos).',
      'No editor, abaixo da orientação de cada seção, aparece em quais itens do documento ela entra.',
      'Marque "Mostrar campos não preenchidos" para encontrar o que ainda falta.',
      'Use "1 página" ou "2 páginas" e os botões de tamanho para ler melhor.',
      'Clique em "Imprimir / salvar em PDF" e, na janela do navegador, escolha "Salvar como PDF".',
    ],
  },

  {
    id: 'A11', trilha: 'aluno', duracao: '1 min', video: true,
    titulo: 'Backup do plano: guardar e restaurar',
    passos: [
      'No menu, clique em "Backup".',
      'Clique em "Baixar backup (.json)" e guarde o arquivo em local seguro (Google Drive, pen drive).',
      'Para recuperar o plano, escolha o arquivo em "Restaurar um backup" e clique em "Restaurar backup".',
      'Atenção: a restauração substitui o conteúdo atual do plano da equipe.',
    ],
  },

  {
    id: 'A12', trilha: 'aluno', duracao: '1,5 min', video: true,
    titulo: 'Suporte: falar com os professores e com o administrador',
    passos: [
      'No menu, clique em "Suporte". O número em vermelho mostra os chamados com novidade.',
      'Na aba "Com os professores", clique em "Novo chamado", escolha a disciplina e escreva o assunto e a mensagem.',
      'Os professores da disciplina recebem a pergunta, e toda a equipe acompanha a conversa.',
      'Quando a dúvida estiver resolvida, clique em "Marcar como resolvido" (dá para reabrir por 7 dias).',
      'Se algo na plataforma não funcionar, use a aba "Com o administrador do sistema" e anexe um print da tela.',
    ],
  },

  // -------------------------- PROFESSOR --------------------------
  {
    id: 'P1', trilha: 'professor', duracao: '1 min', video: true,
    titulo: 'Primeiro acesso: vincular a matrícula de professor',
    passos: [
      'Peça à administração para cadastrar o seu nome e a sua matrícula na plataforma.',
      'Entre com a sua conta Google (de preferência a conta @profe.sed.sc.gov.br).',
      'No fim da página, clique em "Sou professor(a) ou coordenador(a): vincular minha matrícula".',
      'Digite a matrícula e clique em Vincular. O menu de professor aparece e o vínculo fica permanente.',
    ],
  },
  {
    id: 'P2', trilha: 'professor', duracao: '2 min', video: true,
    titulo: 'Criar a turma pelo PDF "Estudantes da Turma" da SED',
    passos: [
      'No Professor Online (SED), abra a lista "Estudantes da Turma" e salve como PDF.',
      'Na plataforma, em Turmas, clique em "Nova turma pela lista da SED (PDF)" e escolha o arquivo.',
      'Confira a turma, a descrição, o turno e a lista de alunos com matrícula.',
      'Ajuste o nome da turma, o curso, o ano e, no pós-médio, o semestre, se necessário, e clique em "Criar turma". Pós-médio: noturno, semestral; EMIEP: diurno, anual.',
      'Passe aos alunos o código da turma (começa com T-) que aparece no alto da tela.',
    ],
  },
  {
    id: 'P3', trilha: 'professor', duracao: '1,5 min', video: true,
    titulo: 'Aba Alunos: acessos, vínculos e atualização da lista',
    passos: [
      'Abra a turma e clique na aba "Alunos".',
      'Veja quem já acessou (conta Google vinculada) e em qual equipe cada aluno está.',
      'Se um aluno vinculou a conta errada, clique em "Desvincular": ele poderá vincular de novo.',
      'Quando entrarem alunos novos, clique em "Atualizar lista pela SED (PDF)": os vínculos existentes são mantidos.',
    ],
  },
  {
    id: 'P4', trilha: 'professor', duracao: '2 min', video: true,
    titulo: 'Acompanhar as equipes por disciplina',
    passos: [
      'Na aba "Equipes", cada linha mostra o progresso geral e o progresso por disciplina.',
      'Em "Minha disciplina", escolha a sua para ver só as colunas que interessam.',
      'A coluna "A revisar" mostra quantas seções da sua disciplina estão aguardando revisão.',
      'Clique em "Abrir" para entrar no plano da equipe.',
    ],
  },
  {
    id: 'P5', trilha: 'professor', duracao: '2 min', video: true,
    titulo: 'Revisar uma seção: comentar, pedir revisão e aprovar',
    passos: [
      'No plano da equipe, marque "Só (sua disciplina)" para ver só as suas seções.',
      'Leia a seção. Escreva a orientação em "Orientações e comentários" e clique em "Enviar comentário".',
      'Clique em "Solicitar revisão" quando a equipe precisar ajustar, ou em "Aprovar seção" quando estiver pronta.',
      'A situação aparece para a equipe e no seu painel da turma.',
    ],
  },
  {
    id: 'P6', trilha: 'professor', duracao: '1 min', video: true,
    titulo: 'Editar o plano como professor',
    passos: [
      'O plano abre em modo de leitura para o professor.',
      'Para corrigir algo diretamente, clique em "Habilitar edição".',
      'As alterações são salvas no plano da equipe. Clique em "Voltar à leitura" ao terminar.',
    ],
  },
  {
    id: 'P7', trilha: 'professor', duracao: '1 min', video: true,
    titulo: 'Documento final: conferir e imprimir',
    passos: [
      'No plano da equipe, clique em "Ver documento final".',
      'Marque "Mostrar campos não preenchidos" para ver as pendências.',
      'Use "Imprimir / salvar em PDF" para gerar o arquivo com o cabeçalho do CEDUP.',
    ],
  },

  {
    id: 'P8', trilha: 'professor', duracao: '1 min', video: true,
    titulo: 'Backup da turma e planilha de resultados',
    passos: [
      'No menu, clique em "Backup" e escolha a turma.',
      'Clique em "Baixar backup (.json)" para guardar a turma, os alunos, as equipes e os planos.',
      'Clique em "Baixar Excel dos resultados" para ter o progresso de cada equipe por disciplina.',
      'Para recuperar uma turma, escolha o arquivo em "Restaurar o backup de uma turma".',
    ],
  },

  // ---------------------------- ADMIN ----------------------------
  {
    id: 'P9', trilha: 'professor', duracao: '1,5 min', video: true,
    titulo: 'Suporte: atender as equipes e falar com o administrador',
    passos: [
      'O número no menu "Suporte" mostra os chamados que pedem a sua atenção.',
      'Na aba "Com as equipes", aparecem as perguntas das equipes nas suas disciplinas; "aguardando você" indica a sua vez.',
      'Abra o chamado, escreva a orientação e clique em "Enviar mensagem". Ao terminar, clique em "Encerrar chamado".',
      'Para começar uma conversa, clique em "Novo chamado" e escolha a turma, a equipe e a disciplina.',
      'Problemas na plataforma: aba "Com o administrador do sistema", com um print da tela se possível.',
    ],
  },

  {
    id: 'P10', trilha: 'professor', duracao: '1,5 min', video: true,
    titulo: 'Estrutura do documento: o que cada disciplina acompanha',
    passos: [
      'No menu, clique em "Estrutura".',
      'No alto, veja as etapas do trabalho; abaixo, a árvore do documento final segue o sumário oficial do projeto.',
      'Cada item tem a etiqueta da disciplina que orienta e aprova; o rodapé resume os itens de cada disciplina.',
      'O quadro amarelo reúne os pontos ainda em discussão.',
      'No plano de cada equipe, cada seção mostra em quais itens do documento ela aparece.',
      'Para reuniões, use "Imprimir / salvar em PDF" (folha A3 na horizontal).',
    ],
  },

  {
    id: 'C1', trilha: 'admin', duracao: '2 min', video: true,
    titulo: 'Cadastrar professores e coordenadores',
    passos: [
      'No menu, clique em "Professores".',
      'Informe nome completo, matrícula, tipo (Professor, Coordenador ou Administrador) e as disciplinas no projeto.',
      'Se quiser, informe o e-mail Google permitido: só essa conta poderá ser vinculada à matrícula.',
      'Clique em Cadastrar. Avise o professor para fazer o primeiro acesso (tutorial P1).',
      'Use Editar, Desvincular ou Excluir na lista para manter o cadastro em dia.',
    ],
  },
  {
    id: 'C2', trilha: 'admin', duracao: '1 min', video: true,
    titulo: 'Turma de exemplo e exclusão de turmas',
    passos: [
      'Em Turmas, clique em "+ Criar turma de exemplo (Aura Glow)" para mostrar um plano preenchido.',
      'Para apagar uma única turma, abra a turma e clique em "Excluir turma" (apaga alunos, equipes e planos). Para fechar um semestre ou o ano inteiro, use o encerramento do período em Backup.',
      'Antes de excluir, salve em PDF os documentos finais que quiser guardar.',
    ],
  },
  {
    id: 'C3', trilha: 'admin', duracao: '1,5 min', video: true,
    titulo: 'Backup completo e encerramento do período letivo',
    passos: [
      'No menu, clique em "Backup".',
      'Em "Baixar o backup completo", baixe o arquivo (.json) e a planilha de resultados e guarde em local seguro.',
      'Escolha o período a encerrar (o pós-médio encerra a cada semestre e o EMIEP no fim do ano), marque "Já baixei e guardei o backup" e clique em "Encerrar este período". Digite ENCERRAR para confirmar.',
      'As turmas do período, com alunos, equipes e planos, são apagadas; as outras turmas, os professores e os vínculos de conta Google ficam. O resumo vai para o Histórico.',
      'Para consultar um período anterior ou desfazer um encerramento, use "Restaurar um backup".',
    ],
  },
  {
    id: 'C4', trilha: 'admin', duracao: '1 min', video: true,
    titulo: 'Suporte: chamados do sistema e relatório para desenvolvimento',
    passos: [
      'Em "Suporte", a aba "Chamados do sistema" reúne erros, dúvidas de uso, acesso e sugestões de alunos e professores.',
      'Abra o chamado, clique em "Iniciar análise" e responda pela mensagem.',
      'Erro ou melhoria da plataforma: clique em "Encaminhar para desenvolvimento".',
      'Na lista, marque os chamados e clique em "Relatório para desenvolvimento" para imprimir ou salvar em PDF.',
      'Chamados encerrados podem ser excluídos.',
    ],
  },
];

export const tutorial = (id) => TUTORIAIS.find((t) => t.id === id);
export const trilhasDoUsuario = (u) =>
  u?.papel !== 'professor' ? ['aluno'] : u.tipo === 'Professor' ? ['professor', 'aluno'] : ['professor', 'aluno', 'admin'];
