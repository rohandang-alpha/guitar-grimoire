# Guitar Grimoire · documentation

This file explains the Guitar Grimoire to anyone continuing it, person or language model, without access to the conversations it was built in. It covers what the tool is for, who it is built for, the rules it follows, how every part works, how to build, test and publish it, what was decided and why, what is verified and what is still open, and every request it was built from, verbatim.

| | |
|---|---|
| Live site | https://rohandang-alpha.github.io/guitar-grimoire/ (GitHub Pages serves `main`, repo root) |
| Source | https://github.com/rohandang-alpha/guitar-grimoire |
| Stack | Plain HTML, CSS and JavaScript; SVG diagrams drawn from data; Web Audio synthesis. No framework, no dependencies, no network calls. Python for the build and the browser tests. |
| Builds | `index.html` (the site) and `dist/grimoire.html` (the same app as one self-contained file) |
| Defaults | B Aeolian on a 7-string in B standard; the 6-string default tuning is D standard |
| This version | v2, Dec 6 2026: ten tabs, the Studies tab, three ways of listening in the Auditioner, one active scale, one transport |

## Contents

1. What the Grimoire is
2. The player it is built for
3. House rules
4. The app at a glance
5. How each part works
6. Architecture and code map
7. Build, test, publish
8. Decisions, and why
9. What is verified, and open questions
10. Roadmap
11. Prompt roots: every request, verbatim
12. Picking this up

## 1. What the Grimoire is

A playable fretboard reference for 6- and 7-string guitar. Every diagram is generated for the key, scale (34 of them) and tuning (7) chosen in one settings bar, drawn the way a guitar teacher draws on staff paper, and every diagram plays: over a chord, a drone, nothing, or the player's own chord loop.

It has two layers:

- **The core tabs** (Pentatonics, Modes, Triads, Arpeggios, Sequences, Tapping, Auditioner) are general tools built from music theory. They work for any key, scale and tuning and do not depend on any song.
- **The Studies tab** holds the applied material: styles, artists and songs taken apart, each claim labelled by how well it is sourced. Studies link into the core tabs; the core tabs never depend on a study.

The owner described the goal as a practical guitar grimoire he can "use and build on over time and not subject to the whims of the songs I listened to today" (prompt 22:10, section 11).

What it is not, by the owner's choice: not a rhythm or ear-training tool (a meter-feel tool may come later, see section 10); not a tab or score viewer; not a guide that tells him which of his own songs should use what.

## 2. The player it is built for

Musical context only. It explains the defaults and preempts questions a new contributor would otherwise ask.

- **Training.** Largely ear-trained, with Berklee-era theory and a fuller understanding of music than "ear-trained" suggests. Learns from songs, patterns and experimentation. College-style curricula bore him; the teachers he learned most from gave him guitar-specific tools: tab, scale boxes and chord diagrams. The Grimoire exists to get from a sound to the shapes that make it, fast.
- **Base vocabulary.** Aeolian, harmonic minor and Phrygian dominant ("so so common in metal"). Everything else is taught as a one-fret change from scales he already plays.
- **Technique.** Fast alternate picking, sweep picking, tapping and string skipping are already strong. Additions he is working on: hammer-ons from nowhere and selective picking, tapped harmonics, two-hand tapped arpeggios as clean texture. Not priorities: hybrid picking, extreme-speed picking, full tech-death vocabulary. Practice time is limited, not ability.
- **Instruments and tunings.** A multiscale 7-string in B standard or Drop A for rhythm and texture (on that guitar the heel makes the low strings above fret 18 hard to reach, so very high shapes on the low strings are of little use to him); 6-string guitars for leads (D standard) and for clean and atmospheric parts. E standard and the 6-string drop tunings (Drop D, Drop C, Drop B) are in the app for completeness. There is no 8-string and no 7-string Drop B.
- **Writing workflow.** Parts are written in Guitar Pro before they go into a DAW; ideas start in his head and in notation more than from riffing at the instrument. Tab in the app should read like Guitar Pro tab.
- **Harmonic aims in his own writing.** Modal and jazzier harmony instead of the default Aeolian, harmonic minor and suspended dissonance; deliberate modal thinking as a way to reach places drilled fingers never would; guitar and bass as independent voices, with full density saved for climaxes that earn it; every note earning its place; no muted open-string chug riffs or power-chord choruses as a default.
- **Listening.** The Studies draw on what he listens to and asks about: Katatonia, Opeth, Thrice, Coldplay, Radiohead, Guthrie Govan, early In Flames, grunge, British Isles folk through the Decemberists. Other bands he cites often: Karnivool, Tool, Cult of Luna, Anathema, Soilwork, Enslaved, Ihsahn, Leprous, Manchester Orchestra, The Contortionist. Add studies when he asks about a band, not before.

## 3. House rules

Rules 1 to 9 come from the build thread (times refer to section 11); 10 to 13 were added with v2.

1. Precise, calibrated, direct. Acknowledge errors plainly. No hedging, no unsolicited disclaimers.
2. Never editorialise about artists' politics or behaviour.
3. Every explanation in two layers: the theory, then the same idea in rock and metal guitarist terms on the fretboard (08:52).
4. Displays simple and intuitive, the way a guitar teacher draws them (11:39). When in doubt, cut.
5. 6- and 7-string versions of every box and grip (09:19). No 8-string material.
6. Every module covers all 34 scales: the major, harmonic-minor, melodic-minor and harmonic-major modes plus the exotic and symmetric scales, including classical melodic minor's different notes going up and coming down (13:02, 13:04, 15:48).
7. No album assignments: never tell him which of his songs should use what. No trivia about where bands are from.
8. New chord analyses and song claims: search and cite, don't guess. Label source authority (rule 13).
9. Song-style exercises are patterns in the player's style, not transcriptions.
10. **Universal core.** The core tabs are general tools; song, artist and genre material lives only in Studies (22:10).
11. **No process commentary in the tool.** The app does not discuss which prompt or which earlier draft a feature came from, or audit other assistants' drafts. That history lives in this file (22:10).
12. **Every wrong note is a bug.** A note drawn or played must belong to the scale or chord the screen names. The tests enforce this for the scale tabs; extend them when adding a tab.
13. **Source labels in Studies:** *verified* (checked against a score, transcription or recording for this tool), *source* (a published analysis or a transcription, named), *unverified* (from earlier research, not yet checked), *low authority* (chord sites, forums). Authority order: the artist explaining it, then scholarship or an official transcription, then a magazine lesson, then a lesson site, then community transcriptions, then chord sites and forums.

