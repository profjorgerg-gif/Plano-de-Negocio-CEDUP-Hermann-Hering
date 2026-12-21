// Apêndices e anexos: cada item tem título, texto (opcional) e imagem (opcional).
import { EnviarImagem } from './Diagramas.jsx';

const novoId = () => Math.random().toString(36).slice(2, 9);
export const letra = (i) => String.fromCharCode(65 + i);

export default function Anexos({ valor, onChange, desabilitado, rotulo, ctx }) {
  const itens = Array.isArray(valor) ? valor : [];
  const set = (l) => onChange(l);
  const mudar = (id, patch) => set(itens.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const mover = (i, d) => { const n = [...itens]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n); };
  const tamanho = ctx?.D ? JSON.stringify(ctx.D).length : 0;
  return (
    <div className="anexos">
      {itens.map((it, i) => (
        <div key={it.id} className="anexo-item">
          <div className="anexo-cab">
            <strong>{rotulo} {letra(i)}</strong>
            <input value={it.titulo || ''} disabled={desabilitado} placeholder="Título (ex.: Questionário da pesquisa de mercado)" onChange={(e) => mudar(it.id, { titulo: e.target.value })} />
            {!desabilitado && (
              <span className="acoes-linha">
                <button className="link" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
                <button className="link" disabled={i === itens.length - 1} onClick={() => mover(i, 1)}>↓</button>
                <button className="link perigo" onClick={() => set(itens.filter((x) => x.id !== it.id))}>Excluir</button>
              </span>
            )}
          </div>
          <textarea rows={4} value={it.texto || ''} disabled={desabilitado} placeholder="Texto (opcional): digite ou cole o conteúdo, como as perguntas do questionário." onChange={(e) => mudar(it.id, { texto: e.target.value })} />
          <EnviarImagem valor={it.img} onChange={(img) => mudar(it.id, { img })} desabilitado={desabilitado} tamanhoPlano={tamanho} legendaPadrao={it.titulo} />
        </div>
      ))}
      {!desabilitado && <button className="sec pequeno" onClick={() => set([...itens, { id: novoId(), titulo: '', texto: '' }])}>+ Incluir {rotulo.toLowerCase()} {letra(itens.length)}</button>}
    </div>
  );
}
