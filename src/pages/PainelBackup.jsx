import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { CURSOS, DISCIPLINAS, pode } from '../config.js';
import { resumoPlano, secoesDoCurso, pct } from '../plano/progresso.js';
import { dataHora } from '../format.js';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';

const VERSAO = 1;
const carimbo = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}h${p(d.getMinutes())}m`;
};
const limpar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
function baixar(nome, conteudo, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const json = (tipo, dados) => JSON.stringify({ sistema: 'plano-negocio-cedup', tipo, versao: VERSAO, geradoEm: new Date().toISOString(), ...dados }, null, 1);
async function lerArquivo(f) {
  const obj = JSON.parse(await f.text());
  if (obj.sistema !== 'plano-negocio-cedup') throw new Error('Este arquivo não é um backup da Plataforma do Plano de Negócio.');
  return obj;
}

// Planilha (CSV com ";" e acentos, abre direto no Excel)
function planilhaResultados(dados) {
  const discs = Object.keys(DISCIPLINAS);
  const cab = ['Turma', 'Curso', 'Ano', 'Empresa', 'Código da equipe', 'Integrantes', 'Matrículas', 'Progresso geral',
    ...discs.map((d) => DISCIPLINAS[d].sigla + ' %'), 'Seções aprovadas', 'Aguardando revisão', 'Revisar', 'Total de seções', 'Atualizado em'];
  const linhas = [cab];
  dados.equipes.forEach((e) => {
    const t = dados.turmas.find((x) => x.id === e.turmaId) || {};
    const p = dados.planos[e.id] || {};
    const r = resumoPlano(p, t.curso);
    const secoes = secoesDoCurso(t.curso);
    const st = (s) => secoes.filter((x) => (p.status || {})[x.id] === s).length;
    linhas.push([
      t.nome, (CURSOS[t.curso] || CURSOS.POSMEDIO).nome, t.ano, e.nomeEmpresa, e.codigo,
      e.membros.map((m) => m.nome).join(', '), e.membros.map((m) => m.matricula || '').filter(Boolean).join(', '),
      pct(r.geral), ...discs.map((d) => (r.porDisc[d] ? pct(r.porDisc[d].pct) : '')),
      st('aprovado'), st('enviado'), st('revisar'), secoes.length, dataHora(p.atualizadoEm),
    ]);
  });
  const cel = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return '\uFEFF' + linhas.map((l) => l.map(cel).join(';')).join('\r\n');
}

// Resumo do ano letivo que fica no Histórico depois do encerramento
function resumoDoAno(dados) {
  return {
    turmas: dados.turmas.map((t) => ({
      nome: t.nome, curso: t.curso, ano: t.ano, codigoSED: t.codigoSED || '', alunos: (t.alunos || []).length,
      equipes: dados.equipes.filter((e) => e.turmaId === t.id).map((e) => {
        const p = dados.planos[e.id] || {};
        const secoes = secoesDoCurso(t.curso);
        return {
          empresa: e.nomeEmpresa,
          integrantes: e.membros.map((m) => m.nome),
          progresso: Math.round(resumoPlano(p, t.curso).geral * 100),
          aprovadas: secoes.filter((s) => (p.status || {})[s.id] === 'aprovado').length,
          secoes: secoes.length,
        };
      }),
    })),
  };
}

function Cartao({ titulo, children }) {
  return (
    <div className="bk-cartao">
      <h3>{titulo}</h3>
      {children}
    </div>
  );
}

function EntradaArquivo({ onArquivo, rotulo = 'Escolher arquivo' }) {
  const [nome, setNome] = useState('');
  return (
    <label className="bk-arquivo">
      <input type="file" accept=".json,application/json" onChange={(e) => { const f = e.target.files[0]; setNome(f?.name || ''); onArquivo(f || null); }} />
      <span className="bk-botao-arq">{rotulo}</span>
      <span className="bk-nome-arq">{nome || 'Nenhum arquivo escolhido'}</span>
    </label>
  );
}

// ------------------------------------------------------------ ALUNO
function BackupAluno({ usuario }) {
  const [equipes, setEquipes] = useState(null);
  const [arq, setArq] = useState({});
  const [msg, setMsg] = useState({});
  useEffect(() => {
    store.equipesDoUsuario(usuario.uid).then(setEquipes);
  }, []);

  const baixarPlano = async (e) => {
    const b = await store.exportarPlano(e.id);
    baixar(`backup-plano_${limpar(e.nomeEmpresa)}_${carimbo()}.json`, json('plano', b));
  };
  const restaurar = async (e) => {
    try {
      const b = await lerArquivo(arq[e.id]);
      if (b.tipo !== 'plano') throw new Error('Escolha um backup de plano (gerado nesta página).');
      if (b.equipe?.id !== e.id && !confirm(`Este backup é da empresa "${b.equipe?.nomeEmpresa}". Deseja mesmo colocá-lo no plano de ${e.nomeEmpresa}?`)) return;
      if (!confirm(`O plano atual de ${e.nomeEmpresa} será substituído pelo backup de ${dataHora(b.geradoEm)}. Continuar?`)) return;
      await store.restaurarPlano(e.id, b.plano);
      setMsg({ ...msg, [e.id]: 'Backup restaurado com sucesso.' });
    } catch (err) {
      setMsg({ ...msg, [e.id]: err.message });
    }
  };

  if (!equipes) return <p>Carregando…</p>;
  if (!equipes.length) return <p className="vazio">Você ainda não está em nenhuma equipe.</p>;
  return equipes.map((e) => (
    <div key={e.id} className="bk-grade dois">
      <Cartao titulo={`1. Baixar o backup do plano — ${e.nomeEmpresa}`}>
        <p>Arquivo com tudo o que a equipe preencheu, a situação de cada seção e os comentários do professor. Guarde em local seguro (Google Drive, pen drive).</p>
        <button className="pri" onClick={() => baixarPlano(e)}>Baixar backup (.json)</button>
        <p className="mini">Para entregar o trabalho, use também "Ver documento final" › "Imprimir / salvar em PDF".</p>
      </Cartao>
      <Cartao titulo="2. Restaurar um backup">
        <p>Recoloca no plano da equipe o conteúdo de um backup, por exemplo para desfazer uma alteração feita por engano. O conteúdo atual é substituído.</p>
        <EntradaArquivo onArquivo={(f) => setArq({ ...arq, [e.id]: f })} />
        <button className="sec" disabled={!arq[e.id]} onClick={() => restaurar(e)}>Restaurar backup</button>
        {msg[e.id] && <p className="aviso">{msg[e.id]}</p>}
      </Cartao>
    </div>
  ));
}

// ------------------------------------------------------------ PROFESSOR
function BackupTurma({ usuario }) {
  const [turmas, setTurmas] = useState([]);
  const [turmaId, setTurmaId] = useState('');
  const [arq, setArq] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    store.listarTurmas().then((t) => {
      setTurmas(t);
      if (t.length) setTurmaId(t[0].id);
    });
  }, []);
  const turma = turmas.find((t) => t.id === turmaId);

  const baixarTurma = async () => {
    const b = await store.exportarTurma(turmaId);
    baixar(`backup-turma_${limpar(turma.nome)}_${carimbo()}.json`, json('turma', b));
  };
  const baixarPlanilha = async () => {
    const b = await store.exportarTurma(turmaId);
    baixar(`resultados_${limpar(turma.nome)}_${carimbo()}.csv`, planilhaResultados(b), 'text/csv;charset=utf-8');
  };
  const restaurar = async () => {
    setMsg('');
    try {
      const b = await lerArquivo(arq);
      if (b.tipo !== 'turma') throw new Error('Escolha um backup de turma (gerado nesta página).');
      const t = b.turmas[0];
      if (!confirm(`Restaurar a turma "${t.nome}" com ${b.equipes.length} equipe(s) do backup de ${dataHora(b.geradoEm)}? Equipes e planos com o mesmo código serão substituídos.`)) return;
      await store.restaurarBackup(b);
      setMsg(`Turma ${t.nome} restaurada.`);
      setTurmas(await store.listarTurmas());
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="bk-grade dois">
      <Cartao titulo="1. Baixar o backup da turma">
        {turmas.length ? (
          <>
            <select value={turmaId} onChange={(e) => setTurmaId(e.target.value)}>
              {turmas.map((t) => <option key={t.id} value={t.id}>{t.nome} · {t.ano}</option>)}
            </select>
            <p>Arquivo com a turma, a lista de alunos, as equipes e os planos completos, com situações e comentários.</p>
            <button className="pri" onClick={baixarTurma}>Baixar backup (.json)</button>
            <button className="sec" onClick={baixarPlanilha}>Baixar Excel dos resultados</button>
            <p className="mini">A planilha traz o progresso de cada equipe por disciplina e as seções aprovadas; abre direto no Excel.</p>
          </>
        ) : (
          <p className="vazio">Nenhuma turma cadastrada.</p>
        )}
      </Cartao>
      <Cartao titulo="2. Restaurar o backup de uma turma">
        <p>Recoloca na plataforma uma turma a partir de um arquivo de backup de turma, por exemplo para desfazer uma exclusão. Equipes e planos com o mesmo código são substituídos.</p>
        <EntradaArquivo onArquivo={setArq} />
        <button className="sec" disabled={!arq} onClick={restaurar}>Restaurar turma</button>
        {msg && <p className="aviso">{msg}</p>}
      </Cartao>
    </div>
  );
}

// ------------------------------------------------------------ ADMINISTRADOR
function BackupGeral({ usuario }) {
  const [resumo, setResumo] = useState(null);
  const [confirmado, setConfirmado] = useState(false);
  const [arq, setArq] = useState(null);
  const [comServidores, setComServidores] = useState(false);
  const [msg, setMsg] = useState('');
  const [historico, setHistorico] = useState([]);
  const [ocupado, setOcupado] = useState(false);

  const carregar = async () => {
    const t = await store.exportarTudo();
    setResumo({ turmas: t.turmas.length, alunos: t.turmas.reduce((s, x) => s + (x.alunos || []).length, 0), equipes: t.equipes.length, servidores: t.servidores.length });
    setHistorico(await store.listarHistorico().catch(() => []));
  };
  useEffect(() => {
    carregar();
  }, []);

  const baixarTudo = async () => {
    const b = await store.exportarTudo();
    baixar(`backup-completo_plano-de-negocio_${carimbo()}.json`, json('completo', b));
  };
  const baixarPlanilha = async () => {
    const b = await store.exportarTudo();
    baixar(`resultados-gerais_${carimbo()}.csv`, planilhaResultados(b), 'text/csv;charset=utf-8');
  };
  const encerrar = async () => {
    if (!confirm('Encerrar o ano letivo? Todas as turmas, listas de alunos, equipes e planos serão apagados. Professores, coordenação e vínculos de conta Google são mantidos. Esta ação não pode ser desfeita (só por um backup).')) return;
    if (prompt('Para confirmar, digite ENCERRAR') !== 'ENCERRAR') return;
    setOcupado(true);
    try {
      const b = await store.exportarTudo();
      await store.encerrarAnoLetivo(resumoDoAno(b));
      setMsg('Ano letivo encerrado. O resumo foi guardado no Histórico.');
      setConfirmado(false);
      carregar();
    } catch (err) {
      setMsg('Erro: ' + err.message);
    } finally {
      setOcupado(false);
    }
  };
  const restaurar = async () => {
    setMsg('');
    try {
      const b = await lerArquivo(arq);
      if (!['completo', 'turma'].includes(b.tipo)) throw new Error('Escolha um backup completo ou de turma.');
      if (!confirm(`Restaurar ${b.turmas.length} turma(s) e ${b.equipes.length} equipe(s) do backup de ${dataHora(b.geradoEm)}? Registros com o mesmo código serão substituídos.`)) return;
      setOcupado(true);
      const r = await store.restaurarBackup(b, { servidores: comServidores && b.tipo === 'completo' });
      setMsg(`Backup restaurado: ${r.turmas} turma(s) e ${r.equipes} equipe(s).`);
      carregar();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <>
      <div className="bk-grade tres">
        <Cartao titulo="1. Baixar o backup completo">
          <p>
            Arquivo com todos os dados:{' '}
            {resumo ? `${resumo.turmas} turma(s), ${resumo.alunos} aluno(s), ${resumo.equipes} plano(s) de negócio e ${resumo.servidores} professor(es) e coordenação` : '…'}.
            Guarde em local seguro (Google Drive, pen drive).
          </p>
          <button className="pri" onClick={baixarTudo}>Baixar backup (.json)</button>
          <button className="sec" onClick={baixarPlanilha}>Baixar Excel dos resultados</button>
          <p className="mini">Recomendado também: salvar em PDF o documento final de cada equipe, para o arquivo da escola.</p>
        </Cartao>
        {pode(usuario, 'encerrarAno') && (
          <Cartao titulo="2. Encerrar o ano letivo">
            <p>
              Apaga as turmas, as listas de alunos, as equipes e os planos, deixando a plataforma pronta para o próximo ano. O resumo do ano
              (equipes, progresso e seções aprovadas) vai para o Histórico. <strong>Professores, coordenação e vínculos de conta Google são mantidos.</strong>
            </p>
            <label className="bk-check">
              <input type="checkbox" checked={confirmado} onChange={(e) => setConfirmado(e.target.checked)} /> Já baixei e guardei o backup deste ano
            </label>
            <button className="perigo-cheio" disabled={!confirmado || ocupado} onClick={encerrar}>Encerrar ano letivo e zerar</button>
          </Cartao>
        )}
        {pode(usuario, 'restaurarCompleto') && (
          <Cartao titulo="3. Restaurar um backup">
            <p>Recoloca na plataforma as turmas, os alunos, as equipes e os planos de um arquivo de backup, por exemplo para consultar um ano anterior ou desfazer um encerramento. Registros com o mesmo código são substituídos.</p>
            <EntradaArquivo onArquivo={setArq} />
            <label className="bk-check">
              <input type="checkbox" checked={comServidores} onChange={(e) => setComServidores(e.target.checked)} /> Restaurar também o cadastro de professores
            </label>
            <button className="sec" disabled={!arq || ocupado} onClick={restaurar}>Restaurar backup</button>
          </Cartao>
        )}
      </div>
      {msg && <p className="aviso">{msg}</p>}

      <h3 className="bk-sub">Histórico dos anos encerrados</h3>
      {!historico.length && <p className="mini">Nenhum ano letivo encerrado ainda.</p>}
      {historico.map((h) => (
        <details key={h.id} className="bk-hist">
          <summary>
            Encerrado em {dataHora(h.encerradoEm)} {h.encerradoPor && `por ${h.encerradoPor}`} · {h.turmas?.length || 0} turma(s)
          </summary>
          {(h.turmas || []).map((t, i) => (
            <div key={i} className="bk-hist-turma">
              <strong>{t.nome}</strong> <span className="mini">· {t.ano} · {t.alunos} aluno(s)</span>
              <table className="tabela">
                <thead><tr><th>Empresa</th><th>Integrantes</th><th>Progresso</th><th>Seções aprovadas</th></tr></thead>
                <tbody>
                  {t.equipes.map((e, j) => (
                    <tr key={j}><td>{e.empresa}</td><td className="mini">{e.integrantes.join(', ')}</td><td>{e.progresso}%</td><td>{e.aprovadas} de {e.secoes}</td></tr>
                  ))}
                  {!t.equipes.length && <tr><td colSpan={4} className="vazio">Sem equipes.</td></tr>}
                </tbody>
              </table>
            </div>
          ))}
        </details>
      ))}
    </>
  );
}

export default function PainelBackup({ usuario }) {
  const aluno = usuario.papel !== 'professor';
  const geral = pode(usuario, 'backupCompleto');
  return (
    <div className="painel-backup">
      <h2>
        {aluno ? 'Backup do meu plano' : geral ? 'Backup e ano letivo' : 'Backup das turmas'} <Ajuda id={aluno ? 'A11' : geral ? 'C3' : 'P8'} />
      </h2>
      <p className="sub">
        {aluno
          ? 'Guarde uma cópia do plano da sua equipe e recupere o conteúdo se algo for apagado por engano.'
          : geral
            ? 'Cópia de segurança de toda a plataforma, encerramento do ano letivo e restauração.'
            : 'Cópia de segurança das turmas, planilha de resultados e restauração.'}
      </p>
      {aluno ? <BackupAluno usuario={usuario} /> : geral ? (
        <>
          <BackupGeral usuario={usuario} />
          <h3 className="bk-sub">Backup de uma turma</h3>
          <BackupTurma usuario={usuario} />
        </>
      ) : <BackupTurma usuario={usuario} />}
    </div>
  );
}
