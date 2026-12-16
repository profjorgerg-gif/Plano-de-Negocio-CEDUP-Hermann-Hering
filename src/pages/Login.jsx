import { useState } from 'react';
import { entrarGoogle, entrarDemo } from '../data/store.js';
import { MODO_DEMO, ESCOLA } from '../config.js';
import cedupLogo from '../assets/cedup.png';
import brasao from '../assets/brasao-sc.png';

const ERROS = {
  'auth/unauthorized-domain': 'Este endereço ainda não foi autorizado no Firebase (Authentication › Configurações › Domínios autorizados).',
  'auth/popup-closed-by-user': 'A janela de login foi fechada antes de terminar. Tente novamente.',
  'auth/cancelled-popup-request': 'A janela de login foi fechada antes de terminar. Tente novamente.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Permita pop-ups para este site e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet. Verifique a rede e tente de novo.',
  'auth/operation-not-allowed': 'O login com Google não está ativado no Firebase (Authentication › Método de login).',
};
const traduzir = (e) => {
  const cod = (e?.code || String(e?.message || '').match(/auth\/[a-z-]+/)?.[0] || '').trim();
  return ERROS[cod] || 'Não foi possível entrar. ' + (cod ? `(${cod})` : '');
};

export default function Login() {
  const [erro, setErro] = useState('');
  const [nome, setNome] = useState('');

  const google = async () => {
    setErro('');
    try {
      await entrarGoogle();
    } catch (e) {
      setErro(traduzir(e));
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
