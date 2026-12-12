#!/usr/bin/env python3
"""Controle vóór publicatie. Stopt de publicatie (en laat de oude pagina staan) als:
   - products.js een fout bevat of een vraag ontbreekt;
   - er een productcode is die de Google-koppeling nog niet kent;
   - er iets in de repository staat dat er niet hoort (geheime sleutels, Sheet-links,
     e-mailadressen van anderen, Apps Script-code, exportbestanden met reviews).
"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Moet gelijk zijn aan PRODUCTEN in Code.gs (Apps Script). Nieuw product? Eerst daar toevoegen.
BEKENDE_PRODUCTEN = {"fsb", "fsu", "geldplan", "vermogensmoves", "training", "overig"}
TOEGESTANE_MAIL = {"angela@angelabruinedebruin.nl"}
fouten = []

# 1. products.js inlezen met Node, precies zoals de browser hem leest
js = r"""
global.window = {};
require(process.argv[1]);
process.stdout.write(JSON.stringify(window.TB_PRODUCTS || null));
"""
try:
    out = subprocess.run(["node", "-e", js, os.path.join(ROOT, "src", "products.js")], capture_output=True, text=True, timeout=30)
    if out.returncode != 0:
        regels = out.stderr.strip().splitlines()
        plek = next((r.strip() for r in regels if "products.js:" in r), "")
        fout = next((r.strip() for r in regels if "Error" in r), "onbekende fout")
        fouten.append("products.js bevat een fout (vaak een vergeten komma of aanhalingsteken): " + fout + (" – " + plek if plek else ""))
        P = None
    else:
        P = json.loads(out.stdout)
except FileNotFoundError:
    fouten.append("Node.js ontbreekt"); P = None

if P is not None:
    if not isinstance(P, dict) or not P:
        fouten.append("products.js bevat geen producten")
    else:
        for k, p in P.items():
            waar = f"product '{k}'"
            if not re.fullmatch(r"[a-z]{2,20}", k): fouten.append(f"{waar}: de code mag alleen kleine letters bevatten (2-20)")
            if k not in BEKENDE_PRODUCTEN: fouten.append(f"{waar}: nieuw product. Voeg '{k}' eerst toe aan PRODUCTEN in Apps Script en aan BEKENDE_PRODUCTEN in tools/controleer.py")
            for veld in ("name", "tag", "title", "intro", "thanks"):
                if not isinstance(p.get(veld), str) or not p[veld].strip(): fouten.append(f"{waar}: '{veld}' ontbreekt of is leeg")
            q = p.get("questions")
            if not isinstance(q, list) or not 1 <= len(q) <= 6: fouten.append(f"{waar}: er moeten 1 tot 6 vragen zijn"); continue
            ids = [x.get("id") for x in q]
            if len(set(ids)) != len(ids): fouten.append(f"{waar}: twee vragen hebben dezelfde id")
            for x in q:
                if not re.fullmatch(r"[a-z0-9_]{1,30}", str(x.get("id", ""))): fouten.append(f"{waar}: vraag-id '{x.get('id')}' mag alleen kleine letters, cijfers en _ bevatten")
                if not str(x.get("label", "")).strip() or len(x.get("label", "")) > 300: fouten.append(f"{waar}: elke vraag heeft een tekst nodig van maximaal 300 tekens")
            if not any(x.get("counts", True) is not False for x in q): fouten.append(f"{waar}: minstens één vraag moet meetellen (zonder counts:false)")

# 2. Niets in de repository dat er niet hoort
verboden = [
    (re.compile(r"docs\.google\.com/spreadsheets"), "link naar een Google Sheet"),
    (re.compile(r"TURNSTILE_SECRET\s*[:=]\s*['\"][^'\"]+"), "Turnstile-geheim"),
    (re.compile(r"\b0x4AAAAAAA[A-Za-z0-9_-]{24,}\b"), "iets dat op een geheime Turnstile-sleutel lijkt"),
    (re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----"), "privésleutel"),
    (re.compile(r"\b(?:ghp|gho|github_pat)_[A-Za-z0-9_]{20,}"), "GitHub-token"),
    (re.compile(r"AIza[0-9A-Za-z_-]{30,}"), "Google API-sleutel"),
    (re.compile(r"function\s+doPost\s*\("), "Apps Script-code (hoort alleen in Google)"),
]
mail = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
for d, mappen, bestanden in os.walk(ROOT):
    mappen[:] = [m for m in mappen if m not in (".git", "dist", "preview", "node_modules", "__pycache__")]
    for b in bestanden:
        pad = os.path.join(d, b); rel = os.path.relpath(pad, ROOT)
        if rel == os.path.join("tools", "controleer.py"): continue
        if re.search(r"\.(gs|csv|xlsx|xls|tsv|json)$", b, re.I) and not rel.startswith("."):
            fouten.append(f"{rel}: dit soort bestand hoort niet in de openbare repository"); continue
        if b.endswith((".woff2", ".png", ".jpg", ".ico")): continue
        try: tekst = open(pad, encoding="utf-8").read()
        except Exception: continue
        for rx, naam in verboden:
            if rx.search(tekst): fouten.append(f"{rel}: bevat {naam}")
        for m in set(mail.findall(tekst)):
            if m.lower() not in TOEGESTANE_MAIL and not m.lower().endswith(("@users.noreply.github.com",)) and "example" not in m.lower():
                fouten.append(f"{rel}: bevat e-mailadres {m}")

if fouten:
    print("Niet gepubliceerd. Los dit eerst op:\n- " + "\n- ".join(fouten)); sys.exit(1)
print("Controle geslaagd: " + ", ".join(sorted(P)) if P else "Controle geslaagd")
