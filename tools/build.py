#!/usr/bin/env python3
"""Assemble the offline master app (GitHub Pages site) from the project's app sources.

Usage: python3 tools/build.py SRC_DIR OUT_DIR
  SRC_DIR  folder holding fireteam-builder/, unit-builder/, scenario-builder/
  OUT_DIR  the repository root (site root)

Each app keeps its own index.html and data files in its own folder. Shared assets:
  /cards/  card images used by data.json (rewritten from "cards/..." to "../cards/..." at load)
  /fonts/  Saira + Saira Condensed (replaces the Google Fonts link so the apps work offline)
The service worker (/sw.js) precaches every file listed in /precache.json.
"""
import hashlib, json, os, re, shutil, sys

SRC, OUT = sys.argv[1], sys.argv[2]

APPS = {
    # site folder: (source folder, extra files/dirs to copy)
    'fireteam': ('fireteam-builder', ['data.json']),
    'units': ('unit-builder', ['data.json']),
    'scenarios': ('scenario-builder', ['scenarios.json', 'rules.json', 'achievements.json', 'grids.json', 'maps']),
}

HEAD_INJECT = '''<script>document.documentElement.dataset.theme='dark'</script>
<link rel="manifest" href="../manifest.webmanifest">
<meta name="theme-color" content="#20261d">
<link rel="icon" href="../icons/icon-192.png">
<link rel="apple-touch-icon" href="../icons/icon-192.png">
<link rel="stylesheet" href="../fonts/fonts.css">
<script src="../shell.js" defer></script>
'''

GFONTS = re.compile(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\s*'
                    r'<link rel="preconnect" href="https://fonts\.gstatic\.com" crossorigin>\s*'
                    r'<link href="https://fonts\.googleapis\.com/css2\?[^"]*" rel="stylesheet">\s*')

FETCH_FIX = ("fetch('data.json').then(r=>r.text()).then(t=>new Response("
             "t.replace(/\"cards\\//g,'\"../cards/'),{headers:{'Content-Type':'application/json'}}))")


INBOX_KEY = 'hfp-inbox-custom-v1'
# unit builder: "Send to fireteam builder" puts the same export object the file would hold into a
# localStorage inbox; the fireteam builder imports it through its own importCustom (same checks as a file).
UNITS_SEND_JS = """
async function fpSendToFireteam(out){const K='%s';let q=[];try{q=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
 q.push(out);try{localStorage.setItem(K,JSON.stringify(q))}catch(e){return toast('Not enough storage space to send. Use Export for builders instead.')}
 const n=out.units.length;toast(`Sent ${n} unit${n>1?'s':''} to the fireteam builder. It will appear there under Custom.`)}
""" % INBOX_KEY
FIRETEAM_INBOX_JS = """
(function(){const K='%s';
 function take(){let q;try{q=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){q=[]}
  if(!Array.isArray(q)||!q.length)return;
  if(typeof D==='undefined'||!D||typeof S==='undefined'||!S){setTimeout(take,300);return}
  localStorage.removeItem(K);
  importCustom(q.map(o=>({name:'Custom unit builder',text:async()=>JSON.stringify(o)})))}
 take();addEventListener('storage',e=>{if(e.key===K)take()});addEventListener('pageshow',take);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)take()})})();
""" % INBOX_KEY


def link_js(app):
    # optional link + switch button between the two Play modes (tools/link/)
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'link')
    return ''.join(open(os.path.join(d, f), encoding='utf-8').read() for f in ('common.js', app + '.js'))


def in_main(html, js, app):
    # the apps wrap their main script in a { } block, so add code inside it
    end = '\n}\n</script>'
    i = html.rindex(end)
    return html[:i] + '\n' + js + html[i:]


def rep(html, old, new, app):
    assert html.count(old) == 1, (app, old)
    return html.replace(old, new)


