# Guitar Grimoire · handoff

Read this first if you are picking the project up in a new thread, or reviewing it. It covers what was built, why, every prompt it was built from, how the code works, and what is still open.

- **Live site:** https://rohandang-alpha.github.io/guitar-grimoire/
- **Repo:** https://github.com/rohandang-alpha/guitar-grimoire (this file is `HANDOFF.md`; a copy lives in the claude.ai "Music" project as `theory/guitar-grimoire-handoff.md`)
- **Built:** Sunday Dec 6, 2026, in one long claude.ai thread (prompts from 06:25 to 15:48, US Eastern).

## 1. What this is

Rohan's "practical guitar grimoire for all things Rohan" (his words, 09:19): an interactive, playable reference built with Claude, one volume at a time. It started as a conversation about why certain albums sound the way they do, became a modal-harmony guide, then grew a triad map, sweep-arpeggio shapes and a tapping volume. At 13:28 he asked for everything to become one tool on his GitHub; at 14:04 he asked for it to be published along with this handoff; at 15:48 he asked for harmonic major and a gap review against Berklee's metal syllabus.

| Page | What it is | claude.ai artifact (private to Rohan) |
|---|---|---|
| `index.html` | Home: the settings every volume opens with (key, scale, guitar, tuning) and links to the volumes | none |
| `modes.html` | **Volume I · Modal harmony**: the theory and fretboard guide, plus the prompt log and Volume I's own handoff | [KSzRSNjyQAvThLVq5A1k5U](https://claude.ai/artifact/KSzRSNjyQAvThLVq5A1k5U), slug `95657a2f-6295-428c-8827-a10412f4d71f` |
| `triads.html` | **Volume II · Triad Map**: triads as long three-string strips up the neck | [SV2s3axwZsrR8SiRsSHLcQ](https://claude.ai/artifact/SV2s3axwZsrR8SiRsSHLcQ), slug `ce5e70a8-b364-41fa-8875-9d7c95c11f81` |
| `sweeps.html` | **Volume II, part 2 · Sweep Arpeggios**: 3- to 7-string sweep shapes with tab and drills | [6q18vzFwyEKDobywjdxDBz](https://claude.ai/artifact/6q18vzFwyEKDobywjdxDBz), slug `2f317a80-ccbc-458d-a8c4-eb2897e2fcc5` |
| `tapping.html` | **Volume III · Tapping**: modern tapping exercises generated in any key, with sources | [1g7nxSiv4jqtFNRiNCGJMW](https://claude.ai/artifact/1g7nxSiv4jqtFNRiNCGJMW), slug `05763165-da3f-4020-8c28-b88f3bcdcb71` |

The site and the artifacts are built from the same sources (section 6).

## 2. Who it is for, and the house rules

**Player.** Rohan is a largely ear-trained guitarist with Berklee-era theory. His base vocabulary is Aeolian, harmonic minor and Phrygian dominant ("so so common in metal"), so everything else is taught as a one-fret change from those. Rigs: an Ibanez 7-string (Alpha 527) in B standard or Drop A for rhythm; 6-string PRS guitars in D standard for leads. Defaults everywhere are B Aeolian on 7-string B standard; the 6-string default is D standard.

**Rules from the thread (keep them):**
1. Precise, calibrated, direct. Acknowledge errors plainly. No hedging, no unsolicited disclaimers.
2. Never editorialise about artists' politics or behaviour.
3. Every explanation in two layers: the theory, then the same idea in rock/metal guitarist terms on the fretboard (08:52).
4. Displays simple and intuitive, the way a guitar teacher draws them (11:39 feedback on the first Triad Map). When in doubt, cut.
5. 6- and 7-string versions of every box and grip (09:19). No 8-string material.
6. Every module covers all 34 scales: the major, harmonic-minor, melodic-minor and harmonic-major modes plus the exotic and symmetric scales, including classical melodic minor's different notes going up and coming down (13:02, 13:04, 15:48).
7. No album assignments in theory guides (don't tell him which of his songs should use what). No trivia about where bands are from.
8. New chord analyses and song claims: search and cite, don't guess. Label source authority: the artist explaining it > a magazine lesson > a lesson site > forums, chord sites and GearStrings (low).
9. Song-style exercises are patterns in the player's style, not transcriptions.

## 3. Timeline: every prompt, and what it produced

Prompts are verbatim (typos included), in order. "→" is what was built or answered, with Volume I chapter numbers where relevant. Before 08:07 the thread was conversation; those answers were folded into Volume I.

**06:25** I don't know if this is something you can help me with but certain albums or songs have kind of a harmonic feel that sticks out from the rest of a bands catalogue. Viva la Vida is an example. Is there any analysis of the music theory of viva la Vida the album that looks at why songs like yes and cemeteries of London and violet hill and so on and so forth have such an interesting "European" feel, they don't feel like a bunch of standard major or natural minor songs and sections
→ Volume I, IX (Coldplay).

**06:38** Is this stuff similar to what Radiohead does on songs like airbag, subterranean homesick alien, paranoid android, etc. ok computer has a lot of songs that sound "modal"
→ IX (Radiohead).

**06:47** Decemberists especially peak crane wife and hazards of love era often sound super medieval, and kind of specifically like Medieval British isles music. Not always, but often. Any sense of what they're doing? Or any be looking at English Irish welsh Scottish folk theory and harmony would inform if we cant figure it out from the band. Frank turner england keep my bones captures a similar feel to a lesser extent
→ IX (British Isles folk), II (hexatonics).

**06:53** I think I'm totally making this name up but per Nilsson is always popping up on my YouTube algo being like oh hey here's this 6 tone super Locrian weird mode try it in your solo. You mentioned 5 and 6 tone versions of can you break down what those are in the Celtic tradition and then also which such scales are often used in the Scandinavian/euro metal tratotooks
→ V (the six-note super Locrian), II (hexatonics), III (atlas).

**07:01** How does all of this relate to scandi bands that sound kind of folky or medieval at times like opeth on benighted or I guess even when opeth gets more proggy but not fully proggy like on watershed and ghost reveries. Or on the less proggy more folky sounding end, Katatonia on songs like old heart falls. In flames on jester race there's lots of folky sounding acousting and lead guitar parts on that album
→ IX (Scandinavian folk-metal), IV (open strings).

**07:10** Certain things I already do a lot. Aelion, harmonic minor, Phrygian dominant bc they're so so common in metal. That's the base vocab. In flames early on seems to do some different stuff and maybe there coming from the 6/8 and Dorian stuff. Would have to look at specifics and see. And then obviously in metal and prog we do a lot of accidental stuff , weird rhythms chromatic sus etc. but I was wondering if there are some basic principles I can capture. As starting points. Next talk to me about grunge harmony. What are the common tricks that have the 90s their signature sound
→ II (the brightness ladder as the starting point), IX (grunge). Early In Flames is still open.

**07:24** Thrice in major minor and opeth on watershed both talked shout the major minor thing
→ IX (parallel major/minor).

**07:28** Last category, can you deep dive progressive Metal soloing harmonic ideas. I know a lot is borrowed from jazz and fusion but it's not truly jazz and fusion it's still over metal riffs and sometimes implies more interesting harmony over fairly standard looking backing riffs and stuff. Can you deep dive modern progressive metal solo harmony for me
→ VI (prog-metal solo toolkit).

**07:36** Triad/interval group composition was mentioned time at Berklee by guy who wrote exiles gate. He did a performance that even the Berklee prog nerds myself included were like wtf is happening and it kind of lulled us to sleep with harmonic rhythmic and compositional over complexity lol
→ IX (the "anchor rule": complexity needs a repeated motif), VI tool 10.

**07:45** I think pitch axis theory is really going to help my soloing. I think that's what happens on Katatonia passer a relatively straightforward riff with a really exotic sounding solo over top
→ VII (Katatonia, "Passer").

**07:49** Well I don't think any of these prog guys are literally staying on one power chord for the whole solo. Anyways talk to me more about Guthrie's theory and harmony tics
→ VI (pitch-axis scope: 2–4 bar loops, never a whole solo on one chord), VIII (Guthrie Govan).

**08:07** Can you write out a deep dive guide including guitarist style fretboard mode boxes including 3 and 4 note per string versions and chords that go under each mode. Have a scale and chord and mode reference section guitar grimoire style section, and the genre or subgenre or theme section to explain with song examples and band and artist examples, and include a section that had my prompts and questions bc I may have other LLMs build on it in the future
→ Volume I: III (atlas), IV (chord lab), IX (genre map), XI (prompt log and handoff).

**08:52** I had asked muse some questions about different albums and artists and genres and the underlying harmonic ideas in a way that can be applied to my playing and songwriting and soloing now and in the future. I think it's not as smart or detailed as I like nor does it make really visually appealing outtakes. Somewhere in the docs are my original prompts. Read those. Read its outputs. Do your own analysis. Compare and build on its analysis. Built a really detailed visually appealing theory and harmony guide oriented in a way that a largely ear trained guitarist like me will appreciate… theoretically explanations should be explained but then secondarily broken down into rock and metal guitarist friendly terminology. Scale and chord boxes need to be visually readible in guitar friendly format.
→ Volume I as a whole. "Muse" is another AI assistant; its two drafts were read, checked and rebuilt, and chapter X audits them.

**09:19** I think include 6 and 7 string versions of the boxes and chord diagrams and also include the traditional scale and mode boxes mkt just 3 and 4 note per string those were the extra asks for me. Don't have to do it now but as a next step in the future I'll ask you to build me triad map and 3-4-5-6 string arpeggio patterns for guitar as well as tapping ones traditional and more cmlkdx multi string ones like satch midnight or Dave martone. Over time we'll build ourn own practical guitar grimoire for all things Rohan. Just sending this to you now for organizational planning
→ Every box and grip in 6- and 7-string versions; traditional positions added to III; the roadmap.

**11:07** I'll need to look through this and will probably have formatting feedback and requests for how to display things in simple and intuitive ways but first glance looks like a good start. Let's start building the triad maps up and down the neck including 7 string including dropped d/drop b tunings for 6 and 7 strings respectively and make it easily filter able by key/mode etc. lots of cool riffs are built on moving unusual triads around so one thing is a view that filters by key is cool but I've got to have some kind of reference view where it's easy to find unusual triads I could borrow from related keys or modes and pull them in
→ Volume II, Triad Map v1 (finder table, filters, relation readouts). Superseded at 11:39.

**11:39** That's cool but I think it's somewhat over complicated. Think like a guitarist and a guitar teacher and reference online materials. When I was a student, my teacher at Berklee had drawn out some simple long guitar fret notation and drew the triads 3 strings up and down the whole length or the useful length of the fretboard 3 strings at a time. So there was an easy view and down the fretboard.
→ Triad Map rebuilt as the long three-string strip sheet (v2). This feedback set the "simple, teacher-style" rule for everything after it.

**12:44** Yep make me the 3-4-5-6-7 string arpeggio patterns and some of them can be in the middle strings you know or low strings doesn't all have to go to the e strings.  I need a reference for the patterns I don't always use. Focus on patterns guitarists use to actually sweep and play and drill
→ Volume II, part 2: Sweep Arpeggios.

**13:02** Do the modules so far include exotic options like whole tone, diminished, half diminished, super locrian, altered, Hungarian minor, Byzantine, melodic minor and how to ise the variable ascending and descending notes on it
→ Answer: partly (half-diminished = Locrian ♮2, super Locrian = altered and melodic minor were already in as modes); the rest were missing.

**13:04** Edit all the modules to include that stuff
→ A fourth scale family, "Exotic and symmetric", in the engine and every page: whole tone, diminished whole-half and half-whole, Hungarian minor, Byzantine (double harmonic major), classical melodic minor (raised 6 and 7 going up, natural minor coming down). Volume I chapter III+.

**13:28** Yeah in general this should all be in one tool rather than many separate tools and my goal would be for you to once were satisfied write it to my GitHub as a page [like the earlier potatopirate project]. For now let's build the tapping arpeggio and drill guide, this will probably be a lot less robust, and I'm pretty comfortable wit trapping but wondering as we've approached more modern guitar playing if there's more multi string tapping and tapping as an add on to arpeggios or as an add on to scale runs. Basically want a breakdown of modern applications and exercises for tapping based on high quality internet content, formal guitar pedagogy, cool songs like sea of lies etc
→ Volume III: Tapping.

**14:04** Yes please go ahead and publish and also make sure we have a doc that summarizes everything we worked on and why (based on my prompts) so that you can pick up in another thread or so another llm reviewer will understand in detail what we're doing here
→ This site (one tool: shared nav and settings), the repo, and this handoff.

**15:48** You can't turn on GitHub pages for me?  Why don't you look at the Berklee metal syllabus, add harmonic major to the tool, and let me know any other general gaps that I might find useful whether for this tool or just generally for life.  I have fretboard biology but only did level 1 units 1&2 so far which reminded me why I never really fully got into the former college style study of guitar and keep kind of staying where I'm at, being ear and finger and pattern focused and learn by looking at songs and through experimentation (it's boring)… but I do have a much more thorough understanding of music than you'd expect based on that description from years of learning and learned the most from my old teachers who gave me guitar specific and tab and box and chord diagram focused tools for me to work with rather than having. Looking at fretboard biology once inside the course is what got me thinking that I should just build a tool like this that lets me get to what I want to use and apply faster. But there may be things I'm not thinking about here.  Like maybe we could build some kind of chord progression auditioning tool, that builds off the rest of the tool.   But you also surf these curricula especially the metal one or also just online content focused on more advanced players and let me know if there's other exercises shapes boxes techniques etc we should consider adding
→ Harmonic major and its seven modes added as a fourth family in the engine and on every page (Volume I atlas, nudge list and chord-to-scale table; Triad Map home keys and borrowing; the sweep page's scale card; tapping). The Berklee Online Metal Guitar syllabus was compared with the tool; the gaps and proposals, including the progression auditioner he suggested, are in section 8. GitHub Pages can't be switched on from a Claude session (that API path is blocked), so he turns it on in the repo's Settings → Pages.

## 4. The volumes

### Volume I · Modal harmony (`modes.html`)
Chapters: Read me (two layers, four words) · II The brightness ladder · III Mode atlas: 34 scales on your instruments · III+ Outside the four families (symmetric and exotic) · IV Chord lab (grips with the interval under every string) · V The hexatonic engine (two triads, one missing note) · VI Prog-metal solo toolkit · VII Katatonia "Passer" (a harmonic-minor read) · VIII Guthrie Govan's harmonic habits · IX Genre map (the same tools in six accents) · X Audit of Muse's two drafts · XI Prompts, roadmap and an LLM handoff (copy button).

Framework, in short:
- **Brightness ladder** on a fixed root: Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian. Each step flattens one note (♯4, 7, 3, 6, 2, 5).
- **Words:** *tell* = the note that separates a mode from its ladder neighbour; *rub* = a scale tone a half step above a tonic-chord tone (Ionian/Mixolydian 4; Aeolian ♭6; Phrygian ♭2, ♭6; Locrian ♭2; none in Lydian, Dorian, melodic minor, Lydian dominant); *exit* = a note outside the mode (not an avoid note). Roman numerals are measured against the major scale on the same root.
- The 21 modes of harmonic minor, melodic minor and harmonic major are each one note moved a fret from a scale you know: 19 from a ladder mode, Ultralocrian from Altered, Lydian augmented ♯2 from Lydian ♯2.
- **Harmonic major** (added 15:48): Ionian with a ♭6. Modes: Dorian ♭5, Phrygian ♭4, Lydian ♭3, Mixolydian ♭2, Lydian augmented ♯2, Locrian ♭♭7. Chords: I, ii°, iii, iv, V, ♭VI+, vii°7. Uses: the minor iv in a major key; V7♭9 to a major I (Mixolydian ♭2); a 7♯9 with both 3rds (Phrygian ♭4); vii°7 to a major I (Locrian ♭♭7).
- **Hexatonics:** two ladder neighbours minus the note they disagree on. **Triad pairs:** two triads a whole step apart give six notes (two majors = IV + V of some key, missing that key's 3rd): one device behind Celtic hexatonics, the F + G over Dm7 lesson, Per Nilsson's six-note altered sound (E♭ + F over A7) and the "Abasi" E + F♯m set.
- **Boxes:** traditional five positions (CAGED windows), 3-notes-per-string (one per scale degree), 4-notes-per-string as two-string octave cells. A 7-string box = the 6-string box plus the low string.
- Up/down lines for classical melodic minor; the chord beats the direction (V keeps the raised 7, iv keeps the ♭6).

Corrections to Muse's drafts (chapter X has details): "avoid notes" were really exits; Opeth "Benighted" Gmaj7/E = Em9; Phrygian = Aeolian with ♭2 only; draft 1's harmonic-minor chord qualities were wrong; hexatonic spellings fixed; E-A♯-D-G♯ is an E7♯11 shell, not quartal; C+ = E+ = G♯+; "CAFO" is on the 2009 debut; "Passer" read as A harmonic minor heard from F (ear-level hypothesis); STP "Vasoline" E♭ = borrowed ♭VI; three unverified claims dropped.

### Volume II · Triad Map (`triads.html`)
- One long three-string strip per adjacent string set (3-2-1, 4-3-2, 5-4-3, 6-5-4, and 7-6-5 on 7-string), every grip boxed and labelled root position / 1st / 2nd inversion. Frets 0–15 by default (always holds all three inversions) or 0–24.
- Second view: every triad of the key up one string set.
- Chord picker: key + any of the 34 scales; in-key triads; **Borrow** (every triad with exactly one note outside the key, grouped by the scale it comes from and what that scale changes, the answer to the 11:07 "unusual triads I could borrow" ask); **Any triad** (maj, min, dim, aug, sus2, sus4).
- Laptop: strips run horizontally like tab. Phone: strips stand upright like chord charts.
- Teaching sources the layout follows: Berklee Online (Rick Peckham, Guitar Chords 101), Premier Guitar "How to Map Triads", Guitar World (Andy Aledort) major triads all over the neck, Premier Guitar "Future Rock: Shredding Triads".
- v1 (removed): 60-cell finder table, filters, voice-leading readouts, recipes, grip catalogue.

### Volume II, part 2 · Sweep Arpeggios (`sweeps.html`)
- Any root; major, minor, dim, aug, maj7, 7, m7, m7♭5, dim7; 3 to 7 strings on every adjacent group (e.g. 5 strings: 5-1, 6-2, 7-3), not just groups ending on the high E (12:44).
- Shape rules: consecutive chord tones; one note per string, or two joined by hammer-on/pull-off; a five-fret box (body span ≤ 4); a reach on the top string is marked "stretch or tap". Ranking prefers four-fret boxes and two-note turnarounds on the top (and bottom) string, and penalises two-note middle strings, rolls and long reaches. Reproduces the stock shapes (e.g. 5-string Am at the 12th fret: 12-15, 14, 14, 13, 12-17).
- Per shape: a small box with the sweep path, tab of the up-and-back cycle with pick strokes (⊓ V) and h/p, fingering, play button.
- Drills: climb the neck, down the string groups, changes in one spot, and through any chosen scale ("Arpeggios inside a scale" card).

### Volume III · Tapping (`tapping.html`)
Every exercise is generated for the key, scale and tuning, and runs through the scale's changes (minor: i–♭VI–♭VII–v; major: I–vi–IV–V; symmetric: degrees 1, 3, 5, 7). Cards:
0. Set-up: fret wrap or hair tie, tapping with the middle finger while holding the pick, low action, compression.
1. One string through the changes (tap–pull-off–hammer-on, "Eruption").
2. Taps in scale runs: Greg Howe's linear tapping (two fretted notes + tap per string, hammer-ons from nowhere) and Dave Martone's low–high–low–mid–high–mid order.
3. Taps on top of sweeps (Michael Angelo Batio; two-finger version).
4. String-skipping tapped arpeggios, "Sea of Lies" style: triads and 7th chords on strings 5, 3, 1.
5. Two-hand broken chords, "Midnight" style.
6. Octave mirror on the low strings ("CAFO", Joel Hoekstra).
7. Tapped harmonics over chords.
8. Clean two-hand textures (Covet, Chon, Stanley Jordan) in a 3+3+2 cell.
Plus a songs/players table with authority tags, a 20-minute session plan and method books (Chapman *Free Hands*, Stanley Jordan's touch-technique article, Brooks & Alexander *Rock Guitar Tapping Technique*, Baxter *Legato & Tapping Rock Guitar Etudes*, Scott Allen *Tapping A to Z*). Every source link on the page was checked against search results during the build.

### The one site (`index.html` and the nav)
Requested at 13:28. Built as a multi-page static site rather than a single-page rewrite: each volume keeps its tested code, and the "one tool" part comes from one navigation bar on every page and **shared settings**. Pick key, scale, guitar and tuning on the home page or on any volume; every other volume opens with them (`js/shared.js`, browser `localStorage` key `grimoire-shared-v1`). Volume I takes the key and scale, and only the tunings it offers (D or E standard; B standard or Drop A), and writes tunings back only when they are changed there. The sweep page maps the key and scale onto its "Arpeggios inside a scale" card.

## 5. Code map

No framework and no dependencies: plain HTML, CSS and JavaScript, drawn as SVG from data, with Web Audio (Karplus–Strong pluck) for sound. Python only for the template build and the browser tests.

```
index.html modes.html triads.html sweeps.html tapping.html   built pages (served by GitHub Pages)
js/engine.js      GR: tunings, the 34 scales and their metadata, spelling, chords, boxes, voicings, SVG drawing
js/triad.js       GR.T: triad shapes, string sets, home-key analysis, borrowing
js/arp.js         GR.A: sweep-shape search, ranking, placement, fingering, pick-stroke cycles
js/modes.js       Volume I page script        js/triad-map.js   Triad Map page script
js/sweeps.js      Sweep page script           js/tapping.js     Tapping page script (exercise generators, tab, audio)
js/shared.js      settings shared across pages    js/home.js    home page script
src/*.html        page templates (markup and CSS) with script placeholders
build.py          builds the site; --inline builds single-file versions into dist/ for claude.ai artifacts
tests/            engine, triad and site tests
```

Engine facts worth knowing:
- Notes are MIDI numbers; pitch classes 0–11 (C = 0). Strings are indexed from the lowest (0) up. Tunings: `d6` D standard, `e6` E standard, `dd6` Drop D, `dc6` Drop C, `db6` Drop B, `b7` B standard (7), `a7` Drop A (7).
- `GR.MODES` (34): families `maj` (major-scale modes), `hm` (harmonic minor), `mm` (melodic minor), `hx` (harmonic major: `harmonic-major`, `dorian-b5`, `phrygian-b4`, `lydian-b3`, `mixolydian-b2`, `lydian-aug-s2`, `locrian-bb7`), `ex` (exotic and symmetric: `whole-tone`, `dim-wh`, `dim-hw`, `hungarian-minor`, `byzantine`, `melodic-classical`). Exotic entries carry `tq`/`ct` (tonic chord), `parent`, optional explicit `chords`, and for classical melodic minor `down` and `alt`.
- Main calls: `chordsOf(mode, root, which)` (n-note scales; `'down'` for the descending form), `chordsIn`, `tokens(mode)`, `npsBox`, `posBox`, `posWindows`, `cellBox`, `tetra`, `triadVoicing(pcs, tuning, target)`, `fretboardSVG`, `chordSVG`.
- Each page keeps its own state in `localStorage` (`mhg-v1`, `grimoire-triad-sheet-v2`, `grimoire-sweeps-v1`, `grimoire-tapping-v1`) plus the shared key.

## 6. Build, test, publish

```
python3 build.py                 # site pages at the repo root
python3 build.py --inline        # dist/modes.html etc., one self-contained file each
node tests/test_engine.js        # spelling, boxes, chords, exotic scales
node tests/test_triad.js         # triad shapes, string sets, borrowing
python3 tests/test_site.py       # every page loads, nav, phone width, settings carry across pages
python3 tests/test_all_scales.py    # all 34 scales on every page, laptop and phone widths
python3 tests/test_tapping_all.py   # every key x 34 scales x 7 tunings on the tapping page (a few minutes)
```
The browser tests need Playwright for Python and Chrome or Chromium (`CHROME=/path/to/chrome`).

- **Site:** push to `main`; GitHub Pages serves the repo root (`.nojekyll` is set).
- **claude.ai artifacts:** run `build.py --inline` and publish `dist/<page>.html` as `index.html` to the artifact slug in section 1. Those pages link to each other by artifact URL; the site build turns the same links into relative ones.
- Checks run during the build thread, beyond the repo tests: Triad Map 5,700 renders per screen size plus 1,248 clicks through the exotic home keys; Sweep Arpeggios all 8,640 tuning × group × root × chord combinations give 2–4 shapes that obey the rules, plus 741 + 588 clicks; Volume I every scale, view and position at laptop and phone widths; Tapping all 2,856 key × scale × tuning combinations (after harmonic major).

## 7. Decisions, and why

- **Hand-built pages, one engine.** Each volume had to work as a single self-contained claude.ai artifact, so no framework; the shared engine keeps spelling and shapes identical across volumes.
- **Generated, not drawn.** Every diagram comes from the engine for the chosen key, scale and tuning, so 6- and 7-string versions and drop tunings come free (09:19, 11:07).
- **Simple beats complete** (11:39). The Triad Map lost its finder table and readouts; later volumes start from what a teacher would draw on staff paper.
- **Exotic scales as their own family**, with explicit chords where stacking thirds fails (the diminished scales) and two forms for classical melodic minor (13:04). Harmonic major joined later as a fourth family of seven modes (15:48), because Berklee's metal course teaches it as a scale system alongside major, harmonic minor and melodic minor.
- **Tapping from sources, not transcriptions** (13:28): each card names the players and lessons it draws on, tagged by authority.
- **Multi-page site, shared settings** (13:28, 14:04): the fastest safe way to one tool without rewriting four tested pages. A single-screen app is possible later if he wants it.

## 8. Open items and next steps

- **Formatting feedback.** At 11:07 he said he would have formatting feedback and requests for simpler displays; none has come in yet. Ask before large redesigns.
- **Volume I open threads:** "Passer" (confirm the tuning and the intro solo's notes against the audio, whether the D of A harmonic minor is played, the B5 section); early In Flames (his hunch: 6/8 and Dorian; needs specific songs and transcriptions); Per Nilsson's posts (verify).
- **Possible additions if he asks:** diagonal dim7 and maj7 sweeps; arpeggios with added 9ths; economy-picked scale sequences; selective picking (Tosin Abasi); tapped slides; eight-finger patterns; 7th-chord versions of the two-hand tapping cards; song examples for the exotic scales (research and cite).
- **Proposed next (from the 15:48 review; not built yet; ask which first):**
  1. *Progression auditioner* (his idea): pick chords from the key, the borrow list and the Triad Map moves; loop them with strum, arpeggio or palm-muted patterns at a tempo; show 6/7-string grips with the nearest voice leading and the scale (and its tell) over each chord.
  2. *Pentatonic and two-notes-per-string systems*: the five pentatonic boxes, modal pentatonics, two-note-per-string patterns (Berklee Metal Guitar lessons 1, 2, 7, 9).
  3. *Rhythm*: odd groupings over 4/4 (e.g. 3-3-2, 5-5-6, 7-7-2), polymeters and metric modulation, with a click (lesson 5; Premier Guitar polymeters lesson).
  4. *Arpeggio additions*: 7th arpeggios in inversions as position shapes, picked string-skipping 7ths, open (spread) triads and octave displacement (lessons 6, 10, 11).
  5. *Scale sequences*: groups of 3, 4 and 6 and interval sequences in any box, with tab and playback.
  6. *Reverse lookup*: tap the notes of a riff or solo, see which of the 34 scales and which chords fit.
  7. *Picking mechanics*: notes linking exercises to Cracking the Code's escape-motion ideas.
- **If the repo is renamed:** update `REPO` in `build.py` and the links in `src/modes.html`.

## 9. Picking this up

1. Read this file, then the volume you are changing. The claude.ai "Music" project has per-volume notes (`theory/modal-harmony-grimoire-vol1.md`, `theory/triad-map-vol2.md`, `theory/sweep-arpeggios.md`, `theory/tapping-vol3.md`).
2. Work in this repo: it is the source of truth. Edit `js/` and `src/`, run `build.py` and the tests, commit and push; Pages redeploys. Refresh the matching artifact if the page also lives in claude.ai.
3. Keep the house rules in section 2. When a request changes what a page shows, add the prompt and the answer to Volume I's prompt log (`src/modes.html`, chapter XI) and to section 3 here.
