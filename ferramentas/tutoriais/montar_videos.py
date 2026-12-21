"""Monta os vídeos tutoriais: vinheta + telas + narração do Alex (Kokoro pm_alex) + legenda."""
import asyncio, base64, os, re, subprocess, sys
import numpy as np
import soundfile as sf

sys.path.insert(0, '/home/claude/tts')
os.environ['VOZ_ALEX_MODELOS'] = '/home/claude/tts/modelos'
from voz_alex import gerar  # noqa: E402

REPO = '/home/claude/plano-de-negocio-cedup-hermann-hering'
ROT = f'{REPO}/tutoriais-roteiros'
TELAS = '/home/claude/videos/telas'
TMP = '/home/claude/videos/tmp'
SAIDA = f'{REPO}/public/tutoriais'
os.makedirs(TMP, exist_ok=True)
os.makedirs(SAIDA, exist_ok=True)

sys.path.insert(0, f'{REPO}/src/tutoriais')
TITULOS = {
    'A1': ('Trilha do aluno', 'Primeiro acesso: entrar com Google e informar a matrícula'),
    'A2': ('Trilha do aluno', 'Criar a empresa da equipe e convidar o colega'),
    'A3': ('Trilha do aluno', 'Conhecendo o plano: seções, disciplinas e progresso'),
    'P1': ('Trilha do professor', 'Primeiro acesso: vincular a matrícula de professor'),
    'P2': ('Trilha do professor', 'Criar a turma pelo PDF "Estudantes da Turma" da SED'),
    'P3': ('Trilha do professor', 'Aba Alunos: acessos, vínculos e atualização da lista'),
    'P4': ('Trilha do professor', 'Acompanhar as equipes por disciplina'),
    'A4': ('Trilha do aluno', 'Como preencher uma seção: campos, listas e tabelas'),
    'A5': ('Trilha do aluno', 'Identificação do negócio: segmento, CNPJ e IE fictícios e pesquisa de CNAE'),
    'A6': ('Trilha do aluno', 'Custos: impostos, CMV, formação do preço e custos fixos'),
    'A7': ('Trilha do aluno', 'Logística e Produção: ponto de pedido, leiaute, fluxograma e capacidade'),
    'A8': ('Trilha do aluno', 'Plano financeiro: investimentos, faturamento e análises'),
    'A9': ('Trilha do aluno', 'Enviar para revisão e responder aos comentários do professor'),
    'A10': ('Trilha do aluno', 'Documento final: estrutura oficial, pendências e PDF'),
    'P5': ('Trilha do professor', 'Revisar uma seção: comentar, pedir revisão e aprovar'),
    'P6': ('Trilha do professor', 'Editar o plano como professor'),
    'P7': ('Trilha do professor', 'Documento final: conferir e imprimir'),
    'C1': ('Administração', 'Cadastrar professores e coordenadores'),
    'C2': ('Administração', 'Turma de exemplo e exclusão de turmas'),
    'A11': ('Trilha do aluno', 'Backup do plano: guardar e restaurar'),
    'P8': ('Trilha do professor', 'Backup da turma e planilha de resultados'),
    'C3': ('Administração', 'Backup completo e encerramento do período letivo'),
    'A12': ('Trilha do aluno', 'Suporte: falar com os professores e com o administrador'),
    'P9': ('Trilha do professor', 'Suporte: atender as equipes e falar com o administrador'),
    'C4': ('Administração', 'Suporte: chamados do sistema e relatório para desenvolvimento'),
    'P10': ('Trilha do professor', 'Estrutura do documento: o que cada disciplina acompanha'),
    'FIMA': ('Trilha do aluno', 'Você concluiu a trilha do aluno'),
    'FIMP': ('Trilha do professor', 'Você concluiu a trilha do professor'),
}
# imagem de cada cena (na ordem dos parágrafos do roteiro); 'titulo' e 'fim:ID' são vinhetas
CENAS = {
    'A1': ['titulo', 'A1-02', 'A1-03', 'A1-04', 'A1-05', 'fim:A2'],
    'A2': ['titulo', 'A2-02', 'A2-03', 'A2-04', 'A2-05', 'fim:A3'],
    'P1': ['titulo', 'P1-02', 'P1-03', 'P1-04', 'P1-05', 'P1-06'],
    'P2': ['titulo', 'P2-02', 'P2-03', 'P2-04', 'P2-05', 'P2-06'],
    'P3': ['titulo', 'P3-02', 'P3-03', 'P3-04', 'fim:P4'],
    'A3': ['titulo', 'A3-02', 'A3-03', 'A3-04', 'A3-05', 'fim:A4'],
    'A4': ['titulo', 'A4-02', 'A4-03', 'A4-04', 'A4-05', 'A4-06', 'fim:A5'],
    'A5': ['titulo', 'A5-02', 'A5-04', 'A5-05', 'A5-06', 'A5-07', 'A5-08'],
    'A6': ['titulo', 'A6-02', 'A6-03', 'A6-04', 'A6-05', 'A6-06', 'fim:A7'],
    'A7': ['titulo', 'A7-02', 'A7-03', 'A7-04', 'A7-05', 'A7-06', 'A7-07', 'fim:A8'],
    'A8': ['titulo', 'A8-02', 'A8-03', 'A8-04', 'A8-05', 'A8-06', 'A8-07', 'fim:A9'],
    'A9': ['titulo', 'A9-02', 'A9-03', 'A9-04', 'A9-05', 'fim:A10'],
    'A10': ['titulo', 'A10-02', 'A10-06', 'A10-07', 'A10-03', 'A10-04', 'A10-05', 'fim:A11'],
    'P4': ['titulo', 'P4-02', 'P4-03', 'P4-04', 'P4-05'],
    'P5': ['titulo', 'P5-02', 'P5-03', 'P5-04', 'P5-05', 'fim:P6'],
    'P6': ['titulo', 'P6-02', 'P6-03', 'P6-04'],
    'P7': ['titulo', 'P7-02', 'P7-03', 'P7-04', 'fim:P8'],
    'C1': ['titulo', 'C1-02', 'C1-03', 'C1-04', 'C1-05', 'C1-06'],
    'C2': ['titulo', 'C2-02', 'C2-03', 'C2-04'],
    'A11': ['titulo', 'A11-02', 'A11-03', 'A11-04', 'A11-05', 'fim:A12'],
    'A12': ['titulo', 'A12-02', 'A12-03', 'A12-04', 'A12-05', 'A12-06', 'fim:FIMA'],
    'P8': ['titulo', 'P8-02', 'P8-03', 'P8-04', 'P8-05', 'fim:P9'],
    'P9': ['titulo', 'P9-02', 'P9-03', 'P9-04', 'P9-05', 'A12-06', 'fim:P10'],
    'C3': ['titulo', 'C3-02', 'C3-03', 'C3-04', 'C3-05'],
    'C4': ['titulo', 'C4-02', 'C4-03', 'C4-04', 'C4-05'],
    'P10': ['titulo', 'P10-02', 'P10-03', 'P10-04', 'P10-05', 'P10-06', 'P10-07', 'P10-08', 'P10-09', 'fim:FIMP'],
}

