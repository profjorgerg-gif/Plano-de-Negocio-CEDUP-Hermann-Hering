"""Captura as telas (1280x720) de cada cena dos tutoriais A1, A2, P1, P2, P3 no modo demonstração."""
import asyncio, os
from playwright.async_api import async_playwright

URL = 'http://localhost:8771/'
OUT = '/home/claude/videos/telas'
os.makedirs(OUT, exist_ok=True)

CSS = """.selo-demo{display:none!important}
#__hl{position:fixed;border:4px solid #ff6a00;border-radius:10px;box-shadow:0 0 0 6px rgba(255,106,0,.22);pointer-events:none;z-index:99999}
#__seta{position:fixed;width:46px;height:46px;pointer-events:none;z-index:99999}"""

SETA_ORIGINAL = '<svg viewBox="0 0 24 24" width="46" height="46"><path d="M4 2l15 9-6.5 1.6L16 20l-3 1.4-3.4-7.3L4 18z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'
SETA = ''  # sem seta: a aproximação no vídeo mostra onde olhar


async def preparar(pg):
    await pg.add_style_tag(content=CSS)


async def foto(pg, nome, alvo=None, rolar=True):
    await preparar(pg)
    if alvo:
        el = pg.locator(alvo).first
        if rolar:
            await el.scroll_into_view_if_needed()
            await pg.wait_for_timeout(150)
        box = await el.bounding_box()
        await pg.evaluate(
            """([b, seta]) => {
              for (const id of ['__hl','__seta']) document.getElementById(id)?.remove();
              const h = document.createElement('div'); h.id='__hl';
              Object.assign(h.style,{left:(b.x-7)+'px',top:(b.y-7)+'px',width:(b.width+14)+'px',height:(b.height+14)+'px'});
              const s = document.createElement('div'); s.id='__seta'; s.innerHTML=seta;
              Object.assign(s.style,{left:(b.x+b.width*0.6)+'px',top:(b.y+b.height*0.55)+'px'});
              document.body.append(h, s);
            }""",
            [box, SETA],
        )
    await pg.wait_for_timeout(250)
    await pg.screenshot(path=f'{OUT}/{nome}.png')
    # guarda onde está o destaque (para a aproximação no vídeo)
    import json as _j, os as _o
    vp = pg.viewport_size
    if alvo:
        _j.dump({'x': box['x'], 'y': box['y'], 'w': box['width'], 'h': box['height'], 'vw': vp['width'], 'vh': vp['height']}, open(f'{OUT}/{nome}.json', 'w'))
    elif _o.path.exists(f'{OUT}/{nome}.json'):
        _o.remove(f'{OUT}/{nome}.json')
    await pg.evaluate("for (const id of ['__hl','__seta']) document.getElementById(id)?.remove()")


async def login_como_google(pg):
    """Mostra a tela de login como no site real (só o botão Entrar com Google)."""
    await pg.evaluate(
        """() => {
          const box = document.querySelector('.demo-box'); if (!box) return;
          const b = document.createElement('button'); b.className='pri grande'; b.id='__google'; b.textContent='Entrar com Google';
          box.replaceWith(b);
        }"""
    )


async def novo(b, escala=3):
    ctx = await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=escala)
    pg = await ctx.new_page()
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await pg.goto(URL)
    await pg.wait_for_timeout(600)
    return ctx, pg


