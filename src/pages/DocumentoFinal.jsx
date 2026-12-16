import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { ESCOLA, CURSOS, DISCIPLINAS } from '../config.js';
import { secoesDoCurso } from '../plano/progresso.js';
import { valorColuna, totalColuna } from '../components/Campos.jsx';
import { fmt } from '../format.js';
import { num } from '../plano/secoes.js';
import cedupLogo from '../assets/cedup.png';
import brasao from '../assets/brasao-sc.png';

const CURTOS = ['texto', 'data', 'selecao', 'numero', 'moeda', 'percentual', 'calc', 'cnae'];
const vazio = (v) =>
  v === undefined || v === null || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) || (typeof v === 'string' && !v.trim()) ||
  (Array.isArray(v) && !v.some((x) => (typeof x === 'string' ? x.trim() : Object.values(x || {}).some((y) => String(y ?? '').trim()))));

const formatoColuna = (c) => c.formato || (c.tipo === 'moeda' ? 'moeda' : c.tipo === 'percentual' ? 'pct' : 'num');
const valorCurto = (c, dados) => {
  const v = c.tipo === 'calc' ? c.calc(dados) : dados[c.id];
  if (c.tipo === 'calc') return fmt(v, c.formato);
  if (c.tipo === 'cnae') return (Array.isArray(v) ? v : [v]).filter((x) => x && x.c).map((x) => `${x.c} — ${x.d}`).join('; ');
  if (c.tipo === 'moeda') return fmt(num(v), 'moeda');
  if (c.tipo === 'percentual') return v + '%';
  if (c.tipo === 'data' && v) return new Date(v + 'T12:00').toLocaleDateString('pt-BR');
  return v;
};

function Cabecalho() {
  return (
    <div className="doc-cabecalho">
      <img src={brasao} alt="" />
      <div>
        <div>{ESCOLA.estado}</div>
        <div>{ESCOLA.secretaria}</div>
        <div>{ESCOLA.nome}</div>
      </div>
      <img src={cedupLogo} alt="" />
    </div>
  );
}

