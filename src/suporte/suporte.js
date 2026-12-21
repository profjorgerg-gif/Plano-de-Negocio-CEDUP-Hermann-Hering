// =====================================================================
// SUPORTE — chamados com protocolo, mensagens e situação.
// Adaptado da Central de Suporte da Plataforma do Plano Financeiro (PPF),
// em cópia independente (os sistemas não se comunicam).
//   pedagogico: equipe (alunos) ↔ professores da disciplina, nos dois sentidos
//   sistema:    aluno ou professor → administrador do sistema
// =====================================================================

export const STATUS = {
  Aberto: { tom: 'amarelo', ajuda: 'aguardando o atendimento' },
  Respondido: { tom: 'azul', ajuda: 'aguardando quem abriu o chamado' },
  'Em análise': { tom: 'roxo', ajuda: 'o administrador está verificando' },
  'Encaminhado para desenvolvimento': { tom: 'roxo', ajuda: 'entrou na lista de correções e melhorias' },
  Resolvido: { tom: 'verde', ajuda: 'encerrado (pode ser reaberto por 7 dias)' },
};
export const FILTROS = ['Todos', 'Pendentes comigo', 'Abertos', 'Respondidos', 'Em análise', 'Resolvidos'];
export const CATEGORIAS_SISTEMA = ['Erro na plataforma', 'Dúvida de uso', 'Acesso e login', 'Sugestão de melhoria'];
export const DIAS_REABRIR = 7;

export function gerarProtocolo() {
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, '0');
  return `PNICHH-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

const ehAdmin = (u) => u?.papel === 'professor' && u?.tipo === 'Administrador';

// Quem abriu o chamado (ou a equipe dele) é o "requerente"; o outro lado atende.
export function souRequerente(c, u) {
  if (c.tipo === 'sistema') return c.autorUid === u.uid;
  return c.autorPapel === 'aluno' ? u.papel === 'aluno' : u.papel === 'professor';
}
export const encerrado = (c) => c.status === 'Resolvido';
export const podeReabrir = (c, u) => encerrado(c) && souRequerente(c, u) && c.reabrivelAte && new Date(c.reabrivelAte) > new Date();

// O chamado "pede ação" de mim: a última mensagem não é minha e eu sou o lado que deve responder.
export function pendenteComigo(c, u) {
  if (encerrado(c)) return false;
  const req = souRequerente(c, u);
  if (c.tipo === 'sistema') return ehAdmin(u) && !req ? ['Aberto', 'Em análise'].includes(c.status) : req && c.status === 'Respondido';
  return req ? c.status === 'Respondido' : c.status === 'Aberto';
}
export const naoLido = (c, u) => c.ultimaPor !== u.uid && (!c.lidoPor?.[u.uid] || c.lidoPor[u.uid] < c.ultimaEm);

// Chamados que interessam a este usuário (para a lista e para o aviso no menu).
export function relevante(c, u) {
  if (c.tipo === 'sistema') return ehAdmin(u) || c.autorUid === u.uid;
  if (u.papel !== 'professor') return true;
  if (c.autorUid === u.uid || u.tipo === 'Coordenador' || ehAdmin(u)) return true;
  const ds = u.disciplinas || [];
  return !ds.length || c.disciplina === 'GERAL' || ds.includes(c.disciplina);
}
export const precisaAtencao = (c, u) => relevante(c, u) && (naoLido(c, u) || pendenteComigo(c, u));

export function filtrar(lista, filtro, u) {
  if (filtro === 'Pendentes comigo') return lista.filter((c) => pendenteComigo(c, u));
  if (filtro === 'Abertos') return lista.filter((c) => c.status === 'Aberto');
  if (filtro === 'Respondidos') return lista.filter((c) => c.status === 'Respondido');
  if (filtro === 'Em análise') return lista.filter((c) => ['Em análise', 'Encaminhado para desenvolvimento'].includes(c.status));
  if (filtro === 'Resolvidos') return lista.filter((c) => encerrado(c));
  return lista;
}

export const dataHoraCurta = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