## 4. The app at a glance

One page, ten tabs, one settings bar. Switching tabs does not reload; the address is `#tab`, so any tab can be bookmarked.

| Tab | What it holds |
|---|---|
| Start | A "Find a sound" map from sounds (dark but not plain minor; one mode over a progression; a scale that follows each chord; same root, the light changes; folk melody in heavy music; jazz vocabulary in a solo; …) to the exact view that builds each, and the tabs |
| Pentatonics | Octave shapes and the five CAGED frames in any tuning; the five pentatonic boxes; every scale grown from a pentatonic box (a seven-note scale is a box plus two notes); the pentatonics hiding inside each scale |
| Modes | The brightness ladder, the mode atlas (34 scales, four box types), symmetric and exotic scales, the chord lab (grips with the interval under every string), triad pairs and hexatonics, sources |
| Triads | Every triad as three-string strips up the neck; the key's triads, borrowed triads (one note outside the key) or any triad; "Hear it in my loop" |
| Arpeggios | Sweep shapes on 3 to 7 strings, and four arpeggio systems: CAGED positions, inversions, string skipping, spread triads |
| Sequences | Groups of 3, 4 and 6 and interval patterns through pentatonic, CAGED and three-notes-per-string boxes |
| Tapping | Modern tapping exercises generated in any key, scale and tuning |
| Auditioner | A chord loop, typed or built from palettes, heard with a line on top in three ways: one mode, follow the chords, pitch axis |
| Studies | Styles, artists and songs taken apart, each with sources, chords to play, and a link that opens them in the Auditioner |
| About | How the tabs fit together, the three ways of listening, source labels, what the app stores |

