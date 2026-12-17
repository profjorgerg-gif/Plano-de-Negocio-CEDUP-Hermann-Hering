// Gráficos simples em SVG (sem bibliotecas), usados na plataforma e no documento final.
import { fmt } from '../format.js';

const CORES = ['#262a7a', '#c2410c', '#0f766e', '#7c3aed', '#be185d', '#b45309', '#1d4ed8', '#4d7c0f', '#64748b', '#0e7490'];

function Pizza({ dados }) {
  const itens = dados.filter(([, v]) => v > 0);
  const total = itens.reduce((s, [, v]) => s + v, 0);
  if (!total) return <p className="mini">Sem dados ainda.</p>;
  let ang = -Math.PI / 2;
  const R = 80, r = 46, cx = 90, cy = 90;
  const arcos = itens.map(([nome, v], i) => {
    const a = (v / total) * Math.PI * 2;
    const a0 = ang, a1 = ang + a;
    ang = a1;
    const p = (rad, ang) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
    const g = a > Math.PI ? 1 : 0;
    const [x0, y0] = p(R, a0), [x1, y1] = p(R, a1 - 1e-6), [x2, y2] = p(r, a1 - 1e-6), [x3, y3] = p(r, a0);
    return <path key={i} d={`M${x0},${y0} A${R},${R} 0 ${g} 1 ${x1},${y1} L${x2},${y2} A${r},${r} 0 ${g} 0 ${x3},${y3} Z`} fill={CORES[i % CORES.length]} />;
  });
  return (
    <div className="graf-pizza">
      <svg viewBox="0 0 180 180" width="180" height="180" role="img">{arcos}</svg>
      <ul className="legenda-graf">
        {itens.map(([nome, v], i) => (
          <li key={i}>
            <span className="cor" style={{ background: CORES[i % CORES.length] }} />
            <span>{nome}</span>
            <strong>{fmt((v / total) * 100, 'pct')}</strong>
            <span className="mini">{fmt(v, 'moeda')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Barras({ dados }) {
  if (!dados.length) return <p className="mini">Sem dados ainda.</p>;
  const max = Math.max(...dados.map(([, v]) => Math.abs(v)), 1);
  const temNeg = dados.some(([, v]) => v < 0);
  return (
    <div className="graf-barras">
      {dados.map(([nome, v], i) => (
        <div className="linha-barra" key={i}>
          <span className="rot">{nome}</span>
          <div className={'trilho' + (temNeg ? ' com-neg' : '')}>
            <div className={'barra-g' + (v < 0 ? ' neg' : '')} style={{ width: (Math.abs(v) / max) * (temNeg ? 50 : 100) + '%', background: v < 0 ? '#b91c1c' : CORES[i % CORES.length] }} />
          </div>
          <span className="val">{fmt(v, 'moeda')}</span>
        </div>
      ))}
    </div>
  );
}

function Linha({ dados }) {
  if (dados.length < 2) return <p className="mini">Sem dados ainda.</p>;
  const W = 640, H = 220, m = { l: 70, r: 16, t: 14, b: 30 };
  const vs = dados.map(([, v]) => v);
  const min = Math.min(0, ...vs), max = Math.max(0, ...vs);
  const x = (i) => m.l + (i * (W - m.l - m.r)) / (dados.length - 1);
  const y = (v) => m.t + ((max - v) * (H - m.t - m.b)) / (max - min || 1);
  const pts = dados.map(([, v], i) => `${x(i)},${y(v)}`).join(' ');
  const abrev = (v) => (Math.abs(v) >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + ' mil' : v.toFixed(0));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="graf-linha" role="img">
      <line x1={m.l} x2={W - m.r} y1={y(0)} y2={y(0)} stroke="#94a3b8" strokeDasharray="4 4" />
      {[min, max].map((v, i) => <text key={i} x={m.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#475569">R$ {abrev(v)}</text>)}
      <polyline points={pts} fill="none" stroke="#262a7a" strokeWidth="2.5" />
      {dados.map(([nome, v], i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="4" fill={v < 0 ? '#b91c1c' : '#15803d'} />
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="#475569">{nome}</text>
        </g>
      ))}
    </svg>
  );
}

export function Grafico({ tipo, dados }) {
  const d = (dados || []).filter(([, v]) => typeof v === 'number' && isFinite(v));
  if (tipo === 'pizza') return <Pizza dados={d} />;
  if (tipo === 'linha') return <Linha dados={d} />;
  return <Barras dados={d} />;
}
