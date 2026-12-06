# Guitar Grimoire

An interactive, playable guitar reference for 6- and 7-string: modes, triads, sweep arpeggios and tapping, generated in any key, any of 27 scales and seven tunings, drawn the way a teacher would. Built with Claude, one volume at a time.

**Open it:** https://rohandang-alpha.github.io/guitar-grimoire/

| Volume | Page |
|---|---|
| I · Modal harmony | [modes.html](https://rohandang-alpha.github.io/guitar-grimoire/modes.html) |
| II · Triad Map | [triads.html](https://rohandang-alpha.github.io/guitar-grimoire/triads.html) |
| II, part 2 · Sweep Arpeggios | [sweeps.html](https://rohandang-alpha.github.io/guitar-grimoire/sweeps.html) |
| III · Tapping | [tapping.html](https://rohandang-alpha.github.io/guitar-grimoire/tapping.html) |

Key, scale, guitar and tuning chosen on any page carry over to the others.

**How it was built, every prompt behind it, and how to continue:** [HANDOFF.md](HANDOFF.md).

## Run and build

```
python3 -m http.server          # then open http://localhost:8000
python3 build.py                # rebuild the pages from src/ and js/
python3 build.py --inline       # single-file versions in dist/
node tests/test_engine.js && node tests/test_triad.js
python3 tests/test_site.py      # needs Playwright for Python and Chrome/Chromium
```

Plain HTML, CSS and JavaScript; no dependencies.
