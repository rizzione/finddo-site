"""Builds the SEO parts of finddo.com.br: page heads, service-area pages, sitemap and robots.
Run: python3 build.py   (idempotent; edit areas.py for content)"""
import json, re, html, datetime, os
from areas import AREAS

SITE = 'https://finddo.com.br'
TODAY = datetime.date.today().isoformat()
STATES = [{'@type': 'State', 'name': n} for n in ['Espírito Santo', 'Minas Gerais', 'Rio de Janeiro', 'São Paulo']]
ORG = {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'FindDO', 'url': SITE + '/', 'logo': SITE + '/icon.png',
       'email': 'contato@finddo.com.br', 'slogan': 'Encontre. Contrate. Resolva.', 'areaServed': STATES}

ICON = json.load(open(os.environ.get('ICONS', 'icons.json')))
def ic(n):
    return f'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON.get(n, "")}</svg>'
esc = lambda s: html.escape(s, quote=True)

def head(title, desc, path, ld=None, robots='index,follow'):
    ld_html = f'\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>' if ld else ''
    return f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><meta name="robots" content="{robots}">
<link rel="canonical" href="{SITE}{path}">
<link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0D4F68">
<meta property="og:type" content="website"><meta property="og:site_name" content="FindDO"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="FindDO: Encontre. Contrate. Resolva.">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/inter-800.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">{ld_html}
</head><body>
'''

def nav_foot():
    s = open('index.html').read()
    nav = re.search(r'<header class="nav">.*?</header>\n', s, re.S).group(0)
    foot = s[s.index('<footer>'):]
    return nav, foot
NAV, FOOT = nav_foot()

def rehead(path_file, title, desc, url_path, ld=None, robots='index,follow'):
    s = open(path_file).read()
    s = head(title, desc, url_path, ld, robots) + s[s.index('<header class="nav">'):]
    open(path_file, 'w').write(s)

# ---------- area pages ----------
def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}

os.makedirs('servicos', exist_ok=True)
for i, (slug, name, icon, tl, intro, svcs, faq) in enumerate(AREAS):
    path = f'/servicos/{slug}/'
    desc = f'{intro} Profissionais verificados, preço claro e pagamento protegido no app FindDO.'
    if len(desc) > 165: desc = intro if len(intro) <= 165 else intro[:160].rsplit(' ', 1)[0] + '…'
    ld = {'@context': 'https://schema.org', '@graph': [ORG, crumbs([('Início', '/'), ('Serviços', '/servicos/'), (name, path)]),
          {'@type': 'ItemList', 'name': name, 'itemListElement': [{'@type': 'ListItem', 'position': k + 1, 'item': {'@type': 'Service', 'name': n, 'description': d, 'serviceType': n, 'provider': {'@id': SITE + '/#org'}, 'areaServed': STATES}} for k, (n, d) in enumerate(svcs)]}]}
    cards = ''.join(f'<li class="svc"><h3>{esc(n)}</h3><p>{esc(d)}</p><a href="/?s={esc(n)}#lista">Quero este serviço</a></li>' for n, d in svcs)
    faqs = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq) + \
        '<details><summary>Quanto custa usar a FindDO?</summary><p>Para clientes, o app é gratuito: você paga só o serviço que contratar, pelo preço mostrado. Profissionais não pagam mensalidade, só uma taxa sobre cada serviço concluído.</p></details>' + \
        '<details><summary>Onde e quando a FindDO vai funcionar?</summary><p>O lançamento está previsto para janeiro de 2027, no Sudeste (ES, MG, RJ e SP). Depois, vamos para outras regiões.</p></details>'
    others = ''.join(f'<li><a href="/servicos/{s2}/">{ic(i2)}{esc(n2)}</a></li>' for s2, n2, i2, *_ in AREAS if s2 != slug)
    body = f'''{NAV}<main>
