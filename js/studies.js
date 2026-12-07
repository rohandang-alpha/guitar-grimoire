/* Guitar Grimoire · Studies (a section of the app): styles, artists and songs taken apart, one study at a time.
   Each study is data (STUDIES below): what you hear, how it works, how to play it, examples with a source label, and
   chords you can play here or open in the Auditioner. Adding a study means adding an entry; nothing else changes.
   Labels: ok = verified for this tool against a score, transcription or recording; src = a published analysis or a
   transcription (named in l); un = from earlier research, not yet checked; lo = chord sites and forums. */
GG.section('studies', function (root, app) {
  const G = window.GR, B = window.GRB, L = window.GRL, esc = G.esc, $ = s => root.querySelector(s);
  const KEY = 'grimoire-studies-v1';
  const KINDS = [['all', 'All'], ['style', 'Styles'], ['artist', 'Artists'], ['song', 'Songs'], ['ref', 'Reference']];
  const KIND_NAME = { style: 'Style', artist: 'Artist', song: 'Song', ref: 'Reference' };
  const ST = { ok: 'verified', src: 'source', un: 'unverified', lo: 'low authority' };

  const STUDIES = [
    {
      id: 'british-folk', kind: 'style', title: 'British Isles folk', sub: 'The Decemberists, Frank Turner',
      tags: ['Dorian', 'Mixolydian', 'double tonic', 'drone', 'hexatonic', '4ths and 5ths'],
      sound: 'Medieval, open, narrative.',
      how: ['Colin Meloy credits the 1960s British folk revival (Fairport Convention, Shirley Collins, Anne Briggs); <i>The Hazards of Love</i> takes its title from a 1964 Anne Briggs EP.',
        'Folk tunes from the British Isles mostly use four modes, Ionian, Mixolydian, Dorian and Aeolian, with three habits: ♭VII where classical harmony would use V; a double tonic, two chords a step apart that trade the role of home; and drones. Melodies often use five- and six-note gapped scales, and parallel 4ths and 5ths make the harmony sound open rather than thick with 3rds.'],
      neck: ['A double tonic is a major triad and the one two frets below it, over a drone: D and C over an open D. A gapped scale is a mode with one note left out; the hexatonic table on the Modes tab lists them, ladder neighbour by ladder neighbour.'],
      examples: [
        { t: 'The Decemberists, "The Crane Wife 3"', x: 'D–A–G circling.', s: 'un' },
        { t: 'The Decemberists, "The Island"', x: 'Am–D: i–IV in A Dorian.', s: 'un' },
        { t: 'The Decemberists, "Isn\'t It a Lovely Night"', x: 'A G-centred guitar with Lydian C♯ inflections against a D-centred vocal: two tonics at once (Ferrandino 2022).', s: 'src', l: 'scholarship' },
        { t: 'Frank Turner, "Wessex Boy"', x: 'A plain I–IV–V–vi. The folk feel comes from the lyric, the place names and the timbre; the mode never changes.', s: 'un' }
      ],
      steal: 'Drone plus double tonic; a six-note melody; harmonise in 4ths and 5ths instead of 3rds.',
      play: [{ label: 'Am – D (Dorian)', prog: 'Am D Am D', bpm: 96, key: [9, 'dorian'], listen: 'one' }, { label: 'D – C (double tonic)', prog: 'D C D C', bpm: 104, key: [2, 'mixolydian'], listen: 'one' }],
      sources: [{ t: 'Ferrandino (2022), on "Isn\'t It a Lovely Night", Intégral', u: 'https://theory.esm.rochester.edu/integral/35-2022/ferrandino/', a: 'scholarship' }]
    },
    {
      id: 'scandi-folk-metal', kind: 'style', title: 'Scandinavian folk-metal', sub: 'Opeth, Katatonia, In Flames',
      tags: ['open strings', 'twin leads in 3rds', 'harmonic-minor V', 'compound meter', '♭5 in the bass'],
      sound: 'Folk melody inside heavy music: open strings, twin guitars, compound meters.',
      how: ['The modal toolkit of British Isles folk, voiced with open strings and harmonised leads instead of accordion and jig rhythms. Minor tonics dominate; the colour comes from which notes move around the tonic rather than from key changes.'],
      neck: ['Diatonic 3rds alternate major and minor by themselves, so twin leads in 3rds sound modal without trying. The open-string Em11 on the Modes tab\'s chord lab is the acoustic sound: stacked 4ths over a low root.'],
      examples: [
        { t: 'Opeth, "Benighted" (<i>Still Life</i>, 1999)', x: 'Page 1 of the official transcription: Em7 – A7sus – B7 – Em, then Em(add9) – Gm6/B♭ – A7(no 3rd) – G5 – D/F♯ – Em. B7 is the harmonic-minor V. Gm6/B♭ holds E, G, B♭ and D: an Eø7 with its ♭5 in the bass.', s: 'src', l: 'publisher transcription' },
        { t: 'Opeth, <i>Ghost Reveries</i> and <i>Watershed</i>', x: 'One minor tonic, with Dorian, Aeolian and Phrygian colours slid around it; major chords act as dominants into minor ones.', s: 'un' },
        { t: 'Katatonia, "Old Heart Falls"', x: 'The acoustic part (C standard) holds an F-minor triad at fret 5 on the top three strings while the top note moves. The same grip is fret 3 in D standard, and fret 1 on the top strings of a B-standard 7-string.', s: 'src', l: 'community tab' },
        { t: 'Katatonia, "Old Heart Falls", chords', x: 'i–♭VI–iv–i with ♭VII and no V.', s: 'lo' },
        { t: 'In Flames, <i>The Jester Race</i> (1996)', x: 'Folk melody harmonised in 3rds over gallop riffs; "Moonshield" opens with an acoustic section in a compound meter.', s: 'un' }
      ],
      steal: 'One minor tonic with the modes slid around it; twin leads in diatonic 3rds; an acoustic interlude in 6/8.',
      play: [{ label: 'i – ♭VI – iv – i', prog: 'Em C Am Em', bpm: 76, key: [4, 'aeolian'], listen: 'one' }, { label: '"Benighted" intro, simplified', prog: 'Em7 A7sus4 B7 Em', bpm: 74, key: [4, 'aeolian'], listen: 'follow' }],
      sources: [{ t: 'Opeth, "Benighted", guitar tab, Hal Leonard (page-1 preview)', u: 'https://www.guitarinstructor.com/product/guitar-tab/opeth/benighted/1000311021', a: 'publisher' },
        { t: 'Katatonia, "Old Heart Falls", acoustic part, Songsterr', u: 'https://www.songsterr.com/a/wsa/katatonia-old-heart-falls-tab-s437736t1', a: 'community tab' }]
    },
    {
      id: 'grunge', kind: 'style', title: 'Grunge: modal blur', sub: 'Nirvana, Pearl Jam, Soundgarden, Stone Temple Pilots',
      tags: ['power chords', '♭VI–♭VII–i', 'major/minor flip', 'sus home chords', 'Phrygian'],
      sound: 'Heavy, but you can\'t quite tell major from minor.',
      how: ['Metal tends to state its mode; grunge blurs it. Seven habits: power chords as blur (no 3rd); 3rd relations and cross-relations instead of V–I; ♭VI–♭VII–i loops; the same tonic major then minor; open-string drones with sus or add9 chords as home; close vocal harmony carrying the chord; and quiet–loud dynamics, E♭ or Drop D tuning, odd meters as texture.'],
      neck: ['Leave the 3rd out of the guitar and let the vocal decide. Power chords moving between ♭VI, ♭VII and i are most of the vocabulary.'],
      examples: [
        { t: 'Nirvana, "Smells Like Teen Spirit"', x: 'F–B♭–A♭–D♭ power chords, readable as F minor and A♭ major at once.', s: 'un' },
        { t: 'Pearl Jam, "Black"', x: 'E ⇄ Em: same root, the 3rd flips.', s: 'un' },
        { t: 'Stone Temple Pilots, "Plush"', x: 'G Ionian and Aeolian mixed.', s: 'un' },
        { t: 'Stone Temple Pilots, "Vasoline"', x: 'G–E♭–C–F: G Mixolydian with E♭ borrowed from G minor (♭VI).', s: 'un' },
        { t: 'Soundgarden, "Black Hole Sun"', x: 'An arpeggiated Gsus as the home chord.', s: 'un' }
      ],
      steal: 'Flip the tonic between major and minor across sections; loop ♭VI–♭VII–i with no V.',
      play: [{ label: 'Power-chord blur', prog: 'F5 Bb5 Ab5 Db5', bpm: 116, beats: 2, reps: 3, key: [5, 'aeolian'], listen: 'one' }, { label: 'i – ♭II – ♭vii – i (Phrygian)', prog: 'Em F Dm Em', bpm: 96, key: [4, 'phrygian'], listen: 'one' }],
      sources: [{ t: 'McDonald (2000), <i>Popular Music</i>; Cohen on "In Bloom" (cited in earlier research, not re-checked)', a: 'scholarship' }]
    },
    {
      id: 'parallel', kind: 'style', title: 'Parallel major and minor', sub: 'Thrice, Opeth',
      tags: ['parallel modes', 'Mixolydian ♭6', 'major V in minor'],
      sound: 'Same home, different light.',
      how: ['Same root, the 3rd flips: A ⇄ Am. That is parallel major and minor. Relative keys share notes (A♭ major and F minor); parallel keys share a root.'],
      neck: ['The flip is one note moving one fret: C♯ ⇄ C over A. For a major chord that shouldn\'t sound happy, use Mixolydian ♭6: Aeolian with only the 3rd raised.'],
      examples: [
        { t: 'Thrice, <i>Major/Minor</i> (2011)', x: 'Major chords where minor is expected; "Words in the Water" moves from major into minor.', s: 'un' },
        { t: 'Thrice, "Image of the Invisible" (<i>Vheissu</i>)', x: 'Gm–E♭–Cm with D/F♯ as a major-V colour.', s: 'un' },
        { t: 'Opeth, "Coil"', x: 'A and Am alternate many times.', s: 'lo' },
        { t: 'Opeth, <i>Watershed</i>', x: 'Major-based chords that still don\'t sound happy (a forum report of Åkerfeldt\'s comment, not a quote).', s: 'lo' }
      ],
      steal: 'Keep the tonic and change the 3rd for a whole section; don\'t resolve it like V–I.',
      play: [{ label: 'A ⇄ Am', prog: 'A Am A Am', bpm: 80, key: [9, 'aeolian'], listen: 'follow' }, { label: 'Gm – E♭ – Cm – D/F♯', prog: 'Gm Eb Cm D/F#', bpm: 84, key: [7, 'aeolian'], listen: 'follow' }],
      sources: []
    },
    {
      id: 'prog-solo', kind: 'style', title: 'Prog-metal soloing', sub: 'Ten devices: jazz vocabulary, metal context',
      tags: ['pitch axis', 'chord tones', 'chromatic approach', 'melodic minor', 'triad pairs', 'shells', 'symmetry', 'chromatic mediants', 'anchor rule'],
      sound: 'Jazz vocabulary over metal: the band holds a riff, a pedal or an odd-meter ostinato, and the solo implies the harmony.',
      how: ['In jazz the band plays changes and the soloist outlines them. In prog metal the harmony often stays put and the solo supplies the colour, usually in two-to-four-bar loops or a short chord loop that keeps coming back, changing one note at a time while the backing moves.'],
      devices: [
        { h: '1 · Pitch axis', t: 'Keep the root, change the mode over it, one note at a time. Satriani\'s "Not of This Earth" (1986) cycles Emaj13, Em7♯5, Emaj13 and E7sus4 over an E axis: E Lydian, E Aeolian, E Lydian, E Mixolydian.', n: 'Use the brightness ladder: find the one fret that changes and put it on a strong beat. Over a power chord there\'s no 3rd, so the line decides major or minor.', d: 'A two-bar loop on one root. The same four-note motif three times: Aeolian; then the 6 up a fret (Dorian); then the 2 down a fret (Phrygian).' },
        { h: '2 · Chord tones as skeleton', t: 'Start and end phrases on the chord\'s arpeggio at each change; scale tones connect the chord tones.', n: 'Arpeggio shapes are the landing pads; the box is the road between them.', d: 'Play a loop with chord tones only, then add one passing note between each pair.' },
        { h: '3 · Chromatic approach', t: 'Bend or slide into a chord tone from a fret away. The dissonance resolves at once, so it reads as expression rather than error. Never hold the outside note.', n: 'Over a major chord: ♭3→3, ♯4→5, ♭7→7. Over a minor chord: 2→♭3 (bend), ♭5→5, 7→8.', d: 'Over one held chord, approach each chord tone from a fret below, then from a fret above.' },
        { h: '4 · One note, one chord', t: 'Visit a scale for one chord and play only the note that defines it: G harmonic minor for a beat (F♯ over F♯dim7), F Mixolydian for a bar (E♭ over E♭).', n: 'The Phrygian-dominant habit, shrunk to a beat.', d: 'In a minor loop, raise the ♭7 a fret only while the V chord sounds.' },
        { h: '5 · Melodic-minor colour for two bars', t: 'Lydian dominant over a 7th chord that isn\'t resolving (♭VI7, ♭II7, ♭VII7); altered over V7 for one bar; then back to Aeolian.', n: 'Lydian dominant = Mixolydian with the 4 up a fret. Altered = the melodic-minor box one fret above the root.', d: 'E Aeolian over Em for two bars, C Lydian dominant over C7 for two, repeat.' },
        { h: '6 · Triad pairs', t: 'Two triads a whole step apart give six notes and one deliberate gap.', n: 'One grip, two places, two frets apart: the Modes tab\'s triad pairs.', d: '♭III + IV over a minor pedal, four notes each, changing inversion every bar.' },
        { h: '7 · Intervallic shells', t: 'Skip scale steps to get wide intervals from a chord\'s guide tones. E–A♯–D–G♯ over E is R–♯11–♭7–3, an E7♯11 shell: Lydian dominant.', n: 'Shells sweep cleanly across string sets because they skip the clutter. A true quartal stack is the open strings E–A–D–G.' },
        { h: '8 · Symmetry pivots', t: 'An augmented triad repeats every four frets (C+ = E+ = G♯+) and a dim7 every three. Each note of an augmented triad can be the raised 5th of a different major chord, so one shape resolves three ways; lower any note of a dim7 a fret and it becomes a dominant 7th.', n: 'Slide aug shapes in four-fret steps and dim7 shapes in three-fret steps, then resolve by one fret.', d: 'Matching scales: whole tone over 7♯5, diminished whole-half over dim7, half-whole over 7♭9.' },
        { h: '9 · Chromatic mediants and slides', t: 'Two chords of the same quality with roots a 3rd apart and one shared note sound cinematic: unexpected but connected (Am11 → Fm11, common tone C). A half-step slide does the same with two moving notes: Fm → E keeps A♭/G♯ and moves F and C down a fret.', n: 'Find the common tone and hold it across the change.' },
        { h: '10 · Story arc and the anchor rule', t: 'Fewer, lower notes; then more and higher toward the climax; then back down. Complexity needs an anchor: when no cell repeats long enough to become a hook, tension turns into texture. Pitch axis works because the axis repeats; triad pairs work because the cell repeats.', n: 'Write the music behind the solo first: a pedal, a chromatic mediant, a return. A simple line over moving harmony sounds composed.', d: 'One cell, moved and repeated, beats four new cells.' }
      ],
      examples: [
        { t: 'Joe Satriani, "Not of This Earth"', x: 'Emaj13 – Em7♯5 – Emaj13 – E7sus4 over an E axis.', s: 'src', l: 'reference' },
        { t: 'John Petrucci, "The Spirit Carries On"', x: 'The story-arc shape: sparse and low, building higher, then coming back down (Jason Kui\'s 2019 analysis).', s: 'un' }
      ],
      steal: 'Loop two to four bars and change one note at a time; land chord tones on the changes; let one cell repeat.',
      play: [{ label: 'The Satriani changes (pitch axis)', prog: 'Emaj13 Em7#5 Emaj13 E7sus4', bpm: 88, key: [4, 'lydian'], listen: 'axis', scales: ['lydian', 'aeolian', 'lydian', 'mixolydian'] },
        { label: 'Em to C7 (Lydian dominant)', prog: 'Em Em C7 C7', bpm: 100, key: [4, 'aeolian'], listen: 'follow', scales: [null, null, 'lydian-dominant', 'lydian-dominant'] }],
      sources: [{ t: 'Pitch axis theory', u: 'https://en.wikipedia.org/wiki/Pitch_axis_theory', a: 'reference' }]
    },
    {
      id: 'viva-la-vida', kind: 'artist', title: 'Coldplay: Viva la Vida', sub: 'Viva la Vida or Death and All His Friends (2008)',
      tags: ['borrowed chords', 'loops that start off the tonic', 'Dorian', 'chromatic bass', 'compound meter'],
      sound: 'Hymn-like and circular; it never quite settles.',
      how: ['Borrowed chords and loops that start away from the tonic, keys that can be heard two ways, and almost no blues language. A loop that begins on IV and moves straight on to vi doesn\'t feel like it has arrived, even when it passes through V–I.'],
      neck: ['Borrowed chords are one-fret moves: the iv chord in a major key is the IV chord with its 3rd dropped a fret.'],
      examples: [
        { t: '"Viva la Vida"', x: 'D♭–E♭–A♭–Fm: IV–V–I–vi in A♭, or ♭VI–♭VII–♭III–i in F minor. The V–I is there (E♭→A♭), but the loop starts on IV and moves straight on to vi, so it never sounds like an ending. Melody notes sit on chord 7ths (C over D♭).', s: 'un' },
        { t: '"Cemeteries of London"', x: 'E♭ minor with a raised 6th (C♮): Dorian colour, in 6/8.', s: 'un' },
        { t: '"Violet Hill"', x: 'A–G♯m–E–C♯m: IV–iii–I–vi in E, or ♭VI–v–♭III–i in C♯ minor. The verse walks F♯5–F5–E5–E♭5 down after F♯m.', s: 'lo' },
        { t: '"Yes"', x: 'I7–IV–iv (E7–A–Am as charted; sources disagree on the key by a semitone).', s: 'un' },
        { t: '"42"', x: 'F-minor verses; an interlude over an F pedal whose 3rd flips between major and minor; an A♭-major bridge; F minor again.', s: 'src', l: 'scholarship' }
      ],
      steal: 'Start a loop on IV; borrow iv, ♭III or ♭VI; walk a chromatic bass down under a held minor chord.',
      play: [{ label: 'The "Viva la Vida" loop', prog: 'Db Eb Ab Fm', bpm: 120, key: [8, 'ionian'], listen: 'one' }, { label: 'Chromatic bass under F minor', prog: 'Fm Fm/E Fm/Eb Fm/D', bpm: 80, key: [5, 'aeolian'], listen: 'one' }],
      sources: [{ t: 'Hanenberg (2016), on "42", <i>Music Theory Online</i> 22.2', u: 'https://mtosmt.org/issues/mto.16.22.2/mto.16.22.2.hanenberg.html', a: 'scholarship' },
        { t: '"Violet Hill" chords, Ultimate Guitar', u: 'https://tabs.ultimate-guitar.com/tab/coldplay/violet-hill-chords-671026', a: 'chord site' }]
    },
    {
      id: 'ok-computer', kind: 'artist', title: 'Radiohead: OK Computer', sub: 'OK Computer (1997)',
      tags: ['borrowed chords', 'minor iv', 'juxtaposed sections', 'chromatic bass', 'Mixolydian'],
      sound: 'Modal, then broken open by one chromatic event.',
      how: ['Borrowed chords are more common than modulations, Dorian is a frequent source, and sections are often set side by side without a pivot chord. Sus chords rest instead of resolving.'],
      neck: ['Hold a major pedal and drop the IV chord\'s 3rd a fret: the minor iv. Between sections, walk the bass down by half steps instead of modulating through a pivot.'],
      examples: [
        { t: '"Paranoid Android"', x: 'An A-minor riff and a C-major groove in 7/4, joined by a bass that slides C–B–B♭ down to A.', s: 'src', l: 'scholarship' },
        { t: '"Subterranean Homesick Alien"', x: 'G Mixolydian: the chorus F–C–G is ♭VII–IV–I; the verse puts Cm/G over a G pedal, a minor iv over a major root.', s: 'un' },
        { t: '"Airbag"', x: 'An A centre with chromatic inner-voice motion.', s: 'un' },
        { t: '"Exit Music (For a Film)"', x: 'B minor with one A-minor chord from outside the key.', s: 'un' }
      ],
      steal: 'Put a minor iv over a major pedal; join two sections with a chromatic bass instead of a pivot chord.',
      play: [{ label: '♭VII – IV – I', prog: 'F C G G', bpm: 100, key: [7, 'mixolydian'], listen: 'one' }, { label: 'Minor iv over G', prog: 'G7 G6 Cm/G G', bpm: 84, key: [7, 'mixolydian'], listen: 'follow' },
        { label: 'C major back to A minor over a C–B–B♭–A bass', prog: 'C C/B C/Bb Am', bpm: 96, key: [9, 'aeolian'], listen: 'follow' }],
      sources: [{ t: 'Rusch (2013), on "Paranoid Android", <i>Music Theory Online</i> 19.4', u: 'https://www.mtosmt.org/issues/mto.13.19.4/mto.13.19.4.rusch.php', a: 'scholarship' }]
    },
    {
      id: 'govan', kind: 'artist', title: 'Guthrie Govan', sub: 'Harmonic habits',
      tags: ['note flavour', 'chord tones', 'chromatic approach', 'harmonic minor for a beat', 'Mixolydian', 'chromatic mediants', 'intervallic arpeggios'],
      sound: 'Fusion vocabulary that stays melodic: any note is allowed if you can predict its effect.',
      how: ['Paraphrased from his <i>Erotic Cakes</i> jam-track notes and published lesson analyses (not re-checked against those sources for this tool).'],
      devices: [
        { h: 'Note flavour over scale names', t: 'Any of the twelve notes works if you can predict its effect before you play it. The root is most stable, other chord tones satisfy, scale tones outside the chord add colour, and out-of-scale notes read as motion when slipped between scale tones but as tension when stressed. Lydian\'s ♯4 is a whole step above the 3rd, so it can linger; Phrygian\'s ♭2 is a half step above the root, so it needs care.' },
        { h: 'Chord tones are the skeleton', t: 'Phrases start or end on the new chord\'s arpeggio (a G-minor arpeggio as the chord moves to Gm, in "Remember When"), with scales connecting them.' },
        { h: 'Into the target from a fret away', t: 'Slide or bend into chord tones, sometimes from a chromatic neighbour, and never sit on the outside note: over F major, A♭→A, B→C, E♭→E.' },
        { h: 'Harmonic minor for one beat', t: 'Over Gm → F♯dim7 → Gm, one F♯ from G harmonic minor, then straight back to F major / G Dorian.' },
        { h: 'Mixolydian by one note', t: 'F to E♭ (down a whole step) implies F Mixolydian: the only change from F major is E → E♭, and E♭ becomes the target as the new chord\'s root.' },
        { h: '"Fives": three chords, one hinge', t: 'Am11 (A Dorian), Fm11 (Dorian or Aeolian: the 6th decides), D♭maj7♯11 (D♭ Lydian). Two policies: skip the 6th, or use both. Am11 → Fm11 is also a chromatic mediant.' },
        { h: '"Waves": one collection, five names', t: 'F♯ Aeolian, E Mixolydian, B Dorian, C♯ Phrygian and D Lydian are all A major\'s notes, so one shape covers the progression; then A Lydian over Amaj7 at a scene change, chosen for brightness over Ionian.' },
        { h: 'Intervallic arpeggios and side-slips', t: 'Wide-interval melody in "Waves", a two-octave Bm7 in "Hangover", an Fm7 arpeggio slipped into E minor in "Wonderful Slippery Thing" (a half-step side-slip that resolves), and F♯ Phrygian dominant over F♯7♯5 landing on the 9 of Bm.' },
        { h: 'Pentatonic base, bebop spice', t: 'E minor pentatonic plus the 9, chromatic enclosures, and notes grouped in fives with a slide into each group.' },
        { h: 'An extended home chord', t: '"Bad Asteroid" sits on an Em11, which leaves room to lean major or minor over it.' },
        { h: 'Ear first', t: 'Copy sounds before naming them, and sing each note as you play it so you can predict it.' }
      ],
      html: '<h3 style="margin:10px 0 4px;font-size:15.5px">The "Fives" hinge, as notes</h3>' +
        '<div class="tw"><table><tbody>' +
        '<tr><td><b>A Dorian</b> (Am11)</td><td><div class="pills"><span class="pill sh"><b>A</b></span><span class="pill"><b>B</b></span><span class="pill sh"><b>C</b></span><span class="pill sh"><b>D</b></span><span class="pill"><b>E</b></span><span class="pill"><b>F♯</b></span><span class="pill sh"><b>G</b></span></div></td></tr>' +
        '<tr><td><b>F Dorian</b> (Fm11)</td><td><div class="pills"><span class="pill"><b>F</b></span><span class="pill sh"><b>G</b></span><span class="pill"><b>A♭</b></span><span class="pill"><b>B♭</b></span><span class="pill sh"><b>C</b></span><span class="pill mv"><b>D</b></span><span class="pill"><b>E♭</b></span></div></td></tr>' +
        '<tr><td><b>F Aeolian</b> = D♭ Lydian</td><td><div class="pills"><span class="pill"><b>F</b></span><span class="pill sh"><b>G</b></span><span class="pill"><b>A♭</b></span><span class="pill"><b>B♭</b></span><span class="pill sh"><b>C</b></span><span class="pill mv"><b>D♭</b></span><span class="pill"><b>E♭</b></span></div></td></tr>' +
        '</tbody></table></div><p class="cap">Teal: notes shared with A Dorian. Gold: the 6th of Fm11, the only note that differs between the two F options. F Dorian keeps three of A Dorian\'s notes; F Aeolian keeps two but is note for note the next chord\'s D♭ Lydian.</p>',
      steal: 'Predict the note before you play it; aim phrases at the next chord\'s arpeggio; borrow a scale for one beat.',
      play: [{ label: 'The "Fives" chords', prog: 'Am11 Fm11 Dbmaj7#11', bpm: 96, key: [9, 'dorian'], listen: 'follow', scales: ['dorian', 'dorian', 'lydian'] }],
      sources: [{ t: '<i>Erotic Cakes</i> jam-track notes and lesson analyses (cited in earlier research, not re-checked)', a: 'artist' }]
    },
    {
      id: 'passer', kind: 'song', title: 'Katatonia: "Passer"', sub: '<i>The Fall of Hearts</i> (2016) · solo by Roger Öjersson',
      tags: ['two collections', 'half-step shift', 'Lydian', 'F Aeolian', 'common tones'],
      sound: 'A plain-sounding riff under a lead that keeps changing colour.',
      how: ['In the transcription\'s opening section the harmony moves in two-bar halves. Bar 10: the rhythm guitar arpeggiates F minor and the lead runs through all seven notes of F Aeolian (F G A♭ B♭ C D♭ E♭). Bar 12: the rhythm plays E major and the lead uses all seven notes of E Lydian (E F♯ G♯ A♯ B C♯ D♯). Each half ends on a second chord: B♭ with no 3rd after F minor, then F♯sus2 after E, the I–II move that Lydian is known for.',
        'So it is neither one scale nor pitch axis: the root drops from F to E. The two collections share four notes (A♭ = G♯, B♭ = A♯, D♭ = C♯, E♭ = D♯), and the other three (F, G, C) each drop a fret to E, F♯ and B. The rhythm part moves the same way: Fm → E keeps A♭/G♯ and slides F and C down a fret.'],
      neck: ['Keep the four shared notes under your fingers and slide the other three down a fret when the chord changes. The lead\'s whole box effectively moves a fret except where it doesn\'t, and that exception is the colour.'],
      examples: [
        { t: 'Bar 10 (about 0:13)', x: 'Rhythm: F–C–A♭. Lead: F, G, A♭, B♭, C, D♭, E♭.', s: 'src', l: 'community tab' },
        { t: 'Bar 12 (about 0:16)', x: 'Rhythm: E–B–G♯. Lead: E, F♯, G♯, A♯, B, C♯, D♯.', s: 'src', l: 'community tab' },
        { t: 'Tuning', x: 'The transcription uses B♭ F B♭ E♭ G C (C standard with the low string dropped a whole step).', s: 'src', l: 'community tab' }
      ],
      steal: 'Move the whole collection, not just the chord: a minor key and the major key a half step below share four notes.',
      play: [{ label: 'The opening, F Aeolian to E Lydian', prog: 'Fm:4 Fm:2 Bbm7:2 E:4 E:2 F#sus2:2', bpm: 160, key: [5, 'aeolian'], listen: 'follow', scales: ['aeolian', 'aeolian', 'dorian', 'lydian', 'lydian', 'mixolydian'] }],
      note: 'The preset plays B♭m7 where the transcription has B♭ with no 3rd: the F Aeolian reading.',
      sources: [{ t: 'Katatonia, "Passer", lead and rhythm parts, Songsterr', u: 'https://www.songsterr.com/a/wsa/katatonia-anders-nystrom-jonas-renkse-passer-tab-s3725236', a: 'community tab' }]
    },
    { id: 'songs-by-mode', kind: 'ref', title: 'Songs by mode', sub: 'Examples filed under the scale they show', tags: ['index'], sound: 'Where each mode turns up in the music these studies cover.', modeIndex: true },
    {
      id: 'tapping-players', kind: 'ref', title: 'Tapping: songs and players', sub: 'Who to listen to for each tapping device', tags: ['tapping', 'index'],
      sound: 'The recordings and players behind the Tapping tab\'s exercises.',
      html: '<div class="tw">' + "<table class=\"songs\"><thead><tr><th>Song or player</th><th>What to listen for</th><th>Source</th></tr></thead><tbody>\n    <tr><td>Van Halen, \"Eruption\"</td><td>One-string tap, pull-off, hammer-on triplets</td><td><a href=\"https://www.guitarworld.com/lessons/how-to-two-hand-tap-like-eddie-van-halen\">Guitar World</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Joe Satriani, \"Midnight\"</td><td>Two-hand broken chords; no picked notes</td><td><a href=\"https://www.guitarplayer.com/lessons/joe-satriani-10-things-you-gotta-do-to-play-like-the-shred-legend\">Guitar Player</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Symphony X, \"Sea of Lies\" (Michael Romeo)</td><td>A wide tapped arpeggio with legato and string skipping</td><td><a href=\"https://guitargearfinder.com/lessons/tapping-songs/\">Guitar Gear Finder</a><span class=\"tag mid\">lesson site</span> · <a href=\"https://forum.troygrady.com/t/michael-romeo-shredding-in-1994/2677\">forum</a><span class=\"tag lo\">low</span></td></tr>\n    <tr><td>Animals as Leaders, \"CAFO\" (Tosin Abasi)</td><td>Octave tapping on one string, 12 frets apart</td><td><a href=\"https://guitarmessenger.com/?p=5382\">Guitar Messenger masterclass</a><span class=\"tag hi\">artist</span></td></tr>\n    <tr><td>Extreme, \"Get the Funk Out\" (Nuno Bettencourt)</td><td>String-skipped tapping licks</td><td><a href=\"https://pocketmags.com/guitar-techniques-magazine/september-2023/articles/finger-tapping\">Guitar Techniques</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Andy Timmons, \"Electric Gypsy\"</td><td>Tapped harmonics</td><td><a href=\"https://www.pressreader.com/uk/guitar-world/20210907/281612423501501\">Guitar World</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Covet (Yvette Young)</td><td>Piano-like two-hand tapping in altered tunings</td><td><a href=\"https://musicradar.com/news/yvette-young-guitar-tapping-lesson\">MusicRadar</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Polyphia (Tim Henson)</td><td>Single tapped notes inside riffs</td><td><a href=\"https://www.guitarworld.com/lessons/tim-henson-polyphia-5-techniques\">Guitar World</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Greg Howe</td><td>Linear tapping through three-notes-per-string runs</td><td><a href=\"https://www.premierguitar.com/lessons/master-ultra-fast-runs-with-linear-tapping\">Premier Guitar</a><span class=\"tag hi\">artist</span></td></tr>\n    <tr><td>Dave Martone</td><td>Low–high–low–mid–high–mid; tapped diagonal arpeggios over several octaves</td><td><a href=\"https://guitarmessenger.com/?p=1288\">Guitar Messenger</a> · <a href=\"https://guitarnine.com/node/6609\">Guitar Nine</a><span class=\"tag hi\">artist</span></td></tr>\n    <tr><td>Michael Angelo Batio</td><td>Taps above sweep arpeggios</td><td><a href=\"https://www.guitarworld.com/lessons/time-burn-michael-angelo-batio-using-tapping-extend-sweep-arpeggios\">Guitar World</a><span class=\"tag hi\">artist</span></td></tr>\n    <tr><td>Guthrie Govan</td><td>String skipping for multi-octave tapped arpeggios</td><td><a href=\"https://www.guitarworld.com/lessons/using-string-skipping-to-create-multi-octave-tapped-arpeggios\">Guitar World</a><span class=\"tag hi\">artist</span></td></tr>\n    <tr><td>Tony MacAlpine</td><td>Sweeps and taps chained over four octaves</td><td><a href=\"https://www.guitarworld.com/lessons/5-soloing-ideas-to-learn-from-tony-macalpine\">Guitar World</a><span class=\"tag mid\">magazine</span></td></tr>\n    <tr><td>Sarah Longfield</td><td>Multi-finger tapped melodies over held chords; sweep-tap arpeggios</td><td><a href=\"https://www.premierguitar.com/articles/28588-sarah-longfield-tappers-delight\">Premier Guitar</a><span class=\"tag hi\">artist</span></td></tr>\n    <tr><td>Stanley Jordan</td><td>Touch technique: melody and chords together</td><td><a href=\"https://www.guitarplayer.com/players/stanley-jordan-state-of-nature\">Guitar Player</a><span class=\"tag hi\">artist</span></td></tr>\n   </tbody></table>" + '</div><p class="cap">Tags: artist = the player explaining it (a lesson, column, masterclass or interview); magazine = a writer\'s lesson or feature; lesson site = a tutorial site; low = forum post.</p>'
    }
  ];
  const BY = {}; STUDIES.forEach(s => { BY[s.id] = s; });
  /* Songs by mode, built from the scale data (GR.MODES[].ex): v verified, t unverified, l low authority */
  function modeIndex() {
    const rows = [];
    G.MODES.forEach(m => (m.ex || []).forEach(e => { if (e[1] === 'v' || e[1] === 't' || e[1] === 'l') rows.push([m, e[0], e[1]]); }));
    const lab = { v: ['ok', 'verified'], t: ['un', 'unverified'], l: ['lo', 'low authority'] };
    return '<div class="tw"><table><thead><tr><th>Mode</th><th>Where you hear it</th><th>Label</th></tr></thead><tbody>' +
      rows.map(r => `<tr><td><button type="button" class="btn" style="min-height:32px;padding:0 10px;font-size:13px" data-mode="${r[0].id}">${esc(r[0].name)}</button></td><td>${esc(r[1])}</td><td><span class="st ${lab[r[2]][0]}">${lab[r[2]][1]}</span></td></tr>`).join('') +
      '</tbody></table></div><p class="cap">A mode button sets the app\'s scale and opens it in the Modes tab.</p>';
  }

  /* ---------------- state ---------------- */
  const S = { id: STUDIES[0].id, kind: 'all', q: '' };
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); if (BY[v.id]) S.id = v.id; if (KINDS.some(k => k[0] === v.kind)) S.kind = v.kind; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ id: S.id, kind: S.kind })); } catch (e) {} };
  const strip = h => String(h || '').replace(/<[^>]+>/g, '');
  function shown() {
    const q = S.q.trim().toLowerCase();
    return STUDIES.filter(s => (S.kind === 'all' || s.kind === S.kind) &&
      (!q || [s.title, s.sub, (s.tags || []).join(' '), (s.examples || []).map(e => e.t + ' ' + e.x).join(' ')].map(strip).join(' ').toLowerCase().indexOf(q) >= 0));
  }

  /* ---------------- drawing ---------------- */
  function renderNav() {
    $('#stKinds').innerHTML = KINDS.map(k => `<button type="button" data-kind="${k[0]}" aria-pressed="${S.kind === k[0]}">${k[1]}</button>`).join('');
    const list = shown();
    $('#stCount').textContent = `(${STUDIES.length})`;
    if (!list.length) { $('#stList').innerHTML = '<p class="empty">No study matches.</p>'; return; }
    let h = '', last = null;
    ['style', 'artist', 'song', 'ref'].forEach(k => list.filter(s => s.kind === k).forEach(s => {
      if (last !== k) { h += `<p class="stgroup">${esc(KIND_NAME[k])}${k === 'ref' ? '' : 's'}</p>`; last = k; }
      h += `<div class="stlist"><button type="button" data-study="${s.id}" aria-current="${s.id === S.id}"><b>${esc(strip(s.title))}</b><small>${esc(strip(s.sub))}</small></button></div>`;
    }));
    $('#stList').innerHTML = h;
  }
  const part = (title, body, open) => `<details class="part"${open ? ' open' : ''}><summary>${title}</summary>${body}</details>`;
  const ROOTN = k => G.ROOTS[k].n;
  function renderView() {
    const s = BY[S.id] || STUDIES[0], i = STUDIES.indexOf(s), prev = STUDIES[(i + STUDIES.length - 1) % STUDIES.length], next = STUDIES[(i + 1) % STUDIES.length];
    let h = `<div class="sthead"><div><p class="kind">${esc(KIND_NAME[s.kind])}</p><h2>${s.title}</h2><p class="cap" style="margin:2px 0 0">${s.sub || ''}</p></div>` +
      `<div class="stnavrow"><button type="button" data-study="${prev.id}" aria-label="Previous study: ${esc(strip(prev.title))}">← ${esc(strip(prev.title))}</button><button type="button" data-study="${next.id}" aria-label="Next study: ${esc(strip(next.title))}">${esc(strip(next.title))} →</button></div></div>`;
    if (s.tags) h += `<div class="tags">${s.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>`;
    h += `<p class="lead">${s.sound}</p>`;
    if (s.how) h += part('How it works', s.how.map(p => `<p>${p}</p>`).join(''), true);
    if (s.neck) h += part('On the neck', s.neck.map(p => `<p>${p}</p>`).join(''), true);
    if (s.devices) h += part(s.id === 'govan' ? 'Habits' : 'Devices', '<div class="dev">' + s.devices.map(d => `<article><h3>${esc(d.h)}</h3><p>${d.t}</p>${d.n ? `<p><b>Neck</b>${d.n}</p>` : ''}${d.d ? `<p><b>Drill</b>${d.d}</p>` : ''}</article>`).join('') + '</div>', true);
    if (s.examples) h += part('Examples', '<ul>' + s.examples.map(e => `<li class="ex"><b>${e.t}</b>: ${e.x}<span class="st ${e.s}">${esc(e.l || ST[e.s])}</span></li>`).join('') + '</ul>', true);
    if (s.modeIndex) h += part('By mode', modeIndex(), true);
    if (s.html) h += part(s.id === 'govan' ? 'Reference' : 'Table', s.html, true);
    if (s.play || s.steal) {
      let b = s.steal ? `<p><b>Steal this:</b> ${s.steal}</p>` : '';
      (s.play || []).forEach((p, k) => {
        const text = p.prog.split(/\s+/).map(t => /:\d+$/.test(t) ? t : t + ':' + (p.beats || 4)).join(' ');
        const params = { settings: { root: p.key[0], mode: p.key[1] }, text, replace: true, listen: p.listen, bpm: p.bpm };
        if (p.scales) params.scales = p.scales;
        b += `<div class="btns"><button type="button" class="btn pri" data-play="${k}">▶ ${esc(p.label)}</button>${app.link('auditioner', `Open in the Auditioner (${ROOTN(p.key[0])} ${G.MODE[p.key[1]].name}, ${(L.LISTEN.find(o => o[0] === p.listen) || L.LISTEN[0])[1].toLowerCase()})`, params)}</div>`;
      });
      if (s.note) b += `<p class="cap">${s.note}</p>`;
      h += part('Try it', b, true);
    }
    if (s.sources && s.sources.length) h += part('Sources', '<ul>' + s.sources.map(x => `<li>${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${x.t}</a>` : x.t} <span class="st ${x.a === 'scholarship' || x.a === 'publisher' ? 'src' : x.a === 'chord site' ? 'lo' : 'un'}">${esc(x.a)}</span></li>`).join('') + '</ul>', false);
    $('#stView').innerHTML = h;
  }
  function render() { renderNav(); renderView(); }
  function select(id, scroll) {
    if (!BY[id]) return;
    S.id = id; save(); render();
    try { history.replaceState(null, '', '#study-' + id); } catch (e) {}
    if (scroll) { const v = $('#stView'); if (v && v.getBoundingClientRect().top < 0) v.scrollIntoView({ block: 'start' }); }
    if (window.matchMedia('(max-width: 959px)').matches) { const f = $('#stFold'); if (f) f.open = false; }
  }

  /* ---------------- sound: the study's chords, strummed over their bass ---------------- */
  function playProg(p) {
    B.stop(); const I = B.io(); if (!I) return;
    const toks = p.prog.split(/\s+/), cs = toks.map(t => { const m = /^(.*?)(?::(\d+))?$/.exec(t); try { const c = G.parseChord(m[1].replace(/♯/g, '#').replace(/♭/g, 'b')); c.beats = m[2] ? +m[2] : (p.beats || 4); return c; } catch (e) { return null; } }).filter(Boolean);
    const beat = 60 / (p.bpm || 100), reps = p.reps || 2;
    let t = I.ctx.currentTime + 0.12;
    B.playing('Study');
    for (let r = 0; r < reps; r++) cs.forEach(c => {
      const d = c.beats * beat, v = L.voicing(c.pc, c.iv, c.bass == null ? null : c.bass);
      for (let k = 0; k < c.beats; k += 2) B.strum(k ? v.slice(0, 4) : v, t + k * beat, Math.min(d, 2 * beat) * 0.95, k ? 0.13 : 0.2, 0.02, I);
      t += d;
    });
    B.later(() => B.stop(), (t + 0.6 - I.ctx.currentTime) * 1000);
  }

  /* ---------------- events ---------------- */
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.go) return;
    if (b.dataset.study) { select(b.dataset.study, true); return; }
    if (b.dataset.kind) { S.kind = b.dataset.kind; save(); renderNav(); return; }
    if (b.dataset.play != null) { const s = BY[S.id]; if (s && s.play) playProg(s.play[+b.dataset.play]); return; }
    if (b.dataset.mode) { app.set({ mode: b.dataset.mode }); app.go('modes', { at: 'atlas' }); }
  });
  $('#stSearch').addEventListener('input', e => { S.q = e.target.value; renderNav(); });
  function open(p) { if (p && p.study && BY[p.study]) select(p.study); }
  if (!window.matchMedia('(min-width: 960px)').matches) { const f = $('#stFold'); if (f) f.open = false; }
  return { render, open, stop: () => B.stop(), auto: () => ({ follow: true, short: 'each study', text: 'In Studies, the ▶ buttons play the study\'s own chords.' }) };
});
