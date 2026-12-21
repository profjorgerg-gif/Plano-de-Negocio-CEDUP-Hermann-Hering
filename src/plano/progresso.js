import { SECOES, progressoSecao } from './secoes.js';
import { CURSOS } from '../config.js';

export const STATUS = {
  rascunho: { rotulo: 'Em elaboração', cor: '#64748b' },
  enviado: { rotulo: 'Aguardando revisão', cor: '#b45309' },
  revisar: { rotulo: 'Revisar', cor: '#b91c1c' },
  aprovado: { rotulo: 'Aprovado', cor: '#15803d' },
};

export const secoesDoCurso = (curso) => {
  const disc = (CURSOS[curso] || CURSOS.POSMEDIO).disciplinas;
  return SECOES.filter((s) => disc.includes(s.disciplina));
};

export function resumoPlano(plano, curso) {
  const secoes = secoesDoCurso(curso).filter((s) => !s.opcional);
  const porDisc = {};
  let soma = 0;
  secoes.forEach((s) => {
    const p = progressoSecao(s, plano?.dados?.[s.id]);
    soma += p;
    const st = plano?.status?.[s.id] || 'rascunho';
    const d = (porDisc[s.disciplina] ||= { soma: 0, n: 0, enviado: 0, aprovado: 0, revisar: 0 });
    d.soma += p;
    d.n += 1;
    if (st !== 'rascunho') d[st] += 1;
  });
  Object.values(porDisc).forEach((d) => (d.pct = d.n ? d.soma / d.n : 0));
  return { geral: secoes.length ? soma / secoes.length : 0, porDisc };
}

export const pct = (x) => Math.round((x || 0) * 100) + '%';