def b64(p):
    return base64.b64encode(open(p, 'rb').read()).decode()

LOGO = b64(f'{REPO}/src/assets/cedup.png')
BRASAO = b64(f'{REPO}/src/assets/brasao-sc.png')

VINHETA = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;box-sizing:border-box}}body{{width:1280px;height:720px;font-family:Inter,sans-serif;
background:linear-gradient(135deg,#262a7a 0%,#3b3f9e 62%,#c62828 150%);color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:54px 70px 150px}}
.topo{{display:flex;align-items:center;gap:18px}}.topo .logos{{background:#fff;border-radius:14px;padding:10px 16px;display:flex;gap:16px;align-items:center}}
.topo img{{height:54px}}.topo span{{font-size:22px;font-weight:600;opacity:.95}}
.tag{{display:inline-block;background:#fff;color:#262a7a;font-weight:800;font-size:24px;padding:6px 16px;border-radius:10px;margin-bottom:18px}}
.trilha{{font-size:24px;opacity:.85;margin-left:12px}}h1{{font-size:{tam}px;line-height:1.12;font-weight:800;max-width:1100px}}
.rodape{{font-size:20px;opacity:.8}}</style></head><body>
<div class="topo"><div class="logos"><img src="data:image/png;base64,{brasao}"><img src="data:image/png;base64,{logo}"></div>
<span>Plataforma do Plano de Negócio · CEDUP Hermann Hering</span></div>
<div><div><span class="tag">{rotulo}</span><span class="trilha">{trilha}</span></div><h1>{titulo}</h1></div>
<div class="rodape">{rodape}</div></body></html>"""


async def vinhetas():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1.5)
        for tid, (trilha, titulo) in TITULOS.items():
            for tipo in ('titulo', 'fim'):
                html = VINHETA.format(
                    logo=LOGO, brasao=BRASAO, trilha=trilha,
                    rotulo=('Tutorial ' + tid) if tipo == 'titulo' else ('Bom trabalho!' if tid.startswith('FIM') else 'Próximo tutorial: ' + tid),
                    titulo=titulo, tam=60 if len(titulo) < 50 else 52,
                    rodape='Projeto Interdisciplinar · Técnico em Administração' if tipo == 'titulo' else 'Disponível no menu Tutoriais da plataforma',
                )
                await pg.set_content(html)
                await pg.wait_for_timeout(200)
                await pg.screenshot(path=f'{TMP}/{tipo}-{tid}.png')
        await b.close()


def ler_roteiro(tid):
    blocos = [b.strip() for b in open(f'{ROT}/{tid}.txt', encoding='utf-8').read().split('\n\n') if b.strip()]
    falas = []
    for b in blocos:
        linhas = [l for l in b.splitlines() if not re.match(r'^\s*\[.*\]\s*$', l)]
        falas.append(' '.join(l.strip() for l in linhas).strip())
    return falas


def para_tela(texto):
    """Texto da legenda: desfaz as grafias escritas para a pronúncia."""
    t = texto.replace('P D F', 'PDF').replace('P P F N', 'PPFN').replace('V P L', 'VPL').replace('T I R', 'TIR').replace('dois mil e vinte e seis', '2026').replace('digite a palavra encerrar', 'digite a palavra ENCERRAR').replace('profe ponto sed ponto s c ponto gov ponto b r', 'profe.sed.sc.gov.br')
    return t


def pedacos(texto, maximo=78):
    frases = re.split(r'(?<=[.!?:])\s+', texto)
    out = []
    for f in frases:
        while len(f) > maximo:
            corte = f.rfind(', ', 0, maximo)
            corte = corte + 1 if corte > 25 else f.rfind(' ', 0, maximo)
            out.append(f[:corte].strip())
            f = f[corte:].strip()
        if f:
            out.append(f)
    return out


def tempo_ass(s):
    h = int(s // 3600); m = int(s % 3600 // 60); sec = s % 60
    return f'{h}:{m:02d}:{sec:05.2f}'



# ---------------------------------------------------------------------
# Aproximação ("expandir a parte explicada"): para os vídeos listados em
# APROXIMAR, a cena começa com a tela inteira e, depois de meio segundo,
# a câmera se aproxima suavemente da área destacada (gravada pela captura
# em telas/<nome>.json) e fica nela. Telas sem .json ficam paradas.
# ---------------------------------------------------------------------
APROXIMAR = set(CENAS) if 'CENAS' in globals() else set()  # todos os tutoriais

def cena_aproximada(img, dur, saida, fps=30):
    import cv2, json
    W, H = 1920, 1080
    fonte = cv2.imread(img)
    ih, iw = fonte.shape[:2]
    js = img[:-4] + '.json'
    n = max(1, round(dur * fps))
    alvo = None
    if os.path.exists(js):
        b = json.load(open(js))
        k = iw / b['vw']
        pad = 46
        cx, cy = (b['x'] + b['w'] / 2) * k, (b['y'] + b['h'] / 2) * k
        w = max((b['w'] + 2 * pad) * k, (b['h'] + 2 * pad) * k * 16 / 9, iw / 3)
        w = min(w, iw)
        h = w * 9 / 16
        x0 = min(max(cx - w / 2, 0), iw - w)
        y0 = min(max(cy - h / 2, 0), ih - h)
        alvo = (x0, y0, w, h)
    tmp = saida[:-4] + '.tmp.mp4'
    pr = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    cheio = cv2.resize(fonte, (W, H), interpolation=cv2.INTER_AREA).tobytes()
    ini, mov = int(0.5 * fps), int(0.9 * fps)
    final = None
    for f in range(n):
        if alvo is None or f < ini:
            pr.stdin.write(cheio); continue
        t = min(1.0, (f - ini) / mov)
        if t >= 1.0 and final is not None:
            pr.stdin.write(final); continue
        e = t * t * (3 - 2 * t)
        x0, y0, w, h = alvo
        cx0, cy0, cw, ch = 0 + (x0 - 0) * e, 0 + (y0 - 0) * e, iw + (w - iw) * e, ih + (h - ih) * e
        quadro = cv2.resize(fonte[int(cy0):int(cy0 + ch), int(cx0):int(cx0 + cw)], (W, H), interpolation=cv2.INTER_AREA).tobytes()
        if t >= 1.0:
            final = quadro
        pr.stdin.write(quadro)
    pr.stdin.close()
    if pr.wait() != 0:
        raise RuntimeError('ffmpeg falhou em ' + saida)
    os.replace(tmp, saida)


def montar(tid):
    falas = ler_roteiro(tid)
    cenas = CENAS[tid]
    assert len(falas) == len(cenas), (tid, len(falas), len(cenas))
    taxa = 24000
    audio, imagens, legendas = [], [], []
    t = 0.0
    inicio = np.zeros(int(0.6 * taxa), dtype=np.float32)
    audio.append(inicio); t += 0.6
    for i, (fala, cena) in enumerate(zip(falas, cenas)):
        amostras, taxa = gerar(fala)
        amostras = np.asarray(amostras, dtype=np.float32)
        dur = len(amostras) / taxa
        pausa = 0.8 if i < len(falas) - 1 else 1.6
        # legenda proporcional ao tamanho de cada pedaço
        ps = pedacos(para_tela(fala))
        total = sum(len(p) for p in ps)
        ini = t
        for p in ps:
            d = dur * len(p) / total
            legendas.append((ini, ini + d, p))
            ini += d
        audio.append(amostras)
        audio.append(np.zeros(int(pausa * taxa), dtype=np.float32))
        dur_cena = dur + pausa + (0.6 if i == 0 else 0)
        img = f'{TMP}/titulo-{tid}.png' if cena == 'titulo' else f'{TMP}/fim-{cena[4:]}.png' if cena.startswith('fim:') else f'{TELAS}/{cena}.png'
        imagens.append((img, dur_cena))
        t += dur + pausa
    som = np.concatenate(audio)
    sf.write(f'{TMP}/{tid}.wav', som, taxa)
    total = len(som) / taxa

    with open(f'{TMP}/{tid}.txt', 'w') as f:
        for img, d in imagens:
            f.write(f"file '{img}'\nduration {d:.3f}\n")
        f.write(f"file '{imagens[-1][0]}'\n")

    ass = [
        '[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1920', 'PlayResY: 1080', '',
        '[V4+ Styles]',
        'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
        'Style: Leg,Inter,44,&H00FFFFFF,&H00FFFFFF,&H00000000,&H9A1A1A1A,1,0,0,0,100,100,0,0,3,14,0,2,120,120,48,1',
        '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
    ]
    for a, b, txt in legendas:
        ass.append(f'Dialogue: 0,{tempo_ass(a)},{tempo_ass(b)},Leg,,0,0,0,,{txt}')
    open(f'{TMP}/{tid}.ass', 'w', encoding='utf-8').write('\n'.join(ass) + '\n')

    destino = f'{SAIDA}/{tid}.mp4'
    if tid in APROXIMAR:
        # cada cena vira um trecho: tela inteira -> aproximação suave na área explicada
        segs = []
        for k, (img, d) in enumerate(imagens):
            seg = f'{TMP}/{tid}-seg{k:02d}.mp4'
            cena_aproximada(img, d + (0.5 if k == len(imagens) - 1 else 0), seg)
            segs.append(seg)
        with open(f'{TMP}/{tid}-segs.txt', 'w') as f:
            for sg in segs:
                f.write(f"file '{sg}'\n")
        cmd = [
            'ffmpeg', '-y', '-loglevel', 'error',
            '-f', 'concat', '-safe', '0', '-i', f'{TMP}/{tid}-segs.txt',
            '-i', f'{TMP}/{tid}.wav',
            '-vf', f"format=yuv420p,subtitles={TMP}/{tid}.ass,fade=t=in:st=0:d=0.5,fade=t=out:st={total - 0.6:.2f}:d=0.6",
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22',
            '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-af', f'afade=t=out:st={total - 0.6:.2f}:d=0.6',
            '-t', f'{total:.2f}', '-movflags', '+faststart', destino,
        ]
        subprocess.run(cmd, check=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{TMP}/titulo-{tid}.png', '-vf', 'scale=960:540', '-q:v', '3', f'{SAIDA}/{tid}.jpg'], check=True)
        print(f'{tid}: {total:.1f} s, {os.path.getsize(destino) / 1e6:.1f} MB (com aproximação)')
        return
    cmd = [
        'ffmpeg', '-y', '-loglevel', 'error',
        '-f', 'concat', '-safe', '0', '-i', f'{TMP}/{tid}.txt',
        '-i', f'{TMP}/{tid}.wav',
        '-vf', f"scale=1920:1080:flags=lanczos,fps=30,format=yuv420p,subtitles={TMP}/{tid}.ass,fade=t=in:st=0:d=0.5,fade=t=out:st={total - 0.6:.2f}:d=0.6",
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-tune', 'stillimage',
        '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-af', f'afade=t=out:st={total - 0.6:.2f}:d=0.6',
        '-t', f'{total:.2f}', '-movflags', '+faststart', destino,
    ]
    subprocess.run(cmd, check=True)
    # miniatura = vinheta de abertura
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{TMP}/titulo-{tid}.png', '-vf', 'scale=960:540', '-q:v', '3', f'{SAIDA}/{tid}.jpg'], check=True)
    print(f'{tid}: {total:.1f} s, {os.path.getsize(destino) / 1e6:.1f} MB')


if __name__ == '__main__':
    asyncio.run(vinhetas())
    for tid in (sys.argv[1:] or [k for k in CENAS]):
        montar(tid)
