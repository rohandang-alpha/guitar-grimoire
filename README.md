# Guitar Grimoire

A playable fretboard reference for 6- and 7-string guitar. Pentatonics and CAGED, modes, triads, arpeggios, scale sequences and tapping, generated in any key, any of 34 scales and seven tunings and drawn the way a teacher would draw them. An Auditioner plays a scale over your own chord loop three ways: one mode, following the chords, or pitch axis. Studies take styles, artists and songs apart, with sources.

**Open it:** https://rohandang-alpha.github.io/guitar-grimoire/

| Tab | What it holds |
|---|---|
| Start | Where each kind of sound is worked out, linked to the exact view |
| Pentatonics | Octave shapes, CAGED frames, the five pentatonic boxes, every scale grown from a pentatonic box |
| Modes | The brightness ladder, the mode atlas (34 scales), symmetric and exotic scales, the chord lab, triad pairs |
| Triads | Every triad as three-string strips up the neck: the key's, borrowed, or any |
| Arpeggios | Sweep shapes on 3 to 7 strings; CAGED positions, inversions, string skipping, spread triads |
| Sequences | Groups of 3, 4 and 6 and interval patterns through pentatonic, CAGED and three-per-string boxes |
| Tapping | Modern tapping exercises in any key, scale and tuning |
| Auditioner | Your chord loop, typed or built from palettes, with a line on top: one mode, follow the chords, or pitch axis |
| Studies | Styles, artists and songs taken apart, each example labelled by how well it is sourced |
| About | How the tabs fit together, the listening modes, source labels, what the app stores |

One settings bar sets the key, scale, guitar and tuning for every tab, and what every ▶ plays over: nothing, a drone, a chord, or your loop. Starting any ▶ stops whatever else is playing; ■ Stop names what is playing. Links between tabs carry the chord or scale you are looking at.

**Documentation** for anyone continuing the tool, person or language model: [DOCUMENTATION.md](DOCUMENTATION.md). It covers the purpose, house rules, architecture, every module, build and tests, decisions, what is verified, and every request the tool was built from.

## Run and build

```
python3 -m http.server           # then open http://localhost:8000
python3 build.py                 # index.html (and the old page names as redirects) from src/ and js/
python3 build.py --inline        # dist/grimoire.html: the same app as one self-contained file
node tests/test_engine.js && node tests/test_triad.js && node tests/test_arpsys.js
python3 tests/test_app.py        # needs Playwright for Python and Chrome/Chromium
python3 tests/test_all_scales.py && python3 tests/test_tapping_all.py   # slower: every scale in every tab
```

Plain HTML, CSS and JavaScript; no dependencies.