**The settings bar** (under the tabs; collapsible) sets key, scale, guitar (6 or 7 strings), tuning, and **Play over**: Nothing, Drone, Chord, or My loop. With Chord, a root and chord type default to Auto, which is whatever the open tab supplies (the scale's home chord, the chord on screen, each chord of an exercise). When the bar has scrolled away, the tab bar shows the current scale and tuning as a button that brings it back.

**One transport.** Starting any ▶ stops whatever else is playing. A loop keeps playing when you change tabs; the ■ Stop button in the tab bar names what is playing ("■ Stop · Your loop") and ends it.

**Links carry context.** A chord goes from Triads or the Auditioner to Arpeggios with its exact notes; a scale in Modes opens its pentatonic, triads, arpeggios, sequences and vamp; Start opens an exact view (for example Sequences with the 6ths pattern); a study opens its chords, key, tempo and listening mode in the Auditioner.

**Addresses.** `#modes`, `#auditioner` and so on open a tab. A hash naming an element inside a tab (`#atlas`, `#pairs`, `#borrow`) opens that tab and scrolls to it. `#study-<id>` opens a study. Chapters that moved to Studies in v2 keep working: `#genres` opens the Viva la Vida study, `#passer`, `#govan` and `#solo` open theirs. The old page names (`modes.html`, `sweeps.html`, `progressions.html`, …) redirect to their tabs.

**Phones.** Every tab is laid out for a 390-pixel screen with no sideways scrolling of the page (tab strips and wide tables scroll inside their own frames). The Studies list folds into a "Browse the studies" panel.

## 5. How each part works

### 5.1 One active scale

The app has one key, one scale and one tuning, stored by `GG.set()`. The settings bar, the Modes ladder (Brighter, Darker), and picking a scale in the Modes atlas all change that same scale; every tab redraws from it. The atlas's family tabs (major, harmonic minor, melodic minor, harmonic major, exotic) only browse; nothing changes until a scale is picked. The ladder walk demo plays through the ladder and returns to the chosen scale.

### 5.2 Play over and the transport

`js/backing.js` (`GRB`) owns the one audio context, the synth voices (Karplus–Strong pluck, strum, palm-muted chug, tremolo, pad, drone) and the transport:

- `GRB.later(fn, ms)` schedules through a timer list the transport can clear; `GRB.stop()` stops live voices, clears every timer and calls every `onStop` hook (each tab registers its own stop), guarded against re-entry.
- `GRB.playing(label)` names what is playing; `GRB.on(fn)` tells the tab bar.
- `GRB.under(t0, seconds, chord, io)` schedules the backing under a ▶: pad or drone for one chord, or with **My loop** the progression itself (`GRL.under`), so a scale or arpeggio from any tab can be heard against the player's own changes.

### 5.3 The Auditioner and the loop

The loop lives in `js/loop.js` (`GRL`), shared by every tab; `js/progressions.js` is the Auditioner's interface to it.

**Model.** A chord is a slot `{ rel, iv, beats, lt?, bass?, blt?, scale? }`: `rel` is semitones above the key root, `iv` the chord's intervals, `beats` its length, `bass` an optional slash bass (semitones above the key root), `lt`/`blt` letter hints that keep spellings right (A♯ in F♯7, not B♭), `scale` an optional mode id chosen by hand. Because chords are stored relative to the key, a new key transposes the loop and a new scale re-reads it. The loop has no length limit and keeps an undo history of 60 steps. It is saved in `localStorage` under `grimoire-prog-v1`.

**Typing chords.** The text box takes chord symbols separated by spaces: `Bm9 E9:2 Gmaj7#11 F#7`. A suffix `:n` sets the beats; `/X` sets a bass note (`G/B`); `#` and `b` work for ♯ and ♭. Qualities include triads, sus2, sus4, 5, 6, m6, 6/9, add9, m(add9), maj7, 7, m7, m(maj7), m7♭5 (also `ø`), °7, +, maj7♯5, 7♯5, 7♭5, 7♭9, 7♯9, 9, maj9, m9, 11, m11, 13, maj13, maj7♯11, maj9♯11, 7sus4, 7sus2, m7♯5, and stacks of 4ths (`q4`). An unknown symbol is reported and nothing changes. "Use these chords" replaces the loop; "Add them" appends.

**Building from palettes.** The key's triads and 7th chords, colour chords in the key (add9, m(add9), maj9, m9, 9, m11, 6/9, maj7♯11, sus chords, 4ths stacks, wherever every note is in the scale), named moves (Phrygian half-step, Dorian lift, harmonic-minor V, the slide, …), borrowed triads one note outside the key grouped by source scale, and any chord. A tapped chord goes at the end, after the selected chord, or in place of it. The bar under the chords moves, lengthens, shortens, duplicates or removes the selected chord and sets its bass and, when following the chords or in pitch axis, its scale. Presets: the scale's vamp (home and signature chord), a loop, a cadence, every chord in the key, and a pitch-axis loop.

**Three ways of listening** (`S.listen`):

| Mode | The notes heard over each chord | What the chord card says |
|---|---|---|
| One mode | The key's scale over every chord | "in B Aeolian"; "has the tell: G"; or "✕ A♯ not in B Dorian" when a chord note is outside the scale, because the line rubs against it there |
| Follow the chords | The scale on the chord's root that contains every chord tone and changes the fewest notes of the key; ties go to the scale whose own chord on that root matches the chord's quality, then to the major-scale family | "B Aeolian · same notes" for in-key chords; otherwise the exact change from the key, paired by the smallest moves: "F♯ Phrygian dominant · A → A♯", "F → E, C → B" |
| Pitch axis | The key root held in the bass under every chord; over each chord, the mode on that root that holds the chord, major-scale modes first, then the one nearest the key | "B Dorian · G → G♯" |

Any chord's scale can be set by hand (marked "chosen"); Auto gives the choice back. Over a diatonic loop, One mode and Follow the chords play the same notes and differ only in names; they differ in sound only when a chord leaves the key. Follow the chords is literal: E major in F Aeolian gets E Lydian ♯2 (it keeps G); the Passer study sets E Lydian by hand to match the recording.

**The line on top:** a scale line (stepwise 8ths that start each chord on the chord tone nearest the last note and keep their direction; classical melodic minor comes down through its natural-minor notes), the scale's own five-note pentatonic, arpeggios, voice-led triads, or nothing. **Backing:** strum, pad, tremolo (repeated 3rd and colour tones over a held bass, so a Bm9 tremolo keeps its C♯), picked arpeggio, or palm-muted power chords. Tempo 40–240 bpm.

### 5.4 Modes

The hero box draws the active scale on the chosen guitar. Its buttons: "▶ Hear the scale", "▶ Over its vamp" (the scale's own home-and-signature loop, two passes, one mode), "▶ Over my loop" (the player's loop, one mode), and the ladder walk. The brightness ladder on a fixed root runs Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian; each step lowers one note. A scale off the ladder is described as the ladder mode it changes, with the one note that moves. In the atlas: "▶ Hear this shape" plays the box on screen; "▶ Hear the scale" plays root to octave. Vocabulary used across the app: the *tell* (the note that separates a mode from its ladder neighbour), the *rub* (a scale note a half step above a tonic-chord tone), an *exit* (a note outside the mode).

### 5.5 Triads

Long three-string strips per string set, every grip labelled root position, 1st or 2nd inversion. Under the sheet: "▶ Hear {chord} in my loop, bar n" swaps the chord into that bar for two passes without changing the loop; "Add {chord} to my loop" appends it.

### 5.6 Arpeggios

Sweep shapes (consecutive chord tones, one note a string or two joined by hammer-on or pull-off, inside a five-fret box; open strings show finger 0) and four systems for the same chord: CAGED positions, inversions, string skipping, spread triads. String skipping takes the most compact shape that holds every chord tone; if none exists in seven frets it shows the most compact and names the missing tone ("leaves out the 5th: try another string set"); stretches of six frets or more are labelled. On drop tunings two strings a set apart can be octaves, which is why that check exists.

### 5.7 Sequences

A pattern walked one scale step at a time through a box: the scale's own five notes in pentatonic shapes (A harmonic minor gives A C D E G♯, never G), the CAGED positions, or three notes a string. Interval patterns in a five-note box are named for what they do, "Skip 1" to "Skip 4", since box "3rds" are mostly 4ths. Classical melodic minor comes down through its natural-minor notes. Tab with strict alternate picking, the first note of each group in red.

### 5.8 Pentatonics and Tapping

Pentatonics: octave shapes, CAGED frames, the five boxes, each scale grown from its pentatonic (the grown boxes for classical melodic minor play up through the raised notes and come down through the natural ones), and the pentatonics inside each scale. Tapping: eight exercise cards generated for the key, scale and tuning, running through the scale's changes; the songs-and-players table moved to Studies.

### 5.9 Studies

**Navigation.** A list on the left (folded into "Browse the studies" on phones) with a filter box and kind chips (All, Styles, Artists, Songs, Reference); one study at a time on the right, with previous and next links; the address becomes `#study-<id>`, so a study can be bookmarked and shared. Each study is a set of collapsible parts: How it works, On the neck, Devices, Examples (each with its source label), Try it (the idea to take away and chords to play), Sources; reference studies add a table. The last study is remembered (`grimoire-studies-v1`).

**Current studies.** Styles: British Isles folk; Scandinavian folk-metal; Grunge: modal blur; Parallel major and minor; Prog-metal soloing. Artists: Coldplay: Viva la Vida; Radiohead: OK Computer; Guthrie Govan. Songs: Katatonia, "Passer". Reference: Songs by mode (generated from the examples stored with each scale); Tapping: songs and players.

**Data format.** Each study is one object in `STUDIES` in `js/studies.js`; adding a study means adding an entry, nothing else changes:

```js
{
  id: 'passer', kind: 'song',            // style | artist | song | ref
  title: 'Katatonia: "Passer"', sub: '…', tags: ['two collections', …],
  sound: 'One line: what you hear.',
  how: ['paragraph', …],                 // the theory
  neck: ['paragraph', …],                // the same idea on the fretboard
  devices: [{ h: 'name', t: 'text', n: 'optional note', d: 'optional detail' }],
  examples: [{ t: 'song or passage', x: 'what happens', s: 'ok' | 'src' | 'un' | 'lo', l: 'source named' }],
  steal: 'one line to take away',
  play: [{ label, prog: 'Fm:4 Fm:2 Bbm7:2 E:4 E:2 F#sus2:2', bpm, key: [rootPc, modeId], listen: 'one' | 'follow' | 'axis', scales: [modeId, …] }],
  html: 'optional table (reference studies)', modeIndex: true,   // Songs by mode: built from GR.MODES[].ex
  note: 'optional footnote', sources: [{ t: 'title', u: 'url', a: 'authority' }]
}
```

`play` entries play in place (strummed) and open in the Auditioner with their key, tempo, listening mode and any per-chord scales. Text fields may hold simple inline HTML (`<i>`, `<b>`).

## 6. Architecture and code map

```
index.html          the built app (GitHub Pages serves it); the old page names are redirects to its tabs
src/app.html        the shell: tab bar, settings bar, ■ Stop, placeholders for each tab's CSS, markup and script
src/<tab>.html      each tab's markup and CSS: start, pentatonics, modes, triads, sweeps (Arpeggios), sequences,
                    tapping, progressions (Auditioner), studies, about
js/engine.js        GR: tunings, the 34 scales and their metadata, spelling, chords, boxes, voicings, SVG drawing
js/triad.js         GR.T: triad shapes, string sets, home-key analysis (T.home), borrowing, named moves
js/arp.js           GR.A: sweep-shape search, ranking, fingering, pick-stroke cycles
js/arpsys.js        GR.AS: CAGED positions, inversions, string skipping, spread triads, fingering search, pick strokes
js/seq.js           GR.SQ: sequence boxes, patterns, alternate picking
js/backing.js       GRB: Play over, the synth, the one audio context, the transport
js/loop.js          GRL: the chord loop: model, parsing, naming, scale choice, listening modes, playback, undo
js/app.js           GG: settings, the settings bar, tabs, hash routing, links between tabs
js/<tab>.js         each tab's script (triad-map.js = Triads, sweeps.js = Arpeggios, progressions.js = Auditioner)
tools/cssscope.py   scopes a tab's CSS to its section at build time
build.py            builds index.html and the redirects; --inline builds dist/grimoire.html
tests/              node tests for the engines; Playwright tests for the app
```

**How a tab plugs in.** Each script calls `GG.section(id, function (root, app) { …; return { render, open, stop, auto }; })`. `root` is its `<section>`; queries and listeners are scoped to it. `render()` draws for the current settings; `open(params)` takes context from a link; `stop()` silences it (each tab also registers it with `GRB.onStop`); `auto()` gives the chord its ▶ buttons play over. Tabs render lazily: when first opened, and after a settings change when open or next opened.

**Link parameters** (`data-go="<tab>"` with `data-p='{json}'`, or `GG.link(tab, label, params)`): `settings` (applied first: `{ root, mode, inst, six, seven }`), `at` (an element id to scroll to), and per tab: Triads `{ chord: { pc, iv } }`; Arpeggios `{ chord, sys, scale: true }`; Sequences `{ system, pos, pattern, dir }`; Auditioner `{ text, scales, replace, listen, style, bpm, play }`, `{ progression }`, `{ preset: 'vamp' | 'home' | index }`, `{ add: { pc, iv, n } }`; Studies `{ study }`.

**Settings API.** `GG.get()`, `GG.set(patch)` (validates, saves to `grimoire-shared-v1`, redraws), `GG.tuning()`, `GG.current()`, `GG.go(tab, params)`, `GG.stop()`.

**Storage keys** (`localStorage`, all wrapped in try/catch; the app works without storage): `grimoire-shared-v1` (settings), `grimoire-backing-v1` (Play over), `grimoire-prog-v1` (the loop and Auditioner options), `grimoire-studies-v1`, `mhg-v1` (Modes), `grimoire-triad-sheet-v2`, `grimoire-sweeps-v1`, `grimoire-seq-v1`, `grimoire-tapping-v1`, `grimoire-pent-v1`.

**Engine facts.** Notes are MIDI numbers; pitch classes 0–11 with C = 0; strings indexed from the lowest (0). Tunings: `d6` D standard, `e6` E standard, `dd6` Drop D, `dc6` Drop C, `db6` Drop B, `b7` B standard (7), `a7` Drop A (7); on drop tunings the dropped string's frets sit two higher than in standard so grips keep their shape. `GR.MODES` holds 34 scales in families `maj`, `hm`, `mm`, `hx` (harmonic major), `ex` (whole tone, both diminished scales, Hungarian minor, Byzantine, classical melodic minor with `down` and `alt`); each has `deg`, `tell`, `rub`, `sig` and `ex` (song examples tagged v verified, t unverified, l low authority, shown in Studies › Songs by mode). Pentatonics live in `GR.PENT`, outside the 34. Main calls: `chordsOf`, `spell`, `parseChord`, `npsBox`, `posBox`, `cellBox`, `pentSkeleton`, `pentScaleBox`, `pentsInside`, `octaveShapes`, `cagedRegions`, `fretboardSVG`, `chordSVG`. `GR.T.home(rootPc, modeId)` returns the key object the loop uses: `{ root, mode, tokens, pcs, set, preferFlat, tonic }`.

**Loop API** (`GRL`): `slots()`, `commit(slots)`, `undo()`, `set(patch)`, `parse(text, H, beats)` → `{ slots, bad }`, `text(slots, H)`, `name(slot, H)`, `numeral`, `scaleFor(slot, listen, H)` → `{ m, r, names, pcs, changes, parent, manual, clash?, tell? }`, `options(slot, listen, H)`, `presets(H)`, `play({ slots, once, passes, line, listen, label })`, `under(t0, seconds, io)`, `summary()`, `on(event, fn)` (events `slots`, `settings`, `slot`, `play`, `stop`).

**Build details.** `build.py` wraps each template in `<section class="sec" id="s-<tab>" data-sec="<tab>" hidden>`, scopes its `<style>` to `#s-<tab>`, inserts the scripts in order (`engine, triad, arp, arpsys, seq, backing, loop, app`, then the tabs), writes the redirects, and stops with an error on any duplicate id. `REPO` in `build.py` fills `{{REPO}}` links.

## 7. Build, test, publish

```
python3 -m http.server           # then open http://localhost:8000
python3 build.py                 # index.html and the redirects
python3 build.py --inline        # dist/grimoire.html: one self-contained file
node tests/test_engine.js        # spelling, boxes, chords, exotic scales, pentatonics, octave shapes, CAGED
node tests/test_triad.js         # triad shapes, string sets, borrowing, named moves
node tests/test_arpsys.js        # every root x chord x tuning for the four arpeggio systems (about 15,000 shapes);
                                 # every scale x box x tuning x pattern x direction for sequences (about 85,000),
                                 # each note checked against the scale
python3 tests/test_app.py        # 153 checks: every tab at 1280 and 390 px with no page overflow and unique ids; the
                                 # settings bar in every tab; the ladder and atlas set the scale, family tabs only browse;
                                 # links; moved chapters; Play over (nothing, drone, chord, my loop) on every ▶; ■ Stop;
                                 # the Auditioner (typed chords, undo, the three listening modes by the notes they play,
                                 # transposition, colour chords, every backing and line); the loop surviving a tab change
                                 # and stopping when another ▶ starts; every study; Passer opening in the Auditioner
python3 tests/test_all_scales.py # all 34 scales in every tab at both widths
python3 tests/test_tapping_all.py # every key x scale x tuning in Tapping
```

The browser tests need Playwright for Python and Chrome or Chromium (`CHROME=/path/to/chrome`). Publishing: merge to `main`; GitHub Pages serves the repo root (`.nojekyll` is set). The single-file build is also published privately to the owner as a claude.ai artifact: run `build.py --inline` and republish `dist/grimoire.html`.

## 8. Decisions, and why

- **Generated, not drawn.** Every diagram comes from the engine for the chosen key, scale and tuning, so 6- and 7-string versions and drop tunings come free (09:19, 11:07).
- **Simple beats complete** (11:39). Later volumes start from what a teacher would draw.
- **No framework.** The app must also work as one self-contained file; the engines stay shared and testable in node.
- **One app with tabs** (17:14). One settings bar, one backing, one transport, links that carry context; each tab keeps its own page and scoped CSS.
- **Universal core, applied Studies** (22:10). The song, artist and genre chapters left the Modes tab for Studies, with a source label on every example, so the core never depends on what was listened to that day. Old hashes still resolve.
- **One active scale** (21:45). The ladder, the atlas and the settings bar change the same thing; family tabs browse. The earlier design let the ladder show one mode while the bar held another.
- **Three ways of listening, One mode first** (21:45). He wanted to hear a single mode over a progression; the v1 Auditioner relabelled the scale per chord, which over in-key chords changed names, not notes. One mode is the default; Follow the chords says "same notes" when nothing changes; pitch axis holds the root.
- **Chord-scale by containment, then fewest changes.** The scale over a chord must contain the chord; among those, the one that changes the fewest notes of the key wins. That is how the Grimoire already teaches modes (one-fret moves) and it makes borrowed chords show exactly what moves.
- **Changes paired by smallest moves.** "F → E, G → F♯, C → B" reads the way a guitarist hears it (three notes drop a fret) where letter-matching would pair F with F♯.
- **One transport** (21:45). Every ▶ goes through `GRB.later`/`GRB.stop`, so nothing plays hidden and anything can play over the player's own loop.
- **Typed chords** (21:45). Typing `G/B E/B` is faster than three menus per chord; the palettes stay for discovery.
- **Every displayed note in the scale.** Pentatonic sequences now use the scale's own five notes; the parent pentatonic is named in the caption, not played.
- **Hosted on a branch first.** v2 was built on `v2-professional` so the live site changed only when the owner merged.

## 9. What is verified, and open questions

Answers to questions an earlier reviewer (Astra, another AI assistant that audited v1) could not settle, plus the status of every song claim that was checked.

| Question | Answer |
|---|---|
| Is there a 7-string Drop B? | No. The 7-string runs B standard and Drop A; both are in the app. 6-string Drop B is in the app for completeness. |
| Can a loop keep playing while browsing other tabs, under other ▶s? | Yes: Play over › My loop, and the one transport. |
| Should the app move to a framework? | No. Both reviews agreed. |
| Where are the original conversations and notes? | In the owner's private claude.ai project. This file is the public summary of them; section 11 has every request verbatim. |
| Is GitHub Pages on? | Yes. The repo reports Pages enabled; it was set up to deploy `main` from the repo root. |
| "Passer" (Katatonia) | Verified against a community transcription (Songsterr, lead and rhythm parts; tuning B♭ F B♭ E♭ G C), and checked against the label's audio by the reviewer. Bar 10: the rhythm arpeggiates F minor and the lead uses all of F Aeolian; bar 12: the rhythm plays E major and the lead all of E Lydian. Bars 11 and 13 add B♭ with no 3rd and F♯sus2 (Lydian's I–II). Not one scale and not pitch axis: the root moves F → E. The two collections share four notes (A♭/G♯, B♭/A♯, D♭/C♯, E♭/D♯); F, G and C each drop a fret. |
| "Old Heart Falls" (Katatonia) | Verified: an F-minor grip at fret 5 on the top three strings in C standard, the top voice moving; fret 3 in D standard, fret 1 on a B-standard 7-string. |
| "Paranoid Android" (Radiohead) | Source: Rusch, *Music Theory Online* 19.4: an A-minor riff and a C-major groove in 7/4 linked by a C–B–B♭–A bass. |
| "42" (Coldplay) | Source: Hanenberg, *Music Theory Online* 22.2: F minor verses, an F pedal with the 3rd mixed, an A♭-major bridge, F minor. |
| "Viva la Vida" V–I | Verified from the progression D♭–E♭–A♭–Fm: E♭ → A♭ is a V–I. |
| "Benighted" (Opeth) opening | Source: the Hal Leonard transcription's page 1: Em7 – A7sus – B7 – Em – Em(add9) – Gm6/B♭ – A7(no 3rd) – G5 – D/F♯ – Em. The reviewer's different reading was not adopted. |
| "Violet Hill" IV → iv (F♯ → F♯m) | Not confirmed. The official tab is paywalled; the top community chord sheet has F♯m plus an F♯5–F5–E5–E♭5 walk-down. Labelled accordingly. |
| Early In Flames (6/8 and Dorian?) | Open. The owner's hunch; needs specific songs and transcriptions. |
| Per Nilsson's six-note "super Locrian" | The owner's recollection of a lesson; unverified. |
| "Cemeteries of London", "Yes", "Airbag", "Moonshield" | Not rechecked; labelled unverified. |
| Dead links reported by the reviewer | Mostly bot-blocking (403, 406); four of them (TrueFire c1135 and c2299, guitar9 nodes 6609 and 6367) returned the cited page when fetched. Recheck a link when editing its section. |
| A "Drop-D CAGED anchor" fault | Not reproduced: boxes and frames on Drop D, Drop B and Drop A put the dropped string's notes two frets higher, matching standard grips. Needs the exact screen it refers to. |

