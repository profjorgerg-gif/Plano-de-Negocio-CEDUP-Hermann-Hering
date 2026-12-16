// Configuração geral da plataforma.

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

// Sem chave do Firebase → modo demonstração (localStorage, login simulado).
export const MODO_DEMO = !firebaseConfig.apiKey;

// E-mails Google que entram como PROFESSOR. Os demais entram como ALUNO.
// Mantenha a mesma lista no arquivo firestore.rules.
export const PROFESSORES = (import.meta.env.VITE_PROFESSORES || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const ESCOLA = {
  estado: 'ESTADO DE SANTA CATARINA',
  secretaria: 'SECRETARIA DE ESTADO DA EDUCAÇÃO',
  nome: 'CENTRO DE EDUCAÇÃO PROFISSIONAL HERMANN HERING - CEDUP',
  cidade: 'BLUMENAU/SC',
};

// Disciplinas envolvidas no projeto interdisciplinar.
// A cor identifica a disciplina nas telas e no painel do professor.
export const DISCIPLINAS = {
  GERAL: { nome: 'Projeto (todas as disciplinas)', sigla: 'PI', cor: '#475569' },
  PRA: { nome: 'Práticas de Rotinas Administrativas', sigla: 'PRA', cor: '#0f766e' },
  MKT: { nome: 'Marketing', sigla: 'MKT', cor: '#be185d' },
  LOG: { nome: 'Logística', sigla: 'LOG', cor: '#b45309' },
  PROD: { nome: 'Administração da Produção', sigla: 'PROD', cor: '#4d7c0f' },
  QUAL: { nome: 'Gestão da Qualidade', sigla: 'QUAL', cor: '#7c3aed' },
  CUST: { nome: 'Contabilidade de Custos', sigla: 'CUST', cor: '#c2410c' },
  FIN: { nome: 'Administração Financeira', sigla: 'FIN', cor: '#1d4ed8' },
};

// Cursos: cada curso usa um conjunto de disciplinas.
// O EMIEP (diurno) será ajustado depois — por ora usa as mesmas.
export const CURSOS = {
  POSMEDIO: {
    nome: 'Técnico em Administração — Pós-médio (noturno)',
    disciplinas: ['GERAL', 'PRA', 'MKT', 'LOG', 'PROD', 'QUAL', 'CUST', 'FIN'],
  },
  EMIEP: {
    nome: 'Técnico em Administração — EMIEP (diurno)',
    disciplinas: ['GERAL', 'PRA', 'MKT', 'LOG', 'PROD', 'QUAL', 'CUST', 'FIN'],
  },
};

// Plataforma do Plano Financeiro, usada no módulo de Administração Financeira.
export const PPFN_URL = 'https://ppfn.com.br';
