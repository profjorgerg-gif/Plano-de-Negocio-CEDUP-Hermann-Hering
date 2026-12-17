import { useEffect, useState } from 'react';
import * as store from '../data/store.js';
import { DISCIPLINAS, TIPOS_SERVIDOR, pode } from '../config.js';
import { Ajuda } from '../tutoriais/Tutoriais.jsx';

const vazio = { nome: '', matricula: '', tipo: 'Professor', disciplinas: [], emailPermitido: '', ativo: true };

// Cadastro de professores, coordenadores e administradores (nome + matrícula).
export default function PainelServidores({ usuario }) {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState(false);
  const [msg, setMsg] = useState('');
  const podeEditar = pode(usuario, 'gerirServidores');

  const carregar = async () => setLista(await store.listarServidores());
  useEffect(() => {
    carregar();
  }, []);

  const salvar = async () => {
    setMsg('');
    if (!form.nome.trim() || !String(form.matricula).trim()) return setMsg('Informe o nome e a matrícula.');
    if (!editando && lista.some((s) => s.matricula === String(form.matricula).trim()))
      return setMsg('Já existe um cadastro com esta matrícula.');
    try {
      await store.salvarServidor(form);
      setForm(vazio);
      setEditando(false);
      setMsg('Cadastro salvo.');
      carregar();
    } catch (e) {
      setMsg('Erro ao salvar: ' + e.message);
    }
  };
  const editar = (s) => {
    setForm({ ...vazio, ...s, emailPermitido: s.emailPermitido || '' });
    setEditando(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const desvincular = async (s) => {
    if (!confirm(`Desvincular a conta ${s.emailVinculado} da matrícula ${s.matricula}? A pessoa poderá vincular de novo no próximo acesso.`)) return;
    await store.desvincularServidor(s.matricula);
    carregar();
  };
  const excluir = async (s) => {
    if (!confirm(`Excluir o cadastro de ${s.nome}? Esta ação não pode ser desfeita.`)) return;
    await store.excluirServidor(s.matricula);
    carregar();
  };
  const disc = Object.entries(DISCIPLINAS).filter(([k]) => k !== 'GERAL');

  return (
    <div className="painel-servidores">
      <h2>Professores e coordenação <Ajuda id="C1" /></h2>
      <p className="mini">
        Cadastre nome e matrícula. No primeiro acesso, a pessoa entra com a conta Google e informa a matrícula; a conta fica
        vinculada a este cadastro. Opcionalmente, informe o e-mail Google permitido para impedir vínculo por outra conta.
      </p>

      {podeEditar && (
        <div className="cartao">
          <h3>{editando ? `Editar — ${form.nome}` : 'Novo cadastro'}</h3>
          <div className="campos">
            <div className="campo w-meia">
              <label className="rotulo">Nome completo</label>
              <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
            </div>
            <div className="campo w-quarto">
              <label className="rotulo">Matrícula</label>
              <input value={form.matricula} disabled={editando} inputMode="numeric" onChange={(e) => setForm({ ...form, matricula: e.target.value.replace(/\s/g, '') })} />
            </div>
            <div className="campo w-quarto">
              <label className="rotulo">Tipo</label>
              <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
                {TIPOS_SERVIDOR.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="campo w-inteira">
              <label className="rotulo">Disciplinas no projeto</label>
              <div className="checks">
                {disc.map(([k, d]) => (
                  <label key={k} className={form.disciplinas.includes(k) ? 'on' : ''}>
                    <input
                      type="checkbox"
                      checked={form.disciplinas.includes(k)}
                      onChange={(e) => setForm({ ...form, disciplinas: e.target.checked ? [...form.disciplinas, k] : form.disciplinas.filter((x) => x !== k) })}
                    />
                    {d.nome}
                  </label>
                ))}
              </div>
            </div>
            <div className="campo w-meia">
              <label className="rotulo">E-mail Google permitido (opcional)</label>
              <input value={form.emailPermitido} placeholder="nome@profe.sed.sc.gov.br" onChange={(e) => setForm({ ...form, emailPermitido: e.target.value })} />
            </div>
            <div className="campo w-meia">
              <label className="rotulo">Situação</label>
              <select value={form.ativo ? 'ativo' : 'inativo'} onChange={(e) => setForm({ ...form, ativo: e.target.value === 'ativo' })}>
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo (sem acesso de professor)</option>
              </select>
            </div>
          </div>
          <div className="form-inline" style={{ marginTop: 12 }}>
            <button className="pri" onClick={salvar}>{editando ? 'Salvar alterações' : 'Cadastrar'}</button>
            {editando && <button className="sec" onClick={() => { setForm(vazio); setEditando(false); }}>Cancelar</button>}
            {msg && <span className="mini">{msg}</span>}
          </div>
        </div>
      )}

      <div className="tabela-wrap" style={{ marginTop: 18 }}>
        <table className="tabela">
          <thead>
            <tr><th>Nome</th><th>Matrícula</th><th>Tipo</th><th>Disciplinas</th><th>Conta Google vinculada</th><th>Situação</th>{podeEditar && <th />}</tr>
          </thead>
          <tbody>
            {lista.map((s) => (
              <tr key={s.matricula}>
                <td><strong>{s.nome}</strong></td>
                <td>{s.matricula}</td>
                <td>{s.tipo}</td>
                <td className="mini">{(s.disciplinas || []).map((d) => DISCIPLINAS[d]?.sigla).join(', ') || '—'}</td>
                <td className="mini">{s.emailVinculado || <em>aguardando primeiro acesso</em>}{s.emailPermitido && !s.emailVinculado ? ` (só ${s.emailPermitido})` : ''}</td>
                <td>{s.ativo === false ? <span className="pendente">inativo</span> : 'ativo'}</td>
                {podeEditar && (
                  <td className="acoes">
                    <button className="mini-btn" onClick={() => editar(s)}>Editar</button>
                    {s.emailVinculado && <button className="mini-btn" onClick={() => desvincular(s)}>Desvincular</button>}
                    <button className="mini-btn excluir" onClick={() => excluir(s)}>Excluir</button>
                  </td>
                )}
              </tr>
            ))}
            {!lista.length && <tr><td colSpan={7} className="vazio">Nenhum professor cadastrado.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
