// Implementação com Firebase (Authentication Google + Cloud Firestore).
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, arrayUnion, writeBatch,
} from 'firebase/firestore';
import { firebaseConfig, PROFESSORES } from '../config.js';
import { gerarCodigo } from '../format.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const agora = () => new Date().toISOString();

// ---------- autenticação ----------
export function onAuth(cb) {
  return onAuthStateChanged(auth, async (u) => {
    if (!u) return cb(null);
    const email = (u.email || '').toLowerCase();
    const usuario = {
      uid: u.uid,
      nome: u.displayName || email,
      email,
      papel: PROFESSORES.includes(email) ? 'professor' : 'aluno',
    };
    try {
      await setDoc(doc(db, 'usuarios', u.uid), { ...usuario, ultimoAcesso: agora() }, { merge: true });
    } catch (e) {
      console.warn('Não foi possível registrar o usuário', e);
    }
    cb(usuario);
  });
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

const lista = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

// ---------- turmas ----------
export async function listarTurmas() {
  const r = lista(await getDocs(collection(db, 'turmas')));
  return r.sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function obterTurma(turmaId) {
  const s = await getDoc(doc(db, 'turmas', turmaId));
  return s.exists() ? { id: s.id, ...s.data() } : null;
}
export async function criarTurma({ nome, curso, ano }) {
  const t = { nome, curso, ano, codigo: gerarCodigo('T'), criadoEm: agora(), professorUid: auth.currentUser?.uid || '' };
  const ref = await addDoc(collection(db, 'turmas'), t);
  return { id: ref.id, ...t };
}
export async function excluirTurma(turmaId) {
  const equipes = await listarEquipes(turmaId);
  const batch = writeBatch(db);
  equipes.forEach((e) => {
    batch.delete(doc(db, 'equipes', e.id));
    batch.delete(doc(db, 'planos', e.id));
  });
  batch.delete(doc(db, 'turmas', turmaId));
  await batch.commit();
}
export async function buscarTurmaPorCodigo(codigo) {
  const r = lista(await getDocs(query(collection(db, 'turmas'), where('codigo', '==', codigo.trim().toUpperCase()))));
  return r[0] || null;
}

// ---------- equipes ----------
export async function listarEquipes(turmaId) {
  return lista(await getDocs(query(collection(db, 'equipes'), where('turmaId', '==', turmaId))));
}
export async function obterEquipe(equipeId) {
  const s = await getDoc(doc(db, 'equipes', equipeId));
  return s.exists() ? { id: s.id, ...s.data() } : null;
}
export async function criarEquipe(turmaId, nomeEmpresa, usuario) {
  const e = {
    turmaId,
    nomeEmpresa,
    codigo: gerarCodigo('E'),
    membros: usuario ? [{ uid: usuario.uid, nome: usuario.nome, email: usuario.email }] : [],
    membrosUids: usuario ? [usuario.uid] : [],
    criadoEm: agora(),
  };
  const ref = await addDoc(collection(db, 'equipes'), e);
  await setDoc(doc(db, 'planos', ref.id), {
    equipeId: ref.id,
    turmaId,
    membrosUids: e.membrosUids,
    dados: { capa: { nomeEmpresa } },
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
  const membro = { uid: usuario.uid, nome: usuario.nome, email: usuario.email };
  await updateDoc(doc(db, 'equipes', equipeId), { membros: arrayUnion(membro), membrosUids: arrayUnion(usuario.uid) });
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
