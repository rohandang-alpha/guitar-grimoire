# Guitar Grimoire · handoff

Read this first if you are picking the project up in a new thread, or reviewing it. It covers what was built, why, every prompt it was built from, how the code works, and what is still open.

- **Live site:** https://rohandang-alpha.github.io/guitar-grimoire/ (GitHub Pages is not switched on yet; the owner turns it on in the repo's Settings → Pages → Deploy from a branch → `main`, `/ (root)`. The Pages API is not reachable from Claude's sandbox.)
- **claude.ai artifact (the whole app, private to Rohan):** [UVtgpUC4szQrPENMa8cATC](https://claude.ai/artifact/UVtgpUC4szQrPENMa8cATC), slug `deaf6c1d-f775-4018-8a57-1c9608bf033b`
- **Repo:** https://github.com/rohandang-alpha/guitar-grimoire (this file is `HANDOFF.md`; a copy lives in the claude.ai "Music" project as `theory/guitar-grimoire-handoff.md`)
- **Built:** Sunday Dec 6, 2026, in one long claude.ai thread (prompts from 06:25 to 17:15, US Eastern).

## 1. What this is

Rohan's "practical guitar grimoire for all things Rohan" (his words, 09:19): an interactive, playable reference built with Claude, one volume at a time. It started as a conversation about why certain albums sound the way they do, became a modal-harmony guide, then grew a triad map, sweep-arpeggio shapes and a tapping volume. At 13:28 he asked for everything to become one tool on his GitHub; at 14:04 he asked for it to be published along with this handoff; at 15:48 he asked for harmonic major and a gap review against Berklee's metal syllabus; at 16:06 he asked for the pentatonics and CAGED as a base reference, a way to hear everything over a chord instead of a drone, and a progression auditioner. At 17:11 he asked for arpeggio systems and scale sequences, and whether the volumes had been published separately; at 17:14 and 17:15 he asked for one unified tool with tabs, and for the older volumes to be brought up to the newer ones without losing what they were for.

Since 17:14 it is **one app**: one page (`index.html`; `dist/grimoire.html` for claude.ai) with nine tabs and one settings bar.

| Tab | Section | Template · script |
|---|---|---|
| Start | the tabs, and "find a sound": where each kind of sound is worked out | `src/start.html` · `js/start.js` |
| Pentatonics | **Volume 0 · Pentatonics & CAGED** | `src/pentatonics.html` · `js/pentatonics.js` |
| Modes | **Volume I · Modal harmony** | `src/modes.html` · `js/modes.js` |
| Triads | **Volume II · Triad Map** | `src/triads.html` · `js/triad-map.js` |
| Arpeggios | **Volume II, part 2**: sweep shapes plus four arpeggio systems (17:11) | `src/sweeps.html` · `js/sweeps.js` |
| Sequences | **Scale sequences** (17:11) | `src/sequences.html` · `js/sequences.js` |
| Tapping | **Volume III · Tapping** | `src/tapping.html` · `js/tapping.js` |
| Auditioner | **The Progression Auditioner** | `src/progressions.html` · `js/progressions.js` |
| About | the prompt log, the roadmap, the LLM handoff (moved out of Volume I) | `src/about.html` · `js/about.js` |

The six earlier claude.ai artifacts are now pointer pages to the matching tab of the app: Volume I [KSzRSNjyQAvThLVq5A1k5U](https://claude.ai/artifact/KSzRSNjyQAvThLVq5A1k5U) (`95657a2f-6295-428c-8827-a10412f4d71f`), Triad Map [SV2s3axwZsrR8SiRsSHLcQ](https://claude.ai/artifact/SV2s3axwZsrR8SiRsSHLcQ) (`ce5e70a8-b364-41fa-8875-9d7c95c11f81`), Sweep Arpeggios [6q18vzFwyEKDobywjdxDBz](https://claude.ai/artifact/6q18vzFwyEKDobywjdxDBz) (`2f317a80-ccbc-458d-a8c4-eb2897e2fcc5`), Tapping [1g7nxSiv4jqtFNRiNCGJMW](https://claude.ai/artifact/1g7nxSiv4jqtFNRiNCGJMW) (`05763165-da3f-4020-8c28-b88f3bcdcb71`), Pentatonics & CAGED [XnmfrcthK6PbYi2nhUiXT7](https://claude.ai/artifact/XnmfrcthK6PbYi2nhUiXT7) (`f9562884-3702-4356-b66b-e05a437e7cfa`), Progression Auditioner [1j4YZtPKEViJAbNhfqvUxA](https://claude.ai/artifact/1j4YZtPKEViJAbNhfqvUxA) (`05df6c2d-593a-4c1e-8035-78b4ffeff0d3`). On the site, the old page names (`modes.html`, `sweeps.html`, …) redirect to their tab.

The site and the artifact are built from the same sources (section 6).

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

**16:06** Add the pentatonics. Probably also have a tab or chapter or section which explains how the other scales and modes emerge from or are built on the pentatonics and the caged octave shapes. I don't need rhythm or ear training work right now. I might want to develop a tool down the road to hear the feel rather than academic count of different and more complex time signatures. One thing I learned at Berklee is that karnatic counting with syllables makes irregular groupings much easier. But yeah for now I would start with the pentatonics and caged octave shapes as a base reference but not to take away from the stuff I asked you about how to apply things in context of the music I like. And then two auditioners. Simple first, to hear scales modes inversions arpeggios etc over a chord instead of over a drone. And then a more full progression auditioner where I can set up a custom progression to audition maybe starting with the suggested chords within a key or mode but be able to add other ones in, and either hear the chords alone or hear the other stuff over top
→ Volume 0, Pentatonics & CAGED (octave shapes and the five CAGED frames in any tuning; the five pentatonic boxes in 2 or 3 notes per string, with the blue note; each of the 34 scales drawn as a pentatonic box plus two notes; the pentatonics hiding inside each scale). "Play over: Nothing · Drone · Chord" on every play button of every page, defaulting to the scale's home chord. The Progression Auditioner. The odd-meter feel tool (Karnatic syllables) went on the roadmap, not built; no rhythm or ear-training work, as asked.

**17:11** From your suggestion of things to add, I want you to build arpeggio systems and scale sequences if you can find enough online content to be confident about what it is. But on GitHub, did you publish all of these separately? I wanted to ultimately unify everything into one cohesive comprehensive tool. Or are you pushing multiple pages that link easily between them to achieve the same goal? Answer that question bef for doing anything else
→ Answered first: GitHub had one site of seven linked pages sharing settings and a nav bar; claude.ai had six separate artifacts. Two ways forward were offered: (A) one app with tabs, or (B) tighter linked pages; A was recommended. After research (Berklee Online's Metal Guitar syllabus for arpeggios; Guitar World, Guitar Player, Premier Guitar, guitar9 and guitarlessons.com for sequences; confidence high for both), the Arpeggios tab's four systems and the Sequences tab (section 4).

**17:14** Doesn't need to be visually one single page just want everything to be part of the same unified tool clearly and not just, ok now open the next tool and now open the next tool. If that means A is necessary do A. But within one tool or one app, there can be multiple pages or sections you can tab between
→ The app: nine tabs, one settings bar, links between tabs that carry their context, one claude.ai artifact.

**17:15** And all the old pages definitely need to be updated to be as comprehensive and be cohesive with everything that came later without losing their intention or their ability to help me find the sounds and tools I want to work on the stuff I've been promoting about or the stuff needed for the album I've discussed throughout this project
→ Every older volume reads the shared settings (Modes now draws all seven tunings and the "Both guitars" view), plays over the same backing, uses the same paper-and-light-board look, and links to the other tabs; the Start tab's "find a sound" list points from sounds to the chapters that build them; colour chords and a tremolo backing in the Auditioner. Nothing was removed: the genre map, solo toolkit, "Passer", Govan, borrowing and every source stay. No song assignments (house rule 7).

## 4. The volumes

### Volume I · Modal harmony (Modes tab)
Chapters: Read me (two layers, four words) · II The brightness ladder · III Mode atlas: 34 scales on your instruments · III+ Outside the four families (symmetric and exotic) · IV Chord lab (grips with the interval under every string) · V The hexatonic engine (two triads, one missing note) · VI Prog-metal solo toolkit · VII Katatonia "Passer" (a harmonic-minor read) · VIII Guthrie Govan's harmonic habits · IX Genre map (the same tools in six accents) · X Audit of Muse's two drafts · Sources. Chapter XI (prompts, roadmap, LLM handoff) moved to the About tab at 17:14.

In the app (17:14–17:15): key, scale, guitar and tuning come from the settings bar, so Volume I now draws all seven tunings (Drop D, C and B included; the open-string chords fret a dropped low string two frets higher to keep each grip); the section keeps its own labels, clean or driven sound, and "This guitar / Both guitars" (both draws the 6-string and the 7-string side by side, as before). Picking a scale in the atlas sets the app's scale, so every tab follows it. The atlas links to the scale's pentatonic, triads, arpeggios, sequences and Auditioner loop. The rosewood boards became the shared light board: root red, the tell teal, chord tones solid ink, other scale notes hollow.

Framework, in short:
- **Brightness ladder** on a fixed root: Lydian, Ionian, Mixolydian, Dorian, Aeolian, Phrygian, Locrian. Each step flattens one note (♯4, 7, 3, 6, 2, 5).
- **Words:** *tell* = the note that separates a mode from its ladder neighbour; *rub* = a scale tone a half step above a tonic-chord tone (Ionian/Mixolydian 4; Aeolian ♭6; Phrygian ♭2, ♭6; Locrian ♭2; none in Lydian, Dorian, melodic minor, Lydian dominant); *exit* = a note outside the mode (not an avoid note). Roman numerals are measured against the major scale on the same root.
- The 21 modes of harmonic minor, melodic minor and harmonic major are each one note moved a fret from a scale you know: 19 from a ladder mode, Ultralocrian from Altered, Lydian augmented ♯2 from Lydian ♯2.
- **Harmonic major** (added 15:48): Ionian with a ♭6. Modes: Dorian ♭5, Phrygian ♭4, Lydian ♭3, Mixolydian ♭2, Lydian augmented ♯2, Locrian ♭♭7. Chords: I, ii°, iii, iv, V, ♭VI+, vii°7. Uses: the minor iv in a major key; V7♭9 to a major I (Mixolydian ♭2); a 7♯9 with both 3rds (Phrygian ♭4); vii°7 to a major I (Locrian ♭♭7).
- **Hexatonics:** two ladder neighbours minus the note they disagree on. **Triad pairs:** two triads a whole step apart give six notes (two majors = IV + V of some key, missing that key's 3rd): one device behind Celtic hexatonics, the F + G over Dm7 lesson, Per Nilsson's six-note altered sound (E♭ + F over A7) and the "Abasi" E + F♯m set.
- **Boxes:** traditional five positions (CAGED windows), 3-notes-per-string (one per scale degree), 4-notes-per-string as two-string octave cells. A 7-string box = the 6-string box plus the low string.
- Up/down lines for classical melodic minor; the chord beats the direction (V keeps the raised 7, iv keeps the ♭6).

Corrections to Muse's drafts (chapter X has details): "avoid notes" were really exits; Opeth "Benighted" Gmaj7/E = Em9; Phrygian = Aeolian with ♭2 only; draft 1's harmonic-minor chord qualities were wrong; hexatonic spellings fixed; E-A♯-D-G♯ is an E7♯11 shell, not quartal; C+ = E+ = G♯+; "CAFO" is on the 2009 debut; "Passer" read as A harmonic minor heard from F (ear-level hypothesis); STP "Vasoline" E♭ = borrowed ♭VI; three unverified claims dropped.

### Volume II · Triad Map (Triads tab)
- One long three-string strip per adjacent string set (3-2-1, 4-3-2, 5-4-3, 6-5-4, and 7-6-5 on 7-string), every grip boxed and labelled root position / 1st / 2nd inversion. Frets 0–15 by default (always holds all three inversions) or 0–24.
- Second view: every triad of the key up one string set.
- Chord picker: key + any of the 34 scales; in-key triads; **Borrow** (every triad with exactly one note outside the key, grouped by the scale it comes from and what that scale changes, the answer to the 11:07 "unusual triads I could borrow" ask); **Any triad** (maj, min, dim, aug, sus2, sus4).
- Laptop: strips run horizontally like tab. Phone: strips stand upright like chord charts.
- Teaching sources the layout follows: Berklee Online (Rick Peckham, Guitar Chords 101), Premier Guitar "How to Map Triads", Guitar World (Andy Aledort) major triads all over the neck, Premier Guitar "Future Rock: Shredding Triads".
- v1 (removed): 60-cell finder table, filters, voice-leading readouts, recipes, grip catalogue.
- In the app: the key and scale are the app's; a new key resets the sheet to the home chord. Under the sheet: add this chord to the Auditioner, or open it in Arpeggios; in the whole-key view, loop the key's chords or open the scale in the Modes atlas. Other tabs open chords here (an Arpeggios 7th chord shows its triad).

### Volume II, part 2 · Arpeggios (Arpeggios tab)
**Sweeps** (the original Sweep Arpeggios page):
- Any root; major, minor, dim, aug, maj7, 7, m7, m7♭5, dim7; 3 to 7 strings on every adjacent group (e.g. 5 strings: 5-1, 6-2, 7-3), not just groups ending on the high E (12:44).
- Shape rules: consecutive chord tones; one note per string, or two joined by hammer-on/pull-off; a five-fret box (body span ≤ 4); a reach on the top string is marked "stretch or tap". Ranking prefers four-fret boxes and two-note turnarounds on the top (and bottom) string, and penalises two-note middle strings, rolls and long reaches. Reproduces the stock shapes (e.g. 5-string Am at the 12th fret: 12-15, 14, 14, 13, 12-17).
- Per shape: a small box with the sweep path, tab of the up-and-back cycle with pick strokes (⊓ V) and h/p, fingering, play button.
- Drills: climb the neck, down the string groups, changes in one spot, and through any chosen scale ("Arpeggios inside a scale" card).

**Arpeggio systems** (17:11), next to the sweeps as tabs of their own, for the same chord (any root; maj, min, dim, aug, maj7, 7, m7, m7♭5, dim7), on every tuning. The engine is `js/arpsys.js` (`GR.AS`). Each card: a box with the line drawn through it, tab with pick strokes, ▶ over the chord. Each system has the theory and the guitar version on the tab, two drills (one along the chord's shapes, one through the key's triads or 7th chords, each shape the nearest to the last), and its sources.
- **CAGED positions.** Every chord tone inside the four-fret window of each CAGED frame of the root (`cagedRegions`; the A and E frames take the fret below them, where their 3rd sits), on every string, five shapes in neck order, named by frame. Drill: up one position, down the next.
- **Inversions.** A two-octave arpeggio from each chord tone on the lowest string (root position, 1st from the 3rd, 2nd from the 5th, 3rd from the 7th), fingered in one position by a search (`finger`: each note on the same string or the next, at most two a string, smallest fret span, then nearest the start); three a string or a six-fret span only if two-a-string in five frets fails. Shapes in neck order. Drill: climb through the inversions. Sources: Berklee Online Metal Guitar lessons 6 (7th arpeggios in every inversion), Shaun Baxter in Guitar Techniques (1-3-5-7, 3-5-7-1, 5-7-1-3, 7-1-3-5 to move along the neck), Guitar Player (inversions shorten the move to the next chord).
- **String skipping.** Two neighbouring chord tones on each of three strings with a string skipped between them (6-4-2 or 5-3-1; on 7-string also 7-5-3), one shape per starting chord tone. Between strings the line takes the lowest chord tone the hand reaches in position, which can jump past a chord tone (the card says how many); a stretch to six or seven frets is allowed and flagged when five won't do, and the other octave of the start note is tried. Source: Berklee lesson 10 (string-skipping 7th arpeggios in every inversion).
- **Spread triads.** Octave displacement: the middle note of a close triad up an octave, R-5-3, 3-R-5 and 5-3-R, repeating up the strings, about one note a string, skipping a string where the leap needs it; four notes on a 6-string, five on a 7-string when they fit one position. 7th chords use their triad. Sources: Berklee lesson 11 (octave displacement, open triad arpeggios), Premier Guitar "Style Guide: all about arpeggios" (spread shapes).
- Pick strokes in the systems are economy picking (down crossing up a string, up crossing down, alternating on one string), marked ⊓ V; the sweeps keep ⊓ V with h/p turnarounds.
- In the app: the chord root follows a new key (it loads the key's home chord); "Arpeggios inside the scale" uses the app's key and scale; links send the chord to the Auditioner or the Triads tab.

### Sequences (Sequences tab, 17:11)
A pattern walked through a box one scale step at a time, for the app's key and scale on any tuning. Engine `js/seq.js` (`GR.SQ`).
- **Boxes:** the scale's pentatonic (five boxes, two notes a string), CAGED (the five pentatonic boxes grown into the whole scale, `pentScaleBox`), or three notes a string (one box per scale note, `npsBox`). Notes in pitch order, duplicates dropped.
- **Patterns:** groups of 3, 4 and 6 (each group a run of neighbouring box notes, starting one note further on each time); intervals 3rds, 4ths, 5ths and 6ths counted in box steps (so in a pentatonic box "3rds" skip one box note, mostly a 4th; the caption lists the intervals the pairs actually make). Directions: up, down (from the top), up and down for groups; up, down and alternating ("sawtooth") for intervals.
- **Tab:** strict alternate picking from a downstroke, the first note of each group in red; rows sized to the screen. Played as triplets (3), 16ths (4 and the intervals) or sextuplets (6) at 40–180 bpm with the first note of each group accented, over the Play over backing.
- Sources on the tab: Guitar World (15 sequence patterns; Paul Gilbert's speed bursts), Guitar Player (3rds, sawtooth 5ths), Premier Guitar (Future Rock sequences; Sam Bell's seven 3NPS sequences), guitar9 (Killer Sequences), guitarlessons.com (3s, 4s and 6s). Berklee's metal syllabus has no sequences lesson; its nearest item is the "never-ending scale".

### Volume III · Tapping (Tapping tab)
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

### Volume 0 · Pentatonics & CAGED (Pentatonics tab)
Asked at 16:06 as "a base reference" that must not take away from the applied material, which stays in the other volumes. Four sections, each with the theory first and then the guitar version:
1. **Octave shapes.** Every root on the neck (frets 0–15) with the five CAGED frames bracketed above it and the octaves inside each frame joined in that frame's colour; a table of every octave shape in the current tuning (for E standard: 6→4 and 5→3 two frets up, 4→2 and 3→1 three up, 5→2 and 4→1 two back, 6→3 three back, 6→1 same fret two octaves), with the frames each appears in. Drop tunings and the 7-string come out of the same calculation (Drop D's low octave sits at the same fret; the low B behaves like a low E).
2. **The five pentatonic boxes.** Minor or major, plain or with the blue note (♭5, or ♭3 for the major blues), 2 or 3 notes per string. Box 1 starts on the root on the low string; each box is named by its CAGED frame (from the strings its roots sit on), because books number the major boxes differently. A whole-neck view brackets the boxes so you see them join.
3. **Your scale = a pentatonic + two notes.** For any of the 34 scales: the pentatonic it grows from (minor or major on the same root, whichever keeps more notes with the same degree number; ties go to the scale's 3rd), the pentatonic notes it moves one fret (shown gold with a dashed ring where they were), and the notes it adds (hollow; the tell in teal). The five boxes are the pentatonic boxes with those changes, which are the scale's five CAGED positions: A Aeolian box 1 comes out as the standard 5th-position fingering (G string 4-5-7), A Dorian adds the 4th-fret stretches on the D and G strings, A harmonic minor moves the ♭7 to the 7, E Phrygian dominant gives the open-position shape.
4. **Pentatonics hiding inside your scale.** Every complete minor or major pentatonic inside the scale, where it sits (frets up or down from the root), what it skips, and whether it carries the tell, drawn near box 1 and numbered from the scale's root: E Dorian → F♯m two frets up carries the 6; E Phrygian → Dm two frets down carries the ♭2; C Lydian → D major two up carries the ♯4; harmonic minor has none (its 7 breaks every one).
Plus a collapsible table of all 34 scales as "pentatonic, moves, adds, the pentatonic with the tell". Sources on the page: Premier Guitar's Fretboard Workshop (modes as pentatonic plus two), Guitar World's Metal for Life column (Dorian and Aeolian), Alex Skolnick on MusicRadar, Guitar Player's Pentatonic Substitutions, Premier Guitar's CAGED system lesson, Ry Naylor's octave shapes, Berklee Online's Metal Guitar course page (modal pentatonics as an outcome).

### The Progression Auditioner (Auditioner tab)
The 16:06 "full progression auditioner". Chords are stored as semitones above the key root plus their intervals, so a new key transposes the progression and a new scale re-reads it.
- **Add:** the key's triads and 7th chords (signature chords outlined); colour chords in the key (17:15: add9, m(add9), maj9, m9, 9, m11, 6/9, maj7♯11, sus2, sus4, 7sus4 and stacks of 4ths on every scale note, wherever every note is in the scale); the Triad Map's named moves (Phrygian half-step, Dorian lift, harmonic-minor V, villain chord…), borrowed triads one note outside the key grouped by the scale they come from, or any root and type. Each chord sounds as it is added. Presets start from the scale's own chords (home and signature, i–♭VI–♭VII–i or I–V–vi–IV, i/I–iv/IV–v/V, every chord in the key).
- **Edit:** move ← →, beats − +, remove; tap a chord to hear it and inspect it.
- **Play:** tempo 50–220, loop or once; backing Strum, Pad, Tremolo (17:15: the top two chord tones picked as fast repeated notes over a held bass, the post-rock and blackgaze texture), Arpeggio or Power chords (palm-muted, driven root–5th–octave 8ths from the lowest string of the chosen tuning); over the top: nothing (the chords alone), the key's scale, each chord's own scale, each chord's pentatonic, arpeggios, or voice-led triads. Lines move stepwise in 8ths and start each chord on the chord tone nearest the last note; triads take the inversion nearest the last one.
- **Over each chord:** the scale that fits it: of the 34 scales built on the chord's root whose home chord is this chord, the one that changes the fewest notes of the key (so a diatonic chord gets the key's own mode from that degree, and in B minor the harmonic-minor V gets F♯ Phrygian dominant, "A → A♯"). The scale's notes with the chord tones marked, and the scale in one of the key's five positions with the chord tones lit, labelled from the chord, from the key or by note name. While playing, this panel follows the chord.

### Play over (the settings bar)
The 16:06 "simple auditioner". `js/backing.js` draws "Play over: Nothing · Drone · Chord" in the app's settings bar, plus a root and a chord type that default to Auto. Auto is what the open tab gives (`auto()`): the scale's home chord (Pentatonics, Modes, Triads, Sequences), the chord being shown (Arpeggios), each chord of the exercise (Tapping, and the drills that run through changes). Volume I's ladder walk changes chord with each mode; its triad pairs play over the pair's context chord. In the Auditioner the backing is your progression; Play over applies to the other tabs. The backing is a soft pad (two detuned saws per chord tone, low-passed, with a bass note) or a root–5th drone, scheduled in the app's one audio context so it stays in time. The choice and the chord type are remembered; a fixed root lasts until reload.

### The app (17:14)
- **One page, nine tabs** (Start, Pentatonics, Modes, Triads, Arpeggios, Sequences, Tapping, Auditioner, About). Switching tabs does not reload; the address is `#tabname`, so a tab can be bookmarked. A hash naming a chapter (`#genres`, `#atlas`, `#passer`…) opens the tab it is in and scrolls to it.
- **One settings bar** under the tabs: key, scale (34), guitar, tuning (7), Play over. Every tab reads it; a change redraws the open tab and marks the others to redraw when opened. When the bar has scrolled away on a wide screen, the tab bar shows the settings as a button that brings it back. ■ Stop in the tab bar silences every tab.
- **Links between tabs carry context:** a chord from Triads or Arpeggios into the Auditioner or the other; a scale in Modes to its pentatonic, triads, arpeggios, sequences and Auditioner loop; Tapping's changes into the Auditioner; the Auditioner's chord into Triads and Arpeggios.
- **Start** lists the tabs and a "find a sound" map from sounds (dark but not plain minor; same root, the light changes; a loop that never lands; folk melody in heavy music; an exotic line over a plain riff; jazz vocabulary in a metal solo; chords that aren't power chords; wide, open lead lines; fast lines that aren't a scale run; clean post-rock textures) to the chapters that build them. Pointers only; no song assignments.
- **About** holds the prompt log (verbatim, with what each produced), the roadmap and the copyable LLM handoff, all moved from Volume I's chapter XI and updated.

## 5. Code map

No framework and no dependencies: plain HTML, CSS and JavaScript, drawn as SVG from data, with Web Audio (Karplus–Strong pluck) for sound. Python only for the template build and the browser tests.

```
index.html        the built app (served by GitHub Pages); modes.html, sweeps.html etc. are redirects to its tabs
src/app.html      the app shell: tab bar, settings bar, ■ Stop; placeholders for the sections' CSS, markup and scripts
src/<tab>.html    each tab's markup and CSS (start, pentatonics, modes, triads, sweeps = Arpeggios, sequences, tapping,
                  progressions = Auditioner, about)
js/app.js         GG: the app. Settings (key, scale, guitar, tunings), the settings bar, tabs, hash routing, links between tabs
js/engine.js      GR: tunings, the 34 scales and their metadata, spelling, chords, boxes, voicings, SVG drawing
js/triad.js       GR.T: triad shapes, string sets, home-key analysis, borrowing
js/arp.js         GR.A: sweep-shape search, ranking, placement, fingering, pick-stroke cycles
js/arpsys.js      GR.AS: CAGED position arpeggios, inversions, string skipping, spread triads, fingering search, pick strokes
js/seq.js         GR.SQ: sequence boxes, patterns, alternate picking
js/backing.js     GRB: "Play over", the backing pad and drone, the shared synth (pluck, strum, chug, tremolo), one audio context
js/<tab>.js       each tab's script: start, pentatonics, modes, triad-map, sweeps, sequences, tapping, progressions, about
tools/cssscope.py scopes a tab's CSS to its section at build time
build.py          builds index.html; --inline builds dist/grimoire.html (one self-contained file, the claude.ai artifact)
tests/            engine, triad, arpeggio-system and sequence tests (node); app, all-scales and tapping tests (Playwright)
```

How a tab plugs in:
- Each tab's script calls `GG.section(id, function (root, app) { …; return { render, open, stop, auto }; })`. `root` is its `<section>`; every query is scoped to it (`$ = s => root.querySelector(s)`) and its listeners sit on it, so tabs can't touch each other. `render()` draws for the current settings (it calls `app.load(S, SHARE)` to copy key, scale, guitar and tunings into its state); `open(params)` takes context from a link (`{ chord: { pc, iv } }`, `{ add: … }`, `{ progression: [...] }`, `{ scale: true }`, `{ system }`, `{ preset }`); `stop()` silences it; `auto()` is the chord its ▶ buttons play over.
- Tabs render lazily: the first time they are opened, and again after a settings change only when they are open or next opened.
- Settings: `GG.get()`, `GG.set(patch)` (validates, saves to `localStorage` `grimoire-shared-v1`, redraws), `GG.tuning()`, `GG.current()`. Links: any element with `data-go="<tab>"` and optional `data-p='{json}'`; `GG.link(tab, label, params)` writes one. `params.settings` changes the settings first; `params.at` scrolls to an element of the tab.
- The build wraps each template's markup in `<section class="sec" id="s-<tab>" data-sec="<tab>" hidden>` and scopes its `<style>` blocks to `#s-<tab>` (`:root`, `html` and `body` become the section itself), so each tab keeps its own look and variables. Every id in the page must be unique (the build warns); colliding ids got a tab prefix (`au…` Auditioner, `sq…` Sequences, `ar…` Arpeggios, `pt…` Pentatonics, `ab…` About).
- One audio context for the app (`GRB.io()`); each tab's own audio code takes its context and output from it.

Engine facts worth knowing:
- Notes are MIDI numbers; pitch classes 0–11 (C = 0). Strings are indexed from the lowest (0) up. Tunings: `d6` D standard, `e6` E standard, `dd6` Drop D, `dc6` Drop C, `db6` Drop B, `b7` B standard (7), `a7` Drop A (7).
- `GR.MODES` (34): families `maj` (major-scale modes), `hm` (harmonic minor), `mm` (melodic minor), `hx` (harmonic major: `harmonic-major`, `dorian-b5`, `phrygian-b4`, `lydian-b3`, `mixolydian-b2`, `lydian-aug-s2`, `locrian-bb7`), `ex` (exotic and symmetric: `whole-tone`, `dim-wh`, `dim-hw`, `hungarian-minor`, `byzantine`, `melodic-classical`). Exotic entries carry `tq`/`ct` (tonic chord), `parent`, optional explicit `chords`, and for classical melodic minor `down` and `alt`.
- Main calls: `chordsOf(mode, root, which)` (n-note scales; `'down'` for the descending form), `chordsIn`, `tokens(mode)`, `npsBox`, `posBox`, `posWindows`, `cellBox`, `tetra`, `triadVoicing(pcs, tuning, target)`, `fretboardSVG`, `chordSVG`.
- Pentatonics (added 16:06), kept out of `GR.MODES` so the 34-scale lists don't change: `GR.PENT` (minor, major, blues, major blues); `pentSkeleton(mode)` (which pentatonic, kept/moved/added notes, a role per degree); `pentScaleBox(mode, root, tun, pos, per)` (the scale grown from pentatonic box `pos`: box notes kept or moved a fret on the same string, other notes inside the box's frets or as a one-fret stretch, ties to the higher string; a dropped low string sits two frets higher); `pentsInside(mode, root)`; `octaveShapes(tun)`; `cagedRegions(rootPc, tun)`; `cagedOf(notes, rootPc, tun)` (E/D/C/A/G from the root strings among the top five). `Q7IV` is exported for 7th-chord intervals.
- Backing: `GRB.under(t0, seconds, chord or [{ t, d, c }], { ctx, out })` schedules the pad or drone; `GRB.mount(el, getAuto)` draws the control (once, in the settings bar; `getAuto` asks the open tab); `GRB.fromMode(G, mode, root, sev)` gives a scale's home chord; `GRB.Q` holds the chord types (18 plus the 8 colour chords).
- Arpeggio systems: `GR.AS.positions(pc, iv, tun)`, `inversions`, `skips(pc, iv, tun, set)` with `skipSets(tun)`, `spread`, the fingering search `finger(pitches, tun, { per, skip, span, first, near, strings })`, `strokes(notes in playing order)` and `picks(notes)` (up and back) for economy picking. Shapes are `{ notes: [{ s, f, p, r }], lo, hi }` with `r` the chord tone. Sequences: `GR.SQ.boxes(mode, root, tun, 'pent' | 'caged' | 'nps')`, `sequence(notes, patternId, 'up' | 'down' | 'both')`, `strokes(groups)`, `spans(groups)`.
- Each tab keeps its own state in `localStorage` (`mhg-v1`, `grimoire-triad-sheet-v2`, `grimoire-sweeps-v1`, `grimoire-seq-v1`, `grimoire-tapping-v1`, `grimoire-pent-v1`, `grimoire-prog-v1`) plus the app's settings (`grimoire-shared-v1`) and `grimoire-backing-v1` (Play over: nothing, drone or chord, and the chord type). All of it is wrapped in try/catch: the app works without storage.

## 6. Build, test, publish

```
python3 build.py                 # index.html, plus the old page names as redirects to their tabs
python3 build.py --inline        # dist/grimoire.html: the whole app in one self-contained file
node tests/test_engine.js        # spelling, boxes, chords, exotic scales, pentatonic boxes and skeletons, octave shapes, CAGED
node tests/test_triad.js         # triad shapes, string sets, borrowing
node tests/test_arpsys.js        # every root x chord type x tuning: CAGED positions, inversions, string skipping, spread triads;
                                 # every scale x box type x tuning x pattern x direction for sequences (about 15,000 shapes, 85,000 sequences)
python3 tests/test_app.py        # every tab at laptop and phone width, unique ids, the settings bar reaching every tab, links between tabs,
                                 # old page names, Play over on every ▶, ■ Stop, the Auditioner, arpeggio systems, sequences
python3 tests/test_all_scales.py    # all 34 scales in every tab (Pentatonics also on all 7 tunings), laptop and phone widths
python3 tests/test_tapping_all.py   # every key x 34 scales x 7 tunings in the Tapping tab (a few minutes)
```
The browser tests need Playwright for Python and Chrome or Chromium (`CHROME=/path/to/chrome`).

- **Site:** push to `main`; GitHub Pages serves the repo root (`.nojekyll` is set) once Pages is switched on.
- **claude.ai artifact:** run `build.py --inline` and publish `dist/grimoire.html` as `index.html` to slug `deaf6c1d-f775-4018-8a57-1c9608bf033b`. Links written as the old artifact URLs become links to their tab in both builds.
- Checks run during the build thread, beyond the repo tests: Triad Map 5,700 renders per screen size plus 1,248 clicks through the exotic home keys; Sweep Arpeggios all 8,640 tuning × group × root × chord combinations give 2–4 shapes that obey the rules, plus 741 + 588 clicks; Volume I every scale, view and position at laptop and phone widths; Tapping all 2,856 key × scale × tuning combinations (rerun in the app at 17:15).

## 7. Decisions, and why

- **Hand-built pages, one engine.** Each volume had to work as a single self-contained claude.ai artifact, so no framework; the shared engine keeps spelling and shapes identical across volumes.
- **Generated, not drawn.** Every diagram comes from the engine for the chosen key, scale and tuning, so 6- and 7-string versions and drop tunings come free (09:19, 11:07).
- **Simple beats complete** (11:39). The Triad Map lost its finder table and readouts; later volumes start from what a teacher would draw on staff paper.
- **Exotic scales as their own family**, with explicit chords where stacking thirds fails (the diminished scales) and two forms for classical melodic minor (13:04). Harmonic major joined later as a fourth family of seven modes (15:48), because Berklee's metal course teaches it as a scale system alongside major, harmonic minor and melodic minor.
- **Tapping from sources, not transcriptions** (13:28): each card names the players and lessons it draws on, tagged by authority.
- **Multi-page site, shared settings** (13:28, 14:04): the fastest safe way to one tool without rewriting four tested pages. Superseded at 17:14.
- **One app with tabs** (17:14). He wanted one tool, not a chain of pages to open; tabs keep each volume's own page while the settings, the backing, ■ Stop and the links are shared. Each tab kept its tested code: the scripts were wrapped as sections, not rewritten, and their CSS is scoped at build time so the volumes' looks can't collide.
- **The atlas sets the app's scale.** In Volume I the scale picked in the atlas used to be local; in the app it is the scale every tab shows, so choosing a mode there carries into Triads, Arpeggios, Sequences and the Auditioner.
- **Cohesion without loss** (17:15). The older volumes took the shared settings, backing, look and links; their chapters and sources stay as they were. Volume I's rosewood boards became the shared light board so dots mean the same thing in every tab.
- **Systems as rules, not stored shapes** (17:11). CAGED positions come from the CAGED frames; inversions, string skipping and spread triads from one fingering search with stated limits (two notes a string, five frets; stretches flagged). That keeps every chord, tuning and the 7-string covered and testable.
- **Picking marks follow the technique.** Arpeggio systems are marked for economy picking (the usual way to play them); sequences for strict alternate picking, because the point of groups of 3 and 6 is the changing pick direction at the start of each group.
- **Pentatonic + two notes as the base** (16:06). Every scale is drawn as the pentatonic box he already knows plus what changes, so the CAGED positions of all 34 scales come from five shapes. Kept as its own page, Volume 0, so the applied material in the other volumes stays where it was (he asked that it not be taken away).
- **One backing for the whole site** (16:06). "Over a chord instead of a drone" became one shared control rather than a feature per page, defaulting to the home chord so every ▶ is heard against harmony; the drone and silence stay one tap away.
- **Chord-scale by fewest changes.** The auditioner picks the scale over each chord as the one built on its root, with it as the home chord, that changes the fewest notes of the key. That makes diatonic chords keep the key's notes and borrowed chords change only what they must, which is how the grimoire already teaches modes (one-fret moves).

## 8. Open items and next steps

- **Formatting feedback.** At 11:07 he said he would have formatting feedback and requests for simpler displays; none has come in yet. Ask before large redesigns.
- **Volume I open threads:** "Passer" (confirm the tuning and the intro solo's notes against the audio, whether the D of A harmonic minor is played, the B5 section); early In Flames (his hunch: 6/8 and Dorian; needs specific songs and transcriptions); Per Nilsson's posts (verify).
- **Possible additions if he asks:** diagonal dim7 and maj7 sweeps; arpeggios with added 9ths; economy-picked sequences and four-note-per-string sequence boxes; triad and arpeggio sequences (Guitar Player's "triad sequences"); selective picking (Tosin Abasi); tapped slides; eight-finger patterns; 7th-chord versions of the two-hand tapping cards; song examples for the exotic scales (research and cite).
- **Built at 16:06** from the 15:48 list: the progression auditioner (item 1) and the pentatonic systems (item 2, as Volume 0). Not yet in the auditioner: chord grips with the nearest voice leading for each chord (the Triad Map has them).
- **Not now (16:06):** rhythm and ear-training work.
- **Later, his idea (16:06):** a tool to hear the *feel* of odd and complex meters rather than count them, built on Karnatic (konnakol) syllables, which he learned at Berklee make irregular groupings easier. The base syllables, checked: ta (1), ta-ka (2), ta-ki-ta (3), ta-ka-di-mi (4), ta-di-ki-na-tom (5), with 7 as ta-ka-di-mi ta-ki-ta and 9 as ta-ka-di-mi ta-di-ki-na-tom ([Wikipedia, Konnakol](https://en.wikipedia.org/wiki/Konnakol); [University of Arkansas handout, South Indian rhythms](https://bpb-us-e1.wpmucdn.com/wordpressua.uark.edu/dist/8/179/files/2017/03/S.-Indian-Rhythms-1.pdf), which also drills groupings such as 2-3-3-5 over 4/4 eighths with the first syllable of each group accented). The tool: groupings shown and spoken (or clicked) over a pulse, accents on the group starts, and the auditioner's backing in that meter, so the groups are heard rather than counted. Lineages vary in syllables; settle the set with him before building.
- **Still proposed (from the 15:48 review; ask which first):**
  1. *Built modal pentatonics*: five-note sets of root, 3rd, tell and two more (Premier Guitar, "Future Rock: Expanding Your Pentatonic Horizons"), and pentatonic two-string "lanes" (Berklee Metal Guitar; verify the lesson content first).
  2. ~~*Arpeggio additions*~~: built at 17:11 (the Arpeggios tab's four systems).
  3. ~~*Scale sequences*~~: built at 17:11 (the Sequences tab).
  4. *Reverse lookup*: tap the notes of a riff or solo, see which of the 34 scales and which chords fit.
  5. *Picking mechanics*: notes linking exercises to Cracking the Code's escape-motion ideas.
- **GitHub Pages is off.** The owner switches it on (Settings → Pages → Deploy from a branch → `main`, `/ (root)`); the site address then works.
- **Not yet in the app:** a key change in the Auditioner transposes its progression, so links that would change the key from there were left out; the Auditioner's chord panel links only to Triads and Arpeggios.
- **If the repo is renamed:** update `REPO` in `build.py`.

## 9. Picking this up

1. Read this file, then the tab you are changing. The claude.ai "Music" project has per-volume notes (`theory/modal-harmony-grimoire-vol1.md`, `theory/triad-map-vol2.md`, `theory/sweep-arpeggios.md`, `theory/tapping-vol3.md`, `theory/pentatonics-and-auditioner.md`, `theory/arpeggio-systems-and-sequences.md`).
2. Work in this repo: it is the source of truth. Edit `js/` and `src/`, run `build.py` and the tests, commit and push; Pages redeploys. Then `build.py --inline` and republish `dist/grimoire.html` to the app's artifact (section 6).
3. Keep the house rules in section 2. When a request changes what a tab shows, add the prompt and the answer to the prompt log in the About tab (`src/about.html`) and to section 3 here.
