import { useState } from 'react';
import { num } from '../plano/secoes.js';
import { fmt } from '../format.js';
import { GERADORES, gerarCnpj } from '../plano/geradores.js';
import BuscaCnae from './BuscaCnae.jsx';
import { Grafico } from './Graficos.jsx';
import { CampoDiagrama, EnviarImagem, TIPOS_DIAGRAMA } from './Diagramas.jsx';
import Capacidade from './Capacidade.jsx';
import Anexos from './Anexos.jsx';

const ehNumerico = (t) => t === 'numero' || t === 'moeda' || t === 'percentual';
const sufixo = (t) => (t === 'percentual' ? '%' : t === 'moeda' ? 'R$' : '');

function Entrada({ tipo, valor, onChange, opcoes, rotulos, placeholder, desabilitado, linhasTexto = 4 }) {
  if (tipo === 'textoLongo')
    return (
      <textarea
        rows={linhasTexto}
        value={valor ?? ''}
        placeholder={placeholder}
        disabled={desabilitado}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  if (tipo === 'selecao')
    return (
      <select value={valor ?? ''} disabled={desabilitado} onChange={(e) => onChange(e.target.value)}>
        <option value="">— selecione —</option>
        {opcoes.map((o) => (
          <option key={o} value={o}>{rotulos?.[o] || o}</option>
        ))}
      </select>
    );
  if (tipo === 'data')
    return <input type="date" value={valor ?? ''} disabled={desabilitado} onChange={(e) => onChange(e.target.value)} />;
  if (ehNumerico(tipo))
    return (
      <div className={'num-input' + (sufixo(tipo) ? ' com-sufixo' : '')}>
        {tipo === 'moeda' && <span className="pre">R$</span>}
        <input
          inputMode="decimal"
          value={valor ?? ''}
          placeholder={placeholder || '0'}
          disabled={desabilitado}
          onChange={(e) => onChange(e.target.value.replace(/[^\d,.\-]/g, ''))}
        />
        {tipo === 'percentual' && <span className="pos">%</span>}
      </div>
    );
  return (
    <input value={valor ?? ''} placeholder={placeholder} disabled={desabilitado} onChange={(e) => onChange(e.target.value)} />
  );
}

function Lista({ valor, onChange, desabilitado, rotuloItem = 'item' }) {
  const itens = Array.isArray(valor) && valor.length ? valor : [''];
  const set = (i, v) => onChange(itens.map((x, j) => (j === i ? v : x)));
  const mover = (i, d) => {
    const n = [...itens];
    [n[i], n[i + d]] = [n[i + d], n[i]];
    onChange(n);
  };
  const excluir = (i) => onChange(itens.length > 1 ? itens.filter((_, j) => j !== i) : ['']);
  return (
    <div className="lista">
      {itens.map((item, i) => (
        <div className="lista-item" key={i}>
          <span className="marcador">{i + 1}.</span>
          <input
            value={item}
            disabled={desabilitado}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const novo = [...itens];
                novo.splice(i + 1, 0, '');
                onChange(novo);
              }
            }}
          />
          {!desabilitado && (
            <span className="lista-acoes">
              <button className="mini-btn" title="Subir" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
              <button className="mini-btn" title="Descer" disabled={i === itens.length - 1} onClick={() => mover(i, 1)}>↓</button>
              <button className="mini-btn excluir" title={`Excluir ${rotuloItem}`} onClick={() => excluir(i)}>Excluir</button>
            </span>
          )}
        </div>
      ))}
      {!desabilitado && (
        <button className="sec pequeno" onClick={() => onChange([...itens, ''])}>
          + Incluir {rotuloItem}
        </button>
      )}
    </div>
  );
}

function ComGerador({ campo, valor, onChange, desabilitado }) {
  const g = GERADORES[campo.gerador];
  const valido = g.validar && valor ? g.validar(valor) : null;
  return (
    <div className="com-gerador">
      <div className="linha">
        <input value={valor ?? ''} placeholder={campo.placeholder} disabled={desabilitado} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        {!desabilitado && campo.gerador === 'cnpj' ? (
          <>
            <button className="sec pequeno" onClick={() => onChange(gerarCnpj(false))} title="CNPJ só com números">Gerar numérico</button>
            <button className="sec pequeno" onClick={() => onChange(gerarCnpj(true))} title="Formato com letras, emitido desde julho/2026 (IN RFB 2.229/2024)">Gerar alfanumérico</button>
          </>
        ) : (
          !desabilitado && <button className="sec pequeno" onClick={() => onChange(g.gerar())}>{g.rotulo}</button>
        )}
      </div>
      {valido !== null && (
        <small className={valido ? 'ok-txt' : 'erro'}>{valido ? '✓ dígito verificador válido' : '✗ dígito verificador não confere'}</small>
      )}
    </div>
  );
}

