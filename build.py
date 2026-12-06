#!/usr/bin/env python3
"""Build the Guitar Grimoire.

  python3 build.py            site pages at the repo root (index, pentatonics, modes, triads, sweeps, tapping, progressions);
                              they load the shared scripts from js/ and share one nav bar and one set of settings
  python3 build.py --inline   dist/*.html: one self-contained file per volume (the form published as claude.ai artifacts)

Templates live in src/. Each has empty <script> blocks holding a placeholder such as /*ENGINE*/;
the build fills them with a <script src> tag (site) or the file's text (inline).
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
REPO = 'rohandang-alpha/guitar-grimoire'

# out file, template, nav label, placeholder -> script, in page order
PAGES = [
    ('index.html',   'src/home.html',    'Home',          [('ENGINE', 'engine.js'), ('APP', 'home.js')]),
    ('pentatonics.html', 'src/pentatonics.html', '0 · Pentatonics', [('ENGINE', 'engine.js'), ('BACKING', 'backing.js'), ('APP', 'pentatonics.js')]),
    ('modes.html',   'src/modes.html',   'I · Modes',     [('ENGINE', 'engine.js'), ('BACKING', 'backing.js'), ('APP', 'modes.js')]),
    ('triads.html',  'src/triads.html',  'II · Triads',   [('ENGINE', 'engine.js'), ('TRIAD', 'triad.js'), ('BACKING', 'backing.js'), ('APP', 'triad-map.js')]),
    ('sweeps.html',  'src/sweeps.html',  'II · Sweeps',   [('ENGINE', 'engine.js'), ('ARP', 'arp.js'), ('BACKING', 'backing.js'), ('APP', 'sweeps.js')]),
    ('tapping.html', 'src/tapping.html', 'III · Tapping', [('ENGINE', 'engine.js'), ('ARP', 'arp.js'), ('BACKING', 'backing.js'), ('APP', 'tapping.js')]),
    ('progressions.html', 'src/progressions.html', 'Auditioner', [('ENGINE', 'engine.js'), ('TRIAD', 'triad.js'), ('BACKING', 'backing.js'), ('APP', 'progressions.js')]),
]
# the same volumes as published claude.ai artifacts; on the site these links become relative
ARTIFACTS = {
    'https://claude.ai/artifact/KSzRSNjyQAvThLVq5A1k5U': 'modes.html',
    'https://claude.ai/artifact/SV2s3axwZsrR8SiRsSHLcQ': 'triads.html',
    'https://claude.ai/artifact/6q18vzFwyEKDobywjdxDBz': 'sweeps.html',
    'https://claude.ai/artifact/1g7nxSiv4jqtFNRiNCGJMW': 'tapping.html',
    'https://claude.ai/artifact/XnmfrcthK6PbYi2nhUiXT7': 'pentatonics.html',
    'https://claude.ai/artifact/1j4YZtPKEViJAbNhfqvUxA': 'progressions.html',
}
NAV_CSS = """<style>
/* site nav, shared by every page */
.gg-nav{background:#1b1411;color:#f4efe8;border-bottom:1px solid #352a22;font:600 14px/1 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.gg-nav .gg-in{max-width:1400px;margin:0 auto;padding:0 max(8px,3vw);display:flex;align-items:stretch;gap:2px;overflow-x:auto;scrollbar-width:none}
.gg-nav .gg-in::-webkit-scrollbar{display:none}
.gg-nav a{flex:none;color:inherit;text-decoration:none;display:inline-flex;align-items:center;min-height:44px;padding:0 10px;white-space:nowrap;border-bottom:3px solid transparent}
.gg-nav a:hover{color:#ffb4a8}
.gg-nav a[aria-current=page]{border-bottom-color:#ff7d6d}
.gg-nav .gg-brand{font-family:Cinzel,Georgia,serif;font-weight:700;font-size:15px;margin-right:6px;letter-spacing:.02em}
.gg-nav a:focus-visible{outline:3px solid #58d6c7;outline-offset:-3px}
@media(max-width:599px){.gg-nav a{padding:0 7px;font-size:13px}.gg-nav .gg-brand{font-size:14px}}
</style>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M16 2c7 0 12 3 12 8 0 7-7 15-12 20C11 25 4 17 4 10c0-5 5-8 12-8z' fill='%23b3262a'/%3E%3C/svg%3E">
"""


def nav(current):
    links = [('index.html', 'Grimoire', 'gg-brand')] + [(p[0], p[2], '') for p in PAGES[1:]]
    out = []
    for href, label, cls in links:
        cur = ' aria-current="page"' if href == current else ''
        attr = f' class="{cls}"' if cls else ''
        out.append(f'<a{attr} href="{href}"{cur}>{label}</a>')
    return '<nav class="gg-nav" aria-label="Guitar Grimoire"><div class="gg-in">' + ''.join(out) + '</div></nav>\n'


def slot(name):
    return re.compile(r'<script>\s*/\*' + name + r'\*/\s*</script>')


def build_site():
    for out, tpl, label, scripts in PAGES:
        s = (ROOT / tpl).read_text(encoding='utf-8')
        for name, js in scripts:
            assert len(slot(name).findall(s)) == 1, (tpl, name)
            tag = f'<script src="js/{js}"></script>'
            if name == 'APP':
                tag = '<script src="js/shared.js"></script>\n' + tag
            s = slot(name).sub(lambda m, t=tag: t, s)
        for url, rel in ARTIFACTS.items():
            s = s.replace(url, rel)
        s = s.replace('{{REPO}}', REPO)
        if out != 'index.html':
            s = re.sub(r'<title>(.*?)</title>', lambda m: f'<title>{m.group(1)} · Guitar Grimoire</title>', s, count=1)
        assert s.count('</head>') == 1 and len(re.findall(r'<body[^>]*>', s)) == 1, tpl
        s = s.replace('</head>', NAV_CSS + '</head>')
        s = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + '\n' + nav(out), s, count=1)
        (ROOT / out).write_text(s, encoding='utf-8')
        print(f'{out:13} {len(s.encode()):>7} bytes')


def build_inline():
    dist = ROOT / 'dist'
    dist.mkdir(exist_ok=True)
    for out, tpl, label, scripts in PAGES[1:]:
        s = (ROOT / tpl).read_text(encoding='utf-8')
        for name, js in scripts:
            src = (ROOT / 'js' / js).read_text(encoding='utf-8')
            assert '</script' not in src.lower(), js
            assert s.count('/*' + name + '*/') == 1, (tpl, name)
            s = s.replace('/*' + name + '*/', src)
        s = s.replace('{{REPO}}', REPO)
        (dist / out).write_text(s, encoding='utf-8')
        print(f'dist/{out:13} {len(s.encode()):>7} bytes')


if __name__ == '__main__':
    build_inline() if '--inline' in sys.argv else build_site()
