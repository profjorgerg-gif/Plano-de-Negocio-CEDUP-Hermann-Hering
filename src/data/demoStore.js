// Modo demonstração: tudo fica no localStorage deste navegador.
import { gerarCodigo } from '../format.js';
import { exemploAuraGlow } from './exemploAuraGlow.js';

const KEY = 'pn-cedup-demo-v7';
const agora = () => new Date().toISOString();
const id = () => Math.random().toString(36).slice(2, 10);

function semente() {
  const turma = { id: 'turma-demo', nome: 'ADM 202 — Demonstração', curso: 'POSMEDIO', ano: '2027', semestre: '1', codigo: 'T-DEMO1', codigoSED: '0000-N-2', descricao: 'TURMA DE DEMONSTRAÇÃO', totalAlunos: 4, criadoEm: agora() };
  const alunos = {
    [turma.id]: {
      '9000000001': { nome: 'ANA PAULA SOUZA', matricula: '9000000001', enturmacao: '03/08/26', uid: 'aluno-ana', emailVinculado: 'ana@demo' },
      '9000000002': { nome: 'BRUNA LIMA COSTA', matricula: '9000000002', enturmacao: '03/08/26', uid: 'aluno-bruna', emailVinculado: 'bruna@demo' },
      '9000000003': { nome: 'CARLOS EDUARDO RAMOS', matricula: '9000000003', enturmacao: '03/08/26' },
      '9000000004': { nome: 'DIANA FERREIRA ALVES', matricula: '9000000004', enturmacao: '03/08/26' },
    },
  };
  const servidores = {
    '100001': { nome: 'MARCOS OLIVEIRA', matricula: '100001', tipo: 'Administrador', disciplinas: ['FIN', 'CUST'], ativo: true, uid: 'prof-demo', emailVinculado: 'prof-demo@demo' },
    '100002': { nome: 'FERNANDA COSTA', matricula: '100002', tipo: 'Coordenador', disciplinas: [], ativo: true },
    '100003': { nome: 'JULIANA ROCHA', matricula: '100003', tipo: 'Professor', disciplinas: ['MKT'], ativo: true },
  };
  const equipe = {
    id: 'equipe-aura',
    turmaId: turma.id,
    nomeEmpresa: 'Aura Glow',
    codigo: 'E-AURA1',
    membros: [
      { uid: 'aluno-ana', nome: 'ANA PAULA SOUZA', email: 'ana@demo', matricula: '9000000001' },
      { uid: 'aluno-bruna', nome: 'BRUNA LIMA COSTA', email: 'bruna@demo', matricula: '9000000002' },
    ],
    membrosUids: ['aluno-ana', 'aluno-bruna'],
    criadoEm: agora(),
  };
  const plano = {
    equipeId: equipe.id,
    dados: exemploAuraGlow,
    status: { capa: 'aprovado', identificacao: 'enviado', marketing: 'revisar', fin_m8: 'enviado' },
    comentarios: {
      marketing: [
        {
          autor: 'MARCOS OLIVEIRA',
          texto: 'A tabela de preços aparece duas vezes no trabalho original. Deixem só na seção de Custos e aqui expliquem a estratégia de preço.',
          data: agora(),
        },
      ],
    },
    atualizadoEm: agora(),
  };
  const turmaEmiep = { id: 'turma-emiep', nome: 'ADM 2ª série — EMIEP', curso: 'EMIEP', ano: '2027', semestre: '', codigo: 'T-DEMO2', codigoSED: '0000-M-2', descricao: 'TURMA DE DEMONSTRAÇÃO (DIURNO)', totalAlunos: 0, criadoEm: agora() };
  const h = (min) => new Date(Date.now() - min * 60000).toISOString();
  const chamados = [
    {
      id: 'ch-demo1', numero: 'PNICHH-20270315-A7K2', tipo: 'pedagogico', status: 'Respondido', assunto: 'Preço sugerido do brinco piercing',
      disciplina: 'CUST', turmaId: turma.id, turmaNome: turma.nome, equipeId: equipe.id, equipeNome: equipe.nomeEmpresa, membrosUids: equipe.membrosUids,
      autorUid: 'aluno-ana', autorNome: 'Ana Paula Souza', autorPapel: 'aluno', destinoNome: 'Professores de Contabilidade de Custos',
      mensagens: [
        { autorUid: 'aluno-ana', autorNome: 'Ana Paula Souza', papel: 'aluno', texto: 'Professor, o preço sugerido do brinco piercing ficou abaixo do custo. Devemos aumentar o lucro desejado ou rever o custo unitário?', em: h(180) },
        { autorUid: 'prof-demo', autorNome: 'MARCOS OLIVEIRA', papel: 'professor', texto: 'Confiram primeiro o custo unitário com o fornecedor. Depois, vejam se o mark-up está com todos os percentuais do módulo 7.', em: h(95) },
      ],
      criadoEm: h(180), ultimaEm: h(95), ultimaPor: 'prof-demo', lidoPor: { 'prof-demo': h(95) },
    },
    {
      id: 'ch-demo2', numero: 'PNICHH-20270316-Q9MD', tipo: 'sistema', status: 'Aberto', assunto: 'Não encontro onde enviar a logomarca', categoria: 'Dúvida de uso',
      turmaId: turma.id, turmaNome: turma.nome, equipeId: equipe.id, equipeNome: equipe.nomeEmpresa, membrosUids: [],
      autorUid: 'aluno-bruna', autorNome: 'Bruna Lima Costa', autorPapel: 'aluno', destinoNome: 'Administrador do sistema',
      mensagens: [{ autorUid: 'aluno-bruna', autorNome: 'Bruna Lima Costa', papel: 'aluno', texto: 'Queremos colocar a logomarca no plano, mas não achamos o campo.', em: h(40) }],
      criadoEm: h(40), ultimaEm: h(40), ultimaPor: 'aluno-bruna', lidoPor: {},
    },
  ];
  return { chamados, turmas: [turma, turmaEmiep], equipes: [equipe], planos: { [equipe.id]: plano }, alunos, servidores, vinculos: { 'prof-demo': '100001' }, usuario: null };
}

