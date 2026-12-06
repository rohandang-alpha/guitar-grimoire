const GR = require('../js/engine.js');
const fs = require('fs');
let fails = 0;
function ok(c, msg) { if (!c) { fails++; console.log('FAIL', msg); } }
const R = (n) => GR.ROOTS.find(r => r.n === n);
const scale = (id, root) => GR.MODE[id].deg.map(d => GR.spell(R(root), d)).join(' ');

// 1 spelling
const sp = [
  ['phrygian-dominant', 'E', 'E F G♯ A B C D'], ['altered', 'A', 'A B♭ C D♭ E♭ F G'], ['lydian-s2', 'F', 'F G♯ A B C D E'],
  ['melodic-minor', 'B♭', 'B♭ C D♭ E♭ F G A'], ['dorian', 'D', 'D E F G A B C'], ['locrian', 'F♯', 'F♯ G A B C D E'],
  ['harmonic-minor', 'A', 'A B C D E F G♯'], ['lydian-dominant', 'D', 'D E F♯ G♯ A B C'], ['aeolian', 'B', 'B C♯ D E F♯ G A'],
  ['dorian', 'B', 'B C♯ D E F♯ G♯ A'], ['phrygian', 'B', 'B C D E F♯ G A']
];
sp.forEach(([m, r, want]) => { const got = scale(m, r); ok(got === want, `spell ${r} ${m}: ${got} != ${want}`); });
// ultralocrian G#: need root G# — use A♭ spelled? build manual root
const Gs = { n: 'G♯', l: 4, a: 1, pc: 8 };
ok(GR.MODE['ultralocrian'].deg.map(d => GR.spell(Gs, d)).join(' ') === 'G♯ A B C D E F', 'ultralocrian G#');

// 2 chord qualities complete
GR.MODES.forEach(m => { const ch = GR.chordsOf(m, R('C')); ch.forEach(c => { ok(c.q3 !== '?' && (c.q7 !== '?' || c.q3 === 'sus2♭5'), `chord quality missing ${m.id} ${c.d} ${c.q3} ${c.q7}`); }); });
console.log('Lydian C:', GR.chordsOf(GR.MODE.lydian, R('C')).map(c => c.num + ' ' + c.tri + '/' + c.sev).join(' | '));
console.log('HarmMin A:', GR.chordsOf(GR.MODE['harmonic-minor'], R('A')).map(c => c.num + ' ' + c.tri + '/' + c.sev).join(' | '));
console.log('PhrDom E:', GR.chordsOf(GR.MODE['phrygian-dominant'], R('E')).map(c => c.num + ' ' + c.tri).join(' | '));
console.log('MelMin A:', GR.chordsOf(GR.MODE['melodic-minor'], R('A')).map(c => c.num + ' ' + c.tri + '/' + c.sev).join(' | '));
console.log('Lyd#2 F:', GR.chordsOf(GR.MODE['lydian-s2'], R('F')).map(c => c.num + ' ' + c.tri).join(' | '));
console.log('Altered:', GR.chordsOf(GR.MODE['altered'], R('A')).map(c => c.num + ' ' + c.tri + '/' + c.sev).join(' | '));

