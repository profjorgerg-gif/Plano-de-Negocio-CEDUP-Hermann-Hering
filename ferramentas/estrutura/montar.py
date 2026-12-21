import json, html, base64
d = json.load(open('dados.json'))
D = d['DISCIPLINAS']
b64 = lambda f: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
e = html.escape
def chips(ds):
    return ''.join(f'<span class="chip" style="background:{D[x]["cor"]}">{D[x]["sigla"]}</span>' for x in ds)
def principal(c):
    cont = {}
    for i in c['itens']:
        for x in i['discs']: cont[x] = cont.get(x, 0) + 1
    return max(cont, key=cont.get)
def card(c, cls=''):
    linhas = []
    for i in c['itens']:
        t = 'Texto de abertura do capítulo' if not i['num'] else i['titulo']
        op = ' <em>(opcional)</em>' if i.get('opcional') else ''
        nv = ' n3' if i.get('nivel') == 3 else ''
        linhas.append(f'<li class="it{nv}"><span class="num">{i["num"]}</span><span class="tt">{e(t)}{op}</span><span class="cs">{chips(i["discs"])}</span></li>')
    cor = D[principal(c)]['cor']
    return f'<div class="card {cls}" style="--c:{cor}"><div class="ch"><b>{c["n"]}</b> {e(c["titulo"])}</div><ul>{"".join(linhas)}</ul></div>'
def simples(tit, itens, cls=''):
    lis = ''.join(f'<li class="it"><span class="num"></span><span class="tt">{e(t)}{" <em>(opcional)</em>" if o else ""}</span><span class="cs">{chips(["PRA"])}</span></li>' for t, o in itens)
    return f'<div class="card {cls}" style="--c:{D["PRA"]["cor"]}"><div class="ch">{e(tit)}</div><ul>{lis}</ul></div>'
caps = {c['n']: c for c in d['caps']}
pre = simples('PRÉ-TEXTUAIS', [('Capa e folha de rosto', False), ('Resumo (sumário executivo)', True), ('Sumário', False)])
pos = simples('PÓS-TEXTUAIS', [('Conclusão', False), ('Referências', False), ('Apêndices', True), ('Anexos', True)])
# por disciplina
pord = {k: [] for k in D}
for c in d['caps']:
    for i in c['itens']:
        for x in i['discs']:
            pord[x].append(i['num'] or f'{c["n"]} (abertura)')
for t in ['Capa', 'Resumo*', 'Conclusão', 'Referências', 'Apêndices/Anexos*']: pord['PRA'].append(t)
def faixa(nums):
    # agrupa números consecutivos do mesmo capítulo: 7.6, 7.7, 7.8 -> 7.6–7.8
    out = []; prev = None
    for n in nums:
        p = n.split('.')
        if prev and len(p) == 2 and len(prev[-1]) == 2 and prev[-1][0] == p[0] and p[1].isdigit() and int(p[1]) == int(prev[-1][1]) + 1:
            out[-1] = (out[-1][0], n); prev[-1] = p
        else:
            out.append((n, None)); prev = [p] if len(p) == 2 and p[1].isdigit() else [None]
            if prev == [None]: prev = None
    return ', '.join(a if not b else f'{a}–{b}' for a, b in out)
