import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { ESCOLA, CURSOS, DISCIPLINAS } from '../config.js';
import { secoesDoCurso } from '../plano/progresso.js';
import { valorColuna, totalColuna, TabelaCalc, Alertas } from '../components/Campos.jsx';
import { Grafico } from '../components/Graficos.jsx';
import { contextoFinanceiro } from '../financeiro/adaptador.js';
import { NAO_EDITAVEIS } from '../plano/secoes.js';
import { fmt } from '../format.js';
import { num } from '../plano/secoes.js';
import cedupLogo from '../assets/cedup.png';
import brasao from '../assets/brasao-sc.png';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';
import { FiguraDiagrama, legendaDe } from '../components/Diagramas.jsx';
import { CapacidadeDoc } from '../components/Capacidade.jsx';
import { TIPOS_ESPECIAIS, preenchidoEspecial } from '../plano/especiais.js';
import { ESTRUTURA } from '../plano/estrutura.js';
import { letra } from '../components/Anexos.jsx';

const CURTOS = ['texto', 'data', 'selecao', 'numero', 'moeda', 'percentual', 'calc', 'info', 'cnae'];
const SEMPRE = ['calc', 'info'];
const vazio = (v) =>
  v === undefined || v === null || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) || (typeof v === 'string' && !v.trim()) ||
  (Array.isArray(v) && !v.some((x) => (typeof x === 'string' ? x.trim() : Object.values(x || {}).some((y) => String(y ?? '').trim()))));