// 3 3NPS textbook C Ionian E std
const E6 = GR.TUN.e6.strings, B7 = GR.TUN.b7.strings, A7 = GR.TUN.a7.strings, D6 = GR.TUN.d6.strings;
const c3 = GR.npsBox(GR.MODE.ionian, R('C'), E6, 1, 3);
const byS = (notes, n) => Array.from({ length: n }, (_, s) => notes.filter(x => x.s === s).map(x => x.f).join('-')).join(' / ');
console.log('C Ionian 3NPS E std:', byS(c3, 6));
ok(byS(c3, 6) === '8-10-12 / 8-10-12 / 9-10-12 / 9-10-12 / 10-12-13 / 10-12-13', '3NPS textbook');
const c37 = GR.npsBox(GR.MODE.ionian, R('C'), B7, 1, 3);
console.log('C Ionian 3NPS B7:', byS(c37, 7));
ok(byS(c37, 7) === '8-10-12 / 8-10-12 / 8-10-12 / 9-10-12 / 9-10-12 / 10-12-13 / 10-12-13', '3NPS 7 ext');
const c3a = GR.npsBox(GR.MODE.ionian, R('C'), A7, 1, 3);
console.log('C Ionian 3NPS DropA:', byS(c3a, 7));
// 3NPS: every pos, every mode: 18 notes, ascending, each string 3 notes, scale-consecutive
GR.MODES.forEach(m => Array.from({ length: m.deg.length }, (_, i) => i + 1).forEach(p => [E6, D6, B7, A7].forEach(t => {
  const nb = GR.npsBox(m, R('B'), t, p, 3);
  ok(nb.length === t.length * 3, `3nps count ${m.id} p${p} ${t.length}: ${nb.length}`);
  for (let i = 1; i < nb.length; i++) { ok(nb[i].midi > nb[i - 1].midi && nb[i].idx === (nb[i - 1].idx + 1) % m.deg.length, `3nps seq ${m.id} p${p}`); }
  const fr = nb.map(x => x.f); ok(Math.min(...fr) >= 0 && Math.max(...fr) <= 24, `3nps range ${m.id} p${p} ${Math.min(...fr)}..${Math.max(...fr)}`);
})));
// 4NPS
GR.MODES.forEach(m => [E6, D6, B7, A7].forEach(t => {
  const nb = GR.npsBox(m, R('E'), t, 1, 4);
  for (let i = 1; i < nb.length; i++) ok(nb[i].midi > nb[i - 1].midi && nb[i].idx === (nb[i - 1].idx + 1) % m.deg.length, `4nps seq ${m.id}`);
}));
console.log('E Aeolian 4NPS E std:', byS(GR.npsBox(GR.MODE.aeolian, R('E'), E6, 1, 4), 6));
console.log('B Aeolian 4NPS B7:', byS(GR.npsBox(GR.MODE.aeolian, R('B'), B7, 1, 4), 7), 'count', GR.npsBox(GR.MODE.aeolian, R('B'), B7, 1, 4).length);

// 4 positions: C Ionian classic
for (let p = 1; p <= 5; p++) { const pb = GR.posBox(GR.MODE.ionian, R('C'), E6, p); console.log(`C Ionian pos${p} ${pb.shape}-shape [${pb.window}]:`, byS(pb, 6)); }
const aPos = GR.posBox(GR.MODE.aeolian, R('A'), E6, 1);
console.log('A Aeolian pos1:', aPos.window, byS(aPos, 6));
ok(byS(aPos, 6) === '5-7-8 / 5-7-8 / 5-7 / 4-5-7 / 5-6-8 / 5-7-8', 'A aeolian pos1 classic');
// contiguity: in each position all scale notes between min and max midi present once
GR.MODES.forEach(m => [1, 2, 3, 4, 5].forEach(p => [E6, D6, B7, A7].forEach(t => {
  const pb = GR.posBox(m, R('F♯'), t, p);
  for (let i = 1; i < pb.length; i++) ok(pb[i].midi > pb[i - 1].midi && pb[i].idx === (pb[i - 1].idx + 1) % m.deg.length, `pos contiguity ${m.id} p${p} t${t.length} at ${i}`);
  const per = Array.from({ length: t.length }, (_, s) => pb.filter(x => x.s === s).length);
  ok(per.every(c => c >= 1 && c <= 4), `pos per-string ${m.id} p${p} ${per}`);
  const fr = pb.map(x => x.f); ok(Math.min(...fr) >= 0 && Math.max(...fr) <= 24, `pos range ${m.id} p${p}`);
})));
// 7-string B std position = 6-string E std position on top six
GR.MODES.forEach(m => [1, 2, 3, 4, 5].forEach(p => {
  const a = GR.posBox(m, R('G'), E6, p).map(x => (x.s + 1) + ':' + x.f).join(',');
  const b = GR.posBox(m, R('G'), B7, p).filter(x => x.s > 0).map(x => x.s + ':' + x.f).join(',');
  ok(a === b, `7 vs 6 pos ${m.id} p${p}`);
}));
console.log('B Aeolian pos1 on B7:', byS(GR.posBox(GR.MODE.aeolian, R('B'), B7, 1), 7));
console.log('B Aeolian pos1 on A7:', byS(GR.posBox(GR.MODE.aeolian, R('B'), A7, 1), 7));
console.log('B windows:', JSON.stringify(GR.posWindows(GR.MODE.aeolian, R('B'), B7)));

