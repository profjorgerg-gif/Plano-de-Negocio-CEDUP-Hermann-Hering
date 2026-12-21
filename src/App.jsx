import { useEffect, useState } from 'react';
import { onAuth, sair } from './data/store.js';
import { MODO_DEMO, pode } from './config.js';
import PainelServidores from './pages/PainelServidores.jsx';
import PaginaTutoriais from './tutoriais/Tutoriais.jsx';
import PainelBackup from './pages/PainelBackup.jsx';
import Login from './pages/Login.jsx';
import PainelProfessor from './pages/PainelProfessor.jsx';
import PainelAluno from './pages/PainelAluno.jsx';
import EditorPlano from './pages/EditorPlano.jsx';
import DocumentoFinal from './pages/DocumentoFinal.jsx';
import Suporte, { useAvisosSuporte } from './pages/Suporte.jsx';
import Estrutura from './pages/Estrutura.jsx';
import cedupLogo from './assets/cedup.png';

export default function App() {
  const [usuario, setUsuario] = useState(undefined);
  // tela: { nome: 'inicio' } | { nome: 'servidores' } | { nome: 'plano', equipeId } | { nome: 'documento', equipeId }
  const [tela, setTela] = useState({ nome: 'inicio' });
  const [avisos, atualizarAvisos] = useAvisosSuporte(usuario);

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
        {tela.nome !== 'plano' && (
          <nav className="menu-topo">
            <button className={tela.nome === 'inicio' ? 'ativo' : ''} onClick={() => setTela({ nome: 'inicio' })}>
              {usuario.papel === 'professor' ? 'Turmas' : 'Meus planos'}
            </button>
            <button className={tela.nome === 'tutoriais' ? 'ativo' : ''} onClick={() => setTela({ nome: 'tutoriais' })}>Tutoriais</button>
            {usuario.papel === 'professor' && (
              <button className={tela.nome === 'estrutura' ? 'ativo' : ''} onClick={() => setTela({ nome: 'estrutura' })}>Estrutura</button>
            )}
            <button className={tela.nome === 'suporte' ? 'ativo' : ''} onClick={() => setTela({ nome: 'suporte' })}>
              Suporte {avisos > 0 && <span className="bolinha" title="Chamados que pedem a sua atenção">{avisos}</span>}
            </button>
            <button className={tela.nome === 'backup' ? 'ativo' : ''} onClick={() => setTela({ nome: 'backup' })}>Backup</button>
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
        {tela.nome === 'estrutura' ? (
          <Estrutura />
        ) : tela.nome === 'suporte' ? (
          <Suporte usuario={usuario} aoMudar={atualizarAvisos} />
        ) : tela.nome === 'backup' ? (
          <PainelBackup usuario={usuario} />
        ) : tela.nome === 'tutoriais' ? (
          <PaginaTutoriais usuario={usuario} />
        ) : tela.nome === 'servidores' ? (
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
