import { useState } from 'react';
import { CURSOS, ehSemestral, semestreAtual, cursoDe } from '../config.js';
import { linhasDoPdf, interpretarLista } from '../plano/importarLista.js';

// Modal para criar uma turma (ou atualizar a lista de uma turma existente)
// a partir do PDF "Estudantes da Turma" do sistema da SED/SC, ou do texto colado.
export default function ImportarLista({ turma, fechar, concluir }) {
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState('');
  const [texto, setTexto] = useState('');
  const [res, setRes] = useState(null);
  const [form, setForm] = useState({ nome: '', curso: 'POSMEDIO', ano: String(new Date().getFullYear()), semestre: semestreAtual() });
  const [salvando, setSalvando] = useState(false);

  const aplicar = (r) => {
    if (!r.alunos.length) {
      setErro('Nenhum aluno encontrado. Confira se é a lista "Estudantes da Turma" da SED.');
      return;
    }
    setErro('');
    setRes(r);
    const data = r.alunos.find((a) => a.enturmacao)?.enturmacao || '';
    const aa = data.split('/')[2];
    const mm = Number(data.split('/')[1]);
    setForm({
      nome: r.codigoSED || '',
      curso: r.cursoSugerido,
      ano: aa ? (aa.length === 2 ? '20' + aa : aa) : String(new Date().getFullYear()),
      semestre: mm ? (mm <= 6 ? '1' : '2') : semestreAtual(),
    });
  };

  const lerArquivo = async (f) => {
    if (!f) return;
    setLendo(true);
    setErro('');
    try {
      aplicar(interpretarLista(await linhasDoPdf(f)));
    } catch (e) {
      console.error(e);
      setErro('Não foi possível ler o PDF. Tente colar a lista copiada da página da SED.');
    } finally {
      setLendo(false);
    }
  };

  const confirmar = async () => {
    setSalvando(true);
    try {
      await concluir({
        turma: {
          nome: form.nome.trim() || res.codigoSED || 'Turma',
          curso: form.curso,
          ano: form.ano,
          semestre: ehSemestral(form) ? form.semestre : '',
          codigoSED: res.codigoSED,
          descricao: res.descricao,
          turno: res.turno,
        },
        alunos: res.alunos,
      });
    } catch (e) {
      setErro(e.message || 'Erro ao salvar.');
      setSalvando(false);
    }
  };

  return (
    <div className="modal-fundo" onClick={fechar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-cab">
          <div>
            <h3>{turma ? `Atualizar lista de alunos — ${turma.nome}` : 'Nova turma a partir da lista da SED'}</h3>
            <p className="mini">Use o PDF "Estudantes da Turma" (Professor Online / SED) ou cole o texto da página.</p>
          </div>
          <button className="icone" onClick={fechar}>×</button>
        </div>

        <div className="modal-lista">
          {!res && (
            <>
              <label className="arquivo">
                <input type="file" accept="application/pdf,.pdf" onChange={(e) => lerArquivo(e.target.files[0])} />
                <span>{lendo ? 'Lendo o PDF…' : 'Escolher o arquivo PDF'}</span>
              </label>
              <p className="mini centro">ou cole aqui a lista copiada da página da SED:</p>
              <textarea rows={6} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={'4741-N-2 - MÓDULO-2-ADMINISTRAÇÃO FINANCEIRA\n1 NOME DO ALUNO 4550000000 03/08/26\n…'} />
              <button className="sec" disabled={!texto.trim()} onClick={() => aplicar(interpretarLista(texto))}>
                Ler o texto colado
              </button>
            </>
          )}

          {res && (
            <>
              <div className="resumo-import">
                <div><span className="mini">Turma na SED</span><strong>{res.codigoSED || '—'}</strong></div>
                <div><span className="mini">Descrição</span><strong>{res.descricao || '—'}</strong></div>
                <div><span className="mini">Turno</span><strong>{res.turno || '—'}</strong></div>
                <div><span className="mini">Alunos</span><strong>{res.alunos.length}</strong></div>
              </div>
              {!turma && (
                <div className="campos">
                  <div className="campo w-terco">
                    <label className="rotulo">Nome da turma na plataforma</label>
                    <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
                  </div>
                  <div className="campo w-terco">
                    <label className="rotulo">Curso</label>
                    <select value={form.curso} onChange={(e) => setForm({ ...form, curso: e.target.value })}>
                      {Object.entries(CURSOS).map(([k, c]) => <option key={k} value={k}>{c.nome}</option>)}
                    </select>
                  </div>
                  <div className="campo w-terco">
                    <label className="rotulo">{ehSemestral(form) ? 'Ano e semestre' : 'Ano (projeto anual)'}</label>
                    <div className="linha-2">
                      <input value={form.ano} onChange={(e) => setForm({ ...form, ano: e.target.value })} />
                      {ehSemestral(form) && (
                        <select value={form.semestre} onChange={(e) => setForm({ ...form, semestre: e.target.value })}>
                          <option value="1">1º semestre</option>
                          <option value="2">2º semestre</option>
                        </select>
                      )}
                    </div>
                    <small className="ajuda">{cursoDe(form).curto}: turno {cursoDe(form).turno.toLowerCase()}, projeto {cursoDe(form).periodicidade}.</small>
                  </div>
                </div>
              )}
              {turma && res.codigoSED && turma.codigoSED && res.codigoSED !== turma.codigoSED && (
                <p className="aviso">Atenção: esta lista é da turma {res.codigoSED}, e a turma selecionada é {turma.codigoSED}.</p>
              )}
              <div className="tabela-wrap">
                <table className="tabela">
                  <thead><tr><th>Nº</th><th>Aluno</th><th>Matrícula</th><th>Enturmação</th></tr></thead>
                  <tbody>
                    {res.alunos.map((a, i) => (
                      <tr key={a.matricula}><td>{i + 1}</td><td>{a.nome}</td><td>{a.matricula}</td><td>{a.enturmacao}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {turma && <p className="mini">Alunos já cadastrados são mantidos (com o vínculo da conta Google); os novos são incluídos.</p>}
            </>
          )}
          {erro && <p className="erro">{erro}</p>}
        </div>

        <div className="rodape-modal acoes-modal">
          {res && <button className="sec" onClick={() => setRes(null)}>Escolher outro arquivo</button>}
          <button className="pri" disabled={!res || salvando} onClick={confirmar}>
            {salvando ? 'Salvando…' : turma ? `Atualizar com ${res?.alunos.length || 0} alunos` : `Criar turma com ${res?.alunos.length || 0} alunos`}
          </button>
        </div>
      </div>
    </div>
  );
}
