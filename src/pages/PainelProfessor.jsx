import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { CURSOS, DISCIPLINAS, pode, cursoDe, ehSemestral, semestreAtual, periodoTurma } from '../config.js';
import { resumoPlano, pct } from '../plano/progresso.js';
import { dataHora } from '../format.js';
import ImportarLista from '../components/ImportarLista.jsx';
import { EXEMPLOS, dadosDoExemplo } from '../plano/segmentos.js';
import { exemploAuraGlow } from '../data/exemploAuraGlow.js';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';

export function useDisciplinaProfessor(usuario) {
  const [disc, setDisc] = useState(() => {
    try {
      const s = localStorage.getItem('pn-disciplina');
      if (s && DISCIPLINAS[s]) return s; // ignora valores antigos, como o extinto 'GERAL'
    } catch (e) {}
    return usuario?.disciplinas?.length === 1 && DISCIPLINAS[usuario.disciplinas[0]] ? usuario.disciplinas[0] : 'TODAS';
  });
  const set = (v) => {
    setDisc(v);
    try {
      localStorage.setItem('pn-disciplina', v);
    } catch (e) {}
  };
  return [disc, set];
}

export default function PainelProfessor({ usuario, abrirPlano }) {
  const [turmas, setTurmas] = useState([]);
  const [turmaId, setTurmaId] = useState(null);
  const [aba, setAba] = useState('equipes');
  const [equipes, setEquipes] = useState([]);
  const [planos, setPlanos] = useState({});
  const [alunos, setAlunos] = useState([]);
  const [nova, setNova] = useState({ nome: '', curso: 'POSMEDIO', ano: String(new Date().getFullYear()), semestre: semestreAtual() });
  const [filtroCurso, setFiltroCurso] = useState('');
  const [novaEquipe, setNovaEquipe] = useState('');
  const [importar, setImportar] = useState(null); // null | 'nova' | 'atualizar'
  const [msg, setMsg] = useState('');
  const [disc, setDisc] = useDisciplinaProfessor(usuario);

  const carregarTurmas = async (selecionar) => {
    const t = await store.listarTurmas();
    setTurmas(t);
    if (selecionar) setTurmaId(selecionar);
    else if (!turmaId && t.length) setTurmaId(t[0].id);
  };
  useEffect(() => {
    carregarTurmas();
  }, []);

  const carregarTurma = async (id) => {
    if (!id) return;
    const [eqs, als] = await Promise.all([store.listarEquipes(id), store.listarAlunos(id).catch(() => [])]);
    setEquipes(eqs);
    setAlunos(als);
    const ps = {};
    await Promise.all(eqs.map(async (e) => (ps[e.id] = await store.obterPlano(e.id))));
    setPlanos(ps);
  };
  useEffect(() => {
    setMsg('');
    carregarTurma(turmaId);
  }, [turmaId]);

  const turma = turmas.find((t) => t.id === turmaId);
  const discsCurso = turma ? (CURSOS[turma.curso] || CURSOS.POSMEDIO).disciplinas : [];
  const discsVisiveis = disc === 'TODAS' ? discsCurso : discsCurso.filter((d) => d === disc);

  const criar = async () => {
    if (!nova.nome.trim()) return;
    const t = await store.criarTurma({ ...nova, nome: nova.nome.trim(), semestre: ehSemestral(nova) ? nova.semestre : '' });
    setNova({ ...nova, nome: '' });
    await carregarTurmas(t.id);
  };
  const concluirImportacao = async ({ turma: dadosTurma, alunos: lista }) => {
    if (importar === 'nova') {
      const t = await store.criarTurma(dadosTurma);
      await store.importarAlunos(t.id, lista);
      setImportar(null);
      await carregarTurmas(t.id);
      setAba('alunos');
    } else {
      const total = await store.importarAlunos(turma.id, lista);
      setImportar(null);
      setMsg(`Lista atualizada: ${total} alunos na turma.`);
      await carregarTurmas(turma.id);
      carregarTurma(turma.id);
    }
  };
  const criarExemplo = async () => {
    if (!confirm('Criar a turma "Exemplo — Aura Glow" com o plano de exemplo preenchido?')) return;
    const t = await store.criarTurma({ nome: 'Exemplo — Aura Glow', curso: 'POSMEDIO', ano: String(new Date().getFullYear()), semestre: semestreAtual(), descricao: 'TURMA DE EXEMPLO PARA DEMONSTRAÇÃO' });
    await store.criarEquipe(t.id, 'Aura Glow', null, exemploAuraGlow);
    await carregarTurmas(t.id);
  };
  const excluir = async () => {
    if (!turma || !confirm(`Excluir a turma ${turma.nome} com todos os alunos, equipes e planos? Não é possível desfazer.`)) return;
    await store.excluirTurma(turma.id);
    setTurmaId(null);
    setEquipes([]);
    const t = await store.listarTurmas();
    setTurmas(t);
    if (t.length) setTurmaId(t[0].id);
  };
  const criarDemo = async (seg) => {
    const d = dadosDoExemplo(seg);
    if (!d || !turma) return;
    const nome = EXEMPLOS[seg].nome;
    await store.criarEquipe(turma.id, nome, null, { ...d, capa: { nomeEmpresa: nome.toUpperCase() }, identificacao: { nomeFantasia: nome, segmento: seg } });
    await carregarTurma(turma.id);
    setMsg(`Equipe de demonstração "${nome}" criada com o plano financeiro do segmento ${seg} preenchido.`);
  };
  const criarEquipe = async () => {
    if (!novaEquipe.trim() || !turma) return;
    await store.criarEquipe(turma.id, novaEquipe.trim(), null);
    setNovaEquipe('');
    carregarTurma(turma.id);
  };
  const excluirEquipe = async (e) => {
    if (!confirm(`Excluir a equipe ${e.nomeEmpresa} e o seu plano? Não é possível desfazer.`)) return;
    await store.excluirEquipe(e.id);
    carregarTurma(turma.id);
  };
  const desvincular = async (a) => {
    if (!confirm(`Desvincular a conta ${a.emailVinculado} do aluno ${a.nome}?`)) return;
    await store.desvincularAluno(turma.id, a.matricula);
    carregarTurma(turma.id);
  };
  const removerAluno = async (a) => {
    if (!confirm(`Remover ${a.nome} da lista desta turma?`)) return;
    await store.removerAluno(turma.id, a.matricula);
    carregarTurmas(turma.id);
    carregarTurma(turma.id);
  };
  const equipeDoAluno = (a) => equipes.find((e) => (a.uid && e.membrosUids.includes(a.uid)) || e.membros.some((m) => m.matricula === a.matricula));

  return (
    <div className="painel">
      <aside className="lateral">
        <h3>Turmas <Ajuda id="P2" /></h3>
        {new Set(turmas.map((t) => t.curso || 'POSMEDIO')).size > 1 && (
          <select className="filtro-curso" value={filtroCurso} onChange={(e) => setFiltroCurso(e.target.value)}>
            <option value="">Todos os cursos</option>
            {Object.entries(CURSOS).map(([k, c]) => <option key={k} value={k}>{c.curto} ({c.turno.toLowerCase()}, {c.periodicidade})</option>)}
          </select>
        )}
        <ul className="lista-turmas">
          {turmas.filter((t) => !filtroCurso || (t.curso || 'POSMEDIO') === filtroCurso).map((t) => (
            <li key={t.id} className={t.id === turmaId ? 'ativo' : ''} onClick={() => setTurmaId(t.id)}>
              <strong>{t.nome}</strong>
              <span>
                <em className={'tag-curso ' + (t.curso || 'POSMEDIO')}>{cursoDe(t).curto}</em> {periodoTurma(t)}
                {t.totalAlunos ? ` · ${t.totalAlunos} alunos` : ''}
              </span>
            </li>
          ))}
          {!turmas.length && <li className="vazio">Nenhuma turma.</li>}
        </ul>
        {pode(usuario, 'gerirTurmas') && (
          <>
            <button className="pri largo" onClick={() => setImportar('nova')}>
              Nova turma pela lista da SED (PDF)
            </button>
            <details className="form-mini">
              <summary>Criar turma sem lista</summary>
              <input placeholder="Ex.: ADM 202" value={nova.nome} onChange={(e) => setNova({ ...nova, nome: e.target.value })} />
              <select value={nova.curso} onChange={(e) => setNova({ ...nova, curso: e.target.value })}>
                {Object.entries(CURSOS).map(([k, c]) => (
                  <option key={k} value={k}>{c.nome}</option>
                ))}
              </select>
              <div className="linha-2">
                <input placeholder="Ano" value={nova.ano} onChange={(e) => setNova({ ...nova, ano: e.target.value })} />
                {ehSemestral(nova) && (
                  <select value={nova.semestre} onChange={(e) => setNova({ ...nova, semestre: e.target.value })}>
                    <option value="1">1º semestre</option>
                    <option value="2">2º semestre</option>
                  </select>
                )}
              </div>
              <p className="mini">{cursoDe(nova).curto}: turno {cursoDe(nova).turno.toLowerCase()}, projeto {cursoDe(nova).periodicidade}.</p>
              <button className="sec" onClick={criar}>Criar turma</button>
            </details>
            {usuario.tipo === 'Administrador' && !turmas.some((t) => t.nome === 'Exemplo — Aura Glow') && (
              <button className="link" onClick={criarExemplo}>+ Criar turma de exemplo (Aura Glow)</button>
            )}
          </>
        )}
      </aside>

      <section className="conteudo">
        {!turma ? (
          <div className="vazio-grande">Crie uma turma para começar: envie o PDF "Estudantes da Turma" da SED.</div>
        ) : (
          <>
            <div className="cab-turma">
              <div>
                <h2>{turma.nome}</h2>
                <p className="sub">
                  {cursoDe(turma).nome} · {ehSemestral(turma) ? `${turma.semestre || '1'}º semestre de ${turma.ano}` : `anual, ${turma.ano}`}
                  {turma.codigoSED && ` · SED ${turma.codigoSED}`}
                  {turma.descricao && ` — ${turma.descricao}`}
                </p>
              </div>
              <div className="codigo-box">
                <span>Código da turma para os alunos</span>
                <code>{turma.codigo}</code>
              </div>
            </div>

            <div className="abas">
              <button className={aba === 'equipes' ? 'ativa' : ''} onClick={() => setAba('equipes')}>Equipes ({equipes.length})</button>
              <button className={aba === 'alunos' ? 'ativa' : ''} onClick={() => setAba('alunos')}>
                Alunos ({alunos.length}) · {alunos.filter((a) => a.uid).length} com acesso
              </button>
            </div>
            {msg && <p className="aviso">{msg}</p>}

            {aba === 'equipes' && (
              <>
                <div className="barra-filtro">
                  <label>
                    Minha disciplina:{' '}
                    <select value={disc} onChange={(e) => setDisc(e.target.value)}>
                      <option value="TODAS">Todas</option>
                      {discsCurso.filter((d) => d !== 'GERAL').map((d) => (
                        <option key={d} value={d}>{DISCIPLINAS[d].nome}</option>
                      ))}
                    </select>
                  </label>
                  <span className="dica">Os alunos entram com o código da turma e a matrícula, criam a empresa e convidam o colega pelo código da equipe.</span>
                  <Ajuda id="P4" rotulo="Como acompanhar" />
                </div>

                <div className="tabela-wrap">
                  <table className="tabela equipes">
                    <thead>
                      <tr>
                        <th>Empresa / equipe</th>
                        <th>Integrantes</th>
                        <th>Geral</th>
                        {discsVisiveis.map((d) => (
                          <th key={d} title={DISCIPLINAS[d].nome} style={{ color: DISCIPLINAS[d].cor }}>{DISCIPLINAS[d].sigla}</th>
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
                              <div className="mini">código <code>{e.codigo}</code></div>
                            </td>
                            <td className="mini">{e.membros.map((m) => m.nome).join(', ') || '—'}</td>
                            <td><Barra v={r.geral} /></td>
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
                              <button className="pri" onClick={() => abrirPlano(e.id)}>Abrir</button>
                              {pode(usuario, 'excluirTurma') && (
                                <button className="icone" title="Excluir equipe" onClick={() => excluirEquipe(e)}>×</button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {!equipes.length && (
                        <tr><td colSpan={7 + discsVisiveis.length} className="vazio">Nenhuma equipe cadastrada ainda.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="rodape-turma">
                  <div className="form-inline">
                    <input placeholder="Cadastrar equipe pelo professor (nome da empresa)" value={novaEquipe} onChange={(e) => setNovaEquipe(e.target.value)} />
                    <button className="sec" onClick={criarEquipe}>Adicionar equipe</button>
                  </div>
                  {/EXEMPLO|DEMONSTRA/i.test(turma.descricao || '') && (
                    <select className="demo-seg" value="" onChange={(e) => e.target.value && criarDemo(e.target.value)}>
                      <option value="">+ Equipe de demonstração por segmento…</option>
                      {Object.entries(EXEMPLOS).map(([k, x]) => <option key={k} value={k}>{x.nome} ({k})</option>)}
                    </select>
                  )}
                  {pode(usuario, 'excluirTurma') && <button className="perigo" onClick={excluir}>Excluir turma</button>}
                </div>
              </>
            )}

            {aba === 'alunos' && (
              <>
                <div className="barra-filtro">
                  {pode(usuario, 'gerirTurmas') && (
                    <button className="sec" onClick={() => setImportar('atualizar')}>Atualizar lista pela SED (PDF)</button>
                  )}
                  <span className="dica">O aluno se identifica pela matrícula no primeiro acesso; a conta Google fica vinculada ao nome oficial.</span>
                  <Ajuda id="P3" />
                </div>
                <div className="tabela-wrap">
                  <table className="tabela">
                    <thead>
                      <tr><th>Nº</th><th>Aluno</th><th>Matrícula</th><th>Enturmação</th><th>Conta Google</th><th>Equipe</th><th /></tr>
                    </thead>
                    <tbody>
                      {alunos.map((a, i) => {
                        const eq = equipeDoAluno(a);
                        return (
                          <tr key={a.matricula}>
                            <td>{i + 1}</td>
                            <td><strong>{a.nome}</strong></td>
                            <td>{a.matricula}</td>
                            <td className="mini">{a.enturmacao}</td>
                            <td className="mini">{a.emailVinculado || <em>sem acesso ainda</em>}</td>
                            <td className="mini">{eq ? eq.nomeEmpresa : '—'}</td>
                            <td className="acoes">
                              {a.uid && <button className="mini-btn" onClick={() => desvincular(a)}>Desvincular</button>}
                              {pode(usuario, 'gerirTurmas') && <button className="mini-btn excluir" onClick={() => removerAluno(a)}>Remover</button>}
                            </td>
                          </tr>
                        );
                      })}
                      {!alunos.length && (
                        <tr><td colSpan={7} className="vazio">Nenhum aluno na lista. Use "Atualizar lista pela SED (PDF)".</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </section>

      {importar && (
        <ImportarLista turma={importar === 'atualizar' ? turma : null} fechar={() => setImportar(null)} concluir={concluirImportacao} />
      )}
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
