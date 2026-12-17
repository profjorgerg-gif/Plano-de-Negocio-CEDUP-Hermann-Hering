"""Recaptura A3, A4, A10, P4, P5, P7 com as telas atuais (plano financeiro integrado)."""
import asyncio
from playwright.async_api import async_playwright
from capturar import foto, novo
SEC = lambda t: f'button.item-secao:has-text("{t}")'
async def ir(pg, t):
    await pg.click(SEC(t)); await pg.wait_for_timeout(500); await pg.evaluate('window.scrollTo(0,0)')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx, pg = await novo(b)
        await pg.click('text=Entrar como aluna da equipe Aura Glow'); await pg.wait_for_timeout(500)
        await pg.click('.card-equipe'); await pg.wait_for_timeout(600)
        # A3
        await ir(pg, 'Plano de marketing')
        await foto(pg, 'A3-02', '.nav-secoes', rolar=False)
        await foto(pg, 'A3-03', SEC('Plano de marketing'))
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,0)")
        await foto(pg, 'A3-04', '.nav-secoes .barra', rolar=False)
        await foto(pg, 'A3-05', '.nav-rodape')
        # A4
        await ir(pg, 'Introdução')
        await foto(pg, 'A4-02', '.orientacao', rolar=False)
        ta = pg.locator('.campo textarea').first
        await ta.click(); await ta.press('End'); await ta.type(' ')
        await pg.wait_for_timeout(1800)
        await foto(pg, 'A4-03', '.barra-status .salvo')
        await foto(pg, 'A4-04', '.campo:has(label:has-text("Objetivos específicos")) .lista')
        await ir(pg, '1. Investimentos fixos')
        await foto(pg, 'A4-05', '.tipo-tabela .tabela-wrap', rolar=False)
        await ir(pg, '2. Capital de giro')
        await foto(pg, 'A4-06', '.campo:has(label:has-text("Capital de giro total"))', rolar=False)
        # A10
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,99999)")
        await foto(pg, 'A10-02', 'button:has-text("Ver documento final")', rolar=False)
        await pg.click('button:has-text("Ver documento final")'); await pg.wait_for_timeout(900)
        await pg.click('text=1 página'); await pg.click('text=Página inteira')
        await pg.click('text=Mostrar campos não preenchidos'); await pg.wait_for_timeout(300)
        await pg.evaluate('window.scrollTo(0, 3500)'); await pg.wait_for_timeout(200)
        await foto(pg, 'A10-03', '.doc-barra label', rolar=False)
        await pg.click('text=2 páginas'); await pg.wait_for_timeout(300)
        await pg.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.62)"); await pg.wait_for_timeout(200)
        await foto(pg, 'A10-04', '.grupo-botoes >> nth=0', rolar=False)
        await foto(pg, 'A10-05', 'button:has-text("Imprimir")', rolar=False)
        await pg.click('text=1 página')
        await ctx.close()

        # Professor
        ctx, pg = await novo(b)
        await pg.evaluate("localStorage.removeItem('pn-disciplina')")
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(600)
        await foto(pg, 'P4-02', '.tabela.equipes')
        await pg.select_option('.barra-filtro select', 'CUST'); await pg.wait_for_timeout(300)
        await foto(pg, 'P4-03', '.barra-filtro label')
        await foto(pg, 'P4-04', '.tabela.equipes td:has(.pendente)')
        await foto(pg, 'P4-05', 'button:has-text("Abrir")')
        await pg.click('button:has-text("Abrir")'); await pg.wait_for_timeout(700)
        # P5 — seção 8 (aguardando revisão)
        await ir(pg, '8. Custo unitário')
        await foto(pg, 'P5-02', '.check-filtro', rolar=False)
        await pg.fill('.comentarios textarea', 'Muito bem! Confiram com o fornecedor o custo unitário do brinco piercing.')
        await foto(pg, 'P5-03', '.comentarios button:has-text("Enviar comentário")')
        await pg.click('.comentarios button:has-text("Enviar comentário")'); await pg.wait_for_timeout(300)
        await foto(pg, 'P5-04', '.barra-status')
        await pg.click('button:has-text("Aprovar seção")'); await pg.wait_for_timeout(400)
        await foto(pg, 'P5-05', '.barra-status .chip')
        # P7
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,99999)")
        await foto(pg, 'P7-02', 'button:has-text("Ver documento final")', rolar=False)
        await pg.click('button:has-text("Ver documento final")'); await pg.wait_for_timeout(900)
        await pg.click('text=1 página'); await pg.click('text=Página inteira')
        if not await pg.locator('.doc-barra input[type=checkbox]').is_checked():
            await pg.click('text=Mostrar campos não preenchidos')
        await pg.evaluate('window.scrollTo(0, 3500)')
        await foto(pg, 'P7-03', '.doc-barra label', rolar=False)
        await foto(pg, 'P7-04', 'button:has-text("Imprimir")', rolar=False)
        await ctx.close(); await b.close()
asyncio.run(main())
