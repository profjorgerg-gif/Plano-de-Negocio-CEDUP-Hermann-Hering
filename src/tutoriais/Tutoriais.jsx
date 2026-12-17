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

// Vídeo institucional do PNI — só para o Administrador: assistir, baixar e enviar aos professores.
const NOME_INST = 'PNI - Video institucional para professores.mp4';
const MSG_INST = 'Olá, professor(a)! Segue o vídeo de apresentação da Plataforma do Plano de Negócio Integrado (PNI), o projeto interdisciplinar do Técnico em Administração do CEDUP Hermann Hering. São pouco mais de 3 minutos. Assista pelo link:';
function VideoInstitucional() {
  const link = new URL(BASE + 'INST.mp4', window.location.href).href;
  const site = new URL('./', window.location.href).href;
  const [msg, setMsg] = useState(MSG_INST);
  const [emails, setEmails] = useState('');
  const [fone, setFone] = useState('');
  const [aviso, setAviso] = useState('');
  const texto = `${msg}\n${link}\n\nPlataforma: ${site}`;
  const podeArquivo = typeof navigator !== 'undefined' && !!navigator.canShare;
  const compartilharArquivo = async () => {
    setAviso('Preparando o arquivo…');
    try {
      const blob = await (await fetch(BASE + 'INST.mp4')).blob();
      const arq = new File([blob], NOME_INST, { type: 'video/mp4' });
      if (!navigator.canShare({ files: [arq] })) throw new Error('Este aparelho não compartilha arquivos de vídeo. Use os botões de e-mail ou WhatsApp, que enviam o link.');
      await navigator.share({ files: [arq], title: 'Plano de Negócio Integrado (PNI)', text: msg });
      setAviso('');
    } catch (e) {
      setAviso(e.name === 'AbortError' ? '' : e.message);
    }
  };
  const copiar = async () => {
    try { await navigator.clipboard.writeText(texto); setAviso('Mensagem com o link copiada.'); } catch { setAviso('Não foi possível copiar. Selecione e copie o link: ' + link); }
  };
  const para = emails.split(/[\s,;]+/).filter(Boolean).join(',');
  const mailto = `mailto:${para.includes(',') ? '?bcc=' + encodeURIComponent(para) + '&' : encodeURIComponent(para) + '?'}subject=${encodeURIComponent('Apresentação da Plataforma do Plano de Negócio Integrado (PNI)')}&body=${encodeURIComponent(texto)}`;
  const num = fone.replace(/\D/g, '');
  const whats = `https://wa.me/${num ? (num.length <= 11 ? '55' + num : num) : ''}?text=${encodeURIComponent(texto)}`;
  return (
    <section className="inst-video">
      <div className="inst-cab">
        <h3>Vídeo institucional do PNI</h3>
        <span className="mini">Apresentação para os professores das disciplinas · 3 min 24 s · visível só para o Administrador</span>
      </div>
      <div className="inst-grade">
        <video controls preload="metadata" poster={BASE + 'INST.jpg'} src={BASE + 'INST.mp4'} />
        <div className="inst-envio">
          <label>Mensagem<textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
          <label>E-mails dos professores (opcional, separados por vírgula)<input value={emails} placeholder="professor@exemplo.com, outro@exemplo.com" onChange={(e) => setEmails(e.target.value)} /></label>
          <label>WhatsApp (opcional, com DDD)<input value={fone} inputMode="tel" placeholder="47 99999-9999 — em branco, você escolhe o contato" onChange={(e) => setFone(e.target.value)} /></label>
          <div className="inst-botoes">
            <a className="botao pri" href={BASE + 'INST.mp4'} download={NOME_INST}>⬇ Baixar vídeo (MP4)</a>
            <a className="botao sec" href={mailto}>✉ Enviar por e-mail</a>
            <a className="botao sec whats" href={whats} target="_blank" rel="noreferrer">WhatsApp</a>
            <button className="sec" onClick={copiar}>Copiar mensagem com link</button>
            {podeArquivo && <button className="sec" onClick={compartilharArquivo}>Compartilhar o arquivo…</button>}
          </div>
          <small className="ajuda">E-mail e WhatsApp enviam a mensagem com o link do vídeo (o arquivo tem 7,7 MB). Para mandar o próprio arquivo, baixe o vídeo e anexe, ou use "Compartilhar o arquivo…" no celular.</small>
          {aviso && <p className="aviso">{aviso}</p>}
        </div>
      </div>
    </section>
  );
}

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
      {trilha === 'admin' && usuario?.papel === 'professor' && usuario?.tipo === 'Administrador' && <VideoInstitucional />}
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