// 5 cells
GR.MODES.filter(m => m.deg.length === 7).forEach(m => [E6, D6, B7, A7].forEach(t => { const c = GR.cellBox(m, R('A'), t); ok(c.length === 8 && c.every(x => x.f >= 0 && x.f <= 24), `cell ${m.id}`); }));
console.log('A Dorian cell E std:', byS(GR.cellBox(GR.MODE.dorian, R('A'), E6), 2));
console.log('B Phr dom cell A7:', byS(GR.cellBox(GR.MODE['phrygian-dominant'], R('B'), A7), 2));
GR.MODES.filter(m => m.deg.length === 7).forEach(m => { const t = GR.tetra(m); console.log(m.id.padEnd(18), t.loTxt.padEnd(9), t.loName.padEnd(11), '| gap', t.gap, '|', t.hiTxt.padEnd(9), t.hiName); });

// 6 chord shapes: check pcs vs labels in each tuning (6-string top six; 7-string top six and R7)
const LS = GR.LSEMI;
function checkShape(sh, t, rootPc, mode7) {
  const v = GR.realize(sh, t, rootPc, mode7);
  v.frets.forEach((f, si) => { if (f == null) return; const lab = v.labels[si]; const pc = GR.mod(t[si] + f, 12); ok(pc === GR.mod(rootPc + LS[lab], 12), `shape ${sh.id} ${mode7 ? 'R7' : ''} t${t.length} root ${rootPc} string ${si} lab ${lab} got pc ${pc}`); ok(f >= 0 && f <= 24, `shape fret range ${sh.id}`); });
  return v;
}
for (let pc = 0; pc < 12; pc++) GR.SHAPES.forEach(sh => { checkShape(sh, E6, pc); checkShape(sh, D6, pc); checkShape(sh, B7, pc); checkShape(sh, A7, pc); checkShape(sh, B7, pc, true); checkShape(sh, A7, pc, true); });
GR.SHAPES.forEach(sh => { const a = GR.realize(sh, E6, 4), b = GR.realize(sh, B7, 11, true), c = GR.realize(sh, A7, 9, true); console.log(sh.name.padEnd(8), 'E std(E):', a.frets.map(x => x == null ? 'x' : x).join(' ').padEnd(18), 'span', a.span, '| R7 B:', b.frets.map(x => x == null ? 'x' : x).join(' ').padEnd(20), 'span', b.span, '| R7 DropA A:', c.frets.map(x => x == null ? 'x' : x).join(' '), 'span', c.span); });

// 7 triad voicing
const tv = GR.triadVoicing([4, 8, 11], E6, 7); console.log('E major top3 near 7:', tv.fr);
ok(tv.fr.every((f, i) => [4, 8, 11].includes(GR.mod(E6[3 + i] + f, 12))), 'triad voicing');

// 8 ladder: neighbours differ by one note, order #4,7,3,6,2,5
const order = [];
for (let i = 1; i < GR.LADDER.length; i++) { const a = GR.MODE[GR.LADDER[i - 1]], b = GR.MODE[GR.LADDER[i]]; const d = GR.diff(a, b); ok(d.length === 1, 'ladder diff ' + b.id); order.push(a.deg[d[0]] + '→' + b.deg[d[0]]); }
console.log('ladder moves:', order.join(', '));
// nudges: each non-diatonic mode differs from its stated base by one note
const nudgeBase = { 'harmonic-minor': 'aeolian', 'locrian-n6': 'locrian', 'ionian-s5': 'ionian', 'dorian-s4': 'dorian', 'phrygian-dominant': 'phrygian', 'lydian-s2': 'lydian', 'ultralocrian': 'altered', 'melodic-minor': 'dorian', 'dorian-b2': 'dorian', 'lydian-aug': 'lydian', 'lydian-dominant': 'mixolydian', 'mixolydian-b6': 'aeolian', 'locrian-n2': 'locrian', 'altered': 'locrian' };
Object.entries(nudgeBase).forEach(([m, b]) => { const d = GR.diff(GR.MODE[m], GR.MODE[b]); ok(d.length === 1, `nudge ${m} vs ${b}: ${d.length}`); });
// hexatonics of adjacent rungs
for (let i = 1; i < GR.LADDER.length; i++) { const a = GR.MODE[GR.LADDER[i - 1]], b = GR.MODE[GR.LADDER[i]]; const d = GR.diff(a, b)[0]; console.log(`${a.name}/${b.name} hexatonic:`, a.deg.filter((_, j) => j !== d).map(GR.pretty).join(' '), ' (omit', GR.pretty(a.deg[d]) + '/' + GR.pretty(b.deg[d]) + ')'); }

