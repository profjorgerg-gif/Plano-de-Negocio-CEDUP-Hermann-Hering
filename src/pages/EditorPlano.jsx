import { useEffect, useMemo, useRef, useState } from 'react';
import * as store from '../data/store.js';
import { DISCIPLINAS, PPFN_URL } from '../config.js';
import { progressoSecao } from '../plano/secoes.js';
import { ondeAparece } from '../plano/estrutura.js';
import { secoesDoCurso, STATUS, resumoPlano, pct } from '../plano/progresso.js';
import { Campo } from '../components/Campos.jsx';
import { dataHora } from '../format.js';
import { Barra, useDisciplinaProfessor } from './PainelProfessor.jsx';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';
import { contextoFinanceiro } from '../financeiro/adaptador.js';

export default function EditorPlano({ usuario, equipeId, voltar, abrirDocumento }) {
  const professor = usuario.papel === 'professor';
  const [equipe, setEquipe] = useState(null);
  const [turma, setTurma] = useState(null);
  const [plano, setPlano] = useState(null);
  const [secaoId, setSecaoId] = useState(null);
  const [salvo, setSalvo] = useState('');
  const [comentario, setComentario] = useState('');
  const [editarProf, setEditarProf] = useState(false);
  const somenteLeitura = professor && !editarProf;
  const [disc] = useDisciplinaProfessor(usuario);
  const [soMinha, setSoMinha] = useState(professor && disc !== 'TODAS');
  const pendentes = useRef({});
  const timer = useRef(null);

  useEffect(() => {
    (async () => {
      const e = await store.obterEquipe(equipeId);
      const [t, p] = await Promise.all([store.obterTurma(e.turmaId), store.obterPlano(equipeId)]);
      setEquipe(e);
      setTurma(t);
      setPlano({ dados: {}, status: {}, comentarios: {}, ...p });
    })();
    return () => flush();
  }, [equipeId]);

  const secoes = useMemo(() => (turma ? secoesDoCurso(turma.curso) : []), [turma]);
  const ctx = useMemo(() => {
    try {
      return contextoFinanceiro(plano?.dados || {});
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [plano?.dados]);
  const visiveis = soMinha && disc !== 'TODAS' ? secoes.filter((s) => s.disciplina === disc) : secoes;

  useEffect(() => {
    if (visiveis.length && !visiveis.find((s) => s.id === secaoId)) setSecaoId(visiveis[0].id);
  }, [visiveis.length, soMinha]);

  const flush = async () => {
    clearTimeout(timer.current);
    const p = pendentes.current;
    pendentes.current = {};
    const ids = Object.keys(p);
    if (!ids.length) return;
    setSalvo('Salvando…');
    try {
      await Promise.all(ids.map((id) => store.salvarSecao(equipeId, id, p[id])));
      setSalvo('Salvo às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      setSalvo('Erro ao salvar — verifique a conexão');
      Object.assign(pendentes.current, p);
    }
  };

  const alterar = (novos) => {
    setPlano((pl) => ({ ...pl, dados: { ...pl.dados, [secaoId]: novos } }));
    pendentes.current[secaoId] = novos;
    setSalvo('Alterações não salvas…');
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 1200);
  };

  const irPara = async (id) => {
    await flush();
    setSecaoId(id);
    setComentario('');
    window.scrollTo({ top: 0 });
  };

  const mudarStatus = async (st) => {
    await flush();
    await store.definirStatus(equipeId, secaoId, st);
    setPlano((pl) => ({ ...pl, status: { ...pl.status, [secaoId]: st } }));
  };

  const enviarComentario = async () => {
    if (!comentario.trim()) return;
    const c = { autor: usuario.nome, papel: usuario.papel, texto: comentario.trim() };
    await store.comentar(equipeId, secaoId, c);
    setPlano((pl) => ({
      ...pl,
      comentarios: { ...pl.comentarios, [secaoId]: [...(pl.comentarios[secaoId] || []), { ...c, data: new Date().toISOString() }] },
    }));
    setComentario('');
  };

  if (!plano || !turma) return <div className="carregando">Carregando plano…</div>;

  const secao = secoes.find((s) => s.id === secaoId) || visiveis[0];
  if (!secao) return null;
  const dados = plano.dados[secao.id] || {};
  const status = plano.status[secao.id] || 'rascunho';
  const comentarios = plano.comentarios[secao.id] || [];
  const d = DISCIPLINAS[secao.disciplina];
  const idx = visiveis.findIndex((s) => s.id === secao.id);
  const resumo = resumoPlano(plano, turma.curso);

  // agrupa as seções visíveis por disciplina, mantendo a ordem do plano
  const grupos = [];
  visiveis.forEach((s) => {
    const g = grupos[grupos.length - 1];
    if (g && g.disciplina === s.disciplina) g.secoes.push(s);
    else grupos.push({ disciplina: s.disciplina, secoes: [s] });
  });

  return (
    <div className="editor">
      <aside className="lateral nav-secoes">
        <button className="link" onClick={async () => { await flush(); voltar(); }}>
          ← Voltar
        </button>
        <h3>{equipe.nomeEmpresa} <Ajuda id={professor ? 'P4' : 'A3'} /></h3>
        <p className="mini">{turma.nome} · {equipe.membros.map((m) => m.nome).join(', ')}</p>
        <Barra v={resumo.geral} />
        {professor && disc !== 'TODAS' && (
          <label className="mini check-filtro">
            <input type="checkbox" checked={soMinha} onChange={(e) => setSoMinha(e.target.checked)} /> Só {DISCIPLINAS[disc].nome}
          </label>
        )}
        {grupos.map((g, gi) => (
          <div key={gi} className="grupo">
            <div className="grupo-titulo" style={{ color: DISCIPLINAS[g.disciplina].cor }}>
              {DISCIPLINAS[g.disciplina].nome}
            </div>
            {g.secoes.map((s) => {
              const st = plano.status[s.id] || 'rascunho';
              return (
                <button key={s.id} className={'item-secao' + (s.id === secao.id ? ' ativo' : '')} onClick={() => irPara(s.id)}>
                  <span className="pt" style={{ background: STATUS[st].cor }} title={STATUS[st].rotulo} />
                  <span className="nome">{s.titulo}</span>
                  <span className="mini">{pct(progressoSecao(s, plano.dados[s.id]))}</span>
                </button>
              );
            })}
          </div>
        ))}
        <button className="sec largo" onClick={async () => { await flush(); abrirDocumento(); }}>
          Ver documento final
        </button>
      </aside>

      <section className="conteudo form-secao">
        <div className="cab-secao" style={{ borderColor: d.cor }}>
          <span className="tag-disc" style={{ background: d.cor }}>{d.nome}</span>
          <h2>
            {secao.titulo}{' '}
            <Ajuda id={({ identificacao: 'A5', logistica: 'A7', producao: 'A7', rotinas: 'A7' })[secao.id] || (/^fin_m(6|7|8|10|11)$/.test(secao.id) ? 'A6' : secao.id.startsWith('fin_') ? 'A8' : professor ? 'P5' : 'A4')} />
          </h2>
          <p className="orientacao">{secao.orientacao}</p>
          {ondeAparece(secao.id).length > 0 && <p className="onde-doc">No documento final: {ondeAparece(secao.id).join(' · ')}</p>}
          {secao.formula && <p className="formula">{secao.formula}</p>}
        </div>

        {professor && (
          <div className={'aviso-leitura' + (editarProf ? ' editando' : '')}>
            {editarProf ? 'Edição pelo professor ativada — as alterações ficam salvas no plano da equipe.' : 'Modo de acompanhamento: os campos estão somente para leitura.'}
            <Ajuda id="P6" />
            <button className="sec pequeno" onClick={() => setEditarProf(!editarProf)}>
              {editarProf ? 'Voltar à leitura' : 'Habilitar edição'}
            </button>
          </div>
        )}

        <div className="campos">
          {secao.campos.map((c) => (
            <Campo key={c.id} campo={c} dados={dados} onChange={alterar} desabilitado={somenteLeitura} ctx={ctx} />
          ))}
        </div>

        <div className="barra-status">
          <span className="chip" style={{ background: STATUS[status].cor }}>{STATUS[status].rotulo}</span>
          {!somenteLeitura && <span className="mini salvo">{salvo}</span>}
          <Ajuda id={professor ? 'P5' : 'A9'} />
          <div className="espaco" />
          {!professor && status !== 'aprovado' && status !== 'enviado' && (
            <button className="pri" onClick={() => mudarStatus('enviado')}>
              Enviar para revisão do professor
            </button>
          )}
          {!professor && status === 'enviado' && (
            <button className="sec" onClick={() => mudarStatus('rascunho')}>
              Retirar da revisão
            </button>
          )}
          {professor && (
            <>
              <button className="sec" onClick={() => mudarStatus('revisar')}>
                Solicitar revisão
              </button>
              <button className="ok" onClick={() => mudarStatus('aprovado')}>
                Aprovar seção
              </button>
            </>
          )}
        </div>

        <div className="comentarios">
          <h4>Orientações e comentários</h4>
          {!comentarios.length && <p className="mini">Nenhum comentário nesta seção.</p>}
          {comentarios.map((c, i) => (
            <div key={i} className={'comentario ' + (c.papel === 'aluno' ? 'aluno' : 'prof')}>
              <div className="mini">
                <strong>{c.autor}</strong> · {dataHora(c.data)}
              </div>
              <p>{c.texto}</p>
            </div>
          ))}
          <textarea
            rows={3}
            placeholder={professor ? 'Escreva uma orientação para a equipe…' : 'Responder ou tirar uma dúvida com o professor…'}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
          />
          <button className="sec" onClick={enviarComentario} disabled={!comentario.trim()}>
            Enviar comentário
          </button>
        </div>

        <div className="nav-rodape">
          <button className="sec" disabled={idx <= 0} onClick={() => irPara(visiveis[idx - 1].id)}>
            ← {idx > 0 ? visiveis[idx - 1].titulo : ''}
          </button>
          <button className="sec" disabled={idx >= visiveis.length - 1} onClick={() => irPara(visiveis[idx + 1].id)}>
            {idx < visiveis.length - 1 ? visiveis[idx + 1].titulo : ''} →
          </button>
        </div>
      </section>
    </div>
  );
}