function ler() {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return JSON.parse(s);
  } catch (e) {
    /* armazenamento indisponível */
  }
  const db = semente();
  gravar(db);
  return db;
}
let memoria = null;
function gravar(db) {
  memoria = db;
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {
    /* segue só em memória */
  }
}
const db = () => memoria || (memoria = ler());

// ---------- autenticação simulada ----------
const ouvintes = new Set();
const avisar = () => ouvintes.forEach((cb) => cb(db().usuario ? perfil(db(), db().usuario) : null));
export function onAuth(cb) {
  ouvintes.add(cb);
  setTimeout(() => cb(db().usuario ? perfil(db(), db().usuario) : null), 0);
  return () => ouvintes.delete(cb);
}
export async function entrarGoogle() {
  throw new Error('Modo demonstração: use os botões de acesso de demonstração.');
}
function perfil(d, base) {
  const u = { ...base, papel: 'aluno', tipo: null, matricula: null, disciplinas: [], nomeGoogle: base.nome };
  const mat = d.vinculos[u.uid];
  const s = mat && d.servidores[mat];
  if (s && s.ativo !== false) Object.assign(u, { papel: 'professor', tipo: s.tipo, matricula: mat, nome: s.nome, disciplinas: s.disciplinas || [] });
  return u;
}
export async function entrarDemo({ nome, uid }) {
  const d = db();
  const u = uid || 'u-' + id();
  d.usuario = { uid: u, nome, email: u + '@demo' };
  gravar(d);
  avisar();
}
export async function recarregarUsuario() {
  avisar();
}
export async function sair() {
  const d = db();
  d.usuario = null;
  gravar(d);
  avisar();
}
export async function reiniciarDemo() {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
  memoria = null;
  avisar();
}

