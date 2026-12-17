import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { CURSOS } from '../config.js';
import { resumoPlano } from '../plano/progresso.js';
import { Barra } from './PainelProfessor.jsx';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';

export default function PainelAluno({ usuario, abrirPlano }) {
  const [equipes, setEquipes] = useState(null);
  const [info, setInfo] = useState({});
  const [codigo, setCodigo] = useState('');
  const [msg, setMsg] = useState('');
  // fluxo: { etapa: 'matricula' | 'empresa', turma, equipe?, aluno? }
  const [fluxo, setFluxo] = useState(null);
  const [matricula, setMatricula] = useState('');
  const [achado, setAchado] = useState(null);
  const [nomeEmpresa, setNomeEmpresa] = useState('');
  const [prof, setProf] = useState({ aberto: false, matricula: '', msg: '' });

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

  // garante que o aluno está identificado pela matrícula na turma (quando a turma tem lista)
  const seguir = async (turma, equipe) => {
    let aluno = null;
    if (turma.totalAlunos > 0) {
      aluno = await store.meuVinculoAluno(turma.id, usuario.uid);
      if (!aluno) {
        setMatricula('');
        setAchado(null);
        return setFluxo({ etapa: 'matricula', turma, equipe });
      }
    }
    concluir(turma, equipe, aluno);
  };

  const concluir = async (turma, equipe, aluno) => {
    const eu = aluno ? { ...usuario, nome: aluno.nome, matricula: aluno.matricula } : usuario;
    if (equipe) {
      if (equipe.turmaId !== turma.id) return setMsg('Esta equipe é de outra turma.');
      await store.entrarEquipe(equipe.id, eu);
      setFluxo(null);
      setCodigo('');
      setMsg(`Você entrou na equipe ${equipe.nomeEmpresa}.`);
      carregar();
    } else {
      setFluxo({ etapa: 'empresa', turma, aluno, eu });
    }
  };

  const usarCodigo = async () => {
    setMsg('');
    setFluxo(null);
    const c = codigo.trim().toUpperCase();
    try {
      if (c.startsWith('T-')) {
        const t = await store.buscarTurmaPorCodigo(c);
        if (!t) return setMsg('Turma não encontrada. Confira o código com o professor.');
        await seguir(t, null);
      } else if (c.startsWith('E-')) {
        const e = await store.buscarEquipePorCodigo(c);
        if (!e) return setMsg('Equipe não encontrada. Confira o código com o colega.');
        if (e.membrosUids.includes(usuario.uid)) return setMsg('Você já faz parte desta equipe.');
        const t = await store.obterTurma(e.turmaId);
        await seguir(t, e);
      } else {
        setMsg('Códigos de turma começam com T- e códigos de equipe com E-.');
      }
    } catch (e) {
      setMsg('Erro: ' + e.message);
    }
  };

  const procurarMatricula = async () => {
    setMsg('');
    const a = await store.buscarAluno(fluxo.turma.id, matricula);
    if (!a) return setMsg('Matrícula não encontrada nesta turma. Confira no boletim ou com o professor.');
    if (a.uid && a.uid !== usuario.uid) return setMsg('Esta matrícula já está vinculada a outra conta Google. Procure o professor.');
    setAchado(a);
  };
  const confirmarMatricula = async () => {
    try {
      const a = await store.vincularAluno(fluxo.turma.id, achado.matricula, usuario);
      await concluir(fluxo.turma, fluxo.equipe, a);
    } catch (e) {
      setMsg(e.message);
    }
  };

  const criarEmpresa = async () => {
    if (!nomeEmpresa.trim()) return;
    const e = await store.criarEquipe(fluxo.turma.id, nomeEmpresa.trim(), fluxo.eu);
    setFluxo(null);
    setNomeEmpresa('');
    setCodigo('');
    setMsg(`Empresa criada! Passe o código ${e.codigo} para o seu colega de equipe.`);
    carregar();
  };

  const vincularProfessor = async () => {
    try {
      await store.vincularServidor(prof.matricula, usuario);
      await store.recarregarUsuario();
    } catch (e) {
      setProf({ ...prof, msg: e.message });
    }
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
                <p className="mini">{turma?.nome} · {turma ? (CURSOS[turma.curso] || CURSOS.POSMEDIO).nome : ''}</p>
                <p className="mini">Equipe: {e.membros.map((m) => m.nome).join(', ')}</p>
                <p className="mini">Código da equipe: <code>{e.codigo}</code></p>
                <Barra v={r.geral} />
                <button className="pri">Abrir plano</button>
              </div>
            );
          })}
          {!equipes.length && <p className="vazio">Você ainda não está em nenhuma equipe.</p>}
        </div>
      )}

      <div className="entrar-codigo">
        <h3>Entrar com código <Ajuda id="A1" /> <Ajuda id="A2" /></h3>
        <p className="mini">
          Use o <strong>código da turma</strong> (T-…) para criar a empresa da sua equipe, ou o <strong>código da equipe</strong> (E-…)
          que o colega passou para entrar nela.
        </p>
        <div className="form-inline">
          <input placeholder="T-XXXXX ou E-XXXXX" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
          <button className="pri" onClick={usarCodigo}>Continuar</button>
        </div>

        {fluxo?.etapa === 'matricula' && (
          <div className="destaque bloco">
            <p>
              Turma <strong>{fluxo.turma.nome}</strong>. Para continuar, informe a sua <strong>matrícula</strong> (a mesma do
              Professor Online / boletim):
            </p>
            <div className="form-inline">
              <input inputMode="numeric" placeholder="Sua matrícula" value={matricula} onChange={(e) => { setMatricula(e.target.value.replace(/\D/g, '')); setAchado(null); }} />
              <button className="sec" onClick={procurarMatricula}>Procurar</button>
            </div>
            {achado && (
              <div className="form-inline" style={{ marginTop: 10 }}>
                <span>Você é <strong>{achado.nome}</strong>?</span>
                <button className="pri" onClick={confirmarMatricula}>Sim, sou eu</button>
                <button className="sec" onClick={() => setAchado(null)}>Não</button>
              </div>
            )}
          </div>
        )}

        {fluxo?.etapa === 'empresa' && (
          <div className="form-inline destaque">
            <span>Turma <strong>{fluxo.turma.nome}</strong> — nome da empresa:</span>
            <input value={nomeEmpresa} onChange={(e) => setNomeEmpresa(e.target.value)} placeholder="Nome da empresa" />
            <button className="pri" onClick={criarEmpresa}>Criar empresa</button>
          </div>
        )}
        {msg && <p className="aviso">{msg}</p>}
      </div>

      <div className="entrar-codigo prof-box">
        {!prof.aberto ? (
          <button className="link" onClick={() => setProf({ ...prof, aberto: true })}>
            Sou professor(a) ou coordenador(a): vincular minha matrícula
          </button>
        ) : (
          <>
            <h3>Acesso de professor <Ajuda id="P1" /></h3>
            <p className="mini">Informe a matrícula cadastrada pela administração. A sua conta Google ({usuario.email}) ficará vinculada a ela.</p>
            <div className="form-inline">
              <input inputMode="numeric" placeholder="Matrícula de servidor" value={prof.matricula} onChange={(e) => setProf({ ...prof, matricula: e.target.value.replace(/\s/g, ''), msg: '' })} />
              <button className="pri" onClick={vincularProfessor}>Vincular</button>
              <button className="sec" onClick={() => setProf({ aberto: false, matricula: '', msg: '' })}>Cancelar</button>
            </div>
            {prof.msg && <p className="erro">{prof.msg}</p>}
          </>
        )}
      </div>
    </div>
  );
}
