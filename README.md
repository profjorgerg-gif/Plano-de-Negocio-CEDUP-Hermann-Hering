# Plataforma do Plano de Negócio — CEDUP Hermann Hering

Protótipo da plataforma do **Projeto Interdisciplinar do Curso Técnico em Administração**.
As equipes preenchem o plano por seções. Cada seção pertence a uma disciplina, e os professores acompanham, comentam e aprovam.

- **Pós-médio (noturno)**: Logística · Administração da Produção · Administração Financeira · Gestão da Qualidade · Marketing · Contabilidade de Custos · Práticas de Rotinas Administrativas
- **EMIEP (diurno)**: já previsto em `src/config.js` (por ora usa as mesmas disciplinas)

## O que o protótipo já faz

| Perfil | Funções |
|---|---|
| Professor | cria turmas (gera o código `T-…`), acompanha o progresso de cada equipe por disciplina, filtra pela **sua disciplina**, comenta, aprova ou pede revisão de cada seção |
| Aluno | entra com o código da turma e cria a empresa, ou entra na equipe do colega com o código `E-…`. Preenche as seções (com salvamento automático) e envia cada uma para revisão |
| Documento final | monta o trabalho com capa, folha de rosto, sumário, seções numeradas, tabelas e o cabeçalho oficial do CEDUP. Imprime ou salva em PDF pelo navegador |

Cálculos automáticos: ponto de pedido (Logística), capacidade e uso da capacidade (Produção) e o **plano financeiro completo**, feito dentro da própria plataforma: módulos 1 a 11 (investimentos, capital de giro, pré-operacionais, faturamento, matéria-prima, comercialização com Simples Nacional, CMV e formação do preço, mão de obra com encargos, depreciação e custos fixos), DRE, indicadores, análise do negócio com gráficos, cenários, fluxo de caixa, VPL e TIR.

O motor de cálculo (`src/financeiro/calculos.js`) é uma **cópia independente** do motor da Plataforma do Plano Financeiro (PPFN): os dois sistemas não se comunicam. Conferência com o plano da Aura Glow: `npm run conferir`.

**Modo demonstração**: sem as chaves do Firebase, a plataforma abre com acesso de teste e uma turma de exemplo (equipe *Aura Glow*). Os dados ficam apenas no navegador.

## Fluxo de uso

1. **Administrador** cadastra professores e coordenadores (nome, matrícula, tipo, disciplinas) em *Professores*.
2. Cada professor entra com a conta Google e informa a matrícula ("Sou professor(a)…"): a conta fica vinculada.
3. Professor/coordenador cria a turma enviando o PDF **Estudantes da Turma** da SED: o sistema lê a turma (ex.: 4741-N-2) e os alunos com matrícula.
4. O aluno entra com Google, digita o código da turma (T-…) e a matrícula, confirma o nome e cria a empresa; o colega entra com o código da equipe (E-…).

| Tipo | Pode |
|---|---|
| Administrador | tudo, inclusive cadastrar professores e coordenadores |
| Coordenador | todas as turmas e equipes, criar/excluir turmas, ver o cadastro de professores |
| Professor | turmas, listas de alunos, equipes, comentários e aprovação das seções |

## Onde ajustar o plano

- `src/plano/secoes.js`: **todas as seções, campos, tabelas e cálculos**. É aqui que entram as mudanças do sumário executivo.
- `src/config.js`: disciplinas, cursos, cores e link da PPFN.
- `src/data/exemploAuraGlow.js`: dados de exemplo do modo demonstração.

## Publicar (GitHub + Firebase), tudo pelo navegador

### 1. Firebase (console.firebase.google.com)
1. **Adicionar projeto** (ex.: `plano-negocio-cedup`).
2. **Authentication › Método de login › Google › Ativar**.
3. **Authentication › Configurações › Domínios autorizados**: adicione `SEU-USUARIO.github.io` (e o domínio próprio, se houver).
4. **Firestore Database › Criar banco** (modo produção, região `southamerica-east1`).
5. **Firestore › Regras**: cole o conteúdo de `firestore.rules`, troque `seu.email@gmail.com` pelos e-mails dos professores e clique em **Publicar**.
6. **Configurações do projeto › Seus apps › Web (</>)**: registre o app e copie os valores de `firebaseConfig`.

### 2. GitHub
1. Crie o repositório (ex.: `Plano-de-Negocio-CEDUP-Hermann-Hering`).
2. **Add file › Upload files**: arraste o conteúdo desta pasta (sem `node_modules` e `dist`). A pasta `.github` pode ficar oculta no seu computador: confira se o arquivo `.github/workflows/deploy.yml` subiu. Se não subiu, crie-o em **Add file › Create new file** e cole o conteúdo.
3. **Settings › Secrets and variables › Actions › New repository secret**: crie um secret para cada linha do `.env.example` (`VITE_FIREBASE_API_KEY`, …, `VITE_PROFESSORES`).
4. **Settings › Pages › Source: GitHub Actions**.
5. Em **Actions**, aguarde o “Publicar no GitHub Pages” ficar verde. O link aparece em Settings › Pages.

Cada novo upload de arquivos publica a versão atualizada automaticamente.

## Rodar no computador (opcional)

```bash
npm install
npm run dev
```

## Estrutura

```
src/
  config.js              disciplinas, cursos, Firebase, professores
  plano/secoes.js        estrutura do plano (seções, campos, cálculos)
  plano/progresso.js     progresso e status das seções
  data/store.js          escolhe Firebase ou modo demonstração
  data/firebaseStore.js  Firestore + login Google
  data/demoStore.js      localStorage + login de teste
  components/Campos.jsx  campos, listas e tabelas
  pages/                 Login, PainelProfessor, PainelAluno, EditorPlano, DocumentoFinal
firestore.rules          regras de segurança do Firestore
.github/workflows/       publicação automática no GitHub Pages
```

## Próximos passos previstos
- Ajustar seções e orientações conforme o sumário executivo de cada disciplina
- Upload de imagens (logomarca, layout, fluxograma, organograma)
- Nota/rubrica por disciplina e exportação para planilha
- Versão EMIEP (diurno)
