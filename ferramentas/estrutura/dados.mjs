const { ESTRUTURA } = await import('/home/claude/plano-de-negocio-cedup-hermann-hering/src/plano/estrutura.js');
const { SECOES } = await import('/home/claude/plano-de-negocio-cedup-hermann-hering/src/plano/secoes.js');
const DISCIPLINAS = {GERAL:{nome:'Projeto (todas as disciplinas)',sigla:'PI',cor:'#475569'},PRA:{nome:'Práticas de Rotinas Administrativas',sigla:'PRA',cor:'#0f766e'},MKT:{nome:'Marketing',sigla:'MKT',cor:'#be185d'},LOG:{nome:'Logística',sigla:'LOG',cor:'#b45309'},PROD:{nome:'Administração da Produção',sigla:'PROD',cor:'#4d7c0f'},QUAL:{nome:'Gestão da Qualidade',sigla:'QUAL',cor:'#7c3aed'},CUST:{nome:'Contabilidade de Custos',sigla:'CUST',cor:'#c2410c'},FIN:{nome:'Administração Financeira',sigla:'FIN',cor:'#1d4ed8'}};
const disc = Object.fromEntries(SECOES.map((s) => [s.id, s.disciplina]));
const tit = Object.fromEntries(SECOES.map((s) => [s.id, s.titulo]));
const discs = (de) => [...new Set((de || []).map(([s]) => disc[s]))];
const fontes = (de) => [...new Set((de || []).map(([s]) => tit[s]))];
const caps = ESTRUTURA.map((c, i) => {
  const n = i + 1;
  if (c.financeiro) return { n, titulo: c.titulo, itens: SECOES.filter((s) => s.id.startsWith('fin_')).map((s, k) => ({ num: `${n}.${k + 1}`, titulo: s.titulo.replace(/^\d+\.\s*/, ''), discs: [s.disciplina] })) };
  const itens = [];
  if (c.corpo) itens.push({ num: '', titulo: '(texto de abertura)', discs: discs(c.corpo), fontes: fontes(c.corpo) });
  (c.itens || []).forEach((it, k) => {
    itens.push({ num: `${n}.${k + 1}`, titulo: it.titulo, discs: discs(it.de), opcional: !!it.opcional, fontes: fontes(it.de) });
    (it.filhos || []).forEach((f, j) => itens.push({ num: `${n}.${k + 1}.${j + 1}`, titulo: f.titulo, discs: discs(f.de), nivel: 3, fontes: fontes(f.de) }));
  });
  return { n, titulo: c.titulo, itens };
});
console.log(JSON.stringify({ caps, DISCIPLINAS }, null, 1));
