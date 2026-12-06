const G = require('../js/engine.js');
require('../js/triad.js');
const T = G.T;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const tun = k => G.TUN[k].strings;
// 1 shapes: C major, E std, every set has 3 inversions per octave, notes correct, spans <= 4
['e6', 'd6', 'dd6', 'dc6', 'db6', 'b7', 'a7'].forEach(k => {
  const t = tun(k);
  T.sets(t).forEach(S => {
    ['maj', 'min', 'dim', 'aug', 'sus'].forEach(q => {
      for (let pc = 0; pc < 12; pc++) {
        const sh = T.shapes(pc, q, t, S.idx), pcs = T.triPcs(pc, q);
        const invs = new Set(sh.map(s => s.inv));
        const dropSet = G.TUN[k].drop && S.idx[0] === 0;
        ok(invs.size === 3 || (q === 'sus' && dropSet), `${k} ${S.label} ${pc}${q}: inversions ${[...invs]}`);
        sh.forEach(s => { ok(s.max - s.min <= 4, 'span'); s.fr.forEach((f, i) => ok(pcs.indexOf(G.mod(t[S.idx[i]] + f, 12)) === s.ri[i], 'note')); ok(s.midi[0] < s.midi[1] && s.midi[1] < s.midi[2], `ascending ${k} ${S.label} ${pc}${q} ${s.fr}`); });
        // each inversion appears at least once per 12 frets window
        for (let inv = 0; inv < 3; inv++) { if (q === 'sus' && dropSet && inv === 2) continue; const m = sh.filter(s => s.inv === inv).map(s => s.min); ok(m.some(x => x <= 12), `${k} ${S.label} ${pc}${q} inv${inv} first at ${Math.min(...m)}`); }
      }
    });
  });
});
const show = (k, pc, q, setLab) => { const t = tun(k), S = T.sets(t).find(s => s.label === setLab); return T.shapes(pc, q, t, S.idx).filter(s => s.min <= 12).map(s => `[${s.fr.join(' ')}] ${s.roles.join('-')}${s.spread ? ' spread' : ''}`).join(' | '); };
console.log('C major E std 3–2–1:', show('e6', 0, 'maj', '3–2–1'));
console.log('C major E std 6–5–4:', show('e6', 0, 'maj', '6–5–4'));
console.log('D major Drop D 6–5–4:', show('dd6', 2, 'maj', '6–5–4'));
console.log('A minor Drop A 7–6–5:', show('a7', 9, 'min', '7–6–5'));
console.log('B minor B std 7–6–5:', show('b7', 11, 'min', '7–6–5'));
// 2 analysis: B Aeolian
const H = T.home(11, 'aeolian');
ok(H.tonic.q === 'min' && H.tonic.pc === 11, 'tonic Bm');
const A = (pc, q) => T.analyze(H, pc, q);
const C = A(0, 'maj'); console.log('C in B Aeolian:', C.name, C.num, 'out', C.out, 'nearest', C.nearest && C.nearest.name, 'vl', C.vl.sum, C.vl.moves, 'rel', C.rel, C.func);
ok(C.nOut === 1 && C.nearest.id === 'phrygian' && C.vl.sum === 4, 'C analysis');
const E = A(4, 'maj'); ok(E.nearest.id === 'dorian' && E.nOut === 1, 'E from Dorian'); console.log('E:', E.num, E.nearest.name, E.rel, E.func, 'bright', E.bright);
const Fs = A(6, 'maj'); ok(Fs.nearest.id === 'harmonic-minor', 'F# from harmonic minor'); console.log('F#:', Fs.num, Fs.nearest.name, Fs.func);
const Eb = A(3, 'maj'); console.log('pc3 maj:', Eb.name, Eb.num, Eb.rel, 'nOut', Eb.nOut, 'common', Eb.common, 'vl', Eb.vl.sum, Eb.vl.moves, Eb.func); ok(Eb.name === 'E♭' && Eb.rel === 'H' && Eb.vl.sum === 3, 'hexatonic pole');
const Dsm = A(3, 'min'); ok(Dsm.name === 'D♯m', 'D#m name ' + Dsm.name);
const Bmaj = A(11, 'maj'); ok(Bmaj.rel === 'P', 'Picardy P');
const Bb = A(10, 'maj'); console.log('pc10 maj:', Bb.name, Bb.num, Bb.rel, Bb.vl.moves); ok(Bb.rel === 'S' && Bb.name === 'B♭', 'slide');
const tbl = T.table(H); ok(tbl.length === 12 && tbl.every(r => r.length === 5), 'table');
const inKey = tbl.flat().filter(x => x.nOut === 0).map(x => x.name); console.log('in key:', inKey.join(' '));
ok(['Bm', 'C♯°', 'D', 'Em', 'F♯m', 'G', 'A'].every(n => inKey.includes(n)), 'diatonic present');
console.log('counts by nOut:', [0, 1, 2, 3].map(k => tbl.flat().filter(x => x.nOut === k).length).join('/'));
// 3 home in flat keys
const Hf = T.home(5, 'phrygian'); console.log('F Phrygian prefersFlat', Hf.preferFlat, T.table(Hf).flat().filter(x => x.nOut === 0).map(x => x.name).join(' '));
// 4 ladder
const L = T.ladder(H, tun('e6'), [3, 4, 5], 0); console.log('B Aeolian ladder 3–2–1 root:', L.map(x => x.c.tri + '@' + x.s.fr.join('.')).join('  '));
ok(L.length === 7 && L.every((x, i) => i === 0 || x.s.min >= L[i - 1].s.min), 'ladder ascending');
// 5 best moves
const bm = T.bestMoves('min', 11, 'maj', 0, tun('e6')); console.log('Bm→C best:', bm.slice(0, 3).map(b => b.set.label + ' [' + b.a.fr + ']→[' + b.b.fr + '] moves ' + b.mv + ' sum ' + b.sum).join(' | '));
// 6 recipes
console.log(T.recipes(H).map(r => r.name + ':' + T.analyze(H, r.pc, r.q).name).join(', '));
console.log(fails ? fails + ' FAILURES' : 'ALL TRIAD TESTS PASSED');
