// Suporte: chamados entre equipes e professores (pedagógico) e com o administrador do sistema.
import { useEffect, useMemo, useRef, useState } from 'react';
import * as store from '../data/store.js';
import { DISCIPLINAS, cursoDe } from '../config.js';
import {
  STATUS, FILTROS, CATEGORIAS_SISTEMA, DIAS_REABRIR, gerarProtocolo, souRequerente, encerrado, podeReabrir,
  pendenteComigo, naoLido, relevante, precisaAtencao, filtrar, dataHoraCurta,
} from '../suporte/suporte.js';
import { reduzirImagem } from '../components/Diagramas.jsx';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';

const ehAdmin = (u) => u?.papel === 'professor' && u?.tipo === 'Administrador';
const agora = () => new Date().toISOString();
const LIMITE_CHAMADO = 850 * 1024;

// Aviso no menu: quantos chamados pedem a atenção do usuário (atualiza a cada minuto).
export function useAvisosSuporte(usuario) {
  const [n, setN] = useState(0);
  const atualizar = async () => {
    try {
      const l = await store.listarChamados(usuario);
      setN(l.filter((c) => precisaAtencao(c, usuario)).length);
    } catch (e) {
      /* sem permissão ou sem rede: não mostra aviso */
    }
  };
  useEffect(() => {
    if (!usuario) return undefined;
    atualizar();
    const t = setInterval(atualizar, 60000);
    return () => clearInterval(t);
  }, [usuario?.uid]);
  return [n, atualizar];
}

function Selo({ status }) {
  return <span className={'selo-status ' + (STATUS[status]?.tom || 'cinza')} title={STATUS[status]?.ajuda}>{status}</span>;
}

function destinoTexto(c) {
  if (c.tipo === 'sistema') return 'Administrador do sistema';
  const d = DISCIPLINAS[c.disciplina]?.nome || 'Projeto';
  return c.autorPapel === 'aluno' ? `Professores de ${d}` : `Equipe ${c.equipeNome}`;
}