async def entrar_aluno(pg, nome):
    await pg.fill('input[placeholder="Seu nome (novo aluno)"]', nome)
    await pg.click('text=Entrar como novo aluno')
    await pg.wait_for_timeout(500)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()

        # ---------------- A1 + A2 ----------------
        ctx, pg = await novo(b)
        await login_como_google(pg)
        await foto(pg, 'A1-02', '#__google')
        await pg.reload(); await pg.wait_for_timeout(500)
        await entrar_aluno(pg, 'Carlos Eduardo Ramos')
        await pg.fill('input[placeholder="T-XXXXX ou E-XXXXX"]', 'T-DEMO1')
        await foto(pg, 'A1-03', '.entrar-codigo .form-inline')
        await pg.click('text=Continuar'); await pg.wait_for_timeout(400)
        await pg.fill('input[placeholder="Sua matrícula"]', '9000000003')
        await foto(pg, 'A1-04', 'button:has-text("Procurar")')
        await pg.click('text=Procurar'); await pg.wait_for_timeout(400)
        await foto(pg, 'A1-05', 'button:has-text("Sim, sou eu")')
        await pg.click('text=Sim, sou eu'); await pg.wait_for_timeout(400)
        # A2
        await pg.fill('input[placeholder="Nome da empresa"]', 'Sabor da Serra')
        await foto(pg, 'A2-02', 'button:has-text("Criar empresa")')
        await pg.click('text=Criar empresa'); await pg.wait_for_timeout(600)
        codigo = (await pg.locator('.card-equipe code').first.inner_text()).strip()
        await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'A2-03', '.card-equipe p:has-text("Código da equipe")', rolar=False)
        await pg.click('text=Sair'); await pg.wait_for_timeout(400)
        await entrar_aluno(pg, 'Diana Ferreira Alves')
        await pg.fill('input[placeholder="T-XXXXX ou E-XXXXX"]', codigo)
        await pg.click('text=Continuar'); await pg.wait_for_timeout(400)
        await pg.fill('input[placeholder="Sua matrícula"]', '9000000004')
        await pg.click('text=Procurar'); await pg.wait_for_timeout(400)
        await foto(pg, 'A2-04', 'button:has-text("Sim, sou eu")')
        await pg.click('text=Sim, sou eu'); await pg.wait_for_timeout(600)
        await pg.evaluate('window.scrollTo(0,0)')
        await foto(pg, 'A2-05', '.card-equipe', rolar=False)
        await ctx.close()

        # ---------------- P1 ----------------
        ctx, pg = await novo(b)
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(500)
        await pg.click('.menu-topo >> text=Professores'); await pg.wait_for_timeout(500)
        await foto(pg, 'P1-02', 'tr:has-text("JULIANA ROCHA")')
        await pg.click('text=Sair'); await pg.wait_for_timeout(400)
        await login_como_google(pg)
        await foto(pg, 'P1-03', '#__google')
        await pg.reload(); await pg.wait_for_timeout(500)
        await entrar_aluno(pg, 'Juliana Rocha')
        await foto(pg, 'P1-04', 'text=Sou professor(a) ou coordenador(a)')
        await pg.click('text=Sou professor(a) ou coordenador(a)'); await pg.wait_for_timeout(300)
        await pg.fill('input[placeholder="Matrícula de servidor"]', '100003')
        await foto(pg, 'P1-05', 'button:has-text("Vincular")')
        await pg.click('button:has-text("Vincular")'); await pg.wait_for_timeout(700)
        await foto(pg, 'P1-06', '.menu-topo', rolar=False)
        await ctx.close()

        # ---------------- P2 ----------------
        ctx, pg = await novo(b)
        lista = await ctx.new_page()
        await lista.set_viewport_size({'width': 1280, 'height': 720})
        await lista.goto('file:///home/claude/videos/assets/lista_ficticia.html')
        await lista.screenshot(path=f'{OUT}/P2-02.png')
        await lista.close()
        await pg.click('text=Entrar como Administrador'); await pg.wait_for_timeout(500)
        await foto(pg, 'P2-03', 'button:has-text("Nova turma pela lista da SED")')
        await pg.click('button:has-text("Nova turma pela lista da SED")'); await pg.wait_for_timeout(300)
        await pg.set_input_files('.arquivo input', '/home/claude/videos/assets/Estudantes_da_Turma_ficticia.pdf')
        await pg.wait_for_timeout(2500)
        await foto(pg, 'P2-04', '.resumo-import', rolar=False)
        await foto(pg, 'P2-05', '.acoes-modal .pri', rolar=False)
        await pg.click('.acoes-modal .pri'); await pg.wait_for_timeout(800)
        await pg.click('.abas button:has-text("Equipes")'); await pg.wait_for_timeout(300)
        await foto(pg, 'P2-06', '.codigo-box', rolar=False)
        # ---------------- P3 (mesma sessão, turma de demonstração) ----------------
        await pg.click('.lista-turmas li:has-text("ADM 202")'); await pg.wait_for_timeout(500)
        await pg.click('.abas button:has-text("Alunos")'); await pg.wait_for_timeout(500)
        await foto(pg, 'P3-01', None)
        await foto(pg, 'P3-02', '.tabela-wrap', rolar=False)
        await foto(pg, 'P3-03', 'button:has-text("Desvincular")')
        await foto(pg, 'P3-04', 'button:has-text("Atualizar lista pela SED")')
        await ctx.close()
        await b.close()


if __name__ == "__main__":
    asyncio.run(main())
