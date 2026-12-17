import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { ESCOLA, CURSOS, DISCIPLINAS } from '../config.js';
import { secoesDoCurso } from '../plano/progresso.js';
import { valorColuna, totalColuna } from '../components/Campos.jsx';
import { fmt } from '../format.js';
import { num } from '../plano/secoes.js';
import cedupLogo from '../assets/cedup.png';
import brasao from '../assets/brasao-sc.png';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';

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
  // visualização: 1 ou 2 páginas lado a lado; zoom em % ou "ajustar" à largura da janela
  const lerPref = (k, padrao) => {
    try {
      return localStorage.getItem(k) || padrao;
    } catch (e) {
      return padrao;
    }
  };
  const [paginas, setPaginas] = useState(() => lerPref('pn-doc-paginas', '1'));
  const [zoom, setZoom] = useState(() => lerPref('pn-doc-zoom', 'ajustar'));
  const [largura, setLargura] = useState(window.innerWidth);
  const [altura, setAltura] = useState(window.innerHeight);
  useEffect(() => {
    const r = () => {
      setLargura(window.innerWidth);
      setAltura(window.innerHeight);
    };
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('pn-doc-paginas', paginas);
      localStorage.setItem('pn-doc-zoom', String(zoom));
    } catch (e) {}
  }, [paginas, zoom]);
  const A4 = 793.7; // 210 mm em pixels
  const larguraConteudo = paginas === '2' ? A4 * 2 + 24 : A4;
  const A4_ALT = 1122.5; // 297 mm em pixels
  const zLargura = Math.min(1.5, Math.max(0.3, (largura - 48) / larguraConteudo));
  const zPagina = Math.min(zLargura, Math.max(0.3, (altura - 110) / A4_ALT));
  const escala = zoom === 'ajustar' ? zPagina : zoom === 'largura' ? zLargura : Number(zoom) / 100;
  const passo = (d) => {
    const atual = Math.round(escala * 100);
    const lista = [30, 40, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200];
    const prox = d > 0 ? lista.find((z) => z > atual) || 200 : [...lista].reverse().find((z) => z < atual) || 30;
    setZoom(String(prox));
  };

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
        <div className="grupo-botoes" role="group" aria-label="Páginas">
          <button className={paginas === '1' ? 'ativo' : ''} onClick={() => setPaginas('1')} title="Uma página por vez">1 página</button>
          <button className={paginas === '2' ? 'ativo' : ''} onClick={() => setPaginas('2')} title="Duas páginas lado a lado">2 páginas</button>
        </div>
        <div className="grupo-botoes" role="group" aria-label="Zoom">
          <button onClick={() => passo(-1)} title="Diminuir">−</button>
          <span className="zoom-valor">{Math.round(escala * 100)}%</span>
          <button onClick={() => passo(1)} title="Aumentar">+</button>
          <button className={zoom === 'ajustar' ? 'ativo' : ''} onClick={() => setZoom('ajustar')} title="Mostrar a página inteira na janela">Página inteira</button>
          <button className={zoom === 'largura' ? 'ativo' : ''} onClick={() => setZoom('largura')} title="Ajustar à largura da janela">Largura</button>
          <button className={zoom === '100' ? 'ativo' : ''} onClick={() => setZoom('100')} title="Tamanho real">100%</button>
        </div>
        <Ajuda id="A10" />
        <button className="pri" onClick={() => window.print()}>
          Imprimir / salvar em PDF
        </button>
      </div>

      <div className={'documento' + (paginas === '2' ? ' duas' : '')} style={{ zoom: escala }}>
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
