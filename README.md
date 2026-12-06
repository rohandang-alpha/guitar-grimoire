# Guitar Grimoire

An interactive, playable guitar reference for 6- and 7-string: pentatonics and CAGED, modes, triads, sweep arpeggios and tapping, generated in any key, any of 34 scales and seven tunings, drawn the way a teacher would, plus an auditioner for your own chord progressions. Built with Claude, one volume at a time.

**Open it:** https://rohandang-alpha.github.io/guitar-grimoire/

| Volume | Page |
|---|---|
| 0 · Pentatonics & CAGED | [pentatonics.html](https://rohandang-alpha.github.io/guitar-grimoire/pentatonics.html) |
| I · Modal harmony | [modes.html](https://rohandang-alpha.github.io/guitar-grimoire/modes.html) |
| II · Triad Map | [triads.html](https://rohandang-alpha.github.io/guitar-grimoire/triads.html) |
| II, part 2 · Sweep Arpeggios | [sweeps.html](https://rohandang-alpha.github.io/guitar-grimoire/sweeps.html) |
| III · Tapping | [tapping.html](https://rohandang-alpha.github.io/guitar-grimoire/tapping.html) |
| Progression Auditioner | [progressions.html](https://rohandang-alpha.github.io/guitar-grimoire/progressions.html) |

Key, scale, guitar and tuning chosen on any page carry over to the others, and so does "Play over" (nothing, a drone or a chord under every ▶).

**How it was built, every prompt behind it, and how to continue:** [HANDOFF.md](HANDOFF.md).

## Run and build

```
python3 -m http.server          # then open http://localhost:8000
python3 build.py                # rebuild the pages from src/ and js/
python3 build.py --inline       # single-file versions in dist/
node tests/test_engine.js && node tests/test_triad.js
python3 tests/test_site.py      # needs Playwright for Python and Chrome/Chromium
python3 tests/test_all_scales.py && python3 tests/test_tapping_all.py   # slower: every scale on every page
```

Plain HTML, CSS and JavaScript; no dependencies.