leg = ''.join(f'<div class="ld" style="--c:{v["cor"]}"><span class="chip" style="background:{v["cor"]}">{v["sigla"]}</span><b>{e(v["nome"])}</b><span>{e(faixa(pord[k]))}</span></div>' for k, v in D.items())
nota = '<div class="card nota"><div class="ch">PONTOS PARA A ANÁLISE</div><ul>' + ''.join(f'<li>• {t}</li>' for t in [
  'Os itens gerais do projeto (capa, introdução, história, avaliação, conclusão e referências) ficam com Práticas de Rotinas Administrativas.',
  '6.7 Logística e 6.8 Gestão da Qualidade entram no Plano operacional, pois o sumário oficial não tem capítulo próprio para elas.',
  '7.5 Faturamento (MKT) e 7.9 Mão de obra (PRA): a confirmar com os professores das disciplinas.',
  'O plano financeiro (7.1 a 7.17) poderá ser simplificado depois.',
  'Composição das notas entre as disciplinas: a definir em conjunto.',
]) + '</ul></div>'
etapas = ['Turma criada pela lista da SED (pós-médio: semestral · EMIEP: anual)', 'Equipes de alunos criam a empresa', 'Cada disciplina orienta e acompanha as suas seções', 'A equipe envia; o professor revisa, comenta e aprova', 'Documento final gerado nas normas da ABNT', 'Avaliação integrada das disciplinas (a definir)']
fluxo = ''.join(f'<div class="et"><b>{k+1}</b><span>{e(t)}</span></div>' for k, t in enumerate(etapas))
H = f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>PNI — Estrutura do documento e disciplinas</title>
<style>
@page {{ size: A3 landscape; margin: 0; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; font-family: 'Liberation Sans', Arial, sans-serif; color: #1f2937; }}
.folha {{ width: 420mm; height: 297mm; padding: 9mm 11mm; display: flex; flex-direction: column; gap: 4mm; position: relative; }}
.cab {{ display: flex; align-items: center; gap: 6mm; border-bottom: 2px solid #1e2a78; padding-bottom: 3mm; }}
.cab img {{ height: 15mm; }}
.cab .esc {{ font-size: 9.5pt; line-height: 1.35; font-weight: 700; color: #1e2a78; }}
.cab .tit {{ margin-left: auto; text-align: right; }}
.cab h1 {{ margin: 0; font-size: 19pt; color: #1e2a78; }}
.cab p {{ margin: 1mm 0 0; font-size: 9.5pt; color: #4b5563; }}
.fluxo {{ display: grid; grid-template-columns: repeat(6, 1fr); gap: 0; }}
.et {{ position: relative; background: #eef1fb; padding: 2.2mm 6mm 2.2mm 9mm; display: flex; gap: 2.5mm; align-items: center; font-size: 8.6pt; line-height: 1.25;
      clip-path: polygon(0 0, calc(100% - 5mm) 0, 100% 50%, calc(100% - 5mm) 100%, 0 100%, 5mm 50%); margin-right: -3mm; }}
.et:first-child {{ clip-path: polygon(0 0, calc(100% - 5mm) 0, 100% 50%, calc(100% - 5mm) 100%, 0 100%); padding-left: 4mm; }}
.et:nth-child(even) {{ background: #dfe5f7; }}
.et:last-child {{ background: #fff4e5; margin-right: 0; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 5mm 50%); }}
.et b {{ background: #1e2a78; color: #fff; border-radius: 50%; min-width: 6mm; height: 6mm; display: grid; place-items: center; font-size: 9pt; }}
.arvore {{ position: relative; flex: 1; display: flex; flex-direction: column; }}
.raiz {{ align-self: center; background: #1e2a78; color: #fff; padding: 2mm 10mm; border-radius: 3mm; font-weight: 700; font-size: 11.5pt; text-align: center; position: relative; z-index: 2; }}
.raiz small {{ display: block; font-weight: 400; font-size: 8.5pt; opacity: .85; }}
.linha {{ display: grid; grid-template-columns: repeat(6, 1fr); gap: 3.5mm; margin-top: 7mm; position: relative; z-index: 2; align-items: start; }}
.linha.b {{ margin-top: 6mm; }}
.card {{ background: #fff; border: 1px solid #cfd5e6; border-top: 2.2mm solid var(--c); border-radius: 2mm; position: relative; }}
.card.dupla {{ grid-column: span 2; }}
.card.dupla ul {{ columns: 2; column-gap: 4mm; }}
.card.nota {{ border-top-color: #f59e0b; background: #fffbeb; }}
.card.nota .ch {{ background: #fef3c7; }}
.card.nota ul {{ padding: 2mm 3mm; }}
.card.nota li {{ font-size: 9pt; line-height: 1.3; margin-bottom: 1.6mm; padding-left: 3.5mm; text-indent: -3.5mm; }}
.ch {{ font-size: 10.4pt; font-weight: 700; padding: 1.8mm 2.5mm; background: #f6f7fb; border-bottom: 1px solid #e5e7eb; color: #111827; }}
.ch b {{ color: var(--c); font-size: 11pt; margin-right: 1mm; }}
ul {{ list-style: none; margin: 0; padding: 1.2mm 2mm 1.6mm; }}
.it {{ display: grid; grid-template-columns: 9.5mm 1fr auto; gap: 1.2mm; align-items: start; font-size: 9.2pt; line-height: 1.22; padding: .9mm 0; border-bottom: 1px dotted #e5e7eb; break-inside: avoid; }}
.it:last-child {{ border-bottom: none; }}
.it.n3 {{ grid-template-columns: 8.5mm 1fr auto; padding-left: 3mm; }}
.it.n3 .num {{ font-size: 8.2pt; }}
.num {{ font-weight: 700; color: #374151; }}
.it em {{ color: #6b7280; }}
.cs {{ display: flex; gap: .8mm; }}
.chip {{ color: #fff; font-size: 7.2pt; font-weight: 700; padding: .35mm 1.3mm; border-radius: 1.2mm; white-space: nowrap; }}
svg.con {{ position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; overflow: visible; }}
.leg {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.6mm 4mm; border-top: 1px solid #cfd5e6; padding-top: 2.5mm; }}
.leg h3 {{ grid-column: 1 / -1; margin: 0; font-size: 9.5pt; color: #1e2a78; }}
.ld {{ display: grid; grid-template-columns: auto auto 1fr; gap: 1.6mm; align-items: baseline; font-size: 8.8pt; }}
.ld b {{ color: var(--c); }}
.ld span:last-child {{ color: #374151; }}
.rod {{ font-size: 7.8pt; color: #6b7280; display: flex; justify-content: space-between; }}
</style></head><body><div class="folha">
<div class="cab"><img src="{b64('brasao-sc.png')}"><div class="esc">ESTADO DE SANTA CATARINA<br>SECRETARIA DE ESTADO DA EDUCAÇÃO<br>CENTRO DE EDUCAÇÃO PROFISSIONAL HERMANN HERING — CEDUP</div><img src="{b64('cedup.png')}">
<div class="tit"><h1>Plano de Negócio Integrado (PNI)</h1><p>Estrutura do documento final e disciplina responsável por cada item · Técnico em Administração · Para análise dos professores</p></div></div>
<div class="fluxo">{fluxo}</div>
<div class="arvore"><svg class="con"></svg>
<div class="raiz" id="raiz">DOCUMENTO FINAL DO PLANO DE NEGÓCIO<small>segue o sumário oficial do projeto · cada cor indica a disciplina que orienta e aprova o item</small></div>
<div class="linha a">{pre}{card(caps[1])}{card(caps[2])}{card(caps[3])}{card(caps[4])}{card(caps[5])}</div>
<div class="linha b">{card(caps[6])}{card(caps[7], 'dupla')}{card(caps[8])}{pos}{nota}</div>
</div>
<div class="leg"><h3>O que cada professor acompanha (itens do documento)</h3>{leg}</div>
<div class="rod"><span>Na plataforma, o aluno preenche por disciplina; o documento final é montado automaticamente nesta ordem. * opcional.</span><span>PNI · CEDUP Hermann Hering · dezembro de 2026</span></div>
</div>
<script>
const s = document.querySelector('svg.con'), A = document.querySelector('.arvore').getBoundingClientRect();
const r = (el) => {{ const b = el.getBoundingClientRect(); return {{ x: b.left - A.left, y: b.top - A.top, w: b.width, h: b.height }}; }};
const L = (x1, y1, x2, y2) => s.insertAdjacentHTML('beforeend', `<line x1="${{x1}}" y1="${{y1}}" x2="${{x2}}" y2="${{y2}}" stroke="#94a3b8" stroke-width="1.6"/>`);
const R = r(document.getElementById('raiz'));
const ca = [...document.querySelectorAll('.linha.a > .card')].map(r), cb = [...document.querySelectorAll('.linha.b > .card:not(.nota)')].map(r);
const yA = ca[0].y - 3.5 * 3.78, yB = cb[0].y - 3 * 3.78, xr = R.x + R.w / 2;
L(xr, R.y + R.h, xr, yA);
L(ca[0].x + ca[0].w / 2, yA, ca[ca.length - 1].x + ca[ca.length - 1].w / 2, yA);
ca.forEach((c) => L(c.x + c.w / 2, yA, c.x + c.w / 2, c.y));
const xt = ca[0].x - 2.2 * 3.78;
L(ca[0].x + ca[0].w / 2, yA, xt, yA); L(xt, yA, xt, yB);
L(xt, yB, cb[cb.length - 1].x + cb[cb.length - 1].w / 2, yB);
cb.forEach((c) => L(c.x + c.w / 2, yB, c.x + c.w / 2, c.y));
</script></body></html>'''
open('PNI-estrutura.html', 'w').write(H)
