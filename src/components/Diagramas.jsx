// =====================================================================
// Imagens e diagramas do plano: envio de imagem (reduzida no navegador e
// guardada no próprio plano), organograma, fluxograma e leiaute.
// Os diagramas são guardados como dados (não como imagem) e desenhados em
// SVG, então ficam nítidos na tela, na impressão e no PDF.
// =====================================================================
import { useRef, useState } from 'react';

const novoId = () => Math.random().toString(36).slice(2, 9);
const LIMITE_IMAGEM = 450 * 1024; // por imagem, depois de reduzida
const LIMITE_PLANO = 880 * 1024; // o documento do plano no Firestore aceita até 1 MB

// ---------------------------------------------------------------------
// Imagem
// ---------------------------------------------------------------------
export function reduzirImagem(arquivo, max = 1400) {
  return new Promise((ok, erro) => {
    if (!arquivo || !/^image\//.test(arquivo.type)) return erro(new Error('Escolha um arquivo de imagem (PNG, JPG ou WEBP).'));
    const leitor = new FileReader();
    leitor.onerror = () => erro(new Error('Não foi possível ler o arquivo.'));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => erro(new Error('Não foi possível abrir a imagem.'));
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * k), h = Math.round(img.height * k);
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const g = cv.getContext('2d');
        let url = '';
        if (arquivo.type === 'image/png') {
          g.drawImage(img, 0, 0, w, h);
          url = cv.toDataURL('image/png');
        }
        if (!url || url.length > 300 * 1024) {
          g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
          for (const q of [0.82, 0.7, 0.58, 0.45]) {
            url = cv.toDataURL('image/jpeg', q);
            if (url.length <= LIMITE_IMAGEM) break;
          }
        }
        if (url.length > LIMITE_IMAGEM) return erro(new Error('A imagem continua grande demais mesmo reduzida. Recorte ou use uma imagem mais simples.'));
        ok({ src: url, largura: w, altura: h, nome: arquivo.name });
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

export function EnviarImagem({ valor, onChange, desabilitado, max = 1400, tamanhoPlano = 0, legendaPadrao = '' }) {
  const ref = useRef(null);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const escolher = async (e) => {
    const arq = e.target.files?.[0];
    e.target.value = '';
    if (!arq) return;
    setErro(''); setOcupado(true);
    try {
      const r = await reduzirImagem(arq, max);
      const atual = valor?.src?.length || 0;
      if (tamanhoPlano - atual + r.src.length > LIMITE_PLANO)
        throw new Error('O plano ficaria grande demais para ser salvo. Use uma imagem menor ou, nos diagramas, desenhe na própria plataforma.');
      onChange({ ...r, legenda: valor?.legenda || legendaPadrao });
    } catch (x) {
      setErro(x.message);
    }
    setOcupado(false);
  };
  return (
    <div className="img-campo">
      {valor?.src ? (
        <figure className="img-previa">
          <img src={valor.src} alt={valor.legenda || 'Imagem enviada pela equipe'} />
          <figcaption>
            {valor.nome} · {valor.largura}×{valor.altura} px · {Math.round((valor.src.length * 0.75) / 1024)} KB
          </figcaption>
        </figure>
      ) : (
        <div className="img-vazia">Nenhuma imagem enviada.</div>
      )}
      {!desabilitado && (
        <div className="img-acoes">
          <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={escolher} />
          <button className="sec pequeno" disabled={ocupado} onClick={() => ref.current?.click()}>
            {ocupado ? 'Reduzindo…' : valor?.src ? 'Trocar imagem' : '⇪ Enviar imagem'}
          </button>
          {valor?.src && <button className="link perigo" onClick={() => onChange(null)}>Remover</button>}
        </div>
      )}
      {valor?.src && (
        <label className="img-legenda">
          Legenda da figura
          <input value={valor.legenda || ''} disabled={desabilitado} placeholder={legendaPadrao} onChange={(e) => onChange({ ...valor, legenda: e.target.value })} />
        </label>
      )}
      {erro && <p className="erro">{erro}</p>}
      <small className="ajuda">A imagem é reduzida automaticamente antes de ser salva (até {max} px no maior lado).</small>
    </div>
  );
}

// ---------------------------------------------------------------------
// utilidades de texto em SVG
// ---------------------------------------------------------------------
function quebrar(texto, max) {
  const palavras = String(texto || '').split(/\s+/).filter(Boolean);
  const linhas = [];
  let atual = '';
  palavras.forEach((p) => {
    if ((atual + ' ' + p).trim().length > max && atual) { linhas.push(atual); atual = p; }
    else atual = (atual + ' ' + p).trim();
  });
  if (atual) linhas.push(atual);
  return linhas.length ? linhas : [''];
}
function TextoSvg({ x, y, linhas, tam = 12, peso = 400, cor = '#1f2937', ancora = 'middle' }) {
  const y0 = y - ((linhas.length - 1) * tam * 1.2) / 2;
  return (
    <text x={x} y={y0} fontSize={tam} fontWeight={peso} fill={cor} textAnchor={ancora} dominantBaseline="middle" fontFamily="Arial, Helvetica, sans-serif">
      {linhas.map((l, i) => <tspan key={i} x={x} dy={i ? tam * 1.2 : 0}>{l}</tspan>)}
    </text>
  );
}

// ---------------------------------------------------------------------
// Organograma
// ---------------------------------------------------------------------
const OW = 168, OH = 62, OGX = 22, OGY = 54;
export function OrganogramaSVG({ nos = [] }) {
  const validos = nos.filter((x) => (x.cargo || '').trim());
  if (!validos.length) return <p className="mini">Inclua os cargos para ver o organograma.</p>;
  const ids = new Set(validos.map((x) => x.id));
  const raizes = validos.filter((x) => !x.superior || !ids.has(x.superior) || x.superior === x.id);
  const pos = {};
  let maxProf = 0;
  const copia = validos.map((x) => ({ ...x }));
  const porId = Object.fromEntries(copia.map((x) => [x.id, x]));
  const filhosC = (id) => copia.filter((x) => x.superior === id && x.id !== id);
  const larg = (no, vis = new Set()) => {
    if (vis.has(no.id)) return OW;
    vis.add(no.id);
    const fs = filhosC(no.id);
    no.__w = Math.max(OW, fs.length ? fs.reduce((s, f) => s + larg(f, vis), 0) + OGX * (fs.length - 1) : OW);
    return no.__w;
  };
  const raizesC = raizes.map((r) => porId[r.id]);
  raizesC.forEach((r) => larg(r));
  const vis = new Set();
  let x = 10;
  const colocarC = (no, x0, prof) => {
    if (vis.has(no.id)) return;
    vis.add(no.id);
    maxProf = Math.max(maxProf, prof);
    pos[no.id] = { x: x0 + no.__w / 2, y: 20 + prof * (OH + OGY) };
    const fs = filhosC(no.id);
    let xx = x0 + (no.__w - (fs.reduce((s, f) => s + f.__w, 0) + OGX * Math.max(0, fs.length - 1))) / 2;
    fs.forEach((f) => { colocarC(f, xx, prof + 1); xx += f.__w + OGX; });
  };
  raizesC.forEach((r) => { colocarC(r, x, 0); x += r.__w + OGX * 2; });
  // cargos presos em ciclo (A responde a B e B a A) entram como topo, para não sumirem
  copia.filter((no) => !pos[no.id]).forEach((no) => { no.superior = ''; larg(no); raizesC.push(no); colocarC(no, x, 0); x += no.__w + OGX * 2; });
  const W = Math.max(x - OGX * 2 + 10, OW + 20), H = 20 + (maxProf + 1) * (OH + OGY) - OGY + 20;
  const linhas = [];
  copia.forEach((no) => {
    const fs = filhosC(no.id).filter((f) => pos[f.id]);
    if (!fs.length || !pos[no.id]) return;
    const p = pos[no.id], yMeio = p.y + OH + OGY / 2;
    linhas.push(<line key={no.id + 'v'} x1={p.x} y1={p.y + OH} x2={p.x} y2={yMeio} />);
    const xs = fs.map((f) => pos[f.id].x);
    if (fs.length > 1) linhas.push(<line key={no.id + 'h'} x1={Math.min(...xs)} y1={yMeio} x2={Math.max(...xs)} y2={yMeio} />);
    fs.forEach((f) => linhas.push(<line key={f.id + 'c'} x1={pos[f.id].x} y1={yMeio} x2={pos[f.id].x} y2={pos[f.id].y} strokeDasharray={f.assessoria ? '5 4' : undefined} />));
  });
  // raízes lado a lado (sócios) ficam ligadas por uma linha horizontal
  if (raizesC.length > 1) {
    const xs = raizesC.map((r) => pos[r.id].x);
    linhas.push(<line key="socios" x1={Math.min(...xs) + OW / 2} y1={20 + OH / 2} x2={Math.max(...xs) - OW / 2} y2={20 + OH / 2} />);
  }
  return (
    <svg className="diagrama" viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: W }} role="img" aria-label="Organograma">
      <g stroke="#475569" strokeWidth="1.4" fill="none">{linhas}</g>
      {copia.filter((no) => pos[no.id]).map((no) => {
        const p = pos[no.id];
        const cargo = quebrar(no.cargo, 22).slice(0, 2);
        return (
          <g key={no.id}>
            <rect x={p.x - OW / 2} y={p.y} width={OW} height={OH} rx="6" fill={no.assessoria ? '#f8fafc' : '#e8eefc'} stroke="#1e3a8a" strokeWidth="1.4" strokeDasharray={no.assessoria ? '5 4' : undefined} />
            <TextoSvg x={p.x} y={p.y + (no.nome ? OH / 2 - 8 : OH / 2)} linhas={cargo} tam={11.5} peso={700} cor="#1e3a8a" />
            {no.nome && <TextoSvg x={p.x} y={p.y + OH - 12} linhas={[String(no.nome).slice(0, 28)]} tam={10.5} cor="#334155" />}
          </g>
        );
      })}
    </svg>
  );
}

function EditorOrganograma({ valor, onChange, desabilitado, ctx }) {
  const nos = valor?.nos || [];
  const set = (lista) => onChange({ ...valor, nos: lista });
  const mudar = (id, k, v) => set(nos.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const doQuadro = () => {
    const quadro = (ctx?.D?.rotinas?.quadro || []).filter((q) => (q.cargo || '').trim());
    const lista = [...nos];
    quadro.forEach((q) => { if (!lista.some((x) => x.cargo === q.cargo)) lista.push({ id: novoId(), cargo: q.cargo, nome: '', superior: '', __resp: q.subordinacao }); });
    lista.forEach((x) => {
      if (x.__resp && !x.superior) {
        const chefe = lista.find((y) => y.id !== x.id && y.cargo && y.cargo.toLowerCase().startsWith(String(x.__resp).toLowerCase().trim()));
        if (chefe) x.superior = chefe.id;
      }
      delete x.__resp;
    });
    set(lista);
  };
  return (
    <div className="diag-editor">
      {!desabilitado && (
        <div className="diag-barra">
          <button className="sec pequeno" onClick={() => set([...nos, { id: novoId(), cargo: '', nome: '', superior: nos[0]?.id || '' }])}>+ Incluir cargo</button>
          <button className="sec pequeno" onClick={doQuadro}>↧ Trazer os cargos do Quadro de pessoal</button>
        </div>
      )}
      {nos.length > 0 && (
        <div className="tabela-wrap">
          <table className="tabela">
            <thead><tr><th style={{ minWidth: 190 }}>Cargo / setor</th><th style={{ minWidth: 150 }}>Nome (opcional)</th><th style={{ minWidth: 170 }}>Responde a</th><th>Assessoria</th><th /></tr></thead>
            <tbody>
              {nos.map((no) => (
                <tr key={no.id}>
                  <td><input value={no.cargo} disabled={desabilitado} placeholder="Ex.: Gerente" onChange={(e) => mudar(no.id, 'cargo', e.target.value)} /></td>
                  <td><input value={no.nome || ''} disabled={desabilitado} onChange={(e) => mudar(no.id, 'nome', e.target.value)} /></td>
                  <td>
                    <select value={no.superior || ''} disabled={desabilitado} onChange={(e) => mudar(no.id, 'superior', e.target.value)}>
                      <option value="">— topo (ninguém) —</option>
                      {nos.filter((x) => x.id !== no.id && x.cargo).map((x) => <option key={x.id} value={x.id}>{x.cargo}</option>)}
                    </select>
                  </td>
                  <td style={{ textAlign: 'center' }}><input type="checkbox" checked={!!no.assessoria} disabled={desabilitado} onChange={(e) => mudar(no.id, 'assessoria', e.target.checked)} title="Assessoria ou serviço terceirizado (linha tracejada)" /></td>
                  <td>{!desabilitado && <button className="link perigo" onClick={() => set(nos.filter((x) => x.id !== no.id).map((x) => (x.superior === no.id ? { ...x, superior: no.superior || '' } : x)))}>×</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <small className="ajuda">Quem fica no topo não responde a ninguém (por exemplo, os sócios). Marque "Assessoria" para contador, RH ou outro serviço de apoio, que aparece com linha tracejada.</small>
      <div className="diag-previa"><OrganogramaSVG nos={nos} /></div>
    </div>
  );
}

// ---------------------------------------------------------------------
// Fluxograma
// ---------------------------------------------------------------------
export const TIPOS_PASSO = {
  inicio: 'Início',
  processo: 'Atividade (processo)',
  decisao: 'Decisão (sim/não)',
  documento: 'Documento',
  espera: 'Espera / estoque',
  fim: 'Fim',
};
const FW = 230, FX = 30 + FW / 2;
const altPasso = (t) => (t === 'decisao' ? 86 : t === 'inicio' || t === 'fim' ? 44 : 56);
export function FluxogramaSVG({ passos = [] }) {
  const ps = passos.filter((p) => (p.texto || '').trim() || p.tipo === 'inicio' || p.tipo === 'fim');
  if (!ps.length) return <p className="mini">Inclua as etapas para ver o fluxograma.</p>;
  const GAP = 34;
  let y = 16;
  const pos = ps.map((p) => { const h = altPasso(p.tipo); const r = { y, h }; y += h + GAP; return r; });
  const desvios = ps.map((p, i) => ({ p, i })).filter(({ p }) => p.tipo === 'decisao' && p.nao && ps.some((q) => q.id === p.nao));
  const W = FX + FW / 2 + 40 + desvios.length * 22 + 20;
  const H = y - GAP + 16;
  const forma = (p, r) => {
    const x0 = FX - FW / 2, cx = FX, cy = r.y + r.h / 2;
    const comum = { fill: '#eef6ff', stroke: '#1e3a8a', strokeWidth: 1.5 };
    if (p.tipo === 'inicio' || p.tipo === 'fim') return <rect x={x0 + 30} y={r.y} width={FW - 60} height={r.h} rx={r.h / 2} {...comum} fill="#dcfce7" stroke="#166534" />;
    if (p.tipo === 'decisao') return <polygon points={`${cx},${r.y} ${x0 + FW},${cy} ${cx},${r.y + r.h} ${x0},${cy}`} {...comum} fill="#fef9c3" stroke="#a16207" />;
    if (p.tipo === 'documento') return <path d={`M${x0},${r.y} h${FW} v${r.h - 8} q${-FW / 4},14 ${-FW / 2},0 t${-FW / 2},0 z`} {...comum} fill="#f5f3ff" stroke="#6d28d9" />;
    if (p.tipo === 'espera') return <polygon points={`${x0 + 20},${r.y} ${x0 + FW - 20},${r.y} ${cx},${r.y + r.h}`} {...comum} fill="#ffedd5" stroke="#c2410c" />;
    return <rect x={x0} y={r.y} width={FW} height={r.h} rx="3" {...comum} />;
  };
  const rotulo = (p) => p.texto || TIPOS_PASSO[p.tipo];
  return (
    <svg className="diagrama" viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: W }} role="img" aria-label="Fluxograma">
      <defs>
        <marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#475569" /></marker>
      </defs>
      <g stroke="#475569" strokeWidth="1.4" fill="none">
        {ps.map((p, i) => {
          if (i === ps.length - 1 || p.tipo === 'fim') return null;
          const a = pos[i], b = pos[i + 1];
          return <line key={'s' + i} x1={FX} y1={a.y + a.h} x2={FX} y2={b.y - 1} markerEnd="url(#seta)" />;
        })}
        {desvios.map(({ p, i }, k) => {
          const j = ps.findIndex((q) => q.id === p.nao);
          const a = pos[i], b = pos[j];
          const xl = FX + FW / 2 + 26 + k * 22, ya = a.y + a.h / 2, yb = b.y + b.h / 2;
          const xb = FX + (ps[j].tipo === 'inicio' || ps[j].tipo === 'fim' ? FW / 2 - 30 : ps[j].tipo === 'espera' ? FW / 4 : FW / 2);
          return <path key={'d' + i} d={`M${FX + FW / 2},${ya} H${xl} V${yb} H${xb + 1}`} markerEnd="url(#seta)" />;
        })}
      </g>
      {ps.map((p, i) => {
        const r = pos[i];
        const linhas = quebrar(rotulo(p), p.tipo === 'decisao' ? 22 : 32).slice(0, p.tipo === 'decisao' ? 3 : 3);
        return (
          <g key={p.id || i}>
            {forma(p, r)}
            <TextoSvg x={FX} y={r.y + (p.tipo === 'espera' ? r.h / 3 : r.h / 2)} linhas={linhas} tam={11.5} />
            {p.tipo === 'decisao' && i < ps.length - 1 && <text x={FX + 8} y={r.y + r.h + 14} fontSize="11" fill="#166534" fontFamily="Arial">Sim</text>}
            {p.tipo === 'decisao' && p.nao && <text x={FX + FW / 2 + 4} y={r.y + r.h / 2 - 6} fontSize="11" fill="#b91c1c" fontFamily="Arial">Não</text>}
          </g>
        );
      })}
    </svg>
  );
}

function EditorFluxograma({ valor, onChange, desabilitado, ctx }) {
  const passos = valor?.passos || [];
  const set = (lista) => onChange({ ...valor, passos: lista });
  const mudar = (id, k, v) => set(passos.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const mover = (i, d) => { const n = [...passos]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n); };
  const doProcesso = () => {
    const etapas = (ctx?.D?.producao?.processos || []).filter((e) => (e.etapa || '').trim());
    if (!etapas.length) return;
    const lista = [{ id: novoId(), tipo: 'inicio', texto: 'Início' }, ...etapas.map((e) => ({ id: novoId(), tipo: 'processo', texto: e.etapa })), { id: novoId(), tipo: 'fim', texto: 'Fim' }];
    set(passos.length ? [...passos, ...lista.slice(1, -1)] : lista);
  };
  return (
    <div className="diag-editor">
      {!desabilitado && (
        <div className="diag-barra">
          <button className="sec pequeno" onClick={() => set([...passos, { id: novoId(), tipo: passos.length ? 'processo' : 'inicio', texto: passos.length ? '' : 'Início' }])}>+ Incluir etapa</button>
          <button className="sec pequeno" onClick={doProcesso}>↧ Trazer as etapas do processo operacional</button>
        </div>
      )}
      {passos.length > 0 && (
        <div className="tabela-wrap">
          <table className="tabela">
            <thead><tr><th style={{ width: 40 }}>Nº</th><th style={{ minWidth: 150 }}>Símbolo</th><th style={{ minWidth: 220 }}>Texto</th><th style={{ minWidth: 170 }}>Se "Não", vai para</th><th /></tr></thead>
            <tbody>
              {passos.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td>
                    <select value={p.tipo} disabled={desabilitado} onChange={(e) => mudar(p.id, 'tipo', e.target.value)}>
                      {Object.entries(TIPOS_PASSO).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                    </select>
                  </td>
                  <td><input value={p.texto || ''} disabled={desabilitado} placeholder={p.tipo === 'decisao' ? 'Ex.: Produto aprovado?' : 'Ex.: Receber o pedido'} onChange={(e) => mudar(p.id, 'texto', e.target.value)} /></td>
                  <td>
                    {p.tipo === 'decisao' ? (
                      <select value={p.nao || ''} disabled={desabilitado} onChange={(e) => mudar(p.id, 'nao', e.target.value)}>
                        <option value="">— escolha a etapa —</option>
                        {passos.filter((x) => x.id !== p.id).map((x) => <option key={x.id} value={x.id}>{passos.indexOf(x) + 1}. {x.texto || TIPOS_PASSO[x.tipo]}</option>)}
                      </select>
                    ) : <span className="mini">—</span>}
                  </td>
                  <td className="acoes-linha">
                    {!desabilitado && (
                      <>
                        <button className="link" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
                        <button className="link" disabled={i === passos.length - 1} onClick={() => mover(i, 1)}>↓</button>
                        <button className="link perigo" onClick={() => set(passos.filter((x) => x.id !== p.id).map((x) => (x.nao === p.id ? { ...x, nao: '' } : x)))}>×</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <small className="ajuda">As etapas seguem de cima para baixo. Na decisão, o "Sim" segue para a próxima etapa e o "Não" vai para a etapa que você escolher (para voltar a uma etapa anterior ou pular adiante).</small>
      <div className="diag-previa"><FluxogramaSVG passos={passos} /></div>
    </div>
  );
}

// ---------------------------------------------------------------------
// Leiaute (planta baixa simplificada, em escala)
// ---------------------------------------------------------------------
export const PECAS = {
  balcao: { nome: 'Balcão / caixa', w: 1.6, h: 0.6, cor: '#e7c590' },
  vitrine: { nome: 'Vitrine / expositor', w: 1.2, h: 0.5, cor: '#b9dbf5' },
  prateleira: { nome: 'Prateleira / arara', w: 1.5, h: 0.4, cor: '#c7e5b3' },
  mesa: { nome: 'Mesa', w: 0.8, h: 0.8, cor: '#e8c9a7' },
  cadeira: { nome: 'Cadeira', w: 0.45, h: 0.45, cor: '#f1dcc4' },
  sofa: { nome: 'Sofá / espera', w: 1.6, h: 0.8, cor: '#d9cbe9' },
  equipamento: { nome: 'Equipamento / máquina', w: 1.0, h: 0.8, cor: '#d4d4d8' },
  bancada: { nome: 'Bancada', w: 1.8, h: 0.7, cor: '#d6d3cf' },
  provador: { nome: 'Provador', w: 1.0, h: 1.0, cor: '#fbcfe8' },
  estoque: { nome: 'Estoque / depósito', w: 2.0, h: 1.5, cor: '#f3e4b5' },
  banheiro: { nome: 'Banheiro', w: 1.6, h: 1.5, cor: '#d5ebf5' },
  escritorio: { nome: 'Escritório', w: 2.0, h: 2.0, cor: '#e2e8f0' },
  porta: { nome: 'Porta', w: 0.9, h: 0.15, cor: '#92400e' },
  janela: { nome: 'Janela', w: 1.2, h: 0.12, cor: '#38bdf8' },
  outro: { nome: 'Outro', w: 1.0, h: 1.0, cor: '#e5e7eb' },
};
const ESC = 60; // pixels por metro no desenho
const arred = (v) => Math.round(v * 10) / 10;
const nm = (v, padrao) => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) && x > 0 ? x : padrao; };

export function LeiauteSVG({ valor, selecionado, onSelecionar, onMover, editavel }) {
  const L = nm(valor?.largura, 8), P = nm(valor?.profundidade, 6);
  const itens = valor?.itens || [];
  const svgRef = useRef(null);
  const arrasto = useRef(null);
  const M = 0.9; // margem em metros para as cotas
  const pt = (e) => {
    const s = svgRef.current;
    const p = s.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const r = p.matrixTransform(s.getScreenCTM().inverse());
    return { x: r.x / ESC - M, y: r.y / ESC - M };
  };
  const inicio = (e, it) => {
    if (!editavel) return;
    e.preventDefault();
    onSelecionar?.(it.id);
    const p = pt(e);
    arrasto.current = { id: it.id, dx: p.x - it.x, dy: p.y - it.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const mover = (e) => {
    const a = arrasto.current;
    if (!a) return;
    const it = itens.find((x) => x.id === a.id);
    if (!it) return;
    const w = it.rot ? it.h : it.w, h = it.rot ? it.w : it.h;
    const p = pt(e);
    const x = Math.min(Math.max(-0.1, arred(p.x - a.dx)), arred(L - w + 0.1));
    const y = Math.min(Math.max(-0.1, arred(p.y - a.dy)), arred(P - h + 0.1));
    if (x !== it.x || y !== it.y) onMover?.(it.id, x, y);
  };
  const fim = () => { arrasto.current = null; };
  const W = (L + 2 * M) * ESC, H = (P + 2 * M) * ESC;
  const grade = [];
  for (let i = 1; i < L; i++) grade.push(<line key={'gx' + i} x1={i * ESC} y1={0} x2={i * ESC} y2={P * ESC} />);
  for (let j = 1; j < P; j++) grade.push(<line key={'gy' + j} x1={0} y1={j * ESC} x2={L * ESC} y2={j * ESC} />);
  return (
    <svg
      ref={svgRef}
      className={'diagrama leiaute' + (editavel ? ' editavel' : '')}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      style={{ maxWidth: Math.max(W, 520) }}
      onPointerMove={mover}
      onPointerUp={fim}
      onPointerLeave={fim}
      onPointerDown={(e) => { if (e.target === e.currentTarget) onSelecionar?.(null); }}
      role="img"
      aria-label="Leiaute"
    >
      <g transform={`translate(${M * ESC},${M * ESC})`}>
        <rect x={0} y={0} width={L * ESC} height={P * ESC} fill="#ffffff" />
        <g stroke="#e5e7eb" strokeWidth="1">{grade}</g>
        <rect x={0} y={0} width={L * ESC} height={P * ESC} fill="none" stroke="#111827" strokeWidth="5" />
        {itens.map((it) => {
          const pc = PECAS[it.tipo] || PECAS.outro;
          const w = (it.rot ? it.h : it.w) * ESC, h = (it.rot ? it.w : it.h) * ESC;
          const sel = selecionado === it.id;
          const linhas = quebrar(it.nome || pc.nome, Math.max(6, Math.floor(w / 7))).slice(0, Math.max(1, Math.floor(h / 13)));
          const tam = Math.max(8, Math.min(12, h / 2.4, w / 6));
          return (
            <g key={it.id} onPointerDown={(e) => inicio(e, it)} style={{ cursor: editavel ? 'move' : 'default' }}>
              <rect x={it.x * ESC} y={it.y * ESC} width={w} height={h} fill={it.cor || pc.cor} stroke={sel ? '#ea580c' : '#374151'} strokeWidth={sel ? 3 : 1.2} rx={it.tipo === 'mesa' ? 3 : 1} />
              {it.tipo !== 'porta' && it.tipo !== 'janela' && h >= 14 && w >= 22 && <TextoSvg x={it.x * ESC + w / 2} y={it.y * ESC + h / 2} linhas={linhas} tam={tam} />}
            </g>
          );
        })}
      </g>
      {/* cotas */}
      <g fontFamily="Arial" fontSize="13" fill="#374151" stroke="#374151">
        <line x1={M * ESC} y1={M * ESC - 22} x2={(M + L) * ESC} y2={M * ESC - 22} strokeWidth="1" />
        <line x1={M * ESC} y1={M * ESC - 28} x2={M * ESC} y2={M * ESC - 16} /><line x1={(M + L) * ESC} y1={M * ESC - 28} x2={(M + L) * ESC} y2={M * ESC - 16} />
        <text x={(M + L / 2) * ESC} y={M * ESC - 28} textAnchor="middle" stroke="none">{String(L).replace('.', ',')} m</text>
        <line x1={M * ESC - 22} y1={M * ESC} x2={M * ESC - 22} y2={(M + P) * ESC} strokeWidth="1" />
        <line x1={M * ESC - 28} y1={M * ESC} x2={M * ESC - 16} y2={M * ESC} /><line x1={M * ESC - 28} y1={(M + P) * ESC} x2={M * ESC - 16} y2={(M + P) * ESC} />
        <text x={M * ESC - 30} y={(M + P / 2) * ESC} textAnchor="middle" stroke="none" transform={`rotate(-90 ${M * ESC - 30} ${(M + P / 2) * ESC})`}>{String(P).replace('.', ',')} m</text>
        <line x1={(M + L) * ESC - ESC} y1={(M + P) * ESC + 26} x2={(M + L) * ESC} y2={(M + P) * ESC + 26} strokeWidth="3" />
        <text x={(M + L) * ESC - ESC / 2} y={(M + P) * ESC + 44} textAnchor="middle" stroke="none" fontSize="11">1 m</text>
        <text x={M * ESC} y={(M + P) * ESC + 40} stroke="none" fontSize="11">Área: {String(arred(L * P)).replace('.', ',')} m² · cada quadrado = 1 m²</text>
      </g>
    </svg>
  );
}

function EditorLeiaute({ valor, onChange, desabilitado, ctx }) {
  const [sel, setSel] = useState(null);
  const v = valor || {};
  const itens = v.itens || [];
  const L = nm(v.largura, 8), P = nm(v.profundidade, 6);
  const set = (patch) => onChange({ ...v, ...patch });
  const incluir = (tipo) => {
    const pc = PECAS[tipo];
    const it = { id: novoId(), tipo, nome: pc.nome, w: pc.w, h: pc.h, x: arred(Math.max(0, (L - pc.w) / 2)), y: arred(Math.max(0, (P - pc.h) / 2)), rot: false };
    set({ itens: [...itens, it] });
    setSel(it.id);
  };
  const mudar = (id, patch) => set({ itens: itens.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const atual = itens.find((x) => x.id === sel);
  const areaProducao = (ctx?.D?.producao?.areas || []).reduce((s, a) => s + nm(a.m2, 0), 0);
  return (
    <div className="diag-editor">
      <div className="leiaute-dim">
        <label>Largura do espaço (m)<input inputMode="decimal" value={v.largura ?? ''} placeholder="8" disabled={desabilitado} onChange={(e) => set({ largura: e.target.value.replace(/[^\d,.]/g, '') })} /></label>
        <label>Profundidade (m)<input inputMode="decimal" value={v.profundidade ?? ''} placeholder="6" disabled={desabilitado} onChange={(e) => set({ profundidade: e.target.value.replace(/[^\d,.]/g, '') })} /></label>
        <span className="mini">Área do desenho: {String(arred(L * P)).replace('.', ',')} m²{areaProducao > 0 ? ` · Estrutura física informada: ${String(arred(areaProducao)).replace('.', ',')} m²` : ''}</span>
      </div>
      {!desabilitado && (
        <div className="paleta">
          {Object.entries(PECAS).map(([k, p]) => (
            <button key={k} className="peca" onClick={() => incluir(k)} title={`Incluir ${p.nome}`}>
              <span style={{ background: p.cor }} />{p.nome}
            </button>
          ))}
        </div>
      )}
      <div className="diag-previa">
        <LeiauteSVG valor={v} selecionado={sel} onSelecionar={setSel} onMover={(id, x, y) => mudar(id, { x, y })} editavel={!desabilitado} />
      </div>
      {atual && !desabilitado && (
        <div className="peca-props">
          <label>Nome<input value={atual.nome} onChange={(e) => mudar(atual.id, { nome: e.target.value })} /></label>
          <label>Largura (m)<input inputMode="decimal" defaultValue={String(atual.w).replace('.', ',')} key={atual.id + 'w'} onBlur={(e) => mudar(atual.id, { w: nm(e.target.value, atual.w) })} /></label>
          <label>Profundidade (m)<input inputMode="decimal" defaultValue={String(atual.h).replace('.', ',')} key={atual.id + 'h'} onBlur={(e) => mudar(atual.id, { h: nm(e.target.value, atual.h) })} /></label>
          <button className="sec pequeno" onClick={() => mudar(atual.id, { rot: !atual.rot })}>⟳ Girar 90°</button>
          <button className="sec pequeno" onClick={() => { const c = { ...atual, id: novoId(), x: arred(Math.min(L - atual.w, atual.x + 0.5)), y: arred(Math.min(P - atual.h, atual.y + 0.5)) }; set({ itens: [...itens, c] }); setSel(c.id); }}>⧉ Duplicar</button>
          <button className="link perigo" onClick={() => { set({ itens: itens.filter((x) => x.id !== atual.id) }); setSel(null); }}>Excluir</button>
        </div>
      )}
      <small className="ajuda">Clique em uma peça da paleta para incluí-la e arraste no desenho para posicionar (de 10 em 10 cm). Clique em uma peça do desenho para mudar nome, medidas, girar, duplicar ou excluir.</small>
    </div>
  );
}

// ---------------------------------------------------------------------
// Campo completo: desenhar na plataforma ou enviar uma imagem
// ---------------------------------------------------------------------
const EDITORES = { organograma: EditorOrganograma, fluxograma: EditorFluxograma, leiaute: EditorLeiaute };
export const TIPOS_DIAGRAMA = Object.keys(EDITORES);

export function CampoDiagrama({ tipo, valor, onChange, desabilitado, ctx, legenda }) {
  const v = valor && typeof valor === 'object' ? valor : {};
  const modo = v.modo || 'desenhar';
  const Editor = EDITORES[tipo];
  const tamanho = ctx?.D ? JSON.stringify(ctx.D).length : 0;
  return (
    <div className="campo-diagrama">
      <div className="abas-modo">
        <button className={modo === 'desenhar' ? 'ativa' : ''} disabled={desabilitado} onClick={() => onChange({ ...v, modo: 'desenhar' })}>✎ Desenhar na plataforma</button>
        <button className={modo === 'imagem' ? 'ativa' : ''} disabled={desabilitado} onClick={() => onChange({ ...v, modo: 'imagem' })}>⇪ Enviar uma imagem</button>
      </div>
      {modo === 'imagem' ? (
        <EnviarImagem valor={v.img} onChange={(img) => onChange({ ...v, img })} desabilitado={desabilitado} tamanhoPlano={tamanho} legendaPadrao={legenda} />
      ) : (
        <Editor valor={v} onChange={onChange} desabilitado={desabilitado} ctx={ctx} />
      )}
    </div>
  );
}

// Figura para o documento final (somente leitura)
export function FiguraDiagrama({ tipo, valor }) {
  if (tipo === 'imagem') return valor?.src ? <img className="doc-img" src={valor.src} alt={valor.legenda || ''} /> : null;
  if (valor?.modo === 'imagem') return valor.img?.src ? <img className="doc-img" src={valor.img.src} alt={valor.img.legenda || ''} /> : null;
  if (tipo === 'organograma') return <OrganogramaSVG nos={valor?.nos} />;
  if (tipo === 'fluxograma') return <FluxogramaSVG passos={valor?.passos} />;
  if (tipo === 'leiaute') return <LeiauteSVG valor={valor} />;
  return null;
}
export const legendaDe = (tipo, valor, padrao) => (tipo === 'imagem' ? valor?.legenda : valor?.modo === 'imagem' ? valor?.img?.legenda : '') || padrao;
