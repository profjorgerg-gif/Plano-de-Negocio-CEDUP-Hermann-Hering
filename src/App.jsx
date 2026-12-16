import { useEffect, useState } from 'react';
import { onAuth, sair } from './data/store.js';
import { MODO_DEMO, pode } from './config.js';
import PainelServidores from './pages/PainelServidores.jsx';
import Login from './pages/Login.jsx';
import PainelProfessor from './pages/PainelProfessor.jsx';
import PainelAluno from './pages/PainelAluno.jsx';
import EditorPlano from './pages/EditorPlano.jsx';
import DocumentoFinal from './pages/DocumentoFinal.jsx';
import cedupLogo from './assets/cedup.png';

export default function App() {
  const [usuario, setUsuario] = useState(undefined);
  // tela: { nome: 'inicio' } | { nome: 'servidores' } | { nome: 'plano', equipeId } | { nome: 'documento', equipeId }
  const [tela, setTela] = useState({ nome: 'inicio' });

  useEffect(() => onAuth((u) => {
    setUsuario(u);
    setTela({ nome: 'inicio' });
  }), []);

  if (usuario === undefined) return <div className="carregando">Carregando…</div>;
  if (!usuario) return <Login />;

  if (tela.nome === 'documento')
    return <DocumentoFinal equipeId={tela.equipeId} voltar={() => setTela({ nome: 'plano', equipeId: tela.equipeId })} />;

  return (
    <div className="app">
      <header className="topo">
        <div className="marca" onClick={() => setTela({ nome: 'inicio' })}>
          <img src={cedupLogo} alt="CEDUP Hermann Hering" />
          <div>
            <strong>Plano de Negócio</strong>
            <span>Projeto Interdisciplinar · Técnico em Administração</span>
          </div>
        </div>
        {usuario.papel === 'professor' && tela.nome !== 'plano' && (
          <nav className="menu-topo">
            <button className={tela.nome === 'inicio' ? 'ativo' : ''} onClick={() => setTela({ nome: 'inicio' })}>Turmas</button>
            {pode(usuario, 'verServidores') && (
              <button className={tela.nome === 'servidores' ? 'ativo' : ''} onClick={() => setTela({ nome: 'servidores' })}>Professores</button>
            )}
          </nav>
        )}
        <div className="usuario">
          {MODO_DEMO && <span className="selo-demo">modo demonstração</span>}
          <span>
            {usuario.nome} <em>· {usuario.papel === 'professor' ? usuario.tipo || 'Professor' : 'Aluno(a)'}</em>
          </span>
          <button className="sec" onClick={sair}>
            Sair
          </button>
        </div>
      </header>
      <main>
        {tela.nome === 'servidores' ? (
          <PainelServidores usuario={usuario} />
        ) : tela.nome === 'plano' ? (
          <EditorPlano
            usuario={usuario}
            equipeId={tela.equipeId}
            voltar={() => setTela({ nome: 'inicio' })}
            abrirDocumento={() => setTela({ nome: 'documento', equipeId: tela.equipeId })}
          />
        ) : usuario.papel === 'professor' ? (
          <PainelProfessor usuario={usuario} abrirPlano={(equipeId) => setTela({ nome: 'plano', equipeId })} />
        ) : (
          <PainelAluno usuario={usuario} abrirPlano={(equipeId) => setTela({ nome: 'plano', equipeId })} />
        )}
      </main>
    </div>
  );
}