// 9 pairs
GR.PAIRS.forEach(p => { const r = R(p.ctx === 'dom' ? 'A' : 'D'); const pi = GR.pairInfo(p, r); console.log(p.name.padEnd(30), `${r.n}: ${pi.aName} + ${pi.bName} =`, pi.rel.map(x => GR.relName(x, p.ctx)).join(' '), '| size', pi.rel.length); ok(pi.rel.length === 6, 'pair size ' + p.id); });

// 10 Passer
const pcs = s => s.map(n => GR.parseChord(n)).map(c => c.iv.map(i => GR.mod(c.pc + i, 12)));
const aHM = new Set(GR.MODE['harmonic-minor'].deg.map(d => GR.mod(9 + GR.SEMI[d], 12)));
pcs(['Fm', 'E', 'F']).forEach((c, i) => ok(c.every(x => aHM.has(x)), 'passer chord in A HM ' + i));
const fl2 = new Set(GR.MODE['lydian-s2'].deg.map(d => GR.mod(5 + GR.SEMI[d], 12)));
ok([...aHM].every(x => fl2.has(x)) && aHM.size === fl2.size, 'F Lydian #2 = A HM');
// Fives common tones
const set = (id, pc) => new Set(GR.MODE[id].deg.map(d => GR.mod(pc + GR.SEMI[d], 12)));
const inter = (a, b) => [...a].filter(x => b.has(x)).map(GR.pcName).join(' ');
console.log('A Dorian ∩ F Dorian:', inter(set('dorian', 9), set('dorian', 5)));
console.log('A Dorian ∩ F Aeolian:', inter(set('dorian', 9), set('aeolian', 5)));
console.log('F Aeolian = Db Lydian:', [...set('aeolian', 5)].sort().join() === [...set('lydian', 1)].sort().join());

// 11 progressions parse
['Db', 'Eb', 'Ab', 'Fm', 'Em/D#', 'Am11', 'Fm11', 'Dbmaj7#11', 'Emaj13', 'Em7#5', 'E7sus4', 'F5', 'Bb5', 'A', 'Am', 'G7', 'G6', 'Cm/G', 'B7', 'E7b9'].forEach(c => { try { GR.parseChord(c); } catch (e) { ok(false, e.message); } });

// 12 SVG output for xml check
const svgs = [];
svgs.push(GR.fretboardSVG({ tun: B7, notes: c37.map(n => ({ s: n.s, f: n.f, label: GR.pretty(n.d), cls: n.idx === 0 ? 'root' : 'sc', midi: n.midi })), from: 7, to: 14 }));
svgs.push(GR.fretboardSVG({ tun: E6, vertical: true, notes: aPos.map(n => ({ s: n.s, f: n.f, label: GR.pretty(n.d) })), from: 3, to: 9 }));
svgs.push(GR.fretboardSVG({ tun: E6, notes: GR.neckNotes(GR.MODE.dorian, R('A'), E6).map(n => ({ s: n.s, f: n.f, label: 'x' })), from: 0, to: 24 }));
const v = GR.realize(GR.SHAPE.maj7s11, B7, 4);
svgs.push(GR.chordSVG({ tun: B7, frets: v.frets, labels: v.labels }));
fs.writeFileSync('/tmp/svgs.txt', svgs.join('\n@@@\n'));
console.log(fails ? `\n${fails} FAILURES` : '\nALL TESTS PASSED');

