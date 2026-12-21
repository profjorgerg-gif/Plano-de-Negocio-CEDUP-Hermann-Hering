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

export const recarregarUsuario = call('recarregarUsuario');

export const listarServidores = call('listarServidores');
export const salvarServidor = call('salvarServidor');
export const desvincularServidor = call('desvincularServidor');
export const excluirServidor = call('excluirServidor');
export const vincularServidor = call('vincularServidor');

export const listarAlunos = call('listarAlunos');
export const importarAlunos = call('importarAlunos');
export const removerAluno = call('removerAluno');
export const buscarAluno = call('buscarAluno');
export const meuVinculoAluno = call('meuVinculoAluno');
export const vincularAluno = call('vincularAluno');
export const desvincularAluno = call('desvincularAluno');

export const exportarPlano = call('exportarPlano');
export const exportarTurma = call('exportarTurma');
export const exportarTudo = call('exportarTudo');
export const restaurarBackup = call('restaurarBackup');
export const restaurarPlano = call('restaurarPlano');
export const listarHistorico = call('listarHistorico');
export const encerrarAnoLetivo = call('encerrarAnoLetivo');

export const listarChamados = call('listarChamados');
export const criarChamado = call('criarChamado');
export const atualizarChamado = call('atualizarChamado');
export const excluirChamado = call('excluirChamado');
