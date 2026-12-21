// Estrutura do documento final e disciplina responsável por cada item (servidores: professor, coordenação, administração).
// Montada a partir de plano/estrutura.js e das seções, então acompanha qualquer mudança na plataforma.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ESTRUTURA } from '../plano/estrutura.js';
import { SECOES } from '../plano/secoes.js';
import { DISCIPLINAS } from '../config.js';
import brasao from '../assets/brasao-sc.png';
import cedupLogo from '../assets/cedup.png';

const discDe = Object.fromEntries(SECOES.map((s) => [s.id, s.disciplina]));
const unicos = (de) => [...new Set((de || []).map(([s]) => discDe[s]).filter(Boolean))];

function montar() {
  return ESTRUTURA.map((c, i) => {
    const n = i + 1;
    if (c.financeiro)
      return { n, titulo: c.titulo, itens: SECOES.filter((s) => s.id.startsWith('fin_')).map((s, k) => ({ num: `${n}.${k + 1}`, titulo: s.titulo.replace(/^\d+\.\s*/, ''), discs: [s.disciplina] })) };
    const itens = [];
    if (c.corpo) itens.push({ num: '', titulo: 'Texto de abertura do capítulo', discs: unicos(c.corpo) });
    (c.itens || []).forEach((it, k) => {
      itens.push({ num: `${n}.${k + 1}`, titulo: it.titulo, discs: unicos(it.de), opcional: !!it.opcional });
      (it.filhos || []).forEach((f, j) => itens.push({ num: `${n}.${k + 1}.${j + 1}`, titulo: f.titulo, discs: unicos(f.de), nivel: 3 }));
    });
    return { n, titulo: c.titulo, itens };
  });
}

const Chips = ({ ds }) => (
  <span className="cs">{ds.map((x) => <span key={x} className="chip" style={{ background: DISCIPLINAS[x].cor }}>{DISCIPLINAS[x].sigla}</span>)}</span>
);

function principal(c) {
  const cont = {};
  c.itens.forEach((i) => i.discs.forEach((x) => { cont[x] = (cont[x] || 0) + 1; }));
  return Object.entries(cont).sort((a, b) => b[1] - a[1])[0]?.[0] || 'PRA';
}