const formatoColuna = (c) => c.formato || (c.tipo === 'moeda' ? 'moeda' : c.tipo === 'percentual' ? 'pct' : 'num');
const valorCurto = (c, dados, ctx) => {
  if (c.tipo === 'info') return c.texto(dados, ctx);
  const v = c.tipo === 'calc' ? c.calc(dados, ctx) : dados[c.id];
  if (c.tipo === 'calc') return fmt(v, c.formato);
  if (c.tipo === 'selecao' && c.rotulos) return c.rotulos[v] || v;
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

function CorpoSecao({ secao, dados, numero, pendencias, ctx, rotular }) {
  // rotular: undefined = numeração antiga (n.k); true = rótulo sem número; false = sem rótulo
  const cabec = (label) => (rotular === undefined ? (secao.campos.length > 1 && numero ? <h3>{numero}.{sub} {label}</h3> : null) : rotular ? <h4 className="doc-rotulo">{label}</h4> : null);
  const blocos = [];
  let curtos = [];
  let sub = 0;
  const fecharCurtos = () => {
    if (!curtos.length) return;
    const linhas = curtos.filter((c) => SEMPRE.includes(c.tipo) || !vazio(dados[c.id]) || (pendencias && !c.opcional));
    if (linhas.length)
      blocos.push(
        <table key={'c' + blocos.length} className="doc-dados">
          <tbody>
            {linhas.map((c) => (
              <tr key={c.id}>
                <th>{c.label}</th>
                <td>{vazio(dados[c.id]) && !SEMPRE.includes(c.tipo) ? <span className="pend">[a preencher]</span> : valorCurto(c, dados, ctx)}</td>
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
    if (c.tipo === 'acao') return;
    if (CURTOS.includes(c.tipo)) return curtos.push(c);
    fecharCurtos();
    if (['grafico', 'tabelaCalc', 'alertas', 'custosPorProduto', 'vidaUtilPorBem'].includes(c.tipo)) {
      if (!ctx) return;
      sub += 1;
      let corpoA;
      if (c.tipo === 'grafico') corpoA = <div className="doc-graf"><p className="legenda">Gráfico — {c.label}</p><Grafico {...c.grafico(dados, ctx)} /><p className="fonte">Fonte: elaborado pela equipe.</p></div>;
      else if (c.tipo === 'alertas') corpoA = <Alertas lista={ctx.alertas} />;
      else if (c.tipo === 'tabelaCalc') corpoA = <><p className="legenda">Tabela — {c.label}</p><TabelaCalc colunas={c.colunas} linhas={c.linhas(dados, ctx)} /><p className="fonte">Fonte: elaborado pela equipe.</p></>;
      else {
        const prod = c.tipo === 'custosPorProduto';
        const itens = prod ? ctx.lanc.m5.itens : ctx.calc.depreciacaoLinhas;
        const v = dados[c.id] || {};
        corpoA = (
          <>
            <p className="legenda">Tabela — {c.label}</p>
            <TabelaCalc
              colunas={prod
                ? [{ id: 'nome', label: 'Produto', formato: 'texto' }, { id: 'qtd', label: 'Qtde./mês', formato: 'num0' }, { id: 'precoUnit', label: 'Preço', formato: 'moeda' }, { id: 'v', label: 'Custo unitário', formato: 'moeda' }]
                : [{ id: 'nome', label: 'Bem', formato: 'texto' }, { id: 'valor', label: 'Valor', formato: 'moeda' }, { id: 'vidaUtil', label: 'Vida útil (anos)', formato: 'num0' }, { id: 'anual', label: 'Deprec. anual', formato: 'moeda' }, { id: 'mensal', label: 'Deprec. mensal', formato: 'moeda' }]}
              linhas={itens.map((it) => ({ ...it, v: num(v[it.id]) }))}
            />
            <p className="fonte">Fonte: elaborado pela equipe.</p>
          </>
        );
      }
      blocos.push(<div key={c.id} className="doc-bloco">{secao.campos.length > 1 && numero ? <h3>{numero}.{sub} {c.label}</h3> : null}{corpoA}</div>);
      return;
    }
    const v = dados[c.id];
    if (TIPOS_ESPECIAIS.includes(c.tipo)) {
      const ok = preenchidoEspecial(c.tipo, v);
      if (!ok && (!pendencias || c.opcional)) return;
      sub += 1;
      const tit = cabec(c.label);
      let fig;
      if (!ok) fig = <p className="pend">[a preencher]</p>;
      else if (c.tipo === 'capacidade') fig = <CapacidadeDoc cap={v} ctx={ctx} />;
      else
        fig = (
          <figure className={'doc-fig fig-' + c.tipo}>
            <p className="legenda">Figura — {legendaDe(c.tipo, v, c.legenda || c.label)}</p>
            <FiguraDiagrama tipo={c.tipo} valor={v} />
            <p className="fonte">Fonte: elaborado pela equipe.</p>
          </figure>
        );
      blocos.push(<div key={c.id} className="doc-bloco">{tit}{fig}</div>);
      return;
    }
    if (vazio(v) && (!pendencias || c.opcional)) return;
    sub += 1;
    const titulo = cabec(c.label);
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
                  const val = valorColuna(col, l, dados, ctx);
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
                    {c.totais.includes(col.id) ? fmt(totalColuna(col, linhas, dados, ctx), formatoColuna(col)) : k === 0 ? 'Total' : ''}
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
  const ctx = (() => {
    try {
      return contextoFinanceiro(D);
    } catch (e) {
      return null;
    }
  })();
  // ---------------- estrutura do documento (sumário oficial do projeto) ----------------
  const S = Object.fromEntries(secoes.map((x) => [x.id, x]));
  const Dd = { ...D, marketing: { ...(D.marketing || {}), logomarca: D.marketing?.logomarca || D.identificacao?.logomarca } };
  const tit = (x) => x.titulo.replace(/^\d+\.\s*/, '');
  const fonte = ([sec, ids]) => {
    const base = S[sec];
    if (!base) return null;
    const lista = ids === '*' ? base.campos : (Array.isArray(ids) ? ids : [ids]).map((id) => base.campos.find((c) => c.id === id)).filter(Boolean);
    return { secao: { ...base, campos: lista }, dados: Dd[sec] || {} };
  };
  const preenchido = (c, v) => (TIPOS_ESPECIAIS.includes(c.tipo) ? preenchidoEspecial(c.tipo, v) : !vazio(v));
  const temConteudo = (de) => (de || []).some((f) => { const x = fonte(f); return x && x.secao.campos.some((c) => !NAO_EDITAVEIS.includes(c.tipo) && preenchido(c, x.dados[c.id])); });
  const capitulos = [];
  ESTRUTURA.forEach((cap) => {
    const n = capitulos.length + 1;
    if (cap.financeiro) {
      const fins = secoes.filter((x) => x.id.startsWith('fin_'));
      if (fins.length) capitulos.push({ n, titulo: cap.titulo, fin: fins.map((x, k) => ({ s: x, num: `${n}.${k + 1}` })) });
      return;
    }
    const itens = [];
    (cap.itens || []).forEach((it) => {
      if (it.opcional && !temConteudo(it.de)) return;
      const num = `${n}.${itens.length + 1}`;
      const filhos = (it.filhos || []).filter((f) => !f.opcional || temConteudo(f.de)).map((f, j) => ({ ...f, num: `${num}.${j + 1}` }));
      itens.push({ ...it, num, filhos });
    });
    capitulos.push({ n, titulo: cap.titulo, corpo: cap.corpo, itens });
  });
  const resumo = S.sumario && temConteudo([['sumario', '*']]);
  const apend = (Dd.apendices?.apendices || []).filter((x) => (x.titulo || '').trim());
  const anex = (Dd.apendices?.anexos || []).filter((x) => (x.titulo || '').trim());
  const Corpo = ({ de, num }) => {
    const fontes = (de || []).map(fonte).filter(Boolean);
    const longos = fontes.reduce((a, f) => a + f.secao.campos.filter((c) => !CURTOS.includes(c.tipo) && c.tipo !== 'acao').length, 0);
    const algum = temConteudo(de);
    return (
      <>
        {!algum && !pendencias && <p className="secao-vazia">[item ainda não preenchido]</p>}
        {fontes.map((f, i) => (
          <CorpoSecao key={i} secao={f.secao} dados={f.dados} numero={num} pendencias={pendencias} ctx={ctx} rotular={longos > 1} />
        ))}
      </>
    );
  };
  const Item = ({ it, nivel }) => (
    <div className="doc-item">
      {nivel === 2 ? <h3>{it.num} {it.titulo}</h3> : <h4 className="h-sub3">{it.num} {it.titulo}</h4>}
      <Corpo de={it.de} num={it.num} />
      {(it.filhos || []).map((f) => <Item key={f.num} it={f} nivel={3} />)}
    </div>
  );
  const Anexo = ({ a, i, rot }) => (
    <section className="doc-secao">
      <h2 className="centro">{rot} {letra(i)} — {String(a.titulo).toUpperCase()}</h2>
      {String(a.texto || '').split(/\n+/).filter((p) => p.trim()).map((p, k) => <p key={k}>{p}</p>)}
      {a.img?.src && <figure className="doc-fig"><img className="doc-img" src={a.img.src} alt={a.titulo} /></figure>}
    </section>
  );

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

        {resumo && (
          <section className="pagina">
            <h2 className="centro">RESUMO</h2>
            <CorpoSecao secao={S.sumario} dados={Dd.sumario || {}} numero={null} pendencias={false} ctx={ctx} rotular={false} />
          </section>
        )}

        <section className="pagina">
          <h2 className="centro">SUMÁRIO</h2>
          <div className="sumario">
            {capitulos.map((c) => (
              <div key={c.n}>
                <div className="sum-item">{c.n} {c.titulo}</div>
                {(c.fin || []).map((f) => <div key={f.num} className="sum-sub">{f.num} {tit(f.s)}</div>)}
                {(c.itens || []).map((it) => (
                  <div key={it.num}>
                    <div className="sum-sub">{it.num} {it.titulo}</div>
                    {it.filhos.map((f) => <div key={f.num} className="sum-sub3">{f.num} {f.titulo}</div>)}
                  </div>
                ))}
              </div>
            ))}
            <div className="sum-item">CONCLUSÃO</div>
            <div className="sum-item">REFERÊNCIAS</div>
            {apend.length > 0 && <div className="sum-item">APÊNDICES</div>}
            {anex.length > 0 && <div className="sum-item">ANEXOS</div>}
          </div>
        </section>

        {capitulos.map((c) =>
          c.fin ? (
            <section key={c.n} className="doc-secao">
              {c.fin.map(({ s: x, num }, k) => (
                <div key={x.id} className="doc-subsecao">
                  {k === 0 && <h2>{c.n} {c.titulo}</h2>}
                  <h3 className="h-sub">{num} {tit(x)}</h3>
                  <CorpoSecao secao={x} dados={D[x.id] || {}} numero={num} pendencias={pendencias} ctx={ctx} />
                </div>
              ))}
            </section>
          ) : (
            <section key={c.n} className="doc-secao">
              <h2>{c.n} {c.titulo}</h2>
              {c.corpo && <Corpo de={c.corpo} num={String(c.n)} />}
              {c.itens.map((it) => <Item key={it.num} it={it} nivel={2} />)}
            </section>
          ),
        )}

        <section className="doc-secao">
          <h2>CONCLUSÃO</h2>
          <Corpo de={[['conclusao', 'texto']]} num={null} />
        </section>

        <section className="doc-secao">
          <h2 className="centro">REFERÊNCIAS</h2>
          {(D.referencias?.lista || []).filter((x) => x.trim()).sort((a, b) => a.localeCompare(b)).map((r, i) => (
            <p key={i} className="ref">{r}</p>
          ))}
        </section>

        {apend.map((a, i) => <Anexo key={a.id} a={a} i={i} rot="APÊNDICE" />)}
        {anex.map((a, i) => <Anexo key={a.id} a={a} i={i} rot="ANEXO" />)}
      </div>
    </div>
  );
}