History: v1's Modes tab carried an audit of two drafts by another assistant ("Muse"). Its corrections were folded into the content and the audit chapter was removed in v2 (rule 11). The corrections: Muse's "avoid notes" were really exits; Opeth "Benighted" Gmaj7/E = Em9; Phrygian = Aeolian with ♭2 only; draft 1's harmonic-minor chord qualities were wrong; hexatonic spellings fixed; E–A♯–D–G♯ is an E7♯11 shell, not quartal; C+ = E+ = G♯+; "CAFO" is on Animals as Leaders' 2009 debut; Stone Temple Pilots' "Vasoline" E♭ is a borrowed ♭VI; three unverified claims dropped.

## 10. Roadmap

Ask before large redesigns; the owner said formatting feedback would come as he uses it.

- **Open research:** early In Flames; Per Nilsson; the unverified examples in section 9. Add Studies only for bands he asks about.
- **Asked for, later:** a tool to hear the feel of odd meters rather than count them, built on Karnatic (konnakol) syllables (ta, ta-ka, ta-ki-ta, ta-ka-di-mi, ta-di-ki-na-tom; 7 as ta-ka-di-mi ta-ki-ta), with groupings spoken or clicked over a pulse and the backing in that meter. Lineages vary in syllables; settle the set with him first.
- **Proposed, not asked for (ask which first):** reverse lookup (tap the notes of a riff, see the scales and chords that fit); built modal pentatonics (root, 3rd, tell and two more); selective picking and Cracking the Code-style picking notes; tapped slides, eight-finger patterns, 7th-chord two-hand tapping; diagonal dim7 and maj7 sweeps; four-note-per-string sequence boxes; triad sequences; export of a loop or a sequence to Guitar Pro or MusicXML (fits his writing workflow).
- **Not now:** rhythm and ear-training work; 8-string; framework migration.