export default function Suporte({ usuario, aoMudar }) {
  const prof = usuario.papel === 'professor';
  const abas = [
    ['pedagogico', prof ? 'Com as equipes' : 'Com os professores'],
    ['sistema', ehAdmin(usuario) ? 'Chamados do sistema' : 'Com o administrador do sistema'],
  ];
  const [aba, setAba] = useState(ehAdmin(usuario) ? 'sistema' : 'pedagogico');
  const [todos, setTodos] = useState(null);
  const [filtro, setFiltro] = useState('Todos');
  const [modo, setModo] = useState('lista');
  const [atualId, setAtualId] = useState(null);
  const [marcados, setMarcados] = useState(new Set());
  const [erro, setErro] = useState('');

  const carregar = async () => {
    try {
      setTodos(await store.listarChamados(usuario));
      aoMudar?.();
    } catch (e) {
      setErro('Não foi possível carregar os chamados: ' + e.message);
      setTodos([]);
    }
  };
  useEffect(() => { carregar(); }, []);

  if (todos === null) return <div className="carregando">Carregando…</div>;
  const visiveis = todos.filter((c) => c.tipo === aba && relevante(c, usuario));
  const lista = filtrar(visiveis, filtro, usuario);
  const atual = todos.find((c) => c.id === atualId);
  const contagem = (t) => todos.filter((c) => c.tipo === t && precisaAtencao(c, usuario)).length;

  const abrir = async (c) => {
    setAtualId(c.id);
    setModo('detalhe');
    if (naoLido(c, usuario)) {
      await store.atualizarChamado(c.id, { lidoPor: { ...(c.lidoPor || {}), [usuario.uid]: agora() } });
      carregar();
    }
  };

  const relatorio = (sel) => {
    const w = window.open('', '_blank');
    if (!w) return setErro('O navegador bloqueou a janela do relatório. Libere as janelas pop-up desta página.');
    const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatorio-suporte_${sel.map((c) => c.numero).join('_')}</title>
      <style>body{font-family:Arial,sans-serif;margin:24px;color:#111}h1{font-size:18px}h2{font-size:15px;margin:18px 0 4px}.m{border-left:3px solid #999;padding:4px 10px;margin:6px 0}.p{font-size:12px;color:#555}img{max-width:420px;display:block;margin-top:4px}</style></head><body>
      <h1>Plano de Negócio — CEDUP Hermann Hering · Relatório de chamados de suporte</h1>
      <p class="p">Gerado em ${new Date().toLocaleString('pt-BR')} · ${sel.length} chamado(s)</p>
      ${sel.map((c) => `<h2>#${esc(c.numero)} — ${esc(c.assunto)}</h2>
        <p class="p">${esc(c.categoria || '')} · Situação: ${esc(c.status)} · Aberto em ${dataHoraCurta(c.criadoEm)} por ${esc(c.autorNome)} (${c.autorPapel === 'aluno' ? 'aluno' : 'professor'})${c.turmaNome ? ' · ' + esc(c.turmaNome) : ''}${c.equipeNome ? ' · ' + esc(c.equipeNome) : ''}</p>
        ${(c.mensagens || []).map((m) => `<div class="m"><span class="p">${esc(m.autorNome)} · ${dataHoraCurta(m.em)}</span><br>${esc(m.texto).replace(/\n/g, '<br>')}${m.anexo?.src ? `<img src="${m.anexo.src}">` : ''}</div>`).join('')}`).join('')}
      <script>setTimeout(()=>print(),400)</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="pagina-suporte">
      <h2>Suporte <Ajuda id={ehAdmin(usuario) ? 'C4' : prof ? 'P9' : 'A12'} /></h2>
      <p className="sub">
        {prof
          ? 'Converse com as equipes sobre o plano (por disciplina) e fale com o administrador quando algo na plataforma não funcionar.'
          : 'Tire dúvidas do plano com os professores de cada disciplina e avise o administrador quando algo na plataforma não funcionar.'}
      </p>
      <div className="abas">
        {abas.map(([k, t]) => (
          <button key={k} className={aba === k ? 'ativa' : ''} onClick={() => { setAba(k); setModo('lista'); setMarcados(new Set()); }}>
            {t} {contagem(k) > 0 && <span className="bolinha">{contagem(k)}</span>}
          </button>
        ))}
      </div>
      {erro && <p className="erro">{erro}</p>}

      {modo === 'novo' && <NovoChamado usuario={usuario} tipo={aba} cancelar={() => setModo('lista')} criado={async (c) => { await carregar(); setAtualId(c.id); setModo('detalhe'); }} />}
      {modo === 'detalhe' && atual && <Detalhe c={atual} usuario={usuario} voltar={() => { setModo('lista'); carregar(); }} recarregar={carregar} relatorio={() => relatorio([atual])} />}
      {modo === 'lista' && (
        <>
          <div className="sup-barra">
            <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
              {FILTROS.map((f) => <option key={f}>{f}</option>)}
            </select>
            {ehAdmin(usuario) && aba === 'sistema' && (
              <button className="sec" disabled={!marcados.size} onClick={() => relatorio(lista.filter((c) => marcados.has(c.id)))}>
                🖨 Relatório para desenvolvimento ({marcados.size})
              </button>
            )}
            {!(ehAdmin(usuario) && aba === 'sistema') && <button className="pri" onClick={() => setModo('novo')}>+ Novo chamado</button>}
          </div>
          <div className="sup-lista">
            {lista.map((c) => (
              <div key={c.id} className={'sup-item' + (naoLido(c, usuario) ? ' novo' : '')}>
                {ehAdmin(usuario) && aba === 'sistema' && (
                  <input type="checkbox" checked={marcados.has(c.id)} onChange={(e) => { const s = new Set(marcados); e.target.checked ? s.add(c.id) : s.delete(c.id); setMarcados(s); }} title="Marcar para o relatório" />
                )}
                <button className="sup-abrir" onClick={() => abrir(c)}>
                  <div className="sup-linha1">
                    <strong>{c.assunto}</strong>
                    <Selo status={c.status} />
                  </div>
                  <div className="mini">
                    #{c.numero} · {c.tipo === 'pedagogico' ? <span className="tag-disc" style={{ background: DISCIPLINAS[c.disciplina]?.cor }}>{DISCIPLINAS[c.disciplina]?.sigla}</span> : c.categoria} ·{' '}
                    {c.autorPapel === 'aluno' ? `${c.equipeNome || c.autorNome}` : c.autorNome} → {destinoTexto(c)} · última mensagem {dataHoraCurta(c.ultimaEm)}
                    {pendenteComigo(c, usuario) && <strong className="pend-comigo"> · aguardando você</strong>}
                  </div>
                </button>
              </div>
            ))}
            {!lista.length && <div className="vazio-grande">Nenhum chamado {filtro !== 'Todos' ? `em "${filtro}"` : 'por aqui ainda'}.</div>}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------
function Anexo({ valor, onChange }) {
  const ref = useRef(null);
  const [erro, setErro] = useState('');
  return (
    <div className="sup-anexo">
      <input ref={ref} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]; e.target.value = '';
        if (!f) return;
        try { setErro(''); onChange(await reduzirImagem(f, 1100)); } catch (x) { setErro(x.message); }
      }} />
      {valor?.src ? (
        <span className="mini">📎 {valor.nome} <button className="link perigo" onClick={() => onChange(null)}>remover</button></span>
      ) : (
        <button className="link" onClick={() => ref.current?.click()}>📎 Anexar um print da tela</button>
      )}
      {erro && <span className="erro mini"> {erro}</span>}
    </div>
  );
}

function NovoChamado({ usuario, tipo, cancelar, criado }) {
  const prof = usuario.papel === 'professor';
  const [equipes, setEquipes] = useState([]);
  const [turmas, setTurmas] = useState([]);
  const [turmaId, setTurmaId] = useState('');
  const [equipeId, setEquipeId] = useState('');
  const [disciplina, setDisciplina] = useState(prof && usuario.disciplinas?.length === 1 ? usuario.disciplinas[0] : '');
  const [categoria, setCategoria] = useState(CATEGORIAS_SISTEMA[0]);
  const [assunto, setAssunto] = useState('');
  const [texto, setTexto] = useState('');
  const [anexo, setAnexo] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    (async () => {
      if (prof) {
        const ts = await store.listarTurmas();
        setTurmas(ts);
        if (ts[0]) setTurmaId(ts[0].id);
      } else {
        const es = await store.equipesDoUsuario(usuario.uid);
        setEquipes(es);
        if (es[0]) setEquipeId(es[0].id);
      }
    })();
  }, []);
  useEffect(() => {
    if (prof && turmaId) store.listarEquipes(turmaId).then((es) => { setEquipes(es); setEquipeId(es[0]?.id || ''); });
  }, [turmaId]);

  const equipe = equipes.find((e) => e.id === equipeId);
  const [turma, setTurma] = useState(null);
  useEffect(() => { if (equipe?.turmaId) store.obterTurma(equipe.turmaId).then(setTurma).catch(() => setTurma(null)); }, [equipe?.turmaId]);
  const discs = useMemo(() => cursoDe(turma || turmas.find((t) => t.id === turmaId)).disciplinas, [turma, turmaId, turmas]);

  const pedag = tipo === 'pedagogico';
  const ok = assunto.trim() && texto.trim() && (!pedag || (equipe && disciplina));
  const enviar = async () => {
    if (!ok) return;
    setEnviando(true); setErro('');
    try {
      const msg = { autorUid: usuario.uid, autorNome: usuario.nome, papel: usuario.papel, texto: texto.trim(), em: agora(), ...(anexo ? { anexo } : {}) };
      const c = await store.criarChamado({
        numero: gerarProtocolo(), tipo, status: 'Aberto', assunto: assunto.trim(),
        ...(pedag ? { disciplina } : { categoria }),
        turmaId: equipe?.turmaId || turmaId || '', turmaNome: (turma || turmas.find((t) => t.id === turmaId))?.nome || '',
        equipeId: equipe?.id || '', equipeNome: equipe?.nomeEmpresa || '',
        membrosUids: pedag ? equipe?.membrosUids || [] : [],
        autorUid: usuario.uid, autorNome: usuario.nome, autorPapel: usuario.papel,
        mensagens: [msg], ultimaPor: usuario.uid, lidoPor: { [usuario.uid]: agora() },
      });
      await criado(c);
    } catch (e) {
      setErro('Não foi possível abrir o chamado: ' + e.message);
    }
    setEnviando(false);
  };

  return (
    <div className="cartao sup-form">
      <h3>Novo chamado</h3>
      <p className="mini">
        {pedag
          ? prof ? 'A mensagem vai para os alunos da equipe escolhida.' : 'A mensagem vai para os professores da disciplina escolhida.'
          : 'A mensagem vai para o administrador do sistema. Use para erros, dúvidas de uso, acesso ou sugestões.'}
      </p>
      <div className="campos">
        {pedag && prof && (
          <div className="campo w-meia"><label className="rotulo">Turma</label>
            <select value={turmaId} onChange={(e) => setTurmaId(e.target.value)}>{turmas.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select>
          </div>
        )}
        {(pedag || !prof) && equipes.length > 0 && (prof || equipes.length > 1 || pedag) && (
          <div className="campo w-meia"><label className="rotulo">{prof ? 'Equipe' : 'Sua equipe'}</label>
            <select value={equipeId} onChange={(e) => setEquipeId(e.target.value)}>{equipes.map((e) => <option key={e.id} value={e.id}>{e.nomeEmpresa}</option>)}</select>
          </div>
        )}
        {pedag && (
          <div className="campo w-meia"><label className="rotulo">Disciplina</label>
            <select value={disciplina} onChange={(e) => setDisciplina(e.target.value)}>
              <option value="">— escolha —</option>
              {discs.map((d) => <option key={d} value={d}>{DISCIPLINAS[d].nome}</option>)}
            </select>
          </div>
        )}
        {!pedag && (
          <div className="campo w-meia"><label className="rotulo">Tipo</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>{CATEGORIAS_SISTEMA.map((x) => <option key={x}>{x}</option>)}</select>
          </div>
        )}
        <div className="campo w-inteira"><label className="rotulo">Assunto</label>
          <input value={assunto} maxLength={90} placeholder="Resuma em poucas palavras" onChange={(e) => setAssunto(e.target.value)} />
        </div>
        <div className="campo w-inteira"><label className="rotulo">Mensagem</label>
          <textarea rows={5} value={texto} placeholder={pedag ? 'Explique a dúvida e diga em qual seção do plano ela aparece.' : 'Conte o que aconteceu, em qual tela e o que você esperava. Se puder, anexe um print.'} onChange={(e) => setTexto(e.target.value)} />
        </div>
      </div>
      <Anexo valor={anexo} onChange={setAnexo} />
      {pedag && !equipes.length && <p className="aviso">{prof ? 'Esta turma ainda não tem equipes.' : 'Você ainda não participa de uma equipe.'}</p>}
      {erro && <p className="erro">{erro}</p>}
      <div className="acoes">
        <button className="pri" disabled={!ok || enviando} onClick={enviar}>{enviando ? 'Enviando…' : 'Abrir chamado'}</button>
        <button className="sec" onClick={cancelar}>Cancelar</button>
      </div>
    </div>
  );
}

function Detalhe({ c, usuario, voltar, recarregar, relatorio }) {
  const [texto, setTexto] = useState('');
  const [anexo, setAnexo] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const fim = useRef(null);
  useEffect(() => { fim.current?.scrollIntoView({ block: 'nearest' }); }, [c.mensagens?.length]);
  const admin = ehAdmin(usuario);
  const req = souRequerente(c, usuario);
  const atendeSistema = c.tipo === 'sistema' && admin && !req;

  const mudar = async (patch, msgSistema) => {
    setOcupado(true); setErro('');
    try {
      const base = patch.mensagens || c.mensagens || [];
      const msgs = msgSistema ? [...base, { autorUid: 'sistema', autorNome: 'Sistema', papel: 'sistema', texto: msgSistema, em: agora() }] : base;
      await store.atualizarChamado(c.id, { ...patch, mensagens: msgs, ultimaEm: agora(), ultimaPor: usuario.uid, lidoPor: { ...(c.lidoPor || {}), [usuario.uid]: agora() } });
      await recarregar();
    } catch (e) {
      setErro(e.message);
    }
    setOcupado(false);
  };
  const enviar = async () => {
    if (!texto.trim()) return;
    const msg = { autorUid: usuario.uid, autorNome: usuario.nome, papel: usuario.papel, texto: texto.trim(), em: agora(), ...(anexo ? { anexo } : {}) };
    if (JSON.stringify(c).length + JSON.stringify(msg).length > LIMITE_CHAMADO) return setErro('Este chamado já está muito grande. Envie a mensagem sem o anexo ou abra um novo chamado.');
    const novoStatus = req ? (c.tipo === 'sistema' && c.status === 'Em análise' ? 'Em análise' : 'Aberto') : c.status === 'Encaminhado para desenvolvimento' ? c.status : 'Respondido';
    await mudar({ mensagens: [...(c.mensagens || []), msg], status: novoStatus });
    setTexto(''); setAnexo(null);
  };
  const encerrar = () => mudar({ status: 'Resolvido', encerradoEm: agora(), reabrivelAte: new Date(Date.now() + DIAS_REABRIR * 864e5).toISOString() }, `Chamado encerrado por ${usuario.nome}.`);
  const reabrir = () => mudar({ status: 'Aberto', encerradoEm: null, reabrivelAte: null }, `Chamado reaberto por ${usuario.nome}.`);
  const excluir = async () => {
    if (!confirm(`Excluir o chamado #${c.numero}? Não é possível desfazer.`)) return;
    await store.excluirChamado(c.id);
    voltar();
  };

  return (
    <div className="cartao sup-detalhe">
      <button className="link" onClick={voltar}>← Voltar aos chamados</button>
      <div className="sup-linha1">
        <h3>{c.assunto}</h3>
        <Selo status={c.status} />
      </div>
      <p className="mini">
        Protocolo #{c.numero} · aberto em {dataHoraCurta(c.criadoEm)} por {c.autorNome}
        {c.equipeNome ? ` (${c.equipeNome})` : ''} · para: {destinoTexto(c)}
        {c.turmaNome ? ` · ${c.turmaNome}` : ''}
      </p>
      <div className="sup-msgs">
        {(c.mensagens || []).map((m, i) => (
          <div key={i} className={'sup-msg ' + (m.papel === 'sistema' ? 'sis' : m.autorUid === usuario.uid ? 'minha' : '')}>
            <div className="mini"><strong>{m.autorNome}</strong> · {dataHoraCurta(m.em)}</div>
            <div className="sup-texto">{m.texto}</div>
            {m.anexo?.src && <a href={m.anexo.src} target="_blank" rel="noreferrer"><img src={m.anexo.src} alt="Anexo" /></a>}
          </div>
        ))}
        <div ref={fim} />
      </div>

      {encerrado(c) ? (
        <div className="sup-fim">
          <p className="mini">Chamado encerrado em {dataHoraCurta(c.encerradoEm)}.</p>
          {podeReabrir(c, usuario) && <button className="pri" disabled={ocupado} onClick={reabrir}>↺ Reabrir chamado</button>}
          {podeReabrir(c, usuario) && <p className="mini">Pode ser reaberto até {dataHoraCurta(c.reabrivelAte)}.</p>}
        </div>
      ) : (
        <>
          <label className="rotulo">Nova mensagem</label>
          <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} />
          <Anexo valor={anexo} onChange={setAnexo} />
          <div className="acoes">
            <button className="pri" disabled={!texto.trim() || ocupado} onClick={enviar}>Enviar mensagem</button>
            {atendeSistema && c.status === 'Aberto' && <button className="sec" disabled={ocupado} onClick={() => mudar({ status: 'Em análise' }, 'O administrador iniciou a análise.')}>Iniciar análise</button>}
            {atendeSistema && c.status !== 'Encaminhado para desenvolvimento' && (
              <button className="sec" disabled={ocupado} onClick={() => mudar({ status: 'Encaminhado para desenvolvimento' }, 'Chamado encaminhado para desenvolvimento (correção ou melhoria da plataforma).')}>Encaminhar para desenvolvimento</button>
            )}
            <button className="sec" disabled={ocupado} onClick={encerrar}>{req ? 'Marcar como resolvido' : 'Encerrar chamado'}</button>
          </div>
        </>
      )}
      <div className="acoes sup-rodape">
        {admin && c.tipo === 'sistema' && <button className="link" onClick={relatorio}>🖨 Imprimir / salvar em PDF</button>}
        {admin && encerrado(c) && <button className="link perigo" onClick={excluir}>Excluir chamado</button>}
      </div>
      {erro && <p className="erro">{erro}</p>}
    </div>
  );
}