<section class="ahero"><div class="wrap"><nav class="crumbs" aria-label="Você está em"><a href="/">Início</a><span>/</span><a href="/servicos/">Serviços</a><span>/</span><span aria-current="page">{esc(name)}</span></nav>
<div class="ah">{ic(icon)}<div><h1>{esc(name)}</h1><p class="lead">{esc(intro)}</p></div></div>
<div class="acta"><a class="btn pri" href="/?s={esc(name)}#lista">Entrar na lista de espera</a><a class="btn ghost" href="/?p=profissional#lista">Sou profissional de {esc(name.lower())}</a></div></div></section>
<section><div class="wrap"><h2 class="h2s">Serviços de {esc(name.lower())}</h2><ul class="svcs">{cards}</ul>
<p class="miss">Não encontrou o que procura? <a href="/?s=#lista">Peça outro serviço</a> e avisamos quando chegar à sua cidade.</p></div></section>
<section class="alt"><div class="wrap"><h2 class="h2s">Como contratar pela FindDO</h2><ol class="mini">
<li><b>Conte o que precisa</b><span>Responda algumas perguntas e mande fotos, se quiser.</span></li>
<li><b>Compare e escolha</b><span>Veja preço, avaliações, distância e horários de cada profissional.</span></li>
<li><b>Pague com segurança</b><span>O valor só vai para o profissional quando o serviço termina.</span></li></ol></div></section>
<section><div class="wrap narrow"><h2 class="h2s">Perguntas frequentes</h2>{faqs}</div></section>
<section class="alt"><div class="wrap"><h2 class="h2s">Outras áreas</h2><ul class="others">{others}</ul></div></section>
</main>
{FOOT}'''
    os.makedirs(f'servicos/{slug}', exist_ok=True)
    open(f'servicos/{slug}/index.html', 'w').write(head(f'{tl} | FindDO', desc, path, ld) + body)

# hub
hub_cards = ''.join(f'<li><a class="hubc" href="/servicos/{s}/"><span class="hh">{ic(i)}<b>{esc(n)}</b></span><span>{esc(", ".join(x for x, _ in sv[:4]))} e mais</span></a></li>' for s, n, i, tl, intro, sv, fq in AREAS)
total = sum(len(a[5]) for a in AREAS)
hub_ld = {'@context': 'https://schema.org', '@graph': [ORG, crumbs([('Início', '/'), ('Serviços', '/servicos/')])]}
open('servicos/index.html', 'w').write(head('Todos os serviços | FindDO', f'{total} tipos de serviço em {len(AREAS)} áreas: casa, reformas, beleza, limpeza, assistência técnica, consultoria, tecnologia, aulas, eventos, autos, pets e mudanças.', '/servicos/', hub_ld) + f'''{NAV}<main>
<section class="ahero"><div class="wrap"><nav class="crumbs" aria-label="Você está em"><a href="/">Início</a><span>/</span><span aria-current="page">Serviços</span></nav>
<h1>Todos os serviços</h1><p class="lead">{total} tipos de serviço em {len(AREAS)} áreas, com profissionais verificados e pagamento protegido.</p></div></section>
<section><div class="wrap"><ul class="hub">{hub_cards}</ul></div></section>
</main>
{FOOT}''')

# ---------- home: link area titles to their pages, hero images load first ----------
s = open('index.html').read()
for slug, name, *_ in AREAS:
    s = re.sub(rf'<h3>(?:<a href="[^"]*">)?{re.escape(name)}(?:</a>)?</h3>', f'<h3><a href="/servicos/{slug}/">{name}</a></h3>', s)
s = s.replace('<img src="/img/home.webp" alt="Tela inicial do app FindDO" width="390" height="844" loading="lazy">', '<img src="/img/home.webp" alt="Tela inicial do app FindDO" width="390" height="844" fetchpriority="high">')
s = s.replace('<img src="/img/profissionais.webp" alt="Profissionais com preço final, avaliação e distância" width="390" height="844" loading="lazy">', '<img src="/img/profissionais.webp" alt="Profissionais com preço final, avaliação e distância" width="390" height="844" fetchpriority="high">')
s = s.replace('<p class="kicker">Serviços</p>', '<p class="kicker"><a href="/servicos/">Serviços</a></p>', 1) if '<a href="/servicos/">Serviços</a></p>' not in s else s
open('index.html', 'w').write(s)
home_ld = {'@context': 'https://schema.org', '@graph': [ORG, {'@type': 'WebSite', '@id': SITE + '/#site', 'url': SITE + '/', 'name': 'FindDO', 'inLanguage': 'pt-BR', 'publisher': {'@id': SITE + '/#org'}}]}
rehead('index.html', 'FindDO — Encontre. Contrate. Resolva.', f'Mais de 70 tipos de serviço em um só app: casa, beleza, reformas, consultoria, aulas, eventos e muito mais. Profissionais verificados, preço claro e pagamento protegido.', '/', home_ld)
rehead('privacidade/index.html', 'Política de Privacidade | FindDO', 'Como a FindDO coleta, usa e protege seus dados pessoais, conforme a LGPD.', '/privacidade/')
rehead('termos/index.html', 'Termos de Uso | FindDO', 'Regras de uso da plataforma FindDO para clientes, profissionais e empresas.', '/termos/')
rehead('excluir-conta/index.html', 'Excluir conta | FindDO', 'Como pedir a exclusão da sua conta FindDO e dos seus dados.', '/excluir-conta/')
rehead('404.html', 'Página não encontrada | FindDO', 'Página não encontrada.', '/404.html', robots='noindex')

# ---------- sitemap + robots ----------
urls = ['/', '/servicos/'] + [f'/servicos/{a[0]}/' for a in AREAS] + ['/privacidade/', '/termos/', '/excluir-conta/']
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print(len(urls), 'urls;', total, 'services')
