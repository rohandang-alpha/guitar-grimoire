"""Smoke test for the app (index.html): one page, ten tabs, one settings bar, one transport.

  1  every tab, laptop and phone: no script errors, the tab marked current, only its section shown, nothing wider
     than the screen, tab links not overlapping
  2  the settings bar drives every tab: key, scale, guitar and tuning chosen once show up in each section,
     and survive a reload; Modes draws every tuning, Drop D included; the ladder and a scale picked in the
     Modes atlas both set the app's scale, and a family tab only browses
  3  links between tabs carry their context: a chord from Triads into the Auditioner and Arpeggios, an arpeggio
     to Triads, the atlas to Arpeggios with the scale's arpeggios open; chapter hashes that moved (#genres,
     #passer) open their study; #study-<id> opens a study; the old page names redirect to their tab
  4  "Play over": every ▶ in every tab sounds over a chord (7 oscillators a chord), a drone (4), nothing, or
     your loop; ■ Stop in the tab bar silences what is playing; a loop stops when another tab plays
  5  the Auditioner: typed chords, presets, undo, the three ways of listening (same notes over in-key chords,
     A against A♯ over F♯7 in B Dorian, pitch axis over a held root), moves, transposition, colour chords,
     every backing style
  7  Studies: every study opens; its chords play; "Open in the Auditioner" loads them
  6  Arpeggios: every system draws its shapes and plays; Sequences: every pattern and box draws tab and plays

  python3 build.py && python3 tests/test_app.py
Needs Playwright for Python and Chrome or Chromium (set CHROME to its path if it isn't /usr/bin/google-chrome).
"""
import asyncio, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 8765
BASE = f'http://127.0.0.1:{PORT}/'
TABS = ['start', 'pentatonics', 'modes', 'triads', 'arpeggios', 'sequences', 'tapping', 'auditioner', 'studies', 'about']
COUNT = """
window.__osc = 0; window.__src = 0;
const _o = AudioContext.prototype.createOscillator; AudioContext.prototype.createOscillator = function () { window.__osc++; return _o.apply(this, arguments); };
const _b = AudioContext.prototype.createBufferSource; AudioContext.prototype.createBufferSource = function () { window.__src++; return _b.apply(this, arguments); };
"""
PLAYS = {
    'pentatonics': ['button[data-play=p0]', 'button[data-play=g2]', 'button[data-play=s0]'],
    'modes': ['button[data-act=heroScale]', 'button[data-act=pairPlay]'],
    'triads': ['#playUp'],
    'arpeggios': ['button[data-play=s0]', 'button[data-play=d3]'],
    'sequences': ['#sqPlay'],
    'tapping': ['button[data-play=oneString]', 'button[data-play=linear]'],
}
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
fails = []


def check(ok, msg):
    print(('ok   ' if ok else 'FAIL ') + msg)
    if not ok:
        fails.append(msg)


async def tab(pg, name):
    await pg.evaluate(f"location.hash = '{name}'")
    await pg.wait_for_timeout(250)


