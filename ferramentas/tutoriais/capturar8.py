"""A5 (sem a logomarca, que foi para o Marketing) e A10 (documento na estrutura oficial do projeto)."""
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
        await ir(pg, 'Identificação do negócio')
        await foto(pg, 'A5-02', '.campo:has(label:has-text("Segmento do negócio")) select')
        await foto(pg, 'A5-04', '.campo:has(label:has-text("CNPJ")) .com-gerador .linha')
        await foto(pg, 'A5-05', '.campo:has(label:has-text("Inscrição Estadual")) button')
        await pg.click('text=Trocar atividade'); await pg.wait_for_timeout(1200)
        await pg.fill('.modal-filtros input', 'bijuteria'); await pg.wait_for_timeout(400)
        await foto(pg, 'A5-06', '.modal-filtros input', rolar=False)
        await foto(pg, 'A5-07', '.cnae-item:has-text("4789-0/01")')
        await pg.keyboard.press('Escape'); await pg.click('.modal-cab .icone'); await pg.wait_for_timeout(300)
        await foto(pg, 'A5-08', 'button:has-text("Incluir atividade secundária")')
        await ir(pg, 'Plano de marketing')
        await foto(pg, 'A10-07', '.onde-doc', rolar=False)
        await pg.evaluate("document.querySelector('.nav-secoes').scrollTo(0,99999)")
        await foto(pg, 'A10-02', 'button:has-text("Ver documento final")', rolar=False)
        await pg.click('button:has-text("Ver documento final")'); await pg.wait_for_timeout(1200)
        await pg.click('text=1 página'); await pg.click('text=Largura'); await pg.wait_for_timeout(400)
        await pg.locator('.sumario').scroll_into_view_if_needed()
        await pg.evaluate("window.scrollTo(0, document.querySelector('.sumario').getBoundingClientRect().top + window.scrollY - 190)")
        await foto(pg, 'A10-06', '.sumario', rolar=False)
        await pg.click('text=Página inteira')
        await pg.click('text=Mostrar campos não preenchidos'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelectorAll('.documento > section')[5].scrollIntoView()"); await pg.wait_for_timeout(200)
        await foto(pg, 'A10-03', '.doc-barra label', rolar=False)
        await pg.click('text=2 páginas'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelectorAll('.documento > section')[8].scrollIntoView()"); await pg.wait_for_timeout(200)
        await foto(pg, 'A10-04', '.grupo-botoes >> nth=0', rolar=False)
        await foto(pg, 'A10-05', 'button:has-text("Imprimir")', rolar=False)
        await ctx.close(); await b.close()
asyncio.run(main())
