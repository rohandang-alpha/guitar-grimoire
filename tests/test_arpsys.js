/* Arpeggio systems (js/arpsys.js) and scale sequences (js/seq.js), on every tuning.

   Arpeggio systems, every root x every chord type x every tuning:
     CAGED positions   five shapes, each inside four frets, every chord tone present
     inversions        one shape per chord tone, starting on that tone on the lowest string, in one position
     string skipping   every three-string skip set: one shape per chord tone, two notes on each of the three strings
     spread triads     three shapes (R-5-3, 3-R-5, 5-3-R) wherever the triad fits one position
   and every note: a chord tone, frets 0-24, pitch = open string + fret, the line climbing.
   Pick strokes: economy picking (down crossing up a string, up crossing down, alternate on one string).

   Sequences, every scale x every box type x every tuning x every pattern and direction:
     boxes non-empty and in pitch order; groups the right size, each a run of neighbouring box notes;
     intervals k box notes apart; alternate picking all the way through.

   node tests/test_arpsys.js */
const G = require('../js/engine.js');
require('../js/arp.js'); require('../js/arpsys.js'); require('../js/seq.js');
const AS = G.AS, A = G.A, SQ = G.SQ;
let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; if (fails < 30) console.log('FAIL ' + msg); } };
const TUNS = ['e6', 'd6', 'dd6', 'dc6', 'db6', 'b7', 'a7'];

/* ---------- arpeggio systems ---------- */
let shapes = 0, short = 0;
for (const t of TUNS) {
  const tun = G.TUN[t].strings;
  for (let pc = 0; pc < 12; pc++) for (const q of A.QORD) {
    const iv = A.AQ[q].iv, pcs = AS.pcsOf(pc, iv), tag = `${t} ${G.ROOTS[pc].n} ${q}`;
    const check = (x, name, chordPcs, maxSpan) => {
      shapes++;
      x.notes.forEach((n, i) => {
        ok(n.f >= 0 && n.f <= 24, `${tag} ${name}: fret ${n.f}`);
        ok(tun[n.s] + n.f === n.p, `${tag} ${name}: pitch`);
        ok(chordPcs.indexOf(G.mod(n.p, 12)) >= 0, `${tag} ${name}: ${n.p} not a chord tone`);
        ok(i === 0 || n.p > x.notes[i - 1].p, `${tag} ${name}: not climbing`);
        ok(i === 0 || n.s >= x.notes[i - 1].s, `${tag} ${name}: goes back a string`);
      });
      ok(x.hi - x.lo <= maxSpan, `${tag} ${name}: span ${x.hi - x.lo}`);
    };
    const pos = AS.positions(pc, iv, tun);
    ok(pos.length === 5, `${tag}: ${pos.length} CAGED positions`);
    ok(pos.map(x => x.k).sort().join('') === 'ACDEG', `${tag}: CAGED shapes ${pos.map(x => x.k).join('')}`);
    pos.forEach(x => { check(x, 'position ' + x.k, pcs, 3); ok(pcs.every(p => x.notes.some(n => G.mod(n.p, 12) === p)), `${tag} position ${x.k}: a chord tone missing`); });
    const inv = AS.inversions(pc, iv, tun);
    ok(inv.length === iv.length, `${tag}: ${inv.length} inversions`);
    inv.forEach(x => {
      check(x, 'inversion ' + x.k, pcs, 6);
      ok(x.notes[0].s === 0 && G.mod(x.notes[0].p - pc, 12) === iv[x.k], `${tag} inversion ${x.k}: starts on the wrong note`);
      ok(x.notes.length >= iv.length + 1, `${tag} inversion ${x.k}: only ${x.notes.length} notes`);
    });
    AS.skipSets(tun).forEach((set, si) => {
      const sk = AS.skips(pc, iv, tun, si);
      ok(sk.length === iv.length, `${tag}: skip set ${si}: ${sk.length} shapes`);
      sk.forEach(x => {
        check(x, 'skip ' + si + '/' + x.k, pcs, 7);
        const per = {}; x.notes.forEach(n => { per[n.s] = (per[n.s] || 0) + 1; });
        ok(Object.keys(per).map(Number).join(',') === set.join(',') && Object.values(per).every(c => c === 2), `${tag} skip ${si}/${x.k}: strings ${JSON.stringify(per)}`);
        ok(G.mod(x.notes[0].p - pc, 12) === iv[x.k], `${tag} skip ${si}/${x.k}: starts on the wrong note`);
      });
    });
    const sp = AS.spread(pc, iv, tun), tri = AS.pcsOf(pc, iv.slice(0, 3));
    if (sp.length < 3) short++;
    sp.forEach(x => {
      check(x, 'spread ' + x.k, tri, 5);
      x.notes.forEach((n, i) => ok(G.mod(n.p - pc, 12) === iv[x.pat[i % 3]], `${tag} spread ${x.k}: note ${i} is not ${x.pat[i % 3]}`));
      ok(x.notes.length >= 4, `${tag} spread ${x.k}: ${x.notes.length} notes`);
    });
  }
}
ok(short <= 14, `spread triads missing a shape for ${short} chords`);
/* economy picking, checked by hand on one shape: A minor 7, root position, E standard */
const inv0 = AS.inversions(9, [0, 3, 7, 10], G.TUN.e6.strings).find(x => x.k === 0);
const marks = AS.picks(inv0.notes).map(x => x.mark).join('');
ok(marks === '⊓V⊓⊓V⊓⊓V⊓V⊓VV⊓VV⊓', `economy picking on Am7: ${marks}`);
console.log(`${shapes} arpeggio shapes checked; spread triads short for ${short} chords`);

