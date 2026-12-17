// =====================================================================
// CAPACIDADE DE PRODUÇÃO / ATENDIMENTO por recursos, com gargalo.
// Modelos e regras adaptados da Plataforma do Plano Financeiro (PPF),
// em cópia independente (os dois sistemas não se comunicam).
// Tipos de recurso:
//   taxa    → unidades por hora (cada)
//   lote    → unidades por ciclo ÷ minutos por ciclo (forno, máquina)
//   servico → 60 ÷ minutos por atendimento (× itens por cliente ÷ visitas)
// A capacidade da empresa é a do recurso mais limitado (o gargalo).
// =====================================================================
const CAP_M1 = "Módulo 1 (Investimentos fixos)", CAP_M9 = "Módulo 9 (Mão de obra)";
// cr(id, nome, tipo, mód. a ajustar, valores de exemplo, rótulos, essencial) — recursos "essenciais" aparecem de cara; os demais o aluno inclui se tiver.
const cr = (id, nome, tipo, mod, ph, rot = {}, essencial = true) => ({ id, nome, tipo, mod, ph, essencial, ...rot });
const ROT_TX = (t) => ({ taxaRot: t });
const ROT_SV = (d, por, vis) => ({ duracaoRot: d, ...(por ? { porRot: por } : {}), ...(vis ? { visRot: vis } : {}) });
export const CAP_MODELOS = {
  "Padaria / confeitaria": { unidade: "un", demandaDica: "Itens produzidos do Módulo 5 (pães, bolos, doces). Desmarque o que é só revenda (refrigerante, por exemplo).", recursos: [
    cr("forno", "Fornos", "lote", CAP_M1, { qtd: 2, lote: 30, ciclo: 25 }, { loteRot: "Unidades por fornada", cicloRot: "Minutos por fornada" }),
    cr("pessoas", "Padeiros / confeiteiros", "taxa", CAP_M9, { qtd: 2, taxa: 40 }, ROT_TX("Unidades por hora (cada pessoa)")),
    cr("massa", "Amassadeira / modeladora / batedeira", "taxa", CAP_M1, { qtd: 1, taxa: 120 }, ROT_TX("Unidades por hora (cada)"), false),
    cr("balcao", "Balcão / caixa (atendimento ao cliente)", "servico", CAP_M9, { qtd: 2, duracao: 3, por: 8 }, ROT_SV("Minutos por atendimento (cada pessoa)", "Unidades compradas por cliente (média)"), false),
    cr("camara", "Câmara de fermentação / crescimento", "lote", CAP_M1, { qtd: 1, lote: 200, ciclo: 90 }, { loteRot: "Unidades por ciclo", cicloRot: "Minutos por ciclo" }, false),
    cr("fritadeira", "Fritadeira (salgados fritos)", "taxa", CAP_M1, { qtd: 1, taxa: 60 }, ROT_TX("Unidades por hora (cada)"), false),
    cr("doces", "Bancada de docinhos / modelagem manual", "taxa", CAP_M9, { qtd: 2, taxa: 80 }, ROT_TX("Unidades por hora (cada pessoa)"), false),
    cr("refrig", "Refrigeração / vitrine (mousses, tortas, frios)", "lote", CAP_M1, { qtd: 2, lote: 80, ciclo: 480 }, { loteRot: "Unidades que cabem", cicloRot: "Minutos entre reposições (480 = 1 por dia)" }, false),
  ] },
  "Restaurante / lanchonete": { unidade: "refeições", demandaDica: "Pratos/lanches feitos na cozinha (Módulo 5). Desmarque bebidas e itens só de revenda; buffet por quilo: informem refeições.", recursos: [
    cr("fogao", "Estações de cozinha (fogão, chapa, fritadeira)", "taxa", CAP_M1, { qtd: 2, taxa: 25 }, ROT_TX("Refeições por hora (cada estação)")),
    cr("cozinheiros", "Cozinheiros / auxiliares", "taxa", CAP_M9, { qtd: 3, taxa: 15 }, ROT_TX("Refeições por hora (cada pessoa)")),
    cr("salao", "Lugares no salão", "servico", CAP_M1, { qtd: 30, duracao: 45 }, ROT_SV("Minutos que um cliente ocupa o lugar")),
    cr("atend", "Garçons / atendentes", "servico", CAP_M9, { qtd: 2, duracao: 6 }, ROT_SV("Minutos por atendimento (cada pessoa)"), false),
    cr("expedicao", "Entregas / delivery (se houver)", "servico", CAP_M9, { qtd: 1, duracao: 35 }, ROT_SV("Minutos por entrega (cada entregador)"), false),
    cr("chapa", "Chapa (separada do fogão)", "taxa", CAP_M1, { qtd: 1, taxa: 30 }, ROT_TX("Lanches/refeições por hora (cada)"), false),
    cr("fritadeira", "Fritadeira (separada)", "taxa", CAP_M1, { qtd: 1, taxa: 40 }, ROT_TX("Porções por hora (cada)"), false),
  ] },
  "Estética / beleza": { unidade: "atendimentos", demandaDica: "Serviços do Módulo 5 (cada serviço = 1 atendimento). Use a duração média ponderada dos serviços (ex.: unha 60 min, trança 180 min).", recursos: [
    cr("posto", "Cadeiras / macas / cabines", "servico", CAP_M1, { qtd: 2, duracao: 60 }, ROT_SV("Minutos médios por atendimento (cada posto)")),
    cr("prof", "Profissionais", "servico", CAP_M9, { qtd: 2, duracao: 60 }, ROT_SV("Minutos médios por atendimento (cada profissional)")),
    cr("lavatorio", "Lavatório / bancada de apoio", "servico", CAP_M1, { qtd: 1, duracao: 20 }, ROT_SV("Minutos de uso por atendimento"), false),
    cr("recepcao", "Recepção / caixa", "servico", CAP_M9, { qtd: 1, duracao: 4 }, ROT_SV("Minutos por cliente"), false),
  ] },
  "Moda / brechó": { unidade: "clientes atendidos", porCliente: 1.5, demandaDica: "Peças do Módulo 5 convertidas em clientes pela média de peças por cliente.", recursos: [
    cr("vend", "Vendedores / atendentes", "servico", CAP_M9, { qtd: 2, duracao: 20 }, ROT_SV("Minutos por cliente (cada pessoa)")),
    cr("caixa", "Caixas / pontos de pagamento", "servico", "Módulo 1 / Módulo 9", { qtd: 1, duracao: 4 }, ROT_SV("Minutos por venda")),
    cr("prov", "Provadores", "servico", CAP_M1, { qtd: 2, duracao: 12 }, ROT_SV("Minutos de uso por cliente"), false),
    cr("triagem", "Triagem / preparo das peças (higienizar, precificar, fotografar)", "taxa", CAP_M9, { qtd: 1, taxa: 6 }, ROT_TX("Peças por hora (cada pessoa)"), false),
  ] },
  "Semijoias / acessórios": { unidade: "clientes atendidos", porCliente: 1.5, demandaDica: "Peças do Módulo 5 convertidas em clientes pela média de peças por cliente.", recursos: [
    cr("vend", "Vendedores / atendentes", "servico", CAP_M9, { qtd: 1, duracao: 15 }, ROT_SV("Minutos por cliente (cada pessoa)")),
    cr("caixa", "Caixas / pontos de pagamento", "servico", "Módulo 1 / Módulo 9", { qtd: 1, duracao: 4 }, ROT_SV("Minutos por venda")),
    cr("montagem", "Montagem / produção própria (se houver)", "taxa", CAP_M9, { qtd: 1, taxa: 6 }, ROT_TX("Peças por hora (cada pessoa)"), false),
    cr("expedonline", "Embalagem / expedição de pedidos online", "servico", CAP_M9, { qtd: 1, duracao: 8 }, ROT_SV("Minutos por pedido (separar, embalar, etiquetar)"), false),
  ] },
  "Sorveteria": { unidade: "potes/porções", demandaDica: "Sorvetes do Módulo 5. Se vendem em potes de 1 L e em bolas, usem a mesma unidade (ou desmarquem o que não é produzido).", recursos: [
    cr("produtora", "Máquina produtora / batedeira", "lote", CAP_M1, { qtd: 1, lote: 10, ciclo: 30 }, { loteRot: "Potes/porções por ciclo", cicloRot: "Minutos por ciclo" }),
    cr("balcao", "Balcão / atendimento", "servico", CAP_M9, { qtd: 2, duracao: 3, por: 2 }, ROT_SV("Minutos por atendimento (cada pessoa)", "Porções compradas por cliente (média)")),
    cr("pessoas", "Sorveteiros / auxiliares de produção", "taxa", CAP_M9, { qtd: 1, taxa: 12 }, ROT_TX("Potes/porções por hora (cada pessoa)"), false),
    cr("lugares", "Lugares / mesas (consumo no local)", "servico", CAP_M1, { qtd: 24, duracao: 30 }, ROT_SV("Minutos que um cliente ocupa o lugar"), false),
    cr("armazem", "Armazenamento refrigerado (freezers, expositores)", "lote", CAP_M1, { qtd: 2, lote: 60, ciclo: 480 }, { loteRot: "Potes/porções que cabem", cicloRot: "Minutos entre reposições (480 = 1 por dia)" }, false),
  ] },
  "Papelaria / livraria": { unidade: "clientes atendidos", porCliente: 3, demandaDica: "Itens do Módulo 5 convertidos em clientes pela média de itens por cliente.", recursos: [
    cr("atend", "Atendentes / vendedores", "servico", CAP_M9, { qtd: 2, duracao: 6 }, ROT_SV("Minutos por cliente (cada pessoa)")),
    cr("caixa", "Caixas / pontos de pagamento", "servico", "Módulo 1 / Módulo 9", { qtd: 1, duracao: 3 }, ROT_SV("Minutos por venda")),
    cr("copias", "Copiadora / impressão (se houver)", "taxa", CAP_M1, { qtd: 1, taxa: 400 }, ROT_TX("Páginas por hora (cada máquina)"), false),
  ] },
  "Pet shop": { unidade: "atendimentos", demandaDica: "Banhos, tosas e consultas do Módulo 5 (cada serviço = 1 atendimento). Venda de produtos entra pelo caixa.", recursos: [
    cr("box", "Boxes / mesas de banho e tosa", "servico", CAP_M1, { qtd: 2, duracao: 60 }, ROT_SV("Minutos médios por atendimento (cada box)")),
    cr("prof", "Banhistas / tosadores", "servico", CAP_M9, { qtd: 2, duracao: 60 }, ROT_SV("Minutos médios por atendimento (cada pessoa)")),
    cr("caixa", "Recepção / caixa", "servico", "Módulo 1 / Módulo 9", { qtd: 1, duracao: 5 }, ROT_SV("Minutos por cliente"), false),
    cr("taxidog", "Busca e entrega (táxi dog)", "servico", CAP_M9, { qtd: 1, duracao: 40 }, ROT_SV("Minutos por corrida"), false),
  ] },
  "Academia / estúdio fitness": { unidade: "alunos matriculados", demandaDica: "Quantidade de alunos/mensalidades do Módulo 5. A capacidade mostra quantos alunos o espaço comporta, dadas as visitas de cada um por mês.", recursos: [
    cr("salao", "Lugares/aparelhos de treino simultâneos", "servico", CAP_M1, { qtd: 30, duracao: 60, vis: 12 }, ROT_SV("Minutos de cada treino", null, "Visitas de cada aluno por mês")),
    cr("instr", "Instrutores / professores", "servico", CAP_M9, { qtd: 2, duracao: 60, por: 12, vis: 12 }, ROT_SV("Minutos de cada treino", "Alunos acompanhados ao mesmo tempo", "Visitas de cada aluno por mês")),
    cr("recepcao", "Recepção / atendimento", "servico", CAP_M9, { qtd: 1, duracao: 2, vis: 12 }, ROT_SV("Minutos por passagem na recepção", null, "Visitas de cada aluno por mês"), false),
  ] },
  "Loja de conveniência / mercadinho": { unidade: "clientes atendidos", porCliente: 4, demandaDica: "Itens do Módulo 5 convertidos em clientes pela média de itens por cliente.", recursos: [
    cr("caixa", "Caixas / frentes de loja", "servico", CAP_M1, { qtd: 2, duracao: 3 }, ROT_SV("Minutos por cliente no caixa")),
    cr("atend", "Atendentes / repositores", "servico", CAP_M9, { qtd: 2, duracao: 5 }, ROT_SV("Minutos por cliente (cada pessoa)")),
    cr("padaria", "Balcão de frios / padaria (se houver)", "servico", CAP_M1, { qtd: 1, duracao: 4 }, ROT_SV("Minutos por cliente no balcão"), false),
  ] },
  "Oficina mecânica / autopeças": { unidade: "serviços (OS)", demandaDica: "Serviços do Módulo 5 (cada ordem de serviço = 1). Use a duração média dos serviços; venda de peças entra pelo balcão.", recursos: [
    cr("elevador", "Elevadores / boxes de serviço", "servico", CAP_M1, { qtd: 2, duracao: 120 }, ROT_SV("Minutos médios por serviço (cada box)")),
    cr("mecanicos", "Mecânicos / técnicos", "servico", CAP_M9, { qtd: 3, duracao: 120 }, ROT_SV("Minutos médios por serviço (cada pessoa)")),
    cr("balcao", "Balcão de peças / atendimento", "servico", CAP_M9, { qtd: 1, duracao: 10 }, ROT_SV("Minutos por cliente"), false),
  ] },
  "Salão de festas / eventos": { unidade: "eventos", demandaDica: "Número de eventos por mês do Módulo 5. Informem as horas de funcionamento por dia pensando em quantos eventos cabem no dia.", recursos: [
    cr("espaco", "Salões / espaços de evento", "servico", CAP_M1, { qtd: 1, duracao: 300 }, ROT_SV("Minutos de cada evento (inclui montagem e limpeza)")),
    cr("equipe", "Equipe (monitores, limpeza, apoio)", "servico", CAP_M9, { qtd: 6, duracao: 600 }, ROT_SV("Minutos de trabalho por evento (cada pessoa)")),
    cr("cozinha", "Cozinha / buffet", "servico", CAP_M1, { qtd: 1, duracao: 240 }, ROT_SV("Minutos de uso da cozinha por evento"), false),
  ] },
  "Lavanderia": { unidade: "kg de roupa", demandaDica: "Quilos (ou peças) por mês do Módulo 5. Mantenha a mesma unidade em todos os itens e nos recursos.", recursos: [
    cr("lavadora", "Máquinas de lavar", "lote", CAP_M1, { qtd: 2, lote: 10, ciclo: 50 }, { loteRot: "Kg por ciclo de lavagem", cicloRot: "Minutos por ciclo" }),
    cr("secadora", "Secadoras", "lote", CAP_M1, { qtd: 2, lote: 10, ciclo: 45 }, { loteRot: "Kg por ciclo de secagem", cicloRot: "Minutos por ciclo" }),
    cr("passadoria", "Passadoria / dobra", "taxa", CAP_M9, { qtd: 1, taxa: 4 }, ROT_TX("Kg por hora (cada pessoa)"), false),
    cr("balcao", "Atendimento / balcão", "servico", CAP_M9, { qtd: 1, duracao: 5, por: 4 }, ROT_SV("Minutos por cliente", "Kg por cliente (média)"), false),
  ] },
  "Floricultura": { unidade: "arranjos/pedidos", demandaDica: "Arranjos e buquês do Módulo 5. Plantas e vasos prontos entram só pelo atendimento (desmarque aqui).", recursos: [
    cr("floristas", "Floristas (montagem de arranjos)", "taxa", CAP_M9, { qtd: 2, taxa: 4 }, ROT_TX("Arranjos por hora (cada pessoa)")),
    cr("atend", "Atendimento / caixa", "servico", CAP_M9, { qtd: 1, duracao: 8 }, ROT_SV("Minutos por cliente")),
    cr("bancada", "Bancadas de montagem", "taxa", CAP_M1, { qtd: 2, taxa: 5 }, ROT_TX("Arranjos por hora (cada bancada)"), false),
    cr("entregas", "Entregas", "servico", CAP_M9, { qtd: 1, duracao: 40 }, ROT_SV("Minutos por entrega (cada entregador)"), false),
  ] },
  generico: { unidade: "un", demandaDica: "Itens do Módulo 5 (se as unidades forem diferentes, desmarque ou informe a demanda no campo abaixo).", recursos: [
    cr("principal", "Equipamento / posto principal", "taxa", CAP_M1, { qtd: 1, taxa: 20 }, ROT_TX("Unidades por hora (cada)")),
    cr("pessoas", "Pessoas na produção / atendimento", "taxa", CAP_M9, { qtd: 2, taxa: 10 }, ROT_TX("Unidades por hora (cada pessoa)")),
    cr("atend", "Atendimento simultâneo (balcão, caixa)", "servico", CAP_M9, { qtd: 1, duracao: 6 }, ROT_SV("Minutos por atendimento"), false),
  ] },
};

