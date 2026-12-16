// Modo demonstração: tudo fica no localStorage deste navegador.
import { gerarCodigo } from '../format.js';
import { exemploAuraGlow } from './exemploAuraGlow.js';

const KEY = 'pn-cedup-demo-v2';
const agora = () => new Date().toISOString();
const id = () => Math.random().toString(36).slice(2, 10);

function semente() {
  const turma = { id: 'turma-demo', nome: 'ADM 202 — Demonstração', curso: 'POSMEDIO', ano: '2027', codigo: 'T-DEMO1', criadoEm: agora() };
  const equipe = {
    id: 'equipe-aura',
    turmaId: turma.id,
    nomeEmpresa: 'Aura Glow',
    codigo: 'E-AURA1',
    membros: [
      { uid: 'aluno-gabriela', nome: 'Gabriela Mendes Reis (demo)', email: 'gabriela@demo' },
      { uid: 'aluno-suelen', nome: 'Suelen da Cruz Rohweder (demo)', email: 'suelen@demo' },
    ],
    membrosUids: ['aluno-gabriela', 'aluno-suelen'],
    criadoEm: agora(),
  };
  const plano = {
    equipeId: equipe.id,
    dados: exemploAuraGlow,
    status: { capa: 'aprovado', identificacao: 'enviado', marketing: 'revisar', custos: 'enviado' },
    comentarios: {
      marketing: [
        {
          autor: 'Professor (demo)',
          texto: 'A tabela de preços aparece duas vezes no trabalho original. Deixem só na seção de Custos e aqui expliquem a estratégia de preço.',
          data: agora(),
        },
      ],
    },
    atualizadoEm: agora(),
  };
  return { turmas: [turma], equipes: [equipe], planos: { [equipe.id]: plano }, usuario: null };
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
const avisar = () => ouvintes.forEach((cb) => cb(db().usuario));
export function onAuth(cb) {
  ouvintes.add(cb);
  setTimeout(() => cb(db().usuario), 0);
  return () => ouvintes.delete(cb);
}
export async function entrarGoogle() {
  throw new Error('Modo demonstração: use os botões de acesso de demonstração.');
}
export async function entrarDemo({ nome, papel, uid }) {
  const d = db();
  d.usuario = { uid: uid || 'u-' + id(), nome, email: (uid || 'usuario') + '@demo', papel };
  gravar(d);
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

// ---------- turmas ----------
export async function listarTurmas() {
  return [...db().turmas].sort((a, b) => a.nome.localeCompare(b.nome));
}
export async function obterTurma(turmaId) {
  return db().turmas.find((t) => t.id === turmaId) || null;
}
export async function criarTurma({ nome, curso, ano }) {
  const d = db();
  const t = { id: 't-' + id(), nome, curso, ano, codigo: gerarCodigo('T'), criadoEm: agora() };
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
export async function criarEquipe(turmaId, nomeEmpresa, usuario) {
  const d = db();
  const e = {
    id: 'e-' + id(),
    turmaId,
    nomeEmpresa,
    codigo: gerarCodigo('E'),
    membros: usuario ? [{ uid: usuario.uid, nome: usuario.nome, email: usuario.email }] : [],
    membrosUids: usuario ? [usuario.uid] : [],
    criadoEm: agora(),
  };
  d.equipes.push(e);
  d.planos[e.id] = { equipeId: e.id, dados: { capa: { nomeEmpresa } }, status: {}, comentarios: {}, atualizadoEm: agora() };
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
    e.membros.push({ uid: usuario.uid, nome: usuario.nome, email: usuario.email });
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
