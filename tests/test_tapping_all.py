"""Every key x every scale x every tuning on the tapping page: each exercise renders, no fret outside 0-24,
no chord of the changes dropped. Run after `python3 build.py`; takes a few minutes.
Needs Playwright for Python and Chrome or Chromium (CHROME=/path/to/chrome)."""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright

PAGE = (pathlib.Path(__file__).resolve().parent.parent / 'tapping.html').as_uri()
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

EXS = ['oneString', 'linear', 'martone', 'sweepTap', 'skip', 'twoHand', 'mirror', 'harm', 'texture']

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
        # every key x every scale x every tuning: count exercises that do not fit
        res = await pg.evaluate('''async () => {
          const G = window.GR, out = { total: 0, miss: {}, missKeys: {}, bad: [], short: {}, shortKeys: {} };
          const tunings = [['seven','b7'],['seven','a7'],['six','d6'],['six','e6'],['six','dd6'],['six','dc6'],['six','db6']];
          const key = document.querySelector('#key'), mode = document.querySelector('#mode');
          for (const [inst, tn] of tunings) {
            const ib = document.querySelector(`#inst button[data-v="${inst}"]`); if (ib.getAttribute('aria-pressed') !== 'true') ib.click();
            const ts = document.querySelector('#tuning'); ts.value = tn; ts.dispatchEvent(new Event('change'));
            for (let r = 0; r < 12; r++) for (const m of G.MODES) {
              const k = document.querySelector('#key'); k.value = String(r); k.dispatchEvent(new Event('change'));
              const md = document.querySelector('#mode'); md.value = m.id; md.dispatchEvent(new Event('change'));
              out.total++;
              const nch = (document.querySelector('#changes b') || { textContent: '' }).textContent.split(' – ').length;
              ['oneString', 'twoHand', 'harm', 'texture'].forEach(id => {
                const el = document.querySelector(`[data-ex="${id}"]`), nl = el.querySelectorAll('.tlab').length;
                if (nl < nch) { out.short[id] = (out.short[id] || 0) + 1; (out.shortKeys[id] = out.shortKeys[id] || []).length < 4 && out.shortKeys[id].push(tn + ' ' + G.ROOTS[r].n + ' ' + m.id + ' ' + nl + '/' + nch); }
              });
              document.querySelectorAll('[data-ex]').forEach(el => {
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
        print('errors', [e for e in errs if 'net::' not in e][:10])
        await b.close()

asyncio.run(main())
