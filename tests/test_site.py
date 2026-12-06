"""Smoke test for the built site: every page loads without script errors, carries the shared nav,
fits a phone screen, and opens with the key, scale, guitar and tuning chosen on another page.

  python3 build.py && python3 tests/test_site.py
Needs Playwright for Python and Chrome or Chromium (set CHROME to its path if it isn't /usr/bin/google-chrome).
"""
import asyncio, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 8765
BASE = f'http://127.0.0.1:{PORT}/'
PAGES = ['index.html', 'modes.html', 'triads.html', 'sweeps.html', 'tapping.html']
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
fails = []


def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
            # 1 · every page, laptop and phone: no script errors, one nav with the current page marked, no sideways scroll
            for w, h in [(1280, 900), (390, 844)]:
                ctx = await b.new_context(viewport={'width': w, 'height': h})
                for page in PAGES:
                    pg = await ctx.new_page()
                    errs = []
                    pg.on('pageerror', lambda e, errs=errs: errs.append(str(e)))
                    await pg.goto(BASE + page)
                    await pg.wait_for_timeout(400)
                    navs = await pg.locator('nav.gg-nav a').count()
                    cur = await pg.locator('nav.gg-nav a[aria-current="page"]').get_attribute('href')
                    over = await pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                    check(not errs and navs == 5 and cur == page and over <= 0, f'{w}px {page}: errors={errs[:1]} nav={navs} current={cur} overflow={over}')
                    await pg.close()
                await ctx.close()
            # 2 · settings chosen on the home page reach every volume
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
            pg = await ctx.new_page()
            await pg.goto(BASE + 'index.html')
            await pg.select_option('#key', '4')
            await pg.select_option('#mode', 'phrygian')
            await pg.click('#inst button[data-v="six"]')
            await pg.select_option('#tuning', 'e6')
            await pg.goto(BASE + 'tapping.html')
            v = await pg.evaluate("[document.querySelector('#key').value, document.querySelector('#mode').value, document.querySelector('#tuning').value, document.querySelector('#inst button[data-v=six]').getAttribute('aria-pressed')]")
            check(v == ['4', 'phrygian', 'e6', 'true'], f'tapping opens with the home settings: {v}')
            await pg.goto(BASE + 'triads.html')
            v = await pg.evaluate("[document.querySelector('#key').value, document.querySelector('#mode').value, document.querySelector('#tuning').value]")
            check(v == ['4', 'phrygian', 'e6'], f'triads opens with the home settings: {v}')
            await pg.goto(BASE + 'sweeps.html')
            v = await pg.evaluate("[document.querySelector('#sKey').value, document.querySelector('#sMode').value, document.querySelector('#tuning').value]")
            check(v == ['4', 'phrygian', 'e6'], f'sweeps scale card opens with the home settings: {v}')
            await pg.goto(BASE + 'modes.html')
            v = await pg.evaluate("[document.querySelector('#setKey').value, !!document.querySelector('#modeChips button[data-mode=phrygian][aria-pressed=true]'), document.querySelector('#setSix button[aria-pressed=true]').dataset.v]")
            check(v == ['4', True, 'e6'], f'modes opens with the home settings: {v}')
            # 3 · a change made on one volume reaches the others
            await pg.goto(BASE + 'tapping.html')
            await pg.select_option('#key', '9')
            await pg.goto(BASE + 'modes.html')
            v = await pg.evaluate("document.querySelector('#setKey').value")
            check(v == '9', f'key changed on tapping shows on modes: {v}')
            # 4 · a tuning Volume I doesn't offer leaves its own choice alone and is not overwritten by it
            await pg.goto(BASE + 'index.html')
            await pg.select_option('#tuning', 'dd6')
            await pg.goto(BASE + 'modes.html')
            await pg.click('#modeChips button[data-mode]:not([aria-pressed=true])')
            await pg.goto(BASE + 'triads.html')
            v = await pg.evaluate("document.querySelector('#tuning').value")
            check(v == 'dd6', f'Drop D survives a visit to modes: {v}')
            await b.close()
    finally:
        srv.terminate()
    print('ALL SITE CHECKS PASSED' if not fails else f'{len(fails)} FAILED')
    sys.exit(1 if fails else 0)


asyncio.run(main())