## 11. Prompt roots: every request, verbatim

Prompts are verbatim (typos included), US Eastern time, Sunday Dec 6, 2026. "→" says what each produced and where it lives now. Until 08:07 the thread was conversation; those answers became the content of the Modes tab and, in v2, the Studies.

### The build thread (06:25–17:15)

**06:25** I don't know if this is something you can help me with but certain albums or songs have kind of a harmonic feel that sticks out from the rest of a bands catalogue. Viva la Vida is an example. Is there any analysis of the music theory of viva la Vida the album that looks at why songs like yes and cemeteries of London and violet hill and so on and so forth have such an interesting "European" feel, they don't feel like a bunch of standard major or natural minor songs and sections

→ Studies › Coldplay: Viva la Vida.

**06:38** Is this stuff similar to what Radiohead does on songs like airbag, subterranean homesick alien, paranoid android, etc. ok computer has a lot of songs that sound "modal"

→ Studies › Radiohead: OK Computer.

**06:47** Decemberists especially peak crane wife and hazards of love era often sound super medieval, and kind of specifically like Medieval British isles music. Not always, but often. Any sense of what they're doing? Or any be looking at English Irish welsh Scottish folk theory and harmony would inform if we cant figure it out from the band. Frank turner england keep my bones captures a similar feel to a lesser extent