const textoCnae = (v) => (v && v.c ? `${v.c} — ${v.d}` : '');

function CampoCnae({ valor, onChange, desabilitado, multiplo }) {
  const [aberto, setAberto] = useState(false);
  const lista = multiplo ? (Array.isArray(valor) ? valor : []) : valor && valor.c ? [valor] : [];
  const escolher = (item) => {
    setAberto(false);
    if (multiplo) {
      if (!lista.some((x) => x.c === item.c)) onChange([...lista, item]);
    } else onChange(item);
  };
  return (
    <div className="campo-cnae">
      {lista.map((v, i) => (
        <div key={v.c} className="cnae-escolhido">
          <code>{v.c}</code>
          <span>{v.d}</span>
          {!desabilitado && (
            <button className="mini-btn excluir" onClick={() => onChange(multiplo ? lista.filter((_, j) => j !== i) : undefined)}>
              Excluir
            </button>
          )}
        </div>
      ))}
      {!lista.length && desabilitado && <span className="mini">—</span>}
      {!desabilitado && (
        <button className="sec pequeno" onClick={() => setAberto(true)}>
          {multiplo ? '+ Incluir atividade secundária' : lista.length ? 'Trocar atividade' : 'Pesquisar CNAE'}
        </button>
      )}
      <BuscaCnae aberto={aberto} fechar={() => setAberto(false)} escolher={escolher} />
    </div>
  );
}
export { textoCnae };

function Checks({ valor, onChange, opcoes, desabilitado }) {
  const sel = Array.isArray(valor) ? valor : [];
  return (
    <div className="checks">
      {opcoes.map((o) => (
        <label key={o} className={sel.includes(o) ? 'on' : ''}>
          <input
            type="checkbox"
            disabled={desabilitado}
            checked={sel.includes(o)}
            onChange={(e) => onChange(e.target.checked ? [...sel, o] : sel.filter((x) => x !== o))}
          />
          {o}
        </label>
      ))}
    </div>
  );
}

export const valorColuna = (col, linha, dados, ctx) =>
  col.tipo === 'calc' ? col.calc(linha, dados, ctx) : linha[col.id];

export const totalColuna = (col, linhas, dados, ctx) =>
  linhas.reduce((s, l) => s + (col.tipo === 'calc' ? col.calc(l, dados, ctx) || 0 : num(l[col.id])), 0);

const formatoColuna = (col) =>
  col.formato || (col.tipo === 'moeda' ? 'moeda' : col.tipo === 'percentual' ? 'pct' : 'num');

