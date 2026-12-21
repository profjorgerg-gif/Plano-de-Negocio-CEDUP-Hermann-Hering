"""Telas do tutorial P10: Estrutura do documento e disciplinas."""
import asyncio
from playwright.async_api import async_playwright
import capturar
from capturar import foto, novo
capturar.SETA = ''  # sem seta: a aproximação no vídeo já mostra onde olhar
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx, pg = await novo(b, escala=3)
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(700)
        await foto(pg, 'P10-02', '.menu-topo button:has-text("Estrutura")', rolar=False)
        await pg.click('.menu-topo >> text=Estrutura'); await pg.wait_for_timeout(900)
        await foto(pg, 'P10-03', '.estrutura-pn .fluxo', rolar=False)
        await pg.evaluate("window.scrollTo(0, document.querySelector('.estrutura-pn .raiz').getBoundingClientRect().top + window.scrollY - 70)")
        await foto(pg, 'P10-04', '.estrutura-pn .linha.a', rolar=False)
        # aproximação para os detalhes
        await pg.evaluate("window.scrollTo(0, document.querySelector('.estrutura-pn .linha.b').getBoundingClientRect().top + window.scrollY - 60)")
        await foto(pg, 'P10-05', '.estrutura-pn .linha.b > .card >> nth=0', rolar=False)
        await foto(pg, 'P10-07', '.estrutura-pn .card.nota', rolar=False)
        await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        await foto(pg, 'P10-06', '.estrutura-pn .leg .ld >> nth=0', rolar=False)
        await pg.click('.menu-topo >> text=Turmas'); await pg.wait_for_timeout(400)
        await pg.click('.menu-topo >> text=Estrutura'); await pg.wait_for_timeout(700)
        await pg.evaluate("window.scrollTo(0, 0)")
        await foto(pg, 'P10-09', 'button:has-text("Imprimir / salvar em PDF")', rolar=False)
        await pg.click('.menu-topo >> text=Turmas'); await pg.wait_for_timeout(600)
        await pg.click('button:has-text("Abrir") >> nth=0'); await pg.wait_for_timeout(800)
        await pg.click('button.item-secao:has-text("Plano operacional")'); await pg.wait_for_timeout(500)
        await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'P10-08', '.onde-doc', rolar=False)
        await ctx.close(); await b.close()
asyncio.run(main())