→ Studies › British Isles folk; Modes › triad pairs and hexatonics (the six-note scales).

**06:53** I think I'm totally making this name up but per Nilsson is always popping up on my YouTube algo being like oh hey here's this 6 tone super Locrian weird mode try it in your solo. You mentioned 5 and 6 tone versions of can you break down what those are in the Celtic tradition and then also which such scales are often used in the Scandinavian/euro metal tratotooks

→ Modes › triad pairs and hexatonics, including the six-note "super Locrian" (the Per Nilsson attribution is unverified), and the mode atlas.

**07:01** How does all of this relate to scandi bands that sound kind of folky or medieval at times like opeth on benighted or I guess even when opeth gets more proggy but not fully proggy like on watershed and ghost reveries. Or on the less proggy more folky sounding end, Katatonia on songs like old heart falls. In flames on jester race there's lots of folky sounding acousting and lead guitar parts on that album

→ Studies › Scandinavian folk-metal; Modes › chord lab (open-string grips).

**07:10** Certain things I already do a lot. Aelion, harmonic minor, Phrygian dominant bc they're so so common in metal. That's the base vocab. In flames early on seems to do some different stuff and maybe there coming from the 6/8 and Dorian stuff. Would have to look at specifics and see. And then obviously in metal and prog we do a lot of accidental stuff , weird rhythms chromatic sus etc. but I was wondering if there are some basic principles I can capture. As starting points. Next talk to me about grunge harmony. What are the common tricks that have the 90s their signature sound

→ Modes › the brightness ladder, with his base vocabulary as the starting point; Studies › Grunge: modal blur. Early In Flames is still open (section 9).

**07:24** Thrice in major minor and opeth on watershed both talked shout the major minor thing

→ Studies › Parallel major and minor.

**07:28** Last category, can you deep dive progressive Metal soloing harmonic ideas. I know a lot is borrowed from jazz and fusion but it's not truly jazz and fusion it's still over metal riffs and sometimes implies more interesting harmony over fairly standard looking backing riffs and stuff. Can you deep dive modern progressive metal solo harmony for me

→ Studies › Prog-metal soloing.

**07:36** Triad/interval group composition was mentioned time at Berklee by guy who wrote exiles gate. He did a performance that even the Berklee prog nerds myself included were like wtf is happening and it kind of lulled us to sleep with harmonic rhythmic and compositional over complexity lol

