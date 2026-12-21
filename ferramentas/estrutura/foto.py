import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1587, 'height': 1123}, device_scale_factor=2)
        await pg.goto('file:///home/claude/organograma/PNI-estrutura.html'); await pg.wait_for_timeout(600)
        h = await pg.evaluate("document.querySelector('.folha').scrollHeight")
        print('altura px', h)
        await pg.screenshot(path='previa.png', clip={'x':0,'y':0,'width':1587,'height':1123})
        await pg.pdf(path='PNI-estrutura.pdf', width='420mm', height='297mm', print_background=True)
        await b.close()
asyncio.run(main())