// 7 exotic and symmetric scales
const ex = [['whole-tone', 'C', 'C D E F♯ G♯ B♭'], ['dim-wh', 'C', 'C D E♭ F G♭ A♭ A B'], ['dim-hw', 'C', 'C D♭ E♭ E F♯ G A B♭'],
  ['hungarian-minor', 'A', 'A B C D♯ E F G♯'], ['byzantine', 'C', 'C D♭ E F G A♭ B'], ['melodic-classical', 'A', 'A B C D E F♯ G♯']];
ex.forEach(([m, r, want]) => { const got = scale(m, r); ok(got === want, `spell ${r} ${m}: ${got} != ${want}`); });
ok(GR.tokens(GR.MODE['melodic-classical']).map(d => GR.spell(R('A'), d)).join(' ') === 'A B C D E F F♯ G G♯', 'melodic up/down tokens');
ok(GR.chordsOf(GR.MODE['melodic-classical'], R('A'), 'down').map(c => c.tri).join(' ') === 'Am B° C Dm Em F G', 'melodic down chords');
const pcsOf = (id, r) => GR.sems(GR.MODE[id]).map(x => (r + x) % 12).sort((a, b) => a - b).join(',');
ok(pcsOf('whole-tone', 0) === pcsOf('whole-tone', 2), 'whole tone repeats every 2 frets');
ok(pcsOf('dim-wh', 0) === pcsOf('dim-wh', 3) && pcsOf('dim-wh', 0) === pcsOf('dim-hw', 2), 'diminished repeats every 3 frets; H-W = W-H a half step earlier');
ok(pcsOf('hungarian-minor', 9) === pcsOf('byzantine', 4), 'A Hungarian minor = E Byzantine');
GR.MODES.filter(m => m.fam === 'ex').forEach(m => { const c = GR.chordsOf(m, R('C')); c.forEach(x => ok(x.pcs.every(p => GR.sems(m).map(s => s % 12).indexOf((p - 0 + 12) % 12) >= 0), `chord inside scale ${m.id} ${x.tri}`)); });
['dim-wh', 'dim-hw'].forEach(id => { const nb = GR.npsBox(GR.MODE[id], R('G'), E6, 1, 4), byS = {}; nb.forEach(n => (byS[n.s] = byS[n.s] || []).push(n.f)); console.log(id, '4NPS from G:', Object.keys(byS).map(s => byS[s].join('-')).join(' / ')); });
{ const nb = GR.npsBox(GR.MODE['whole-tone'], R('C'), E6, 1, 3), byS = {}; nb.forEach(n => (byS[n.s] = byS[n.s] || []).push(n.f)); console.log('whole tone 3NPS from C:', Object.keys(byS).map(s => byS[s].join('-')).join(' / ')); }
console.log(fails ? `${fails} FAILURES` : 'ALL PASS (with exotic scales)');

// harmonic major and its modes (fourth family, added Dec 6)
const hx = [['harmonic-major', 'C', 'C D E F G A♭ B'], ['dorian-b5', 'D', 'D E F G A♭ B C'], ['phrygian-b4', 'E', 'E F G A♭ B C D'],
  ['lydian-b3', 'F', 'F G A♭ B C D E'], ['mixolydian-b2', 'G', 'G A♭ B C D E F'], ['lydian-aug-s2', 'A♭', 'A♭ B C D E F G'], ['locrian-bb7', 'B', 'B C D E F G A♭']];