function Tabela({ campo, valor, onChange, dados, desabilitado, ctx }) {
  const linhas = Array.isArray(valor) ? valor : [];
  const set = (i, col, v) => onChange(linhas.map((l, j) => (j === i ? { ...l, [col]: v } : l)));
  const novaLinha = () => onChange([...linhas, { id: Math.random().toString(36).slice(2, 10) }]);
  return (
    <div className="tabela-wrap">
      <table className="tabela">
        <thead>
          <tr>
            {campo.colunas.map((c) => (
              <th key={c.id} style={{ minWidth: c.largura || 120 }} className={c.tipo === 'calc' ? 'calc' : ''}>
                {c.label}
              </th>
            ))}
            {!desabilitado && <th className="acao" />}
          </tr>
        </thead>
        <tbody>
          {linhas.length === 0 && (
            <tr>
              <td colSpan={campo.colunas.length + 1} className="vazio">
                Nenhuma linha ainda.
              </td>
            </tr>
          )}
          {linhas.map((l, i) => (
            <tr key={i}>
              {campo.colunas.map((c) => (
                <td key={c.id} className={c.tipo === 'calc' ? 'calc' : ''}>
                  {c.tipo === 'calc' ? (
                    fmt(c.calc(l, dados, ctx), formatoColuna(c))
                  ) : (
                    <Entrada
                      tipo={c.tipo}
                      valor={l[c.id]}
                      opcoes={c.opcoes}
                      rotulos={c.rotulos}
                      desabilitado={desabilitado}
                      linhasTexto={2}
                      onChange={(v) => set(i, c.id, v)}
                    />
                  )}
                </td>
              ))}
              {!desabilitado && (
                <td className="acao">
                  <button className="icone" title="Remover linha" onClick={() => onChange(linhas.filter((_, j) => j !== i))}>
                    ×
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
        {campo.totais && linhas.length > 0 && (
          <tfoot>
            <tr>
              {campo.colunas.map((c, k) => (
                <td key={c.id} className={c.tipo === 'calc' ? 'calc' : ''}>
                  {campo.totais.includes(c.id) ? fmt(totalColuna(c, linhas, dados, ctx), formatoColuna(c)) : k === 0 ? 'Total' : ''}
                </td>
              ))}
              {!desabilitado && <td />}
            </tr>
          </tfoot>
        )}
      </table>
      {!desabilitado && (
        <button className="link" onClick={novaLinha}>
          + adicionar linha
        </button>
      )}
    </div>
  );
}

export function Campo({ campo, dados, onChange, desabilitado, ctx }) {
  const valor = dados[campo.id];
  const set = (v) => onChange({ ...dados, [campo.id]: v });
  let corpo;
  if (campo.tipo === 'calc') {
    corpo = <div className="calc-valor">{fmt(campo.calc(dados, ctx), campo.formato)}</div>;
  } else if (campo.tipo === 'info') {
    corpo = <div className="calc-valor">{ctx ? campo.texto(dados, ctx) : '—'}</div>;
  } else if (campo.tipo === 'acao') {
    corpo = (
      <div>
        <button className="sec pequeno" disabled={desabilitado || !ctx} onClick={() => onChange(campo.executar(dados, ctx))}>↧ {campo.label}</button>
      </div>
    );
  } else if (campo.tipo === 'alertas') {
    corpo = <Alertas lista={ctx?.alertas || []} />;
  } else if (campo.tipo === 'grafico') {
    corpo = ctx ? <Grafico {...campo.grafico(dados, ctx)} /> : null;
  } else if (campo.tipo === 'tabelaCalc') {
    corpo = <TabelaCalc colunas={campo.colunas} linhas={ctx ? campo.linhas(dados, ctx) : []} />;
  } else if (campo.tipo === 'custosPorProduto') {
    corpo = <PorItem itens={ctx?.lanc.m5.itens || []} valor={valor} onChange={set} desabilitado={desabilitado} rotuloItem="Produto (módulo 5)" rotuloValor="Custo unitário (R$)" extra={(p) => [['Preço de venda', fmt(p.precoUnit, 'moeda')], ['Qtde./mês', fmt(p.qtd, 'num0')]]} vazio="Cadastre primeiro os produtos no módulo 5 — Faturamento mensal." />;
  } else if (campo.tipo === 'vidaUtilPorBem') {
    corpo = <PorItem itens={ctx?.calc.depreciacaoLinhas || []} valor={valor} onChange={set} desabilitado={desabilitado} rotuloItem="Bem (módulo 1)" rotuloValor="Vida útil (anos)" numero placeholder="5" extra={(b) => [['Valor', fmt(b.valor, 'moeda')], ['Deprec. mensal', fmt(b.mensal, 'moeda')]]} vazio="Cadastre primeiro os bens no módulo 1 — Investimentos fixos." />;
  } else if (campo.tipo === 'anexos') {
    corpo = <Anexos valor={valor} onChange={set} desabilitado={desabilitado} rotulo={campo.rotulo} ctx={ctx} />;
  } else if (campo.tipo === 'imagem') {
    corpo = <EnviarImagem valor={valor === undefined && campo.herdar ? ctx?.D?.[campo.herdar[0]]?.[campo.herdar[1]] : valor} onChange={set} desabilitado={desabilitado} max={campo.max || 1400} tamanhoPlano={ctx?.D ? JSON.stringify(ctx.D).length : 0} legendaPadrao={campo.legenda} />;
  } else if (TIPOS_DIAGRAMA.includes(campo.tipo)) {
    corpo = <CampoDiagrama tipo={campo.tipo} valor={valor} onChange={set} desabilitado={desabilitado} ctx={ctx} legenda={campo.legenda} />;
  } else if (campo.tipo === 'capacidade') {
    corpo = <Capacidade valor={valor} onChange={set} desabilitado={desabilitado} ctx={ctx} />;
  } else if (campo.tipo === 'lista') {
    corpo = <Lista valor={valor} onChange={set} desabilitado={desabilitado} rotuloItem={campo.rotuloItem} />;
  } else if (campo.tipo === 'cnae') {
    corpo = <CampoCnae valor={valor} onChange={set} desabilitado={desabilitado} multiplo={campo.multiplo} />;
  } else if (campo.gerador) {
    corpo = <ComGerador campo={campo} valor={valor} onChange={set} desabilitado={desabilitado} />;
  } else if (campo.tipo === 'checks') {
    corpo = <Checks valor={valor} onChange={set} opcoes={campo.opcoes} desabilitado={desabilitado} />;
  } else if (campo.tipo === 'tabela') {
    corpo = <Tabela campo={campo} valor={valor} onChange={set} dados={dados} desabilitado={desabilitado} ctx={ctx} />;
  } else {
    corpo = (
      <Entrada
        tipo={campo.tipo}
        valor={valor === undefined || valor === '' ? campo.padrao ?? valor : valor}
        opcoes={campo.opcoes}
        rotulos={campo.rotulos}
        placeholder={campo.placeholder}
        desabilitado={desabilitado}
        linhasTexto={5}
        onChange={set}
      />
    );
  }
  const largura = ['tabela', 'imagem', 'capacidade', 'anexos', ...TIPOS_DIAGRAMA].includes(campo.tipo) ? 'inteira' : campo.largura || 'inteira';
  const auto = ['calc', 'info', 'tabelaCalc', 'grafico', 'alertas'].includes(campo.tipo);
  return (
    <div className={`campo w-${largura} tipo-${campo.tipo}`}>
      {campo.tipo !== 'acao' && (
        <label className="rotulo">
          {campo.label}
          {auto && <span className="tag-calc">automático</span>}
        </label>
      )}
      {corpo}
      {campo.ajuda && <small className="ajuda">{campo.ajuda}</small>}
    </div>
  );
}

// ---------- componentes do plano financeiro ----------
export function Alertas({ lista }) {
  return (
    <div className="alertas">
      {lista.map((a, i) => (
        <div key={i} className={'alerta ' + a.tone}>⚠ {a.texto}</div>
      ))}
    </div>
  );
}

export function TabelaCalc({ colunas, linhas }) {
  return (
    <div className="tabela-wrap">
      <table className="tabela">
        <thead>
          <tr>{colunas.map((c) => <th key={c.id} className={c.formato !== 'texto' ? 'calc' : ''}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            <tr key={i}>
              {colunas.map((c) => (
                <td key={c.id} className={c.formato !== 'texto' ? 'calc' : ''}>
                  {c.formato === 'texto' ? l[c.id] : l[c.id] === null || l[c.id] === undefined ? '—' : fmt(l[c.id], c.formato)}
                </td>
              ))}
            </tr>
          ))}
          {!linhas.length && <tr><td colSpan={colunas.length} className="vazio">Ainda sem dados: preencha os módulos anteriores.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

// Um valor digitado para cada item de outro módulo (ex.: custo de cada produto, vida útil de cada bem)
function PorItem({ itens, valor, onChange, desabilitado, rotuloItem, rotuloValor, extra, vazio, numero, placeholder }) {
  const v = valor && typeof valor === 'object' ? valor : {};
  if (!itens.length) return <p className="aviso">{vazio}</p>;
  const ext = extra(itens[0]).map(([r]) => r);
  return (
    <div className="tabela-wrap">
      <table className="tabela">
        <thead>
          <tr><th>{rotuloItem}</th>{ext.map((r) => <th key={r} className="calc">{r}</th>)}<th style={{ minWidth: 140 }}>{rotuloValor}</th></tr>
        </thead>
        <tbody>
          {itens.map((it) => (
            <tr key={it.id}>
              <td>{it.nome || '(sem nome)'}</td>
              {extra(it).map(([r, x]) => <td key={r} className="calc">{x}</td>)}
              <td>
                <Entrada tipo={numero ? 'numero' : 'moeda'} valor={v[it.id]} placeholder={placeholder} desabilitado={desabilitado} onChange={(x) => onChange({ ...v, [it.id]: x })} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