/* ---------- sequences ---------- */
let seqs = 0;
for (const t of TUNS) {
  const tun = G.TUN[t].strings;
  for (const m of G.MODES) for (const sys of ['pent', 'caged', 'nps']) {
    const bx = SQ.boxes(m, G.ROOTS[4], tun, sys), tag = `${t} ${m.id} ${sys}`;
    ok(bx.length === (sys === 'nps' ? G.sems(m).length : 5), `${tag}: ${bx.length} boxes`);
    bx.forEach(b => {
      const ns = b.notes;
      ok(ns.every((n, i) => i === 0 || n.midi > ns[i - 1].midi), `${tag} box ${b.pos}: not in pitch order`);
      ok(ns.every(n => n.f >= 0 && n.f <= 24 && tun[n.s] + n.f === n.midi), `${tag} box ${b.pos}: bad fret`);
      for (const p of SQ.PATS) for (const dir of ['up', 'down', 'both']) {
        const gs = SQ.sequence(ns, p.id, dir), at = n => ns.indexOf(n);
        seqs++;
        ok(gs.length > 0, `${tag} box ${b.pos} ${p.id} ${dir}: empty`);
        gs.forEach(g => {
          const ix = g.map(at);
          if (p.kind === 'group') {
            ok(g.length === p.n, `${tag} ${p.id} ${dir}: group of ${g.length}`);
            const d = ix[1] - ix[0];
            ok(Math.abs(d) === 1 && ix.every((x, i) => i === 0 || x - ix[i - 1] === d), `${tag} ${p.id} ${dir}: not neighbouring notes ${ix}`);
          } else {
            ok(g.length === 2 && Math.abs(ix[1] - ix[0]) === p.k, `${tag} ${p.id} ${dir}: pair ${ix}`);
          }
        });
        const st = SQ.strokes(gs).flat();
        ok(st.every((x, i) => x.mark === (i % 2 ? 'V' : '⊓')), `${tag} ${p.id} ${dir}: picking`);
      }
    });
  }
}
console.log(`${seqs} sequences checked`);
console.log(fails ? `${fails} FAILED` : 'ALL ARPEGGIO-SYSTEM AND SEQUENCE TESTS PASSED');
process.exit(fails ? 1 : 0);
