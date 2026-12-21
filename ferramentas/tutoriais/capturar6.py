"""Recaptura A5, A7, A8, C3 e P2 (segmento, imagens e diagramas, capacidade, curva de arranque, cursos e períodos)."""
import asyncio, glob
from playwright.async_api import async_playwright
from capturar import foto, novo
SEC = lambda t: f'button.item-secao:has-text("{t}")'
async def ir(pg, t):
    await pg.click(SEC(t)); await pg.wait_for_timeout(500); await pg.evaluate('window.scrollTo(0,0)')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # ---------------- aluno: A5, A7, A8 ----------------
        ctx, pg = await novo(b)
        await pg.click('text=Entrar como aluna da equipe Aura Glow'); await pg.wait_for_timeout(500)
        await pg.click('.card-equipe'); await pg.wait_for_timeout(600)
        # A5: ver capturar8.py
        # A7
        await ir(pg, 'Logística')
        await foto(pg, 'A7-02', '.campo:has(label:has-text("Ponto de pedido")) .tabela-wrap')
        await ir(pg, 'Plano operacional')
        await pg.click('.tipo-leiaute .paleta .peca:has-text("Mesa")'); await pg.wait_for_timeout(300)
        await pg.locator('.tipo-leiaute svg.leiaute').scroll_into_view_if_needed()
        await pg.evaluate("window.scrollTo(0, document.querySelector('.tipo-leiaute .paleta').getBoundingClientRect().top + window.scrollY - 70)")
        await foto(pg, 'A7-03', '.tipo-leiaute svg.leiaute', rolar=False)
        await pg.locator('.tipo-fluxograma table').scroll_into_view_if_needed()
        await pg.evaluate('window.scrollBy(0, 160)')
        await foto(pg, 'A7-04', '.tipo-fluxograma tbody tr >> nth=2', rolar=False)
        await pg.locator('.tipo-capacidade .cap-tabela').scroll_into_view_if_needed()
        await pg.evaluate('window.scrollBy(0, -140)')
        await foto(pg, 'A7-06', '.tipo-capacidade .cap-tabela', rolar=False)
        await pg.locator('.tipo-capacidade .cap-resumo').scroll_into_view_if_needed()
        await pg.evaluate('window.scrollBy(0, 120)')
        await foto(pg, 'A7-07', '.tipo-capacidade .cap-resumo', rolar=False)
        await ir(pg, 'Pessoas e rotinas')
        await pg.locator('.tipo-organograma').scroll_into_view_if_needed()
        await pg.evaluate('window.scrollBy(0, 40)')
        await foto(pg, 'A7-05', '.tipo-organograma button:has-text("Enviar uma imagem")', rolar=False)
        # A8
        await ir(pg, '1. Investimentos fixos')
        await foto(pg, 'A8-02', 'button:has-text("Sugerir bens típicos do segmento")', rolar=False)
        await ir(pg, '3. Investimentos pré-operacionais')
        await foto(pg, 'A8-03', 'button:has-text("Trazer os custos da tabela de legalização")', rolar=False)
        await ir(pg, '5. Faturamento mensal')
        await foto(pg, 'A8-04', '.tipo-tabela .tabela-wrap', rolar=False)
        await ir(pg, '14. Análise do negócio')
        await foto(pg, 'A8-05', '.campo:has(label:has-text("Comparação com as referências"))')
        await ir(pg, '16. Fluxo de caixa')
        await foto(pg, 'A8-06', '.campo:has(label:has-text("Curva de arranque")) select', rolar=False)
        await pg.locator('.campo:has(label:has-text("Retorno do investimento"))').scroll_into_view_if_needed()
        await pg.evaluate('window.scrollBy(0, 120)')
        await foto(pg, 'A8-07', '.campo:has(label:has-text("Retorno do investimento"))', rolar=False)
        await ctx.close()

        # ---------------- P2 ----------------
        ctx, pg = await novo(b)
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(500)
        await foto(pg, 'P2-03', 'button:has-text("Nova turma pela lista da SED")')
        await pg.click('button:has-text("Nova turma pela lista da SED")'); await pg.wait_for_timeout(300)
        await pg.set_input_files('.arquivo input', '/home/claude/videos/assets/Estudantes_da_Turma_ficticia.pdf')
        await pg.wait_for_timeout(2500)
        await foto(pg, 'P2-04', '.resumo-import', rolar=False)
        await foto(pg, 'P2-05', '.modal .campos', rolar=False)
        await pg.click('.acoes-modal .pri'); await pg.wait_for_timeout(800)
        await pg.click('.abas button:has-text("Equipes")'); await pg.wait_for_timeout(300)
        await foto(pg, 'P2-06', '.codigo-box', rolar=False)
        await ctx.close()

        # ---------------- C3 ----------------
        ctx, pg = await novo(b)
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(500)
        await pg.click('.menu-topo >> text=Backup'); await pg.wait_for_timeout(800)
        await foto(pg, 'C3-02', '.bk-cartao:has-text("1. Baixar o backup completo")', rolar=False)
        await pg.select_option('.bk-escopo select', index=2)
        await pg.click('text=Já baixei e guardei')
        await foto(pg, 'C3-03', '.bk-cartao:has-text("2. Encerrar")', rolar=False)
        await pg.evaluate("window.prompt = () => 'ENCERRAR'; window.confirm = () => true")
        await pg.click('button:has-text("Encerrar este período")'); await pg.wait_for_timeout(1200)
        await pg.locator('.bk-hist summary').first.click(); await pg.wait_for_timeout(300)
        await foto(pg, 'C3-04', '.bk-hist')
        await pg.evaluate('window.scrollTo(0,0)')
        await pg.locator('.bk-arquivo input').first.set_input_files(glob.glob('/home/claude/bk/backup-completo*')[0])
        await foto(pg, 'C3-05', '.bk-cartao:has-text("3. Restaurar")', rolar=False)
        await ctx.close(); await b.close()
asyncio.run(main())
