"""Every scale (all 34) in every tab that takes a scale: the tab renders without script errors.
The scale, key, guitar and tuning are set through the app (GG.set), the way the settings bar sets them.

  Modes        every scale x every box view, at laptop and phone widths: boxes drawn, chord row filled
  Triads       every scale as the home key: in-key chips, a drawn sheet
  Arpeggios    every scale: "Arpeggios inside the scale" chips listed, and each system draws the home chord
  Sequences    every scale x every box type: boxes, tab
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
url = lambda tab: (ROOT / 'index.html').as_uri() + '#' + tab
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
            await pg.goto(url('modes')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, out = { scales: 0, bad: [] }, $ = s => document.querySelector('#s-modes ' + s), $$ = s => document.querySelectorAll('#s-modes ' + s);
              const wait = () => new Promise(r => setTimeout(r, 0));
              for (const m of G.MODES) {
                $(`#famTabs button[data-fam="${m.fam}"]`).click(); await wait();
                $(`#modeChips button[data-mode="${m.id}"]`).click(); await wait();
                if (document.querySelector('#gMode').value !== m.id) out.bad.push(`${m.id}: not the app's scale`);
                out.scales++;
                const views = [...$$('#viewTabs button[data-view]')].map(b => b.dataset.view);
                for (const v of views) {
                  $(`#viewTabs button[data-view="${v}"]`).click(); await wait();
                  const figs = $$('#atlas figure.fbx svg').length, chords = $$('#atlas .chordrow td').length;
                  if (!figs || !chords) out.bad.push(`${m.id}/${v}: figures ${figs}, chords ${chords}`);
                }
              }
              out.nudges = $$('#nudges li').length;
              return out;
            }''')
            check(r['scales'] == 34 and not r['bad'] and r['nudges'] == 21, f'{w}px modes: {r["scales"]} scales, nudges {r["nudges"]}, bad {r["bad"][:3]}')

            # Triad Map: every scale as home key
            await pg.goto(url('triads')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              for (const m of G.MODES) {
                GG.set({ mode: m.id });
                await new Promise(r => setTimeout(r, 0));
                const chips = document.querySelectorAll('#s-triads #inKey button').length, sheet = document.querySelectorAll('#s-triads #sheet svg').length;
                if (!chips || !sheet) bad.push(`${m.id}: chips ${chips}, sheets ${sheet}`);
              }
              return bad;
            }''')
            check(not r, f'{w}px triads: {r[:3]}')

            # Arpeggios: the scale's arpeggios, and every system on the scale's home chord
            await pg.goto(url('arpeggios')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [], $ = s => document.querySelector('#s-arpeggios ' + s), $$ = s => document.querySelectorAll('#s-arpeggios ' + s);
              for (const m of G.MODES) {
                GG.set({ mode: m.id });
                await new Promise(r => setTimeout(r, 0));
                const chips = $$('#sChips button').length;
                if (!chips) bad.push(m.id + ': no arpeggios in the scale');
                for (const sy of ['pos', 'inv', 'skip', 'spread']) {
                  $(`#sys button[data-sys="${sy}"]`).click();
                  if (!$$('#sysCards article').length) bad.push(`${m.id}/${sy}: no shapes`);
                }
                $('#sys button[data-sys="sweep"]').click();
              }
              return bad;
            }''')
            check(not r, f'{w}px arpeggios: {r[:5]}')

            # Sequences: every scale x every box type
            await pg.goto(url('sequences')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [], $ = s => document.querySelector('#s-sequences ' + s), $$ = s => document.querySelectorAll('#s-sequences ' + s);
              for (const m of G.MODES) {
                GG.set({ mode: m.id });
                for (const sy of ['pent', 'caged', 'nps']) {
                  $(`#system button[data-v="${sy}"]`).click();
                  const pos = $$('#sqPos button').length, rows = $$('#tab svg').length, dots = $$('#box .dt').length;
                  if (pos < 5 || !rows || dots < 10) bad.push(`${m.id}/${sy}: positions ${pos}, tab rows ${rows}, dots ${dots}`);
                }
              }
              return bad;
            }''')
            check(not r, f'{w}px sequences: {r[:5]}')

            # Tapping: every scale, default key and tuning
            await pg.goto(url('tapping')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [];
              for (const m of G.MODES) {
                GG.set({ mode: m.id });
                await new Promise(r => setTimeout(r, 0));
                document.querySelectorAll('#s-tapping [data-ex]').forEach(el => { if (!el.querySelector('svg')) bad.push(m.id + '/' + el.dataset.ex); });
              }
              return bad;
            }''')
            check(not r, f'{w}px tapping: {r[:5]}')

            # Pentatonics: every scale on every tuning
            await pg.goto(url('pentatonics')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [], $$ = s => document.querySelectorAll('#s-pentatonics ' + s);
              for (const [inst, t] of [['six', 'd6'], ['six', 'e6'], ['six', 'dd6'], ['six', 'dc6'], ['six', 'db6'], ['seven', 'b7'], ['seven', 'a7']]) {
                const p = { inst }; p[inst] = t; GG.set(p);
                for (const m of G.MODES) {
                    GG.set({ mode: m.id });
                    await new Promise(r => setTimeout(r, 0));
                    const cards = $$('#growCards .bx').length, dots = [...$$('#growCards .bx svg')].map(x => x.querySelectorAll('.dt').length);
                    const pills = $$('#formula .pill').length, subs = $$('#subs .sbx').length + $$('#subs .cap').length;
                    const boxes = $$('#pentCards .bx').length, roots = $$('#rootNeck .dt.r').length;
                    if (cards !== 5 || dots.some(n => n < 10) || pills !== m.deg.length || !subs || boxes !== 5 || roots < 6) bad.push(`${t}/${m.id}: cards ${cards} dots ${dots} pills ${pills} subs ${subs} boxes ${boxes} roots ${roots}`);
                }
              }
              return bad;
            }''')
            check(not r, f'{w}px pentatonics: {r[:3]}')

            # Auditioner: every scale as the key; each in-key chord gets a scale, with no changes in the four families
            await pg.goto(url('auditioner')); await pg.wait_for_timeout(500)
            r = await pg.evaluate('''async () => {
              const G = window.GR, bad = [], $ = s => document.querySelector('#s-auditioner ' + s), $$ = s => document.querySelectorAll('#s-auditioner ' + s);
              for (const m of G.MODES) {
                GG.set({ mode: m.id });
                await new Promise(r => setTimeout(r, 0));
                const clr = $('#presets [data-preset="clear"]'); if (clr) clr.click();
                const chips = [...$$('#auInKey button')];
                chips.forEach(c => c.click());
                const cs = [...$$('#prog .slot .cs')];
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
