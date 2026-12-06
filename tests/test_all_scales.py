"""Every scale (all 34) on every page that takes a scale: the page renders without script errors.

  Volume I     every scale x every box view, at laptop and phone widths: boxes drawn, chord row filled
  Triad Map    every scale as the home key: in-key chips, a borrow list, a drawn sheet
  Sweeps       every scale on the "Arpeggios inside a scale" card: chips listed
  Tapping      every scale: all exercises drawn (tests/test_tapping_all.py goes through every key and tuning)
  Pentatonics  every scale x every tuning: five boxes grown from the pentatonic, the formula, the hiding pentatonics
  Auditioner   every scale as the key: each in-key chord gets a scale; in the four families, the key's own notes

  python3 build.py && python3 tests/test_all_scales.py
Needs Playwright for Python and Chrome or Chromium (CHROME=/path/to/chrome).
"""
import asyncio, json, os, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
url = lambda p: (ROOT / p).as_uri()
fails = []


def check(ok, msg):
    if not ok:
        fails.append(msg)
        print('FAIL ' + msg)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        for w, h in [(1280, 900), (390, 844)]:
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))

            # Volume I: click each family tab, each scale chip, each box view
            await pg.goto(url('modes.html')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, out = { scales: 0, bad: [] };
              const wait = () => new Promise(r => setTimeout(r, 0));
              for (const m of G.MODES) {
                document.querySelector(`#famTabs button[data-fam="${m.fam}"]`).click(); await wait();
                document.querySelector(`#modeChips button[data-mode="${m.id}"]`).click(); await wait();
                out.scales++;
                const views = [...document.querySelectorAll('#viewTabs button[data-view]')].map(b => b.dataset.view);
                for (const v of views) {
                  document.querySelector(`#viewTabs button[data-view="${v}"]`).click(); await wait();
                  const figs = document.querySelectorAll('#atlas figure.fbx svg').length, chords = document.querySelectorAll('#atlas .chordrow td').length;
                  if (!figs || !chords) out.bad.push(`${m.id}/${v}: figures ${figs}, chords ${chords}`);
                }
              }
              out.nudges = document.querySelectorAll('#nudges li').length;
              return out;
            }''')
            check(r['scales'] == 34 and not r['bad'] and r['nudges'] == 21, f'{w}px modes: {r["scales"]} scales, nudges {r["nudges"]}, bad {r["bad"][:3]}')

            # Triad Map: every scale as home key
            await pg.goto(url('triads.html')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              const md = document.querySelector('#mode');
              for (const m of G.MODES) {
                md.value = m.id; md.dispatchEvent(new Event('change'));
                await new Promise(r => setTimeout(r, 0));
                const chips = document.querySelectorAll('#inKey button').length, sheet = document.querySelectorAll('#sheet svg').length;
                if (!chips || !sheet) bad.push(`${m.id}: chips ${chips}, sheets ${sheet}`);
              }
              return bad;
            }''')
            check(not r, f'{w}px triads: {r[:3]}')

            # Sweeps: scale card
            await pg.goto(url('sweeps.html')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              const box = document.querySelector('#scaleBox'); if (box) box.open = true;
              const sm = document.querySelector('#sMode');
              for (const m of G.MODES) {
                sm.value = m.id; sm.dispatchEvent(new Event('change'));
                await new Promise(r => setTimeout(r, 0));
                const chips = document.querySelectorAll('#sChips button').length;
                if (!chips) bad.push(m.id);
              }
              return bad;
            }''')
            check(not r, f'{w}px sweeps scale card empty for: {r[:5]}')

            # Tapping: every scale, default key and tuning
            await pg.goto(url('tapping.html')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              const md = document.querySelector('#mode');
              for (const m of G.MODES) {
                md.value = m.id; md.dispatchEvent(new Event('change'));
                await new Promise(r => setTimeout(r, 0));
                document.querySelectorAll('[data-ex]').forEach(el => { if (!el.querySelector('svg')) bad.push(m.id + '/' + el.dataset.ex); });
              }
              return bad;
            }''')
            check(not r, f'{w}px tapping: {r[:5]}')

            # Pentatonics: every scale on every tuning
            await pg.goto(url('pentatonics.html')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              const md = document.querySelector('#mode'), tn = document.querySelector('#tuning');
              for (const inst of ['six', 'seven']) {
                document.querySelector(`#inst button[data-v="${inst}"]`).click(); await new Promise(r => setTimeout(r, 0));
                for (const t of [...document.querySelectorAll('#tuning option')].map(o => o.value)) {
                  const tn2 = document.querySelector('#tuning'); tn2.value = t; tn2.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 0));
                  for (const m of G.MODES) {
                    const md2 = document.querySelector('#mode'); md2.value = m.id; md2.dispatchEvent(new Event('change'));
                    await new Promise(r => setTimeout(r, 0));
                    const cards = document.querySelectorAll('#growCards .bx').length, dots = [...document.querySelectorAll('#growCards .bx svg')].map(x => x.querySelectorAll('.dt').length);
                    const pills = document.querySelectorAll('#formula .pill').length, subs = document.querySelectorAll('#subs .sbx').length + document.querySelectorAll('#subs .cap').length;
                    const boxes = document.querySelectorAll('#pentCards .bx').length, roots = document.querySelectorAll('#rootNeck .dt.r').length;
                    if (cards !== 5 || dots.some(n => n < 10) || pills !== m.deg.length || !subs || boxes !== 5 || roots < 6) bad.push(`${t}/${m.id}: cards ${cards} dots ${dots} pills ${pills} subs ${subs} boxes ${boxes} roots ${roots}`);
                  }
                }
              }
              return bad;
            }''')
            check(not r, f'{w}px pentatonics: {r[:3]}')

            # Auditioner: every scale as the key; each in-key chord gets a scale, with no changes in the four families
            await pg.goto(url('progressions.html')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              for (const m of G.MODES) {
                const md = document.querySelector('#mode'); md.value = m.id; md.dispatchEvent(new Event('change'));
                await new Promise(r => setTimeout(r, 0));
                const clr = document.querySelector('#presets [data-preset="clear"]'); if (clr) clr.click();
                const chips = [...document.querySelectorAll('#inKey button')];
                chips.forEach(c => c.click());
                const cs = [...document.querySelectorAll('#prog .slot .cs')];
                if (!chips.length || cs.length !== chips.length) { bad.push(`${m.id}: ${chips.length} chips, ${cs.length} slots`); continue; }
                cs.forEach((x, i) => {
                  if (m.fam !== 'ex' && (x.textContent === 'no single scale' || x.querySelector('b'))) bad.push(`${m.id} chord ${i + 1}: ${x.textContent}`);
                });
              }
              return bad;
            }''')
            check(not r, f'{w}px auditioner: {r[:4]}')
            real = [e for e in errs if 'net::' not in e]
            check(not real, f'{w}px script errors: {real[:3]}')
            await ctx.close()
        await b.close()
    print('ALL SCALE CHECKS PASSED' if not fails else f'{len(fails)} FAILED')
    sys.exit(1 if fails else 0)


asyncio.run(main())
