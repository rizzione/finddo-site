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
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com; font-src 'self'; connect-src 'self' https://ojxmkynwvaendusfwvbw.supabase.co https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; form-action 'self'; base-uri 'none'; object-src 'none'; frame-src 'none'; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><meta name="robots" content="{robots}">
<link rel="canonical" href="{SITE}{path}">
<link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#0D4F68"><meta name="color-scheme" content="only light">
<meta property="og:type" content="website"><meta property="og:site_name" content="FindDO"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="FindDO: Encontre. Contrate. Resolva.">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/inter-800.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css?v=3"><script src="/consent.js?v=2" defer></script>{ld_html}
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
rehead('index.html', 'FindDO — Encontre. Contrate. Resolva.', 'Mais de 70 tipos de serviço em um só app: casa, beleza, reformas, consultoria, aulas e eventos. Profissionais verificados, preço claro e pagamento protegido.', '/', home_ld)
rehead('privacidade/index.html', 'Política de Privacidade | FindDO', 'Como a FindDO coleta, usa e protege seus dados pessoais, conforme a LGPD.', '/privacidade/')
rehead('termos/index.html', 'Termos de Uso | FindDO', 'Regras de uso da plataforma FindDO para clientes, profissionais e empresas.', '/termos/')
rehead('excluir-conta/index.html', 'Excluir conta | FindDO', 'Como pedir a exclusão da sua conta FindDO e dos seus dados.', '/excluir-conta/')
rehead('404.html', 'Página não encontrada | FindDO', 'Página não encontrada.', '/404.html', robots='noindex')

# ---------- keep header/footer the same on every page ----------
for f in ['privacidade/index.html', 'termos/index.html', 'excluir-conta/index.html', '404.html']:
    s = open(f).read()
    s = re.sub(r'<header class="nav">.*?</header>\n', lambda m: NAV, s, flags=re.S)
    s = s[:s.index('<footer>')] + FOOT
    open(f, 'w').write(s)

# ---------- about ----------
vals = [('01', 'Resultados que transformam', 'Trabalhamos com foco, compromisso e responsabilidade para transformar ideias em soluções. Medimos nosso sucesso pelo valor que geramos para clientes, profissionais e para o negócio.'),
        ('02', 'Simplicidade e inovação', 'Usamos tecnologia para tirar a complexidade do caminho e entregar soluções práticas, fáceis e que façam diferença na vida de clientes e profissionais.'),
        ('03', 'Pessoas e crescimento conjunto', 'Valorizamos quem faz acontecer. O crescimento da FindDO deve gerar oportunidades para todos: construímos parcerias, reconhecemos talentos e evoluímos juntos.'),
        ('04', 'Integridade e segurança', 'Agimos com ética e transparência. Protegemos pessoas, informações e transações e não toleramos fraudes ou práticas que comprometam a confiança no nosso ambiente.')]
vals_html = ''.join(f'<li><span class="vn">{i}</span><b>{t}</b><span>{d}</span></li>' for i, t, d in vals)
ident_html = '<div class="ident"><div class="idc"><p class="kicker">Missão</p><p>Dar a todo profissional a chance de viver do que faz bem, e a todo cliente a certeza de encontrar quem faz.</p></div><div class="idc"><p class="kicker">Visão</p><p>Ser a principal plataforma de contratação de serviços, reconhecida por transformar a experiência de clientes e impulsionar o crescimento de profissionais em todo o Brasil.</p></div><div class="idc dark"><p class="kicker">Ambição</p><p>Transformar a FindDO na principal infraestrutura digital do mercado de serviços no Brasil, criando oportunidades para milhões de profissionais e tornando a contratação de serviços simples, acessível e confiável para todos.</p></div></div>'
about_ld = {'@context': 'https://schema.org', '@graph': [ORG, {'@type': 'AboutPage', 'url': SITE + '/sobre/', 'name': 'Sobre a FindDO', 'about': {'@id': SITE + '/#org'}}, crumbs([('Início', '/'), ('Sobre nós', '/sobre/')])]}
os.makedirs('sobre', exist_ok=True)
open('sobre/index.html', 'w').write(head('Sobre nós | FindDO', 'A FindDO conecta clientes, profissionais e empresas a serviços de todo tipo, com preço claro, profissionais verificados e pagamento protegido.', '/sobre/', about_ld) + f'''{NAV}<main>
<section class="ahero"><div class="wrap"><nav class="crumbs" aria-label="Você está em"><a href="/">Início</a><span>/</span><span aria-current="page">Sobre nós</span></nav>
<h1>Sobre a FindDO</h1><p class="lead">Queremos que contratar qualquer serviço seja simples: encontrar alguém de confiança, saber o preço antes e pagar com segurança.</p></div></section>
<section><div class="wrap narrow prose">
<h2>Por que existimos</h2>
<p>Contratar um serviço ainda dá trabalho. A gente pede indicação no grupo da família, espera orçamento que demora dias, não sabe se o preço é justo e, no fim, paga e torce para dar certo.</p>
<p>Do outro lado, bons profissionais perdem tempo com orçamentos que não fecham, dependem do boca a boca e muitas vezes não têm garantia de que vão receber.</p>
<p>A FindDO existe para resolver os dois lados ao mesmo tempo.</p>
<h2>O que fazemos</h2>
<p>A FindDO é um app que conecta quem precisa de um serviço a profissionais verificados. São mais de 70 tipos de serviço, de eletricista e manicure a contador, fotógrafo e engenheiro. O cliente descreve o que precisa, vê o preço e contrata. O profissional recebe pedidos já descritos e tem o pagamento garantido. Empresas encontram prestadores para manutenção, limpeza, tecnologia e consultoria no mesmo lugar.</p>
</div></section>
<section class="alt"><div class="wrap"><p class="kicker" style="text-align:center">Nossa identidade</p><h2 class="h2s" style="text-align:center">Por que fazemos o que fazemos</h2>{ident_html}<h3 class="vh">Nossos valores</h3><ul class="vals v4">{vals_html}</ul></div></section>
<section><div class="wrap narrow prose">
<h2>Onde estamos</h2>
<p>Começamos pelo Sudeste, com lançamento previsto para janeiro de 2027 no Espírito Santo, em Minas Gerais, no Rio de Janeiro e em São Paulo. Depois, queremos chegar ao Brasil inteiro.</p>
<h2>Quem somos</h2>
<p>Somos um time pequeno, construindo a FindDO junto com os primeiros profissionais e clientes. Cada sugestão que recebemos vira melhoria no app.</p>
<h2>Fale com a gente</h2>
<p>Dúvidas, parcerias ou imprensa: <a href="mailto:contato@finddo.com.br">contato@finddo.com.br</a>.<br>Ajuda com o app: <a href="mailto:suporte@finddo.com.br">suporte@finddo.com.br</a>.</p>
<p class="acta"><a class="btn pri" href="/#lista">Entrar na lista de espera</a></p>
</div></section>
</main>
{FOOT}''')

# ---------- sitemap + robots ----------
urls = ['/', '/sobre/', '/servicos/'] + [f'/servicos/{a[0]}/' for a in AREAS] + ['/privacidade/', '/termos/', '/excluir-conta/']
open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod></url>\n' for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n')
print(len(urls), 'urls;', total, 'services')
