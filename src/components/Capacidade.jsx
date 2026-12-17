// Capacidade de produção / atendimento por recursos, com gargalo (seção de Produção).
import { modeloCapacidade, recursosAtivos, calcularCapacidade, porHora } from '../producao/capacidade.js';
import { TabelaCalc } from './Campos.jsx';

const fmtN = (v, d = 0) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
const fmtP = (v) => (v === null || v === undefined ? '—' : fmtN(v * 100, 0) + '%');
const limpa = (s) => s.replace(/[^\d,.]/g, '');

function Num({ valor, onChange, ph, desabilitado, largura = 78 }) {
  return (
    <input className="cap-num" style={{ width: largura }} inputMode="decimal" value={valor ?? ''} placeholder={ph === undefined ? '' : String(ph).replace('.', ',')} disabled={desabilitado} onChange={(e) => onChange(limpa(e.target.value))} />
  );
}

export const segmentoDoPlano = (ctx) => ctx?.D?.identificacao?.segmento || '';

export function resultadoCapacidade(cap, ctx) {
  return calcularCapacidade(segmentoDoPlano(ctx), cap || {}, ctx?.lanc?.m5?.itens || []);
}

export default function Capacidade({ valor, onChange, desabilitado, ctx }) {
  const cap = valor && typeof valor === 'object' ? valor : {};
  const seg = segmentoDoPlano(ctx);
  const modelo = modeloCapacidade(seg);
  const { visiveis, catalogo } = recursosAtivos(modelo, cap);
  const r = resultadoCapacidade(cap, ctx);
  const f = cap.funcionamento || {};
  const set = (patch) => onChange({ ...cap, ...patch });
  const setF = (k, v) => set({ funcionamento: { ...f, [k]: v } });
  const setR = (id, k, v) => set({ recursos: { ...(cap.recursos || {}), [id]: { ...(cap.recursos?.[id] || {}), [k]: v } } });
  const itens = ctx?.lanc?.m5?.itens || [];
  const fora = cap.foraDaDemanda || [];
  const linhaDe = (id) => r.linhas.find((l) => l.r.id === id);

  return (
    <div className="capacidade">
      <div className={'cap-seg' + (seg ? '' : ' aviso')}>
        {seg ? <>Modelo do segmento <strong>{seg}</strong> · unidade: <strong>{modelo.unidade}</strong></> : <>O segmento ainda não foi escolhido na seção <strong>Identificação do negócio</strong>; por enquanto vale o modelo genérico.</>}
      </div>

      <h4 className="cap-tit">1. Funcionamento</h4>
      <div className="cap-grade">
        <label>Horas de funcionamento por dia<Num valor={f.horasDia} ph={8} onChange={(v) => setF('horasDia', v)} desabilitado={desabilitado} /></label>
        <label>Dias de trabalho no mês<Num valor={f.diasMes} ph={26} onChange={(v) => setF('diasMes', v)} desabilitado={desabilitado} /></label>
        <label>Eficiência (%)<Num valor={f.eficiencia} ph={85} onChange={(v) => setF('eficiencia', v)} desabilitado={desabilitado} /></label>
        <label>Fator do dia de pico<Num valor={f.pico} ph="1,3" onChange={(v) => setF('pico', v)} desabilitado={desabilitado} /></label>
      </div>
      <small className="ajuda">Eficiência: parte do tempo em que se produz ou atende de fato (descontando pausas, preparo e limpeza). Fator de pico: quanto o dia mais movimentado passa da média (1,3 = 30% acima). Horas úteis no mês: <strong>{fmtN(r.horasMes, 1)} h</strong>.</small>

      <h4 className="cap-tit">2. Demanda do mês</h4>
      <p className="mini">{modelo.demandaDica}</p>
      {itens.length > 0 ? (
        <div className="cap-itens">
          {itens.map((it) => (
            <label key={it.id} className="check">
              <input type="checkbox" disabled={desabilitado} checked={!fora.includes(it.id)} onChange={(e) => set({ foraDaDemanda: e.target.checked ? fora.filter((x) => x !== it.id) : [...fora, it.id] })} />
              {it.nome || 'Produto'} <span className="mini">({fmtN(it.qtd)} por mês)</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="mini">Os produtos e as quantidades vêm do módulo 5 — Faturamento mensal (ainda vazio).</p>
      )}
      <div className="cap-grade">
        {modelo.porCliente && <label>Itens comprados por cliente (média)<Num valor={cap.porCliente} ph={modelo.porCliente} onChange={(v) => set({ porCliente: v })} desabilitado={desabilitado} /></label>}
        <label>Ou informe a demanda ({modelo.unidade} por mês)<Num valor={cap.demandaManual} ph="automática" onChange={(v) => set({ demandaManual: v })} desabilitado={desabilitado} largura={110} /></label>
        <div className="cap-dem">Demanda considerada: <strong>{fmtN(r.demanda)} {modelo.unidade}</strong> <span className="mini">({r.fonteDemanda})</span></div>
      </div>

      <h4 className="cap-tit">3. Recursos</h4>
      <div className="tabela-wrap">
        <table className="tabela cap-tabela">
          <thead>
            <tr><th style={{ minWidth: 200 }}>Recurso</th><th>Qtde.</th><th style={{ minWidth: 230 }}>Ritmo de cada um</th><th>% da demanda que usa</th><th className="calc">Por hora</th><th className="calc">Capacidade/mês</th><th className="calc">Uso</th></tr>
          </thead>
          <tbody>
            {visiveis.map((rec) => {
              const v = cap.recursos?.[rec.id] || {};
              const l = linhaDe(rec.id);
              const ehG = r.gargalo && r.gargalo.r.id === rec.id;
              return (
                <tr key={rec.id} className={ehG ? 'gargalo' : ''}>
                  <td>{rec.nome}{ehG && <span className="tag-garg">gargalo</span>}<div className="mini">{rec.mod}</div></td>
                  <td><Num valor={v.qtd} ph={rec.ph?.qtd} onChange={(x) => setR(rec.id, 'qtd', x)} desabilitado={desabilitado} largura={60} /></td>
                  <td className="cap-ritmo">
                    {rec.tipo === 'taxa' && <label>{rec.taxaRot}<Num valor={v.taxa} ph={rec.ph?.taxa} onChange={(x) => setR(rec.id, 'taxa', x)} desabilitado={desabilitado} /></label>}
                    {rec.tipo === 'lote' && (
                      <>
                        <label>{rec.loteRot}<Num valor={v.lote} ph={rec.ph?.lote} onChange={(x) => setR(rec.id, 'lote', x)} desabilitado={desabilitado} /></label>
                        <label>{rec.cicloRot}<Num valor={v.ciclo} ph={rec.ph?.ciclo} onChange={(x) => setR(rec.id, 'ciclo', x)} desabilitado={desabilitado} /></label>
                      </>
                    )}
                    {rec.tipo === 'servico' && (
                      <>
                        <label>{rec.duracaoRot}<Num valor={v.duracao} ph={rec.ph?.duracao} onChange={(x) => setR(rec.id, 'duracao', x)} desabilitado={desabilitado} /></label>
                        {rec.porRot && <label>{rec.porRot}<Num valor={v.por} ph={rec.ph?.por} onChange={(x) => setR(rec.id, 'por', x)} desabilitado={desabilitado} /></label>}
                        {rec.visRot && <label>{rec.visRot}<Num valor={v.vis} ph={rec.ph?.vis} onChange={(x) => setR(rec.id, 'vis', x)} desabilitado={desabilitado} /></label>}
                      </>
                    )}
                  </td>
                  <td><Num valor={v.parcela} ph={100} onChange={(x) => setR(rec.id, 'parcela', x)} desabilitado={desabilitado} largura={60} /></td>
                  <td className="calc">{fmtN(porHora(rec, v), 1)}</td>
                  <td className="calc">{l?.preenchido ? fmtN(l.capEq) : '—'}</td>
                  <td className="calc">{fmtP(l?.uso)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!desabilitado && catalogo.length > 0 && (
        <div className="cap-incluir">
          <select value="" onChange={(e) => e.target.value && set({ ativos: [...(cap.ativos || []), e.target.value] })}>
            <option value="">+ Incluir outro recurso que a empresa tem…</option>
            {catalogo.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
      )}
      <small className="ajuda">Os números em cinza são exemplos: digite os da sua empresa. "% da demanda que usa" serve para recursos que só parte dos clientes usa (ex.: 40% comem no local). A capacidade da empresa é a do recurso mais limitado: o gargalo.</small>

      <h4 className="cap-tit">4. Resultado</h4>
      <ResumoCapacidade r={r} />
    </div>
  );
}

export function ResumoCapacidade({ r }) {
  if (!r || r.capacidade === null || r.capacidade === undefined) return <p className="mini">Informe a quantidade e o ritmo de ao menos um recurso para calcular a capacidade.</p>;
  const u = r.modelo.unidade;
  return (
    <div className="cap-resumo">
      <div className="cap-cartoes">
        <div><span>Capacidade mensal</span><strong>{fmtN(r.capacidade)} {u}</strong></div>
        <div><span>Demanda prevista</span><strong>{fmtN(r.demanda)} {u}</strong></div>
        <div><span>Utilização média</span><strong>{fmtP(r.utilizacao)}</strong></div>
        <div><span>Utilização no pico</span><strong>{fmtP(r.utilizacaoPico)}</strong></div>
        <div><span>Gargalo</span><strong>{r.gargalo.r.nome}</strong></div>
      </div>
      {r.situacao && <div className={'alerta ' + (r.situacao.tom === 'erro' ? 'rose' : r.situacao.tom === 'ok' ? 'emerald' : 'gold')}>{r.situacao.texto}</div>}
      {r.opcoes?.length > 0 && (
        <div className="cap-opcoes">
          <strong>Como ajustar (escolha uma ou combine):</strong>
          <ul>{r.opcoes.map((o, i) => <li key={i}>{o}</li>)}</ul>
        </div>
      )}
    </div>
  );
}

// Versão para o documento final
export function CapacidadeDoc({ cap, ctx }) {
  const r = resultadoCapacidade(cap, ctx);
  const linhas = r.linhas.filter((l) => l.preenchido).map((l) => ({ nome: l.r.nome + (r.gargalo?.r.id === l.r.id ? ' (gargalo)' : ''), qtd: l.qtd, porHora: l.qtd * l.porHora, capMes: l.capEq, uso: l.uso === null || l.uso === undefined ? null : l.uso * 100 }));
  return (
    <>
      <p>
        Funcionamento: {fmtN(r.horasDia, 1)} h por dia, {fmtN(r.diasMes)} dias por mês, eficiência de {fmtN(r.efic)}% ({fmtN(r.horasMes, 1)} horas úteis por mês). Demanda prevista: {fmtN(r.demanda)} {r.modelo.unidade} por mês ({r.fonteDemanda}).
      </p>
      <p className="legenda">Tabela — Capacidade por recurso</p>
      <TabelaCalc
        colunas={[{ id: 'nome', label: 'Recurso', formato: 'texto' }, { id: 'qtd', label: 'Qtde.', formato: 'num0' }, { id: 'porHora', label: `${r.modelo.unidade} por hora`, formato: 'num1' }, { id: 'capMes', label: 'Capacidade/mês', formato: 'num0' }, { id: 'uso', label: 'Uso', formato: 'pct' }]}
        linhas={linhas}
      />
      <p className="fonte">Fonte: elaborado pela equipe.</p>
      {r.capacidade !== null && r.capacidade !== undefined && (
        <p>
          A capacidade mensal é de {fmtN(r.capacidade)} {r.modelo.unidade}, limitada por "{r.gargalo.r.nome.toLowerCase()}". A utilização média é de {fmtP(r.utilizacao)} e, no dia de pico, de {fmtP(r.utilizacaoPico)}. {r.situacao?.texto}
        </p>
      )}
    </>
  );
}