// ---------- cadastro de servidores ----------
export async function listarServidores() {
  return Object.values(db().servidores).sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function salvarServidor(sv) {
  const d = db();
  const mat = String(sv.matricula).trim();
  d.servidores[mat] = { ...(d.servidores[mat] || {}), nome: sv.nome.trim(), matricula: mat, tipo: sv.tipo, disciplinas: sv.disciplinas || [], emailPermitido: (sv.emailPermitido || '').trim().toLowerCase(), ativo: sv.ativo !== false };
  gravar(d);
}
export async function desvincularServidor(mat) {
  const d = db();
  const s = d.servidores[mat];
  if (s?.uid) delete d.vinculos[s.uid];
  if (s) Object.assign(s, { uid: null, emailVinculado: null });
  gravar(d);
}
export async function excluirServidor(mat) {
  await desvincularServidor(mat);
  const d = db();
  delete d.servidores[mat];
  gravar(d);
}
export async function vincularServidor(mat, usuario) {
  const d = db();
  const s = d.servidores[String(mat).trim()];
  if (!s) throw new Error('Matrícula não encontrada no cadastro de professores. Procure a coordenação.');
  if (s.uid && s.uid !== usuario.uid) throw new Error('Esta matrícula já está vinculada a outra conta Google. Procure a coordenação.');
  Object.assign(s, { uid: usuario.uid, emailVinculado: usuario.email });
  d.vinculos[usuario.uid] = s.matricula;
  gravar(d);
  return s;
}

// ---------- alunos da turma ----------
const rol = (d, t) => (d.alunos[t] ||= {});
export async function listarAlunos(turmaId) {
  return Object.values(rol(db(), turmaId)).sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function importarAlunos(turmaId, alunos) {
  const d = db();
  const r = rol(d, turmaId);
  alunos.forEach((a) => (r[a.matricula] = { ...(r[a.matricula] || {}), nome: a.nome, matricula: a.matricula, enturmacao: a.enturmacao || '' }));
  const t = d.turmas.find((x) => x.id === turmaId);
  if (t) t.totalAlunos = Object.keys(r).length;
  gravar(d);
  return Object.keys(r).length;
}
export async function removerAluno(turmaId, mat) {
  const d = db();
  delete rol(d, turmaId)[mat];
  const t = d.turmas.find((x) => x.id === turmaId);
  if (t) t.totalAlunos = Object.keys(rol(d, turmaId)).length;
  gravar(d);
}
export async function buscarAluno(turmaId, mat) {
  return rol(db(), turmaId)[String(mat).trim()] || null;
}
export async function meuVinculoAluno(turmaId, uid) {
  return Object.values(rol(db(), turmaId)).find((a) => a.uid === uid) || null;
}
export async function vincularAluno(turmaId, mat, usuario) {
  const d = db();
  const a = rol(d, turmaId)[String(mat).trim()];
  if (!a) throw new Error('Matrícula não encontrada nesta turma. Confira com o professor.');
  if (a.uid && a.uid !== usuario.uid) throw new Error('Esta matrícula já está vinculada a outra conta Google. Procure o professor.');
  Object.assign(a, { uid: usuario.uid, emailVinculado: usuario.email });
  gravar(d);
  return a;
}
export async function desvincularAluno(turmaId, mat) {
  const d = db();
  const a = rol(d, turmaId)[mat];
  if (a) Object.assign(a, { uid: null, emailVinculado: null });
  gravar(d);
}

// ---------- turmas ----------
export async function listarTurmas() {
  return [...db().turmas].sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function obterTurma(turmaId) {
  return db().turmas.find((t) => t.id === turmaId) || null;
}
export async function criarTurma(dados) {
  const d = db();
  const t = { totalAlunos: 0, ...dados, id: 't-' + id(), codigo: gerarCodigo('T'), criadoEm: agora() };
  d.turmas.push(t);
  gravar(d);
  return t;
}
export async function excluirTurma(turmaId) {
  const d = db();
  const equipes = d.equipes.filter((e) => e.turmaId === turmaId).map((e) => e.id);
  d.turmas = d.turmas.filter((t) => t.id !== turmaId);
  d.equipes = d.equipes.filter((e) => e.turmaId !== turmaId);
  equipes.forEach((e) => delete d.planos[e]);
  gravar(d);
}
export async function buscarTurmaPorCodigo(codigo) {
  return db().turmas.find((t) => t.codigo === codigo.trim().toUpperCase()) || null;
}

// ---------- equipes ----------
export async function listarEquipes(turmaId) {
  return db().equipes.filter((e) => e.turmaId === turmaId);
}
export async function obterEquipe(equipeId) {
  return db().equipes.find((e) => e.id === equipeId) || null;
}
export async function criarEquipe(turmaId, nomeEmpresa, usuario, dadosIniciais) {
  const d = db();
  const e = {
    id: 'e-' + id(),
    turmaId,
    nomeEmpresa,
    codigo: gerarCodigo('E'),
    membros: usuario ? [{ uid: usuario.uid, nome: usuario.nome, email: usuario.email, matricula: usuario.matricula || '' }] : [],
    membrosUids: usuario ? [usuario.uid] : [],
    criadoEm: agora(),
  };
  d.equipes.push(e);
  d.planos[e.id] = { equipeId: e.id, dados: dadosIniciais ? JSON.parse(JSON.stringify(dadosIniciais)) : { capa: { nomeEmpresa } }, status: {}, comentarios: {}, atualizadoEm: agora() };
  gravar(d);
  return e;
}
export async function buscarEquipePorCodigo(codigo) {
  return db().equipes.find((e) => e.codigo === codigo.trim().toUpperCase()) || null;
}
export async function entrarEquipe(equipeId, usuario) {
  const d = db();
  const e = d.equipes.find((x) => x.id === equipeId);
  if (e && !e.membrosUids.includes(usuario.uid)) {
    e.membros.push({ uid: usuario.uid, nome: usuario.nome, email: usuario.email, matricula: usuario.matricula || '' });
    e.membrosUids.push(usuario.uid);
    gravar(d);
  }
  return e;
}
export async function equipesDoUsuario(uid) {
  return db().equipes.filter((e) => e.membrosUids.includes(uid));
}
export async function excluirEquipe(equipeId) {
  const d = db();
  d.equipes = d.equipes.filter((e) => e.id !== equipeId);
  delete d.planos[equipeId];
  gravar(d);
}

// ---------- plano ----------
export async function obterPlano(equipeId) {
  const p = db().planos[equipeId];
  return p ? JSON.parse(JSON.stringify(p)) : { equipeId, dados: {}, status: {}, comentarios: {} };
}
const garantir = (d, equipeId) =>
  (d.planos[equipeId] ||= { equipeId, dados: {}, status: {}, comentarios: {}, atualizadoEm: agora() });

export async function salvarSecao(equipeId, secaoId, dados) {
  const d = db();
  const p = garantir(d, equipeId);
  p.dados[secaoId] = dados;
  p.atualizadoEm = agora();
  gravar(d);
}
export async function definirStatus(equipeId, secaoId, status) {
  const d = db();
  const p = garantir(d, equipeId);
  p.status[secaoId] = status;
  gravar(d);
}
export async function comentar(equipeId, secaoId, comentario) {
  const d = db();
  const p = garantir(d, equipeId);
  (p.comentarios[secaoId] ||= []).push({ ...comentario, data: agora() });
  gravar(d);
}

// ---------- backup, restauração e encerramento do ano letivo ----------
const copia = (x) => JSON.parse(JSON.stringify(x));
export async function exportarPlano(equipeId) {
  return { equipe: copia(await obterEquipe(equipeId)), plano: await obterPlano(equipeId) };
}
export async function exportarTurma(turmaId) {
  const d = db();
  const turma = d.turmas.find((t) => t.id === turmaId);
  const equipes = d.equipes.filter((e) => e.turmaId === turmaId);
  return copia({
    turmas: [{ ...turma, alunos: Object.values(d.alunos[turmaId] || {}) }],
    equipes,
    planos: Object.fromEntries(equipes.map((e) => [e.id, d.planos[e.id]])),
  });
}
export async function exportarTudo() {
  const d = db();
  const partes = await Promise.all(d.turmas.map((t) => exportarTurma(t.id)));
  return copia({
    turmas: partes.flatMap((p) => p.turmas),
    equipes: partes.flatMap((p) => p.equipes),
    planos: Object.assign({}, ...partes.map((p) => p.planos)),
    servidores: Object.values(d.servidores),
    historico: d.historico || [],
    chamados: d.chamados || [],
  });
}
export async function restaurarBackup(b, { servidores = false } = {}) {
  const d = db();
  (b.chamados || []).forEach((c) => { d.chamados = [...(d.chamados || []).filter((x) => x.id !== c.id), c]; });
  (b.turmas || []).forEach((t) => {
    const { alunos = [], ...turma } = t;
    d.turmas = d.turmas.filter((x) => x.id !== t.id).concat({ ...turma, totalAlunos: alunos.length || turma.totalAlunos || 0 });
    d.alunos[t.id] = Object.fromEntries(alunos.map((a) => [a.matricula, a]));
  });
  (b.equipes || []).forEach((e) => (d.equipes = d.equipes.filter((x) => x.id !== e.id).concat(e)));
  Object.entries(b.planos || {}).forEach(([id, p]) => (d.planos[id] = p));
  if (servidores) (b.servidores || []).forEach((s) => (d.servidores[s.matricula] = s));
  gravar(d);
  return { turmas: (b.turmas || []).length, equipes: (b.equipes || []).length };
}
export async function restaurarPlano(equipeId, plano) {
  const d = db();
  const p = garantir(d, equipeId);
  Object.assign(p, { dados: plano.dados || {}, status: plano.status || {}, comentarios: plano.comentarios || {}, atualizadoEm: agora() });
  gravar(d);
}
export async function listarHistorico() {
  return [...(db().historico || [])].reverse();
}
export async function encerrarAnoLetivo(resumo, turmaIds = null) {
  const d = db();
  (d.historico ||= []).push({ id: 'h-' + id(), ...resumo, encerradoEm: agora(), encerradoPor: 'demo' });
  const sai = (tid) => !turmaIds || turmaIds.includes(tid);
  const equipesFora = d.equipes.filter((e) => sai(e.turmaId)).map((e) => e.id);
  d.turmas = d.turmas.filter((t) => !sai(t.id));
  d.equipes = d.equipes.filter((e) => !sai(e.turmaId));
  equipesFora.forEach((eid) => delete d.planos[eid]);
  d.chamados = (d.chamados || []).filter((c) => !(c.tipo === 'pedagogico' && sai(c.turmaId)));
  Object.keys(d.alunos || {}).forEach((tid) => { if (sai(tid)) delete d.alunos[tid]; });
  gravar(d);
}

// ---------- suporte (chamados) ----------
export async function listarChamados(usuario) {
  const todos = db().chamados || [];
  const meus = todos.filter((c) => {
    if (usuario.papel === 'professor' && usuario.tipo === 'Administrador') return true;
    if (usuario.papel === 'professor') return c.tipo === 'pedagogico' || c.autorUid === usuario.uid;
    return c.autorUid === usuario.uid || (c.membrosUids || []).includes(usuario.uid);
  });
  return [...meus].sort((x, y) => (y.ultimaEm || '').localeCompare(x.ultimaEm || ''));
}
export async function criarChamado(dados) {
  const d = db();
  const registro = { id: 'ch-' + id(), ...dados, criadoEm: agora(), ultimaEm: agora() };
  (d.chamados ||= []).push(registro);
  gravar(d);
  return registro;
}
export async function atualizarChamado(cid, patch) {
  const d = db();
  d.chamados = (d.chamados || []).map((c) => (c.id === cid ? { ...c, ...patch } : c));
  gravar(d);
}
export async function excluirChamado(cid) {
  const d = db();
  d.chamados = (d.chamados || []).filter((c) => c.id !== cid);
  gravar(d);
}
