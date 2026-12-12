#!/usr/bin/env python3
"""Bouwt de reviewpagina.
   python3 build.py            -> dist/   (voor de website, met endpoint uit src/config.js)
   python3 build.py --preview  -> preview/index.html (één bestand, voorbeeldmodus, lettertypen ingebakken)
   python3 build.py --endpoint URL  -> dist/ met dit endpoint
"""
import base64, json, os, re, shutil, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
DOMEIN = "ervaring.angelabruinedebruin.nl"

def lees(n): return open(os.path.join(SRC, n), encoding="utf-8").read()

def producten():
    js = lees("products.js")
    return re.findall(r"^  ([a-z]+): \{", js, re.M)

def pagina(config_js, css, extra_head="", extra_body="", csp=True):
    html = lees("page.html")
    if not csp:
        html = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n', "", html)
    js = config_js + "\n" + lees("products.js") + "\n" + lees("app.js")
    html = html.replace("/*CSS*/", css)
    html = html.replace("<script>/*JS*/</script>", extra_body + "<script>\n" + js.replace("</script", "<\\/script") + "\n</script>")
    if extra_head: html = html.replace("</head>", extra_head + "</head>")
    return html

def config_met(endpoint=None, demo=False):
    c = lees("config.js")
    if demo:
        c = re.sub(r'endpoint: "[^"]*"', 'endpoint: ""', c)
    elif endpoint is not None:
        c = re.sub(r'endpoint: "[^"]*"', 'endpoint: ' + json.dumps(endpoint), c)
    return c

def bouw_dist(endpoint=None):
    out = os.path.join(ROOT, "dist")
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    shutil.copytree(os.path.join(SRC, "fonts"), os.path.join(out, "fonts"))
    html = pagina(config_met(endpoint), lees("style.css"))
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
    for k in producten():
        os.makedirs(os.path.join(out, k), exist_ok=True)
        open(os.path.join(out, k, "index.html"), "w", encoding="utf-8").write(html)
    nf = ('<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
          '<meta name="robots" content="noindex"><title>Link niet gevonden</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;'
          'background:#273855;color:#fff;font-family:Inter,Segoe UI,sans-serif;text-align:center;padding:24px}h1{font-family:Georgia,serif;font-size:30px}a{color:#F7A8C8;font-weight:800}</style></head>'
          '<body><div><h1>Deze link klopt niet helemaal</h1><p>Gebruik de link die je van Angela hebt gekregen,<br>of <a href="/">deel hier je ervaring</a>.</p></div></body></html>')
    open(os.path.join(out, "404.html"), "w", encoding="utf-8").write(nf)
    open(os.path.join(out, "CNAME"), "w").write(DOMEIN + "\n")
    open(os.path.join(out, ".nojekyll"), "w").write("")
    open(os.path.join(out, "robots.txt"), "w").write("User-agent: *\nDisallow: /\n")
    print("dist/ gebouwd:", ", ".join(["/"] + ["/" + k for k in producten()]))

def bouw_preview():
    css = lees("style.css")
    def inline(m):
        naam = m.group(1)
        data = base64.b64encode(open(os.path.join(SRC, "fonts", naam), "rb").read()).decode()
        return 'url("data:font/woff2;base64,' + data + '")'
    css = re.sub(r'url\("/fonts/([^"]+)"\)', inline, css)
    opties = "".join('<option value="%s">%s</option>' % (k, k) for k in producten())
    bar = ('<div class="demo" id="demobar">Voorbeeld van het ontwerp · er wordt niets opgeslagen · product:'
           '<select id="demosel" aria-label="Kies product">' + opties + '</select></div>\n'
           '<script>(function(){var s=document.getElementById("demosel");var m=location.hash.match(/^#([a-z]+)$/);'
           's.value=m?m[1]:"fsb";if(!m){location.hash="fsb"}'
           's.addEventListener("change",function(){location.hash=s.value;location.reload();});})();</script>\n')
    html = pagina(config_met(demo=True), css, csp=False, extra_body=bar)
    html = html.replace("<title>Deel jouw ervaring · Angela Bruine de Bruin</title>", "<title>Reviewpagina – ontwerp</title>\n<meta name=\"claude:search\" content=\"Ontwerpvoorbeeld van een reviewformulier waarin cursisten hun ervaring delen. Donkerblauwe kop met roze accenten, genummerde vragen in pastelkaarten, keuze voor publicatietoestemming en een roze verzendknop. Ook te zien per product via de keuzelijst bovenaan.\">")
    html = html.replace('<link rel="preload" href="/fonts/inter-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>\n', "")
    os.makedirs(os.path.join(ROOT, "preview"), exist_ok=True)
    open(os.path.join(ROOT, "preview", "index.html"), "w", encoding="utf-8").write(html)
    print("preview/index.html gebouwd")

if __name__ == "__main__":
    a = sys.argv[1:]
    if "--preview" in a: bouw_preview()
    else:
        ep = a[a.index("--endpoint") + 1] if "--endpoint" in a else None
        bouw_dist(ep)
