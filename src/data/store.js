// Camada de dados: escolhe automaticamente entre Firebase (produção)
// e localStorage (modo demonstração, quando não há chave do Firebase).
import { MODO_DEMO } from '../config.js';

let implPromise;
const impl = () => {
  if (!implPromise) {
    implPromise = MODO_DEMO ? import('./demoStore.js') : import('./firebaseStore.js');
  }
  return implPromise;
};

const call =
  (nome) =>
  async (...args) =>
    (await impl())[nome](...args);

export const onAuth = (cb) => {
  let unsub = () => {};
  let cancelado = false;
  impl().then((m) => {
    if (!cancelado) unsub = m.onAuth(cb);
  });
  return () => {
    cancelado = true;
    unsub();
  };
};

export const entrarGoogle = call('entrarGoogle');
export const entrarDemo = call('entrarDemo');
export const sair = call('sair');

export const listarTurmas = call('listarTurmas');
export const criarTurma = call('criarTurma');
export const excluirTurma = call('excluirTurma');
export const buscarTurmaPorCodigo = call('buscarTurmaPorCodigo');
export const obterTurma = call('obterTurma');

export const listarEquipes = call('listarEquipes');
export const criarEquipe = call('criarEquipe');
export const buscarEquipePorCodigo = call('buscarEquipePorCodigo');
export const entrarEquipe = call('entrarEquipe');
export const equipesDoUsuario = call('equipesDoUsuario');
export const excluirEquipe = call('excluirEquipe');
export const obterEquipe = call('obterEquipe');

export const obterPlano = call('obterPlano');
export const salvarSecao = call('salvarSecao');
export const definirStatus = call('definirStatus');
export const comentar = call('comentar');
