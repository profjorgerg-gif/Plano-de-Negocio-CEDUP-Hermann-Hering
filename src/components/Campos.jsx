import { useState } from 'react';
import { num } from '../plano/secoes.js';
import { fmt } from '../format.js';
import { GERADORES, gerarCnpj } from '../plano/geradores.js';
import BuscaCnae from './BuscaCnae.jsx';

const ehNumerico = (t) => t === 'numero' || t === 'moeda' || t === 'percentual';
const sufixo = (t) => (t === 'percentual' ? '%' : t === 'moeda' ? 'R$' : '');

function Entrada({ tipo, valor, onChange, opcoes, placeholder, desabilitado, linhasTexto = 4 }) {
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
          <option key={o}>{o}</option>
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

export const valorColuna = (col, linha, dados) =>
  col.tipo === 'calc' ? col.calc(linha, dados) : linha[col.id];

export const totalColuna = (col, linhas, dados) =>
  linhas.reduce((s, l) => s + (col.tipo === 'calc' ? col.calc(l, dados) : num(l[col.id])), 0);

const formatoColuna = (col) =>
  col.formato || (col.tipo === 'moeda' ? 'moeda' : col.tipo === 'percentual' ? 'pct' : 'num');

function Tabela({ campo, valor, onChange, dados, desabilitado }) {
  const linhas = Array.isArray(valor) ? valor : [];
  const set = (i, col, v) => onChange(linhas.map((l, j) => (j === i ? { ...l, [col]: v } : l)));
  const novaLinha = () => onChange([...linhas, {}]);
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
                    fmt(c.calc(l, dados), formatoColuna(c))
                  ) : (
                    <Entrada
                      tipo={c.tipo}
                      valor={l[c.id]}
                      opcoes={c.opcoes}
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
                  {campo.totais.includes(c.id) ? fmt(totalColuna(c, linhas, dados), formatoColuna(c)) : k === 0 ? 'Total' : ''}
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

export function Campo({ campo, dados, onChange, desabilitado }) {
  const valor = dados[campo.id];
  const set = (v) => onChange({ ...dados, [campo.id]: v });
  let corpo;
  if (campo.tipo === 'calc') {
    corpo = <div className="calc-valor">{fmt(campo.calc(dados), campo.formato)}</div>;
  } else if (campo.tipo === 'lista') {
    corpo = <Lista valor={valor} onChange={set} desabilitado={desabilitado} rotuloItem={campo.rotuloItem} />;
  } else if (campo.tipo === 'cnae') {
    corpo = <CampoCnae valor={valor} onChange={set} desabilitado={desabilitado} multiplo={campo.multiplo} />;
  } else if (campo.gerador) {
    corpo = <ComGerador campo={campo} valor={valor} onChange={set} desabilitado={desabilitado} />;
  } else if (campo.tipo === 'checks') {
    corpo = <Checks valor={valor} onChange={set} opcoes={campo.opcoes} desabilitado={desabilitado} />;
  } else if (campo.tipo === 'tabela') {
    corpo = <Tabela campo={campo} valor={valor} onChange={set} dados={dados} desabilitado={desabilitado} />;
  } else {
    corpo = (
      <Entrada
        tipo={campo.tipo}
        valor={valor}
        opcoes={campo.opcoes}
        placeholder={campo.placeholder}
        desabilitado={desabilitado}
        linhasTexto={5}
        onChange={set}
      />
    );
  }
  const largura = campo.tipo === 'tabela' ? 'inteira' : campo.largura || 'inteira';
  return (
    <div className={`campo w-${largura} tipo-${campo.tipo}`}>
      <label className="rotulo">
        {campo.label}
        {campo.tipo === 'calc' && <span className="tag-calc">automático</span>}
      </label>
      {corpo}
      {campo.ajuda && <small className="ajuda">{campo.ajuda}</small>}
    </div>
  );
}