hx.forEach(([m, r, want]) => { const got = scale(m, r); ok(got === want, `spell ${r} ${m}: ${got} != ${want}`); });
ok(GR.MODES.filter(m => m.fam === 'hx').length === 7 && GR.MODES.length === 34, 'seven harmonic-major modes, 34 scales');
hx.forEach(([m, r]) => ok(GR.parentName(GR.MODE[m], R(r)) === 'C harmonic major', `${r} ${m} parent: ${GR.parentName(GR.MODE[m], R(r))}`));
ok(GR.chordsOf(GR.MODE['harmonic-major'], R('C')).map(c => c.tri).join(' ') === 'C D° Em Fm G A♭+ B°', 'C harmonic major triads: ' + GR.chordsOf(GR.MODE['harmonic-major'], R('C')).map(c => c.tri).join(' '));
ok(GR.chordsOf(GR.MODE['harmonic-major'], R('C')).map(c => c.q7).join(' ') === 'maj7 m7♭5 m7 m(maj7) 7 maj7♯5 °7', 'C harmonic major 7ths: ' + GR.chordsOf(GR.MODE['harmonic-major'], R('C')).map(c => c.q7).join(' '));
[['dorian-b5', 'm7♭5'], ['phrygian-b4', 'm7'], ['lydian-b3', 'm(maj7)'], ['mixolydian-b2', '7'], ['lydian-aug-s2', 'maj7♯5'], ['locrian-bb7', '°7']].forEach(([m, q]) => ok(GR.chordsOf(GR.MODE[m], R('C'))[0].q7 === q, `${m} tonic 7th ${GR.chordsOf(GR.MODE[m], R('C'))[0].q7} != ${q}`));
GR.MODES.filter(m => m.fam === 'hx').forEach(m => { const base = GR.MODE[m.posBase]; ok(!!base, m.id + ' has a box base'); [3, 9].forEach(pos => { const nb = GR.npsBox(m, R('B'), GR.TUN.b7.strings, 1, 3); ok(nb.length === 21 && nb.every(n => n.f >= 0 && n.f <= 24), m.id + ' 3NPS on B standard'); }); });
console.log(fails ? `${fails} FAILURES` : 'ALL PASS (with harmonic major)');