export const modeloCapacidade = (seg) => CAP_MODELOS[seg] || CAP_MODELOS.generico;
const num = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  const x = typeof v === 'number' ? v : parseFloat(String(v).replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(x) && x > 0 ? x : 0;
};

// Recursos visíveis: os essenciais, os incluídos pela equipe e os que já têm quantidade.
export function recursosAtivos(modelo, cap) {
  const ativos = cap?.ativos || [];
  const vis = (r) => r.essencial !== false || ativos.includes(r.id) || num(cap?.recursos?.[r.id]?.qtd) > 0;
  return { visiveis: modelo.recursos.filter(vis), catalogo: modelo.recursos.filter((r) => !vis(r)) };
}

export function porHora(r, v) {
  if (r.tipo === 'taxa') return num(v?.taxa);
  if (r.tipo === 'lote') return num(v?.ciclo) > 0 ? (num(v?.lote) * 60) / num(v?.ciclo) : 0;
  return num(v?.duracao) > 0 ? ((60 / num(v?.duracao)) * (r.porRot ? num(v?.por) || 1 : 1)) / (r.visRot ? num(v?.vis) || 1 : 1) : 0;
}

// Demanda do mês: informada pela equipe ou a soma das quantidades do módulo 5
// (para segmentos medidos em clientes, dividida pelos itens por cliente).
export function demandaDe(modelo, cap, itensM5) {
  if (num(cap?.demandaManual) > 0) return { valor: num(cap.demandaManual), fonte: 'informada pela equipe' };
  const usados = (itensM5 || []).filter((it) => !(cap?.foraDaDemanda || []).includes(it.id));
  const soma = usados.reduce((s, it) => s + (Number(it.qtd) || 0), 0);
  const porCliente = modelo.porCliente ? num(cap?.porCliente) || modelo.porCliente : 1;
  return { valor: soma / porCliente, fonte: modelo.porCliente ? `módulo 5 ÷ ${String(porCliente).replace('.', ',')} itens por cliente` : 'soma das quantidades do módulo 5', usados: usados.length };
}