→ Studies › Prog-metal soloing: the "anchor rule" (complexity needs a repeated motif) and triad-pair composition.

**07:45** I think pitch axis theory is really going to help my soloing. I think that's what happens on Katatonia passer a relatively straightforward riff with a really exotic sounding solo over top

→ Studies › Katatonia, "Passer". v1 read it as A harmonic minor heard from F; v2 rewrote it from the transcription: F Aeolian, then E Lydian, not pitch axis (section 9).

**07:49** Well I don't think any of these prog guys are literally staying on one power chord for the whole solo. Anyways talk to me more about Guthrie's theory and harmony tics

→ Studies › Prog-metal soloing (pitch axis works over 2–4 bar loops, never a whole solo on one chord); Studies › Guthrie Govan.

**08:07** Can you write out a deep dive guide including guitarist style fretboard mode boxes including 3 and 4 note per string versions and chords that go under each mode. Have a scale and chord and mode reference section guitar grimoire style section, and the genre or subgenre or theme section to explain with song examples and band and artist examples, and include a section that had my prompts and questions bc I may have other LLMs build on it in the future

→ The Modes tab (the atlas with traditional, 3- and 4-notes-per-string boxes; the chord lab), the genre material now in Studies, and the prompt log now in this file.

**08:52** I had asked muse some questions about different albums and artists and genres and the underlying harmonic ideas in a way that can be applied to my playing and songwriting and soloing now and in the future. I think it's not as smart or detailed as I like nor does it make really visually appealing outtakes. Somewhere in the docs are my original prompts. Read those. Read its outputs. Do your own analysis. Compare and build on its analysis. Built a really detailed visually appealing theory and harmony guide oriented in a way that a largely ear trained guitarist like me will appreciate… theoretically explanations should be explained but then secondarily broken down into rock and metal guitarist friendly terminology. Scale and chord boxes need to be visually readible in guitar friendly format.

→ The Modes tab as a whole: theory first, then guitar terms; boxes a guitarist reads at a glance. "Muse" is another AI assistant; its drafts were read, checked and rebuilt (the corrections are in section 9).

**09:19** I think include 6 and 7 string versions of the boxes and chord diagrams and also include the traditional scale and mode boxes mkt just 3 and 4 note per string those were the extra asks for me. Don't have to do it now but as a next step in the future I'll ask you to build me triad map and 3-4-5-6 string arpeggio patterns for guitar as well as tapping ones traditional and more cmlkdx multi string ones like satch midnight or Dave martone. Over time we'll build ourn own practical guitar grimoire for all things Rohan. Just sending this to you now for organizational planning

→ Every box and grip in 6- and 7-string versions; traditional positions in the atlas; the plan that became Triads, Arpeggios and Tapping.

**11:07** I'll need to look through this and will probably have formatting feedback and requests for how to display things in simple and intuitive ways but first glance looks like a good start. Let's start building the triad maps up and down the neck including 7 string including dropped d/drop b tunings for 6 and 7 strings respectively and make it easily filter able by key/mode etc. lots of cool riffs are built on moving unusual triads around so one thing is a view that filters by key is cool but I've got to have some kind of reference view where it's easy to find unusual triads I could borrow from related keys or modes and pull them in

→ Triads v1 (a finder table, filters, relation readouts), replaced at 11:39. Its borrowing view survives as Triads › borrowed triads.

**11:39** That's cool but I think it's somewhat over complicated. Think like a guitarist and a guitar teacher and reference online materials. When I was a student, my teacher at Berklee had drawn out some simple long guitar fret notation and drew the triads 3 strings up and down the whole length or the useful length of the fretboard 3 strings at a time. So there was an easy view and down the fretboard.

→ Triads rebuilt as long three-string strips. This set house rule 4 for everything after it.

**12:44** Yep make me the 3-4-5-6-7 string arpeggio patterns and some of them can be in the middle strings you know or low strings doesn't all have to go to the e strings.  I need a reference for the patterns I don't always use. Focus on patterns guitarists use to actually sweep and play and drill

→ Arpeggios › sweep shapes on 3 to 7 strings, on every string group.

**13:02** Do the modules so far include exotic options like whole tone, diminished, half diminished, super locrian, altered, Hungarian minor, Byzantine, melodic minor and how to ise the variable ascending and descending notes on it

→ Answered: partly. Half-diminished (Locrian ♮2), super Locrian (altered) and melodic minor were in as modes; the rest were missing.

**13:04** Edit all the modules to include that stuff

→ The exotic and symmetric family in the engine and every tab: whole tone, both diminished scales, Hungarian minor, Byzantine, and classical melodic minor with its own notes going up and coming down.

**13:28** Yeah in general this should all be in one tool rather than many separate tools and my goal would be for you to once were satisfied write it to my GitHub as a page [like the earlier potatopirate project]. For now let's build the tapping arpeggio and drill guide, this will probably be a lot less robust, and I'm pretty comfortable wit trapping but wondering as we've approached more modern guitar playing if there's more multi string tapping and tapping as an add on to arpeggios or as an add on to scale runs. Basically want a breakdown of modern applications and exercises for tapping based on high quality internet content, formal guitar pedagogy, cool songs like sea of lies etc

→ Tapping.

**14:04** Yes please go ahead and publish and also make sure we have a doc that summarizes everything we worked on and why (based on my prompts) so that you can pick up in another thread or so another llm reviewer will understand in detail what we're doing here

→ The site, the repo, and the handoff file this documentation replaces.

**15:48** You can't turn on GitHub pages for me?  Why don't you look at the Berklee metal syllabus, add harmonic major to the tool, and let me know any other general gaps that I might find useful whether for this tool or just generally for life.  I have fretboard biology but only did level 1 units 1&2 so far which reminded me why I never really fully got into the former college style study of guitar and keep kind of staying where I'm at, being ear and finger and pattern focused and learn by looking at songs and through experimentation (it's boring)… but I do have a much more thorough understanding of music than you'd expect based on that description from years of learning and learned the most from my old teachers who gave me guitar specific and tab and box and chord diagram focused tools for me to work with rather than having. Looking at fretboard biology once inside the course is what got me thinking that I should just build a tool like this that lets me get to what I want to use and apply faster. But there may be things I'm not thinking about here.  Like maybe we could build some kind of chord progression auditioning tool, that builds off the rest of the tool.   But you also surf these curricula especially the metal one or also just online content focused on more advanced players and let me know if there's other exercises shapes boxes techniques etc we should consider adding

