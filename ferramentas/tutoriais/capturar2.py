"""Telas dos tutoriais A3-A10, P4-P7, C1-C2 (modo demonstração, dados fictícios)."""
import asyncio
from playwright.async_api import async_playwright
from capturar import foto, novo, OUT

SEC = lambda t: f'button.item-secao:has-text("{t}")'

async def aluno_plano(b):
    ctx, pg = await novo(b)
    await pg.click('text=Entrar como aluna da equipe Aura Glow'); await pg.wait_for_timeout(500)
    await pg.click('.card-equipe'); await pg.wait_for_timeout(600)
    return ctx, pg

async def ir(pg, t):
    await pg.click(SEC(t)); await pg.wait_for_timeout(450)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx, pg = await aluno_plano(b)
        # A3
        await ir(pg, 'Plano de marketing')
        await foto(pg, 'A3-02', '.nav-secoes', rolar=False)
        await foto(pg, 'A3-03', SEC('Plano de marketing'))
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,0)")
        await foto(pg, 'A3-04', '.nav-secoes .barra', rolar=False)
        await foto(pg, 'A3-05', '.nav-rodape')
        # A4
        await ir(pg, 'Introdução'); await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'A4-02', '.orientacao', rolar=False)
        ta = pg.locator('.campo textarea').first
        await ta.click(); await ta.press('End'); await ta.type(' ')
        await pg.wait_for_timeout(1800)
        await foto(pg, 'A4-03', '.barra-status .salvo')
        await foto(pg, 'A4-04', '.campo:has(label:has-text("Objetivos específicos")) .lista')
        await ir(pg, 'Custos e formação')
        await foto(pg, 'A4-05', '.campo:has(label:has-text("Formação de preço")) .tabela-wrap')
        await foto(pg, 'A4-06', '.campo:has(label:has-text("Mark-up divisor"))')
        # A6 (mesma seção)
        await foto(pg, 'A6-02', '.campo:has(label:has-text("Classificação dos gastos")) .tabela-wrap')
        await foto(pg, 'A6-03', '.campo:has(label:has-text("Mark-up multiplicador"))')
        await foto(pg, 'A6-04', '.campo:has(label:has-text("Formação de preço")) th:has-text("Preço sugerido")')
        await foto(pg, 'A6-05', '.campo:has(label:has-text("Formação de preço")) th:has-text("MC %")')
        await foto(pg, 'A6-06', '.campo:has(label:has-text("Ponto de equilíbrio contábil"))')
        # A5
        await ir(pg, 'Identificação do negócio'); await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'A5-02', '.campo:has(label:has-text("CNPJ")) .com-gerador .linha')
        await foto(pg, 'A5-03', '.campo:has(label:has-text("Inscrição Estadual")) button')
        await pg.click('text=Trocar atividade'); await pg.wait_for_timeout(1200)
        await pg.fill('.modal-filtros input', 'bijuteria'); await pg.wait_for_timeout(400)
        await foto(pg, 'A5-04', '.modal-filtros input', rolar=False)
        await foto(pg, 'A5-05', '.cnae-item:has-text("4789-0/01")')
        await pg.keyboard.press('Escape'); await pg.click('.modal-cab .icone'); await pg.wait_for_timeout(300)
        await foto(pg, 'A5-06', 'button:has-text("Incluir atividade secundária")')
        # A7
        await ir(pg, 'Logística')
        await foto(pg, 'A7-02', '.campo:has(label:has-text("Fornecedores")) .tabela-wrap')
        await foto(pg, 'A7-03', '.campo:has(label:has-text("Ponto de pedido")) .tabela-wrap')
        await ir(pg, 'Plano operacional')
        await foto(pg, 'A7-04', '.campo:has(label:has-text("Processo operacional")) .tabela-wrap')
        await foto(pg, 'A7-05', '.campo:has(label:has-text("Capacidade mensal"))')
        # A8
        await ir(pg, 'Plano financeiro'); await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'A8-02', '.ppfn', rolar=False)
        await foto(pg, 'A8-03', '.campo:has(label:has-text("Investimentos fixos"))')
        await foto(pg, 'A8-04', '.campo:has(label:has-text("Lucratividade"))')
        await foto(pg, 'A8-05', '.campo:has(label:has-text("Parecer de viabilidade"))')
        # A9
        await ir(pg, 'Introdução')
        await foto(pg, 'A9-02', 'button:has-text("Enviar para revisão do professor")')
        await pg.click('button:has-text("Enviar para revisão do professor")'); await pg.wait_for_timeout(400)
        await foto(pg, 'A9-03', '.barra-status')
        await ir(pg, 'Plano de marketing')
        await foto(pg, 'A9-04', '.comentarios')
        await pg.fill('.comentarios textarea', 'Ajustamos a estratégia de preço, professor. Pode revisar novamente?')
        await foto(pg, 'A9-05', '.comentarios button:has-text("Enviar comentário")')
        # A10
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,99999)")
        await foto(pg, 'A10-02', 'button:has-text("Ver documento final")', rolar=False)
        await pg.click('button:has-text("Ver documento final")'); await pg.wait_for_timeout(800)
        await pg.click('text=1 página'); await pg.click('text=Página inteira')
        await pg.click('text=Mostrar campos não preenchidos'); await pg.wait_for_timeout(300)
        await pg.evaluate('window.scrollTo(0, 3500)'); await pg.wait_for_timeout(200)
        await foto(pg, 'A10-03', '.doc-barra label', rolar=False)
        await pg.click('text=2 páginas'); await pg.wait_for_timeout(300)
        await pg.evaluate('window.scrollTo(0, 1500)')
        await foto(pg, 'A10-04', '.grupo-botoes >> nth=0', rolar=False)
        await foto(pg, 'A10-05', 'button:has-text("Imprimir")', rolar=False)
        await ctx.close()

        # ---------------- Professor ----------------
        ctx, pg = await novo(b)
        await pg.evaluate("localStorage.removeItem('pn-disciplina')")
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(600)
        await foto(pg, 'P4-02', '.tabela.equipes')
        await pg.select_option('.barra-filtro select', 'CUST'); await pg.wait_for_timeout(300)
        await foto(pg, 'P4-03', '.barra-filtro label')
        await foto(pg, 'P4-04', '.tabela.equipes td:has(.pendente)')
        await foto(pg, 'P4-05', 'button:has-text("Abrir")')
        await pg.click('button:has-text("Abrir")'); await pg.wait_for_timeout(700)
        # P5
        await foto(pg, 'P5-02', '.check-filtro', rolar=False)
        await pg.fill('.comentarios textarea', 'Muito bem! Revisem só o percentual de despesas fixas: confiram com a tabela de gastos.')
        await foto(pg, 'P5-03', '.comentarios button:has-text("Enviar comentário")')
        await pg.click('.comentarios button:has-text("Enviar comentário")'); await pg.wait_for_timeout(300)
        await foto(pg, 'P5-04', '.barra-status')
        await pg.click('button:has-text("Aprovar seção")'); await pg.wait_for_timeout(400)
        await foto(pg, 'P5-05', '.barra-status .chip')
        # P6
        await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'P6-02', '.aviso-leitura', rolar=False)
        await pg.click('button:has-text("Habilitar edição")'); await pg.wait_for_timeout(300)
        await foto(pg, 'P6-03', '.aviso-leitura', rolar=False)
        await foto(pg, 'P6-04', 'button:has-text("Voltar à leitura")', rolar=False)
        await pg.click('button:has-text("Voltar à leitura")')
        # P7
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,99999)")
        await foto(pg, 'P7-02', 'button:has-text("Ver documento final")', rolar=False)
        await pg.click('button:has-text("Ver documento final")'); await pg.wait_for_timeout(800)
        await pg.click('text=1 página'); await pg.click('text=Página inteira')
        if not await pg.locator('.doc-barra input[type=checkbox]').is_checked():
            await pg.click('text=Mostrar campos não preenchidos')
        await pg.evaluate('window.scrollTo(0, 3500)')
        await foto(pg, 'P7-03', '.doc-barra label', rolar=False)
        await foto(pg, 'P7-04', 'button:has-text("Imprimir")', rolar=False)
        await pg.click('text=Voltar ao plano'); await pg.wait_for_timeout(400)
        await pg.click('text=← Voltar'); await pg.wait_for_timeout(400)
        # C1
        await foto(pg, 'C1-02', '.menu-topo button:has-text("Professores")', rolar=False)
        await pg.click('.menu-topo >> text=Professores'); await pg.wait_for_timeout(400)
        await pg.fill('.cartao input >> nth=0', 'RICARDO ALMEIDA'); await pg.fill('.cartao input >> nth=1', '100004')
        await pg.click('.cartao .checks label:has-text("Logística")')
        await foto(pg, 'C1-03', '.cartao', rolar=False)
        await pg.fill('.cartao input[placeholder="nome@profe.sed.sc.gov.br"]', 'ricardo.almeida@profe.sed.sc.gov.br')
        await foto(pg, 'C1-04', '.campo:has(label:has-text("E-mail Google permitido"))', rolar=False)
        await pg.click('button:has-text("Cadastrar")'); await pg.wait_for_timeout(400)
        await foto(pg, 'C1-05', 'tr:has-text("RICARDO ALMEIDA")')
        await foto(pg, 'C1-06', 'tr:has-text("MARCOS OLIVEIRA") td.acoes')
        # C2
        await pg.click('.menu-topo >> text=Turmas'); await pg.wait_for_timeout(500)
        await foto(pg, 'C2-02', 'button:has-text("Criar turma de exemplo")', rolar=False)
        await pg.click('button:has-text("Criar turma de exemplo")'); await pg.wait_for_timeout(800)
        await foto(pg, 'C2-03', '.lista-turmas li:has-text("Exemplo")', rolar=False)
        await foto(pg, 'C2-04', 'button:has-text("Excluir turma")')
        await ctx.close()
        await b.close()

asyncio.run(main())