export function calcularCapacidade(segmento, cap, itensM5) {
  const modelo = modeloCapacidade(segmento);
  const f = cap?.funcionamento || {};
  const horasDia = num(f.horasDia) || 8, diasMes = num(f.diasMes) || 26, efic = Math.min(num(f.eficiencia) || 85, 100);
  const horasMes = horasDia * diasMes * (efic / 100);
  const pico = Math.max(1, num(f.pico) || 1);
  const { visiveis } = recursosAtivos(modelo, cap);
  const dem = demandaDe(modelo, cap, itensM5);
  const linhas = visiveis.map((r) => {
    const v = cap?.recursos?.[r.id] || {};
    const ph = porHora(r, v), qtd = num(v.qtd);
    const parcela = num(v.parcela) > 0 ? Math.min(num(v.parcela), 100) / 100 : 1;
    const capMes = qtd * ph * horasMes;
    return { r, qtd, porHora: ph, capMes, parcela, capEq: capMes / parcela, preenchido: qtd > 0 && ph > 0 };
  });
  const ativos = linhas.filter((l) => l.preenchido);
  const base = { modelo, horasDia, diasMes, efic, horasMes, pico, demanda: dem.valor, fonteDemanda: dem.fonte, linhas };
  if (!ativos.length || horasMes <= 0) return { ...base, capacidade: null };
  const gargalo = ativos.reduce((a, b) => (b.capEq < a.capEq ? b : a));
  const capacidade = gargalo.capEq;
  linhas.forEach((l) => { l.uso = l.preenchido && dem.valor > 0 ? dem.valor / l.capEq : null; });
  const utilizacao = dem.valor > 0 ? dem.valor / capacidade : null;
  const utilizacaoPico = dem.valor > 0 ? (dem.valor * pico) / capacidade : null;
  const opcoes = [];
  const alvo = Math.max(dem.valor, utilizacaoPico > 1 ? dem.valor * pico : 0);
  if (alvo > capacidade && dem.valor > 0) {
    const ganho = (gargalo.porHora * horasMes) / gargalo.parcela;
    if (ganho > 0) {
      const un = Math.ceil((alvo - gargalo.capEq) / ganho);
      const nova = ativos.map((l) => (l === gargalo ? l.capEq + un * ganho : l.capEq));
      const novoCap = Math.min(...nova);
      const novoG = ativos[nova.indexOf(novoCap)] || gargalo;
      opcoes.push(`Acrescentar ${un} em "${gargalo.r.nome.toLowerCase()}": a capacidade passa a ${Math.round(novoCap).toLocaleString('pt-BR')} ${modelo.unidade} por mês${novoCap >= alvo ? '' : ` (o novo gargalo seria "${novoG.r.nome.toLowerCase()}")`}. Ajuste no ${gargalo.r.mod}.`);
    }
    if (dem.valor > capacidade) opcoes.push(`Reduzir a venda planejada para até ${Math.floor(capacidade).toLocaleString('pt-BR')} ${modelo.unidade} por mês (módulo 5 — Faturamento mensal).`);
    const horasNec = (alvo / capacidade) * horasDia;
    if (Number.isFinite(horasNec)) opcoes.push(`Ampliar o funcionamento de ${horasDia.toLocaleString('pt-BR')} para ${horasNec.toFixed(1).replace('.', ',')} horas por dia (turnos ou horas extras, módulo 9).`);
  }
  let situacao;
  if (utilizacao === null) situacao = { tom: 'aviso', texto: 'Informe a demanda (ou as quantidades do módulo 5) para calcular a utilização.' };
  else if (utilizacao > 1) situacao = { tom: 'erro', texto: `A demanda passa a capacidade: utilização de ${pct(utilizacao)}. O gargalo é "${gargalo.r.nome}".` };
  else if (utilizacaoPico > 1) situacao = { tom: 'aviso', texto: `Na média cabe (${pct(utilizacao)}), mas no dia de pico a utilização chega a ${pct(utilizacaoPico)}. Explique como o pico será atendido (produção antecipada, encomendas, turnos).` };
  else if (utilizacao < 0.5) situacao = { tom: 'aviso', texto: `Capacidade com muita folga: utilização de ${pct(utilizacao)}. Avalie se há recursos demais (investimento ou mão de obra parada) ou se dá para vender mais.` };
  else situacao = { tom: 'ok', texto: `A capacidade atende a demanda com utilização de ${pct(utilizacao)} (no pico, ${pct(utilizacaoPico)}).` };
  return { ...base, gargalo, capacidade, utilizacao, utilizacaoPico, opcoes, situacao };
}
const pct = (x) => (x * 100).toFixed(0) + '%';
