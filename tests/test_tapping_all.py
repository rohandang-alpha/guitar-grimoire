"""Every key x every scale x every tuning in the Tapping tab: each exercise renders, no fret outside 0-24,
no chord of the changes dropped. Settings are set through the app (GG.set), as the settings bar sets them.
Run after `python3 build.py`; takes a few minutes.
Needs Playwright for Python and Chrome or Chromium (CHROME=/path/to/chrome)."""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright

PAGE = (pathlib.Path(__file__).resolve().parent.parent / 'index.html').as_uri() + '#tapping'
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        errs = []
        ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(PAGE)
        await pg.wait_for_timeout(500)
        res = await pg.evaluate('''async () => {
          const G = window.GR, out = { total: 0, miss: {}, missKeys: {}, bad: [], short: {}, shortKeys: {} }, $ = s => document.querySelector('#s-tapping ' + s);
          const tunings = [['seven','b7'],['seven','a7'],['six','d6'],['six','e6'],['six','dd6'],['six','dc6'],['six','db6']];
          for (const [inst, tn] of tunings) {
            const p = { inst }; p[inst] = tn; GG.set(p);
            for (let r = 0; r < 12; r++) for (const m of G.MODES) {
              GG.set({ root: r, mode: m.id });
              out.total++;
              const nch = ($('#changes b') || { textContent: '' }).textContent.split(' – ').length;
              ['oneString', 'twoHand', 'harm', 'texture'].forEach(id => {
                const el = $(`[data-ex="${id}"]`), nl = el.querySelectorAll('.tlab').length;
                if (nl < nch) { out.short[id] = (out.short[id] || 0) + 1; (out.shortKeys[id] = out.shortKeys[id] || []).length < 4 && out.shortKeys[id].push(tn + ' ' + G.ROOTS[r].n + ' ' + m.id + ' ' + nl + '/' + nch); }
              });
              document.querySelectorAll('#s-tapping [data-ex]').forEach(el => {
                const id = el.dataset.ex;
                if (!el.querySelector('svg')) { out.miss[id] = (out.miss[id] || 0) + 1; (out.missKeys[id] = out.missKeys[id] || []).length < 6 && out.missKeys[id].push(tn + ' ' + G.ROOTS[r].n + ' ' + m.id); }
                el.querySelectorAll('.tf').forEach(t => { const v = parseInt(t.textContent.replace(/[<>]/g, ''), 10); if (!(v >= 0 && v <= 24)) out.bad.push(id + ' ' + tn + ' ' + r + ' ' + m.id + ' ' + t.textContent); });
              });
            }
          }
          return out;
        }''')
        print('combos', res['total'])
        print('misses', json.dumps(res['miss']))
        for k, v in res['missKeys'].items(): print(' ', k, v)
        print('bad frets', len(res['bad']), res['bad'][:10])
        print('dropped chords', json.dumps(res['short']))
        for k, v in res['shortKeys'].items(): print(' ', k, v)
        real = [e for e in errs if 'net::' not in e]
        print('errors', real[:10])
        await b.close()
        sys.exit(1 if res['bad'] or real else 0)

asyncio.run(main())
