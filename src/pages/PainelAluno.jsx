import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { CURSOS } from '../config.js';
import { resumoPlano } from '../plano/progresso.js';
import { Barra } from './PainelProfessor.jsx';

export default function PainelAluno({ usuario, abrirPlano }) {
  const [equipes, setEquipes] = useState(null);
  const [info, setInfo] = useState({});
  const [codigo, setCodigo] = useState('');
  const [turmaAchada, setTurmaAchada] = useState(null);
  const [nomeEmpresa, setNomeEmpresa] = useState('');
  const [msg, setMsg] = useState('');

  const carregar = async () => {
    const eqs = await store.equipesDoUsuario(usuario.uid);
    const i = {};
    await Promise.all(
      eqs.map(async (e) => {
        const [turma, plano] = await Promise.all([store.obterTurma(e.turmaId), store.obterPlano(e.id)]);
        i[e.id] = { turma, plano };
      }),
    );
    setInfo(i);
    setEquipes(eqs);
  };
  useEffect(() => {
    carregar();
  }, []);

  const usarCodigo = async () => {
    setMsg('');
    setTurmaAchada(null);
    const c = codigo.trim().toUpperCase();
    if (c.startsWith('T-')) {
      const t = await store.buscarTurmaPorCodigo(c);
      if (!t) return setMsg('Turma não encontrada. Confira o código com o professor.');
      setTurmaAchada(t);
    } else if (c.startsWith('E-')) {
      const e = await store.buscarEquipePorCodigo(c);
      if (!e) return setMsg('Equipe não encontrada. Confira o código com o colega.');
      await store.entrarEquipe(e.id, usuario);
      setCodigo('');
      setMsg(`Você entrou na equipe ${e.nomeEmpresa}.`);
      carregar();
    } else {
      setMsg('Códigos de turma começam com T- e códigos de equipe com E-.');
    }
  };

  const criarEmpresa = async () => {
    if (!nomeEmpresa.trim()) return;
    const e = await store.criarEquipe(turmaAchada.id, nomeEmpresa.trim(), usuario);
    setTurmaAchada(null);
    setNomeEmpresa('');
    setCodigo('');
    setMsg(`Empresa criada! Passe o código ${e.codigo} para o seu colega de equipe.`);
    carregar();
  };

  return (
    <div className="painel-aluno">
      <h2>Meus planos de negócio</h2>
      {equipes === null ? (
        <p>Carregando…</p>
      ) : (
        <div className="cards">
          {equipes.map((e) => {
            const { turma, plano } = info[e.id] || {};
            const r = resumoPlano(plano, turma?.curso);
            return (
              <div className="card-equipe" key={e.id} onClick={() => abrirPlano(e.id)}>
                <h3>{e.nomeEmpresa}</h3>
                <p className="mini">
                  {turma?.nome} · {turma ? (CURSOS[turma.curso] || CURSOS.POSMEDIO).nome : ''}
                </p>
                <p className="mini">Equipe: {e.membros.map((m) => m.nome).join(', ')}</p>
                <p className="mini">
                  Código da equipe: <code>{e.codigo}</code>
                </p>
                <Barra v={r.geral} />
                <button className="pri">Abrir plano</button>
              </div>
            );
          })}
          {!equipes.length && <p className="vazio">Você ainda não está em nenhuma equipe.</p>}
        </div>
      )}

      <div className="entrar-codigo">
        <h3>Entrar com código</h3>
        <p className="mini">
          Use o <strong>código da turma</strong> (T-…) para criar a empresa da sua equipe, ou o <strong>código da equipe</strong>{' '}
          (E-…) que o colega passou para entrar nela.
        </p>
        <div className="form-inline">
          <input placeholder="T-XXXXX ou E-XXXXX" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
          <button className="pri" onClick={usarCodigo}>
            Continuar
          </button>
        </div>
        {turmaAchada && (
          <div className="form-inline destaque">
            <span>
              Turma <strong>{turmaAchada.nome}</strong> — nome da empresa:
            </span>
            <input value={nomeEmpresa} onChange={(e) => setNomeEmpresa(e.target.value)} placeholder="Nome da empresa" />
            <button className="pri" onClick={criarEmpresa}>
              Criar empresa
            </button>
          </div>
        )}
        {msg && <p className="aviso">{msg}</p>}
      </div>
    </div>
  );
}
