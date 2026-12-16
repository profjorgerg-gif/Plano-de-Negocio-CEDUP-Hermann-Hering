import { useEffect, useMemo, useState } from 'react';

// Pesquisa na tabela oficial CNAE-Subclasses 2.3 (IBGE/CONCLA),
// carregada sob demanda de public/cnae-subclasses-2.3.json.
let cache = null;
async function carregarCnae() {
  if (!cache) {
    cache = fetch(import.meta.env.BASE_URL + 'cnae-subclasses-2.3.json')
      .then((r) => {
        if (!r.ok) throw new Error('Tabela CNAE não encontrada');
        return r.json();
      })
      .then((j) => ({
        ...j,
        itens: j.itens.map(([c, d, s, dv, a]) => ({ c, d, s, dv, a, busca: norm(`${c} ${c.replace(/\D/g, '')} ${d} ${a}`), titulo: norm(`${c} ${c.replace(/\D/g, '')} ${d}`) })),
      }))
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
}
const norm = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function BuscaCnae({ aberto, fechar, escolher }) {
  const [base, setBase] = useState(null);
  const [erro, setErro] = useState('');
  const [termo, setTermo] = useState('');
  const [secao, setSecao] = useState('');

  useEffect(() => {
    if (aberto && !base) carregarCnae().then(setBase).catch((e) => setErro(e.message));
  }, [aberto]);

  const resultados = useMemo(() => {
    if (!base) return [];
    const palavras = norm(termo).split(/\s+/).filter((p) => p.length > 1);
    let r = base.itens;
    if (secao) r = r.filter((i) => i.s === secao);
    if (palavras.length) {
      r = r.filter((i) => palavras.every((p) => i.busca.includes(p)));
      // primeiro as subclasses cujo título contém mais palavras pesquisadas
      const nota = (i) => palavras.filter((p) => i.titulo.includes(p)).length;
      r = [...r].sort((x, y) => nota(y) - nota(x));
    } else if (!secao) return [];
    return r.slice(0, 80);
  }, [base, termo, secao]);

  if (!aberto) return null;

  const trecho = (i) => {
    const palavras = norm(termo).split(/\s+/).filter((p) => p.length > 2);
    if (!palavras.length || !i.a) return '';
    const ativ = i.a.split(' | ').find((x) => palavras.some((p) => norm(x).includes(p)) && !norm(i.d).includes(norm(x)));
    return ativ || '';
  };

  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-cab">
          <div>
            <h3>Pesquisar CNAE</h3>
            <p className="mini">{base?.versao || 'CNAE-Subclasses 2.3 — IBGE/CONCLA'}</p>
          </div>
          <button className="icone" onClick={fechar} title="Fechar">
            ×
          </button>
        </div>
        <div className="modal-filtros">
          <input
            autoFocus
            placeholder="Digite a atividade ou o código (ex.: semijoias, padaria, 4789)"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
          />
          <select value={secao} onChange={(e) => setSecao(e.target.value)}>
            <option value="">Todas as seções</option>
            {base?.secoes.map(([s, d]) => (
              <option key={s} value={s}>
                {s} — {d.charAt(0) + d.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="modal-lista">
          {erro && <p className="erro">{erro}</p>}
          {!base && !erro && <p className="mini">Carregando a tabela CNAE…</p>}
          {base && !resultados.length && (
            <p className="mini">
              {termo || secao ? 'Nenhuma subclasse encontrada. Tente outra palavra.' : 'Digite uma palavra para pesquisar entre as 1.332 subclasses.'}
            </p>
          )}
          {resultados.map((i) => (
            <button key={i.c} className="cnae-item" onClick={() => escolher({ c: i.c, d: i.d })}>
              <code>{i.c}</code>
              <span className="cnae-desc">
                <strong>{i.d}</strong>
                <span className="mini">
                  Seção {i.s} · {i.dv.charAt(0) + i.dv.slice(1).toLowerCase()}
                </span>
                {trecho(i) && <span className="mini ativ">Inclui: {trecho(i)}</span>}
              </span>
            </button>
          ))}
          {resultados.length === 80 && <p className="mini">Mostrando as 80 primeiras. Refine a pesquisa.</p>}
        </div>
        <p className="mini rodape-modal">
          Atenção: confira se a atividade é varejo ou atacado, indústria ou serviço, e se é permitida no regime tributário
          escolhido (Simples Nacional/MEI).
        </p>
      </div>
    </div>
  );
}
