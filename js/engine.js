/* Modal Harmony Grimoire · engine: theory, box generators, SVG renderers. No DOM access. */
var GR = (function () {
  'use strict';
  var SEMI = {'1':0,'b2':1,'2':2,'#2':3,'b3':3,'3':4,'b4':4,'4':5,'#4':6,'b5':6,'5':7,'#5':8,'b6':8,'6':9,'bb7':9,'b7':10,'7':11};
  var LSEMI = {'R':0,'♭2':1,'2':2,'♭3':3,'3':4,'4':5,'♯4':6,'♭5':6,'5':7,'♯5':8,'♭6':8,'6':9,'♭♭7':9,'♭7':10,'7':11,'8':0,'9':2,'♭9':1,'♯9':3,'11':5,'♯11':6,'13':9,'♭13':8};
  var LET = ['C','D','E','F','G','A','B'], LPC = [0,2,4,5,7,9,11];
  var PCN = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  function mod(x, m) { return ((x % m) + m) % m; }
  function dn(d) { return parseInt(String(d).replace(/[^0-9]/g, ''), 10); }
  function pretty(d) { return String(d).replace(/bb/g, '♭♭').replace(/b/g, '♭').replace(/#/g, '♯'); }
  function acc(a) { return a > 0 ? Array(a + 1).join('♯') : a < 0 ? Array(-a + 1).join('♭') : ''; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var ROOTS = PCN.map(function (n, pc) { var l = 'CDEFGAB'.indexOf(n[0]); return { n: n, l: l, a: mod(pc - LPC[l] + 6, 12) - 6, pc: pc }; });
  function pcName(pc) { return PCN[mod(pc, 12)]; }
  function spell(root, d) {
    var l = (root.l + dn(d) - 1) % 7, pc = mod(root.pc + SEMI[d], 12), a = pc - LPC[l];
    if (a > 6) a -= 12; if (a < -6) a += 12;
    return LET[l] + acc(a);
  }

  var TUN = {
    d6: { name: 'D standard', inst: '6-string', strings: [38, 43, 48, 53, 57, 62], names: ['D', 'G', 'C', 'F', 'A', 'D'] },
    e6: { name: 'E standard', inst: '6-string', strings: [40, 45, 50, 55, 59, 64], names: ['E', 'A', 'D', 'G', 'B', 'E'] },
    dd6: { name: 'Drop D', inst: '6-string', strings: [38, 45, 50, 55, 59, 64], names: ['D', 'A', 'D', 'G', 'B', 'E'], drop: true },
    dc6: { name: 'Drop C', inst: '6-string', strings: [36, 43, 48, 53, 57, 62], names: ['C', 'G', 'C', 'F', 'A', 'D'], drop: true },
    db6: { name: 'Drop B', inst: '6-string', strings: [35, 42, 47, 52, 56, 61], names: ['B', 'F♯', 'B', 'E', 'G♯', 'C♯'], drop: true },
    b7: { name: 'B standard', inst: '7-string', strings: [35, 40, 45, 50, 55, 59, 64], names: ['B', 'E', 'A', 'D', 'G', 'B', 'E'] },
    a7: { name: 'Drop A', inst: '7-string', strings: [33, 40, 45, 50, 55, 59, 64], names: ['A', 'E', 'A', 'D', 'G', 'B', 'E'], drop: true }
  };

  /* ---------- the 21 modes ---------- */
  /* tags in ex: v verified here · t thread research (not re-checked) · l low-authority source · x correction of Muse · n new read in this guide */
  var MODES = [
    { id:'lydian', name:'Lydian', aka:'major ♯4', fam:'maj', deg:['1','2','3','#4','5','6','7'], tell:['#4'], rub:[], sig:['2'], pdeg:'5',
      nudge:'Ionian with the 4 raised a fret',
      sound:'Major with nothing pulling it down: bright, hovering, unresolved.',
      theory:'The brightest rung. Its ♯4 sits a whole step above the 3rd, so it never rubs: you can hold every note over the tonic chord. Signature chord: II major, whose 3rd is the ♯4. Tonic colour: maj7♯11.',
      guitar:'Your major box with every 4 pushed up one fret. Over a held root, grab the major triad two frets up (II): that grip is the whole mode.',
      use:'A brightness choice at a scene change; a floating major intro; the I–II vamp.',
      ex:[['Satriani, "Not of This Earth" (1986): E Lydian is two of the four modes cycled over an E axis.','v'],
          ['Govan, "Waves": A Lydian over Amaj7 at a scene change, though Ionian fits the bars before; he wants the ♯4 brightness.','t'],
          ['Govan, "Fives": D♭ Lydian over D♭maj7♯11.','t'],
          ['Decemberists, "Isn\'t It a Lovely Night": Lydian C♯ inflections over a G drone (Ferrandino 2022, as cited in the thread).','t']] },
    { id:'ionian', name:'Ionian', aka:'major', fam:'maj', deg:['1','2','3','4','5','6','7'], tell:['7'], rub:['4'], sig:['4','5'], pdeg:'1',
      nudge:'Lydian with the ♯4 lowered a fret',
      sound:'Settled and resolved; the leading tone pulls home.',
      theory:'The 7 sits a half step under the root and drives V–I. Rub: the 4, a half step above the 3rd. Pass through it; don\'t park on it over the I chord.',
      guitar:'The 7 is one fret under the octave; the 4 is one fret above the 3rd. In metal it is mostly the contrast colour: the major side of a parallel flip.',
      use:'Contrast sections, the major half of a flip, the landing after a Lydian hover.',
      ex:[['Pearl Jam, "Black": E major sections against E minor ones; same root, the 3rd flips.','t'],
          ['Frank Turner, "Wessex Boy": plain I–IV–V–vi. The folk feel comes from lyric and timbre, not mode.','t']] },
    { id:'mixolydian', name:'Mixolydian', aka:'dominant, Celtic major', fam:'maj', deg:['1','2','3','4','5','6','b7'], tell:['b7'], rub:['4'], sig:['b7'], pdeg:'4',
      nudge:'Ionian with the 7 lowered a fret',
      sound:'Major without the leading tone: bright but unsweet; it circles instead of resolving.',
      theory:'The ♭7 removes the pull to the root, so ♭VII (a major chord a whole step down) replaces V. Loops: I–♭VII, ♭VII–IV–I. Rub: the 4 over the I chord.',
      guitar:'Major box with the note one fret under the octave dropped to two frets under. Over a held root, the major triad two frets lower is the whole sound: a major triad a whole step below the root reads as Mixolydian.',
      use:'Folk and Celtic major, anthemic choruses, the ♭VII–IV–I cadence.',
      ex:[['Radiohead, "Subterranean Homesick Alien": chorus F–C–G = ♭VII–IV–I in G; no F♯ leading tone, plagal cadences.','t'],
          ['Govan, "Remember When": F Mixolydian over E♭ and A♭; the only change from F major is E to E♭.','t'],
          ['Celtic D Mixolydian: D–C circling has no dominant pull.','t'],
          ['STP, "Vasoline": G–E♭–C–F was filed as G Mixolydian. E♭ is a ♭VI borrowed from G minor, so it is Mixolydian mixed with Aeolian.','x']] },
    { id:'dorian', name:'Dorian', aka:'minor ♮6', fam:'maj', deg:['1','2','b3','4','5','6','b7'], tell:['6'], rub:[], sig:['4'], pdeg:'b7',
      nudge:'Aeolian with the ♭6 raised a fret',
      sound:'Minor with a lifted 6th: sad without heavy.',
      theory:'The ♮6 turns the IV chord major, so i–IV is the Dorian move. No rub by the half-step rule. The 6 and ♭3 form a tritone, so camping on the 6 over an m7 can make it sound like IV7; jazz texts sometimes call it an avoid note in ii–V settings. In modal rock that edge is the point.',
      guitar:'Minor pentatonic box plus two notes: the 2 (two frets above the root) and the 6 (two frets above the 5th, one fret above where Aeolian\'s ♭6 lives). Over a held minor root, play the major triad a 4th up.',
      use:'Your most useful new minor colour: minor riffs that should lift, not sink.',
      ex:[['Decemberists, "The Island": Am–D = i–IV in A Dorian.','t'],
          ['Coldplay, "Cemeteries of London": E♭ Dorian in 6/8 (C♮ instead of C♭ makes IV major).','t'],
          ['Govan, "Fives": A Dorian over Am11.','t'],
          ['Petrucci (1994 interview): Dorian for minor; Lydian and Mixolydian for major.','t'],
          ['Opeth, "Benighted": Muse called Gmaj7/E Dorian. F♯ over E is the 9th, so Gmaj7/E = Em9. E Dorian\'s tell would be C♯.','x']] },
    { id:'aeolian', name:'Aeolian', aka:'natural minor', fam:'maj', deg:['1','2','b3','4','5','b6','b7'], tell:['b6'], rub:['b6'], sig:['b6','b7'], pdeg:'b3',
      nudge:'Dorian with the 6 lowered a fret',
      sound:'Natural minor: dark and settled, not tense. Your home base.',
      theory:'The ♭6 is both the tell and the rub: it sits a half step above the 5th, so held over the i chord it aches and wants to fall to 5. That ♭6→5 sigh is half of metal. Loops: i–♭VI–♭VII, i–♭VII–♭VI–♭VII, i–♭VI–iv. No V, no leading tone.',
      guitar:'Pentatonic box plus the 2 (two frets above the root) and the ♭6 (one fret above the 5th).',
      use:'Home. Every other mode here is measured as a fret-nudge from it.',
      ex:[['Katatonia, "Old Heart Falls": Em–C–Am–Em with D = i–♭VI–iv–i plus ♭VII; no V, no authentic cadence (chord-site charts).','l'],
          ['Grunge "dark minor" loop: Em–D–C–D = i–♭VII–♭VI–♭VII.','t'],
          ['Muse filed C♯ as Aeolian\'s avoid note. C♯ is Dorian\'s tell, an exit. The real rub is the ♭6 it called the target.','x']] },
    { id:'phrygian', name:'Phrygian', aka:'minor ♭2', fam:'maj', deg:['1','b2','b3','4','5','b6','b7'], tell:['b2'], rub:['b2','b6'], sig:['b2'], pdeg:'b6',
      nudge:'Aeolian with the 2 lowered a fret',
      sound:'Dark, tense, Spanish or Middle Eastern: the half-step bite above the root.',
      theory:'The ♭2 makes ♭II a major chord a half step up, so i–♭II is the move. Two rubs: ♭2 over the root and ♭6 over the 5th. Govan\'s advice is to treat the ♭2 carefully: an approach note or a short colour, not a long resting note.',
      guitar:'Aeolian with the 2 dropped a fret: the note one fret above your open string, the most-played note in metal.',
      use:'Riff tension without a major 3rd; one dark bar inside an Aeolian section.',
      ex:[['Grunge "Phrygian" loop: Em–F–D–Em = i–♭II–♭VII–i.','t'],
          ['Cohen\'s "In Bloom" analysis: Phrygian is common across Nirvana, Alice in Chains, Soundgarden and Pearl Jam.','t'],
          ['Lesson demo: over a B5, alternate B Phrygian (C♮) and B Aeolian (C♯). The power chord has no 3rd, so the lead decides.','t']] },
    { id:'locrian', name:'Locrian', aka:'minor ♭2 ♭5', fam:'maj', deg:['1','b2','b3','4','b5','b6','b7'], tell:['b5'], rub:['b2'], sig:['b2','b5'], pdeg:'b2',
      nudge:'Phrygian with the 5 lowered a fret',
      sound:'Unstable: the tonic chord is diminished.',
      theory:'The ♭5 makes the i chord diminished, so nothing feels like home. Use it over m7♭5 or as one bar of tension. Over m7♭5, Locrian ♮2 is usually smoother: it trades the rubbing ♭2 for a 9.',
      guitar:'Phrygian with the 5th dropped a fret: your power chord turns into a tritone.',
      use:'A bar of tension, half-diminished chords, tritone riffs.', ex:[] },

    { id:'harmonic-minor', name:'Harmonic minor', aka:'Aeolian ♮7', fam:'hm', posBase:'aeolian', deg:['1','2','b3','4','5','b6','7'], tell:['7'], rub:['b6'], sig:['5'], pdeg:'1',
      nudge:'Aeolian with the ♭7 raised a fret',
      sound:'Minor with a leading tone: neoclassical, dramatic.',
      theory:'Raising the 7 gives a major V (and V7, vii°7) that pulls hard to i. The ♭6–7 gap is an augmented 2nd: three semitones, the neoclassical signature. In practice natural minor covers the i chord and harmonic minor covers the V.',
      guitar:'Aeolian box with the ♭7 moved up a fret to sit right under the root, leaving a three-fret gap on one string between ♭6 and 7.',
      use:'Over V or vii°7 in a minor key, for a beat or a bar.',
      ex:[['Coldplay, "42": Em–Bm–B7; B7 is the V from E harmonic minor (D♯).','t'],
          ['Govan, "Remember When": one note of G harmonic minor (F♯) for a beat over F♯dim7, then back.','t'],
          ['Early In Flames: natural and harmonic minor in harmonised twin leads.','t']] },
    { id:'locrian-n6', name:'Locrian ♮6', aka:'harmonic minor from 2', fam:'hm', posBase:'locrian', deg:['1','b2','b3','4','b5','6','b7'], tell:['6'], rub:['b2'], sig:['4'], pdeg:'b7',
      nudge:'Locrian with the ♭6 raised a fret',
      sound:'Half-diminished with a brighter top.',
      theory:'Mode 2 of harmonic minor: the iiø of a minor key. The ♮6 turns IV major.',
      guitar:'Locrian with one note lifted a fret: ♭6 becomes 6.', use:'iiø7 in minor, before V7.', ex:[] },
    { id:'ionian-s5', name:'Ionian ♯5', aka:'harmonic minor from ♭3', fam:'hm', posBase:'ionian', deg:['1','2','3','4','#5','6','7'], tell:['#5'], rub:['4','6'], sig:['3'], pdeg:'6',
      nudge:'Ionian with the 5 raised a fret',
      sound:'Augmented major: bright and unstable.',
      theory:'Mode 3 of harmonic minor; the tonic is maj7♯5. Rubs: the 4 over the 3rd and the 6 over the ♯5.',
      guitar:'Major box with the 5th pushed up a fret.', use:'Passing colour over an augmented chord.', ex:[] },
    { id:'dorian-s4', name:'Dorian ♯4', aka:'Ukrainian Dorian, Romanian minor', fam:'hm', posBase:'dorian', deg:['1','2','b3','#4','5','6','b7'], tell:['#4'], rub:[], sig:['2'], pdeg:'5',
      nudge:'Dorian with the 4 raised a fret',
      sound:'Eastern European folk minor.',
      theory:'Mode 4 of harmonic minor. The ♭3→♯4 gap is an augmented 2nd and the ♯4 leans into the 5. II becomes a major chord whose 3rd is the ♯4.',
      guitar:'Dorian with the 4 pushed up a fret, so the ♯4 sits right under the 5th.', use:'Folk-metal colour; a bar of strangeness over a minor pedal.', ex:[] },
    { id:'phrygian-dominant', name:'Phrygian dominant', aka:'Spanish Phrygian, Hijaz', fam:'hm', posBase:'phrygian', deg:['1','b2','3','4','5','b6','b7'], tell:['b2','3'], rub:['4'], sig:['b2'], pdeg:'4',
      nudge:'Phrygian with the ♭3 raised a fret',
      sound:'A major chord with the Phrygian bite: Spanish, Middle Eastern, metal.',
      theory:'Mode 5 of harmonic minor (A harmonic minor from E). The tonic is a major triad or 7♭9: over E7 the F is the ♭9. Over the plain triad the ♭2 and ♭6 rub as well, but over a 7♭9 they are the chord\'s own tensions; the 4 is the note that truly clashes.',
      guitar:'Phrygian with the minor 3rd pushed up a fret. Or: your harmonic-minor box, started from its 5th.',
      use:'Your base: the E–F riff, V7♭9 in minor, a home "Spanish" mode.',
      ex:[['Jason Kui (2019) calls Petrucci "the master of Phrygian dominant" ("Dark Eternal Night", "Home").','t']] },
    { id:'lydian-s2', name:'Lydian ♯2', aka:'harmonic minor from ♭6', fam:'hm', posBase:'lydian', deg:['1','#2','3','#4','5','6','7'], tell:['#2'], rub:[], sig:['7'], pdeg:'3',
      nudge:'Lydian with the 2 raised a fret',
      sound:'Exotic major: both thirds plus a ♯4.',
      theory:'Mode 6 of harmonic minor. The ♯2 is enharmonically the minor 3rd, so the scale holds a minor and a major 3rd at once. Its signature chord is VII: the major triad a half step below the root (E over F).',
      guitar:'Lydian with the 2 pushed up a fret, three frets above the root and one fret under the major 3rd.',
      use:'Minor/major flips on one root. This is where the Passer read lands.',
      ex:[['Katatonia, "Passer" intro loop (Fm–E–F, transcription labels): every chord fits F Lydian ♯2, which is A harmonic minor heard from F. Ear-level read; see chapter VII.','n']] },
    { id:'ultralocrian', name:'Ultralocrian', aka:'altered ♭♭7, harmonic minor from 7', fam:'hm', posBase:'locrian', deg:['1','b2','b3','b4','b5','b6','bb7'], tell:['bb7'], rub:['b2','b4'], sig:['b2'], pdeg:'b2',
      nudge:'Altered with the ♭7 lowered a fret',
      sound:'Fully diminished.',
      theory:'Mode 7 of harmonic minor: the vii°7 of a minor key. Its chord tones stack minor 3rds (1 ♭3 ♭5 ♭♭7); the other notes pass between them.',
      guitar:'Think dim7 arpeggio (chord tones three frets apart on a string) with harmonic-minor passing notes.', use:'Over vii°7, a beat before i.', ex:[] },

    { id:'melodic-minor', name:'Melodic minor', aka:'jazz minor', fam:'mm', posBase:'dorian', deg:['1','2','b3','4','5','6','7'], tell:['7'], rub:[], sig:['4','5'], pdeg:'1',
      nudge:'Dorian with the ♭7 raised a fret',
      sound:'Smooth, cinematic minor.',
      theory:'A minor triad with a major 6 and 7, so the tonic is m6 or m(maj7). Nothing rubs over the minor triad. IV and V are both major: that pair is its own triad-pair engine (chapter V).',
      guitar:'Dorian box with the ♭7 moved up a fret to sit under the root. Or: your major box with the 3rd dropped a fret.',
      use:'A one-bar lift from Aeolian; the m(maj7) colour.', ex:[] },
    { id:'dorian-b2', name:'Dorian ♭2', aka:'Phrygian ♮6', fam:'mm', posBase:'dorian', deg:['1','b2','b3','4','5','6','b7'], tell:['b2','6'], rub:['b2'], sig:['4'], pdeg:'b7',
      nudge:'Dorian with the 2 lowered a fret (or Phrygian with the 6 raised)',
      sound:'Phrygian bite with a Dorian lift.',
      theory:'Mode 2 of melodic minor; it fits sus4(♭9) chords. The ♮6 makes IV major, as in Dorian.',
      guitar:'Phrygian box with the ♭6 pushed up a fret.', use:'A Phrygian riff that wants to brighten without losing the ♭2.', ex:[] },
    { id:'lydian-aug', name:'Lydian augmented', aka:'melodic minor from ♭3', fam:'mm', posBase:'lydian', deg:['1','2','3','#4','#5','6','7'], tell:['#5'], rub:['6'], sig:['2'], pdeg:'6',
      nudge:'Lydian with the 5 raised a fret',
      sound:'Floating, unstable major.',
      theory:'Mode 3 of melodic minor; the tonic is maj7♯5.',
      guitar:'Lydian with the 5th pushed up a fret.', use:'Over maj7♯5; a suspended, unresolved moment.', ex:[] },
    { id:'lydian-dominant', name:'Lydian dominant', aka:'acoustic scale', fam:'mm', posBase:'mixolydian', deg:['1','2','3','#4','5','6','b7'], tell:['#4'], rub:[], sig:['2'], pdeg:'5',
      nudge:'Mixolydian with the 4 raised a fret',
      sound:'A bright dominant that never resolves: the prog colour.',
      theory:'Mode 4 of melodic minor; the tonic is 7♯11. It is the dominant-type mode with no rub over its chord, which suits a 7th chord that isn\'t going anywhere (♭VII7, IV7, ♭II7).',
      guitar:'Mixolydian with the 4 pushed up a fret. The shell R–3–♭7–♯11 (E G♯ D A♯ over E) is the sound. Muse called that shape a "quartal symmetrical structure"; it is an E7♯11.',
      use:'Two bars over a static riff, then home to Aeolian: the lift is the story.',
      ex:[['Rick Graham example: E Aeolian over Em, then C Lydian dominant over C7.','t'],
          ['Govan style overviews: he reaches for Lydian dominant and the diminished whole-tone (altered) scale.','t']] },
    { id:'mixolydian-b6', name:'Mixolydian ♭6', aka:'Aeolian dominant, melodic major', fam:'mm', posBase:'mixolydian', deg:['1','2','3','4','5','b6','b7'], tell:['b6'], rub:['4','b6'], sig:['4'], pdeg:'4',
      nudge:'Aeolian with the ♭3 raised a fret',
      sound:'A major chord that keeps minor\'s dark notes.',
      theory:'Mode 5 of melodic minor. Major 3rd, but ♭6 and ♭7, so the minor iv chord is diatonic and I–iv (the plagal "nostalgia" move) lives here.',
      guitar:'Your Aeolian box with only the 3rd pushed up a fret.',
      use:'Major chords that should not sound happy; I–iv over a pedal.',
      ex:[['Radiohead, "Subterranean Homesick Alien" verse: G7–G6–Cm/G–G, a minor iv over a G pedal.','t'],
          ['Opeth, Watershed: more major-based chords that still don\'t sound happy (a forum report of Åkerfeldt, not a direct quote).','t'],
          ['Coldplay, "Yes": E7–A–Am = I–IV–iv.','t']] },
    { id:'locrian-n2', name:'Locrian ♮2', aka:'half-diminished, Aeolian ♭5', fam:'mm', posBase:'locrian', deg:['1','2','b3','4','b5','b6','b7'], tell:['2'], rub:[], sig:['b7'], pdeg:'b3',
      nudge:'Locrian with the ♭2 raised a fret (or Aeolian with the 5 lowered)',
      sound:'Half-diminished without the bite.',
      theory:'Mode 6 of melodic minor. Over m7♭5 the 9 replaces Locrian\'s ♭2, so nothing rubs.',
      guitar:'Aeolian with the 5th dropped a fret.', use:'The default over m7♭5.', ex:[] },
    { id:'altered', name:'Altered', aka:'Super Locrian, diminished whole-tone', fam:'mm', posBase:'locrian', deg:['1','b2','b3','b4','b5','b6','b7'], tell:['b4'], rub:[], sig:['b5'], pdeg:'b2',
      nudge:'Locrian with the 4 lowered a fret',
      sound:'Maximum tension on a dominant chord.',
      theory:'Mode 7 of melodic minor. Spelled against a dominant: 1 ♭9 ♯9 3 ♭5 ♯5 ♭7. The "♭4" is really the major 3rd, which is what makes it a dominant scale. Seven notes, and not the major-scale Locrian.',
      guitar:'Play the melodic-minor box one fret above the root (G altered = A♭ melodic minor). Split over two strings it is a diminished cell (H–W–H) plus a whole-tone cell, which is where the name "diminished whole-tone" comes from.',
      use:'One bar over V7, then land on a chord tone of i.',
      ex:[['Per Nilsson reel (as reported in the thread): A7 voiced from B♭ melodic minor, with E♭ and F triads as its IV and V. Chapter V shows why that pair leaves out exactly one note.','t']] },
    /* ---------- outside the three families: symmetric and exotic scales ---------- */
    /* harmonic major and its modes: the fourth family (added Dec 6, 15:48 request; Berklee Online's Metal Guitar course teaches it as a scale system) */
    { id:'harmonic-major', name:'Harmonic major', aka:'Ionian ♭6', fam:'hx', posBase:'ionian', deg:['1','2','3','4','5','b6','7'], tell:['b6'], rub:['4','b6'], sig:['4'], pdeg:'1',
      nudge:'Ionian with the 6 lowered a fret',
      sound:'Major with a dark shadow: a minor iv and a full diminished 7th inside a major key.',
      theory:'Mode 1 of harmonic major. The ♭6 turns IV into iv minor, vi into ♭VI augmented and ii into ii°, and vii7 becomes a full diminished 7th (vii°7) that pulls to a major I. Between ♭6 and 7 sits an augmented 2nd, the same three-semitone gap as harmonic minor. Rubs: the 4 over the 3rd, the ♭6 over the 5th.',
      guitar:'Your major box with every 6 dropped a fret, so it sits right above the 5th. Same three-fret ♭6-to-7 gap as harmonic minor, now in a major key.',
      use:'A major-key section that borrows the minor iv (IV–iv–I) or resolves vii°7 to I: the major-key twin of harmonic minor.', ex:[] },
    { id:'dorian-b5', name:'Dorian ♭5', aka:'harmonic major from 2', fam:'hx', posBase:'dorian', deg:['1','2','b3','4','b5','6','b7'], tell:['b5'], rub:[], sig:['4'], pdeg:'b7',
      nudge:'Dorian with the 5 lowered a fret',
      sound:'Half-diminished, but with Dorian\'s bright 2 and 6.',
      theory:'Mode 2 of harmonic major. The tonic is m7♭5, like Locrian, but the 2 and 6 are natural, so nothing rubs and IV stays major. Locrian ♮2 has the same tonic chord with a ♭6; this mode has the ♮6.',
      guitar:'Dorian with the 5th lowered a fret. Over a m7♭5 chord it is the brightest choice: the 2 and the major 6 are both safe.',
      use:'A m7♭5 (iiø7) chord when you want it brighter than Locrian or Locrian ♮2.', ex:[] },
    { id:'phrygian-b4', name:'Phrygian ♭4', aka:'Superphrygian, harmonic major from 3', fam:'hx', posBase:'phrygian', deg:['1','b2','b3','b4','5','b6','b7'], tell:['b4'], rub:['b2','b4','b6'], sig:['b2'], pdeg:'b6',
      nudge:'Phrygian with the 4 lowered a fret',
      sound:'Phrygian with both 3rds: dark minor, or a dominant with ♭9, ♯9 and ♭13.',
      theory:'Mode 3 of harmonic major. Stacked in thirds its tonic is minor (m7), but the ♭4 is enharmonically a major 3rd, so it also works as a dominant: 1, ♭4 (= 3), 5, ♭7 with ♭2 (♭9), ♭3 (♯9) and ♭6 (♭13). That is Phrygian dominant with the 4 swapped for a ♯9.',
      guitar:'Phrygian with the 4th pulled down a fret onto the major 3rd, so both 3rds sit on neighbouring frets. Or: Phrygian dominant with the 4 dropped to the minor 3rd.',
      use:'A 7♯9 or 7♭9 dominant in minor, or a low-string riff that wants both the minor and the major 3rd.', ex:[] },
    { id:'lydian-b3', name:'Lydian ♭3', aka:'Lydian diminished, melodic minor ♯4, harmonic major from 4', fam:'hx', posBase:'lydian', deg:['1','2','b3','#4','5','6','7'], tell:['b3'], rub:[], sig:['2'], pdeg:'5',
      nudge:'Lydian with the 3 lowered a fret',
      sound:'Minor with a Lydian lift: m(maj7) with a ♯11 on top.',
      theory:'Mode 4 of harmonic major. The tonic is minor with a major 7th, m(maj7); the ♯4 makes II major, as in Dorian ♯4. It is melodic minor with the 4 raised, and nothing rubs.',
      guitar:'Your Lydian box with the 3rd dropped a fret; or melodic minor with the 4 pushed up a fret.',
      use:'A m(maj7) chord or a minor-tonic vamp with a II major chord: a brighter, stranger minor.', ex:[] },
    { id:'mixolydian-b2', name:'Mixolydian ♭2', aka:'harmonic major from 5', fam:'hx', posBase:'mixolydian', deg:['1','b2','3','4','5','6','b7'], tell:['b2'], rub:['b2','4'], sig:['b7'], pdeg:'4',
      nudge:'Mixolydian with the 2 lowered a fret',
      sound:'A dominant 7♭9 with a bright 13: Phrygian dominant without the ♭6.',
      theory:'Mode 5 of harmonic major: the V7♭9 of a major key. Compared with Phrygian dominant (the V of harmonic minor) the 6 is natural, so the 13 is bright instead of ♭13. Mixolydian\'s ♭VII major becomes ♭vii minor.',
      guitar:'Mixolydian with the 2nd dropped a fret, right next to the root. Or: Phrygian dominant with the ♭6 raised a fret.',
      use:'V7♭9 resolving to a major I; a brighter alternative to Phrygian dominant over a 7♭9.', ex:[] },
    { id:'lydian-aug-s2', name:'Lydian augmented ♯2', aka:'harmonic major from ♭6', fam:'hx', posBase:'lydian', deg:['1','#2','3','#4','#5','6','7'], tell:['#2','#5'], rub:['6'], sig:['7'], pdeg:'3',
      nudge:'Lydian ♯2 with the 5 raised a fret',
      sound:'Augmented and floating, with an extra ♯2 sting.',
      theory:'Mode 6 of harmonic major. The tonic is augmented, maj7♯5. It is the one harmonic-major mode two notes off the ladder (Lydian with the 2 and the 5 raised); it is one change from Lydian augmented (the ♯2) or from Lydian ♯2 (the ♯5). Rub: the 6, a half step above the ♯5.',
      guitar:'Lydian ♯2 with the 5th raised a fret. The ♯2 and the 3 sit on neighbouring frets.',
      use:'A colour over maj7♯5 or an augmented chord; rare, mostly a passing sound.', ex:[] },
    { id:'locrian-bb7', name:'Locrian ♭♭7', aka:'Locrian diminished 7, harmonic major from 7', fam:'hx', posBase:'locrian', deg:['1','b2','b3','4','b5','b6','bb7'], tell:['bb7'], rub:['b2'], sig:['b2'], pdeg:'b2',
      nudge:'Locrian with the ♭7 lowered a fret',
      sound:'A full diminished 7th with a natural 4: dark, unstable, wants to resolve.',
      theory:'Mode 7 of harmonic major: the vii°7 of a major key. The tonic chord is °7 (1 ♭3 ♭5 ♭♭7), and the other three notes (♭2, 4, ♭6) spell the major triad it resolves to. Ultralocrian (harmonic minor from 7) has the same tonic chord with a ♭4 instead.',
      guitar:'Locrian with the ♭7 dropped a fret. The four chord tones are three frets apart, so the shape repeats every three frets.',
      use:'Over vii°7 resolving to a major I instead of a minor i.', ex:[] },
    { id:'whole-tone', name:'Whole tone', aka:'six-note symmetric scale', fam:'ex', posBase:'ionian', deg:['1','2','3','#4','#5','b7'], tell:['#5'], rub:[], sig:['2'], tq:'aug', ct:['1','3','#5','b7'],
      parent:'symmetric: whole steps only, so the scale repeats every 2 frets and only two different whole-tone scales exist',
      nudge:'Lydian dominant with the 5 and 6 replaced by a ♯5',
      sound:'Floating and directionless: every note is a whole step from the next, so nothing feels like home.',
      theory:'Six notes, all whole steps. Every triad it builds is augmented (I+, II+), and its 7th chord is 7♯5 (9♯5 with the 2). The step pattern never changes, so any note can be the root: C whole tone = D = E = F♯ = G♯ = B♭ whole tone. It fits dominant chords with a raised 5th (7♯5, 9♯5), augmented triads, and the bar before a resolution.',
      guitar:'Three notes per string, two frets apart, each string starting one fret higher than the last. Move any shape two frets and it is still the same scale.',
      use:'Over V7♯5 for a beat before i or I; over an augmented triad; a dreamy intro colour. Resolve by moving any note a fret.', ex:[] },
    { id:'dim-wh', name:'Diminished (whole-half)', aka:'octatonic, the diminished scale', fam:'ex', posBase:'aeolian', deg:['1','2','b3','4','b5','b6','6','7'], tell:['7'], rub:[], sig:['7','2'], tq:'dim', ct:['1','b3','b5','6'],
      chords:[['1','dim','°7'],['2','maj','7'],['b3','dim','°7'],['4','maj','7'],['b5','dim','°7'],['b6','maj','7'],['6','dim','°7'],['7','maj','7']],
      parent:'symmetric: whole step, half step, repeating, so the scale repeats every 3 frets and only three different diminished scales exist',
      nudge:'Harmonic minor with the 5 lowered a fret and a 6 added',
      sound:'Tense and circular: a dim7 chord with a note a whole step above each chord tone.',
      theory:'Eight notes alternating whole and half steps from the root. It holds two dim7 chords (on 1 and on 2) and four dominant 7ths, one a whole step above each note of the root dim7. Over a diminished 7th chord every note is either a chord tone or a whole step above one, so nothing rubs. Moved a minor 3rd (3 frets) it is the same scale.',
      guitar:'Four notes per string in a whole-half grip (frets 0, 2, 3, 5), each string starting a fret higher than the last. Learn one shape; slide it three frets and nothing changes.',
      use:'Over vii°7 or any dim7 passing chord; neoclassical runs between dim7 arpeggios.', ex:[] },
    { id:'dim-hw', name:'Diminished (half-whole)', aka:'dominant diminished', fam:'ex', posBase:'mixolydian', deg:['1','b2','b3','3','#4','5','6','b7'], tell:['b2','b3'], rub:[], sig:['b3','6'], tq:'maj', ct:['1','3','5','b7'],
      chords:[['1','maj','7'],['b2','dim','°7'],['b3','maj','7'],['3','dim','°7'],['#4','maj','7'],['5','dim','°7'],['6','maj','7'],['b7','dim','°7']],
      parent:'symmetric: half step, whole step, repeating; the same eight notes as whole-half started a half step earlier, and the same scale every 3 frets',
      nudge:'Mixolydian with the 2 split into ♭9 and ♯9 and the 4 raised to ♯11',
      sound:'Dominant with every tension at once (♭9, ♯9, ♯11, 13) but a natural 5, so less extreme than Altered.',
      theory:'It holds four dominant 7th chords a minor 3rd apart (on 1, ♭3, ♯4 and 6) and their major and minor triads. Over a 7♭9 or 13♭9 chord every note fits: the ♭2 and ♭3 are the ♭9 and ♯9, colours rather than avoid notes. Compared with Altered, it keeps the natural 5 and 13 where Altered has ♭5 and ♯5.',
      guitar:'Four notes per string in a half-whole grip (frets 0, 1, 3, 4), each string a fret higher. Triad shortcut: the major triads on the root, ♭3, ♯4 and 6, three frets apart, are all inside it.',
      use:'Over V7♭9 resolving to i or I; over a static dominant vamp; the four major triads a minor 3rd apart as a riff.', ex:[] },
    { id:'hungarian-minor', name:'Hungarian minor', aka:'Gypsy minor, double harmonic minor', fam:'ex', posBase:'aeolian', deg:['1','2','b3','#4','5','b6','7'], tell:['#4'], rub:['b6'], sig:['7','2'], tq:'min', ct:['1','b3','5','7'],
      parent:'mode 4 of {5} Byzantine (double harmonic major)',
      nudge:'Harmonic minor with the 4 raised a fret',
      sound:'Harmonic minor with a second augmented 2nd: darker and more Eastern, two three-fret gaps in one scale.',
      theory:'Two augmented 2nds, ♭3 to ♯4 and ♭6 to 7. The ♯4 sits a half step under the 5, a second leading tone, so the 5 is approached from both sides (♯4–5–♭6). Tonic chord m(maj7). V is major but its 7th chord is Vmaj7, not V7, because the ♯4 replaces the note that would be V\'s ♭7. The chords that carry the ♯4: II(♭5) and vii minor.',
      guitar:'Your harmonic-minor box with every 4 pushed up a fret to sit right under the 5. A second three-fret gap appears on the string that carries ♭3 to ♯4, alongside the ♭6 to 7 gap.',
      use:'A darker turn of a harmonic-minor riff; ♯4–5 and 7–1 half steps make lines that sound chromatic but stay in key.', ex:[] },
    { id:'byzantine', name:'Byzantine', aka:'double harmonic major, Arabic, Gypsy major', fam:'ex', posBase:'phrygian', deg:['1','b2','3','4','5','b6','7'], tell:['7'], rub:['4'], sig:['b2','3'], tq:'maj', ct:['1','3','5','7'],
      parent:'the parent of its own family (double harmonic major); Hungarian minor is its 4th mode',
      nudge:'Phrygian dominant with the ♭7 raised a fret',
      sound:'Phrygian dominant with a leading tone: two augmented 2nds and two matching halves, the snake-charmer sound.',
      theory:'Two augmented 2nds (♭2–3 and ♭6–7) and two identical halves a 5th apart: 1 ♭2 3 4 and 5 ♭6 7 1 are both half step, augmented 2nd, half step. Tonic chord maj7. ♭II major is the strongest colour chord: I and ♭II alone outline the scale. As in Phrygian dominant, the ♭2 and ♭6 rub the plain major triad; they are the colour, so lean on them and resolve down a fret.',
      guitar:'Your Phrygian-dominant box with every ♭7 pushed up a fret to sit under the root. Each half is the same four-note grip on one string: frets 0, 1, 4, 5.',
      use:'The I–♭II vamp; Middle-Eastern colour over a major pedal; runs that resolve up by a half step into the root and into the 5th.', ex:[] },
    { id:'melodic-classical', name:'Melodic minor, up and down', aka:'classical melodic minor', fam:'ex', posBase:'aeolian', deg:['1','2','b3','4','5','6','7'], down:['1','2','b3','4','5','b6','b7'], alt:['b6','b7'], tell:['6','7'], rub:[], sig:['4','5'], tq:'min', ct:['1','b3','5'],
      parent:'going up, {1} melodic minor (jazz minor); coming down, {1} natural minor (Aeolian)',
      nudge:'Aeolian with the ♭6 and ♭7 raised a fret on the way up only',
      sound:'Minor that leans up into the root, then relaxes back to natural minor as it falls.',
      theory:'The classical rule: raise the 6 and 7 when the line climbs to the root, use natural minor when it falls. The raised 7 is a leading tone; the raised 6 removes the augmented 2nd (♭6–7) that harmonic minor would leave. The chord underneath beats the direction rule: over V keep the raised 7 (V\'s 3rd) even on the way down; over iv keep the ♭6 (iv\'s 3rd) even on the way up.',
      guitar:'One box, two notes that move: the 6 and 7 each sit one fret above the ♭6 and ♭7. Solid dots are the way up; hollow dashed dots are the way down.',
      use:'Bach-style and neoclassical lines; any minor run that climbs into the root over V–i.', ex:[] }
  ];
  var MODE = {}; MODES.forEach(function (m) { MODE[m.id] = m; });
  var FAM = { maj: 'Major-scale modes', hm: 'Harmonic-minor modes', mm: 'Melodic-minor modes', hx: 'Harmonic-major modes', ex: 'Exotic and symmetric' };
  var PARENT = { maj: 'major', hm: 'harmonic minor', mm: 'melodic minor', hx: 'harmonic major', ex: '' };
  var LADDER = ['lydian', 'ionian', 'mixolydian', 'dorian', 'aeolian', 'phrygian', 'locrian'];
  var DIA = { ionian: 0, dorian: 10, phrygian: 8, lydian: 7, mixolydian: 5, aeolian: 3, locrian: 1 };

  function sems(mode) { return mode.deg.map(function (d) { return SEMI[d]; }); }
  function parentName(mode, root) {
    if (mode.fam === 'ex') return mode.parent.replace(/\{([^}]+)\}/g, function (_, d) { return spell(root, d); });
    return spell(root, mode.pdeg) + ' ' + PARENT[mode.fam];
  }
  /* every note the scale can use, in pitch order: the descending notes of classical melodic minor included */
  function tokens(mode) {
    var t = mode.deg.slice();
    (mode.down || []).forEach(function (d) { if (t.indexOf(d) < 0) t.push(d); });
    return t.sort(function (a, b) { return SEMI[a] - SEMI[b]; });
  }
  function diff(a, b) { var out = []; a.deg.forEach(function (d, i) { if (SEMI[d] !== SEMI[b.deg[i]]) out.push(i); }); return out; }

  /* ---------- chords ---------- */
  var Q3 = { '4,7': 'maj', '3,7': 'min', '3,6': 'dim', '4,8': 'aug', '4,6': 'maj♭5', '2,6': 'sus2♭5', '2,7': 'sus', '5,7': 'sus4' };
  var S3 = { maj: '', min: 'm', dim: '°', aug: '+', 'maj♭5': '(♭5)', 'sus2♭5': 'sus2(♭5)', sus: 'sus2', sus4: 'sus4' };
  var Q7 = { '4,7,11': 'maj7', '4,7,10': '7', '3,7,10': 'm7', '3,6,10': 'm7♭5', '3,6,9': '°7', '3,7,11': 'm(maj7)', '4,8,11': 'maj7♯5', '4,8,10': '7♯5', '4,6,10': '7♭5', '3,6,11': '°(maj7)', '4,6,11': 'maj7♭5', '3,8,10': 'm7♯5', '3,7,9': 'm6', '4,7,9': '6' };
  var QIV = { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], 'maj♭5': [0, 4, 6], 'sus2♭5': [0, 2, 6], sus: [0, 2, 7], sus4: [0, 5, 7] };
  var Q7IV = { 'maj7': 11, '7': 10, 'm7': 10, 'm7♭5': 10, '°7': 9, 'm(maj7)': 11, 'maj7♯5': 11, '7♯5': 10, '7♭5': 10, 'm6': 9, '6': 9 };
  function numeral(d, q) {
    var R = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][dn(d) - 1];
    var pre = pretty(d.replace(/[0-9]/g, ''));
    return pre + (q === 'min' || q === 'dim' ? R.toLowerCase() : R) + (q === 'dim' ? '°' : q === 'aug' ? '+' : q === 'maj♭5' ? '(♭5)' : q === 'sus2♭5' ? 'sus2(♭5)' : '');
  }
  function chordsOf(mode, root, which) {
    var deg = which === 'down' && mode.down ? mode.down : mode.deg;
    var s = deg.map(function (d) { return SEMI[d]; }), n = s.length;
    function make(d, i, q3, q7, t, f) {
      var nm = spell(root, d), rp = mod(root.pc + SEMI[d], 12);
      return { d: d, i: i, name: nm, q3: q3, q7: q7, num: numeral(d, q3), tri: nm + (S3[q3] !== undefined ? S3[q3] : '?'), sev: q7 === '?' ? '–' : nm + q7,
        pcs: [rp, mod(rp + t, 12), mod(rp + f, 12)], rootPc: rp, sig: mode.sig.indexOf(d) >= 0, dir: which || '' };
    }
    if (mode.chords && which !== 'down') return mode.chords.map(function (c, i) { var iv = QIV[c[1]]; return make(c[0], i, c[1], c[2], iv[1], iv[2]); });
    return deg.map(function (d, i) {
      var t = mod(s[(i + 2) % n] - s[i], 12), f = mod(s[(i + 4) % n] - s[i], 12), v = mod(s[(i + (n === 6 ? 5 : 6)) % n] - s[i], 12);
      return make(d, i, Q3[t + ',' + f] || '?', Q7[t + ',' + f + ',' + v] || '?', t, f);
    });
  }
  /* every chord of a given shape that fits inside the scale, on every scale note */
  function chordsIn(mode, root, quals) {
    var tk = tokens(mode), set = {};
    tk.forEach(function (d) { set[mod(root.pc + SEMI[d], 12)] = 1; });
    var out = [];
    tk.forEach(function (d) {
      var rp = mod(root.pc + SEMI[d], 12);
      (quals || ['maj', 'min', 'dim', 'aug']).forEach(function (q) {
        var iv = QIV[q] ? QIV[q] : null; if (!iv) return;
        if (iv.every(function (x) { return set[mod(rp + x, 12)]; })) out.push({ d: d, q3: q, rootPc: rp, name: spell(root, d), tri: spell(root, d) + S3[q], num: numeral(d, q) });
      });
    });
    return out;
  }

  /* ---------- tetrachords ---------- */
  var TN = { '2,2,1': 'major', '2,1,2': 'minor', '1,2,2': 'Phrygian', '1,3,1': 'Hijaz', '2,2,2': 'whole-tone', '1,2,1': 'diminished', '2,1,3': 'Ukrainian', '3,1,2': '♯2', '1,2,3': '♭2-A2' };
  function stepTxt(a) { return a.map(function (x) { return x === 1 ? 'H' : x === 2 ? 'W' : x === 3 ? 'A2' : x; }).join('–'); }
  function tetra(mode) {
    if (mode.deg.length !== 7) return null;
    var s = sems(mode).concat([12]);
    var lo = [s[1] - s[0], s[2] - s[1], s[3] - s[2]], hi = [s[5] - s[4], s[6] - s[5], s[7] - s[6]];
    return { lo: lo, hi: hi, loName: TN[lo.join(',')] || 'other', hiName: TN[hi.join(',')] || 'other', loTxt: stepTxt(lo), hiTxt: stepTxt(hi), gap: s[4] - s[3] };
  }

  /* ---------- boxes ---------- */
  function top6(tun) { return tun.length - 6; }
  function npsBox(mode, root, tun, pos, per) {
    var b = top6(tun), s = sems(mode), n = s.length, k = mod(pos - 1, n);
    var r = mod(root.pc - tun[b], 12);
    var f0;
    if (per === 3) { if (r < 1) r += 12; f0 = r + s[k]; if (f0 > 17) f0 -= 12; }
    else { f0 = r + s[k]; if (f0 > 11) f0 -= 12; if (f0 < 1 && tun.length > 6) f0 += 12; if (f0 > 11 && tun.length > 6) f0 -= 12; }
    var notes = [], p = tun[b] + f0, idx = k;
    for (var st = b; st < tun.length; st++) for (var j = 0; j < per; j++) {
      if (!(st === b && j === 0)) { var ni = (idx + 1) % n; p += mod(s[ni] - s[idx], 12) || 12; idx = ni; }
      notes.push({ s: st, f: p - tun[st], idx: idx, d: mode.deg[idx], midi: p });
    }
    var lp = tun[b] + f0, li = k;
    for (var st2 = b - 1; st2 >= 0; st2--) {
      var tmp = [];
      for (var j2 = 0; j2 < per; j2++) { var pi = mod(li - 1, n); lp -= mod(s[li] - s[pi], 12) || 12; li = pi; tmp.unshift({ s: st2, f: lp - tun[st2], idx: li, d: mode.deg[li], midi: lp }); }
      notes = tmp.concat(notes);
    }
    var mn = Math.min.apply(null, notes.map(function (n) { return n.f; })), mx = Math.max.apply(null, notes.map(function (n) { return n.f; }));
    var shift = mx > 24 && mn >= 12 ? -12 : mn < 0 && (per === 3 || mx + 12 <= 24) ? 12 : 0;
    if (shift) notes.forEach(function (n) { n.f += shift; n.midi += shift; });
    return notes.filter(function (n) { return n.f >= 0 && n.f <= 24; });
  }
  var WOFF = [-6, -4, -1, 1, 4], WNAME = ['A', 'G', 'E', 'D', 'C'];
  function posWindows(mode, root, tun) {
    var b = top6(tun), base = DIA[mode.posBase || mode.id];
    var r = mod(root.pc - tun[b], 12), t = r + base;
    var res = WOFF.map(function (o, i) { return { s: mod(t + o, 12), i: i }; });
    res.sort(function (a, c) { return mod(r - a.s, 12) - mod(r - c.s, 12); });
    var p1 = res[0];
    var rest = res.slice(1).sort(function (a, c) { return mod(a.s - p1.s, 12) - mod(c.s - p1.s, 12); });
    var seq = [p1].concat(rest);
    var R1 = r < 1 ? r + 12 : r, start1 = R1 - mod(R1 - p1.s, 12);
    if (start1 < 0) start1 += 12;
    return seq.map(function (w) {
      var st = start1 + mod(w.s - p1.s, 12);
      if (st > 13 && st - 12 >= 0) st -= 12;
      if (st < 0) st += 12;
      return { start: st, shape: WNAME[w.i] };
    });
  }
  function posBox(mode, root, tun, pos) {
    var b = top6(tun), W = posWindows(mode, root, tun)[mod(pos - 1, 5)], st = W.start, s = sems(mode);
    var set = {}; s.forEach(function (x, i) { set[mod(root.pc + x, 12)] = i; });
    var notes = [];
    function grab(si, a, z) { for (var f = Math.max(0, a); f <= z; f++) { var pc = mod(tun[si] + f, 12); if (set[pc] !== undefined) notes.push({ s: si, f: f, idx: set[pc], d: mode.deg[set[pc]], midi: tun[si] + f }); } }
    for (var si = b; si < tun.length; si++) grab(si, st, st + 4);
    var seen = {}; notes.sort(function (a, c) { return c.s - a.s; });
    notes = notes.filter(function (n) { if (seen[n.midi]) return false; seen[n.midi] = 1; return true; });
    for (var lo = b - 1; lo >= 0; lo--) { var iv = tun[lo + 1] - tun[lo]; grab(lo, st + iv - 5, st + iv - 1); }
    notes.sort(function (a, c) { return a.midi - c.midi; });
    notes.window = [st, st + 4]; notes.shape = W.shape;
    return notes;
  }
  function cellBox(mode, root, tun) {
    if (mode.deg.length !== 7) return null;
    var s = sems(mode), f0 = mod(root.pc - tun[0], 12); if (f0 < 2) f0 += 12;
    var notes = [], p = tun[0] + f0, idx = 0;
    for (var k = 0; k < 8; k++) {
      if (k > 0) { var ni = (idx + 1) % 7; p += mod(s[ni] - s[idx], 12) || 12; idx = ni; }
      var st = k < 4 ? 0 : 1;
      notes.push({ s: st, f: p - tun[st], idx: idx, d: mode.deg[idx], midi: p, oct: k === 7 });
    }
    return notes;
  }
  function neckNotes(mode, root, tun, maxF) {
    maxF = maxF || 24; var set = {}, s = sems(mode);
    s.forEach(function (x, i) { set[mod(root.pc + x, 12)] = i; });
    var out = [];
    for (var si = 0; si < tun.length; si++) for (var f = 0; f <= maxF; f++) { var pc = mod(tun[si] + f, 12); if (set[pc] !== undefined) out.push({ s: si, f: f, idx: set[pc], d: mode.deg[set[pc]], midi: tun[si] + f }); }
    return out;
  }

  /* ---------- pentatonics: the base every other scale is drawn from ----------
     Kept apart from MODES so the 34-scale lists on the other pages do not change. */
  var PENT = {
    minor: { id: 'minor-pent', name: 'Minor pentatonic', fam: 'pent', deg: ['1', 'b3', '4', '5', 'b7'], tell: [], rub: [], sig: [] },
    major: { id: 'major-pent', name: 'Major pentatonic', fam: 'pent', deg: ['1', '2', '3', '5', '6'], tell: [], rub: [], sig: [] },
    blues: { id: 'blues', name: 'Blues scale', fam: 'pent', deg: ['1', 'b3', '4', 'b5', '5', 'b7'], tell: ['b5'], rub: [], sig: [] },
    'major-blues': { id: 'major-blues', name: 'Major blues', fam: 'pent', deg: ['1', '2', 'b3', '3', '5', '6'], tell: ['b3'], rub: [], sig: [] }
  };
  /* A scale as "a pentatonic + two notes": the minor or major pentatonic on the same root that keeps the most notes
     (same pitch and same degree number; ties go to the scale's own 3rd), each missing pentatonic note moved one fret
     to the scale note beside it (same degree number first), and the rest added. role[i] for each scale degree: pent, move or add. */
  function pentSkeleton(mode) {
    var deg = mode.deg, s = sems(mode), at = {};
    s.forEach(function (x, i) { at[x] = i; });
    var hasMaj3 = deg.indexOf('3') >= 0;
    function keeps(P) { return P.deg.filter(function (d) { var i = at[SEMI[d]]; return i !== undefined && dn(deg[i]) === dn(d); }).length; }
    var k = keeps(PENT.major) > keeps(PENT.minor) || (keeps(PENT.major) === keeps(PENT.minor) && hasMaj3) ? 'major' : 'minor';
    var P = PENT[k], role = deg.map(function () { return 'add'; }), used = {}, keep = [], change = [], drop = [];
    P.deg.forEach(function (d) { var i = at[SEMI[d]]; if (i !== undefined && dn(deg[i]) === dn(d)) { role[i] = 'pent'; used[i] = 1; keep.push(deg[i]); } });
    P.deg.forEach(function (d) {
      var i0 = at[SEMI[d]]; if (i0 !== undefined && dn(deg[i0]) === dn(d)) return;
      var c = [-1, 1].map(function (dd) { return { dd: dd, i: at[mod(SEMI[d] + dd, 12)] }; })
        .filter(function (o) { return o.i !== undefined && !used[o.i]; })
        .sort(function (a, b) { return (dn(deg[b.i]) === dn(d) ? 1 : 0) - (dn(deg[a.i]) === dn(d) ? 1 : 0) || a.dd - b.dd; });
      if (!c.length) { drop.push(d); return; }
      used[c[0].i] = 1; role[c[0].i] = 'move';
      change.push({ from: d, to: deg[c[0].i], dir: c[0].dd });
    });
    return { pent: k, P: P, keep: keep, change: change, add: deg.filter(function (d, i) { return role[i] === 'add'; }), drop: drop, role: role };
  }
  /* Every complete minor or major pentatonic inside the scale. Named the way the scale leans (major-3rd scales by their
     major pentatonic, the rest by the minor), with the relative name as alt; tells = the scale's tell notes it carries. */
  function pentsInside(mode, root) {
    var deg = mode.deg, s = sems(mode), at = {};
    s.forEach(function (x, i) { at[x] = i; });
    var maj = deg.indexOf('3') >= 0 && deg.indexOf('b3') < 0, out = [];
    for (var r = 0; r < 12; r++) {
      var pcs = [0, 3, 5, 7, 10].map(function (x) { return mod(r + x, 12); });
      if (!pcs.every(function (x) { return at[x] !== undefined; })) continue;
      var rm = mod(r + 3, 12), rel = maj ? rm : r, altRel = maj ? r : rm;
      out.push({ k: maj ? 'major' : 'minor', rel: rel, d: deg[at[rel]], name: spell(root, deg[at[rel]]),
        alt: { k: maj ? 'minor' : 'major', rel: altRel, d: deg[at[altRel]], name: spell(root, deg[at[altRel]]) },
        pcs: pcs.map(function (x) { return mod(root.pc + x, 12); }), rels: pcs,
        tells: (mode.tell || []).filter(function (d) { return pcs.indexOf(SEMI[d]) >= 0; }),
        omit: deg.filter(function (d) { return pcs.indexOf(SEMI[d]) < 0; }) });
    }
    out.sort(function (a, b) { return (b.rel === 0) - (a.rel === 0) || b.tells.length - a.tells.length || a.rel - b.rel; });
    return out;
  }
  /* Octave shapes for any tuning: string pairs where the octave (or two) lands within three frets. */
  function octaveShapes(tun) {
    var out = [];
    for (var a = 0; a < tun.length; a++) for (var b = a + 1; b < tun.length; b++) {
      [12, 24].forEach(function (k) { var f = k - (tun[b] - tun[a]); if (Math.abs(f) <= 3) out.push({ lo: a, hi: b, frets: f, oct: k / 12 }); });
    }
    return out;
  }
  /* The five CAGED regions of a root, from the top five strings (in standard relation in every tuning here):
     the fret span each open-chord shape covers when its root is this note. In neck order from the C shape. */
  function cagedRegions(rootPc, tun) {
    var fA = mod(rootPc - tun[tun.length - 5], 12), fE = mod(fA + 5, 12);
    return [{ k: 'C', lo: fA - 3, hi: fA }, { k: 'A', lo: fA, hi: fA + 2 }, { k: 'G', lo: fE - 3, hi: fE }, { k: 'E', lo: fE, hi: fE + 2 }, { k: 'D', lo: fE + 2, hi: fE + 5 }]
      .map(function (r) { if (r.lo < 0) { r.lo += 12; r.hi += 12; } return r; });
  }
  /* Which CAGED shape a box is, from the strings its roots sit on among the top five (guitar numbering 5..1). */
  function cagedOf(notes, rootPc, tun) {
    var n = tun.length, g = {};
    notes.forEach(function (x) { if (mod(x.midi - rootPc, 12) === 0 && x.s >= n - 5) g[n - x.s] = 1; });
    return { '14': 'E', '24': 'D', '25': 'C', '35': 'A', '13': 'G' }[Object.keys(g).sort().join('')] || '';
  }
  /* A scale grown from a pentatonic box: the box's notes (kept, or moved a fret on the same string), then every other
     scale note under the hand: inside the box's fret span on each string, else the one-fret stretch nearest it
     (ties go to the higher string, the usual first-finger reach). pos 1..5 = the box starting on that pentatonic note. */
  function pentScaleBox(mode, root, tun, pos, per) {
    var sk = pentSkeleton(mode), box = npsBox(sk.P, root, tun, pos, per || 2), s = sems(mode), at = {};
    s.forEach(function (x, i) { at[x] = i; });
    var mv = {}; sk.change.forEach(function (c) { mv[SEMI[c.from]] = c; });
    /* an open-position box whose moved note would fall behind the nut is drawn an octave up */
    if (box.some(function (x) { var c = mv[mod(x.midi - root.pc, 12)]; return c && x.f + c.dir < 0; }) && Math.max.apply(null, box.map(function (x) { return x.f; })) <= 12)
      box = box.map(function (x) { return Object.assign({}, x, { f: x.f + 12, midi: x.midi + 12 }); });
    var dropS = tun[1] - tun[0] === 7 ? 0 : -1;   // a dropped low string: its frets sit two higher than in standard
    var std = box.filter(function (x) { return x.s !== dropS; });
    var lo = Math.min.apply(null, std.map(function (x) { return x.f; })), hi = Math.max.apply(null, std.map(function (x) { return x.f; }));
    var sh = function (si) { return si === dropS ? 2 : 0; };
    var out = [], have = {};
    function put(o) { if (have[o.midi]) return; have[o.midi] = 1; out.push(o); }
    box.forEach(function (x) {
      var r = mod(x.midi - root.pc, 12), i = at[r];
      if (i !== undefined && dn(mode.deg[i]) === dn(sk.P.deg[x.idx])) { put({ s: x.s, f: x.f, midi: x.midi, idx: i, d: mode.deg[i], role: 'pent' }); return; }
      var c = mv[r];
      if (c) { var j = at[mod(r + c.dir, 12)]; put({ s: x.s, f: x.f + c.dir, midi: x.midi + c.dir, idx: j, d: mode.deg[j], role: 'move', from: x.f }); }
    });
    if (!out.length) return out;
    var bot = Math.min.apply(null, out.map(function (x) { return x.midi; })), top = Math.max.apply(null, out.map(function (x) { return x.midi; }));
    for (var si = 0; si < tun.length; si++) for (var f = Math.max(0, lo + sh(si)); f <= hi + sh(si); f++) {
      var m = tun[si] + f, i = at[mod(m - root.pc, 12)];
      if (i !== undefined && m > bot && m < top && sk.role[i] === 'add') put({ s: si, f: f, midi: m, idx: i, d: mode.deg[i], role: 'add' });
    }
    out.sort(function (a, b) { return a.midi - b.midi; });
    for (var m2 = bot + 1; m2 < top; m2++) {
      var i2 = at[mod(m2 - root.pc, 12)];
      if (i2 === undefined || have[m2] || sk.role[i2] !== 'add') continue;
      var below = out.filter(function (x) { return x.midi < m2; }).pop(), above = out.filter(function (x) { return x.midi > m2; })[0];
      var opts = [below && { s: below.s, f: below.f + (m2 - below.midi) }, above && { s: above.s, f: above.f - (above.midi - m2) }]
        .filter(function (o) { return o && o.f >= 0; })
        .map(function (o) { var a = lo + sh(o.s), z = hi + sh(o.s); o.out = o.f < a ? a - o.f : o.f > z ? o.f - z : 0; return o; })
        .sort(function (a, b) { return a.out - b.out || b.s - a.s; });
      if (opts.length) { put({ s: opts[0].s, f: opts[0].f, midi: m2, idx: i2, d: mode.deg[i2], role: 'add' }); out.sort(function (a, b) { return a.midi - b.midi; }); }
    }
    out.window = [lo, hi]; out.caged = cagedOf(box, root.pc, tun); out.pentBox = box;
    return out;
  }

  /* ---------- chord shapes: per-string interval labels on the top six strings (6th to 1st) ---------- */
  var SHAPES = [
    { id: 'p5', name: '5', grp: 'drone', rs: 0, lab: ['R', '5', 'R', null, null, null], note: 'Power chord.' },
    { id: 'p5add9', name: '5(add9)', grp: 'drone', rs: 0, lab: ['R', '5', '9', null, null, null], note: 'The open, no-3rd stretch grip.' },
    { id: 'madd9', name: 'm(add9)', grp: 'drone', rs: 0, lab: ['R', '5', '9', '♭3', null, null], note: 'Minor, with the 9 rubbing the ♭3.' },
    { id: 'm11o', name: 'm11', grp: 'drone', rs: 0, lab: ['R', '11', '♭7', '♭3', '5', '9'], note: 'Barre version of the open-string chord.' },
    { id: 'sus2', name: 'sus2', grp: 'drone', rs: 1, lab: [null, 'R', '5', 'R', '2', null], note: 'No 3rd; the 2 floats.' },
    { id: '7sus4', name: '7sus4', grp: 'drone', rs: 0, lab: ['R', '5', '♭7', '4', '5', null], note: 'Satriani\'s Mixolydian chord.' },
    { id: 'q4', name: 'quartal', grp: 'drone', rs: 1, lab: [null, 'R', '4', '♭7', null, null], note: 'Stacked 4ths.' },
    { id: 'm7', name: 'm7', grp: 'minor', rs: 0, lab: ['R', null, '♭7', '♭3', '5', null] },
    { id: 'm9', name: 'm9', grp: 'minor', rs: 1, lab: [null, 'R', '♭3', '♭7', '9', '5'], note: 'Åkerfeldt\'s colour.' },
    { id: 'm11', name: 'm11', grp: 'minor', rs: 1, lab: [null, 'R', '11', '♭7', '♭3', '5'] },
    { id: 'mmaj7', name: 'm(maj7)', grp: 'minor', rs: 0, lab: ['R', null, '7', '♭3', '5', null], note: 'Melodic / harmonic minor tonic.' },
    { id: 'm7b5', name: 'm7♭5', grp: 'minor', rs: 0, lab: ['R', null, '♭7', '♭3', '♭5', null] },
    { id: 'dim7', name: '°7', grp: 'minor', rs: 0, lab: ['R', null, '♭♭7', '♭3', '♭5', null], note: 'Repeats every 3 frets.' },
    { id: 'maj7', name: 'maj7', grp: 'major', rs: 0, lab: ['R', null, '7', '3', '5', null] },
    { id: 'maj9', name: 'maj9', grp: 'major', rs: 1, lab: [null, 'R', '3', '7', '9', null] },
    { id: 'add9', name: 'add9', grp: 'major', rs: 1, lab: [null, 'R', '3', '5', '9', null] },
    { id: 'maj7s11', name: 'maj7♯11', grp: 'major', rs: 0, lab: ['R', null, '7', '3', '♯11', null], note: 'Lydian\'s tonic.' },
    { id: 'aug', name: '+', grp: 'major', rs: 1, lab: [null, 'R', '3', '♯5', 'R', null], note: 'Repeats every 4 frets.' },
    { id: 'd7', name: '7', grp: 'dom', rs: 0, lab: ['R', null, '♭7', '3', '5', null] },
    { id: 'd9', name: '9', grp: 'dom', rs: 1, lab: [null, 'R', '3', '♭7', '9', '5'] },
    { id: '7s11', name: '7♯11', grp: 'dom', rs: 0, lab: ['R', null, '♭7', '3', '♯11', null], note: 'Lydian dominant; the "quartal" shape Muse misread.' },
    { id: '7b9', name: '7♭9', grp: 'dom', rs: 1, lab: [null, 'R', '3', '♭7', '♭9', null], note: 'Phrygian dominant\'s chord.' },
    { id: '7s9', name: '7♯9', grp: 'dom', rs: 1, lab: [null, 'R', '3', '♭7', '♯9', null] }
  ];
  var SHAPE = {}; SHAPES.forEach(function (x) { SHAPE[x.id] = x; });
  function realize(shape, tun, rootPc, mode7) {
    var n = tun.length, off = n - 6;
    if (mode7) off = 0;
    var map = [];
    for (var i = 0; i < n; i++) map.push(null);
    for (var j = 0; j < 6; j++) { var si = off + j; if (si < n) map[si] = shape.lab[j]; }
    var rIdx = off + shape.rs;
    var r = mod(rootPc - tun[rIdx], 12);
    var rels = map.map(function (lab, si) {
      if (lab == null) return null;
      var rel = mod(LSEMI[lab] - (tun[si] - tun[rIdx]), 12);
      return rel > 6 ? rel - 12 : rel;
    });
    var vals = rels.filter(function (x) { return x != null; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    if (r + mn < 0) r += 12;
    if (r + mx > 17 && r + mn - 12 >= 0) r -= 12;
    var frets = rels.map(function (x) { return x == null ? null : r + x; });
    var fr = frets.filter(function (x) { return x != null && x > 0; });
    var span = fr.length ? Math.max.apply(null, fr) - Math.min.apply(null, fr) : 0;
    return { frets: frets, labels: map, rootIdx: rIdx, span: span };
  }

  /* ---------- triads on the top three strings ---------- */
  function triadVoicing(pcs, tun, target) {
    var n = tun.length, S = [n - 3, n - 2, n - 1], best = null;
    for (var a = 0; a <= 21; a++) for (var b2 = 0; b2 <= 21; b2++) for (var c = 0; c <= 21; c++) {
      var fr = [a, b2, c], got = [mod(tun[S[0]] + a, 12), mod(tun[S[1]] + b2, 12), mod(tun[S[2]] + c, 12)];
      if (pcs.indexOf(got[0]) < 0 || pcs.indexOf(got[1]) < 0 || pcs.indexOf(got[2]) < 0) continue;
      if (got[0] === got[1] || got[1] === got[2] || got[0] === got[2]) continue;
      var mx = Math.max(a, b2, c), mn = Math.min(a, b2, c);
      if (mx - mn > 3) continue;
      var avg = (a + b2 + c) / 3, score = Math.abs(avg - target) + (mx - mn) * 0.25;
      if (!best || score < best.score) best = { fr: fr, strings: S, score: score };
    }
    return best;
  }

  /* ---------- triad pairs ---------- */
  var PAIRS = [
    { id: 'm-b3-4', ctx: 'minor', a: 'b3', b: '4', name: '♭III + IV over a minor root', hear: 'Dorian', miss: '2', note: 'The pair spells Dorian minus its 2nd. Premier Guitar\'s triad-pair lesson: F and G triads over Dm7.' },
    { id: 'm-4-5', ctx: 'minor', a: '4', b: '5', name: 'IV + V over a minor root', hear: 'melodic minor', miss: '♭3', note: 'IV + V always leaves out the 3rd; your minor chord supplies it, so you hear melodic minor.' },
    { id: 'm-b6-b7', ctx: 'minor', a: 'b6', b: 'b7', name: '♭VI + ♭VII over a minor root', hear: 'Aeolian', miss: '5', note: 'The epic-minor pair. It leaves out the 5th, which your power chord holds.' },
    { id: 'p-b2-b3', ctx: 'minor', a: 'b2', b: 'b3', name: '♭II + ♭III over a Phrygian root', hear: 'Phrygian', miss: 'R', note: 'The pair leaves out the root itself; the pedal is the root.' },
    { id: 'M-1-2', ctx: 'major', a: '1', b: '2', name: 'I + II over a major root', hear: 'Lydian', miss: '7', note: 'The Celtic "two triads a tone apart" and the Plini Lydian sound.' },
    { id: 'M-b7-1', ctx: 'major', a: 'b7', b: '1', name: '♭VII + I over a major root', hear: 'Mixolydian', miss: '6', note: 'Same six notes as I + II a whole step lower: Muse\'s "D Mixolydian hexatonic" is this pair.' },
    { id: 'M-4-5', ctx: 'major', a: '4', b: '5', name: 'IV + V over a major root', hear: 'Ionian', miss: '3', note: 'Over a major chord the missing 3rd comes back as a major 3rd: plain Ionian.' },
    { id: 'D-b5-b6', ctx: 'dom', a: 'b5', b: 'b6', name: '♭V + ♭VI over a dominant 7th', hear: 'altered', miss: '3', note: 'The six-note "super Locrian": E♭ + F over A7. The pair omits the 3rd; the chord underneath decides.' },
    { id: 'M-1-2m', ctx: 'major', a: '1', b: '2', bq: 'min', name: 'I + ii (major + minor)', hear: 'Ionian / Mixolydian', miss: '7', note: 'E + F♯m = E F♯ G♯ A B C♯: the set GearStrings called the "Abasi sequence". It is just E major without its 7th.' }
  ];
  function pairInfo(pair, root) {
    var a = mod(root.pc + SEMI[pair.a], 12), b = mod(root.pc + SEMI[pair.b], 12);
    var A = [a, mod(a + 4, 12), mod(a + 7, 12)];
    var B = pair.bq === 'min' ? [b, mod(b + 3, 12), mod(b + 7, 12)] : [b, mod(b + 4, 12), mod(b + 7, 12)];
    var u = {}; A.concat(B).forEach(function (x) { u[x] = 1; });
    var rel = Object.keys(u).map(Number).map(function (x) { return mod(x - root.pc, 12); }).sort(function (x, y) { return x - y; });
    return { A: A, B: B, rel: rel, aName: pcName(a), bName: pcName(b) + (pair.bq === 'min' ? 'm' : '') };
  }
  var REL = ['R', '♭2', '2', '♭3', '3', '4', '♯4', '5', '♭6', '6', '♭7', '7'];
  function relName(x, ctx) { var m = mod(x, 12); if (ctx === 'dom') return ['R', '♭9', '9', '♯9', '3', '11', '♯11', '5', '♭13', '13', '♭7', '7'][m]; return REL[m]; }

  /* ---------- chord symbols for playback ---------- */
  var QUAL = { '(b5)': [0, 4, 6], 'sus2(b5)': [0, 2, 6], '7#5': [0, 4, 8, 10], 'maj7#5': [0, 4, 8, 11], 'm(maj7)': [0, 3, 7, 11], '7b5': [0, 4, 6, 10], '': [0, 4, 7], 'm': [0, 3, 7], '5': [0, 7, 12], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11], 'm9': [0, 3, 7, 10, 14], 'm11': [0, 3, 7, 10, 14, 17],
    'maj7#11': [0, 4, 7, 11, 18], 'sus2': [0, 2, 7], 'sus4': [0, 5, 7], '7sus4': [0, 5, 7, 10], 'add9': [0, 4, 7, 14], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], 'dim': [0, 3, 6],
    'aug': [0, 4, 8], 'maj13': [0, 4, 7, 11, 14, 21], 'm7#5': [0, 3, 8, 10], '7b9': [0, 4, 7, 10, 13], '9': [0, 4, 7, 10, 14], 'maj9': [0, 4, 7, 11, 14], 'm7b5': [0, 3, 6, 10], 'dim7': [0, 3, 6, 9] };
  function parseNote(s) {
    var m = /^([A-G])([#b♯♭]*)/.exec(s); if (!m) return null;
    var l = 'CDEFGAB'.indexOf(m[1]), a = 0;
    for (var i = 0; i < m[2].length; i++) a += (m[2][i] === '#' || m[2][i] === '♯') ? 1 : -1;
    return { pc: mod(LPC[l] + a, 12), len: m[0].length };
  }
  function parseChord(sym) {
    var parts = sym.split('/'), r = parseNote(parts[0]);
    if (!r) throw new Error('bad chord ' + sym);
    var q = parts[0].slice(r.len).replace(/♯/g, '#').replace(/♭/g, 'b');
    var iv = QUAL[q]; if (!iv) throw new Error('unknown quality ' + sym);
    return { pc: r.pc, iv: iv, bass: parts[1] ? parseNote(parts[1]).pc : r.pc, sym: sym };
  }

  /* ---------- SVG: fretboard ---------- */
  function fretboardSVG(o) {
    var tun = o.tun, ss = o.strings || tun.map(function (_, i) { return i; }), m = ss.length, vert = !!o.vertical;
    var from = o.from, to = o.to, open = from === 0, first = Math.max(1, from), nF = to - first + 1;
    var FW = o.fw || (vert ? 44 : 56), SG = o.sg || (vert ? 38 : 27), OC = open ? 34 : 0, A0 = 30, A1 = 8;
    var C0 = vert ? SG * 0.5 + 26 : SG * 0.5 + 6, C1 = vert ? SG * 0.5 + 6 : SG * 0.5 + 24;
    var cross = (m - 1) * SG, neck = OC + nF * FW;
    var W = vert ? C0 + cross + C1 : A0 + neck + A1, H = vert ? A0 + neck + A1 : C0 + cross + C1;
    function along(f) { return f === 0 ? A0 + OC / 2 : A0 + OC + (f - first + 0.5) * FW; }
    function wire(k) { return A0 + OC + (k - (first - 1)) * FW; }
    function crossAt(i) { return vert ? C0 + i * SG : C0 + (m - 1 - i) * SG; }
    function P(a, c) { return vert ? [c, a] : [a, c]; }
    function r1(x) { return Math.round(x * 10) / 10; }
    var out = ['<svg class="fb" viewBox="0 0 ' + r1(W) + ' ' + r1(H) + '" role="img" aria-label="' + esc(o.aria || 'Fretboard diagram') + '">'];
    var c0 = C0 - SG * 0.5, c1 = C0 + cross + SG * 0.5, b0 = wire(first - 1), b1 = wire(to);
    var q1 = P(b0, c0), q2 = P(b1, c1);
    out.push('<rect class="board" x="' + r1(Math.min(q1[0], q2[0])) + '" y="' + r1(Math.min(q1[1], q2[1])) + '" width="' + r1(Math.abs(q2[0] - q1[0])) + '" height="' + r1(Math.abs(q2[1] - q1[1])) + '" rx="3"/>');
    [3, 5, 7, 9, 15, 17, 19, 21].forEach(function (f) { if (f >= first && f <= to) { var p = P(along(f), C0 + cross / 2); out.push('<circle class="inlay" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="4.5"/>'); } });
    [12, 24].forEach(function (f) { if (f >= first && f <= to) [0.22, 0.78].forEach(function (t) { var p = P(along(f), C0 + cross * t); out.push('<circle class="inlay" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="4.5"/>'); }); });
    for (var k = first - 1; k <= to; k++) { var a = wire(k), p1 = P(a, c0), p2 = P(a, c1); out.push('<line class="' + (k === 0 ? 'nut' : 'wire') + '" x1="' + r1(p1[0]) + '" y1="' + r1(p1[1]) + '" x2="' + r1(p2[0]) + '" y2="' + r1(p2[1]) + '"/>'); }
    ss.forEach(function (si, i) {
      var c = crossAt(i), p1 = P(open ? A0 + 2 : b0, c), p2 = P(b1, c);
      var w = Math.max(0.9, Math.min(2.8, 2.9 - (tun[si] - 33) * 0.055));
      out.push('<line class="str" x1="' + r1(p1[0]) + '" y1="' + r1(p1[1]) + '" x2="' + r1(p2[0]) + '" y2="' + r1(p2[1]) + '" stroke-width="' + w.toFixed(2) + '"/>');
      var lp = P(A0 - 15, c);
      out.push('<text class="sname" x="' + r1(lp[0]) + '" y="' + r1(lp[1] + 4) + '">' + esc(o.names ? o.names[si] : pcName(tun[si])) + '</text>');
    });
    (o.lines || []).forEach(function (ln) {
      var pts = ln.pts.filter(function (q) { return ss.indexOf(q.s) >= 0 && q.f >= from && q.f <= to; }).map(function (q) { return P(along(q.f), crossAt(ss.indexOf(q.s))); });
      if (pts.length < 2) return;
      out.push('<polyline class="tl ' + (ln.cls || '') + '" points="' + pts.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '"/>');
    });
    for (var f = first; f <= to; f++) {
      var pp = vert ? [c0 - 13, along(f) + 4] : [along(f), c1 + 17];
      out.push('<text class="fnum' + ([3, 5, 7, 9, 12, 15, 17, 19, 21, 24].indexOf(f) >= 0 ? ' mk' : '') + '" x="' + r1(pp[0]) + '" y="' + r1(pp[1]) + '">' + f + '</text>');
    }
    var R = SG * 0.4, fs = Math.max(10, SG * 0.37);
    (o.notes || []).forEach(function (nt) {
      var i = ss.indexOf(nt.s); if (i < 0 || nt.f < from || nt.f > to) return;
      var p = P(along(nt.f), crossAt(i));
      if (nt.ghost) { out.push('<circle class="ghost" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(R - 1) + '"/>'); return; }
      if (nt.small) { out.push('<circle class="hs" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(R * 0.36) + '"/>'); return; }
      var g = '<g class="n ' + (nt.cls || 'sc') + (nt.dim ? ' dim' : '') + '"' + (nt.midi ? ' data-m="' + nt.midi + '"' : '') + '>';
      if (nt.ring) g += '<circle class="ring ' + nt.ring + '" cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(R + 4) + '"/>';
      g += '<circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="' + r1(R) + '"/>';
      if (nt.label != null) g += '<text x="' + r1(p[0]) + '" y="' + r1(p[1] + fs * 0.36) + '" font-size="' + r1(String(nt.label).length > 2 ? fs * 0.82 : fs) + '">' + esc(nt.label) + '</text>';
      out.push(g + '</g>');
    });
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- SVG: chord diagram ---------- */
  function chordSVG(o) {
    var tun = o.tun, n = tun.length, fr = o.frets, SG = 21, FW = 25;
    var pl = fr.concat(o.ghost || []).filter(function (f) { return f != null && f > 0; });
    var mx = pl.length ? Math.max.apply(null, pl) : 0, mn = pl.length ? Math.min.apply(null, pl) : 0;
    var base = mx <= 5 ? 1 : mn, rows = Math.max(4, mx - base + 1);
    var L = 30, T = 24, W = L + (n - 1) * SG + 14, H = T + rows * FW + 24;
    var out = ['<svg class="cd" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria || 'Chord diagram') + '">'];
    out.push('<rect class="cboard" x="' + (L - 6) + '" y="' + T + '" width="' + ((n - 1) * SG + 12) + '" height="' + rows * FW + '" rx="2"/>');
    for (var k = 0; k <= rows; k++) { var y = T + k * FW; out.push('<line class="' + (k === 0 && base === 1 ? 'nut' : 'wire') + '" x1="' + (L - 6) + '" y1="' + y + '" x2="' + (L + (n - 1) * SG + 6) + '" y2="' + y + '"/>'); }
    for (var s = 0; s < n; s++) { var x = L + s * SG; out.push('<line class="str" x1="' + x + '" y1="' + T + '" x2="' + x + '" y2="' + (T + rows * FW) + '" stroke-width="' + Math.max(0.9, Math.min(2.4, 2.6 - (tun[s] - 33) * 0.05)).toFixed(2) + '"/>'); }
    if (base > 1) out.push('<text class="bfr" x="' + (L - 10) + '" y="' + (T + FW * 0.5 + 4) + '">' + base + '</text>');
    for (s = 0; s < n; s++) {
      var xx = L + s * SG, f = fr[s], cls = (o.cls && o.cls[s]) || 'ct';
      if (f == null) out.push('<text class="xo" x="' + xx + '" y="' + (T - 7) + '">×</text>');
      else if (f === 0) out.push('<circle class="op ' + cls + '" cx="' + xx + '" cy="' + (T - 11) + '" r="5.5"/>');
      else out.push('<g class="n ' + cls + '"' + (o.midi ? ' data-m="' + o.midi[s] + '"' : '') + '><circle cx="' + xx + '" cy="' + (T + (f - base + 0.5) * FW) + '" r="8.6"/></g>');
      var gf = o.ghost ? o.ghost[s] : null;
      if (gf != null && gf !== f) { if (gf === 0) out.push('<circle class="cghost" cx="' + xx + '" cy="' + (T - 11) + '" r="5.5"/>'); else out.push('<circle class="cghost" cx="' + xx + '" cy="' + (T + (gf - base + 0.5) * FW) + '" r="8"/>'); }
      if (f != null && o.labels && o.labels[s] != null) out.push('<text class="clab" x="' + xx + '" y="' + (T + rows * FW + 16) + '">' + esc(o.labels[s]) + '</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  return { SEMI: SEMI, LSEMI: LSEMI, ROOTS: ROOTS, PCN: PCN, TUN: TUN, MODES: MODES, MODE: MODE, FAM: FAM, LADDER: LADDER, SHAPES: SHAPES, SHAPE: SHAPE, PAIRS: PAIRS,
    mod: mod, dn: dn, pretty: pretty, esc: esc, spell: spell, pcName: pcName, sems: sems, parentName: parentName, diff: diff, chordsOf: chordsOf, chordsIn: chordsIn, tokens: tokens, tetra: tetra, QIV: QIV, S3: S3,
    npsBox: npsBox, posBox: posBox, posWindows: posWindows, cellBox: cellBox, neckNotes: neckNotes, realize: realize, triadVoicing: triadVoicing, Q7IV: Q7IV,
    PENT: PENT, pentSkeleton: pentSkeleton, pentsInside: pentsInside, pentScaleBox: pentScaleBox, octaveShapes: octaveShapes, cagedRegions: cagedRegions, cagedOf: cagedOf,
    pairInfo: pairInfo, relName: relName, parseChord: parseChord, fretboardSVG: fretboardSVG, chordSVG: chordSVG };
})();
if (typeof module !== 'undefined') module.exports = GR;
