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
        await ir(pg, '7. Custos de comercialização')
        await foto(pg, 'A6-02', '.campo:has(label:has-text("Tipo de atividade"))', rolar=False)
        await ir(pg, '8. Custo unitário')
        await foto(pg, 'A6-03', '.tipo-custosPorProduto .tabela-wrap')
        await foto(pg, 'A6-04', '.tipo-tabelaCalc th:has-text("Preço sugerido")')
        await ir(pg, '10. Depreciação')
        await foto(pg, 'A6-05', '.tipo-vidaUtilPorBem .tabela-wrap', rolar=False)
        await ir(pg, '11. Custos fixos')
        await foto(pg, 'A6-06', '.campo:has(label:has-text("Custo fixo total"))')
        await ir(pg, '1. Investimentos fixos')
        await foto(pg, 'A8-02', '.tipo-tabela .tabela-wrap', rolar=False)
        await ir(pg, '3. Investimentos pré-operacionais')
        await foto(pg, 'A8-03', '.tipo-acao button', rolar=False)
        await ir(pg, '5. Faturamento mensal')
        await foto(pg, 'A8-04', '.tipo-tabela .tabela-wrap', rolar=False)
        await ir(pg, '14. Análise do negócio')
        await foto(pg, 'A8-05', '.tipo-grafico >> nth=0', rolar=False)
        await ir(pg, '16. Fluxo de caixa')
        await foto(pg, 'A8-06', '.campo:has(label:has-text("Retorno do investimento"))', rolar=False)
        await ctx.close(); await b.close()
asyncio.run(main())