function Swot({ d }) {
  const q = [
    ['Forças', 'forcas', 'f'],
    ['Fraquezas', 'fraquezas', 'w'],
    ['Oportunidades', 'oportunidades', 'o'],
    ['Ameaças', 'ameacas', 't'],
  ];
  return (
    <div className="doc-swot">
      {q.map(([t, k, cl]) => (
        <div key={k} className={'q ' + cl}>
          <strong>{t}</strong>
          <ul>{(d[k] || []).filter((x) => x.trim()).map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}

function CorpoSecao({ secao, dados, numero, pendencias }) {
  const blocos = [];
  let curtos = [];
  let sub = 0;
  const fecharCurtos = () => {
    if (!curtos.length) return;
    const linhas = curtos.filter((c) => c.tipo === 'calc' || !vazio(dados[c.id]) || pendencias);
    if (linhas.length)
      blocos.push(
        <table key={'c' + blocos.length} className="doc-dados">
          <tbody>
            {linhas.map((c) => (
              <tr key={c.id}>
                <th>{c.label}</th>
                <td>{vazio(dados[c.id]) && c.tipo !== 'calc' ? <span className="pend">[a preencher]</span> : valorCurto(c, dados)}</td>
              </tr>
            ))}
          </tbody>
        </table>,
      );
    curtos = [];
  };

  const campos = secao.id === 'swot' ? secao.campos.filter((c) => !['forcas', 'fraquezas', 'oportunidades', 'ameacas'].includes(c.id)) : secao.campos;
  if (secao.id === 'swot') blocos.push(<Swot key="swot" d={dados} />);

  campos.forEach((c) => {
    if (CURTOS.includes(c.tipo)) return curtos.push(c);
    fecharCurtos();
    const v = dados[c.id];
    if (vazio(v) && !pendencias) return;
    sub += 1;
    const titulo = secao.campos.length > 1 && numero ? <h3 key={c.id + 'h'}>{numero}.{sub} {c.label}</h3> : null;
    let corpo;
    if (vazio(v)) corpo = <p className="pend">[a preencher]</p>;
    else if (c.tipo === 'textoLongo') corpo = String(v).split(/\n+/).map((p, i) => <p key={i}>{p}</p>);
    else if (c.tipo === 'lista' || c.tipo === 'checks')
      corpo = <ul>{v.filter((x) => String(x).trim()).map((x, i) => <li key={i}>{x}</li>)}</ul>;
    else if (c.tipo === 'tabela') {
      const linhas = v;
      corpo = (
        <table className="doc-tabela">
          <thead>
            <tr>{c.colunas.map((col) => <th key={col.id}>{col.label}</th>)}</tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr key={i}>
                {c.colunas.map((col) => {
                  const val = valorColuna(col, l, dados);
                  const ehNum = ['moeda', 'numero', 'percentual', 'calc'].includes(col.tipo);
                  return (
                    <td key={col.id} className={ehNum ? 'n' : ''}>
                      {col.tipo === 'calc' ? fmt(val, formatoColuna(col)) : col.tipo === 'moeda' && val ? fmt(num(val), 'moeda') : col.tipo === 'percentual' && val ? val + '%' : val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          {c.totais && (
            <tfoot>
              <tr>
                {c.colunas.map((col, k) => (
                  <td key={col.id} className="n">
                    {c.totais.includes(col.id) ? fmt(totalColuna(col, linhas, dados), formatoColuna(col)) : k === 0 ? 'Total' : ''}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      );
      corpo = (
        <>
          <p className="legenda">Tabela — {c.label}</p>
          {corpo}
          <p className="fonte">Fonte: elaborado pela equipe.</p>
        </>
      );
    }
    blocos.push(
      <div key={c.id} className="doc-bloco">
        {titulo}
        {corpo}
      </div>,
    );
  });
  fecharCurtos();
  return blocos;
}

export default function DocumentoFinal({ equipeId, voltar }) {
  const [estado, setEstado] = useState(null);
  const [pendencias, setPendencias] = useState(false);

  useEffect(() => {
    (async () => {
      const equipe = await store.obterEquipe(equipeId);
      const [turma, plano] = await Promise.all([store.obterTurma(equipe.turmaId), store.obterPlano(equipeId)]);
      setEstado({ equipe, turma, plano });
    })();
  }, [equipeId]);

  if (!estado) return <div className="carregando">Montando documento…</div>;
  const { equipe, turma, plano } = estado;
  const D = plano.dados || {};
  const capa = D.capa || {};
  const nome = capa.nomeEmpresa || equipe.nomeEmpresa;
  const integrantes = (capa.integrantes || []).filter((x) => x.trim()).length
    ? capa.integrantes.filter((x) => x.trim())
    : equipe.membros.map((m) => m.nome);
  const secoes = secoesDoCurso(turma.curso).filter((s) => s.id !== 'capa');
  const numeradas = secoes.filter((s) => s.id !== 'referencias');

  return (
    <div className="documento-wrap">
      <div className="doc-barra nao-imprimir">
        <button className="sec" onClick={voltar}>
          ← Voltar ao plano
        </button>
        <label>
          <input type="checkbox" checked={pendencias} onChange={(e) => setPendencias(e.target.checked)} /> Mostrar campos não
          preenchidos
        </label>
        <button className="pri" onClick={() => window.print()}>
          Imprimir / salvar em PDF
        </button>
      </div>

      <div className="documento">
        <section className="pagina capa">
          <Cabecalho />
          <div className="capa-titulo">
            <h1>PLANO DE NEGÓCIO</h1>
            <h1>{String(nome).toUpperCase()}</h1>
          </div>
          <div className="capa-autores">
            {integrantes.map((n, i) => (
              <div key={i}>{n.toUpperCase()}</div>
            ))}
          </div>
          <div className="capa-local">
            <div>{capa.cidade || ESCOLA.cidade}</div>
            <div>{capa.ano || turma.ano}</div>
          </div>
        </section>

        <section className="pagina">
          <Cabecalho />
          <div className="rosto">
            <p><strong>CURSO:</strong> {(CURSOS[turma.curso] || CURSOS.POSMEDIO).nome.toUpperCase()}</p>
            <p><strong>TURMA:</strong> {turma.nome}</p>
            <p><strong>ALUNOS:</strong> {integrantes.join(', ')}</p>
            <p><strong>DISCIPLINAS ENVOLVIDAS:</strong></p>
            <ul>
              {(CURSOS[turma.curso] || CURSOS.POSMEDIO).disciplinas.filter((d) => d !== 'GERAL').map((d) => <li key={d}>{DISCIPLINAS[d].nome}</li>)}
            </ul>
            <p className="capa-titulo-rosto">PLANO DE NEGÓCIO: {String(nome).toUpperCase()}</p>
          </div>
          {capa.agradecimentos && (
            <div className="agradecimentos">
              <h2 className="centro">AGRADECIMENTOS</h2>
              <p>{capa.agradecimentos}</p>
            </div>
          )}
        </section>

        <section className="pagina">
          <h2 className="centro">SUMÁRIO</h2>
          <ol className="sumario">
            {numeradas.map((s) => (
              <li key={s.id}>{s.titulo.toUpperCase()}</li>
            ))}
          </ol>
          <p className="sumario-ref">REFERÊNCIAS</p>
        </section>

        {secoes.map((s) => {
          const n = numeradas.indexOf(s) + 1;
          return (
            <section key={s.id} className="doc-secao">
              <h2>{s.id === 'referencias' ? 'REFERÊNCIAS' : `${n}. ${s.titulo.toUpperCase()}`}</h2>
              {s.id === 'referencias' ? (
                (D.referencias?.lista || []).filter((x) => x.trim()).sort((a, b) => a.localeCompare(b)).map((r, i) => (
                  <p key={i} className="ref">{r}</p>
                ))
              ) : (
                <>
                  {!pendencias && s.campos.filter((c) => c.tipo !== 'calc').every((c) => vazio((D[s.id] || {})[c.id])) && (
                    <p className="secao-vazia">[seção ainda não preenchida]</p>
                  )}
                  <CorpoSecao secao={s} dados={D[s.id] || {}} numero={n} pendencias={pendencias} />
                </>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
