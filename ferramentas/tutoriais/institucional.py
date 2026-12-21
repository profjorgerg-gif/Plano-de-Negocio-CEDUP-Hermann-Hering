"""Vídeo institucional do PNI para os professores (reaproveita a montagem dos tutoriais)."""
import asyncio
import montar_videos as mv

mv.ROT = '/home/claude/videos/institucional'
mv.SAIDA = '/home/claude/videos/saida'
mv.TITULOS = {}
mv.APROXIMAR.add('INST')
mv.CENAS['INST'] = ['titulo', 'I-02', 'P2-04', 'I-04', 'I-05', 'A3-02', 'A5-06', 'I-08', 'A7-02', 'A7-03', 'A7-07', 'I-12', 'A6-04', 'A8-05', 'I-15', 'I-16', 'I-17', 'I-18', 'fim:INSTFIM']
_para_tela = mv.para_tela
def para_tela(t):
    t = _para_tela(t)
    for a, b in [('P N I', 'PNI'), ('A B N T', 'ABNT'), ('D R E', 'DRE'), ('cinco S', '5S'), ('P D C A', 'PDCA'), ('quatro Ps', '4 Ps')]:
        t = t.replace(a, b)
    return t
mv.para_tela = para_tela

async def vinhetas():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1.5)
        for nome, rot, trilha, titulo, rod, tam in [
            ('titulo-INST', 'Apresentação', 'Para os professores das disciplinas', 'Plano de Negócio Integrado (PNI): um projeto, sete disciplinas, um só documento', 'Projeto Interdisciplinar · Técnico em Administração · Pós-médio e EMIEP', 54),
            ('fim-INSTFIM', 'Bom trabalho!', 'Contamos com você', 'Acesse a plataforma e explore a turma de exemplo', 'profjorgerg-gif.github.io/Plano-de-Negocio-CEDUP-Hermann-Hering', 56),
        ]:
            await pg.set_content(mv.VINHETA.format(logo=mv.LOGO, brasao=mv.BRASAO, trilha=trilha, rotulo=rot, titulo=titulo, tam=tam, rodape=rod))
            await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'{mv.TMP}/{nome}.png')
        await b.close()

asyncio.run(vinhetas())
mv.montar('INST')
