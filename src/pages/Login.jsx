import { useState } from 'react';
import { entrarGoogle, entrarDemo } from '../data/store.js';
import { MODO_DEMO, ESCOLA } from '../config.js';
import cedupLogo from '../assets/cedup.png';
import brasao from '../assets/brasao-sc.png';

export default function Login() {
  const [erro, setErro] = useState('');
  const [nome, setNome] = useState('');

  const google = async () => {
    setErro('');
    try {
      await entrarGoogle();
    } catch (e) {
      setErro(e.message || 'Não foi possível entrar.');
    }
  };

  return (
    <div className="login">
      <div className="login-card">
        <div className="login-logos">
          <img src={brasao} alt="Santa Catarina" />
          <img src={cedupLogo} alt="CEDUP Hermann Hering" />
        </div>
        <p className="login-escola">{ESCOLA.nome}</p>
        <h1>Plano de Negócio</h1>
        <p className="login-sub">Projeto Interdisciplinar do Curso Técnico em Administração</p>

        {!MODO_DEMO && (
          <button className="pri grande" onClick={google}>
            Entrar com Google
          </button>
        )}

        {MODO_DEMO && (
          <div className="demo-box">
            <p>
              <strong>Modo demonstração.</strong> O Firebase ainda não foi configurado: os dados ficam salvos apenas neste
              navegador. Escolha um perfil para testar.
            </p>
            <button className="pri grande" onClick={() => entrarDemo({ nome: 'Professor (demo)', papel: 'professor', uid: 'prof-demo' })}>
              Entrar como Professor
            </button>
            <button
              className="sec grande"
              onClick={() => entrarDemo({ nome: 'Gabriela Mendes Reis (demo)', papel: 'aluno', uid: 'aluno-gabriela' })}
            >
              Entrar como aluna da equipe Aura Glow
            </button>
            <div className="novo-aluno">
              <input placeholder="Seu nome (novo aluno)" value={nome} onChange={(e) => setNome(e.target.value)} />
              <button
                className="sec"
                disabled={!nome.trim()}
                onClick={() => entrarDemo({ nome: nome.trim(), papel: 'aluno' })}
              >
                Entrar como novo aluno
              </button>
            </div>
            <small>Para entrar numa turma de teste use o código <code>T-DEMO1</code>.</small>
          </div>
        )}
        {erro && <p className="erro">{erro}</p>}
      </div>
    </div>
  );
}