function Cartao({ c, cls = '' }) {
  return (
    <div className={'card ' + cls} style={{ '--c': DISCIPLINAS[principal(c)].cor }}>
      <div className="ch">{c.n && <b>{c.n}</b>} {c.titulo}</div>
      <ul>
        {c.itens.map((i, k) => (
          <li key={k} className={'it' + (i.nivel === 3 ? ' n3' : '')}>
            <span className="num">{i.num}</span>
            <span className="tt">{i.titulo}{i.opcional && <em> (opcional)</em>}</span>
            <Chips ds={i.discs} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function faixa(nums) {
  const out = [];
  let prev = null;
  nums.forEach((n) => {
    const p = n.split('.');
    if (prev && p.length === 2 && prev.length === 2 && prev[0] === p[0] && +p[1] === +prev[1] + 1) out[out.length - 1][1] = n;
    else out.push([n, null]);
    prev = p.length === 2 && /^\d+$/.test(p[1]) ? p : null;
  });
  return out.map(([a, b]) => (b ? `${a}–${b}` : a)).join(', ');
}

const ETAPAS = [
  'Turma criada pela lista da SED (pós-médio: semestral · EMIEP: anual)',
  'Equipes de alunos criam a empresa',
  'Cada disciplina orienta e acompanha as suas seções',
  'A equipe envia; o professor revisa, comenta e aprova',
  'Documento final gerado nas normas da ABNT',
  'Avaliação integrada das disciplinas (a definir)',
];
const NOTAS = [
  'Os itens gerais do projeto (capa, introdução, história, avaliação, conclusão e referências) ficam com Práticas de Rotinas Administrativas.',
  '6.7 Logística e 6.8 Gestão da Qualidade entram no Plano operacional, pois o sumário oficial não tem capítulo próprio para elas.',
  '7.5 Faturamento (MKT) e 7.9 Mão de obra (PRA): a confirmar com os professores das disciplinas.',
  'O plano financeiro (7.1 a 7.17) poderá ser simplificado depois.',
  'Composição das notas entre as disciplinas: a definir em conjunto.',
];

export default function Estrutura() {
  const caps = montar();
  const C = Object.fromEntries(caps.map((c) => [c.n, c]));
  const geral = (titulo, itens) => ({ n: '', titulo, itens: itens.map(([t, op]) => ({ num: '', titulo: t, discs: ['PRA'], opcional: op })) });
  const pre = geral('PRÉ-TEXTUAIS', [['Capa e folha de rosto'], ['Resumo (sumário executivo)', true], ['Sumário']]);
  const pos = geral('PÓS-TEXTUAIS', [['Conclusão'], ['Referências'], ['Apêndices', true], ['Anexos', true]]);
  const porDisc = Object.fromEntries(Object.keys(DISCIPLINAS).map((k) => [k, []]));
  caps.forEach((c) => c.itens.forEach((i) => i.discs.forEach((x) => porDisc[x].push(i.num || `${c.n} (abertura)`))));
  porDisc.PRA.push('Capa', 'Resumo*', 'Conclusão', 'Referências', 'Apêndices/Anexos*');

  // ajuste de tamanho à janela
  const [larg, setLarg] = useState(window.innerWidth);
  useEffect(() => {
    const r = () => setLarg(window.innerWidth);
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);
  const escala = Math.min(1, Math.max(0.35, (larg - 48) / 1587));

  // linhas do organograma (desenhadas depois da montagem)
  const arvore = useRef(null);
  const svg = useRef(null);
  useLayoutEffect(() => {
    const A = arvore.current, S = svg.current;
    if (!A || !S) return;
    const k = A.getBoundingClientRect().width / A.offsetWidth || 1;
    const base = A.getBoundingClientRect();
    const r = (el) => { const b = el.getBoundingClientRect(); return { x: (b.left - base.left) / k, y: (b.top - base.top) / k, w: b.width / k, h: b.height / k }; };
    const linhas = [];
    const L = (x1, y1, x2, y2) => linhas.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="1.6"/>`);
    const R = r(A.querySelector('.raiz'));
    const ca = [...A.querySelectorAll('.linha.a > .card')].map(r);
    const cb = [...A.querySelectorAll('.linha.b > .card:not(.nota)')].map(r);
    if (!ca.length || !cb.length) return;
    const yA = ca[0].y - 13, yB = cb[0].y - 11, xr = R.x + R.w / 2, xt = ca[0].x - 8;
    L(xr, R.y + R.h, xr, yA);
    L(xt, yA, ca[ca.length - 1].x + ca[ca.length - 1].w / 2, yA);
    ca.forEach((c) => L(c.x + c.w / 2, yA, c.x + c.w / 2, c.y));
    L(xt, yA, xt, yB);
    L(xt, yB, cb[cb.length - 1].x + cb[cb.length - 1].w / 2, yB);
    cb.forEach((c) => L(c.x + c.w / 2, yB, c.x + c.w / 2, c.y));
    S.innerHTML = linhas.join('');
  });

  // impressão em A3 paisagem só nesta tela
  useEffect(() => {
    const st = document.createElement('style');
    st.textContent = '@media print { @page { size: A3 landscape; margin: 0; } }';
    document.head.appendChild(st);
    return () => st.remove();
  }, []);

  return (
    <div className="pagina-estrutura">
      <div className="estr-barra nao-imprimir">
        <div>
          <h2>Estrutura do documento e disciplinas</h2>
          <p className="sub">Como cada item do documento final se liga à disciplina que orienta e aprova. Para imprimir ou salvar em PDF (A3 paisagem), use o botão ao lado.</p>
        </div>
        <button className="pri" onClick={() => window.print()}>🖨 Imprimir / salvar em PDF</button>
      </div>
      <div className="estr-moldura" style={{ height: 1123 * escala }}>
        <div className="estrutura-pn folha" style={{ zoom: escala }}>
          <div className="cab">
            <img src={brasao} alt="" />
            <div className="esc">ESTADO DE SANTA CATARINA<br />SECRETARIA DE ESTADO DA EDUCAÇÃO<br />CENTRO DE EDUCAÇÃO PROFISSIONAL HERMANN HERING — CEDUP</div>
            <img src={cedupLogo} alt="" />
            <div className="tit">
              <h1>Plano de Negócio Integrado (PNI)</h1>
              <p>Estrutura do documento final e disciplina responsável por cada item · Técnico em Administração · Para análise dos professores</p>
            </div>
          </div>
          <div className="fluxo">
            {ETAPAS.map((t, k) => <div key={k} className="et"><b>{k + 1}</b><span>{t}</span></div>)}
          </div>
          <div className="arvore" ref={arvore}>
            <svg className="con" ref={svg} />
            <div className="raiz">DOCUMENTO FINAL DO PLANO DE NEGÓCIO<small>segue o sumário oficial do projeto · cada cor indica a disciplina que orienta e aprova o item</small></div>
            <div className="linha a">
              <Cartao c={pre} />
              {[1, 2, 3, 4, 5].map((n) => C[n] && <Cartao key={n} c={C[n]} />)}
            </div>
            <div className="linha b">
              {C[6] && <Cartao c={C[6]} />}
              {C[7] && <Cartao c={C[7]} cls="dupla" />}
              {C[8] && <Cartao c={C[8]} />}
              <Cartao c={pos} />
              <div className="card nota">
                <div className="ch">PONTOS PARA A ANÁLISE</div>
                <ul>{NOTAS.map((t, k) => <li key={k}>• {t}</li>)}</ul>
              </div>
            </div>
          </div>
          <div className="leg">
            <h3>O que cada professor acompanha (itens do documento)</h3>
            {Object.entries(DISCIPLINAS).map(([k, v]) => (
              <div key={k} className="ld" style={{ '--c': v.cor }}>
                <span className="chip" style={{ background: v.cor }}>{v.sigla}</span>
                <b>{v.nome}</b>
                <span>{faixa(porDisc[k])}</span>
              </div>
            ))}
          </div>
          <div className="rod">
            <span>Na plataforma, o aluno preenche por disciplina; o documento final é montado automaticamente nesta ordem. * opcional.</span>
            <span>PNI · CEDUP Hermann Hering</span>
          </div>
        </div>
      </div>
    </div>
  );
}