→ Harmonic major and its seven modes in every tab; a gap review against Berklee Online's Metal Guitar syllabus; the Auditioner idea. Pages could not be switched on from Claude's sandbox; the owner switched it on.

**16:06** Add the pentatonics. Probably also have a tab or chapter or section which explains how the other scales and modes emerge from or are built on the pentatonics and the caged octave shapes. I don't need rhythm or ear training work right now. I might want to develop a tool down the road to hear the feel rather than academic count of different and more complex time signatures. One thing I learned at Berklee is that karnatic counting with syllables makes irregular groupings much easier. But yeah for now I would start with the pentatonics and caged octave shapes as a base reference but not to take away from the stuff I asked you about how to apply things in context of the music I like. And then two auditioners. Simple first, to hear scales modes inversions arpeggios etc over a chord instead of over a drone. And then a more full progression auditioner where I can set up a custom progression to audition maybe starting with the suggested chords within a key or mode but be able to add other ones in, and either hear the chords alone or hear the other stuff over top

→ Pentatonics (octave shapes, CAGED frames, the pentatonic boxes, every scale grown from its pentatonic); Play over (Nothing, Drone, Chord) on every ▶; the Auditioner. The meter-feel tool went on the roadmap.

**17:11** From your suggestion of things to add, I want you to build arpeggio systems and scale sequences if you can find enough online content to be confident about what it is. But on GitHub, did you publish all of these separately? I wanted to ultimately unify everything into one cohesive comprehensive tool. Or are you pushing multiple pages that link easily between them to achieve the same goal? Answer that question bef for doing anything else

→ Answered first: GitHub had one site of linked pages, claude.ai had six artifacts; one app with tabs was recommended. Then Arpeggios › four systems, and Sequences, from Berklee's metal syllabus and magazine lessons.

**17:14** Doesn't need to be visually one single page just want everything to be part of the same unified tool clearly and not just, ok now open the next tool and now open the next tool. If that means A is necessary do A. But within one tool or one app, there can be multiple pages or sections you can tab between

→ One app: one page with tabs, one settings bar, links that carry context, one claude.ai artifact.

**17:15** And all the old pages definitely need to be updated to be as comprehensive and be cohesive with everything that came later without losing their intention or their ability to help me find the sounds and tools I want to work on the stuff I've been promoting about or the stuff needed for the album I've discussed throughout this project

→ Every older tab took the shared settings, backing, look and links without losing its content; Start's "Find a sound" map; colour chords and a tremolo backing in the Auditioner.

### Between threads

The owner had another AI assistant, Astra, audit v1 (his requests, the handoff file, the code, the sources and the app), first as a full audit and then as research on the questions that started the project. Both reports were pasted into the next prompt.

### The audit and v2 thread (from 21:45)

**21:45** Refer to recent guitar theory and harmony guide thread, starting a new thread for fresh context. Here was Astra's commentary. Then I asked Thanks can you do your own deep research on the questions that triggered this whole exercise? Though I'd say the band analyses of specific parts is less important than the broader tool now that I can hear the modes, it'd still be nice to have verification. I do think there are usability problems. In the auditioner, making custom progressions isn't that easy, and even in the standard one, the mode changes with every cord but what I was going for was hearing a single mode over a progression. though maybe there can be an option to audition the mode itself, then the mode moving per the chord, and then potentially even a pitch axis audition. I think there was some confusion to me on the modes tab about the slider and the mode atlas bc the tools had different playback functions and when i changed a mode or key selection it wasn't clear where it was going to change. To me the audition functionality should be woven throughout the other tabs , if its not too complicated to do so. AND can't you just go on ultimate guitar or songsterr or similar tab sites and inspect tabs yourself? or even look at screensohts of sheet music for big bands like coldplay. AND it said 2nd pasted text. I didn't read all its feedback. Skimming, it seemed like some stuff I didn't really care about like it had certain feature suggestions that i wasn't looking for. You have my original pompts and can use that to help triage it's recommendations. You can also use my desktop to do your own analysis.

→ A triage of Astra's recommendations against the prompts above: what he had asked for was planned; wrong notes and wrong text were listed as fixes; feature ideas he hadn't asked for were deferred. Its claims were rechecked in headless Chrome and node, and tab sites and scores were read in the desktop browser (section 9). Asked whether to build.

**22:10** Yeah I think build an update but lets also professionalzie this thing a little bit. Don't need to litigate what is kept from prompts or muse drafts or whatveer in the tool. the tool should be something universal i can use and build on over time and not subject to the whims of hte songs i listened to today. song/artist/genre analyses could go under their own tab, practical studies or something like that, and should also be selectable/tabbable/collapsible/frame based/etc/ somehow easy to navigate whatever you think makes sense. While you're at it also draft a new and complete documentation file that any LLM could understand including its prompt roots, and answer questions astra didn't know the answer to in there or include important contxt you know about me and the album that might preempt questions that we don't want to write into the tool itself.

→ v2, this version: the Studies tab (song, artist and genre material moved out of Modes, every example labelled); house rules 10 and 11; the Auditioner's three ways of listening, typed chords, insert and replace, undo, slash basses and per-chord scales; one active scale in Modes; My loop and one transport across the app; Triads' "Hear it in my loop"; wrong-note fixes in Sequences, string skipping, the tremolo, classical melodic minor and the chord-scale choice; corrected song analyses; this documentation, with the owner's personal and album context kept in a private copy outside the repo.


## 12. Picking this up

1. Read this file, then the tab you are changing (`src/<tab>.html`, `js/<tab>.js`) and the engine it calls.
2. The repo is the source of truth. Edit `js/` and `src/`, run `build.py` and the tests, and work on a branch; the owner merges to `main`, which redeploys the site. Then `build.py --inline` and republish the single-file build.
3. Keep the house rules (section 3). New song or artist material goes in Studies, with a source label.
4. When a request changes what the app does, add the prompt verbatim and what it produced to section 11, and update the sections it touches.
