// Implementação com Firebase (Authentication Google + Cloud Firestore).
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, arrayUnion, writeBatch, limit,
} from 'firebase/firestore';
import { firebaseConfig, ADMINISTRADORES } from '../config.js';
import { gerarCodigo } from '../format.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const agora = () => new Date().toISOString();
const lista = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// ---------- autenticação e perfil ----------
async function montarUsuario(u) {
  const email = (u.email || '').toLowerCase();
  const usuario = { uid: u.uid, nome: u.displayName || email, nomeGoogle: u.displayName || email, email, papel: 'aluno', tipo: null, matricula: null, disciplinas: [] };
  if (ADMINISTRADORES.includes(email)) Object.assign(usuario, { papel: 'professor', tipo: 'Administrador' });
  try {
    const v = await getDoc(doc(db, 'vinculosServidor', u.uid));
    if (v.exists()) {
      const s = await getDoc(doc(db, 'servidores', v.data().matricula));
      if (s.exists() && s.data().ativo !== false && s.data().uid === u.uid) {
        const d = s.data();
        Object.assign(usuario, {
          papel: 'professor',
          tipo: usuario.tipo === 'Administrador' ? 'Administrador' : d.tipo,
          matricula: d.matricula,
          nome: d.nome,
          disciplinas: d.disciplinas || [],
        });
      }
    }
  } catch (e) {
    console.warn('Vínculo de servidor não lido', e);
  }
  try {
    await setDoc(doc(db, 'usuarios', u.uid), { uid: u.uid, nomeGoogle: usuario.nomeGoogle, email, ultimoAcesso: agora() }, { merge: true });
  } catch (e) {
    console.warn('Não foi possível registrar o usuário', e);
  }
  return usuario;
}

let ouvinteAtual = null;
export function onAuth(cb) {
  ouvinteAtual = cb;
  return onAuthStateChanged(auth, async (u) => cb(u ? await montarUsuario(u) : null));
}
export async function recarregarUsuario() {
  if (auth.currentUser && ouvinteAtual) ouvinteAtual(await montarUsuario(auth.currentUser));
}
export async function entrarGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
}
export async function entrarDemo() {
  throw new Error('Acesso de demonstração indisponível com o Firebase configurado.');
}
export const sair = () => signOut(auth);