// pentatonics and CAGED (added Dec 6, the 16:06 request)
{
  const fr = (nb, s) => nb.filter(n => n.s === s).map(n => n.f).sort((a, b) => a - b).join('-');
  const rows = nb => [5, 4, 3, 2, 1, 0].map(s => fr(nb, s)).join(' ');
  // the five A minor pentatonic boxes on E standard, low E to high E, and their CAGED names
  const want = [['5-8 5-7 5-7 5-7 5-8 5-8', 'E'], ['8-10 7-10 7-10 7-9 8-10 8-10', 'D'], ['10-12 10-12 10-12 9-12 10-13 10-12', 'C'], ['0-3 0-3 0-2 0-2 1-3 0-3', 'A'], ['3-5 3-5 2-5 2-5 3-5 3-5', 'G']];
  want.forEach(([w, k], i) => {
    const nb = GR.npsBox(GR.PENT.minor, R('A'), E6, i + 1, 2), got = [0, 1, 2, 3, 4, 5].map(s => fr(nb, s)).join(' ');
    ok(got === w, `A minor pent box ${i + 1}: ${got} != ${w}`);
    ok(GR.cagedOf(nb, 9, E6) === k, `A minor pent box ${i + 1} is the ${k} shape, got ${GR.cagedOf(nb, 9, E6)}`);
  });
  // a scale = the pentatonic + two notes (Premier Guitar's Fretboard Workshop; Guitar World's Metal for Life)
  const sk = id => { const s = GR.pentSkeleton(GR.MODE[id]); return s.pent + ' +' + s.add.join(',') + (s.change.length ? ' ' + s.change.map(c => c.from + '>' + c.to).join(',') : ''); };
  [['aeolian', 'minor +2,b6'], ['dorian', 'minor +2,6'], ['phrygian', 'minor +b2,b6'], ['locrian', 'minor +b2,b6 5>b5'], ['ionian', 'major +4,7'], ['lydian', 'major +#4,7'], ['mixolydian', 'major +4,b7'],
   ['harmonic-minor', 'minor +2,b6 b7>7'], ['phrygian-dominant', 'minor +b2,b6 b3>3'], ['harmonic-major', 'major +4,7 6>b6'], ['altered', 'minor +b2,b6 4>b4,5>b5'], ['melodic-minor', 'minor +2,6 b7>7']]
    .forEach(([id, w]) => ok(sk(id) === w, `${id} skeleton ${sk(id)} != ${w}`));
  GR.MODES.forEach(m => { const s = GR.pentSkeleton(m); ok(s.role.length === m.deg.length && s.keep.length + s.change.length + s.drop.length === 5, m.id + ' skeleton accounts for all five pentatonic notes'); });
  // the box grown from the pentatonic is the standard position fingering
  [['aeolian', 'A', 1, '5-7-8 5-7-8 5-7 4-5-7 5-6-8 5-7-8'], ['dorian', 'A', 1, '5-7-8 5-7 4-5-7 4-5-7 5-7-8 5-7-8'], ['phrygian', 'A', 1, '5-6-8 5-7-8 5-7-8 5-7 5-6-8 5-6-8'],
   ['harmonic-minor', 'A', 1, '5-7-8 5-7-8 6-7 4-5-7 5-6-9 5-7-8'], ['phrygian-dominant', 'E', 1, '0-1-4 0-2-3 0-2-3 1-2 0-1-3 0-1-4']].forEach(([id, r, pos, w]) => {
    const nb = GR.pentScaleBox(GR.MODE[id], R(r), E6, pos, 2), got = [0, 1, 2, 3, 4, 5].map(s => fr(nb, s)).join(' ');
    ok(got === w, `${r} ${id} from pentatonic box ${pos}: ${got} != ${w}`);
  });
  // every scale note between the box's lowest and highest note is there once, for every scale, box and tuning
  ['e6', 'd6', 'dd6', 'dc6', 'db6', 'b7', 'a7'].forEach(t => GR.MODES.forEach(m => [1, 2, 3, 4, 5].forEach(pos => {
    const tun = GR.TUN[t].strings, nb = GR.pentScaleBox(m, R('F♯'), tun, pos, 2), mids = nb.map(n => n.midi), set = {};
    GR.sems(m).forEach(x => set[(6 + x) % 12] = 1);
    let gap = 0; for (let x = Math.min(...mids); x <= Math.max(...mids); x++) if (set[x % 12] && mids.indexOf(x) < 0) gap++;
    ok(nb.length > 0 && new Set(mids).size === mids.length && gap === 0 && nb.every(n => n.f >= 0 && n.f <= 24 && tun[n.s] + n.f === n.midi), `${m.id} box ${pos} on ${t}: complete, no doubles`);
  })));
  // pentatonics hiding inside a mode, and the one that carries its tell (Guitar Player, "Pentatonic Substitutions")
  const inside = (id, r) => GR.pentsInside(GR.MODE[id], R(r)).map(p => p.name + (p.k === 'minor' ? 'm' : '') + (p.tells.length ? '*' : '')).join(' ');
  [['dorian', 'E', 'Em F♯m* Bm'], ['phrygian', 'E', 'Em Dm* Am'], ['aeolian', 'E', 'Em Am* Bm'], ['lydian', 'C', 'C D* G'], ['mixolydian', 'G', 'G F* C'], ['harmonic-minor', 'A', '']]
    .forEach(([id, r, w]) => ok(inside(id, r) === w, `pentatonics inside ${r} ${id}: ${inside(id, r)} != ${w}`));
  // octave shapes and CAGED regions
  const os = t => GR.octaveShapes(GR.TUN[t].strings).map(o => `${GR.TUN[t].strings.length - o.lo}>${GR.TUN[t].strings.length - o.hi}:${o.frets}${o.oct > 1 ? 'x2' : ''}`).join(' ');
  ok(os('e6') === '6>4:2 6>3:-3 6>1:0x2 5>3:2 5>2:-2 4>2:3 4>1:-2 3>1:3', 'octave shapes, E standard: ' + os('e6'));
  ok(os('dd6').startsWith('6>4:0 '), 'Drop D: the low octave is the same fret');
  ok(os('b7').startsWith('7>5:2 7>4:-3 7>2:0x2'), '7-string: the low B behaves like a low E: ' + os('b7'));
  ok(GR.cagedRegions(0, E6).map(r => r.k + r.lo + '-' + r.hi).join(' ') === 'C0-3 A3-5 G5-8 E8-10 D10-13', 'CAGED regions of C');
  ok(GR.MODES.length === 34, 'pentatonics stay out of the 34-scale list');
}
console.log(fails ? `${fails} FAILURES` : 'ALL PASS (with pentatonics)');
