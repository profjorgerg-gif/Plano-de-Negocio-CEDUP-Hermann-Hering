export const fmt = (v, formato) => {
  const n = typeof v === 'number' && isFinite(v) ? v : 0;
  switch (formato) {
    case 'moeda':
      return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    case 'pct':
      return n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
    case 'pctInt':
      return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + '%';
    case 'texto':
      return String(v ?? '');
    case 'num0':
      return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
    case 'num1':
      return n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    case 'num4':
      return n.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    default:
      return n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  }
};

export const dataHora = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
};

export const gerarCodigo = (prefixo) => {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)];
  return `${prefixo}-${s}`;
};
