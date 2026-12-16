// Leitura da lista "Estudantes da Turma" exportada do sistema da SED/SC (PDF)
// ou colada como texto. Extrai o código da turma e os alunos com matrícula.

export async function linhasDoPdf(arquivo) {
  const pdfjs = await import('pdfjs-dist');
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: await arquivo.arrayBuffer() }).promise;
  const linhas = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const pagina = await doc.getPage(p);
    const { items } = await pagina.getTextContent();
    // agrupa os pedaços de texto pela altura (coordenada y) para remontar as linhas
    const grupos = [];
    items
      .filter((i) => i.str && i.str.trim())
      .forEach((i) => {
        const y = i.transform[5];
        const x = i.transform[4];
        let g = grupos.find((gr) => Math.abs(gr.y - y) < 3);
        if (!g) grupos.push((g = { y, itens: [] }));
        // páginas salvas pelo navegador às vezes repetem o mesmo texto sobreposto
        if (!g.itens.some((it) => it.s === i.str && Math.abs(it.x - x) < 2)) g.itens.push({ x, s: i.str });
      });
    grupos
      .sort((a, b) => b.y - a.y)
      .forEach((g) => linhas.push(g.itens.sort((a, b) => a.x - b.x).map((i) => i.s.trim()).join(' ')));
  }
  return linhas;
}

// "JOSE DA SILVA JOSE DA SILVA" -> "JOSE DA SILVA"
const semRepeticao = (t) => {
  const p = t.split(' ');
  if (p.length % 2 === 0) {
    const m = p.length / 2;
    if (p.slice(0, m).join(' ') === p.slice(m).join(' ')) return p.slice(0, m).join(' ');
  }
  return t;
};

const TURNOS = { M: 'Matutino', V: 'Vespertino', N: 'Noturno', I: 'Integral' };

export function interpretarLista(texto) {
  const linhas = (Array.isArray(texto) ? texto : String(texto).split(/\r?\n/)).map((l) => l.replace(/\s+/g, ' ').trim());
  let codigoSED = '';
  let descricao = '';
  const alunos = [];
  const vistos = new Set();
  for (const l of linhas) {
    // ex.: "4741-N-2 - MÓDULO-2-ADMINISTRAÇÃO FINANCEIRA"
    const t = !codigoSED && l.match(/(?:^|\s)(\d{3,6}-[A-Z]-\d+)\s*-\s*(.+)$/i);
    if (t) {
      codigoSED = t[1].toUpperCase();
      descricao = semRepeticao(t[2].trim());
      continue;
    }
    // ex.: "4 MARIA DA SILVA 4550000000 03/08/26"
    const a = l.match(/^(?:\d{1,3}\s+)*([A-ZÀ-Ý][A-ZÀ-Ý'´`. -]+?)\s+(\d{6,12})(?:\s+\2)?(?:\s+(\d{2}\/\d{2}\/\d{2,4}))?/i);
    if (a && !vistos.has(a[2])) {
      vistos.add(a[2]);
      alunos.push({ nome: semRepeticao(a[1].trim().toUpperCase()), matricula: a[2], enturmacao: a[3] || '' });
    }
  }
  const turno = codigoSED.split('-')[1] || '';
  return {
    codigoSED,
    descricao,
    turno: TURNOS[turno] || '',
    cursoSugerido: turno === 'N' ? 'POSMEDIO' : turno ? 'EMIEP' : 'POSMEDIO',
    alunos,
  };
}
