// Campos especiais (imagens, diagramas e capacidade): quando contam como preenchidos.
export const TIPOS_ESPECIAIS = ['imagem', 'organograma', 'fluxograma', 'leiaute', 'capacidade', 'anexos'];
const temNum = (v) => parseFloat(String(v ?? '').replace(',', '.')) > 0;
export function preenchidoEspecial(tipo, v) {
  if (!v || typeof v !== 'object') return false;
  if (tipo === 'anexos') return Array.isArray(v) && v.some((x) => (x.titulo || '').trim() && (x.img?.src || (x.texto || '').trim()));
  if (tipo === 'imagem') return !!v.src;
  if (tipo === 'capacidade') return Object.values(v.recursos || {}).some((r) => temNum(r?.qtd));
  if (v.modo === 'imagem') return !!v.img?.src;
  if (tipo === 'organograma') return (v.nos || []).some((x) => (x.cargo || '').trim());
  if (tipo === 'fluxograma') return (v.passos || []).some((x) => (x.texto || '').trim());
  if (tipo === 'leiaute') return (v.itens || []).length > 0;
  return false;
}
