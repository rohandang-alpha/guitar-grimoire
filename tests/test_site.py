"""Smoke test for the built site: every page loads without script errors, carries the shared nav,
fits a phone screen, and opens with the key, scale, guitar and tuning chosen on another page.
Also: every ▶ plays over the backing chosen in "Play over" (a chord, a drone or nothing), and the
progression auditioner adds, moves, removes, plays and transposes chords.

  python3 build.py && python3 tests/test_site.py
Needs Playwright for Python and Chrome or Chromium (set CHROME to its path if it isn't /usr/bin/google-chrome).
"""
import asyncio, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 8765
BASE = f'http://127.0.0.1:{PORT}/'
PAGES = ['index.html', 'pentatonics.html', 'modes.html', 'triads.html', 'sweeps.html', 'tapping.html', 'progressions.html']
# count the oscillators (pads, drones) and plucked notes each ▶ creates
COUNT = """
window.__osc = 0; window.__src = 0;
const _o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__osc++; return _o.apply(this, arguments); };
const _b = AudioContext.prototype.createBufferSource; AudioContext.prototype.createBufferSource = function () { window.__src++; return _b.apply(this, arguments); };
"""
PLAYS = {
    'pentatonics.html': ['button[data-play=p0]', 'button[data-play=g2]', 'button[data-play=s0]'],
    'modes.html': ['button[data-act=heroScale]', 'button[data-act=walk]', 'button[data-act=pairPlay]'],
    'triads.html': ['#playUp'],
    'sweeps.html': ['button[data-play=s0]', 'button[data-play=d3]'],
    'tapping.html': ['button[data-play=oneString]', 'button[data-play=linear]'],
}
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
                    squeeze = await pg.evaluate("(() => { const a = [...document.querySelectorAll('nav.gg-nav a')].map(x => x.getBoundingClientRect()); return a.some((r, i) => i && r.left < a[i - 1].right - 0.5); })()")
                    check(not errs and navs == 7 and cur == page and over <= 0 and not squeeze, f'{w}px {page}: errors={errs[:1]} nav={navs} current={cur} overflow={over} links overlap={squeeze}')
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
            for page in ['pentatonics.html', 'progressions.html']:
                await pg.goto(BASE + page)
                v = await pg.evaluate("[document.querySelector('#key').value, document.querySelector('#mode').value, document.querySelector('#tuning').value]")
                check(v == ['4', 'phrygian', 'e6'], f'{page} opens with the home settings: {v}')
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
            await ctx.close()
            # 5 · "Play over": every ▶ sounds over a chord, a drone or nothing, and the choice carries to the next page
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
            await ctx.add_init_script(COUNT)
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            for page, sels in PLAYS.items():
                await pg.goto(BASE + page); await pg.wait_for_timeout(300)
                for mode, want in [('chord', 7), ('drone', 4), ('none', 0)]:
                    await pg.click(f'#backing button[data-grb-mode={mode}]')
                    for sel in sels:
                        o0, s0 = await pg.evaluate('[window.__osc, window.__src]')
                        await pg.click(sel); await pg.wait_for_timeout(60)
                        o1, s1 = await pg.evaluate('[window.__osc, window.__src]')
                        ok = s1 > s0 and ((o1 - o0) == 0 if not want else (o1 - o0) >= want and (o1 - o0) % want == 0)
                        check(ok, f'{page} {sel} over {mode}: +{o1 - o0} oscillators, +{s1 - s0} notes')
                await pg.click('#backing button[data-grb-mode=chord]')
            await pg.goto(BASE + 'tapping.html'); await pg.click('#backing button[data-grb-mode=drone]')
            await pg.goto(BASE + 'triads.html')
            v = await pg.get_attribute('#backing button[data-grb-mode=drone]', 'aria-pressed')
            check(v == 'true', f'"Play over: Drone" chosen on tapping is on for triads: {v}')
            await pg.click('#backing button[data-grb-mode=chord]')
            # chord override: a fixed root and type replace the page's chord
            await pg.select_option('#backing select[data-grb=root]', '4'); await pg.select_option('#backing select[data-grb=q]', '5')
            v = await pg.inner_text('#backing .grb-now')
            check('E5' in v, f'backing override shows E5: {v}')
            check(not errs, f'no script errors while playing: {errs[:2]}')
            # 6 · the progression auditioner
            await pg.goto(BASE + 'progressions.html'); await pg.wait_for_timeout(300)
            await pg.select_option('#key', '11'); await pg.select_option('#mode', 'aeolian')
            await pg.click('#presets button[data-preset="1"]')
            names = await pg.locator('#prog .slot h3').all_inner_texts()
            check(names == ['Bm', 'G', 'A', 'Bm'], f'auditioner preset i–♭VI–♭VII–i in B minor: {names}')
            cs = await pg.locator('#prog .slot .cs').all_inner_texts()
            check(cs == ['B Aeolian', 'G Lydian', 'A Mixolydian', 'B Aeolian'], f'scales over the diatonic chords: {cs}')
            await pg.click('#moves button:has-text("Harmonic-minor V")')
            last = await pg.locator('#prog .slot .cs').last.inner_text()
            check(last.startswith('F♯ Phrygian dominant') and 'A → A♯' in last, f'the harmonic-minor V gets Phrygian dominant, A → A♯: {last}')
            await pg.locator('#prog .slot').nth(4).locator('[data-act=left]').click()
            names = await pg.locator('#prog .slot h3').all_inner_texts()
            check(names == ['Bm', 'G', 'A', 'F♯', 'Bm'], f'moved F♯ one place earlier: {names}')
            await pg.locator('#prog .slot').nth(0).locator('[data-act=del]').click()
            await pg.select_option('#key', '4')
            names = await pg.locator('#prog .slot h3').all_inner_texts()
            check(names == ['C', 'D', 'B', 'Em'], f'a new key transposes the progression: {names}')
            for style in ['strum', 'pad', 'power', 'arp']:
                await pg.click(f'#style button[data-v={style}]')
                for over in ['none', 'cscale', 'triad']:
                    await pg.select_option('#over', over)
                    s0 = await pg.evaluate('window.__src + window.__osc')
                    await pg.click('#play'); await pg.wait_for_timeout(60); await pg.click('#stop')
                    s1 = await pg.evaluate('window.__src + window.__osc')
                    check(s1 > s0, f'auditioner plays: {style} with {over}')
            check(not errs, f'no script errors in the auditioner: {errs[:2]}')
            await b.close()
    finally:
        srv.terminate()
    print('ALL SITE CHECKS PASSED' if not fails else f'{len(fails)} FAILED')
    sys.exit(1 if fails else 0)


asyncio.run(main())
