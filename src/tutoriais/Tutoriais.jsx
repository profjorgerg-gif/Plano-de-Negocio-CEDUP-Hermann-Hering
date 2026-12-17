import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { TRILHAS, TUTORIAIS, tutorial, trilhasDoUsuario } from './tutoriais.js';

const BASE = import.meta.env.BASE_URL + 'tutoriais/';
const CHAVE = 'pn-tutoriais-assistidos';

function lerAssistidos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) || '[]');
  } catch (e) {
    return [];
  }
}
function useAssistidos() {
  const [lista, setLista] = useState(lerAssistidos);
  const marcar = (id, sim = true) => {
    const n = sim ? [...new Set([...lista, id])] : lista.filter((x) => x !== id);
    setLista(n);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(n));
    } catch (e) {}
  };
  return [lista, marcar];
}

// Janela com o vídeo e o passo a passo de um tutorial
export function JanelaTutorial({ id, fechar }) {
  const t = tutorial(id);
  const [assistidos, marcar] = useAssistidos();
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && fechar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  if (!t) return null;
  const feito = assistidos.includes(t.id);
  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="modal tutorial-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-cab">
          <div>
            <span className="tag-tut">{t.id}</span>
            <h3>{t.titulo}</h3>
            <p className="mini">{TRILHAS[t.trilha].titulo} · {t.duracao}</p>
          </div>
          <button className="icone" onClick={fechar} title="Fechar">×</button>
        </div>
        <div className="modal-lista">
          {t.video ? (
            <video className="video-tut" src={BASE + t.id + '.mp4'} poster={BASE + t.id + '.jpg'} controls autoPlay onEnded={() => marcar(t.id)} />
          ) : (
            <div className="video-em-producao">🎬 Vídeo em produção — acompanhe o passo a passo abaixo.</div>
          )}
          <h4>Passo a passo</h4>
          <ol className="passos">
            {t.passos.map((p, i) => <li key={i}>{p}</li>)}
          </ol>
        </div>
        <div className="rodape-modal acoes-modal">
          <label className="check-assistido">
            <input type="checkbox" checked={feito} onChange={(e) => marcar(t.id, e.target.checked)} /> Já vi este tutorial
          </label>
          <button className="pri" onClick={fechar}>Fechar</button>
        </div>
      </div>
    </div>
  );
}

// Botão "?" para abrir o tutorial ligado a uma tela
export function Ajuda({ id, rotulo }) {
  const [aberto, setAberto] = useState(false);
  const t = tutorial(id);
  if (!t) return null;
  return (
    <>
      <button className="ajuda" title={`Tutorial: ${t.titulo}`} onClick={(e) => { e.stopPropagation(); setAberto(true); }}>
        ?{rotulo && <span>{rotulo}</span>}
      </button>
      {aberto && createPortal(<JanelaTutorial id={id} fechar={() => setAberto(false)} />, document.body)}
    </>
  );
}

// Página do menu "Tutoriais"
export default function PaginaTutoriais({ usuario }) {
  const trilhas = trilhasDoUsuario(usuario);
  const [trilha, setTrilha] = useState(trilhas[0]);
  const [aberto, setAberto] = useState(null);
  const [assistidos] = useAssistidos();
  const lista = TUTORIAIS.filter((t) => t.trilha === trilha);
  const vistos = lista.filter((t) => assistidos.includes(t.id)).length;

  return (
    <div className="pagina-tutoriais">
      <h2>Tutoriais</h2>
      {trilhas.length > 1 && (
        <div className="abas">
          {trilhas.map((k) => (
            <button key={k} className={trilha === k ? 'ativa' : ''} onClick={() => setTrilha(k)}>{TRILHAS[k].titulo}</button>
          ))}
        </div>
      )}
      <p className="sub">
        {TRILHAS[trilha].descricao} · {vistos} de {lista.length} vistos
      </p>
      <div className="grade-tut">
        {lista.map((t) => (
          <button key={t.id} className={'card-tut' + (assistidos.includes(t.id) ? ' visto' : '')} onClick={() => setAberto(t.id)}>
            <div className="miniatura">
              {t.video ? <img src={BASE + t.id + '.jpg'} alt="" /> : <span>{t.id}</span>}
              <span className="duracao">{t.video ? '▶ ' : ''}{t.duracao}</span>
            </div>
            <div className="card-tut-txt">
              <strong>{t.id}. {t.titulo}</strong>
              <span className="mini">{assistidos.includes(t.id) ? '✓ visto' : t.video ? 'vídeo + passo a passo' : 'passo a passo (vídeo em produção)'}</span>
            </div>
          </button>
        ))}
      </div>
      {aberto && <JanelaTutorial id={aberto} fechar={() => setAberto(null)} />}
    </div>
  );
}