// ---------- cadastro de professores, coordenadores e administradores ----------
export async function listarServidores() {
  return lista(await getDocs(collection(db, 'servidores'))).sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function salvarServidor(s) {
  const mat = String(s.matricula).trim();
  await setDoc(
    doc(db, 'servidores', mat),
    {
      nome: s.nome.trim(),
      matricula: mat,
      tipo: s.tipo,
      disciplinas: s.disciplinas || [],
      emailPermitido: (s.emailPermitido || '').trim().toLowerCase(),
      ativo: s.ativo !== false,
      atualizadoEm: agora(),
    },
    { merge: true },
  );
}
export async function desvincularServidor(matricula) {
  const s = await getDoc(doc(db, 'servidores', matricula));
  const b = writeBatch(db);
  if (s.exists() && s.data().uid) b.delete(doc(db, 'vinculosServidor', s.data().uid));
  b.update(doc(db, 'servidores', matricula), { uid: null, emailVinculado: null, vinculadoEm: null });
  await b.commit();
}
export async function excluirServidor(matricula) {
  const s = await getDoc(doc(db, 'servidores', matricula));
  const b = writeBatch(db);
  if (s.exists() && s.data().uid) b.delete(doc(db, 'vinculosServidor', s.data().uid));
  b.delete(doc(db, 'servidores', matricula));
  await b.commit();
}
// O próprio professor vincula a sua conta Google à matrícula cadastrada.
export async function vincularServidor(matricula, usuario) {
  const mat = String(matricula).trim();
  const s = await getDoc(doc(db, 'servidores', mat));
  if (!s.exists()) throw new Error('Matrícula não encontrada no cadastro de professores. Procure a coordenação.');
  const d = s.data();
  if (d.ativo === false) throw new Error('Este cadastro está inativo. Procure a coordenação.');
  if (d.uid && d.uid !== usuario.uid) throw new Error('Esta matrícula já está vinculada a outra conta Google. Procure a coordenação.');
  if (d.emailPermitido && d.emailPermitido !== usuario.email)
    throw new Error(`Esta matrícula só pode ser vinculada à conta ${d.emailPermitido}.`);
  const b = writeBatch(db);
  b.update(doc(db, 'servidores', mat), { uid: usuario.uid, emailVinculado: usuario.email, vinculadoEm: agora() });
  b.set(doc(db, 'vinculosServidor', usuario.uid), { matricula: mat, tipo: d.tipo });
  await b.commit();
  return { ...d, matricula: mat };
}

// ---------- turmas ----------
export async function listarTurmas() {
  return lista(await getDocs(collection(db, 'turmas'))).sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function obterTurma(turmaId) {
  const s = await getDoc(doc(db, 'turmas', turmaId));
  return s.exists() ? { id: s.id, ...s.data() } : null;
}
export async function criarTurma(dados) {
  const t = { totalAlunos: 0, ...dados, codigo: gerarCodigo('T'), criadoEm: agora(), professorUid: auth.currentUser?.uid || '' };
  const ref = await addDoc(collection(db, 'turmas'), t);
  return { id: ref.id, ...t };
}
export async function excluirTurma(turmaId) {
  const [equipes, alunos] = await Promise.all([listarEquipes(turmaId), listarAlunos(turmaId)]);
  const b = writeBatch(db);
  equipes.forEach((e) => {
    b.delete(doc(db, 'equipes', e.id));
    b.delete(doc(db, 'planos', e.id));
  });
  alunos.forEach((a) => b.delete(doc(db, 'turmas', turmaId, 'alunos', a.matricula)));
  b.delete(doc(db, 'turmas', turmaId));
  await b.commit();
}
export async function buscarTurmaPorCodigo(codigo) {
  const r = lista(await getDocs(query(collection(db, 'turmas'), where('codigo', '==', codigo.trim().toUpperCase()))));
  return r[0] || null;
}

// ---------- alunos da turma (lista da SED) ----------
export async function listarAlunos(turmaId) {
  return lista(await getDocs(collection(db, 'turmas', turmaId, 'alunos'))).sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function importarAlunos(turmaId, alunos) {
  const b = writeBatch(db);
  alunos.forEach((a) =>
    b.set(doc(db, 'turmas', turmaId, 'alunos', a.matricula), { nome: a.nome, matricula: a.matricula, enturmacao: a.enturmacao || '', importadoEm: agora() }, { merge: true }),
  );
  await b.commit();
  const total = (await listarAlunos(turmaId)).length;
  await updateDoc(doc(db, 'turmas', turmaId), { totalAlunos: total });
  return total;
}
export async function removerAluno(turmaId, matricula) {
  await deleteDoc(doc(db, 'turmas', turmaId, 'alunos', matricula));
  const total = (await listarAlunos(turmaId)).length;
  await updateDoc(doc(db, 'turmas', turmaId), { totalAlunos: total });
}
export async function buscarAluno(turmaId, matricula) {
  const s = await getDoc(doc(db, 'turmas', turmaId, 'alunos', String(matricula).trim()));
  return s.exists() ? s.data() : null;
}
export async function meuVinculoAluno(turmaId, uid) {
  const r = lista(await getDocs(query(collection(db, 'turmas', turmaId, 'alunos'), where('uid', '==', uid), limit(1))));
  return r[0] || null;
}
export async function vincularAluno(turmaId, matricula, usuario) {
  const a = await buscarAluno(turmaId, matricula);
  if (!a) throw new Error('Matrícula não encontrada nesta turma. Confira com o professor.');
  if (a.uid && a.uid !== usuario.uid) throw new Error('Esta matrícula já está vinculada a outra conta Google. Procure o professor.');
  await updateDoc(doc(db, 'turmas', turmaId, 'alunos', a.matricula), { uid: usuario.uid, emailVinculado: usuario.email, vinculadoEm: agora() });
  return a;
}
export async function desvincularAluno(turmaId, matricula) {
  await updateDoc(doc(db, 'turmas', turmaId, 'alunos', matricula), { uid: null, emailVinculado: null, vinculadoEm: null });
}

// ---------- equipes ----------
export async function listarEquipes(turmaId) {
  return lista(await getDocs(query(collection(db, 'equipes'), where('turmaId', '==', turmaId))));
}
export async function obterEquipe(equipeId) {
  const s = await getDoc(doc(db, 'equipes', equipeId));
  return s.exists() ? { id: s.id, ...s.data() } : null;
}
const membroDe = (u) => ({ uid: u.uid, nome: u.nome, email: u.email, matricula: u.matricula || '' });
export async function criarEquipe(turmaId, nomeEmpresa, usuario, dadosIniciais) {
  const e = {
    turmaId,
    nomeEmpresa,
    codigo: gerarCodigo('E'),
    membros: usuario ? [membroDe(usuario)] : [],
    membrosUids: usuario ? [usuario.uid] : [],
    criadoEm: agora(),
  };
  const ref = await addDoc(collection(db, 'equipes'), e);
  await setDoc(doc(db, 'planos', ref.id), {
    equipeId: ref.id,
    turmaId,
    membrosUids: e.membrosUids,
    dados: dadosIniciais || { capa: { nomeEmpresa } },
    status: {},
    comentarios: {},
    atualizadoEm: agora(),
  });
  return { id: ref.id, ...e };
}
export async function buscarEquipePorCodigo(codigo) {
  const r = lista(await getDocs(query(collection(db, 'equipes'), where('codigo', '==', codigo.trim().toUpperCase()))));
  return r[0] || null;
}
export async function entrarEquipe(equipeId, usuario) {
  await updateDoc(doc(db, 'equipes', equipeId), { membros: arrayUnion(membroDe(usuario)), membrosUids: arrayUnion(usuario.uid) });
  await updateDoc(doc(db, 'planos', equipeId), { membrosUids: arrayUnion(usuario.uid) });
  return obterEquipe(equipeId);
}
export async function equipesDoUsuario(uid) {
  return lista(await getDocs(query(collection(db, 'equipes'), where('membrosUids', 'array-contains', uid))));
}
export async function excluirEquipe(equipeId) {
  await deleteDoc(doc(db, 'planos', equipeId));
  await deleteDoc(doc(db, 'equipes', equipeId));
}

// ---------- plano ----------
export async function obterPlano(equipeId) {
  const s = await getDoc(doc(db, 'planos', equipeId));
  return s.exists() ? s.data() : { equipeId, dados: {}, status: {}, comentarios: {} };
}
export async function salvarSecao(equipeId, secaoId, dados) {
  await updateDoc(doc(db, 'planos', equipeId), { [`dados.${secaoId}`]: dados, atualizadoEm: agora() });
}
export async function definirStatus(equipeId, secaoId, status) {
  await updateDoc(doc(db, 'planos', equipeId), { [`status.${secaoId}`]: status });
}
export async function comentar(equipeId, secaoId, comentario) {
  await updateDoc(doc(db, 'planos', equipeId), {
    [`comentarios.${secaoId}`]: arrayUnion({ ...comentario, data: agora() }),
  });
}

// ---------- backup, restauração e encerramento do ano letivo ----------
async function gravarEmLotes(ops) {
  for (let i = 0; i < ops.length; i += 400) {
    const b = writeBatch(db);
    ops.slice(i, i + 400).forEach((op) => (op.tipo === 'del' ? b.delete(op.ref) : b.set(op.ref, op.dados)));
    await b.commit();
  }
}
const semId = ({ id, ...resto }) => resto;

export async function exportarPlano(equipeId) {
  const [equipe, plano] = await Promise.all([obterEquipe(equipeId), obterPlano(equipeId)]);
  return { equipe, plano };
}
export async function exportarTurma(turmaId) {
  const [turma, alunos, equipes] = await Promise.all([obterTurma(turmaId), listarAlunos(turmaId), listarEquipes(turmaId)]);
  const planos = {};
  await Promise.all(equipes.map(async (e) => (planos[e.id] = await obterPlano(e.id))));
  return { turmas: [{ ...turma, alunos }], equipes, planos };
}
export async function exportarTudo() {
  const turmas = await listarTurmas();
  const partes = await Promise.all(turmas.map((t) => exportarTurma(t.id)));
  const servidores = await listarServidores().catch(() => []);
  const historico = await listarHistorico().catch(() => []);
  const chamados = lista(await getDocs(collection(db, 'chamados')).catch(() => ({ docs: [] })));
  return {
    chamados,
    turmas: partes.flatMap((p) => p.turmas),
    equipes: partes.flatMap((p) => p.equipes),
    planos: Object.assign({}, ...partes.map((p) => p.planos)),
    servidores,
    historico,
  };
}
// Recoloca turmas, alunos, equipes e planos de um backup (mesmo id = substitui).
export async function restaurarBackup(b, { servidores = false } = {}) {
  const ops = [];
  (b.turmas || []).forEach((t) => {
    const { alunos = [], ...turma } = t;
    ops.push({ ref: doc(db, 'turmas', t.id), dados: { ...semId(turma), totalAlunos: alunos.length || turma.totalAlunos || 0 } });
    alunos.forEach((a) => ops.push({ ref: doc(db, 'turmas', t.id, 'alunos', a.matricula), dados: semId(a) }));
  });
  (b.equipes || []).forEach((e) => ops.push({ ref: doc(db, 'equipes', e.id), dados: semId(e) }));
  Object.entries(b.planos || {}).forEach(([id, p]) => {
    const eq = (b.equipes || []).find((e) => e.id === id);
    ops.push({ ref: doc(db, 'planos', id), dados: { ...p, equipeId: id, membrosUids: eq?.membrosUids || p.membrosUids || [] } });
  });
  if (servidores) (b.servidores || []).forEach((s) => ops.push({ ref: doc(db, 'servidores', s.matricula), dados: semId(s) }));
  (b.chamados || []).forEach((c) => ops.push({ ref: doc(db, 'chamados', c.id), dados: semId(c) }));
  await gravarEmLotes(ops);
  return { turmas: (b.turmas || []).length, equipes: (b.equipes || []).length };
}
// O aluno recoloca no plano da sua equipe os dados de um backup do plano.
export async function restaurarPlano(equipeId, plano) {
  await updateDoc(doc(db, 'planos', equipeId), {
    dados: plano.dados || {},
    status: plano.status || {},
    comentarios: plano.comentarios || {},
    atualizadoEm: agora(),
  });
}
export async function listarHistorico() {
  return lista(await getDocs(collection(db, 'historico'))).sort((a, b) => (b.encerradoEm || '').localeCompare(a.encerradoEm || ''));
}
// Apaga turmas, alunos, equipes e planos; guarda o resumo do ano no histórico.
// Professores, coordenação e vínculos de conta Google são mantidos.
export async function encerrarAnoLetivo(resumo, turmaIds = null) {
  const todo = await exportarTudo();
  const dentro = (id) => !turmaIds || turmaIds.includes(id);
  const tudo = { ...todo, turmas: todo.turmas.filter((t) => dentro(t.id)), equipes: todo.equipes.filter((e) => dentro(e.turmaId)) };
  await addDoc(collection(db, 'historico'), { ...resumo, encerradoEm: agora(), encerradoPor: auth.currentUser?.email || '' });
  const ops = [];
  tudo.turmas.forEach((t) => {
    (t.alunos || []).forEach((a) => ops.push({ tipo: 'del', ref: doc(db, 'turmas', t.id, 'alunos', a.matricula) }));
    ops.push({ tipo: 'del', ref: doc(db, 'turmas', t.id) });
  });
  (todo.chamados || []).filter((c) => c.tipo === 'pedagogico' && dentro(c.turmaId)).forEach((c) => ops.push({ tipo: 'del', ref: doc(db, 'chamados', c.id) }));
  tudo.equipes.forEach((e) => {
    ops.push({ tipo: 'del', ref: doc(db, 'planos', e.id) });
    ops.push({ tipo: 'del', ref: doc(db, 'equipes', e.id) });
  });
  await gravarEmLotes(ops);
}

// ---------- suporte (chamados) ----------
// tipo 'pedagogico': aluno(s) da equipe ↔ professores da disciplina; tipo 'sistema': aluno/professor ↔ administrador.
// membrosUids = alunos da equipe (podem ler e responder); professores leem os pedagógicos; administradores leem todos.
export async function listarChamados(usuario) {
  const c = collection(db, 'chamados');
  let docs;
  if (usuario.papel === 'professor' && usuario.tipo === 'Administrador') docs = lista(await getDocs(c));
  else if (usuario.papel === 'professor') {
    const [a, b] = await Promise.all([getDocs(query(c, where('tipo', '==', 'pedagogico'))), getDocs(query(c, where('autorUid', '==', usuario.uid)))]);
    docs = [...lista(a), ...lista(b)];
  } else {
    const [a, b] = await Promise.all([getDocs(query(c, where('membrosUids', 'array-contains', usuario.uid))), getDocs(query(c, where('autorUid', '==', usuario.uid)))]);
    docs = [...lista(a), ...lista(b)];
  }
  const unicos = Object.values(Object.fromEntries(docs.map((d) => [d.id, d])));
  return unicos.sort((x, y) => (y.ultimaEm || '').localeCompare(x.ultimaEm || ''));
}
export async function criarChamado(dados) {
  const ref = doc(collection(db, 'chamados'));
  const registro = { ...dados, criadoEm: agora(), ultimaEm: agora() };
  await setDoc(ref, registro);
  return { id: ref.id, ...registro };
}
export async function atualizarChamado(id, patch) {
  await updateDoc(doc(db, 'chamados', id), patch);
}
export async function excluirChamado(id) {
  await deleteDoc(doc(db, 'chamados', id));
}
