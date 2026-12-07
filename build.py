#!/usr/bin/env python3
"""Build the Guitar Grimoire app: one page, with every volume as a section you tab between.

  python3 build.py            index.html at the repo root (loads the scripts in js/), for GitHub Pages;
                              the old page names (modes.html etc.) become redirects to their section
  python3 build.py --inline   dist/grimoire.html: the same app as one self-contained file (the claude.ai artifact)

Each section's markup and CSS live in src/<name>.html. Its <style> blocks are scoped to the section (tools/cssscope.py)
so sections can't restyle each other; its script in js/ registers it with GG.section(). The shell is src/app.html.
"""
import pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent / 'tools'))
from cssscope import scope_css

ROOT = pathlib.Path(__file__).resolve().parent
REPO = 'rohandang-alpha/guitar-grimoire'
LIBS = ['engine.js', 'triad.js', 'arp.js', 'arpsys.js', 'seq.js', 'backing.js', 'loop.js', 'app.js']
# id, tab label, template, script
SECTIONS = [
    ('start', 'Start', 'src/start.html', 'start.js'),
    ('pentatonics', 'Pentatonics', 'src/pentatonics.html', 'pentatonics.js'),
    ('modes', 'Modes', 'src/modes.html', 'modes.js'),
    ('triads', 'Triads', 'src/triads.html', 'triad-map.js'),
    ('arpeggios', 'Arpeggios', 'src/sweeps.html', 'sweeps.js'),
    ('sequences', 'Sequences', 'src/sequences.html', 'sequences.js'),
    ('tapping', 'Tapping', 'src/tapping.html', 'tapping.js'),
    ('auditioner', 'Auditioner', 'src/progressions.html', 'progressions.js'),
    ('studies', 'Studies', 'src/studies.html', 'studies.js'),
    ('about', 'About', 'src/about.html', 'about.js'),
]
# links written as the old claude.ai artifacts become links to their section
LINKS = {
    'https://claude.ai/artifact/KSzRSNjyQAvThLVq5A1k5U': '#modes',
    'https://claude.ai/artifact/SV2s3axwZsrR8SiRsSHLcQ': '#triads',
    'https://claude.ai/artifact/6q18vzFwyEKDobywjdxDBz': '#arpeggios',
    'https://claude.ai/artifact/1g7nxSiv4jqtFNRiNCGJMW': '#tapping',
    'https://claude.ai/artifact/XnmfrcthK6PbYi2nhUiXT7': '#pentatonics',
    'https://claude.ai/artifact/1j4YZtPKEViJAbNhfqvUxA': '#auditioner',
}
# the old multi-page site's files, kept as redirects so old links still land in the right section
OLD = {'modes.html': 'modes', 'triads.html': 'triads', 'sweeps.html': 'arpeggios', 'tapping.html': 'tapping',
       'pentatonics.html': 'pentatonics', 'progressions.html': 'auditioner'}


def section(sid, tpl):
    s = (ROOT / tpl).read_text(encoding='utf-8')
    css = '\n'.join(re.findall(r'<style>(.*?)</style>', s, re.S))
    if '<body' in s:
        s = s[s.index('>', s.index('<body')) + 1:s.rindex('</body>')]
    s = re.sub(r'<style>.*?</style>', '', s, flags=re.S)
    s = re.sub(r'<script>.*?</script>', '', s, flags=re.S)
    for url, h in LINKS.items():
        s = s.replace(url, h)
    s = s.replace('{{REPO}}', REPO)
    return scope_css(css, '#s-' + sid), f'<section class="sec" id="s-{sid}" data-sec="{sid}" hidden>\n{s.strip()}\n</section>'


def build(inline):
    app = (ROOT / 'src/app.html').read_text(encoding='utf-8')
    css, html = [], []
    for sid, label, tpl, js in SECTIONS:
        c, h = section(sid, tpl)
        css.append(f'/* ---- {sid} ---- */\n' + c)
        html.append(h)
    # every id in the page must be unique: sections share one document
    ids = re.findall(r'\sid="([^"]+)"', '\n'.join(html) + app)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        sys.exit('duplicate ids: ' + ', '.join(dup))
    tabs = ''.join(f'<a href="#{sid}" data-tab="{sid}">{label}</a>' for sid, label, tpl, js in SECTIONS)
    scripts = []
    for js in LIBS + [x[3] for x in SECTIONS]:
        if inline:
            src = (ROOT / 'js' / js).read_text(encoding='utf-8')
            assert '</script' not in src.lower(), js
            scripts.append(f'<script>\n{src}\n</script>')
        else:
            scripts.append(f'<script src="js/{js}"></script>')
    ids = ','.join(f"'{x[0]}'" for x in SECTIONS)
    scripts.append(f'<script>GG.start([{ids}]);</script>')
    for marker, value in [('/*SECTION_CSS*/', '\n'.join(css)), ('<!--TABS-->', tabs), ('<!--SECTIONS-->', '\n'.join(html)), ('<!--SCRIPTS-->', '\n'.join(scripts))]:
        assert app.count(marker) == 1, marker
        app = app.replace(marker, value)
    app = app.replace('{{REPO}}', REPO)
    return app


def redirect(sid):
    return (f'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Guitar Grimoire</title>'
            f'<meta http-equiv="refresh" content="0; url=index.html#{sid}"><script>location.replace("index.html#{sid}")</script></head>'
            f'<body><p>This page is now a section of the Guitar Grimoire: <a href="index.html#{sid}">open it</a>.</p></body></html>\n')


if __name__ == '__main__':
    if '--inline' in sys.argv:
        (ROOT / 'dist').mkdir(exist_ok=True)
        out = build(True)
        (ROOT / 'dist' / 'grimoire.html').write_text(out, encoding='utf-8')
        print(f'dist/grimoire.html {len(out.encode()):>8} bytes')
    else:
        out = build(False)
        (ROOT / 'index.html').write_text(out, encoding='utf-8')
        for name, sid in OLD.items():
            (ROOT / name).write_text(redirect(sid), encoding='utf-8')
        print(f'index.html {len(out.encode()):>8} bytes; {len(OLD)} redirects')