async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
            # 1 · every tab at laptop and phone width
            for w, h in [(1280, 900), (390, 844)]:
                ctx = await b.new_context(viewport={'width': w, 'height': h})
                pg = await ctx.new_page()
                errs = []
                pg.on('pageerror', lambda e, errs=errs: errs.append(str(e)))
                await pg.goto(BASE + 'index.html'); await pg.wait_for_timeout(400)
                ntabs = await pg.locator('.app-tabs a').count()
                check(ntabs == 10, f'{w}px: {ntabs} tabs')
                for t in TABS:
                    await tab(pg, t)
                    cur = await pg.locator('.app-tabs a[aria-current="page"]').get_attribute('data-tab')
                    shown = await pg.evaluate("[...document.querySelectorAll('.sec')].filter(s => !s.hidden).map(s => s.dataset.sec)")
                    over = await pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                    squeeze = await pg.evaluate("(() => { const a = [...document.querySelectorAll('.app-tabs a')].map(x => x.getBoundingClientRect()); return a.some((r, i) => i && r.left < a[i - 1].right - 0.5); })()")
                    tall = await pg.evaluate(f"document.getElementById('s-{t}').offsetHeight")
                    check(not errs and cur == t and shown == [t] and over <= 0 and not squeeze and tall > 400,
                          f'{w}px {t}: errors={errs[:1]} current={cur} shown={shown} overflow={over} overlap={squeeze} height={tall}')
                ids = await pg.evaluate("(() => { const a = [...document.querySelectorAll('[id]')].map(e => e.id); return a.filter((x, i) => a.indexOf(x) !== i); })()")
                check(not ids, f'{w}px: every id unique: {ids[:5]}')
                await ctx.close()

            # 2 · the settings bar drives every tab
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(BASE + 'index.html#start'); await pg.wait_for_timeout(400)
            await pg.select_option('#gKey', '4')
            await pg.select_option('#gMode', 'phrygian')
            await pg.click('#gInst button[data-v="six"]')
            await pg.select_option('#gTun', 'e6')
            v = await pg.inner_text('#s-start #now')
            check('E Phrygian' in v and '6-string E standard' in v, f'start shows the settings: {v}')
            want = {
                'pentatonics': ('#s-pentatonics .main', 'E Phrygian'),
                'triads': ('#s-triads #inKeyH', 'In E Phrygian'),
                'arpeggios': ('#s-arpeggios #sTitle', 'Arpeggios inside E Phrygian'),
                'sequences': ('#s-sequences #what', 'E Phrygian'),
                'tapping': ('#s-tapping #changes', 'E Phrygian'),
                'auditioner': ('#s-auditioner #auInKeyH', 'E Phrygian'),
            }
            for t, (sel, txt) in want.items():
                await tab(pg, t)
                got = ' '.join(await pg.locator(sel).all_inner_texts())
                check(txt in got, f'{t} follows the settings bar: {got[:80]!r}')
            await tab(pg, 'modes')
            v = await pg.evaluate("[!!document.querySelector('#s-modes #modeChips button[data-mode=phrygian][aria-pressed=true]'), document.querySelector('#s-modes #heroInst').textContent, document.querySelector('#s-modes #mName').textContent]")
            check(v[0] and 'E standard' in v[1] and v[2] == 'E Phrygian', f'modes follows the settings bar: {v}')
            # every tuning in Modes, Drop D and Drop B included
            for tn in ['dd6', 'db6']:
                await pg.select_option('#gTun', tn)
                v = await pg.inner_text('#s-modes #heroInst')
                check(('Drop D' if tn == 'dd6' else 'Drop B') in v, f'modes draws {tn}: {v}')
            # one active scale: the ladder and the atlas both set it; a family tab only browses
            await pg.click('#s-modes [data-act=darker]'); await pg.wait_for_timeout(100)
            v = await pg.evaluate("[document.querySelector('#gMode').value, document.querySelector('#s-modes #rungName').textContent]")
            check(v == ['locrian', 'E Locrian'], f'the ladder sets the scale for every tab: {v}')
            await pg.click('#s-modes #famTabs button[data-fam="hm"]')
            v = await pg.evaluate("document.querySelector('#gMode').value")
            check(v == 'locrian', f'a family tab only browses: {v}')
            await pg.click('#s-modes #modeChips button[data-mode="phrygian-dominant"]')
            v = await pg.evaluate("document.querySelector('#gMode').value")
            check(v == 'phrygian-dominant', f'the atlas sets the scale for every tab: {v}')
            await pg.reload(); await pg.wait_for_timeout(400)
            v = await pg.evaluate("[document.querySelector('#gKey').value, document.querySelector('#gMode').value, document.querySelector('#gTun').value, location.hash]")
            check(v == ['4', 'phrygian-dominant', 'db6', '#modes'], f'settings and tab survive a reload: {v}')
            await pg.evaluate("GG.set({ root: 11, mode: 'aeolian', inst: 'seven', seven: 'b7' })")

            # 3 · links between tabs carry their context
            await tab(pg, 'triads')
            await pg.click('#s-triads #inKey button[data-d="8"]')     # G, the ♭VI of B minor
            await pg.click('#s-triads #triLinks [data-go=auditioner]')
            await pg.wait_for_timeout(300)
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            here = await pg.evaluate('location.hash')
            check(here == '#auditioner' and names and names[-1] == 'G', f'triads → auditioner adds G: {here} {names}')
            await tab(pg, 'triads')
            await pg.click('#s-triads #triLinks [data-go=arpeggios]')
            await pg.wait_for_timeout(300)
            v = await pg.inner_text('#s-arpeggios #arCName')
            check(v == 'G', f'triads → arpeggios shows G: {v}')
            await pg.click('#s-arpeggios #qSev button[data-q=min7]')
            await pg.click('#s-arpeggios #arpLinks [data-go=triads]')
            await pg.wait_for_timeout(300)
            v = await pg.inner_text('#s-triads #cName')
            check(v == 'Gm', f'arpeggios Gm7 → triads shows the Gm triad: {v}')
            await tab(pg, 'modes')
            await pg.click('#s-modes #mLinks [data-go=arpeggios]')
            await pg.wait_for_timeout(300)
            v = await pg.evaluate("[location.hash, document.querySelector('#s-arpeggios #scaleBox').open, document.querySelectorAll('#s-arpeggios #sChips button').length]")
            check(v[0] == '#arpeggios' and v[1] and v[2] > 10, f'modes atlas → arpeggios inside the scale: {v}')
            for h, sid in [('genres', 'viva-la-vida'), ('passer', 'passer'), ('study-govan', 'govan')]:
                await pg.goto(BASE + 'index.html#' + h); await pg.wait_for_timeout(500)
                v = await pg.evaluate("[!document.getElementById('s-studies').hidden, (document.querySelector('#s-studies .stlist button[aria-current=true]') || {}).dataset]")
                check(v[0] and v[1] and v[1].get('study') == sid, f'#{h} opens the {sid} study: {v}')
            for old, sec in [('modes.html', 'modes'), ('sweeps.html', 'arpeggios'), ('progressions.html', 'auditioner')]:
                await pg.goto(BASE + old); await pg.wait_for_timeout(500)
                v = await pg.evaluate('[location.pathname, location.hash]')
                check(v[0].endswith('index.html') and v[1] == '#' + sec, f'{old} redirects to the {sec} tab: {v}')
            check(not errs, f'no script errors: {errs[:2]}')
            await ctx.close()

            # 4 · Play over: every ▶ over a chord, a drone or nothing; ■ Stop
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
            await ctx.add_init_script(COUNT)
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(BASE + 'index.html#start'); await pg.wait_for_timeout(400)
            for t, sels in PLAYS.items():
                await tab(pg, t)
                for mode, want_n in [('chord', 7), ('drone', 4), ('none', 0), ('loop', -1)]:
                    await pg.click(f'#gBack button[data-grb-mode={mode}]')
                    for sel in sels:
                        o0, s0 = await pg.evaluate('[window.__osc, window.__src]')
                        await pg.click(f'#s-{t} {sel}'); await pg.wait_for_timeout(60)
                        o1, s1 = await pg.evaluate('[window.__osc, window.__src]')
                        ok = s1 > s0 and (True if want_n < 0 else (o1 - o0) == 0 if not want_n else (o1 - o0) >= want_n and (o1 - o0) % want_n == 0)
                        check(ok, f'{t} {sel} over {mode}: +{o1 - o0} oscillators, +{s1 - s0} notes')
                await pg.click('#gBack button[data-grb-mode=chord]')
            # ■ Stop: nothing is left sounding
            await tab(pg, 'sequences')
            await pg.click('#s-sequences #sqPlay'); await pg.wait_for_timeout(100)
            await pg.click('#gStop'); await pg.wait_for_timeout(100)
            await pg.click('#gBack button[data-grb-mode=chord]')
            v = await pg.evaluate("(() => { const I = GRB.io(); return I ? I.ctx.state : 'none'; })()")
            check(v in ('running', 'suspended'), f'audio context alive after stop: {v}')
            # the chord override in the settings bar
            await pg.select_option('#gBack select[data-grb=root]', '4'); await pg.select_option('#gBack select[data-grb=q]', '5')
            v = await pg.inner_text('#gBack .grb-now')
            check('E5' in v, f'backing override shows E5: {v}')
            await pg.select_option('#gBack select[data-grb=root]', '-1'); await pg.select_option('#gBack select[data-grb=q]', 'auto')
            check(not errs, f'no script errors while playing: {errs[:2]}')

            # 5 · the Auditioner
            await tab(pg, 'auditioner')
            await pg.evaluate("GG.set({ root: 11, mode: 'aeolian' })")
            await pg.click('#s-auditioner #presets button[data-preset="1"]')
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            check(names == ['Bm', 'G', 'A', 'Bm'], f'auditioner preset i–♭VI–♭VII–i in B minor: {names}')
            await pg.click('#s-auditioner #listen button[data-v=one]')
            cs = await pg.locator('#s-auditioner #prog .slot .cs').all_inner_texts()
            check(cs == ['in B Aeolian', 'has the tell: G', 'in B Aeolian', 'in B Aeolian'], f'one mode: the cards say what each chord does in B Aeolian: {cs}')
            await pg.click('#s-auditioner #listen button[data-v=follow]')
            cs = await pg.locator('#s-auditioner #prog .slot .cs').all_inner_texts()
            check(cs == ['B Aeolian · same notes', 'G Lydian · same notes', 'A Mixolydian · same notes', 'B Aeolian · same notes'], f'follow the chords: in-key chords keep the same notes: {cs}')
            await pg.click('#s-auditioner #moves button:has-text("Harmonic-minor V")')
            last = await pg.locator('#s-auditioner #prog .slot .cs').last.inner_text()
            check(last.startswith('F♯ Phrygian dominant') and 'A → A♯' in last, f'the harmonic-minor V gets Phrygian dominant, A → A♯: {last}')
            await pg.locator('#s-auditioner #prog .slot').nth(4).click()
            await pg.click('#s-auditioner #slotBar [data-act=left]')
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            check(names == ['Bm', 'G', 'A', 'F♯', 'Bm'], f'moved F♯ one place earlier: {names}')
            await pg.locator('#s-auditioner #prog .slot').nth(0).click()
            await pg.click('#s-auditioner #slotBar [data-act=del]')
            await pg.click('#s-auditioner #undo')
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            check(names == ['Bm', 'G', 'A', 'F♯', 'Bm'], f'undo brings the chord back: {names}')
            await pg.locator('#s-auditioner #prog .slot').nth(0).click()
            await pg.click('#s-auditioner #slotBar [data-act=del]')
            await pg.select_option('#gKey', '4')
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            check(names == ['C', 'D', 'B', 'Em'], f'a new key transposes the progression: {names}')
            col = await pg.locator('#s-auditioner #colour button').all_inner_texts()
            check(any(x.startswith('Em9') for x in col) and any(x.startswith('Cmaj7♯11') for x in col), f'colour chords in E minor include Em9 and Cmaj7♯11: {len(col)} chips')
            await pg.click('#s-auditioner #colour button:has-text("Em9")')
            v = await pg.locator('#s-auditioner #prog .slot h3').last.inner_text()
            check(v == 'Em9', f'a colour chord joins the progression: {v}')
            # typed chords, and what the line plays in each way of listening
            await pg.evaluate("GG.set({ root: 11, mode: 'dorian' })")
            await pg.fill('#s-auditioner #typeIn', 'Bm7 E7 F#7')
            await pg.click('#s-auditioner #typeForm button[type=submit]')
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            check(names == ['Bm7', 'E7', 'F♯7'], f'typed chords: {names}')
            await pg.fill('#s-auditioner #typeIn', 'Bm7 Xq9')
            await pg.click('#s-auditioner #typeForm button[type=submit]')
            v = await pg.inner_text('#s-auditioner #typeErr')
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            check('Xq9' in v and names == ['Bm7', 'E7', 'F♯7'], f'an unknown chord is reported and nothing changes: {v!r} {names}')
            await pg.evaluate("() => { window.__rec = []; const o = GRB.pluck; GRB.pluck = function (m) { window.__rec.push(m); return o.apply(this, arguments); }; }")
            got = {}
            for lis in ['one', 'follow']:
                await pg.click(f'#s-auditioner #listen button[data-v={lis}]')
                await pg.evaluate('window.__rec.length = 0')
                await pg.click('#s-auditioner #play'); await pg.wait_for_timeout(200); await pg.click('#s-auditioner #stop')
                got[lis] = await pg.evaluate("window.__rec.slice(16, 24).map(m => m % 12)")
            check(9 in got['one'] and 10 not in got['one'] and 10 in got['follow'] and 9 not in got['follow'], f'over F♯7 in B Dorian: A in one mode, A♯ following the chords: {got}')
            await pg.evaluate("GG.set({ root: 11, mode: 'aeolian' })")
            await pg.fill('#s-auditioner #typeIn', 'G/B E/B')
            await pg.click('#s-auditioner #typeForm button[type=submit]')
            await pg.click('#s-auditioner #listen button[data-v=axis]')
            cs = await pg.locator('#s-auditioner #prog .slot .cs').all_inner_texts()
            check(cs == ['B Aeolian · same notes', 'B Dorian · G → G♯'], f'pitch axis over B: {cs}')
            await pg.click('#s-auditioner #listen button[data-v=follow]')
            for style in ['strum', 'pad', 'tremolo', 'arp', 'power']:
                await pg.select_option('#s-auditioner #style', style)
                for line in ['none', 'scale', 'triad']:
                    await pg.select_option('#s-auditioner #line', line)
                    s0 = await pg.evaluate('window.__src + window.__osc')
                    await pg.click('#s-auditioner #play'); await pg.wait_for_timeout(60); await pg.click('#s-auditioner #stop')
                    s1 = await pg.evaluate('window.__src + window.__osc')
                    check(s1 > s0, f'auditioner plays: {style} with {line}')
            # one transport: the loop keeps going across tabs, and stops when another tab plays
            await pg.click('#s-auditioner #play'); await pg.wait_for_timeout(100)
            await tab(pg, 'sequences')
            v1 = await pg.evaluate('[GRL.playing(), document.querySelector("#gStop").textContent]')
            await pg.click('#s-sequences #sqPlay'); await pg.wait_for_timeout(100)
            v2 = await pg.evaluate('GRL.playing()')
            check(v1[0] and 'Your loop' in v1[1] and not v2, f'the loop survives a tab change, is named by Stop, and stops when another tab plays: {v1} {v2}')
            await pg.click('#gStop')
            check(not errs, f'no script errors in the auditioner: {errs[:2]}')

            # 6 · Arpeggios systems and Sequences
            await pg.evaluate("GG.set({ root: 9, mode: 'aeolian' })")
            await tab(pg, 'arpeggios')
            for q in ['min', 'min7']:
                await pg.click(f'#s-arpeggios button[data-q={q}]:not([data-pc])')
                for sy, n in [('pos', 5), ('inv', 3 if q == 'min' else 4), ('skip', 3 if q == 'min' else 4), ('spread', 3)]:
                    await pg.click(f'#s-arpeggios #sys button[data-sys={sy}]')
                    cards = await pg.locator('#s-arpeggios #sysCards article').count()
                    drills = await pg.locator('#s-arpeggios #sysDrills article').count()
                    s0 = await pg.evaluate('window.__src')
                    await pg.click('#s-arpeggios #sysCards button[data-play=y0]'); await pg.wait_for_timeout(50)
                    s1 = await pg.evaluate('window.__src')
                    check(cards == n and drills >= 1 and s1 > s0, f'arpeggios {q} {sy}: {cards} cards, {drills} drills, plays +{s1 - s0}')
            await pg.click('#s-arpeggios #sys button[data-sys=sweep]')
            await tab(pg, 'sequences')
            for sy in ['pent', 'caged', 'nps']:
                await pg.click(f'#s-sequences #system button[data-v={sy}]')
                for pat in ['g3', 'g4', 'g6', 'i3', 'i6']:
                    await pg.click(f'#s-sequences #pat button[data-v={pat}]')
                    for d in ['up', 'down', 'both']:
                        await pg.click(f'#s-sequences #dir button[data-v={d}]')
                        rows = await pg.locator('#s-sequences #tab svg').count()
                        frets = await pg.locator('#s-sequences #tab .tf').count()
                        ok_ = rows >= 1 and frets >= 10
                        if not ok_ or (pat, d) == ('g4', 'up'):
                            check(ok_, f'sequences {sy} {pat} {d}: {rows} tab rows, {frets} notes')
            s0 = await pg.evaluate('window.__src')
            await pg.click('#s-sequences #sqPlay'); await pg.wait_for_timeout(60)
            s1 = await pg.evaluate('window.__src')
            check(s1 - s0 > 20, f'sequences plays the whole line: +{s1 - s0} notes')
            check(not errs, f'no script errors in arpeggios and sequences: {errs[:2]}')

            # 7 · Studies
            await tab(pg, 'studies')
            ids = await pg.evaluate("[...document.querySelectorAll('#s-studies .stlist button[data-study]')].map(b => b.dataset.study)")
            check(len(ids) >= 10, f'studies listed: {ids}')
            for sid in ids:
                await pg.click(f'#s-studies .stlist button[data-study="{sid}"]')
                h = await pg.inner_text('#s-studies #stView h2')
                parts = await pg.locator('#s-studies #stView details.part').count()
                check(h and parts >= 1, f'study {sid}: {h!r}, {parts} parts')
            await pg.click('#s-studies .stlist button[data-study="passer"]')
            s0 = await pg.evaluate('window.__src')
            await pg.click('#s-studies #stView button[data-play="0"]'); await pg.wait_for_timeout(80)
            s1 = await pg.evaluate('window.__src')
            await pg.click('#s-studies #stView [data-go=auditioner]'); await pg.wait_for_timeout(300)
            names = await pg.locator('#s-auditioner #prog .slot h3').all_inner_texts()
            cs = await pg.locator('#s-auditioner #prog .slot .cs').all_inner_texts()
            key = await pg.evaluate("[document.querySelector('#gKey').value, document.querySelector('#gMode').value]")
            check(s1 > s0 and names == ['Fm', 'Fm', 'B♭m7', 'E', 'E', 'F♯sus2'] and cs[3].startswith('E Lydian') and key == ['5', 'aeolian'],
                  f'the Passer study plays and opens in the Auditioner: +{s1 - s0} {names} {cs[3:4]} {key}')
            await pg.click('#gStop')
            check(not errs, f'no script errors in studies: {errs[:2]}')
            await b.close()
    finally:
        srv.terminate()
    print('ALL APP CHECKS PASSED' if not fails else f'{len(fails)} FAILED')
    sys.exit(1 if fails else 0)


asyncio.run(main())