def patch(app, html):
    n = 0
    html, k = GFONTS.subn('', html)
    n += k
    # fireteam bundles its fonts inline with relative urls
    html = html.replace('url(fonts/', 'url(../fonts/')
    if "fetch('data.json')" in html:
        assert html.count("fetch('data.json')") == 1, app
        html = html.replace("fetch('data.json')", FETCH_FIX)
    if app == 'fireteam':
        old = "const SHARE_BASE='https://claude.ai/artifact/7GoCgeyxc3MytusAYEwkz5';"
        assert old in html
        html = html.replace(old, "const SHARE_BASE=location.origin+location.pathname;")
        html = html.replace('placeholder="https://claude.ai/artifact/...#fp-..."',
                            'placeholder="https://.../fireteam/#fp-..."')
    if app == 'units':
        html = rep(html, "const UNIT_LINK_BASE='https://claude.ai/artifact/Exf5s9eBGdHNSUKmWYMRLy';",
                   "const UNIT_LINK_BASE=location.origin+location.pathname;", app)
        html = rep(html, "await saveFile(nm+'.flashpoint.json',",
                   "if(send)return fpSendToFireteam(out);\n await saveFile(nm+'.flashpoint.json',", app)
        html = rep(html, "async function exportFile(list){", "async function exportFile(list,send){", app)
        html = rep(html, '<button class="btn" id="exp">Export for builders</button>',
                   '<button class="btn" id="exp">Export for builders</button>\n     <button class="btn" id="sendFt">Send to fireteam builder</button>', app)
        html = rep(html, '<button class="btn pri" id="expAll">Export all saved units</button>',
                   '<button class="btn pri" id="expAll">Export all saved units</button> <button class="btn" id="sendAllFt">Send all to fireteam builder</button>', app)
        html = rep(html, "$('#exp').addEventListener('click',()=>exportFile([snapshot()]));",
                   "$('#exp').addEventListener('click',()=>exportFile([snapshot()]));\n$('#sendFt').addEventListener('click',()=>exportFile([snapshot()],true));\n$('#sendAllFt').addEventListener('click',()=>{const l=saved();if(!l.length)return toast('No saved units yet');exportFile(l,true)});", app)
        html = rep(html, "or back into this builder (yours or someone else's) to view and edit.",
                   "or back into this builder (yours or someone else's) to view and edit. In this app, Send to fireteam builder adds them directly.", app)
        html = in_main(html, UNITS_SEND_JS, app)
    if app == 'fireteam':
        html = in_main(html, FIRETEAM_INBOX_JS, app)
        html = rep(html, "if(tt){disarmTurn();turn++;", "if(tt){disarmTurn();if(fplNext())return;turn++;", app)
        html = in_main(html, link_js(app), app)
    if app == 'scenarios':
        html = in_main(html, link_js(app), app)
    # the site is always dark: resolve light-dark(a,b) to b so older browsers (before Chrome 123) get the colours too
    html = re.sub(r'light-dark\(([^,()]+),([^()]+)\)', lambda m: m.group(2).strip(), html)
    assert 'light-dark(' not in html, app
    i = html.index('</title>') + len('</title>')
    html = html[:i] + '\n' + HEAD_INJECT + html[i:]
    assert 'fonts.googleapis' not in html, app
    return html


def copy(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.isdir(src):
        if os.path.exists(dst):
            shutil.rmtree(dst)
        shutil.copytree(src, dst)
    else:
        shutil.copyfile(src, dst)


cards = set()
for app, (src, extra) in APPS.items():
    d = os.path.join(OUT, app)
    if os.path.exists(d):
        shutil.rmtree(d)
    os.makedirs(d)
    html = open(os.path.join(SRC, src, 'index.html'), encoding='utf-8').read()
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(patch(app, html))
    for e in extra:
        copy(os.path.join(SRC, src, e), os.path.join(d, e))
    if os.path.exists(os.path.join(d, 'data.json')):
        cards |= set(re.findall(r'"cards/([^"]+)"', open(os.path.join(d, 'data.json'), encoding='utf-8').read()))

cd = os.path.join(OUT, 'cards')
if os.path.exists(cd):
    shutil.rmtree(cd)
os.makedirs(cd)
for c in sorted(cards):
    shutil.copyfile(os.path.join(SRC, 'fireteam-builder', 'cards', c), os.path.join(cd, c))
copy(os.path.join(SRC, 'fireteam-builder', 'fonts'), os.path.join(OUT, 'fonts'))
css = []
for fam, pre, ws in [('Saira', 'saira-latin', (400, 500, 600)),
                     ('Saira Condensed', 'saira-condensed-latin', (600, 700, 800))]:
    for w in ws:
        css.append("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;"
                   "src:url(%s-%d-normal.woff2) format('woff2')}" % (fam, w, pre, w))
open(os.path.join(OUT, 'fonts', 'fonts.css'), 'w').write(
    '/* Saira and Saira Condensed, SIL Open Font License */\n' + '\n'.join(css) + '\n')


# keywords page (from the core rules Claude Doc's Keywords tab)
kd = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'keywords-src')
page = open(os.path.join(kd, 'page.html'), encoding='utf-8').read()
page = page.replace('<!--HEAD-->', HEAD_INJECT.strip()).replace(
    '<!--KEYWORDS-->', open(os.path.join(kd, 'keywords.html'), encoding='utf-8').read())
os.makedirs(os.path.join(OUT, 'keywords'), exist_ok=True)
open(os.path.join(OUT, 'keywords', 'index.html'), 'w', encoding='utf-8').write(page)

# precache list + version hash
skip = {'.git', 'tools', 'README.md', '.nojekyll', 'sw.js', 'LICENSE'}
files = []
for root, dirs, fs in os.walk(OUT):
    rel = os.path.relpath(root, OUT)
    if rel.split(os.sep)[0] in skip:
        dirs[:] = []
        continue
    dirs[:] = [x for x in dirs if x not in skip]
    for f in fs:
        if f in skip and rel == '.':
            continue
        files.append(os.path.normpath(os.path.join(rel, f)).replace(os.sep, '/'))
files.sort()
h = hashlib.sha256()
for f in files:
    h.update(f.encode())
    h.update(open(os.path.join(OUT, f), 'rb').read())
def fhash(f):
    return hashlib.sha256(open(os.path.join(OUT, f), 'rb').read()).hexdigest()[:10]
entries = sorted({((f[:-len('index.html')] if f.endswith('index.html') else f) or './', fhash(f)) for f in files})
ver = h.hexdigest()[:12]
sw = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sw.template.js')).read()
open(os.path.join(OUT, 'sw.js'), 'w').write(sw.replace('__VERSION__', ver).replace('__FILES__', json.dumps(dict(entries), indent=0)))
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in files)
print('files', len(files), 'MB', round(size / 1e6, 1), 'version', h.hexdigest()[:12])
