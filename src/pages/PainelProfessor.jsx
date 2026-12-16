import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { CURSOS, DISCIPLINAS } from '../config.js';
import { resumoPlano, pct } from '../plano/progresso.js';
import { dataHora } from '../format.js';

export function useDisciplinaProfessor() {
  const [disc, setDisc] = useState(() => {
    try {
      return localStorage.getItem('pn-disciplina') || 'TODAS';
    } catch (e) {
      return 'TODAS';
    }
  });
  const set = (v) => {
    setDisc(v);
    try {
      localStorage.setItem('pn-disciplina', v);
    } catch (e) {}
  };
  return [disc, set];
}

export default function PainelProfessor({ abrirPlano }) {
  const [turmas, setTurmas] = useState([]);
  const [turmaId, setTurmaId] = useState(null);
  const [equipes, setEquipes] = useState([]);
  const [planos, setPlanos] = useState({});
  const [nova, setNova] = useState({ nome: '', curso: 'POSMEDIO', ano: String(new Date().getFullYear() + 1) });
  const [novaEquipe, setNovaEquipe] = useState('');
  const [disc, setDisc] = useDisciplinaProfessor();

  const carregarTurmas = async () => {
    const t = await store.listarTurmas();
    setTurmas(t);
    if (!turmaId && t.length) setTurmaId(t[0].id);
  };
  useEffect(() => {
    carregarTurmas();
  }, []);

  const carregarEquipes = async (id) => {
    if (!id) return;
    const eqs = await store.listarEquipes(id);
    setEquipes(eqs);
    const ps = {};
    await Promise.all(eqs.map(async (e) => (ps[e.id] = await store.obterPlano(e.id))));
    setPlanos(ps);
  };
  useEffect(() => {
    carregarEquipes(turmaId);
  }, [turmaId]);

  const turma = turmas.find((t) => t.id === turmaId);
  const discsCurso = turma ? (CURSOS[turma.curso] || CURSOS.POSMEDIO).disciplinas : [];
  const discsVisiveis = disc === 'TODAS' ? discsCurso : discsCurso.filter((d) => d === disc);

  const criar = async () => {
    if (!nova.nome.trim()) return;
    const t = await store.criarTurma({ ...nova, nome: nova.nome.trim() });
    setNova({ ...nova, nome: '' });
    await carregarTurmas();
    setTurmaId(t.id);
  };
  const excluir = async () => {
    if (!turma || !confirm(`Excluir a turma ${turma.nome} e todas as suas equipes e planos? Não é possível desfazer.`)) return;
    await store.excluirTurma(turma.id);
    setTurmaId(null);
    setEquipes([]);
    const t = await store.listarTurmas();
    setTurmas(t);
    if (t.length) setTurmaId(t[0].id);
  };
  const criarEquipe = async () => {
    if (!novaEquipe.trim() || !turma) return;
    await store.criarEquipe(turma.id, novaEquipe.trim(), null);
    setNovaEquipe('');
    carregarEquipes(turma.id);
  };
  const excluirEquipe = async (e) => {
    if (!confirm(`Excluir a equipe ${e.nomeEmpresa} e o seu plano? Não é possível desfazer.`)) return;
    await store.excluirEquipe(e.id);
    carregarEquipes(turma.id);
  };

  return (
    <div className="painel">
      <aside className="lateral">
        <h3>Turmas</h3>
        <ul className="lista-turmas">
          {turmas.map((t) => (
            <li key={t.id} className={t.id === turmaId ? 'ativo' : ''} onClick={() => setTurmaId(t.id)}>
              <strong>{t.nome}</strong>
              <span>{t.curso === 'EMIEP' ? 'EMIEP' : 'Pós-médio'} · {t.ano}</span>
            </li>
          ))}
          {!turmas.length && <li className="vazio">Nenhuma turma.</li>}
        </ul>
        <div className="form-mini">
          <h4>Nova turma</h4>
          <input placeholder="Ex.: ADM 202" value={nova.nome} onChange={(e) => setNova({ ...nova, nome: e.target.value })} />
          <select value={nova.curso} onChange={(e) => setNova({ ...nova, curso: e.target.value })}>
            {Object.entries(CURSOS).map(([k, c]) => (
              <option key={k} value={k}>
                {c.nome}
              </option>
            ))}
          </select>
          <input placeholder="Ano" value={nova.ano} onChange={(e) => setNova({ ...nova, ano: e.target.value })} />
          <button className="pri" onClick={criar}>
            Criar turma
          </button>
        </div>
      </aside>

      <section className="conteudo">
        {!turma ? (
          <div className="vazio-grande">Crie uma turma para começar.</div>
        ) : (
          <>
            <div className="cab-turma">
              <div>
                <h2>{turma.nome}</h2>
                <p className="sub">
                  {(CURSOS[turma.curso] || CURSOS.POSMEDIO).nome} · {turma.ano}
                </p>
              </div>
              <div className="codigo-box">
                <span>Código da turma para os alunos</span>
                <code>{turma.codigo}</code>
              </div>
            </div>

            <div className="barra-filtro">
              <label>
                Minha disciplina:{' '}
                <select value={disc} onChange={(e) => setDisc(e.target.value)}>
                  <option value="TODAS">Todas</option>
                  {discsCurso
                    .filter((d) => d !== 'GERAL')
                    .map((d) => (
                      <option key={d} value={d}>
                        {DISCIPLINAS[d].nome}
                      </option>
                    ))}
                </select>
              </label>
              <span className="dica">Os alunos entram com o código da turma, criam a empresa e convidam o colega pelo código da equipe.</span>
            </div>

            <div className="tabela-wrap">
              <table className="tabela equipes">
                <thead>
                  <tr>
                    <th>Empresa / equipe</th>
                    <th>Integrantes</th>
                    <th>Geral</th>
                    {discsVisiveis.map((d) => (
                      <th key={d} title={DISCIPLINAS[d].nome} style={{ color: DISCIPLINAS[d].cor }}>
                        {DISCIPLINAS[d].sigla}
                      </th>
                    ))}
                    <th>A revisar</th>
                    <th>Atualizado</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {equipes.map((e) => {
                    const p = planos[e.id];
                    const r = resumoPlano(p, turma.curso);
                    const pend = discsVisiveis.reduce((s, d) => s + (r.porDisc[d]?.enviado || 0), 0);
                    return (
                      <tr key={e.id}>
                        <td>
                          <strong>{e.nomeEmpresa}</strong>
                          <div className="mini">
                            código <code>{e.codigo}</code>
                          </div>
                        </td>
                        <td className="mini">{e.membros.map((m) => m.nome).join(', ') || '—'}</td>
                        <td>
                          <Barra v={r.geral} />
                        </td>
                        {discsVisiveis.map((d) => (
                          <td key={d}>
                            <Barra v={r.porDisc[d]?.pct} cor={DISCIPLINAS[d].cor} />
                            <div className="mini">
                              {r.porDisc[d]?.aprovado ? `✓${r.porDisc[d].aprovado} ` : ''}
                              {r.porDisc[d]?.revisar ? `↺${r.porDisc[d].revisar}` : ''}
                            </div>
                          </td>
                        ))}
                        <td>{pend ? <span className="pendente">{pend}</span> : '—'}</td>
                        <td className="mini">{dataHora(p?.atualizadoEm)}</td>
                        <td className="acoes">
                          <button className="pri" onClick={() => abrirPlano(e.id)}>
                            Abrir
                          </button>
                          <button className="icone" title="Excluir equipe" onClick={() => excluirEquipe(e)}>
                            ×
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!equipes.length && (
                    <tr>
                      <td colSpan={7 + discsVisiveis.length} className="vazio">
                        Nenhuma equipe cadastrada ainda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="rodape-turma">
              <div className="form-inline">
                <input placeholder="Cadastrar equipe pelo professor (nome da empresa)" value={novaEquipe} onChange={(e) => setNovaEquipe(e.target.value)} />
                <button className="sec" onClick={criarEquipe}>
                  Adicionar equipe
                </button>
              </div>
              <button className="perigo" onClick={excluir}>
                Excluir turma
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export function Barra({ v = 0, cor = '#1d4ed8' }) {
  return (
    <div className="barra" title={pct(v)}>
      <div style={{ width: pct(v), background: cor }} />
      <span>{pct(v)}</span>
    </div>
  );
}
