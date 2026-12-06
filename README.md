# Guitar Grimoire

An interactive, playable guitar reference for 6- and 7-string, in one app: pentatonics and CAGED, modes, triads, arpeggios, scale sequences and tapping, generated in any key, any of 34 scales and seven tunings, drawn the way a teacher would, plus an auditioner for your own chord progressions. Built with Claude, one volume at a time.

**Open it:** https://rohandang-alpha.github.io/guitar-grimoire/ (once GitHub Pages is switched on for this repo: Settings → Pages → Deploy from a branch → `main`, `/ (root)`).

| Tab | What it holds |
|---|---|
| Start | The tabs, and where each kind of sound is worked out |
| Pentatonics | Volume 0: octave shapes, CAGED frames, the five pentatonic boxes, every scale as a pentatonic box plus two notes |
| Modes | Volume I: the brightness ladder, the mode atlas, chord lab, triad pairs, the solo toolkit, "Passer", Govan, the genre map |
| Triads | Volume II: every triad as three-string strips up the neck; the key's, borrowed or any triad |
| Arpeggios | Volume II, part 2: sweep shapes on 3 to 7 strings, CAGED positions, inversions, string skipping, spread triads |
| Sequences | Groups of 3, 4 and 6 and intervals from 3rds to 6ths through pentatonic, CAGED and three-per-string boxes |
| Tapping | Volume III: modern tapping exercises generated in any key, scale and tuning |
| Auditioner | A custom progression with backing styles, colour chords, and a line from the scale or the chord on top |
| About | Every prompt behind it, the roadmap, a handoff for other LLMs |

One settings bar sets the key, scale, guitar and tuning for every tab, and what every ▶ plays over (nothing, a drone or a chord). Links between tabs carry the chord or scale you are looking at. The old page names (`modes.html`, `sweeps.html`, …) redirect to their tab.

**How it was built, every prompt behind it, and how to continue:** [HANDOFF.md](HANDOFF.md).

## Run and build

```
python3 -m http.server          # then open http://localhost:8000
python3 build.py                # index.html (and the old page names as redirects) from src/ and js/
python3 build.py --inline       # dist/grimoire.html: the same app as one self-contained file
node tests/test_engine.js && node tests/test_triad.js && node tests/test_arpsys.js
python3 tests/test_app.py       # needs Playwright for Python and Chrome/Chromium
python3 tests/test_all_scales.py && python3 tests/test_tapping_all.py   # slower: every scale in every tab
```

Plain HTML, CSS and JavaScript; no dependencies.
